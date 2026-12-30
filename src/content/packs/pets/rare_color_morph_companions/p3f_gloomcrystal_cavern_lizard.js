/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_gloomcrystal_cavern_lizard.js
 * Session 5 Phase 3 (Wave P3F22 / Seat neon04) standalone Creature V3.2 module:
 * `c9_pet_gloomcrystal_cavern_lizard` (pack_c9_rare_color_morph_companions).
 *
 * Gloomcrystal Cavern Lizard (幽晶地底蜥):
 * - Rare subterranean crystal-armored riding lizard sculpted with continuous
 *   `axialProfile` + `loft` + `loftSocketPlug`: deep obsidian-slate heavy-scaled
 *   armored torso, prismatic violet/indigo glowing crystal clusters along the
 *   dorsal ridge, brow ridges, and tail crest (Skill 13 `glass`
 *   and `emissive_rune` material channels), worn subterranean miner's leather
 *   riding saddle with brass buckles and cave-lantern gear, low-slung reptilian
 *   neck (`neck_0` -> `neck_1`), armored head with glowing slit-pupil cavern
 *   eyes and `oralSculpt` sharp teeth + forked tongue (`oral: mouth.meta`),
 *   and a long flexible 4-segment lizard tail (`tail_0` -> `tail_1` -> `tail_2`
 *   -> `tail_3`).
 * - Muscular sprawling 3-segment reptile limbs (`leg_{FL,FR,BL,BR}_upper` ->
 *   `_lower` -> `hoof_{FL,FR,BL,BR}`) with 4-toed rock-climbing claws grounded
 *   flush at y = 0, wired with `JointConstraints` and `motionFit`
 *   (`preset: 'plantigrade'`, `muzzle` anchor) for `graze`, `prowl`,
 *   `attack_bite`, and `attack_tail_sweep`.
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
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "lizardfolk_reptile",
  archetype: "digitigrade_predator",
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
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#6ce6ff",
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
        -0.14,
        0.04,
        0.12
      ],
      "max": [
        -0.1,
        0.08,
        0.16
      ]
    },
    "center": [
      -0.12,
      0.06,
      0.14
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8b832",
    "eyelidHex": "#6a38a8",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b832",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.12,
        0.04,
        0.12
      ],
      "max": [
        0.16,
        0.08,
        0.16
      ]
    },
    "center": [
      0.14,
      0.06,
      0.14
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8b832",
    "eyelidHex": "#6a38a8",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b832",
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


export const ASSET_ID = 'c9_pet_gloomcrystal_cavern_lizard';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.02;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.62,
  moodTint: Object.freeze([0.92, 0.78, 0.24]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.14, 0.04, 0.12], max: [-0.1, 0.08, 0.16] }, center: [-0.12, 0.06, 0.14], facing: [-1, 0, 0], voxelSize: 0.02, pupilShape: 'VerticalSlit', irisHex: '#e8b832', eyelidHex: '#6a38a8', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.12, 0.04, 0.12], max: [0.16, 0.08, 0.16] }, center: [0.14, 0.06, 0.14], facing: [1, 0, 0], voxelSize: 0.02, pupilShape: 'VerticalSlit', irisHex: '#e8b832', eyelidHex: '#6a38a8', nocturnal: true },
]);

function sculptHeadWithMat(rigHandle, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone('head', parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => {
      if (color) g.set(x - a, y - b, z - c, color, mat);
    };
    const clear = (x, y, z) => {
      g.clear(x - a, y - b, z - c);
    };
    const rod = (nodes, color, mat = 1) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: mat, stepsPerSeg: 44 }
      );
    };
    const loft = (profile, start, end, shade) => {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const res = typeof shade === 'function'
              ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy))
              : shade;
            if (res == null) continue;
            if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
            else point(x, y, z, res, 1);
          }
        }
      }
    };
    draw({ point, clear, rod, loft });
  });
}


export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'prowl',
  strideHz: 1.38,
  breathHz: 0.3,
  breath: 0.008,
  sway: 0.072,
  counter: 0.064,
  curiosity: 0.16,
  tailLag: 0.72,
  crestLag: 0.18,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'special',
  'backstep',
  'roar',
  'graze',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Sprawling rock-climbing claw foot pivot sits at y = 5 voxels (0.10m); sole & claws rest flush at y = 0.
// Head pivot sits at [0, 25, 42]; reptilian snout tip sits at [0, 15, 66] -> local [0, -10, 24] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -10 * VOXEL_SIZE, 24 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const PAL = Object.freeze({
  // Deep obsidian-slate heavy-scaled lizard armor
  scaleObsidian: 0x1a1f2b,
  scaleDeep: 0x262e40,
  scaleSlate: 0x364156,
  scaleHighlight: 0x4b5872,
  bellySlate: 0x64748b,
  bellyPale: 0x94a3b8,
  // Bioluminescent violet & indigo prismatic crystal clusters
  crystalIndigo: 0x4f46e5,
  crystalViolet: 0x8b5cf6,
  crystalGlow: 0xc084fc,
  crystalCore: 0xe9d5ff,
  crystalCyan: 0x38bdf8,
  // Subterranean miner's leather riding saddle & brass gear
  saddleDark: 0x452715,
  saddleLeather: 0x6b3e22,
  saddleTrim: 0x8c5530,
  ropeTan: 0xc2a070,
  brassBuckle: 0xd97706,
  lanternGlow: 0xfef08a,
  // Rock-climbing claws & pads
  clawDark: 0x1e293b,
  clawTip: 0xcbd5e1,
  padIndigo: 0x312e81,
  // Glowing cavern slit-pupil eyes
  eyeGlow: 0x6ce6ff,
  eyeGold: 0xfacc15,
  eyeSlit: 0x0f172a,
  eyeGlint: 0xffffff,
  // Oral cavity, sharp fangs & forked luminescent tongue
  palate: 0x4c1d57,
  gum: 0x7e3b7a,
  tongue: 0xa78bfa,
  fangIvory: 0xf1f5f9,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Heavy armored obsidian-slate reptile scales with faint glowing indigo seam veins
function shadeLizardScale(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Broad pale-slate ventral belly scutes
  if (ny < -0.45) {
    return (z % 3 === 0) ? PAL.bellySlate : PAL.bellyPale;
  }
  // Faint bioluminescent indigo crystal veins pulsing between dorsal armor plates
  const vein = Math.sin(z * 0.35 + Math.abs(x) * 0.45) * Math.cos(y * 0.4 - z * 0.2);
  if (ny > 0.2 && vein > 0.78) {
    return vein > 0.88 ? PAL.crystalViolet : PAL.crystalIndigo;
  }
  // Thick overlapped dorsal armored scute rows
  const isRidge = ((z + Math.abs(x)) % 4 === 0) && ny > 0.1;
  if (isRidge) return n > 0.4 ? PAL.scaleHighlight : PAL.scaleSlate;
  if (ny > 0.55) return n > 0.5 ? PAL.scaleObsidian : PAL.scaleDeep;
  if (Math.abs(nx) > 0.65) return n > 0.55 ? PAL.scaleSlate : PAL.scaleDeep;
  return n > 0.5 ? PAL.scaleDeep : PAL.scaleObsidian;
}

function shadeLizardHead(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  if (z >= 63 && Math.abs(nx) > 0.25 && Math.abs(nx) < 0.55 && ny > 0.0) {
    return PAL.scaleObsidian;
  }
  if (ny > 0.45 && (z % 4 === 0)) return PAL.scaleHighlight;
  if (ny < -0.45) return PAL.bellySlate;
  return n > 0.5 ? PAL.scaleDeep : PAL.scaleObsidian;
}

function shadeLizardLeg(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  if (y <= 6) return PAL.scaleObsidian;
  if (ny > 0.3 && (y % 4 === 0)) return PAL.crystalIndigo;
  return n > 0.5 ? PAL.scaleSlate : PAL.scaleDeep;
}

function applyMaterialChannel(node, channelKey) {
  if (!node || !Array.isArray(node.buffers)) return;
  for (const buf of node.buffers) {
    buf.materialKey = channelKey;
  }
}

// Helper to sculpt a faceted prismatic violet/indigo crystal spire
function drawCrystalSpire(draw, x0, y0, z0, dx, dy, dz, baseR, steps) {
  for (let i = 0; i <= steps; i++) {
    const t = i / Math.max(1, steps);
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const cz = Math.round(z0 + dz * t);
    const r = Math.max(0, Math.round(baseR * (1 - t * 0.85)));
    for (let ox = -r; ox <= r; ox++) {
      for (let oz = -r; oz <= r; oz++) {
        if (Math.abs(ox) + Math.abs(oz) <= r + 1) {
          const isEdge = Math.abs(ox) === r || Math.abs(oz) === r;
          const col =
            t > 0.8
              ? PAL.crystalCore
              : t > 0.5
                ? isEdge
                  ? PAL.crystalGlow
                  : PAL.crystalViolet
                : isEdge
                  ? PAL.crystalCyan
                  : PAL.crystalIndigo;
          draw.point(cx + ox, cy, cz + oz, col);
        }
      }
    }
  }
}

// Low-slung broad armored cavern lizard trunk
const TRUNK_PROFILE = axialProfile([
  [-32, 20.0, 5.2, 4.8],
  [-26, 21.0, 9.6, 8.2],
  [-16, 21.5, 12.6, 9.6],
  [-4, 21.5, 13.8, 10.2],
  [8, 22.0, 13.4, 10.2],
  [18, 22.5, 11.4, 9.4],
  [26, 23.0, 8.6, 8.0],
  [30, 23.5, 6.2, 6.2],
]);

// Muscular low-slung reptilian neck leading slightly up to the heavy skull
const NECK_PROFILE = axialProfile([
  [18, 22.5, 8.2, 7.8],
  [24, 23.0, 7.8, 7.4],
  [30, 24.0, 7.2, 7.0],
  [36, 25.2, 6.6, 6.6],
  [42, 26.2, 6.0, 6.2],
  [44, 26.6, 5.6, 5.8],
]);

// Broad armored reptilian head with proven zero-defect oral proportions (shifted to y = 27.8 -> 14.6)
const HEAD_PROFILE = axialProfile([
  [32, 27.2, 5.4, 5.4],
  [36, 27.2, 5.4, 5.4],
  [40, 27.8, 6.8, 7.0],
  [44, 26.8, 7.6, 7.8],
  [48, 24.8, 7.2, 7.4],
  [52, 22.4, 6.4, 6.6],
  [56, 20.0, 5.8, 5.8],
  [60, 17.8, 5.2, 5.0],
  [63, 16.0, 4.6, 4.2],
  [66, 14.6, 3.8, 3.2],
  [68, 13.8, 2.6, 2.2],
]);

// Long muscular 4-segment tapering lizard tail sweeping gracefully behind the pelvis
const TAIL_PROFILE = axialProfile([
  [-78, 8.0, 1.4, 1.6],
  [-68, 10.5, 2.4, 2.6],
  [-56, 13.5, 3.8, 3.8],
  [-44, 16.8, 5.4, 5.0],
  [-32, 19.6, 7.2, 6.4],
  [-24, 20.8, 8.4, 7.4],
  [-18, 21.2, 9.2, 8.0],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.14, 0.14], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.24 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.26, 0.44], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.34 }),
    head: jointLimits('head', false, { rx: [-0.26, 0.42], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.34 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.14, 0.14], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.14, 0.14], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.22], ry: [-0.4, 0.4], rz: [-0.16, 0.16], bend: 0.4 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.22, 0.22], ry: [-0.44, 0.44], rz: [-0.16, 0.16], bend: 0.44 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.48 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.58], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.46 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.68], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
    hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.4, 0.4], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.36 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.58], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.46 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.68], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
    hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.4, 0.4], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.36 }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.52, 0.56], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.46 }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.64, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
    hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.4, 0.4], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.36 }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.52, 0.56], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.46 }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.64, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.48 }),
    hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.4, 0.4], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.36 }),
  };
}

function buildLizardRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated reptilian mouth with sharp fangs & forked luminescent tongue via oralSculpt
  const hinge = [0, 23, 46];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge,
    lip: (z) => Math.round(23.0 - Math.max(0, z - 46) * 0.42),
    tip: 66,
    skin: shadeLizardHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const torsoPlug = loftSocketPlug(TRUNK_PROFILE, -2, -1, 0.28, 3);
  const neck0Plug = loftSocketPlug(NECK_PROFILE, 24, -1, 0.36, 3);
  const headPlug = loftSocketPlug(HEAD_PROFILE, 42, -1, 0.4, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -30, 1, 0.44, 3);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -42, 1, 0.48, 3);
  const tail2Plug = loftSocketPlug(TAIL_PROFILE, -54, 1, 0.52, 3);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: buildJointLimits(),
    motionFit,
    motionProfile,
    availableActions,
    lodStep: 2,
  });


  // I6-W14: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w14OrigBone = model.bone;
  const _w14EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
const _w14ResolveMat_LUT = [
  [26, 31, 43, 'scale', null],
  [38, 46, 64, 'scale', null],
  [54, 65, 86, 'scale', null],
  [75, 88, 114, 'scale', null],
  [100, 116, 139, 'scale', null],
  [148, 163, 184, 'scale', null],
  [79, 70, 229, 'glass', null],
  [139, 92, 246, 'glass', null],
  [56, 189, 248, 'glass', null],
  [192, 132, 252, 'emissive_rune', null],
  [233, 213, 255, 'emissive_rune', null],
  [69, 39, 21, 'fur', null],
  [107, 62, 34, 'fur', null],
  [140, 85, 48, 'fur', null],
  [194, 160, 112, 'fabric', null],
  [217, 119, 6, 'brass', null],
  [254, 240, 138, 'emissive_rune', null],
  [30, 41, 59, 'plaster', null],
  [203, 213, 225, 'plaster', null],
  [241, 245, 249, 'plaster', null],
  [49, 46, 129, 'skin_living', null],
  [76, 29, 87, 'skin_living', null],
  [126, 59, 122, 'skin_living', null],
  [167, 139, 250, 'skin_living', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  model.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = (/ear_/.test(name) ? 'emissive_rune' : 'scale');
    return _w14OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = _w14ResolveMat(name, r, gr, b, primaryMat);
        if (nextKey !== curKey) {
          cells[i] = ((_w14EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(model);

  // 1. PELVIS (armored obsidian-slate hindquarters with glowing hip crystal studs, z = -31..0)
  part('pelvis', 'root', [0, 21, -15], [-15, 10, -33], [15, 38, 2], (draw) => {
    draw.loft(TRUNK_PROFILE, -31, 0, shadeLizardScale);
    // Prismatic rump crystal cluster rising along posterior spine
    drawCrystalSpire(draw, 0, 29, -18, 0, 8, -3, 2, 8);
    drawCrystalSpire(draw, -3, 28, -22, -2, 6, -2, 1.5, 6);
    drawCrystalSpire(draw, 3, 28, -22, 2, 6, -2, 1.5, 6);
  });

  // 2. TORSO (broad bare scaled ribcage + prismatic shoulder crystal spire ready for decoupled swappable saddles)
  part('torso', 'pelvis', [0, 21, -2], [-16, 10, torsoPlug.from - 1], [16, 46, 30], (draw) => {
    torsoPlug.draw(draw.loft, () => PAL.scaleObsidian);
    draw.loft(TRUNK_PROFILE, -2, 28, shadeLizardScale);

    // Tall central prismatic shoulder crystal spire & flanking shards ahead of seat zone
    drawCrystalSpire(draw, 0, 30, 18, 0, 14, -2, 2.4, 14);
    drawCrystalSpire(draw, -3, 30, 16, -2, 9, -2, 1.6, 9);
    drawCrystalSpire(draw, 3, 30, 16, 2, 9, -2, 1.6, 9);
    drawCrystalSpire(draw, 0, 30, 23, 0, 9, 1, 1.8, 9);
  });

  // 4. NECK_0 (continuous armored reptilian neck with glowing crystal neck spikes, z = 24..43)
  part('neck_0', 'torso', [0, 23, 24], [-10, 14, neck0Plug.from - 1], [10, 38, 45], (draw) => {
    neck0Plug.draw(draw.loft, () => PAL.scaleObsidian);
    draw.loft(NECK_PROFILE, 24, 43, shadeLizardScale);
    drawCrystalSpire(draw, 0, 30, 29, 0, 6, -1, 1.5, 6);
    drawCrystalSpire(draw, 0, 31, 37, 0, 5, -1, 1.4, 5);
  });

  // 5. HEAD (armored reptilian skull, glowing slit-pupil cavern eyes, sharp upper fangs, oralSculpt upper jaw)
  sculptHeadWithMat(model, 'neck_0', [0, 25, 42], [-10, 11, headPlug.from - 1], [10, 37, 70], (draw) => {
    // Transverse cheek/jowl housing rod BEFORE headPlug & draw.loft(..., mouth.upper)
    draw.rod([[-6.6, 23.5, 44.0, 4.4], [6.6, 23.5, 44.0, 4.4]], () => PAL.scaleDeep);
    headPlug.draw(draw.loft, () => PAL.scaleObsidian);
    draw.loft(HEAD_PROFILE, 38, 68, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === PAL.gum || c === PAL.palate || c === mouth.meta.throat) && (Math.abs(u) > 0.58 || z >= 64)) {
        return shadeLizardHead(x, y, z, v, u);
      }
      return c;
    });

    // Option B recessed living cavern slit-pupil eyes beneath crystal-violet brow ridge
    for (const s of [-1, 1]) {
      for (let ey = 27; ey <= 30; ey++) {
        for (let ez = 47; ez <= 50; ez++) {
          draw.clear(s * 7, ey, ez);
          draw.clear(s * 8, ey, ez);
        }
      }
      // Solid dark orbital backing
      for (let ey = 27; ey <= 28; ey++) {
        for (let ez = 48; ez <= 49; ez++) {
          draw.point(s * 5, ey, ez, 0x0c0a12);
          draw.point(s * 6, ey, ez, 0x120e1a);
        }
      }
      // Layered orthogonal eye_cornea (amber-gold iris, vertical slit, bright glint)
      for (let ey = 27; ey <= 28; ey++) {
        for (let ez = 48; ez <= 49; ez++) {
          const col = (ey === 28 && ez === 49)
            ? PAL.eyeGlint
            : (ey === 28 && ez === 48 ? PAL.eyeSlit : (ez === 49 ? PAL.eyeGold : PAL.eyeGlow));
          draw.point(s * 6, ey, ez, col, 'eye_cornea');
          draw.point(s * 7, ey, ez, col, 'eye_cornea');
        }
      }
      // Upper eyelid shutter & 1-voxel crystal-violet brow overhang
      for (let ez = 47; ez <= 50; ez++) {
        draw.point(s * 7, 29, ez, PAL.crystalViolet, 'eyelid_skin');
        draw.point(s * 7, 30, ez, PAL.scaleObsidian, 'eyelid_skin');
        draw.point(s * 8, 29, ez, PAL.crystalViolet, 'eyelid_skin');
      }
    }
  });

  // 7. JAW (articulated reptilian lower jaw with sharp fangs & luminescent forked tongue via oralSculpt)
  part('jaw', 'head', hinge, [-9, 10, 42], [9, 27, 67], (draw) => {
    draw.loft(HEAD_PROFILE, 45, 67, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === PAL.gum || c === PAL.tongue || c === mouth.meta.throat) && (Math.abs(u) > 0.58 || z >= 64)) {
        return shadeLizardHead(x, y, z, v, u);
      }
      return c;
    });
    // Sharp reptilian fangs along lateral lower jaw rim
    for (const s of [-1, 1]) {
      for (const zf of [54, 58, 62]) {
        draw.point(s * 3, 17, zf, PAL.fangIvory);
      }
    }
  });

  // 8-9. GLOWING PRISMATIC BROW/CHEEK CRYSTAL CLUSTERS (`ear_L`, `ear_R`, Skill 13 emissive_rune)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -14 : 4;
    const x1 = s < 0 ? -4 : 14;
    part(`ear_${tag}`, 'head', [s * 6, 30, 42], [x0, 27, 36], [x1, 41, 49], (draw) => {
      // Swept-back prismatic brow crystal crown horn + smaller side crystal shard
      drawCrystalSpire(draw, s * 6, 30, 43, s * 5, 9, -4, 1.8, 9);
      drawCrystalSpire(draw, s * 6, 29, 46, s * 4, 5, -2, 1.3, 5);
    });
  }

  // 10-13. LONG FLEXIBLE 4-SEGMENT CRYSTAL-CRESTED LIZARD TAIL (`tail_0` -> `tail_1` -> `tail_2` -> `tail_3`)
  part('tail_0', 'pelvis', [0, 20, -30], [-9, 11, -44], [9, 34, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => PAL.scaleObsidian);
    draw.loft(TAIL_PROFILE, -42, -30, shadeLizardScale);
    drawCrystalSpire(draw, 0, 24, -36, 0, 8, -3, 1.8, 8);
  });

  part('tail_1', 'tail_0', [0, 17, -42], [-7, 9, -56], [7, 29, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => PAL.scaleObsidian);
    draw.loft(TAIL_PROFILE, -54, -42, shadeLizardScale);
    drawCrystalSpire(draw, 0, 20, -48, 0, 7, -3, 1.6, 7);
  });

  part('tail_2', 'tail_1', [0, 14, -54], [-6, 4, -82], [6, 25, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => PAL.scaleObsidian);
    draw.loft(TAIL_PROFILE, -78, -54, shadeLizardScale);
    drawCrystalSpire(draw, 0, 16, -60, 0, 6, -3, 1.4, 6);
    // Glowing violet-indigo prismatic crystal tail tip
    drawCrystalSpire(draw, 0, 12, -72, 0, 5, -4, 1.4, 5);
    drawCrystalSpire(draw, 0, 8, -77, 0, 1, -4, 1.2, 4);
  });

  // 14-25. FOUR MUSCULAR SPRAWLING REPTILE LIMBS WITH 4-TOED ROCK-CLIMBING CLAWS FLUSH AT y = 0
  const legs = [
    ['FL', 'torso', -1, 14, 16],
    ['FR', 'torso', 1, 14, 16],
    ['BL', 'pelvis', -1, -18, -19],
    ['BR', 'pelvis', 1, -18, -19],
  ];

  for (const [idTag, parentBone, s, zHip, zFoot] of legs) {
    const xHip = s * 11;
    const xKnee = s * 16;
    const xFoot = s * 17;
    const xMin = Math.min(xHip, xFoot) - 6;
    const xMax = Math.max(xHip, xFoot) + 6;
    const zMin = Math.min(zHip, zFoot) - 6;
    const zMax = Math.max(zHip, zFoot) + 8;

    // Muscular sprawling upper reptile leg sweeping outward from trunk to elbow/knee (y = 11..22)
    part(`leg_${idTag}_upper`, parentBone, [xHip, 19, zHip], [xMin, 9, zMin], [xMax, 25, zMax], (draw) => {
      draw.rod(
        [
          [xHip - s * 2, 20.5, zHip, 4.2],
          [xHip + s * 1, 18.5, zHip, 3.8],
          [xKnee, 13.5, zFoot, 3.4],
        ],
        shadeLizardLeg,
      );
    });

    // Sturdy lower reptile forearm/shin descending to ankle (y = 4..15)
    part(`leg_${idTag}_lower`, `leg_${idTag}_upper`, [xKnee, 13, zFoot], [xMin, 3, zMin], [xMax, 17, zMax], (draw) => {
      draw.rod(
        [
          [xKnee, 14.0, zFoot, 3.3],
          [xFoot, 9.0, zFoot, 2.9],
          [xFoot, 5.0, zFoot, 2.8],
        ],
        shadeLizardLeg,
      );
    });

    // Broad 4-toed rock-climbing clawed lizard foot resting strictly flush at y = 0 (y = 0..6)
    part(`hoof_${idTag}`, `leg_${idTag}_lower`, [xFoot, 5, zFoot], [xMin, 0, zMin], [xMax, 7, zMax + 2], (draw) => {
      // Foot palm pad flush at y = 0
      for (let y = 0; y <= 5; y++) {
        const r = y <= 1 ? 3.2 : 2.6;
        for (let dx = -3; dx <= 3; dx++) {
          for (let dz = -3; dz <= 3; dz++) {
            if (dx * dx + dz * dz <= r * r) {
              draw.point(xFoot + dx, y, zFoot + dz, y === 0 ? PAL.padIndigo : PAL.scaleDeep);
            }
          }
        }
      }
      // Four fanned rock-climbing toes with sharp curved obsidian-ivory claws touching y = 0
      const toeOffsets = [
        [-2.4, 3.6],
        [-0.8, 4.6],
        [1.0, 4.6],
        [2.6, 3.2],
      ];
      for (const [tdx, tdz] of toeOffsets) {
        draw.rod(
          [
            [xFoot + tdx * 0.45, 2.2, zFoot + tdz * 0.45, 1.1],
            [xFoot + tdx * 0.9, 1.0, zFoot + tdz * 0.9, 0.9],
            [xFoot + tdx * 1.15, 0.4, zFoot + tdz * 1.15, 0.7],
          ],
          (x, y, z) => (z >= zFoot + tdz * 0.95 ? PAL.clawTip : y <= 0.6 ? PAL.padIndigo : PAL.clawDark),
        );
        draw.point(Math.round(xFoot + tdx), 0, Math.round(zFoot + tdz), PAL.clawTip);
      }
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = availableActions;

  // Tag Skill 13 glowing crystal material channels onto dorsal & brow crystal clusters and crystal tail tip
  // Biological scaled tail_2 kept as 'scale'; only crystal spires receive 'glass'/'emissive_rune' via LUT.
  applyMaterialChannel(handle.joints.ear_L, 'emissive_rune');
  applyMaterialChannel(handle.joints.ear_R, 'emissive_rune');

  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildLizardRig(ASSET_ID, ctx);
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const LIZARD_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '幽晶地底蜥',
  nameEn: 'Gloomcrystal Cavern Lizard',
  sizeTier: 'large_beast',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildLizardRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '幽晶地底蜥',
  nameEn: 'Gloomcrystal Cavern Lizard',
  lore: '深井萤石溶洞驯化的黑曜青灰厚鳞骑乘岩蜥，沿脊背、眉骨与长尾生长散发幽紫与靛蓝微光的棱柱晶簇，强健外展四肢配攀岩利爪，背负地底矿工皮革骑鞍与探洞提灯。',
  category: 'fauna',
  subCategory: 'rare_subterranean_mount',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.92, h: 0.92, d: 2.9 }),
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'cavern_lizard', 'saddle_mount']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 146,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['scale', 'glass', 'emissive_rune', 'fur', 'fabric', 'brass', 'skin_living', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'gloomcrystal_cavern_lizard',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  availableActions,
  motionFit,
  polymorphicInstance: LIZARD_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
