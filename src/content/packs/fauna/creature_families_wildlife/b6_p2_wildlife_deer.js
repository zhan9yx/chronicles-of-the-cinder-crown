/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_deer.js
 * Local Deep-Polish Tier-S Ungulate Upgrade:
 * Asset: `c4_wildlife_deer`
 * Pack: `pack_fauna_creature_families_wildlife`
 * Name: 林地梅花鹿 / Woodland Sika Deer
 *
 * Craft & Biomechanics Highlights:
 * - Graceful woodland sika stag sculpted with continuous non-elliptical anatomical sections:
 *   split pelvis/torso with tucked flank, sloped withers seamlessly welcoming a 2-segment
 *   arched neck (`neck_0 -> neck_1 -> head`), warm tawny-chestnut dappled coat with crisp
 *   cream sika spots, dark dorsal stripe, snow-white belly and rump patch, and white-underside
 *   alert flag tail.
 * - Multi-tine branching sika stag antlers (`ashlar` keratin/bone), cupped leaf-shaped mobile
 *   ears, narrow sculpted muzzle with moist black nose pad (`hide`) and carved nostrils,
 *   independent articulated `jaw` (`oralSculpt`), and symmetric LOD1-proof Option B eyes.
 * - Balanced `l1 ~= l2` athletic limbs with non-collinear carpus/hock offsets ending in true
 *   5-zone sculpted cloven twin-toe hooves (sloped pastern, rear dewclaws, coronet band,
 *   split dual striated keratin walls with open interdigital cleft, 2-vox grounded soles at
 *   `y = 0..1`). Zero `matte_voxel` (ID 29) across all bones.
 * - Post-driver C1-smooth ungulate motion wrapper eliminating SoftIK binary `stanceBand` pops,
 *   `graze` ground penetration, and abnormal combat tilts while preserving V2 gaits/sleep/death.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'deer_cervid',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: '#5a4634',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.12,
      eyeGlowHex: '#d9a452',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('WildlifeDeer invalid EXPRESSION_SPEC');
}

export const ASSET_ID = 'c4_wildlife_deer';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
const VOXEL_SIZE_M = 0.011;

const HEAD_PIVOT = [0, 96, 36];
const EYE_X_OUT = 5;
const EYE_Y = 97;
const EYE_Z = 44;

function deerEyeSock(side, s) {
  const toM = (v, p) => Math.round((v - p) * VOXEL_SIZE_M * 10000) / 10000;
  const xA = s * (EYE_X_OUT - 1);
  const xB = s * EYE_X_OUT;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([
        toM(Math.min(xA, xB), HEAD_PIVOT[0]),
        toM(EYE_Y, HEAD_PIVOT[1]),
        toM(EYE_Z - 1, HEAD_PIVOT[2]),
      ]),
      max: Object.freeze({
        0: toM(Math.max(xA, xB) + 1, HEAD_PIVOT[0]),
      })[0] !== undefined
        ? Object.freeze([
          toM(Math.max(xA, xB) + 1, HEAD_PIVOT[0]),
          toM(EYE_Y + 2, HEAD_PIVOT[1]),
          toM(EYE_Z + 2, HEAD_PIVOT[2]),
        ])
        : Object.freeze([0, 0, 0]),
    }),
    center: Object.freeze([
      toM(s * (EYE_X_OUT - 0.5), HEAD_PIVOT[0]),
      toM(EYE_Y + 1, HEAD_PIVOT[1]),
      toM(EYE_Z + 0.5, HEAD_PIVOT[2]),
    ]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'HorizontalRect',
    irisHex: '#c88b3e',
    eyelidHex: '#5a3c24',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#d9a452',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    }),
  });
}

export const EYE_SOCKETS = Object.freeze([deerEyeSock('L', -1), deerEyeSock('R', 1)]);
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

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const PAL = Object.freeze({
  coatLight: 0xc98c55,
  coatMid: 0xad703d,
  coatWarm: 0x9b5f31,
  coatDeep: 0x764725,
  spineDark: 0x4c2b17,
  legDark: 0x6c4628,
  legSock: 0x54361f,
  spotCream: 0xf4ead8,
  rumpWhite: 0xf6f1e6,
  bellyCream: 0xe6dac6,
  throatWhite: 0xf0e7d6,
  antlerBurr: 0x6c5d4c,
  antlerBase: 0x8f7d67,
  antlerBone: 0xcabca4,
  antlerTip: 0xede5d6,
  earInner: 0xe5cfbc,
  earRim: 0x4b311e,
  noseBlack: 0x1e1a18,
  nostrilDark: 0x110e0e,
  eyeIrisDark: 0x6f431e,
  eyeIrisBright: 0xd49642,
  eyePupil: 0x101012,
  eyeSclera: 0xe8e0d2,
  eyeGlint: 0xffffff,
  eyelid: 0x563822,
  coronet: 0x3b2c22,
  hoofRim: 0x362f2b,
  hoofMid: 0x2a2522,
  hoofWall: 0x1d1a18,
  hoofDark: 0x141211,
  hoofSole: 0x181513,
  tailBrown: 0x5c3c22,
});

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: true,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.34, 0.22, 0.14]),
});

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const DEER_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.55,
  sway: 0.048,
  lateral: 0.036,
  counter: 0.064,
  tailLag: 0.52,
  crestLag: 0.22,
  breathHz: 0.48,
  breath: 0.007,
  curiosity: 0.26,
  anatomicalPreset: 'ungulate',
  attackStyle: 'antler_gore',
  intelligenceTier: 'Low',
  windup: 0.36,
  strike: 0.18,
  recovery: 0.42,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

export const DEER_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'attack_charge',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

export const DEER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.18], ry: [-0.24, 0.24], rz: [-0.16, 0.16], bend: 0.34 }),
  neck_0: jointLimits('neck', false, { rx: [-0.48, 1.12], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 1.24 }),
  neck_1: jointLimits('neck', false, { rx: [-0.44, 1.04], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 1.16 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.72], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.96 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-0.34, 0.34] }),
  ear_R: jointLimits('ear', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-0.34, 0.34] }),
  tail_0: jointLimits('tail', false, { rx: [-0.42, 0.52], ry: [-0.45, 0.45], rz: [-0.22, 0.22], bend: 0.62 }),
  leg_FL_upper: jointLimits('leg', false, { rx: [-1.18, 1.18], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_FR_upper: jointLimits('leg', false, { rx: [-1.18, 1.18], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_FL_lower: jointLimits('leg', false, { rx: [0, 1.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg', false, { rx: [0, 1.62], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  hoof_FL: jointLimits('leg', false, { rx: [-1.05, 1.05], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  hoof_FR: jointLimits('leg', false, { rx: [-1.05, 1.05], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg', false, { rx: [-1.18, 1.18], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_BR_upper: jointLimits('leg', false, { rx: [-1.18, 1.18], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_BL_lower: jointLimits('leg', false, { rx: [-1.52, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg', false, { rx: [-1.52, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  hoof_BL: jointLimits('leg', false, { rx: [-1.05, 1.05], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  hoof_BR: jointLimits('leg', false, { rx: [-1.05, 1.05], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
});

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const DEER_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 1.8 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 1.8 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 1.8 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 1.8 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 20 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
  ]),
});

function isSikaSpot(x, y, z) {
  const ax = Math.abs(x);
  if (ax < 5 || z < -24 || z > 15 || y < 67 || y > 84) return false;
  // Softly organized horizontal rows of crisp cream sika spots along upper flanks
  const row = Math.round((y - 70) / 5.0);
  const zShift = (row & 1) * 3.5;
  const col = Math.round((z + zShift) / 7.0);
  const h = hash3(row + 19, col + 41, 7);
  if (h < 0.28) return false;
  const cy = 70 + row * 5.0 + (h - 0.5) * 1.1;
  const cz = col * 7.0 - zShift + (hash3(col, row, 13) - 0.5) * 1.4;
  return (y - cy) * (y - cy) + (z - cz) * (z - cz) * 0.72 <= 2.35;
}

/**
 * Sculpt a 5-zone authentic cervid cloven twin-toe hoof flush at y = 0..1:
 *  1) Sloped slender pastern (`fur`) descending forward from fetlock joint
 *  2) Paired rear dewclaws (`ashlar`) behind upper pastern
 *  3) Raised dark coronet band (`fur`)
 *  4) Split twin-toe striated dark keratin hoof walls (`ashlar`) with open central cleft
 *  5) 2-voxel grounded flat twin soles (`y = 0..1`) for LOD0 & LOD1 survival
 * Zero `matte_voxel` (ID 29) — every voxel carries an explicit canonical semantic key.
 */
function sculptDeerClovenHoof(point, {
  cx,
  cz,
  fetlockY = 11,
  pasternR = 2.65,
  toeHalfX = 1.75,
  toeSepX = 1.85,
  hoofLenBack = 2.8,
  hoofLenFront = 4.5,
  hoofHeight = 6,
  pasternFwd = 1.8,
}) {
  const coronetZ = cz + pasternFwd;

  // 1. Sloped slender pastern (`fur`, y = hoofHeight..fetlockY + 1)
  const pTop = fetlockY + 1;
  const pBot = hoofHeight;
  for (let y = pBot; y <= pTop; y += 1) {
    const t = (pTop - y) / Math.max(1, pTop - pBot);
    const cyZ = cz + t * pasternFwd;
    const rx = pasternR * (1.06 - 0.14 * Math.sin(t * Math.PI));
    const rz = pasternR * (1.08 - 0.10 * Math.sin(t * Math.PI));
    for (let z = Math.floor(cyZ - rz - 1); z <= Math.ceil(cyZ + rz + 1); z += 1) {
      const dz = (z - cyZ) / Math.max(0.5, rz);
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = (x - cx) / Math.max(0.5, rx);
        if (dx * dx + dz * dz > 1.02) continue;
        const col = y === hoofHeight
          ? PAL.coronet
          : (dz < -0.35 ? PAL.legSock : PAL.legDark);
        point(x, y, z, col, 'fur');
      }
    }
  }

  // 2. Paired rear dewclaws (`ashlar`) cleanly behind upper pastern
  const dewY = Math.max(hoofHeight + 2, fetlockY - 1);
  const dewZ = Math.round(cz - pasternR * 0.95);
  for (const ds of [-1, 1]) {
    const dx = Math.round(cx + ds * 1.5);
    point(dx, dewY, dewZ, PAL.hoofRim, 'ashlar');
    point(dx, dewY - 1, dewZ, PAL.hoofWall, 'ashlar');
    point(dx, dewY - 1, dewZ - 1, PAL.hoofDark, 'ashlar');
  }

  // 3-5. Coronet band + twin flared cloven keratin claws with crisp open central cleft (`y = 0..hoofHeight`)
  const xMin = Math.floor(cx - toeSepX - toeHalfX - 1);
  const xMax = Math.ceil(cx + toeSepX + toeHalfX + 1);
  const zMin = Math.floor(coronetZ - hoofLenBack - 1);
  const zMax = Math.ceil(coronetZ + hoofLenFront + 2);

  for (let y = 0; y <= hoofHeight; y += 1) {
    const ht = y / Math.max(1, hoofHeight);
    const flareX = toeHalfX * (1.12 - 0.24 * ht);
    const sepX = toeSepX * (1.04 - 0.18 * ht);
    const flareFront = hoofLenFront * (1.14 - 0.36 * ht);
    const flareBack = hoofLenBack * (1.00 - 0.10 * ht);
    const centerZ = coronetZ + (1 - ht) * 1.1;

    for (let z = zMin; z <= zMax; z += 1) {
      const dz = z - centerZ;
      const rz = dz >= 0 ? flareFront : flareBack;
      const nz = dz / Math.max(0.5, rz);
      if (Math.abs(nz) > 1.04) continue;

      for (let x = xMin; x <= xMax; x += 1) {
        const dxCenter = x - cx;
        // Evaluate union of twin pointed cervid claws (left digit & right digit)
        let bestRho = Infinity;
        for (const ds of [-1, 1]) {
          // Toes converge slightly at tips while keeping a clean central cleft
          const digitCx = cx + ds * (sepX * (dz > 0 ? (1.0 - 0.12 * nz) : 0.84));
          const toeTap = dz > 0 ? Math.max(0.56, 1.0 - 0.36 * nz * nz) : Math.max(0.76, 1.0 - 0.10 * nz * nz);
          const nx = (x - digitCx) / Math.max(0.5, flareX * toeTap);
          const rho = Math.pow(Math.pow(Math.abs(nx), 2.15) + Math.pow(Math.abs(nz), 2.15), 1 / 2.15);
          if (rho < bestRho) bestRho = rho;
        }
        if (bestRho > 1.0) continue;

        // Open central interdigital cleft between twin claws (front through mid-hoof, down to y = 0)
        if (Math.abs(dxCenter) < 0.65 && dz > -0.25 && y <= hoofHeight - 1) continue;

        if (y === hoofHeight) {
          point(x, y, z, bestRho > 0.72 ? PAL.coronet : PAL.legSock, 'fur');
        } else if (y <= 1) {
          // 2-voxel grounded flat bearing wall + dark sole for LOD0 & LOD1 ground lock
          const isRim = bestRho > 0.56;
          point(x, y, z, isRim ? PAL.hoofDark : PAL.hoofSole, isRim ? 'ashlar' : 'fur');
        } else {
          const isUpper = y === hoofHeight - 1;
          const stria = ((Math.round(x * 2 + z) % 3) === 0);
          const col = isUpper ? PAL.hoofRim : (stria && dz > -0.5 ? PAL.hoofMid : PAL.hoofWall);
          point(x, y, z, col, 'ashlar');
        }
      }
    }
  }
}

/**
 * Symmetric LOD1-resilient Option B lateral eyes: 2-voxel thick `eye_cornea` in X,
 * 2-voxel tall in Y, 3-voxel long in Z, with cleared outer orbital reveal and strict
 * dark `hide` backing behind BOTH cornea layers (0 `matte_voxel`!).
 */
function sculptDeerOptionBEyes(point, clear) {
  const exOut = EYE_X_OUT;
  const exIn = EYE_X_OUT - 1;
  const exBack = EYE_X_OUT - 2;
  const ey0 = EYE_Y;
  const ez = EYE_Z;

  for (const s of [-1, 1]) {
    // 1. Clear outer & anterior orbital recess so both L/R LOD1 bins stay 100% pure cornea
    for (let y = ey0; y <= ey0 + 1; y += 1) {
      for (let z = ez - 1; z <= ez + 2; z += 1) {
        clear(s * (exOut + 1), y, z);
        clear(s * (exOut + 2), y, z);
      }
      for (let z = ez - 1; z <= ez + 1; z += 1) {
        point(s * exBack, y, z, PAL.eyePupil, 'hide');
      }
    }
    // 2. 2-voxel thick `eye_cornea` aligned to LOD1 symmetric bins (dy=1 lands on upper Y-bin floor!)
    for (let y = ey0; y <= ey0 + 1; y += 1) {
      const dy = y - ey0;
      for (let z = ez - 1; z <= ez + 1; z += 1) {
        const dz = z - ez;
        let col = PAL.eyeIrisDark;
        if (dy === 1 && dz === 1) col = PAL.eyeGlint;
        else if (dy === 1 && dz === 0) col = PAL.eyeIrisBright;
        else if (dy === 0 && dz === 0) col = PAL.eyePupil;
        else if (dz === -1 && dy === 0) col = PAL.eyeSclera;
        else col = PAL.eyeIrisDark;
        point(s * exIn, y, z, col, 'eye_cornea');
        point(s * exOut, y, z, col, 'eye_cornea');
      }
    }
    // 3. Flush sculpted `eyelid_skin` upper brow & lower shutter rim (leave ez+2 unobstructed!)
    for (let z = ez - 1; z <= ez + 1; z += 1) {
      point(s * exOut, ey0 + 2, z, PAL.eyelid, 'eyelid_skin');
      point(s * exIn, ey0 + 2, z, PAL.eyelid, 'eyelid_skin');
      point(s * exOut, ey0 - 1, z, PAL.eyelid, 'eyelid_skin');
      point(s * exIn, ey0 - 1, z, PAL.eyelid, 'eyelid_skin');
      point(s * exIn, ey0 + 3, z, PAL.coatDeep, 'fur');
    }
    point(s * exOut, ey0, ez - 2, PAL.eyelid, 'eyelid_skin');
  }
  return EYE_SOCKETS;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const vs = VOXEL_SIZE_M;
  const look = ctx?.look || {};
  const showAntlers = look.form !== 'antlerless' && look.rank !== 'young';

  // Graceful athletic woodland sika stag profile (smooth withers & chest taper, NO boxy chest wall!)
  const deerTorsoProfile = anatomicalProfile([
    { z: -36, cy: 71.0, rx: 5.4, ryTop: 7.4, ryBot: 7.8, ...ANATOMY_STATIONS.muscular_croup },
    { z: -28, cy: 72.0, rx: 11.4, ryTop: 14.0, ryBot: 14.6, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.18 },
    { z: -14, cy: 70.8, rx: 12.0, ryTop: 14.4, ryBot: 15.2, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.42 },
    { z: -2, cy: 70.0, rx: 11.6, ryTop: 14.2, ryBot: 15.4, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.46 },
    { z: 10, cy: 69.8, rx: 12.2, ryTop: 16.0, ryBot: 17.0, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.46 },
    { z: 19, cy: 70.8, rx: 11.2, ryTop: 17.6, ryBot: 16.4, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.24 },
    { z: 26, cy: 70.5, rx: 9.0, ryTop: 13.4, ryBot: 13.4, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.18 },
    { z: 31, cy: 70.2, rx: 5.8, ryTop: 8.6, ryBot: 8.8, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const deerOral = oralSculpt(
    (z) => [93.5, 3.2, 2.8],
    {
      hinge: [0, 92, 41],
      lip: () => 91.5,
      tip: 55,
      baleen: false,
      skin: () => PAL.coatMid,
      gum: 0x34241e,
      palate: 0x8f434a,
      tongue: 0xd97a7e,
    }
  );

  const r = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    oral: deerOral.meta,
    limits: DEER_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? DEER_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? DEER_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? DEER_AVAILABLE_ACTIONS,
  });

  const deerShade = (x, y, z, vNorm) => {
    const ax = Math.abs(x);
    // Crisp heart-shaped snow-white rump patch around rear hindquarters
    if (z <= -29 && y >= 61 && y <= 78 && ax <= 6.8) {
      return { color: y < 65 ? PAL.bellyCream : PAL.rumpWhite, mat: 'fur' };
    }
    // Pale cream belly & lower brisket
    if (vNorm < -0.48) {
      return { color: vNorm < -0.68 ? PAL.rumpWhite : PAL.bellyCream, mat: 'fur' };
    }
    // Dark chestnut dorsal stripe along spine
    if (vNorm > 0.74 && ax <= 2.4) {
      return { color: PAL.spineDark, mat: 'fur' };
    }
    // Signature dappled cream sika spots along upper flanks
    if (vNorm > 0.04 && vNorm < 0.70 && isSikaSpot(x, y, z)) {
      return { color: PAL.spotCream, mat: 'fur' };
    }
    const flow = coatFlowRelief(x, y, z, 0.42, 0.14, 59);
    if (flow > 0.24) return { color: PAL.coatLight, mat: 'fur' };
    if (flow < -0.24) return { color: PAL.coatDeep, mat: 'fur' };
    return { color: flow > 0.0 ? PAL.coatMid : PAL.coatWarm, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(r);

  // Unified athletic torso (root -> torso, matching Pilot A fam_horse_domestic.js for pop-free V2 gallop!)
  bone('torso', 'root', [0, 70, 0], [-18, 46, -42], [18, 96, 37], ({ loft, point }) => {
    loft(deerTorsoProfile, -36, 31, deerShade, {
      capStart: true,
      capEnd: true,
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.24, 0.15, 67),
      maxReliefPad: 1,
    });
    // Smooth muscular chest/shoulder blend welcoming neck_0 cleanly (zero flat chest step)
    for (const s of [-1, 1]) {
      for (let z = 22; z <= 30; z += 1) {
        const t = (z - 22) / 8;
        const cx = s * (4.4 - t * 1.8);
        const cy = 67 + t * 2.2;
        const rp = 3.6 - t * 1.2;
        for (let y = Math.floor(cy - rp); y <= Math.ceil(cy + rp); y += 1) {
          for (let x = Math.floor(cx - rp); x <= Math.ceil(cx + rp); x += 1) {
            if ((x - cx) ** 2 + (y - cy) ** 2 <= rp * rp) {
              point(x, y, z, y < cy - 1 ? PAL.bellyCream : PAL.coatMid, 'fur');
            }
          }
        }
      }
    }
  });

  // Graceful 2-segment arched cervid neck (`neck_0` -> `neck_1` -> `head`)
  const neckShade = (x, y, z, vNorm) => {
    if (vNorm < -0.36) return { color: Math.abs(x) <= 2.5 ? PAL.throatWhite : PAL.bellyCream, mat: 'fur' };
    if (vNorm > 0.68 && Math.abs(x) <= 2.2) return { color: PAL.spineDark, mat: 'fur' };
    const flow = coatFlowRelief(x, y, z, 0.35, 0.14, 71);
    return { color: flow > 0.2 ? PAL.coatLight : (flow < -0.2 ? PAL.coatDeep : PAL.coatMid), mat: 'fur' };
  };

  bone('neck_0', 'torso', [0, 73, 21], [-12, 54, 8], [12, 96, 38], ({ sweep }) => {
    sweep([
      { x: 0, y: 71, z: 14, rx: 9.4, ryTop: 12.8, ryBot: 11.8, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 74, z: 19, rx: 7.8, ryTop: 10.6, ryBot: 9.8, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 79, z: 25, rx: 6.2, ryTop: 8.2, ryBot: 7.4, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 85, z: 30, rx: 5.2, ryTop: 6.6, ryBot: 6.0, ...ANATOMY_STATIONS.head_cranium },
    ], neckShade, {
      capStart: true,
      capEnd: true,
      startCollar: { length: 6, bendRad: 0.50, color: { color: PAL.coatDeep, mat: 'fur' } },
      endCollar: { length: 4, bendRad: 0.40, color: { color: PAL.coatDeep, mat: 'fur' } },
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.22, 0.12, 73),
      maxReliefPad: 1,
    });
  });

  bone('neck_1', 'neck_0', [0, 85, 30], [-10, 72, 22], [10, 104, 44], ({ sweep }) => {
    sweep([
      { x: 0, y: 83, z: 27, rx: 5.5, ryTop: 7.0, ryBot: 6.4, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 90.5, z: 33, rx: 4.7, ryTop: 5.8, ryBot: 5.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 96, z: 36, rx: 4.4, ryTop: 5.2, ryBot: 4.8, ...ANATOMY_STATIONS.head_cranium },
    ], neckShade, {
      capStart: true,
      capEnd: true,
      startCollar: { length: 5, bendRad: 0.48, color: { color: PAL.coatDeep, mat: 'fur' } },
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.20, 0.12, 79),
      maxReliefPad: 1,
    });
  });

  // Sculpted sika stag head + symmetric Option B eyes + multi-tine branching antlers
  // Even ox=-14 + even oy=86 (opposite EYE_Y=97) + even oz=26 locks symmetric LOD1 L/R eye bins!
  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_1', HEAD_PIVOT, [-14, 86, 26], [14, 124, 59], ({ sweep, point, clear, rod }) => {
    sweep([
      { x: 0, y: 96.5, z: 35, rx: 5.0, ryTop: 5.5, ryBot: 5.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 96.2, z: 42, rx: 5.4, ryTop: 5.6, ryBot: 5.4, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 94.0, z: 48, rx: 3.7, ryTop: 3.9, ryBot: 3.5, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 92.4, z: 53, rx: 2.9, ryTop: 3.0, ryBot: 2.6, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 91.6, z: 56, rx: 2.3, ryTop: 2.3, ryBot: 2.0, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => {
      const ax = Math.abs(x);
      // Moist black nose pad at muzzle tip
      if (z >= 54 && y >= 90 && ax <= 2.3) return { color: PAL.noseBlack, mat: 'hide' };
      // Pale cream muzzle lip ring & chin throat
      if (vNorm < -0.44 && z >= 40) return { color: PAL.throatWhite, mat: 'fur' };
      if (z >= 51 && z <= 53 && y <= 92) return { color: PAL.bellyCream, mat: 'fur' };
      // Dark chevron forehead blaze between eyes & brow
      if (vNorm > 0.56 && z >= 39 && z <= 48 && ax <= 1.8) return { color: PAL.spineDark, mat: 'fur' };
      const flow = coatFlowRelief(x, y, z, 0.3, 0.14, 83);
      return { color: flow > 0.18 ? PAL.coatLight : (flow < -0.18 ? PAL.coatDeep : PAL.coatMid), mat: 'fur' };
    }, {
      capStart: true,
      capEnd: 'dome',
      startCollar: { bendRad: 0.42, color: { color: PAL.coatDeep, mat: 'fur' } },
    });

    // Subtle carved nostrils on moist black nose pad
    for (const s of [-1, 1]) {
      clear(s * 2, 92, 56);
      point(s * 1, 92, 56, PAL.nostrilDark, 'hide');
      point(s * 2, 92, 55, PAL.nostrilDark, 'hide');
    }

    // Symmetric LOD1-proof Option B eyes
    builtSockets = sculptDeerOptionBEyes(point, clear);

    // Multi-tine branching woodland sika stag antlers (`ashlar` bone/keratin, zero matte_voxel)
    if (showAntlers) {
      const antlerColor = (_x, y) => {
        if (y <= 103) return PAL.antlerBurr;
        if (y <= 108) return PAL.antlerBase;
        if (y >= 119) return PAL.antlerTip;
        return PAL.antlerBone;
      };
      for (const s of [-1, 1]) {
        // Textured pedicle & burr coronet on skull crown
        for (let dx = -1; dx <= 1; dx += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            point(s * 3 + dx, 101, 39 + dz, PAL.antlerBurr, 'ashlar');
            point(s * 3 + dx, 102, 39 + dz, PAL.antlerBase, 'ashlar');
          }
        }
        // Main sweeping beam curving upward, outward, and gently back then forward at crown
        rod([
          [s * 3.0, 102, 39.0, 1.35],
          [s * 5.8, 107, 36.5, 1.15],
          [s * 9.2, 113, 33.5, 1.05],
          [s * 11.4, 118, 32.5, 0.92],
          [s * 12.2, 122.5, 34.0, 0.72],
        ], antlerColor, 'ashlar');
        // Forward-curving brow tine (G1)
        rod([
          [s * 5.0, 105.5, 37.5, 1.0],
          [s * 6.0, 108.5, 41.5, 0.85],
          [s * 6.4, 112.0, 44.0, 0.68],
        ], antlerColor, 'ashlar');
        // Mid trez tine (G2) rising forward-upward
        rod([
          [s * 8.6, 112.0, 34.2, 0.95],
          [s * 9.8, 116.5, 37.5, 0.80],
          [s * 10.2, 120.8, 39.2, 0.65],
        ], antlerColor, 'ashlar');
        // Rear crown fork tine (G3)
        rod([
          [s * 11.2, 117.5, 32.6, 0.85],
          [s * 12.6, 121.0, 29.8, 0.68],
        ], antlerColor, 'ashlar');
      }
    }
  });

  // Articulated lower jaw matching narrow cervid muzzle
  bone('jaw', 'head', [0, 92, 41], [-5, 86, 39], [5, 94, 56], ({ sweep }) => {
    sweep([
      { x: 0, y: 92.0, z: 40, rx: 3.3, ryTop: 1.6, ryBot: 2.0 },
      { x: 0, y: 90.6, z: 47, rx: 2.4, ryTop: 1.3, ryBot: 1.6 },
      { x: 0, y: 89.6, z: 54, rx: 1.9, ryTop: 1.1, ryBot: 1.3 },
    ], (_x, _y, z) => ({
      color: z >= 52 ? PAL.noseBlack : PAL.throatWhite,
      mat: z >= 52 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  // Expressive cupped leaf-shaped cervid ears (`ear_L`, `ear_R`) seated behind/outside antler pedicles
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.4, 99.5, 36.5], [s < 0 ? -13 : 2, 97, 30], [s < 0 ? -2 : 13, 113, 41], ({ sweep, clear, point }) => {
      sweep([
        { x: s * 4.4, y: 99.5, z: 36.5, rx: 1.8, ryTop: 1.9, ryBot: 1.8 },
        { x: s * 7.6, y: 103.5, z: 35.2, rx: 2.2, ryTop: 2.0, ryBot: 1.8 },
        { x: s * 10.6, y: 108.0, z: 34.4, rx: 1.7, ryTop: 1.6, ryBot: 1.4 },
        { x: s * 12.2, y: 111.0, z: 34.0, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
      ], (_x, y, z) => ({
        color: y > 109 ? PAL.earRim : (z > 35.4 ? PAL.earInner : PAL.coatDeep),
        mat: 'fur',
      }), { capStart: true, capEnd: 'dome' });
      // Subtle forward cupped inner-ear hollow
      for (let i = 0; i < 4; i += 1) {
        const ex = Math.round(s * (7.2 + i * 1.1));
        const ey = Math.round(103 + i * 1.4);
        clear(ex, ey, 36);
        point(ex, ey, 35, PAL.earInner, 'fur');
      }
    });
  }

  // White-underside alert sika flag tail (`z` reaches -46)
  bone('tail_0', 'torso', [0, 72, -35], [-6, 61, -47], [6, 85, -31], ({ sweep }) => {
    sweep([
      { x: 0, y: 72, z: -34, rx: 2.4, ryTop: 2.4, ryBot: 2.4 },
      { x: 0, y: 74, z: -41, rx: 3.0, ryTop: 2.2, ryBot: 2.8 },
      { x: 0, y: 79, z: -45, rx: 1.9, ryTop: 1.5, ryBot: 1.9 },
    ], (_x, y, z) => ({
      color: (y < 75 || z > -39) ? PAL.rumpWhite : PAL.tailBrown,
      mat: 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  // 4 Athletic slender cervid limbs with balanced `l1`/`l2`, crisp non-collinear knee/hock offsets,
  // and 5-zone sculpted cloven twin-toe hooves grounded flush at y = 0..1 (ZERO matte_voxel!).
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 7.2;
    const hx = s * 7.6;

    // Foreleg upper: sloped muscular shoulder -> slight posterior elbow -> anterior carpus (knee at y=31, z=21.5)
    bone(`leg_F${side}_upper`, 'torso', [fx, 63, 20.0], [fx - 9, 27, 10], [fx + 9, 79, 30], ({ limb }) => {
      limb([
        { x: fx, y: 74, z: 18.5, rxLat: 4.8, rxMed: 5.0, rFront: 6.2, rBack: 6.0 },
        { x: fx, y: 58, z: 19.5, rxLat: 4.1, rxMed: 4.1, rFront: 4.9, rBack: 5.3 },
        { x: fx, y: 45, z: 19.2, rxLat: 3.3, rxMed: 3.2, rFront: 3.7, rBack: 4.2, backKeel: 0.22 },
        { x: fx, y: 31, z: 21.5, rxLat: 2.9, rxMed: 2.9, rFront: 3.2, rBack: 3.3 },
      ], (x, y, z, vNorm) => (y < 39 ? { color: PAL.legDark, mat: 'fur' } : deerShade(x, y, z, vNorm)), {
        sideSign: s,
        capStart: true,
        capEnd: true,
      });
    });

    // Foreleg lower: slender vertical cervid metacarpal cannon + rear flexor tendon -> fetlock (y=10, z=20.5)
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 31, 21.5], [fx - 7, 7, 13], [fx + 7, 34, 29], ({ limb }) => {
      limb([
        { x: fx, y: 32, z: 21.5, rxLat: 2.8, rxMed: 2.8, rFront: 3.1, rBack: 3.2 },
        { x: fx, y: 21, z: 21.0, rxLat: 2.3, rxMed: 2.3, rFront: 2.5, rBack: 2.9, backKeel: 0.26 },
        { x: fx, y: 10, z: 20.5, rxLat: 2.7, rxMed: 2.7, rFront: 2.8, rBack: 3.1, backKeel: 0.20 },
      ], (_x, y, z) => ({
        color: y < 17 || z < 20.0 ? PAL.legSock : PAL.legDark,
        mat: 'fur',
      }), { sideSign: s, capStart: true, capEnd: true });
    });

    // Front cloven twin-toe deer hoof (`y = 0..6`, zero matte_voxel)
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 10, 20.5], [fx - 7, 0, 14], [fx + 7, 13, 30], ({ point }) => {
      sculptDeerClovenHoof(point, {
        cx: fx,
        cz: 20.5,
        fetlockY: 10,
        pasternR: 2.5,
        toeHalfX: 1.85,
        toeSepX: 1.9,
        hoofLenBack: 2.8,
        hoofLenFront: 4.5,
        hoofHeight: 6,
        pasternFwd: 1.8,
      });
    });

    // Hindleg upper: powerful rounded haunch -> forward stifle -> crisp angular posterior hock (y=31, z=-28.0)
    bone(`leg_B${side}_upper`, 'torso', [hx, 65, -21.0], [hx - 10, 27, -38], [hx + 10, 81, -10], ({ limb }) => {
      limb([
        { x: hx, y: 76, z: -20.5, rxLat: 5.5, rxMed: 5.7, rFront: 7.4, rBack: 7.0 },
        { x: hx, y: 58, z: -20.2, rxLat: 4.7, rxMed: 4.7, rFront: 5.9, rBack: 5.7 },
        { x: hx, y: 44, z: -25.2, rxLat: 3.7, rxMed: 3.6, rFront: 4.3, rBack: 5.1, backKeel: 0.26 },
        { x: hx, y: 31, z: -28.0, rxLat: 3.0, rxMed: 2.9, rFront: 3.3, rBack: 3.9, backKeel: 0.28 },
      ], (x, y, z, vNorm) => (y < 39 ? { color: PAL.legDark, mat: 'fur' } : deerShade(x, y, z, vNorm)), {
        sideSign: s,
        capStart: true,
        capEnd: true,
      });
    });

    // Hindleg lower: angular tarsus/hock -> slender hind cannon sloping forward to fetlock (y=10, z=-24.5)
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 31, -28.0], [hx - 7, 7, -36], [hx + 7, 34, -18], ({ limb }) => {
      limb([
        { x: hx, y: 32, z: -28.0, rxLat: 2.9, rxMed: 2.9, rFront: 3.2, rBack: 3.8, backKeel: 0.26 },
        { x: hx, y: 21, z: -26.2, rxLat: 2.3, rxMed: 2.3, rFront: 2.5, rBack: 3.0, backKeel: 0.26 },
        { x: hx, y: 10, z: -24.5, rxLat: 2.7, rxMed: 2.7, rFront: 2.8, rBack: 3.1, backKeel: 0.20 },
      ], (_x, y, z) => ({
        color: y < 17 || z < -26.5 ? PAL.legSock : PAL.legDark,
        mat: 'fur',
      }), { sideSign: s, capStart: true, capEnd: true });
    });

    // Hind cloven twin-toe deer hoof (`y = 0..6`, zero matte_voxel)
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 10, -24.5], [hx - 7, 0, -32], [hx + 7, 13, -16], ({ point }) => {
      sculptDeerClovenHoof(point, {
        cx: hx,
        cz: -24.5,
        fetlockY: 10,
        pasternR: 2.5,
        toeHalfX: 1.85,
        toeSepX: 1.9,
        hoofLenBack: 2.8,
        hoofLenFront: 4.5,
        hoofHeight: 6,
        pasternFwd: 1.8,
      });
    });
  }

  const handle = r.complete();

  // Post-driver C1-smooth cervid biomechanical wrapper for legacy clips (`graze`, `attack`,
  // `attack_charge`, `backstep`, `hit_flinch`, `alert`): keeps stance hooves cleanly grounded
  // without triggering ShowcaseSoftIk binary stanceBand snaps or underground hoof penetration.
  const rawAnimate = handle.animate;
  const jointMap = handle.joints || {};
  const setJ = (name, rx, ry = 0, rz = 0, dy = 0, dz = 0) => {
    const j = jointMap[name];
    if (!j) return;
    if (j.rotation) {
      j.rotation.x = rx;
      j.rotation.y = ry;
      j.rotation.z = rz;
    }
    if (j.position && j.pivotLocal) {
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y + dy;
      j.position.z = j.pivotLocal.z + dz;
    }
    if (j.object3D) {
      j.object3D.rotation?.set?.(rx, ry, rz);
      if (j.position) j.object3D.position?.set?.(j.position.x, j.position.y, j.position.z);
    }
  };

  handle.animate = (t, clip = 'idle', params) => {
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

    if (key === 'graze') {
      // Level grounded cervid pasture graze: 4 hooves planted at y = 0 while arched 2-segment neck
      // lowers smoothly to crop tender shoots, ears swiveling alertly and tail flicking.
      const s = Math.sin(t * 2.5);
      const chew = Math.sin(t * 5.0);
      setJ('torso', 0.012 * Math.sin(t * 1.4), 0, 0, 0, 0);
      setJ('neck_0', 0.92 + 0.05 * s, 0.05 * Math.sin(t * 1.2), 0);
      setJ('neck_1', 0.78 + 0.06 * s, 0.04 * Math.sin(t * 1.2), 0);
      setJ('head', 0.30 + 0.07 * chew, 0.05 * Math.cos(t * 1.5), 0);
      setJ('jaw', 0.05 + 0.07 * (0.5 + 0.5 * chew), 0, 0);
      setJ('ear_L', -0.06 + 0.14 * Math.sin(t * 2.1), -0.18 * Math.sin(t * 1.7), -0.08);
      setJ('ear_R', -0.06 - 0.12 * Math.sin(t * 1.9), 0.18 * Math.cos(t * 1.6), 0.08);
      setJ('tail_0', 0.08, 0.18 * Math.sin(t * 3.0), 0);
      for (const leg of [
        'leg_FL_upper', 'leg_FL_lower', 'hoof_FL', 'leg_FR_upper', 'leg_FR_lower', 'hoof_FR',
        'leg_BL_upper', 'leg_BL_lower', 'hoof_BL', 'leg_BR_upper', 'leg_BR_lower', 'hoof_BR',
      ]) {
        setJ(leg, 0, 0, 0);
      }
    } else if (key === 'attack') {
      // Authentic stag antler-gore sweep: lowers antlers into a brisk defensive forward-upward
      // hook while bracing smoothly on grounded hooves (zero bizarre mid-air leap/pop).
      const u = Math.max(0, Math.min(1, elapsed / 1.07));
      const env = Math.sin(u * Math.PI);
      const thrust = Math.sin(Math.min(1, Math.max(0, (u - 0.20) / 0.56)) * Math.PI);
      const windup = Math.sin(Math.min(1, u / 0.42) * Math.PI) * (u < 0.42 ? 1 : 0);
      setJ('torso', 0.04 * windup - 0.035 * thrust, 0.08 * thrust, 0.025 * env, -0.015 * env, 0.035 * thrust);
      setJ('neck_0', 0.58 * windup + 0.24 * env - 0.34 * thrust, -0.18 * windup + 0.24 * thrust, 0.06 * thrust);
      setJ('neck_1', 0.42 * windup - 0.28 * thrust, -0.12 * windup + 0.18 * thrust, 0);
      setJ('head', 0.24 * windup - 0.32 * thrust, 0.14 * thrust, -0.08 * thrust);
      setJ('ear_L', -0.26 * env, -0.14 * env, -0.20 * env);
      setJ('ear_R', -0.26 * env, 0.14 * env, 0.20 * env);
      setJ('tail_0', 0.42 * env, 0.18 * thrust, 0);
      // Planted bracing legs staying cleanly smooth inside SoftIK stance continuity
      setJ('leg_FL_upper', 0.14 * env, 0, 0);
      setJ('leg_FL_lower', 0.14 * env, 0, 0);
      setJ('hoof_FL', -0.10 * env, 0, 0);
      setJ('leg_FR_upper', -0.16 * thrust + 0.08 * windup, 0, 0);
      setJ('leg_FR_lower', 0.18 * thrust, 0, 0);
      setJ('hoof_FR', -0.10 * thrust, 0, 0);
      setJ('leg_BL_upper', -0.10 * env, 0, 0);
      setJ('leg_BL_lower', -0.12 * env, 0, 0);
      setJ('hoof_BL', 0.10 * env, 0, 0);
      setJ('leg_BR_upper', -0.08 * env, 0, 0);
      setJ('leg_BR_lower', -0.10 * env, 0, 0);
      setJ('hoof_BR', 0.08 * env, 0, 0);
    } else if (key === 'attack_charge') {
      // Lowered-antler C1 bounding stag charge drive (zero 95cm frame jump or SoftIK pop)
      const u = Math.max(0, Math.min(1, elapsed / 1.19));
      const env = Math.sin(u * Math.PI);
      const w = u * Math.PI * 2.0;
      const fL = Math.sin(w);
      const fR = Math.sin(w + 0.65);
      const bL = Math.sin(w + Math.PI);
      const bR = Math.sin(w + Math.PI + 0.65);
      setJ('torso', 0.045 * Math.sin(w) * env, 0, 0.024 * Math.cos(w) * env, -0.014 * env, 0.036 * env);
      setJ('neck_0', 0.56 * env + 0.06 * Math.cos(w), 0, 0);
      setJ('neck_1', 0.40 * env - 0.04 * Math.cos(w), 0, 0);
      setJ('head', 0.14 * env, 0, 0);
      setJ('ear_L', -0.28 * env, 0, -0.22 * env);
      setJ('ear_R', -0.28 * env, 0, 0.22 * env);
      setJ('tail_0', 0.44 * env, 0.16 * Math.sin(w), 0);
      setJ('leg_FL_upper', 0.22 * fL * env, 0, 0);
      setJ('leg_FL_lower', Math.max(0, 0.22 * fL) * env, 0, 0);
      setJ('hoof_FL', -0.12 * fL * env, 0, 0);
      setJ('leg_FR_upper', 0.22 * fR * env, 0, 0);
      setJ('leg_FR_lower', Math.max(0, 0.22 * fR) * env, 0, 0);
      setJ('hoof_FR', -0.12 * fR * env, 0, 0);
      setJ('leg_BL_upper', 0.22 * bL * env, 0, 0);
      setJ('leg_BL_lower', -Math.max(0, 0.20 * bL) * env, 0, 0);
      setJ('hoof_BL', 0.12 * bL * env, 0, 0);
      setJ('leg_BR_upper', 0.22 * bR * env, 0, 0);
      setJ('leg_BR_lower', -Math.max(0, 0.20 * bR) * env, 0, 0);
      setJ('hoof_BR', 0.12 * bR * env, 0, 0);
    } else if (key === 'backstep') {
      // C1-smooth skittish diagonal-pair retreat with raised alert head & white tail flag
      const w = (t / 0.9) * Math.PI * 2.0;
      const d1 = Math.sin(w);
      const d2 = Math.sin(w + Math.PI);
      setJ('torso', -0.015, 0.022 * d1, 0.020 * Math.cos(w), 0, -0.012 * Math.abs(d1));
      setJ('neck_0', -0.14 + 0.04 * Math.cos(w), 0.06 * d1, 0);
      setJ('neck_1', -0.06 - 0.03 * Math.cos(w), 0.05 * d1, 0);
      setJ('head', 0.08, -0.05 * d1, 0);
      setJ('ear_L', 0.10, -0.20 * Math.cos(w), 0);
      setJ('ear_R', 0.10, 0.20 * Math.cos(w), 0);
      setJ('tail_0', 0.36, 0.16 * d1, 0);
      setJ('leg_FL_upper', -0.20 * d1, 0, 0);
      setJ('leg_FL_lower', Math.max(0, 0.22 * d1), 0, 0);
      setJ('hoof_FL', -0.09 * d1, 0, 0);
      setJ('leg_BR_upper', -0.20 * d1, 0, 0);
      setJ('leg_BR_lower', -Math.max(0, 0.20 * d1), 0, 0);
      setJ('hoof_BR', 0.09 * d1, 0, 0);
      setJ('leg_FR_upper', -0.20 * d2, 0, 0);
      setJ('leg_FR_lower', Math.max(0, 0.22 * d2), 0, 0);
      setJ('hoof_FR', -0.09 * d2, 0, 0);
      setJ('leg_BL_upper', -0.20 * d2, 0, 0);
      setJ('leg_BL_lower', -Math.max(0, 0.20 * d2), 0, 0);
      setJ('hoof_BL', 0.09 * d2, 0, 0);
    } else if (key === 'hit_flinch') {
      // Crisp C1 startle flinch recoil with planted hooves, raised tail flag & pinned ears
      const u = Math.max(0, Math.min(1, elapsed / 0.36));
      const env = Math.sin(u * Math.PI);
      setJ('torso', -0.042 * env, 0.06 * env, 0.04 * env, -0.010 * env, -0.016 * env);
      setJ('neck_0', -0.22 * env, 0.16 * env, -0.07 * env);
      setJ('neck_1', -0.16 * env, 0.14 * env, -0.05 * env);
      setJ('head', -0.14 * env, 0.12 * env, 0);
      setJ('ear_L', -0.28 * env, 0, -0.24 * env);
      setJ('ear_R', -0.28 * env, 0, 0.24 * env);
      setJ('tail_0', 0.44 * env, -0.16 * env, 0);
      setJ('leg_FL_upper', -0.09 * env, 0, 0);
      setJ('leg_FL_lower', 0.16 * env, 0, 0);
      setJ('hoof_FL', -0.07 * env, 0, 0);
      setJ('leg_FR_upper', -0.09 * env, 0, 0);
      setJ('leg_FR_lower', 0.16 * env, 0, 0);
      setJ('hoof_FR', -0.07 * env, 0, 0);
      setJ('leg_BL_upper', 0.09 * env, 0, 0);
      setJ('leg_BL_lower', -0.14 * env, 0, 0);
      setJ('hoof_BL', 0.06 * env, 0, 0);
      setJ('leg_BR_upper', 0.09 * env, 0, 0);
      setJ('leg_BR_lower', -0.14 * env, 0, 0);
      setJ('hoof_BR', 0.06 * env, 0, 0);
    }

    return res;
  };

  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '林地无角母鹿',
    nameEn: 'Woodland Antlerless Doe',
    lore: '栖息于落叶林间与林缘草甸的优雅梅花鹿，棕栗夏毛缀满雪白梅花斑点，昂首顶着分叉鹿角，警觉灵动，善用纤细偶蹄轻盈跃过林间障碍。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'deer', 'sika', 'ungulate', 'woodland'],
    sizeTier: 'medium_fauna',
    bodySizeM: 1.44,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: DEER_MOTION_PROFILE,
        motionFit: DEER_MOTION_FIT,
        availableActions: DEER_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '林地无角母鹿',
  nameEn: 'Woodland Antlerless Doe',
  category: 'fauna',
  subCategory: 'woodland_ungulate',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'medium_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'deer',
    ranks: Object.freeze(['adult', 'young']),
    forms: Object.freeze(['base', 'forked_antler']),
  }),
  tags: Object.freeze(['fauna', 'wildlife', 'deer', 'sika', 'ungulate', 'woodland']),
  motionProfile: DEER_MOTION_PROFILE,
  motionFit: DEER_MOTION_FIT,
  availableActions: DEER_AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_fauna',
    bodySizeM: 1.44,
    voxelSizeMeters: VOXEL_SIZE_M,
    animateStates: DEER_AVAILABLE_ACTIONS,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
export const MOTION_PROFILE = DEER_MOTION_PROFILE;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
