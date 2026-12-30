/**
 * @file src/content/packs/pets/p3f_emeraldbough_white_ferret.js
 * Wave-9B W9B-08 | Quadruped Anatomy V2 (Domesticated Ferret Rebuild)
 *
 * Asset: `c2_pet_emeraldbough_white_ferret`
 * Pack: `pack_c2_pets_companions`
 * Name: 翠枝白鼬 / Emeraldbough White Ferret
 *
 * Authentic arched domesticated ivory-cream ferret at 0.0052m/v (~0.37m body, ~0.15m arched back):
 * - Supple high-arched ferret spine ("ferret hump") with woven emerald ribbon collar & gold bell
 * - Blunt pink-nosed domesticated ferret face with subtle champagne mask and emerald Option B eyes
 * - Short solid muscular legs and soft rosy-padded paws grounded at y = 0 (zero hooves)
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  woolLockField,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_pet_emeraldbough_white_ferret';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0052;

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'mustelid',
  species: 'emeraldbough_white_ferret',
  archetype: 'quadruped',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

const FERRET_PAL = Object.freeze({
  ivorySilk: 0xf4f2ec,
  warmCream: 0xe6e0d2,
  champagneMask: 0xcfc2a8,
  champagneTip: 0xc4b597,
  emeraldVelvet: 0x1b8d5b,
  emeraldShade: 0x12613e,
  goldBell: 0xe4b644,
  goldRim: 0xb88924,
  pinkNose: 0xd99592,
  earShell: 0xe6b8b2,
  pawCream: 0xe8e2d6,
  padRose: 0xa6807c,
  irisDeep: 0x1b7a56,
  irisMint: 0x42c290,
  pupilDark: 0x07120e,
  scleraPure: 0xf2f6f4,
  catchlight: 0xffffff,
  eyelidCream: 0xd0c9bd,
  browCream: 0xb5ab9c,
});

export const EYE_PROFILE = Object.freeze({
  scheme: 'option_b_lateral',
  pupilShape: 'Round',
  irisHex: '#1b7a56',
  irisBrightHex: '#42c290',
  pupilHex: '#07120e',
  scleraHex: '#f2f6f4',
  catchlightHex: '#ffffff',
  eyelidHex: '#d0c9bd',
  browHex: '#b5ab9c',
  nocturnal: false,
});
export const eyeProfile = EYE_PROFILE;

const F_HEAD_PIVOT = [0, 20, 24];
const F_EYE = Object.freeze({ x: 7, y: 22, z: 31 });

function ferretSocket(side, dir) {
  const m = (v, p) => Math.round((v - p) * VOXEL_SIZE * 10000) / 10000;
  const cx = dir * (F_EYE.x - 1);
  const ox = dir * F_EYE.x;
  return Object.freeze({
    side,
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([m(Math.min(cx, ox), 0), m(F_EYE.y - 1, F_HEAD_PIVOT[1]), m(F_EYE.z - 2, F_HEAD_PIVOT[2])]),
      max: Object.freeze([m(Math.max(cx, ox) + 1, 0), m(F_EYE.y + 2, F_HEAD_PIVOT[1]), m(F_EYE.z + 3, F_HEAD_PIVOT[2])]),
    }),
    center: Object.freeze([m(cx + 0.5, 0), m(F_EYE.y + 0.5, F_HEAD_PIVOT[1]), m(F_EYE.z + 0.5, F_HEAD_PIVOT[2])]),
    facing: Object.freeze([dir, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#42c290',
    eyelidHex: '#d0c9bd',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  });
}

export const EYE_SOCKETS = Object.freeze([ferretSocket('L', -1), ferretSocket('R', 1)]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#b5ab9c',
  lipHex: '#d99592',
  backingHex: '#241c1a',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('EmeraldboughWhiteFerret invalid EXPRESSION_SPEC');
}

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 2.6,
  sway: 0.026,
  lateral: 0.02,
  counter: 0.028,
  tailLag: 0.075,
  breathHz: 1.15,
  breath: 0.012,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.65], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.54], ry: [-0.5, 0.5], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.26, 0.26] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

const F_UP_FWD = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...F_UP_FWD }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...F_UP_FWD }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...F_UP_FWD }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...F_UP_FWD }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0, 14 * VOXEL_SIZE]), ...F_UP_FWD }),
  ]),
});

// Characteristic high-arched domesticated ferret spine (~0.37m body, arched hump ~0.15m)
const FERRET_ARCH_PROFILE = anatomicalProfile([
  { z: -34, cy: 15.5, rx: 4.2, ryTop: 4.2, ryBot: 3.6, station: ANATOMY_STATIONS.muscular_croup },
  { z: -27, cy: 17.8, rx: 8.6, ryTop: 8.0, ryBot: 6.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -15, cy: 20.6, rx: 9.8, ryTop: 8.6, ryBot: 7.4, station: ANATOMY_STATIONS.muscular_croup },
  { z: -2, cy: 21.8, rx: 9.2, ryTop: 8.4, ryBot: 7.2, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 12, cy: 19.6, rx: 8.6, ryTop: 7.8, ryBot: 6.8, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 22, cy: 18.2, rx: 7.4, ryTop: 6.8, ryBot: 6.2, station: ANATOMY_STATIONS.chest_keel },
]);

const FERRET_HEAD_PROFILE = anatomicalProfile([
  { z: 24, cy: 21.2, rx: 7.5, ryTop: 6.0, ryBot: 5.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 31, cy: 21.2, rx: 7.2, ryTop: 5.6, ryBot: 4.6, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.22 },
  { z: 35.5, cy: 20.2, rx: 4.8, ryTop: 3.8, ryBot: 3.3, station: ANATOMY_STATIONS.head_muzzle },
  { z: 38, cy: 20.0, rx: 2.8, ryTop: 2.4, ryBot: 2.0, station: ANATOMY_STATIONS.head_muzzle },
]);

function ferretFurColor(x, y, z) {
  if (z >= 20 && z <= 23) {
    const weave = ((x + y) & 1) === 0;
    return { color: weave ? FERRET_PAL.emeraldVelvet : FERRET_PAL.emeraldShade, mat: 'fabric' };
  }
  const wl = woolLockField(x, y, z, { amp: 0.4, lockSize: 5.2, droop: 0.2, seed: 121 });
  if (y > 24 && Math.abs(x) < 4.5 && wl.tuftVal > -0.1) return { color: FERRET_PAL.warmCream, mat: 'fur' };
  return { color: wl.tuftVal > 0.28 ? FERRET_PAL.warmCream : FERRET_PAL.ivorySilk, mat: 'fur' };
}

function sculptRosyPaw(sweep, point, xC, zBack, zFwd, halfW) {
  sweep(
    [
      { x: xC, y: 1.8, z: zBack, rx: halfW * 0.85, ry: 1.8 },
      { x: xC, y: 1.7, z: (zBack + zFwd) * 0.5, rx: halfW, ry: 1.7 },
      { x: xC, y: 1.4, z: zFwd, rx: halfW * 0.95, ry: 1.4 },
    ],
    (_x, y) => ({ color: y <= 0 ? FERRET_PAL.padRose : FERRET_PAL.pawCream, mat: 'fur' }),
    { capStart: true, capEnd: 'dome' }
  );
  for (let z = Math.round(zBack); z <= Math.round(zFwd); z++) {
    for (let dx = -Math.floor(halfW * 0.8); dx <= Math.floor(halfW * 0.8); dx++) {
      point(Math.round(xC) + dx, 0, z, FERRET_PAL.padRose, 'plaster');
    }
  }
  for (const offset of [-0.9, -0.35, 0.35, 0.9]) {
    const tx = Math.round(xC + offset * halfW);
    const tz = Math.round(zFwd + (Math.abs(offset) < 0.5 ? 1.2 : 0.4));
    point(tx, 1, tz, FERRET_PAL.pawCream, 'fur');
    point(tx, 0, tz, FERRET_PAL.padRose, 'plaster');
  }
}

export function buildEmeraldboughWhiteFerretRig(id = ASSET_ID, ctx = {}) {
  const jawPivot = [0, 18, 29];
  const mouth = oralSculpt(
    (z) => {
      const s = FERRET_HEAD_PROFILE(Math.max(24, Math.min(38, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 18.6, tip: 36.5, baleen: false, skin: () => FERRET_PAL.pinkNose, gum: FERRET_PAL.pinkNose, palate: 0x8a4842, tongue: 0xb86a66 }
  );

  const rigH = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });
  {
    const _lutOrigBone = rigH.bone.bind(rigH);
    const _lutPrimary = (bn) => {
      return 'fur';
    };
    const _lutHex = Object.freeze({
      0xf4f2ec: 'fur',
      0xe6e0d2: 'fur',
      0xcfc2a8: 'fur',
      0xc4b597: 'fur',
      0xe8e2d6: 'fur',
      0xd0c9bd: 'fur',
      0xb5ab9c: 'fur',
      0x1b8d5b: 'fabric',
      0x12613e: 'fabric',
      0xe4b644: 'brass',
      0xb88924: 'brass',
      0xd99592: 'skin_living',
      0xe6b8b2: 'skin_living',
      0xa6807c: 'skin_living',
    });
    const _lutResolve = (bn, rgb, x, y, z, dims, p) => {
      
      return _lutHex[rgb] || p;
    };
    rigH.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _lutOrigBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _lutOrigBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _lutPrimary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let y = 0; y < dy; y++) {
            for (let z = 0; z < dz; z++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * dx * dz;
                const val = cells[idx];
                if (!val) continue;
                const curSlot = val >>> 24;
                if (!curSlot) continue;
                const curKey = g.materialKeys[curSlot - 1];
                if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
                const rgb = val & 0xFFFFFF;
                const mk = _lutResolve(boneName, rgb, x, y, z, dims, curKey || _p);
                if (mk && mk !== curKey) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

  const buildBone = createAnatomicalSculptor(rigH);
  const plushRel = (x, y, z) => woolLockField(x, y, z, { amp: 0.35, lockSize: 5.0, droop: 0.2, seed: 115 });
  let sockets = EYE_SOCKETS;

  buildBone('pelvis', 'root', [0, 19, -15], [-14, 7, -38], [14, 32, 0], ({ loft, sweep }) => {
    loft(FERRET_ARCH_PROFILE, -34, -2, ferretFurColor, { relief: plushRel, maxReliefPad: 1.2 });
    sweep(
      [
        { x: 0, y: 16.0, z: -31, rx: 6.8, ry: 6.2 },
        { x: 0, y: 15.5, z: -35, rx: 3.4, ry: 3.2 },
      ],
      (x, y, z) => ferretFurColor(x, y, z),
      { capStart: true, capEnd: 'dome' }
    );
  });

  buildBone('torso', 'pelvis', [0, 21, -2], [-14, 7, -8], [14, 33, 27], ({ loft, plug, sweep, point }) => {
    plug(FERRET_ARCH_PROFILE, -2, -1, 0.34, FERRET_PAL.ivorySilk, 2);
    loft(FERRET_ARCH_PROFILE, -2, 22, ferretFurColor, { relief: plushRel, maxReliefPad: 1.2 });
    // Sculpted raised emerald velvet collar ring + solid hanging golden bell charm
    sweep(
      [
        { x: 0, y: 13.0, z: 21.5, rx: 2.2, ry: 2.2 },
        { x: 0, y: 10.2, z: 22.2, rx: 2.3, ry: 2.3 },
      ],
      (_x, y) => ({ color: y <= 10.6 ? FERRET_PAL.goldRim : FERRET_PAL.goldBell, mat: 'brass' }),
      { capStart: true, capEnd: 'dome' }
    );
    // Collar clasp connecting bell solidly to emerald ribbon
    point(0, 13, 22, FERRET_PAL.goldRim, 'brass');
    point(0, 14, 22, FERRET_PAL.emeraldVelvet, 'fabric');
  });

  buildBone('neck_0', 'torso', [0, 19, 20], [-11, 11, 16], [11, 28, 28], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 18.4, z: 19, rx: 7.4, ry: 6.6 },
        { x: 0, y: 20.0, z: 23, rx: 6.8, ry: 6.0 },
        { x: 0, y: 21.0, z: 26, rx: 6.4, ry: 5.6 },
      ],
      (x, y, z) => ferretFurColor(x, y, z),
      { startCollar: { length: 3, bendRad: 0.38 }, endCollar: { length: 3, bendRad: 0.34 } }
    );
  });

  // Graceful upturned cream ferret tail with champagne brush tip
  buildBone('tail_0', 'pelvis', [0, 16, -33], [-8, 10, -56], [8, 30, -29], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 16.0, z: -32, rx: 4.4, ry: 4.0 },
        { x: 0, y: 14.8, z: -40, rx: 4.0, ry: 3.6 },
        { x: 0, y: 17.2, z: -47, rx: 3.4, ry: 3.2 },
        { x: 0, y: 23.0, z: -52, rx: 2.5, ry: 2.4 },
      ],
      (_x, _y, z) => ({ color: z < -45 ? FERRET_PAL.champagneTip : FERRET_PAL.ivorySilk, mat: 'fur' }),
      { capStart: true, capEnd: 'dome', startCollar: { length: 3, bendRad: 0.36 } }
    );
  });

  buildBone('head', 'neck_0', F_HEAD_PIVOT, [-11, 15, 21], [11, 30, 41], ({ point, clear, loft, sweep }) => {
    loft(FERRET_HEAD_PROFILE, 24, 38, (x, y, z) => {
      if (z >= 37 && Math.abs(x) <= 2 && y >= 19 && y <= 21) return { color: FERRET_PAL.pinkNose, mat: 'glaze' };
      // Subtle warm champagne domesticated ferret mask across eye bridge
      if (z >= 29 && z <= 33 && y >= 21 && y <= 25 && Math.abs(x) <= 6) {
        return { color: FERRET_PAL.champagneMask, mat: 'fur' };
      }
      return { color: FERRET_PAL.ivorySilk, mat: 'fur' };
    }, { maxReliefPad: 0.9 });
    // Rounded low ferret ears + plush cheek muzzle pads
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 5.2, y: 24.0, z: 27, rx: 2.4, ry: 2.2 },
          { x: s * 6.0, y: 26.8, z: 26.5, rx: 1.8, ry: 1.6 },
        ],
        (_x, _y, z) => ({ color: z > 27.0 ? FERRET_PAL.earShell : FERRET_PAL.ivorySilk, mat: 'fur' }),
        { capStart: true, capEnd: 'dome' }
      );
      sweep(
        [
          { x: s * 2.6, y: 19.4, z: 34.5, rx: 2.1, ry: 1.7 },
          { x: s * 2.2, y: 19.2, z: 36.6, rx: 1.6, ry: 1.4 },
        ],
        () => ({ color: FERRET_PAL.ivorySilk, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
    // Rosy pink button nose
    for (let dx = -1; dx <= 1; dx++) {
      point(dx, 20, 38, FERRET_PAL.pinkNose, 'glaze');
      point(dx, 20, 39, FERRET_PAL.pinkNose, 'glaze');
    }
    point(0, 19, 39, FERRET_PAL.pinkNose, 'glaze');

    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: F_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: F_EYE.x,
      eyeY: F_EYE.y,
      eyeZ: F_EYE.z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'Round',
      irisHex: FERRET_PAL.irisDeep,
      irisBrightHex: FERRET_PAL.irisMint,
      pupilHex: FERRET_PAL.pupilDark,
      scleraHex: FERRET_PAL.scleraPure,
      catchlightHex: FERRET_PAL.catchlight,
      eyelidHex: FERRET_PAL.eyelidCream,
      browHex: FERRET_PAL.browCream,
      nocturnal: false,
    });
  });

  buildBone('jaw', 'head', jawPivot, [-6, 15, 28], [6, 20, 38], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 18.2, z: 29, rx: 3.6, ry: 1.7 },
        { x: 0, y: 18.0, z: 34, rx: 2.6, ry: 1.4 },
        { x: 0, y: 18.2, z: 36.5, rx: 1.9, ry: 1.1 },
      ],
      () => ({ color: FERRET_PAL.ivorySilk, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Short sturdy ivory forelegs + rosy-padded paws
  for (const [id, s] of [['FL', -1], ['FR', 1]]) {
    const fx = s * 6.2;
    buildBone(`leg_${id}_upper`, 'torso', [fx, 13, 15], [fx - 5, 5, 9], [fx + 5, 19, 21], ({ limb }) => {
      limb(
        [
          { x: fx, y: 16.0, z: 15.2, rxLat: 3.4, rxMed: 3.0, rFront: 3.6, rBack: 3.8 },
          { x: fx, y: 11.0, z: 14.2, rxLat: 2.8, rxMed: 2.6, rFront: 3.0, rBack: 3.1 },
          { x: fx, y: 7.4, z: 14.8, rxLat: 2.5, rxMed: 2.3, rFront: 2.6, rBack: 2.7 },
        ],
        () => ({ color: FERRET_PAL.ivorySilk, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    buildBone(`leg_${id}_lower`, `leg_${id}_upper`, [fx, 7, 15], [fx - 4, 2, 11], [fx + 4, 10, 20], ({ limb }) => {
      limb(
        [
          { x: fx, y: 8.0, z: 15.0, rxLat: 2.4, rxMed: 2.2, rFront: 2.5, rBack: 2.6 },
          { x: fx, y: 5.0, z: 16.0, rxLat: 2.2, rxMed: 2.1, rFront: 2.3, rBack: 2.3 },
          { x: fx, y: 2.6, z: 16.8, rxLat: 2.2, rxMed: 2.1, rFront: 2.3, rBack: 2.3 },
        ],
        () => ({ color: FERRET_PAL.pawCream, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    buildBone(`paw_${id}`, `leg_${id}_lower`, [fx, 3, 17], [fx - 5, 0, 13], [fx + 5, 5, 23], ({ sweep, point }) => {
      sculptRosyPaw(sweep, point, fx, 15.2, 20.5, 2.5);
    });
  }

  // Full muscular ferret thighs + padded hind paws (ZERO boomerang gap!)
  for (const [id, s] of [['BL', -1], ['BR', 1]]) {
    const bx = s * 7.4;
    buildBone(`leg_${id}_upper`, 'pelvis', [bx, 14, -18], [bx - 6, 5, -28], [bx + 6, 22, -9], ({ sweep, limb }) => {
      sweep(
        [
          { x: bx - s * 1.1, y: 15.0, z: -17.5, rx: 4.4, ry: 5.8 },
          { x: bx - s * 0.4, y: 11.4, z: -19.5, rx: 3.9, ry: 4.8 },
          { x: bx, y: 8.0, z: -21.5, rx: 3.0, ry: 3.3 },
        ],
        () => ({ color: FERRET_PAL.ivorySilk, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      limb(
        [
          { x: bx, y: 15.4, z: -18.5, rxLat: 4.0, rxMed: 3.6, rFront: 5.2, rBack: 4.8 },
          { x: bx, y: 10.6, z: -19.0, rxLat: 3.3, rxMed: 3.0, rFront: 4.2, rBack: 3.8 },
          { x: bx, y: 7.6, z: -22.0, rxLat: 2.7, rxMed: 2.5, rFront: 3.2, rBack: 3.0 },
        ],
        () => ({ color: FERRET_PAL.warmCream, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    buildBone(`leg_${id}_lower`, `leg_${id}_upper`, [bx, 8, -22], [bx - 5, 2, -28], [bx + 5, 11, -15], ({ limb }) => {
      limb(
        [
          { x: bx, y: 8.2, z: -21.8, rxLat: 2.6, rxMed: 2.5, rFront: 3.0, rBack: 2.8 },
          { x: bx, y: 5.2, z: -22.8, rxLat: 2.3, rxMed: 2.2, rFront: 2.6, rBack: 2.5 },
          { x: bx, y: 2.8, z: -21.0, rxLat: 2.3, rxMed: 2.2, rFront: 2.5, rBack: 2.4 },
        ],
        () => ({ color: FERRET_PAL.pawCream, mat: 'fur' }),
        { sideSign: s, capStart: true, capEnd: true }
      );
    });

    buildBone(`paw_${id}`, `leg_${id}_lower`, [bx, 3, -20], [bx - 5, 0, -26], [bx + 5, 5, -13], ({ sweep, point }) => {
      sculptRosyPaw(sweep, point, bx, -23.0, -15.5, 2.7);
    });
  }

  const out = rigH.complete();
  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = EYE_PROFILE;
  out.eyeSockets = sockets;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function buildVisual(ctx = {}) { return buildEmeraldboughWhiteFerretRig(ASSET_ID, ctx); }
export function build(ctx = {}) { return buildEmeraldboughWhiteFerretRig(ASSET_ID, ctx); }
export function createInstance(ctx = {}) { return buildEmeraldboughWhiteFerretRig(ASSET_ID, ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '翠枝白鼬',
  nameEn: 'Emeraldbough White Ferret',
  category: 'pets',
  contractVersion: CONTRACT_VERSION,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  archetype: 'quadruped',
  buildVisual,
  build,
  createInstance,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  limits: JOINT_LIMITS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
