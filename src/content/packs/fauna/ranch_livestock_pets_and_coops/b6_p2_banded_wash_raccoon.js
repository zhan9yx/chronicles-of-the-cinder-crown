/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_banded_wash_raccoon.js
 * S5_PHASE2 Wave P2F02 Seat neon03 (Batch 2 P0 / Turn 16 revision):
 * `c8_rnch_banded_wash_raccoon` (packId: `pack_c8_ranch_livestock_pets_and_coops`)
 * 环尾浣熊 / Banded Wash Raccoon.
 *
 * Batch 2 P0 / Turn 16 core upgrades:
 * - Plantigrade four-limb grounding without drift: complete 3-segment legs
 *   `leg_{FL,FR,BL,BR}_upper -> leg_{FL,FR,BL,BR}_lower -> paw_{FL,FR,BL,BR}` with
 *   flat plantigrade soles strictly at `y = 0` and calibrated `motionFit`
 *   (`preset: 'plantigrade'`, `contacts: ['FL', 'FR', 'BL', 'BR']`) keeping paw
 *   contact height <= 1mm during flat/slope breathing and foraging.
 * - Distinct raccoon morphology & behavior: `motionProfile` (`archetype: 'quadruped'`,
 *   `idle: 'forage'`, pronounced `breathHz`/`breath`), articulated `ear_L`/`ear_R`,
 *   3-segment bushy ringed tail (`tail_0/1/2`), crisp black-and-white bandit mask,
 *   and dexterous 5-digit front paws.
 * - V3.2 continuous anatomical lofting (`axialProfile`, `sculptor`, `loftSocketPlug`)
 *   across the arched torso, pelvis, neck, head, and ringed tail, plus `oralSculpt`
 *   oral cavity and articulated `jaw` hinge passed as `oral: mouth.meta`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "mustelid_otter",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4e4036",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f0bc4a",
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
        -0.04755,
        0,
        0.057
      ],
      "max": [
        -0.03805,
        0.019,
        0.0855
      ]
    },
    "center": [
      -0.0428,
      0.0095,
      0.07125
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#1e1d1f",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04745,
        0,
        0.057
      ],
      "max": [
        0.05695,
        0.019,
        0.0855
      ]
    },
    "center": [
      0.0522,
      0.0095,
      0.07125
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#1e1d1f",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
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


export const ASSET_ID = 'c8_rnch_banded_wash_raccoon';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';

function _w16aLoftTube(pointFn, nodes, shadeFn, opts = {}) {
  const rxMul = opts.rxMul ?? 1.04;
  const ryMul = opts.ryMul ?? 1.06;
  const stations = nodes.map((pt) => {
    const [x, y, z, r = 1.0] = pt;
    const rad = Math.max(0.55, r);
    return { x, y, z, rx: rad * rxMul, ry: rad * ryMul };
  });
  const colFn = typeof shadeFn === 'function' ? shadeFn : () => shadeFn;
  return sweepTransportTube(
    (x, y, z, col) => pointFn(x, y, z, col),
    stations,
    (x, y, z, u, v, t) => colFn(x, y, z, u, v, t),
    {
      capStart: opts.capStart ?? true,
      capEnd: opts.capEnd ?? true,
      linear: opts.linear ?? false,
      relief: opts.relief ?? null,
      maxReliefPad: opts.maxReliefPad ?? 2.0,
    }
  );
}

const VOXEL_SIZE = 0.0095; // 9.5mm per voxel (~0.40m tall arched back, ~0.99m nose-to-tail)

/* ============================================================================
 * 1. Coherent Fur & Anatomy Palettes (Silver-Grey, Bandit Black, Cream-White)
 * ========================================================================== */

const FUR_BACK = paint('fur', 0x6b6762);
const FUR_GRIZZLE = paint('fur', 0x87827b);
const FUR_BELLY = paint('fur', 0xbab3a6);
const FUR_CREAM = paint('fur', 0xe2ddd2);
const FUR_DARK = paint('fur', 0x3b3836);
const MASK_BLACK = paint('fur', 0x1e1d1f);
const PAW_DARK = paint('fur', 0x2b292c);
const PAW_PAD = paint('silk', 0x453b3b);
const EAR_INNER = paint('fur', 0xd8cec2);
const NOSE_WET = 0x161518;
const EYE_DARK = 0x141216;
const EYE_GLINT = 0xeff4f8;

const ORAL_GUM = 0x9e5462;
const ORAL_PALATE = 0xb86c79;
const ORAL_TONGUE = 0xd17987;

/* ============================================================================
 * 2. Motion Profile, Plantigrade Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: true,
  moodTint: 0x3b2a1e,
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.04755, 0, 0.057], max: [-0.03805, 0.019, 0.0855] }, center: [-0.0428, 0.0095, 0.07125], facing: [-1, 0, 0], voxelSize: 0.0095, pupilShape: 'Round', irisHex: '#3b2a1e', eyelidHex: '#1e1d1f', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.04745, 0, 0.057], max: [0.05695, 0.019, 0.0855] }, center: [0.0522, 0.0095, 0.07125], facing: [1, 0, 0], voxelSize: 0.0095, pupilShape: 'Round', irisHex: '#3b2a1e', eyelidHex: '#1e1d1f', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['wash_food', 'mask_peer', 'forage_sniff']),
  idle: 'forage',
  strideHz: 1.52,
  sway: 0.045,
  lateral: 0.022,
  counter: 0.072,
  tailLag: 0.48,
  crestLag: 0.24,
  breathHz: 0.62,
  breath: 0.026,
  curiosity: 0.34,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.38,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// All four paw pivots sit at y = 6 voxels, flat soles strictly at y = 0 (-6 * 0.0095 = -0.057m)
const SOLE_Y_M = Number((-6 * VOXEL_SIZE).toFixed(5));
const FRONT_SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const HIND_SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, SOLE_Y_M, FRONT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, SOLE_Y_M, FRONT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, SOLE_Y_M, HIND_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, SOLE_Y_M, HIND_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-2 * VOXEL_SIZE).toFixed(5)), Number((15 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Unified Continuous Axial Profile (Tail Tip -> Rump -> Arched Back -> Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-62, 21.5, 2.2, 2.2],
  [-54, 22.5, 5.2, 5.2],
  [-42, 24.5, 6.2, 6.2],
  [-30, 26.5, 5.6, 5.6],
  [-24, 27.5, 5.8, 5.8],
  [-16, 29.5, 11.4, 10.6],
  [-6, 30.5, 12.6, 11.2],
  [6, 28.8, 11.6, 10.4],
  [16, 27.2, 9.8, 9.2],
  [22, 26.8, 7.6, 7.4],
  [26, 26.8, 8.4, 7.8],
  [30, 26.8, 9.6, 8.2],
  [34, 25.8, 7.2, 6.6],
  [38, 24.6, 4.6, 4.4],
  [42, 24.2, 2.2, 2.2],
]);

const MOUTH_LIP = (z) => 23.2 - Math.max(0, (z - 30) * 0.04);

function shadeBodyFur(x, y, z, v, u) {
  const ax = Math.abs(x);
  // Darker dorsal spine stripe along the arched back
  if (v > 0.62 && ax <= 4) return FUR_DARK(x, y, z);
  // Subtle grizzled silver-grey flanks
  if (v > 0.15) return ((x + z) & 3) === 0 ? FUR_BACK(x, y, z) : FUR_GRIZZLE(x, y, z);
  // Warm pale cream-grey underbelly
  if (v < -0.42 && Math.abs(u) < 0.72) return FUR_BELLY(x, y, z);
  return FUR_BACK(x, y, z);
}

function shadeTailRing(x, y, z) {
  // Crisp alternating charcoal-black and silver-cream raccoon tail rings (5 dark bands + black tip)
  if (z <= -57) return MASK_BLACK(x, y, z);
  const band = Math.floor((-z - 24) / 4.8);
  return band % 2 === 0 ? MASK_BLACK(x, y, z) : FUR_CREAM(x, y, z);
}

function shadeHeadFur(x, y, z, v) {
  const ax = Math.abs(x);
  // Wet black nose button at snout tip
  if (z >= 40 && ax <= 2 && y >= 23 && y <= 26) return NOSE_WET;
  // Crisp white muzzle cheeks & upper lip framing the black nose
  if (z >= 35 && z <= 39 && y >= 22 && y <= 27) {
    if (ax <= 1 && y >= 26) return MASK_BLACK(x, y, z); // dark forehead-to-nose stripe
    return FUR_CREAM(x, y, z);
  }
  // Living eyes sculpted in recessed sockets on head bone below
  // Signature black bandit eye mask sweeping across cheeks (z = 29..35)
  if (z >= 29 && z <= 35 && y >= 24 && y <= 29 && ax >= 2 && ax <= 9) {
    return MASK_BLACK(x, y, z);
  }
  // Crisp white eyebrow arches & lower cheek ruffs bordering the bandit mask
  if (z >= 29 && z <= 35 && ((y >= 30 && y <= 31 && ax >= 2 && ax <= 7) || (y >= 21 && y <= 23 && ax >= 3))) {
    return FUR_CREAM(x, y, z);
  }
  // Central dark forehead blaze between the white eyebrows
  if (z >= 28 && z <= 35 && ax <= 1 && y >= 26) return MASK_BLACK(x, y, z);
  if (v > 0.35) return FUR_GRIZZLE(x, y, z);
  if (v < -0.35) return FUR_CREAM(x, y, z);
  return FUR_BACK(x, y, z);
}

/* ============================================================================
 * 4. Articulated Plantigrade Raccoon Rig Builder (Lazy)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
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

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 23, 30],
    lip: MOUTH_LIP,
    tip: 41,
    skin: shadeHeadFur,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs along the unified spine/tail axis
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.32, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.32, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 18, 1, 0.32, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 18, -1, 0.32, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 26, 1, 0.32, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 26, -1, 0.32, 2);
  const tail0Plug = loftSocketPlug(BODY_PROFILE, -24, 1, 0.35, 2);
  const tail1Plug = loftSocketPlug(BODY_PROFILE, -38, 1, 0.35, 2);
  const tail2Plug = loftSocketPlug(BODY_PROFILE, -50, 1, 0.35, 2);

  const RACCOON_JOINT_LIMITS = Object.freeze({
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
});
  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    limits: ctx.limits ?? RACCOON_JOINT_LIMITS,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 33, tip: 41 },
  });

  const _i6w14RaccoonLut = new Map([
    [0x6b6762, 'fur'],
    [0x87827b, 'fur'],
    [0xbab3a6, 'fur'],
    [0xe2ddd2, 'fur'],
    [0x3b3836, 'fur'],
    [0x1e1d1f, 'fur'],
    [0x2b292c, 'fur'],
    [0x453b3b, 'skin_living'],
    [0xd8cec2, 'fur'],
    [NOSE_WET, 'skin_living'],
    [ORAL_GUM, 'skin_living'],
    [ORAL_PALATE, 'skin_living'],
    [ORAL_TONGUE, 'skin_living'],
  ]);
  _w14WrapBones(
    builder,
    () => 'fur',
    (_n, _r, _g, _b, p, rgb) => _i6w14RaccoonLut.get(rgb) || p,
  );

  const add = sculptor(builder);

  // 1. Torso (main root child): Rounded Arched Raccoon Ribcage
  add('torso', 'root', [0, 29, 6], [-15, 16, -12], [15, 44, 24], ({ loft }) => {
    loft(BODY_PROFILE, -4, 18, shadeBodyFur);
    torsoToPelvisPlug.draw(loft, FUR_BACK);
    torsoToNeckPlug.draw(loft, FUR_BACK);
  });

  // 2. Pelvis: Plump Arched Rump
  add('pelvis', 'torso', [0, 29, -4], [-15, 16, -26], [15, 44, 4], ({ loft }) => {
    loft(BODY_PROFILE, -24, -4, shadeBodyFur);
    pelvisToTorsoPlug.draw(loft, FUR_BACK);
  });

  // 3. Neck: Thick Furry Raccoon Collar
  add('neck', 'torso', [0, 27, 18], [-11, 17, 12], [11, 37, 32], ({ loft }) => {
    loft(BODY_PROFILE, 18, 26, shadeBodyFur);
    neckToTorsoPlug.draw(loft, FUR_BACK);
    neckToHeadPlug.draw(loft, FUR_GRIZZLE);
  });

  // 4. Head: Bandit Mask + Oral Cavity Upper Vault + Option B Living Eyes
  {
    const lo = [-12, 17, 20];
    const hi = [12, 38, 44];
    const pivot = [0, 27, 26];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const pivOff = pivot.map((v, i) => v - lo[i]);
    builder.bone('head', 'neck', pivot, dims, pivOff, (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, col, mat) => {
        if (col != null) g.set(x - a, y - b, z - c, col, mat);
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col);
            }
          }
        }
      };
      loft(BODY_PROFILE, 26, 42, (x, y, z, v, u, depth) => {
        const c = mouth.upper(x, y, z, v, u, depth);
        if (c == null) return null;
        if ((c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE) && (z >= 39 || Math.abs(u) > 0.5)) {
          return shadeHeadFur(x, y, z, v, u);
        }
        return c;
      });
      mouth.dentition({ point }, true);
      for (let z = 30; z <= 33; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          for (let y = 22; y <= 25; y += 1) point(x, y, z, mouth.meta.throat);
        }
      }
      for (let z = 35; z <= 38; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          const ax = Math.abs(x);
          const yRoof = 24 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = 22; y < yRoof; y += 1) g.clear(x - a, y - b, z - c);
          point(x, yRoof, z, ax <= 1 ? ORAL_PALATE : shadeHeadFur(x, yRoof, z, 0, x / 3));
        }
      }
      for (let z = 36; z <= 41; z += 1) g.clear(0 - a, 23 - b, z - c);
      headToNeckPlug.draw(loft, FUR_GRIZZLE);

      // Option B Living Eyes at exact original coords (ax=4..5, y=27..28, z=32..34)
      for (const sx of [-1, 1]) {
        // 1) Clear recessed outer socket air cells
        for (let y = 27; y <= 30; y += 1) {
          for (let z = 32; z <= 34; z += 1) {
            for (let dx = 5; dx <= 8; dx += 1) {
              g.clear(sx * dx - a, y - b, z - c);
            }
          }
        }
        // 3) Layered eye_cornea (2x2x2 cluster so LOD0 & LOD1 both preserve it)
        for (let y = 27; y <= 28; y += 1) {
          for (let z = 32; z <= 34; z += 1) {
            for (const dx of [4, 5]) {
              const isGlint = dx === 5 && y === 28 && z === 34;
              const isPupil = y === 27 && z === 33;
              const col = isGlint ? EYE_GLINT : isPupil ? EYE_DARK : 0x3b2a1e;
              g.set(sx * dx - a, y - b, z - c, col, 'eye_cornea');
            }
          }
        }
        // 4) Upper eyelid shutter (eyelid_skin, 2x2x2 exposed in socket recess)
        for (let y = 29; y <= 30; y += 1) {
          for (let z = 32; z <= 34; z += 1) {
            for (const dx of [4, 5]) {
              g.set(sx * dx - a, y - b, z - c, 0x1e1d1f, 'eyelid_skin');
            }
          }
        }
      }
    });
  }

  // 5. Jaw: Articulated Lower Snout & Oral Floor
  {
    const pivot = [0, 23, 30];
    const lo = [-9, 17, 26];
    const hi = [9, 28, 43];
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const pivOff = pivot.map((v, i) => v - lo[i]);
    builder.bone('jaw', 'head', pivot, dims, pivOff, (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, col, mat) => {
        if (col != null) g.set(x - a, y - b, z - c, col, mat);
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col);
            }
          }
        }
      };
      loft(BODY_PROFILE, 29, 42, (x, y, z, v, u, depth) => {
        const col = mouth.lower(x, y, z, v, u, depth);
        if (col == null) return null;
        if ((col === ORAL_GUM || col === ORAL_TONGUE || col === ORAL_PALATE) && (z >= 39 || Math.abs(u) > 0.5 || y <= 20)) {
          return shadeHeadFur(x, y, z, v, u);
        }
        return col;
      });
      mouth.dentition({ point }, false);
      for (let z = 35; z <= 38; z += 1) {
        for (let x = -2; x <= 2; x += 1) {
          const ax = Math.abs(x);
          const yTop = 23 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = yTop + 1; y <= 26; y += 1) g.clear(x - a, y - b, z - c);
          point(x, yTop, z, ax <= 1 && yTop >= 21 ? ORAL_TONGUE : shadeHeadFur(x, yTop, z, -0.8, x / 3));
        }
      }
    });
  }

  // 6. Independent Articulated Ears (`ear_L`, `ear_R`) with Cream Rim Tufts
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 6;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 33, 28],
      [ex - 4, 31, 24],
      [ex + 4, 42, 32],
      ({ point }) => {
        for (let dy = 0; dy <= 7; dy += 1) {
          const halfW = Math.max(1, Math.round(3.2 * Math.sin(((dy + 1.5) / 8.5) * Math.PI * 0.85)));
          for (let dx = -halfW; dx <= halfW; dx += 1) {
            for (let dz = -2; dz <= 1; dz += 1) {
              const isRim = dy >= 6 || Math.abs(dx) === halfW;
              const isInner = dz === 1 && !isRim && dy >= 1;
              const col = isRim
                ? FUR_CREAM(ex + dx, 33 + dy, 28 + dz)
                : isInner
                  ? EAR_INNER(ex + dx, 33 + dy, 28 + dz)
                  : MASK_BLACK(ex + dx, 33 + dy, 28 + dz);
              point(ex + dx, 33 + dy, 28 + dz, col);
            }
          }
        }
      },
    );
  }

  // 7. Three-Segment Bushy Ringed Tail (`tail_0 -> tail_1 -> tail_2`)
  add('tail_0', 'pelvis', [0, 27, -24], [-9, 18, -40], [9, 36, -18], ({ point, loft }) => {
    loft(BODY_PROFILE, -38, -24, shadeTailRing);
    tail0Plug.draw(loft, MASK_BLACK);
    _w16aLoftTube(point, [[0, 27.0, -24.5, 4.6], [0, 26.0, -31.5, 5.4], [0, 25.2, -37.5, 5.0]], shadeTailRing, { rxMul: 1.15, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 14.0) * 0.35 });
  });

  add('tail_1', 'tail_0', [0, 25, -38], [-9, 16, -52], [9, 34, -32], ({ point, loft }) => {
    loft(BODY_PROFILE, -50, -38, shadeTailRing);
    tail1Plug.draw(loft, FUR_CREAM);
    _w16aLoftTube(point, [[0, 25.0, -38.5, 5.0], [0, 24.0, -44.5, 5.6], [0, 23.2, -49.5, 4.8]], shadeTailRing, { rxMul: 1.16, ryMul: 1.14, relief: (u, v, t) => Math.cos(t * 14.0) * 0.35 });
  });

  add('tail_2', 'tail_1', [0, 23, -50], [-8, 15, -63], [8, 32, -44], ({ loft }) => {
    loft(BODY_PROFILE, -62, -50, shadeTailRing);
    tail2Plug.draw(loft, MASK_BLACK);
  });

  // 8. Front Plantigrade Legs (`leg_FL/FR_upper -> lower -> paw_FL/FR`, dexterous 5-digit paws at y = 0)
  for (const [sideName, sx] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const lx = sx * 7;

    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 22, 13],
      [lx - 5, 11, 8],
      [lx + 5, 27, 19],
      ({ point }) => {
        fillTaperedLimb(point, lx, 24, 13, lx, 13, 14, 4.2, 3.2, (x, y, z, t) =>
          t > 0.7 ? FUR_DARK(x, y, z) : FUR_BACK(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 14, 14],
      [lx - 5, 4, 9],
      [lx + 5, 17, 19],
      ({ point }) => {
        fillTaperedLimb(point, lx, 15, 14, lx, 5, 14, 3.2, 2.5, (x, y, z, t) =>
          t > 0.5 ? PAW_DARK(x, y, z) : FUR_DARK(x, y, z),
        );
      },
    );

    add(
      `paw_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 6, 14],
      [lx - 5, 0, 10],
      [lx + 5, 8, 21],
      ({ point }) => {
        // Wrist overlap plug
        fillTaperedLimb(point, lx, 7, 14, lx, 2, 14, 2.5, 2.6, (x, y, z) => PAW_DARK(x, y, z));
        // Flat plantigrade palm pad strictly grounded at y = 0..2
        for (let z = 12; z <= 17; z += 1) {
          for (let dx = -3; dx <= 3; dx += 1) {
            for (let y = 0; y <= 2; y += 1) {
              point(lx + dx, y, z, y === 0 ? PAW_PAD(lx + dx, y, z) : PAW_DARK(lx + dx, y, z));
            }
          }
        }
        // Five nimble raccoon fingers splayed slightly forward at y = 0..1
        for (const [fx, fzEnd] of [
          [-3, 19],
          [-2, 20],
          [0, 20],
          [2, 20],
          [3, 19],
        ]) {
          for (let z = 17; z <= fzEnd; z += 1) {
            point(lx + fx, 0, z, z === fzEnd ? FUR_CREAM(lx + fx, 0, z) : PAW_DARK(lx + fx, 0, z));
            if (z < fzEnd) point(lx + fx, 1, z, PAW_DARK(lx + fx, 1, z));
          }
        }
      },
    );
  }

  // 9. Hind Plantigrade Legs (`leg_BL/BR_upper -> lower -> paw_BL/BR`, flat soles strictly at y = 0)
  for (const [sideName, sx] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const lx = sx * 8;

    add(
      `leg_${sideName}_upper`,
      'pelvis',
      [lx, 24, -12],
      [lx - 6, 12, -19],
      [lx + 6, 30, -6],
      ({ point }) => {
        fillTaperedLimb(point, lx, 26, -12, lx, 14, -13, 5.2, 3.6, (x, y, z, t) =>
          t > 0.72 ? FUR_DARK(x, y, z) : FUR_GRIZZLE(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 14, -13],
      [lx - 5, 4, -18],
      [lx + 5, 18, -8],
      ({ point }) => {
        fillTaperedLimb(point, lx, 15, -13, lx, 5, -12, 3.5, 2.7, (x, y, z, t) =>
          t > 0.55 ? PAW_DARK(x, y, z) : FUR_DARK(x, y, z),
        );
      },
    );

    add(
      `paw_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 6, -12],
      [lx - 5, 0, -18],
      [lx + 5, 8, -4],
      ({ point }) => {
        // Ankle overlap plug
        fillTaperedLimb(point, lx, 7, -12, lx, 2, -13, 2.7, 2.8, (x, y, z) => PAW_DARK(x, y, z));
        // Longer plantigrade hind foot resting flat from heel (z = -16) to toes (z = -5) at y = 0
        for (let z = -16; z <= -7; z += 1) {
          for (let dx = -3; dx <= 3; dx += 1) {
            const topY = z < -12 ? 3 : 2;
            for (let y = 0; y <= topY; y += 1) {
              point(lx + dx, y, z, y === 0 ? PAW_PAD(lx + dx, y, z) : PAW_DARK(lx + dx, y, z));
            }
          }
        }
        // Hind toes splayed at y = 0..1
        for (const [fx, fzEnd] of [
          [-3, -6],
          [-1, -5],
          [1, -5],
          [3, -6],
        ]) {
          for (let z = -7; z <= fzEnd; z += 1) {
            point(lx + fx, 0, z, z === fzEnd ? FUR_CREAM(lx + fx, 0, z) : PAW_DARK(lx + fx, 0, z));
            if (z < fzEnd) point(lx + fx, 1, z, PAW_DARK(lx + fx, 1, z));
          }
        }
      },
    );
  }

  const handle = builder.complete();
  handle.motionFit = ctx.motionFit ?? MOTION_FIT;
  return handle;
}

/* ============================================================================
 * 5. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.15, y: 0, z: -0.51 }),
  max: Object.freeze({ x: 0.15, y: 0.41, z: 0.51 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.14, y: 0, z: -0.34 }),
      max: Object.freeze({ x: 0.14, y: 0.40, z: 0.36 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({ bone: 'head', offset: Object.freeze([0, -0.019, 0.1425]) }),
  tail_tip: Object.freeze({ bone: 'tail_2', offset: Object.freeze([0, 0, -0.11]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 120000,
  maxDrawCalls: 26,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c8_rnch_banded_wash_raccoon',
  kind: 'creature_portrait',
  furHex: 0x7c7874,
  maskHex: 0x1e1d1f,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

function _w8aOrig_buildVisual(ctx = {}) {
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

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '环尾浣熊',
    nameEn: 'Banded Wash Raccoon',
    lore: '脸上带着乌黑眼斑与蓬松环纹长尾，拿到甜浆果或河虾总会先抱去长木饮水槽搓洗一番，跖行稳健且前爪灵巧。',
    icon: ICON_RECIPE.recipeId,
    tags: ['pet', 'companion', 'ranch', 'raccoon', 'plantigrade', 'quadruped'],
    rigCategory: 'quadruped',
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '环尾浣熊',
  nameEn: 'Banded Wash Raccoon',
  lore: '脸上带着乌黑眼斑与蓬松环纹长尾，拿到甜浆果或河虾总会先抱去长木饮水槽搓洗一番，跖行稳健且前爪灵巧。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'companion',
    'ranch',
    'raccoon',
    'clever_paws',
    'plantigrade',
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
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

function _w14WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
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
          const curSlot = v >>> 24;
          if (!v || curSlot === 0) continue;
          const curKey = g.materialKeys[curSlot - 1];
          if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, curKey || primary, rgb);
          if (nextKey && nextKey !== curKey) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
