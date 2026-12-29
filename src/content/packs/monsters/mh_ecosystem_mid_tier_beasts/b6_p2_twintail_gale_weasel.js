/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_twintail_gale_weasel.js
 * S5_PHASE2 Wave P2F40 Seat neon01:
 * `c11_mhb_mon_twintail_gale_weasel` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 双尾疾风鼬 / 双尾镰风鼬 / Twintail Gale Weasel.
 *
 * Creature V3.2 upgrades:
 * - Lithe, streamlined gale-element mustelid lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) with cyan-grey dorsal fur, mist-white belly plumage, and swept
 *   luminous gale-teal wind streaks.
 * - Sharp predator muzzle with fanged jaws articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`), piercing amber-gold eyes, and wind-tufted
 *   swept-back ears.
 * - Symmetrical twin 3-segment flowing wind tails (`tail_L_0 -> tail_L_1 -> tail_L_2` and
 *   `tail_R_0 -> tail_R_1 -> tail_R_2`) sweeping gracefully outward and ending in flat bone-white
 *   and gale-cyan crescent wind-sickle blades.
 * - Nimble clawed predator limbs (`leg_{FL,FR,BL,BR}_{upper,lower} -> paw_*`) strictly flush
 *   at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` and `motionFit`
 *   (`preset: 'canid'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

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
  clade: "mustelid_otter",
  archetype: "digitigrade_predator",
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
      eyelidHex: "#46382c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#e8b23c",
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
        -0.132,
        0.022,
        0.154
      ],
      "max": [
        -0.088,
        0.066,
        0.198
      ]
    },
    "center": [
      -0.11,
      0.044,
      0.176
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#f0a629",
    "eyelidHex": "#6b7c74",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.11,
        0.022,
        0.154
      ],
      "max": [
        0.154,
        0.066,
        0.198
      ]
    },
    "center": [
      0.132,
      0.044,
      0.176
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#f0a629",
    "eyelidHex": "#6b7c74",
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


export const ASSET_ID = 'c11_mhb_mon_twintail_gale_weasel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.022;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'attack_bite',
  'attack_charge',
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
      min: Object.freeze([-0.154, 0, 0.154]),
      max: Object.freeze([-0.066, 0.088, 0.198]),
    }),
    center: Object.freeze([-0.11, 0.044, 0.176]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xf0a629,
    eyelidHex: 0x6b7c74,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.088, 0, 0.154]),
      max: Object.freeze([0.176, 0.088, 0.198]),
    }),
    center: Object.freeze([0.132, 0.044, 0.176]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xf0a629,
    eyelidHex: 0x6b7c74,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "nimble_stab",
  emergentActions: Object.freeze(["paw_lick_groom", "dust_bathe", "sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'canid',
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 2.32,
  sway: 0.056,
  lateral: 0.024,
  counter: 0.048,
  tailLag: 0.62,
  crestLag: 0.24,
  curiosity: 0.34,
  breathHz: 0.62,
  breath: 0.016,
  jawOpen: 0.46,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.3,
  availableActions: AVAILABLE_ACTIONS,
});

const WEASEL_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.34, 0.36], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.52], ry: [-0.5, 0.5], rz: [-0.26, 0.26], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  tail_L_0: jointLimits('tail_L_0', false, { rx: [-0.42, 0.46], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.48 }),
  tail_L_1: jointLimits('tail_L_1', false, { rx: [-0.44, 0.48], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.52 }),
  tail_L_2: jointLimits('tail_L_2', false, { rx: [-0.4, 0.46], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.54 }),
  tail_R_0: jointLimits('tail_R_0', false, { rx: [-0.42, 0.46], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.48 }),
  tail_R_1: jointLimits('tail_R_1', false, { rx: [-0.44, 0.48], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.52 }),
  tail_R_2: jointLimits('tail_R_2', false, { rx: [-0.4, 0.46], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.54 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 14 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official PAL_GALE_WEASEL from midTierBeastSpecs.js
const PAL = Object.freeze({
  // Deep slate-teal markings & streamlined cyan-grey fur
  furDeep: paint('fur', 0x22292e),
  furDark: paint('fur', 0x354047),
  furSlate: paint('fur', 0x4b5c66),
  furStorm: paint('fur', 0x556873),
  furGaleMid: paint('fur', 0x607682),
  furGaleLight: paint('fur', 0x7a96a3),
  furMist: paint('fur', 0x8fb0bf),
  furPale: paint('fur', 0xb5cfd9),
  // Pale mist-white chest, belly & ear/tail plumes
  bellyWhite: paint('fur', 0xd9e3e8),
  bellySnow: paint('fur', 0xf2f7fa),
  // Luminous gale-teal wind streak & sickle blade edge
  galeCyan: paint('glaze', 0x5ce0d4),
  bladeBone: paint('ashlar', 0xe6eff2),
  // Sharp amber-gold predator eyes & fangs
  eyeAmber: 0xffbd38,
  eyePupil: 0x15191f,
  eyeGlint: 0xffffff,
  fangWhite: 0xf7fbff,
  noseDark: 0x1e2429,
  // Oral cavity
  throat: 0x3b1b26,
  palate: 0x8c4252,
  gum: 0x2e2420,
  tongue: 0xd17382,
  // Agile dark-slate predator claws
  clawDark: paint('ashlar', 0x1e242a),
  clawRim: 0x607280,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeWeaselCoat(x, y, z, ny = 0) {
  if (ny < -0.22) {
    return evalColor(ny < -0.55 ? PAL.bellySnow : PAL.bellyWhite, x, y, z);
  }
  // Swept aerodynamic gale-cyan wind streaks along the flanks
  const streak = Math.sin(z * 0.28 - Math.abs(x) * 0.42);
  if (Math.abs(streak) < 0.14 && ny > 0.05 && ny < 0.55) {
    return evalColor(PAL.galeCyan, x, y, z);
  }
  if (ny > 0.62 && Math.abs(x) < 2.8) {
    return evalColor(PAL.furSlate, x, y, z);
  }
  if (ny > 0.25) {
    return evalColor(PAL.furGaleMid, x, y, z);
  }
  return evalColor(PAL.furPale, x, y, z);
}

function shadeHeadCoat(x, y, z, ny = 0) {
  if (ny < -0.18) return evalColor(PAL.bellySnow, x, y, z);
  if (z > 25 && Math.abs(x) < 2.2 && ny > 0.2) return evalColor(PAL.furSlate, x, y, z);
  if (Math.abs(x) > 3.2 && ny > 0.05 && z > 20 && z < 28) return evalColor(PAL.galeCyan, x, y, z);
  return evalColor(ny > 0.35 ? PAL.furGaleLight : PAL.furPale, x, y, z);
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

function paintSickleBlade(draw, a, b, width, thick, shadeFn, steps = 12) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const w = Math.max(0.8, width * Math.sin(Math.min(1, t * 0.92 + 0.12) * Math.PI));
    fillEllipsoid(
      draw,
      cx,
      cy,
      cz,
      w,
      thick,
      Math.max(0.9, width * 0.65 * (1 - t * 0.4)),
      (x, y, z) => evalColor(shadeFn, x, y, z, t)
    );
  }
}

function buildProfiles() {
  // Long, lithe, agile mustelid body (z = -22..+18, strictly ascending)
  const body = axialProfile([
    [-22, 14.8, 5.4, 4.8],
    [-14, 15.8, 7.2, 6.4],
    [-6, 16.4, 6.8, 6.0],
    [2, 16.8, 7.2, 6.6],
    [10, 17.8, 7.8, 7.2],
    [18, 19.2, 5.8, 5.4],
  ]);

  // Sinuous neck into sharp agile mustelid head & muzzle (z = 12..34, strictly ascending)
  const head = axialProfile([
    [12, 19.6, 5.2, 4.8],
    [18, 21.2, 5.4, 4.8],
    [24, 20.4, 4.8, 4.4],
    [29, 19.4, 3.6, 3.6],
    [34, 18.8, 2.6, 2.6],
  ]);

  return { body, head };
}

function buildTwintailGaleWeaselRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 19.8, 20.0],
    lip: (z) => 19.0 - (z - 20.0) * 0.06,
    tip: 33.4,
    baleen: false,
    voxelSize: VOXEL_SIZE,
    lodStep: 2,
    skin: (x, y, z, ny) => shadeHeadCoat(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const isOral = (c) => c === mouth.meta.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'quadruped',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, tip: 33 },
      limits: WEASEL_JOINT_LIMITS,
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

const _I6W12_SEM_PAL = [[0x22292e, 'fur'], [0x354047, 'fur'], [0x4b5c66, 'fur'], [0x556873, 'fur'], [0x607682, 'fur'], [0x7a96a3, 'fur'], [0x8fb0bf, 'fur'], [0xb5cfd9, 'fur'], [0xd9e3e8, 'fur'], [0xf2f7fa, 'fur'], [0x5ce0d4, 'emissive_rune'], [0xe6eff2, 'plaster'], [0xf7fbff, 'plaster'], [0x1e2429, 'skin_living'], [0x3b1b26, 'skin_living'], [0x8c4252, 'skin_living'], [0x2e2420, 'skin_living'], [0xd17382, 'skin_living'], [0x1e242a, 'plaster'], [0x607280, 'plaster']];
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
      const primary = /claw|fang/.test(bn) ? 'plaster' : 'fur';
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
          for (let z = 27; z <= 30; z++) {
            for (let x = -2; x <= 2; x++) {
              const ax = Math.abs(x);
              const troughY = ax === 0 ? 17 : ax === 1 ? 18 : 20;
              for (let y = troughY + 1; y <= 22; y++) clearSem(x, y, z);
              stampSem(x, 16, z, PAL.bellySnow(x, 16, z), 1);
              if (ax === 0) {
                stampSem(0, troughY, z, mouth.meta.tongue, 1);
              } else {
                for (let y = 17; y <= troughY; y++) {
                  stampSem(x, y, z, ax === 2 ? shadeHeadCoat(x, y, z, 0) : PAL.bellySnow(x, y, z), 1);
                }
              }
            }
          }
          for (let z = 31; z <= 33; z++) {
            stampSem(0, 16, z, PAL.bellySnow(0, 16, z), 1);
            stampSem(0, 17, z, PAL.bellySnow(0, 17, z), 1);
          }
          return;
        }
        // Interior-only throat bulkhead at z = 20 enclosed above white throat fur (y = 16) and cheeks (|x| = 3)
        for (let x = -2; x <= 2; x++) {
          for (let y = 17; y <= 21; y++) stampSem(x, y, 20, mouth.meta.throat, 1);
          stampSem(x, 16, 20, PAL.bellySnow(x, 16, 20), 1);
        }
        for (const s of [-1, 1]) {
          for (let y = 17; y <= 21; y++) stampSem(s * 3, y, 20, PAL.bellySnow(s * 3, y, 20), 1);
        }
        // Vaulted interior palate at z = 27..30 enclosed beneath snout fur bridge (y = 22)
        for (let z = 27; z <= 30; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const roofY = ax === 0 ? 21 : ax === 1 ? 19 : 18;
            for (let y = 12; y < roofY; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, roofY, z, mouth.meta.palate, 1);
              stampSem(0, roofY + 1, z, shadeHeadCoat(0, roofY + 1, z, 0.5), 1);
            } else {
              stampSem(x, roofY, z, shadeHeadCoat(x, roofY, z, 0), 1);
              for (let y = roofY + 1; y <= 21; y++) stampSem(x, y, z, shadeHeadCoat(x, y, z, 0.2), 1);
            }
          }
        }
        for (let z = 31; z <= 33; z++) {
          stampSem(0, 21, z, shadeHeadCoat(0, 21, z, 0.4), 1);
        }
        // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 22 + oy, 25 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 22 + oy, 25 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 22 + oy, 25 + oz, isPupil ? 0x181410 : 0xf0a629, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 22 + 2, 25 + oz, 0x6b7c74, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 22 - 1, 25 + oz, 0x6b7c74, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const part = sculptor(kernel);

  // 1. Sleek pelvis & haunches (z = -22..0)
  part('pelvis', 'root', [0, 16, -10], [-12, 8, -24], [12, 26, 4], (draw) => {
    draw.loft(body, -22, 0, (x, y, z, ny) => shadeWeaselCoat(x, y, z, ny));
    // Swept-back wind fur tufts on haunches
    for (const sx of [-1, 1]) {
      fillCapsule(draw, [sx * 5.2, 18.2, -12.0], [sx * 7.8, 20.4, -19.5], 2.0, 0.9, PAL.furPale, 8);
    }
  });

  // 2. Symmetrical twin 3-segment flowing wind tails (tail_L_0..2 & tail_R_0..2)
  for (const side of [
    { key: 'L', sx: 1 },
    { key: 'R', sx: -1 },
  ]) {
    const { key, sx } = side;
    const p0 = [sx * 3.6, 15.6, -20];
    const p1 = [sx * 9.2, 18.4, -30];
    const p2 = [sx * 14.8, 23.2, -40];
    const p3 = [sx * 17.6, 28.0, -52];

    // Tail base segment
    part(
      `tail_${key}_0`,
      'pelvis',
      p0,
      [evenLo(Math.min(p0[0], p1[0]) - 4), 10, -34],
      [Math.ceil(Math.max(p0[0], p1[0]) + 4), 24, -16],
      (draw) => {
        fillCapsule(
          draw,
          p0,
          p1,
          3.2,
          2.8,
          (x, y, z, t) => (t > 0.6 ? PAL.furPale(x, y, z) : PAL.furGaleMid(x, y, z)),
          12
        );
        // Wind-streak fin along outer edge
        fillCapsule(draw, [p0[0] + sx * 1.4, p0[1] + 1.2, p0[2] - 2], [p1[0] + sx * 1.8, p1[1] + 1.4, p1[2]], 1.4, 1.1, PAL.galeCyan, 8);
      }
    );

    // Tail mid segment (plumed wind ribbon)
    part(
      `tail_${key}_1`,
      `tail_${key}_0`,
      p1,
      [evenLo(Math.min(p1[0], p2[0]) - 5), 14, -44],
      [Math.ceil(Math.max(p1[0], p2[0]) + 5), 30, -26],
      (draw) => {
        fillCapsule(
          draw,
          p1,
          p2,
          2.8,
          2.4,
          (x, y, z, t) => (t > 0.5 ? PAL.bellyWhite(x, y, z) : PAL.furPale(x, y, z)),
          12
        );
        // Flowing cyan gale plume ridge
        fillCapsule(
          draw,
          [p1[0] + sx * 1.6, p1[1] + 1.5, p1[2] - 1],
          [p2[0] + sx * 2.2, p2[1] + 2.0, p2[2] - 1],
          1.5,
          1.3,
          PAL.galeCyan,
          10
        );
      }
    );

    // Tail tip segment (flat bone-white & gale-cyan crescent wind-sickle blade)
    part(
      `tail_${key}_2`,
      `tail_${key}_1`,
      p2,
      [evenLo(Math.min(p2[0], p3[0]) - 6), 18, -56],
      [Math.ceil(Math.max(p2[0], p3[0]) + 6), 34, -36],
      (draw) => {
        fillCapsule(draw, p2, p3, 2.2, 1.3, PAL.bellySnow, 10);
        paintSickleBlade(
          draw,
          [p2[0] + sx * 0.8, p2[1] + 0.8, p2[2] - 1.0],
          [p3[0] + sx * 2.4, p3[1] + 2.0, p3[2] - 2.0],
          3.4,
          1.2,
          (x, y, z, t) =>
            t > 0.62 ? PAL.galeCyan(x, y, z) : t < 0.25 ? PAL.furGaleLight(x, y, z) : PAL.bladeBone(x, y, z),
          12
        );
      }
    );
  }

  // 3. Lithe elongated torso & windswept shoulder ruff (z = 0..18)
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.34, 2);
  part('torso', 'pelvis', [0, 17, 0], [-12, 8, -4], [12, 28, 20], (draw) => {
    draw.loft(body, 0, 18, (x, y, z, ny) => shadeWeaselCoat(x, y, z, ny));
    for (const sx of [-1, 1]) {
      __w17cSweep(draw.point, [
        [sx * 4.5, 21.5, 15.0, 1.85],
        [sx * 7.6, 20.5, 9.0, 2.8],
        [sx * 6.8, 19.5, 2.5, 2.4],
      ], (x, y, z, ny) => shadeWeaselCoat(x, y, z, ny));
    }
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeWeaselCoat(x, y, z, ny));

    // Windswept pale-white & cyan shoulder mane streaks
    fillCapsule(draw, [0, 23.4, 14.0], [0, 25.8, 3.0], 2.4, 1.1, PAL.bellySnow, 10);
    for (const sx of [-1, 1]) {
      fillCapsule(draw, [sx * 5.8, 21.0, 13.5], [sx * 8.6, 22.8, 3.5], 2.0, 0.9, PAL.galeCyan, 8);
    }
  });

  // 4. Agile arched neck (neck_0)
  const neckPlug = loftSocketPlug(body, 15, -1, 0.32, 2);
  part('neck_0', 'torso', [0, 19, 15], [-10, 12, 10], [10, 28, 22], (draw) => {
    draw.loft(head, 12, 19, (x, y, z, ny) => shadeHeadCoat(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeWeaselCoat(x, y, z, ny));
    // Soft snow-white throat ruff
    fillEllipsoid(draw, 0, 16.4, 16.2, 4.6, 3.2, 3.8, PAL.bellySnow);
  });

  // 5. Sharp mustelid head, wind-tufted ears, amber eyes & upper fanged muzzle
  const headPlug = loftSocketPlug(head, 17, -1, 0.3, 2);
  part('head', 'neck_0', [0, 21, 18], [-12, 12, 14], [12, 34, 36], (draw) => {
    draw.loft(head, 17, 34, (x, y, z, ny, nx, depth) => {
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOral(c) ? shadeHeadCoat(x, y, z, ny) : c;
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeHeadCoat(x, y, z, ny));

    // Swept-back gale-weasel ears crowned with flowing cyan-white wind tufts
    for (const sx of [-1, 1]) {
      fillCapsule(
        draw,
        [sx * 4.2, 24.4, 19.6],
        [sx * 7.6, 29.8, 15.4],
        2.0,
        0.95,
        (x, y, z, t) => (t > 0.65 ? PAL.furDeep(x, y, z) : PAL.furGaleMid(x, y, z)),
        9
      );
      // Swept-back wind ear-tufts
      fillCapsule(
        draw,
        [sx * 6.8, 28.4, 16.2],
        [sx * 10.2, 31.6, 12.2],
        1.25,
        0.6,
        (x, y, z, t) => (t > 0.45 ? PAL.galeCyan(x, y, z) : PAL.bellySnow(x, y, z)),
        7
      );

      // Cheek wind-whisker ruffs
      fillCapsule(draw, [sx * 4.6, 19.8, 22.8], [sx * 8.2, 19.4, 17.6], 1.5, 0.7, PAL.bellySnow, 7);

      // Fierce amber-gold predator eyes
      draw.point(sx * 4.5, 22.0, 25.0, PAL.eyeAmber, 'eye_cornea');
      draw.point(sx * 4.5, 22.0, 25.8, PAL.eyePupil);
      draw.point(sx * 4.6, 22.6, 25.2, PAL.eyeGlint, 'eye_cornea');

      // Sharp upper canine fangs
      draw.point(sx * 2.2, 18.2, 30.2, PAL.fangWhite);
      draw.point(sx * 2.2, 17.2, 30.2, PAL.fangWhite);
      draw.point(sx * 2.5, 18.2, 27.4, PAL.fangWhite);
    }

    // Sleek dark predator nose tip
    fillEllipsoid(draw, 0, 19.8, 33.8, 1.8, 1.3, 1.2, PAL.noseDark);
  });

  // 6. Articulated lower jaw via oralSculpt
  part('jaw', 'head', [0, 19, 20], [-6, 12, 18], [6, 22, 35], (draw) => {
    draw.loft(head, 20, 34, (x, y, z, ny, nx, depth) => {
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOral(c) ? shadeHeadCoat(x, y, z, ny) : c;
    });
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w17cSweep(draw.point, [[-1.614, 19.8, 20, 1.25], [1.614, 19.8, 20, 1.25]], PAL.bellySnow);
    // Solid pale-white lower chin mandible for crisp LOD1 retention
    fillCapsule(draw, [0, 17.0, 22.5], [0, 16.8, 31.4], 2.2, 1.2, PAL.bellySnow, 8);
    for (const sx of [-1, 1]) {
      draw.point(sx * 1.9, 18.2, 30.6, PAL.fangWhite);
    }
  });

  // 7. Four agile clawed predator limbs strictly grounded at y = 0 on both LOD0 and LOD1
  const limbs = [
    {
      prefix: 'FL',
      parent: 'torso',
      sx: 1,
      hip: [7, 15, 11],
      knee: [8, 9, 10],
      ankle: [7, 4, 12],
      isFront: true,
    },
    {
      prefix: 'FR',
      parent: 'torso',
      sx: -1,
      hip: [-7, 15, 11],
      knee: [-8, 9, 10],
      ankle: [-7, 4, 12],
      isFront: true,
    },
    {
      prefix: 'BL',
      parent: 'pelvis',
      sx: 1,
      hip: [7, 15, -13],
      knee: [8, 9, -15],
      ankle: [7, 4, -13],
      isFront: false,
    },
    {
      prefix: 'BR',
      parent: 'pelvis',
      sx: -1,
      hip: [-7, 15, -13],
      knee: [-8, 9, -15],
      ankle: [-7, 4, -13],
      isFront: false,
    },
  ];

  for (const l of limbs) {
    const { prefix, parent, sx, hip, knee, ankle, isFront } = l;

    part(
      `leg_${prefix}_upper`,
      parent,
      hip,
      [evenLo(Math.min(hip[0], knee[0]) - 4), 6, evenLo(Math.min(hip[2], knee[2]) - 5)],
      [Math.ceil(Math.max(hip[0], knee[0]) + 4), 20, Math.ceil(Math.max(hip[2], knee[2]) + 5)],
      (draw) => {
        fillCapsule(
          draw,
          hip,
          knee,
          isFront ? 3.2 : 3.6,
          2.4,
          (x, y, z) => (x * sx > Math.abs(hip[0]) ? PAL.furGaleMid(x, y, z) : PAL.furPale(x, y, z)),
          10
        );
      }
    );

    part(
      `leg_${prefix}_lower`,
      `leg_${prefix}_upper`,
      knee,
      [evenLo(Math.min(knee[0], ankle[0]) - 4), 2, evenLo(Math.min(knee[2], ankle[2]) - 5)],
      [Math.ceil(Math.max(knee[0], ankle[0]) + 4), 13, Math.ceil(Math.max(knee[2], ankle[2]) + 5)],
      (draw) => {
        fillCapsule(
          draw,
          knee,
          ankle,
          2.3,
          1.9,
          (x, y, z, t) => (t > 0.65 ? PAL.furDark(x, y, z) : PAL.furPale(x, y, z)),
          10
        );
        // Swept gale-white wrist/hock feather tuft
        fillCapsule(
          draw,
          [knee[0], knee[1] - 0.8, knee[2] - 1.2],
          [knee[0] + sx * 1.2, knee[1] + 0.6, knee[2] - 4.4],
          1.2,
          0.6,
          PAL.galeCyan,
          6
        );
      }
    );

    part(
      `paw_${prefix}`,
      `leg_${prefix}_lower`,
      ankle,
      [evenLo(ankle[0] - 4), 0, evenLo(ankle[2] - 4)],
      [Math.ceil(ankle[0] + 4), 7, Math.ceil(ankle[2] + 7)],
      (draw) => {
        fillEllipsoid(draw, ankle[0], 1.8, ankle[2] + 1.0, 2.4, 1.8, 3.0, PAL.furDark);
        // Flat grounded sole pad anchored at y = 0 and y = 1 for exact dual-LOD grounding
        for (let pz = Math.floor(ankle[2] - 1); pz <= Math.ceil(ankle[2] + 3); pz++) {
          for (let px = Math.floor(ankle[0] - 2); px <= Math.ceil(ankle[0] + 2); px++) {
            draw.point(px, 0, pz, evalColor(PAL.furDeep, px, 0, pz));
            draw.point(px, 1, pz, evalColor(PAL.furDark, px, 1, pz));
          }
        }
        // Three sharp curved dark-slate weasel claws
        for (const offsetX of [-1.5, 0, 1.5]) {
          const cx = ankle[0] + offsetX;
          const baseZ = ankle[2] + 3.0;
          const tipZ = baseZ + 2.8;
          fillCapsule(
            draw,
            [cx, 1.4, baseZ],
            [cx, 0.4, tipZ],
            0.85,
            0.45,
            (x, y, z, t) => (t > 0.5 ? PAL.clawRim : PAL.clawDark(x, y, z)),
            6
          );
          draw.point(Math.round(cx), 0, Math.round(tipZ), evalColor(PAL.clawDark, cx, 0, tipZ));
        }
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(options = {}) {
  return buildTwintailGaleWeaselRig(ASSET_ID, {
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

export const TWINTAIL_GALE_WEASEL_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '双尾疾风鼬',
  nameEn: 'Twintail Gale Weasel',
  packId: PACK_ID,
  speciesId: 'twintail_gale_weasel',
  rigCategory: 'quadruped',
  sizeTier: 'medium_beast',
  threatRank: 'C',
  habitatBiome: 'temperate_woodland',
  breakableParts: ['twin_gale_tail_blades', 'wind_ear_tufts'],
  weaknessDamageType: 'lightning',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildTwintailGaleWeaselRig(ASSET_ID, {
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
  name: '双尾疾风鼬',
  nameEn: 'Twintail Gale Weasel',
  lore: '在林间高枝与巨石间折返疾跃的青灰苍白敏捷巨鼬，风纹耳簇与流线身躯极具爆发力，两条对称多节风尾末端生有骨质镰风扁刃，交错挥甩可激起割裂风压。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.96, h: 0.78, d: 2.02 }),
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'temperate_woodland',
    'gale_weasel',
    'twintail',
    'quadruped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 152,
    maxPrimitives: 214,
    sharedMaterialKeys: Object.freeze(['fur', 'ice', 'plaster', 'stone', 'glaze', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_beast',
    threatRank: 'C',
    habitatBiome: 'temperate_woodland',
    breakableParts: Object.freeze(['twin_gale_tail_blades', 'wind_ear_tufts']),
    weaknessDamageType: 'lightning',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'twintail_gale_weasel',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: TWINTAIL_GALE_WEASEL_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
