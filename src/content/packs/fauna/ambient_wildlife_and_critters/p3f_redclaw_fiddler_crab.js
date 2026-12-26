/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_redclaw_fiddler_crab.js
 * Session 5 Phase 3 - Wave P3F07 - Seat neon02
 *
 * Asset: `c10_amb_redclaw_fiddler_crab`
 * Pack: `pack_c10_ambient_wildlife_and_critters`
 * Name: 红螯招潮蟹 / Crimson-Claw Tidal Fiddler Crab
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted trapezoidal mud-slate and estuarine-ochre speckled fiddler-crab carapace
 *   (`axialProfile`, `sculptor`, `loftSocketPlug`) with pale belly sternum and tucked telson (`tail_0`).
 * - Dramatic natural crustacean asymmetry: an oversized raised glossy crimson-red major waving claw
 *   (`arm_R_upper -> arm_R_lower`) finished with `iridescent_scale` wet-chitin sheen and serrated
 *   ivory pincer tips, paired against a small nimble mud-ochre feeding claw (`arm_L_upper -> lower`).
 * - Tall erect glossy-black eyestalks and articulated mud-sifting mouthparts via `oralSculpt`
 *   (`oral: mouth.meta`).
 * - Four pairs of jointed estuarine mudflat walking legs (`leg_FL/FR`, `leg_mid1_L/R`, `leg_mid2_L/R`,
 *   `leg_BL/BR`) grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'heavy'`).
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
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_redclaw_fiddler_crab';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0065;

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
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.15,
  nightGlow: 0.1,
  moodTint: 'amber_chitin',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'crustacean_crab',
  archetype: 'arachnid_multileg',
  intelligenceTier: 'Instinct',
  dignityTier: 'StoicConstruct',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0065,
  speciesRigTarget: 'crustacean_stalk_eye',
  speciesClade: 'crustacean_crab',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.1,
      eyeGlowHex: '#e8b24c',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  strideHz: 2.1,
  sway: 0.044,
  lateral: 0.068,
  counter: 0.042,
  tailLag: 0.24,
  crestLag: 0.2,
  breathHz: 0.52,
  breath: 0.007,
  curiosity: 0.34,
  idle: 'guard',
  windup: 0.28,
  strike: 0.14,
  recovery: 0.36,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'arachnid',
  bendSign: 1,
});

// Grounded in PAL_FIDDLER_CRAB (never 0)
const PAL = Object.freeze({
  mudDeep: 0x47362e,
  mudSlate: 0x594d3f,
  mudUmber: 0x5e473c,
  mudBrown: 0x6e5446,
  mudMid: 0x736452,
  mudOchre: 0x8c7b66,
  mudRust: 0x824638,
  bellyCream: 0xcfc2ab,
  crimsonDeep: 0xb02418,
  crimsonMain: 0xd93829,
  crimsonBright: 0xf56e4c,
  clawIvory: 0xf5ebe0,
  eyeBlack: 0x1a1c1e,
  eyeGlint: 0xf2efe9,
  tarsusTip: 0x3b2f28,
  throat: 0x36241e,
  palate: 0x5e3c30,
  gum: 0x7d5040,
  tongue: 0x9c6552,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeMudCarapace(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 9) return n > 0.4 ? PAL.bellyCream : PAL.mudOchre;
  if (n > 0.82) return PAL.mudOchre;
  if (n > 0.6) return PAL.mudMid;
  if (n > 0.36) return PAL.mudSlate;
  if (n > 0.16) return PAL.mudUmber;
  return PAL.mudDeep;
}

function shadeCrimsonClaw(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (n > 0.68) return PAL.crimsonBright;
  if (n > 0.24) return PAL.crimsonMain;
  return PAL.crimsonDeep;
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.22], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.24, 0.26], ry: [-0.32, 0.32], rz: [-0.16, 0.16] }),
  jaw: jointLimits('jaw', false, { rx: [-0.06, 0.48], ry: [-0.08, 0.08], rz: [-0.06, 0.06] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.2], ry: [-0.2, 0.2], rz: [-0.14, 0.14] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.6, 0.52], ry: [-0.55, 0.45], rz: [-0.4, 0.4] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.55, 0.45], ry: [-0.48, 0.4], rz: [-0.36, 0.36] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.72, 0.56], ry: [-0.45, 0.62], rz: [-0.48, 0.48] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.62, 0.48], ry: [-0.42, 0.52], rz: [-0.4, 0.4] }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.48, 0.48], ry: [-0.44, 0.44], rz: [-0.38, 0.44] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.48, 0.48], ry: [-0.44, 0.44], rz: [-0.44, 0.38] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_ML1_upper: jointLimits('leg_ML1_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.38, 0.44] }),
  leg_ML1_lower: jointLimits('leg_ML1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_MR1_upper: jointLimits('leg_MR1_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.44, 0.38] }),
  leg_MR1_lower: jointLimits('leg_MR1_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_ML2_upper: jointLimits('leg_ML2_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.38, 0.44] }),
  leg_ML2_lower: jointLimits('leg_ML2_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_MR2_upper: jointLimits('leg_MR2_upper', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.44, 0.38] }),
  leg_MR2_lower: jointLimits('leg_MR2_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.48, 0.48], ry: [-0.44, 0.44], rz: [-0.38, 0.44] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.48, 0.48], ry: [-0.44, 0.44], rz: [-0.44, 0.38] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.56], ry: [-0.22, 0.22], rz: [-0.36, 0.36] }),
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
      at: Object.freeze([-5 * VOXEL_SIZE, -14 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower']),
      at: Object.freeze([5 * VOXEL_SIZE, -14 * VOXEL_SIZE, -4 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Trapezoidal mudflat fiddler-crab carapace profile [z, centreY, rx, ry] (-15 to +16)
const FIDDLER_PROFILE = axialProfile([
  [-15, 9.8, 4.6, 2.4],
  [-11, 11.4, 11.0, 4.4],
  [-5, 12.2, 14.2, 5.4],
  [2, 12.5, 15.6, 5.8],
  [9, 12.0, 14.4, 5.0],
  [13, 11.2, 9.8, 3.8],
  [16, 10.5, 4.8, 2.4],
]);

// Material-aware bone sculptor for glossy crimson major claw & wet carapace sheen
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const clear = (x, y, z) => {
        if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
        else g.set(x - a, y - b, z - c, 0, 0);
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

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(FIDDLER_PROFILE, {
    hinge: [0, 9, 12],
    lip: () => 9.8,
    tip: 15,
    baleen: false,
    skin: (x, y, z) => shadeMudCarapace(x, y, z),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 12, tip: 17 },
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
            : (typeof mat === 'string' && mat.length > 0 ? mat : 'scale');
          return origSet(x, y, z, col, cleanMat);
        };
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partMat = createMaterialPart(semRig);

  const plugHead = loftSocketPlug(FIDDLER_PROFILE, 9, -1, 0.26, 2);
  const plugTail = loftSocketPlug(FIDDLER_PROFILE, -11, 1, 0.24, 2);

  // 1. TORSO: Mud-slate & ochre speckled carapace with subtle wet mudflat sheen
  partMat('torso', 'root', [0, 11, 0], [-18, 6, -13], [18, 20, 11], ({ loft }) => {
    loft(FIDDLER_PROFILE, -11, 9, (x, y, z, v) => {
      if (v > 0.65) return [shadeMudCarapace(x, y, z), 'iridescent_scale'];
      return shadeMudCarapace(x, y, z);
    });
  });

  // 2. HEAD: Broad orbital brow + oralSculpt upper cavity + tall erect closely-set fiddler eyestalks
  partMat('head', 'torso', [0, 11, 9], [-14, 6, 6], [14, 27, 20], ({ point, clear, rod, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeMudCarapace(x, y, z));
    loft(FIDDLER_PROFILE, 9, 16, (x, y, z, v, u, depth) => {
      if (z === 14 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 12 : 10;
        if (y < yRoof) return null;
        if (y === yRoof && ax === 0) return PAL.palate;
        return shadeMudCarapace(x, y, z);
      }
      if (z >= 12) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
      }
      if (v > 0.55) return [shadeMudCarapace(x, y, z), 'iridescent_scale'];
      return shadeMudCarapace(x, y, z);
    });

    // Interior-only sealed throat bulkhead at z = 12 wrapped in mud carapace
    for (let x = -2; x <= 2; x++) {
      for (let y = 7; y <= 11; y++) point(x, y, 12, mouth.meta.throat);
      point(x, 6, 12, shadeMudCarapace(x, 6, 12));
    }
    for (let y = 7; y <= 11; y++) {
      for (const sx of [-3, 3]) point(sx, y, 12, shadeMudCarapace(sx, y, 12));
    }
    // Interior-only palatal vault at z = 14 strictly enclosed beneath carapace
    point(0, 12, 14, PAL.palate);
    point(0, 13, 14, shadeMudCarapace(0, 13, 14));
    point(0, 12, 15, shadeMudCarapace(0, 12, 15));
    for (const sx of [-1, 1]) point(sx, 12, 14, shadeMudCarapace(sx, 12, 14));
    for (const sx of [-2, 2]) {
      for (let y = 10; y <= 12; y++) point(sx, y, 14, shadeMudCarapace(sx, y, 14));
    }

    mouth.dentition({ point }, true);

    // Tall slender erect fiddler-crab eyestalks with recessed orbital hoods & clean Option B corneas
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 3.5, 13.5, 12.5, 1.0],
          [s * 4.5, 18, 13.2, 0.9],
          [s * 5, 22.5, 13.4, 1.1],
        ],
        PAL.mudOchre
      );
      // E-OLD: purge any legacy painted eye voxels behind/inside orbital recess before clean Option B carve
      for (let x = s * 5 - 1; x <= s * 5 + 1; x++) {
        for (let y = 22; y <= 23; y++) {
          for (let z = 12; z <= 14; z++) clear(x, y, z);
        }
      }
      fillBox(point, s * 5 - 1, 20, 12, s * 5 + 1, 21, 16, PAL.mudOchre, 'eyelid_skin');
      fillBox(point, s * 5 - 1, 24, 12, s * 5 + 1, 25, 16, PAL.mudOchre, 'eyelid_skin');
      fillBox(point, s * 5 - 1, 22, 13, s * 5 + 1, 23, 14, (x, y, z) => {
        if (z === 14 && y === 23 && x === s * 5) return PAL.eyeGlint;
        return PAL.eyeBlack;
      }, 'eye_cornea');
    }
  });

  // 3. JAW: Articulated estuarine mud-sifting mouthparts via oralSculpt
  part('jaw', 'head', [0, 9, 12], [-8, 5, 11], [8, 12, 18], ({ point, rod, loft }) => {
    loft(FIDDLER_PROFILE, 12, 15, (x, y, z, v, u, depth) => {
      if (z === 14 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 7 : 9;
        if (y > yTop) return null;
        if (y === yTop && ax === 0) return PAL.tongue;
        return shadeMudCarapace(x, y, z);
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeMudCarapace(x, y, z);
      }
      return col;
    });
    for (let x = -2; x <= 2; x++) {
      point(x, 6, 14, shadeMudCarapace(x, 6, 14));
    }
    point(0, 7, 14, PAL.tongue);
    for (const sx of [-1, 1]) point(sx, 7, 14, shadeMudCarapace(sx, 7, 14));
    for (const sx of [-2, 2]) {
      for (let y = 7; y <= 9; y++) point(sx, y, 14, shadeMudCarapace(sx, y, 14));
    }
    point(0, 7, 15, shadeMudCarapace(0, 7, 15));
    mouth.dentition({ point }, false);
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 3.8, 8.6, 13.5, 1.0],
          [s * 3.2, 8.8, 16.5, 0.8],
        ],
        PAL.mudRust
      );
    }
  });

  // 4. TAIL_0: Folded pale estuarine telson flap
  part('tail_0', 'torso', [0, 9, -11], [-8, 6, -17], [8, 14, -9], ({ loft }) => {
    plugTail.draw(loft, (x, y, z) => shadeMudCarapace(x, y, z));
    loft(FIDDLER_PROFILE, -15, -11, (x, y, z) => shadeMudCarapace(x, y, z));
  });

  // 5A. MINOR FEEDING CLAW (arm_L_upper -> arm_L_lower): Small agile mud-ochre/rust feeding claw
  part('arm_L_upper', 'torso', [-11, 10, 6], [-19, 7, 4], [-8, 14, 15], ({ rod }) => {
    rod(
      [
        [-11, 10, 6, 1.7],
        [-13.5, 10, 9.5, 1.5],
        [-15, 10, 12, 1.5],
      ],
      PAL.mudRust
    );
  });

  part('arm_L_lower', 'arm_L_upper', [-15, 10, 12], [-19, 6, 10], [-7, 14, 21], ({ rod }) => {
    rod(
      [
        [-15, 10, 12, 1.6],
        [-13, 9.6, 15.5, 1.8],
        [-10.5, 9.4, 18, 1.3],
      ],
      PAL.mudRust
    );
    rod(
      [
        [-10.5, 10.2, 18, 0.9],
        [-8.5, 9.8, 19.8, 0.7],
      ],
      PAL.bellyCream
    );
  });

  // 5B. MAJOR WAVING FIDDLER CLAW (arm_R_upper -> arm_R_lower): Oversized glossy crimson-red display claw!
  partMat('arm_R_upper', 'torso', [11, 10, 6], [8, 7, 3], [24, 20, 19], ({ rod }) => {
    rod(
      [
        [11, 10, 6, 3.0],
        [16, 12.5, 11, 3.2],
        [19.5, 15, 15, 3.4],
      ],
      shadeCrimsonClaw,
      'iridescent_scale'
    );
  });

  partMat('arm_R_lower', 'arm_R_upper', [19.5, 15, 15], [-4, 9, 12], [27, 29, 34], ({ rod }) => {
    // Huge swollen glossy crimson major chela palm held high across the front
    rod(
      [
        [19.5, 15, 15, 3.6],
        [16.5, 17, 20, 5.4],
        [11.5, 18, 24, 5.2],
        [7.5, 18, 26, 4.2],
      ],
      shadeCrimsonClaw,
      'iridescent_scale'
    );
    // Tall arched crimson-to-ivory upper movable dactyl finger
    rod(
      [
        [9, 21.5, 25, 2.4],
        [4.5, 24.5, 28, 2.0],
        [0, 23.5, 30, 1.6],
        [-2.5, 20.5, 31, 1.1],
      ],
      (x, y, z) => (x <= 2 ? PAL.clawIvory : PAL.crimsonBright),
      'iridescent_scale'
    );
    // Broad opposing lower fixed pollex finger with pale ivory serration edge
    rod(
      [
        [8.5, 15, 25.5, 2.3],
        [3.5, 14.2, 28.5, 1.9],
        [-1.5, 15.8, 30.5, 1.3],
      ],
      (x, y, z) => (x <= 3 ? PAL.clawIvory : PAL.crimsonMain),
      'iridescent_scale'
    );
  });

  // 6. FOUR PAIRS OF JOINTED MUDFLAT WALKING LEGS (8 legs = 16 joints)
  // Every lower tarsus lands flush at y = 0..2 with solid footpads surviving LOD1 step=2.
  const legSpecs = [
    { prefix: 'leg_L1', hipX: -13, hipZ: 4, kneeX: -22, kneeZ: 8, footX: -26, footZ: 11 },
    { prefix: 'leg_R1', hipX: 13, hipZ: 4, kneeX: 22, kneeZ: 8, footX: 26, footZ: 11 },
    { prefix: 'leg_ML1', hipX: -14, hipZ: 0, kneeX: -24, kneeZ: 1, footX: -29, footZ: 2 },
    { prefix: 'leg_MR1', hipX: 14, hipZ: 0, kneeX: 24, kneeZ: 1, footX: 29, footZ: 2 },
    { prefix: 'leg_ML2', hipX: -13, hipZ: -4, kneeX: -23, kneeZ: -6, footX: -28, footZ: -8 },
    { prefix: 'leg_MR2', hipX: 13, hipZ: -4, kneeX: 23, kneeZ: -6, footX: 28, footZ: -8 },
    { prefix: 'leg_L3', hipX: -11, hipZ: -8, kneeX: -19, kneeZ: -12, footX: -24, footZ: -16 },
    { prefix: 'leg_R3', hipX: 11, hipZ: -8, kneeX: 19, kneeZ: -12, footX: 24, footZ: -16 },
  ];

  for (const { prefix, hipX, hipZ, kneeX, kneeZ, footX, footZ } of legSpecs) {
    const hipY = 10;
    const kneeY = 14;
    const uLo = [Math.min(hipX, kneeX) - 3, hipY - 3, Math.min(hipZ, kneeZ) - 3];
    const uHi = [Math.max(hipX, kneeX) + 3, kneeY + 3, Math.max(hipZ, kneeZ) + 3];
    part(`${prefix}_upper`, 'torso', [hipX, hipY, hipZ], uLo, uHi, ({ rod }) => {
      rod(
        [
          [hipX, hipY, hipZ, 1.9],
          [Math.round((hipX + kneeX) * 0.5), kneeY, Math.round((hipZ + kneeZ) * 0.5), 1.7],
          [kneeX, kneeY, kneeZ, 1.7],
        ],
        PAL.mudBrown
      );
    });

    const lLo = [Math.min(kneeX, footX) - 3, 0, Math.min(kneeZ, footZ) - 3];
    const lHi = [Math.max(kneeX, footX) + 3, kneeY + 3, Math.max(kneeZ, footZ) + 3];
    part(`${prefix}_lower`, `${prefix}_upper`, [kneeX, kneeY, kneeZ], lLo, lHi, ({ point, rod }) => {
      rod(
        [
          [kneeX, kneeY, kneeZ, 1.5],
          [Math.round((kneeX + footX) * 0.5), 7, Math.round((kneeZ + footZ) * 0.5), 1.3],
          [footX, 2, footZ, 1.1],
        ],
        PAL.mudSlate
      );
      // Grounded tarsal tip sitting flush at y = 0..2 (survives LOD1 step=2)
      fillBox(point, footX - 2, 0, footZ - 2, footX + 2, 2, footZ + 2, (x, y, z) => {
        if (Math.abs(x - footX) === 2 && Math.abs(z - footZ) === 2) return null;
        return y === 0 ? PAL.tarsusTip : PAL.mudDeep;
      });
    });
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
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.03895,
        0.0715,
        0.02595
      ],
      "max": [
        -0.01945,
        0.0845,
        0.03895
      ]
    },
    "center": [
      -0.0292,
      0.078,
      0.03245
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0065,
    "pupilShape": "Compound",
    "irisHex": 1840146,
    "eyelidHex": 9333572,
    "nocturnal": false,
    "nearLodMode": "option_2_recessed_cornea",
    "farLodMode": "option_1_baked_emissive"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.02605,
        0.0715,
        0.02595
      ],
      "max": [
        0.04555,
        0.0845,
        0.03895
      ]
    },
    "center": [
      0.0358,
      0.078,
      0.03245
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0065,
    "pupilShape": "Compound",
    "irisHex": 1840146,
    "eyelidHex": 9333572,
    "nocturnal": false,
    "nearLodMode": "option_2_recessed_cornea",
    "farLodMode": "option_1_baked_emissive"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '红螯招潮蟹',
  nameEn: 'Crimson-Claw Tidal Fiddler Crab',
  lore: '穴居在河口泥滩与红树浅涂的小型甲壳动物，雄蟹高举一只硕大鲜红鳌钳在洞口挥舞，涨潮前封泥隐蔽。',
  category: 'fauna',
  domain: 'fauna',
  rigCategory: 'crustacean_cluster',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'plaza_coast_wetland', 'fiddler_crab']),
  eyeProfile: EYE_PROFILE,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
