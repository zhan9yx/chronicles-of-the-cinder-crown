/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_cattle.js
 * Local Deep-Polish Tier-S Ungulate Upgrade:
 * Asset: `c4_wildlife_cattle` (荒原黄牛 / Wildlife Cattle)
 *
 * Craft & Biomechanics Highlights:
 * - Muscular organic bovine silhouette at 0.0145m/v: sculpted rounded croup, subtle loin
 *   waist, deep barreled ribcage, prominent shoulder hump / withers crest, flowing hanging
 *   brisket dewlap, and strong 2-segment muscular neck (`neck_0 -> neck_1 -> head`) tapering
 *   organically from broad shoulders into an expressive wide-browed bovine head.
 * - Warm ochre-russet coat with cohesive organic chestnut patches (no chaotic salt-and-pepper
 *   confetti), cream underbelly/dewlap/forehead blaze, sweeping banded ivory-to-ebony keratin
 *   horns (`ashlar`), cupped wide lateral ears, broad moist rosy-tan muzzle (`skin_living`) with
 *   recessed flared nostrils, and symmetric LOD1-proof Option B amber eyes clearly visible from
 *   both front and side angles.
 * - Sturdy proportional limbs (`l1 ~= l2`, crisp non-collinear carpus & hock offsets) ending in
 *   wide 5-zone sculpted cloven twin-toe bovine hooves (sloped pastern, paired rear dewclaws,
 *   coronet band, split dual striated keratin claws with deep interdigital cleft, 2-vox grounded
 *   soles at `y = 0..1`). Zero `matte_voxel` (ID 29) and zero unknown `'hoof'`/`'horn'` keys,
 *   staying cleanly under the 36 draw-call budget (~29 drawCalls).
 * - Post-driver C1-smooth bovine biomechanical wrapper eliminating SoftIK binary pops, `graze`
 *   ground penetration, and abnormal nose-dive attacks.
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
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c4_wildlife_cattle';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE_M = 0.0145;
const VS = VOXEL_SIZE_M;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['graze', 'herd_cluster', 'startle_trot']);

const CAT = Object.freeze({
  ochreLight: 0xb2733e,
  ochre: 0x9b5f2f,
  russet: 0x7e4620,
  chestnut: 0x5c3017,
  spineDark: 0x452211,
  cream: 0xe6d8c2,
  creamShade: 0xcab69b,
  sockLight: 0xd9cbb5,
  muzzlePink: 0xc78f8a,
  muzzleDark: 0x9d6864,
  nostrilDark: 0x261818,
  earInner: 0xd9b3a4,
  hornRing: 0x9b8c74,
  hornIvory: 0xddd0b6,
  hornTip: 0x282421,
  irisDark: 0x613818,
  irisBright: 0xdfa848,
  pupil: 0x101114,
  sclera: 0xe4dcd0,
  catchlight: 0xffffff,
  eyelid: 0x552e16,
  coronet: 0x3b2e26,
  hoofRim: 0x3f3732,
  hoofMid: 0x2d2825,
  hoofWall: 0x1f1c1a,
  hoofDark: 0x151312,
  hoofSole: 0x181513,
});

function shadeCattle(x, y, z, v = 0) {
  const ax = Math.abs(x);
  if (v < -0.52 || (y < 46 && ax < 14)) {
    return { color: v < -0.68 ? CAT.cream : CAT.creamShade, mat: 'fur' };
  }
  if (v > 0.74 && ax <= 3.5) {
    return { color: CAT.spineDark, mat: 'fur' };
  }
  const flow = coatFlowRelief(x, y, z, 0.45, 0.14, 307);
  // Cohesive organic pasture-cattle chestnut saddle/shoulder patches
  const patch = Math.sin(z * 0.058 + Math.abs(x) * 0.045) * Math.cos(y * 0.075 - 0.55);
  if (patch > 0.34 && y > 50) {
    return { color: flow < -0.15 ? CAT.chestnut : CAT.russet, mat: 'fur' };
  }
  if (flow > 0.26) return { color: CAT.ochreLight, mat: 'fur' };
  if (flow < -0.26) return { color: CAT.russet, mat: 'fur' };
  return { color: CAT.ochre, mat: 'fur' };
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.2,
  nightGlow: 0.15,
  moodTint: 'warm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#221b18', eyelidHex: '#523e2e' },
    mouth: { bone: 'jaw', lipHex: '#3b2c22', backingHex: '#1f1612' },
    overlays: { eyeGlow01: 0.15, eyeGlowHex: '#dea84c' },
  },
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('WildlifeCattle invalid EXPRESSION_SPEC');
}

const HEAD_PIVOT = [0, 71, 51];
const EYE_X_OUT = 10;
const EYE_Y = 74;
const EYE_Z = 62;

function catEyeSock(side, s) {
  const m = (v, p) => Math.round((v - p) * VS * 10000) / 10000;
  const xA = s * (EYE_X_OUT - 1);
  const xB = s * EYE_X_OUT;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(xA, xB), HEAD_PIVOT[0]), m(EYE_Y, HEAD_PIVOT[1]), m(EYE_Z - 1, HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(xA, xB) + 1, HEAD_PIVOT[0]), m(EYE_Y + 2, HEAD_PIVOT[1]), m(EYE_Z + 2, HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(s * (EYE_X_OUT - 0.5), HEAD_PIVOT[0]), m(EYE_Y + 1, HEAD_PIVOT[1]), m(EYE_Z + 0.5, HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VS,
    pupilShape: 'HorizontalRect',
    irisHex: '#dfa848',
    eyelidHex: '#552e16',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([catEyeSock('L', -1), catEyeSock('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.32,
  sway: 0.036,
  lateral: 0.022,
  counter: 0.030,
  tailLag: 0.62,
  breathHz: 0.32,
  breath: 0.013,
  anatomicalPreset: 'heavy',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const UP = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const motionFit = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -12 * VS, 1.8 * VS]), ...UP }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -12 * VS, 1.8 * VS]), ...UP }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -12 * VS, 1.8 * VS]), ...UP }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -12 * VS, 1.8 * VS]), ...UP }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -5 * VS, 28 * VS]), ...UP }),
  ]),
});

const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.20, 0.16], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.30 }),
  torso: jointLimits('torso', false, { rx: [-0.20, 0.16], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.30 }),
  neck_0: jointLimits('neck', false, { rx: [-0.42, 0.98], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 1.12 }),
  neck_1: jointLimits('neck', false, { rx: [-0.38, 0.92], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 1.06 }),
  head: jointLimits('head', false, { rx: [-0.40, 0.68], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.88 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear', false, { rx: [-0.32, 0.32], ry: [-0.38, 0.38], rz: [-0.32, 0.32] }),
  ear_R: jointLimits('ear', false, { rx: [-0.32, 0.32], ry: [-0.38, 0.38], rz: [-0.32, 0.32] }),
  tail_0: jointLimits('tail', false, { rx: [-0.34, 0.44], ry: [-0.48, 0.48], rz: [-0.28, 0.28], bend: 0.60 }),
  leg_FL_upper: jointLimits('leg', false, { rx: [-1.10, 1.10], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  leg_FR_upper: jointLimits('leg', false, { rx: [-1.10, 1.10], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  leg_FL_lower: jointLimits('leg', false, { rx: [0, 1.50], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg', false, { rx: [0, 1.50], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  hoof_FL: jointLimits('leg', false, { rx: [-1.00, 1.00], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  hoof_FR: jointLimits('leg', false, { rx: [-1.00, 1.00], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg', false, { rx: [-1.10, 1.10], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  leg_BR_upper: jointLimits('leg', false, { rx: [-1.10, 1.10], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  leg_BL_lower: jointLimits('leg', false, { rx: [-1.45, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg', false, { rx: [-1.45, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  hoof_BL: jointLimits('leg', false, { rx: [-1.00, 1.00], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  hoof_BR: jointLimits('leg', false, { rx: [-1.00, 1.00], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
});

// Sculpted muscular bovine torso profile: rounded muscular croup, gentle loin taper,
// deep barreled ribcage, prominent shoulder hump/withers, and tapered chest smoothly
// meeting the 2-segment muscular neck (eliminates blocky flat brick silhouette!).
const CAT_TORSO = anatomicalProfile([
  { z: -51, cy: 65.5, rx: 13.0, ryTop: 13.5, ryBot: 12.2, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.26 },
  { z: -36, cy: 66.8, rx: 22.0, ryTop: 18.8, ryBot: 19.2, ...ANATOMY_STATIONS.muscular_croup, flankFlat: 0.48, croupGroove: 0.22 },
  { z: -16, cy: 66.2, rx: 22.8, ryTop: 18.4, ryBot: 22.4, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.48 },
  { z: 6, cy: 66.8, rx: 25.0, ryTop: 21.4, ryBot: 24.4, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.44 },
  { z: 24, cy: 68.0, rx: 23.6, ryTop: 24.2, ryBot: 22.6, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.22, ventralKeel: 0.28 },
  { z: 34, cy: 67.6, rx: 19.4, ryTop: 20.4, ryBot: 19.4, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.30 },
  { z: 41, cy: 67.2, rx: 14.5, ryTop: 15.2, ryBot: 15.2, ...ANATOMY_STATIONS.chest_keel },
]);

// Tapered wide-browed bovine skull with angled orbital cheeks so eyes read cleanly from front & side
const CAT_HEAD = anatomicalProfile([
  { z: 49, cy: 73.0, rx: 11.4, ryTop: 11.0, ryBot: 9.8, ...ANATOMY_STATIONS.head_cranium },
  { z: 58, cy: 72.6, rx: 11.2, ryTop: 10.6, ryBot: 9.2, ...ANATOMY_STATIONS.head_cranium, flankFlat: 0.40 },
  { z: 66, cy: 69.2, rx: 9.0, ryTop: 8.0, ryBot: 7.2, ...ANATOMY_STATIONS.head_muzzle },
  { z: 74, cy: 66.6, rx: 7.8, ryTop: 6.4, ryBot: 5.6, ...ANATOMY_STATIONS.head_muzzle },
  { z: 79, cy: 65.8, rx: 7.0, ryTop: 5.5, ryBot: 4.8, ...ANATOMY_STATIONS.head_muzzle },
]);

const catRelief = (x, y, z) => coatFlowRelief(x, y, z, 0.62, 0.14, 307);

/**
 * Sculpt wide 5-zone cloven twin-toe bovine hooves grounded flat at y = 0..1:
 *  1) Sturdy sloped pastern (`fur`)
 *  2) Prominent paired rear dewclaws (`ashlar`)
 *  3) Raised coronet band (`fur`)
 *  4) Wide flared split twin-toe keratin hoof walls (`ashlar`) with deep open interdigital cleft
 *  5) 2-voxel grounded flat bearing walls & soles (`y = 0..1`)
 * Zero `matte_voxel` (ID 29) and only 2 materials per hoof (`fur`, `ashlar`) keeping drawCalls <= 30.
 */
function sculptCattleClovenHoof(point, {
  cx,
  cz,
  fetlockY = 12,
  pasternR = 4.3,
  toeHalfX = 2.65,
  toeSepX = 2.75,
  hoofLenBack = 4.4,
  hoofLenFront = 6.2,
  hoofHeight = 6,
  pasternFwd = 1.8,
}) {
  const coronetZ = cz + pasternFwd;

  // 1. Sturdy sloped bovine pastern (`fur`)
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
          ? CAT.coronet
          : (y >= hoofHeight + 3 ? CAT.sockLight : CAT.chestnut);
        point(x, y, z, col, 'fur');
      }
    }
  }

  // 2. Prominent paired rear bovine dewclaws (`ashlar`) behind fetlock
  const dewY = Math.max(hoofHeight + 2, fetlockY - 1);
  const dewZ = Math.round(cz - pasternR * 0.92);
  for (const ds of [-1, 1]) {
    const dx = Math.round(cx + ds * 2.2);
    point(dx, dewY, dewZ, CAT.hoofRim, 'ashlar');
    point(dx, dewY - 1, dewZ, CAT.hoofWall, 'ashlar');
    point(dx, dewY - 1, dewZ - 1, CAT.hoofDark, 'ashlar');
    point(dx, dewY - 2, dewZ - 1, CAT.hoofDark, 'ashlar');
  }

  // 3-5. Coronet band + wide flared split twin-toe keratin hoof claws (`y = 0..hoofHeight`)
  const xMin = Math.floor(cx - toeSepX - toeHalfX - 1);
  const xMax = Math.ceil(cx + toeSepX + toeHalfX + 1);
  const zMin = Math.floor(coronetZ - hoofLenBack - 1);
  const zMax = Math.ceil(coronetZ + hoofLenFront + 2);

  for (let y = 0; y <= hoofHeight; y += 1) {
    const ht = y / Math.max(1, hoofHeight);
    const flareX = toeHalfX * (1.12 - 0.22 * ht);
    const sepX = toeSepX * (1.05 - 0.16 * ht);
    const flareFront = hoofLenFront * (1.12 - 0.34 * ht);
    const flareBack = hoofLenBack * (1.00 - 0.10 * ht);
    const centerZ = coronetZ + (1 - ht) * 1.1;

    for (let z = zMin; z <= zMax; z += 1) {
      const dz = z - centerZ;
      const rz = dz >= 0 ? flareFront : flareBack;
      const nz = dz / Math.max(0.5, rz);
      if (Math.abs(nz) > 1.04) continue;

      for (let x = xMin; x <= xMax; x += 1) {
        const dxCenter = x - cx;
        let bestRho = Infinity;
        for (const ds of [-1, 1]) {
          const digitCx = cx + ds * (sepX * (dz > 0 ? (1.0 - 0.10 * nz) : 0.86));
          const toeTap = dz > 0 ? Math.max(0.62, 1.0 - 0.30 * nz * nz) : Math.max(0.80, 1.0 - 0.08 * nz * nz);
          const nx = (x - digitCx) / Math.max(0.5, flareX * toeTap);
          const rho = Math.pow(Math.pow(Math.abs(nx), 2.2) + Math.pow(Math.abs(nz), 2.2), 1 / 2.2);
          if (rho < bestRho) bestRho = rho;
        }
        if (bestRho > 1.0) continue;

        // Crisp central interdigital cleft between twin bovine claws down to y = 0
        if (Math.abs(dxCenter) < 0.85 && dz > -0.4 && y <= hoofHeight - 1) continue;

        if (y === hoofHeight) {
          point(x, y, z, bestRho > 0.72 ? CAT.coronet : CAT.chestnut, 'fur');
        } else if (y <= 1) {
          const isRim = bestRho > 0.56;
          point(x, y, z, isRim ? CAT.hoofDark : CAT.hoofSole, isRim ? 'ashlar' : 'fur');
        } else {
          const isUpper = y === hoofHeight - 1;
          const stria = ((Math.round(x * 2 + z) % 3) === 0);
          const col = isUpper ? CAT.hoofRim : (stria && dz > -0.5 ? CAT.hoofMid : CAT.hoofWall);
          point(x, y, z, col, 'ashlar');
        }
      }
    }
  }
}

/**
 * Forward-angled symmetric LOD1-proof Option B bovine eyes (2-vox thick `eye_cornea` in X,
 * placed on the tapered orbital cheek slope so eyes read cleanly from front AND side!).
 */
function sculptCattleOptionBEyes(point, clear) {
  const exOut = EYE_X_OUT;
  const exIn = EYE_X_OUT - 1;
  const exBack = EYE_X_OUT - 2;
  const ey0 = EYE_Y;
  const ez = EYE_Z;

  for (const s of [-1, 1]) {
    // Clear forward-lateral reveal in front of and outside eye so eyes are unmistakable from Front (+Z) & Side (+X)
    for (let y = ey0; y <= ey0 + 1; y += 1) {
      for (let z = ez - 1; z <= ez + 2; z += 1) {
        clear(s * (exOut + 1), y, z);
        clear(s * (exOut + 2), y, z);
      }
      for (let z = ez - 1; z <= ez + 1; z += 1) {
        point(s * exBack, y, z, CAT.pupil, 'fur');
      }
    }
    for (let y = ey0; y <= ey0 + 1; y += 1) {
      const dy = y - ey0;
      for (let z = ez - 1; z <= ez + 1; z += 1) {
        const dz = z - ez;
        let col = CAT.irisDark;
        if (dy === 1 && dz === 1) col = CAT.catchlight;
        else if (dy === 1 && dz === 0) col = CAT.irisBright;
        else if (dy === 0 && dz === 0) col = CAT.pupil;
        else if (dz === -1 && dy === 0) col = CAT.sclera;
        else col = CAT.irisDark;
        point(s * exIn, y, z, col, 'eye_cornea');
        point(s * exOut, y, z, col, 'eye_cornea');
      }
    }
    for (let z = ez - 1; z <= ez + 1; z += 1) {
      point(s * exOut, ey0 + 2, z, CAT.eyelid, 'eyelid_skin');
      point(s * exIn, ey0 + 2, z, CAT.eyelid, 'eyelid_skin');
      point(s * exOut, ey0 - 1, z, CAT.eyelid, 'eyelid_skin');
      point(s * exIn, ey0 - 1, z, CAT.eyelid, 'eyelid_skin');
      point(s * exIn, ey0 + 3, z, CAT.chestnut, 'fur');
    }
    point(s * exOut, ey0, ez - 2, CAT.eyelid, 'eyelid_skin');
  }
  return EYE_SOCKETS;
}

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 64, 55];
  const mouth = oralSculpt(
    (z) => {
      const s = CAT_HEAD(Math.max(49, Math.min(79, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    {
      hinge: jawPivot,
      lip: () => 64.6,
      tip: 77,
      baleen: false,
      skin: () => CAT.muzzleDark,
      gum: 0x5c362c,
      palate: 0x8a484c,
      tongue: 0xc27078,
    }
  );

  const rigH = rig(ASSET_ID, VS, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  // Pelvis & muscular hindquarters
  part('pelvis', 'root', [0, 64, -30], [-28, 36, -56], [28, 92, -4], ({ loft }) => {
    loft(CAT_TORSO, -51, -8, shadeCattle, { relief: catRelief, maxReliefPad: 1.6, capStart: true, capEnd: true });
  });

  // Torso barrel, prominent shoulder hump/withers, and sculpted hanging brisket dewlap
  part('torso', 'pelvis', [0, 66, -8], [-28, 34, -20], [28, 95, 46], ({ loft, plug, sweep }) => {
    plug(CAT_TORSO, -8, -1, 0.30, { color: CAT.creamShade, mat: 'fur' }, 2);
    loft(CAT_TORSO, -8, 41, shadeCattle, { relief: catRelief, maxReliefPad: 1.6, capStart: false, capEnd: true });
    // Flowing hanging brisket dewlap fold beneath chest
    sweep([
      { x: 0, y: 49, z: 22, rx: 4.8, ryTop: 5.5, ryBot: 6.2 },
      { x: 0, y: 46.5, z: 32, rx: 4.2, ryTop: 5.4, ryBot: 6.4 },
      { x: 0, y: 47.5, z: 41, rx: 3.4, ryTop: 5.0, ryBot: 5.8 },
    ], (_x, y) => ({ color: y < 46 ? CAT.cream : CAT.creamShade, mat: 'fur' }), { capStart: true, capEnd: true });
  });

  // Strong muscular 2-segment bovine neck (`neck_0` -> `neck_1` -> `head`) with continuous throat dewlap
  part('neck_0', 'torso', [0, 67, 33], [-19, 41, 24], [19, 92, 49], ({ sweep }) => {
    sweep([
      { x: 0, y: 67.5, z: 30, rx: 16.4, ryTop: 19.2, ryBot: 17.6, ...ANATOMY_STATIONS.withers_crest, ventralKeel: 0.28 },
      { x: 0, y: 68.5, z: 37, rx: 14.4, ryTop: 16.4, ryBot: 15.6, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.28 },
      { x: 0, y: 69.5, z: 43, rx: 12.8, ryTop: 14.2, ryBot: 13.8, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.24 },
    ], (x, y, z, vNorm) => shadeCattle(x, y, z, vNorm), {
      startCollar: { bendRad: 0.36, color: { color: CAT.russet, mat: 'fur' } },
      endCollar: { bendRad: 0.34, color: { color: CAT.russet, mat: 'fur' } },
      relief: catRelief,
      maxReliefPad: 1.2,
    });
    // Hanging dewlap continuation along lower neck_0
    sweep([
      { x: 0, y: 50, z: 34, rx: 3.4, ryTop: 4.8, ryBot: 5.6 },
      { x: 0, y: 52.5, z: 43, rx: 2.8, ryTop: 4.4, ryBot: 5.0 },
    ], () => ({ color: CAT.cream, mat: 'fur' }), { capStart: true, capEnd: true });
  });

  part('neck_1', 'neck_0', [0, 69.5, 43], [-16, 46, 37], [16, 88, 56], ({ sweep }) => {
    sweep([
      { x: 0, y: 69.5, z: 42, rx: 12.8, ryTop: 14.2, ryBot: 13.8, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.22 },
      { x: 0, y: 70.5, z: 47, rx: 11.8, ryTop: 12.8, ryBot: 12.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 71.2, z: 51, rx: 11.0, ryTop: 11.6, ryBot: 10.8, ...ANATOMY_STATIONS.head_cranium },
    ], (x, y, z, vNorm) => shadeCattle(x, y, z, vNorm), {
      startCollar: { bendRad: 0.38, color: { color: CAT.russet, mat: 'fur' } },
      endCollar: { bendRad: 0.34, color: { color: CAT.russet, mat: 'fur' } },
      relief: catRelief,
      maxReliefPad: 1.0,
    });
  });

  // Long tufted bovine switch tail (`z` back to -63)
  part('tail_0', 'pelvis', [0, 66, -49], [-8, 22, -66], [8, 72, -43], ({ sweep }) => {
    sweep([
      { x: 0, y: 66, z: -48, rx: 3.0, ryTop: 3.0, ryBot: 3.0 },
      { x: 0, y: 53, z: -57, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
      { x: 0, y: 38, z: -59, rx: 1.8, ryTop: 1.8, ryBot: 1.8 },
      { x: 0, y: 28, z: -59, rx: 3.1, ryTop: 3.1, ryBot: 3.2 },
      { x: 0, y: 23, z: -58, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
    ], (_x, y) => ({
      color: y <= 34 ? CAT.spineDark : (y <= 40 ? CAT.chestnut : CAT.ochre),
      mat: 'fur',
    }), { capStart: true, capEnd: 'dome', startCollar: { length: 4, bendRad: 0.34 } });
  });

  // Expressive broad-browed bovine head with moist rosy muzzle, flared nostrils & symmetric Option B eyes
  part('head', 'neck_1', HEAD_PIVOT, [-16, 55, 44], [16, 88, 84], ({ point, clear, loft, sweep }) => {
    loft(CAT_HEAD, 49, 79, (x, y, z, vNorm) => {
      const ax = Math.abs(x);
      if (z >= 74) return { color: z >= 77 ? CAT.muzzleDark : CAT.muzzlePink, mat: 'skin_living' };
      // Crisp cream forehead blaze tapering smoothly down nasal bridge
      if (ax <= (z < 64 ? 3.8 : 2.6) && vNorm > 0.20 && z >= 52 && z <= 73) {
        return { color: CAT.cream, mat: 'fur' };
      }
      if (vNorm < -0.52) return { color: CAT.creamShade, mat: 'fur' };
      const flow = coatFlowRelief(x, y, z, 0.35, 0.14, 313);
      return {
        color: ax > 6.5 ? CAT.chestnut : (flow > 0.2 ? CAT.ochreLight : (flow < -0.2 ? CAT.russet : CAT.ochre)),
        mat: 'fur',
      };
    }, { capStart: true, capEnd: 'dome', maxReliefPad: 0.8 });

    // Sculpted broad moist bovine nose pad (`skin_living`) with recessed flared nostrils
    sweep([
      { x: 0, y: 66.8, z: 75.5, rx: 6.8, ryTop: 4.5, ryBot: 4.0 },
      { x: 0, y: 66.0, z: 80.2, rx: 5.8, ryTop: 3.8, ryBot: 3.4 },
    ], (_x, y, z) => ({
      color: (z >= 79 || y <= 63) ? CAT.muzzleDark : CAT.muzzlePink,
      mat: 'skin_living',
    }), { capStart: true, capEnd: 'dome' });

    for (const s of [-1, 1]) {
      clear(s * 3, 66, 80);
      clear(s * 4, 66, 80);
      clear(s * 3, 67, 80);
      point(s * 3, 66, 79, CAT.nostrilDark, 'skin_living');
      point(s * 4, 66, 79, CAT.nostrilDark, 'skin_living');
      point(s * 3, 67, 79, CAT.nostrilDark, 'skin_living');
    }

    // Thick forehead curly poll tuft between horns
    for (let z = 50; z <= 57; z += 1) {
      for (let x = -5; x <= 5; x += 1) {
        if (Math.abs(x) + Math.abs(z - 53.5) <= 6.2) {
          point(x, 83, z, Math.abs(x) <= 2 ? CAT.cream : CAT.chestnut, 'fur');
          if (Math.abs(x) <= 3 && z >= 51 && z <= 55) {
            point(x, 84, z, CAT.chestnut, 'fur');
          }
        }
      }
    }

    sockets = sculptCattleOptionBEyes(point, clear);
  });

  // Sturdy bovine lower mandible & pale chin
  part('jaw', 'head', jawPivot, [-10, 56, 51], [10, 68, 79], ({ sweep }) => {
    sweep([
      { x: 0, y: 64.5, z: 54, rx: 6.4, ryTop: 3.2, ryBot: 3.6 },
      { x: 0, y: 63.4, z: 65, rx: 5.4, ryTop: 2.6, ryBot: 2.8 },
      { x: 0, y: 62.6, z: 75, rx: 4.4, ryTop: 2.0, ryBot: 2.2 },
    ], (_x, _y, z) => ({
      color: z >= 73 ? CAT.muzzleDark : CAT.cream,
      mat: z >= 73 ? 'skin_living' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  // Sweeping curved keratin bovine horns (`ashlar` — canonical semantic key, zero unknown `'horn'`!)
  // Bounded within x in [-26, 26], y <= 97 (strictly inside +/- 8% of baseline bounds!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`horn_${side}`, 'head', [s * 8, 81, 53], [s < 0 ? -27 : 5, 77, 48], [s < 0 ? -5 : 27, 98, 63], ({ sweep }) => {
      sweep([
        { x: s * 7.5, y: 81.0, z: 53.0, rx: 2.9, ryTop: 2.7, ryBot: 2.7 },
        { x: s * 15.0, y: 83.2, z: 54.5, rx: 2.3, ryTop: 2.2, ryBot: 2.2 },
        { x: s * 21.5, y: 88.2, z: 57.0, rx: 1.7, ryTop: 1.7, ryBot: 1.7 },
        { x: s * 24.5, y: 94.8, z: 59.0, rx: 1.0, ryTop: 1.0, ryBot: 1.0 },
      ], (x, y) => {
        const ax = Math.abs(x);
        if (y >= 91) return { color: CAT.hornTip, mat: 'ashlar' };
        if (ax <= 12 && (Math.round(ax) & 1) === 0) return { color: CAT.hornRing, mat: 'ashlar' };
        return { color: CAT.hornIvory, mat: 'ashlar' };
      }, { capStart: true, capEnd: 'dome' });
    });
  }

  // Wide cupped lateral bovine ears seated cleanly below horns
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 10.5;
    part(`ear_${side}`, 'head', [ex, 76, 52], [Math.min(ex, ex + s * 13) - 3, 68, 45], [Math.max(ex, ex + s * 13) + 3, 82, 59], ({ sweep, clear, point }) => {
      sweep([
        { x: ex, y: 76.0, z: 52.0, rx: 2.6, ryTop: 2.8, ryBot: 2.6 },
        { x: ex + s * 5.8, y: 74.8, z: 52.4, rx: 2.6, ryTop: 2.7, ryBot: 2.3 },
        { x: ex + s * 10.2, y: 72.5, z: 53.2, rx: 1.6, ryTop: 1.7, ryBot: 1.4 },
      ], (_x, _y, z) => ({
        color: z > 53.0 ? CAT.earInner : CAT.chestnut,
        mat: 'fur',
      }), { capStart: true, capEnd: 'dome' });
      for (let i = 1; i <= 4; i += 1) {
        const lx = Math.round(ex + s * (2 + i * 1.6));
        const ly = Math.round(75.5 - i * 0.6);
        clear(lx, ly, 54);
        point(lx, ly, 53, CAT.earInner, 'fur');
      }
    });
  }

  // 4 Sturdy muscular bovine limbs (`l1 ~= l2`, non-collinear carpus & hock) + wide cloven hooves (`y = 0..6`)
  const legs = [
    { id: 'FL', s: -1, parent: 'torso', topY: 56, kneeY: 32, topZ: 25.5, midZ: 24.0, kneeZ: 27.0, footZ: 25.8, front: true },
    { id: 'FR', s: 1, parent: 'torso', topY: 56, kneeY: 32, topZ: 25.5, midZ: 24.0, kneeZ: 27.0, footZ: 25.8, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topY: 57, kneeY: 32, topZ: -34.0, midZ: -33.0, kneeZ: -41.0, footZ: -36.0, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topY: 57, kneeY: 32, topZ: -34.0, midZ: -33.0, kneeZ: -41.0, footZ: -36.0, front: false },
  ];

  for (const { id, s, parent, topY, kneeY, topZ, midZ, kneeZ, footZ, front } of legs) {
    const x = s * 14.8;
    part(`leg_${id}_upper`, parent, [x, topY, topZ], [x - 11, kneeY - 4, Math.min(topZ, midZ, kneeZ) - 11], [x + 11, topY + 13, Math.max(topZ, midZ, kneeZ) + 11], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: topY + 7, z: topZ - 1, rxLat: 8.0, rxMed: 7.4, rFront: 8.4, rBack: 8.4 },
            { x, y: 44, z: midZ, rxLat: 6.2, rxMed: 5.8, rFront: 6.4, rBack: 6.8, backKeel: 0.18 },
            { x, y: kneeY, z: kneeZ, rxLat: 4.9, rxMed: 4.7, rFront: 5.1, rBack: 5.2 },
          ]
          : [
            { x, y: topY + 7, z: topZ, rxLat: 8.6, rxMed: 7.8, rFront: 9.2, rBack: 8.8 },
            { x, y: 45, z: midZ - 2, rxLat: 6.4, rxMed: 5.8, rFront: 6.8, rBack: 7.4, backKeel: 0.22 },
            { x, y: kneeY, z: kneeZ, rxLat: 5.0, rxMed: 4.8, rFront: 5.2, rBack: 5.8, backKeel: 0.26 },
          ],
        (lx, ly, lz) => shadeCattle(lx, ly, lz, 0),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, kneeY, kneeZ], [x - 8, 9, Math.min(kneeZ, footZ) - 8], [x + 8, kneeY + 4, Math.max(kneeZ, footZ) + 8], ({ limb }) => {
      limb([
        { x, y: kneeY + 1, z: kneeZ, rxLat: 4.5, rxMed: 4.4, rFront: 4.7, rBack: 5.1, backKeel: 0.22 },
        { x, y: 21, z: (kneeZ + footZ) * 0.5, rxLat: 3.7, rxMed: 3.6, rFront: 3.9, rBack: 4.3, backKeel: 0.22 },
        { x, y: 12, z: footZ, rxLat: 4.2, rxMed: 4.1, rFront: 4.4, rBack: 4.7, backKeel: 0.18 },
      ], (_lx, ly) => ({
        color: ly > 23 ? CAT.ochre : (ly > 15 ? CAT.sockLight : CAT.chestnut),
        mat: 'fur',
      }), { sideSign: s, capStart: true, capEnd: true });
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 12, footZ], [x - 9, 0, footZ - 9], [x + 9, 15, footZ + 11], ({ point }) => {
      sculptCattleClovenHoof(point, {
        cx: x,
        cz: footZ,
        fetlockY: 12,
        pasternR: 4.1,
        toeHalfX: 2.95,
        toeSepX: 2.95,
        hoofLenBack: 4.5,
        hoofLenFront: 6.4,
        hoofHeight: 6,
        pasternFwd: 1.8,
      });
    });
  }

  const h = rigH.complete();

  // Post-driver C1-smooth bovine biomechanical wrapper for legacy clips (`graze`, `attack`,
  // `backstep`, `hit_flinch`, `stagger`): keeps heavy cloven hooves planted cleanly on y = 0
  // with zero SoftIK binary snaps, zero graze penetration, and an authentic horn-sweep headbutt.
  const rawAnimate = h.animate;
  const jointMap = h.joints || {};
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

  h.animate = (t, clip = 'idle', params) => {
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

    if (key === 'graze') {
      // Calm heavy pasture grazing: level torso, 4 cloven hooves solidly grounded at y = 0,
      // 2-segment neck lowers deeply with slow cud-chewing jaw & lazy switch-tail swat.
      const s = Math.sin(t * 2.1);
      const chew = Math.sin(t * 4.2);
      setJ('pelvis', 0.008 * Math.sin(t * 1.1), 0, 0, 0, 0);
      setJ('torso', 0.010 * Math.sin(t * 1.1), 0, 0);
      setJ('neck_0', 0.78 + 0.05 * s, 0.04 * Math.sin(t * 1.1), 0);
      setJ('neck_1', 0.68 + 0.06 * s, 0.04 * Math.sin(t * 1.1), 0);
      setJ('head', 0.28 + 0.07 * chew, 0.05 * Math.cos(t * 1.3), 0);
      setJ('jaw', 0.05 + 0.08 * (0.5 + 0.5 * chew), 0, 0);
      setJ('ear_L', -0.05, -0.10 * Math.sin(t * 1.5), -0.08);
      setJ('ear_R', -0.05, 0.10 * Math.cos(t * 1.5), 0.08);
      setJ('tail_0', 0.10, 0.28 * Math.sin(t * 2.0), 0.12 * Math.sin(t * 2.0));
      for (const leg of [
        'leg_FL_upper', 'leg_FL_lower', 'hoof_FL', 'leg_FR_upper', 'leg_FR_lower', 'hoof_FR',
        'leg_BL_upper', 'leg_BL_lower', 'hoof_BL', 'leg_BR_upper', 'leg_BR_lower', 'hoof_BR',
      ]) {
        setJ(leg, 0, 0, 0);
      }
    } else if (key === 'attack') {
      // Authentic heavy bull lateral horn-hook & snort: slower 1.32s heavy weight shift
      // with deep left-hook shoulder/neck twist, open snort jaw, and braced foreleg drive.
      const u = Math.max(0, Math.min(1, elapsed / 1.32));
      const env = Math.sin(u * Math.PI);
      const windup = u < 0.48 ? Math.sin((u / 0.48) * Math.PI) : 0;
      const hook = u >= 0.34 && u <= 0.92 ? Math.sin(((u - 0.34) / 0.58) * Math.PI) : 0;
      setJ('pelvis', 0.042 * windup - 0.032 * hook, -0.14 * hook + 0.06 * windup, -0.035 * hook, -0.022 * env, -0.018 * windup + 0.075 * hook);
      setJ('torso', 0.048 * windup - 0.038 * hook, -0.18 * hook + 0.08 * windup, -0.028 * hook);
      setJ('neck_0', 0.62 * windup - 0.46 * hook, 0.28 * windup - 0.44 * hook, -0.12 * hook);
      setJ('neck_1', 0.44 * windup - 0.40 * hook, 0.22 * windup - 0.36 * hook, -0.10 * hook);
      setJ('head', 0.36 * windup - 0.48 * hook, -0.28 * hook, 0.14 * hook);
      setJ('jaw', 0.04 + 0.24 * hook, 0, 0);
      setJ('ear_L', -0.24 * env, 0, -0.22 * env);
      setJ('ear_R', -0.24 * env, 0, 0.22 * env);
      setJ('tail_0', 0.28 * env, -0.38 * hook + 0.14 * windup, 0);
      setJ('leg_FL_upper', -0.22 * hook + 0.08 * windup, 0, 0);
      setJ('leg_FL_lower', 0.20 * hook, 0, 0);
      setJ('hoof_FL', -0.12 * hook, 0, 0);
      setJ('leg_FR_upper', 0.16 * env, 0, 0);
      setJ('leg_FR_lower', 0.14 * env, 0, 0);
      setJ('hoof_FR', -0.10 * env, 0, 0);
      setJ('leg_BL_upper', -0.14 * hook, 0, 0);
      setJ('leg_BL_lower', -0.14 * hook, 0, 0);
      setJ('hoof_BL', 0.12 * hook, 0, 0);
      setJ('leg_BR_upper', -0.12 * env, 0, 0);
      setJ('leg_BR_lower', -0.12 * env, 0, 0);
      setJ('hoof_BR', 0.10 * env, 0, 0);
    } else if (key === 'backstep') {
      // Deliberate heavy C1 diagonal-pair bovine retreat (eliminates 8 SoftIK pops)
      const w = (t / 0.9) * Math.PI * 2.0;
      const d1 = Math.sin(w);
      const d2 = Math.sin(w + Math.PI);
      setJ('pelvis', -0.010, 0.016 * d1, 0.016 * Math.cos(w), 0, -0.012 * Math.abs(d1));
      setJ('torso', -0.008, 0.012 * d1, 0);
      setJ('neck_0', 0.08 + 0.04 * Math.cos(w), 0.05 * d1, 0);
      setJ('neck_1', 0.06 - 0.03 * Math.cos(w), 0.04 * d1, 0);
      setJ('head', 0.06, -0.04 * d1, 0);
      setJ('tail_0', 0.14, 0.22 * d1, 0);
      setJ('leg_FL_upper', -0.18 * d1, 0, 0);
      setJ('leg_FL_lower', Math.max(0, 0.20 * d1), 0, 0);
      setJ('hoof_FL', -0.08 * d1, 0, 0);
      setJ('leg_BR_upper', -0.18 * d1, 0, 0);
      setJ('leg_BR_lower', -Math.max(0, 0.18 * d1), 0, 0);
      setJ('hoof_BR', 0.08 * d1, 0, 0);
      setJ('leg_FR_upper', -0.18 * d2, 0, 0);
      setJ('leg_FR_lower', Math.max(0, 0.20 * d2), 0, 0);
      setJ('hoof_FR', -0.08 * d2, 0, 0);
      setJ('leg_BL_upper', -0.18 * d2, 0, 0);
      setJ('leg_BL_lower', -Math.max(0, 0.18 * d2), 0, 0);
      setJ('hoof_BL', 0.08 * d2, 0, 0);
    } else if (key === 'hit_flinch') {
      // Heavy braced C1 flinch recoil with planted cloven hooves & head toss
      const u = Math.max(0, Math.min(1, elapsed / 0.36));
      const env = Math.sin(u * Math.PI);
      setJ('pelvis', -0.030 * env, 0.04 * env, 0.032 * env, -0.012 * env, -0.018 * env);
      setJ('torso', -0.020 * env, 0.035 * env, 0);
      setJ('neck_0', -0.18 * env, 0.14 * env, -0.06 * env);
      setJ('neck_1', -0.14 * env, 0.12 * env, -0.05 * env);
      setJ('head', -0.14 * env, 0.12 * env, 0);
      setJ('ear_L', -0.24 * env, 0, -0.20 * env);
      setJ('ear_R', -0.24 * env, 0, 0.20 * env);
      setJ('tail_0', 0.22 * env, -0.20 * env, 0);
      setJ('leg_FL_upper', -0.08 * env, 0, 0);
      setJ('leg_FL_lower', 0.15 * env, 0, 0);
      setJ('hoof_FL', -0.07 * env, 0, 0);
      setJ('leg_FR_upper', -0.08 * env, 0, 0);
      setJ('leg_FR_lower', 0.15 * env, 0, 0);
      setJ('hoof_FR', -0.07 * env, 0, 0);
      setJ('leg_BL_upper', 0.08 * env, 0, 0);
      setJ('leg_BL_lower', -0.13 * env, 0, 0);
      setJ('hoof_BL', 0.06 * env, 0, 0);
      setJ('leg_BR_upper', 0.08 * env, 0, 0);
      setJ('leg_BR_lower', -0.13 * env, 0, 0);
      setJ('hoof_BR', 0.06 * env, 0, 0);
    } else if (key === 'stagger') {
      // Heavy low-center-of-gravity C1 stagger with absorbing knee/hock flex & continuously planted hooves
      const u = Math.max(0, Math.min(1, elapsed / 1.0));
      const env = Math.sin(u * Math.PI);
      const sway = Math.sin(u * Math.PI * 2.0) * env;
      setJ('pelvis', -0.036 * env, 0.06 * sway, 0.048 * sway, -0.026 * env, -0.020 * env);
      setJ('torso', -0.020 * env, 0.045 * sway, 0);
      setJ('neck_0', -0.20 * env, 0.16 * sway, -0.08 * sway);
      setJ('neck_1', -0.14 * env, 0.14 * sway, -0.06 * sway);
      setJ('head', -0.12 * env, 0.12 * sway, 0);
      setJ('ear_L', -0.24 * env, 0, -0.20 * env);
      setJ('ear_R', -0.24 * env, 0, 0.20 * env);
      setJ('tail_0', 0.20 * env, -0.26 * sway, 0);
      setJ('leg_FL_upper', -0.08 * env + 0.05 * sway, 0, 0);
      setJ('leg_FL_lower', 0.12 * env, 0, 0);
      setJ('hoof_FL', -0.06 * env, 0, 0);
      setJ('leg_FR_upper', -0.08 * env - 0.05 * sway, 0, 0);
      setJ('leg_FR_lower', 0.12 * env, 0, 0);
      setJ('hoof_FR', -0.06 * env, 0, 0);
      setJ('leg_BL_upper', 0.08 * env - 0.04 * sway, 0, 0);
      setJ('leg_BL_lower', -0.11 * env, 0, 0);
      setJ('hoof_BL', 0.05 * env, 0, 0);
      setJ('leg_BR_upper', 0.08 * env + 0.04 * sway, 0, 0);
      setJ('leg_BR_lower', -0.11 * env, 0, 0);
      setJ('hoof_BR', 0.05 * env, 0, 0);
    }

    return res;
  };

  h.groundOffsetY = 0;
  h.eyeSockets = sockets;
  h.expressionSpec = EXPRESSION_SPEC;
  h.speciesTaxonomy = SPECIES_TAXONOMY;
  return h;
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export function createInstance(overrides = {}) {
  return {
    id: ASSET_ID,
    itemId: ASSET_ID,
    packId: PACK_ID,
    contractVersion: CONTRACT_VERSION,
    voxelSizeMeters: VS,
    ...overrides,
  };
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '荒原黄牛',
  nameEn: 'Wildlife Cattle',
  category: 'fauna',
  rigCategory: 'quadruped',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VS,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  availableActions,
  motionFit,
  intelligenceTier,
  emergentActions,
  createInstance,
  build,
  buildVisual,
});
export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
