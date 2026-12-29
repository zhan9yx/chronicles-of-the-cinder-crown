/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_coldspring_taimen.js
 * S5_PHASE2 Wave P2F24 Seat neon04:
 * `c7_life_coldspring_taimen` (packId: `pack_c7_seasonal_crops_orchards_fish`)
 * 冷泉哲罗鱼 / Copper-Tail Cold-Spring Giant Taimen.
 *
 * Creature V3.2 upgrades:
 * - Multi-segment continuous flexible salmonid spine (`spine_0 -> spine_1 -> spine_2 -> spine_3
 *   -> tail_0 -> tail_1 -> tail_2`) lofted seamlessly via `axialProfile`, `sculptor`, and
 *   `loftSocketPlug` with zero waist pinches or posed joint gaps.
 * - Bronze-olive spotted dorsal back, silver-grey metallic flanks, brick-red copper caudal
 *   peduncle, anal fin, and powerful forked caudal fin (`tail_2`), plus paired pectoral fins
 *   (`fin_pectoral_L/R`), paired pelvic fins (`fin_pelvic_L/R`), spotted dorsal fin (`fin_dorsal`),
 *   independent fleshy salmonid adipose fin (`fin_adipose`), and copper-red anal fin (`fin_anal`).
 * - Wide predatory cleft jaws articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`) with sharp salmonid teeth and sealed cranial throat wall.
 * - Paired with `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'gel'`, `base`
 *   support + `muzzle` strike anchor), grounded flush at `y = 0` on both LOD0 and LOD1.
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
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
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
        -0.0368,
        0.0184,
        0.0552
      ],
      "max": [
        -0.0276,
        0.0368,
        0.0828
      ]
    },
    "center": [
      -0.0322,
      0.0276,
      0.069
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0092,
    "pupilShape": "Round",
    "irisHex": "#e5b842",
    "eyelidHex": "#3b483d",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e5b842",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0368,
        0.0184,
        0.0552
      ],
      "max": [
        0.046,
        0.0368,
        0.0828
      ]
    },
    "center": [
      0.0414,
      0.0276,
      0.069
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0092,
    "pupilShape": "Round",
    "irisHex": "#e5b842",
    "eyelidHex": "#3b483d",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e5b842",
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


export const ASSET_ID = 'c7_life_coldspring_taimen';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
const VOXEL_SIZE_M = 0.0092; // 9.2mm per voxel (~0.77m long alpine predatory giant taimen)

const evenLo = (v) => Math.floor(v / 2) * 2;

function resolveColor(c, x, y, z) {
  let out = c;
  while (typeof out === 'function') out = out(x, y, z);
  return out;
}

/* ============================================================================
 * 1. Cold-Spring Taimen Palette (Bronze-Olive Back, Silver Flank, Copper-Red Tail)
 * ========================================================================== */

const PAL = Object.freeze({
  backBronze: paint('scale', 0x46523c),
  backOlive: paint('scale', 0x586649),
  spotDark: paint('scale', 0x1b201c),
  flankSilver: paint('scale', 0x9aa4aa),
  flankSteel: paint('scale', 0x7b858c),
  bellySnow: paint('scale', 0xe8ecee),
  bellyCream: paint('scale', 0xd5dce0),
  underCore: paint('scale', 0x6c757a),
  tailBrickRed: paint('scale', 0xb33827),
  tailCopper: paint('scale', 0xd14c34),
  tailDarkRed: paint('scale', 0x87241a),
  finSlate: paint('scale', 0x525a60),
  finRimRed: paint('scale', 0xc94230),
  gillPlate: paint('scale', 0x6b7478),
  jawDark: paint('scale', 0x3b443b),
  eyeGold: 0xe5b842,
  eyeDark: 0x101315,
  eyeGlint: 0xfafaf5,
  toothIvory: paint('ashlar', 0xf0ead8),
  throat: 0x4a1d24,
  gum: 0x2e2420,
  palate: 0xb3606a,
  tongue: 0xcf7580,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Aquatic MotionFit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.90, 0.72, 0.26]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 }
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.0368, 0.0184, 0.0552], max: [-0.0276, 0.0368, 0.0828] }, center: [-0.0322, 0.0276, 0.069], facing: [-1, 0, 0], voxelSize: 0.0092, pupilShape: 'Round', irisHex: '#e5b842', eyelidHex: '#3b483d', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.0368, 0.0184, 0.0552], max: [0.046, 0.0368, 0.0828] }, center: [0.0414, 0.0276, 0.069], facing: [1, 0, 0], voxelSize: 0.0092, pupilShape: 'Round', irisHex: '#e5b842', eyelidHex: '#3b483d', nocturnal: false },
]);

export const TAIMEN_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'guard',
  strideHz: 1.42,
  sway: 0.22,
  lateral: 0.025,
  counter: 0.06,
  wingAsymmetry: 0.05,
  glideRatio: 0.48,
  wingLag: 0.45,
  tailLag: 0.65,
  crestLag: 0.2,
  curiosity: 0.29,
  breathHz: 0.7,
  breath: 0.008,
  windup: 0.2,
  strike: 0.18,
  recovery: 0.32,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const TAIMEN_AVAILABLE_ACTIONS = Object.freeze([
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

export const TAIMEN_JOINT_LIMITS = Object.freeze({
  spine_1: jointLimits('spine_1', false, { rx: [-0.22, 0.22], ry: [-0.36, 0.36], rz: [-0.15, 0.15] }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.24, 0.24], ry: [-0.42, 0.42], rz: [-0.16, 0.16] }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.26, 0.26], ry: [-0.48, 0.48], rz: [-0.18, 0.18] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.55, 0.55], rz: [-0.2, 0.2] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.3, 0.3], ry: [-0.62, 0.62], rz: [-0.22, 0.22] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.32], ry: [-0.68, 0.68], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
});

// Streamlined fusiform predatory salmonid profile [z, centreY, rx, ry] from caudal base (-33) to wide jaw tip (+38)
const TAIMEN_SECTIONS = axialProfile([
  [-33, 14.0, 1.5, 4.4],
  [-28, 14.0, 2.2, 4.6],
  [-22, 14.0, 3.0, 5.2],
  [-15, 14.0, 4.2, 6.2],
  [-8, 14.2, 5.4, 7.6],
  [0, 14.4, 6.4, 8.6],
  [8, 14.5, 6.9, 9.1],
  [16, 14.4, 6.4, 8.4],
  [21, 14.2, 5.6, 7.2],
  [26, 14.1, 4.6, 5.8],
  [31, 14.0, 3.5, 4.2],
  [35, 14.0, 2.4, 2.9],
  [38, 14.0, 1.5, 1.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const TAIMEN_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -14 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.18]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Taimen Scale, Spot & Copper-Tail Shaders
 * ========================================================================== */

function shadeTaimenBody(x, y, z, v) {
  // Tail peduncle & rear flank copper-brick blush (iconic Siberian taimen)
  if (z <= -16) {
    if (v >= 0.35) return PAL.tailDarkRed;
    if (v <= -0.35) return PAL.tailCopper;
    return (Math.abs(x + z) % 3 === 0) ? PAL.tailCopper : PAL.tailBrickRed;
  }
  // Predatory dark crescent spots scattered across upper back & upper flanks
  const spotHash = Math.abs(x * 7 + y * 11 + z * 13) % 19;
  if (v >= 0.08 && spotHash === 0) return PAL.spotDark;
  // Bronze-olive dorsal ridge
  if (v >= 0.32) {
    return (Math.abs(x + z) % 4 === 0) ? PAL.backOlive : PAL.backBronze;
  }
  // Rear copper transition near caudal peduncle
  if (z <= -9 && v >= -0.2 && v <= 0.25 && Math.abs(z + y) % 3 === 0) {
    return PAL.tailCopper;
  }
  // Clean snow-white ventral belly
  if (v <= -0.42) {
    return (Math.abs(x + z) % 5 === 0) ? PAL.bellyCream : PAL.bellySnow;
  }
  // Metallic silver-grey salmonid flanks
  return (Math.abs(y + z) % 4 === 0) ? PAL.flankSteel : PAL.flankSilver;
}

function shadeTaimenHead(x, y, z) {
  const ax = Math.abs(x);
  // Subtle gill operculum curve behind eyes
  if (z >= 19 && z <= 22 && ax >= 4 && y >= 10 && y <= 18) {
    return PAL.gillPlate;
  }
  // Dark bronze-olive head crown & snout bridge
  if (y >= 16) {
    const spot = Math.abs(x * 5 + z * 9) % 11 === 0;
    return spot ? PAL.spotDark : PAL.backBronze;
  }
  // Pale silver-white underside of jaw
  if (y <= 10) return PAL.bellySnow;
  // Predatory dark-olive upper jaw rim
  if (z >= 26 && y >= 13 && y <= 15) return PAL.jawDark;
  return PAL.flankSilver;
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
  min: Object.freeze({ x: -0.17, y: 0.0, z: -0.43 }),
  max: Object.freeze({ x: 0.17, y: 0.28, z: 0.37 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'taimen_body',
    center: Object.freeze({ x: 0, y: 0.13, z: -0.02 }),
    radius: 0.09,
    height: 0.68,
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
  palette: Object.freeze(['#46523c', '#9aa4aa', '#b33827', '#e8ecee']),
  silhouette: 'aquatic_predatory_taimen',
});

const CREATURE_META = Object.freeze({
  ecologicalGroup: 'glacier_pool_and_river',
  polityId: 'marches_ironthorn',
  sizeTier: 'small_fauna',
  bodySizeM: 0.5,
  rigCategory: 'serpentine_aquatic',
  habitatMedium: 'aquatic',
  dietType: 'predator',
  familyId: 'fam_c7_salmonid_predator',
  biomeTags: Object.freeze(['glacier_pool', 'cold_alpine_river']),
  climateTags: Object.freeze(['cold', 'alpine']),
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 13, 24];

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    lodStep: 2,
    oral: {
      hinge: jawHinge,
      back: 26,
      tip: 33,
      palate: PAL.palate,
      tongue: PAL.tongue,
      throat: PAL.throat,
      gum: PAL.gum,
    },
    limits: TAIMEN_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? TAIMEN_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? TAIMEN_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? TAIMEN_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isBurst = clip === 'run' || clip === 'attack' || clip === 'attack_bite' || clip === 'attack_tail_sweep';
      const isDive = clip === 'dive';
      const isSurface = clip === 'surface';
      const freq = isBurst ? 8.5 : clip === 'swim' || clip === 'walk' ? 6.0 : 2.6;

      if (n.name === 'spine_0') {
        n.rotation.x = isDive ? 0.24 : isSurface ? -0.24 : 0.03 * Math.sin(t * 2.0);
      }

      // Paired pectoral & pelvic fin sculling
      if (n.name === 'fin_pectoral_L' || n.name === 'fin_pectoral_R') {
        const s = n.name.endsWith('_L') ? -1 : 1;
        n.rotation.y = s * (0.14 + 0.22 * Math.sin(t * freq + s * 0.4));
        n.rotation.z = s * (-0.12 + 0.12 * Math.cos(t * freq));
      }
      if (n.name === 'fin_pelvic_L' || n.name === 'fin_pelvic_R') {
        const s = n.name.endsWith('_L') ? -1 : 1;
        n.rotation.z = s * (0.1 * Math.sin(t * freq * 0.8));
      }
      if ((clip === 'attack' || clip === 'attack_bite') && n.name === 'jaw') {
        n.rotation.x = 0.44 * Math.max(0, Math.sin(t * 7.5));
      }
    },
  });

  _w13WrapBones(
    rigHandle,
    () => 'scale',
    (bn, r, g, b) => {
      if (/jaw|head/i.test(bn)) {
        const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
        if (rgb === 0xf0ead8) return 'plaster'; // PAL.toothIvory
        if (rgb === PAL.tongue || rgb === PAL.palate || rgb === PAL.throat || rgb === PAL.gum) return 'skin_living';
      }
      return 'scale';
    },
  );

  const rawPart = sculptor(rigHandle);
  const part = (name, parent, pivot, lo, hi, drawFn) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, rod, loft }) => {
      const [ox, oy, oz] = lo;
      const safePoint = (x, y, z, color) => {
        const hex = resolveColor(color, x, y, z);
        if (hex != null) point(x, y, z, hex);
      };
      const safeRod = (nodes, color) =>
        rod(
          nodes,
          typeof color === 'function'
            ? (lx, ly, lz) => resolveColor(color, lx + ox, ly + oy, lz + oz)
            : color
        );
      const safeLoft = (profile, start, end, shade) =>
        loft(profile, start, end, (x, y, z, v, u, depth) => {
          const out = typeof shade === 'function' ? shade(x, y, z, v, u, depth) : shade;
          return resolveColor(out, x, y, z);
        });
      drawFn({ point: safePoint, rod: safeRod, loft: safeLoft });
    });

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
    const plug = plugDir !== 0 ? loftSocketPlug(TAIMEN_SECTIONS, pivot, plugDir, 0.36, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 4);
    const zHi = Math.max(to, plug ? plug.to : to) + 4;
    const [py] = TAIMEN_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-10), evenLo(2), zLo],
      [10, 26, zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, zLo < -16 ? PAL.tailBrickRed : PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = TAIMEN_SECTIONS(pivot);
          const hubR = Math.max(1.4, Math.min(w, h) - 0.6);
          const pZ = Math.min(38, pivot + 3);
          const [pCy] = TAIMEN_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            pivot <= -18 ? PAL.tailBrickRed : PAL.underCore
          );
        }

        loft(TAIMEN_SECTIONS, from, to, (x, y, z, v) => shadeTaimenBody(x, y, z, v));
        if (name === 'spine_0' || name === 'spine_1') {
          const ends = name === 'spine_0' ? [[from, -1], [to, 1]] : [[from, -1]];
          for (const [zEdge, dir] of ends) {
            const [cy, rx, ry] = TAIMEN_SECTIONS(zEdge);
            for (let k = 1; k <= 3; k++) {
              const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
              const z = zEdge + dir * k;
              loft(() => [cy, Math.max(1.0, rx * s), Math.max(1.0, ry * s)], z, z, (x, y, z2, v) => shadeTaimenBody(x, y, z2, v));
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. POWERFUL FORKED COPPER-RED CAUDAL FIN (`tail_2`)
  // --------------------------------------------------------------------------
  part(
    'tail_2',
    'tail_1',
    [0, 14, -33],
    [evenLo(-4), evenLo(2), evenLo(-46)],
    [4, 26, -30],
    ({ rod }) => {
      // Root hub bridge into tail_1
      rod(
        [
          [0, 14.0, -31.0, 2.2],
          [0, 14.0, -34.5, 1.8],
        ],
        PAL.tailBrickRed
      );
      // Sweeping upper & lower forked copper-crimson caudal fin lobes
      const rays = [
        { dy: 7.5, dz: -10.5, r: 1.15 },
        { dy: 5.0, dz: -9.5, r: 1.1 },
        { dy: 2.5, dz: -8.0, r: 1.05 },
        { dy: 0.0, dz: -7.0, r: 1.0 },
        { dy: -2.5, dz: -8.0, r: 1.05 },
        { dy: -5.0, dz: -9.5, r: 1.1 },
        { dy: -7.5, dz: -10.5, r: 1.15 },
      ];
      for (const ray of rays) {
        rod(
          [
            [0, 14.0 + ray.dy * 0.25, -32.0, 1.3],
            [0, 14.0 + ray.dy * 0.65, -33.0 + ray.dz * 0.55, ray.r],
            [0, 14.0 + ray.dy, -33.0 + ray.dz, 0.85],
          ],
          (x, y, z) => (z <= -40 ? PAL.tailCopper : Math.abs(y - 14) >= 6 ? PAL.tailDarkRed : PAL.tailBrickRed)
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. PREDATORY HEAD & SLEEK STREAMLINED UPPER JAW (no protruding purple gill collar!)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(TAIMEN_SECTIONS, 18, -1, 0.36, 2);
  sculptHeadWithMat(
    rigHandle,
    'head',
    'spine_0',
    [0, 14, 18],
    [evenLo(-9), evenLo(5), evenLo(Math.min(13, headPlug.from))],
    [9, 24, 40],
    ({ point, clear, loft }) => {
      headPlug.draw(loft, PAL.flankSilver);

      loft(TAIMEN_SECTIONS, 18, 38, (x, y, z) => {
        if (z >= 25 && y < 14) return null;
        return shadeTaimenHead(x, y, z);
      });

      // Interior-only vaulted internal palate roof (z = 28..30) & sealed throat bulkhead (z = 24)
      for (let z = 28; z <= 30; z++) {
        for (let y = 14; y < 17; y++) clear(0, y, z);
        point(0, 17, z, PAL.palate);
        point(0, 18, z, shadeTaimenHead(0, 18, z));
        for (const s of [-1, 1]) {
          clear(s, 14, z);
          for (let y = 15; y <= 17; y++) point(s, y, z, shadeTaimenHead(s, y, z));
          for (let y = 14; y <= 17; y++) point(s * 2, y, z, shadeTaimenHead(s * 2, y, z));
        }
      }
      point(0, 17, 31, shadeTaimenHead(0, 17, 31));
      for (let x = -2; x <= 2; x++) {
        for (let y = 11; y <= 15; y++) point(x, y, 24, PAL.throat);
        point(x, 10, 24, PAL.bellySnow);
      }
      for (const s of [-1, 1]) {
        for (let y = 11; y <= 15; y++) point(s * 3, y, 24, PAL.flankSilver);
      }

      // Clean subtle ivory salmonid teeth tucked strictly along upper jaw inner rim
      for (const s of [-1, 1]) {
        for (const tz of [29, 32, 35]) {
          const tx = tz >= 35 ? s * 1 : s * 2;
          point(tx, 14, tz, PAL.toothIvory);
        }
      }

      // Option B micro-recessed gold-ringed cold-water predator eyes
      for (const s of [-1, 1]) {
        for (let ey = 16; ey <= 19; ey++) {
          for (let ez = 24; ez <= 27; ez++) {
            clear(s * 6, ey, ez);
            clear(s * 5, ey, ez);
            point(s * 3, ey, ez, 0x101315);
          }
        }
        for (let ez = 24; ez <= 27; ez++) {
          point(s * 5, 20, ez, 0x2d3a30);
          point(s * 4, 20, ez, 0x2d3a30);
          point(s * 5, 18, ez, 0x3b483d, 'eyelid_skin');
          point(s * 5, 19, ez, 0x3b483d, 'eyelid_skin');
          point(s * 4, 18, ez, 0x3b483d, 'eyelid_skin');
          point(s * 4, 19, ez, 0x3b483d, 'eyelid_skin');
        }
        for (let ey = 16; ey <= 17; ey++) {
          for (let ez = 24; ez <= 26; ez++) {
            const isPupil = ey === 17 && ez === 25;
            const isGlint = ey === 17 && ez === 26;
            const col = isPupil ? PAL.eyeDark : isGlint ? PAL.eyeGlint : PAL.eyeGold;
            point(s * 4, ey, ez, col, 'eye_cornea');
          }
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. SLEEK ARTICULATED PREDATORY LOWER JAW (`jaw`, natural silver/olive outer rim)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-6), evenLo(7), evenLo(22)],
    [6, 15, 39],
    ({ point, loft }) => {
      loft(TAIMEN_SECTIONS, 23, 37, (x, y, z) => {
        if (y >= 14) return null;
        if (z >= 28 && z <= 30 && Math.abs(x) <= 2) {
          const troughY = Math.abs(x) === 2 ? 13 : 11;
          if (y > troughY) return null;
          if (x === 0 && y === 11) return PAL.tongue;
          return y <= 10 ? PAL.bellySnow : PAL.flankSilver;
        }
        return y <= 10 ? PAL.bellySnow : PAL.flankSilver;
      });
      for (let z = 28; z <= 30; z++) {
        point(0, 10, z, PAL.bellySnow);
        point(0, 11, z, PAL.tongue);
        for (const s of [-1, 1]) {
          point(s, 10, z, PAL.bellySnow);
          point(s, 11, z, PAL.flankSilver);
          for (let y = 10; y <= 13; y++) point(s * 2, y, z, PAL.flankSilver);
        }
      }
      point(0, 11, 31, PAL.flankSilver);
      for (const s of [-1, 1]) {
        for (const tz of [30, 33, 36]) {
          const tx = tz >= 36 ? 0 : s * 1;
          point(tx, 13, tz, PAL.toothIvory);
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 5. DORSAL FIN (`fin_dorsal`), ADIPOSE FIN (`fin_adipose`) & ANAL FIN (`fin_anal`)
  // --------------------------------------------------------------------------
  part(
    'fin_dorsal',
    'spine_1',
    [0, 22, 3],
    [evenLo(-3), evenLo(20), evenLo(-8)],
    [3, 30, 8],
    ({ rod }) => {
      // Spotted bronze-slate salmonid dorsal fin sweeping backward
      const rays = [
        { z0: 6, z1: 3, h: 6.5 },
        { z0: 3, z1: -1, h: 7.5 },
        { z0: 0, z1: -4, h: 6.2 },
        { z0: -3, z1: -6, h: 4.5 },
      ];
      for (const r of rays) {
        rod(
          [
            [0, 21.5, r.z0, 1.1],
            [0, 22.0 + r.h * 0.55, (r.z0 + r.z1) * 0.5, 0.95],
            [0, 22.0 + r.h, r.z1, 0.75],
          ],
          (x, y, z) => (Math.abs(y * 3 + z * 5) % 7 === 0 ? PAL.spotDark : PAL.finSlate)
        );
      }
    }
  );

  // Iconic independent salmonid fleshy adipose fin on dorsal caudal peduncle
  part(
    'fin_adipose',
    'tail_0',
    [0, 18, -20],
    [evenLo(-3), evenLo(16), evenLo(-27)],
    [3, 24, -17],
    ({ rod }) => {
      rod(
        [
          [0, 17.5, -19.5, 1.15],
          [0, 20.5, -22.5, 1.05],
          [0, 21.5, -25.0, 0.85],
        ],
        (x, y, z) => (z <= -23 ? PAL.tailCopper : PAL.backOlive)
      );
    }
  );

  // Copper-red ventral anal fin under rear body
  part(
    'fin_anal',
    'spine_3',
    [0, 8, -14],
    [evenLo(-3), evenLo(1), evenLo(-23)],
    [3, 10, -10],
    ({ rod }) => {
      const rays = [
        { z0: -12, z1: -15, d: 5.5 },
        { z0: -14, z1: -18, d: 6.2 },
        { z0: -16, z1: -20, d: 4.5 },
      ];
      for (const r of rays) {
        rod(
          [
            [0, 8.8, r.z0, 1.05],
            [0, 8.5 - r.d * 0.55, (r.z0 + r.z1) * 0.5, 0.9],
            [0, 8.5 - r.d, r.z1, 0.75],
          ],
          (x, y) => (y <= 4 ? PAL.tailCopper : PAL.tailBrickRed)
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 6. PAIRED PECTORAL FINS (`fin_pectoral_L/R`) & PELVIC FINS (`fin_pelvic_L/R`)
  //    Ventral pelvic fin tips rest cleanly at y = 0 for groundOffsetY === 0
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Broad swept pectoral fins flanking the anterior trunk
    part(
      `fin_pectoral_${side}`,
      'spine_0',
      [s * 6, 9, 14],
      [evenLo(s < 0 ? -18 : 4), evenLo(3), evenLo(2)],
      [s < 0 ? -4 : 18, 12, 17],
      ({ rod }) => {
        const rays = [
          { dx: 9.5, dy: -2.0, dz: -4.0 },
          { dx: 10.5, dy: -3.2, dz: -7.5 },
          { dx: 8.2, dy: -3.6, dz: -10.0 },
        ];
        for (const r of rays) {
          rod(
            [
              [s * 5.8, 9.2, 14.0, 1.15],
              [s * (6.0 + r.dx * 0.55), 9.0 + r.dy * 0.55, 14.0 + r.dz * 0.55, 0.95],
              [s * (6.0 + r.dx), 9.0 + r.dy, 14.0 + r.dz, 0.75],
            ],
            (x) => (Math.abs(x) >= 13 ? PAL.finRimRed : PAL.finSlate)
          );
        }
      }
    );

    // Paired ventral pelvic fins reaching cleanly to y = 0..1 on both LOD0 and LOD1
    part(
      `fin_pelvic_${side}`,
      'spine_2',
      [s * 4, 6, -4],
      [evenLo(s < 0 ? -12 : 2), 0, evenLo(-14)],
      [s < 0 ? -2 : 12, 9, -1],
      ({ point, rod }) => {
        rod(
          [
            [s * 3.8, 6.5, -4.0, 1.2],
            [s * 6.2, 3.2, -7.5, 1.05],
            [s * 7.8, 1.2, -10.5, 0.9],
          ],
          (x, y) => (y <= 3 ? PAL.tailCopper : PAL.finSlate)
        );
        rod(
          [
            [s * 3.8, 6.5, -4.5, 1.1],
            [s * 5.2, 2.5, -8.5, 1.0],
            [s * 6.0, 1.0, -11.5, 0.85],
          ],
          PAL.tailBrickRed
        );
        // Ground-contact fin tip pixels at y = 0..1 so bounds.min.y === 0 on both LODs
        point(s * 6, 0, -10, PAL.tailCopper);
        point(s * 7, 0, -10, PAL.tailCopper);
        point(s * 6, 1, -10, PAL.tailBrickRed);
        point(s * 7, 1, -10, PAL.tailBrickRed);
      }
    );
  }

  const handle = rigHandle.complete();
  // Apply genuine lateral salmonid tail S-wave after aquatic driver pass
  const baseAnimate = handle.animate.bind(handle);
  const lateralWave = [
    ['head', -0.25, -0.09],
    ['spine_1', 0.45, 0.14],
    ['spine_2', 0.95, 0.2],
    ['spine_3', 1.5, 0.26],
    ['tail_0', 2.05, 0.34],
    ['tail_1', 2.6, 0.42],
    ['tail_2', 3.15, 0.5],
  ];
  handle.animate = (t, clip = 'idle', params) => {
    const res = baseAnimate(t, clip, params);
    if (handle.disposed || res === false) return res;
    const k = typeof clip === 'string' ? clip : 'idle';
    const isSwim = k === 'walk' || k === 'run' || k === 'swim' || k === 'prowl' || k === 'dive' || k === 'surface';
    const isBurst = k === 'run' || k === 'attack' || k === 'attack_bite' || k === 'attack_tail_sweep';
    if (isSwim || isBurst || k === 'idle') {
      const hz = isBurst ? 2.1 : isSwim ? TAIMEN_MOTION_PROFILE.strideHz : 0.72;
      const amp = isBurst ? 1.25 : isSwim ? 1.0 : 0.32;
      const w = (Number.isFinite(t) ? t : 0) * Math.PI * 2 * hz;
      for (const [name, phase, gain] of lateralWave) {
        const j = handle.joints[name];
        if (!j) continue;
        j.rotation.y = Math.sin(w - phase) * gain * amp;
        j.rotation.x *= isSwim ? 0.35 : 0.6;
        commitJoint(j);
      }
      if (isBurst && handle.joints.jaw) {
        const elapsed = params?.actionElapsed ?? params?.attackElapsed ?? (Number.isFinite(t) ? t : 0);
        const snap = Math.sin(Math.min(1, elapsed / 0.4) * Math.PI);
        handle.joints.jaw.rotation.x = Math.max(handle.joints.jaw.rotation.x, 0.48 * snap);
        commitJoint(handle.joints.jaw);
      }
    }
    return res;
  };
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
    name: '冷泉哲罗鱼',
    nameEn: 'Copper-Tail Cold-Spring Giant Taimen',
    lore: '冰川融水深潭霸主级冷水巨鲑，修长青铜鱼身入秋后尾鳍赤红如火，力道刚猛异常，鱼腹脂香堪比上等牛腩。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'flora',
      'aquatic',
      'fish',
      'coldspring_taimen',
      'glacier_pool',
      'slow_life',
    ],
    sizeTier: 'small_fauna',
    bodySizeM: 0.5,
    rigCategory: 'serpentine_aquatic',
    habitatMedium: 'aquatic',
    dietType: 'predator',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: TAIMEN_MOTION_PROFILE,
        availableActions: TAIMEN_AVAILABLE_ACTIONS,
        motionFit: TAIMEN_MOTION_FIT,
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
  name: '冷泉哲罗鱼',
  nameEn: 'Copper-Tail Cold-Spring Giant Taimen',
  lore: '冰川融水深潭霸主级冷水巨鲑，修长青铜鱼身入秋后尾鳍赤红如火，力道刚猛异常，鱼腹脂香堪比上等牛腩。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'flora',
    'aquatic',
    'fish',
    'coldspring_taimen',
    'glacier_pool',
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
  motionProfile: TAIMEN_MOTION_PROFILE,
  motionFit: TAIMEN_MOTION_FIT,
  availableActions: TAIMEN_AVAILABLE_ACTIONS,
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
          if (!v) continue;
          const _s = v >>> 24;
          const _ck = _s > 0 ? g.materialKeys[_s - 1] : undefined;
          if (_ck === 'eye_cornea' || _ck === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== _ck) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
