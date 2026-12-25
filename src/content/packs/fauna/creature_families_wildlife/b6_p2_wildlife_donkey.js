/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_donkey.js
 * Local Deep-Polish Tier-S Ungulate Upgrade:
 * Asset: `c4_wildlife_donkey` (Village Donkey / 村镇毛驴).
 *
 * Craft & Biomechanics Highlights:
 * - Sturdy proportional pack-donkey silhouette with rounded croup, barreled ribcage with
 *   flat athletic flanks (no box/sphere silhouette or random speckle noise), warm ash-dun
 *   coat with crisp charcoal dorsal stripe and shoulder cross, pale mealy belly/muzzle/eye-rings.
 * - Smooth muscular 2-segment neck (`neck_0 -> neck_1 -> head`) crowned by an authentic stiff
 *   upright dark donkey mane brush, sculpted cheek/jawline, carved recessed nostrils (`hide`),
 *   symmetric LOD1-proof Option B eyes, and signature long dark-edged cupped mobile ears.
 * - Authentic solid equine donkey hooves (sloped pastern, dark rear fetlock tuft, raised
 *   coronet band, narrower upright striated dark-slate keratin hoof capsule, concave frog sole,
 *   2-vox grounded bearing wall at `y = 0..1`). Zero `matte_voxel` (ID 29) across all bones.
 * - Post-driver C1-smooth equine biomechanical motion wrapper eliminating SoftIK binary pops,
 *   `graze` ground penetration, and non-equine attack crouching.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c4_wildlife_donkey';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.012;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.78, 0.72, 0.62]),
});
export const EYE_PROFILE = eyeProfile;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile,
  browHex: '#4f4a45',
  lipHex: '#3b342e',
  backingHex: '#1f1b18',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('WildlifeDonkey invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 74, 44];
const EYE_X_OUT = 7;
const EYE_Y = 74;
const EYE_Z = 52;

function donkeyEyeSock(side, s) {
  const toM = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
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
      max: Object.freeze([
        toM(Math.max(xA, xB) + 1, HEAD_PIVOT[0]),
        toM(EYE_Y + 2, HEAD_PIVOT[1]),
        toM(EYE_Z + 2, HEAD_PIVOT[2]),
      ]),
    }),
    center: Object.freeze([
      toM(s * (EYE_X_OUT - 0.5), HEAD_PIVOT[0]),
      toM(EYE_Y + 1, HEAD_PIVOT[1]),
      toM(EYE_Z + 0.5, HEAD_PIVOT[2]),
    ]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#8b623c',
    eyelidHex: '#59534d',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([donkeyEyeSock('L', -1), donkeyEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);
export const RANKS = Object.freeze(['adult']);
export const FORMS = Object.freeze(['base', 'long_ears']);
export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'attack',
  'attack_charge',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.7,
  sway: 0.036,
  lateral: 0.024,
  counter: 0.038,
  tailLag: 0.38,
  breathHz: 0.44,
  breath: 0.010,
  anatomicalPreset: 'ungulate',
  attackStyle: 'hoof_kick',
  bendSign: 1,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
});

export const DONKEY_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.16], ry: [-0.22, 0.22], rz: [-0.15, 0.15], bend: 0.32 }),
  torso: jointLimits('torso', false, { rx: [-0.20, 0.16], ry: [-0.22, 0.22], rz: [-0.15, 0.15], bend: 0.32 }),
  neck_0: jointLimits('neck', false, { rx: [-0.48, 1.08], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 1.22 }),
  neck_1: jointLimits('neck', false, { rx: [-0.44, 1.02], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 1.15 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.70], ry: [-0.50, 0.50], rz: [-0.24, 0.24], bend: 0.94 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear', false, { rx: [-0.46, 0.46], ry: [-0.40, 0.40], rz: [-0.46, 0.46] }),
  ear_R: jointLimits('ear', false, { rx: [-0.46, 0.46], ry: [-0.40, 0.40], rz: [-0.46, 0.46] }),
  tail_0: jointLimits('tail', false, { rx: [-0.36, 0.44], ry: [-0.46, 0.46], rz: [-0.26, 0.26], bend: 0.58 }),
  leg_FL_upper: jointLimits('leg', false, { rx: [-1.15, 1.15], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_FR_upper: jointLimits('leg', false, { rx: [-1.15, 1.15], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_FL_lower: jointLimits('leg', false, { rx: [0, 1.50], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg', false, { rx: [0, 1.50], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  hoof_FL: jointLimits('leg', false, { rx: [-1.02, 1.02], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  hoof_FR: jointLimits('leg', false, { rx: [-1.02, 1.02], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg', false, { rx: [-1.15, 1.15], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_BR_upper: jointLimits('leg', false, { rx: [-1.15, 1.15], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_BL_lower: jointLimits('leg', false, { rx: [-1.45, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg', false, { rx: [-1.45, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  hoof_BL: jointLimits('leg', false, { rx: [-1.02, 1.02], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  hoof_BR: jointLimits('leg', false, { rx: [-1.02, 1.02], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
});
export const JOINT_LIMITS = DONKEY_JOINT_LIMITS;

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -11 * VOXEL_SIZE, 1.6 * VOXEL_SIZE]), ...FIT_FRAME }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -11 * VOXEL_SIZE, 1.6 * VOXEL_SIZE]), ...FIT_FRAME }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -11 * VOXEL_SIZE, 1.6 * VOXEL_SIZE]), ...FIT_FRAME }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -11 * VOXEL_SIZE, 1.6 * VOXEL_SIZE]), ...FIT_FRAME }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -7 * VOXEL_SIZE, 24 * VOXEL_SIZE]), ...FIT_FRAME }),
  ]),
});

const PAL = Object.freeze({
  coatLight: 0x9c958b,
  coat: 0x837c73,
  coatWarm: 0x726b63,
  coatDark: 0x5c5650,
  belly: 0xe2dcd0,
  bellyShade: 0xcbc4b6,
  cross: 0x2d2925,
  maneDark: 0x24201d,
  maneMid: 0x3a342f,
  muzzle: 0xeae4d8,
  muzzleShade: 0xd1cabd,
  nose: 0x2a2522,
  nostril: 0x131010,
  earInner: 0xdccfc0,
  earTip: 0x231f1c,
  coronet: 0x3b3530,
  hoofRim: 0x37322e,
  hoofMid: 0x2c2825,
  hoofWall: 0x1f1c1a,
  hoofDark: 0x151312,
  hoofSole: 0x181513,
  irisDark: 0x5a3c22,
  irisBright: 0xb07c44,
  pupil: 0x110e0c,
  sclera: 0xeee9df,
  catchlight: 0xfffaf0,
  eyelid: 0x59534d,
});

// Proportional sturdy pack-donkey torso profile (natural croup, deep ribcage, low withers, smooth breast)
const TORSO = anatomicalProfile([
  { z: -38, cy: 56.0, rx: 7.4, ryTop: 8.6, ryBot: 8.4, ...ANATOMY_STATIONS.muscular_croup },
  { z: -28, cy: 57.0, rx: 13.4, ryTop: 14.0, ryBot: 13.6, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.20 },
  { z: -12, cy: 56.2, rx: 14.4, ryTop: 14.2, ryBot: 14.4, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.44 },
  { z: 6, cy: 56.0, rx: 14.8, ryTop: 14.8, ryBot: 15.2, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.46 },
  { z: 18, cy: 57.2, rx: 14.2, ryTop: 16.0, ryBot: 14.8, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.20 },
  { z: 27, cy: 58.0, rx: 12.0, ryTop: 13.0, ryBot: 11.4, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.16 },
  { z: 33, cy: 58.6, rx: 8.2, ryTop: 9.4, ryBot: 8.0, ...ANATOMY_STATIONS.chest_keel },
]);

const HEAD = anatomicalProfile([
  { z: 43, cy: 73.5, rx: 7.6, ryTop: 7.6, ryBot: 8.0, ...ANATOMY_STATIONS.head_cranium },
  { z: 51, cy: 72.2, rx: 7.4, ryTop: 7.2, ryBot: 7.8, ...ANATOMY_STATIONS.head_cranium, flankFlat: 0.34 },
  { z: 58, cy: 69.2, rx: 5.4, ryTop: 5.2, ryBot: 5.0, ...ANATOMY_STATIONS.head_muzzle },
  { z: 64, cy: 66.8, rx: 4.5, ryTop: 4.3, ryBot: 4.0, ...ANATOMY_STATIONS.head_muzzle },
  { z: 68, cy: 65.8, rx: 3.7, ryTop: 3.5, ryBot: 3.2, ...ANATOMY_STATIONS.head_muzzle },
]);

const coatRel = (x, y, z) => coatFlowRelief(x, y, z, 0.56, 0.16, 307);

function shadeBody(x, y, z, vNorm = 0) {
  const ax = Math.abs(x);
  // Iconic donkey dark dorsal eel-stripe along spine
  if (ax <= 1.6 && vNorm > 0.72 && z >= -34 && z <= 27) {
    return { color: PAL.cross, mat: 'fur' };
  }
  // Iconic donkey shoulder cross stripe descending cleanly over withers
  if (z >= 15 && z <= 19 && ax >= 2 && y >= 55 && vNorm > -0.15) {
    return { color: PAL.cross, mat: 'fur' };
  }
  // Mealy pale cream underside belly & inner flanks
  if (vNorm < -0.50) {
    return { color: vNorm < -0.68 ? PAL.belly : PAL.bellyShade, mat: 'fur' };
  }
  const flow = coatFlowRelief(x, y, z, 0.42, 0.14, 211);
  if (flow > 0.25) return { color: PAL.coatLight, mat: 'fur' };
  if (flow < -0.25) return { color: PAL.coatDark, mat: 'fur' };
  return { color: flow > 0.0 ? PAL.coat : PAL.coatWarm, mat: 'fur' };
}

function shadeHead(x, y, z, vNorm = 0) {
  const ax = Math.abs(x);
  // Dark velvety nose tip
  if (z >= 65.5 && y >= 64) return { color: PAL.nose, mat: 'hide' };
  // Pale mealy donkey muzzle & lip wrap
  if (z >= 59) return { color: vNorm < -0.25 ? PAL.muzzleShade : PAL.muzzle, mat: 'fur' };
  // Soft pale eye-ring halo around lateral eye orbits (classic donkey charm!)
  const dEye = Math.hypot(y - (EYE_Y + 0.5), z - (EYE_Z + 0.5));
  if (ax >= 5 && dEye >= 2.2 && dEye <= 3.6) return { color: PAL.muzzleShade, mat: 'fur' };
  if (vNorm < -0.52) return { color: PAL.bellyShade, mat: 'fur' };
  const flow = coatFlowRelief(x, y, z, 0.35, 0.14, 223);
  return { color: flow > 0.20 ? PAL.coatLight : (flow < -0.22 ? PAL.coatDark : PAL.coat), mat: 'fur' };
}

/**
 * Sculpt an authentic upright solid equine donkey hoof flush at y = 0..1:
 *  1) Sloped sturdy pastern (`fur`) + coarse dark rear fetlock tuft (`fur`)
 *  2) Raised coronet band (`fur`)
 *  3) Narrower upright striated dark-slate keratin hoof capsule (~56-60 deg front slope, `ashlar`)
 *  4) Subtle rear heel-bulb cleft + 2-voxel grounded rim & recessed frog sole (`y = 0..1`)
 * Zero `matte_voxel` (ID 29) — every voxel carries an explicit canonical semantic key.
 */
function sculptDonkeyHoof(point, {
  cx,
  cz,
  fetlockY = 11,
  pasternR = 3.1,
  hoofRadiusX = 3.9,
  hoofLenBack = 3.4,
  hoofLenFront = 4.6,
  hoofHeight = 6,
  pasternFwd = 1.6,
}) {
  const coronetZ = cz + pasternFwd;

  // 1. Sloped sturdy donkey pastern (`fur`, y = hoofHeight..fetlockY + 1)
  const pTop = fetlockY + 1;
  const pBot = hoofHeight;
  for (let y = pBot; y <= pTop; y += 1) {
    const t = (pTop - y) / Math.max(1, pTop - pBot);
    const cyZ = cz + t * pasternFwd;
    const rx = pasternR * (1.06 - 0.12 * Math.sin(t * Math.PI));
    const rz = pasternR * (1.08 - 0.10 * Math.sin(t * Math.PI));
    for (let z = Math.floor(cyZ - rz - 1); z <= Math.ceil(cyZ + rz + 1); z += 1) {
      const dz = (z - cyZ) / Math.max(0.5, rz);
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = (x - cx) / Math.max(0.5, rx);
        if (dx * dx + dz * dz > 1.02) continue;
        const col = y === hoofHeight
          ? PAL.coronet
          : (dz < -0.35 ? PAL.cross : PAL.coatDark);
        point(x, y, z, col, 'fur');
      }
    }
  }

  // 2. Coarse rear fetlock ergot hair tuft behind fetlock joint (`fur`)
  const tuftZ = Math.round(cz - pasternR * 1.05);
  for (let dy = -3; dy <= 1; dy += 1) {
    const halfW = dy <= -2 ? 0 : 1;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      point(Math.round(cx) + dx, Math.round(fetlockY) + dy, tuftZ - (dy < -1 ? 1 : 0), dy === -3 ? PAL.maneDark : PAL.cross, 'fur');
    }
  }

  // 3-4. Raised coronet + upright flared striated solid keratin hoof wall + frog sole (`y = 0..hoofHeight`)
  const xHalf = Math.ceil(hoofRadiusX + 1);
  const zBack = Math.floor(coronetZ - hoofLenBack - 1);
  const zFront = Math.ceil(coronetZ + hoofLenFront + 2);
  for (let y = 0; y <= hoofHeight; y += 1) {
    const ht = y / Math.max(1, hoofHeight);
    // Authentic upright donkey hoof (~58 deg front toe wall, compact durable trail capsule)
    const flareX = hoofRadiusX * (1.08 - 0.20 * ht);
    const flareFront = hoofLenFront * (1.10 - 0.30 * ht);
    const flareBack = hoofLenBack * (0.98 - 0.08 * ht);
    const centerZ = coronetZ + (1 - ht) * 0.95;

    for (let z = zBack; z <= zFront; z += 1) {
      const dz = z - centerZ;
      const rz = dz >= 0 ? flareFront : flareBack;
      const nz = dz / Math.max(0.5, rz);
      if (Math.abs(nz) > 1.02) continue;

      for (let x = Math.round(cx) - xHalf; x <= Math.round(cx) + xHalf; x += 1) {
        const dx = x - cx;
        const toeCurve = dz >= 0 ? Math.max(0.78, 1 - 0.12 * nz * nz) : Math.max(0.82, 1 - 0.08 * nz * nz);
        const nx = dx / Math.max(0.5, flareX * toeCurve);
        const rho = Math.pow(Math.pow(Math.abs(nx), 2.25) + Math.pow(Math.abs(nz), 2.25), 1 / 2.25);
        if (rho > 1.0) continue;

        // Subtle rear heel-bulb cleft (`y = 1..hoofHeight-2`)
        if (dz < -flareBack * 0.72 && Math.abs(dx) < 0.7 && y >= 1 && y <= hoofHeight - 2) continue;

        if (y === hoofHeight) {
          point(x, y, z, rho > 0.72 ? PAL.coronet : PAL.coatDark, 'fur');
        } else if (y <= 1) {
          // 2-voxel grounded hoof bearing rim (`ashlar`) + darker concave frog sole (`fur`)
          const isBearingRim = rho > 0.58 && dz > -flareBack * 0.75;
          point(x, y, z, isBearingRim ? PAL.hoofDark : PAL.hoofSole, isBearingRim ? 'ashlar' : 'fur');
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
 * Symmetric LOD1-proof Option B lateral donkey eyes (2-vox thick `eye_cornea` in X,
 * 2-vox tall in Y, 3-vox long in Z, explicit `hide` backing, 0 `matte_voxel`).
 */
function sculptDonkeyOptionBEyes(point, clear) {
  const exOut = EYE_X_OUT;
  const exIn = EYE_X_OUT - 1;
  const exBack = EYE_X_OUT - 2;
  const ey0 = EYE_Y;
  const ez = EYE_Z;

  for (const s of [-1, 1]) {
    for (let y = ey0; y <= ey0 + 1; y += 1) {
      for (let z = ez - 1; z <= ez + 2; z += 1) {
        clear(s * (exOut + 1), y, z);
        clear(s * (exOut + 2), y, z);
      }
      for (let z = ez - 1; z <= ez + 1; z += 1) {
        point(s * exBack, y, z, PAL.pupil, 'hide');
      }
    }
    for (let y = ey0; y <= ey0 + 1; y += 1) {
      const dy = y - ey0;
      for (let z = ez - 1; z <= ez + 1; z += 1) {
        const dz = z - ez;
        let col = PAL.irisDark;
        if (dy === 1 && dz === 1) col = PAL.catchlight;
        else if (dy === 1 && dz === 0) col = PAL.irisBright;
        else if (dy === 0 && dz === 0) col = PAL.pupil;
        else if (dz === -1 && dy === 0) col = PAL.sclera;
        else col = PAL.irisDark;
        point(s * exIn, y, z, col, 'eye_cornea');
        point(s * exOut, y, z, col, 'eye_cornea');
      }
    }
    for (let z = ez - 1; z <= ez + 1; z += 1) {
      point(s * exOut, ey0 + 2, z, PAL.eyelid, 'eyelid_skin');
      point(s * exIn, ey0 + 2, z, PAL.eyelid, 'eyelid_skin');
      point(s * exOut, ey0 - 1, z, PAL.eyelid, 'eyelid_skin');
      point(s * exIn, ey0 - 1, z, PAL.eyelid, 'eyelid_skin');
      point(s * exIn, ey0 + 3, z, PAL.cross, 'fur');
    }
    point(s * exOut, ey0, ez - 2, PAL.eyelid, 'eyelid_skin');
  }
  return EYE_SOCKETS;
}

function buildDonkeyRig(assetId = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 66, 51];
  const mouth = oralSculpt(
    (z) => {
      const s = HEAD(Math.max(43, Math.min(68, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    {
      hinge: jawPivot,
      lip: () => 66.2,
      tip: 66,
      baleen: false,
      skin: () => PAL.muzzle,
      gum: PAL.nose,
      palate: 0x562a32,
      tongue: 0xa2545e,
    }
  );

  const rigH = rig(assetId, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: DONKEY_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  // Pelvis & rear hindquarters
  part('pelvis', 'root', [0, 56, -22], [-20, 36, -44], [20, 76, 8], ({ loft }) => {
    loft(TORSO, -38, -2, shadeBody, { relief: coatRel, maxReliefPad: 1.2, capStart: true, capEnd: true });
  });

  // Torso barrel, withers & smoothly tapered muscular chest
  part('torso', 'pelvis', [0, 57, -2], [-20, 36, -12], [20, 78, 38], ({ loft, plug, point }) => {
    plug(TORSO, -2, -1, 0.34, { color: PAL.coatDark, mat: 'fur' }, 2);
    loft(TORSO, -2, 33, shadeBody, { relief: coatRel, maxReliefPad: 1.2, capStart: false, capEnd: true });
    // Sculpted chest pectorals smoothly framing the lower neck base
    for (const s of [-1, 1]) {
      for (let z = 24; z <= 32; z += 1) {
        const t = (z - 24) / 8;
        const cx = s * (5.2 - t * 2.0);
        const cy = 53 + t * 2.0;
        const rp = 4.0 - t * 1.2;
        for (let y = Math.floor(cy - rp); y <= Math.ceil(cy + rp); y += 1) {
          for (let x = Math.floor(cx - rp); x <= Math.ceil(cx + rp); x += 1) {
            if ((x - cx) ** 2 + (y - cy) ** 2 <= rp * rp) {
              point(x, y, z, y < cy - 1.5 ? PAL.bellyShade : PAL.coat, 'fur');
            }
          }
        }
      }
    }
  });

  const neckShade = (x, y, z, vNorm) => {
    if (vNorm < -0.46) return { color: PAL.bellyShade, mat: 'fur' };
    if (vNorm > 0.72 && Math.abs(x) <= 1.8) return { color: PAL.cross, mat: 'fur' };
    const flow = coatFlowRelief(x, y, z, 0.36, 0.14, 241);
    return { color: flow > 0.22 ? PAL.coatLight : (flow < -0.22 ? PAL.coatDark : PAL.coat), mat: 'fur' };
  };

  // Lower muscular donkey neck (`neck_0`) + stiff upright charcoal mane crest
  part('neck_0', 'torso', [0, 60, 26], [-14, 45, 18], [14, 86, 44], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 59, z: 23, rx: 10.2, ryTop: 12.2, ryBot: 11.4, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 64, z: 30, rx: 8.8, ryTop: 10.6, ryBot: 9.4, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 69, z: 36, rx: 7.8, ryTop: 9.4, ryBot: 8.2, ...ANATOMY_STATIONS.head_cranium },
    ], neckShade, {
      capStart: true,
      capEnd: true,
      startCollar: { bendRad: 0.42, color: { color: PAL.coatDark, mat: 'fur' } },
      relief: coatRel,
      maxReliefPad: 1,
    });
    // Signature stiff upright donkey mane brush standing cleanly along dorsal crest
    for (let i = 0; i <= 15; i += 1) {
      const t = i / 15;
      const z = Math.round(22 + t * 14);
      const yBase = Math.round(71 + t * 7.5);
      const h = 3 + ((i * 3) & 1);
      for (let dy = 0; dy <= h; dy += 1) {
        const col = (dy === h || ((i + dy) % 3 === 0)) ? PAL.maneMid : PAL.maneDark;
        point(0, yBase + dy, z, col, 'fur');
        if (dy <= h - 1) {
          point(-1, yBase + dy, z, PAL.maneDark, 'fur');
          point(1, yBase + dy, z, PAL.maneDark, 'fur');
        }
      }
    }
  });

  // Upper donkey neck (`neck_1`) continuing stiff upright mane cleanly to poll
  part('neck_1', 'neck_0', [0, 69, 36], [-12, 56, 30], [12, 90, 50], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 68, z: 35, rx: 7.8, ryTop: 9.4, ryBot: 8.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 71.5, z: 40, rx: 7.2, ryTop: 8.6, ryBot: 7.6, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 74, z: 44, rx: 6.8, ryTop: 7.8, ryBot: 7.0, ...ANATOMY_STATIONS.head_cranium },
    ], neckShade, {
      capStart: true,
      capEnd: true,
      startCollar: { bendRad: 0.42, color: { color: PAL.coatDark, mat: 'fur' } },
      relief: coatRel,
      maxReliefPad: 1,
    });
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      const z = Math.round(35 + t * 9);
      const yBase = Math.round(78 + t * 3.8);
      const h = 3 + (i & 1);
      for (let dy = 0; dy <= h; dy += 1) {
        const col = (dy === h || ((i + dy) % 3 === 0)) ? PAL.maneMid : PAL.maneDark;
        point(0, yBase + dy, z, col, 'fur');
        if (dy <= h - 1) {
          point(-1, yBase + dy, z, PAL.maneDark, 'fur');
          point(1, yBase + dy, z, PAL.maneDark, 'fur');
        }
      }
    }
  });

  // Expressive donkey head: rounded masseter jowl, pale muzzle & eye-rings, carved nostrils,
  // tufted dark forelock, and symmetric LOD1-proof Option B eyes (even ox=-12, odd oy=57 opposite EYE_Y=74!)
  part('head', 'neck_1', HEAD_PIVOT, [-12, 57, 38], [12, 86, 71], ({ point, clear, loft }) => {
    loft(HEAD, 43, 68, shadeHead, { maxReliefPad: 1.0, capStart: true, capEnd: 'dome' });

    // Rounded cheek/jowl muscle smoothing head-to-neck throatlatch
    for (const s of [-1, 1]) {
      for (let z = 44; z <= 51; z += 1) {
        const dz = (z - 47.5) / 3.8;
        for (let y = 64; y <= 72; y += 1) {
          const dy = (y - 68.0) / 4.0;
          if (dz * dz + dy * dy <= 1.0) {
            point(s * 7, y, z, dy < -0.3 ? PAL.coatDark : PAL.coat, 'fur');
          }
        }
      }
    }

    // Carved flared dark nostrils
    for (const s of [-1, 1]) {
      clear(s * 3, 66, 67);
      clear(s * 3, 67, 67);
      point(s * 2, 66, 67, PAL.nostril, 'hide');
      point(s * 2, 67, 67, PAL.nostril, 'hide');
      point(s * 3, 66, 66, PAL.nostril, 'hide');
    }

    // Shaggy forelock tuft between ears
    for (let z = 43; z <= 50; z += 1) {
      const t = (z - 43) / 7;
      const yf = Math.round(82 - t * 2.5);
      point(0, yf, z, PAL.maneDark, 'fur');
      point(0, yf + 1, z, PAL.maneMid, 'fur');
      if (z <= 47) {
        point(-1, yf, z, PAL.maneDark, 'fur');
        point(1, yf, z, PAL.maneDark, 'fur');
      }
    }

    sockets = sculptDonkeyOptionBEyes(point, clear);
  });

  // Articulated donkey mandible & pale chin
  part('jaw', 'head', jawPivot, [-7, 58, 47], [7, 69, 68], ({ sweep }) => {
    sweep([
      { x: 0, y: 65.5, z: 50, rx: 4.8, ryTop: 2.2, ryBot: 2.8 },
      { x: 0, y: 64.2, z: 58, rx: 3.8, ryTop: 1.8, ryBot: 2.2 },
      { x: 0, y: 63.4, z: 65, rx: 3.0, ryTop: 1.5, ryBot: 1.8 },
    ], (_x, _y, z) => ({
      color: z >= 63 ? PAL.nose : PAL.muzzle,
      mat: z >= 63 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  // Iconic long cupped dark-edged donkey ears (`y` up to 101 -> 1.212m, +4.1% <= 8%)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 4.5, 80, 44.5], [s < 0 ? -17 : 2, 77, 38], [s < 0 ? -2 : 17, 103, 51], ({ sweep, clear, point }) => {
      sweep([
        { x: s * 4.5, y: 80, z: 44.5, rx: 2.3, ryTop: 2.3, ryBot: 2.2 },
        { x: s * 7.8, y: 87, z: 44.2, rx: 2.6, ryTop: 2.3, ryBot: 2.0 },
        { x: s * 10.6, y: 94.5, z: 43.8, rx: 2.1, ryTop: 1.9, ryBot: 1.7 },
        { x: s * 12.4, y: 100.5, z: 43.4, rx: 1.1, ryTop: 1.1, ryBot: 1.0 },
      ], (_x, y, z) => ({
        color: y >= 96 ? PAL.earTip : (z > 44.6 && y >= 83 && y <= 95 ? PAL.earInner : (y < 84 ? PAL.bellyShade : PAL.coatDark)),
        mat: 'fur',
      }), { capStart: true, capEnd: 'dome' });
      // Cupped forward inner ear recess
      for (let i = 0; i < 6; i += 1) {
        const ex = Math.round(s * (6.8 + i * 0.9));
        const ey = Math.round(85 + i * 1.8);
        clear(ex, ey, 46);
        point(ex, ey, 45, PAL.earInner, 'fur');
      }
    });
  }

  // Slender donkey tail with dark charcoal terminal switch tuft (`z` back to -47)
  part('tail_0', 'pelvis', [0, 56, -36], [-7, 25, -49], [7, 63, -31], ({ sweep }) => {
    sweep([
      { x: 0, y: 56, z: -35, rx: 2.4, ryTop: 2.4, ryBot: 2.4 },
      { x: 0, y: 46, z: -42, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
      { x: 0, y: 36, z: -44, rx: 2.1, ryTop: 2.1, ryBot: 2.1 },
      { x: 0, y: 29, z: -45, rx: 2.8, ryTop: 2.8, ryBot: 2.8 },
    ], (_x, y) => ({
      color: y <= 37 ? PAL.maneDark : (y <= 43 ? PAL.cross : PAL.coatDark),
      mat: 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  // 4 Sturdy proportional limbs (`l1 ~= l2`, non-collinear knee/hock) + solid sculpted donkey hooves (`y = 0..6`)
  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topY: 52, kneeY: 30, topZ: 21.5, midZ: 20.0, kneeZ: 22.8, footZ: 21.8, front: true },
    { id: 'FR', s: 1, parent: 'torso', topY: 52, kneeY: 30, topZ: 21.5, midZ: 20.0, kneeZ: 22.8, footZ: 21.8, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topY: 53, kneeY: 30, topZ: -24.0, midZ: -23.0, kneeZ: -30.0, footZ: -26.0, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topY: 53, kneeY: 30, topZ: -24.0, midZ: -23.0, kneeZ: -30.0, footZ: -26.0, front: false },
  ];

  for (const { id, s, parent, topY, kneeY, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 10.2;
    part(`leg_${id}_upper`, parent, [x, topY, topZ], [x - 9, kneeY - 4, Math.min(topZ, midZ, kneeZ) - 9], [x + 9, topY + 12, Math.max(topZ, midZ, kneeZ) + 9], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: topY + 6, z: topZ - 1, rxLat: 5.8, rxMed: 5.4, rFront: 6.4, rBack: 6.4 },
            { x, y: 42, z: midZ, rxLat: 4.6, rxMed: 4.2, rFront: 4.8, rBack: 5.2, backKeel: 0.20 },
            { x, y: kneeY, z: kneeZ, rxLat: 3.7, rxMed: 3.6, rFront: 3.9, rBack: 4.0 },
          ]
          : [
            { x, y: topY + 6, z: topZ, rxLat: 6.4, rxMed: 5.8, rFront: 7.4, rBack: 7.2 },
            { x, y: 42, z: midZ - 2, rxLat: 4.8, rxMed: 4.4, rFront: 5.2, rBack: 5.8, backKeel: 0.24 },
            { x, y: kneeY, z: kneeZ, rxLat: 3.8, rxMed: 3.6, rFront: 4.0, rBack: 4.6, backKeel: 0.28 },
          ],
        (lx, ly, lz) => {
          const flow = coatFlowRelief(lx, ly, lz, 0.35, 0.14, 251);
          return { color: flow < -0.22 ? PAL.coatDark : (flow > 0.24 ? PAL.coatLight : PAL.coat), mat: 'fur' };
        },
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, kneeY, kneeZ], [x - 7, 8, Math.min(kneeZ, footZ) - 7], [x + 7, kneeY + 4, Math.max(kneeZ, footZ) + 7], ({ limb }) => {
      limb([
        { x, y: kneeY + 1, z: kneeZ, rxLat: 3.6, rxMed: 3.5, rFront: 3.7, rBack: 4.1, backKeel: 0.22 },
        { x, y: 20, z: (kneeZ + footZ) * 0.5, rxLat: 3.0, rxMed: 2.9, rFront: 3.1, rBack: 3.5, backKeel: 0.24 },
        { x, y: 11, z: footZ, rxLat: 3.3, rxMed: 3.2, rFront: 3.4, rBack: 3.7, backKeel: 0.20 },
      ], (_lx, ly) => ({
        color: ly <= 17 ? PAL.coatDark : PAL.coatWarm,
        mat: 'fur',
      }), { sideSign: s, capStart: true, capEnd: true });
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 11, footZ], [x - 7, 0, footZ - 7], [x + 7, 14, footZ + 9], ({ point }) => {
      sculptDonkeyHoof(point, {
        cx: x,
        cz: footZ,
        fetlockY: 11,
        pasternR: 3.1,
        hoofRadiusX: 3.9,
        hoofLenBack: 3.4,
        hoofLenFront: 4.6,
        hoofHeight: 6,
        pasternFwd: 1.6,
      });
    });
  }

  const out = rigH.complete();

  // Post-driver C1-smooth equine biomechanical wrapper for legacy clips (`graze`, `attack`,
  // `attack_charge`, `backstep`, `hit_flinch`, `stagger`): eliminates SoftIK binary pops,
  // underground grazing hooves, and bizarre non-equine crouching attacks.
  const rawAnimate = out.animate;
  const jointMap = out.joints || {};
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

  out.animate = (t, clip = 'idle', params) => {
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

    if (key === 'graze') {
      // Grounded pasture graze: all 4 hooves firmly planted at y = 0 while 2-segment neck lowers
      // deeply to crop grass with rhythmic chewing, long ear twitches & tail swish.
      const s = Math.sin(t * 2.4);
      const chew = Math.sin(t * 4.8);
      setJ('pelvis', 0.008 * Math.sin(t * 1.3), 0, 0, 0, 0);
      setJ('torso', 0.012 * Math.sin(t * 1.3), 0, 0);
      setJ('neck_0', 0.88 + 0.05 * s, 0.04 * Math.sin(t * 1.2), 0);
      setJ('neck_1', 0.76 + 0.06 * s, 0.04 * Math.sin(t * 1.2), 0);
      setJ('head', 0.28 + 0.07 * chew, 0.05 * Math.cos(t * 1.5), 0);
      setJ('jaw', 0.06 + 0.08 * (0.5 + 0.5 * chew), 0, 0);
      setJ('ear_L', -0.08 + 0.12 * Math.sin(t * 1.8), -0.14 * Math.sin(t * 1.4), -0.14);
      setJ('ear_R', -0.08 - 0.10 * Math.sin(t * 1.6), 0.14 * Math.cos(t * 1.4), 0.14);
      setJ('tail_0', 0.10, 0.22 * Math.sin(t * 2.4), 0);
      for (const leg of [
        'leg_FL_upper', 'leg_FL_lower', 'hoof_FL', 'leg_FR_upper', 'leg_FR_lower', 'hoof_FR',
        'leg_BL_upper', 'leg_BL_lower', 'hoof_BL', 'leg_BR_upper', 'leg_BR_lower', 'hoof_BR',
      ]) {
        setJ(leg, 0, 0, 0);
      }
    } else if (key === 'attack') {
      // Authentic donkey bray-and-foreleg strike: ears pinned back, open-jaw warning bray & brisk
      // controlled right-foreleg hoof strike keeping planted hooves smoothly grounded (0 pops).
      const u = Math.max(0, Math.min(1, elapsed / 1.07));
      const env = Math.sin(u * Math.PI);
      const lunge = Math.pow(Math.max(0, Math.sin(Math.min(1, Math.max(0, (u - 0.14) / 0.66)) * Math.PI)), 1.25);
      setJ('pelvis', -0.022 * env, -0.05 * lunge, 0.024 * env, -0.016 * env, 0.036 * lunge);
      setJ('torso', -0.018 * env, -0.04 * lunge, 0);
      setJ('neck_0', -0.22 * env + 0.26 * lunge, 0.10 * lunge, 0);
      setJ('neck_1', 0.18 * env - 0.08 * lunge, 0.08 * lunge, 0);
      setJ('head', 0.12 * env - 0.16 * lunge, 0, 0);
      setJ('jaw', 0.34 * lunge, 0, 0);
      setJ('ear_L', -0.38 * env, 0, -0.32 * env);
      setJ('ear_R', -0.38 * env, 0, 0.32 * env);
      setJ('tail_0', 0.32 * env, 0.20 * lunge, 0);
      setJ('leg_FL_upper', 0.10 * env, 0, 0);
      setJ('leg_FL_lower', 0.10 * env, 0, 0);
      setJ('hoof_FL', -0.07 * env, 0, 0);
      setJ('leg_FR_upper', -0.18 * env, 0, 0.02 * env);
      setJ('leg_FR_lower', 0.20 * env * env, 0, 0);
      setJ('hoof_FR', -0.10 * env, 0, 0);
      setJ('leg_BL_upper', -0.09 * env, 0, 0);
      setJ('leg_BL_lower', -0.10 * env, 0, 0);
      setJ('hoof_BL', 0.09 * env, 0, 0);
      setJ('leg_BR_upper', -0.08 * env, 0, 0);
      setJ('leg_BR_lower', -0.09 * env, 0, 0);
      setJ('hoof_BR', 0.08 * env, 0, 0);
    } else if (key === 'attack_charge') {
      // Stubborn lowered-head donkey rush with pinned long ears & smooth C1 leg drive
      const u = Math.max(0, Math.min(1, elapsed / 1.19));
      const env = Math.sin(u * Math.PI);
      const w = u * Math.PI * 2.0;
      const fL = Math.sin(w);
      const fR = Math.sin(w + 0.65);
      const bL = Math.sin(w + Math.PI);
      const bR = Math.sin(w + Math.PI + 0.65);
      setJ('pelvis', 0.036 * Math.sin(w) * env, 0, 0.022 * Math.cos(w) * env, -0.014 * env, 0.036 * env);
      setJ('torso', 0.024 * Math.sin(w + 0.4) * env, 0, 0);
      setJ('neck_0', 0.38 * env + 0.05 * Math.cos(w), 0, 0);
      setJ('neck_1', 0.24 * env - 0.04 * Math.cos(w), 0, 0);
      setJ('head', -0.18 * env, 0, 0);
      setJ('ear_L', -0.40 * env, 0, -0.34 * env);
      setJ('ear_R', -0.40 * env, 0, 0.34 * env);
      setJ('tail_0', 0.32 * env, 0.16 * Math.sin(w), 0);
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
      // Steady C1 diagonal-pair donkey retreat with expressive ear swivel
      const w = (t / 0.9) * Math.PI * 2.0;
      const d1 = Math.sin(w);
      const d2 = Math.sin(w + Math.PI);
      setJ('pelvis', -0.012, 0.018 * d1, 0.018 * Math.cos(w), 0, -0.012 * Math.abs(d1));
      setJ('torso', -0.008, 0.014 * d1, 0);
      setJ('neck_0', -0.12 + 0.04 * Math.cos(w), 0.05 * d1, 0);
      setJ('neck_1', 0.08 - 0.03 * Math.cos(w), 0.04 * d1, 0);
      setJ('head', 0.08, -0.04 * d1, 0);
      setJ('ear_L', -0.16, 0, -0.22 - 0.08 * d1);
      setJ('ear_R', -0.16, 0, 0.22 - 0.08 * d1);
      setJ('tail_0', 0.14, 0.16 * d1, 0);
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
      const u = Math.max(0, Math.min(1, elapsed / 0.36));
      const env = Math.sin(u * Math.PI);
      setJ('pelvis', -0.032 * env, 0.05 * env, 0.035 * env, -0.010 * env, -0.015 * env);
      setJ('torso', -0.022 * env, 0.04 * env, 0);
      setJ('neck_0', -0.20 * env, 0.16 * env, -0.07 * env);
      setJ('neck_1', -0.14 * env, 0.14 * env, -0.05 * env);
      setJ('head', -0.14 * env, 0.12 * env, 0);
      setJ('ear_L', -0.36 * env, 0, -0.30 * env);
      setJ('ear_R', -0.36 * env, 0, 0.30 * env);
      setJ('tail_0', 0.24 * env, -0.16 * env, 0);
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
    } else if (key === 'stagger') {
      const u = Math.max(0, Math.min(1, elapsed / 1.0));
      const env = Math.sin(u * Math.PI);
      const sway = Math.sin(u * Math.PI * 2.0) * env;
      setJ('pelvis', -0.045 * env, 0.07 * sway, 0.055 * sway, -0.014 * env, -0.020 * env);
      setJ('torso', -0.025 * env, 0.05 * sway, 0);
      setJ('neck_0', -0.22 * env, 0.18 * sway, -0.08 * sway);
      setJ('neck_1', -0.16 * env, 0.16 * sway, -0.06 * sway);
      setJ('head', -0.14 * env, 0.12 * sway, 0);
      setJ('ear_L', -0.34 * env, 0, -0.30 * env);
      setJ('ear_R', -0.34 * env, 0, 0.30 * env);
      setJ('tail_0', 0.20 * env, -0.22 * sway, 0);
      setJ('leg_FL_upper', -0.12 * env + 0.07 * sway, 0, 0);
      setJ('leg_FL_lower', 0.20 * env, 0, 0);
      setJ('hoof_FL', -0.08 * env, 0, 0);
      setJ('leg_FR_upper', -0.12 * env - 0.07 * sway, 0, 0);
      setJ('leg_FR_lower', 0.20 * env, 0, 0);
      setJ('hoof_FR', -0.08 * env, 0, 0);
      setJ('leg_BL_upper', 0.12 * env - 0.05 * sway, 0, 0);
      setJ('leg_BL_lower', -0.18 * env, 0, 0);
      setJ('hoof_BL', 0.07 * env, 0, 0);
      setJ('leg_BR_upper', 0.12 * env + 0.05 * sway, 0, 0);
      setJ('leg_BR_lower', -0.18 * env, 0, 0);
      setJ('hoof_BR', 0.07 * env, 0, 0);
    }

    return res;
  };

  out.groundOffsetY = 0;
  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = eyeProfile;
  out.eyeSockets = sockets;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function buildVisual(ctx = {}) { return buildDonkeyRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildDonkeyRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildDonkeyRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '村镇毛驴',
  nameEn: 'Village Donkey',
  domain: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'medium',
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  jointLimits: DONKEY_JOINT_LIMITS,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
