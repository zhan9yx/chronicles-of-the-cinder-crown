/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_sawclaw_reef_giantcrab.js
 * S5_PHASE2 Wave P2F38 Seat neon04:
 * `c11_mhb_mon_sawclaw_reef_giantcrab` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 锯螯礁巨蟹 / Saw-Claw Reef Bastion Giantcrab.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier coastal reef bastion giant crab lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) with a wide domed crimson-and-reefstone carapace encrusted
 *   with coastal coral outcrops, barnacles, and sea-teal algae.
 * - Twin tall stalked compound eyes and heavy chitinous mouthparts articulated via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed oral throat.
 * - Asymmetrical giant serrated saw-claws (`chela_L_arm -> chela_L_pincer` heavy bastion crusher;
 *   `chela_R_arm -> chela_R_pincer` elongated razor saw-slicer) lined with ivory-bone sawteeth.
 * - Four full pairs of jointed reef-crab walking legs (`leg_{1..4}_{L,R}_{upper,lower}`) resting
 *   strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`)
 *   and `motionFit` (`preset: 'plantigrade'`).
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
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2c852",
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
        -0.224,
        0.308,
        0.364
      ],
      "max": [
        -0.168,
        0.364,
        0.392
      ]
    },
    "center": [
      -0.196,
      0.336,
      0.378
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": 13204308,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.196,
        0.308,
        0.364
      ],
      "max": [
        0.252,
        0.364,
        0.392
      ]
    },
    "center": [
      0.224,
      0.336,
      0.378
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": 13204308,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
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


export const ASSET_ID = 'c11_mhb_mon_sawclaw_reef_giantcrab';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE_M = 0.028; // 2.8cm per voxel (~2.5m wide reef giant crab, ~1.2m tall)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Reef-Crimson Bastion Carapace, Coastal Coral, Barnacles & Ivory Sawteeth
 * ========================================================================== */

const PAL = Object.freeze({
  shellDeep: 0x6b221e,
  shellMid: 0x9c3529,
  shellBright: 0xc24c38,
  reefStone: 0x5c6662,
  reefDark: 0x3d4644,
  kelpTeal: 0x2f6b5e,
  coralPink: 0xe36b7c,
  coralOrange: 0xe8864a,
  barnacleCream: 0xd9d2be,
  bellyCream: 0xdccaa4,
  bellyTan: 0xbd9f74,
  underCore: 0x3b1816,
  clawDeep: 0x78201b,
  clawCrimson: 0xb83828,
  clawBright: 0xd9553b,
  sawTooth: 0xf0e8d0,
  sawEdge: 0xd4c7a5,
  dactylDark: 0x2a1c19,
  eyeStalk: 0xc97b54,
  eyeOrb: 0x161418,
  eyeGlint: 0xfff2cc,
  throat: 0x451a22,
  palate: 0x873c4a,
  gum: 0x2e2420,
  tongue: 0xc96878,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Crustacean Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Compound",
  nocturnalDilate: 0.15,
  nightGlow: 0.1,
  moodTint: "amber_chitin",
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.252, 0.28, 0.336]),
      max: Object.freeze([-0.14, 0.392, 0.392]),
    }),
    center: Object.freeze([-0.196, 0.336, 0.364]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'Compound',
    irisHex: 0x2b2430,
    eyelidHex: 0xc97b54,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.168, 0.28, 0.336]),
      max: Object.freeze([0.28, 0.392, 0.392]),
    }),
    center: Object.freeze([0.224, 0.336, 0.364]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'Compound',
    irisHex: 0x2b2430,
    eyelidHex: 0xc97b54,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const CRAB_MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Instinct",
  attackStyle: "spider_fang_stab",
  emergentActions: Object.freeze(["doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'plantigrade',
  bendSign: 1,

  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.56,
  sway: 0.042,
  lateral: 0.045,
  counter: 0.048,
  tailLag: 0.18,
  crestLag: 0.22,
  breathHz: 0.44,
  breath: 0.012,
  curiosity: 0.28,
  windup: 0.3,
  strike: 0.13,
  recovery: 0.34,
});

export const CRAB_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const CRAB_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.18, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12] }),
  chela_L_arm: jointLimits('chela_L_arm', false, { rx: [-0.45, 0.55], ry: [-0.55, 0.45], rz: [-0.35, 0.4] }),
  chela_R_arm: jointLimits('chela_R_arm', false, { rx: [-0.45, 0.55], ry: [-0.45, 0.55], rz: [-0.4, 0.35] }),
  chela_L_pincer: jointLimits('chela_L_pincer', false, { rx: [-0.4, 0.5], ry: [-0.45, 0.45], rz: [-0.3, 0.3] }),
  chela_R_pincer: jointLimits('chela_R_pincer', false, { rx: [-0.4, 0.5], ry: [-0.45, 0.45], rz: [-0.3, 0.3] }),
});

// Wide armored reef-crab axial profile [z, centreY, rx, ry] from rear carapace (-18) to mouthparts (+28)
const CRAB_SECTIONS = axialProfile([
  [-18, 21.0, 12.0, 6.2],
  [-10, 23.0, 20.5, 9.8],
  [-2, 24.0, 22.5, 11.2],
  [6, 23.2, 18.5, 9.8],
  [10, 22.0, 12.0, 8.2],
  [16, 22.0, 9.4, 7.6],
  [22, 21.8, 7.2, 6.4],
  [28, 21.5, 4.6, 4.4],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const CRAB_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_1_L_upper', 'leg_1_L_lower']),
      at: Object.freeze([-10 * VOXEL_SIZE_M, -20 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_1_R_upper', 'leg_1_R_lower']),
      at: Object.freeze([10 * VOXEL_SIZE_M, -20 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_4_L_upper', 'leg_4_L_lower']),
      at: Object.freeze([-10 * VOXEL_SIZE_M, -20 * VOXEL_SIZE_M, -2 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_4_R_upper', 'leg_4_R_lower']),
      at: Object.freeze([10 * VOXEL_SIZE_M, -20 * VOXEL_SIZE_M, -2 * VOXEL_SIZE_M]),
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
 * 3. Procedural Reef-Stone, Crimson Shell, Barnacle & Coral Shading
 * ========================================================================== */

function shadeCrabCarapace(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Creamy-ochre armored underside sternum
  if (v < -0.25) {
    return (z & 3) === 0 ? PAL.bellyTan : PAL.bellyCream;
  }
  // Encrusted reef-stone & sea-teal moss patches on dorsal dome
  if (v > 0.45) {
    if (n > 0.84) return PAL.barnacleCream;
    if (n > 0.68) return PAL.kelpTeal;
    if (n > 0.48) return PAL.reefStone;
    return PAL.shellDeep;
  }
  // Ridged crimson-rust flanks
  if (((x + z) & 3) === 0) return PAL.shellBright;
  return n > 0.46 ? PAL.shellMid : PAL.shellDeep;
}

function shadeCrabFace(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 18) return PAL.bellyTan;
  if (z >= 24) return PAL.sawEdge;
  return n > 0.48 ? PAL.shellBright : PAL.shellMid;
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
  const jawHinge = [0, 21, 10];
  const mouth = oralSculpt(CRAB_SECTIONS, {
    hinge: jawHinge,
    lip: () => 22,
    tip: 28,
    baleen: false,
    skin: shadeCrabFace,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'arachnid', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: CRAB_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? CRAB_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? CRAB_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? CRAB_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isSmash =
        clip === 'attack' ||
        clip === 'attack_claw_l' ||
        clip === 'attack_claw_r' ||
        clip === 'special';
      const isGuard = clip === 'idle' || clip === 'roar';

      // Asymmetrical giant saw-claw guard shield & crushing slam animation
      if (n.name === 'chela_L_arm' || n.name === 'chela_R_arm') {
        const s = n.name === 'chela_L_arm' ? -1 : 1;
        const phase = s < 0 ? 0 : 0.85;
        n.rotation.x = isSmash
          ? -0.42 * Math.sin(t * 7.2 + phase)
          : isGuard
            ? -0.08 + 0.05 * Math.sin(t * 2.2 + phase)
            : 0.04 * Math.sin(t * 4.0 + phase);
        n.rotation.y = s * (isSmash ? 0.25 * Math.cos(t * 7.2 + phase) : 0.14);
      }
      if (n.name === 'chela_L_pincer' || n.name === 'chela_R_pincer') {
        const s = n.name === 'chela_L_pincer' ? -1 : 1;
        const phase = s < 0 ? 0.25 : 1.05;
        n.rotation.x = isSmash
          ? 0.44 * Math.sin(t * 7.2 + phase)
          : 0.08 * Math.sin(t * 2.6 + phase);
      }

      // Alternating scuttle ripple on the 4 pairs of reef-crab legs
      if (n.name.startsWith('leg_') && (clip === 'walk' || clip === 'run')) {
        const parts = n.name.split('_');
        const idx = Number(parts[1] || 1);
        const side = parts[2] === 'L' ? -1 : 1;
        const isLower = parts[3] === 'lower';
        const freq = clip === 'run' ? 8.5 : 5.6;
        const phase = idx * 1.45 + (side < 0 ? 0 : Math.PI);
        if (!isLower) {
          n.rotation.z += side * 0.16 * Math.sin(t * freq + phase);
          n.rotation.y += 0.14 * Math.cos(t * freq + phase);
        } else {
          n.rotation.z += side * 0.12 * Math.cos(t * freq + phase);
        }
      }
    },
  });

    const _origBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (boneName !== 'head' || typeof drawFn !== 'function') {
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
        // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 7;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 33 + oy, 22 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 33 + oy, 22 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isGlint = ox === 1 && oy === 1 && oz === 1;
                stampSem(ex + s * ox, 33 + oy, 22 + oz, isGlint ? 0xfff2cc : 0x2b2430, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 2; oz++) {
              stampSem(ex + s * ox, 33 + 2, 22 + oz, 0xc97b54, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 33 - 1, 22 + oz, 0xc97b54, 'eyelid_skin');
            }
          }
        }
      }
    });
  };

  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_rigHandle = rigHandle.bone.bind(rigHandle);

const _I6W12_SEM_PAL = [[0x6b221e, 'scale'], [0x9c3529, 'scale'], [0xc24c38, 'scale'], [0x5c6662, 'stone'], [0x3d4644, 'stone'], [0x2f6b5e, 'foliage'], [0xe36b7c, 'scale'], [0xe8864a, 'scale'], [0xd9d2be, 'plaster'], [0xdccaa4, 'scale'], [0xbd9f74, 'scale'], [0x3b1816, 'scale'], [0x78201b, 'scale'], [0xb83828, 'scale'], [0xd9553b, 'scale'], [0xf0e8d0, 'plaster'], [0xd4c7a5, 'plaster'], [0x2a1c19, 'scale'], [0xc97b54, 'skin_living'], [0x451a22, 'skin_living'], [0x873c4a, 'skin_living'], [0x2e2420, 'skin_living'], [0xc96878, 'skin_living']];
function _i6w12PickMat(rgb, fallback) {
  const r = (rgb >>> 16) & 255, gr = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback;
  let bestD = 1e9;
  for (let k = 0; k < _I6W12_SEM_PAL.length; k += 1) {
    const [hx, mk] = _I6W12_SEM_PAL[k];
    const dr = r - ((hx >>> 16) & 255);
    const dg = gr - ((hx >>> 8) & 255);
    const db = b - (hx & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = mk;
    }
  }
  return best;
}
  const _w12PrimaryMat = () => 'scale';
  const _w12Classify = (g) => {
    const cells = g?.cells;
    if (!cells) return;
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _i6w12PickMat(rgb, 'scale');
      if (mk && mk !== 'scale') cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });
  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. REEF-BASTION CARAPACE (`pelvis` on `root`): Wide Domed Shell + Coral & Barnacles
  // --------------------------------------------------------------------------
  part(
    'pelvis',
    'root',
    [0, 23, -4],
    [evenLo(-26), evenLo(10), evenLo(-22)],
    [26, 44, 14],
    ({ point, loft, rod }) => {
      loft(CRAB_SECTIONS, -18, 10, (x, y, z, v, u, depth) =>
        shadeCrabCarapace(x, y, z, v, u, depth)
      );

      // Serrated armored lateral shell margin spikes
      for (const s of [-1, 1]) {
        for (let z = -12; z <= 4; z += 4) {
          const [cy, rx] = CRAB_SECTIONS(z);
          const sx = s * Math.round(rx);
          const sy = Math.round(cy + 1);
          point(sx, sy, z, PAL.shellBright);
          point(sx + s, sy + 1, z, PAL.reefStone);
          point(sx + s * 2, sy + 2, z, PAL.barnacleCream);
        }
      }

      // Reef-stone bastion ridge & branching coastal coral outcrops atop carapace
      rod(
        [
          [-6, 33, -4, 3.2],
          [-8, 39, -6, 2.0],
          [-11, 42, -5, 1.2],
        ],
        (x, y) => (y >= 38 ? PAL.coralPink : PAL.reefStone)
      );
      rod(
        [
          [5, 34, -2, 3.0],
          [8, 39, -3, 1.9],
          [11, 41, -1, 1.1],
        ],
        (x, y) => (y >= 37 ? PAL.coralOrange : PAL.reefStone)
      );
      rod(
        [
          [0, 34, -9, 3.4],
          [-1, 40, -11, 2.0],
          [2, 42, -10, 1.2],
        ],
        (x, y) => (y >= 38 ? PAL.coralPink : PAL.kelpTeal)
      );

      // Barnacle domes along dorsal rim
      for (const [bx, by, bz] of [
        [-13, 31, -2],
        [14, 30, -6],
        [-5, 34, 3],
        [9, 32, 2],
      ]) {
        fillEllipsoid(point, bx, by, bz, 2.4, 2.0, 2.4, (x, y) =>
          y >= by + 1 ? PAL.barnacleCream : PAL.reefDark
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 2. HEAD: Armored Facial Brow, Twin Tall Stalked Crab Eyes & Upper Mouthparts
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(CRAB_SECTIONS, 10, -1, 0.34, 4);
  part(
    'head',
    'pelvis',
    [0, 22, 10],
    [evenLo(-14), evenLo(12), evenLo(Math.min(4, headPlug.from))],
    [14, 36, 31],
    ({ point, loft, rod }) => {
      headPlug.draw(loft, PAL.shellDeep);
      // Generous solid cranial housing behind jaw hinge in deep shell + compact interior throat core
      fillEllipsoid(point, 0, 21.5, 8.5, 10.5, 8.2, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.shellDeep : null
      );

      loft(CRAB_SECTIONS, 10, 28, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 28) {
          const col = mouth.upper(x, y, z, v, u, depth);
          if (col === mouth.meta.throat && (Math.abs(x) > 3 || y < 19 || z > 11)) {
            return shadeCrabFace(x, y, z);
          }
          return col;
        }
        return shadeCrabFace(x, y, z);
      });
      for (let x = -3; x <= 3; x++) {
        for (let y = 19; y <= 23; y++) point(x, y, 10, mouth.meta.throat);
      }

      // Twin tall stalked reef-crab eyes rising from front brow
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 5, 27, 17, 1.8],
            [s * 7, 32, 20, 1.5],
          ],
          PAL.eyeStalk
        );
        fillEllipsoid(point, s * 7.5, 33.5, 21.0, 2.2, 2.2, 2.2, (x, y, z) => {
          if (z >= 22 && y >= 34) return PAL.eyeGlint;
          return PAL.eyeOrb;
        });
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Lower Chitinous Mouthparts & Mandibular Palps (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(13), evenLo(6)],
    [10, 26, 30],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-5, 21, 10, 4], [5, 21, 10, 4]], mouth.meta.gum);
      loft(CRAB_SECTIONS, jawHinge[2], 28, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. ASYMMETRICAL GIANT SERRATED SAW-CLAWS (`claw_{L,R}_arm -> claw_{L,R}_pincer`)
  //    Left: colossal heavy bastion crusher; Right: elongated razor saw-slicer
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const isCrusher = s < 0;
    const x0 = s * 16;
    const x1 = s * 28;
    const z0 = 7;
    const z1 = 22;

    // Armored cheliped arm
    part(
      `chela_${side}_arm`,
      'pelvis',
      [x0, 20, z0],
      [evenLo(Math.min(x0, x1) - 6), evenLo(12), evenLo(z0 - 5)],
      [Math.max(x0, x1) + 6, 30, z1 + 6],
      ({ rod }) => {
        rod(
          [
            [x0, 20, z0, isCrusher ? 4.4 : 3.8],
            [s * 24, 21, 14, isCrusher ? 4.2 : 3.5],
            [x1, 20, z1, isCrusher ? 4.4 : 3.6],
          ],
          (x, y) => (y >= 22 ? PAL.clawBright : PAL.clawDeep)
        );
      }
    );

    // Massive serrated saw-pincer chela
    const tipX = isCrusher ? s * 12 : s * 16;
    const tipZ = isCrusher ? 41 : 44;
    part(
      `chela_${side}_pincer`,
      `chela_${side}_arm`,
      [x1, 20, z1],
      [evenLo(Math.min(x1, tipX) - 7), evenLo(10), evenLo(z1 - 5)],
      [Math.max(x1, tipX) + 7, 34, tipZ + 5],
      ({ point, rod }) => {
        // Massive palm dome
        fillEllipsoid(
          point,
          x1 - s * 3,
          21,
          z1 + 5,
          isCrusher ? 6.8 : 5.2,
          isCrusher ? 6.4 : 4.8,
          isCrusher ? 7.6 : 6.4,
          (x, y, z) => (y >= 24 ? PAL.clawBright : z >= z1 + 8 ? PAL.clawCrimson : PAL.clawDeep)
        );
        // Upper fixed saw-blade finger
        rod(
          [
            [x1 - s * 4, 24, z1 + 9, isCrusher ? 3.2 : 2.5],
            [tipX + s * 4, 25, tipZ - 6, isCrusher ? 2.6 : 2.1],
            [tipX, 23, tipZ, 1.4],
          ],
          (x, y) => (y >= 25 ? PAL.clawBright : PAL.clawCrimson)
        );
        // Lower hinged saw-blade finger
        rod(
          [
            [x1 - s * 4, 17, z1 + 9, isCrusher ? 2.8 : 2.2],
            [tipX + s * 4, 16, tipZ - 6, isCrusher ? 2.2 : 1.8],
            [tipX + s, 18, tipZ - 1, 1.3],
          ],
          PAL.clawDeep
        );
        // Prominent ivory-bone sawteeth lining both pincer jaws
        for (let i = 0; i <= 6; i++) {
          const t = i / 6;
          const tx = Math.round((x1 - s * 4) + (tipX - (x1 - s * 4)) * t);
          const tz = Math.round((z1 + 10) + (tipZ - 2 - (z1 + 10)) * t);
          if ((i & 1) === 0) {
            point(tx, 22, tz, PAL.sawTooth);
            point(tx, 21, tz, PAL.sawTooth);
            point(tx, 19, tz, PAL.sawEdge);
          } else {
            point(tx, 20, tz, PAL.sawTooth);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. FOUR PAIRS OF JOINTED REEF-CRAB WALKING LEGS (`leg_{1..4}_{L,R}_{upper,lower}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const legPairs = [
    { idx: 1, zHip: 3, zKnee: 7, zFoot: 11, xHip: 19, xKnee: 33, xFoot: 42 },
    { idx: 2, zHip: -2, zKnee: -1, zFoot: 0, xHip: 20, xKnee: 35, xFoot: 44 },
    { idx: 3, zHip: -7, zKnee: -10, zFoot: -13, xHip: 19, xKnee: 34, xFoot: 43 },
    { idx: 4, zHip: -12, zKnee: -18, zFoot: -23, xHip: 16, xKnee: 29, xFoot: 37 },
  ];

  for (const { idx, zHip, zKnee, zFoot, xHip, xKnee, xFoot } of legPairs) {
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const x0 = s * xHip;
      const xK = s * xKnee;
      const xF = s * xFoot;

      // Upper armored crab merus femur arching outward and upward
      part(
        `leg_${idx}_${side}_upper`,
        'pelvis',
        [x0, 18, zHip],
        [
          evenLo(Math.min(x0, xK) - 4),
          evenLo(14),
          evenLo(Math.min(zHip, zKnee) - 4),
        ],
        [
          Math.max(x0, xK) + 4,
          28,
          Math.max(zHip, zKnee) + 4,
        ],
        ({ rod }) => {
          rod(
            [
              [x0, 18, zHip, 3.0],
              [Math.round((x0 + xK) / 2), 23, Math.round((zHip + zKnee) / 2), 2.7],
              [xK, 20, zKnee, 2.5],
            ],
            (x, y) => (y >= 22 ? PAL.shellBright : PAL.shellMid)
          );
        }
      );

      // Lower crab propodus & pointed reef-gripping dactyl strictly flush at y = 0..1
      part(
        `leg_${idx}_${side}_lower`,
        `leg_${idx}_${side}_upper`,
        [xK, 20, zKnee],
        [
          evenLo(Math.min(xK, xF) - 5),
          0,
          evenLo(Math.min(zKnee, zFoot) - 5),
        ],
        [
          Math.max(xK, xF) + 5,
          24,
          Math.max(zKnee, zFoot) + 5,
        ],
        ({ point, rod }) => {
          rod(
            [
              [xK, 20, zKnee, 2.5],
              [Math.round((xK + xF) / 2), 10, Math.round((zKnee + zFoot) / 2), 2.2],
              [xF, 2, zFoot, 2.0],
            ],
            (x, y) => (y <= 5 ? PAL.dactylDark : (Math.round(y) & 2) === 0 ? PAL.shellDeep : PAL.reefStone)
          );
          // Heavy dark reef-crab dactyl tip resting strictly flush at y = 0..1
          for (let dx = -2; dx <= 2; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
              if (Math.abs(dx) + Math.abs(dz) <= 3) {
                point(xF + dx, 0, zFoot + dz, PAL.dactylDark);
                point(xF + dx, 1, zFoot + dz, PAL.shellDeep);
              }
            }
          }
        }
      );
    }
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const MOTION_PROFILE = CRAB_MOTION_PROFILE;
export const motionProfile = CRAB_MOTION_PROFILE;
export const MOTION_FIT = CRAB_MOTION_FIT;
export const motionFit = CRAB_MOTION_FIT;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionFit: MOTION_FIT,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '锯螯礁巨蟹',
  nameEn: 'Saw-Claw Reef Bastion Giantcrab',
  lore: '退潮时横行礁盘洞窟的重甲巨蟹，一对锯齿赤螯交叠护面时刀剑难伤，唯趁其吐泡换气瞬间雷击口器可致僵直。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'arachnid',
  sizeTier: 'large',
  ecosystemBiome: 'coastal_reef_bay',
  polityId: 'kingdom_greyharbor_south',
  magicStoneTier: 'C',
  weaknessTag: 'lightning',
  dietCategory: 'omnivore',
  trophicTier: 3,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'coastal_reef_bay',
    'sawclaw_crab',
    'creature_v3_2',
  ]),
  buildVisual,
  createInstance,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w8aOrig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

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
