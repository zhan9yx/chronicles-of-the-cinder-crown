/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_crystal_shell_crab.js
 * Session 5 Phase 3 - Wave P3F02 - Seat neon02
 *
 * Asset: `c6_mnt_crystal_shell_crab`
 * Pack: `pack_c6_wow_mounts_caravans_companions`
 * Name: 晶壳小蟹 / Quartz-Backed Carapace Crab Familiar
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted broad slate-blue mineral crab carapace (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) with pale sternum, armored telson (`tail_0`), and protruding eyestalked
 *   cephalon (`head`).
 * - Skill 13 special material channels across the dorsal amethyst and white-quartz crystal
 *   clusters (`translucent_crystal`), glowing crystal heart veins and eyestalk glints
 *   (`emissive_rune`), and iridescent carapace rims (`iridescent_scale`).
 * - Articulated crustacean oral cavity and maxilliped mandibles via `oralSculpt` (`oral: mouth.meta`).
 * - Twin stout coral-red articulated crusher claws (`arm_L/R_upper -> lower`) and 4 pairs of
 *   articulated walking legs (`leg_FL/FR`, `leg_mid1_L/R`, `leg_mid2_L/R`, `leg_BL/BR`) grounded
 *   strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`)
 *   and `motionFit` (`preset: 'heavy'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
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
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#74f0ff",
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
        -0.084,
        0.084,
        0.072
      ],
      "max": [
        -0.048,
        0.108,
        0.096
      ]
    },
    "center": [
      -0.066,
      0.096,
      0.084
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "Compound",
    "irisHex": "#7ceeff",
    "eyelidHex": "#9b5a68",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ceeff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.06,
        0.084,
        0.072
      ],
      "max": [
        0.096,
        0.108,
        0.096
      ]
    },
    "center": [
      0.078,
      0.096,
      0.084
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "Compound",
    "irisHex": "#7ceeff",
    "eyelidHex": "#9b5a68",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ceeff",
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


export const ASSET_ID = 'c6_mnt_crystal_shell_crab';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.012;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);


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
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: 0.44,
  moodTint: Object.freeze([0.49, 0.93, 1.0]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.084, 0.084, 0.072], max: [-0.048, 0.108, 0.096] }, center: [-0.066, 0.096, 0.084], facing: [0, 0, 1], voxelSize: 0.012, pupilShape: 'Compound', irisHex: '#7ceeff', eyelidHex: '#9b5a68', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.06, 0.084, 0.072], max: [0.096, 0.108, 0.096] }, center: [0.078, 0.096, 0.084], facing: [0, 0, 1], voxelSize: 0.012, pupilShape: 'Compound', irisHex: '#7ceeff', eyelidHex: '#9b5a68', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'crustacean_arachnid',
  strideHz: 1.65,
  sway: 0.045,
  lateral: 0.055,
  counter: 0.04,
  tailLag: 0.3,
  crestLag: 0.22,
  breathHz: 0.45,
  breath: 0.008,
  curiosity: 0.26,
  idle: 'forage',
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
});

// Mineral crab & amethyst/quartz familiar palette (never 0)
const PAL = Object.freeze({
  shellAbyss: 0x242c38,
  shellDark: 0x2c3644,
  shellMid: 0x4c5c70,
  shellLight: 0x677c96,
  bellyPale: 0xd9dfe8,
  bellyMid: 0xb7c2d1,
  coralDeep: 0x9c3314,
  coralMid: 0xc94a1c,
  coralBright: 0xe36836,
  clawIvory: 0xf2ece0,
  amethystDeep: 0x6e24b5,
  amethystMid: 0x9142db,
  amethystBright: 0xb26cf2,
  quartzPale: 0xd9c9fa,
  quartzWhite: 0xf0ebfa,
  eyeDark: 0x1a1724,
  eyeGlint: 0x7ceeff,
  throat: 0x26172a,
  palate: 0x4d2844,
  gum: 0x6b3a55,
  tongue: 0x8c4e6b,
  tarsusTip: 0x21242e,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeCarapace(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (y <= 10) return n > 0.45 ? PAL.bellyPale : PAL.bellyMid;
  if (n > 0.76) return PAL.shellLight;
  if (n > 0.38) return PAL.shellMid;
  if (n > 0.14) return PAL.shellDark;
  return PAL.shellAbyss;
}

function shadeCoral(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (n > 0.7) return PAL.coralBright;
  if (n > 0.28) return PAL.coralMid;
  return PAL.coralDeep;
}

function shadeCrystal(x, y, z, quartzBias = false) {
  const n = hash3(x, y, z);
  if (quartzBias) {
    if (n > 0.55) return PAL.quartzWhite;
    if (n > 0.25) return PAL.quartzPale;
    return PAL.amethystBright;
  }
  if (n > 0.78) return PAL.quartzPale;
  if (n > 0.46) return PAL.amethystBright;
  if (n > 0.18) return PAL.amethystMid;
  return PAL.amethystDeep;
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.22], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.24, 0.26], ry: [-0.3, 0.3], rz: [-0.16, 0.16] }),
  jaw: jointLimits('jaw', false, { rx: [-0.06, 0.52], ry: [-0.08, 0.08], rz: [-0.06, 0.06] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.25, 0.22], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.62, 0.52], ry: [-0.52, 0.45], rz: [-0.42, 0.42] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.55, 0.45], ry: [-0.48, 0.4], rz: [-0.36, 0.36] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.62, 0.52], ry: [-0.45, 0.52], rz: [-0.42, 0.42] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.55, 0.45], ry: [-0.4, 0.48], rz: [-0.36, 0.36] }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.46, 0.46], ry: [-0.42, 0.42], rz: [-0.36, 0.42] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.85], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.46, 0.46], ry: [-0.42, 0.42], rz: [-0.42, 0.36] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.85], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_ML1_upper: jointLimits('leg_ML1_upper', false, { rx: [-0.44, 0.44], ry: [-0.38, 0.38], rz: [-0.36, 0.42] }),
  leg_ML1_lower: jointLimits('leg_ML1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_MR1_upper: jointLimits('leg_MR1_upper', false, { rx: [-0.44, 0.44], ry: [-0.38, 0.38], rz: [-0.42, 0.36] }),
  leg_MR1_lower: jointLimits('leg_MR1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_ML2_upper: jointLimits('leg_ML2_upper', false, { rx: [-0.44, 0.44], ry: [-0.38, 0.38], rz: [-0.36, 0.42] }),
  leg_ML2_lower: jointLimits('leg_ML2_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_MR2_upper: jointLimits('leg_MR2_upper', false, { rx: [-0.44, 0.44], ry: [-0.38, 0.38], rz: [-0.42, 0.36] }),
  leg_MR2_lower: jointLimits('leg_MR2_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.46, 0.46], ry: [-0.42, 0.42], rz: [-0.36, 0.42] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.85], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.46, 0.46], ry: [-0.42, 0.42], rz: [-0.42, 0.36] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.85], ry: [-0.22, 0.22], rz: [-0.34, 0.34] }),
});

// 4 corner decapod support contacts (FL/FR/BL/BR) matching arachnid preset; all 8 legs grounded flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE, -14 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower']),
      at: Object.freeze([4 * VOXEL_SIZE, -14 * VOXEL_SIZE, 3 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower']),
      at: Object.freeze([-4 * VOXEL_SIZE, -14 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower']),
      at: Object.freeze([4 * VOXEL_SIZE, -14 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Broad decapod carapace axial profile [z, centreY, rx, ry] from rear telson (-18) to anterior rostrum (+18)
const CRAB_PROFILE = axialProfile([
  [-18, 10.6, 5.2, 2.8],
  [-14, 12.6, 12.6, 5.2],
  [-8, 13.8, 16.8, 6.8],
  [-1, 14.2, 17.8, 7.2],
  [6, 13.6, 16.2, 6.4],
  [11, 12.6, 12.4, 5.2],
  [15, 11.8, 8.2, 4.0],
  [18, 11.2, 4.4, 2.6],
]);

// Material-aware bone sculptor complementing AnatomyLoft.sculptor for Skill 13 special channels
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const clear = (x, y, z) => {
        if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
        else g.set(x - a, y - b, z - c, 0);
      };
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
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
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function stampQuartzPrism(point, x0, y0, z0, dx, dy, dz, length, baseRadius, quartzBias = false, useSpecialMat = true) {
  for (let i = 0; i <= length; i++) {
    const t = i / Math.max(1, length);
    const cx = x0 + dx * i;
    const cy = y0 + dy * i;
    const cz = z0 + dz * i;
    // Hexagonal/square crystal column tapering sharply near tip
    const r = Math.max(0.7, baseRadius * (t < 0.7 ? 1 - t * 0.22 : (1 - t) * 2.8));
    const ri = Math.ceil(r);
    for (let ox = -ri; ox <= ri; ox++) {
      for (let oy = -ri; oy <= ri; oy++) {
        for (let oz = -ri; oz <= ri; oz++) {
          const d = Math.abs(ox) + Math.abs(oy) + Math.abs(oz);
          if (d <= r * 1.38) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            const isHeart = d <= r * 0.42 && t > 0.2 && t < 0.85;
            const col = t > 0.82 ? PAL.quartzWhite : shadeCrystal(px, py, pz, quartzBias);
            point(px, py, pz, col, useSpecialMat ? (isHeart ? 'emissive_rune' : 'translucent_crystal') : 1);
          }
        }
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(CRAB_PROFILE, {
    hinge: [0, 10, 12],
    lip: () => 10.6,
    tip: 18,
    baleen: false,
    skin: (x, y, z) => shadeCarapace(x, y, z),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 13, tip: 18 },
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return rigHandle.bone(name, parent, pivot);
      return rigHandle.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => {
          const cleanMat = mat === 'iridescent_scale'
            ? 'glaze'
            : mat === 'translucent_crystal'
              ? 'glass'
              : (typeof mat === 'string' && mat.length > 0 ? mat : 'scale');
          return origSet(x, y, z, col, cleanMat);
        };
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partMat = createMaterialPart(semRig);

  const plugHead = loftSocketPlug(CRAB_PROFILE, 10, -1, 0.28, 2);
  const plugTail = loftSocketPlug(CRAB_PROFILE, -14, 1, 0.24, 2);

  // 1. TORSO: Broad slate crab carapace + pale ventral sternum + lush amethyst/quartz dorsal crystal cluster
  partMat('torso', 'root', [0, 12, 0], [-21, 7, -16], [21, 39, 13], ({ point, loft }) => {
    loft(CRAB_PROFILE, -14, 10, (x, y, z, v, u) => {
      // Iridescent dorsal carapace rim and ridge plates
      if (v > 0.55) {
        if ((Math.abs(x) + Math.abs(z)) % 7 === 0) {
          return [PAL.amethystBright, 'translucent_crystal'];
        }
        return [shadeCarapace(x, y, z), 'iridescent_scale'];
      }
      if (Math.abs(u) > 0.85 && v > -0.15) {
        return [PAL.shellLight, 'iridescent_scale'];
      }
      return shadeCarapace(x, y, z);
    });

    // Lateral serrated carapace rim spines
    for (const s of [-1, 1]) {
      for (const sz of [-7, -1, 5]) {
        point(s * 18, 14, sz, PAL.shellLight, 'iridescent_scale');
        point(s * 19, 15, sz, PAL.quartzPale, 'translucent_crystal');
      }
    }

    // Lush crown of glowing amethyst & white-quartz prismatic crystal spires erupting from the shell
    stampQuartzPrism(point, 0, 19, -2, 0.05, 0.96, -0.08, 16, 3.4, false);
    stampQuartzPrism(point, -6, 18, -4, -0.34, 0.88, -0.18, 13, 2.8, false);
    stampQuartzPrism(point, 6, 18, -3, 0.36, 0.86, -0.14, 12, 2.7, true);
    stampQuartzPrism(point, -4, 19, 4, -0.22, 0.88, 0.32, 10, 2.3, true);
    stampQuartzPrism(point, 5, 18, 4, 0.28, 0.84, 0.3, 9, 2.2, false);
    stampQuartzPrism(point, -10, 17, 0, -0.58, 0.72, 0.05, 8, 2.0, true);
    stampQuartzPrism(point, 10, 17, -1, 0.56, 0.74, -0.06, 8, 2.0, false);
    stampQuartzPrism(point, 0, 18, -9, 0.0, 0.76, -0.56, 10, 2.4, true);
  });

  // 2. HEAD: Anterior rostrum + oralSculpt upper cavity + twin raised eyestalks & sensory antennules
  partMat('head', 'torso', [0, 12, 10], [-14, 7, 7], [14, 24, 22], ({ point, clear, rod, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeCarapace(x, y, z));

    loft(CRAB_PROFILE, 10, 18, (x, y, z, v, u, depth) => {
      if (z >= 12) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      return shadeCarapace(x, y, z);
    });

    mouth.dentition({ point }, true);

    // Interior-only sealed throat back-wall (z = 12) and enclosed vaulted palate roof (z = 15)
    for (let x = -2; x <= 2; x++) {
      for (let y = 8; y <= 12; y++) point(x, y, 12, mouth.meta.throat);
      point(x, 7, 12, shadeCarapace(x, 7, 12));
    }
    for (const s of [-1, 1]) {
      for (let y = 8; y <= 12; y++) point(s * 3, y, 12, shadeCarapace(s * 3, y, 12));
    }
    for (let y = 7; y < 13; y++) clear(0, y, 15);
    point(0, 13, 15, PAL.palate);
    point(0, 14, 15, shadeCarapace(0, 14, 15));
    for (const s of [-1, 1]) {
      for (let y = 7; y < 11; y++) clear(s, y, 15);
      for (let y = 11; y <= 13; y++) point(s, y, 15, shadeCarapace(s, y, 15));
      for (let y = 7; y < 10; y++) clear(s * 2, y, 15);
      for (let y = 10; y <= 13; y++) point(s * 2, y, 15, shadeCarapace(s * 2, y, 15));
    }
    point(0, 13, 16, shadeCarapace(0, 13, 16));

    // Twin protruding crab eyestalks with glossy dark eyes and emissive cyan glints
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 5, 14, 14, 1.3],
          [s * 6, 18, 16, 1.2],
          [s * 6.5, 20, 16.5, 1.4],
        ],
        PAL.coralMid
      );
      // Option B recessed compound eyestalk sockets with cornea (z=16..17) recessed 1v behind eyelid rim (z=16..18)
      for (let x = s * 6 - 1; x <= s * 6 + 1; x++) {
        for (let y = 19; y <= 20; y++) {
          clear(x, y, 18);
          point(x, y, 15, PAL.eyeDark);
        }
      }
      fillBox(point, s * 6 - 1, 19, 16, s * 6 + 1, 20, 17, (x, y, z) => {
        if (z === 17 && y === 20 && x === s * 6) return [PAL.eyeGlint, 'eye_cornea'];
        return [PAL.eyeDark, 'eye_cornea'];
      });
      fillBox(point, s * 6 - 1, 21, 16, s * 6 + 1, 22, 18, () => [PAL.coralMid, 'eyelid_skin']);
      // Delicate forward sensory antennules
      rod(
        [
          [s * 2.5, 12.5, 17, 0.7],
          [s * 4, 13.5, 20, 0.6],
        ],
        PAL.coralBright
      );
    }
  });

  // 3. JAW: Articulated lower crustacean mouthparts & maxillipeds via oralSculpt
  partMat('jaw', 'head', [0, 10, 12], [-9, 6, 11], [9, 13, 19], ({ point, clear, rod, loft }) => {
    loft(CRAB_PROFILE, 12, 18, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return shadeCarapace(x, y, z);
      return c;
    });
    mouth.dentition({ point }, false);
    // Paired lower maxilliped palps framing the mouth
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 3.5, 9.5, 15, 1.1],
          [s * 2, 9.8, 18, 0.9],
        ],
        PAL.coralMid
      );
    }
    // Interior-only recessed tongue trough (z = 15) enclosed by sternum floor and outer jaw walls
    for (let y = 9; y <= 13; y++) clear(0, y, 15);
    point(0, 7, 15, shadeCarapace(0, 7, 15));
    point(0, 8, 15, PAL.tongue);
    for (const s of [-1, 1]) {
      for (let y = 9; y <= 13; y++) clear(s, y, 15);
      point(s, 7, 15, shadeCarapace(s, 7, 15));
      point(s, 8, 15, shadeCarapace(s, 8, 15));
      for (let y = 11; y <= 13; y++) clear(s * 2, y, 15);
      for (let y = 7; y <= 10; y++) point(s * 2, y, 15, shadeCarapace(s * 2, y, 15));
    }
    point(0, 8, 16, shadeCarapace(0, 8, 16));
    point(0, 8, 17, shadeCarapace(0, 8, 17));
  });

  // 4. TAIL_0: Folded armored rear crab telson + twin rear amethyst crystal buds
  partMat('tail_0', 'torso', [0, 10, -14], [-10, 7, -21], [10, 17, -11], ({ point, loft }) => {
    plugTail.draw(loft, (x, y, z) => shadeCarapace(x, y, z));
    loft(CRAB_PROFILE, -18, -14, (x, y, z) => shadeCarapace(x, y, z));
    stampQuartzPrism(point, 0, 12, -17, 0, 0.45, -0.85, 4, 1.4, false, false);
  });

  // 5. TWIN STOUT ARTICULATED CORAL-RED CRUSHER CLAWS (arm_L/R_upper -> arm_L/R_lower)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const palmScale = s > 0 ? 1.12 : 1.0; // Subtle natural crusher asymmetry
    const uLoX = s < 0 ? -24 : 9;
    const uHiX = s < 0 ? -9 : 24;
    partMat(`arm_${side}_upper`, 'torso', [s * 13, 11, 7], [uLoX, 8, 4], [uHiX, 18, 19], ({ point, rod }) => {
      rod(
        [
          [s * 13, 11, 7, 2.8],
          [s * 16.5, 12, 11.5, 2.6],
          [s * 19, 13, 15, 2.7],
        ],
        shadeCoral
      );
      stampQuartzPrism(point, s * 17, 14, 12, s * 0.45, 0.82, 0.15, 4, 1.2, true, false);
    });

    const lLoX = s < 0 ? -26 : 6;
    const lHiX = s < 0 ? -6 : 26;
    partMat(`arm_${side}_lower`, `arm_${side}_upper`, [s * 19, 13, 15], [lLoX, 7, 12], [lHiX, 21, 29], ({ point, rod }) => {
      // Stout rounded coral crusher palm
      rod(
        [
          [s * 19, 13, 15, 3.0 * palmScale],
          [s * 17.5, 13.5, 19.5, 4.0 * palmScale],
          [s * 14.5, 13.5, 23, 3.5 * palmScale],
        ],
        shadeCoral
      );
      // Upper curving ivory crusher dactyl
      rod(
        [
          [s * 14.5, 15.2, 23, 2.0 * palmScale],
          [s * 11, 15.6, 26, 1.6 * palmScale],
          [s * 8, 14.4, 27.5, 1.0],
        ],
        PAL.clawIvory
      );
      // Lower opposing crusher finger
      rod(
        [
          [s * 14.5, 11.6, 23, 1.8 * palmScale],
          [s * 11.2, 11.4, 26, 1.4 * palmScale],
          [s * 8.5, 12.2, 27.2, 0.9],
        ],
        PAL.clawIvory
      );
      // Amethyst crystal knuckle stud on outer claw
      stampQuartzPrism(point, s * 20, 15, 19, s * 0.65, 0.65, 0.1, 4, 1.3, false, false);
    });
  }

  // 6. FOUR PAIRS OF ARTICULATED CRAB WALKING LEGS (8 legs = 16 joints)
  // Every lower tarsus ends in a solid 3x3x3-trimmed footpad flush at y = 0..2 so LOD0 & LOD1 lock min.y === 0.
  const legSpecs = [
    { prefix: 'leg_L1', s: -1, hipX: -15, hipZ: 5, kneeX: -23, kneeZ: 9, footX: -27, footZ: 12 },
    { prefix: 'leg_R1', s: 1, hipX: 15, hipZ: 5, kneeX: 23, kneeZ: 9, footX: 27, footZ: 12 },
    { prefix: 'leg_ML1', s: -1, hipX: -16, hipZ: 0, kneeX: -25, kneeZ: 1, footX: -29, footZ: 2 },
    { prefix: 'leg_MR1', s: 1, hipX: 16, hipZ: 0, kneeX: 25, kneeZ: 1, footX: 29, footZ: 2 },
    { prefix: 'leg_ML2', s: -1, hipX: -15, hipZ: -5, kneeX: -24, kneeZ: -7, footX: -28, footZ: -9 },
    { prefix: 'leg_MR2', s: 1, hipX: 15, hipZ: -5, kneeX: 24, kneeZ: -7, footX: 28, footZ: -9 },
    { prefix: 'leg_L3', s: -1, hipX: -13, hipZ: -10, kneeX: -21, kneeZ: -14, footX: -25, footZ: -18 },
    { prefix: 'leg_R3', s: 1, hipX: 13, hipZ: -10, kneeX: 21, kneeZ: -14, footX: 25, footZ: -18 },
  ];

  for (const { prefix, hipX, hipZ, kneeX, kneeZ, footX, footZ } of legSpecs) {
    const hipY = 11;
    const kneeY = 14;
    const uLo = [Math.min(hipX, kneeX) - 3, hipY - 3, Math.min(hipZ, kneeZ) - 3];
    const uHi = [Math.max(hipX, kneeX) + 3, kneeY + 4, Math.max(hipZ, kneeZ) + 3];
    part(`${prefix}_upper`, 'torso', [hipX, hipY, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [hipX, hipY, hipZ, 2.0],
          [Math.round((hipX + kneeX) * 0.5), kneeY, Math.round((hipZ + kneeZ) * 0.5), 1.8],
          [kneeX, kneeY, kneeZ, 1.9],
        ],
        shadeCoral
      );
    });

    const lLo = [Math.min(kneeX, footX) - 3, 0, Math.min(kneeZ, footZ) - 3];
    const lHi = [Math.max(kneeX, footX) + 3, kneeY + 3, Math.max(kneeZ, footZ) + 3];
    part(`${prefix}_lower`, `${prefix}_upper`, [kneeX, kneeY, kneeZ], lLo, lHi, ({ point, rod }) => {
      rod(
        [
          [kneeX, kneeY, kneeZ, 1.7],
          [Math.round((kneeX + footX) * 0.5), 7, Math.round((kneeZ + footZ) * 0.5), 1.5],
          [footX, 2, footZ, 1.3],
        ],
        shadeCarapace
      );
      // Grounded tarsal dactyl footpad sitting flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, footX - 2, 0, footZ - 2, footX + 2, 2, footZ + 2, (x, y, z) => {
        if (Math.abs(x - footX) === 2 && Math.abs(z - footZ) === 2) return null;
        return y === 0 ? PAL.tarsusTip : PAL.shellDark;
      });
    });
  }

  const handle = rigHandle.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    const key = typeof action === 'string' ? action : 'idle';
    const isMoving = key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep' || key === 'attack_charge';
    const isSleep = key === 'sleep' || key === 'death';
    if (!isSleep) {
      if (j.torso) {
        if (j.torso.position && j.torso.pivotLocal) {
          j.torso.position.y = j.torso.pivotLocal.y + (isMoving ? Math.max(0, Math.sin(timeSec * (key === 'run' ? 9.5 : 5.8)) * 0.008) : 0);
        }
        j.torso.rotation.x = 0;
        j.torso.rotation.z = Math.max(-0.02, Math.min(0.02, j.torso.rotation.z));
      }
      const legs = [
        ['L1', -1, -1, 0], ['R1', 1, -1, Math.PI],
        ['ML1', -1, -1, Math.PI], ['MR1', 1, -1, 0],
        ['ML2', -1, 1, 0], ['MR2', 1, 1, Math.PI],
        ['L3', -1, 1, Math.PI], ['R3', 1, 1, 0],
      ];
      if (isMoving) {
        const isFast = key === 'run' || key === 'attack_charge';
        const spd = isFast ? 9.5 : key === 'prowl' ? 4.2 : 5.8;
        for (const [tag, xSign, zSign, phOff] of legs) {
          const ph = timeSec * spd + phOff;
          const sw = Math.max(0, Math.sin(ph));
          const swp = Math.cos(ph);
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          if (up) { up.rotation.x = zSign * (isFast ? 0.20 : 0.14) * sw; up.rotation.y = xSign * (isFast ? 0.18 : 0.13) * swp; up.rotation.z = xSign * (isFast ? 0.16 : 0.11) * sw; }
          if (lo) { lo.rotation.x = (isFast ? 0.30 : 0.20) * sw; lo.rotation.y = 0; lo.rotation.z = -xSign * (isFast ? 0.08 : 0.05) * sw; }
        }
      } else {
        for (const [tag] of legs) {
          for (const k of [`leg_${tag}_upper`, `leg_${tag}_lower`]) {
            if (j[k]) { j[k].rotation.x = 0; j[k].rotation.y = 0; j[k].rotation.z = 0; }
          }
        }
      }
    }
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '晶壳小蟹',
  nameEn: 'Quartz-Backed Carapace Crab Familiar',
  lore: '背甲共生紫白方晶簇的矿脉伴生小蟹，双螯短厚有力可夹碎坚硬矿壳，常趴在行囊顶替矿工感应地脉水汽。',
  category: 'creature',
  domain: 'pets',
  rigCategory: 'arachnid',
  sizeTier: 'small_companion',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['pets', 'companion', 'creature', 'crystal_crab', 'mineral_familiar', 'prospector']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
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
