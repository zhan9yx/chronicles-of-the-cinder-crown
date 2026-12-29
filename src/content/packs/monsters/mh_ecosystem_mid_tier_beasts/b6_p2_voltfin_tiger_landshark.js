/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_voltfin_tiger_landshark.js
 * S5_PHASE2 Wave P2F40 Seat neon04:
 * `c11_mhb_mon_voltfin_tiger_landshark` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 电鳍虎纹鲨 / Volt-Fin Tiger Shoal Landshark.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier amphibious tiger landshark lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) from a sweeping 3-segment flexible shark tail with a tall
 *   heterocercal volt-trimmed caudal fin (`tail_0 -> tail_1 -> tail_2`) through a muscular
 *   deep-ocean blue-grey tiger-striped torso crowned by a towering electric-arc dorsal fin,
 *   to a broad armored predator shark head (`head`).
 * - Glowing bio-electric gill slits, piercing golden shark eyes, and wide serrated shark jaws
 *   articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`,
 *   `mouth.condyle`) with sealed cranial throat housing.
 * - Powerful amphibious burrowing pectoral forelimbs and webbed pelvic hindlimbs
 *   (`leg_{FL,FR,BL,BR}_{upper,lower} -> foot_{FL,FR,BL,BR}`) resting strictly flush at `y = 0`
 *   on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'plantigrade'`).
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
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
      lashHex: "#221b18",
      eyelidHex: "#38464c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#70e8ff",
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
        -0.32,
        0.096,
        0.256
      ],
      "max": [
        -0.256,
        0.16,
        0.32
      ]
    },
    "center": [
      -0.288,
      0.128,
      0.288
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5c82e",
    "eyelidHex": "#354b5e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5c82e",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.288,
        0.096,
        0.256
      ],
      "max": [
        0.352,
        0.16,
        0.32
      ]
    },
    "center": [
      0.32,
      0.128,
      0.288
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5c82e",
    "eyelidHex": "#354b5e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5c82e",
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


export const ASSET_ID = 'c11_mhb_mon_voltfin_tiger_landshark';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE_M = 0.032; // 3.2cm per voxel (~3.1m long amphibious tiger landshark, ~1.5m tall)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Deep-Ocean Tiger-Striped Hide, Glowing Volt-Blue Fins & Pale Shark Belly
 * ========================================================================== */

const PAL = Object.freeze({
  hideDeep: 0x203445,
  hideMid: 0x335066,
  hideBright: 0x4b6e87,
  tigerStripe: 0x15222e,
  bellyWhite: 0xd4dfe6,
  bellySlate: 0xa6bac7,
  voltCore: 0xe0fcff,
  voltBright: 0x66e6ff,
  voltBlue: 0x24a4e8,
  finDark: 0x1c354a,
  finTrim: 0x4bc4f0,
  underCore: 0x162430,
  clawDark: 0x1f252b,
  clawTip: 0x3c4854,
  toothWhite: 0xf5f7f7,
  eyeGold: 0xf2b632,
  eyePupil: 0x101418,
  eyeGlint: 0xffffff,
  throat: 0x471c26,
  palate: 0x8a4050,
  gum: 0x2e2420,
  tongue: 0xcc6e80,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Amphibious Contact Fit & Action Contracts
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
      min: Object.freeze([-0.352, 0.064, 0.256]),
      max: Object.freeze([-0.224, 0.192, 0.32]),
    }),
    center: Object.freeze([-0.288, 0.128, 0.288]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf5c82e,
    eyelidHex: 0x354b5e,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.256, 0.064, 0.256]),
      max: Object.freeze([0.384, 0.192, 0.32]),
    }),
    center: Object.freeze([0.32, 0.128, 0.288]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf5c82e,
    eyelidHex: 0x354b5e,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const SHARK_MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "tail_whip",
  emergentActions: Object.freeze(["sun_bask", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'plantigrade',
  bendSign: 1,

  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.056,
  lateral: 0.038,
  counter: 0.064,
  tailLag: 0.54,
  crestLag: 0.2,
  breathHz: 0.44,
  breath: 0.014,
  curiosity: 0.26,
  windup: 0.28,
  strike: 0.12,
  recovery: 0.34,
});

export const SHARK_AVAILABLE_ACTIONS = Object.freeze([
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

export const SHARK_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.26, 0.3], ry: [-0.36, 0.36], rz: [-0.16, 0.16] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.24], ry: [-0.36, 0.36], rz: [-0.14, 0.14] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.2, 0.22], ry: [-0.38, 0.38], rz: [-0.12, 0.12] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.18, 0.2], ry: [-0.36, 0.36], rz: [-0.12, 0.12] }),
});

// Streamlined amphibious tiger-shark axial profile [z, centreY, rx, ry] from caudal tail (-54) to snout (+40)
const SHARK_SECTIONS = axialProfile([
  [-54, 15.5, 2.0, 2.2],
  [-42, 16.0, 3.8, 4.0],
  [-28, 17.0, 6.2, 6.0],
  [-14, 18.0, 9.2, 8.2],
  [0, 19.0, 12.2, 10.2],
  [12, 19.5, 13.0, 10.6],
  [18, 19.0, 11.4, 9.4],
  [25, 18.6, 9.8, 8.0],
  [33, 18.2, 7.6, 6.2],
  [40, 18.0, 4.8, 4.2],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SHARK_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.032]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.032]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.032]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.032]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.56]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Tiger-Shark Stripes, Bio-Electric Gill Slits & Pale Belly Shading
 * ========================================================================== */

function shadeSharkBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Smooth pale ocean-white shark belly
  if (v < -0.22) {
    return v < -0.45 ? PAL.bellyWhite : PAL.bellySlate;
  }
  // Glowing cyan bio-electric gill slits along forward flanks
  if (z >= 10 && z <= 17 && (z & 1) === 0 && v >= -0.1 && v <= 0.25) {
    return PAL.voltBright;
  }
  // Bold vertical tiger-shark dark navy stripes down the flanks & back
  const stripeBand = ((z + 60) % 7);
  if (stripeBand <= 1 && v > -0.15) {
    return PAL.tigerStripe;
  }
  // Subtle lateral electric-blue sensory line
  if (Math.abs(v - 0.12) < 0.08 && ((z + 60) % 4 === 0)) {
    return PAL.voltBlue;
  }
  if (v > 0.52) return n > 0.45 ? PAL.hideDeep : PAL.hideMid;
  return n > 0.48 ? PAL.hideBright : PAL.hideMid;
}

function shadeSharkHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 15) return PAL.bellyWhite;
  if (((z + 60) % 6) <= 1 && y >= 19) return PAL.tigerStripe;
  return n > 0.48 ? PAL.hideBright : PAL.hideMid;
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

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 18, 22];
  const mouth = oralSculpt(SHARK_SECTIONS, {
    hinge: jawHinge,
    lip: () => 19,
    tip: 40,
    baleen: false,
    skin: shadeSharkHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: SHARK_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? SHARK_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SHARK_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SHARK_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isRush = clip === 'run' || clip === 'attack' || clip === 'special';
      const isBite = clip === 'attack_bite' || clip === 'roar';

      // Sinuous lateral shark swimming/skimming undulation across 3-segment tail
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);


        const freq = isRush ? 7.2 : 3.6;
        const amp = (isRush ? 0.28 : 0.16) + idx * 0.04;
        n.rotation.y += amp * Math.sin(t * freq - idx * 0.85);
      }

      // Predatory head lunge & lateral bite thrash
      if (n.name === 'head') {
        n.rotation.y += isBite ? 0.22 * Math.sin(t * 7.8) : 0.06 * Math.sin(t * 3.0);
        n.rotation.x += isBite ? -0.14 : 0;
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
          const ex = s * 9;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 22 + oy, 26 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 22 + oy, 26 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 22 + oy, 26 + oz, isPupil ? 0x12161c : 0xf5c82e, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 22 + 2, 26 + oz, 0x354b5e, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 22 - 1, 26 + oz, 0x354b5e, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const _pbrOrigBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _pbrOrigBone(bName, parent, origin, dims, anchor, sculptFn) : _pbrOrigBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x203445, 'scale'], [0x335066, 'scale'], [0x4b6e87, 'scale'], [0x15222e, 'scale'], [0xd4dfe6, 'scale'], [0xa6bac7, 'scale'], [0xe0fcff, 'emissive_rune'], [0x66e6ff, 'emissive_rune'], [0x24a4e8, 'emissive_rune'], [0x1c354a, 'scale'], [0x4bc4f0, 'emissive_rune'], [0x162430, 'scale'], [0x1f252b, 'plaster'], [0x3c4854, 'plaster'], [0xf5f7f7, 'plaster'], [0x471c26, 'skin_living'], [0x8a4050, 'skin_living'], [0x2e2420, 'skin_living'], [0xcc6e80, 'skin_living']];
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
      const primary = 'scale';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = typeof sculptFn === 'function' ? sculptFn(g, ...rest) : undefined;
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          const mk = _i6w12PickMat(rgb, primary);
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Muscular Volt-Fin Torso & 3-Segment Flexible Shark Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -14, to: 0, pivot: -7, bend: 0.22 },
    { name: 'torso', parent: 'pelvis', from: 0, to: 18, pivot: 0, bend: 0.28 },
    { name: 'tail_0', parent: 'pelvis', from: -28, to: -14, pivot: -14, bend: 0.42 },
    { name: 'tail_1', parent: 'tail_0', from: -42, to: -28, pivot: -28, bend: 0.44 },
    { name: 'tail_2', parent: 'tail_1', from: -54, to: -42, pivot: -42, bend: 0.44 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(SHARK_SECTIONS, pivot, isTail ? 1 : -1, bend, 4);
    const [pivotCy] = SHARK_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_2' ? 14 : 4), plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = SHARK_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = SHARK_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 4;
    const yLo = evenLo(
      name === 'tail_2' ? 4 : Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4
    );
    const yHi =
      name === 'torso'
        ? 48
        : name === 'tail_2'
          ? 40
          : Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 10;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(SHARK_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeSharkBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [cyP, rxP, ryP] = SHARK_SECTIONS(to);
          for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
            const zc = to + dz;
            loft(() => [cyP, Math.max(1, rxP * sc), Math.max(1, ryP * sc)], zc, zc, (x, y, z, v, u, depth) =>
              shadeSharkBody(x, y, z, v, u, depth)
            );
          }
        }

        // Towering volt-charged primary shark dorsal fin on torso (strictly inside z = 2..15)
        if (name === 'torso') {
          for (let h = 0; h <= 17; h++) {
            const t = h / 17;
            const zLead = Math.round(14 - t * 10);
            const zTrail = Math.round(3 - t * 4);
            const yPos = 29 + h;
            const halfW = h <= 4 ? 2 : h <= 11 ? 1 : 0;
            for (let z = zTrail; z <= zLead; z++) {
              const isTrailArc = z <= zTrail + 1 || h >= 14;
              const isMidArc = Math.abs(z - Math.round((zLead + zTrail) / 2)) <= 1 && h >= 5;
              const col = isTrailArc
                ? PAL.voltCore
                : isMidArc
                  ? PAL.voltBright
                  : z >= zLead - 1
                    ? PAL.finDark
                    : PAL.voltBlue;
              for (let x = -halfW; x <= halfW; x++) {
                point(x, yPos, z, Math.abs(x) === halfW && halfW > 0 ? PAL.finDark : col);
              }
            }
          }
        }

        // Secondary volt-charged dorsal finlet on tail_0
        if (name === 'tail_0') {
          for (let h = 0; h <= 6; h++) {
            const t = h / 6;
            const zLead = Math.round(-17 - t * 4);
            const zTrail = Math.round(-23 - t * 2);
            const yPos = 23 + h;
            for (let z = zTrail; z <= zLead; z++) {
              const col = h >= 4 || z <= zTrail + 1 ? PAL.voltBright : PAL.finDark;
              point(0, yPos, z, col);
              if (h <= 2) {
                point(-1, yPos, z, PAL.hideDeep);
                point(1, yPos, z, PAL.hideDeep);
              }
            }
          }
        }

        // Sweeping heterocercal volt-trimmed shark caudal fin on tail_2 (kept y >= 6 so feet govern grounding)
        if (name === 'tail_2') {
          // Tall swept upper shark tail lobe
          for (let h = 0; h <= 20; h++) {
            const t = h / 20;
            const zLead = Math.round(-47 - t * 14);
            const zTrail = Math.round(-53 - t * 11);
            const yPos = 16 + h;
            for (let z = zTrail; z <= zLead; z++) {
              const isArc = z <= zTrail + 1 || h >= 16;
              const col = isArc ? PAL.voltCore : h >= 9 ? PAL.voltBright : PAL.finDark;
              point(0, yPos, z, col);
              if (h <= 8) {
                point(-1, yPos, z, PAL.finDark);
                point(1, yPos, z, PAL.finDark);
              }
            }
          }
          // Crisp lower shark tail lobe (terminates cleanly at y = 6)
          for (let h = 0; h <= 9; h++) {
            const t = h / 9;
            const zLead = Math.round(-47 - t * 8);
            const zTrail = Math.round(-53 - t * 6);
            const yPos = 15 - h;
            for (let z = zTrail; z <= zLead; z++) {
              const col = z <= zTrail + 1 || h >= 7 ? PAL.voltBright : PAL.finDark;
              point(0, yPos, z, col);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Broad Tiger-Shark Snout, Piercing Gold Eyes & Wide Serrated Upper Jaw
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(SHARK_SECTIONS, 18, -1, 0.42, 4);
  part(
    'head',
    'torso',
    [0, 19, 18],
    [evenLo(-13), evenLo(10), evenLo(Math.min(12, headPlug.from))],
    [13, 30, 44],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.hideDeep);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks)
      fillEllipsoid(point, 0, 18.5, 20.0, 10.6, 8.8, 8.2, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(SHARK_SECTIONS, 18, 40, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 40) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeSharkHead(x, y, z);
      });

      // Row of serrated razor-white tiger shark teeth along upper jaw margin
      for (const s of [-1, 1]) {
        for (const [fx, fz] of [
          [6, 28],
          [5, 32],
          [4, 36],
          [2, 39],
        ]) {
          point(s * fx, 18, fz, PAL.toothWhite);
          point(s * fx, 17, fz, PAL.toothWhite);
        }
      }

      // Piercing golden predator shark eyes & electric brow ridges
      for (const s of [-1, 1]) {
        point(s * 9, 22, 26, PAL.eyeGold, 'eye_cornea');
        point(s * 9, 22, 27, PAL.eyePupil);
        point(s * 9, 23, 27, PAL.eyeGlint, 'eye_cornea');
        point(s * 10, 22, 26, PAL.eyeGold, 'eye_cornea');
        for (let bz = 24; bz <= 29; bz++) {
          point(s * 8, 24, bz, PAL.tigerStripe);
          point(s * 9, 24, bz, bz === 27 ? PAL.voltBright : PAL.hideDeep);
        }
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Wide Serrated Lower Shark Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(10), evenLo(16)],
    [10, 23, 41],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-5, 18, 22, 4], [5, 18, 22, 4]], mouth.meta.gum);
      loft(SHARK_SECTIONS, jawHinge[2], 40, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. POWERFUL AMPHIBIOUS BURROWING PECTORAL FORELIMBS & WEBBED HINDLIMBS
  //    `leg_{FL,FR,BL,BR}_{upper,lower} -> foot_{FL,FR,BL,BR}` strictly flush at y = 0
  // --------------------------------------------------------------------------
  const legDefs = [
    { key: 'FL', parent: 'torso', s: -1, isFore: true, xHip: 11, xFoot: 15, zHip: 10, zKnee: 11, zFoot: 13 },
    { key: 'FR', parent: 'torso', s: 1, isFore: true, xHip: 11, xFoot: 15, zHip: 10, zKnee: 11, zFoot: 13 },
    { key: 'BL', parent: 'pelvis', s: -1, isFore: false, xHip: 9, xFoot: 12, zHip: -9, zKnee: -11, zFoot: -9 },
    { key: 'BR', parent: 'pelvis', s: 1, isFore: false, xHip: 9, xFoot: 12, zHip: -9, zKnee: -11, zFoot: -9 },
  ];

  for (const { key, parent, s, isFore, xHip, xFoot, zHip, zKnee, zFoot } of legDefs) {
    const sx = s * xHip;
    const fx = s * xFoot;

    // Muscular fin-flanged upper limb
    part(
      `leg_${key}_upper`,
      parent,
      [sx, 16, zHip],
      [
        evenLo(Math.min(sx, fx) - 5),
        evenLo(8),
        evenLo(Math.min(zHip, zKnee) - 6),
      ],
      [
        Math.max(sx, fx) + 5,
        22,
        Math.max(zHip, zKnee) + 6,
      ],
      ({ point, rod }) => {
        rod(
          [
            [sx, 16, zHip, isFore ? 4.4 : 3.6],
            [Math.round((sx + fx) / 2), 13, zHip, isFore ? 3.8 : 3.2],
            [fx, 10, zKnee, isFore ? 3.4 : 2.8],
          ],
          (x, y) => (y >= 14 ? PAL.hideDeep : PAL.hideMid)
        );
        // Trailing volt-edged pectoral fin flange on powerful forelimbs
        if (isFore) {
          for (let dz = -5; dz <= -1; dz++) {
            const col = dz <= -4 ? PAL.voltBright : PAL.finDark;
            point(fx, 12, zHip + dz, col);
            point(fx + s, 11, zHip + dz, dz <= -4 ? PAL.voltCore : PAL.voltBlue);
          }
        }
      }
    );

    // Stout lower forearm / shin with electric-blue fin trim
    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      [fx, 10, zKnee],
      [evenLo(fx - 5), evenLo(3), evenLo(Math.min(zKnee, zFoot) - 5)],
      [fx + 5, 14, Math.max(zKnee, zFoot) + 5],
      ({ rod }) => {
        rod(
          [
            [fx, 10, zKnee, isFore ? 3.3 : 2.7],
            [fx, 7, Math.round((zKnee + zFoot) / 2), isFore ? 3.0 : 2.5],
            [fx, 4, zFoot, isFore ? 2.9 : 2.4],
          ],
          (x, y) => ((Math.round(y) & 2) === 0 ? PAL.tigerStripe : PAL.hideBright)
        );
      }
    );

    // Broad webbed burrowing shark-fin claws strictly flush at y = 0..1
    part(
      `foot_${key}`,
      `leg_${key}_lower`,
      [fx, 4, zFoot],
      [evenLo(fx - 6), 0, evenLo(zFoot - 5)],
      [fx + 6, 6, zFoot + 8],
      ({ point, rod }) => {
        rod(
          [
            [fx, 4, zFoot, isFore ? 2.9 : 2.4],
            [fx, 1.5, zFoot + 1, isFore ? 3.2 : 2.6],
          ],
          PAL.hideDeep
        );
        // Webbed sand-skimming footpad flush at y = 0..1
        for (let dx = -3; dx <= 3; dx++) {
          for (let dz = -3; dz <= 4; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 5) {
              point(fx + dx, 0, zFoot + dz, PAL.finDark);
              point(fx + dx, 1, zFoot + dz, Math.abs(dx) === 3 ? PAL.finTrim : PAL.hideMid);
            }
          }
        }
        // Three stout forward sand-digging claws flush at y = 0..1
        for (const cx of [-2, 0, 2]) {
          for (let dz = 4; dz <= 6; dz++) {
            point(fx + cx, 0, zFoot + dz, dz === 6 ? PAL.clawTip : PAL.clawDark);
            point(fx + cx, 1, zFoot + dz, PAL.clawDark);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const MOTION_PROFILE = SHARK_MOTION_PROFILE;
export const motionProfile = SHARK_MOTION_PROFILE;
export const MOTION_FIT = SHARK_MOTION_FIT;
export const motionFit = SHARK_MOTION_FIT;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionFit: MOTION_FIT,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '电鳍虎纹鲨',
  nameEn: 'Volt-Fin Tiger Shoal Landshark',
  lore: '长有强健胸鳍四肢能在潮湿沙滩滑行追猎的两栖虎鲨，背鳍蓄电时会亮起蓝弧，引至干燥高坡即可削弱其放电。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'aquatic',
  sizeTier: 'large',
  ecosystemBiome: 'coastal_reef_bay',
  polityId: 'kingdom_greyharbor_south',
  magicStoneTier: 'B',
  weaknessTag: 'frost',
  dietCategory: 'carnivore',
  trophicTier: 4,
  circadianHabit: 'crepuscular',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'coastal_reef_bay',
    'voltfin_shark',
    'creature_v3_2',
  ]),
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
