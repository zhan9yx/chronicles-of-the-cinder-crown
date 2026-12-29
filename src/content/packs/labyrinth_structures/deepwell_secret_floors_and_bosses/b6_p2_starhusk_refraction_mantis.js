/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_starhusk_refraction_mantis.js
 * S5_PHASE2 Wave P2F50 Seat neon04:
 * `c9_dws_mon_starhusk_refraction_mantis` (packId: `pack_c9_deepwell_secret_floors_and_bosses`)
 * 星骸折光螳螂 / Star-Husk Refraction Scythe Mantis (Deepwell Floor 90 Mutated Mantis Predator).
 *
 * Creature V3.2 upgrades:
 * - Translucent silver-blue crystalline star-husk mantis lofted continuously (`axialProfile`
 *   + `sculptor` + `loftSocketPlug`) from a faceted prismatic abdomen (`tail_0`) through an
 *   armored star-slate waist (`pelvis`), an elongated upright crystalline prothorax (`torso`),
 *   and a triangular compound-eye mantis head (`head`).
 * - Huge faceted iridescent cyan-violet compound eyes, twin swept crystalline antennae, and
 *   articulated predatory mandibles via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`, `mouth.dentition`) with sealed cranial throat housing.
 * - Razor-thin serrated refractive star-crystal raptorial scythe forelimbs
 *   (`arm_{L,R}_upper -> scythe_{L,R}`) gleaming with cyan-mint and prism-violet light edges.
 * - Four slender articulated crystalline walking legs (`leg_mid_{L,R}_{upper,lower}`,
 *   `leg_rear_{L,R}_{upper,lower}`) grounded strictly flush at `y = 0` on both LOD0 and LOD1,
 *   wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`).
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
      eyeGlowHex: "#78f5e0",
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
        -0.32,
        0.032,
        0.16
      ],
      "max": [
        -0.288,
        0.16,
        0.32
      ]
    },
    "center": [
      -0.304,
      0.096,
      0.24
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Compound",
    "irisHex": "#38bdf8",
    "eyelidHex": "#3b2a66",
    "nocturnal": true,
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
        0.32,
        0.032,
        0.16
      ],
      "max": [
        0.352,
        0.16,
        0.32
      ]
    },
    "center": [
      0.336,
      0.096,
      0.24
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Compound",
    "irisHex": "#38bdf8",
    "eyelidHex": "#3b2a66",
    "nocturnal": true,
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


export const ASSET_ID = 'c9_dws_mon_starhusk_refraction_mantis';
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
const VOXEL_SIZE_M = 0.032; // 3.2cm per voxel (~2.2m tall, ~2.4m long floor-90 star-husk mantis)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: MPAL_STAR_MANTIS Translucent Silver-Blue Crystal & Refractive Edges
 * ========================================================================== */

const PAL = Object.freeze({
  voidNavy: 0x1d2433,
  starSlate: 0x2b364d,
  astralBlue: 0x3c4b6b,
  steelBlue: 0x50648c,
  silverBlue: 0x6880ad,
  frostSilver: 0x859ec9,
  paleStar: 0xa8bfe3,
  refractCyan: 0x63e0d4,
  bladeMint: 0x99f7eb,
  prismViolet: 0xd6b8ff,
  starWhite: 0xf7ffff,
  underCore: 0x131824,
  eyePupil: 0x0f172a,
  throat: 0x221b38,
  palate: 0x45356b,
  gum: 0x5a468a,
  tongue: 0x7b62b5,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Mantis Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.62,
  moodTint: Object.freeze([0.32, 0.90, 0.96]),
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
  { side: 'L', bone: 'head', bounds: { min: [-0.32, 0.032, 0.16], max: [-0.288, 0.16, 0.32] }, center: [-0.304, 0.096, 0.24], facing: [-1, 0, 0], voxelSize: 0.032, pupilShape: 'Compound', irisHex: '#38bdf8', eyelidHex: '#3b2a66', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.32, 0.032, 0.16], max: [0.352, 0.16, 0.32] }, center: [0.336, 0.096, 0.24], facing: [1, 0, 0], voxelSize: 0.032, pupilShape: 'Compound', irisHex: '#38bdf8', eyelidHex: '#3b2a66', nocturnal: true },
]);

export const STAR_MANTIS_MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.044,
  lateral: 0.03,
  counter: 0.052,
  tailLag: 0.34,
  crestLag: 0.26,
  breathHz: 0.5,
  breath: 0.011,
  curiosity: 0.38,
  windup: 0.22,
  strike: 0.1,
  recovery: 0.28,
  anatomicalPreset: 'plantigrade',
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const STAR_MANTIS_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const STAR_MANTIS_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.28, 0.28], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.4], ry: [-0.62, 0.62], rz: [-0.24, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.65, 0.5], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.65, 0.5], ry: [-0.45, 0.45], rz: [-0.4, 0.4] }),
  scythe_L: jointLimits('scythe_L', false, { rx: [-0.8, 0.55], ry: [-0.42, 0.42], rz: [-0.36, 0.36] }),
  scythe_R: jointLimits('scythe_R', false, { rx: [-0.8, 0.55], ry: [-0.42, 0.42], rz: [-0.36, 0.36] }),
  leg_mid_L_lower: jointLimits('leg_mid_L_lower', false, { rx: [0, 0.72], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_mid_R_lower: jointLimits('leg_mid_R_lower', false, { rx: [0, 0.72], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_rear_L_lower: jointLimits('leg_rear_L_lower', false, { rx: [-0.72, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_rear_R_lower: jointLimits('leg_rear_R_lower', false, { rx: [-0.72, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

// Elongated crystalline star-mantis axial profile [z, centreY, rx, ry] from faceted abdomen (-34) to mandible tip (+36)
const MANTIS_SECTIONS = axialProfile([
  [-34, 24.5, 3.4, 2.2],
  [-24, 25.5, 8.2, 4.4],
  [-14, 27.0, 9.4, 5.8],
  [-6, 29.0, 7.6, 6.4],
  [2, 34.5, 6.4, 6.4],
  [10, 44.0, 5.8, 5.8],
  [15, 52.0, 5.6, 5.6],
  [18, 56.5, 8.4, 8.0],
  [24, 57.5, 8.0, 7.8],
  [30, 57.0, 6.2, 6.2],
  [36, 56.2, 3.8, 3.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const STAR_MANTIS_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_mid_L_upper', 'leg_mid_L_lower']),
      at: Object.freeze([-10 * VOXEL_SIZE_M, -18 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_mid_R_upper', 'leg_mid_R_lower']),
      at: Object.freeze([10 * VOXEL_SIZE_M, -18 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_rear_L_upper', 'leg_rear_L_lower']),
      at: Object.freeze([-10 * VOXEL_SIZE_M, -18 * VOXEL_SIZE_M, -2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_rear_R_upper', 'leg_rear_R_lower']),
      at: Object.freeze([10 * VOXEL_SIZE_M, -18 * VOXEL_SIZE_M, -2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.5]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Translucent Silver-Blue Crystalline Exoskeleton Shading
 * ========================================================================== */

function shadeStarMantisBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Iridescent cyan-violet refraction seams between crystalline chitin plates
  if ((z + 40) % 6 === 0 && v > -0.1) {
    return Math.abs(u) < 0.35 ? PAL.refractCyan : PAL.prismViolet;
  }
  // Translucent frosted silver-blue dorsal carapace facets
  if (v > 0.34) {
    if (n > 0.78) return PAL.starWhite;
    return n > 0.45 ? PAL.paleStar : PAL.frostSilver;
  }
  // Deep astral-blue ventral plates
  if (v < -0.35) {
    return n > 0.5 ? PAL.astralBlue : PAL.starSlate;
  }
  // Silver-blue translucent flank facets
  if (n > 0.8) return PAL.bladeMint;
  return n > 0.48 ? PAL.silverBlue : PAL.steelBlue;
}

function shadeStarMantisHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y >= 60) return n > 0.5 ? PAL.paleStar : PAL.frostSilver;
  if (z >= 32) return PAL.silverBlue;
  return n > 0.5 ? PAL.frostSilver : PAL.steelBlue;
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
  const jawHinge = [0, 55, 18];
  const mouth = oralSculpt(MANTIS_SECTIONS, {
    hinge: jawHinge,
    lip: () => 56,
    tip: 36,
    baleen: false,
    skin: shadeStarMantisHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'arachnid', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: STAR_MANTIS_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? STAR_MANTIS_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? STAR_MANTIS_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? STAR_MANTIS_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isSlash = clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r' || clip === 'special';
      const isRoar = clip === 'roar';

      if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
        const isL = n.name === 'arm_L_upper';
        const phase = isL ? 0 : Math.PI * 0.7;
        n.rotation.x = isSlash
          ? -0.38 + 0.55 * Math.sin(t * 7.4 + phase)
          : isRoar
            ? -0.42
            : -0.12 + 0.08 * Math.sin(t * 2.2 + phase);
      }
      if (n.name === 'scythe_L' || n.name === 'scythe_R') {
        const isL = n.name === 'scythe_L';
        const phase = isL ? 0 : Math.PI * 0.7;
        n.rotation.x = isSlash
          ? 0.25 - 0.65 * Math.sin(t * 7.4 + phase)
          : isRoar
            ? -0.35
            : 0.14 + 0.1 * Math.sin(t * 2.2 + phase);
      }
    },
  });

  _i6w12WrapRigMaterials(rigHandle, 'scale', (() => {
  const _palEntries = [
      [0x1d2433, 'scale'], [0x2b364d, 'scale'], [0x3c4b6b, 'scale'], [0x50648c, 'scale'],
      [0x6880ad, 'scale'], [0x859ec9, 'scale'], [0xa8bfe3, 'scale'], [0x131824, 'scale'],
      [0x63e0d4, 'glass'], [0x99f7eb, 'glass'], [0xd6b8ff, 'glass'],
      [0xf7ffff, 'emissive_rune'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      if (rgb === 0xf7ffff) return 'emissive_rune';
      if (/head|jaw/.test(bName) && (rgb === 0x221b38 || rgb === 0x45356b || rgb === 0x5a468a || rgb === 0x7b62b5)) {
        return 'skin_living';
      }
      if (rgb === 0x63e0d4 || rgb === 0x99f7eb || rgb === 0xd6b8ff) return 'glass';
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, base);
    };
  })());
  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Faceted Star-Husk Abdomen, Waist Pelvis & Elongated Prothorax
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -14, to: -2, pivot: -8, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: -2, to: 18, pivot: -2, bend: 0.24 },
    { name: 'tail_0', parent: 'pelvis', from: -34, to: -13, pivot: -14, bend: 0.34 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(MANTIS_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 5 : 4);
    const [pivotCy] = MANTIS_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (isTail ? 8 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = MANTIS_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = MANTIS_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (isTail ? 8 : 5);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 8;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, point, rod }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(MANTIS_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeStarMantisBody(x, y, z, v, u, depth)
        );

        // Crystalline prismatic dorsal ridge & lateral refractive flares on elongated prothorax
        if (name === 'torso') {
          for (let z = 0; z <= 14; z += 2) {
            const [cy, rx, ry] = MANTIS_SECTIONS(z);
            const topY = Math.round(cy + ry);
            point(0, topY + 1, z, PAL.refractCyan);
            point(0, topY + 2, z, PAL.starWhite);
            for (const s of [-1, 1]) {
              const fx = Math.round(s * (rx + 1));
              point(fx, Math.round(cy + 1), z, PAL.prismViolet);
              point(fx + s, Math.round(cy + 2), z, PAL.bladeMint);
            }
          }
        }

        // Translucent crystal flank fins & twin refractive cerci blades on tail_0 abdomen
        if (name === 'tail_0') {
          for (const s of [-1, 1]) {
            for (let z = -30; z <= -16; z++) {
              const [cy, rx] = MANTIS_SECTIONS(z);
              const flare = Math.round(rx + 2 + 2.5 * Math.sin(((z + 30) / 14) * Math.PI));
              for (let x = Math.round(rx); x <= flare; x++) {
                const isEdge = x >= flare - 1;
                const col = isEdge ? PAL.bladeMint : x === flare - 2 ? PAL.prismViolet : PAL.paleStar;
                point(s * x, Math.round(cy), z, col);
              }
            }
            // Twin sharp crystalline tail cerci needles
            rod(
              [
                [s * 2.5, 24.5, -33.0, 1.3],
                [s * 5.0, 26.5, -39.5, 0.8],
              ],
              (x, y, z) => (z <= -37 ? PAL.starWhite : PAL.refractCyan)
            );
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Triangular Compound-Eye Mantis Head, Swept Crystal Antennae & Upper Mandibles
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(MANTIS_SECTIONS, 18, -1, 0.34, 4);
  sculptHeadWithMat(
    rigHandle,
    'head',
    'torso',
    [0, 57, 18],
    [evenLo(-14), evenLo(47), evenLo(12)],
    [14, 76, 48],
    ({ loft, point, clear, rod }) => {
      headPlug.draw(loft, PAL.underCore);
      // Generous solid cranial throat housing behind jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 55.5, 16.5, 9.2, 8.8, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(MANTIS_SECTIONS, 18, 36, (x, y, z, v, u, depth) =>
        mouth.upper(x, y, z, v, u, depth)
      );

      // Option B micro-recessed faceted triangular compound eyes with crystalline eyelid hood
      for (const s of [-1, 1]) {
        fillEllipsoid(point, s * 8.4, 60.5, 25.0, 2.8, 3.8, 3.6, () => PAL.underCore);
        for (let ey = 58; ey <= 63; ey++) {
          for (let ez = 23; ez <= 28; ez++) {
            clear(s * 12, ey, ez);
            clear(s * 11, ey, ez);
            point(s * 9, ey, ez, 0x0a0d1a);
          }
        }
        for (let ez = 23; ez <= 28; ez++) {
          point(s * 11, 64, ez, PAL.prismViolet);
          point(s * 10, 64, ez, PAL.prismViolet);
          point(s * 11, 62, ez, 0x3b2a66, 'eyelid_skin');
          point(s * 11, 63, ez, 0x3b2a66, 'eyelid_skin');
          point(s * 10, 62, ez, 0x3b2a66, 'eyelid_skin');
          point(s * 10, 63, ez, 0x3b2a66, 'eyelid_skin');
        }
        for (let ey = 58; ey <= 61; ey++) {
          for (let ez = 23; ez <= 27; ez++) {
            const isPupil = ez >= 26 && Math.abs(ey - 60) <= 1;
            const isGlint = ey === 61 && ez === 27;
            const isFacet = ((ey + ez) & 1) === 0;
            const col = isGlint ? PAL.starWhite : isPupil ? PAL.eyePupil : (isFacet ? PAL.refractCyan : PAL.prismViolet);
            point(s * 10, ey, ez, col, 'eye_cornea');
          }
        }

        // Long swept translucent star-crystal antennae
        rod(
          [
            [s * 3.5, 64.5, 27.0, 1.2],
            [s * 7.5, 70.0, 34.0, 0.9],
            [s * 11.5, 73.5, 43.0, 0.65],
          ],
          (x, y, z) => (z >= 38 ? PAL.starWhite : PAL.bladeMint)
        );
      }

      // Central crystalline ocelli crown crest
      for (let z = 20; z <= 27; z++) {
        point(0, 65, z, PAL.prismViolet);
        point(0, 66, z, PAL.starWhite);
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Raptorial Mantis Lower Mandibles
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(47), evenLo(12)],
    [9, 61, 38],
    ({ point, loft, rod }) => {
      loft(MANTIS_SECTIONS, jawHinge[2], 36, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. RAZOR-THIN REFRACTIVE RAPTORIAL SCYTHE FORELIMBS (`arm_{L,R}_upper -> scythe_{L,R}`)
  //    Elevated well above y = 0; razor-thin serrated translucent star-crystal blades
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 7;
    const elX = s * 15;
    const tipX = s * 19;

    part(
      `arm_${side}_upper`,
      'torso',
      [shX, 46, 12],
      [evenLo(Math.min(shX, elX) - 4), evenLo(30), evenLo(8)],
      [Math.max(shX, elX) + 4, 52, 28],
      ({ rod }) => {
        rod(
          [
            [shX, 46.0, 12.0, 3.0],
            [s * 12.0, 39.0, 18.0, 2.5],
            [elX, 34.0, 24.0, 2.3],
          ],
          (x, y, z) => (z >= 21 ? PAL.paleStar : ((Math.round(y) & 2) === 0 ? PAL.frostSilver : PAL.steelBlue))
        );
      }
    );

    part(
      `scythe_${side}`,
      `arm_${side}_upper`,
      [elX, 34, 24],
      [evenLo(Math.min(elX, tipX) - 5), evenLo(14), evenLo(20)],
      [Math.max(elX, tipX) + 5, 48, 52],
      ({ point, rod }) => {
        // Crystal forearm spine sweeping forward-up then curving into a lethal razor scythe
        rod(
          [
            [elX, 34.0, 24.0, 2.2],
            [s * 17.5, 41.0, 34.0, 1.8],
            [tipX, 33.0, 44.0, 1.3],
            [s * 16.5, 19.0, 49.0, 0.85],
          ],
          (x, y, z) => (z >= 44 ? PAL.starWhite : PAL.paleStar)
        );

        // Paper-thin translucent refractive crystal scythe blade (1-2 voxels thick) with serrated inner teeth
        for (let i = 0; i <= 26; i++) {
          const t = i / 26;
          const bx = Math.round(elX + (tipX - elX) * Math.sin(t * Math.PI * 0.72));
          const bz = Math.round(25 + t * 24);
          const yTop = Math.round(35 + 8 * Math.sin(t * Math.PI * 0.65) - (t > 0.55 ? (t - 0.55) * 32 : 0));
          const bladeDepth = Math.round(6 + 5 * Math.sin(t * Math.PI));
          const serration = i % 3 === 0 ? 2 : 0;
          const yBot = Math.max(16, yTop - bladeDepth - serration);
          for (let y = yBot; y <= yTop; y++) {
            const isEdge = y <= yBot + 1 || t > 0.84;
            const isPrism = y === yBot + 2 || y === yBot + 3;
            const col = isEdge
              ? PAL.starWhite
              : isPrism
                ? (i & 1) === 0
                  ? PAL.bladeMint
                  : PAL.refractCyan
                : (i & 2) === 0
                  ? PAL.prismViolet
                  : PAL.paleStar;
            point(bx, y, bz, col);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. FOUR ARTICULATED CRYSTALLINE WALKING LEGS
  //    `leg_mid_{L,R}_{upper,lower}`, `leg_rear_{L,R}_{upper,lower}`
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const walkLegs = [
    { prefix: 'leg_mid', parent: 'pelvis', s: -1, zHip: -4, zKnee: -2, zFoot: 2 },
    { prefix: 'leg_mid', parent: 'pelvis', s: 1, zHip: -4, zKnee: -2, zFoot: 2 },
    { prefix: 'leg_rear', parent: 'pelvis', s: -1, zHip: -12, zKnee: -16, zFoot: -18 },
    { prefix: 'leg_rear', parent: 'pelvis', s: 1, zHip: -12, zKnee: -16, zFoot: -18 },
  ];

  for (const leg of walkLegs) {
    const side = leg.s < 0 ? 'L' : 'R';
    const uName = `${leg.prefix}_${side}_upper`;
    const lName = `${leg.prefix}_${side}_lower`;
    const hipX = leg.s * 8;
    const kneeX = leg.s * 20;
    const footX = leg.s * 30;
    const hipY = 26;
    const kneeY = 18;

    part(
      uName,
      leg.parent,
      [hipX, hipY, leg.zHip],
      [evenLo(Math.min(hipX, kneeX) - 4), evenLo(kneeY - 4), evenLo(Math.min(leg.zHip, leg.zKnee) - 4)],
      [Math.max(hipX, kneeX) + 4, hipY + 5, Math.max(leg.zHip, leg.zKnee) + 4],
      ({ rod }) => {
        rod(
          [
            [hipX, hipY, leg.zHip, 2.8],
            [Math.round((hipX + kneeX) * 0.5), 25.0, Math.round((leg.zHip + leg.zKnee) * 0.5), 2.3],
            [kneeX, kneeY, leg.zKnee, 2.2],
          ],
          (x, y) => (y >= 24 ? PAL.frostSilver : PAL.steelBlue)
        );
      }
    );

    part(
      lName,
      uName,
      [kneeX, kneeY, leg.zKnee],
      [evenLo(Math.min(kneeX, footX) - 4), 0, evenLo(Math.min(leg.zKnee, leg.zFoot) - 4)],
      [Math.max(kneeX, footX) + 4, kneeY + 4, Math.max(leg.zKnee, leg.zFoot) + 5],
      ({ point, rod }) => {
        rod(
          [
            [kneeX, kneeY, leg.zKnee, 2.1],
            [Math.round((kneeX + footX) * 0.5), 10.0, Math.round((leg.zKnee + leg.zFoot) * 0.5), 1.8],
            [footX, 2.0, leg.zFoot, 1.8],
          ],
          (x, y) => (y <= 5 ? PAL.refractCyan : PAL.silverBlue)
        );
        // Flared crystalline star-mantis tarsus pad strictly flush at y = 0..1 on both LOD0 & LOD1
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 3; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 4) {
              const isTip = dz >= 2;
              point(footX + dx, 0, leg.zFoot + dz, isTip ? PAL.bladeMint : PAL.starSlate);
              point(footX + dx, 1, leg.zFoot + dz, isTip ? PAL.starWhite : PAL.astralBlue);
            }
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
  pairedRelicId: 'c9_dws_rel_starhusk_mantis_blade',
  name: '星骸折光螳螂',
  nameEn: 'Star-Husk Refraction Scythe Mantis',
  lore: '栖于九十层陨星晶脉深处的半透明银蓝巨螳，双臂折光骨刃薄如蝉翼，借光线扭曲隐去出刀轨迹。',
  polityId: 'neutral_astral_monastic_order',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  archetypeClass: IsekaiMonsterEcologyArchetypeBase,
  rigCategory: 'mantis_predator',
  sizeTier: 'large_beast',
  secretFloorRange: Object.freeze([84, 99]),
  primaryStratumIndex: 6,
  dietCategory: 'carnivore',
  magicStoneTier: 'A',
  rarityTier: 4,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['labyrinth_structures', 'c9_secret_monster', 'starhusk_mantis', 'refraction_ambush']),
  contractVersion: CONTRACT_VERSION,
  canonicalUnits: CANONICAL_UNITS,
  canonicalCoordinates: CANONICAL_COORDINATES,
  surfaceMaster: MASTER,
  surfacePaint: paint,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: STAR_MANTIS_MOTION_PROFILE,
  motionFit: STAR_MANTIS_MOTION_FIT,
  availableActions: STAR_MANTIS_AVAILABLE_ACTIONS,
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
