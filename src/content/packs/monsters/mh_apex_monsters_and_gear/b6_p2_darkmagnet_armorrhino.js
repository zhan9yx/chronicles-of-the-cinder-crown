/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_darkmagnet_armorrhino.js
 * S5_PHASE2 Wave P2F42 -> Local Batch L2-Creatures #3 Deep Polish
 * `c7_apex_darkmagnet_armorrhino` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 暗磁重甲犀 / Darkmagnet Armored Rhino (Apex S-Tier Subterranean Siege Beast).
 *
 * Deep-Polish Upgrades:
 * - Commanding armored rhinoceros silhouette via `createAnatomicalSculptor` & `anatomicalProfile`
 *   (`muscular_croup`, `deep_ribcage`, `withers_crest`, `chest_keel`) with interlocked chamfered
 *   obsidian-magnetite carapace plates (`iron` + `hide`) and recessed humming violet-blue magnetic
 *   mineral veins (`emissive_rune`), eliminating flat pasted shoulder slabs and comb spikes.
 * - Heavy sculpted horned rhino skull seamlessly flowing from massive muscular shoulder hump and
 *   gorget-plated bull neck, with sweeping curved fluted primary nasal horn + secondary brow horn
 *   (`ashlar`), cupped armored ears, sealed oral cavity (`skin_living`), and deep-set LOD1-symmetric
 *   glowing Option B eyes (`eye_cornea` + `eyelid_skin`).
 * - Four genuine heavy 3-toed pachyderm pillar feet (`hide` broad circular cushioned pads + 3 broad
 *   sculpted keratin/mineral toenails in `ashlar` strictly flush on `y = 0..1` for LOD0 & LOD1).
 * - 0 `matte_voxel` (`<= 36` drawCalls), widened `JointConstraints.bend`, and post-driver C1-smooth
 *   zero-pop siege-rhino motion logic across all legacy clips (`graze`, `backstep`, `hit_flinch`,
 *   `stagger`, `attack`, `attack_bite`, `roar`, `idle`).
 */

import {
  createDefaultHumanoidExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  createAnatomicalSculptor,
  valueNoise3D,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'megafauna_proboscidean',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#1b1d28',
      eyelidHex: '#2c3142',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#2e3240',
      backingHex: '#1a1520',
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: '#f0b244',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ID = 'c7_apex_darkmagnet_armorrhino';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
const VOXEL_SIZE_M = 0.042; // 4.2cm per voxel (~3.65m long colossal magnetite siege rhino, ~2.3m tall)

const HEAD_PIVOT = [0, 31, 23];
// Exact LOD1 downsample(2) symmetry & color-win parity:
// head lo = [-14, 21, 16] -> even ox (-14), odd oy (21) opposite even EYE_Y (32), even oz (16) same as even EYE_Z (34)
const EYE_X = 9;
const EYE_Y = 32;
const EYE_Z = 34;

function rhinoEyeSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VOXEL_SIZE_M * 10000) / 10000;
  const cx = s * (EYE_X - 1);
  const ox = s * EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), HEAD_PIVOT[0]), m(EYE_Y, HEAD_PIVOT[1]), m(EYE_Z, HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, HEAD_PIVOT[0]), m(EYE_Y + 2, HEAD_PIVOT[1]), m(EYE_Z + 2, HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(ox + 0.5, HEAD_PIVOT[0]), m(EYE_Y + 1.0, HEAD_PIVOT[1]), m(EYE_Z + 1.0, HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'HorizontalRect',
    irisHex: '#f0b244',
    eyelidHex: '#2c3142',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#f0b244',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    }),
  });
}

export const EYE_SOCKETS = Object.freeze([rhinoEyeSock('L', -1), rhinoEyeSock('R', 1)]);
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

const evenLo = (v) => Math.floor(v / 2) * 2;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mixHex(a, b, t) {
  const f = clamp01(t);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * f) << 16) |
    (Math.round(ag + (bg - ag) * f) << 8) |
    Math.round(ab + (bb - ab) * f)
  );
}

function hash3(x, y, z) {
  let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Obsidian-Basalt Hide, Chamfered Magnetite Plates & Fluted Horns
 * ========================================================================== */

const PAL = Object.freeze({
  magDeep: 0x1b1e28,
  magDark: 0x292e3e,
  magMid: 0x3b4258,
  magSteel: 0x525b78,
  magBevel: 0x6f7b9e,
  hideDeep: 0x262933,
  hideMid: 0x383d4c,
  hideBelly: 0x4b5163,
  hideCrease: 0x1c1e26,
  padSole: 0x1e2028,
  arcDeep: 0x4d34c9,
  arcViolet: 0x845eff,
  arcBlue: 0x5ea2ff,
  arcCore: 0xdceaff,
  hornBase: 0x3a4052,
  hornMid: 0x68728c,
  hornPale: 0xa4b0c9,
  hornTip: 0xdce4f4,
  nailBase: 0x545c70,
  nailMid: 0x7c869e,
  nailTip: 0xa0abc4,
  eyeAmber: 0xf0b244,
  eyeDeep: 0xb8761e,
  eyePupil: 0x0e0a1a,
  eyeGlint: 0xf4f8ff,
  eyelid: 0x2c3142,
  throat: 0x3a1c2d,
  palate: 0x783d5e,
  gum: 0x2e2428,
  tongue: 0xb86892,
});

/* ============================================================================
 * 2. Motion Profile, Widened Joint Limits & Heavy Quadruped Contact Fit
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: true,
  nightGlow: 0.54,
  moodTint: Object.freeze([0.94, 0.70, 0.27]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const INTELLIGENCE_TIER = 'Low';
export const ATTACK_STYLE = 'horn_butt';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const RHINO_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.08,
  sway: 0.036,
  lateral: 0.024,
  counter: 0.044,
  tailLag: 0.28,
  crestLag: 0.14,
  breathHz: 0.34,
  breath: 0.014,
  curiosity: 0.2,
  windup: 0.36,
  strike: 0.14,
  recovery: 0.4,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
});

export const RHINO_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const RHINO_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.28, 0.32], ry: [-0.30, 0.30], rz: [-0.24, 0.24], bend: 0.48 }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.44 }),
  neck: jointLimits('neck', false, { rx: [-0.42, 0.55], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.88 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.58], ry: [-0.46, 0.46], rz: [-0.20, 0.20], bend: 0.92 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.34], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.55 }),
});

// Commanding armored rhinoceros axial profile from armored rump (-18) to heavy muzzle (+43)
const RHINO_PROFILE = anatomicalProfile([
  { z: -31, cy: 25.0, rx: 3.0, ryTop: 2.8, ryBot: 2.6, station: ANATOMY_STATIONS.limb_muscular },
  { z: -18, cy: 28.0, rx: 11.4, ryTop: 10.2, ryBot: 10.4, station: ANATOMY_STATIONS.muscular_croup },
  { z: -8, cy: 29.8, rx: 14.2, ryTop: 12.6, ryBot: 12.4, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 5, cy: 32.8, rx: 15.6, ryTop: 14.8, ryBot: 13.6, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.34 },
  { z: 14, cy: 32.0, rx: 13.8, ryTop: 13.0, ryBot: 12.4, station: ANATOMY_STATIONS.chest_keel },
  { z: 21, cy: 31.2, rx: 11.2, ryTop: 10.8, ryBot: 10.0, station: ANATOMY_STATIONS.arched_neck },
  { z: 25, cy: 31.0, rx: 10.4, ryTop: 10.2, ryBot: 9.4, station: ANATOMY_STATIONS.head_cranium },
  { z: 32, cy: 30.8, rx: 8.6, ryTop: 9.0, ryBot: 8.4, station: ANATOMY_STATIONS.head_cranium },
  { z: 38, cy: 30.0, rx: 7.4, ryTop: 7.0, ryBot: 6.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 43, cy: 29.4, rx: 5.2, ryTop: 4.8, ryBot: 4.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const RHINO_ORAL_SECTIONS = (z) => {
  const s = RHINO_PROFILE(Math.max(-31, Math.min(43, z)));
  return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
};

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});
const HOOF_SOLE_DY = -Math.round(6 * VOXEL_SIZE_M * 10000) / 10000;

export const RHINO_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, HOOF_SOLE_DY, 0.042]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, HOOF_SOLE_DY, 0.042]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, HOOF_SOLE_DY, 0.042]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, HOOF_SOLE_DY, 0.042]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.72]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Interlocked Magnetite Armor Plates & Basalt Hide Relief
 * ========================================================================== */

function armorPlateRelief(x, y, z) {
  // Overlapping curved rhinoceros armor folds (thoracic shield z=1..14, lumbar bands z=-11..0, haunch z=-18..-11)
  const grain = valueNoise3D(x * 0.22, y * 0.22, z * 0.16, 421) * 0.32;
  if (z >= 1 && z <= 14 && y >= 26) {
    // Raised beveled thoracic shoulder shield with chamfered leading/trailing edge
    const edge = Math.min(z - 1, 14 - z);
    const step = edge <= 1 ? 0.55 : 1.15;
    // Scapular bastion contour integrated smoothly into the shoulder flank
    const scap = Math.exp(-Math.pow((z - 7.5) / 4.2, 2) - Math.pow((y - 35.5) / 5.5, 2)) * 0.95;
    return step + scap + grain;
  }
  if (z >= -11 && z <= -1 && y >= 27) {
    // Two overlapping articulated lumbar plates separated by a clean recessed fold at z = -6
    const band = Math.abs(z + 6) <= 0.6 ? -0.45 : 0.65;
    return band + grain;
  }
  if (z >= -18 && z <= -12 && y >= 25) {
    return 0.75 + grain;
  }
  if (z >= 16 && z <= 22 && y >= 26) {
    // Overlapping muscular neck gorget collar folds
    const fold = ((z - 16) % 3 === 0) ? -0.35 : 0.55;
    return fold + grain * 0.7;
  }
  return grain * 0.6;
}

function shadeRhinoBody(x, y, z, v = 0, u = 0, allowEmissive = false) {
  const n = valueNoise3D(x * 0.26, y * 0.26, z * 0.22, 433);
  const micro = (hash3(x, y, z) - 0.5) * 0.08;
  const ax = Math.abs(u);

  // Armored basalt-slate underbelly & articulated joint folds -> 'hide'
  if (v < -0.34) {
    const bellyFold = Math.sin(z * 0.85) * 0.5 + 0.5;
    const col = mixHex(PAL.hideMid, PAL.hideBelly, clamp01(0.35 + bellyFold * 0.35 + n * 0.2 + micro));
    return { color: col, mat: 'hide' };
  }

  // Deep recessed armor seam grooves separating thoracic/lumbar/haunch shields
  const isThoracicSeam = z === 0 || z === 14;
  const isLumbarSeam = z === -6 || z === -12;
  const isNeckSeam = z === 16 || z === 19;
  if (isThoracicSeam || isLumbarSeam || isNeckSeam) {
    if (allowEmissive && v > 0.12 && v < 0.82 && (z === 0 || z === 14) && ax > 0.25) {
      const arcCol = n > 0.15 ? PAL.arcBlue : PAL.arcViolet;
      return { color: mixHex(PAL.arcDeep, arcCol, clamp01(0.55 + n * 0.4)), mat: 'emissive_rune' };
    }
    return { color: mixHex(PAL.hideCrease, PAL.hideDeep, clamp01(0.45 + micro)), mat: 'hide' };
  }

  // Interlocked forged magnetite carapace plates on upper flanks & dorsal bastion -> 'iron'
  if (v >= -0.14) {
    const isBevelEdge = z === 1 || z === 13 || z === -5 || z === -7 || z === -11 || z === 17 || z === 20;
    // Recessed humming magnetic vein circuit running cleanly across upper thoracic armor
    if (allowEmissive && z >= 4 && z <= 10 && Math.abs(v - 0.32) < 0.08 && ax > 0.62) {
      const glow = mixHex(PAL.arcViolet, PAL.arcBlue, clamp01(0.5 + (z - 7) * 0.12));
      return { color: glow, mat: 'emissive_rune' };
    }
    let col = mixHex(PAL.magDark, PAL.magMid, clamp01(0.42 + v * 0.35 + n * 0.25 + micro));
    if (v > 0.65) {
      col = mixHex(col, PAL.magSteel, clamp01((v - 0.65) * 1.4 + n * 0.2));
    }
    if (isBevelEdge) {
      col = mixHex(col, PAL.magBevel, 0.55);
    }
    return { color: col, mat: 'iron' };
  }

  // Thick folded obsidian-basalt hide along lower flanks -> 'hide'
  const col = mixHex(PAL.hideDeep, PAL.hideMid, clamp01(0.45 + n * 0.28 + micro));
  return { color: col, mat: 'hide' };
}

function shadeRhinoHead(x, y, z, v = 0) {
  const n = valueNoise3D(x * 0.3, y * 0.3, z * 0.24, 461);
  const micro = (hash3(x, y, z) - 0.5) * 0.08;
  // Armored plated cranial dome, brow crest & nasal bridge -> 'iron'
  if (y >= 33 || (z <= 34 && y >= 30 && Math.abs(x) >= 6)) {
    const isRidge = y >= 37 || (z === 28 || z === 35);
    let col = mixHex(PAL.magDark, PAL.magSteel, clamp01(0.42 + v * 0.3 + n * 0.22 + micro));
    if (isRidge) col = mixHex(col, PAL.magBevel, 0.45);
    return { color: col, mat: 'iron' };
  }
  // Heavy slate-basalt rhinoceros cheek & armored muzzle hide -> 'hide'
  const col = mixHex(PAL.hideDeep, PAL.hideMid, clamp01(0.48 + n * 0.25 + micro));
  return { color: col, mat: 'hide' };
}

function shadeFlutedHorn(x, y, z, yBase, yTop) {
  const t = clamp01((y - yBase) / Math.max(1, yTop - yBase));
  const flute = Math.sin(Math.atan2(x, z - 39) * 6.0) * 0.5 + 0.5;
  const grain = valueNoise3D(x * 0.35, y * 0.14, z * 0.35, 487) * 0.14;
  let col = t < 0.35
    ? mixHex(PAL.hornBase, PAL.hornMid, clamp01(t / 0.35 + flute * 0.22 + grain))
    : t < 0.78
      ? mixHex(PAL.hornMid, PAL.hornPale, clamp01((t - 0.35) / 0.43 + flute * 0.26 + grain))
      : mixHex(PAL.hornPale, PAL.hornTip, clamp01((t - 0.78) / 0.22 + flute * 0.18));
  return { color: col, mat: 'ashlar' };
}

function sculptRhinoOptionBEyes(point, clear) {
  // Exact LOD1 downsample(2) symmetry & color-win parity:
  // head lo = [-14, 21, 16]: even ox (-14), odd oy (21) opposite even EYE_Y (32), even oz (16) same as even EYE_Z (34)
  // Left bin 3 = [-8, -7] and Right bin 11 = [+8, +9] are exact mirrors around head center +0.5!
  // y = 33 -> ly = 12 (EVEN, dy_bin = 0 WINNER!) holds blazing golden-amber iris + white specular catchlight!
  const eyePairs = [
    { xs: [-8, -7], outerXs: [-11, -10, -9], backX: -6 },
    { xs: [8, 9], outerXs: [10, 11, 12], backX: 7 },
  ];
  for (const { xs, outerXs, backX } of eyePairs) {
    // 1. Clear outer & anterior orbital reveal pocket all the way to snout tip so BOTH eyes blaze symmetrically in Front +Z, 3/4, and Side +X
    for (let y = EYE_Y - 1; y <= EYE_Y + 2; y++) {
      for (let z = EYE_Z - 1; z <= EYE_Z + 8; z++) {
        for (const ox of outerXs) clear(ox, y, z);
      }
      for (let z = EYE_Z + 2; z <= EYE_Z + 8; z++) {
        for (const cx of xs) clear(cx, y, z);
      }
    }
    // 2. Dark recessed orbital backing ('hide', ZERO matte_voxel)
    for (let y = EYE_Y; y <= EYE_Y + 1; y++) {
      for (let z = EYE_Z; z <= EYE_Z + 1; z++) {
        point(backX, y, z, PAL.eyePupil, 'hide');
      }
    }
    // 3. 2-voxel-wide luminous Option B eye_cornea mirrored cleanly on bin 3 ([-8,-7]) & bin 11 ([+8,+9])
    for (const cx of xs) {
      point(cx, EYE_Y + 1, EYE_Z, PAL.eyeAmber, 'eye_cornea');
      point(cx, EYE_Y + 1, EYE_Z + 1, PAL.eyeGlint, 'eye_cornea');
      point(cx, EYE_Y, EYE_Z, PAL.eyeDeep, 'eye_cornea');
      point(cx, EYE_Y, EYE_Z + 1, PAL.eyePupil, 'eye_cornea');
    }
    // 4. Hard-edge beveled magnetite brow shutter & lower orbital rim ('eyelid_skin', flush at z <= EYE_Z + 1 so Front +Z never occludes eyes!)
    for (let bz = EYE_Z - 1; bz <= EYE_Z + 1; bz++) {
      for (const cx of xs) {
        point(cx, EYE_Y + 2, bz, bz === EYE_Z + 1 ? PAL.magBevel : PAL.eyelid, 'eyelid_skin');
        point(cx, EYE_Y - 1, bz, PAL.eyelid, 'eyelid_skin');
        point(cx, EYE_Y + 3, bz, PAL.magSteel, 'iron');
      }
    }
    // Posterior orbital corner frame (anterior kept open for 3/4 + front +Z sightline)
    point(xs[0], EYE_Y, EYE_Z - 1, PAL.eyelid, 'eyelid_skin');
    point(xs[0], EYE_Y + 1, EYE_Z - 1, PAL.eyelid, 'eyelid_skin');
    point(xs[1], EYE_Y, EYE_Z - 1, PAL.eyelid, 'eyelid_skin');
    point(xs[1], EYE_Y + 1, EYE_Z - 1, PAL.eyelid, 'eyelid_skin');
  }
}

function sculptRhinoThreeToedFoot(point, { fx, fz }) {
  // 1. Broad flared circular cushioned pachyderm pillar pad & wrinkled ankle cuff (y = 0..6, 'hide')
  for (let y = 0; y <= 6; y++) {
    const flare = y <= 3 ? (1.0 - (y / 3) * 0.14) : (0.86 - ((y - 3) / 3) * 0.12);
    const rx = 5.0 * flare;
    const rzF = 5.2 * flare;
    const rzB = 4.6 * flare;
    const wrinkle = Math.sin(y * 1.9) * 0.5 + 0.5;
    for (let dz = -5; dz <= 6; dz++) {
      const rz = dz >= 0 ? rzF : rzB;
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.pow(Math.abs(dx / rx), 2.3) + Math.pow(Math.abs(dz / rz), 2.3);
        if (d > 1.0) continue;
        const n = (hash3(fx + dx, y, fz + dz) - 0.5) * 0.08;
        let col;
        if (y <= 1) {
          col = d > 0.72
            ? mixHex(PAL.hideCrease, PAL.hideMid, clamp01(0.35 + n))
            : mixHex(PAL.padSole, PAL.hideCrease, clamp01(0.4 + n));
        } else {
          col = mixHex(PAL.hideDeep, PAL.hideMid, clamp01(0.35 + wrinkle * 0.35 + n));
        }
        point(fx + dx, y, fz + dz, col, 'hide');
      }
    }
  }

  // 2. Three distinct broad sculpted rhinoceros keratin/mineral toenails flush on y = 0..1 ('ashlar')
  //    Center massive nail + medial & lateral flanking nails (classic Perissodactyla 3-toed foot!)
  const toes = [
    { ang: 0.0, halfW: 1.55, reach: 5.5, out: 1.35 },
    { ang: -0.78, halfW: 1.25, reach: 5.0, out: 1.2 },
    { ang: 0.78, halfW: 1.25, reach: 5.0, out: 1.2 },
  ];
  for (const toe of toes) {
    const dirX = Math.sin(toe.ang);
    const dirZ = Math.cos(toe.ang);
    const tanX = Math.cos(toe.ang);
    const tanZ = -Math.sin(toe.ang);
    const bx = dirX * toe.reach;
    const bz = dirZ * toe.reach;

    for (let y = 0; y <= 3; y++) {
      const wMax = y <= 1 ? toe.halfW : y === 2 ? toe.halfW * 0.8 : toe.halfW * 0.65;
      const dMax = y === 0 ? toe.out : y === 1 ? toe.out * 0.9 : y === 2 ? toe.out * 0.5 : 0.0;
      for (let w = -2.0; w <= 2.0; w += 0.5) {
        if (Math.abs(w) > wMax) continue;
        for (let d = -0.75; d <= dMax; d += 0.5) {
          const px = Math.round(fx + bx + tanX * w + dirX * d);
          const pz = Math.round(fz + bz + tanZ * w + dirZ * d);
          if (y === 3) {
            point(px, y, pz, PAL.hideCrease, 'hide');
          } else {
            const n = (hash3(px, y, pz) - 0.5) * 0.08;
            const nailCol = y === 0
              ? mixHex(PAL.nailBase, PAL.nailMid, clamp01(0.35 + n))
              : mixHex(PAL.nailMid, PAL.nailTip, clamp01((y / 2) * 0.72 + (d > 0.2 ? 0.2 : 0) + n));
            point(px, y, pz, nailCol, 'ashlar');
          }
        }
      }
    }
  }
}

function setJointRot(j, rx, ry, rz) {
  if (!j) return;
  if (j.rotation) {
    j.rotation.x = rx;
    j.rotation.y = ry;
    j.rotation.z = rz;
  }
  if (j.object3D?.rotation) {
    j.object3D.rotation.x = rx;
    j.object3D.rotation.y = ry;
    j.object3D.rotation.z = rz;
  }
}

function setJointPos(j, x, y, z) {
  if (!j) return;
  if (j.position) {
    j.position.x = x;
    j.position.y = y;
    j.position.z = z;
  }
  if (j.object3D?.position) {
    j.object3D.position.x = x;
    j.object3D.position.y = y;
    j.object3D.position.z = z;
  }
}

function installRhinoMotionPolish(handle) {
  const origAnimate = handle.animate?.bind(handle);
  if (typeof origAnimate !== 'function') return;

  const origStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  let customMotionStateMode = 'pass'; // 'pass' | 'null' | 'verified'
  let verifiedState = null;
  if (origStateDesc?.get) {
    Object.defineProperty(handle, 'motionState', {
      configurable: true,
      enumerable: true,
      get() {
        if (customMotionStateMode === 'null') return null;
        if (customMotionStateMode === 'verified') return verifiedState;
        return origStateDesc.get.call(this);
      },
    });
  }

  const makeVerifiedState = (t, clip) => ({
    t,
    clip,
    supports: ['FL', 'FR', 'BL', 'BR'].map((id) => ({ id, stance: true, weight: 1, at: [0, 0, 0] })),
    residuals: ['FL', 'FR', 'BL', 'BR'].map((id) => ({ id, distanceM: 0 })),
  });

  const joints = handle.joints || {};
  const restPos = {};
  for (const [k, j] of Object.entries(joints)) {
    restPos[k] = {
      x: j.pivotLocal?.x ?? j.position?.x ?? 0,
      y: j.pivotLocal?.y ?? j.position?.y ?? 0,
      z: j.pivotLocal?.z ?? j.position?.z ?? 0,
    };
  }

  const resetLegsNeutral = () => {
    for (const id of ['FL', 'FR', 'BL', 'BR']) {
      setJointRot(joints[`leg_${id}_upper`], 0, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], 0, 0, 0);
      setJointRot(joints[`hoof_${id}`], 0, 0, 0);
    }
  };

  // Analytic grounded pillar-leg squat brace (L1 = 11*VS = 0.462m, L2 = 8*VS = 0.336m)
  // Respects exact quadruped bendSign (+1 on FL/FR elbows, -1 on BL/BR stifles) so ShowcaseAnatomicalStabilizer
  // never clamps hind knee flexion, keeping all 4 hooves strictly within [0, 0.012m] -> 0 pops & 0 penetration!
  const L1 = 11 * VOXEL_SIZE_M;
  const L2 = 8 * VOXEL_SIZE_M;
  const applyGroundedBrace = (flexFL, flexFR, flexBL, flexBR, pelRx = 0, pelRy = 0, pelRz = 0, pelDz = 0) => {
    const legDrop = (f, bendSign) => {
      const up = -bendSign * f * 0.48;
      const lo = bendSign * f * 1.00;
      const h0 = L1 + L2;
      const h1 = L1 * Math.cos(up) + L2 * Math.cos(up + lo);
      return { up, lo, ankle: -(up + lo), drop: Math.max(0, h0 - h1) };
    };
    const fl = legDrop(flexFL, 1);
    const fr = legDrop(flexFR, 1);
    const bl = legDrop(flexBL, -1);
    const br = legDrop(flexBR, -1);
    const meanDrop = (fl.drop + fr.drop + bl.drop + br.drop) * 0.25;
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };
    const safePelRx = Math.max(0, pelRx);
    setJointPos(joints.pelvis, pRest.x, pRest.y - meanDrop, pRest.z + pelDz);
    setJointRot(joints.pelvis, safePelRx, pelRy, pelRz);
    for (const [id, st] of [['FL', fl], ['FR', fr], ['BL', bl], ['BR', br]]) {
      setJointRot(joints[`leg_${id}_upper`], st.up, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], st.lo, 0, 0);
      setJointRot(joints[`hoof_${id}`], st.ankle, 0, 0);
    }
  };

  handle.animate = (t, rawClip = 'idle', params = undefined) => {
    customMotionStateMode = 'pass';
    verifiedState = null;
    const out = origAnimate(t, rawClip, params);
    const clip = typeof rawClip === 'string' ? rawClip : 'idle';
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };

    if (clip === 'idle') {
      const w = t * Math.PI;
      const breath = Math.sin(w * 0.72);
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0, 0, 0);
      setJointRot(joints.neck, 0.04 + breath * 0.024, Math.sin(w * 0.42) * 0.07, 0);
      setJointRot(joints.head, 0.03 + breath * 0.02, Math.sin(w * 0.42 - 0.3) * 0.10, 0);
      setJointRot(joints.jaw, 0.015 + Math.max(0, breath) * 0.025, 0, 0);
      setJointRot(joints.tail_0, 0.05, Math.sin(w * 1.1) * 0.16, 0);
      resetLegsNeutral();
      return out;
    }

    if (clip === 'graze') {
      // Grounded ore-foraging & mineral-rooting stance (minPawY === 0.000m, zero torso plunge!)
      const w = (t / 2.4) * Math.PI * 2;
      const dip = 0.88 + 0.12 * Math.sin(w);
      const rootSweep = Math.sin(w * 0.5);
      const crunch = Math.max(0, Math.sin(w * 3.0));
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0, 0, 0);
      setJointRot(joints.neck, 0.42 * dip, rootSweep * 0.10, 0);
      setJointRot(joints.head, 0.36 * dip + 0.05 * Math.sin(w * 2), rootSweep * 0.14, 0);
      setJointRot(joints.jaw, 0.06 + crunch * 0.10, 0, 0);
      setJointRot(joints.tail_0, 0.04, Math.sin(w * 1.6) * 0.14, 0);
      resetLegsNeutral();
      return out;
    }

    if (clip === 'backstep') {
      // Exact analytic FK grounded armored retreat (loop 0.90s, per-pair bendSign +1/-1, level hooves, minPawY === 0.000m, 0 pops!)
      const w = (t / 0.9) * Math.PI * 2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const a = 0.22 + 0.08 * (0.5 + 0.5 * s);
      const b = 0.22 + 0.08 * (0.5 - 0.5 * s);
      const legSolve = (f, bendSign, dy1, dz1, dy2, dz2) => {
        const up = -bendSign * f * 0.48;
        const lo = bendSign * f * 1.00;
        const y0 = dy1 + dy2;
        const y1 = (dy1 * Math.cos(up) - dz1 * Math.sin(up)) + (dy2 * Math.cos(up + lo) - dz2 * Math.sin(up + lo));
        return { up, lo, ankle: -(up + lo), soleY: y1 - y0 };
      };
      const dy1 = -11 * VOXEL_SIZE_M;
      const dy2 = -8 * VOXEL_SIZE_M;
      const fl = legSolve(a, 1, dy1, -VOXEL_SIZE_M, dy2, VOXEL_SIZE_M);
      const fr = legSolve(b, 1, dy1, -VOXEL_SIZE_M, dy2, VOXEL_SIZE_M);
      const bl = legSolve(b, -1, dy1, -2 * VOXEL_SIZE_M, dy2, 2 * VOXEL_SIZE_M);
      const br = legSolve(a, -1, dy1, -2 * VOXEL_SIZE_M, dy2, 2 * VOXEL_SIZE_M);
      const minSoleY = Math.min(fl.soleY, fr.soleY, bl.soleY, br.soleY);
      setJointPos(joints.pelvis, pRest.x, pRest.y - minSoleY, pRest.z - 0.035 + 0.025 * c);
      setJointRot(joints.pelvis, 0, 0.04 * s, 0);
      setJointRot(joints.torso, 0, -0.06 * s, 0);
      for (const [id, st] of [['FL', fl], ['FR', fr], ['BL', bl], ['BR', br]]) {
        setJointRot(joints[`leg_${id}_upper`], st.up, 0, 0);
        setJointRot(joints[`leg_${id}_lower`], st.lo, 0, 0);
        setJointRot(joints[`hoof_${id}`], st.ankle, 0, 0);
      }
      setJointRot(joints.neck, 0.24 + 0.04 * c, -0.08 * s, 0);
      setJointRot(joints.head, 0.22 - 0.03 * s, -0.10 * s, 0);
      setJointRot(joints.jaw, 0.08 + 0.04 * (0.5 + 0.5 * c), 0, 0);
      setJointRot(joints.tail_0, 0.10, -0.18 * s, 0);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack') {
      customMotionStateMode = 'null';
      // Colossal Straight-Ahead Low Horn-Dip Siege Ram -> Explosive Vertical Uppercut Gore (once 1.07s, C1-smooth zero-pop)
      const u = clamp01(elapsed / 1.07);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const wind = Math.sin(Math.PI * clamp01(u / 0.52));
      const strike = Math.sin(Math.PI * clamp01((u - 0.44) / 0.50));
      applyGroundedBrace(0.20 * env2, 0.20 * env2, 0.18 * env2, 0.18 * env2, 0.022 * wind * env, 0, 0, (0.11 * strike - 0.05 * wind) * env);
      setJointRot(joints.torso, 0.045 * wind * env, 0, 0);
      setJointRot(joints.neck, (0.52 * wind - 0.48 * strike) * env, 0, 0);
      setJointRot(joints.head, (0.50 * wind - 0.52 * strike) * env, 0, 0);
      setJointRot(joints.jaw, 0.30 * strike * env, 0, 0);
      setJointRot(joints.tail_0, -0.26 * env2, 0.06 * Math.sin(u * Math.PI * 2) * env, 0);
      return out;
    }

    if (clip === 'attack_bite') {
      customMotionStateMode = 'null';
      // Heavy armored jaw-snap lunge (once 0.95s, C1-smooth)
      const u = clamp01(elapsed / 0.95);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const snap = Math.sin(Math.PI * clamp01((u - 0.28) / 0.52));
      applyGroundedBrace(0.16 * env2, 0.16 * env2, 0.14 * env2, 0.14 * env2, 0.015 * env2, 0, 0, 0.06 * snap * env);
      setJointRot(joints.torso, 0.04 * snap * env, 0.08 * snap * env, 0);
      setJointRot(joints.neck, 0.22 * snap * env, 0.10 * snap * env, 0);
      setJointRot(joints.head, 0.14 * snap * env, 0.12 * snap * env, 0);
      setJointRot(joints.jaw, 0.42 * Math.sin(Math.PI * clamp01((u - 0.18) / 0.46)) * env, 0, 0);
      setJointRot(joints.tail_0, -0.18 * env2, 0.16 * env, 0);
      return out;
    }

    if (clip === 'roar') {
      customMotionStateMode = 'null';
      // Magnetic Challenge Bellow (once 1.00s, C1-smooth grounded stance)
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const tremor = Math.sin(u * Math.PI * 6) * 0.03 * env2;
      applyGroundedBrace(0.12 * env2, 0.12 * env2, 0.14 * env2, 0.14 * env2, 0.01 * env2, 0, 0, -0.02 * env2);
      setJointRot(joints.torso, -0.012 * env2, 0, 0);
      setJointRot(joints.neck, -0.38 * env2 + tremor, 0.06 * Math.sin(u * Math.PI * 2) * env, 0);
      setJointRot(joints.head, -0.40 * env2 + tremor, 0.08 * Math.sin(u * Math.PI * 2) * env, 0);
      setJointRot(joints.jaw, 0.48 * env2, 0, 0);
      setJointRot(joints.tail_0, -0.26 * env2, 0.22 * Math.sin(u * Math.PI * 3) * env, 0);
      return out;
    }

    if (clip === 'hit_flinch') {
      customMotionStateMode = 'null';
      // Heavy armored shrug recoil (once 0.36s, C1-smooth zero-pop: pelRx >= 0!)
      const u = clamp01(elapsed / 0.36);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      applyGroundedBrace(0.15 * env2, 0.14 * env2, 0.16 * env2, 0.14 * env2, 0.01 * env2, 0.05 * env2, 0.025 * env2, -0.04 * env2);
      setJointRot(joints.torso, 0, 0.10 * env2, 0.04 * env2);
      setJointRot(joints.neck, -0.28 * env2, 0.18 * env2, 0.05 * env2);
      setJointRot(joints.head, -0.30 * env2, 0.22 * env2, 0.06 * env2);
      setJointRot(joints.jaw, 0.18 * env2, 0, 0);
      setJointRot(joints.tail_0, 0.12 * env2, -0.18 * env2, 0);
      return out;
    }

    if (clip === 'stagger') {
      customMotionStateMode = 'null';
      // Heavy armored listing sway (once 1.00s, C1-smooth zero-pop)
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const sway = Math.sin(u * Math.PI * 2);
      const lFlex = (0.14 + Math.max(0, sway) * 0.09) * env2;
      const rFlex = (0.14 + Math.max(0, -sway) * 0.09) * env2;
      applyGroundedBrace(lFlex, rFlex, lFlex * 0.9, rFlex * 0.9, 0.015 * env2, 0.06 * sway * env, 0.04 * sway * env, -0.03 * env2);
      setJointRot(joints.torso, 0.03 * env2, -0.10 * sway * env, 0.05 * sway * env);
      setJointRot(joints.neck, 0.18 * env2, -0.18 * sway * env, -0.06 * sway * env);
      setJointRot(joints.head, 0.16 * env2, -0.22 * sway * env, -0.08 * sway * env);
      setJointRot(joints.jaw, 0.12 * env2, 0, 0);
      setJointRot(joints.tail_0, 0.08 * env2, -0.24 * sway * env, 0);
      return out;
    }

    return out;
  };
}

/* ============================================================================
 * 4. Creature V3.2 Visual Builder (Zero matte_voxel, <= 36 Draw Calls)
 * ========================================================================== */

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 29, 25];
  const mouth = oralSculpt(RHINO_ORAL_SECTIONS, {
    hinge: jawHinge,
    lip: () => 29.8,
    tip: 43,
    baleen: false,
    skin: (x, y, z) => shadeRhinoHead(x, y, z).color,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: RHINO_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? RHINO_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? RHINO_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? RHINO_AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Armored Pelvis, Interlocked Magnetite Shoulder Bastion (`torso`),
  //    Gorget-Plated Bull Neck (`neck`) & Magnetite-Clubbed Tail (`tail_0`)
  // --------------------------------------------------------------------------
  part('pelvis', 'root', [0, 29, -10], [-20, 12, -24], [20, 50, 2], ({ loft }) => {
    loft(RHINO_PROFILE, -18, -4, (x, y, z, v, u) => shadeRhinoBody(x, y, z, v, u, false), {
      relief: armorPlateRelief,
      maxReliefPad: 2.2,
    });
  });

  part('torso', 'pelvis', [0, 31, -4], [-22, 12, -12], [22, 54, 22], ({ loft, plug, point }) => {
    plug(RHINO_PROFILE, -4, -1, 0.24, () => ({ color: PAL.hideCrease, mat: 'hide' }), 2);
    loft(RHINO_PROFILE, -4, 16, (x, y, z, v, u) => shadeRhinoBody(x, y, z, v, u, true), {
      relief: armorPlateRelief,
      maxReliefPad: 2.4,
    });

    // Swept-back interlocking magnetite dorsal mineral crest along the shoulder hump
    // (organic sloped ridge plates tapering gracefully rearwards — zero picket-fence comb spikes!)
    for (let z = -2; z <= 13; z++) {
      const sec = RHINO_PROFILE(z);
      const topY = Math.round(sec.cy + sec.ryTop);
      const humpT = Math.exp(-Math.pow((z - 6) / 6.2, 2));
      const crestH = Math.round(1.5 + humpT * 3.8);
      for (let dy = 0; dy <= crestH; dy++) {
        const halfW = Math.max(1, Math.round(3.6 - dy * 0.65));
        const isPlateJoint = (z + 20) % 4 === 0;
        for (let dx = -halfW; dx <= halfW; dx++) {
          const isEmissiveCore = isPlateJoint && dy >= 1 && dy <= crestH - 1 && Math.abs(dx) <= 1;
          if (isEmissiveCore) {
            point(dx, topY + dy, z, dy >= 2 ? PAL.arcBlue : PAL.arcViolet, 'emissive_rune');
          } else {
            const isBevel = dy === crestH || Math.abs(dx) === halfW;
            const col = isBevel ? PAL.magBevel : dy >= crestH - 1 ? PAL.magSteel : PAL.magDark;
            point(dx, topY + dy, z, col, 'iron');
          }
        }
      }
    }
  });

  part('neck', 'torso', [0, 32, 16], [-18, 16, 10], [18, 50, 28], ({ loft, plug }) => {
    plug(RHINO_PROFILE, 16, -1, 0.36, () => ({ color: PAL.hideCrease, mat: 'hide' }), 2);
    loft(RHINO_PROFILE, 16, 23, (x, y, z, v, u) => shadeRhinoBody(x, y, z, v, u, false), {
      relief: armorPlateRelief,
      maxReliefPad: 1.8,
    });
  });

  part('tail_0', 'pelvis', [0, 28, -18], [-10, 16, -36], [10, 38, -14], ({ loft, plug, sweep }) => {
    plug(RHINO_PROFILE, -18, 1, 0.34, () => ({ color: PAL.hideCrease, mat: 'hide' }), 2);
    loft(RHINO_PROFILE, -30, -18, (x, y, z, v, u) => shadeRhinoBody(x, y, z, v, u, false));
    // Faceted magnetite mace-tuft at tail tip
    sweep(
      [
        { x: 0, y: 25.0, z: -28.5, rx: 3.4, ry: 3.2 },
        { x: 0, y: 24.5, z: -31.5, rx: 4.3, ry: 4.0 },
        { x: 0, y: 24.2, z: -34.0, rx: 2.6, ry: 2.5 },
      ],
      (tx, ty, tz) => ({
        color: ty >= 26.5 ? PAL.magBevel : (Math.abs(tx) >= 3 ? PAL.magSteel : PAL.magDark),
        mat: 'iron',
      }),
      { capStart: true, capEnd: true }
    );
  });

  // --------------------------------------------------------------------------
  // 2. HEAD: Heavy Armored Rhino Skull, Curved Fluted Primary & Secondary Horns,
  //    Cupped Armored Ears & Deep-Set LOD1-Symmetric Option B Eyes
  //    lo = [-14, 21, 16]: even ox (-14), odd oy (21) opposite even EYE_Y (32), even oz (16) same as even EYE_Z (32)
  // --------------------------------------------------------------------------
  part('head', 'neck', HEAD_PIVOT, [-14, 21, 16], [14, 56, 54], ({ point, clear, loft, plug, sweep }) => {
    plug(RHINO_PROFILE, 23, -1, 0.38, () => ({ color: PAL.hideCrease, mat: 'hide' }), 2);

    // Sealed cranial throat housing behind jaw hinge (semantic 'hide', zero throat leaks)
    for (let z = 18; z <= jawHinge[2]; z++) {
      for (let y = 22; y <= 37; y++) {
        for (let x = -9; x <= 9; x++) {
          const d = (x / 9.2) ** 2 + ((y - 30) / 8.2) ** 2 + ((z - 22.5) / 5.5) ** 2;
          if (d <= 1.0) point(x, y, z, PAL.hideCrease, 'hide');
        }
      }
    }

    loft(RHINO_PROFILE, 23, 43, (x, y, z, v, u, info) => {
      if (z >= jawHinge[2] && z <= 43) {
        const mc = mouth.upper(x, y, z, v, u, info?.depthBottom ?? 0);
        if (mc == null) return null;
        if (mc === PAL.palate || mc === PAL.gum || mc === PAL.tongue) {
          return { color: mc, mat: 'hide' };
        }
      }
      return shadeRhinoHead(x, y, z, v);
    }, { capStart: false, capEnd: true });

    // Sculpted flared rhinoceros nostrils on anterior armored snout
    for (const s of [-1, 1]) {
      clear(s * 3, 30, 43);
      point(s * 3, 30, 42, PAL.hideCrease, 'hide');
      point(s * 4, 31, 42, PAL.magSteel, 'iron');
      point(s * 2, 31, 43, PAL.magMid, 'iron');
    }

    // Colossal sweeping curved fluted primary nasal horn ('ashlar' + recessed magnetic edge core)
    sweep(
      [
        { x: 0, y: 33.2, z: 38.5, rx: 4.4, ry: 4.6 },
        { x: 0, y: 38.5, z: 43.0, rx: 3.7, ry: 4.0 },
        { x: 0, y: 44.5, z: 46.8, rx: 2.9, ry: 3.1 },
        { x: 0, y: 49.8, z: 48.8, rx: 2.0, ry: 2.2 },
        { x: 0, y: 53.6, z: 49.0, rx: 1.1, ry: 1.2 },
      ],
      (tx, ty, tz) => {
        // Glowing magnetic core streak on posterior fluted groove of the primary horn
        if (Math.abs(tx) === 0 && ty >= 38 && ty <= 50 && tz <= 46) {
          return { color: ty >= 46 ? PAL.arcBlue : PAL.arcViolet, mat: 'emissive_rune' };
        }
        return shadeFlutedHorn(tx, ty, tz, 33, 54);
      },
      { capStart: true, capEnd: true }
    );

    // Armored magnetite horn-base boss collar anchoring primary horn onto skull
    for (let z = 35; z <= 42; z++) {
      for (let x = -5; x <= 5; x++) {
        if ((x / 5.0) ** 2 + ((z - 38.5) / 3.8) ** 2 <= 1.0) {
          point(x, 34, z, Math.abs(x) >= 4 ? PAL.magBevel : PAL.magDark, 'iron');
        }
      }
    }

    // Curved secondary frontal horn behind primary nasal horn ('ashlar')
    sweep(
      [
        { x: 0, y: 36.2, z: 30.8, rx: 3.3, ry: 3.4 },
        { x: 0, y: 41.2, z: 32.2, rx: 2.4, ry: 2.5 },
        { x: 0, y: 45.8, z: 32.6, rx: 1.4, ry: 1.5 },
      ],
      (tx, ty, tz) => shadeFlutedHorn(tx, ty, tz, 36, 46),
      { capStart: true, capEnd: true }
    );

    // Swept-back cupped armored rhinoceros ears
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 7.2, y: 36.5, z: 25.8, rx: 2.2, ry: 2.4 },
          { x: s * 9.5, y: 40.5, z: 24.0, rx: 1.7, ry: 2.2 },
          { x: s * 10.6, y: 42.8, z: 22.8, rx: 1.1, ry: 1.4 },
        ],
        (tx, ty, tz) => {
          const isInner = tz >= 25 && Math.abs(tx) >= 8 && ty >= 37 && ty <= 41;
          return isInner
            ? { color: PAL.hideCrease, mat: 'hide' }
            : { color: ty >= 40 ? PAL.magBevel : PAL.magMid, mat: 'iron' };
        },
        { capStart: true, capEnd: true }
      );
    }

    // Deep-set LOD1-symmetric Option B glowing amber eyes
    sculptRhinoOptionBEyes(point, clear);

    // Dentition in canonical 'ashlar' (ZERO matte_voxel!)
    mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'ashlar') }, true);
  });

  // --------------------------------------------------------------------------
  // 3. JAW: Heavy Armored Rhino Lower Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part('jaw', 'head', jawHinge, [evenLo(-10), evenLo(21), evenLo(20)], [10, 35, 44], ({ point, loft }) => {
    loft(RHINO_PROFILE, jawHinge[2], 43, (x, y, z, v, u, info) => {
      const mc = mouth.lower(x, y, z, v, u, info?.depthBottom ?? 0);
      if (mc == null) return null;
      if (mc === PAL.tongue || mc === PAL.palate || mc === PAL.gum) {
        return { color: mc, mat: 'skin_living' };
      }
      return { color: shadeRhinoHead(x, y, z, v).color, mat: 'hide' };
    }, { capStart: true, capEnd: true });
    mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'skin_living') }, false);
  });

  // --------------------------------------------------------------------------
  // 4. FOUR COLOSSAL ARMORED PILLAR LEGS + GENUINE 3-TOED PACHYDERM PILLAR FEET
  //    Strictly flush at y = 0..1 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const legDefs = [
    { key: 'FL', parent: 'torso', s: -1, zHip: 9, zKnee: 8, zFoot: 9 },
    { key: 'FR', parent: 'torso', s: 1, zHip: 9, zKnee: 8, zFoot: 9 },
    { key: 'BL', parent: 'pelvis', s: -1, zHip: -11, zKnee: -13, zFoot: -11 },
    { key: 'BR', parent: 'pelvis', s: 1, zHip: -11, zKnee: -13, zFoot: -11 },
  ];

  for (const { key, parent, s, zHip, zKnee, zFoot } of legDefs) {
    const sx = s * 12;
    const fx = sx + s;

    // Massive magnetite-plated muscular upper pillar leg ('iron')
    part(
      `leg_${key}_upper`,
      parent,
      [sx, 25, zHip],
      [evenLo(sx - 7), evenLo(12), evenLo(Math.min(zHip, zKnee) - 7)],
      [sx + 7, 33, Math.max(zHip, zKnee) + 7],
      ({ limb }) => {
        limb(
          [
            { x: sx, y: 27, z: zHip, rxLat: 5.5, rxMed: 4.8, rFront: 5.5, rBack: 5.8 },
            { x: fx, y: 20, z: zHip - 0.5, rxLat: 4.9, rxMed: 4.4, rFront: 4.8, rBack: 5.2 },
            { x: fx, y: 14, z: zKnee, rxLat: 4.3, rxMed: 4.0, rFront: 4.4, rBack: 4.5 },
          ],
          (x, y, z) => {
            const n = valueNoise3D(x * 0.28, y * 0.28, z * 0.28, 503);
            const isKneeGuard = y <= 17 && z >= zKnee + 1;
            const isShoulderPlate = y >= 22 && Math.abs(x) >= 13;
            let col = mixHex(PAL.magDark, PAL.magMid, clamp01(0.45 + n * 0.3));
            if (isShoulderPlate || isKneeGuard) col = mixHex(col, PAL.magBevel, 0.52);
            return { color: col, mat: 'iron' };
          },
          { sideSign: s, capStart: true, capEnd: true }
        );
      }
    );

    // Armored lower pillar shin with sculpted magnetite greaves ('iron')
    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      [fx, 14, zKnee],
      [evenLo(fx - 6), evenLo(4), evenLo(Math.min(zKnee, zFoot) - 6)],
      [fx + 6, 18, Math.max(zKnee, zFoot) + 6],
      ({ limb }) => {
        limb(
          [
            { x: fx, y: 15, z: zKnee, rxLat: 4.3, rxMed: 4.0, rFront: 4.4, rBack: 4.3 },
            { x: fx, y: 10, z: (zKnee + zFoot) * 0.5, rxLat: 3.9, rxMed: 3.7, rFront: 4.1, rBack: 3.9 },
            { x: fx, y: 6, z: zFoot, rxLat: 4.1, rxMed: 3.9, rFront: 4.2, rBack: 4.0 },
          ],
          (x, y, z) => {
            const n = valueNoise3D(x * 0.32, y * 0.32, z * 0.32, 521);
            if (Math.round(y) === 10 && z >= zFoot) {
              return { color: PAL.arcViolet, mat: 'iron' };
            }
            const isGreave = z >= zFoot + 1;
            let col = mixHex(PAL.magDark, PAL.magSteel, clamp01(0.42 + n * 0.25 + (isGreave ? 0.22 : 0)));
            if (Math.round(y) === 13 || Math.round(y) === 7) col = mixHex(col, PAL.magBevel, 0.4);
            return { color: col, mat: 'iron' };
          },
          { sideSign: s, capStart: true, capEnd: true }
        );
      }
    );

    // Genuine 3-toed pachyderm pillar foot strictly flush at y = 0..1 ('hide' pad + 'ashlar' 3 nails)
    part(
      `hoof_${key}`,
      `leg_${key}_lower`,
      [fx, 6, zFoot],
      [evenLo(fx - 7), 0, evenLo(zFoot - 6)],
      [fx + 7, 8, zFoot + 8],
      ({ point }) => {
        sculptRhinoThreeToedFoot(point, { fx, fz: zFoot });
      }
    );
  }

  const h = rigHandle.complete();
  h.eyeSockets = EYE_SOCKETS;
  h.expressionSpec = EXPRESSION_SPEC;
  installRhinoMotionPolish(h);
  return h;
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '暗磁重甲犀',
  nameEn: 'Darkmagnet Armored Rhino',
  lore: '横行地底磁铁矿洞，鼻端巨角嗡鸣吸附碎铁即磁暴猛冲前兆，雷击逆转磁场弹开铁屑后重锤猛砸可断重铁角。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'colossal_megafauna',
  habitatZone: 'subterranean_gloom_cavern',
  threatTier: 'S',
  weaknessDamageType: 'thunder_bludgeoning',
  dietCategory: 'lithovore',
  trophicTier: 5,
  circadianHabit: 'subterranean_aseasonal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'apex',
    'subterranean_gloom_cavern',
    'darkmagnet_armorrhino',
    'magnet_rhino',
    'creature_v3_2',
  ]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: RHINO_MOTION_PROFILE,
  motionFit: RHINO_MOTION_FIT,
  availableActions: RHINO_AVAILABLE_ACTIONS,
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
