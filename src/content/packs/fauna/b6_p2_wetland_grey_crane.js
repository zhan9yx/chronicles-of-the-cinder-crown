/**
 * @file src/content/packs/fauna/b6_p2_wetland_grey_crane.js
 * Session 5 Phase 2 - Wave P2F12 Seat neon03:
 * `c5_fau_wetland_grey_crane` (packId: `pack_c2_fauna_natural_wildlife`)
 * 湿地灰鹤 / Wetland Grey Crane.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Tall, graceful wading crane lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across the rounded silver-grey thorax,
 *   slender 2-segment S-curved crane neck (`neck_1 -> neck_2 -> head`),
 *   crimson-crowned head with white cheek stripe and black throat band,
 *   and long dagger beak.
 * - Strict 4-segment folding avian wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with silver-grey coverts and jet-black slotted primary feathers, plus a
 *   cascading black-plumed tertial tail bustle (`tail`).
 * - Sharp dagger beak oral cavity carved via `oralSculpt` with articulated `jaw`
 *   hinge for trumpeting calls and fish-pecking (`oral: mouth.meta`).
 * - Slender 3-segment wading legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
 *   with splayed 3-front + 1-hind wading toes strictly grounded at `y = 0`
 *   (`groundOffsetY = 0`) and bipedal `motionFit` (`preset: 'avian'`, L/R
 *   contacts + `muzzle` beak anchor).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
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
      lashHex: "#221b18",
      eyelidHex: "#4e3f32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b638",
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
        -0.048,
        0.012,
        0.048
      ],
      "max": [
        -0.036,
        0.036,
        0.072
      ]
    },
    "center": [
      -0.042,
      0.024,
      0.06
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#d8a824",
    "eyelidHex": "#9c2824",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0.012,
        0.048
      ],
      "max": [
        0.06,
        0.036,
        0.072
      ]
    },
    "center": [
      0.054,
      0.024,
      0.06
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "Round",
    "irisHex": "#d8a824",
    "eyelidHex": "#9c2824",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


export const ASSET_ID = 'c5_fau_wetland_grey_crane';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE = 0.012; // 1.2cm per voxel (~1.34m tall, ~1.44m full wingspan)

/* ============================================================================
 * 1. Coherent Wetland Grey Crane Plumage & Anatomy Palettes
 * ========================================================================== */

const FEATHER_SILVER = paint('fur', 0xa8b0ba);
const FEATHER_LIGHT = paint('fur', 0xc6cdd6);
const FEATHER_SLATE = paint('fur', 0x767f8c);
const FEATHER_DARK = paint('fur', 0x3b414a);
const FEATHER_BLACK = paint('fur', 0x1e2126);
const FEATHER_WHITE = paint('fur', 0xf0f2f4);
const CROWN_CRIMSON = 0xc82b24;
const BEAK_OLIVE = paint('ashlar', 0xb6a472);
const BEAK_TIP = paint('ashlar', 0x8d8258);
const LEG_SLATE = paint('ashlar', 0x2c3038);
const CLAW_DARK = paint('ashlar', 0x181a1f);
const EYE_RED_GOLD = 0xdc4a1e;
const EYE_PUPIL = 0x141210;

const ORAL_GUM = 0xa86066;
const ORAL_PALATE = 0xbe7278;
const ORAL_TONGUE = 0xd28086;

/* ============================================================================
 * 2. Avian Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.48,
  sway: 0.042,
  lateral: 0.022,
  counter: 0.064,
  tailLag: 0.38,
  crestLag: 0.25,
  breathHz: 0.48,
  breath: 0.013,
  curiosity: 0.3,
  windup: 0.3,
  strike: 0.14,
  recovery: 0.36,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'prowl',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'special',
  'roar',
  'hit_flinch',
  'sleep',
  'death',
]);

// Bipedal wading feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.012 = -0.024m)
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
      at: Object.freeze([0, Number((-1.8 * VOXEL_SIZE).toFixed(5)), Number((19 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Crane Axial Profile (Bustle -> Thorax -> S-Neck -> Dagger Beak)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-24, 57.5, 4.5, 4.5],
  [-16, 59.5, 9.0, 8.2],
  [-4, 59.0, 10.5, 9.8],
  [8, 58.5, 9.8, 9.4],
  [15, 62.5, 6.0, 6.0],
  [18, 72.0, 3.6, 3.8],
  [20, 85.0, 3.2, 3.4],
  [22, 97.5, 3.0, 3.2],
  [25, 105.0, 3.6, 3.8],
  [28, 106.5, 4.2, 4.2],
  [31, 105.2, 2.4, 2.4],
  [37, 104.6, 1.4, 1.5],
  [44, 104.2, 0.7, 0.8],
]);

const MOUTH_LIP = (z) => 104.4 - Math.max(0, (z - 29) * 0.025);

function shadeCranePlumage(x, y, z, v, u) {
  // Long olive-ochre dagger beak
  if (z >= 31) {
    return z >= 40 ? BEAK_TIP(x, y, z) : BEAK_OLIVE(x, y, z);
  }
  // Head & iconic crane markings (z = 24..31, y >= 100)
  if (z >= 24 && y >= 100) {
    // Crimson bare crown patch on top of head
    if (y >= 109 && z >= 25 && z <= 29 && Math.abs(x) <= 2) return CROWN_CRIMSON;
    // White cheek stripe sweeping backward from eye
    if (Math.abs(x) >= 2 && y >= 102 && y <= 107 && z <= 28) return FEATHER_WHITE(x, y, z);
    // Jet-black forehead, lore, and throat
    if (z >= 28 || v < -0.15) return FEATHER_BLACK(x, y, z);
    return FEATHER_DARK(x, y, z);
  }
  // Slender S-neck black foreneck & white lateral neck stripes (z = 16..24)
  if (z >= 16) {
    if (Math.abs(u) > 0.55 && y >= 72) return FEATHER_WHITE(x, y, z);
    if (v < 0.05) return FEATHER_BLACK(x, y, z);
    return FEATHER_SLATE(x, y, z);
  }
  // Torso silver-grey plumage with darker dorsal mantle and pale breast
  const featherWave = Math.sin(x * 0.55 + z * 0.35);
  if (z <= -14) return FEATHER_DARK(x, y, z);
  if (v < -0.25) return FEATHER_LIGHT(x, y, z);
  if (v > 0.35 && featherWave > 0.25) return FEATHER_SLATE(x, y, z);
  return FEATHER_SILVER(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (S-Neck Tube, 4-Segment Feathered Wings, Wading Legs)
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

function fillWingPanel(point, sx, x0, x1, cfg) {
  const {
    yStart,
    yEnd,
    zLeadStart,
    zLeadEnd,
    chordStart,
    chordEnd,
    arch = 1.6,
    drop = 2.2,
    thickMax = 3,
    isPrimaryTip = false,
  } = cfg;
  const xMin = Math.min(x0, x1);
  const xMax = Math.max(x0, x1);
  const span = Math.max(1, xMax - xMin);

  // Leading-edge airfoil spar sweep for continuous cambered wing ridge
  __w16cSweep(point, [
    [x0, yStart, zLeadStart - 0.6, Math.max(0.95, thickMax * 0.46)],
    [(x0 + x1) * 0.5, (yStart + yEnd) * 0.5 + arch * 0.35, (zLeadStart + zLeadEnd) * 0.5 - 0.5, Math.max(0.9, thickMax * 0.44)],
    [x1, yEnd, zLeadEnd - 0.6, Math.max(0.85, thickMax * 0.4)],
  ], (px, py, pz) => (isPrimaryTip ? FEATHER_DARK(px, py, pz) : FEATHER_SILVER(px, py, pz)));

  if (isPrimaryTip) {
    // Solid outer wrist-to-primary black covert base sealing cleanly to wing_*_wrist
    const baseEnd = Math.round(x0 + (x1 - x0) * 0.34);
    const bMin = Math.min(x0, baseEnd);
    const bMax = Math.max(x0, baseEnd);
    const bSpan = Math.max(1, bMax - bMin);
    for (let x = bMin; x <= bMax; x += 1) {
      const bt = sx > 0 ? (x - bMin) / bSpan : (bMax - x) / bSpan;
      const chord = Math.round(chordStart * (1 - bt * 0.25));
      const leadZ = Math.round(zLeadStart + (zLeadEnd - zLeadStart) * bt * 0.34);
      const yTop = yStart + (yEnd - yStart) * bt * 0.34;
      for (let cz = 0; cz <= chord; cz += 1) {
        const z = leadZ - cz;
        const zt = cz / Math.max(1, chord);
        const camY = Math.round(yTop + Math.sin(zt * Math.PI) * arch - zt * drop);
        const thick = zt < 0.35 ? 2 : 1;
        for (let dy = 0; dy < thick; dy += 1) {
          const py = camY - dy;
          point(x, py, z, zt < 0.22 && dy === 0 ? FEATHER_DARK(x, py, z) : FEATHER_BLACK(x, py, z));
        }
      }
    }
    // Five graceful cambered, slotted jet-black primary flight feather fingers
    const fingers = [
      [[x0, yStart - 0.4, zLeadStart - 1.2, 1.35], [sx * 53, yStart - 2.2, zLeadStart - 2.6, 1.08], [sx * 60, yEnd - 0.6, zLeadEnd - 1.4, 0.78]],
      [[x0, yStart - 0.8, zLeadStart - 3.6, 1.32], [sx * 52, yStart - 2.8, zLeadStart - 5.8, 1.05], [sx * 59, yEnd - 1.5, zLeadEnd - 5.0, 0.76]],
      [[x0, yStart - 1.3, zLeadStart - 6.0, 1.28], [sx * 51, yStart - 3.5, zLeadStart - 8.6, 1.0], [sx * 57, yEnd - 2.4, zLeadEnd - 8.4, 0.74]],
      [[x0, yStart - 1.8, zLeadStart - 8.4, 1.22], [sx * 49.5, yStart - 4.1, zLeadStart - 11.2, 0.94], [sx * 54.5, yEnd - 3.2, zLeadEnd - 11.0, 0.72]],
      [[x0, yStart - 2.2, zLeadStart - 10.6, 1.15], [sx * 48, yStart - 4.5, zLeadStart - 13.2, 0.88], [sx * 51.5, yEnd - 3.6, zLeadEnd - 13.0, 0.68]],
    ];
    for (const nodes of fingers) {
      __w16cSweep(point, nodes, FEATHER_BLACK);
    }
    return;
  }

  for (let x = xMin; x <= xMax; x += 1) {
    const t = sx > 0 ? (x - xMin) / span : (xMax - x) / span;
    const chord = Math.round(chordStart + (chordEnd - chordStart) * t);
    const yBase = yStart + (yEnd - yStart) * t + Math.sin(t * Math.PI) * (arch * 0.25);
    const leadZ = Math.round(zLeadStart + (zLeadEnd - zLeadStart) * t);
    const featherWave = Math.sin(Math.abs(x) * 1.15);

    for (let cz = 0; cz <= chord; cz += 1) {
      const z = leadZ - cz;
      const zt = cz / Math.max(1, chord);
      // Slight trailing-edge scalloping for layered secondary flight feathers
      if (zt > 0.92 && featherWave < -0.35) continue;
      // Arched airfoil camber rising cleanly over coverts and sloping gently down to trailing edge
      const camY = Math.round(yBase + Math.sin(zt * Math.PI) * arch - zt * drop);
      const thick = zt < 0.26 ? thickMax : zt < 0.52 ? Math.max(2, thickMax - 1) : 1;
      for (let dy = 0; dy < thick; dy += 1) {
        const py = camY - dy;
        let col;
        if (zt > 0.64) {
          col = (dy === 0 && featherWave > 0.35 && zt < 0.82) ? FEATHER_DARK(x, py, z) : FEATHER_BLACK(x, py, z);
        } else if (zt > 0.38) {
          col = (Math.abs(x) % 2 === 0 && zt > 0.52) ? FEATHER_DARK(x, py, z) : FEATHER_SLATE(x, py, z);
        } else if (dy === 0 && zt > 0.08 && zt < 0.28) {
          col = FEATHER_LIGHT(x, py, z);
        } else {
          col = dy === 0 ? FEATHER_SILVER(x, py, z) : FEATHER_LIGHT(x, py, z);
        }
        point(x, py, z, col);
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Wetland Grey Crane Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 104.0, 29],
    lip: MOUTH_LIP,
    tip: 43,
    skin: shadeCranePlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeck1Plug = loftSocketPlug(BODY_PROFILE, 15, 1, 0.24, 2);
  const neck1ToTorsoPlug = loftSocketPlug(BODY_PROFILE, 15, -1, 0.24, 2);
  const neck1ToNeck2Plug = loftSocketPlug(BODY_PROFILE, 20, 1, 0.24, 2);
  const neck2ToNeck1Plug = loftSocketPlug(BODY_PROFILE, 20, -1, 0.24, 2);
  const neck2ToHeadPlug = loftSocketPlug(BODY_PROFILE, 25, 1, 0.24, 2);
  const headToNeck2Plug = loftSocketPlug(BODY_PROFILE, 25, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -21, 1, 0.24, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isAir =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'fly_glide' ||
        clip === 'takeoff';
      const isDance =
        clip === 'special' ||
        clip === 'attack' ||
        clip === 'attack_wing_gust' ||
        clip === 'roar';
      const isGraze = clip === 'graze' || clip === 'attack_bite';

      // 4-segment wing folding on ground vs majestic wingbeats in flight & courtship dance
      if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        if (isAir) {
          const flap = clip === 'fly_glide' ? 0.08 * Math.sin(t * 1.4) : 0.48 * Math.sin(t * 5.8);
          if (n.name.endsWith('_shoulder')) {
            n.rotation.z += s * flap;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.z += s * flap * 0.55;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.z += s * (flap * 0.45 - 0.08);
          } else if (n.name.endsWith('_tip')) {
            n.rotation.z += s * flap * 0.3;
          }
        } else if (isDance) {
          const wave = 0.36 * Math.sin(t * 6.5);
          if (n.name.endsWith('_shoulder')) {
            n.rotation.z += s * (0.28 + wave);
            n.rotation.y -= s * 0.22;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.z -= s * (0.18 - wave * 0.3);
          }
        } else {
          // Neatly folded resting crane wings tucked against flanks
          if (n.name.endsWith('_shoulder')) {
            n.rotation.y -= s * 1.18;
            n.rotation.z -= s * 0.55;
          } else if (n.name.endsWith('_inner')) {
            n.rotation.y += s * 0.32;
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.y -= s * 0.48;
            n.rotation.z -= s * 0.14;
          } else if (n.name.endsWith('_tip')) {
            n.rotation.y -= s * 0.18;
          }
        }
      } else if (n.name === 'neck_1') {
        if (isGraze) {
          n.rotation.x += 0.68 + 0.1 * Math.sin(t * 3.2);
        } else if (isAir) {
          // Cranes fly with neck outstretched straight forward
          n.rotation.x += 0.62;
        } else if (isDance) {
          n.rotation.x -= 0.18 + 0.12 * Math.sin(t * 5.0);
        }
      } else if (n.name === 'neck_2') {
        if (isGraze) {
          n.rotation.x += 0.52 + 0.12 * Math.sin(t * 4.2);
        } else if (isAir) {
          n.rotation.x += 0.18;
        } else if (isDance) {
          n.rotation.x -= 0.22;
        }
      } else if (n.name === 'jaw' && (isDance || isGraze)) {
        n.rotation.x += 0.24 * (0.5 + 0.5 * Math.sin(t * 6.0));
      }
    },
  });

  _i6w13WrapRigMaterials(builder, 'feather', (bn, p) => {
    const isRedSoft = p.r > p.g + 55 && p.r > p.b + 55 && p.sat > 0.4;
    if (/beak|bill|jaw/i.test(bn)) return 'plaster';
    if (/leg|foot|tars|shank|toe/i.test(bn)) return p.lum < 32 ? 'plaster' : 'scale';
    if (/head/i.test(bn) && isRedSoft) return 'skin_living';
    return 'feather';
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

  // 1. Torso: Rounded Silver-Grey Crane Thorax & Prominent Breast
  add('torso', 'root', [0, 59, -2], [-13, 47, -25], [13, 72, 20], ({ loft }) => {
    loft(BODY_PROFILE, -22, 15, shadeCranePlumage);
    torsoToNeck1Plug.draw(loft, FEATHER_SILVER);
  });

  // 2. Lower S-Neck (`neck_1`): Rising Graceful Crane Neck with Black Foreneck
  add('neck_1', 'torso', [0, 62, 15], [-6, 56, 10], [6, 89, 24], ({ point, loft }) => {
    loft(BODY_PROFILE, 15, 20, shadeCranePlumage);
    neck1ToTorsoPlug.draw(loft, FEATHER_SILVER);
    neck1ToNeck2Plug.draw(loft, FEATHER_SLATE);
    // Smooth continuous S-curve reinforcement
    fillTaperedTube(point, 0, 62, 15, 0, 85, 20, 4.4, 3.2, (x, y, z) => {
      if (Math.abs(x) >= 2 && y >= 72) return FEATHER_WHITE(x, y, z);
      if (z >= 18) return FEATHER_BLACK(x, y, z);
      return FEATHER_SLATE(x, y, z);
    });
  });

  // 3. Upper S-Neck (`neck_2`): Slender Arching Crane Neck with White Side Stripes
  add('neck_2', 'neck_1', [0, 85, 20], [-5, 81, 16], [5, 108, 29], ({ point, loft }) => {
    loft(BODY_PROFILE, 20, 25, shadeCranePlumage);
    neck2ToNeck1Plug.draw(loft, FEATHER_SLATE);
    neck2ToHeadPlug.draw(loft, FEATHER_DARK);
    fillTaperedTube(point, 0, 85, 20, 0, 104, 25, 3.2, 3.0, (x, y, z) => {
      if (Math.abs(x) >= 2) return FEATHER_WHITE(x, y, z);
      if (z >= 23) return FEATHER_BLACK(x, y, z);
      return FEATHER_DARK(x, y, z);
    });
  });

  // 4. Head: Crimson Crown Patch, White Cheeks, Golden-Red Eyes & Upper Dagger Beak
  addEye('head', 'neck_2', [0, 105, 25], [-6, 100, 21], [6, 112, 45], ({ point, loft }, setMat, clearMat) => {
    loft(BODY_PROFILE, 25, 44, mouth.upper);
    headToNeck2Plug.draw(loft, FEATHER_DARK);
    // 6-connected solid occipital collar overlapping neck_2 top across LOD0/LOD1 (semantic feather)
    fillTaperedTube((x, y, z, col) => setMat(x, y, z, col, 'feather'), 0, 101.5, 23.5, 0, 105.5, 25.5, 2.9, 3.1, (x, y, z) =>
      Math.abs(x) >= 2 ? FEATHER_WHITE(x, y, z) : FEATHER_DARK(x, y, z),
    );

    // Strictly enclosed internal throat bulkhead (z=29..30) behind closed mouth, wrapped by dark neck/head plumage
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 102; y <= 106; y++) {
          point(x, y, z, mouth.meta.throat);
        }
      }
    }
    for (let z = 28; z <= 30; z++) {
      for (let x = -3; x <= 3; x++) {
        point(x, 101, z, FEATHER_DARK(x, 101, z));
        point(x, 107, z, FEATHER_DARK(x, 107, z));
      }
      for (let y = 101; y <= 107; y++) {
        point(-3, y, z, FEATHER_DARK(-3, y, z));
        point(3, y, z, FEATHER_DARK(3, y, z));
      }
    }
    // Strictly interior upper palate vault inside dagger beak (fully enclosed by olive beak shell)
    for (let z = 36; z <= 40; z++) {
      clearMat(0, 104, z);
      point(0, 105, z, ORAL_PALATE);
      point(0, 106, z, BEAK_OLIVE);
      point(-1, 105, z, BEAK_OLIVE);
      point(1, 105, z, BEAK_OLIVE);
    }
    // Wave-16C: Crisp swept upper dagger beak culmen ridge
    __w16cSweep(point, [
      [0, 106.2, 29, 1.65],
      [0, 105.6, 36, 1.15],
      [0, 105.1, 41, 0.72],
      [0, 104.7, 44.2, 0.42],
    ], (x, y, z) => (z >= 40 ? BEAK_TIP(x, y, z) : BEAK_OLIVE(x, y, z)));
    // Seal front beak tip (z=41..44) in solid olive beak so zero palate/gum peeks out
    for (let z = 41; z <= 44; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 104; y <= 105; y++) {
          if (Math.abs(x) <= (z >= 43 ? 0 : 1)) point(x, y, z, BEAK_OLIVE);
        }
      }
    }

    // Expressive crimson-gold crane eyes (semantic eyelid + cornea)
    for (const sx of [-1, 1]) {
      for (let x = Math.min(sx * 3, sx * 4); x <= Math.max(sx * 3, sx * 4); x++) {
        for (let y = 105; y <= 108; y++) {
          for (let z = 28; z <= 31; z++) {
            const isCore = y >= 106 && y <= 107 && z >= 29 && z <= 30;
            if (isCore) {
              const col = (y === 107 && z === 30 && Math.abs(x) === 4) ? EYE_PUPIL : EYE_RED_GOLD;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 108 || y === 105 || z === 28 || z === 31) {
              setMat(x, y, z, FEATHER_DARK, 'eyelid_skin');
            }
          }
        }
      }
    }
  });

  // 5. Jaw: Articulated Lower Mandible of Dagger Beak
  addEye('jaw', 'head', [0, 104, 29], [-4, 100, 28], [4, 106, 44], ({ point, loft }, _setMat, clearMat) => {
    loft(BODY_PROFILE, 29, 43, mouth.lower);
    // Wave-16C: Clean tapered olive lower dagger mandible aligned flush with upper beak
    __w16cSweep(point, [
      [0, 103.5, 29, 1.55],
      [0, 103.6, 35, 1.15],
      [0, 104.0, 40, 0.8],
      [0, 104.3, 43.5, 0.45],
    ], BEAK_OLIVE);
  });

  // 6. Tail Bustle (`tail`): Cascading Black-Plumed Tertial Tail Feathers
  add('tail', 'torso', [0, 58, -21], [-9, 42, -36], [9, 66, -15], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FEATHER_DARK);
    // Wave-16C: Cambered black tertial plumes curving down from tail bustle
    for (const sx of [-1, 1]) {
      __w16cSweep(point, [
        [sx * 4.2, 57, -20, 2.0],
        [sx * 5.8, 52, -26, 1.75],
        [sx * 4.8, 45, -31, 1.25],
      ], FEATHER_DARK);
    }
    for (const [ox, oy, oz, r0, r1] of [
      [0, 54, -33, 3.8, 2.0],
      [-3, 49, -31, 3.2, 1.8],
      [3, 49, -31, 3.2, 1.8],
      [-5, 46, -28, 2.6, 1.5],
      [5, 46, -28, 2.6, 1.5],
    ]) {
      fillTaperedTube(point, ox * 0.4, 58, -21, ox, oy, oz, r0, r1, (x, y, z, t) =>
        t > 0.35 ? FEATHER_BLACK(x, y, z) : FEATHER_DARK(x, y, z),
      );
    }
  });

  // 7. Strict 4-Segment Folding Wings (`wing_{L,R}_shoulder -> inner -> wrist -> tip`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = sx * 10;
    const inX = sx * 15;
    const wrX = sx * 29;
    const tpX = sx * 44;
    const endX = sx * 60;

    // 7a. Shoulder covert cap (arched muscular root joining torso cleanly)
    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [shX, 62, 6],
      [Math.min(shX, inX) - 3, 55, -12],
      [Math.max(shX, inX) + 3, 72, 12],
      ({ point }) => {
        fillWingPanel(point, sx, shX, inX, {
          yStart: 62.5,
          yEnd: 64.5,
          zLeadStart: 7.0,
          zLeadEnd: 7.2,
          chordStart: 13.5,
          chordEnd: 16.0,
          arch: 1.8,
          drop: 1.8,
          thickMax: 3,
          isPrimaryTip: false,
        });
      },
    );

    // 7b. Inner wing (cambered secondary flight feathers & layered silver coverts)
    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [inX, 62, 5],
      [Math.min(inX, wrX) - 2, 55, -14],
      [Math.max(inX, wrX) + 2, 73, 12],
      ({ point }) => {
        fillWingPanel(point, sx, inX, wrX, {
          yStart: 64.5,
          yEnd: 66.2,
          zLeadStart: 7.2,
          zLeadEnd: 6.8,
          chordStart: 16.0,
          chordEnd: 16.5,
          arch: 2.2,
          drop: 2.5,
          thickMax: 3,
          isPrimaryTip: false,
        });
      },
    );

    // 7c. Wrist wing (arched carpal crest, swept leading edge & black inner primaries)
    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [wrX, 63, 6],
      [Math.min(wrX, tpX) - 2, 54, -16],
      [Math.max(wrX, tpX) + 2, 73, 11],
      ({ point }) => {
        fillWingPanel(point, sx, wrX, tpX, {
          yStart: 66.2,
          yEnd: 63.5,
          zLeadStart: 6.8,
          zLeadEnd: 4.5,
          chordStart: 16.5,
          chordEnd: 13.5,
          arch: 1.7,
          drop: 2.6,
          thickMax: 2,
          isPrimaryTip: false,
        });
      },
    );

    // 7d. Outer wingtip (tapered wrist collar + 5 slotted cambered black primary fingers)
    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [tpX, 63, 5],
      [Math.min(tpX, endX) - 2, 50, -18],
      [Math.max(tpX, endX) + 2, 70, 9],
      ({ point }) => {
        fillWingPanel(point, sx, tpX, endX, {
          yStart: 63.5,
          yEnd: 58.6,
          zLeadStart: 4.5,
          zLeadEnd: 0.2,
          chordStart: 13.5,
          chordEnd: 5.0,
          arch: 0.9,
          drop: 2.0,
          thickMax: 2,
          isPrimaryTip: true,
        });
      },
    );
  }

  // 8. Tall Slender Wading Legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 6;
    // 8a. Feathered upper thigh & tibiotarsus
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 49, -2],
      [lx - 4, 26, -8],
      [lx + 4, 53, 3],
      ({ point }) => {
        fillTaperedTube(point, lx, 50, -2, lx, 28, -5, 3.0, 1.35, (x, y, z, t) =>
          t < 0.42 ? FEATHER_SILVER(x, y, z) : LEG_SLATE(x, y, z),
        );
      },
    );

    // 8b. Long slender scaled tarsometatarsus
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 28, -5],
      [lx - 3, 1, -7],
      [lx + 3, 30, 1],
      ({ point }) => {
        fillTaperedTube(point, lx, 28, -5, lx, 2, -2, 1.35, 1.05, (x, y, z) =>
          LEG_SLATE(x, y, z),
        );
      },
    );

    // 8c. Splayed wading crane foot strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, -2],
      [lx - 5, 0, -7],
      [lx + 5, 3, 10],
      ({ point }) => {
        // Ankle pad
        for (let dx = -1; dx <= 1; dx += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            point(lx + dx, 0, -2 + dz, LEG_SLATE(lx + dx, 0, -2 + dz));
            point(lx + dx, 1, -2 + dz, LEG_SLATE(lx + dx, 1, -2 + dz));
          }
        }
        // Three long splayed wading front toes resting strictly at y = 0..1
        const toes = [
          [0, 9],
          [-3, 7],
          [3, 7],
        ];
        for (const [tx, tz] of toes) {
          const steps = 10;
          for (let i = 0; i <= steps; i += 1) {
            const t = i / steps;
            const px = Math.round(lx + tx * t);
            const pz = Math.round(-2 + (tz + 2) * t);
            const col = t > 0.85 ? CLAW_DARK(px, 0, pz) : LEG_SLATE(px, 0, pz);
            point(px, 0, pz, col);
            if (t < 0.75) point(px, 1, pz, LEG_SLATE(px, 1, pz));
          }
        }
        // Short rear hallux toe
        for (let z = -6; z <= -3; z += 1) {
          point(lx, 0, z, z === -6 ? CLAW_DARK(lx, 0, z) : LEG_SLATE(lx, 0, z));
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
  min: Object.freeze({ x: -0.74, y: 0, z: -0.44 }),
  max: Object.freeze({ x: 0.74, y: 1.36, z: 0.55 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.22, y: 0, z: -0.36 }),
      max: Object.freeze({ x: 0.22, y: 1.32, z: 0.48 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.8 * VOXEL_SIZE).toFixed(5)), Number((19 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, -0.1, -0.15]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 100000,
  maxDrawCalls: 24,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c5_fau_wetland_grey_crane',
  kind: 'creature_portrait',
  coatHex: 0xa8b0ba,
  eyeHex: 0xc82b24,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'avian',
  sizeTier: 'medium_bird',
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
    name: '湿地灰鹤',
    nameEn: 'Wetland Grey Crane',
    lore: '高挑优雅的大型涉禽，银灰羽翼缀墨黑飞羽尾蓬，顶生朱红冠斑配白颊黑喉，修长S形鹤颈与四段折翼能在浅滩漫步起舞。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'natural_wildlife', 'crane', 'avian', 'wetland', 'wading_bird'],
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.048, 0, 0.036]),
      max: Object.freeze([-0.024, 0.048, 0.084]),
    }),
    center: Object.freeze([-0.036, 0.024, 0.06]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'Round',
    irisHex: '#d8a824',
    eyelidHex: '#9c2824',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.036, 0, 0.036]),
      max: Object.freeze([0.06, 0.048, 0.084]),
    }),
    center: Object.freeze([0.048, 0.024, 0.06]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'Round',
    irisHex: '#d8a824',
    eyelidHex: '#9c2824',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '湿地灰鹤',
  nameEn: 'Wetland Grey Crane',
  lore: '高挑优雅的大型涉禽，银灰羽翼缀墨黑飞羽尾蓬，顶生朱红冠斑配白颊黑喉，修长S形鹤颈与四段折翼能在浅滩漫步起舞。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'natural_wildlife',
    'crane',
    'avian',
    'wetland',
    'wading_bird',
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }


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
