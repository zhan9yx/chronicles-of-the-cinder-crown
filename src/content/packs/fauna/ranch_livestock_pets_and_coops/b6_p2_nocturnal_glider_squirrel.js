/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_nocturnal_glider_squirrel.js
 * Wave-9B W9B-08 | Quadruped Anatomy V2 (Nocturnal Flying Squirrel Rebuild)
 *
 * Asset: `c8_rnch_nocturnal_glider_squirrel`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 夜行飞鼯 / Nocturnal Glider Squirrel
 *
 * Authentic compact flying squirrel (Pteromys) at 0.0046m/v (~0.26m body, ~0.13m withers):
 * - Oversized luminous Option B dark-amber nocturnal eyes (`halfLenZ: 2, halfH: 2`, `nocturnal: true`)
 * - Cute blunt rounded nocturnal head with soft large ears (zero badger/fox snout)
 * - Soft furred patagium gliding cloak draped organically wrist-to-ankle along flanks (zero stiff airplane wings)
 * - Broad flat feathered rudder tail, solid crouched haunches, and gripping arboreal paws (zero hooves)
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
  valueNoise3D,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c8_rnch_nocturnal_glider_squirrel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0046;

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'sciurid',
  species: 'nocturnal_glider_squirrel',
  archetype: 'quadruped',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'special', 'death',
]);

const GLIDER_PAL = Object.freeze({
  slateCoat: 0x5c6678,
  slateDeep: 0x3b4252,
  silverPlush: 0x949fb3,
  bellyIvory: 0xede7dc,
  cloakTrim: 0x2a303d,
  earBlush: 0xba9fa9,
  nosePlum: 0x322730,
  pawSlate: 0x474f5e,
  clawNight: 0x222630,
  irisAmber: 0x8f5616,
  irisGlow: 0xc98528,
  pupilNight: 0x070504,
  scleraPale: 0xede6d8,
  catchlight: 0xfffffa,
  eyelidNight: 0x3f4759,
  browNight: 0x282e3b,
});

export const EYE_PROFILE = Object.freeze({
  scheme: 'option_b_lateral',
  pupilShape: 'Round',
  irisHex: '#8f5616',
  irisBrightHex: '#c98528',
  pupilHex: '#070504',
  scleraHex: '#ede6d8',
  catchlightHex: '#fffffa',
  eyelidHex: '#3f4759',
  browHex: '#282e3b',
  nocturnal: true,
});
export const eyeProfile = EYE_PROFILE;

const GLIDER_HEAD_PIVOT = [0, 22, 14];
const G_EYE = Object.freeze({ x: 9, y: 25, z: 22 });

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.0414,
        0.0066,
        0.0308
      ],
      "max": [
        -0.0314,
        0.0316,
        0.0558
      ]
    },
    "center": [
      -0.0364,
      0.0191,
      0.0433
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0046,
    "pupilShape": "Round",
    "irisHex": "#c98528",
    "eyelidHex": "#3f4759",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0436,
        0.0066,
        0.0308
      ],
      "max": [
        0.0536,
        0.0316,
        0.0558
      ]
    },
    "center": [
      0.0486,
      0.0191,
      0.0433
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0046,
    "pupilShape": "Round",
    "irisHex": "#c98528",
    "eyelidHex": "#3f4759",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#282e3b',
  lipHex: '#4f4656',
  backingHex: '#181a24',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('NocturnalGliderSquirrel invalid EXPRESSION_SPEC');
}

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 2.55,
  sway: 0.024,
  lateral: 0.018,
  counter: 0.026,
  tailLag: 0.09,
  breathHz: 1.05,
  breath: 0.013,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.58], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.54], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.34], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.24, 0.24] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

const G_AXIS = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...G_AXIS }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...G_AXIS }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 3 * VOXEL_SIZE]), ...G_AXIS }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 3 * VOXEL_SIZE]), ...G_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0, 15 * VOXEL_SIZE]), ...G_AXIS }),
  ]),
});

// Compact nocturnal flying squirrel torso at 0.0046m/v: body ~57v (0.262m), withers ~29v (0.133m)
const GLIDER_TRUNK = anatomicalProfile([
  { z: -27, cy: 18.0, rx: 4.5, ryTop: 4.2, ryBot: 3.6, station: ANATOMY_STATIONS.muscular_croup },
  { z: -21, cy: 19.2, rx: 10.4, ryTop: 9.0, ryBot: 7.6, station: ANATOMY_STATIONS.muscular_croup },
  { z: -10, cy: 19.8, rx: 12.0, ryTop: 9.6, ryBot: 8.0, station: ANATOMY_STATIONS.muscular_croup },
  { z: 2, cy: 19.6, rx: 11.4, ryTop: 9.2, ryBot: 7.8, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 12, cy: 19.2, rx: 10.2, ryTop: 8.6, ryBot: 7.6, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 16, cy: 19.6, rx: 8.2, ryTop: 7.4, ryBot: 6.8, station: ANATOMY_STATIONS.chest_keel },
]);

// Wide cute dome nocturnal skull with very short blunt snout to frame giant Option B night eyes
const GLIDER_CRANIUM = anatomicalProfile([
  { z: 15, cy: 23.6, rx: 8.8, ryTop: 7.6, ryBot: 6.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 22, cy: 24.0, rx: 9.2, ryTop: 7.6, ryBot: 6.2, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.16 },
  { z: 27, cy: 22.8, rx: 5.8, ryTop: 4.6, ryBot: 4.0, station: ANATOMY_STATIONS.head_muzzle },
  { z: 30, cy: 22.4, rx: 3.0, ryTop: 2.5, ryBot: 2.1, station: ANATOMY_STATIONS.head_muzzle },
]);

function shadeGliderFur(x, y, z, vNorm = 0) {
  if (vNorm < -0.45 || y < 14.5 + Math.abs(x) * 0.18) {
    return { color: GLIDER_PAL.bellyIvory, mat: 'fur' };
  }
  const n = valueNoise3D(x * 0.28, y * 0.26, z * 0.24, 149);
  const fine = valueNoise3D(x * 0.55, y * 0.55, z * 0.5, 223);
  // Softly feathered dark-slate dorsal saddle blended with plush silver guard hairs
  if (Math.abs(x) < 3.4 + n * 1.8 && y > 24.8 + fine * 1.4) {
    return { color: fine > 0.35 ? GLIDER_PAL.slateCoat : GLIDER_PAL.slateDeep, mat: 'fur' };
  }
  if (Math.abs(x) > 8.6 + n * 1.2 || n + fine * 0.35 > 0.28) {
    return { color: GLIDER_PAL.silverPlush, mat: 'fur' };
  }
  return { color: GLIDER_PAL.slateCoat, mat: 'fur' };
}

/**
 * Sculpt soft furred patagium gliding membrane organically draped along the lower flanks
 * from wrist/elbow (z = +13) to ankle/thigh (z = -16), curving smoothly with a silky
 * dark-slate hem and cream underside (NEVER stiff airplane wings!).
 */
function sculptDrapedPatagium(point, zStart, zEnd, side) {
  const span = Math.max(1, zEnd - zStart);
  for (let z = zStart; z <= zEnd; z++) {
    const u = (z - zStart) / span;
    const arch = Math.sin(Math.PI * Math.max(0, Math.min(1, u)));
    const gentleFold = 0.22 * Math.sin(z * 0.32);
    const outerReach = 10.2 + 5.2 * Math.pow(arch, 0.78) + gentleFold * arch;
    const innerAnchor = 7.0;
    const drapeDrop = 2.8 * arch;
    for (let ax = Math.floor(innerAnchor); ax <= Math.ceil(outerReach); ax++) {
      const f = (ax - innerAnchor) / Math.max(1, outerReach - innerAnchor);
      const yCenter = 17.8 - drapeDrop * Math.pow(f, 1.3) - 0.65 * Math.sin(Math.PI * f);
      const halfThick = 1.85 - 0.65 * f;
      for (let y = Math.floor(yCenter - halfThick); y <= Math.ceil(yCenter + halfThick); y++) {
        const isHem = ax >= outerReach - 1.35;
        const isBelly = y < yCenter - 0.15;
        const furCol = isHem
          ? GLIDER_PAL.cloakTrim
          : (isBelly ? GLIDER_PAL.bellyIvory : (f > 0.42 ? GLIDER_PAL.silverPlush : GLIDER_PAL.slateCoat));
        point(side * ax, y, z, furCol, 'fur');
      }
    }
  }
}

function sculptGrippingGliderPaw(point, cx, cz, halfW, lenB, lenF) {
  const frontLimit = cz + lenF;
  for (let y = 0; y <= 3; y++) {
    for (let z = Math.floor(cz - lenB); z <= Math.ceil(frontLimit); z++) {
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const nx = (x - cx) / Math.max(0.85, halfW);
        const nz = (z - (cz + (lenF - lenB) * 0.28)) / Math.max(1.0, (lenB + lenF) * 0.6);
        if (nx * nx + nz * nz <= (y === 3 ? 0.74 : 1.0)) {
          point(x, y, z, y === 0 ? GLIDER_PAL.clawNight : GLIDER_PAL.pawSlate, 'fur');
        }
      }
    }
  }
  for (const frac of [-0.85, -0.3, 0.3, 0.85]) {
    const tx = Math.round(cx + frac * halfW);
    const tipZ = Math.round(frontLimit + (Math.abs(frac) < 0.48 ? 1.0 : 0.25));
    for (let z = Math.floor(frontLimit - 1.5); z <= tipZ; z++) {
      point(tx, 1, z, GLIDER_PAL.pawSlate, 'fur');
      point(tx, 0, z, z === tipZ ? GLIDER_PAL.clawNight : GLIDER_PAL.pawSlate, z === tipZ ? 'plaster' : 'fur');
    }
  }
}

function mountArborealLimbs(carve) {
  const frontSpecs = [
    { tag: 'FL', sign: -1, x: -8.2 },
    { tag: 'FR', sign: 1, x: 8.2 },
  ];
  const hindSpecs = [
    { tag: 'BL', sign: -1, x: -9.0 },
    { tag: 'BR', sign: 1, x: 9.0 },
  ];
  frontSpecs.forEach(({ tag, sign, x }) => {
    carve(`leg_${tag}_upper`, 'torso', [x, 14, 11], [x - 5, 6, 5], [x + 5, 20, 17], ({ limb }) => {
      limb(
        [
          { x, y: 17.0, z: 11.5, rxLat: 3.5, rxMed: 3.1, rFront: 3.6, rBack: 3.8 },
          { x, y: 11.8, z: 10.6, rxLat: 2.8, rxMed: 2.6, rFront: 3.0, rBack: 3.1 },
          { x, y: 8.0, z: 11.2, rxLat: 2.4, rxMed: 2.2, rFront: 2.5, rBack: 2.6 },
        ],
        (lx, ly, lz) => shadeGliderFur(lx, ly, lz, 0),
        { sideSign: sign, capStart: true, capEnd: true }
      );
    });
    carve(`leg_${tag}_lower`, `leg_${tag}_upper`, [x, 8, 11], [x - 4, 2, 7], [x + 4, 11, 17], ({ limb }) => {
      limb(
        [
          { x, y: 8.6, z: 11.2, rxLat: 2.3, rxMed: 2.2, rFront: 2.4, rBack: 2.5 },
          { x, y: 5.5, z: 12.2, rxLat: 2.1, rxMed: 2.0, rFront: 2.2, rBack: 2.2 },
          { x, y: 2.8, z: 13.0, rxLat: 2.0, rxMed: 1.9, rFront: 2.1, rBack: 2.1 },
        ],
        () => ({ color: GLIDER_PAL.pawSlate, mat: 'fur' }),
        { sideSign: sign, capStart: true, capEnd: true }
      );
    });
    carve(`paw_${tag}`, `leg_${tag}_lower`, [x, 3, 13], [x - 5, 0, 10], [x + 5, 5, 19], ({ point }) => {
      sculptGrippingGliderPaw(point, x, 13.2, 2.5, 1.5, 3.2);
    });
  });

  hindSpecs.forEach(({ tag, sign, x }) => {
    carve(`leg_${tag}_upper`, 'pelvis', [x, 15, -13], [x - 7, 6, -24], [x + 7, 23, -3], ({ sweep, limb }) => {
      sweep(
        [
          { x: x - sign * 1.2, y: 15.8, z: -12.5, rx: 4.6, ry: 6.0 },
          { x: x - sign * 0.4, y: 12.4, z: -14.5, rx: 4.1, ry: 5.2 },
          { x, y: 8.6, z: -16.6, rx: 3.0, ry: 3.4 },
        ],
        (lx, ly, lz) => shadeGliderFur(lx, ly, lz, 0),
        { capStart: true, capEnd: true }
      );
      limb(
        [
          { x, y: 16.0, z: -13.8, rxLat: 4.2, rxMed: 3.8, rFront: 5.4, rBack: 4.8 },
          { x, y: 11.2, z: -13.6, rxLat: 3.5, rxMed: 3.2, rFront: 4.5, rBack: 4.0 },
          { x, y: 8.2, z: -17.0, rxLat: 2.8, rxMed: 2.6, rFront: 3.2, rBack: 3.0 },
        ],
        () => ({ color: GLIDER_PAL.slateDeep, mat: 'fur' }),
        { sideSign: sign, capStart: true, capEnd: true }
      );
    });
    carve(`leg_${tag}_lower`, `leg_${tag}_upper`, [x, 8, -17], [x - 5, 2, -23], [x + 5, 11, -10], ({ limb }) => {
      limb(
        [
          { x, y: 8.8, z: -16.8, rxLat: 2.7, rxMed: 2.5, rFront: 3.0, rBack: 2.8 },
          { x, y: 5.6, z: -18.0, rxLat: 2.3, rxMed: 2.2, rFront: 2.6, rBack: 2.5 },
          { x, y: 3.0, z: -16.2, rxLat: 2.2, rxMed: 2.1, rFront: 2.5, rBack: 2.4 },
        ],
        () => ({ color: GLIDER_PAL.pawSlate, mat: 'fur' }),
        { sideSign: sign, capStart: true, capEnd: true }
      );
    });
    carve(`paw_${tag}`, `leg_${tag}_lower`, [x, 3, -16], [x - 5, 0, -21], [x + 5, 5, -7], ({ point }) => {
      sculptGrippingGliderPaw(point, x, -14.6, 2.7, 3.6, 4.4);
    });
  });
}

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 19, 20];
  const mouth = oralSculpt(
    (z) => {
      const s = GLIDER_CRANIUM(Math.max(15, Math.min(30, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 20.0, tip: 29, baleen: false, skin: () => GLIDER_PAL.nosePlum, gum: GLIDER_PAL.nosePlum, palate: 0x6e434a, tongue: 0xa66670 }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const _i6w14GliderLut = new Map([
    [GLIDER_PAL.slateCoat, 'fur'],
    [GLIDER_PAL.slateDeep, 'fur'],
    [GLIDER_PAL.silverPlush, 'fur'],
    [GLIDER_PAL.bellyIvory, 'fur'],
    [GLIDER_PAL.cloakTrim, 'fur'],
    [GLIDER_PAL.earBlush, 'skin_living'],
    [GLIDER_PAL.nosePlum, 'skin_living'],
    [GLIDER_PAL.pawSlate, 'fur'],
    [GLIDER_PAL.clawNight, 'plaster'],
    [0x6e434a, 'skin_living'],
    [0xa66670, 'skin_living'],
  ]);
  _w14WrapBones(
    rigH,
    () => 'fur',
    (_n, _r, _g, _b, p, rgb) => _i6w14GliderLut.get(rgb) || p,
  );

  const carve = createAnatomicalSculptor(rigH);
  const plushRel = (x, y, z) => coatFlowRelief(x, y, z, 0.42, 0.2, 151);
  let sockets = EYE_SOCKETS;

  carve('pelvis', 'root', [0, 18, -11], [-19, 7, -31], [19, 32, 1], ({ loft, sweep, point }) => {
    loft(GLIDER_TRUNK, -27, 0, shadeGliderFur, { relief: plushRel, maxReliefPad: 1.2 });
    sweep(
      [
        { x: 0, y: 18.4, z: -24, rx: 7.4, ry: 6.4 },
        { x: 0, y: 18.0, z: -28.5, rx: 3.6, ry: 3.2 },
      ],
      (x, y, z) => shadeGliderFur(x, y, z, 0),
      { capStart: true, capEnd: 'dome' }
    );
    // Rear portion of draped wrist-to-ankle patagium cloak merging seamlessly into thighs
    for (const s of [-1, 1]) {
      sculptDrapedPatagium(point, -16, 0, s);
    }
  });

  carve('torso', 'pelvis', [0, 19, 0], [-19, 8, -7], [19, 32, 21], ({ loft, plug, point }) => {
    plug(GLIDER_TRUNK, 0, -1, 0.34, GLIDER_PAL.bellyIvory, 2);
    loft(GLIDER_TRUNK, 0, 16, shadeGliderFur, { relief: plushRel, maxReliefPad: 1.2 });
    // Main softly draped furred patagium gliding cloak curving organically from flank to foreleg elbow
    for (const s of [-1, 1]) {
      sculptDrapedPatagium(point, -2, 14, s);
    }
  });

  carve('neck_0', 'torso', [0, 20, 13], [-11, 13, 9], [11, 30, 21], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 19.6, z: 12, rx: 7.8, ry: 6.8 },
        { x: 0, y: 21.8, z: 15.5, rx: 7.4, ry: 6.4 },
        { x: 0, y: 23.2, z: 18, rx: 7.0, ry: 6.0 },
      ],
      (x, y, z) => shadeGliderFur(x, y, z, (y - 20) / 6),
      { startCollar: { length: 3, bendRad: 0.34 }, endCollar: { length: 3, bendRad: 0.32 } }
    );
  });

  // Broad flat feathered nocturnal rudder tail streaming gracefully behind
  carve('tail_0', 'pelvis', [0, 18, -26], [-12, 11, -56], [12, 27, -23], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 18.4, z: -25, rx: 5.2, ry: 3.2 },
        { x: 0, y: 17.8, z: -33, rx: 7.6, ry: 2.8 },
        { x: 0, y: 18.2, z: -42, rx: 8.2, ry: 2.6 },
        { x: 0, y: 19.2, z: -49, rx: 6.6, ry: 2.4 },
        { x: 0, y: 20.0, z: -53.5, rx: 3.4, ry: 1.9 },
      ],
      (x, y, z) => {
        if (Math.abs(x) < 2.1) return { color: GLIDER_PAL.slateDeep, mat: 'fur' };
        if (z < -47) return { color: GLIDER_PAL.cloakTrim, mat: 'fur' };
        return { color: y < 17.5 ? GLIDER_PAL.bellyIvory : GLIDER_PAL.silverPlush, mat: 'fur' };
      },
      {
        capStart: true,
        capEnd: 'dome',
        startCollar: { length: 3, bendRad: 0.36 },
        relief: (x, _y, z) => (Math.abs(x) > 5 ? 0.55 * Math.sin(z * 1.15) : 0),
        maxReliefPad: 1.0,
      }
    );
  });

  carve('head', 'neck_0', GLIDER_HEAD_PIVOT, [-12, 16, 12], [12, 39, 33], ({ point, clear, loft, sweep }) => {
    loft(GLIDER_CRANIUM, 15, 30, (x, y, z) => {
      if (z >= 29 && Math.abs(x) <= 2 && y >= 22 && y <= 24) return { color: GLIDER_PAL.nosePlum, mat: 'skin_living' };
      if (y < 20.5) return { color: GLIDER_PAL.bellyIvory, mat: 'fur' };
      if (y > 28 && Math.abs(x) < 4) return { color: GLIDER_PAL.slateDeep, mat: 'fur' };
      return { color: z > 24 ? GLIDER_PAL.silverPlush : GLIDER_PAL.slateCoat, mat: 'fur' };
    }, { maxReliefPad: 0.9 });

    // Large rounded nocturnal listening ears + plump cheek pads
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 5.8, y: 29.0, z: 18, rx: 2.8, ry: 2.6 },
          { x: s * 7.2, y: 34.0, z: 17.2, rx: 2.5, ry: 2.1 },
          { x: s * 7.0, y: 36.8, z: 16.8, rx: 1.7, ry: 1.4 },
        ],
        (x, _y, z) => ({ color: z > 17.6 && Math.abs(x) < 7.0 ? GLIDER_PAL.earBlush : GLIDER_PAL.slateDeep, mat: 'fur' }),
        { capStart: true, capEnd: 'dome' }
      );
      sweep(
        [
          { x: s * 4.4, y: 21.8, z: 24.5, rx: 2.6, ry: 2.2 },
          { x: s * 3.8, y: 21.6, z: 27.2, rx: 2.1, ry: 1.8 },
        ],
        () => ({ color: GLIDER_PAL.bellyIvory, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
    }
    point(0, 23, 31, GLIDER_PAL.nosePlum, 'skin_living');
    point(-1, 22, 31, GLIDER_PAL.nosePlum, 'skin_living');
    point(0, 22, 31, GLIDER_PAL.nosePlum, 'skin_living');
    point(1, 22, 31, GLIDER_PAL.nosePlum, 'skin_living');

    // Big luminous nocturnal Option B dark-amber eyes (5x5 socket with dilated 3x3 round night pupil + starlight glint!)
    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: GLIDER_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: G_EYE.x,
      eyeY: G_EYE.y,
      eyeZ: G_EYE.z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 2,
      pupilShape: 'Round',
      irisHex: GLIDER_PAL.irisAmber,
      irisBrightHex: GLIDER_PAL.irisGlow,
      pupilHex: GLIDER_PAL.pupilNight,
      scleraHex: GLIDER_PAL.scleraPale,
      catchlightHex: GLIDER_PAL.catchlight,
      eyelidHex: GLIDER_PAL.eyelidNight,
      browHex: GLIDER_PAL.browNight,
      nocturnal: true,
    });
    // Upgrade 5x5 nocturnal cornea from 5-voxel cross to organic dilated 3x3 dark round pupil + crisp catchlight
    for (const s of [-1, 1]) {
      const cx = s * G_EYE.x;
      for (const dy of [-1, 0, 1]) {
        for (const dz of [-1, 0, 1]) {
          const isGlint = dy === 1 && dz === 1;
          point(cx, G_EYE.y + dy, G_EYE.z + dz, isGlint ? GLIDER_PAL.catchlight : GLIDER_PAL.pupilNight, 'eye_cornea');
        }
      }
    }
  });

  carve('jaw', 'head', jawPivot, [-6, 16, 19], [6, 22, 29], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 19.8, z: 20, rx: 4.0, ry: 1.8 },
        { x: 0, y: 19.6, z: 25, rx: 3.0, ry: 1.5 },
        { x: 0, y: 19.8, z: 28, rx: 2.0, ry: 1.2 },
      ],
      () => ({ color: GLIDER_PAL.bellyIvory, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Attach gripping arboreal forelegs & crouched hind haunches anchoring patagium cloak
  mountArborealLimbs(carve);

  const out = rigH.complete();
  out.speciesTaxonomy = SPECIES_TAXONOMY;
  out.expressionSpec = EXPRESSION_SPEC;
  out.eyeProfile = EYE_PROFILE;
  out.eyeSockets = EYE_SOCKETS;
  out.availableActions = AVAILABLE_ACTIONS;
  out.motionProfile = MOTION_PROFILE;
  out.motionFit = MOTION_FIT;
  return out;
}

export function build(ctx = {}) { return buildVisual(ctx); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '夜行飞鼯',
  nameEn: 'Nocturnal Glider Squirrel',
  category: 'fauna',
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

function _w14WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          const curSlot = v >>> 24;
          if (!v || curSlot === 0) continue;
          const curKey = g.materialKeys[curSlot - 1];
          if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, curKey || primary, rgb);
          if (nextKey && nextKey !== curKey) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
