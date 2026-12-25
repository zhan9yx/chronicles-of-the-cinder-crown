/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_ironhorn_battle_ram.js
 * Wave-9B W9B-01 | Seat session2 | Quadruped Anatomy V2
 *
 * Asset: `c6_mnt_ironhorn_battle_ram`
 * Pack: `pack_c6_wow_mounts_caravans_companions`
 * Name: 铁角战羊 / Ironhorn Battle Ram
 *
 * Heavy dwarf-forged war-mount ram at 0.013m/v (withers ~1.04m, bellyRatio ~0.43,
 * cannon >= 8v): broad muscular barrel chest, thick slate-and-charcoal winter wool,
 * sweeping forged-iron-banded battle horns, riveted chamfron browplate, war saddle
 * harness with brass stirrup rings, cloven iron-shod hooves flush at y=0, and
 * recessed Option B lateral fierce amber eyes.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  woolLockField,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c6_mnt_ironhorn_battle_ram';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.013;

function hashRam(x, y, z) {
  let a = (Math.imul(x, 1597334677) + Math.imul(y, 3812015801) + Math.imul(z, 2798796415)) | 0;
  a = Math.imul(a ^ (a >>> 16), 2246822519);
  return ((a ^ (a >>> 13)) >>> 0) / 4294967296;
}

const RAM_PAL = Object.freeze({
  coatWhite: 0xc9c3b8,
  coatAsh: 0x9b958a,
  coatSlate: 0x6f6c66,
  coatDark: 0x454442,
  maneCharcoal: 0x2a292b,
  hideDark: 0x252428,
  hideGrey: 0x3f3e44,
  ironDark: 0x34383e,
  ironPlate: 0x565c66,
  ironBright: 0x7b828e,
  brass: 0xc49a45,
  leatherDark: 0x4a2f1d,
  leatherMid: 0x6e472a,
  clothCrimson: 0x8d2b2b,
  hornBase: 0x3d3630,
  hornRidge: 0x6c6054,
  hornTip: 0x24201c,
  irisDark: 0xa25d1c,
  irisBright: 0xe69e32,
  pupil: 0x101114,
  sclera: 0xd8cfc2,
  catchlight: 0xf6f9ff,
  eyelid: 0x222126,
  hoofDark: 0x1c1b20,
  hoofEdge: 0x43464f,
});

function shadeRamFleece(x, y, z, v = 0, _u = 0, info = null) {
  const n = hashRam(x >> 1, y >> 1, z >> 1);
  const tuft = info?.tuftVal ?? 0;
  if (z >= 10 && y >= 50) {
    return { color: n > 0.55 ? RAM_PAL.coatDark : RAM_PAL.maneCharcoal, mat: 'wool' };
  }
  if (v < -0.5) return { color: n > 0.4 ? RAM_PAL.coatDark : RAM_PAL.maneCharcoal, mat: 'wool' };
  if (tuft > 0.35) return { color: RAM_PAL.coatWhite, mat: 'wool' };
  if (tuft < -0.35) return { color: RAM_PAL.coatSlate, mat: 'wool' };
  return { color: n > 0.48 ? RAM_PAL.coatAsh : RAM_PAL.coatSlate, mat: 'wool' };
}

function shadeRamLeg(x, y, z) {
  const n = hashRam(x, y, z);
  return { color: n > 0.55 ? RAM_PAL.hideGrey : RAM_PAL.hideDark, mat: 'fur' };
}

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.4,
  nightGlow: 0.2,
  moodTint: 'fierce_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

const RAM_HEAD_PIVOT = [0, 64, 44];
const RAM_EYE_X = 10;
const RAM_EYE_Y = 68;
const RAM_EYE_Z = 54;

function ramSocket(side, s) {
  const toM = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = s * (RAM_EYE_X - 1);
  const ox = s * RAM_EYE_X;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([toM(Math.min(cx, ox), RAM_HEAD_PIVOT[0]), toM(RAM_EYE_Y - 1, RAM_HEAD_PIVOT[1]), toM(RAM_EYE_Z - 2, RAM_HEAD_PIVOT[2])]),
      max: Object.freeze([toM(Math.max(cx, ox) + 1, RAM_HEAD_PIVOT[0]), toM(RAM_EYE_Y + 2, RAM_HEAD_PIVOT[1]), toM(RAM_EYE_Z + 3, RAM_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([toM(cx + 0.5, RAM_HEAD_PIVOT[0]), toM(RAM_EYE_Y + 0.5, RAM_HEAD_PIVOT[1]), toM(RAM_EYE_Z + 0.5, RAM_HEAD_PIVOT[2])]),
    facing: Object.freeze([s, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#e69e32',
    eyelidHex: '#222126',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([ramSocket('L', -1), ramSocket('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);
export const availableActions = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'attack_stomp', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.65,
  sway: 0.036,
  lateral: 0.025,
  counter: 0.038,
  tailLag: 0.3,
  breathHz: 0.4,
  breath: 0.012,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
});

const UP_FWD = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']), at: Object.freeze([0, -0.13, 0.025]), ...UP_FWD }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']), at: Object.freeze([0, -0.13, 0.025]), ...UP_FWD }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']), at: Object.freeze([0, -0.13, 0.025]), ...UP_FWD }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']), at: Object.freeze([0, -0.13, 0.025]), ...UP_FWD }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'saddle', bone: 'torso', at: Object.freeze([0, 0.25, 0.0]), ...UP_FWD }),
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.052, 0.338]), ...UP_FWD }),
  ]),
});

const RAM_TORSO = anatomicalProfile([
  { z: -42, cy: 55.0, rx: 12.0, ryTop: 10.5, ryBot: 11.0, station: ANATOMY_STATIONS.muscular_croup, croupGroove: 0.26 },
  { z: -28, cy: 56.0, rx: 20.5, ryTop: 16.5, ryBot: 17.5, station: ANATOMY_STATIONS.muscular_croup, flankFlat: 0.36 },
  { z: -6, cy: 56.5, rx: 22.8, ryTop: 18.0, ryBot: 20.2, station: ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.44 },
  { z: 14, cy: 57.5, rx: 24.4, ryTop: 20.8, ryBot: 21.8, station: ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.24, ventralKeel: 0.28 },
  { z: 30, cy: 58.2, rx: 18.8, ryTop: 17.5, ryBot: 18.5, station: ANATOMY_STATIONS.chest_keel, ventralKeel: 0.32 },
  { z: 36, cy: 58.6, rx: 14.2, ryTop: 13.8, ryBot: 14.0, station: ANATOMY_STATIONS.chest_keel },
]);

const RAM_HEAD = anatomicalProfile([
  { z: 42, cy: 64.5, rx: 11.6, ryTop: 10.6, ryBot: 9.6, station: ANATOMY_STATIONS.head_cranium },
  { z: 53, cy: 65.0, rx: 10.8, ryTop: 9.6, ryBot: 8.2, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.38 },
  { z: 62, cy: 62.2, rx: 8.2, ryTop: 7.0, ryBot: 6.4, station: ANATOMY_STATIONS.head_muzzle },
  { z: 70, cy: 60.0, rx: 5.8, ryTop: 5.2, ryBot: 4.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const ramWool = (x, y, z) => woolLockField(x, y, z, { amp: 2.0, lockSize: 5.0, droop: 0.6, seed: 47 });
const ramCoat = (x, y, z) => coatFlowRelief(x, y, z, 0.9, 0.16, 47);

const RAM_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.22, 0.22], rz: [-1.58, 1.58] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.4, 0.65], ry: [-0.45, 0.45], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.55], ry: [-0.45, 0.45], rz: [-0.2, 0.2] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.28], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  horn_L: jointLimits('horn_L', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  horn_R: jointLimits('horn_R', false, { rx: [-0.04, 0.04], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.20, 0.20], ry: [-0.25, 0.25], rz: [-0.20, 0.20] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.20, 0.20], ry: [-0.25, 0.25], rz: [-0.20, 0.20] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.35], ry: [-0.40, 0.40], rz: [-0.20, 0.20] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.48, 0.48], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.48, 0.48], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.48, 0.48], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.48, 0.48], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 58, 49];
  const mouth = oralSculpt(
    (z) => {
      const s = RAM_HEAD(Math.max(42, Math.min(70, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 58.5, tip: 68, baleen: false, skin: () => RAM_PAL.hideDark, gum: RAM_PAL.hideDark, palate: 0x622a36, tongue: 0xa45460 }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: RAM_LIMITS,
    motionFit: ctx.motionFit ?? motionFit,
    motionProfile: ctx.motionProfile ?? motionProfile,
    availableActions: ctx.availableActions ?? availableActions,
  });

  const part = createAnatomicalSculptor(rigH);
  let sockets = EYE_SOCKETS;

  part('pelvis', 'root', [0, 55, -24], [-28, 30, -46], [28, 80, -4], ({ loft }) => {
    loft(RAM_TORSO, -42, -8, shadeRamFleece, { relief: ramWool, maxReliefPad: 3.0 });
  });

  part('torso', 'pelvis', [0, 56, -8], [-30, 30, -20], [30, 86, 39], ({ point, loft, plug }) => {
    plug(RAM_TORSO, -8, -1, 0.34, RAM_PAL.coatDark, 2);
    loft(RAM_TORSO, -8, 35, shadeRamFleece, { relief: ramWool, maxReliefPad: 3.0 });

    // Dwarf war saddle blanket, leather cinch straps & brass buckle hardware
    for (let z = -12; z <= 12; z++) {
      for (let x = -23; x <= 23; x++) {
        const yTop = Math.round(76 - (x * x) / 68);
        if (Math.abs(x) <= 20) {
          point(x, yTop, z, Math.abs(z) >= 10 ? RAM_PAL.brass : RAM_PAL.clothCrimson, Math.abs(z) >= 10 ? 'brass' : 'fabric');
          point(x, yTop + 1, z, Math.abs(x) <= 12 && Math.abs(z) <= 8 ? RAM_PAL.leatherMid : RAM_PAL.clothCrimson, Math.abs(x) <= 12 && Math.abs(z) <= 8 ? 'leather' : 'fabric');
        }
      }
    }
    // Solid grounded leather pommel and cantle arches attached flush to saddle pad
    for (let x = -11; x <= 11; x++) {
      const yBase = Math.round(76 - (x * x) / 68);
      const py = yBase + 3 + Math.round((1 - (x / 11) ** 2) * 3);
      for (let y = yBase; y <= py; y++) {
        point(x, y, 8, y === py ? RAM_PAL.brass : RAM_PAL.leatherDark, y === py ? 'brass' : 'leather');
        point(x, y, -9, y === py ? RAM_PAL.ironPlate : RAM_PAL.leatherDark, y === py ? 'iron' : 'leather');
      }
    }
  });

  part('neck_0', 'torso', [0, 58, 28], [-22, 40, 20], [22, 82, 50], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 58, z: 26, rx: 16.5, ry: 15.8 },
        { x: 0, y: 61, z: 33, rx: 15.0, ry: 14.5 },
        { x: 0, y: 64, z: 41, rx: 12.6, ry: 12.2 },
        { x: 0, y: 65, z: 46, rx: 10.8, ry: 10.6 },
      ],
      (x, y, z) => (y < 52 ? { color: RAM_PAL.maneCharcoal, mat: 'wool' } : shadeRamFleece(x, y, z, 0.3)),
      { startCollar: { length: 5, bendRad: 0.36 }, endCollar: { length: 4, bendRad: 0.34 }, relief: ramWool, maxReliefPad: 2.6 }
    );
  });

  part('tail_0', 'pelvis', [0, 54, -40], [-9, 40, -54], [9, 62, -32], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 54, z: -38, rx: 5.2, ry: 4.8 },
        { x: 0, y: 49, z: -45, rx: 5.4, ry: 5.0 },
        { x: 0, y: 44, z: -48, rx: 4.0, ry: 4.2 },
      ],
      shadeRamFleece,
      { capEnd: true, startCollar: { length: 4, bendRad: 0.38 }, relief: ramCoat }
    );
  });

  part('head', 'neck_0', RAM_HEAD_PIVOT, [-15, 50, 38], [15, 81, 74], ({ point, clear, loft, sweep }) => {
    loft(RAM_HEAD, 42, 70, (x, y, z) => shadeRamLeg(x, y, z), { maxReliefPad: 1.5 });
    // Iron chamfron browplate armored bridge down the nasal crest
    sweep(
      [
        { x: 0, y: 74, z: 48, rx: 6.2, ry: 1.8 },
        { x: 0, y: 71.5, z: 56, rx: 4.8, ry: 1.5 },
        { x: 0, y: 67.5, z: 64, rx: 3.8, ry: 1.3 },
      ],
      (x, y, z) => ({ color: (z & 3) === 0 ? RAM_PAL.brass : RAM_PAL.ironPlate, mat: (z & 3) === 0 ? 'brass' : 'iron' }),
      { capStart: true, capEnd: true }
    );
    sweep(
      [
        { x: 0, y: 62, z: 40, rx: 8.8, ry: 8.0 },
        { x: 0, y: 63, z: 48, rx: 8.0, ry: 7.4 },
      ],
      () => ({ color: RAM_PAL.hideDark, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: RAM_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: RAM_EYE_X,
      eyeY: RAM_EYE_Y,
      eyeZ: RAM_EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: RAM_PAL.irisDark,
      irisBrightHex: RAM_PAL.irisBright,
      pupilHex: RAM_PAL.pupil,
      scleraHex: RAM_PAL.sclera,
      catchlightHex: RAM_PAL.catchlight,
      eyelidHex: RAM_PAL.eyelid,
      browHex: RAM_PAL.ironDark,
      nocturnal: false,
    });
  });

  part('jaw', 'head', jawPivot, [-10, 52, 45], [10, 62, 69], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 58, z: 48, rx: 6.4, ry: 3.4 },
        { x: 0, y: 57.2, z: 56, rx: 5.2, ry: 2.6 },
        { x: 0, y: 56.6, z: 65, rx: 4.0, ry: 2.0 },
        { x: 0, y: 56.8, z: 68.5, rx: 3.0, ry: 1.5 },
      ],
      shadeRamLeg,
      { capStart: true, capEnd: true }
    );
  });

  // Massive iron-banded double-curl battle horns
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -34 : 4;
    const hiX = s < 0 ? -4 : 34;
    part(`horn_${side}`, 'head', [s * 7, 73, 49], [loX, 50, 28], [hiX, 82, 62], ({ sweep }) => {
      sweep(
        [
          { x: s * 6, y: 73, z: 48, rx: 4.8, ry: 4.6 },
          { x: s * 15, y: 75, z: 42, rx: 4.4, ry: 4.2 },
          { x: s * 24, y: 69, z: 34, rx: 3.8, ry: 3.6 },
          { x: s * 26, y: 59, z: 39, rx: 3.2, ry: 3.1 },
          { x: s * 22, y: 55, z: 49, rx: 2.6, ry: 2.5 },
          { x: s * 28, y: 58, z: 57, rx: 1.9, ry: 1.8 },
        ],
        (x, y, z) => {
          if (z >= 52 && Math.abs(x) >= 24) return { color: RAM_PAL.ironBright, mat: 'iron' };
          if (Math.abs(y - 69) <= 2 && z < 40) return { color: RAM_PAL.brass, mat: 'brass' };
          const ridge = ((Math.abs(x) + y + z) & 2) === 0;
          return { color: ridge ? RAM_PAL.hornRidge : RAM_PAL.hornBase, mat: 'horn' };
        },
        { capStart: true, capEnd: true }
      );
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 10;
    part(`ear_${side}`, 'head', [ex, 68, 46], [Math.min(ex, ex + s * 11) - 3, 58, 40], [Math.max(ex, ex + s * 11) + 3, 72, 52], ({ sweep }) => {
      sweep(
        [
          { x: ex, y: 68, z: 46, rx: 2.4, ry: 2.6 },
          { x: ex + s * 5, y: 65, z: 46, rx: 2.2, ry: 2.2 },
          { x: ex + s * 8.5, y: 63, z: 47, rx: 1.5, ry: 1.4 },
        ],
        shadeRamLeg,
        { capStart: true, capEnd: true }
      );
    });
  }

  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', topZ: 22, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'FR', s: 1, parent: 'torso', topZ: 22, midZ: 17, kneeZ: 18, footZ: 19, front: true },
    { id: 'BL', s: -1, parent: 'pelvis', topZ: -26, midZ: -32, kneeZ: -30, footZ: -25, front: false },
    { id: 'BR', s: 1, parent: 'pelvis', topZ: -26, midZ: -32, kneeZ: -30, footZ: -25, front: false },
  ];

  for (const { id, s, parent, topZ, midZ, kneeZ, footZ, front } of limbs) {
    const x = s * 13;
    part(`leg_${id}_upper`, parent, [x, 47, topZ], [x - 11, 24, Math.min(topZ, midZ) - 11], [x + 11, 56, Math.max(topZ, midZ) + 11], ({ limb }) => {
      limb(
        front
          ? [
            { x, y: 50, z: topZ, rxLat: 7.4, rxMed: 6.8, rFront: 7.6, rBack: 7.8 },
            { x, y: 38, z: midZ + 1, rxLat: 5.8, rxMed: 5.4, rFront: 5.8, rBack: 6.0 },
            { x, y: 28, z: kneeZ, rxLat: 4.8, rxMed: 4.5, rFront: 4.8, rBack: 4.8 },
          ]
          : [
            { x, y: 49, z: topZ, rxLat: 8.0, rxMed: 7.0, rFront: 8.4, rBack: 8.2 },
            { x, y: 38, z: midZ + 2, rxLat: 6.0, rxMed: 5.4, rFront: 6.2, rBack: 6.6 },
            { x, y: 28, z: kneeZ, rxLat: 4.9, rxMed: 4.5, rFront: 4.9, rBack: 5.2 },
          ],
        (lx, ly, lz) => (ly >= 36 ? shadeRamFleece(lx, ly, lz, -0.25) : shadeRamLeg(lx, ly, lz)),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`leg_${id}_lower`, `leg_${id}_upper`, [x, 28, kneeZ], [x - 9, 6, Math.min(kneeZ, footZ) - 9], [x + 9, 32, Math.max(kneeZ, footZ) + 9], ({ limb }) => {
      limb(
        [
          { x, y: 29, z: kneeZ, rxLat: 4.8, rxMed: 4.5, rFront: 4.8, rBack: 5.0 },
          { x, y: 19, z: (kneeZ + footZ) * 0.5, rxLat: 4.5, rxMed: 4.3, rFront: 4.5, rBack: 4.8 },
          { x, y: 10, z: footZ, rxLat: 4.6, rxMed: 4.4, rFront: 4.7, rBack: 4.9 },
        ],
        (lx, ly, lz) => (ly >= 23 && ly <= 26 ? { color: RAM_PAL.ironPlate, mat: 'iron' } : shadeRamLeg(lx, ly, lz)),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    part(`hoof_${id}`, `leg_${id}_lower`, [x, 10, footZ], [x - 10, 0, footZ - 10], [x + 10, 13, footZ + 10], ({ hoof }) => {
      hoof({
        cx: x,
        cz: footZ,
        fetlockY: 11,
        pasternR: front ? 4.4 : 4.6,
        hoofRadiusX: front ? 6.2 : 6.6,
        hoofLenBack: front ? 5.6 : 6.2,
        hoofLenFront: front ? 6.4 : 6.8,
        hoofHeight: 5,
        pasternFwd: 0.8,
        cloven: true,
        dewclaws: true,
        horseshoe: false,
        fetlockTuft: false,
        sideSign: s,
        colors: {
          pastern: { color: RAM_PAL.hideDark, mat: 'fur' },
          coronet: { color: RAM_PAL.ironPlate, mat: 'iron' },
          hoofWall: { color: RAM_PAL.hoofDark, mat: 'hoof' },
          hoofEdge: { color: RAM_PAL.hoofEdge, mat: 'iron' },
        },
      });
    });
  }

  const h = rigH.complete();
  h.eyeSockets = sockets;
  h.expressionSpec = EXPRESSION_SPEC;
  return h;
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export function createArchetypeMeta() {
  return Object.freeze({ id: ASSET_ID, packId: PACK_ID, category: 'mount', rigCategory: 'quadruped' });
}

export function createInstance(overrides = {}) {
  return { id: ASSET_ID, packId: PACK_ID, contractVersion: CONTRACT_VERSION, voxelSizeMeters: VOXEL_SIZE, ...overrides };
}

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'bovidae',
  species: 'ironhorn_battle_ram',
  clade: 'ungulate',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile,
  browHex: '#34383e',
  lipHex: '#252428',
  backingHex: '#181414',
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '铁角战羊',
  nameEn: 'Ironhorn Battle Ram',
  category: 'mount',
  rigCategory: 'quadruped',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  availableActions,
  createInstance,
  build,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
