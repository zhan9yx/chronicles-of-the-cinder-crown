/**
 * @file src/content/packs/pets/rare_color_morph_companions/b6_p2_amber_glider_beast.js
 * S5_PHASE2 Wave P2F51 Seat neon04:
 * `c9_pet_amber_glider_beast` (packId: `pack_c9_rare_color_morph_companions`)
 * 琥珀滑翔兽 / Amber-Membrane Glider Beast (Rare Canopy Glider Mount Companion).
 *
 * Creature V3.2 upgrades:
 * - Warm golden-amber giant canopy glider mount lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) from a 2-segment broad fluffy rudder tail (`tail_0 -> tail_1`) through
 *   agile haunches (`pelvis`), a streamlined torso fitted with a light-leather chest harness,
 *   emerald saddle pad, and brass buckles (`torso`), and an expressive glider head (`head`).
 * - Mandatory 4-segment folded glider wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`) featuring
 *   translucent warm golden-amber patagium membranes and chestnut-amber leading spars.
 * - Rounded amber-lined ears, bright nocturnal eyes, dark button nose, and articulated jaws via
 *   `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`, `mouth.dentition`)
 *   with sealed cranial throat housing.
 * - Four padded arboreal climber legs (`leg_{FL,FR,BL,BR}_upper -> leg_{FL,FR,BL,BR}_lower`)
 *   grounded strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`).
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
  createAnatomicalSculptor,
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
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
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
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#f0bc52",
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
        -0.18,
        0.03,
        0.24
      ],
      "max": [
        -0.15,
        0.12,
        0.33
      ]
    },
    "center": [
      -0.165,
      0.075,
      0.285
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#9a5a20",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.18,
        0.03,
        0.24
      ],
      "max": [
        0.21,
        0.12,
        0.33
      ]
    },
    "center": [
      0.195,
      0.075,
      0.285
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#9a5a20",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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


export const ASSET_ID = 'c9_pet_amber_glider_beast';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
const VOXEL_SIZE_M = 0.03; // 3.0cm per voxel (~2.2m body length, ~3.4m glider wingspan)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Warm Golden-Amber Coat, Translucent Patagium & Emerald-Leather Tack
 * ========================================================================== */

const PAL = Object.freeze({
  clawDark: 0x451a03,
  coatDorsal: 0x78350f,
  lowerLimb: 0x92400e,
  coatBase: 0xd97706,
  coatMid: 0xf59e0b,
  amberMid: 0xfbbf24,
  amberGlow: 0xfde047,
  amberThin: 0xfde68a,
  bellyCream: 0xfef3c7,
  creamHighlight: 0xfffbeb,
  underCore: 0x3b1806,
  noseDark: 0x292524,
  eyeDark: 0x1e293b,
  eyeGlint: 0xffffff,
  tackPad: 0x065f46,
  tackLeather: 0x713f12,
  tackBrass: 0xfacc15,
  tackTrim: 0x34d399,
  throat: 0x421d24,
  palate: 0x7d3d4a,
  gum: 0x2e2420,
  tongue: 0xc26d7d,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.30,
  moodTint: Object.freeze([0.96, 0.72, 0.25]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    // parallel-transport sweep replaces legacy helper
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
    draw({ point, clear, loft, g });
  });
}

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.18, 0.03, 0.24], max: [-0.15, 0.12, 0.33] }, center: [-0.165, 0.075, 0.285], facing: [-1, 0, 0], voxelSize: 0.03, pupilShape: 'Round', irisHex: '#1e293b', eyelidHex: '#9a5a20', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.18, 0.03, 0.24], max: [0.21, 0.12, 0.33] }, center: [0.195, 0.075, 0.285], facing: [1, 0, 0], voxelSize: 0.03, pupilShape: 'Round', irisHex: '#1e293b', eyelidHex: '#9a5a20', nocturnal: true },
]);

export const GLIDER_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.48,
  sway: 0.046,
  lateral: 0.028,
  counter: 0.06,
  tailLag: 0.44,
  crestLag: 0.22,
  breathHz: 0.48,
  breath: 0.014,
  curiosity: 0.36,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.32,
  anatomicalPreset: 'plantigrade',
  wingBind: 'spread',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep', 'play_bounce', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const GLIDER_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const GLIDER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.26, 0.26], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.3, 0.34], ry: [-0.46, 0.46], rz: [-0.2, 0.2] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.28], ry: [-0.34, 0.34], rz: [-0.16, 0.16] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.3], ry: [-0.4, 0.4], rz: [-0.18, 0.18] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-1.05, 0.88] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-0.88, 1.05] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.34, 0.34], ry: [-0.4, 0.4], rz: [-0.85, 0.85] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.34, 0.34], ry: [-0.4, 0.4], rz: [-0.85, 0.85] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.3, 0.3], ry: [-0.36, 0.36], rz: [-0.78, 0.78] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.3, 0.3], ry: [-0.36, 0.36], rz: [-0.78, 0.78] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.68, 0.68] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.68, 0.68] }),
});

// Sleek canopy glider mount axial profile [z, centreY, rx, ry] from fluffy rudder tail (-40) to snout (+32)
const GLIDER_SECTIONS = axialProfile([
  [-40, 20.5, 4.4, 2.4],
  [-28, 21.0, 5.4, 3.0],
  [-18, 21.0, 5.8, 4.8],
  [-10, 22.0, 9.2, 7.8],
  [2, 23.0, 10.2, 8.4],
  [12, 24.5, 9.4, 8.2],
  [17, 27.5, 8.2, 8.2],
  [24, 28.0, 7.6, 7.6],
  [34, 27.2, 4.6, 4.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const GLIDER_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.03]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.03]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.03]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.03]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.48]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Amber Fur, Cream Belly & Sleek Emerald-Leather Chest Saddle Shading
 * ========================================================================== */

function shadeGliderBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Soft cream-amber underbelly
  if (v < -0.28) {
    return n > 0.5 ? PAL.creamHighlight : PAL.bellyCream;
  }
  // Chestnut-brown glider dorsal stripe with golden morph spots
  if (v > 0.42 && Math.abs(u) < 0.34) {
    return n > 0.75 ? PAL.amberGlow : PAL.coatDorsal;
  }
  // Rich warm amber-ochre coat
  if (n > 0.82) return PAL.amberGlow;
  return n > 0.48 ? PAL.coatMid : PAL.coatBase;
}

function shadeGliderHead(x, y, z) {
  const n = hash3(x, y, z);
  if (Math.abs(x) <= 1 && y >= 31 && z <= 28) return PAL.coatDorsal;
  if (z >= 28 && y <= 28) return PAL.bellyCream;
  return n > 0.5 ? PAL.coatMid : PAL.coatBase;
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
  const jawHinge = [0, 26, 16];
  const mouth = oralSculpt(GLIDER_SECTIONS, {
    hinge: jawHinge,
    lip: () => 27,
    tip: 34,
    baleen: false,
    skin: shadeGliderHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 }, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    lodStep: 2,
    oral: mouth.meta,
    limits: GLIDER_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? GLIDER_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? GLIDER_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? GLIDER_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isGlide = clip === 'fly_glide' || clip === 'run';
      const isFlap = clip === 'fly_flap' || clip === 'attack' || clip === 'roar' || clip === 'special';

      // 4-segment glider patagium wings: spread wide on glide, sweeping on feint, folded cleanly on idle
      if (n.name.startsWith('wing_')) {
        const isL = n.name.startsWith('wing_L_');
        const side = isL ? 1 : -1;
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = isFlap
            ? side * (0.12 + 0.42 * Math.sin(t * 6.5))
            : isGlide
              ? side * 0.06
              : side * (-0.34 + 0.05 * Math.sin(t * 2.0));
          n.rotation.y = isFlap ? side * -0.1 : isGlide ? 0 : side * 0.24;
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = isFlap
            ? side * (0.28 * Math.sin(t * 6.5 - 0.4))
            : isGlide
              ? side * -0.04
              : side * (0.26 + 0.04 * Math.sin(t * 2.0));
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = isFlap
            ? side * (0.24 * Math.sin(t * 6.5 - 0.8))
            : isGlide
              ? side * -0.04
              : side * -0.32;
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = isFlap
            ? side * (0.2 * Math.sin(t * 6.5 - 1.1))
            : isGlide
              ? side * 0.06
              : side * -0.16;
        }
      }
      if (n.name === 'tail_1') {
        n.rotation.y += 0.22 * Math.sin(t * 2.4 - 0.5);
      }
    },
  });


  // I6-W14: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w14OrigBone = rigHandle.bone;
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
  [120, 53, 15, 'fur', null],
  [146, 64, 14, 'fur', null],
  [217, 119, 6, 'fur', null],
  [245, 158, 11, 'fur', null],
  [251, 191, 36, 'fur', null],
  [253, 224, 71, 'fur', null],
  [253, 230, 138, 'fur', null],
  [254, 243, 199, 'fur', null],
  [255, 251, 235, 'fur', null],
  [59, 24, 6, 'fur', null],
  [69, 26, 3, 'plaster', null],
  [41, 37, 36, 'skin_living', null],
  [66, 29, 36, 'skin_living', null],
  [125, 61, 74, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [194, 109, 125, 'skin_living', null],
  [6, 95, 70, 'fabric', null],
  [52, 211, 153, 'fabric', null],
  [113, 63, 18, 'fur', null],
  [250, 204, 21, 'brass', null],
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
  rigHandle.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'fur';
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

  const part = createAnatomicalSculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Saddled Glider Torso & Fluffy Flat Balancing Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -18, to: -4, pivot: -10, bend: 0.18 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 16, pivot: -4, bend: 0.22 },
    { name: 'tail_0', parent: 'pelvis', from: -28, to: -17, pivot: -18, bend: 0.36 },
    { name: 'tail_1', parent: 'tail_0', from: -40, to: -27, pivot: -28, bend: 0.38 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(GLIDER_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail ? 5 : 4);
    const [pivotCy] = GLIDER_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_1' ? 8 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = GLIDER_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = GLIDER_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (isTail ? 8 : 5);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 7;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ loft, point }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(GLIDER_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeGliderBody(x, y, z, v, u, depth)
        );

        // Broad fluffy flattened sugar-glider rudder tail feathering on tail_1
        if (name === 'tail_1') {
          fillEllipsoid(point, 0, 20.5, -39.5, 6.8, 3.0, 6.2, (x, y, z) => {
            if (z <= -42 || Math.abs(x) >= 5) return PAL.creamHighlight;
            if (Math.abs(x) <= 2 && y >= 22) return PAL.coatDorsal;
            return ((x + z) & 1) === 0 ? PAL.coatMid : PAL.amberMid;
          });
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Rounded Amber Ears, Bright Nocturnal Glider Eyes & Upper Jaw
  // --------------------------------------------------------------------------
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat || c === PAL.throat;
  const headPlug = loftSocketPlug(GLIDER_SECTIONS, 16, -1, 0.3, 4);
  sculptHeadWithMat(
    rigHandle,
    'head',
    'torso',
    [0, 27, 16],
    [evenLo(-13), evenLo(18), evenLo(10)],
    [13, 42, 38],
    ({ loft, point, clear }) => {
      headPlug.draw(loft, PAL.underCore);
      // Generous solid cranial housing behind jaw hinge in natural glider coat (zero maroon throat bleed)
      fillEllipsoid(point, 0, 26.5, 15.0, 8.8, 8.4, 7.2, (x, y, z) =>
        z <= jawHinge[2] + 1 ? PAL.coatBase : null
      );

      loft(GLIDER_SECTIONS, 16, 34, (x, y, z, v, u, depth) => {
        const c = mouth.upper(x, y, z, v, u, depth);
        if (c == null) return null;
        return isOralCol(c) ? shadeGliderHead(x, y, z, v, u) : c;
      });
      // Sealed interior throat bulkhead at z = 16..18 wrapped in exterior coat
      for (let z = 16; z <= 18; z++) {
        for (let y = 24; y <= 28; y++) {
          for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
          point(-3, y, z, PAL.coatBase);
          point(3, y, z, PAL.coatBase);
        }
        for (let x = -2; x <= 2; x++) {
          point(x, 23, z, PAL.underCore);
          point(x, 29, z, PAL.coatBase);
        }
      }
      // Interior-only vaulted palate at z = 23..31 (half = 3 -> x in [-3..3])
      for (let z = 23; z <= 31; z++) {
        for (let x = -3; x <= 3; x++) {
          const ax = Math.abs(x);
          const yRoof = ax === 0 ? 29 : ax === 1 ? 27 : 26;
          for (let y = 18; y < yRoof; y++) clear(x, y, z);
          if (ax === 0) {
            point(x, yRoof, z, PAL.palate);
            point(x, yRoof + 1, z, PAL.coatBase);
          } else {
            for (let y = yRoof; y <= 29; y++) point(x, y, z, PAL.coatBase);
          }
        }
      }
      for (let z = 32; z <= 33; z++) {
        point(0, 29, z, PAL.coatBase);
      }

      // Expressive rounded flying-squirrel ears with warm amber inner shells & bright nocturnal eyes
      for (const s of [-1, 1]) {
        fillEllipsoid(point, s * 7.2, 36.0, 20.0, 3.6, 4.6, 2.2, (x, y, z) => {
          const isInner = z >= 21 && Math.abs(x - s * 7.2) <= 2.2 && Math.abs(y - 36.0) <= 2.8;
          if (isInner) return PAL.amberThin;
          return y >= 39 ? PAL.coatDorsal : PAL.coatBase;
        });
        // Option B micro-recessed nocturnal glider eyes with crisp white highlight & eyelid hood
        for (let ey = 28; ey <= 32; ey++) {
          for (let ez = 24; ez <= 27; ez++) {
            clear(s * 8, ey, ez);
            clear(s * 7, ey, ez);
            point(s * 5, ey, ez, 0x0f1520);
          }
        }
        for (let ez = 24; ez <= 27; ez++) {
          point(s * 7, 33, ez, PAL.coatDorsal);
          point(s * 6, 33, ez, PAL.coatDorsal);
          point(s * 7, 31, ez, 0x9a5a20, 'eyelid_skin');
          point(s * 7, 32, ez, 0x9a5a20, 'eyelid_skin');
          point(s * 6, 31, ez, 0x9a5a20, 'eyelid_skin');
          point(s * 6, 32, ez, 0x9a5a20, 'eyelid_skin');
        }
        for (let ey = 28; ey <= 30; ey++) {
          for (let ez = 24; ez <= 25; ez++) {
            clear(s * 6, ey, 26);
            const isGlint = ey === 30 && ez === 25;
            point(s * 6, ey, ez, isGlint ? PAL.eyeGlint : PAL.eyeDark, 'eye_cornea');
          }
        }
      }
      // Cute dark button nose
      for (let nx = -1; nx <= 1; nx++) {
        point(nx, 28, 34, PAL.noseDark);
        point(nx, 29, 34, PAL.noseDark);
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Glider Lower Jaw
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(18), evenLo(12)],
    [9, 31, 36],
    ({ point, loft }) => {
      loft(GLIDER_SECTIONS, jawHinge[2], 34, (x, y, z, v, u, depth) => {
        if (z >= 23 && z <= 31 && Math.abs(x) <= 3) {
          const ax = Math.abs(x);
          const yTop = ax >= 2 ? 25 : 23;
          if (y > yTop) return null;
          if (ax === 0 && y === 23) return PAL.tongue;
          return y <= 22 ? PAL.underCore : PAL.coatBase;
        }
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        return isOralCol(c) ? PAL.underCore : c;
      });
      for (let z = 23; z <= 31; z++) {
        for (let x = -3; x <= 3; x++) point(x, 22, z, PAL.underCore);
        for (const sx of [-3, -2, 2, 3]) {
          for (let y = 23; y <= 25; y++) point(sx, y, z, PAL.coatBase);
        }
        for (const sx of [-1, 1]) point(sx, 23, z, PAL.underCore);
        point(0, 23, z, PAL.tongue);
      }
      for (let z = 32; z <= 34; z++) {
        for (let x = -1; x <= 1; x++) {
          point(x, 22, z, PAL.underCore);
          point(x, 23, z, PAL.underCore);
        }
      }
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. ORGANIC CURVED PATAGIUM GLIDE MEMBRANES (ZERO FLAT PLANKS):
  //    Thick arched leading-edge propatagium tendon + billowing airfoil amber sail
  //    + scalloped trailing edge curving from wrist/tip back toward the hip flank
  // --------------------------------------------------------------------------
  const sculptPatagium = (point, xA, xB, zLeadFn, zTrailFn, yBaseFn, archFn, thickFn, ribFreq, colFn) => {
    const xMin = Math.min(xA, xB);
    const xMax = Math.max(xA, xB);
    const span = Math.max(1, xMax - xMin);
    for (let x = xMin; x <= xMax; x++) {
      const t = xB < xA ? (xMax - x) / span : (x - xMin) / span;
      const zLead = zLeadFn(t);
      // Organic scalloped bat/glider trailing curve
      const scallop = Math.sin(t * Math.PI * ribFreq) * 1.4;
      const zTrail = zTrailFn(t) + scallop;
      const chord = Math.max(2, zLead - zTrail);
      const yBase = yBaseFn(t);
      const arch = archFn(t);
      for (let z = Math.round(zTrail); z <= Math.ceil(zLead); z++) {
        const c = (zLead - z) / chord; // 0 = leading tendon, 1 = trailing edge
        // Airfoil billow: domes upward mid-chord, drops gently at trailing edge
        const billow = Math.sin(Math.pow(Math.max(0, Math.min(1, c)), 0.68) * Math.PI) * arch;
        const yMid = Math.round(yBase + billow);
        const hT = c < 0.16 ? thickFn(t) : c > 0.85 ? 0 : 1;
        for (let y = yMid - hT; y <= yMid + hT; y++) {
          const isRib = Math.abs(Math.sin(t * Math.PI * ribFreq)) < 0.12 && c > 0.15;
          point(x, y, z, colFn(t, c, isRib));
        }
      }
    }
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 9;
    const x1 = s * 22;
    const x2 = s * 36;
    const x3 = s * 48;
    const x4 = s * 58;

    // Segment 1: shoulder-to-flank billowing amber root sail + muscular leading tendon
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 24, 6],
      [evenLo(Math.min(x0, x1) - 4), evenLo(18), evenLo(-16)],
      [Math.max(x0, x1) + 4, 34, 14],
      ({ point, sweep }) => {
        sweep(
          [
            { x: x0, y: 24.5, z: 6.5, rx: 3.0, ryTop: 2.5, ryBot: 2.5 },
            { x: s * 15, y: 26.8, z: 7.2, rx: 2.6, ryTop: 2.1, ryBot: 2.1 },
            { x: x1, y: 28.0, z: 6.0, rx: 2.3, ryTop: 1.9, ryBot: 1.9 },
          ],
          (x, y) => (y >= 26 ? PAL.coatDorsal : PAL.coatBase)
        );
        sculptPatagium(
          point, x0, x1,
          (t) => 9.0 - t * 1.5,
          (t) => -13.0 + t * 1.0,
          (t) => 22.8 + t * 2.5,
          (t) => 3.8 - t * 0.4,
          () => 1,
          2,
          (t, c, isRib) => {
            if (c < 0.18) return PAL.coatDorsal;
            if (c > 0.88) return PAL.lowerLimb;
            if (isRib) return PAL.coatBase;
            return c < 0.55 ? PAL.amberGlow : PAL.amberThin;
          }
        );
      }
    );

    // Segment 2: broad arched inner patagium canopy
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 28, 6],
      [evenLo(Math.min(x1, x2) - 4), evenLo(20), evenLo(-18)],
      [Math.max(x1, x2) + 4, 35, 13],
      ({ point, sweep }) => {
        sweep(
          [
            { x: x1, y: 28.0, z: 6.0, rx: 2.3, ryTop: 1.9, ryBot: 1.9 },
            { x: s * 29, y: 29.2, z: 5.2, rx: 2.0, ryTop: 1.6, ryBot: 1.6 },
            { x: x2, y: 29.0, z: 3.5, rx: 1.8, ryTop: 1.5, ryBot: 1.5 },
          ],
          PAL.coatBase
        );
        sculptPatagium(
          point, x1, x2,
          (t) => 7.5 - t * 2.2,
          (t) => -13.5 + t * 1.5,
          (t) => 25.0 + t * 1.4,
          (t) => 3.4 - t * 0.5,
          () => 1,
          3,
          (t, c, isRib) => {
            if (c < 0.16) return PAL.coatDorsal;
            if (c > 0.88) return PAL.coatBase;
            if (isRib) return PAL.coatMid;
            return c < 0.52 ? PAL.amberThin : PAL.amberGlow;
          }
        );
      }
    );

    // Segment 3: swept wrist glider membrane tapering into a curved trailing arch
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 29, 3],
      [evenLo(Math.min(x2, x3) - 4), evenLo(21), evenLo(-16)],
      [Math.max(x2, x3) + 4, 34, 10],
      ({ point, sweep }) => {
        sweep(
          [
            { x: x2, y: 29.0, z: 3.5, rx: 1.8, ryTop: 1.5, ryBot: 1.5 },
            { x: s * 42, y: 28.4, z: 2.0, rx: 1.6, ryTop: 1.3, ryBot: 1.3 },
            { x: x3, y: 27.2, z: 0.2, rx: 1.4, ryTop: 1.1, ryBot: 1.1 },
          ],
          PAL.coatMid
        );
        sculptPatagium(
          point, x2, x3,
          (t) => 5.3 - t * 3.4,
          (t) => -12.0 + t * 4.5,
          (t) => 26.2 - t * 1.4,
          (t) => 2.8 - t * 0.8,
          () => 1,
          2,
          (t, c, isRib) => {
            if (c < 0.18) return PAL.coatBase;
            if (c > 0.86) return PAL.lowerLimb;
            if (isRib) return PAL.coatMid;
            return c < 0.55 ? PAL.amberGlow : PAL.amberThin;
          }
        );
      }
    );

    // Segment 4: curved swept-back wingtip spur and membrane taper
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 27, 0],
      [evenLo(Math.min(x3, x4) - 3), evenLo(21), evenLo(-11)],
      [Math.max(x3, x4) + 3, 32, 6],
      ({ point, sweep }) => {
        sweep(
          [
            { x: x3, y: 27.2, z: 0.2, rx: 1.4, ryTop: 1.1, ryBot: 1.1 },
            { x: s * 53, y: 26.2, z: -1.8, rx: 1.1, ryTop: 0.9, ryBot: 0.9 },
            { x: x4, y: 25.0, z: -4.6, rx: 0.75, ryTop: 0.65, ryBot: 0.65 },
          ],
          (x, y, z) => (z <= -3 ? PAL.coatDorsal : PAL.amberMid)
        );
        sculptPatagium(
          point, x3, x4,
          (t) => 1.9 - t * 5.0,
          (t) => -7.5 + t * 2.5,
          (t) => 25.0 - t * 1.6,
          (t) => 1.8 - t * 1.0,
          () => 0,
          1,
          (t, c) => (c < 0.25 || t > 0.72 ? PAL.coatBase : PAL.amberGlow)
        );
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. FOUR PADDED ARBOREAL CLIMBER LEGS (`leg_{FL,FR,BL,BR}_upper -> leg_{FL,FR,BL,BR}_lower`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const legs = [
    { id: 'FL', parent: 'torso', hipX: -8, hipZ: 9, hipY: 18, kneeY: 10 },
    { id: 'FR', parent: 'torso', hipX: 8, hipZ: 9, hipY: 18, kneeY: 10 },
    { id: 'BL', parent: 'pelvis', hipX: -8, hipZ: -10, hipY: 18, kneeY: 10 },
    { id: 'BR', parent: 'pelvis', hipX: 8, hipZ: -10, hipY: 18, kneeY: 10 },
  ];

  for (const leg of legs) {
    const uName = `leg_${leg.id}_upper`;
    const lName = `leg_${leg.id}_lower`;

    part(
      uName,
      leg.parent,
      [leg.hipX, leg.hipY, leg.hipZ],
      [evenLo(leg.hipX - 5), evenLo(leg.kneeY - 2), evenLo(leg.hipZ - 5)],
      [leg.hipX + 5, leg.hipY + 5, leg.hipZ + 5],
      ({ sweep }) => {
        sweep([
            { x: leg.hipX, y: leg.hipY + 2, z: leg.hipZ, rx: 3.6, ryTop: 3.6, ryBot: 3.6 },
            { x: leg.hipX, y: Math.round((leg.hipY + leg.kneeY) * 0.5), z: leg.hipZ, rx: 2.9, ryTop: 2.9, ryBot: 2.9 },
            { x: leg.hipX, y: leg.kneeY - 1, z: leg.hipZ, rx: 2.5, ryTop: 2.5, ryBot: 2.5 },
          ], (x, y) => (y >= 14 ? PAL.coatBase : PAL.lowerLimb));
      }
    );

    part(
      lName,
      uName,
      [leg.hipX, leg.kneeY, leg.hipZ],
      [evenLo(leg.hipX - 5), 0, evenLo(leg.hipZ - 5)],
      [leg.hipX + 5, leg.kneeY + 3, leg.hipZ + 6],
      ({ point, sweep }) => {
        sweep([
            { x: leg.hipX, y: leg.kneeY + 1, z: leg.hipZ, rx: 2.4, ryTop: 2.4, ryBot: 2.4 },
            { x: leg.hipX, y: 5.0, z: leg.hipZ, rx: 2.1, ryTop: 2.1, ryBot: 2.1 },
            { x: leg.hipX, y: 2.0, z: leg.hipZ + 1, rx: 2.3, ryTop: 2.3, ryBot: 2.3 },
          ], () => (PAL.lowerLimb));
        // Cushioned arboreal glider paw pad strictly flush at y = 0..1 on both LOD0 & LOD1
        for (let dx = -3; dx <= 3; dx++) {
          for (let dz = -2; dz <= 4; dz++) {
            if (Math.abs(dx) + Math.abs(dz - 1) <= 4) {
              const isClaw = dz >= 3 && (dx === -2 || dx === 0 || dx === 2);
              point(leg.hipX + dx, 0, leg.hipZ + dz, isClaw ? PAL.clawDark : PAL.lowerLimb);
              point(leg.hipX + dx, 1, leg.hipZ + dz, isClaw ? PAL.clawDark : PAL.coatBase);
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
  companionRole: 'mount',
  name: '琥珀滑翔兽',
  nameEn: 'Amber-Membrane Glider Beast',
  lore: '巨木冠层偶见的金琥珀翼膜大型飞鼯兽，四肢间连有半透暖金皮翼，配轻革流线胸鞍，可自高坡御风长距滑翔。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  archetypeClass: IsekaiMonsterEcologyArchetypeBase,
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  bodySizeM: 2.12,
  voxelSizeMeters: VOXEL_SIZE_M,
  saddleOffset: Object.freeze([0, 0.92, -0.03]),
  habitatMedium: 'land',
  dietType: 'herbivore',
  gaitStyle: 'padded_feline_prowl',
  specialtyType: 'combat_feint_distract',
  tags: Object.freeze(['pet', 'mount', 'rare_morph', 'amber_glider', 'saddle_mount']),
  contractVersion: CONTRACT_VERSION,
  canonicalUnits: CANONICAL_UNITS,
  canonicalCoordinates: CANONICAL_COORDINATES,
  surfaceMaster: MASTER,
  surfacePaint: paint,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: GLIDER_MOTION_PROFILE,
  motionFit: GLIDER_MOTION_FIT,
  availableActions: GLIDER_AVAILABLE_ACTIONS,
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

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
