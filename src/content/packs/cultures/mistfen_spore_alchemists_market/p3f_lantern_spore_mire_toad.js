
function _semWrapRigBones(rigObj, bonePrimaryFn, hexTable, overrideFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const bn = String(bName || '');
      const primary = bonePrimaryFn(bn);
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      const out = sculptFn(g, ...rest);
      if (g && g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let mk = overrideFn ? overrideFn(bn, rgb) : null;
          if (!mk) {
            let bestDist = Infinity;
            mk = primary;
            const r = (rgb >> 16) & 255, gr = (rgb >> 8) & 255, b = rgb & 255;
            for (let j = 0; j < hexTable.length; j += 1) {
              const hx = hexTable[j][0];
              const dr = r - ((hx >> 16) & 255);
              const dg = gr - ((hx >> 8) & 255);
              const db = b - (hx & 255);
              const d = dr * dr + dg * dg + db * db;
              if (d < bestDist) {
                bestDist = d;
                mk = hexTable[j][1];
              }
            }
          }
          if (mk === 'eye_cornea' || mk === 'eyelid_skin') continue;
          if (mk && mk !== primary) {
            g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
          }
        }
      }
      return out;
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/p3f_lantern_spore_mire_toad.js
 * Session 5 Phase 3 (Wave P3F27 / Seat neon03) standalone Creature V3.2 module:
 * `c4_mf_mon_lantern_spore_mire_toad` (pack_c4_culture_mistfen_spore_alchemists_market).
 *
 * Sculpted Lantern-Spore Mire Toad (`雾沼荧光孢子巨蟾`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` broad squat-bellied
 *   amphibious mire toad with rough moss-green warty hide and pale greyish-cream
 *   soft underbelly (`scale`/`glaze`).
 * - Symbiotic cyan-teal and golden-amber bioluminescent lantern spore sacs on
 *   the dorsal back (`spore_lanterns`) plus a 3-segment luminescent spore-gill
 *   tail crest (`tail_0..tail_2`), all wired to Skill 13 `emissive_rune`.
 * - Massive wide toad head with bulging golden-amber horizontal-pupil eye
 *   turrets, parotoid poison-gland horn crests, inflated vocal throat sac, and
 *   `oralSculpt` broad mouth with sticky mucus tongue (`oral: mouth.meta`).
 * - Stout short forepaws and muscular folded webbed hindlegs grounded flush at
 *   y = 0, wired with `JointConstraints` (`jointLimits`) and `MOTION_FIT`
 *   (`preset: 'plantigrade'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amphibian_frog",
  archetype: "digitigrade_predator",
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
      eyelidHex: "#486042",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#80f5d4",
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
        -0.2,
        0.176,
        0.1
      ],
      "max": [
        -0.18,
        0.256,
        0.18
      ]
    },
    "center": [
      -0.19,
      0.216,
      0.14
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#80f5d4",
    "eyelidHex": 2437664,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#80f5d4",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.2,
        0.176,
        0.1
      ],
      "max": [
        0.22,
        0.256,
        0.18
      ]
    },
    "center": [
      0.21,
      0.216,
      0.14
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#80f5d4",
    "eyelidHex": 2437664,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#80f5d4",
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


export const ASSET_ID = 'c4_mf_mon_lantern_spore_mire_toad';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_mistfen_spore_alchemists_market';
export const VOXEL_SIZE = 0.02;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'attack',
  'special',
  'attack_bite',
  'attack_pounce',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.2, 0.156, 0.08]),
      max: Object.freeze([-0.16, 0.296, 0.2]),
    }),
    center: Object.freeze([-0.18, 0.216, 0.14]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xe8a828,
    eyelidHex: 0x253220,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.18, 0.156, 0.08]),
      max: Object.freeze([0.22, 0.296, 0.2]),
    }),
    center: Object.freeze([0.2, 0.216, 0.14]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xe8a828,
    eyelidHex: 0x253220,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  hearing: 'deer',
  strideHz: 1.40,
  breathHz: 0.65,
  breath: 0.026,
  sway: 0.040,
  lateral: 0.028,
  counter: 0.022,
  tailLag: 0.44,
  crestLag: 0.24,
  curiosity: 0.30,
  windup: 0.28,
  strike: 0.16,
  recovery: 0.32,
  intelligenceTier: 'Low',
  attackStyle: 'tongue_snap',
  emergentActions: Object.freeze(['throat_sac_croak', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -3.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -3.5 * VOXEL_SIZE, 2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -3.5 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -3.5 * VOXEL_SIZE, 3.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -2.0 * VOXEL_SIZE, 15.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'spore_crest',
      bone: 'torso',
      at: Object.freeze([0, 18.0 * VOXEL_SIZE, -2.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, 2.0 * VOXEL_SIZE, -7.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const TOAD_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.44, 0.34], ry: [-0.24, 0.24], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck', true, { rx: [-0.36, 0.45], ry: [-0.34, 0.34], rz: [-0.20, 0.20] }),
  head: jointLimits('head', true, { rx: [-0.36, 0.44], ry: [-0.36, 0.36], rz: [-0.20, 0.20] }),
  jaw: jointLimits('jaw', true, { rx: [-0.04, 0.56], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  throat_sac: jointLimits('throat_sac', false, { rx: [-0.22, 0.28], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  tongue: jointLimits('tongue', false, { rx: [-0.25, 0.25], ry: [-0.18, 0.18], rz: [-0.1, 0.1] }),
  tail_0: jointLimits('tail', true, { rx: [-0.44, 0.46], ry: [-0.46, 0.46], rz: [-0.24, 0.24] }),
  tail_1: jointLimits('tail', true, { rx: [-0.44, 0.46], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  tail_2: jointLimits('tail', true, { rx: [-0.44, 0.46], ry: [-0.52, 0.52], rz: [-0.24, 0.24] }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.95, 0.85], ry: [-0.45, 0.45], rz: [-0.45, 0.45] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.95, 0.85], ry: [-0.45, 0.45], rz: [-0.45, 0.45] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [-0.85, 0], ry: [-0.35, 0.35], rz: [-0.35, 0.35] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [-0.85, 0], ry: [-0.35, 0.35], rz: [-0.35, 0.35] }),
  leg_FL_foot: jointLimits('ankle', true, { rx: [-0.55, 0.55], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  leg_FR_foot: jointLimits('ankle', true, { rx: [-0.55, 0.55], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-1.05, 0.95], ry: [-0.92, 0.92], rz: [-0.45, 0.45] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-1.05, 0.95], ry: [-0.92, 0.92], rz: [-0.45, 0.45] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [0, 1.05], ry: [-0.95, 0.95], rz: [-0.35, 0.35] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [0, 1.05], ry: [-0.95, 0.95], rz: [-0.35, 0.35] }),
  leg_BL_foot: jointLimits('ankle', true, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.25, 0.25] }),
  leg_BR_foot: jointLimits('ankle', true, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.25, 0.25] }),
});

const PAL = Object.freeze({
  mossMain: 0x455a38,
  mossLight: 0x5c7349,
  mossDark: 0x314228,
  wartDark: 0x253220,
  wartOchre: 0x6b6c3e,
  bellyPale: 0xd2d6c6,
  bellyShade: 0xb2b8a6,
  sacWarm: 0xdccfa6,
  sacVein: 0x5d8a7b,
  webTeal: 0x3f5e4e,
  cyanGlow: 0x22e3d0,
  cyanBright: 0x7efcf0,
  goldGlow: 0xffb82e,
  goldBright: 0xffe484,
  fungusStem: 0x2e4a44,
  eyeAmber: 0xf59e0b,
  eyeBright: 0xfcd34d,
  pupilDark: 0x151310,
  eyeGlint: 0xffffff,
  gum: 0x2e2420,
  palate: 0x8e3f58,
  tongueMucus: 0xe0678e,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function toadSkinShade(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  // Soft pale greyish-cream belly
  if (ny < -0.32 || y <= 10) {
    return n < 0.30 ? PAL.bellyShade : PAL.bellyPale;
  }
  // Rough warty tubercles scattered over moss-green dorsal hide
  const wart = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
  if (wart > 0.84 && ny > 0.05) {
    return n > 0.5 ? PAL.wartOchre : PAL.wartDark;
  }
  return n > 0.68 ? PAL.mossLight : n < 0.26 ? PAL.mossDark : PAL.mossMain;
}

function toadHeadShade(x, y, z, ny) {
  // Swollen mottled vocal throat sac under lower chin/jaw
  if (ny < -0.25 && z >= 21 && z <= 33) {
    return ((x + z) & 3) === 0 ? PAL.sacVein : PAL.sacWarm;
  }
  return toadSkinShade(x, y, z, ny);
}

// Sculpted continuous anatomical profiles (VOXEL_SIZE = 0.020m; broad squat mire toad)
const BODY_PROFILE = axialProfile([
  [-24, 15.0, 5.5, 4.5],
  [-18, 17.5, 16.5, 10.5],
  [-6, 19.0, 20.5, 12.2],
  [6, 18.8, 19.5, 11.8],
  [15, 18.0, 15.5, 10.2],
  [21, 17.2, 10.5, 7.8],
]);

const NECK_PROFILE = axialProfile([
  [14, 17.5, 13.5, 8.8],
  [18, 17.8, 13.8, 8.6],
  [22, 18.0, 13.4, 8.2],
]);

const HEAD_PROFILE = axialProfile([
  [18, 18.2, 13.2, 8.2],
  [24, 18.4, 16.0, 8.6],
  [30, 17.4, 13.2, 7.2],
  [35, 16.2, 8.8, 5.2],
  [38, 15.5, 4.6, 3.4],
]);

const HEAD_PLUG = loftSocketPlug(HEAD_PROFILE, 20, 1, 0.36, 2);

const mouth = oralSculpt(HEAD_PROFILE, {
  hinge: [0, 15.6, 24],
  lip: (z) => 16.0 - (z - 24) * 0.06,
  tip: 37.8,
  skin: toadHeadShade,
  gum: PAL.gum,
  palate: PAL.palate,
  tongue: PAL.tongueMucus,
});

const isToadOralInner = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongueMucus || c === mouth.meta.throat;
const shadeToadUpperHead = (x, y, z, v, u, depth) => {
  const c = mouth.upper(x, y, z, v, u, depth);
  if (c === null) return null;
  if (isToadOralInner(c)) return toadHeadShade(x, y, z, v);
  return c;
};
const shadeToadLowerJaw = (x, y, z, v, u, depth) => {
  const c = mouth.lower(x, y, z, v, u, depth);
  if (c === null) return null;
  if (isToadOralInner(c)) return toadHeadShade(x, y, z, v);
  return c;
};

function fillBox(draw, x0, y0, z0, x1, y1, z1, col) {
  const ix0 = Math.round(x0);
  const iy0 = Math.round(y0);
  const iz0 = Math.round(z0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const iz1 = Math.round(z1);
  for (let x = ix0; x <= ix1; x++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let z = iz0; z <= iz1; z++) {
        draw.point(x, y, z, col);
      }
    }
  }
}

function drawSporeLantern(draw, cx, baseY, cz, radius, isGold) {
  const mainCol = isGold ? PAL.goldGlow : PAL.cyanGlow;
  const brightCol = isGold ? PAL.goldBright : PAL.cyanBright;
  const r = Math.round(radius);
  // Short fungal stalk
  fillBox(draw, cx - 1, baseY, cz - 1, cx + 1, baseY + 2, cz + 1, PAL.fungusStem);
  // Bulbous glowing lantern spore sac
  const cy = baseY + 2 + r;
  for (let dx = -r; dx <= r; dx++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dz = -r; dz <= r; dz++) {
        const d2 = (dx * dx + dy * dy * 1.1 + dz * dz) / (r * r);
        if (d2 > 1.0) continue;
        const col = dy > 0 || d2 < 0.45 ? brightCol : mainCol;
        draw.point(Math.round(cx + dx), Math.round(cy + dy), Math.round(cz + dz), col);
      }
    }
  }
}

function applyMaterialChannel(node, channelKey) {
  if (!node || !Array.isArray(node.buffers)) return;
  for (const buf of node.buffers) {
    buf.materialKey = channelKey;
  }
}

export function buildLanternSporeMireToadRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 28, tip: 35 },
    limits: TOAD_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'torso') n.rotation.x += 0.14;
        else if (n.name === 'neck_0') n.rotation.x += 0.30;
        else if (n.name === 'head') {
          n.rotation.x += 0.26 + 0.05 * Math.sin(3.4 * t);
          n.rotation.y += 0.08 * Math.sin(2.2 * t);
        } else if (n.name === 'jaw') {
          n.rotation.x += 0.16 * Math.max(0, Math.sin(4.0 * t));
        }
      } else if (clip === 'swim') {
        if (n.name === 'leg_BL_upper' || n.name === 'leg_BR_upper') {
          n.rotation.x += 0.45 * Math.sin(t * 4.5);
        } else if (n.name === 'tail_0' || n.name === 'tail_1' || n.name === 'tail_2') {
          n.rotation.y += 0.28 * Math.sin(t * 4.5);
        }
      }
    },
  });
  _semWrapRigBones(kernel, (b) => b === 'spore_lanterns' ? 'foliage' : 'skin_living', [[0x455a38, 'skin_living'], [0x5c7349, 'skin_living'], [0x314228, 'skin_living'], [0x253220, 'skin_living'], [0x6b6c3e, 'skin_living'], [0xd2d6c6, 'skin_living'], [0xb2b8a6, 'skin_living'], [0xdccfa6, 'skin_living'], [0x5d8a7b, 'skin_living'], [0x3f5e4e, 'skin_living'], [0x22e3d0, 'emissive_rune'], [0x7efcf0, 'emissive_rune'], [0xffb82e, 'emissive_rune'], [0xffe484, 'emissive_rune'], [0x2e4a44, 'foliage'], [0x2e2420, 'skin_living'], [0x8e3f58, 'skin_living'], [0xe0678e, 'skin_living']], (bn, rgb) => (bn === 'spore_lanterns' && (rgb === 0x22e3d0 || rgb === 0x7efcf0 || rgb === 0xffb82e || rgb === 0xffe484)) ? 'emissive_rune' : null);

  const part = sculptor(kernel);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    kernel.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          if (c) g.set(ix, iy, iz, c, mat);
          else g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. TORSO: Broad squat-bellied warty moss-green toad body
  part('torso', 'root', [0, 17, 0], [-22, 6, -26], [22, 33, 23], (draw) => {
    draw.loft(BODY_PROFILE, -24, 21, toadSkinShade);
  });

  // 2. SPORE_LANTERNS: Symbiotic cyan-gold bioluminescent dorsal lantern spore sacs (`emissive_rune`)
  part('spore_lanterns', 'torso', [0, 28, -4], [-18, 20, -22], [18, 46, 15], (draw) => {
    const sacs = [
      { x: 0, z: -4, r: 4.5, gold: false },
      { x: -8, z: -10, r: 3.6, gold: true },
      { x: 8, z: -9, r: 3.6, gold: true },
      { x: -10, z: 3, r: 3.2, gold: false },
      { x: 10, z: 4, r: 3.2, gold: false },
      { x: 0, z: -15, r: 3.4, gold: true },
      { x: 0, z: 7, r: 3.0, gold: true },
    ];
    for (const s of sacs) {
      const [cy, rx, ry] = BODY_PROFILE(s.z);
      const baseY = Math.round(cy + ry * Math.sqrt(Math.max(0, 1 - Math.min(0.95, (s.x / rx) ** 2)))) - 1;
      drawSporeLantern(draw, s.x, baseY, s.z, s.r, s.gold);
    }
  });

  // 3. NECK_0: Thick amphibious shoulder-to-head bridge
  part('neck_0', 'torso', [0, 17.5, 16], [-15, 9, 10], [15, 28, 26], (draw) => {
    draw.loft(NECK_PROFILE, 14, 22, toadSkinShade);
    for (const [zEdge, dir] of [[14, -1], [22, 1]]) {
      const [cy, rx, ry] = NECK_PROFILE(zEdge);
      for (let k = 1; k <= 3; k++) {
        const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
        const z = zEdge + dir * k;
        draw.loft(() => [cy, Math.max(1.0, rx * s), Math.max(1.0, ry * s)], z, z, toadSkinShade);
      }
    }
  });

  // 4. HEAD: Massive wide toad head, bulging amber horizontal-pupil eye turrets & parotoid horn crests
  partEye('head', 'neck_0', [0, 18.2, 21], [-18, 12, 17], [18, 35, 40], (draw, setMat) => {
    HEAD_PLUG.draw(draw.loft, PAL.mossDark);
    draw.loft(HEAD_PROFILE, 18, 38, shadeToadUpperHead);
    mouth.dentition(draw, true);

    for (const s of [-1, 1]) {
      // Prominent dorsal bulging eye turrets (x = +-8, y = 25..32, z = 25..29)
      const ex = s * 8;
      fillBox(draw, ex - 2, 25, 25, ex + 2, 31, 29, PAL.mossLight);
      fillBox(draw, ex - 2, 31, 26, ex + 2, 32, 28, PAL.wartDark);
      // Luminous golden-amber iris with horizontal dark toad pupil & white glint (semantic eyelid + cornea)
      for (let x = Math.min(ex + s, ex + s * 2); x <= Math.max(ex + s, ex + s * 2); x++) {
        for (let y = 26; y <= 32; y++) {
          for (let z = 25; z <= 30; z++) {
            const isCore = y >= 27 && y <= 30 && z >= 26 && z <= 29;
            if (isCore) {
              const col = (y === 30 && z === 28 && x === ex + s * 2) ? PAL.eyeGlint
                : (y === 28 ? PAL.pupilDark : (y === 29 && z === 27 ? PAL.eyeBright : PAL.eyeAmber));
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y >= 31 || y === 26 || z === 25 || z === 30) {
              setMat(x, y, z, PAL.wartDark, 'eyelid_skin');
            }
          }
        }
      }

      // Parotoid poison-gland horn crests behind eyes
      draw.rod(
        [
          [s * 12.0, 23.0, 21.0, 3.2],
          [s * 14.5, 25.5, 19.5, 2.4],
          [s * 16.0, 27.5, 18.5, 1.4],
        ],
        (x, y) => (y >= 26 ? PAL.cyanGlow : PAL.wartDark),
      );

      // Broad flat nostrils on upper snout
      draw.point(s * 3, 20, 36, PAL.wartDark);
    }
    // Interior-only throat bulkhead (z = 24..26) + enclosed vaulted palate roof (z = 30..32)
    for (let x = -2; x <= 2; x++) {
      for (let y = 13; y <= 18; y++) {
        for (let z = 24; z <= 26; z++) setMat(x, y, z, mouth.meta.throat, 1);
      }
    }
    for (let z = 30; z <= 32; z++) {
      for (let y = 12; y < 19; y++) setMat(0, y, z, 0, 0);
      setMat(0, 19, z, PAL.palate, 1);
      setMat(0, 20, z, toadHeadShade(0, 20, z, 0.5), 1);
      for (const s of [-1, 1]) {
        for (let y = 12; y < 17; y++) setMat(s, y, z, 0, 0);
        for (let y = 17; y <= 19; y++) setMat(s, y, z, toadHeadShade(s, y, z, 0.1), 1);
        for (let y = 12; y < 16; y++) setMat(s * 2, y, z, 0, 0);
        for (let y = 16; y <= 19; y++) setMat(s * 2, y, z, toadHeadShade(s * 2, y, z, 0.0), 1);
      }
    }
    setMat(0, 19, 33, toadHeadShade(0, 19, 33, 0.4), 1);
  });

  // 5. JAW: Broad lower toad mandible + internal mucus oral trough
  partEye('jaw', 'head', [0, 15.6, 24], [-15, 7, 20], [15, 18, 39], (draw, setMat) => {
    draw.loft(HEAD_PROFILE, 23, 37, shadeToadLowerJaw);
    // Interior-only cupped sticky mucus tongue trough on lower jaw floor (z = 30..32)
    for (let z = 30; z <= 32; z++) {
      for (let y = 14; y <= 18; y++) setMat(0, y, z, 0, 0);
      setMat(0, 12, z, PAL.sacWarm, 1);
      setMat(0, 13, z, PAL.tongueMucus, 1);
      for (const s of [-1, 1]) {
        for (let y = 14; y <= 18; y++) setMat(s, y, z, 0, 0);
        setMat(s, 13, z, PAL.mossMain, 1);
        for (let y = 16; y <= 18; y++) setMat(s * 2, y, z, 0, 0);
        for (let y = 13; y <= 15; y++) setMat(s * 2, y, z, PAL.mossMain, 1);
      }
    }
    setMat(0, 13, 33, PAL.mossMain, 1);
  });

  // 5b. THROAT_SAC: Pendulous glowing lantern-spore vocal throat pouch tucked beneath chin
  part('throat_sac', 'jaw', [0, 13, 24], [-11, 6, 20], [11, 15, 34], (draw) => {
    for (let z = 22; z <= 32; z++) {
      const rz = 1 - Math.abs(z - 27) / 6;
      const rx = Math.round(9 * rz);
      const depth = Math.round(4 * rz);
      for (let x = -rx; x <= rx; x++) {
        for (let y = 11 - depth; y <= 13; y++) {
          const isVein = ((x + z) & 3) === 0;
          const isCore = y <= 10 && Math.abs(x) <= Math.max(1, Math.floor(rx * 0.5));
          draw.point(x, y, z, isVein ? PAL.cyanGlow : isCore ? PAL.goldBright : PAL.sacWarm);
        }
      }
    }
  });

  // 5c. TONGUE: Elastic pink/crimson voxel tongue parented to head along +Z (retracted at rest)
  part('tongue', 'head', [0, 15, 26], [-4, 14, 26], [4, 18, 35], (draw) => {
    for (let z = 26; z <= 34; z += 1) {
      const isTip = z >= 32;
      const halfW = isTip && z <= 33 ? 2 : 1;
      for (let y = 15; y <= 16; y += 1) {
        for (let x = -halfW; x <= halfW; x += 1) {
          const col = isTip ? 0xff829c : ((x + z) & 1) === 0 ? 0xd94b6a : 0xe85f7e;
          draw.point(x, y, z, col);
        }
      }
    }
  });

  // 6. SYMBIOTIC 3-SEGMENT BIOLUMINESCENT SPORE-GILL TAIL CREST (`tail_0..tail_2`, `emissive_rune`)
  part('tail_0', 'torso', [0, 15.5, -23], [-6, 11, -31], [6, 25, -22], (draw) => {
    draw.rod(
      [
        [0, 15.5, -23.0, 3.6],
        [0, 16.5, -29.0, 3.0],
      ],
      (x, y) => (y >= 18 ? PAL.cyanGlow : PAL.fungusStem),
    );
    // Glowing dorsal spore-gill lamellae fin
    for (let z = -29; z <= -23; z += 2) {
      fillBox(draw, -1, 18, z, 1, 22, z, PAL.cyanBright);
      draw.point(0, 23, z, PAL.goldBright);
    }
  });

  part('tail_1', 'tail_0', [0, 16.5, -29.0], [-5, 12, -38], [5, 25, -27], (draw) => {
    draw.rod(
      [
        [0, 16.5, -29.0, 3.0],
        [0, 17.2, -36.0, 2.4],
      ],
      (x, y) => (y >= 18 ? PAL.goldGlow : PAL.fungusStem),
    );
    for (let z = -36; z <= -29; z += 2) {
      fillBox(draw, -1, 18, z, 1, 22, z, PAL.goldBright);
      draw.point(0, 23, z, PAL.cyanBright);
    }
  });

  part('tail_2', 'tail_1', [0, 17.2, -36.0], [-5, 13, -45], [5, 25, -34], (draw) => {
    draw.rod(
      [
        [0, 17.2, -36.0, 2.4],
        [0, 18.0, -42.5, 1.5],
      ],
      (x, y) => (y >= 18 ? PAL.cyanBright : PAL.cyanGlow),
    );
    fillBox(draw, -1, 18, -43, 1, 22, -37, PAL.cyanGlow);
    draw.point(0, 23, -40, PAL.goldBright);
    draw.point(0, 21, -43, PAL.goldBright);
  });

  // 7. STOUT SHORT FORELEGS & POWERFUL FOLDED WEBBED HINDLEGS FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Foreleg (`leg_FL_*`, `leg_FR_*`) — integer-aligned grid bounds with original pivots
    const flx = s * 15.5;
    const flz = 13.5;
    const fElbowX = s * 17.5;
    part(`leg_F${side}_upper`, 'torso', [flx, 14.5, flz], [Math.floor(Math.min(flx, fElbowX)) - 5, 6, Math.floor(flz) - 5], [Math.ceil(Math.max(flx, fElbowX)) + 5, 19, Math.ceil(flz) + 5], (draw) => {
      draw.rod(
        [
          [flx, 15.0, flz, 4.4],
          [fElbowX, 9.0, flz + 0.5, 3.8],
        ],
        (x, y, z) => toadSkinShade(x, y, z, 0),
      );
    });

    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [fElbowX, 9.0, flz + 0.5], [Math.floor(fElbowX) - 5, 2, Math.floor(flz) - 4], [Math.ceil(fElbowX) + 5, 12, Math.ceil(flz) + 6], (draw) => {
      draw.rod(
        [
          [fElbowX, 9.2, flz + 0.5, 3.6],
          [s * 16.0, 3.2, flz + 1.5, 3.2],
        ],
        (x, y, z) => toadSkinShade(x, y, z, 0),
      );
    });

    part(`leg_F${side}_foot`, `leg_F${side}_lower`, [s * 16.0, 3.2, flz + 1.5], [s * 16 - 6, 0, Math.floor(flz) - 3], [s * 16 + 6, 5, Math.ceil(flz) + 9], (draw) => {
      const fx = Math.round(s * 16.0);
      const fz = Math.round(flz + 1.5);
      fillBox(draw, fx - 3, 1, fz - 2, fx + 3, 2, fz + 2, PAL.mossMain);
      fillBox(draw, fx - 2, 2, fz - 2, fx + 2, 4, fz + 2, PAL.mossMain);
      fillBox(draw, fx - 3, 0, fz - 2, fx + 3, 0, fz + 2, PAL.bellyShade);
      // Four splayed stout toad foretoes flush at y = 0
      for (const dx of [-3, -1, 1, 3]) {
        fillBox(draw, fx + dx, 0, fz + 3, fx + dx, 1, fz + 5, PAL.mossDark);
      }
      fillBox(draw, fx - 2, 0, fz + 3, fx + 2, 0, fz + 4, PAL.webTeal);
    });

    // Muscular folded webbed hindleg (`leg_BL_*`, `leg_BR_*`) — integer-aligned grid bounds with original pivots
    const blx = s * 16.5;
    const blz = -12.5;
    const kneeX = s * 21.0;
    const kneeZ = -18.0;
    const ankleX = s * 18.5;
    const ankleZ = -11.0;

    part(`leg_B${side}_upper`, 'torso', [blx, 14.5, blz], [Math.floor(Math.min(blx, kneeX, s * 10)) - 6, 6, Math.floor(kneeZ) - 6], [Math.ceil(Math.max(blx, kneeX, s * 10)) + 6, 22, Math.ceil(blz) + 7], (draw) => {
      draw.rod(
        [
          [s * 11.5, 16.0, blz + 2.5, 5.2],
          [blx, 15.5, blz, 5.6],
          [kneeX, 12.5, kneeZ, 4.8],
        ],
        (x, y, z) => toadSkinShade(x, y, z, 0),
      );
    });

    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [kneeX, 12.5, kneeZ], [Math.floor(Math.min(kneeX, ankleX)) - 5, 2, Math.floor(kneeZ) - 5], [Math.ceil(Math.max(kneeX, ankleX)) + 5, 16, Math.ceil(ankleZ) + 5], (draw) => {
      draw.rod(
        [
          [kneeX, 12.5, kneeZ, 4.4],
          [ankleX, 3.5, ankleZ, 3.4],
        ],
        (x, y, z) => toadSkinShade(x, y, z, 0),
      );
    });

    // Wide splayed webbed amphibious hind foot flush at y = 0
    part(`leg_B${side}_foot`, `leg_B${side}_lower`, [ankleX, 3.5, ankleZ], [Math.floor(ankleX) - 7, 0, Math.floor(ankleZ) - 4], [Math.ceil(ankleX) + 7, 5, Math.ceil(ankleZ) + 10], (draw) => {
      const fx = Math.round(ankleX);
      const fz = Math.round(ankleZ);
      fillBox(draw, fx - 3, 1, fz - 2, fx + 3, 2, fz + 3, PAL.mossMain);
      fillBox(draw, fx - 2, 2, fz - 2, fx + 2, 4, fz + 2, PAL.mossMain);
      fillBox(draw, fx - 3, 0, fz - 2, fx + 3, 0, fz + 3, PAL.bellyShade);
      // Four long splayed webbed hind toes flush at y = 0
      for (const dx of [-4, -1, 1, 4]) {
        fillBox(draw, fx + dx, 0, fz + 3, fx + dx, 1, fz + 7, PAL.mossDark);
      }
      // Broad amphibious webbing connecting all hind toes at y = 0
      fillBox(draw, fx - 3, 0, fz + 3, fx + 3, 0, fz + 6, PAL.webTeal);
    });
  }

  const handle = kernel.complete();

  // Skill 13 special material channel: bioluminescent cyan-gold spore sacs, throat pouch & 3-seg spore-gill tail crest
  applyMaterialChannel(handle.joints.spore_lanterns, 'emissive_rune');
  applyMaterialChannel(handle.joints.throat_sac, 'emissive_rune');
  applyMaterialChannel(handle.joints.tail_0, 'emissive_rune');
  applyMaterialChannel(handle.joints.tail_1, 'emissive_rune');
  applyMaterialChannel(handle.joints.tail_2, 'emissive_rune');

  if (handle.joints?.tongue) {
    handle.joints.tongue.scale = { x: 0.001, y: 0.001, z: 0.001 };
    if (handle.joints.tongue.object3D?.scale?.set) {
      handle.joints.tongue.object3D.scale.set(0.001, 0.001, 0.001);
    }
  }

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return wrapToadHopGait(handle);
}

const TOAD_HOP_CLIPS = new Set(['walk', 'run', 'prowl', 'swim', 'backstep']);

function toJointMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyToadHopGait(joints, t, clip) {
  const k = typeof clip === 'string' ? clip : 'idle';
  if (!TOAD_HOP_CLIPS.has(k)) return;
  const map = toJointMap(joints);
  if (!map) return;
  const time = Number.isFinite(t) ? t : 0;
  const hz = k === 'run' ? 1.95 : MOTION_PROFILE.strideHz;
  const amp = k === 'run' ? 1.2 : k === 'prowl' ? 0.68 : 1.0;
  const dir = k === 'backstep' ? -1 : 1;
  // Offset phase so t=0 is deep crouch (u~0.04), t=0.17 is mid-launch (u~0.67), t=0.34 is leap apex (u~0.98)
  const phi = dir * time * Math.PI * 2 * hz - 1.15;
  const u = 0.5 + 0.5 * Math.sin(phi);
  const arc = Math.sin(u * Math.PI);
  const touched = [];
  const touch = (name) => {
    const j = map[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.position.y = torso.pivotLocal.y + (-0.015 * (1 - u) + 0.22 * Math.pow(u, 1.05)) * amp;
    torso.rotation.x = (-0.38 * arc + 0.20 * u * u) * amp;
    torso.rotation.y = 0.08 * Math.sin(phi * 0.5) * amp;
    torso.rotation.z = 0;
  }
  const neck = touch('neck_0');
  if (neck) neck.rotation.x = (0.14 * arc - 0.12 * u) * amp;
  const head = touch('head');
  if (head) head.rotation.x = (0.16 * arc - 0.10 * u) * amp;
  for (const [side, sx] of [['L', -1], ['R', 1]]) {
    const fu = touch(`leg_F${side}_upper`);
    const fl = touch(`leg_F${side}_lower`);
    const ff = touch(`leg_F${side}_foot`);
    if (fu) {
      fu.rotation.x = (0.50 * arc - 0.84 * u * u) * amp;
      fu.rotation.y = 0;
      fu.rotation.z = sx * 0.30 * u * amp;
    }
    if (fl) {
      fl.rotation.x = -0.48 * arc * amp;
      fl.rotation.y = 0;
      fl.rotation.z = 0;
    }
    if (ff) {
      ff.rotation.x = (0.30 * arc + 0.28 * u) * amp;
      ff.rotation.y = 0;
      ff.rotation.z = 0;
    }
    const bu = touch(`leg_B${side}_upper`);
    const bl = touch(`leg_B${side}_lower`);
    const bf = touch(`leg_B${side}_foot`);
    if (bu) {
      bu.rotation.x = -0.62 * u * amp;
      bu.rotation.y = sx * 0.82 * u * amp;
      bu.rotation.z = -sx * 0.26 * u * amp;
    }
    if (bl) {
      bl.rotation.x = 0.72 * u * amp;
      bl.rotation.y = -sx * 0.82 * u * amp;
      bl.rotation.z = 0;
    }
    if (bf) {
      bf.rotation.x = 0.42 * u * amp;
      bf.rotation.y = sx * 0.36 * u * amp;
      bf.rotation.z = 0;
    }
  }
  for (let i = 0; i < 3; i++) {
    const tj = touch(`tail_${i}`);
    if (!tj) continue;
    tj.rotation.x = (-0.30 * arc + 0.24 * u) * amp;
    tj.rotation.y = 0.24 * Math.sin(phi - i * 0.65) * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapToadHopGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateToad(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyToadHopGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindToadMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateToad(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyToadHopGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildLanternSporeMireToadRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const TOAD_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '雾沼荧光孢子巨蟾',
  nameEn: 'Lantern-Spore Mire Toad',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildLanternSporeMireToadRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '雾沼荧光孢子巨蟾',
  nameEn: 'Lantern-Spore Mire Toad',
  lore: '栖息于雾沼腐木浅滩的大型两栖共生巨蟾，粗糙苍苔绿疣粒背脊共生多枚青金双色发光灯笼孢子菌囊，尾椎延伸三节发光菌褶尾冠，阔口鸣囊配粘液长舌，强健蹼足擅于泥泽伏击。',
  category: 'creature',
  domain: 'monster',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'mistfen_spore_alchemists_market',
  tags: Object.freeze(['cultures', 'mistfen', 'monster', 'amphibian', 'mire_toad', 'bioluminescent', 'spore']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 82,
    maxPrimitives: 180,
    sharedMaterialKeys: Object.freeze(['scale', 'skin_living', 'glaze', 'foliage', 'plaster', 'emissive_rune']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large',
    bodySizeM: 1.64,
    habitatMedium: 'amphibious',
    dietType: 'carnivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'lantern_spore_mire_toad',
    animateStates: AVAILABLE_ACTIONS,
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: TOAD_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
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
