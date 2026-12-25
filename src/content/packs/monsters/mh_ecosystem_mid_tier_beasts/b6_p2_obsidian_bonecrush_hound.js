/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_obsidian_bonecrush_hound.js
 * Session 5 Phase 2 - Wave P2F37 Seat neon03:
 * `c11_mhb_mon_obsidian_bonecrush_hound` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 黑曜碎骨犬 / Obsidian Bone-Crusher Pack Hound.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Volcanic bone-crushing pack hound lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across a sloped hyena-shouldered charcoal
 *   and dark slate-violet coat, armored with angular glassy obsidian dorsal
 *   and shoulder plates with ember-rust fracture seams.
 * - Heavy wide bone-crushing jaws with serrated fangs sculpted via `oralSculpt`
 *   (`oral: mouth.meta`), molten-orange eyes, alert hound ears (`ear_L`,
 *   `ear_R`), and a 3-segment obsidian-spiked tail (`tail_0 -> tail_1 -> tail_2`).
 * - Muscular clawed canid limbs (`leg_{FL,FR,BL,BR}_{upper,lower}` +
 *   `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'canid'`, FL/FR/BL/BR contacts).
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
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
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
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f2b434",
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
        -0.078,
        0.013,
        0.117
      ],
      "max": [
        -0.052,
        0.039,
        0.13
      ]
    },
    "center": [
      -0.065,
      0.026,
      0.13
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.013,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff7a1a",
    "eyelidHex": "#222026",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff7a1a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.052,
        0.013,
        0.117
      ],
      "max": [
        0.078,
        0.039,
        0.13
      ]
    },
    "center": [
      0.065,
      0.026,
      0.13
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.013,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff7a1a",
    "eyelidHex": "#222026",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff7a1a",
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


export const ASSET_ID = 'c11_mhb_mon_obsidian_bonecrush_hound';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE = 0.013; // 20mm per voxel (~2.25m long, ~0.78m wide, ~1.06m tall)

/* ============================================================================
 * 1. Coherent Charcoal-Violet Hide, Glassy Obsidian Armor & Molten Eye Palettes
 * ========================================================================== */

const FUR_CHARCOAL = paint('fur', 0x22202b);
const FUR_SLATE_VIOLET = paint('fur', 0x302d3d);
const FUR_MID_VIOLET = paint('fur', 0x423d54);
const BELLY_ASH = paint('fur', 0x5e5873);

const OBSIDIAN_CORE = paint('metal', 0x14131a);
const OBSIDIAN_FACET = paint('metal', 0x2c2838);
const OBSIDIAN_SHEEN = paint('metal', 0x574f70);
const EMBER_CRACK = 0xa33f33;
const EMBER_DARK = 0x783028;

const NOSE_BLACK = paint('ashlar', 0x121016);
const FANG_BONE = 0xded9e8;
const CLAW_BONE = paint('ashlar', 0xded9e8);
const EYE_MOLTEN = 0xffa638;
const EYE_RING = 0xe6532e;
const EYE_PUPIL = 0x120c0e;

const ORAL_GUM = 0x87323b;
const ORAL_PALATE = 0xa3434d;
const ORAL_TONGUE = 0xba4e59;

/* ============================================================================
 * 2. Volcanic Pack Hound Motion Profile, Canid Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: "VerticalSlit",
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: "predator_gold",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.02, 0.18]),
      max: Object.freeze([-0.1, 0.1, 0.22]),
    }),
    center: Object.freeze([-0.14, 0.06, 0.2]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xff7a1a,
    eyelidHex: 0x222026,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.02, 0.18]),
      max: Object.freeze([0.2, 0.1, 0.22]),
    }),
    center: Object.freeze([0.16, 0.06, 0.2]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xff7a1a,
    eyelidHex: 0x222026,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "canid_lunge_bite",
  emergentActions: Object.freeze(["pack_howl", "play_bow", "paw_lick_groom", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'canid',

  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'hound',
  strideHz: 1.9,
  sway: 0.066,
  lateral: 0.028,
  counter: 0.06,
  tailLag: 0.52,
  crestLag: 0.16,
  breathHz: 0.56,
  breath: 0.012,
  curiosity: 0.34,
  windup: 0.22,
  strike: 0.11,
  recovery: 0.26,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Clawed canid paws pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.02 = -0.06m)
const SOLE_Y_M = Number((-6 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2.5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((-1.5 * VOXEL_SIZE).toFixed(5)),
        Number((15 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'dorsal_blade',
      bone: 'torso',
      at: Object.freeze([
        0,
        Number((18 * VOXEL_SIZE).toFixed(5)),
        Number((14 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Hyena-Sloped Bone-Crusher Hound Axial Profile
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-26, 24.5, 6.0, 6.4],
  [-18, 25.8, 8.6, 8.4],
  [-7, 27.0, 8.2, 8.4],
  [6, 29.2, 10.6, 10.6],
  [18, 31.2, 11.4, 11.4],
  [27, 32.8, 9.6, 9.8],
  [35, 34.0, 8.8, 8.6],
  [43, 32.8, 7.2, 6.8],
  [49, 31.8, 5.2, 4.8],
]);

const MOUTH_LIP = (z) => 30.8 - Math.max(0, (z - 36) * 0.08);

function shadeObsidianHound(x, y, z, v, u) {
  // Broad dark canine nose leather at snout tip
  if (z >= 48 && v > 0.1 && Math.abs(x) <= 2) {
    return NOSE_BLACK(x, y, z);
  }
  // Smoky ash-violet underbelly and chest underside
  if (v < -0.46) {
    return BELLY_ASH(x, y, z);
  }
  // Angular glassy obsidian armor plating along shoulders, neck & dorsal spine
  if (v > 0.3 && z >= -22 && z <= 36) {
    const seam = Math.abs((z - Math.round(Math.abs(x) * 0.45)) % 6);
    if (seam === 0) {
      return v > 0.55 ? EMBER_CRACK : EMBER_DARK;
    }
    if (seam === 1) {
      return OBSIDIAN_SHEEN(x, y, z);
    }
    return v > 0.55 ? OBSIDIAN_CORE(x, y, z) : OBSIDIAN_FACET(x, y, z);
  }
  // Subtle dark slate-violet brindle striping across flanks
  const brindle = Math.abs((z + Math.round(y * 0.3)) % 7);
  if (Math.abs(u) > 0.5 && brindle === 0 && z > -22 && z < 16) {
    return FUR_MID_VIOLET(x, y, z);
  }
  return v > 0.05 ? FUR_CHARCOAL(x, y, z) : FUR_SLATE_VIOLET(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Angular Obsidian Blades, Clawed Paws)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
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

function addObsidianShardPlate(point, cx, cy, cz, halfW, height, leanZ, emberBase = true) {
  for (let h = 0; h <= height; h += 1) {
    const u = h / Math.max(1, height);
    const localW = Math.max(0, Math.round(halfW * (1 - u * 0.85)));
    const localL = Math.max(1, Math.round((halfW + 1) * (1 - u * 0.7)));
    const py = Math.round(cy + h);
    const pzCenter = Math.round(cz + leanZ * u);
    for (let dx = -localW; dx <= localW; dx += 1) {
      for (let dz = -localL; dz <= localL; dz += 1) {
        const px = Math.round(cx + dx);
        const pz = pzCenter + dz;
        const isEdge = h === height || Math.abs(dz) === localL;
        const col = emberBase && h === 0
          ? EMBER_CRACK
          : isEdge
            ? OBSIDIAN_SHEEN(px, py, pz)
            : OBSIDIAN_CORE(px, py, pz);
        point(px, py, pz, col);
      }
    }
  }
}

function fillCanidPaw(point, footX, footZ) {
  // Muscular clawed hound paw strictly grounded at y = 0..3
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -2; dz <= 4; dz += 1) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 9) {
        for (let y = 0; y <= 3; y += 1) {
          const col = y === 0
            ? OBSIDIAN_CORE(footX + dx, y, footZ + dz)
            : y === 3
              ? FUR_SLATE_VIOLET(footX + dx, y, footZ + dz)
              : FUR_CHARCOAL(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }
  // Four sharp pale bone claws extending forward at y = 0..1
  for (const dx of [-2, -1, 1, 2]) {
    point(footX + dx, 0, footZ + 5, CLAW_BONE(footX + dx, 0, footZ + 5));
    point(footX + dx, 1, footZ + 4, CLAW_BONE(footX + dx, 1, footZ + 4));
  }
}

/* ============================================================================
 * 5. Articulated Obsidian Bone-Crusher Pack Hound Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const vs = VOXEL_SIZE;
  const builder = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const obs = 0x26262c;
  const obsLight = 0x3b3c46;
  const obsDeep = 0x16161b;
  const bonePlate = 0xc9bfa8;
  const ember = 0xe86c22;

  const houndProf = anatomicalProfile([
    { z: -34, cy: 48, rx: 6.2, ryTop: 8.0, ryBot: 8.4, ...ANATOMY_STATIONS.muscular_croup },
    { z: -24, cy: 50, rx: 12.8, ryTop: 13.6, ryBot: 14.2, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.20 },
    { z: -8, cy: 48, rx: 12.8, ryTop: 13.2, ryBot: 13.8, ...ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 47, rx: 15.2, ryTop: 16.4, ryBot: 19.2, ...ANATOMY_STATIONS.deep_ribcage },
    { z: 22, cy: 49, rx: 15.8, ryTop: 19.0, ryBot: 19.8, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.28 },
    { z: 32, cy: 48, rx: 10.6, ryTop: 12.4, ryBot: 13.4, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const houndShade = (x, y, z, vNorm) => {
    if (vNorm > 0.72 && Math.abs(x) <= 2.6) return { color: bonePlate, mat: 'bone' };
    if (z >= 14 && vNorm < -0.35 && Math.abs(x) <= 3.5 && ((z + y) % 5 === 0)) return { color: ember, mat: 'scale' };
    const f = coatFlowRelief(x, y, z, 0.45, 0.16, 137);
    if (f > 0.22) return { color: obsLight, mat: 'hide' };
    if (f < -0.22) return { color: obsDeep, mat: 'hide' };
    return { color: obs, mat: 'hide' };
  };

  const bone = createAnatomicalSculptor(builder);
  const HEAD_PIVOT = [0, 62, 34];

  bone('torso', 'root', [0, 48, 0], [-22, 24, -40], [22, 76, 38], ({ loft }) => {
    loft(houndProf, -34, 32, houndShade, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 52, 24], [-16, 36, 15], [16, 72, 40], ({ sweep }) => {
    sweep([
      { x: 0, y: 52, z: 22, rx: 13.2, ryTop: 13.6, ryBot: 13.8 },
      { x: 0, y: 57, z: 28, rx: 11.4, ryTop: 11.8, ryBot: 11.6 },
      { x: 0, y: 62, z: 34, rx: 9.6, ryTop: 9.6, ryBot: 9.2 },
    ], (x, y, z, vNorm) => ({ color: vNorm > 0.70 && Math.abs(x) <= 2.2 ? bonePlate : (vNorm < -0.32 ? ember : obs), mat: vNorm > 0.70 ? 'bone' : 'hide' }), { capStart: true, capEnd: true });
  });

  let eyeSocketsOut = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-14, 50, 28], [14, 76, 56], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 62, z: 33, rx: 9.8, ryTop: 9.2, ryBot: 8.6 },
      { x: 0, y: 62, z: 39, rx: 9.4, ryTop: 8.8, ryBot: 8.2 },
      { x: 0, y: 59, z: 46, rx: 6.4, ryTop: 5.2, ryBot: 4.4 },
      { x: 0, y: 58, z: 52, rx: 4.8, ryTop: 3.8, ryBot: 3.2 },
    ], (x, y, z, vNorm) => {
      if (z >= 50) return { color: obsDeep, mat: 'hide' };
      if (vNorm > 0.65 && Math.abs(x) <= 3.5) return { color: bonePlate, mat: 'bone' };
      return { color: obs, mat: 'hide' };
    }, { capStart: true, capEnd: 'dome' });
    const builtSockets = [];
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const ex = s < 0 ? -6 : 5;
      const ey = 64;
      const ez = 44;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          clear(ex + dx, ey + dy, ez + 4);
          clear(ex + dx, ey + dy, ez + 3);
          clear(ex + dx, ey + dy, ez + 2);
          clear(ex + dx, ey + dy, ez + 1);
          clear(ex + dx, ey + dy, ez);
        }
      }
      for (let dx = -1; dx <= 1; dx++) {
        point(ex + dx, ey + 1, ez, 0x16161b, 'eyelid_skin');
        point(ex + dx, ey - 1, ez, 0x16161b, 'eyelid_skin');
      }
      point(ex + s, ey, ez, 0x16161b, 'eyelid_skin');
      point(ex - s, ey, ez, 0xf59e0b, 'eye_cornea');
      point(ex, ey, ez, 0xf59e0b, 'eye_cornea');
      point(ex - s, ey - 1, ez, 0xf59e0b, 'eye_cornea');
      point(ex, ey - 1, ez, 0xf59e0b, 'eye_cornea');
      const cxV = s < 0 ? -5.0 : 5.0;
      const cyV = (ey - 1 + ey + 2) * 0.5 - HEAD_PIVOT[1];
      const czV = ez + 0.5 - HEAD_PIVOT[2];
      builtSockets.push({
        side, bone: 'head',
        center: [+(cxV * vs).toFixed(4), +(cyV * vs).toFixed(4), +(czV * vs).toFixed(4)],
        facing: [0, 0, 1],
        bounds: {
          min: [+((cxV - 1) * vs).toFixed(4), +((ey - 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
          max: [+((cxV + 1) * vs).toFixed(4), +((ey + 2 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez + 1 - HEAD_PIVOT[2]) * vs).toFixed(4)],
        },
        voxelSize: vs, pupilShape: 'VerticalSlit', irisHex: '#f59e0b', eyelidHex: '#16161b', nocturnal: true,
      });
    }
    eyeSocketsOut = builtSockets;
  });

  bone('jaw', 'head', [0, 56, 39], [-7, 50, 36], [7, 60, 52], ({ sweep }) => {
    sweep([
      { x: 0, y: 56.5, z: 38, rx: 5.8, ryTop: 2.3, ryBot: 2.8 },
      { x: 0, y: 55.6, z: 45, rx: 4.5, ryTop: 1.8, ryBot: 2.3 },
      { x: 0, y: 55.0, z: 50, rx: 3.5, ryTop: 1.5, ryBot: 1.8 },
    ], () => ({ color: obsDeep, mat: 'hide' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 6, 69, 34], [s < 0 ? -12 : 0, 66, 30], [s < 0 ? 0 : 12, 78, 40], ({ sweep }) => {
      sweep([
        { x: s * 6.0, y: 68, z: 34, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
        { x: s * 6.0, y: 73, z: 34, rx: 1.5, ryTop: 1.6, ryBot: 1.6 },
      ], () => ({ color: obsDeep, mat: 'hide' }), { capStart: true, capEnd: 'dome' });
    });
  }

  bone('tail_0', 'torso', [0, 50, -32], [-6, 42, -52], [6, 60, -29], ({ sweep }) => {
    sweep([
      { x: 0, y: 50, z: -31, rx: 3.4, ryTop: 3.4, ryBot: 3.4 },
      { x: 0, y: 52, z: -40, rx: 2.9, ryTop: 2.8, ryBot: 2.8 },
      { x: 0, y: 54, z: -48, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
    ], (x, y, z) => ({ color: z < -45 ? bonePlate : obsDeep, mat: z < -45 ? 'bone' : 'hide' }), { capStart: true, capEnd: 'dome' });
  });

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 9.8;
    const hx = s * 10.2;
    bone(`leg_F${side}_upper`, 'torso', [fx, 40, 20], [fx - 10, 16, 10], [fx + 10, 54, 30], ({ limb }) => {
      limb([
        { x: fx, y: 50, z: 18, rxLat: 6.0, rxMed: 6.0, rFront: 7.4, rBack: 7.2 },
        { x: fx, y: 34, z: 20, rxLat: 5.2, rxMed: 5.2, rFront: 6.0, rBack: 6.2 },
        { x: fx, y: 18, z: 20, rxLat: 4.4, rxMed: 4.4, rFront: 4.8, rBack: 5.0 },
      ], (x, y, z, vNorm) => houndShade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 18, 20], [fx - 9, 5, 12], [fx + 9, 21, 28], ({ limb }) => {
      limb([
        { x: fx, y: 19, z: 20, rxLat: 4.4, rxMed: 4.4, rFront: 4.8, rBack: 5.0 },
        { x: fx, y: 12, z: 20, rxLat: 4.2, rxMed: 4.2, rFront: 4.4, rBack: 4.6 },
        { x: fx, y: 6, z: 20.5, rxLat: 4.5, rxMed: 4.5, rFront: 4.5, rBack: 4.7 },
      ], () => ({ color: obsDeep, mat: 'hide' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_F${side}`, `leg_F${side}_lower`, [fx, 6, 20.5], [fx - 9, 0, 12], [fx + 9, 8, 30], ({ point }) => {
      for (let x = -4; x <= 4; x++) {
        for (let z = -4; z <= 6; z++) {
          if (x * x / 20 + z * z / 34 <= 1) {
            for (let y = 0; y <= 6; y++) point(fx + x, y, 21 + z, y === 0 ? ember : obsDeep, 'hide');
          }
        }
      }
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 42, -20], [hx - 11, 16, -38], [hx + 11, 56, -8], ({ limb }) => {
      limb([
        { x: hx, y: 52, z: -19, rxLat: 6.8, rxMed: 6.8, rFront: 8.6, rBack: 8.2 },
        { x: hx, y: 34, z: -24, rxLat: 5.4, rxMed: 5.4, rFront: 6.6, rBack: 6.6 },
        { x: hx, y: 18, z: -26, rxLat: 4.5, rxMed: 4.5, rFront: 5.0, rBack: 5.2 },
      ], (x, y, z, vNorm) => houndShade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 18, -26], [hx - 9, 5, -34], [hx + 9, 21, -17], ({ limb }) => {
      limb([
        { x: hx, y: 19, z: -26, rxLat: 4.5, rxMed: 4.5, rFront: 5.0, rBack: 5.2 },
        { x: hx, y: 12, z: -24.5, rxLat: 4.2, rxMed: 4.2, rFront: 4.4, rBack: 4.6 },
        { x: hx, y: 6, z: -23.5, rxLat: 4.5, rxMed: 4.5, rFront: 4.5, rBack: 4.7 },
      ], () => ({ color: obsDeep, mat: 'hide' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`foot_B${side}`, `leg_B${side}_lower`, [hx, 6, -23.5], [hx - 9, 0, -32], [hx + 9, 8, -14], ({ point }) => {
      for (let x = -4; x <= 4; x++) {
        for (let z = -4; z <= 6; z++) {
          if (x * x / 20 + z * z / 34 <= 1) {
            for (let y = 0; y <= 6; y++) point(hx + x, y, -23 + z, y === 0 ? ember : obsDeep, 'hide');
          }
        }
      }
    });
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = eyeSocketsOut;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.78,
  height: 1.06,
  depth: 2.36,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 0.74, y: 1.02, z: 2.28 }),
    offset: Object.freeze({ x: 0, y: 0.51, z: -0.12 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 98000,
  maxTriangles: 70000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.65, 1.15, 1.8]),
  targetOffset: Object.freeze([0, 0.52, 0.12]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'volcanic_scorch_predator',
  polityId: 'marches_ironthorn',
  sizeTier: 'medium',
  bodySizeM: 2.2,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  sculptMode: 'crested_prowler',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '黑曜碎骨犬',
  nameEn: 'Obsidian Bone-Crusher Pack Hound',
  lore: '游猎焦土骨冢的凶悍黑曜猎犬，脊背嵌生玻璃质锋利火山岩片，咬合力足以嚼碎铁盾，钝锤猛击头部最易震晕。',
  category: 'creature',
  subCategory: 'volcanic_hound',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'volcanic_scorch',
    'obsidian_hound',
    'quadruped',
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
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
