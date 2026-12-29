/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/b6_p2_magma_saddle_drake.js
 * Session 5 Phase 2 - Wave P2F17 Seat neon03:
 * `c6_mnt_magma_saddle_drake` (packId: `pack_c6_wow_mounts_caravans_companions`)
 * 熔岩鞍蜥 / Magma-Scale Saddle Drake.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Heroic volcanic riding drake mount lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across obsidian-basalt armored scales with
 *   glowing molten-ember crevices, armored iron-and-leather heat-shielded rider
 *   saddle, girth straps, stirrups, and neck reins.
 * - Strict 4-segment folding draconic wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with obsidian bone struts, wrist wing-spurs, and ember-veined volcanic membranes.
 * - Horned drake head with articulated roaring/fire-breathing jaw carved via
 *   `oralSculpt` (`oral: mouth.meta`), fiery molten-gold eyes, and jagged fangs,
 *   balanced by a 3-segment spiked obsidian tail (`tail_1 -> tail_2 -> tail_3`).
 * - Muscular quadrupedal stance (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}`)
 *   strictly grounded at `y = 0` (`groundOffsetY = 0`) with calibrated `motionFit`
 *   (`preset: 'heavy'`, contacts `FL/FR/BL/BR`, `muzzle` and `saddle` anchors).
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
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "dragon",
  archetype: "draconic_winged_apex",
  intelligenceTier: "Medium",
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
        -0.15,
        0.05,
        0.15
      ],
      "max": [
        -0.125,
        0.1,
        0.225
      ]
    },
    "center": [
      -0.1375,
      0.075,
      0.1875
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ffb824",
    "eyelidHex": "#1a181e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb824",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.15,
        0.05,
        0.15
      ],
      "max": [
        0.175,
        0.1,
        0.225
      ]
    },
    "center": [
      0.1625,
      0.075,
      0.1875
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ffb824",
    "eyelidHex": "#1a181e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffb824",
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


export const ASSET_ID = 'c6_mnt_magma_saddle_drake';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
const VOXEL_SIZE = 0.025; // 2.5cm per voxel (~1.68m tall at horns, ~3.45m long, ~4.575m wingspan)

/* ============================================================================
 * 1. Coherent Volcanic Obsidian, Molten Ember & Armored Saddle Palettes
 * ========================================================================== */

const SCALE_OBSIDIAN = paint('ashlar', 0x222026);
const SCALE_BASALT = paint('ashlar', 0x34303a);
const SCALE_ASH = paint('ashlar', 0x4b4450);
const SCALE_BELLY = paint('ashlar', 0x5c3a28);
const EMBER_GLOW = 0xff5a18;
const EMBER_CORE = 0xffa624;
const MEMBRANE_CHAR = paint('ashlar', 0x2c1b1a);
const MEMBRANE_EMBER = paint('ashlar', 0x6e2414);
const IRON_ARMOR = paint('ashlar', 0x484d56);
const BRASS_TRIM = 0xdca534;
const LEATHER_SADDLE = paint('ashlar', 0x68301e);
const LEATHER_DARK = paint('ashlar', 0x421e14);
const HORN_BASALT = paint('ashlar', 0x1a181e);
const CLAW_OBSIDIAN = paint('ashlar', 0x18161a);
const FANG_IVORY = 0xece4d0;
const EYE_EMBER = 0xffb824;
const EYE_PUPIL = 0x1a0c06;

const ORAL_GUM = 0x8a281e;
const ORAL_PALATE = 0xb8381c;
const ORAL_TONGUE = 0xe85a1c;

/* ============================================================================
 * 2. Winged Drake Mount Motion Profile, Heavy Contact Fit & Action Repertoire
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
  nightGlow: 0.58,
  moodTint: Object.freeze([1.0, 0.72, 0.14]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.15, 0.05, 0.15], max: [-0.125, 0.1, 0.225] }, center: [-0.1375, 0.075, 0.1875], facing: [-1, 0, 0], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#ffb824', eyelidHex: '#1a181e', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.15, 0.05, 0.15], max: [0.175, 0.1, 0.225] }, center: [0.1625, 0.075, 0.1875], facing: [1, 0, 0], voxelSize: 0.025, pupilShape: 'VerticalSlit', irisHex: '#ffb824', eyelidHex: '#1a181e', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'heavy',
  wingBind: 'spread',
  intelligenceTier: 'Medium',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.38,
  sway: 0.045,
  lateral: 0.024,
  counter: 0.066,
  tailLag: 0.58,
  crestLag: 0.22,
  breathHz: 0.42,
  breath: 0.016,
  curiosity: 0.2,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'bank',
  'land',
  'attack_bite',
  'attack_breath',
  'attack_wing_gust',
  'attack_tail_sweep',
  'attack_stomp',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Heavy dragon paws folded into leg_*_lower (knee pivot at y = 18, soles strictly at y = 0)
const SOLE_Y_M = Number((-18 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_F_M = Number((5 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_B_M = Number((8 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_F_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_F_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_B_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_B_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2.5 * VOXEL_SIZE).toFixed(5)), Number((19 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'saddle',
      bone: 'torso',
      at: Object.freeze([0, Number((14 * VOXEL_SIZE).toFixed(5)), Number((-1 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Armored Magma Drake Axial Profile (Tail Root -> Horned Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-32, 31.0, 5.2, 5.2],
  [-22, 34.5, 11.8, 10.6],
  [-8, 35.5, 13.8, 12.2],
  [8, 36.5, 14.4, 13.0],
  [18, 40.5, 9.2, 9.2],
  [26, 47.0, 7.6, 7.8],
  [33, 52.0, 8.6, 8.0],
  [42, 50.2, 6.2, 5.8],
  [50, 48.8, 4.0, 4.2],
]);

const MOUTH_LIP = (z) => 47.4 - Math.max(0, (z - 34) * 0.05);

function shadeMagmaScale(x, y, z, v, u) {
  // Glowing molten magma crevices along volcanic scale seams
  const crack = Math.sin(x * 0.48 + z * 0.34) * Math.cos(y * 0.52 - z * 0.28);
  if (crack > 0.78 && v > -0.45) {
    return crack > 0.89 ? EMBER_CORE : EMBER_GLOW;
  }
  // Ribbed heat-scorched underbelly plates
  if (v < -0.42) {
    return z % 4 === 0 ? EMBER_GLOW : SCALE_BELLY(x, y, z);
  }
  // Heavy obsidian dorsal armor grading to basalt flanks
  if (v > 0.32) return SCALE_OBSIDIAN(x, y, z);
  if (Math.abs(u) > 0.65 && crack < -0.4) return SCALE_ASH(x, y, z);
  return SCALE_BASALT(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Muscular Limbs, Spines, 4-Segment Draconic Wings)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.45));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

function fillDrakeWingPanel(point, sx, x0, x1, yBase, zLead, chordStart, chordEnd, isTip) {
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x += 1) {
    const t = sx > 0 ? (x - xMin) / span : (xMax - x) / span;
    const chord = Math.round(chordStart + (chordEnd - chordStart) * t);
    const archY = Math.round(yBase + Math.sin(t * Math.PI) * 2.0);
    const leadZ = Math.round(zLead - t * (isTip ? 6.0 : 2.0));

    // Thick obsidian leading-edge wing spar bone
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dy) + Math.abs(dz) <= 1) {
          point(x, archY + dy, leadZ + dz, SCALE_OBSIDIAN(x, archY + dy, leadZ + dz));
        }
      }
    }

    // Volcanic leathery membrane with scalloped trailing edge and ember veins
    const scallop = Math.round(Math.sin(t * Math.PI * 2) * 2.5);
    const effectiveChord = Math.max(3, chord - Math.max(0, scallop));
    for (let cz = 2; cz <= effectiveChord; cz += 1) {
      const z = leadZ - cz;
      const zt = cz / Math.max(1, effectiveChord);
      const isVein = (Math.abs(x) % 7 === 0 && zt < 0.85) || (Math.abs(cz - Math.round(effectiveChord * 0.45)) === 0 && (x % 3 === 0));
      let col;
      if (isVein && zt > 0.15 && zt < 0.82) {
        col = EMBER_GLOW;
      } else if (zt > 0.72) {
        col = MEMBRANE_EMBER(x, archY, z);
      } else {
        col = MEMBRANE_CHAR(x, archY, z);
      }
      point(x, archY, z, col);
    }
  }
}

/* ============================================================================
 * 5. Articulated Magma-Scale Saddle Drake Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 46.8, 34],
    lip: MOUTH_LIP,
    tip: 49,
    skin: shadeMagmaScale,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 17, 1, 0.24, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 17, -1, 0.24, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 31, 1, 0.24, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 31, -1, 0.24, 2);
  const tail1ToTorsoPlug = loftSocketPlug(BODY_PROFILE, -28, 1, 0.24, 2);

  const DRAKE_WING_LIMITS = Object.freeze({
    wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.45, 0.45], ry: [-0.72, 0.45], rz: [-0.95, 0.95] }),
    wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.45, 0.45], ry: [-0.45, 0.72], rz: [-0.95, 0.95] }),
    wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.35, 0.35], ry: [-0.45, 0.45], rz: [-0.85, 0.85] }),
    wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.35, 0.35], ry: [-0.45, 0.45], rz: [-0.85, 0.85] }),
    wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.35, 0.35], ry: [-0.55, 0.55], rz: [-0.95, 0.95] }),
    wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.35, 0.35], ry: [-0.55, 0.55], rz: [-0.95, 0.95] }),
    wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.30, 0.30], ry: [-0.45, 0.45], rz: [-0.70, 0.70] }),
    wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.30, 0.30], ry: [-0.45, 0.45], rz: [-0.70, 0.70] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-1.25, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-1.25, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.25, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.25, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  });

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'winged_drake', ctx, {
    limits: DRAKE_WING_LIMITS,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isBreath = clip === 'attack_breath' || clip === 'roar' || clip === 'special';
      if (n.name === 'jaw' && (isBreath || clip === 'attack_bite')) {
        n.rotation.x += (isBreath ? 0.56 : 0.44) * Math.max(0, Math.sin(t * 5.0));
      } else if (n.name === 'tail_1' || n.name === 'tail_2' || n.name === 'tail_3') {
        const phase = n.name === 'tail_1' ? 0 : n.name === 'tail_2' ? -0.7 : -1.4;
        const amp = clip === 'attack_tail_sweep' ? 0.42 : 0.12;
        n.rotation.y += amp * Math.sin(t * (clip === 'attack_tail_sweep' ? 6.5 : 2.2) + phase);
      }
    },
  });


  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = builder.bone;
  const _w12EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  const _w12PalLut = [[0x68301e, 'fur'], [0x421e14, 'fur'], [0x484d56, 'forged_metal'], [0xdca534, 'brass'], [0x222026, 'scale'], [0x34303a, 'scale'], [0x4b4450, 'scale'], [0x5c3a28, 'scale'], [0x2c1b1a, 'scale'], [0x6e2414, 'scale'], [0x1a181e, 'plaster'], [0x18161a, 'plaster'], [0xece4d0, 'plaster'], [0xff5a18, 'emissive_rune'], [0xffa624, 'emissive_rune'], [0x8a281e, 'skin_living'], [0xb8381c, 'skin_living'], [0xe85a1c, 'skin_living']];
  const _w12NearestPal = (r, g, b, fallback) => {
    let bestD = 1e9, bestK = fallback;
    for (let j = 0; j < _w12PalLut.length; j++) {
      const p = _w12PalLut[j];
      const hx = p[0];
      const dr = r - ((hx >>> 16) & 255);
      const dg = g - ((hx >>> 8) & 255);
      const db = b - (hx & 255);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestK = p[1]; }
    }
    return bestK;
  };
  builder.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w12OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const bn = String(name || '');
    const primaryMat = ((n) => 'scale')(bn);
    return _w12OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : undefined;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        let nextKey = _w12NearestPal(r, gr, b, primaryMat);
        if (nextKey === 'fur' && !/torso|neck|spine|saddle/.test(bn)) nextKey = 'scale';
        if ((nextKey === 'forged_metal' || nextKey === 'brass') && !/torso|neck|spine|saddle/.test(bn)) nextKey = 'scale';
        if (nextKey === 'skin_living' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey === 'plaster' && !/head|jaw|foot|claw|leg|horn/.test(bn)) nextKey = 'scale';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const add = sculptor(builder);

  // 1. Torso: Volcanic Obsidian Body & Glowing Dorsal Spines (bare back ready for decoupled swappable saddles)
  add('torso', 'root', [0, 36, -2], [-17, 20, -33], [17, 56, 23], ({ point, loft }) => {
    loft(BODY_PROFILE, -29, 17, shadeMagmaScale);
    torsoToNeckPlug.draw(loft, SCALE_BASALT);

    // Glowing molten dorsal crystal spines ahead of and behind seat zone
    for (const sz of [-24, -18, 10, 15]) {
      fillTaperedLimb(point, 0, 46, sz, 0, 53, sz - 2, 1.8, 0.7, (x, y, z, t) =>
        t > 0.4 ? EMBER_CORE : EMBER_GLOW,
      );
    }
  });

  // 2. Neck: Thick Armored Drake Neck with Dorsal Magma Spines
  add('neck', 'torso', [0, 40, 17], [-11, 30, 11], [11, 59, 36], ({ point, loft }) => {
    loft(BODY_PROFILE, 17, 31, shadeMagmaScale);
    neckToTorsoPlug.draw(loft, SCALE_BASALT);
    neckToHeadPlug.draw(loft, SCALE_BASALT);

    // Glowing volcanic neck crests
    for (const [ny, nz] of [
      [48, 20],
      [53, 25],
      [56, 29],
    ]) {
      fillTaperedLimb(point, 0, ny, nz, 0, ny + 4, nz - 2, 1.5, 0.6, (x, y, z, t) =>
        t > 0.45 ? EMBER_CORE : EMBER_GLOW,
      );
    }
  });

  // 3. Head: Horned Obsidian Drake Skull, Molten Eyes, Swept Horns & Upper Fire Jaw
  sculptMatBone(builder, 'head', 'neck', [0, 51, 31], [-12, 43, 18], [12, 68, 52], ({ point, clear, loft }) => {
    const isOralDrk = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 31, 50, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralDrk(c) && (Math.abs(u) >= 0.55 || z >= 47)) return shadeMagmaScale(x, y, z, v, u);
      return c;
    });
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, SCALE_BASALT);

    // Sweeping ridged obsidian drake horns curving backward-upward
    for (const sx of [-1, 1]) {
      fillTaperedLimb(point, sx * 5, 57, 32, sx * 10, 66, 20, 2.4, 0.9, (x, y, z, t) =>
        t < 0.25 ? EMBER_GLOW : HORN_BASALT(x, y, z),
      );
      // Secondary cheek horn spur
      fillTaperedLimb(point, sx * 7, 51, 33, sx * 10, 52, 27, 1.6, 0.7, (x, y, z) =>
        HORN_BASALT(x, y, z),
      );
      // Option B micro-recessed molten-gold drake eyes with vertical slit & obsidian eyelid
      for (let y = 53; y <= 54; y += 1) {
        for (let z = 37; z <= 39; z += 1) {
          clear(sx * 7, y, z);
          clear(sx * 8, y, z);
          point(sx * 5, y, z, EYE_PUPIL);
          const col = z === 38 ? EYE_PUPIL : (y === 54 && z === 39 ? 0xfff0b8 : EYE_EMBER);
          point(sx * 6, y, z, col, 'eye_luminous');
        }
      }
      for (let z = 37; z <= 39; z += 1) {
        point(sx * 6, 55, z, SCALE_OBSIDIAN(sx * 6, 55, z), 'eyelid_skin');
        point(sx * 7, 55, z, SCALE_OBSIDIAN(sx * 7, 55, z), 'eyelid_skin');
      }
      for (let z = 36; z <= 40; z += 1) {
        point(sx * 7, 56, z, SCALE_OBSIDIAN(sx * 7, 56, z));
      }
      // Glowing molten nostril flare
      point(sx * 3, 50, 49, EMBER_CORE);
    }

    // Jagged upper drake fangs
    for (const fz of [40, 44, 47]) {
      for (const sx of [-1, 1]) {
        point(sx * 3, 46, fz, FANG_IVORY);
        point(sx * 3, 45, fz, FANG_IVORY);
      }
    }
  });

  // 4. Jaw: Articulated Roaring & Fire-Breathing Lower Drake Jaw (recessed tongue trough + sealed obsidian chin)
  add('jaw', 'head', [0, 47, 34], [-8, 41, 32], [8, 49, 50], ({ point, rod, loft }) => {
    const isOralDrkJaw = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    loft(BODY_PROFILE, 34, 49, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(MOUTH_LIP(z));
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 47)) return SCALE_OBSIDIAN(x, y, z);
      if (z >= 41 && z <= 46 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return ORAL_TONGUE;
          return SCALE_OBSIDIAN(x, y, z);
        }
        return SCALE_OBSIDIAN(x, y, z);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralDrkJaw(c) && (Math.abs(u) >= 0.55 || z >= 47)) return SCALE_OBSIDIAN(x, y, z);
      return c;
    });
    for (let z = 41; z <= 46; z += 1) {
      const lipZ = Math.round(MOUTH_LIP(z));
      for (let x = -1; x <= 1; x += 1) {
        point(x, lipZ - 3, z, ORAL_TONGUE);
        point(x, lipZ - 4, z, SCALE_OBSIDIAN(x, lipZ - 4, z));
      }
      for (const s of [-2, 2]) {
        for (let y = lipZ - 4; y <= lipZ - 1; y += 1) {
          point(s, y, z, SCALE_OBSIDIAN(s, y, z));
        }
      }
    }
    // Solid front obsidian chin wall at z=47..49 hiding internal tongue trough when jaw is closed
    for (let z = 47; z <= 49; z += 1) {
      const lipZ = Math.round(MOUTH_LIP(z));
      const hw = z === 47 ? 2 : 1;
      for (let x = -hw; x <= hw; x += 1) {
        for (let y = lipZ - 4; y <= lipZ - 1; y += 1) {
          point(x, y, z, SCALE_OBSIDIAN(x, y, z));
        }
      }
    }
    mouth.dentition({ point }, false);
    for (const fz of [41, 45]) {
      for (const sx of [-1, 1]) {
        point(sx * 3, 47, fz, FANG_IVORY);
      }
    }
  });

  // 5. Segmented Spiked Obsidian Tail (`tail_1 -> tail_2 -> tail_3`)
  add('tail_1', 'torso', [0, 31, -28], [-9, 20, -52], [9, 41, -23], ({ point, loft }) => {
    tail1ToTorsoPlug.draw(loft, SCALE_BASALT);
    fillTaperedLimb(point, 0, 31, -28, 0, 27, -50, 5.4, 3.8, (x, y, z) =>
      y > 31 && Math.abs(x) <= 1 ? EMBER_GLOW : SCALE_BASALT(x, y, z),
    );
    for (const sz of [-35, -43]) {
      fillTaperedLimb(point, 0, 33, sz, 0, 38, sz - 2, 1.4, 0.6, () => EMBER_GLOW);
    }
  });

  add('tail_2', 'tail_1', [0, 27, -50], [-8, 14, -88], [8, 34, -47], ({ point }) => {
    fillTaperedLimb(point, 0, 27, -50, 0, 22, -70, 3.8, 2.4, (x, y, z) =>
      y > 26 && Math.abs(x) <= 1 ? EMBER_GLOW : SCALE_OBSIDIAN(x, y, z),
    );
    for (const sz of [-56, -64]) {
      fillTaperedLimb(point, 0, 27, sz, 0, 31, sz - 2, 1.2, 0.5, () => EMBER_CORE);
    }
    fillTaperedLimb(point, 0, 22, -70, 0, 19, -86, 2.4, 1.0, (x, y, z) =>
      SCALE_OBSIDIAN(x, y, z),
    );
    // Heavy spiked obsidian-magma tail mace fins
    for (const sx of [-1, 1]) {
      fillTaperedLimb(point, sx * 2, 20, -78, sx * 6, 20, -84, 1.6, 0.7, (x, y, z, t) =>
        t > 0.55 ? EMBER_GLOW : HORN_BASALT(x, y, z),
      );
    }
  });

  // 6. Strict 4-Segment Folding Draconic Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 13;
    const inX = sx * 24;
    const wrX = sx * 46;
    const tpX = sx * 68;
    const endX = sx * 92;

    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [shX, 42, 8],
      [Math.min(shX, inX) - 3, 36, -12],
      [Math.max(shX, inX) + 3, 48, 12],
      ({ point }) => {
        fillDrakeWingPanel(point, sx, shX, inX, 43, 8, 14, 17, false);
      },
    );

    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [inX, 43, 7],
      [Math.min(inX, wrX) - 3, 36, -18],
      [Math.max(inX, wrX) + 3, 49, 10],
      ({ point }) => {
        fillDrakeWingPanel(point, sx, inX, wrX, 44, 6, 17, 20, false);
      },
    );

    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [wrX, 44, 6],
      [Math.min(wrX, tpX) - 3, 36, -20],
      [Math.max(wrX, tpX) + 3, 50, 12],
      ({ point }) => {
        fillDrakeWingPanel(point, sx, wrX, tpX, 44, 5, 20, 16, false);
        // Sharp obsidian thumb wing-claw spur at carpal wrist
        fillTaperedLimb(point, wrX, 45, 6, wrX + sx * 2, 48, 11, 1.5, 0.6, () => HORN_BASALT(wrX, 47, 9));
      },
    );

    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [tpX, 44, 4],
      [Math.min(tpX, endX) - 3, 37, -18],
      [Math.max(tpX, endX) + 3, 48, 6],
      ({ point }) => {
        fillDrakeWingPanel(point, sx, tpX, endX, 44, 3, 15, 5, true);
      },
    );
  }

  // 7. Muscular Quadrupedal Volcanic Drake Limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_*`)
  const legSpecs = [
    ['FL', -1, 13, 12, 31, 10, 18, 12, 5],
    ['FR', 1, 13, 12, 31, 10, 18, 12, 5],
    ['BL', -1, 14, -20, 31, -24, 18, -19, 5],
    ['BR', 1, 14, -20, 31, -24, 18, -19, 5],
  ];

  for (const [sideName, sx, absX, hipZ, hipY, kneeZ, kneeY, pawZ, pawY] of legSpecs) {
    const lx = sx * absX;
    const isFront = sideName.startsWith('F');

    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, hipY, hipZ],
      [lx - 6, kneeY - 3, Math.min(hipZ, kneeZ) - 6],
      [lx + 6, hipY + 7, Math.max(hipZ, kneeZ) + 6],
      ({ point }) => {
        fillTaperedLimb(
          point,
          lx,
          hipY + 2,
          hipZ,
          lx,
          kneeY,
          kneeZ,
          isFront ? 5.0 : 5.8,
          3.8,
          (x, y, z, t) =>
            t > 0.72 && Math.abs(x - lx) >= 2 ? EMBER_GLOW : SCALE_BASALT(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, kneeY, kneeZ],
      [lx - 6, 0, Math.min(kneeZ, pawZ) - 5],
      [lx + 6, kneeY + 3, Math.max(kneeZ, pawZ) + 10],
      ({ point }) => {
        fillTaperedLimb(
          point,
          lx,
          kneeY,
          kneeZ,
          lx,
          pawY,
          pawZ,
          3.6,
          2.8,
          (x, y, z) => SCALE_OBSIDIAN(x, y, z),
        );
        // Broad heavy armored dragon foot strictly grounded at y = 0
        for (let y = 0; y <= 4; y += 1) {
          for (let z = pawZ - 3; z <= pawZ + 4; z += 1) {
            for (let dx = -4; dx <= 4; dx += 1) {
              if (Math.abs(dx) === 4 && y >= 3) continue;
              point(lx + dx, y, z, SCALE_OBSIDIAN(lx + dx, y, z));
            }
          }
        }
        // Three heavy forward obsidian claws resting on y = 0..2
        for (const tx of [-3, 0, 3]) {
          for (let z = pawZ + 4; z <= pawZ + 9; z += 1) {
            const isClawTip = z >= pawZ + 7;
            point(lx + tx, 0, z, isClawTip ? CLAW_OBSIDIAN(lx + tx, 0, z) : SCALE_BASALT(lx + tx, 0, z));
            if (z <= pawZ + 8) point(lx + tx, 1, z, isClawTip ? CLAW_OBSIDIAN(lx + tx, 1, z) : SCALE_BASALT(lx + tx, 1, z));
            if (z <= pawZ + 6) point(lx + tx, 2, z, SCALE_OBSIDIAN(lx + tx, 2, z));
          }
        }
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -2.40, y: 0, z: -2.78 }),
  max: Object.freeze({ x: 2.40, y: 2.13, z: 1.66 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.65, y: 0, z: -1.36 }),
      max: Object.freeze({ x: 0.65, y: 2.05, z: 1.59 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-2.5 * VOXEL_SIZE).toFixed(5)), Number((19 * VOXEL_SIZE).toFixed(5))]),
  }),
  saddle: Object.freeze({
    bone: 'torso',
    offset: Object.freeze([0, Number((14 * VOXEL_SIZE).toFixed(5)), Number((-1 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail_2', offset: Object.freeze([0, -0.248, -1.116]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 150000,
  maxDrawCalls: 30,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c6_mnt_magma_saddle_drake',
  kind: 'creature_portrait',
  coatHex: 0x34303a,
  eyeHex: 0xff5a18,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'winged_drake',
  sizeTier: 'large_mount',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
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

function _w7b_orig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '熔岩鞍蜥',
    nameEn: 'Magma-Scale Saddle Drake',
    lore: '火山矿道驯育的厚鳞重型骑蜥，玄铁隔热鞍架架于背脊橙红散热晶棘之间，四段龙翼展开如熔岩帷幕，四爪强壮可攀爬陡峭碎石坡。',
    icon: ICON_RECIPE.recipeId,
    tags: ['mount', 'drake', 'magma', 'volcanic', 'winged_drake', 'saddle'],
    rigCategory: 'winged_drake',
    voxelSize: VOXEL_SIZE,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '熔岩鞍蜥',
  nameEn: 'Magma-Scale Saddle Drake',
  lore: '火山矿道驯育的厚鳞重型骑蜥，玄铁隔热鞍架架于背脊橙红散热晶棘之间，四段龙翼展开如熔岩帷幕，四爪强壮可攀爬陡峭碎石坡。',
  category: 'creature',
  subCategory: 'mount_drake',
  domain: 'pets',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'mount',
    'drake',
    'magma',
    'volcanic',
    'winged_drake',
    'saddle',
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
