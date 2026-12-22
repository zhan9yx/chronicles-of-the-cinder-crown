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
        -0.18,
        0.02,
        0.18
      ],
      "max": [
        -0.1,
        0.1,
        0.22
      ]
    },
    "center": [
      -0.14,
      0.06,
      0.2
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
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
        0.12,
        0.02,
        0.18
      ],
      "max": [
        0.2,
        0.1,
        0.22
      ]
    },
    "center": [
      0.16,
      0.06,
      0.2
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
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
const VOXEL_SIZE = 0.02; // 20mm per voxel (~2.25m long, ~0.78m wide, ~1.06m tall)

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
  bendSign: 1,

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
const SOLE_Y_M = Number((-3 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2.5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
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
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 30.6, 36],
    lip: MOUTH_LIP,
    tip: 48,
    skin: shadeObsidianHound,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 21, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 21, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 31, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 31, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 41, tip: 47 },
    solve(n, t, clip) {
      const isCrunch = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_pounce' || clip === 'special';
      const isRoar = clip === 'roar';
      const isFast = clip === 'run' || clip === 'attack_charge' || clip === 'attack_pounce';

      if (n.name === 'jaw') {
        n.rotation.x += isCrunch || isRoar
          ? 0.62 * (0.5 + 0.5 * Math.sin(t * 7.0))
          : 0.05 * (0.5 + 0.5 * Math.sin(t * 1.9));
      } else if (n.name === 'neck' && isRoar) {
        n.rotation.x -= 0.22 * (0.5 + 0.5 * Math.sin(t * 3.8));
      } else if (n.name === 'tail_0') {
        n.rotation.y += (isFast ? 0.28 : 0.18) * Math.sin(t * (isFast ? 6.4 : 2.6));
      } else if (n.name === 'tail_1') {
        n.rotation.y += (isFast ? 0.4 : 0.26) * Math.sin(t * (isFast ? 6.4 : 2.6) - 0.5);
      } else if (n.name === 'tail_2') {
        n.rotation.y += (isFast ? 0.52 : 0.34) * Math.sin(t * (isFast ? 6.4 : 2.6) - 1.0);
        n.rotation.x += 0.14 * Math.sin(t * 3.4);
      } else if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * (isRoar ? -0.22 : 0.12 * Math.sin(t * 3.0 + (s > 0 ? 0.5 : 0)));
      }
    },
  });

    const _origBone = builder.bone.bind(builder);
  builder.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      {
        const lx0 = pivot[0] - origin[0];
        const ly0 = pivot[1] - origin[1];
        const lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.clear(gx, gy, gz);
          }
        };
        const stampSem = (wx, wy, wz, col, mat) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.set(gx, gy, gz, col, mat);
          }
        };
        if (boneName === 'jaw') {
          for (let z = 43; z <= 44; z++) {
            for (let x = -2; x <= 2; x++) {
              const ax = Math.abs(x);
              const yTop = ax <= 1 ? 27 : 29;
              for (let y = yTop + 1; y <= 33; y++) clearSem(x, y, z);
              stampSem(x, 25, z, FUR_CHARCOAL(x, 25, z), 1);
              stampSem(x, 26, z, FUR_CHARCOAL(x, 26, z), 1);
              if (ax === 0) {
                stampSem(0, yTop, z, ORAL_TONGUE, 1);
              } else {
                for (let y = 27; y <= yTop; y++) stampSem(x, y, z, FUR_CHARCOAL(x, y, z), 1);
              }
            }
          }
          stampSem(0, 27, 45, FUR_CHARCOAL(0, 27, 45), 1);
          stampSem(0, 26, 45, FUR_CHARCOAL(0, 26, 45), 1);
          return;
        }
        // Interior-only sealed throat bulkhead at z = 36 wrapped in charcoal hide
        for (let x = -2; x <= 2; x++) {
          for (let y = 28; y <= 32; y++) stampSem(x, y, 36, mouth.meta.throat, 1);
          stampSem(x, 27, 36, FUR_CHARCOAL(x, 27, 36), 1);
        }
        for (let y = 28; y <= 32; y++) {
          for (const sx of [-3, 3]) stampSem(sx, y, 36, FUR_CHARCOAL(sx, y, 36), 1);
        }
        // Interior-only vaulted palate roof (z = 43..44) strictly at x = 0 beneath dorsal snout
        for (let z = 43; z <= 44; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yRoof = ax <= 1 ? 33 : 31;
            for (let y = 25; y < yRoof; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, yRoof, z, ORAL_PALATE, 1);
              stampSem(0, yRoof + 1, z, OBSIDIAN_CORE(0, yRoof + 1, z), 1);
            } else {
              for (let y = yRoof; y <= 33; y++) stampSem(x, y, z, FUR_CHARCOAL(x, y, z), 1);
            }
          }
        }
        for (let z = 42; z <= 47; z++) clearSem(0, 30, z);
        // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 7;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 36 + oy, 40 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 36 + oy, 40 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 36 + oy, 40 + oz, isPupil ? 0x140d0c : 0xff7a1a, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 36 + 2, 40 + oz, 0x222026, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 36 - 1, 40 + oz, 0x222026, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const add = sculptor(builder);

  // 1. Pelvis: Lean Sloped Hindquarters with Obsidian Spine Shards
  add('pelvis', 'root', [0, 26, -14], [-11, 16, -28], [11, 41, -1], ({ point, loft }) => {
    loft(BODY_PROFILE, -26, -4, shadeObsidianHound);
    pelvisToTorsoPlug.draw(loft, FUR_CHARCOAL);
    addObsidianShardPlate(point, 0, 34, -10, 2, 5, -3, true);
    addObsidianShardPlate(point, 0, 32, -18, 2, 4, -3, true);
  });

  // 2. Torso: High Hyena-Shouldered Chest with Angular Obsidian Dorsal & Shoulder Plates
  add('torso', 'pelvis', [0, 28, -4], [-16, 16, -8], [16, 52, 25], ({ point, loft }) => {
    loft(BODY_PROFILE, -4, 21, shadeObsidianHound);
    torsoToPelvisPlug.draw(loft, FUR_CHARCOAL);
    torsoToNeckPlug.draw(loft, OBSIDIAN_CORE);

    // Jagged volcanic-glass obsidian blades rising along the high shoulder ridge
    addObsidianShardPlate(point, 0, 36, -1, 2, 6, -3, true);
    addObsidianShardPlate(point, 0, 39, 7, 3, 8, -4, true);
    addObsidianShardPlate(point, 0, 41, 15, 3, 9, -4, true);

    // Paired angular obsidian shoulder pauldrons
    for (const sx of [-1, 1]) {
      addObsidianShardPlate(point, sx * 9, 34, 14, 2, 6, -3, true);
      addObsidianShardPlate(point, sx * 10, 31, 7, 2, 4, -2, false);
    }
  });

  // 3. Neck: Thick Muscular Bone-Crusher Neck Plated in Obsidian Shards
  add('neck', 'torso', [0, 31, 21], [-14, 20, 18], [14, 51, 35], ({ point, loft }) => {
    loft(BODY_PROFILE, 21, 31, shadeObsidianHound);
    neckToTorsoPlug.draw(loft, OBSIDIAN_CORE);
    neckToHeadPlug.draw(loft, OBSIDIAN_CORE);

    addObsidianShardPlate(point, 0, 42, 23, 3, 8, -4, true);
    addObsidianShardPlate(point, 0, 41, 29, 2, 6, -3, true);
    for (const sx of [-1, 1]) {
      addObsidianShardPlate(point, sx * 8, 35, 25, 2, 5, -3, false);
    }
  });

  // 4. Head: Heavy Hyena-Jawed Skull, Obsidian Brow Armor, Molten Eyes & Serrated Fangs
  add('head', 'neck', [0, 34, 31], [-11, 25, 29], [11, 46, 51], ({ point, loft }) => {
    loft(BODY_PROFILE, 31, 49, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeObsidianHound(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, OBSIDIAN_CORE);

    // Angular obsidian nasal-forehead crest plate
    addObsidianShardPlate(point, 0, 41, 36, 2, 4, -3, false);

    for (const sx of [-1, 1]) {
      // Heavy obsidian brow ridges shielding glowing molten-orange eyes
      for (let z = 37; z <= 43; z += 1) {
        point(sx * 6, 38, z, OBSIDIAN_SHEEN(sx * 6, 38, z));
        point(sx * 5, 39, z, OBSIDIAN_CORE(sx * 5, 39, z));
      }
      point(sx * 6, 37, 40, EYE_RING);
      point(sx * 6, 36, 40, EYE_MOLTEN);
      point(sx * 6, 37, 41, EYE_PUPIL);

      // Serrated bone-crushing upper canines and premolars
      point(sx * 4, 30, 47, FANG_BONE);
      point(sx * 4, 29, 47, FANG_BONE);
      point(sx * 4, 28, 47, FANG_BONE);
      point(sx * 5, 30, 44, FANG_BONE);
      point(sx * 5, 29, 44, FANG_BONE);
      point(sx * 5, 30, 41, FANG_BONE);
    }
  });

  // 5. Jaw: Thick Bone-Crushing Lower Mandible with Heavy Lower Fangs
  add('jaw', 'head', [0, 30, 36], [-7, 25, 35], [7, 33, 49], ({ point, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-1.738, 30.6, 36, 3.75], [1.738, 30.6, 36, 3.75]], FUR_CHARCOAL(0, 30, 36));
    loft(BODY_PROFILE, 36, 48, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeObsidianHound(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, false);
    for (const sx of [-1, 1]) {
      point(sx * 3, 31, 46, FANG_BONE);
      point(sx * 3, 32, 46, FANG_BONE);
      point(sx * 4, 31, 43, FANG_BONE);
      point(sx * 4, 31, 40, FANG_BONE);
    }
  });

  // 6. Alert Swept Obsidian-Tipped Hound Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 6;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 40, 34],
      [Math.min(ex, ex + sx * 5) - 2, 39, 30],
      [Math.max(ex, ex + sx * 5) + 2, 49, 37],
      ({ point }) => {
        fillTaperedTube(point, ex, 40, 34, ex + sx * 4, 47, 32, 2.0, 0.8, (x, y, z, t) =>
          t > 0.55 ? OBSIDIAN_SHEEN(x, y, z) : FUR_CHARCOAL(x, y, z),
        );
      },
    );
  }

  // 7. 3-Segment Obsidian-Spiked Hound Tail (`tail_0..tail_2`)
  add('tail_0', 'pelvis', [0, 25, -26], [-4, 18, -42], [4, 32, -24], ({ point }) => {
    fillTaperedTube(point, 0, 25, -25, 0, 22, -40, 2.4, 1.8, (x, y, z) =>
      FUR_CHARCOAL(x, y, z),
    );
    addObsidianShardPlate(point, 0, 25, -33, 1, 4, -2, false);
  });

  add('tail_1', 'tail_0', [0, 22, -40], [-4, 15, -56], [4, 28, -38], ({ point }) => {
    fillTaperedTube(point, 0, 22, -39, 0, 19, -54, 1.8, 1.4, (x, y, z) =>
      FUR_SLATE_VIOLET(x, y, z),
    );
    addObsidianShardPlate(point, 0, 21, -47, 1, 4, -2, false);
  });

  add('tail_2', 'tail_1', [0, 19, -54], [-5, 13, -68], [5, 27, -52], ({ point }) => {
    fillTaperedTube(point, 0, 19, -53, 0, 21, -66, 1.5, 0.7, (x, y, z, t) =>
      t > 0.5 ? OBSIDIAN_SHEEN(x, y, z) : OBSIDIAN_CORE(x, y, z),
    );
    addObsidianShardPlate(point, 0, 21, -60, 1, 5, -3, true);
  });

  // 8. Powerful Clawed Canid Limbs with Obsidian Shin Guards (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', isFront: true, hipX: -8, hipY: 24, hipZ: 14, kneeX: -8, kneeY: 13, kneeZ: 15, footX: -8, footZ: 16 },
    { key: 'FR', parent: 'torso', isFront: true, hipX: 8, hipY: 24, hipZ: 14, kneeX: 8, kneeY: 13, kneeZ: 15, footX: 8, footZ: 16 },
    { key: 'BL', parent: 'pelvis', isFront: false, hipX: -8, hipY: 22, hipZ: -16, kneeX: -8, kneeY: 12, kneeZ: -19, footX: -8, footZ: -17 },
    { key: 'BR', parent: 'pelvis', isFront: false, hipX: 8, hipY: 22, hipZ: -16, kneeX: 8, kneeY: 12, kneeZ: -19, footX: 8, footZ: -17 },
  ];

  for (const l of legDefs) {
    // 8a. Muscular upper limb
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [l.hipX - 5, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 5],
      [l.hipX + 5, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.0, 2.9, (x, y, z) =>
          y > l.kneeY + 6 ? FUR_CHARCOAL(x, y, z) : FUR_SLATE_VIOLET(x, y, z),
        );
      },
    );

    // 8b. Lower forearm/shin with obsidian elbow/hock blade spur
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [l.kneeX - 4, 2, Math.min(l.kneeZ, l.footZ) - 5],
      [l.kneeX + 4, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 4],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 2.7, 2.2, (x, y, z) =>
          l.isFront && z > l.footZ + 1 ? OBSIDIAN_FACET(x, y, z) : FUR_CHARCOAL(x, y, z),
        );
        // Sharp obsidian spur at elbow/hock
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ - 1, l.kneeX, l.kneeY - 2, l.kneeZ - 5, 1.3, 0.5, (x, y, z, t) =>
          t > 0.5 ? OBSIDIAN_SHEEN(x, y, z) : OBSIDIAN_CORE(x, y, z),
        );
      },
    );

    // 8c. Clawed hound paw strictly grounded at y = 0
    add(
      `foot_${l.key}`,
      `leg_${l.key}_lower`,
      [l.footX, 3, l.footZ],
      [l.footX - 4, 0, l.footZ - 3],
      [l.footX + 4, 4, l.footZ + 6],
      ({ point }) => {
        fillCanidPaw(point, l.footX, l.footZ);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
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
