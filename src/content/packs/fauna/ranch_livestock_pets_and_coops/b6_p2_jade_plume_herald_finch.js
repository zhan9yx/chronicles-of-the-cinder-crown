/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_jade_plume_herald_finch.js
 * Session 5 Phase 2 - Wave P2F18 Seat neon03:
 * `c8_rnch_jade_plume_herald_finch` (packId: `pack_c8_ranch_livestock_pets_and_coops`)
 * 翠羽报春鸟 / Jade-Plume Dawn Finch.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Lively ranch songbird lofted continuously via `axialProfile` + `sculptor` +
 *   `loftSocketPlug` from the tail base through the plump warm cream-gold breast,
 *   vivid jade-emerald mantle and crown with delicate crest tuft, bright ringed
 *   songbird eyes, and conical seed-cracking beak.
 * - Strict 4-segment folded songbird wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with jade coverts, pale gold wingbars, and deep forest-slate primary tips, plus
 *   notched/forked finch tail feathers (`tail`).
 * - Delicate conical seed-cracking beak carved via `oralSculpt` with articulated
 *   `jaw` hinge for dawn singing and seed pecking (`oral: mouth.meta`).
 * - Slender perching songbird legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   with anisodactyl 3-front + 1-rear toes strictly grounded at `y = 0`
 *   (`groundOffsetY = 0`) and bipedal `motionFit` (`preset: 'humanoid'`, L/R
 *   contacts + `muzzle` beak anchor).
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
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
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
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0c452",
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
        -0.025,
        0,
        0.01
      ],
      "max": [
        -0.015,
        0.01,
        0.02
      ]
    },
    "center": [
      -0.02,
      0.005,
      0.015
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.005,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#268e5e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.02,
        0,
        0.01
      ],
      "max": [
        0.03,
        0.01,
        0.02
      ]
    },
    "center": [
      0.025,
      0.005,
      0.015
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.005,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#268e5e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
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


export const ASSET_ID = 'c8_rnch_jade_plume_herald_finch';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
const VOXEL_SIZE = 0.005; // 5mm per voxel (~0.185m tall perched, ~0.34m unfolded wingspan)

/* ============================================================================
 * 1. Coherent Jade-Plume Dawn Finch Plumage & Anatomy Palettes
 * ========================================================================== */

const FEATHER_JADE = paint('feather', 0x268e5e);
const FEATHER_EMERALD = paint('feather', 0x38b474);
const FEATHER_FOREST = paint('feather', 0x1b5c42);
const FEATHER_SLATE_TIP = paint('feather', 0x203230);
const FEATHER_CREAM_GOLD = paint('feather', 0xf2d98c);
const FEATHER_GOLD = paint('feather', 0xe6b84c);
const FEATHER_WHITE = paint('feather', 0xf7f2e0);
const BEAK_IVORY = paint('plaster', 0xe8c474);
const BEAK_TIP = paint('plaster', 0xc49c4c);
const LEG_ROSE_TAN = paint('silk', 0xc98a70);
const CLAW_DARK = paint('plaster', 0x3a2c26);
const EYE_BLACK = 0x121214;
const EYE_RING = 0xf8f4e6;

const ORAL_GUM = 0xc06c74;
const ORAL_PALATE = 0xd48088;
const ORAL_TONGUE = 0xe69098;

/* ============================================================================
 * 2. Songbird Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 'amber_alert',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.025, 0, 0.01], max: [-0.015, 0.01, 0.02] }, center: [-0.02, 0.005, 0.015], facing: [-1, 0, 0], voxelSize: 0.005, pupilShape: 'Round', irisHex: '#221d1a', eyelidHex: '#268e5e', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.02, 0, 0.01], max: [0.03, 0.01, 0.02] }, center: [0.025, 0.005, 0.015], facing: [1, 0, 0], voxelSize: 0.005, pupilShape: 'Round', irisHex: '#221d1a', eyelidHex: '#268e5e', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['dawn_chirp', 'seed_crack', 'crest_bob']),
  idle: 'perch',
  strideHz: 1.56,
  sway: 0.068,
  lateral: 0.015,
  counter: 0.052,
  tailLag: 0.34,
  crestLag: 0.24,
  breathHz: 1.05,
  breath: 0.014,
  curiosity: 0.42,
  windup: 0.22,
  strike: 0.12,
  recovery: 0.28,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'bank',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Slender perching feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.005 = -0.01m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-1.0 * VOXEL_SIZE).toFixed(5)), Number((10 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Plump Songbird Axial Profile (Tail Base -> Crown -> Beak)
 * ========================================================================== */

const FINCH_JOINT_LIMITS = Object.freeze({
  neck: jointLimits('neck', false, { rx: [-0.48, 0.54], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.54 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.52], ry: [-0.6, 0.6], rz: [-0.28, 0.28], bend: 0.56 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.4], ry: [0, 0], rz: [0, 0] }),
  tail: jointLimits('tail', false, { rx: [-0.45, 0.45], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-1.1, 1.1] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-1.1, 1.1] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.36, 0.36], ry: [-0.55, 0.55], rz: [-0.85, 0.85] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.36, 0.36], ry: [-0.55, 0.55], rz: [-0.85, 0.85] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.88, 0.02], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.88, 0.02], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

const BODY_PROFILE = axialProfile([
  [-16, 12.0, 3.0, 2.8],
  [-10, 15.0, 6.2, 5.8],
  [-2, 18.0, 7.8, 7.4],
  [6, 21.5, 7.2, 7.0],
  [10, 26.5, 5.2, 5.0],
  [13, 30.2, 5.4, 5.2],
  [17, 29.8, 2.8, 2.7],
  [20, 29.4, 1.5, 1.6],
  [23, 29.1, 0.55, 0.65],
]);

const MOUTH_LIP = (z) => 29.0 - Math.max(0, (z - 16) * 0.04);

function shadeFinchPlumage(x, y, z, v, u) {
  // Conical ivory-gold seed-cracking beak
  if (z >= 17) return z >= 20 ? BEAK_TIP(x, y, z) : BEAK_IVORY(x, y, z);

  // Vivid jade-emerald crown and bright turquoise-jade cap
  if (z >= 10 && y >= 27) {
    if (v > 0.25) return FEATHER_EMERALD(x, y, z);
    if (v < -0.15) return FEATHER_CREAM_GOLD(x, y, z);
    return FEATHER_JADE(x, y, z);
  }
  // Warm cream-gold breast & throat transitioning to pale cream belly
  if (v < -0.05) {
    return v < -0.45 ? FEATHER_WHITE(x, y, z) : z >= 0 ? FEATHER_GOLD(x, y, z) : FEATHER_CREAM_GOLD(x, y, z);
  }
  // Vivid jade-emerald back & shoulders with subtle emerald sheen
  const sheen = Math.sin(x * 0.8 + z * 0.5);
  if (v > 0.3 && sheen > 0.25) return FEATHER_EMERALD(x, y, z);
  if (Math.abs(u) > 0.65 && sheen < -0.3) return FEATHER_FOREST(x, y, z);
  return FEATHER_JADE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tube Feathers, 4-Segment Songbird Wings, Perching Toes)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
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

/* ============================================================================
 * 5. Articulated Jade-Plume Dawn Finch Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 28.8, 16],
    lip: MOUTH_LIP,
    tip: 23,
    skin: shadeFinchPlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 8, 1, 0.24, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 8, -1, 0.24, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 12, 1, 0.24, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 12, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -13, 1, 0.24, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    limits: FINCH_JOINT_LIMITS,
    oral: { ...mouth.meta, back: 15, tip: 20 },
    solve(n, t, clip) {
      const isAir =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'fly_glide' ||
        clip === 'takeoff' ||
        clip === 'bank';
      const isSing = clip === 'roar' || clip === 'special';
      const isPeck = clip === 'graze' || clip === 'attack_bite';

      if (n.name === 'head') {
        if (isSing) {
          n.rotation.x -= 0.28 + 0.08 * Math.sin(t * 9.0);
        } else if (isPeck) {
          n.rotation.x += 0.48 * Math.pow(0.5 + 0.5 * Math.sin(t * 8.0), 2);
        } else if (!isAir) {
          n.rotation.y += 0.24 * Math.sin(t * 2.4);
          n.rotation.z += 0.1 * Math.cos(t * 1.9);
        }
      } else if (n.name === 'jaw' && (isSing || isPeck)) {
        n.rotation.x += (isSing ? 0.34 : 0.2) * (0.5 + 0.5 * Math.sin(t * (isSing ? 11.0 : 8.0)));
      } else if (n.name === 'tail' && (isSing || clip === 'idle')) {
        n.rotation.x += 0.1 * Math.sin(t * (isSing ? 7.5 : 2.8));
      }
    },
  });

  const _i6w14FinchLut = new Map([
    [0x268e5e, 'feather'],
    [0x38b474, 'feather'],
    [0x1b5c42, 'feather'],
    [0x203230, 'feather'],
    [0xf2d98c, 'feather'],
    [0xe6b84c, 'feather'],
    [0xf7f2e0, 'feather'],
    [0xe8c474, 'plaster'],
    [0xc49c4c, 'plaster'],
    [0xc98a70, 'skin_living'],
    [0x3a2c26, 'plaster'],
    [ORAL_PALATE, 'skin_living'],
  ]);
  _w14WrapBones(
    builder,
    () => 'feather',
    (_n, _r, _g, _b, p, rgb) => _i6w14FinchLut.get(rgb) || p,
  );

  const _origFinchBone = builder.bone.bind(builder);
  builder.bone = (bn, pn, pv, dm, og, dfn) => (bn !== 'jaw' || typeof dfn !== 'function') ? _origFinchBone(bn, pn, pv, dm, og, dfn) : _origFinchBone(bn, pn, pv, dm, og, (g) => {
    if (typeof dfn === 'function') dfn(g);
    if (bn === 'jaw') {
      const lx0 = pv[0] - og[0], ly0 = pv[1] - og[1], lz0 = pv[2] - og[2];
      // Solid hidden TMJ anchor inside skull (z = 14..16)
      for (let z = 14; z <= 16; z++) {
        for (let x = -1; x <= 1; x++) {
          for (let y = 28; y <= 29; y++) g.set(x - lx0, y - ly0, z - lz0, FEATHER_CREAM_GOLD(x, y, z));
        }
      }
      // Interior-only cupped tongue trough at beak base z = 17
      for (let x = -2; x <= 2; x++) {
        for (let y = 25; y <= 30; y++) g.clear(x - lx0, y - ly0, 17 - lz0);
      }
      g.set(0 - lx0, 26 - ly0, 17 - lz0, FEATHER_CREAM_GOLD(0, 26, 17));
      g.set(0 - lx0, 27 - ly0, 17 - lz0, ORAL_TONGUE);
      for (const s of [-1, 1]) {
        for (let y = 26; y <= 29; y++) g.set(s - lx0, y - ly0, 17 - lz0, BEAK_IVORY(s, y, 17));
      }
      g.set(0 - lx0, 27 - ly0, 18 - lz0, BEAK_IVORY(0, 27, 18));
    }
  });
  const add = sculptor(builder);

  // 1. Torso: Plump Cream-Gold Breast & Vivid Jade-Emerald Mantle
  add('torso', 'root', [0, 18, -2], [-10, 9, -17], [10, 27, 13], ({ loft }) => {
    loft(BODY_PROFILE, -14, 8, shadeFinchPlumage);
    torsoToNeckPlug.draw(loft, FEATHER_JADE);
  });

  // 2. Neck: Tight Songbird Neck
  add('neck', 'torso', [0, 24, 8], [-7, 19, 3], [7, 32, 16], ({ loft }) => {
    loft(BODY_PROFILE, 8, 12, shadeFinchPlumage);
    neckToTorsoPlug.draw(loft, FEATHER_JADE);
    neckToHeadPlug.draw(loft, FEATHER_JADE);
  });

  // 3. Head: Vivid Jade Crown Crest, Option B Living Eyes & Crisp Conical Ivory Upper Beak
  {
    const lo = [-7, 25, 8];
    const hi = [7, 38, 25];
    const pivot = [0, 30, 12];
    builder.bone('head', 'neck', pivot, [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1], [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]], (g) => {
      const point = (x, y, z, color, mat = 1) => {
        if (color != null && color !== 0) g.set(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2], color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2]);
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx);
              if (col != null) point(x, y, z, col, 1);
            }
          }
        }
      };
      loft(BODY_PROFILE, 12, 23, (x, y, z, v, u) => {
        if (z >= 17 && y < MOUTH_LIP(z)) return null;
        return shadeFinchPlumage(x, y, z, v, u);
      });
      headToNeckPlug.draw(loft, FEATHER_JADE);
      point(0, 29, 23, BEAK_TIP(0, 29, 23));
      point(0, 29, 24, BEAK_TIP(0, 29, 24));
      point(0, 30, 22, BEAK_IVORY(0, 30, 22));
      fillTaperedTube(point, 0, 35, 13, 0, 37, 10, 1.4, 0.7, (x, y, z) =>
        FEATHER_EMERALD(x, y, z),
      );
      // Option B Living Eyes at exact original coordinates
      for (const sx of [-1, 1]) {
        for (const dx of [5, 6]) {
          for (let y = 30; y <= 33; y++) {
            for (let z = 14; z <= 16; z++) clear(sx * dx, y, z);
          }
        }
        for (let y = 30; y <= 31; y++) {
          for (let z = 14; z <= 15; z++) {
            point(sx * 3, y, z, 0x111014);
            const col = (y === 31 && z === 15) ? 0xf8f4e6 : (z === 15 ? 0x121214 : 0x221d1a);
            point(sx * 4, y, z, col, 'eye_cornea');
          }
        }
        for (const dx of [4, 5]) {
          for (let y = 32; y <= 33; y++) {
            for (let z = 14; z <= 15; z++) {
              point(sx * dx, y, z, 0x268e5e, 'eyelid_skin');
            }
          }
        }
      }
      // Interior-only throat bulkhead at z = 14 (enclosed in plump skull) + vaulted palate at beak base z = 17
      for (let x = -2; x <= 2; x++) {
        for (let y = 27; y <= 31; y++) point(x, y, 14, mouth.meta.throat);
        point(x, 26, 14, FEATHER_CREAM_GOLD(x, 26, 14));
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 30 : ax === 1 ? 28 : 27;
        for (let y = 25; y < yRoof; y++) clear(x, y, 17);
        if (ax === 0) {
          point(0, yRoof, 17, ORAL_PALATE);
          point(0, yRoof + 1, 17, BEAK_IVORY(0, yRoof + 1, 17));
        } else {
          for (let y = yRoof; y <= 30; y++) point(x, y, 17, FEATHER_JADE(x, y, 17));
        }
      }
      point(0, 30, 18, BEAK_IVORY(0, 30, 18));
    });
  }

  // 4. Jaw: Compact Tapered Lower Seed-Cracking Beak Mandible + interior-only tongue trough
  add('jaw', 'head', [0, 29, 14], [-3, 25, 14], [3, 30, 23], ({ point, rod, loft }) => {
    rod([[-0.7, 28.8, 16, 0.6], [0.7, 28.8, 16, 0.6]], BEAK_TIP(0, 29, 16));
    loft(BODY_PROFILE, 17, 22, (x, y, z) => {
      if (y >= MOUTH_LIP(z)) return null;
      return z >= 20 ? BEAK_TIP(x, y, z) : BEAK_IVORY(x, y, z);
    });
    point(0, 29, 22, BEAK_TIP(0, 29, 22));
  });

  // 5. Notched / Forked Finch Tail Feathers (`tail`)
  add('tail', 'torso', [0, 12, -13], [-7, 3, -31], [7, 16, -8], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FEATHER_FOREST);
    // Outer forks extend further than the center notch for authentic finch silhouette
    const forks = [
      [-4, 5, -29, 1.5, 0.8],
      [4, 5, -29, 1.5, 0.8],
      [-2, 6, -27, 1.4, 0.8],
      [2, 6, -27, 1.4, 0.8],
      [0, 7, -24, 1.3, 0.7],
    ];
    for (const [tx, ty, tz, r0, r1] of forks) {
      fillTaperedTube(point, tx * 0.35, 12, -13, tx, ty, tz, r0, r1, (x, y, z, t) => {
        if (Math.abs(tx) === 4 && t > 0.75) return FEATHER_CREAM_GOLD(x, y, z);
        return t > 0.5 ? FEATHER_SLATE_TIP(x, y, z) : FEATHER_FOREST(x, y, z);
      });
    }
  });

  // 6. Solid 4-Segment Folded Songbird Wings hugging the torso flanks along -Z
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xPad = (a, b) => (sx < 0 ? [-b, -a] : [a, b]);
    const [sx0, sx1] = xPad(5, 11);
    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [sx * 7, 21, 3],
      [sx0, 15, -3],
      [sx1, 26, 8],
      ({ point }) => {
        fillTaperedTube(point, sx * 7.2, 21.8, 4.5, sx * 8.4, 20.6, -1.0, 2.5, 2.3, (x, y, z) =>
          y >= 22 ? FEATHER_EMERALD(x, y, z) : FEATHER_JADE(x, y, z),
        );
      },
    );

    const [ix0, ix1] = xPad(5, 12);
    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [sx * 8, 19, -2],
      [ix0, 12, -11],
      [ix1, 24, 3],
      ({ point }) => {
        fillTaperedTube(point, sx * 8.2, 20.2, 0.0, sx * 8.6, 18.8, -8.5, 2.0, 1.8, (x, y, z) =>
          FEATHER_JADE(x, y, z),
        );
        for (let z = -10; z <= 1; z += 1) {
          const t = (1 - z) / 11;
          const yTop = Math.round(22.0 - t * 3.0);
          const yBot = Math.round(14.5 - t * 2.2);
          const xCenter = Math.round(sx * (8.6 + Math.sin(t * Math.PI) * 0.7));
          const isGoldBar = z === -3 || z === -4;
          for (let y = yBot; y <= yTop; y += 1) {
            for (let dx = -1; dx <= 1; dx += 1) {
              const col = isGoldBar
                ? FEATHER_CREAM_GOLD(xCenter + dx, y, z)
                : y === yBot
                  ? FEATHER_FOREST(xCenter + dx, y, z)
                  : y >= yTop - 1
                    ? FEATHER_EMERALD(xCenter + dx, y, z)
                    : FEATHER_JADE(xCenter + dx, y, z);
              point(xCenter + dx, y, z, col);
            }
          }
        }
      },
    );

    const [wx0, wx1] = xPad(4, 11);
    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [sx * 8, 17, -9],
      [wx0, 10, -18],
      [wx1, 21, -6],
      ({ point }) => {
        for (let z = -17; z <= -8; z += 1) {
          const t = (-8 - z) / 9;
          const yTop = Math.round(19.2 - t * 2.8);
          const yBot = Math.round(12.8 - t * 1.8);
          const xCenter = Math.round(sx * (8.2 - t * 2.2));
          for (let y = yBot; y <= yTop; y += 1) {
            for (let dx = -1; dx <= 1; dx += 1) {
              const col =
                y === yTop && t < 0.5
                  ? FEATHER_CREAM_GOLD(xCenter + dx, y, z)
                  : (y + z) % 2 === 0
                    ? FEATHER_SLATE_TIP(xCenter + dx, y, z)
                    : FEATHER_FOREST(xCenter + dx, y, z);
              point(xCenter + dx, y, z, col);
            }
          }
        }
      },
    );

    const [tx0, tx1] = xPad(2, 9);
    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [sx * 6, 15, -16],
      [tx0, 9, -24],
      [tx1, 18, -13],
      ({ point }) => {
        for (let z = -23; z <= -15; z += 1) {
          const t = (-15 - z) / 8;
          const yTop = Math.round(16.6 - t * 2.4);
          const yBot = Math.round(11.6 - t * 1.4);
          const xCenter = Math.round(sx * (6.2 - t * 3.2));
          const halfThick = t > 0.65 ? 0 : 1;
          for (let y = yBot; y <= yTop; y += 1) {
            for (let dx = -halfThick; dx <= halfThick; dx += 1) {
              point(xCenter + dx, y, z, FEATHER_SLATE_TIP(xCenter + dx, y, z));
            }
          }
        }
      },
    );
  }

  // 7. Slender Perching Songbird Legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 4;
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 12, -1],
      [lx - 3, 6, -4],
      [lx + 3, 15, 2],
      ({ point }) => {
        fillTaperedTube(point, lx, 13, -1, lx, 7, -2, 2.0, 1.0, (x, y, z, t) =>
          t < 0.7 ? FEATHER_CREAM_GOLD(x, y, z) : LEG_ROSE_TAN(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 7, -2],
      [lx - 2, 1, -4],
      [lx + 2, 8, 2],
      ({ point }) => {
        fillTaperedTube(point, lx, 7, -2, lx, 1, 0, 1.35, 1.25, (x, y, z) =>
          LEG_ROSE_TAN(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, 0],
      [lx - 4, 0, -5],
      [lx + 4, 3, 6],
      ({ point }) => {
        // Delicate anisodactyl perching foot strictly on y = 0
        point(lx, 0, 0, LEG_ROSE_TAN(lx, 0, 0));
        point(lx, 1, 0, LEG_ROSE_TAN(lx, 1, 0));
        const frontToes = [
          [0, 5],
          [-2, 4],
          [2, 4],
        ];
        for (const [tx, tz] of frontToes) {
          const steps = 6;
          for (let i = 0; i <= steps; i += 1) {
            const t = i / steps;
            const px = Math.round(lx + tx * t);
            const pz = Math.round(tz * t);
            point(px, 0, pz, t > 0.82 ? CLAW_DARK(px, 0, pz) : LEG_ROSE_TAN(px, 0, pz));
          }
        }
        // Opposing rear perching toe
        for (let z = -4; z <= -1; z += 1) {
          point(lx, 0, z, z === -4 ? CLAW_DARK(lx, 0, z) : LEG_ROSE_TAN(lx, 0, z));
        }
      },
    );
  }

  const handle = builder.complete();
  handle.motionFit = ctx.motionFit ?? MOTION_FIT;
  handle.groundOffsetY = 0;
  return wrapFinchHopGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyFinchHopGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.2 : 1.0;
  const phi = t * Math.PI * 2 * MOTION_PROFILE.strideHz * speed + 4.65;
  const u = 0.5 + 0.5 * Math.sin(phi);
  const arc = Math.sin(u * Math.PI);
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.position.y = torso.pivotLocal.y + (0.003 + 0.046 * Math.pow(u, 1.05)) * amp;
    torso.rotation.x = (-0.30 * arc + 0.10 * u * u) * amp;
    torso.rotation.z = 0.08 * Math.cos(phi) * amp * u;
  }
  const neck = touch('neck');
  if (neck) neck.rotation.x = (-0.10 * (1 - u) + 0.16 * u) * amp;
  const head = touch('head');
  if (head) {
    head.rotation.x = (0.10 * (1 - u) - 0.14 * arc) * amp;
    head.rotation.z = 0.12 * Math.cos(phi) * amp;
  }
  const tail = touch('tail');
  if (tail) tail.rotation.x = (-0.30 * (1 - u) + 0.38 * u) * amp;
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = -0.72 * u * amp;
    if (lo) lo.rotation.x = 0.86 * u * amp;
    if (ft) ft.rotation.x = -0.34 * u * amp;
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += s * 0.28 * arc * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapFinchHopGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateFinch(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyFinchHopGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindFinchMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateFinch(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyFinchHopGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.18, y: 0, z: -0.16 }),
  max: Object.freeze({ x: 0.18, y: 0.19, z: 0.12 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.06, y: 0, z: -0.14 }),
      max: Object.freeze({ x: 0.06, y: 0.18, z: 0.11 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.0 * VOXEL_SIZE).toFixed(5)), Number((10 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, -0.035, -0.08]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 60000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c8_rnch_jade_plume_herald_finch',
  kind: 'creature_portrait',
  coatHex: 0x268e5e,
  eyeHex: 0xe6b84c,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'avian',
  sizeTier: 'tiny_bird',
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
    name: '翠羽报春鸟',
    nameEn: 'Jade-Plume Dawn Finch',
    lore: '羽色青翠胸染暖黄，每日喂一撮谷子便在黎明准时婉转啼唱，唤醒牧场农人起身浇园挤奶。',
    icon: ICON_RECIPE.recipeId,
    tags: ['pet', 'ranch', 'finch', 'songbird', 'avian', 'jade_plume'],
    rigCategory: 'avian',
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
  name: '翠羽报春鸟',
  nameEn: 'Jade-Plume Dawn Finch',
  lore: '羽色青翠胸染暖黄，每日喂一撮谷子便在黎明准时婉转啼唱，唤醒牧场农人起身浇园挤奶。',
  category: 'pet',
  subCategory: 'songbird_pet',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'ranch',
    'finch',
    'songbird',
    'avian',
    'jade_plume',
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
