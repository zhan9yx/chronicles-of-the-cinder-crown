/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_snowpeak_hooktalon_vulture.js
 * S5_PHASE2 Wave P2F39 Seat neon01:
 * `c11_mhb_mon_snowpeak_hooktalon_vulture` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 雪峰钩爪秃鹫 / 雪峰钩爪鹫 / Snowpeak Hooktalon Vulture.
 *
 * Creature V3.2 upgrades:
 * - High-altitude crag vulture lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with layered snow-grey and ink-brown plumage, a thick fluffy
 *   alpine snow-white neck ruff, and a bare wrinkled crimson-slate vulture neck.
 * - Heavy hooked golden-amber carrion beak and brow-ridged vulture skull articulated
 *   via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Mandatory 4-segment folded soaring wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with broad thermal-riding snow-ash coverts and deeply slotted ink-brown primary pinions.
 * - Broad wedge-shaped two-segment tail plumes (`tail_0 -> tail_1`) and shaggy feathered
 *   thighs over golden-scaled tarsi with oversized curved obsidian hook-talons strictly
 *   flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` and `motionFit`.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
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
      lashHex: "#221b18",
      eyelidHex: "#4a3c30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b632",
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
        0.048,
        0.12
      ],
      "max": [
        -0.072,
        0.096,
        0.168
      ]
    },
    "center": [
      -0.096,
      0.072,
      0.144
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Round",
    "irisHex": "#f2b632",
    "eyelidHex": "#3b3533",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.072,
        0.048,
        0.12
      ],
      "max": [
        0.12,
        0.096,
        0.168
      ]
    },
    "center": [
      0.096,
      0.072,
      0.144
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "Round",
    "irisHex": "#f2b632",
    "eyelidHex": "#3b3533",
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


export const ASSET_ID = 'c11_mhb_mon_snowpeak_hooktalon_vulture';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.024;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.144, 0.024, 0.12]),
      max: Object.freeze([-0.048, 0.12, 0.168]),
    }),
    center: Object.freeze([-0.096, 0.072, 0.144]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'Round',
    irisHex: 0xd93829,
    eyelidHex: 0x3b3533,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.072, 0.024, 0.12]),
      max: Object.freeze([0.168, 0.12, 0.168]),
    }),
    center: Object.freeze([0.12, 0.072, 0.144]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'Round',
    irisHex: 0xd93829,
    eyelidHex: 0x3b3533,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "raptor_talon_dive",
  emergentActions: Object.freeze(["preen", "sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: "avian",
  bendSign: -1,
  wingBind: "spread",

  archetype: 'avian_winged',
  idle: 'guard',
  wingLag: 0.36,
  glideRatio: 0.52,
  strideHz: 1.72,
  sway: 0.052,
  bob: 0.024,
  headBob: 0.044,
  jawOpen: 0.46,
  tailLag: 0.4,
  crestLag: 0.18,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.38,
  availableActions: AVAILABLE_ACTIONS,
});

const VULTURE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.32], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.54], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.52 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.5], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.5 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.4], ry: [-0.32, 0.32], rz: [-0.2, 0.2], bend: 0.36 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.38], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.34 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.88, 0.88] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.88, 0.88] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak_tip',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 13 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official PAL_HOOKTALON_VULTURE from midTierBeastSpecs.js
const PAL = Object.freeze({
  // Ink-brown / charcoal flight feathers & snow-grey layered plumage
  inkDark: paint('feather', 0x363b42),
  inkBrown: paint('feather', 0x453b35),
  slateMid: paint('feather', 0x4a525c),
  slateShade: paint('feather', 0x545e69),
  ashCovert: paint('feather', 0x616c78),
  snowGrey: paint('feather', 0x788594),
  snowSilver: paint('feather', 0x94a3b5),
  snowPale: paint('feather', 0xb5c4d4),
  // Fluffy alpine neck ruff & snow-dusted breast
  ruffWhite: paint('feather', 0xd6e0eb),
  ruffFrost: paint('feather', 0xe8eff7),
  // Bare wrinkled vulture neck & crown skin
  bareSkin: paint('ashlar', 0x6e4744),
  bareFold: paint('ashlar', 0x4f3332),
  bareCrimson: paint('ashlar', 0x9c3e38),
  // Hooked golden-amber carrion beak & scaly legs
  beakGold: paint('scale', 0xc79238),
  beakBright: paint('scale', 0xe3a83b),
  beakTip: paint('scale', 0x4a341a),
  // Fierce crimson-orange vulture eyes
  eyeRed: 0xf24e38,
  eyePupil: 0x15171c,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x361820,
  palate: 0x873b42,
  gum: 0x2e2420,
  tongue: 0xc9686e,
  // Oversized curved obsidian hook-talons
  talonDark: paint('ashlar', 0x1b1e24),
  talonEdge: 0x4c5460,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeVultureBody(x, y, z, ny = 0) {
  // Fluffy snow-white neck ruff near the chest/shoulder collar
  if (z > 6 && y > 22) {
    const tuft = ((Math.round(x + z) % 3) + 3) % 3;
    return evalColor(tuft === 0 ? PAL.ruffFrost : PAL.ruffWhite, x, y, z);
  }
  if (ny < -0.25) {
    // Pale snow-ash barred belly plumage
    const bar = ((Math.round(z) % 4) + 4) % 4;
    return evalColor(bar === 0 ? PAL.snowGrey : PAL.snowPale, x, y, z);
  }
  // Layered snow-grey & ink-brown back feathers
  const layer = ((Math.round(z + Math.abs(x) * 0.5) % 4) + 4) % 4;
  if (layer === 0) return evalColor(PAL.inkBrown, x, y, z);
  if (layer === 3 && ny > 0.2) return evalColor(PAL.snowSilver, x, y, z);
  return evalColor(ny > 0.45 ? PAL.slateMid : PAL.ashCovert, x, y, z);
}

function shadeBareNeck(x, y, z, ny = 0) {
  const wrinkle = ((Math.round(y * 1.2 + z * 0.8) % 3) + 3) % 3;
  if (wrinkle === 0) return evalColor(PAL.bareFold, x, y, z);
  if (ny > 0.3 && wrinkle === 2) return evalColor(PAL.bareCrimson, x, y, z);
  return evalColor(PAL.bareSkin, x, y, z);
}

function shadeHeadBeak(x, y, z, ny = 0) {
  if (z > 21.5) {
    if (z > 27.6) return evalColor(PAL.beakTip, x, y, z);
    return evalColor(ny > 0.25 ? PAL.beakBright : PAL.beakGold, x, y, z);
  }
  return shadeBareNeck(x, y, z, ny);
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, shadeFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  const invX = 1 / Math.max(0.5, rx);
  const invY = 1 / Math.max(0.5, ry);
  const invZ = 1 / Math.max(0.5, rz);
  for (let z = z0; z <= z1; z++) {
    const dz = (z - cz) * invZ;
    const dz2 = dz * dz;
    if (dz2 > 1) continue;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invY;
      const dyz2 = dy * dy + dz2;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invX;
        if (dx * dx + dyz2 <= 1) {
          draw.point(x, y, z, evalColor(shadeFn, x, y, z));
        }
      }
    }
  }
}

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 14) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function paintFeatherBlade(draw, rootPt, tipPt, width, thickness, shadeFn, steps = 12) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = rootPt[0] + (tipPt[0] - rootPt[0]) * t;
    const cy = rootPt[1] + (tipPt[1] - rootPt[1]) * t;
    const cz = rootPt[2] + (tipPt[2] - rootPt[2]) * t;
    const taper = 1 - t * 0.58;
    fillEllipsoid(
      draw,
      cx,
      cy,
      cz,
      Math.max(0.7, width * taper),
      Math.max(0.65, thickness * (1 - t * 0.3)),
      Math.max(0.7, width * 0.72 * taper),
      (x, y, z) => evalColor(shadeFn, x, y, z, t)
    );
  }
}

function buildProfiles() {
  // Broad hunched high-altitude vulture torso (z = -18..+14, strictly ascending)
  const body = axialProfile([
    [-18, 18.8, 5.2, 4.4],
    [-12, 21.6, 8.2, 7.2],
    [-4, 24.4, 10.6, 9.4],
    [4, 26.6, 10.8, 9.6],
    [10, 27.6, 8.6, 7.6],
    [14, 28.4, 6.4, 5.8],
  ]);

  // Bare vulture neck into fierce hooked-beak skull (z = 8..30, strictly ascending)
  const head = axialProfile([
    [8, 29.0, 5.4, 5.0],
    [14, 31.2, 4.8, 4.6],
    [19, 32.8, 5.2, 4.8],
    [24, 31.8, 3.8, 4.0],
    [28, 30.2, 2.4, 2.8],
    [30, 28.8, 1.6, 2.0],
  ]);

  // Broad wedge-shaped tail root (z = -38..-12, strictly ascending)
  const tail = axialProfile([
    [-38, 15.2, 5.8, 1.6],
    [-30, 16.4, 6.4, 2.0],
    [-22, 17.8, 5.8, 2.6],
    [-12, 19.8, 5.2, 3.6],
  ]);

  return { body, head, tail };
}

function buildSnowpeakHooktalonVultureRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 31, 19],
    lip: (z) => 31.2 - (z - 19) * 0.16,
    tip: 29.6,
    baleen: false,
    skin: (x, y, z, ny) => shadeHeadBeak(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
    lodStep: lodLevel >= 1 ? 2 : 1,
    voxelSize: VOXEL_SIZE,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'avian',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, back: 21, tip: 27 },
      limits: VULTURE_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
    }
  );

  const _pbrOrigBone = kernel.bone.bind(kernel);
  kernel.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _pbrOrigBone(bName, parent, origin, dims, anchor, sculptFn) : _pbrOrigBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x363b42, 'feather'], [0x453b35, 'feather'], [0x4a525c, 'feather'], [0x545e69, 'feather'], [0x616c78, 'feather'], [0x788594, 'feather'], [0x94a3b5, 'feather'], [0xb5c4d4, 'feather'], [0xd6e0eb, 'feather'], [0xe8eff7, 'feather'], [0x6e4744, 'skin_living'], [0x4f3332, 'skin_living'], [0x9c3e38, 'skin_living'], [0xc79238, 'plaster'], [0xe3a83b, 'plaster'], [0x4a341a, 'plaster'], [0x361820, 'skin_living'], [0x873b42, 'skin_living'], [0x2e2420, 'skin_living'], [0xc9686e, 'skin_living'], [0x1b1e24, 'plaster'], [0x4c5460, 'plaster']];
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
      const primary = /beak|talon|claw|toe/.test(bn) ? 'plaster' : /foot|tars|lower/.test(bn) ? 'scale' : /head|neck_0|jaw/.test(bn) ? 'skin_living' : 'feather';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = typeof sculptFn === 'function' ? sculptFn(g, ...rest) : undefined;
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let mk = _i6w12PickMat(rgb, primary);
          if (/foot|tars|leg_.*_lower/.test(bn) && mk === 'plaster' && (rgb & 0xffffff) !== 0x1b1e24 && (rgb & 0xffffff) !== 0x4c5460) {
            mk = 'scale';
          }
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

    const _origBone = kernel.bone.bind(kernel);
  kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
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
          for (let z = 23; z <= 24; z++) {
            for (let x = -2; x <= 2; x++) {
              const ax = Math.abs(x);
              const troughY = ax <= 1 ? 28 : 30;
              for (let y = troughY + 1; y <= 34; y++) clearSem(x, y, z);
              if (ax === 0) {
                stampSem(0, 27, z, evalColor(PAL.bareFold, 0, 27, z), 1);
                stampSem(0, 28, z, mouth.meta.tongue, 1);
              } else {
                stampSem(x, troughY, z, evalColor(PAL.bareFold, x, troughY, z), 1);
                stampSem(x, troughY - 1, z, evalColor(PAL.bareFold, x, troughY - 1, z), 1);
              }
            }
          }
          return;
        }
        // Strictly enclosed interior throat bulkhead (z = 19..21, x = -2..2, y = 28..32)
        for (let z = 19; z <= 21; z++) {
          for (let x = -2; x <= 2; x++) {
            for (let y = 28; y <= 32; y++) stampSem(x, y, z, mouth.meta.throat, 1);
            stampSem(x, 27, z, evalColor(PAL.bareFold, x, 27, z), 1);
            stampSem(x, 33, z, evalColor(PAL.bareFold, x, 33, z), 1);
          }
          for (const sx of [-3, 3]) {
            for (let y = 28; y <= 32; y++) stampSem(sx, y, z, evalColor(PAL.bareFold, sx, y, z), 1);
          }
        }
        // Interior-only vaulted palate at skull base (z = 23..24), capped above & sides by bare skull
        for (let z = 23; z <= 24; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const roofY = ax <= 1 ? 32 : 30;
            for (let y = 22; y < roofY; y++) clearSem(x, y, z);
            stampSem(x, roofY, z, ax === 0 ? mouth.meta.palate : evalColor(PAL.bareFold, x, roofY, z), 1);
            if (ax === 0) stampSem(0, 33, z, evalColor(PAL.bareFold, 0, 33, z), 1);
          }
        }
        for (let z = 24; z <= 27; z++) clearSem(0, 29, z);
        // Symmetric lodStep:2-aligned eyes: fill ENTIRE 2x2x2 bin (y=34..35, z=20..21) with a single uniform
        // high-contrast amber-gold iris color (0xf2b632) so both eyes match identically in +Z and 3/4.
        for (const s of [-1, 1]) {
          const ex = s * 4;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = -1; oz <= 1; oz++) {
                clearSem(ex + s * ox, 34 + oy, 21 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 34 + oy, 21 + oz, evalColor(PAL.bareFold, ex - s, 34 + oy, 21 + oz), 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                stampSem(ex + s * ox, 34 + oy, 20 + oz, 0xf2b632, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 34 + 2, 20 + oz, 0x3b3533, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 34 - 1, 20 + oz, 0x3b3533, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const part = sculptor(kernel);

  // 1. Pelvis & lower feathered rump (z = -18..0)
  part('pelvis', 'root', [0, 23, -8], [-14, 12, -20], [14, 36, 5], (draw) => {
    draw.loft(body, -18, 0, (x, y, z, ny) => shadeVultureBody(x, y, z, ny));
    const [pCy, pRx, pRy] = body(0);
    for (const [dz, sc] of [[1, 0.86], [2, 0.66], [3, 0.42]]) {
      draw.loft(() => [pCy, pRx * sc, pRy * sc], dz, dz, (x, y, z, ny) => shadeVultureBody(x, y, z, ny));
    }
    // Layered rump covert feathers
    for (const sx of [-1, 1]) {
      paintFeatherBlade(draw, [sx * 4.2, 26.8, -8.0], [sx * 5.6, 23.2, -16.8], 2.2, 1.1, PAL.inkBrown, 8);
    }
  });

  // 2. Broad wedge-shaped two-segment tail plumes (tail_0 -> tail_1)
  const tail0Plug = loftSocketPlug(tail, -16, 1, 0.32, 2);
  part('tail_0', 'pelvis', [0, 19, -16], [-12, 12, -28], [12, 26, -12], (draw) => {
    draw.loft(tail, -26, -14, (x, y, z, ny) =>
      ny > 0 ? evalColor(PAL.inkDark, x, y, z) : evalColor(PAL.slateShade, x, y, z)
    );
    tail0Plug.draw(draw.loft, (x, y, z) => evalColor(PAL.inkBrown, x, y, z));
  });

  const tail1Plug = loftSocketPlug(tail, -26, 1, 0.32, 2);
  part('tail_1', 'tail_0', [0, 17, -26], [-14, 10, -42], [14, 24, -22], (draw) => {
    draw.loft(tail, -38, -26, (x, y, z) => evalColor(PAL.inkDark, x, y, z));
    tail1Plug.draw(draw.loft, (x, y, z) => evalColor(PAL.inkDark, x, y, z));
    // Five broad overlapping wedge tail plumes with snow-ash tips
    for (const fx of [-6.4, -3.2, 0, 3.2, 6.4]) {
      const tipZ = -40.5 + Math.abs(fx) * 0.45;
      paintFeatherBlade(
        draw,
        [fx * 0.65, 16.8, -26.5],
        [fx, 14.6, tipZ],
        2.0,
        0.95,
        (x, y, z, t) => (t > 0.78 ? PAL.snowPale(x, y, z) : PAL.inkDark(x, y, z)),
        10
      );
    }
  });

  // 3. Hunched alpine vulture torso & fluffy snow-white neck ruff collar (z = 0..14)
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.34, 2);
  part('torso', 'pelvis', [0, 25, 0], [-16, 14, -4], [16, 40, 18], (draw) => {
    draw.loft(body, 0, 14, (x, y, z, ny) => shadeVultureBody(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeVultureBody(x, y, z, ny));

    // Iconic fluffy snow-white alpine vulture ruff encircling the shoulder collar
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rx = Math.sin(a) * 8.4;
      const ry = 29.6 + Math.cos(a) * 5.2;
      const rz = 11.4 + Math.cos(a) * 1.4;
      fillEllipsoid(draw, rx, ry, rz, 3.0, 2.8, 3.0, (x, y, z) =>
        i % 2 === 0 ? PAL.ruffFrost(x, y, z) : PAL.ruffWhite(x, y, z)
      );
    }
    // High hunched snow-grey mantle feather ridge
    fillEllipsoid(draw, 0, 34.8, 4.5, 8.6, 3.2, 7.6, PAL.snowGrey);
  });

  // 4. Bare wrinkled vulture neck (neck_0)
  const neckPlug = loftSocketPlug(body, 11, -1, 0.34, 2);
  part('neck_0', 'torso', [0, 29, 11], [-10, 20, 6], [10, 40, 20], (draw) => {
    draw.loft(head, 8, 17, (x, y, z, ny) => shadeBareNeck(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeVultureBody(x, y, z, ny));
    // Lower ruffled feather collar tucking into bare neck base
    fillEllipsoid(draw, 0, 28.6, 11.6, 7.4, 3.6, 3.4, PAL.ruffWhite);
  });

  // 5. Bare vulture head, brow ridges, fierce red eyes & steeply hooked golden beak
  const headPlug = loftSocketPlug(head, 15, -1, 0.32, 2);
  part('head', 'neck_0', [0, 32, 16], [-10, 22, 12], [10, 42, 34], (draw) => {
    draw.loft(head, 15, 30, (x, y, z, ny) => (z >= 22 && y < 30 ? null : shadeBareNeck(x, y, z, ny)));
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeBareNeck(x, y, z, ny));

    // Steeply hooked golden-amber carrion beak tip curving downward
    fillCapsule(
      draw,
      [0, 31.8, 25.0],
      [0, 30.2, 30.8],
      2.6,
      1.6,
      (x, y, z, t) => (t > 0.6 ? PAL.beakGold(x, y, z) : PAL.beakBright(x, y, z)),
      8
    );
    fillCapsule(
      draw,
      [0, 30.2, 30.8],
      [0, 26.2, 31.8],
      1.6,
      1.05,
      (x, y, z, t) => (t > 0.45 ? PAL.beakTip(x, y, z) : PAL.beakGold(x, y, z)),
      8
    );

    // Overhanging rocky-slate brow ridges (eyes owned exclusively by aligned stampSem pass)
    for (const sx of [-1, 1]) {
      fillEllipsoid(draw, sx * 4.0, 35.6, 20.6, 2.0, 1.3, 3.0, PAL.bareFold);
    }
  });

  // 6. Articulated lower beak mandible
  part('jaw', 'head', [0, 30, 19], [-6, 24, 16], [6, 34, 32], (draw) => {
    draw.loft(head, 19, 30, (x, y, z, ny) => (y >= 30 ? null : shadeBareNeck(x, y, z, ny)));
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.656, 31, 19, 1.75], [1.656, 31, 19, 1.75]], PAL.bareFold);
    // Solid lower golden beak keel so LOD1 remains crisp and non-empty
    fillCapsule(
      draw,
      [0, 28.4, 21.2],
      [0, 27.6, 28.8],
      2.2,
      1.1,
      (x, y, z, t) => (t > 0.72 ? PAL.beakTip(x, y, z) : PAL.beakGold(x, y, z)),
      8
    );
  });

  // 7. Mandatory 4-segment folded soaring vulture wings (wing_{L,R}_{shoulder,inner,wrist,tip})
  for (const side of [
    { key: 'L', sx: 1 },
    { key: 'R', sx: -1 },
  ]) {
    const { key, sx } = side;
    const pSh = [sx * 9, 28, 6];
    const pIn = [sx * 19, 30, 2];
    const pWr = [sx * 31, 31, 4];
    const pTp = [sx * 44, 30, 1];

    // Segment 1: wing_{L,R}_shoulder (snow-dusted mantle coverts)
    part(
      `wing_${key}_shoulder`,
      'torso',
      pSh,
      [evenLo(Math.min(pSh[0], pIn[0]) - 4), 18, -8],
      [Math.ceil(Math.max(pSh[0], pIn[0]) + 4), 38, 12],
      (draw) => {
        fillCapsule(draw, pSh, pIn, 3.8, 3.2, PAL.snowGrey, 10);
        for (let i = 0; i < 3; i++) {
          const t = i / 2;
          const bx = pSh[0] + (pIn[0] - pSh[0]) * t;
          const by = pSh[1] + (pIn[1] - pSh[1]) * t;
          const bz = pSh[2] + (pIn[2] - pSh[2]) * t;
          paintFeatherBlade(
            draw,
            [bx, by + 0.6, bz],
            [bx + sx * 1.5, by - 3.6, bz - 9.2],
            2.4,
            1.1,
            (x, y, z, ft) => (ft > 0.55 ? PAL.inkBrown(x, y, z) : PAL.snowSilver(x, y, z)),
            9
          );
        }
      }
    );

    // Segment 2: wing_{L,R}_inner (broad snow-grey coverts + ink-brown secondaries)
    part(
      `wing_${key}_inner`,
      `wing_${key}_shoulder`,
      pIn,
      [evenLo(Math.min(pIn[0], pWr[0]) - 4), 16, -14],
      [Math.ceil(Math.max(pIn[0], pWr[0]) + 4), 38, 10],
      (draw) => {
        fillCapsule(draw, pIn, pWr, 3.1, 2.6, PAL.snowSilver, 10);
        for (let i = 0; i < 5; i++) {
          const t = i / 4;
          const bx = pIn[0] + (pWr[0] - pIn[0]) * t;
          const by = pIn[1] + (pWr[1] - pIn[1]) * t;
          const bz = pIn[2] + (pWr[2] - pIn[2]) * t;
          paintFeatherBlade(
            draw,
            [bx, by, bz],
            [bx + sx * 1.4, by - 4.2, bz - 12.8],
            2.3,
            1.0,
            (x, y, z, ft) =>
              ft < 0.38 ? PAL.snowPale(x, y, z) : ft > 0.72 ? PAL.inkDark(x, y, z) : PAL.inkBrown(x, y, z),
            10
          );
        }
      }
    );

    // Segment 3: wing_{L,R}_wrist (carpal joint + outer secondary & primary base coverts)
    part(
      `wing_${key}_wrist`,
      `wing_${key}_inner`,
      pWr,
      [evenLo(Math.min(pWr[0], pTp[0]) - 4), 16, -14],
      [Math.ceil(Math.max(pWr[0], pTp[0]) + 4), 38, 10],
      (draw) => {
        fillCapsule(draw, pWr, pTp, 2.5, 1.9, PAL.slateMid, 10);
        for (let i = 0; i < 5; i++) {
          const t = i / 4;
          const bx = pWr[0] + (pTp[0] - pWr[0]) * t;
          const by = pWr[1] + (pTp[1] - pWr[1]) * t;
          const bz = pWr[2] + (pTp[2] - pWr[2]) * t;
          paintFeatherBlade(
            draw,
            [bx, by, bz],
            [bx + sx * 2.8, by - 3.6, bz - 12.2],
            2.1,
            0.95,
            (x, y, z, ft) => (ft < 0.3 ? PAL.snowGrey(x, y, z) : PAL.inkDark(x, y, z)),
            10
          );
        }
      }
    );

    // Segment 4: wing_{L,R}_tip (deeply slotted splayed thermal-soaring primary pinions)
    const tipMinX = evenLo(Math.min(pTp[0] - 4, pTp[0] + sx * 14));
    const tipMaxX = Math.ceil(Math.max(pTp[0] + 4, pTp[0] + sx * 14));
    part(
      `wing_${key}_tip`,
      `wing_${key}_wrist`,
      pTp,
      [tipMinX, 18, -14],
      [tipMaxX, 38, 10],
      (draw) => {
        fillEllipsoid(draw, pTp[0], pTp[1], pTp[2], 2.2, 1.6, 2.2, PAL.slateMid);
        // Six splayed dark ink-brown/charcoal soaring finger pinions
        for (let i = 0; i < 6; i++) {
          const spread = (i - 2.2) * 0.22;
          const len = 12.6 - Math.abs(i - 2) * 1.1;
          const tipX = pTp[0] + sx * len * Math.cos(spread);
          const tipY = pTp[1] + 1.8 - i * 0.7;
          const tipZ = pTp[2] - len * Math.sin(spread) - i * 1.4;
          paintFeatherBlade(
            draw,
            [pTp[0], pTp[1], pTp[2] - i * 0.5],
            [tipX, tipY, tipZ],
            1.65,
            0.85,
            (x, y, z, ft) => (ft > 0.75 ? PAL.inkDark(x, y, z) : PAL.inkBrown(x, y, z)),
            10
          );
        }
      }
    );
  }

  // 8. Shaggy feathered thighs, golden scaled tarsi & curved hook-talons (strictly grounded at y = 0)
  for (const side of [
    { key: 'L', sx: 1 },
    { key: 'R', sx: -1 },
  ]) {
    const { key, sx } = side;
    const hip = [sx * 6, 18, -2];
    const knee = [sx * 7, 10, -4];
    const ankle = [sx * 7, 4, -1];

    // Shaggy feathered vulture drumstick
    part(
      `leg_${key}_upper`,
      'pelvis',
      hip,
      [evenLo(hip[0] - 5), 6, -10],
      [Math.ceil(hip[0] + 5), 24, 6],
      (draw) => {
        fillCapsule(
          draw,
          hip,
          knee,
          4.2,
          2.8,
          (x, y, z, t) => (t > 0.65 ? PAL.snowGrey(x, y, z) : PAL.ruffWhite(x, y, z)),
          10
        );
      }
    );

    // Golden-amber scaled tarsus
    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      knee,
      [evenLo(knee[0] - 4), 2, -8],
      [Math.ceil(knee[0] + 4), 14, 4],
      (draw) => {
        fillCapsule(draw, knee, ankle, 2.2, 1.9, PAL.beakGold, 10);
      }
    );

    // Foot with 3 forward hooked talons + 1 heavy rear hallux strictly flush at y = 0
    part(
      `foot_${key}`,
      `leg_${key}_lower`,
      ankle,
      [evenLo(ankle[0] - 6), 0, -10],
      [Math.ceil(ankle[0] + 6), 8, 12],
      (draw) => {
        // Central scaly foot pad grounded at y = 0 and y = 1
        fillEllipsoid(draw, ankle[0], 2.0, ankle[2] + 0.5, 2.6, 2.0, 2.8, PAL.beakGold);
        for (let pz = Math.floor(ankle[2] - 2); pz <= Math.ceil(ankle[2] + 3); pz++) {
          for (let px = Math.floor(ankle[0] - 2); px <= Math.ceil(ankle[0] + 2); px++) {
            draw.point(px, 0, pz, evalColor(PAL.beakGold, px, 0, pz));
            draw.point(px, 1, pz, evalColor(PAL.beakBright, px, 1, pz));
          }
        }

        // Three long forward toes ending in arched curved obsidian hook-talons
        for (const toe of [
          { dx: -2.6, dz: 6.4 },
          { dx: 0, dz: 7.8 },
          { dx: 2.6, dz: 6.4 },
        ]) {
          const midX = ankle[0] + toe.dx * 0.72;
          const midZ = ankle[2] + toe.dz * 0.68;
          const tipX = ankle[0] + toe.dx;
          const tipZ = ankle[2] + toe.dz;
          fillCapsule(draw, [ankle[0], 1.6, ankle[2] + 1.0], [midX, 1.4, midZ], 1.15, 0.95, PAL.beakGold, 7);
          fillCapsule(
            draw,
            [midX, 1.4, midZ],
            [tipX, 0.4, tipZ],
            0.95,
            0.55,
            (x, y, z, t) => (t > 0.4 ? PAL.talonDark(x, y, z) : PAL.talonEdge),
            7
          );
          draw.point(Math.round(tipX), 0, Math.round(tipZ), evalColor(PAL.talonDark, tipX, 0, tipZ));
        }

        // Heavy rear gripping hallux hook-talon
        fillCapsule(draw, [ankle[0], 1.6, ankle[2] - 1.2], [ankle[0], 1.2, ankle[2] - 4.8], 1.1, 0.85, PAL.beakGold, 6);
        fillCapsule(draw, [ankle[0], 1.2, ankle[2] - 4.8], [ankle[0], 0.3, ankle[2] - 7.2], 0.9, 0.55, PAL.talonDark, 6);
        draw.point(Math.round(ankle[0]), 0, Math.round(ankle[2] - 7.2), evalColor(PAL.talonDark, ankle[0], 0, ankle[2] - 7));
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(options = {}) {
  return buildSnowpeakHooktalonVultureRig(ASSET_ID, {
    lodLevel: 0,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    ...options,
  });
}

function _w7b_orig_createInstance(options = {}) {
  return buildVisual(options);
}

function _w7b_orig_build(idOrCtx = ASSET_ID, ctx = {}) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : ctx;
  return buildVisual(opts);
}

export const HOOKTALON_VULTURE_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '雪峰钩爪秃鹫',
  nameEn: 'Snowpeak Hooktalon Vulture',
  packId: PACK_ID,
  speciesId: 'snowpeak_hooktalon_vulture',
  rigCategory: 'avian',
  sizeTier: 'large_beast',
  threatRank: 'C',
  habitatBiome: 'alpine_snowline',
  breakableParts: ['hook_talons', 'soaring_wing_pinions'],
  weaknessDamageType: 'flashbang',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildSnowpeakHooktalonVultureRig(ASSET_ID, {
      lodLevel: 0,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      motionFit: MOTION_FIT,
      ...opts,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '雪峰钩爪秃鹫',
  nameEn: 'Snowpeak Hooktalon Vulture',
  lore: '盘旋在万仞冰崖上升气流中的高海拔大型猛禽，披覆雪灰与墨褐层叠飞羽及蓬松雪白颈领，裸颈之上生有金褐弯钩巨喙与可轻易抓起岩羊的弯钩利爪。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 2.74, h: 1.01, d: 1.82 }),
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'alpine_snowline',
    'hooktalon_vulture',
    'avian_raptor',
    'winged',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 164,
    maxPrimitives: 228,
    sharedMaterialKeys: Object.freeze(['feather', 'plaster', 'stone', 'snow', 'glaze', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'large_beast',
    threatRank: 'C',
    habitatBiome: 'alpine_snowline',
    breakableParts: Object.freeze(['hook_talons', 'soaring_wing_pinions']),
    weaknessDamageType: 'flashbang',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'snowpeak_hooktalon_vulture',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: HOOKTALON_VULTURE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
