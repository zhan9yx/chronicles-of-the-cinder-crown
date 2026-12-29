/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_white_plume_grey_goose.js
 * Session 5 Phase 2 - Wave P2F19 Seat neon03:
 * `c8_rnch_white_plume_grey_goose` (packId: `pack_c8_ranch_livestock_pets_and_coops`)
 * 白羽大灰鹅 / White-Plumed Farm Goose.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Stately ranch waterfowl lofted continuously via `axialProfile` + `sculptor` +
 *   `loftSocketPlug` across the broad boat-shaped torso with slate-grey mantle and
 *   snow-white down underbelly, long graceful 2-segment S-curved neck
 *   (`neck_1 -> neck_2 -> head`), and broad orange-pink goose bill.
 * - Strict 4-segment folded waterfowl wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with slate-grey coverts, crisp white-edged feather bars, and charcoal primaries,
 *   balanced by a snow-white fanned plume tail (`tail`).
 * - Broad orange-pink honking/grazing bill carved via `oralSculpt` with hinged
 *   `jaw` (`oral: mouth.meta`).
 * - Sturdy 3-segment waterfowl legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   with wide orange webbed feet strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   and bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` bill anchor).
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
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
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
        -0.044,
        0,
        0.022
      ],
      "max": [
        -0.022,
        0.022,
        0.044
      ]
    },
    "center": [
      -0.033,
      0.011,
      0.033
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#6b7280",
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
        0.022,
        0,
        0.022
      ],
      "max": [
        0.044,
        0.022,
        0.044
      ]
    },
    "center": [
      0.033,
      0.011,
      0.033
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#6b7280",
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


export const ASSET_ID = 'c8_rnch_white_plume_grey_goose';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
const VOXEL_SIZE = 0.011; // 1.1cm per voxel (~0.70m tall, ~0.78m long, ~1.18m wingspan)

/* ============================================================================
 * 1. Coherent White-Plumed Farm Goose Plumage & Waterfowl Palettes
 * ========================================================================== */

const FEATHER_SLATE = paint('feather', 0x6b727c);
const FEATHER_GREY = paint('feather', 0x8a919b);
const FEATHER_CHARCOAL = paint('feather', 0x3b4048);
const FEATHER_WHITE = paint('feather', 0xf2f3f5);
const FEATHER_CREAM = paint('feather', 0xe5e6e8);
const BILL_ORANGE_PINK = paint('plaster', 0xe67c2e);
const BILL_SHADOW = paint('plaster', 0xc4601c);
const BILL_NAIL = paint('plaster', 0xf0d6be);
const LEG_ORANGE = paint('scale', 0xe07c2e);
const WEB_ORANGE = paint('scale', 0xd66e26);
const CLAW_DARK = paint('plaster', 0x42342c);
const EYE_DARK = 0x161412;
const EYE_RING = 0xe8945c;

const ORAL_GUM = 0xc46b72;
const ORAL_PALATE = 0xd67e84;
const ORAL_TONGUE = 0xe88c92;

/* ============================================================================
 * 2. Waterfowl Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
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
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.24, 0.24, 0.28]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.044, 0, 0.022], max: [-0.022, 0.022, 0.044] }, center: [-0.033, 0.011, 0.033], facing: [-1, 0, 0], voxelSize: 0.011, pupilShape: 'Round', irisHex: '#1e293b', eyelidHex: '#6b7280', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.022, 0, 0.022], max: [0.044, 0.022, 0.044] }, center: [0.033, 0.011, 0.033], facing: [1, 0, 0], voxelSize: 0.011, pupilShape: 'Round', irisHex: '#1e293b', eyelidHex: '#6b7280', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  intelligenceTier: 'Medium',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.38,
  sway: 0.1,
  lateral: 0.055,
  counter: 0.075,
  tailLag: 0.36,
  crestLag: 0.24,
  breathHz: 0.56,
  breath: 0.014,
  curiosity: 0.32,
  windup: 0.22,
  strike: 0.18,
  recovery: 0.34,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'prowl',
  'swim',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Sturdy webbed goose feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.011 = -0.022m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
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
      at: Object.freeze([0, Number((-1.5 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Farm Goose Axial Profile (Tail -> Boat Torso -> S-Neck -> Bill)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-22, 23.5, 4.5, 4.2],
  [-14, 24.5, 9.8, 8.8],
  [-2, 23.0, 12.0, 10.6],
  [10, 23.5, 10.8, 9.8],
  [17, 29.0, 6.2, 6.2],
  [20, 41.0, 4.4, 4.6],
  [23, 53.5, 4.0, 4.2],
  [26, 59.5, 4.8, 4.8],
  [30, 58.6, 3.4, 3.2],
  [37, 57.6, 2.2, 1.8],
]);

const MOUTH_LIP = (z) => 57.4 - Math.max(0, (z - 29) * 0.03);

function shadeGoosePlumage(x, y, z, v, u) {
  // Broad orange-pink goose bill with pale ivory nail tip
  if (z >= 30) {
    return z >= 36 ? BILL_NAIL(x, y, z) : BILL_ORANGE_PINK(x, y, z);
  }
  // Head & S-neck: slate-grey dorsal nape grading into crisp snow-white cheeks/foreneck
  if (z >= 17) {
    if (v > 0.1) return FEATHER_SLATE(x, y, z);
    if (v < -0.15) return FEATHER_WHITE(x, y, z);
    return FEATHER_GREY(x, y, z);
  }
  // Boat-shaped torso: snow-white down belly/lower flanks, slate-grey back with white-edged feather barring
  if (v < -0.15) return FEATHER_WHITE(x, y, z);
  if (z <= -15) return FEATHER_WHITE(x, y, z);
  const scallop = Math.sin(z * 0.65 + Math.abs(x) * 0.25);
  if (v > 0.25 && scallop > 0.62) return FEATHER_CREAM(x, y, z);
  if (v > 0.15) return FEATHER_SLATE(x, y, z);
  return Math.abs(u) > 0.65 ? FEATHER_CREAM(x, y, z) : FEATHER_GREY(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (S-Neck Tube, 4-Segment White-Edged Wings, Webbed Feet)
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

function fillGooseWingPanel(point, sx, x0, x1, yBase, zLead, chordStart, chordEnd, isPrimaryTip) {
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x += 1) {
    const t = sx > 0 ? (x - xMin) / span : (xMax - x) / span;
    const chord = Math.round(chordStart + (chordEnd - chordStart) * t);
    const camY = Math.round(yBase + Math.sin(t * Math.PI) * 1.1);
    const leadZ = Math.round(zLead - t * (isPrimaryTip ? 3.5 : 1.4));

    for (let cz = 0; cz <= chord; cz += 1) {
      const z = leadZ - cz;
      const zt = cz / Math.max(1, chord);
      if (isPrimaryTip && t > 0.52 && zt > 0.56 && ((x + cz) % 3 === 0)) continue;
      const thick = zt < 0.3 ? 2 : 1;
      for (let dy = 0; dy < thick; dy += 1) {
        const py = camY - dy;
        let col;
        if (dy === 1 && zt < 0.55) {
          col = FEATHER_WHITE(x, py, z);
        } else if (isPrimaryTip || zt > 0.68) {
          col = FEATHER_CHARCOAL(x, py, z);
        } else if (cz % 5 === 0 && zt > 0.15) {
          // Crisp white-edged wing covert feather bars
          col = FEATHER_WHITE(x, py, z);
        } else {
          col = zt > 0.4 ? FEATHER_SLATE(x, py, z) : FEATHER_GREY(x, py, z);
        }
        point(x, py, z, col);
      }
    }
  }
}

function fillWebbedGooseFoot(point, heelX, heelZ) {
  // Sturdy heel pad on y = 0..1
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      point(heelX + dx, 0, heelZ + dz, LEG_ORANGE(heelX + dx, 0, heelZ + dz));
      point(heelX + dx, 1, heelZ + dz, LEG_ORANGE(heelX + dx, 1, heelZ + dz));
    }
  }
  const frontToes = [
    [heelX - 4, heelZ + 8],
    [heelX, heelZ + 10],
    [heelX + 4, heelZ + 8],
  ];
  const rays = [];
  for (const [tx, tz] of frontToes) {
    const pts = [];
    const steps = 10;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = Math.round(heelX + (tx - heelX) * t);
      const pz = Math.round(heelZ + (tz - heelZ) * t);
      point(px, 0, pz, t > 0.85 ? CLAW_DARK(px, 0, pz) : LEG_ORANGE(px, 0, pz));
      if (t < 0.72) point(px, 1, pz, LEG_ORANGE(px, 1, pz));
      pts.push([px, pz]);
    }
    rays.push(pts);
  }
  // Full orange waterfowl webbing between the 3 forward toes at y = 0
  for (let i = 0; i < rays.length - 1; i += 1) {
    const a = rays[i];
    const b = rays[i + 1];
    for (let j = 2; j < 9; j += 1) {
      const [ax, az] = a[j];
      const [bx, bz] = b[j];
      const span = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) * 1.4));
      for (let k = 1; k < span; k += 1) {
        const u = k / span;
        const wx = Math.round(ax + (bx - ax) * u);
        const wz = Math.round(az + (bz - az) * u);
        point(wx, 0, wz, WEB_ORANGE(wx, 0, wz));
      }
    }
  }
  // Short rear hallux spur
  for (let z = heelZ - 3; z <= heelZ - 1; z += 1) {
    point(heelX, 0, z, LEG_ORANGE(heelX, 0, z));
  }
}

/* ============================================================================
 * 5. Articulated White-Plumed Farm Goose Rig Builder (Lazy)
 * ========================================================================== */

const GOOSE_JOINT_LIMITS = Object.freeze({
  neck_1: jointLimits('neck_1', false, { rx: [-0.45, 0.72], ry: [-0.55, 0.55], rz: [-0.24, 0.24], bend: 0.72 }),
  neck_2: jointLimits('neck_2', false, { rx: [-0.48, 0.58], ry: [-0.58, 0.58], rz: [-0.24, 0.24], bend: 0.58 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.52], ry: [-0.62, 0.62], rz: [-0.24, 0.24], bend: 0.62 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.35, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.95, 0.35] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.75, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.75, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
});

function _w8aOrig_build(ctx = {}) {
  const torsoToNeck1Plug = loftSocketPlug(BODY_PROFILE, 16, 1, 0.24, 2);
  const neck1ToTorsoPlug = loftSocketPlug(BODY_PROFILE, 16, -1, 0.24, 2);
  const neck1ToNeck2Plug = loftSocketPlug(BODY_PROFILE, 20, 1, 0.24, 2);
  const neck2ToNeck1Plug = loftSocketPlug(BODY_PROFILE, 20, -1, 0.24, 2);
  const neck2ToHeadPlug = loftSocketPlug(BODY_PROFILE, 25, 1, 0.24, 2);
  const headToNeck2Plug = loftSocketPlug(BODY_PROFILE, 25, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -19, 1, 0.24, 2);

  const oralPalate = 0xd4847e;
  const oralTongue = 0xe29892;
  const oralThroat = 0x4a1f26;
  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    oral: { back: 27, tip: 33, palate: oralPalate, tongue: oralTongue, throat: oralThroat },
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    limits: GOOSE_JOINT_LIMITS,
    solve(n, t, clip) {
      const isAir =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'fly_glide' ||
        clip === 'takeoff';
      const isHonk =
        clip === 'roar' ||
        clip === 'special' ||
        clip === 'attack_wing_gust' ||
        clip === 'attack_charge';
      const isGraze = clip === 'graze' || clip === 'attack_bite' || clip === 'attack';
      const isWalk = clip === 'walk' || clip === 'run';

      if (n.name === 'neck_1') {
        if (isGraze) {
          n.rotation.x += 0.56 + 0.1 * Math.sin(t * 4.5);
        } else if (clip === 'attack_charge') {
          n.rotation.x += 0.68;
        } else if (isAir) {
          n.rotation.x += 0.58;
        } else if (isHonk) {
          n.rotation.x -= 0.14;
        } else if (isWalk) {
          n.rotation.x += 0.16 * Math.sin(t * 14.0);
          n.rotation.z += 0.08 * Math.sin(t * 7.0);
        }
      } else if (n.name === 'neck_2') {
        if (isGraze) {
          n.rotation.x += 0.36 + 0.12 * Math.sin(t * 5.0);
        } else if (clip === 'attack_charge') {
          n.rotation.x -= 0.18;
        } else if (isWalk) {
          n.rotation.x += 0.1 * Math.sin(t * 14.0 - 0.6);
        }
      } else if (n.name === 'head' && isWalk) {
        n.rotation.x -= 0.14 * Math.sin(t * 14.0);
      } else if (n.name === 'jaw' && (isHonk || isGraze)) {
        n.rotation.x += 0.34 * (0.5 + 0.5 * Math.sin(t * 6.5));
      }
    },
  });

  _i6w13WrapRigMaterials(builder, 'feather', (bn, p) => {
  if (/beak|bill|jaw/i.test(bn)) return (p.r > p.g + 20 || p.lum > 180) ? 'plaster' : 'feather';
  if (/leg|foot|web|toe|tars/i.test(bn)) return p.lum < 85 ? 'plaster' : 'scale';
  return 'feather';
});

  const add = sculptor(builder);

  // 1. Torso: Boat-Shaped Slate-Grey Mantle & Snow-White Down Underbelly
  add('torso', 'root', [0, 23, -2], [-14, 11, -23], [14, 36, 21], ({ loft }) => {
    loft(BODY_PROFILE, -20, 16, shadeGoosePlumage);
    torsoToNeck1Plug.draw(loft, FEATHER_GREY);
  });

  // 2. Lower S-Neck (`neck_1`): Rising Graceful Goose Neck
  add('neck_1', 'torso', [0, 28, 16], [-7, 22, 11], [7, 45, 25], ({ point, loft }) => {
    loft(BODY_PROFILE, 16, 20, shadeGoosePlumage);
    neck1ToTorsoPlug.draw(loft, FEATHER_GREY);
    neck1ToNeck2Plug.draw(loft, FEATHER_GREY);
    fillTaperedTube(point, 0, 28, 16, 0, 41, 20, 5.2, 4.0, (x, y, z) =>
      z > 18 ? FEATHER_WHITE(x, y, z) : FEATHER_SLATE(x, y, z),
    );
  });

  // 3. Upper S-Neck (`neck_2`): Slender Arching Goose Neck
  add('neck_2', 'neck_1', [0, 41, 20], [-6, 37, 15], [6, 61, 30], ({ point, loft }) => {
    loft(BODY_PROFILE, 20, 25, shadeGoosePlumage);
    neck2ToNeck1Plug.draw(loft, FEATHER_GREY);
    neck2ToHeadPlug.draw(loft, FEATHER_SLATE);
    fillTaperedTube(point, 0, 41, 20, 0, 58, 25, 4.0, 3.8, (x, y, z) =>
      z > 23 ? FEATHER_WHITE(x, y, z) : FEATHER_SLATE(x, y, z),
    );
  });

  // 4. Head: Rounded Slate-Grey Crown, White Cheeks, Ringed Eyes & Clean Orange Upper Goose Bill
  sculptMatBone(builder, 'head', 'neck_2', [0, 59, 25], [-6, 54, 20], [6, 65, 39], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 25, 30, shadeGoosePlumage);
    headToNeck2Plug.draw(loft, FEATHER_SLATE);
    // 6-connected solid occipital collar overlapping neck_2 top across LOD0/LOD1 (semantic feather)
    fillTaperedTube((x, y, z, col) => point(x, y, z, col, 'feather'), 0, 55.5, 23.5, 0, 59.0, 25.5, 3.6, 3.8, (x, y, z) =>
      z > 24 ? FEATHER_WHITE(x, y, z) : FEATHER_SLATE(x, y, z),
    );

    // Clean broad flat-tapered orange farm goose upper bill (no pink snout block)
    for (let z = 30; z <= 38; z += 1) {
      const t = (z - 30) / 8;
      const halfW = t < 0.65 ? 3 : 2;
      const yTop = z <= 32 ? 60 : z <= 35 ? 59 : 58;
      for (let x = -halfW; x <= halfW; x += 1) {
        if (z === 38 && Math.abs(x) === 2) continue;
        for (let y = 58; y <= yTop; y += 1) {
          const isNail = z === 38 && Math.abs(x) <= 1;
          point(x, y, z, isNail ? BILL_NAIL(x, y, z) : BILL_ORANGE_PINK(x, y, z));
        }
      }
    }

    // Characteristic warm orange basal bill knob of farm geese
    for (let dx = -1; dx <= 1; dx += 1) {
      point(dx, 61, 30, BILL_ORANGE_PINK(dx, 61, 30));
      point(dx, 60, 29, BILL_ORANGE_PINK(dx, 60, 29));
    }

    // Strictly enclosed interior throat bulkhead (z = 26..27) + interior-only vaulted palate (z = 29..30)
    for (let z = 26; z <= 27; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 55; y <= 59; y += 1) point(x, y, z, oralThroat);
        point(x, 54, z, FEATHER_WHITE(x, 54, z));
        point(x, 60, z, FEATHER_SLATE(x, 60, z));
      }
      for (const sx of [-3, 3]) {
        for (let y = 55; y <= 59; y += 1) point(sx, y, z, y >= 59 ? FEATHER_SLATE(sx, y, z) : FEATHER_WHITE(sx, y, z));
      }
    }
    for (let z = 29; z <= 30; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 60 : 58;
        for (let y = 54; y < roofY; y += 1) clear(x, y, z);
        point(
          x,
          roofY,
          z,
          ax === 0
            ? oralPalate
            : ax === 1
              ? BILL_ORANGE_PINK(x, roofY, z)
              : (z === 29 ? FEATHER_WHITE(x, roofY, z) : BILL_ORANGE_PINK(x, roofY, z)),
        );
      }
      point(0, 61, z, BILL_ORANGE_PINK(0, 61, z));
    }

    // Option B recessed dark goose eyes at |x| = 3 with flush grey head-plumage rim (zero protruding orange brow block)
    for (const sx of [-1, 1]) {
      for (let ey = 59; ey <= 60; ey += 1) {
        for (let ez = 27; ez <= 28; ez += 1) {
          clear(sx * 5, ey, ez);
          clear(sx * 4, ey, ez);
          point(sx * 2, ey, ez, 0x0f172a);
          const isGlint = ey === 60 && ez === 28;
          const col = isGlint ? 0xffffff : EYE_DARK;
          point(sx * 3, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 27; ez <= 28; ez += 1) {
        clear(sx * 5, 61, ez);
        clear(sx * 5, 62, ez);
        point(sx * 3, 61, ez, FEATHER_SLATE(sx * 3, 61, ez), 'eyelid_skin');
        point(sx * 4, 61, ez, FEATHER_SLATE(sx * 4, 61, ez), 'eyelid_skin');
        point(sx * 4, 58, ez, FEATHER_WHITE(sx * 4, 58, ez), 'eyelid_skin');
      }
    }
  });

  // 5. Jaw: Articulated Lower Honking & Grazing Orange Goose Bill (no pink condyle)
  add('jaw', 'head', [0, 57, 26], [-3, 52, 26], [3, 58, 38], ({ point }) => {
    for (let z = 26; z <= 28; z += 1) {
      for (let x = -1; x <= 1; x += 1) {
        for (let y = 56; y <= 57; y += 1) point(x, y, z, FEATHER_WHITE(x, y, z));
      }
    }
    // Interior-only tongue at skull/bill base (z = 29..30), capped below & sides by natural chin/bill
    for (let z = 29; z <= 30; z += 1) {
      point(0, 55, z, FEATHER_WHITE(0, 55, z));
      point(0, 56, z, oralTongue);
      for (const sx of [-1, 1]) point(sx, 56, z, z === 29 ? FEATHER_WHITE(sx, 56, z) : BILL_SHADOW(sx, 56, z));
      for (const sx of [-2, 2]) {
        for (let y = 56; y <= 58; y += 1) {
          point(sx, y, z, z === 29 ? FEATHER_WHITE(sx, y, z) : BILL_ORANGE_PINK(sx, y, z));
        }
      }
    }
    for (let z = 31; z <= 37; z += 1) {
      const t = (z - 28) / 9;
      const halfW = t < 0.65 ? 2 : 1;
      const yBot = z <= 31 ? 56 : 57;
      for (let x = -halfW; x <= halfW; x += 1) {
        for (let y = yBot; y <= 57; y += 1) {
          const col = y === yBot ? BILL_SHADOW(x, y, z) : BILL_ORANGE_PINK(x, y, z);
          point(x, y, z, col);
        }
      }
    }
  });

  // 6. Snow-White Fanned Plume Tail (`tail`)
  add('tail', 'torso', [0, 24, -19], [-8, 20, -34], [8, 34, -14], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FEATHER_WHITE);
    const plumes = [
      [0, 31, -32, 2.8, 1.4],
      [-3, 29, -30, 2.4, 1.2],
      [3, 29, -30, 2.4, 1.2],
      [-5, 27, -27, 2.0, 1.0],
      [5, 27, -27, 2.0, 1.0],
    ];
    for (const [tx, ty, tz, r0, r1] of plumes) {
      fillTaperedTube(point, tx * 0.35, 24, -19, tx, ty, tz, r0, r1, (x, y, z, t) =>
        t > 0.25 ? FEATHER_WHITE(x, y, z) : FEATHER_CREAM(x, y, z),
      );
    }
  });

  // 7. Strict 4-Segment Solid Folded Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  // Layered slate-grey coverts with crisp white-edged feather bars hugging the boat-shaped torso.
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xPad = (a, b) => (sx < 0 ? [-b, -a] : [a, b]);

    const [sx0, sx1] = xPad(8, 16);
    add(`wing_${sideName}_shoulder`, 'torso', [sx * 11, 25, 7], [sx0, 18, -2], [sx1, 33, 13], ({ point }) => {
      for (let z = -1; z <= 11; z += 1) {
        const t = (11 - z) / 12;
        const [, rx] = BODY_PROFILE(z);
        const yBot = Math.round(21.0 - t * 1.4);
        const yTop = Math.round(29.0 + Math.sin(t * Math.PI) * 1.8);
        for (let y = yBot; y <= yTop; y += 1) {
          const bulge = Math.max(0, 1.6 - Math.abs(y - 25) * 0.24);
          const xOut = Math.round(rx + 0.5 + bulge);
          const isBar = (z + 2) % 4 === 0 && y > yBot + 1 && y < yTop;
          for (let d = 0; d <= 2; d += 1) {
            const px = sx * (xOut - d);
            const col = isBar
              ? FEATHER_WHITE(px, y, z)
              : y <= yBot + 1
                ? FEATHER_CREAM(px, y, z)
                : FEATHER_GREY(px, y, z);
            point(px, y, z, col);
          }
        }
      }
    });

    const [ix0, ix1] = xPad(8, 16);
    add(`wing_${sideName}_inner`, `wing_${sideName}_shoulder`, [sx * 12, 25, 0], [ix0, 18, -10], [ix1, 33, 3], ({ point }) => {
      for (let z = -9; z <= 1; z += 1) {
        const t = (1 - z) / 10;
        const [, rx] = BODY_PROFILE(z);
        const yBot = Math.round(20.0 + t * 0.8);
        const yTop = Math.round(30.4 - t * 1.2);
        for (let y = yBot; y <= yTop; y += 1) {
          const bulge = Math.max(0, 1.6 - Math.abs(y - 25) * 0.22);
          const xOut = Math.round(rx + 0.7 + bulge);
          const isBar = (z === -2 || z === -6) && y > yBot + 1;
          for (let d = 0; d <= 2; d += 1) {
            const px = sx * (xOut - d);
            const col = isBar
              ? FEATHER_WHITE(px, y, z)
              : y <= yBot + 1
                ? FEATHER_CREAM(px, y, z)
                : y >= yTop - 1
                  ? FEATHER_SLATE(px, y, z)
                  : FEATHER_GREY(px, y, z);
            point(px, y, z, col);
          }
        }
      }
    });

    const [wx0, wx1] = xPad(6, 15);
    add(`wing_${sideName}_wrist`, `wing_${sideName}_inner`, [sx * 11, 25, -8], [wx0, 18, -18], [wx1, 32, -5], ({ point }) => {
      for (let z = -17; z <= -7; z += 1) {
        const t = (-7 - z) / 10;
        const [, rx] = BODY_PROFILE(z);
        const yBot = Math.round(21.0 + t * 1.8);
        const yTop = Math.round(29.2 - t * 2.0);
        const xOut = Math.round(rx + 0.9 - t * 0.4);
        for (let y = yBot; y <= yTop; y += 1) {
          for (let d = 0; d <= 2; d += 1) {
            const px = sx * (xOut - d);
            const col = y === yBot
              ? FEATHER_WHITE(px, y, z)
              : z <= -13
                ? FEATHER_CHARCOAL(px, y, z)
                : FEATHER_SLATE(px, y, z);
            point(px, y, z, col);
          }
        }
      }
    });

    const [tx0, tx1] = xPad(3, 12);
    add(`wing_${sideName}_tip`, `wing_${sideName}_wrist`, [sx * 8, 25, -16], [tx0, 20, -25], [tx1, 30, -13], ({ point }) => {
      fillTaperedTube(point, sx * 8.2, 25.0, -15.2, sx * 4.4, 25.6, -23.5, 2.3, 1.1, (x, y, z) =>
        FEATHER_CHARCOAL(x, y, z),
      );
    });
  }

  // 8. Sturdy Waterfowl Legs & Orange Webbed Feet (`leg_{L,R}_upper -> lower -> foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 6;
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 15, -2],
      [lx - 4, 8, -6],
      [lx + 4, 18, 3],
      ({ point }) => {
        fillTaperedTube(point, lx, 16, -2, lx, 9, -3, 3.0, 1.7, (x, y, z, t) =>
          t < 0.65 ? FEATHER_WHITE(x, y, z) : LEG_ORANGE(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 9, -3],
      [lx - 3, 1, -6],
      [lx + 3, 11, 2],
      ({ point }) => {
        fillTaperedTube(point, lx, 9, -3, lx, 2, -1, 1.5, 1.3, (x, y, z) =>
          LEG_ORANGE(x, y, z),
        );
      },
    );

    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, -1],
      [lx - 6, 0, -5],
      [lx + 6, 3, 11],
      ({ point }) => {
        fillWebbedGooseFoot(point, lx, -1);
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
  min: Object.freeze({ x: -0.2, y: 0, z: -0.4 }),
  max: Object.freeze({ x: 0.2, y: 0.72, z: 0.43 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.18, y: 0, z: -0.34 }),
      max: Object.freeze({ x: 0.18, y: 0.7, z: 0.4 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.5 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, 0.077, -0.143]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 95000,
  maxDrawCalls: 24,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c8_rnch_white_plume_grey_goose',
  kind: 'creature_portrait',
  coatHex: 0x8a919b,
  eyeHex: 0xe8864a,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'avian',
  sizeTier: 'medium_bird',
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
    name: '白羽大灰鹅',
    nameEn: 'White-Plumed Farm Goose',
    lore: '喜啄嫩黑麦草并在饮水槽旁梳理胸绒，每三日可拾取保暖鹅绒，见生人靠近便伸颈高鸣。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'ranch', 'goose', 'waterfowl', 'avian', 'livestock'],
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
  name: '白羽大灰鹅',
  nameEn: 'White-Plumed Farm Goose',
  lore: '喜啄嫩黑麦草并在饮水槽旁梳理胸绒，每三日可拾取保暖鹅绒，见生人靠近便伸颈高鸣。',
  category: 'fauna',
  subCategory: 'waterfowl_livestock',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'ranch',
    'goose',
    'waterfowl',
    'avian',
    'livestock',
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


function _i6w13RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w13WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w13RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
