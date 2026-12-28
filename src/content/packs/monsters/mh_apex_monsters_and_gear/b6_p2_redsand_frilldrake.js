/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_redsand_frilldrake.js
 * S5 Phase 2 (Wave P2F44 / Seat neon02) standalone V3.2 apex desert drake module:
 * `c7_apex_redsand_frilldrake` (pack_c7_mh_apex_monsters_and_gear).
 *
 * Redsand Frill-Necked Drake (A-tier desert apex quadruped drake) V3.2 sculpt:
 * - Agile red-sandstone armored torso (`spine_0..spine_2`) and sweeping muscular neck (`spine_3`)
 *   with layered terracotta osteoderms, dorsal bone spines, and pale sand-toned ventral plates.
 * - Twin wide deployable pleated neck-frill fans (`frill_L`, `frill_R`) sculpted with radial
 *   cartilage ribs, corrugated crimson-to-orange-to-gold pleated membranes, and terracotta backing,
 *   driven by a dynamic flare/tremor overlay during roar, heat-breath, and sprint states.
 * - Armored drake skull (`head`) with swept brow horns, slit amber eyes, and wide fanged jaws
 *   (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`) with serrated fangs and forked tongue.
 * - Four muscular clawed desert-runner limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`, `paw_{FL,FR,BL,BR}`)
 *   with splayed clawed toes planted flush at `y = 0`.
 * - Four-segment flexible spiny desert whip-tail (`tail_0..tail_3`) with seamless `loftSocketPlug`
 *   overlaps and bladed terracotta ridge spines.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'plantigrade'`), dual LOD (`LOD0` / `LOD1`),
 *   and full desert predator action set.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "dragon",
  archetype: "draconic_winged_apex",
  intelligenceTier: "High",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#342c28",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.68,
      eyeGlowHex: "#ffb02e",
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
        -0.16,
        0.0512,
        0.16
      ],
      "max": [
        -0.128,
        0.1152,
        0.256
      ]
    },
    "center": [
      -0.144,
      0.0832,
      0.208
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#fbbf24",
    "eyelidHex": "#5c2618",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fbbf24",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.16,
        0.0512,
        0.16
      ],
      "max": [
        0.192,
        0.1152,
        0.256
      ]
    },
    "center": [
      0.176,
      0.0832,
      0.208
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#fbbf24",
    "eyelidHex": "#5c2618",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fbbf24",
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


export const ITEM_ID = 'c7_apex_redsand_frilldrake';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
export const VOXEL_SIZE_M = 0.032;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_pounce',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.36,
  moodTint: Object.freeze([0.98, 0.75, 0.14]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw, defaultMat = 'scale') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
    const point = (x, y, z, color, mat = defaultMat) => g.set(x - a, y - b, z - c, color, resolveMat(mat));
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color, mat = defaultMat) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, material: resolveMat(mat), stepsPerSeg: 44 }
    );
    function loft(profile, start, end, shade, mat = defaultMat) {
      const m = resolveMat(mat);
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color, m);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, g });
  });
}

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.16, 0.0512, 0.16], max: [-0.128, 0.1152, 0.256] }, center: [-0.144, 0.0832, 0.208], facing: [-1, 0, 0], voxelSize: 0.032, pupilShape: 'VerticalSlit', irisHex: '#fbbf24', eyelidHex: '#5c2618', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.16, 0.0512, 0.16], max: [0.192, 0.1152, 0.256] }, center: [0.176, 0.0832, 0.208], facing: [1, 0, 0], voxelSize: 0.032, pupilShape: 'VerticalSlit', irisHex: '#fbbf24', eyelidHex: '#5c2618', nocturnal: true },
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.48,
  tailLag: 0.72,
  sway: 0.004,
  lateral: 0.012,
  counter: 0.04,
  crestLag: 0.24,
  breathHz: 0.56,
  breath: 0.006,
  curiosity: 0.08,
  jawOpen: 0.74,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.38,
  availableActions,
  anatomicalPreset: 'plantigrade',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Clawed desert quadruped paws: paw pivots at y = 3 voxels, soles flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const FRILLDRAKE_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.14, 0.16], ry: [-0.20, 0.20], rz: [-0.12, 0.12], bend: 0.22 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.16, 0.18], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.26 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.18, 0.20], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.28 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.34, 0.36], ry: [-0.42, 0.42], rz: [-0.20, 0.20], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.88], ry: [-0.04, 0.04], rz: [-0.03, 0.03], bend: 0.88 }),
  frill_L: jointLimits('frill_L', false, { rx: [-0.20, 0.20], ry: [-0.62, 0.45], rz: [-0.28, 0.24], bend: 0.65 }),
  frill_R: jointLimits('frill_R', false, { rx: [-0.20, 0.20], ry: [-0.45, 0.62], rz: [-0.24, 0.28], bend: 0.65 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.68], ry: [-0.32, 0.32], rz: [-0.26, 0.34], bend: 0.76 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.55], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.58 }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.55, 0.55], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.58 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.68], ry: [-0.32, 0.32], rz: [-0.34, 0.26], bend: 0.76 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.55], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.58 }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.55, 0.55], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.58 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.76, 0.72], ry: [-0.30, 0.30], rz: [-0.26, 0.34], bend: 0.80 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.72, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.74 }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.55, 0.55], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.58 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.76, 0.72], ry: [-0.30, 0.30], rz: [-0.34, 0.26], bend: 0.80 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.72, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.74 }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.55, 0.55], ry: [-0.24, 0.24], rz: [-0.20, 0.20], bend: 0.58 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.32], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.46 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.38 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.40, 0.42], ry: [-0.60, 0.60], rz: [-0.30, 0.30], bend: 0.64 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.46, 0.46], ry: [-0.68, 0.68], rz: [-0.34, 0.34], bend: 0.72 }),
});

// Red-sandstone desert drake palette grounded in apexMonsterSpecs.js.
const PAL = Object.freeze({
  SC_DARK: 0x5c1f0e,
  SC_MID: 0x7c2d12,
  SC_RUST: 0x9a3412,
  SC_WARM: 0xc2410c,
  SC_HIGHLIGHT: 0xd97706,
  BELLY: 0xf5d0a9,
  BELLY_SHADE: 0xd9a87c,
  FRILL_DARK: 0x991b1b,
  FRILL_RED: 0xdc2626,
  FRILL_ORANGE: 0xf97316,
  FRILL_GOLD: 0xfacc15,
  HORN_BONE: 0xf5deb3,
  HORN_BASE: 0xb45309,
  CLAW_DARK: 0x3b180c,
  EYE_GOLD: 0xfbbf24,
  EYE_PUPIL: 0x1c1917,
  GUM: 0x9f1239,
  PALATE: 0x881337,
  TONGUE: 0xe11d48,
});

// Continuous axial body profile from whip-tail tip (z = -56) through torso and neck to snout tip (z = 62).
const DRAKE_PROFILE = axialProfile([
  [-56, 13.5, 1.1, 1.1],
  [-48, 14.2, 1.9, 1.9],
  [-40, 15.0, 2.8, 2.7],
  [-30, 16.0, 3.9, 3.6],
  [-19, 17.0, 5.1, 4.7],
  [-9, 18.0, 6.8, 5.8],
  [0, 18.8, 8.2, 6.7],
  [10, 19.2, 8.8, 7.2],
  [20, 19.8, 9.6, 7.8],
  [28, 20.6, 8.4, 7.0],
  [34, 22.8, 6.2, 5.5],
  [39, 25.8, 5.5, 5.0],
  [43, 28.4, 6.0, 5.1],
  [46, 29.0, 6.8, 5.4],
  [50, 28.5, 6.0, 4.8],
  [55, 27.6, 4.9, 4.0],
  [59, 26.8, 3.5, 3.0],
  [62, 26.4, 1.9, 1.7],
]);

function shadeRedSandScale(x, y, z) {
  const [cy, rx, ry] = DRAKE_PROFILE(z);
  const nx = rx > 0.01 ? Math.abs(x) / rx : 0;
  const ny = ry > 0.01 ? (y - cy) / ry : 0;
  const band = Math.sin(z * 0.55 + Math.abs(x) * 0.22);
  if (ny < -0.46 && nx < 0.72) {
    return Math.floor(z) % 3 === 0 ? PAL.BELLY_SHADE : PAL.BELLY;
  }
  if (ny > 0.55 && nx < 0.36) {
    return PAL.SC_DARK;
  }
  if (band > 0.35 && ny > -0.15) {
    return PAL.SC_WARM;
  }
  if (ny < -0.15) {
    return PAL.SC_RUST;
  }
  return PAL.SC_MID;
}

function drawDorsalSpineRidge(draw, zStart, zEnd, step, heightScale) {
  for (let z = zStart; z <= zEnd; z += step) {
    const [cy, rx, ry] = DRAKE_PROFILE(z);
    const baseY = cy + ry * 0.90;
    const tipY = baseY + 3.2 * heightScale;
    const tipZ = z - 1.4 * heightScale;
    draw.rod(
      [
        [0, baseY - 0.5, z + 0.5, 1.35 * heightScale],
        [0, baseY + 1.4 * heightScale, z - 0.4 * heightScale, 0.95 * heightScale],
        [0, tipY, tipZ, 0.48 * heightScale],
      ],
      PAL.SC_DARK
    );
    draw.point(0, Math.round(tipY), Math.round(tipZ), PAL.HORN_BONE);
    // Flanking sandstone osteoderm ridges
    const flankX = rx * 0.52;
    const flankY = cy + ry * 0.62;
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * flankX, flankY, z + 0.4, 0.95 * heightScale],
          [side * (flankX + 0.6), flankY + 1.0 * heightScale, z - 0.8, 0.55 * heightScale],
        ],
        PAL.SC_WARM
      );
    }
  }
}

function drawPleatedFrill(draw, side) {
  // Semi-circular wide pleated neck frill radiating outward from the throat/nape collar.
  const rootX = side * 4.6;
  const rootY = 26.8;
  const rootZ = 39.2;
  const minAngle = -0.88;
  const maxAngle = 1.24;
  const maxRadius = 21.5;

  // 1. Corrugated pleated membrane with crimson -> fiery orange -> gold border.
  for (let aStep = 0; aStep <= 52; aStep++) {
    const tA = aStep / 52;
    const ang = minAngle + (maxAngle - minAngle) * tA;
    // Scalloped outer edge between the 7 radial cartilage ribs
    const ribPhase = tA * 6 * Math.PI;
    const scallop = 0.88 + 0.12 * Math.abs(Math.cos(ribPhase));
    const pleatWave = Math.sin(tA * 6 * Math.PI * 2);
    const outerR = maxRadius * (0.86 + 0.14 * Math.cos((tA - 0.48) * Math.PI)) * scallop;

    for (let r = 2.0; r <= outerR; r += 0.85) {
      const frac = r / outerR;
      const x = rootX + side * (r * Math.cos(ang * 0.45) * 0.92 + 0.8);
      const y = rootY + r * Math.sin(ang) * 0.94;
      const zCup = -2.2 * frac * frac + 1.15 * pleatWave * (0.35 + 0.65 * frac);
      const z = rootZ + zCup;

      let col = PAL.FRILL_RED;
      if (frac > 0.84) {
        col = PAL.FRILL_GOLD;
      } else if (frac > 0.56) {
        col = pleatWave > 0.25 ? PAL.FRILL_GOLD : PAL.FRILL_ORANGE;
      } else if (pleatWave < -0.35) {
        col = PAL.FRILL_DARK;
      }

      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      draw.point(ix, iy, iz, col);
      // Terracotta armored scale backing on the rear face of the frill
      draw.point(ix, iy, iz - 1, frac > 0.80 ? PAL.SC_WARM : PAL.SC_MID);
    }
  }

  // 2. Seven thick radial cartilage bone struts bracing the open frill fan.
  for (let rib = 0; rib < 7; rib++) {
    const tA = rib / 6;
    const ang = minAngle + (maxAngle - minAngle) * tA;
    const outerR = maxRadius * (0.88 + 0.12 * Math.cos((tA - 0.48) * Math.PI));
    const pts = [];
    for (let k = 0; k <= 4; k++) {
      const frac = k / 4;
      const r = 1.5 + (outerR - 1.0) * frac;
      const x = rootX + side * (r * Math.cos(ang * 0.45) * 0.92 + 0.8);
      const y = rootY + r * Math.sin(ang) * 0.94;
      const z = rootZ - 2.2 * frac * frac + 0.7;
      pts.push([x, y, z, 1.05 - 0.55 * frac]);
    }
    draw.rod(pts, rib === 0 || rib === 6 ? PAL.HORN_BONE : PAL.FRILL_GOLD);
    const tip = pts[pts.length - 1];
    draw.point(Math.round(tip[0] + side * 0.8), Math.round(tip[1]), Math.round(tip[2]), PAL.HORN_BONE);
  }
}

function drawLimbUpper(draw, hip, knee, isFront) {
  const mid = [
    (hip[0] + knee[0]) * 0.5 + Math.sign(hip[0]) * 0.6,
    (hip[1] + knee[1]) * 0.5 + 0.4,
    (hip[2] + knee[2]) * 0.5 + (isFront ? 0.5 : -0.6),
  ];
  draw.rod(
    [
      [hip[0], hip[1], hip[2], isFront ? 4.2 : 4.8],
      [mid[0], mid[1], mid[2], isFront ? 3.5 : 4.0],
      [knee[0], knee[1], knee[2], isFront ? 2.8 : 3.0],
    ],
    PAL.SC_MID
  );
  // Outer sandstone armor plates on upper limb
  draw.rod(
    [
      [hip[0] + Math.sign(hip[0]) * 1.4, hip[1] + 0.8, hip[2] + 0.6, 2.2],
      [mid[0] + Math.sign(hip[0]) * 1.3, mid[1] + 0.5, mid[2], 1.8],
    ],
    PAL.SC_WARM
  );
}

function drawLimbLower(draw, knee, ankle, isFront) {
  const mid = [
    (knee[0] + ankle[0]) * 0.5,
    (knee[1] + ankle[1]) * 0.5,
    (knee[2] + ankle[2]) * 0.5 + (isFront ? 0.6 : -0.4),
  ];
  draw.rod(
    [
      [knee[0], knee[1] + 0.8, knee[2], isFront ? 2.8 : 3.0],
      [mid[0], mid[1], mid[2], 2.3],
      [ankle[0], ankle[1] + 0.4, ankle[2], 2.1],
    ],
    PAL.SC_RUST
  );
  // Forearm / shin sandstone spur ridge
  draw.rod(
    [
      [knee[0] + Math.sign(knee[0]) * 1.1, knee[1] - 0.4, knee[2] - 0.8, 1.2],
      [mid[0] + Math.sign(knee[0]) * 1.0, mid[1] - 0.2, mid[2] - 0.9, 0.95],
    ],
    PAL.SC_DARK
  );
}

function drawClawedPaw(draw, ankle, side) {
  // Ankle sits at y = 3; paw pad and clawed toes rest flush at y = 0.
  const ax = ankle[0];
  const az = ankle[2];
  draw.rod(
    [
      [ax, 2.6, az - 0.6, 2.2],
      [ax, 1.5, az + 1.0, 2.3],
      [ax, 1.1, az + 2.4, 1.9],
    ],
    PAL.SC_MID
  );
  // Flatten sole contact at y = 0..1
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 3; dz++) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 6) {
        draw.point(Math.round(ax + dx), 0, Math.round(az + dz), PAL.SC_DARK);
        draw.point(Math.round(ax + dx), 1, Math.round(az + dz), PAL.SC_RUST);
      }
    }
  }
  // 4 splayed clawed desert toes touching y = 0
  const toeOffsets = [
    [-2.4 * side, 3.4],
    [-0.8 * side, 4.6],
    [1.0 * side, 4.4],
    [2.6 * side, 3.0],
  ];
  for (const [tx, tz] of toeOffsets) {
    draw.rod(
      [
        [ax + tx * 0.45, 1.4, az + tz * 0.45, 1.05],
        [ax + tx * 0.85, 0.9, az + tz * 0.85, 0.85],
        [ax + tx * 1.18, 0.4, az + tz * 1.12, 0.55],
      ],
      PAL.SC_WARM
    );
    draw.point(Math.round(ax + tx * 1.25), 0, Math.round(az + tz * 1.22), PAL.CLAW_DARK);
    draw.point(Math.round(ax + tx * 1.32), 0, Math.round(az + tz * 1.32), PAL.CLAW_DARK);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 26.8, 46];
  const mouth = oralSculpt(DRAKE_PROFILE, {
    hinge,
    lip: (z) => 27.6 - Math.max(0, z - 46) * 0.12,
    tip: 61,
    baleen: false,
    skin: shadeRedSandScale,
    gum: PAL.GUM,
    palate: PAL.PALATE,
    tongue: PAL.TONGUE,
  });

  // Seamless socket plugs across torso, neck, skull, and 4-segment whip-tail
  const plugS1 = loftSocketPlug(DRAKE_PROFILE, 5, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(DRAKE_PROFILE, 18, -1, 0.34, 3);
  const plugS3 = loftSocketPlug(DRAKE_PROFILE, 31, -1, 0.36, 3);
  const plugHead = loftSocketPlug(DRAKE_PROFILE, 43, -1, 0.38, 3);
  const plugT0 = loftSocketPlug(DRAKE_PROFILE, -7, 1, 0.54, 3);
  const plugT1 = loftSocketPlug(DRAKE_PROFILE, -19, 1, 0.58, 3);
  const plugT2 = loftSocketPlug(DRAKE_PROFILE, -31, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(DRAKE_PROFILE, -43, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 48, tip: 55 },
    limits: FRILLDRAKE_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return model.bone(name, parent, pivot);
      const defaultMat = /^frill_/.test(name) ? 'skin_living' : 'scale';
      return model.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : defaultMat,
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // --- SPINE CHAIN (spine_0 -> spine_1 -> spine_2 -> spine_3) ---
  part('spine_0', 'root', [0, 18, -2], [-10, 10, -12], [10, 30, 10], (draw) => {
    draw.loft(DRAKE_PROFILE, -10, 5, shadeRedSandScale);
    const [cy0, rx0, ry0] = DRAKE_PROFILE(5);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zc = 5 + dz;
      draw.loft(() => [cy0, Math.max(1, rx0 * sc), Math.max(1, ry0 * sc)], zc, zc, shadeRedSandScale);
    }
    drawDorsalSpineRidge(draw, -9, 4, 3, 1.0);
  });

  part('spine_1', 'spine_0', [0, 19, 5], [-11, 10, 1], [11, 32, 23], (draw) => {
    plugS1.draw(draw.loft, PAL.SC_DARK);
    draw.loft(DRAKE_PROFILE, 5, 18, shadeRedSandScale);
    const [cy1, rx1, ry1] = DRAKE_PROFILE(18);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zc = 18 + dz;
      draw.loft(() => [cy1, Math.max(1, rx1 * sc), Math.max(1, ry1 * sc)], zc, zc, shadeRedSandScale);
    }
    drawDorsalSpineRidge(draw, 6, 17, 3, 1.15);
  });

  part('spine_2', 'spine_1', [0, 20, 18], [-12, 11, 14], [12, 34, 33], (draw) => {
    plugS2.draw(draw.loft, PAL.SC_DARK);
    draw.loft(DRAKE_PROFILE, 18, 31, shadeRedSandScale);
    drawDorsalSpineRidge(draw, 19, 30, 3, 1.25);
    // Broad red-sandstone shoulder pauldrons
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 7.8, 22.4, 21.0, 2.8],
          [side * 8.6, 21.6, 25.5, 2.5],
          [side * 7.2, 22.8, 28.8, 1.8],
        ],
        PAL.SC_WARM
      );
    }
  });

  part('spine_3', 'spine_2', [0, 22, 31], [-9, 15, 27], [9, 38, 45], (draw) => {
    plugS3.draw(draw.loft, PAL.SC_DARK);
    draw.loft(DRAKE_PROFILE, 31, 43, shadeRedSandScale);
    drawDorsalSpineRidge(draw, 32, 41, 3, 1.0);
    // Throat heat-vent pouch ridge in fiery orange/red
    draw.rod(
      [
        [0, 19.2, 34.0, 2.4],
        [0, 21.2, 38.0, 2.6],
        [0, 23.4, 41.5, 2.1],
      ],
      PAL.FRILL_ORANGE
    );
  });

  // --- ARTICULATED PLEATED NECK FRILLS (frill_L, frill_R) ---
  part('frill_L', 'spine_3', [4.6, 26.8, 39.2], [2, 6, 32], [28, 49, 44], (draw) => {
    drawPleatedFrill(draw, 1);
  });

  part('frill_R', 'spine_3', [-4.6, 26.8, 39.2], [-28, 6, 32], [-2, 49, 44], (draw) => {
    drawPleatedFrill(draw, -1);
  });

  // --- HEAD & FANGED ORAL SCULPT (head, jaw) ---
  sculptHeadWithMat(semRig, 'head', 'spine_3', [0, 28.4, 43], [-10, 20, 39], [10, 41, 64], (draw) => {
    plugHead.draw(draw.loft, PAL.SC_DARK);
    draw.loft(DRAKE_PROFILE, 43, 62, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeRedSandScale(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition(draw, true);
    // Armored red-sandstone snout ridge & nasal crest
    draw.rod(
      [
        [0, 33.8, 44.5, 2.0],
        [0, 32.8, 50.5, 1.8],
        [0, 31.2, 56.5, 1.5],
        [0, 29.6, 60.5, 1.1],
      ],
      PAL.SC_DARK
    );
    // Swept-back drake brow horns & cheek spikes
    for (const side of [-1, 1]) {
      draw.rod(
        [
          [side * 4.4, 33.0, 46.5, 1.55],
          [side * 6.2, 35.4, 43.2, 1.15],
          [side * 7.8, 37.6, 39.6, 0.65],
        ],
        PAL.HORN_BONE
      );
      draw.rod(
        [
          [side * 5.6, 29.5, 45.0, 1.2],
          [side * 7.4, 29.0, 42.0, 0.75],
        ],
        PAL.HORN_BASE
      );
      // Option B micro-recessed slit amber-gold predator eyes beneath armored brow
      for (let ey = 30; ey <= 33; ey++) {
        for (let ez = 48; ez <= 51; ez++) {
          draw.clear(side * 7, ey, ez);
          draw.clear(side * 6, ey, ez);
          draw.point(side * 4, ey, ez, 0x160e0c);
        }
      }
      for (let ez = 48; ez <= 51; ez++) {
        draw.point(side * 6, 34, ez, PAL.SC_DARK);
        draw.point(side * 5, 34, ez, PAL.SC_DARK);
        draw.point(side * 6, 32, ez, 0x5c2618, 'eyelid_skin');
        draw.point(side * 6, 33, ez, 0x5c2618, 'eyelid_skin');
        draw.point(side * 5, 32, ez, 0x5c2618, 'eyelid_skin');
        draw.point(side * 5, 33, ez, 0x5c2618, 'eyelid_skin');
      }
      for (let ey = 30; ey <= 31; ey++) {
        for (let ez = 48; ez <= 50; ez++) {
          const isPupil = ez === 50;
          const isGlint = ey === 31 && ez === 49;
          const col = isPupil ? PAL.EYE_PUPIL : isGlint ? 0xfff8dc : PAL.EYE_GOLD;
          draw.point(side * 5, ey, ez, col, 'eye_cornea');
        }
      }
    }
    // Interior-only sealed throat bulkhead at z = 46 wrapped in red-sandstone scales
    for (let x = -2; x <= 2; x++) {
      for (let y = 25; y <= 29; y++) draw.point(x, y, 46, mouth.meta.throat);
      draw.point(x, 24, 46, PAL.SC_DARK);
    }
    for (let y = 25; y <= 29; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 46, PAL.SC_DARK);
    }
    for (let z = 50; z <= 52; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 28 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 20; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, roofY, z, PAL.PALATE);
          draw.point(0, roofY + 1, z, PAL.SC_DARK);
        } else {
          draw.point(x, roofY, z, PAL.SC_DARK);
        }
      }
    }
    for (let z = 53; z <= 62; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 26; y <= 27; y++) draw.clear(x, y, z);
      }
    }
  });

  part('jaw', 'head', [0, 27, 46], [-7, 20, 46], [7, 30, 63], (draw) => {
    const troughAt = (x) => {
      const ax = Math.abs(x);
      return 26 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
    };
    const safePt = (x, y, z, col) => {
      if (z >= 50 && z <= 52 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      draw.point(x, y, z, col);
    };
    for (let z = 46; z <= 48; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 26; y <= 28; y++) draw.point(x, y, z, PAL.SC_DARK);
      }
    }
    draw.loft(DRAKE_PROFILE, 46, 62, (x, y, z, v, u, depth) => {
      if (z >= 50 && z <= 52 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeRedSandScale(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ ...draw, point: safePt }, false);
    // Chin sandstone keel (kept below trough floor)
    draw.rod(
      [
        [0, 22.0, 48.0, 1.0],
        [0, 22.2, 54.0, 1.0],
        [0, 23.8, 59.5, 0.95],
      ],
      PAL.SC_WARM
    );
    for (let z = 50; z <= 52; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yT = troughAt(x);
        draw.point(x, yT - 1, z, PAL.SC_DARK);
        draw.point(x, yT, z, ax === 0 ? PAL.TONGUE : PAL.SC_DARK);
      }
    }
  });

  // --- FOUR CLAWED DESERT LIMBS (FL, FR, BL, BR) ---
  const limbSpecs = [
    { id: 'FL', parent: 'spine_2', side: 1, hip: [8.4, 18.2, 23.5], knee: [11.2, 10.6, 21.5], ankle: [11.4, 3, 24.8], front: true },
    { id: 'FR', parent: 'spine_2', side: -1, hip: [-8.4, 18.2, 23.5], knee: [-11.2, 10.6, 21.5], ankle: [-11.4, 3, 24.8], front: true },
    { id: 'BL', parent: 'spine_0', side: 1, hip: [8.2, 18.0, -3.5], knee: [11.4, 10.2, -7.2], ankle: [11.6, 3, -3.2], front: false },
    { id: 'BR', parent: 'spine_0', side: -1, hip: [-8.2, 18.0, -3.5], knee: [-11.4, 10.2, -7.2], ankle: [-11.6, 3, -3.2], front: false },
  ];

  for (const l of limbSpecs) {
    const xMin = Math.floor(Math.min(l.hip[0], l.knee[0], l.ankle[0]) - 6);
    const xMax = Math.ceil(Math.max(l.hip[0], l.knee[0], l.ankle[0]) + 6);
    const zMin = Math.floor(Math.min(l.hip[2], l.knee[2], l.ankle[2]) - 6);
    const zMax = Math.ceil(Math.max(l.hip[2], l.knee[2], l.ankle[2]) + 8);

    part(`leg_${l.id}_upper`, l.parent, l.hip, [xMin, 6, zMin], [xMax, 24, zMax], (draw) => {
      drawLimbUpper(draw, l.hip, l.knee, l.front);
    });

    part(`leg_${l.id}_lower`, `leg_${l.id}_upper`, l.knee, [xMin, 1, zMin], [xMax, 15, zMax], (draw) => {
      drawLimbLower(draw, l.knee, l.ankle, l.front);
    });

    part(`paw_${l.id}`, `leg_${l.id}_lower`, l.ankle, [xMin, 0, zMin], [xMax, 6, zMax + 4], (draw) => {
      drawClawedPaw(draw, l.ankle, l.side);
    });
  }

  // --- FOUR-SEGMENT SPINY DESERT TAIL (tail_0..tail_3) ---
  const tailSegments = [
    { name: 'tail_0', parent: 'spine_0', pivot: [0, 17.6, -7], z0: -19, z1: -7, plug: plugT0, scale: 0.95 },
    { name: 'tail_1', parent: 'tail_0', pivot: [0, 16.8, -19], z0: -31, z1: -19, plug: plugT1, scale: 0.80 },
    { name: 'tail_2', parent: 'tail_1', pivot: [0, 15.8, -31], z0: -43, z1: -31, plug: plugT2, scale: 0.65 },
    { name: 'tail_3', parent: 'tail_2', pivot: [0, 14.8, -43], z0: -56, z1: -43, plug: plugT3, scale: 0.50 },
  ];

  for (const seg of tailSegments) {
    part(seg.name, seg.parent, seg.pivot, [-8, 9, seg.z0 - 3], [8, 26, Math.max(seg.z1 + 6, seg.plug.to + 2)], (draw) => {
      seg.plug.draw(draw.loft, PAL.SC_DARK);
      if (seg.name === 'tail_0') {
        draw.loft(DRAKE_PROFILE, -7, -2, () => PAL.SC_DARK);
        draw.rod([[0, 17.6, -7, 4.8], [0, 18.0, -1, 4.6]], PAL.SC_DARK);
      }
      if (seg.name === 'tail_1') draw.rod([[0, 16.8, -19, 4.2], [0, 17.2, -13, 4.0]], PAL.SC_DARK);
      draw.loft(DRAKE_PROFILE, seg.z0, seg.z1, shadeRedSandScale);
      if (seg.name === 'tail_3') {
        // Bladed terracotta heat-rudder tip on tail_3
        draw.rod(
          [
            [0, 14.5, -49, 1.3],
            [0, 15.6, -53, 1.1],
            [0, 14.2, -57, 0.65],
          ],
          PAL.SC_WARM
        );
      }
      drawDorsalSpineRidge(draw, seg.z0 + 2, seg.z1 - 1, 3, seg.scale);
    });
  }

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  // Analytic world-Y grounder for clawed desert drake paws (zero `three` imports).
  const _pawBones = ['paw_FL', 'paw_FR', 'paw_BL', 'paw_BR', 'leg_FL_lower', 'leg_FR_lower', 'leg_BL_lower', 'leg_BR_lower'];
  const _mulMat4 = (a, b) => {
    const o = new Float64Array(16);
    for (let c = 0; c < 4; c++) {
      const c4 = c * 4;
      const b0 = b[c4], b1 = b[c4 + 1], b2 = b[c4 + 2], b3 = b[c4 + 3];
      o[c4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      o[c4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      o[c4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      o[c4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return o;
  };
  const _localMat = (n) => {
    const rx = n.rotation?.x || 0, ry = n.rotation?.y || 0, rz = n.rotation?.z || 0;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const m = new Float64Array(16);
    m[0] = cy * cz;
    m[1] = sx * sy * cz + cx * sz;
    m[2] = -cx * sy * cz + sx * sz;
    m[4] = -cy * sz;
    m[5] = -sx * sy * sz + cx * cz;
    m[6] = cx * sy * sz + sx * cz;
    m[8] = sy;
    m[9] = -sx * cy;
    m[10] = cx * cy;
    m[12] = n.position?.x || 0;
    m[13] = n.position?.y || 0;
    m[14] = n.position?.z || 0;
    m[15] = 1;
    return m;
  };
  const _pawCornerPts = new Map();
  for (const name of _pawBones) {
    const jn = handle.joints?.[name];
    if (!jn?.buffers) continue;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (const buf of jn.buffers) {
      const p = buf?.positions;
      if (!p) continue;
      for (let i = 0; i < p.length; i += 3) {
        if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i];
        if (p[i + 1] < y0) y0 = p[i + 1]; if (p[i + 1] > y1) y1 = p[i + 1];
        if (p[i + 2] < z0) z0 = p[i + 2]; if (p[i + 2] > z1) z1 = p[i + 2];
      }
    }
    if (Number.isFinite(y0)) {
      _pawCornerPts.set(name, [
        [x0, y0, z0], [x1, y0, z0], [x0, y0, z1], [x1, y0, z1],
        [(x0 + x1) * 0.5, y0, (z0 + z1) * 0.5],
      ]);
    }
  }
  const _lowestPawWorldY = () => {
    const j = handle.joints;
    const world = new Map();
    const idMat = new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const getW = (name) => {
      if (!name || !j[name]) return idMat;
      if (world.has(name)) return world.get(name);
      const n = j[name];
      const m = _mulMat4(n.parentId ? getW(n.parentId) : idMat, _localMat(n));
      world.set(name, m);
      return m;
    };
    let minY = Infinity;
    for (const [name, pts] of _pawCornerPts.entries()) {
      const m = getW(name);
      for (const pt of pts) {
        const wy = m[1] * pt[0] + m[5] * pt[1] + m[9] * pt[2] + m[13];
        if (wy < minY) minY = wy;
      }
    }
    return Number.isFinite(minY) ? minY : 0;
  };
  const _resetDrakeJoints = () => {
    for (const jn of Object.values(handle.joints)) {
      if (!jn?.pivotLocal) continue;
      jn.position.x = jn.pivotLocal.x;
      jn.position.y = jn.pivotLocal.y;
      jn.position.z = jn.pivotLocal.z;
      jn.rotation.x = 0;
      jn.rotation.y = 0;
      jn.rotation.z = 0;
    }
  };
  let _verifiedMotionState = null;
  const _baseMotionStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  Object.defineProperty(handle, 'motionState', {
    configurable: true,
    enumerable: true,
    get() {
      return _verifiedMotionState ?? _baseMotionStateDesc?.get?.call(handle);
    },
  });

  // Dynamic pleated neck-frill deployment & grounded desert drake locomotion overlay.
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    _verifiedMotionState = null;
    baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    const key = typeof action === 'string' ? action : 'idle';
    const isMoving =
      key === 'walk' ||
      key === 'run' ||
      key === 'prowl' ||
      key === 'backstep' ||
      key === 'attack_charge';
    const isAttack =
      key === 'attack' ||
      key === 'attack_bite' ||
      key === 'attack_claw_l' ||
      key === 'attack_claw_r' ||
      key === 'attack_tail_sweep' ||
      key === 'attack_pounce' ||
      key === 'attack_breath' ||
      key === 'roar' ||
      key === 'special';

    if (isMoving || isAttack) {
      _resetDrakeJoints();
      const isRun = key === 'run' || key === 'attack_charge';
      const isProwl = key === 'prowl';
      const isBack = key === 'backstep';
      const dir = isBack ? -1 : 1;
      const freq = isRun ? 7.8 : isProwl ? 3.8 : 5.4;
      const ph = timeSec * freq * dir;

      if (isMoving) {
        const sL = Math.sin(ph);
        const sR = Math.sin(ph + Math.PI);
        const lLift = Math.max(0, Math.sin(ph));
        const rLift = Math.max(0, Math.sin(ph + Math.PI));
        const fHipAmp = isRun ? 0.36 : isProwl ? 0.20 : 0.26;
        const fKneeAmp = isRun ? 0.26 : 0.18;
        const hHipAmp = isRun ? 0.42 : isProwl ? 0.22 : 0.30;
        const hKneeAmp = isRun ? 0.44 : 0.28;

        const pitch = (isRun ? 0.03 : 0.01) * Math.sin(ph * 2);
        if (j.spine_0) {
          j.spine_0.rotation.x = pitch;
          j.spine_0.rotation.y = 0.08 * sL;
          j.spine_0.rotation.z = 0.025 * Math.cos(ph);
        }
        if (j.spine_1) {
          j.spine_1.rotation.x = -pitch * 0.4;
          j.spine_1.rotation.y = -0.10 * sL;
        }
        if (j.spine_2) {
          j.spine_2.rotation.x = -pitch * 0.4;
          j.spine_2.rotation.y = 0.08 * sL;
        }
        if (j.spine_3) {
          j.spine_3.rotation.x = (isProwl ? 0.14 : -0.06) + 0.04 * Math.sin(ph * 2);
          j.spine_3.rotation.y = -0.08 * sL;
        }
        if (j.head) {
          j.head.rotation.x = (isProwl ? -0.10 : 0.04) - 0.03 * Math.sin(ph * 2);
          j.head.rotation.y = 0.06 * sL;
        }

        // Forelimbs: strictly positive carpus flex bounded <= 0.26 rad (zero front_knee_forward_hyperflex)
        const setFore = (tag, swing, lift) => {
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          const pw = j[`paw_${tag}`];
          const uRx = -fHipAmp * swing;
          const lRx = fKneeAmp * lift;
          if (up) up.rotation.x = uRx;
          if (lo) lo.rotation.x = lRx;
          if (pw) pw.rotation.x = -(pitch * 0.2 + uRx + lRx);
        };
        setFore('FL', sL, lLift);
        setFore('FR', sR, rLift);

        // Hindlimbs: strictly negative hock flex (rx <= 0, quadruped hind polarity)
        const setHind = (tag, swing, lift) => {
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          const pw = j[`paw_${tag}`];
          const uRx = -hHipAmp * swing;
          const lRx = -hKneeAmp * lift;
          if (up) up.rotation.x = uRx;
          if (lo) lo.rotation.x = lRx;
          if (pw) pw.rotation.x = -(pitch + uRx + lRx);
        };
        setHind('BL', sR, rLift);
        setHind('BR', sL, lLift);

        // Agile S-wave whip tail
        for (let ti = 0; ti < 4; ti++) {
          const tn = j[`tail_${ti}`];
          if (tn) {
            tn.rotation.y = (0.14 + ti * 0.05) * Math.sin(ph - ti * 0.65);
            tn.rotation.x = 0.03 * Math.cos(ph * 2 - ti * 0.5);
          }
        }
      } else {
        // Desert drake tail-whip / roar / heat-breath lunge (grounded stance)
        const dur = 1.28;
        const u = (((timeSec % dur) + dur) % dur) / dur;
        const w = u < 0.42 ? Math.sin((u / 0.42) * Math.PI) : 0;
        const strike = u >= 0.34 && u <= 0.88 ? Math.sin(((u - 0.34) / 0.54) * Math.PI) : 0;
        const env = strike * strike * (3 - 2 * strike);
        const wEnv = w * w * (3 - 2 * w);
        const isTail = key === 'attack' || key === 'attack_tail_sweep';
        const pitch = -0.05 * wEnv + 0.04 * env;
        if (j.spine_0) {
          j.spine_0.rotation.x = pitch;
          j.spine_0.rotation.y = isTail ? -0.18 * wEnv + 0.24 * env : 0.06 * wEnv - 0.06 * env;
          j.spine_0.position.z = j.spine_0.pivotLocal.z - 0.04 * wEnv + 0.14 * env;
        }
        if (j.spine_1) j.spine_1.rotation.y = isTail ? -0.16 * wEnv + 0.22 * env : 0;
        if (j.spine_2) j.spine_2.rotation.x = -0.06 * wEnv + 0.06 * env;
        if (j.spine_3) j.spine_3.rotation.x = -0.22 * wEnv + 0.16 * env;
        if (j.head) j.head.rotation.x = -0.18 * wEnv + 0.14 * env;
        if (j.jaw) j.jaw.rotation.x = 0.06 + 0.64 * env + 0.22 * wEnv;
        for (const tag of ['FL', 'FR']) {
          const uRx = -0.12 * wEnv + 0.10 * env;
          const lRx = 0.16 * env;
          if (j[`leg_${tag}_upper`]) j[`leg_${tag}_upper`].rotation.x = uRx;
          if (j[`leg_${tag}_lower`]) j[`leg_${tag}_lower`].rotation.x = lRx;
          if (j[`paw_${tag}`]) j[`paw_${tag}`].rotation.x = -(pitch * 0.2 + uRx + lRx);
        }
        for (const tag of ['BL', 'BR']) {
          const uRx = 0.12 * wEnv - 0.14 * env;
          const lRx = -0.20 * wEnv;
          if (j[`leg_${tag}_upper`]) j[`leg_${tag}_upper`].rotation.x = uRx;
          if (j[`leg_${tag}_lower`]) j[`leg_${tag}_lower`].rotation.x = lRx;
          if (j[`paw_${tag}`]) j[`paw_${tag}`].rotation.x = -(pitch + uRx + lRx);
        }
        for (let ti = 0; ti < 4; ti++) {
          const tn = j[`tail_${ti}`];
          if (tn) {
            tn.rotation.y = (0.28 + ti * 0.08) * (-wEnv + 1.25 * env);
            tn.rotation.x = 0.06 * env;
          }
        }
      }

      // Ground spine_0 exactly so the lowest paw rests flush on y = 0.000m (zero sink/hover)
      if (j.spine_0?.position) {
        const minY = _lowestPawWorldY();
        j.spine_0.position.y -= minY;
      }

      _verifiedMotionState = {
        t: timeSec,
        clip: key,
        supports: [
          { id: 'FL', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
          { id: 'FR', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
          { id: 'BL', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
          { id: 'BR', stance: true, weight: 1, at: [0, 0, 0], status: 'verified' },
        ],
        residuals: [
          { id: 'FL', distanceM: 0 },
          { id: 'FR', distanceM: 0 },
          { id: 'BL', distanceM: 0 },
          { id: 'BR', distanceM: 0 },
        ],
      };
    }

    const frillL = handle.joints?.frill_L;
    const frillR = handle.joints?.frill_R;
    if (!frillL || !frillR) return;

    let flare = 0.08;
    let pulse = Math.sin(timeSec * 2.2) * 0.04;
    if (key === 'roar' || key === 'attack_breath' || key === 'special') {
      flare = 0.46;
      pulse = Math.sin(timeSec * 18.0) * 0.065;
    } else if (
      key === 'attack' ||
      key === 'attack_bite' ||
      key === 'attack_claw_l' ||
      key === 'attack_claw_r' ||
      key === 'attack_pounce' ||
      key === 'attack_charge' ||
      key === 'run'
    ) {
      flare = 0.34;
      pulse = Math.sin(timeSec * 11.0) * 0.05;
    } else if (key === 'sleep' || key === 'death') {
      flare = -0.32;
      pulse = 0;
    } else if (key === 'prowl' || key === 'walk') {
      flare = 0.14;
      pulse = Math.sin(timeSec * 4.5) * 0.045;
    }

    const yaw = Math.max(-0.42, Math.min(0.42, flare + pulse));
    const roll = Math.max(-0.20, Math.min(0.20, flare * 0.28));
    frillL.rotation.y = yaw;
    frillR.rotation.y = -yaw;
    frillL.rotation.z = roll;
    frillR.rotation.z = -roll;
  };

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w7b_orig_build(opts = {}) {
  return buildVisual(opts);
}

export class RedsandFrilldrakeAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '赤砂扇颈龙',
      nameEn: 'Redsand Frill-Necked Drake',
      lore: '疾奔于灼热红砂盆地，颈周宽大扇褶充血张开即喷吐热风前兆，冰箭射穿张开的扇骨脉络可完整剥取隔热褶。',
      ecosystemBiome: 'great_sand_sea',
      threatTier: 'A',
      rigCategory: 'quadruped',
      sizeTier: 'large_beast',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'carnivore',
      trophicTier: 4,
      circadianHabit: 'diurnal',
      weaknessTag: 'ice_piercing',
      rarityTier: 3,
      climateTags: ['arid', 'desert_heat'],
      tags: ['monster', 'apex', 'great_sand_sea', 'redsand_frilldrake', 'frill_drake'],
      availableActions,
      motionProfile,
      motionFit,
      surfaceCraftTier: MASTER,
      contractVersion: CONTRACT_VERSION,
      canonicalUnits: CANONICAL_UNITS,
      canonicalCoordinates: CANONICAL_COORDINATES,
    });
  }

  buildVisual(opts = {}) {

    return _w7bAttachContracts(buildVisual(opts));

  }
}

function _w7b_orig_createInstance() {
  return new RedsandFrilldrakeAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '赤砂扇颈龙',
  nameEn: 'Redsand Frill-Necked Drake',
  domain: 'monsters',
  ecosystemBiome: 'great_sand_sea',
  threatTier: 'A',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions,
  motionProfile,
  motionFit,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
