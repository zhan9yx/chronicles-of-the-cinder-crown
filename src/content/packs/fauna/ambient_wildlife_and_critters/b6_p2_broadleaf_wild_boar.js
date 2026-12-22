/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_broadleaf_wild_boar.js
 * S5_PHASE2 Wave P2F03 Seat neon03 (Batch 2 P1 / Turn 16 revision):
 * `c10_amb_broadleaf_wild_boar` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 阔叶林野猪 / Broadleaf Forest Wild Boar.
 *
 * Batch 2 P1 / Turn 16 core upgrades:
 * - Continuous wedge dorsal spine with zero waist pinch or neck gap: unified
 *   `BODY_PROFILE` lofted via `axialProfile` + `loft` + `loftSocketPlug` from
 *   pelvis through barrel ribcage, thick bristled shoulder hump, muscular short
 *   neck, and long rooting snout.
 * - Authentic oral cavity and curved ivory tusks: `oralSculpt` carves upper
 *   palate, throat wall, gums, tongue, and articulated `jaw` hinge passed as
 *   `oral: mouth.meta`, complemented by upturned lower canines and upper whetters.
 * - Grounded cloven hooves and rooting anchor: 3-segment ungulate legs
 *   `leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}` strictly grounded at
 *   `y = 0` with `motionFit` (`preset: 'ungulate'`, `contacts: ['FL','FR','BL','BR']`,
 *   and `muzzle` rooting anchor), `motionProfile` (`archetype: 'quadruped'`,
 *   `idle: 'forage'`), independent `ear_L`/`ear_R`, and short tufted `tail_0`.
 */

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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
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
      eyelidHex: "#544438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8b654",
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
        -0.12,
        -0.015,
        0.105
      ],
      "max": [
        -0.075,
        0.06,
        0.18
      ]
    },
    "center": [
      -0.0975,
      0.015,
      0.1425
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.015,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#3b2c22",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.09,
        -0.015,
        0.105
      ],
      "max": [
        0.135,
        0.06,
        0.18
      ]
    },
    "center": [
      0.1125,
      0.015,
      0.1425
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.015,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#3b2c22",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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


export const ASSET_ID = 'c10_amb_broadleaf_wild_boar';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE = 0.015; // 1.5cm per voxel (~0.90m tall at bristled shoulders, ~1.40m long)

/* ============================================================================
 * 1. Coherent Broadleaf Forest Boar Palettes (Coarse Bristle, Muddy Hide, Ivory)
 * ========================================================================== */

const HIDE_MAIN = paint('fur', 0x4f3d31);
const HIDE_DARK = paint('fur', 0x332720);
const HIDE_BRISTLE = paint('fur', 0x241d1a);
const HIDE_MUD = paint('fur', 0x5f4e3c);
const HIDE_BELLY = paint('fur', 0x6b5848);
const SNOUT_DISC = paint('scale', 0x7b5c54);
const NOSTRIL_DARK = 0x221717;
const EAR_INNER = paint('fur', 0x826558);
const HOOF_KERATIN = paint('ashlar', 0x232022);
const TUSK_IVORY = paint('ashlar', 0xece3cc);
const EYE_DARK = 0x181312;
const EYE_GLINT = 0xe8ded0;

const ORAL_GUM = 0x8f4c55;
const ORAL_PALATE = 0xa65f68;
const ORAL_TONGUE = 0xc26e79;

/* ============================================================================
 * 2. Motion Profile, Ungulate Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.12, moodTint: 'warm_amber' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, -0.015, 0.105]),
      max: Object.freeze([-0.075, 0.06, 0.18]),
    }),
    center: Object.freeze([-0.0975, 0.015, 0.1425]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: '#221b18',
    eyelidHex: '#3b2c22',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.09, -0.015, 0.105]),
      max: Object.freeze([0.135, 0.06, 0.18]),
    }),
    center: Object.freeze([0.1125, 0.015, 0.1425]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: '#221b18',
    eyelidHex: '#3b2c22',
    nocturnal: false,
  }),
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.92,
  sway: 0.05,
  lateral: 0.016,
  counter: 0.052,
  tailLag: 0.85,
  crestLag: 0.22,
  breathHz: 0.68,
  breath: 0.014,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.48,
  intelligenceTier: 'Low',
  attackStyle: 'tusk_gore',
  emergentActions: Object.freeze(['snout_root_soil', 'dust_bathe', 'hoof_paw_ground', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'attack_stomp',
  'graze',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

// All four hoof pivots sit at y = 8 voxels, cloven soles strictly at y = 0 (-8 * 0.015 = -0.12m)
const SOLE_Y_M = Number((-8 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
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
        Number((-6 * VOXEL_SIZE).toFixed(5)),
        Number((24 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Unified Continuous Boar Spine Profile (Rump -> Shoulder Hump -> Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-38, 37.0, 5.5, 5.5],
  [-30, 39.5, 11.2, 10.6],
  [-18, 41.0, 13.4, 12.6],
  [-8, 41.8, 14.2, 13.6],
  [4, 42.5, 15.0, 14.4],
  [14, 43.2, 15.2, 15.0],
  [20, 42.2, 13.4, 13.6],
  [28, 39.6, 10.6, 11.0],
  [34, 37.8, 9.6, 9.6],
  [42, 35.2, 6.8, 6.8],
  [48, 33.6, 4.8, 4.8],
  [52, 33.2, 4.2, 4.0],
]);

const MOUTH_LIP = (z) => 32.5 - Math.max(0, (z - 32) * 0.072);

function shadeBoarHide(x, y, z, v, u) {
  const ax = Math.abs(x);
  // Coarse dark dorsal bristle spine from neck to rump
  if (v > 0.72 && ax <= 3.5) return HIDE_BRISTLE(x, y, z);
  // Broadleaf forest mud-dusted flanks near lower ribcage
  if (v < -0.15 && v > -0.65 && Math.abs(u) > 0.6 && ((x * 3 + z) & 3) === 0) {
    return HIDE_MUD(x, y, z);
  }
  if (v < -0.58) return HIDE_BELLY(x, y, z);
  if (v > 0.35) return HIDE_DARK(x, y, z);
  return HIDE_MAIN(x, y, z);
}

function shadeHeadHide(x, y, z, v) {
  const ax = Math.abs(x);
  // Flat cartilaginous rooting snout disc at z >= 50 with twin dark nostrils
  if (z >= 50) {
    if (z >= 51 && ax >= 1 && ax <= 2 && y >= 33 && y <= 34) return NOSTRIL_DARK;
    return SNOUT_DISC(x, y, z);
  }
  // Small fierce dark boar eyes set under bristled brow ridge
  if (z >= 36 && z <= 38 && ax >= 6 && ax <= 7 && y >= 39 && y <= 40) {
    return z === 38 && y === 40 && ax === 6 ? EYE_GLINT : EYE_DARK;
  }
  // Coarse dark cheek/jowl guard bristles
  if (z >= 31 && z <= 39 && y <= 35 && ax >= 5) return HIDE_BRISTLE(x, y, z);
  if (v > 0.68 && ax <= 3) return HIDE_BRISTLE(x, y, z);
  if (v > 0.28) return HIDE_DARK(x, y, z);
  return HIDE_MAIN(x, y, z);
}

/* ============================================================================
 * 4. Articulated Ungulate Boar Rig Builder (Lazy)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.4));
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
    hinge: [0, 32, 32],
    lip: MOUTH_LIP,
    tip: 50,
    skin: shadeHeadHide,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis <-> torso <-> neck <-> head (zero gaps on charge/graze)
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -8, 1, 0.34, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -8, -1, 0.34, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 20, 1, 0.34, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 20, -1, 0.34, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 28, 1, 0.34, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 28, -1, 0.34, 2);

  const boarLimits = {
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  };
  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    limits: boarLimits,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
  });

  const add = sculptor(builder);
  const addEye = (name, parent, pivot, lo, hi, fn) =>
    builder.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. Torso: Heavy Barrel Ribcage + High Bristled Shoulder Mane
  add('torso', 'root', [0, 42, 6], [-18, 25, -18], [18, 63, 28], ({ point, loft }) => {
    loft(BODY_PROFILE, -8, 20, shadeBoarHide);
    torsoToPelvisPlug.draw(loft, HIDE_DARK);
    torsoToNeckPlug.draw(loft, HIDE_DARK);

    // Coarse raised dorsal bristle mane ridge peaking over the shoulders (z = -6..20)
    for (let z = -6; z <= 20; z += 1) {
      const [cy, , ry] = BODY_PROFILE(z);
      const ridgeH = Math.round(2.5 + 2.5 * Math.sin(((z + 6) / 26) * Math.PI));
      const baseTop = Math.round(cy + ry - 1);
      for (let dy = 0; dy <= ridgeH; dy += 1) {
        const halfW = dy >= ridgeH - 1 ? 1 : 2;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          point(dx, baseTop + dy, z, HIDE_BRISTLE(dx, baseTop + dy, z));
        }
      }
    }
  });

  // 2. Pelvis: Seamless Muscular Hindquarters
  add('pelvis', 'torso', [0, 41, -8], [-17, 25, -40], [17, 58, 2], ({ loft }) => {
    loft(BODY_PROFILE, -38, -8, shadeBoarHide);
    pelvisToTorsoPlug.draw(loft, HIDE_DARK);
  });

  // 3. Neck: Short Thick Muscular Boar Neck with Bristle Crest
  add('neck', 'torso', [0, 41, 20], [-16, 26, 12], [16, 61, 35], ({ point, loft }) => {
    loft(BODY_PROFILE, 20, 28, shadeBoarHide);
    neckToTorsoPlug.draw(loft, HIDE_DARK);
    neckToHeadPlug.draw(loft, HIDE_DARK);

    // Continuous bristle crest bridging shoulder hump to skull crown
    for (let z = 20; z <= 28; z += 1) {
      const [cy, , ry] = BODY_PROFILE(z);
      const baseTop = Math.round(cy + ry - 1);
      for (let dy = 0; dy <= 3; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          point(dx, baseTop + dy, z, HIDE_BRISTLE(dx, baseTop + dy, z));
        }
      }
    }
  });

  // 4. Head: Wedge Skull, Rooting Snout Disc, Upper Oral Vault & Upper Whetter Tusks
  addEye('head', 'neck', [0, 39, 28], [-13, 27, 21], [13, 54, 54], ({ point, loft }, setMat, clearMat) => {
    loft(BODY_PROFILE, 28, 52, mouth.upper);
    mouth.dentition({ point }, true);
    for (let z = 40; z <= 42; z++) {
      for (let y = 32; y <= 34; y++) clearMat(0, y, z);
      setMat(0, 35, z, ORAL_PALATE, 1);
    }
    headToNeckPlug.draw(loft, HIDE_DARK);

    // Fierce dark boar eyes set under bristled brow ridge (semantic eyelid + exposed cornea)
    for (const sx of [-1, 1]) {
      for (let x = Math.min(sx * 6, sx * 8); x <= Math.max(sx * 6, sx * 8); x++) {
        for (let y = 38; y <= 42; y++) {
          for (let z = 35; z <= 39; z++) {
            clearMat(x, y, z);
            setMat(x, y, z, 0x161414, 1);
            const isCore = Math.abs(x) >= 6 && y >= 39 && y <= 40 && z >= 36 && z <= 38;
            if (isCore) {
              const col = (z === 38 && y === 40 && Math.abs(x) >= 7) ? EYE_GLINT : EYE_DARK;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y >= 41 || y === 38 || z === 35 || z === 39) {
              setMat(x, y, z, HIDE_DARK, 'eyelid_skin');
            }
          }
        }
      }
    }

    // Upper whetter tusks protruding slightly from upper lip flanks
    for (const sx of [-1, 1]) {
      fillTaperedLimb(
        point,
        sx * 5,
        33,
        42,
        sx * 8,
        35,
        45,
        1.2,
        0.7,
        (x, y, z) => TUSK_IVORY(x, y, z),
      );
    }
  });

  // 5. Jaw: Articulated Lower Jaw + Upturned Curved Ivory Boar Tusks
  addEye('jaw', 'head', [0, 32, 32], [-12, 26, 27], [12, 41, 52], ({ point, rod, loft }, setMat, clearMat) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-1.902, 32, 32, 2.5], [1.902, 32, 32, 2.5]], mouth.meta.gum);
    loft(BODY_PROFILE, 31, 51, mouth.lower);
    mouth.dentition({ point }, false);
    for (let z = 40; z <= 42; z++) {
      for (let y = 32; y <= 34; y++) clearMat(0, y, z);
      setMat(0, 31, z, ORAL_TONGUE, 1);
    }

    // Fierce curved ivory lower tusks sweeping outward and upward past the snout
    for (const sx of [-1, 1]) {
      const pts = [
        [sx * 4, 30, 42, 1.3],
        [sx * 7, 32, 45, 1.2],
        [sx * 9, 36, 46, 0.9],
        [sx * 8, 39, 45, 0.6],
      ];
      for (let i = 1; i < pts.length; i += 1) {
        const [x0, y0, z0, r0] = pts[i - 1];
        const [x1, y1, z1, r1] = pts[i];
        fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, (x, y, z) => TUSK_IVORY(x, y, z));
      }
    }
  });

  // 6. Independent Alert Bristled Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 7;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 46, 31],
      [ex - 5, 44, 27],
      [ex + 5, 56, 36],
      ({ point }) => {
        for (let dy = 0; dy <= 9; dy += 1) {
          const t = dy / 9;
          const halfW = Math.max(1, Math.round(3.4 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.88)));
          const ox = Math.round(sx * t * 2.5);
          for (let dx = -halfW; dx <= halfW; dx += 1) {
            for (let dz = -1; dz <= 1; dz += 1) {
              const isTip = dy >= 7;
              const isInner = dz === 1 && !isTip && Math.abs(dx) < halfW;
              const col = isTip
                ? HIDE_BRISTLE(ex + ox + dx, 46 + dy, 31 + dz)
                : isInner
                  ? EAR_INNER(ex + ox + dx, 46 + dy, 31 + dz)
                  : HIDE_DARK(ex + ox + dx, 46 + dy, 31 + dz);
              point(ex + ox + dx, 46 + dy, 31 + dz, col);
            }
          }
        }
      },
    );
  }

  // 7. Slender Short Tufted Boar Tail (`tail_0`)
  add('tail_0', 'pelvis', [0, 39, -36], [-4, 24, -46], [4, 42, -33], ({ point }) => {
    fillTaperedLimb(point, 0, 39, -35, 0, 34, -42, 1.8, 1.1, (x, y, z) => HIDE_DARK(x, y, z));
    fillTaperedLimb(point, 0, 34, -42, 0, 27, -44, 1.1, 1.6, (x, y, z, t) =>
      t > 0.55 ? HIDE_BRISTLE(x, y, z) : HIDE_DARK(x, y, z),
    );
  });

  // 8. Four 3-Segment Ungulate Legs (`leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}`)
  const legSpecs = [
    { side: 'FL', lx: -9, lz: 14, hipY: 32, kneeY: 18, rTop: 5.2, rMid: 3.4 },
    { side: 'FR', lx: 9, lz: 14, hipY: 32, kneeY: 18, rTop: 5.2, rMid: 3.4 },
    { side: 'BL', lx: -8, lz: -20, hipY: 33, kneeY: 18, rTop: 5.8, rMid: 3.6 },
    { side: 'BR', lx: 8, lz: -20, hipY: 33, kneeY: 18, rTop: 5.8, rMid: 3.6 },
  ];

  for (const leg of legSpecs) {
    const { side, lx, lz, hipY, kneeY, rTop, rMid } = leg;

    // Upper leg (muscular shoulder/ham blending seamlessly into torso/pelvis)
    add(
      `leg_${side}_upper`,
      side.startsWith('F') ? 'torso' : 'pelvis',
      [lx, hipY, lz],
      [lx - 7, kneeY - 3, lz - 7],
      [lx + 7, hipY + 7, lz + 7],
      ({ point }) => {
        fillTaperedLimb(point, lx, hipY + 4, lz, lx, kneeY - 1, lz, rTop, rMid, (x, y, z, t) =>
          t > 0.72 ? HIDE_DARK(x, y, z) : HIDE_MAIN(x, y, z),
        );
      },
    );

    // Lower leg (stout boar cannon bone tapering down to fetlock)
    add(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, kneeY, lz],
      [lx - 5, 6, lz - 5],
      [lx + 5, kneeY + 3, lz + 5],
      ({ point }) => {
        fillTaperedLimb(point, lx, kneeY + 1, lz, lx, 7, lz, rMid, 2.5, (x, y, z, t) =>
          t > 0.6 ? HIDE_BRISTLE(x, y, z) : HIDE_DARK(x, y, z),
        );
      },
    );

    // Cloven Hoof strictly grounded at y = 0 with rear dewclaws
    add(
      `hoof_${side}`,
      `leg_${side}_lower`,
      [lx, 8, lz],
      [lx - 5, 0, lz - 5],
      [lx + 5, 10, lz + 6],
      ({ point }) => {
        // Pastern ankle overlap
        fillTaperedLimb(point, lx, 9, lz, lx, 4, lz, 2.5, 2.7, (x, y, z) => HIDE_BRISTLE(x, y, z));
        // Twin cloven keratin toes strictly flat at y = 0..4
        for (const toeX of [-1.5, 1.5]) {
          for (let y = 0; y <= 4; y += 1) {
            for (let dz = -2; dz <= 4; dz += 1) {
              const halfToe = dz >= 3 ? 0 : 1;
              for (let dx = -halfToe; dx <= halfToe; dx += 1) {
                const px = Math.round(lx + toeX + dx);
                // Preserve crisp central cloven cleft at front
                if (dz >= 2 && px === lx) continue;
                point(px, y, lz + dz, HOOF_KERATIN(px, y, lz + dz));
              }
            }
          }
        }
        // Small rear dewclaws at y = 4..5
        point(lx - 2, 4, lz - 3, HOOF_KERATIN(lx - 2, 4, lz - 3));
        point(lx + 2, 4, lz - 3, HOOF_KERATIN(lx + 2, 4, lz - 3));
      },
    );
  }

  return builder.complete();
}

/* ============================================================================
 * 5. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.25, y: 0, z: -0.74 }),
  max: Object.freeze({ x: 0.25, y: 0.93, z: 0.74 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.24, y: 0, z: -0.58 }),
      max: Object.freeze({ x: 0.24, y: 0.90, z: 0.72 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-6 * VOXEL_SIZE).toFixed(5)), Number((24 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail: Object.freeze({ bone: 'tail_0', offset: Object.freeze([0, -0.15, -0.10]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 120000,
  maxDrawCalls: 24,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c10_amb_broadleaf_wild_boar',
  kind: 'creature_portrait',
  coatHex: 0x4f3d31,
  tuskHex: 0xece3cc,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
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
    name: '阔叶林野猪',
    nameEn: 'Broadleaf Forest Wild Boar',
    lore: '游荡在橡树阔叶林底的粗壮杂食兽，厚肩高鬃、吻鼻坚韧有力，嘴挑弯曲白獠牙，常在雨后拱翻松软泥土觅食块根、菌菇与橡实。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'c10_ambient_wildlife', 'forest_meadow', 'wild_boar', 'ungulate', 'quadruped'],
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
  name: '阔叶林野猪',
  nameEn: 'Broadleaf Forest Wild Boar',
  lore: '游荡在橡树阔叶林底的粗壮杂食兽，厚肩高鬃、吻鼻坚韧有力，嘴挑弯曲白獠牙，常在雨后拱翻松软泥土觅食块根、菌菇与橡实。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'forest_meadow',
    'wild_boar',
    'ungulate',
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
