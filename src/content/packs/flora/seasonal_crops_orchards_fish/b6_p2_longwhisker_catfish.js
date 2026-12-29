/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_longwhisker_catfish.js
 * S5_PHASE2 Wave P2F25 Seat neon04:
 * `c7_life_longwhisker_catfish` (packId: `pack_c7_seasonal_crops_orchards_fish`)
 * 长须大鲶 / Long-Whiskered Marsh Catfish.
 *
 * Creature V3.2 upgrades:
 * - Multi-segment continuous flexible benthic catfish spine (`spine_0 -> spine_1 -> spine_2
 *   -> spine_3 -> tail_0 -> tail_1 -> tail_2`) lofted seamlessly via `axialProfile`, `sculptor`,
 *   and `loftSocketPlug` from broad flat head to rounded paddle-shaped caudal fin.
 * - Smooth scaleless dark mud-grey body with clouded mottling and broad pale-cream belly,
 *   wide flat predatory mouth articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`) with sealed cranial throat wall.
 * - Two pairs of articulated flowing sensory barbels (`barbel_upper_L/R` on `head`,
 *   `barbel_lower_L/R` on `jaw`), small forward dorsal fin (`fin_dorsal`), paired pectoral and
 *   pelvic fins (`fin_pectoral_L/R`, `fin_pelvic_L/R`), and long continuous ribbon anal fin
 *   (`fin_anal_0`, `fin_anal_1`).
 * - Paired with `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'gel'`, `base`
 *   support + `muzzle` ambush anchor), grounded flush at `y = 0` on both LOD0 and LOD1.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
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
        -0.0504,
        0.0336,
        0.0672
      ],
      "max": [
        -0.042,
        0.0504,
        0.084
      ]
    },
    "center": [
      -0.0462,
      0.042,
      0.0756
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0084,
    "pupilShape": "Round",
    "irisHex": "#c9a84a",
    "eyelidHex": "#4b4a3c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#c9a84a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0504,
        0.0336,
        0.0672
      ],
      "max": [
        0.0588,
        0.0504,
        0.084
      ]
    },
    "center": [
      0.0546,
      0.042,
      0.0756
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0084,
    "pupilShape": "Round",
    "irisHex": "#c9a84a",
    "eyelidHex": "#4b4a3c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#c9a84a",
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


export const ASSET_ID = 'c7_life_longwhisker_catfish';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
const VOXEL_SIZE_M = 0.0084; // 8.4mm per voxel (~0.66m long broad-headed marsh catfish)

const evenLo = (v) => Math.floor(v / 2) * 2;

/* ============================================================================
 * 1. Marsh Catfish Palette (Scaleless Mud-Grey, Clouded Mottling, Pale Belly)
 * ========================================================================== */

const PAL = Object.freeze({
  skinDark: paint('plaster', 0x2a2624),
  skinMud: paint('plaster', 0x453f3a),
  skinCloud: paint('plaster', 0x645c54),
  skinHighlight: paint('plaster', 0x7d746a),
  bellyPale: paint('plaster', 0xe2dfd9),
  bellyCream: paint('plaster', 0xc9c4bc),
  underCore: paint('plaster', 0x575049),
  finDark: paint('scale', 0x3c3733),
  finEdge: paint('scale', 0x9c958d),
  barbelBase: paint('plaster', 0x4f4842),
  barbelTip: paint('plaster', 0x948c83),
  eyeGold: 0xc9a84a,
  eyeDark: 0x11100f,
  eyeGlint: 0xf5f2eb,
  throat: 0x462024,
  gum: 0x2e2420,
  palate: 0xa65e65,
  tongue: 0xc27078,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Aquatic MotionFit & Action Contracts
 * ========================================================================== */


function partMat(bone, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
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
    draw({ point, clear, rod, loft });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.79, 0.66, 0.29]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.0504, 0.0336, 0.0672], max: [-0.042, 0.0504, 0.084] }, center: [-0.0462, 0.042, 0.0756], facing: [-1, 0, 0], voxelSize: 0.0084, pupilShape: 'Round', irisHex: '#c9a84a', eyelidHex: '#4b4a3c', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.0504, 0.0336, 0.0672], max: [0.0588, 0.0504, 0.084] }, center: [0.0546, 0.042, 0.0756], facing: [1, 0, 0], voxelSize: 0.0084, pupilShape: 'Round', irisHex: '#c9a84a', eyelidHex: '#4b4a3c', nocturnal: true },
]);

export const CATFISH_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'canid_lunge_bite',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'prowl',
  strideHz: 1.56,
  sway: 0.078,
  lateral: 0.024,
  counter: 0.048,
  wingAsymmetry: 0.06,
  glideRatio: 0.44,
  wingLag: 0.47,
  tailLag: 0.84,
  crestLag: 0.21,
  curiosity: 0.27,
  breathHz: 0.6,
  breath: 0.008,
  windup: 0.28,
  strike: 0.15,
  recovery: 0.36,
});

export const CATFISH_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'sleep',
  'death',
]);

export const CATFISH_JOINT_LIMITS = Object.freeze({
  spine_1: jointLimits('spine_1', false, { rx: [-0.22, 0.22], ry: [-0.38, 0.38], rz: [-0.15, 0.15] }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.24, 0.24], ry: [-0.45, 0.45], rz: [-0.16, 0.16] }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.26, 0.26], ry: [-0.52, 0.52], rz: [-0.18, 0.18] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.58, 0.58], rz: [-0.2, 0.2] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.3, 0.3], ry: [-0.65, 0.65], rz: [-0.22, 0.22] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.32], ry: [-0.7, 0.7], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.2, 0.2], ry: [-0.26, 0.26], rz: [-0.14, 0.14] }),
});

// Broad-headed, laterally compressed rear catfish profile [z, centreY, rx, ry] from tail base (-33) to wide flat snout (+36)
const CATFISH_SECTIONS = axialProfile([
  [-33, 13.0, 1.6, 5.4],
  [-27, 13.0, 2.3, 5.5],
  [-20, 13.0, 3.2, 5.6],
  [-13, 13.0, 4.6, 6.2],
  [-5, 13.2, 6.4, 6.8],
  [3, 13.3, 8.0, 7.2],
  [11, 13.4, 8.8, 7.3],
  [18, 13.3, 8.9, 6.8],
  [23, 13.2, 8.2, 5.8],
  [28, 13.1, 6.8, 4.7],
  [32, 13.0, 5.2, 3.6],
  [35, 13.0, 3.6, 2.5],
  [36, 13.0, 2.8, 2.0],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const CATFISH_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -13 * VOXEL_SIZE_M, 0]),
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
 * 3. Smooth Scaleless Cloud-Mottled Catfish Skin Shaders
 * ========================================================================== */

function shadeCatfishBody(x, y, z, v) {
  // Broad pale-grey/cream smooth belly
  if (v <= -0.35) {
    return (Math.abs(x + z) % 5 === 0) ? PAL.bellyCream : PAL.bellyPale;
  }
  // Cloud-like dark marbling over smooth mud-grey back and flanks
  const wave = Math.sin(x * 0.45 + z * 0.25) + Math.cos(y * 0.55 - z * 0.2);
  if (v >= 0.3) {
    if (wave > 0.55) return PAL.skinCloud;
    return wave < -0.3 ? PAL.skinDark : PAL.skinMud;
  }
  if (wave > 0.65) return PAL.skinHighlight;
  if (wave < -0.45) return PAL.skinDark;
  return PAL.skinCloud;
}

function shadeCatfishHead(x, y, z) {
  // Pale underside of wide flat catfish jaw
  if (y <= 9) return PAL.bellyPale;
  // Dark clouded mud-grey flat head top
  const wave = Math.sin(x * 0.42 + z * 0.28);
  if (y >= 15) {
    return wave < -0.2 ? PAL.skinDark : PAL.skinMud;
  }
  return wave > 0.3 ? PAL.skinCloud : PAL.skinMud;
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
  min: Object.freeze({ x: -0.21, y: 0.0, z: -0.39 }),
  max: Object.freeze({ x: 0.21, y: 0.24, z: 0.33 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'catfish_body',
    center: Object.freeze({ x: 0, y: 0.11, z: -0.02 }),
    radius: 0.09,
    height: 0.62,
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
  palette: Object.freeze(['#2a2624', '#645c54', '#e2dfd9', '#948c83']),
  silhouette: 'aquatic_whiskered_catfish',
});

const CREATURE_META = Object.freeze({
  ecologicalGroup: 'marsh_and_riverbed',
  polityId: 'neutral_mistfen_apothecary_coven',
  sizeTier: 'small_fauna',
  bodySizeM: 0.47,
  rigCategory: 'serpentine_aquatic',
  habitatMedium: 'aquatic',
  dietType: 'predator',
  familyId: 'fam_c7_benthic_silurid',
  biomeTags: Object.freeze(['reed_marsh', 'muddy_riverbed']),
  climateTags: Object.freeze(['temperate', 'humid']),
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 12, 18];
  const mouth = oralSculpt(CATFISH_SECTIONS, {
    hinge: jawHinge,
    lip: () => 13,
    tip: 35,
    baleen: false,
    skin: shadeCatfishHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    lodStep: 2,
    oral: { ...mouth.meta, back: 22, tip: 29 },
    limits: CATFISH_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? CATFISH_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? CATFISH_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? CATFISH_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isBurst = clip === 'run' || clip === 'attack' || clip === 'attack_bite' || clip === 'attack_tail_sweep';
      const isDive = clip === 'dive';
      const isSurface = clip === 'surface';
      const freq = isBurst ? 6.8 : clip === 'swim' ? 4.0 : 2.1;
      const amp = isBurst ? 1.45 : clip === 'swim' ? 1.05 : 0.48;

      // Lazy, heavy eel-like S-wave along flexible catfish spine and ribbon tail
      const waveMap = {
        spine_1: { phase: 0.45, gain: 0.12 },
        spine_2: { phase: 1.0, gain: 0.17 },
        spine_3: { phase: 1.55, gain: 0.22 },
        tail_0: { phase: 2.15, gain: 0.28 },
        tail_1: { phase: 2.75, gain: 0.34 },
        tail_2: { phase: 3.3, gain: 0.4 },
      };
      const seg = waveMap[n.name];
      if (seg) {
        n.rotation.y = Math.sin(t * freq - seg.phase) * seg.gain * amp;
        if (isDive) n.rotation.x = 0.08;
        else if (isSurface) n.rotation.x = -0.08;
      }

      if (n.name === 'spine_0') {
        n.rotation.x = isDive ? 0.22 : isSurface ? -0.22 : 0.025 * Math.sin(t * 1.8);
      }

      // Flowing sensory whisker barbel sweeps
      if (n.name.startsWith('barbel_upper_')) {
        const s = n.name.endsWith('_L') ? -1 : 1;
        n.rotation.y = s * (0.12 * Math.sin(t * 2.8 + s * 0.5));
        n.rotation.z = s * (0.08 * Math.cos(t * 2.2));
      } else if (n.name.startsWith('barbel_lower_')) {
        const s = n.name.endsWith('_L') ? -1 : 1;
        n.rotation.x = 0.1 * Math.sin(t * 3.4 + s);
      }

      // Pectoral & pelvic benthic fin sculling
      if (n.name.startsWith('fin_pectoral_')) {
        const s = n.name.endsWith('_L') ? -1 : 1;
        n.rotation.y = s * (0.14 + 0.16 * Math.sin(t * freq * 0.8 + s * 0.4));
      }

      // Wide cavernous catfish ambush gulp on attack
      if ((clip === 'attack' || clip === 'attack_bite') && n.name === 'jaw') {
        n.rotation.x = 0.46 * Math.max(0, Math.sin(t * 6.5));
      }
    },
  });

  _w13WrapBones(
    rigHandle,
    (n) => /fin|pectoral|pelvic|dorsal|caudal/i.test(n) ? 'scale' : 'skin_living',
    (_n, _r, _g, _b, p) => p,
  );

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. MULTI-SEGMENT CONTINUOUS FLEXIBLE SPINE (`spine_0..3 -> tail_0..1`)
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'spine_0', parent: 'root', pivot: 12, from: 6, to: 18, plugDir: 0 },
    { name: 'spine_1', parent: 'spine_0', pivot: 6, from: -2, to: 6, plugDir: 1 },
    { name: 'spine_2', parent: 'spine_1', pivot: -2, from: -10, to: -2, plugDir: 1 },
    { name: 'spine_3', parent: 'spine_2', pivot: -10, from: -18, to: -10, plugDir: 1 },
    { name: 'tail_0', parent: 'spine_3', pivot: -18, from: -26, to: -18, plugDir: 1 },
    { name: 'tail_1', parent: 'tail_0', pivot: -26, from: -33, to: -26, plugDir: 1 },
  ];

  for (const { name, parent, pivot, from, to, plugDir } of axialSpecs) {
    const plug = plugDir !== 0 ? loftSocketPlug(CATFISH_SECTIONS, pivot, plugDir, 0.36, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 4);
    const zHi = Math.max(to, plug ? plug.to : to) + 4;
    const [py] = CATFISH_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-12), evenLo(2), zLo],
      [12, 24, zHi],
      ({ loft, rod, point }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = CATFISH_SECTIONS(pivot);
          const hubR = Math.max(1.5, Math.min(w, h) - 0.6);
          const pZ = Math.min(36, pivot + 3);
          const [pCy] = CATFISH_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(CATFISH_SECTIONS, from, to, (x, y, z, v) => shadeCatfishBody(x, y, z, v));

        if (name === 'spine_0') {
          const [cyF, rxF, ryF] = CATFISH_SECTIONS(to);
          for (let step = 1; step <= 3; step++) {
            const zc = to + step;
            const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
            const rrx = Math.max(1, rxF * sc);
            const rry = Math.max(1, ryF * sc);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyF + dy), zc, PAL.underCore);
                }
              }
            }
          }
          const [cyB, rxB, ryB] = CATFISH_SECTIONS(from);
          for (let step = 1; step <= 3; step++) {
            const zc = from - step;
            const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
            const rrx = Math.max(1, rxB * sc);
            const rry = Math.max(1, ryB * sc);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyB + dy), zc, PAL.underCore);
                }
              }
            }
          }
        }
        if (name === 'spine_1') {
          const [cyB, rxB, ryB] = CATFISH_SECTIONS(from);
          for (let step = 1; step <= 3; step++) {
            const zc = from - step;
            const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
            const rrx = Math.max(1, rxB * sc);
            const rry = Math.max(1, ryB * sc);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyB + dy), zc, PAL.underCore);
                }
              }
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. ROUNDED PADDLE-SHAPED CAUDAL FIN (`tail_2`)
  // --------------------------------------------------------------------------
  part(
    'tail_2',
    'tail_1',
    [0, 13, -33],
    [evenLo(-4), evenLo(3), evenLo(-46)],
    [4, 23, -30],
    ({ rod }) => {
      rod(
        [
          [0, 13.0, -31.0, 2.2],
          [0, 13.0, -34.5, 1.8],
        ],
        PAL.skinMud
      );
      // Rounded paddle-like catfish caudal fin fan
      const rays = [
        { dy: 6.2, dz: -9.5, r: 1.15 },
        { dy: 4.0, dz: -10.8, r: 1.1 },
        { dy: 1.8, dz: -11.4, r: 1.05 },
        { dy: 0.0, dz: -11.6, r: 1.05 },
        { dy: -1.8, dz: -11.4, r: 1.05 },
        { dy: -4.0, dz: -10.8, r: 1.1 },
        { dy: -6.2, dz: -9.5, r: 1.15 },
      ];
      for (const ray of rays) {
        rod(
          [
            [0, 13.0 + ray.dy * 0.52, -32.0, 1.35],
            [0, 13.0 + ray.dy * 0.82, -33.0 + ray.dz * 0.55, ray.r],
            [0, 13.0 + ray.dy, -33.0 + ray.dz, 0.85],
          ],
          (x, y, z) => (z <= -42 ? PAL.finEdge : PAL.finDark)
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. BROAD FLAT CATFISH HEAD & WIDE UPPER MOUTH (`oralSculpt.upper`)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(CATFISH_SECTIONS, 18, -1, 0.36, 2);
  partMat(
    rigHandle.bone,
    'head',
    'spine_0',
    [0, 13, 18],
    [evenLo(-12), evenLo(4), evenLo(Math.min(13, headPlug.from))],
    [12, 23, 38],
    ({ point, clear, loft }) => {
      headPlug.draw(loft, PAL.skinMud);
      loft(CATFISH_SECTIONS, 18, 36, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 35) {
          const c = mouth.upper(x, y, z, v, u, depth);
          if (c == null) return null;
          if (c === mouth.meta.throat || c === PAL.throat || c === PAL.palate || c === PAL.gum) {
            return shadeCatfishHead(x, y, z);
          }
          return c;
        }
        return shadeCatfishHead(x, y, z);
      });

      // Interior-only sealed throat bulkhead (z = 18..19) & enclosed vaulted palate (z = 24..26)
      for (let z = 18; z <= 19; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 10; y <= 14; y++) point(x, y, z, mouth.meta.throat);
          point(x, 9, z, PAL.bellyPale);
        }
      }
      for (let z = 24; z <= 26; z++) {
        for (let y = 4; y < 16; y++) clear(0, y, z);
        point(0, 16, z, PAL.palate);
        point(0, 17, z, shadeCatfishHead(0, 17, z));
        for (const s of [-1, 1]) {
          for (let y = 4; y < 14; y++) clear(s, y, z);
          for (let y = 14; y <= 16; y++) point(s, y, z, shadeCatfishHead(s, y, z));
          for (let y = 4; y < 13; y++) clear(s * 2, y, z);
          for (let y = 13; y <= 16; y++) point(s * 2, y, z, shadeCatfishHead(s * 2, y, z));
        }
      }
      point(0, 16, 27, shadeCatfishHead(0, 16, 27));

      mouth.dentition({ point }, true);

      // Option B micro-recessed wide-set benthic catfish eyes on flat upper brow
      for (const s of [-1, 1]) {
        for (const y of [17, 18]) {
          for (const z of [26, 27]) {
            clear(s * 7, y, z);
            clear(s * 6, y, z);
            point(s * 5, y, z, PAL.eyeDark);
            const col = y === 17 && z === 26 ? PAL.eyeDark : y === 18 && z === 26 ? PAL.eyeGlint : PAL.eyeGold;
            point(s * 6, y, z, col, 'eye_cornea');
          }
        }
        for (const y of [19, 20]) {
          for (const z of [25, 26, 27]) {
            point(s * 6, y, z, 0x4b4a3c, 'eyelid_skin');
            point(s * 5, y, z, 0x4b4a3c, 'eyelid_skin');
          }
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. BROAD FLAT LOWER JAW (`jaw`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(4), evenLo(15)],
    [10, 17, 37],
    ({ point, loft, rod }) => {
      loft(CATFISH_SECTIONS, jawHinge[2], 35, (x, y, z, v, u, depth) => {
        if (z >= 24 && z <= 26 && Math.abs(x) <= 2) {
          const troughY = Math.abs(x) === 2 ? 12 : 10;
          if (y > troughY) return null;
          if (x === 0 && y === 10) return PAL.tongue;
          return shadeCatfishHead(x, y, z);
        }
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        if (c === PAL.tongue || c === PAL.gum) return shadeCatfishHead(x, y, z);
        return c;
      });
      for (let z = 24; z <= 26; z++) {
        point(0, 9, z, PAL.bellyPale);
        point(0, 10, z, PAL.tongue);
        for (const s of [-1, 1]) {
          point(s, 9, z, PAL.bellyPale);
          point(s, 10, z, PAL.bellyPale);
          for (let y = 9; y <= 12; y++) point(s * 2, y, z, shadeCatfishHead(s * 2, y, z));
        }
      }
      point(0, 10, 27, PAL.bellyPale);
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 5. TWO PAIRS OF LONG FLOWING SENSORY BARBELS (`barbel_upper_L/R`, `barbel_lower_L/R`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Long sweeping maxillary upper whiskers attached at corners of wide mouth
    part(
      `barbel_upper_${side}`,
      'head',
      [s * 5, 14, 31],
      [evenLo(s < 0 ? -24 : 3), evenLo(8), evenLo(12)],
      [s < 0 ? -3 : 24, 18, 36],
      ({ rod }) => {
        rod(
          [
            [s * 4.8, 14.0, 31.2, 1.3],
            [s * 12.0, 13.5, 30.0, 1.05],
            [s * 18.5, 12.5, 24.5, 0.85],
            [s * 22.0, 11.2, 16.0, 0.7],
          ],
          (x) => (Math.abs(x) >= 16 ? PAL.barbelTip : PAL.barbelBase)
        );
      }
    );

    // Shorter sensory mandibular lower whiskers beneath chin
    part(
      `barbel_lower_${side}`,
      'jaw',
      [s * 3, 10, 31],
      [evenLo(s < 0 ? -15 : 1), evenLo(4), evenLo(22)],
      [s < 0 ? -1 : 15, 13, 35],
      ({ rod }) => {
        rod(
          [
            [s * 3.0, 10.2, 31.0, 1.05],
            [s * 8.0, 8.2, 29.5, 0.85],
            [s * 12.5, 6.2, 25.0, 0.7],
          ],
          (x) => (Math.abs(x) >= 9 ? PAL.barbelTip : PAL.barbelBase)
        );
      }
    );
  }

  // --------------------------------------------------------------------------
  // 6. SMALL FORWARD DORSAL FIN & LONG CONTINUOUS RIBBON ANAL FIN
  // --------------------------------------------------------------------------
  // Characteristic small forward-set catfish dorsal fin
  part(
    'fin_dorsal',
    'spine_0',
    [0, 20, 10],
    [evenLo(-3), evenLo(18), evenLo(2)],
    [3, 27, 14],
    ({ rod }) => {
      rod(
        [
          [0, 19.8, 11.5, 1.2],
          [0, 24.0, 9.0, 1.0],
          [0, 25.2, 6.5, 0.8],
        ],
        PAL.finDark
      );
      rod(
        [
          [0, 19.8, 9.0, 1.1],
          [0, 23.0, 6.5, 0.9],
          [0, 23.5, 4.5, 0.75],
        ],
        (x, y) => (y >= 23 ? PAL.finEdge : PAL.finDark)
      );
    }
  );

  // Anterior segment of long continuous ribbon anal fin
  part(
    'fin_anal_0',
    'spine_2',
    [0, 7, -5],
    [evenLo(-3), evenLo(2), evenLo(-14)],
    [3, 9, 0],
    ({ rod }) => {
      for (let z = -2; z >= -11; z -= 3) {
        rod(
          [
            [0, 7.6, z, 1.1],
            [0, 4.2, z - 1.5, 0.9],
          ],
          (x, y) => (y <= 4 ? PAL.finEdge : PAL.finDark)
        );
      }
    }
  );

  // Posterior segment of long ribbon anal fin sweeping toward caudal paddle
  part(
    'fin_anal_1',
    'tail_0',
    [0, 8, -19],
    [evenLo(-3), evenLo(2), evenLo(-32)],
    [3, 10, -14],
    ({ rod }) => {
      for (let z = -16; z >= -28; z -= 3) {
        rod(
          [
            [0, 8.2, z, 1.05],
            [0, 4.8, z - 1.5, 0.85],
          ],
          (x, y) => (y <= 5 ? PAL.finEdge : PAL.finDark)
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 7. PAIRED PECTORAL FINS & VENTRAL PELVIC FINS (Flush at y = 0)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Broad rounded benthic pectoral paddles
    part(
      `fin_pectoral_${side}`,
      'spine_0',
      [s * 8, 9, 14],
      [evenLo(s < 0 ? -20 : 6), evenLo(4), evenLo(2)],
      [s < 0 ? -6 : 20, 12, 18],
      ({ rod }) => {
        const rays = [
          { dx: 8.5, dy: -1.5, dz: -3.0 },
          { dx: 9.5, dy: -2.2, dz: -6.5 },
          { dx: 7.5, dy: -2.5, dz: -9.5 },
        ];
        for (const r of rays) {
          rod(
            [
              [s * 7.8, 9.2, 14.0, 1.25],
              [s * (8.0 + r.dx * 0.55), 9.0 + r.dy * 0.55, 14.0 + r.dz * 0.55, 1.05],
              [s * (8.0 + r.dx), 9.0 + r.dy, 14.0 + r.dz, 0.85],
            ],
            (x) => (Math.abs(x) >= 15 ? PAL.finEdge : PAL.finDark)
          );
        }
      }
    );

    // Paired ventral pelvic fins resting cleanly at y = 0..1 on both LOD0 and LOD1
    part(
      `fin_pelvic_${side}`,
      'spine_1',
      [s * 5, 6, 1],
      [evenLo(s < 0 ? -12 : 0), 0, evenLo(-8)],
      [s < 0 ? 0 : 12, 11, 4],
      ({ point, rod }) => {
        rod(
          [
            [s * 2.0, 8.8, 1.0, 2.2],
            [s * 4.8, 6.4, 1.0, 1.5],
            [s * 7.0, 3.0, -2.5, 1.15],
            [s * 8.2, 1.2, -5.5, 0.95],
          ],
          (x, y) => (y <= 2 ? PAL.finEdge : PAL.finDark)
        );
        rod(
          [
            [s * 4.8, 6.4, 0.5, 1.15],
            [s * 6.0, 2.4, -3.5, 1.0],
            [s * 6.6, 1.0, -6.2, 0.85],
          ],
          PAL.finDark
        );
        // Ground-contact ventral fin pixels at y = 0..1
        point(s * 6, 0, -5, PAL.finEdge);
        point(s * 7, 0, -5, PAL.finEdge);
        point(s * 6, 1, -5, PAL.finDark);
        point(s * 7, 1, -5, PAL.finDark);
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

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '长须大鲶',
    nameEn: 'Long-Whiskered Marsh Catfish',
    lore: '芦苇暗湾淤泥层潜伏的扁头大口鲶鱼，颌下长须敏锐探知水底动静，闷热雨夜最易咬钩，浓汤炖煮肥滑无鳞。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'flora',
      'aquatic',
      'fish',
      'marsh_catfish',
      'bottom_feeder',
      'slow_life',
    ],
    sizeTier: 'small_fauna',
    bodySizeM: 0.47,
    rigCategory: 'serpentine_aquatic',
    habitatMedium: 'aquatic',
    dietType: 'predator',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: CATFISH_MOTION_PROFILE,
        availableActions: CATFISH_AVAILABLE_ACTIONS,
        motionFit: CATFISH_MOTION_FIT,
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '长须大鲶',
  nameEn: 'Long-Whiskered Marsh Catfish',
  lore: '芦苇暗湾淤泥层潜伏的扁头大口鲶鱼，颌下长须敏锐探知水底动静，闷热雨夜最易咬钩，浓汤炖煮肥滑无鳞。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'flora',
    'aquatic',
    'fish',
    'marsh_catfish',
    'bottom_feeder',
    'slow_life',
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
  motionProfile: CATFISH_MOTION_PROFILE,
  motionFit: CATFISH_MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'canid_lunge_bite',
  availableActions: CATFISH_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
