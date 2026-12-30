/**
 * @file src/content/packs/pets/p3f_acorn_striped_chipmunk.js
 * Wave-9B W9B-08 | Quadruped Anatomy V2 (Striped Chipmunk Rebuild)
 *
 * Asset: `c5_pet_acorn_striped_chipmunk`
 * Pack: `pack_c2_pets_companions`
 * Name: 橡果花栗鼠 / Acorn Striped Chipmunk
 *
 * Compact plump burrower at 0.0038m/v (~0.19m body, ~0.11m withers):
 * - Crisp 5-stripe dorsal pattern (3 dark espresso stripes + 2 bright cream stripes) + eye masks
 * - Extra-plump puffed cheek pouches + sculpted chestnut oak acorn nestled beneath chin/chest
 * - Jaunty upturned striped bottle-brush tail, solid rounded crouched haunches & clawed paws
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  sculptOptionBLateralEyes,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c5_pet_acorn_striped_chipmunk';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0038;

export const SPECIES_TAXONOMY = Object.freeze({
  class: 'mammal',
  family: 'sciurid',
  species: 'acorn_striped_chipmunk',
  archetype: 'quadruped',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle', 'walk', 'run', 'attack', 'attack_charge', 'graze', 'hit_flinch', 'stagger', 'sleep', 'death',
]);

const CHIP_PAL = Object.freeze({
  russetCoat: 0xaa6f3e,
  warmOchre: 0xc9965c,
  stripeEspresso: 0x2f1b0e,
  stripeCream: 0xf4ead3,
  bellyIvory: 0xf4eee0,
  cheekPuff: 0xe6cfa8,
  earRose: 0xcf9a7d,
  noseButton: 0x331f16,
  pawTan: 0x8d5e36,
  clawDark: 0x332114,
  acornNut: 0x995824,
  acornSheen: 0xc47936,
  acornCap: 0x3b2412,
  acornCapRim: 0x5c3c20,
  irisDark: 0x703e18,
  irisBright: 0xc27c2e,
  pupil: 0x0a0604,
  sclera: 0xf4eee0,
  catchlight: 0xfffef8,
  eyelid: 0x6a4424,
  brow: 0x382010,
});

export const EYE_PROFILE = Object.freeze({
  scheme: 'option_b_lateral',
  pupilShape: 'Round',
  irisHex: '#703e18',
  irisBrightHex: '#c27c2e',
  pupilHex: '#0a0604',
  scleraHex: '#eae3d6',
  catchlightHex: '#fffef8',
  eyelidHex: '#6a4424',
  browHex: '#382010',
  nocturnal: false,
});
export const eyeProfile = EYE_PROFILE;

const CHIP_HEAD_PIVOT = [0, 21, 13];
const CHIP_EYE = Object.freeze({ x: 8, y: 24, z: 20 });

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.023,
        0.0148,
        0.0286
      ],
      "max": [
        -0.018,
        0.0298,
        0.0536
      ]
    },
    "center": [
      -0.0205,
      0.0223,
      0.0411
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0038,
    "pupilShape": "Round",
    "irisHex": "#c27c2e",
    "eyelidHex": "#6a4424",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.047,
        0.0148,
        0.0286
      ],
      "max": [
        0.052,
        0.0298,
        0.0536
      ]
    },
    "center": [
      0.0495,
      0.0223,
      0.0411
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0038,
    "pupilShape": "Round",
    "irisHex": "#c27c2e",
    "eyelidHex": "#6a4424",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  eyeProfile: EYE_PROFILE,
  browHex: '#382010',
  lipHex: '#5c3828',
  backingHex: '#1b110a',
});
export const expressionSpec = EXPRESSION_SPEC;
if (!validateExpressionSpec(EXPRESSION_SPEC).ok) {
  throw new Error('AcornStripedChipmunk invalid EXPRESSION_SPEC');
}

export const JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.58], ry: [-0.48, 0.48], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.52], ry: [-0.46, 0.46], rz: [-0.2, 0.2] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.34], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.4], ry: [-0.46, 0.46], rz: [-0.28, 0.28] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.05], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 3.05,
  sway: 0.022,
  lateral: 0.016,
  counter: 0.024,
  tailLag: 0.075,
  breathHz: 1.35,
  breath: 0.013,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const CHIP_FRAME = Object.freeze({ up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) });
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...CHIP_FRAME }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]), ...CHIP_FRAME }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']), at: Object.freeze([0, -3 * VOXEL_SIZE, 3 * VOXEL_SIZE]), ...CHIP_FRAME }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']), at: Object.freeze([0, -3 * VOXEL_SIZE, 3 * VOXEL_SIZE]), ...CHIP_FRAME }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0, 14 * VOXEL_SIZE]), ...CHIP_FRAME }),
  ]),
});

// Plump compact burrower torso at 0.0038m/v: body ~50v (0.190m), withers ~29v (0.110m)
const CHIP_BODY_SPEC = anatomicalProfile([
  { z: -24, cy: 17.5, rx: 4.5, ryTop: 4.5, ryBot: 3.8, station: ANATOMY_STATIONS.muscular_croup },
  { z: -19, cy: 18.8, rx: 10.6, ryTop: 9.6, ryBot: 8.2, station: ANATOMY_STATIONS.muscular_croup },
  { z: -10, cy: 19.6, rx: 12.2, ryTop: 10.6, ryBot: 9.2, station: ANATOMY_STATIONS.muscular_croup },
  { z: 0, cy: 19.5, rx: 11.4, ryTop: 10.0, ryBot: 8.8, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 9, cy: 19.0, rx: 10.4, ryTop: 9.2, ryBot: 8.4, station: ANATOMY_STATIONS.deep_ribcage },
  { z: 15, cy: 19.2, rx: 8.0, ryTop: 7.2, ryBot: 6.8, station: ANATOMY_STATIONS.chest_keel },
]);

const CHIP_HEAD_SPEC = anatomicalProfile([
  { z: 13, cy: 22.8, rx: 8.2, ryTop: 6.8, ryBot: 5.8, station: ANATOMY_STATIONS.head_cranium },
  { z: 20, cy: 23.0, rx: 8.4, ryTop: 6.6, ryBot: 5.6, station: ANATOMY_STATIONS.head_cranium, flankFlat: 0.14 },
  { z: 24.5, cy: 22.0, rx: 5.4, ryTop: 4.2, ryBot: 3.6, station: ANATOMY_STATIONS.head_muzzle },
  { z: 27, cy: 21.8, rx: 2.8, ryTop: 2.3, ryBot: 2.0, station: ANATOMY_STATIONS.head_muzzle },
]);

function fiveStripePattern(x, y, z, vNorm = 0) {
  if (vNorm < -0.5 || y < 13.8 + Math.abs(x) * 0.2) {
    return { color: CHIP_PAL.bellyIvory, mat: 'fur' };
  }
  // Authentic 5-stripe dorsal pattern (3 dark espresso + 2 bright cream) along back
  const ax = Math.abs(x);
  if (y > 20.0 && z > -21 && z < 13) {
    if (ax <= 1.6) return { color: CHIP_PAL.stripeEspresso, mat: 'fur' };
    if (ax <= 3.9) return { color: CHIP_PAL.stripeCream, mat: 'fur' };
    if (ax <= 6.2) return { color: CHIP_PAL.stripeEspresso, mat: 'fur' };
    if (ax <= 8.4) return { color: CHIP_PAL.stripeCream, mat: 'fur' };
    if (ax <= 10.0) return { color: CHIP_PAL.stripeEspresso, mat: 'fur' };
  }
  return { color: y > 18 ? CHIP_PAL.russetCoat : CHIP_PAL.warmOchre, mat: 'fur' };
}

function sculptChipmunkAcorn(point, cx, cy, cz) {
  // Classic woodland oak acorn with wider crosshatched dark cupule cap tucked snugly into chest
  for (let dy = -4; dy <= 5; dy++) {
    const isCupule = dy >= 1;
    const radScale = isCupule ? 4.1 : (dy < -2 ? 2.8 : 3.5);
    const rMax = Math.ceil(radScale);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const horiz2 = (dx * dx + dz * dz) / (radScale * radScale);
        const vert2 = (dy * dy) / (isCupule ? 18.0 : 19.5);
        if (horiz2 + vert2 <= 1.0) {
          let shade = CHIP_PAL.acornNut;
          if (isCupule) {
            shade = (((dx + dz + dy) & 1) === 0) ? CHIP_PAL.acornCap : CHIP_PAL.acornCapRim;
          } else if (dx > 0 && dz > 0) {
            shade = CHIP_PAL.acornSheen;
          }
          point(cx + dx, cy + dy, cz + dz, shade, 'timber');
        }
      }
    }
  }
  point(cx, cy + 5, cz, CHIP_PAL.acornCap, 'timber');
  point(cx, cy + 6, cz - 1, CHIP_PAL.acornCap, 'timber');
}

function stampChipmunkPaw(point, cx, cz, halfW, lenB, lenF) {
  const padFront = cz + lenF;
  for (let y = 0; y <= 3; y++) {
    const shrink = y === 3 ? 0.78 : 1.0;
    for (let z = Math.floor(cz - lenB); z <= Math.ceil(padFront); z++) {
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x++) {
        const ux = (x - cx) / Math.max(0.85, halfW);
        const uz = (z - (cz + (lenF - lenB) * 0.25)) / Math.max(1.0, (lenB + lenF) * 0.62);
        if (ux * ux + uz * uz <= shrink) {
          point(x, y, z, y === 0 ? CHIP_PAL.clawDark : CHIP_PAL.pawTan, 'fur');
        }
      }
    }
  }
  // 4 solid-fused toes bridging continuously from metatarsal pad out to tiny dark claws (zero 1-voxel gaps)
  for (const frac of [-0.82, -0.28, 0.28, 0.82]) {
    const tx = Math.round(cx + frac * halfW);
    const tipZ = Math.round(padFront + (Math.abs(frac) < 0.45 ? 0.9 : 0.2));
    for (let z = Math.floor(padFront - 1.5); z <= tipZ; z++) {
      point(tx, 1, z, CHIP_PAL.pawTan, 'fur');
      point(tx, 0, z, z === tipZ ? CHIP_PAL.clawDark : CHIP_PAL.pawTan, z === tipZ ? 'plaster' : 'fur');
    }
  }
}

function buildChipmunkLegs(make) {
  const limbTable = [
    { side: 'FL', s: -1, hind: false, x: -6.8 },
    { side: 'FR', s: 1, hind: false, x: 6.8 },
    { side: 'BL', s: -1, hind: true, x: -8.6 },
    { side: 'BR', s: 1, hind: true, x: 8.6 },
  ];
  for (const entry of limbTable) {
    const { side, s, hind, x } = entry;
    if (!hind) {
      make(`leg_${side}_upper`, 'torso', [x, 14, 9], [x - 5, 6, 3], [x + 5, 20, 15], ({ limb }) => {
        limb(
          [
            { x, y: 17.0, z: 9.2, rxLat: 3.3, rxMed: 3.0, rFront: 3.5, rBack: 3.5 },
            { x, y: 11.8, z: 8.2, rxLat: 2.7, rxMed: 2.5, rFront: 2.9, rBack: 3.0 },
            { x, y: 8.0, z: 8.8, rxLat: 2.4, rxMed: 2.2, rFront: 2.5, rBack: 2.6 },
          ],
          () => ({ color: CHIP_PAL.warmOchre, mat: 'fur' }),
          { sideSign: s, capStart: true, capEnd: true }
        );
      });
      make(`leg_${side}_lower`, `leg_${side}_upper`, [x, 8, 9], [x - 4, 2, 5], [x + 4, 11, 15], ({ limb }) => {
        limb(
          [
            { x, y: 8.6, z: 9.0, rxLat: 2.3, rxMed: 2.1, rFront: 2.4, rBack: 2.5 },
            { x, y: 5.5, z: 10.2, rxLat: 2.1, rxMed: 2.0, rFront: 2.2, rBack: 2.2 },
            { x, y: 2.8, z: 11.2, rxLat: 2.0, rxMed: 1.9, rFront: 2.1, rBack: 2.1 },
          ],
          () => ({ color: CHIP_PAL.pawTan, mat: 'fur' }),
          { sideSign: s, capStart: true, capEnd: true }
        );
      });
      make(`paw_${side}`, `leg_${side}_lower`, [x, 3, 11], [x - 5, 0, 8], [x + 5, 5, 17], ({ point }) => {
        stampChipmunkPaw(point, x, 11.4, 2.4, 1.5, 3.0);
      });
    } else {
      make(`leg_${side}_upper`, 'pelvis', [x, 15, -11], [x - 7, 6, -22], [x + 7, 23, -1], ({ sweep, limb }) => {
        sweep(
          [
            { x: x - s * 1.2, y: 15.6, z: -10.5, rx: 4.8, ry: 6.4 },
            { x: x - s * 0.4, y: 12.2, z: -12.5, rx: 4.2, ry: 5.4 },
            { x, y: 8.6, z: -14.8, rx: 3.1, ry: 3.6 },
          ],
          () => ({ color: CHIP_PAL.russetCoat, mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        limb(
          [
            { x, y: 16.0, z: -12.0, rxLat: 4.2, rxMed: 3.8, rFront: 5.6, rBack: 5.0 },
            { x, y: 11.2, z: -11.8, rxLat: 3.6, rxMed: 3.3, rFront: 4.6, rBack: 4.2 },
            { x, y: 8.2, z: -15.2, rxLat: 2.8, rxMed: 2.6, rFront: 3.3, rBack: 3.0 },
          ],
          () => ({ color: CHIP_PAL.warmOchre, mat: 'fur' }),
          { sideSign: s, capStart: true, capEnd: true }
        );
      });
      make(`leg_${side}_lower`, `leg_${side}_upper`, [x, 8, -15], [x - 5, 2, -21], [x + 5, 11, -8], ({ limb }) => {
        limb(
          [
            { x, y: 8.8, z: -15.0, rxLat: 2.7, rxMed: 2.5, rFront: 3.0, rBack: 2.8 },
            { x, y: 5.6, z: -16.2, rxLat: 2.3, rxMed: 2.2, rFront: 2.6, rBack: 2.5 },
            { x, y: 3.0, z: -14.4, rxLat: 2.2, rxMed: 2.1, rFront: 2.5, rBack: 2.4 },
          ],
          () => ({ color: CHIP_PAL.pawTan, mat: 'fur' }),
          { sideSign: s, capStart: true, capEnd: true }
        );
      });
      make(`paw_${side}`, `leg_${side}_lower`, [x, 3, -14], [x - 5, 0, -19], [x + 5, 5, -5], ({ point }) => {
        stampChipmunkPaw(point, x, -12.8, 2.6, 3.8, 4.2);
      });
    }
  }
}

export function buildVisual(ctx = {}) {
  const jawPivot = [0, 19, 19];
  const mouth = oralSculpt(
    (z) => {
      const s = CHIP_HEAD_SPEC(Math.max(13, Math.min(27, z)));
      return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
    },
    { hinge: jawPivot, lip: () => 19.4, tip: 26, baleen: false, skin: () => CHIP_PAL.noseButton, gum: CHIP_PAL.noseButton, palate: 0x734139, tongue: 0xb06660 }
  );

  const rigH = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const _lutOrigBone = rigH.bone.bind(rigH);
const _lutPrimary = (name) => {
  return 'fur';
};
const _lutHex = Object.freeze({
  0xaa6f3e: 'fur',
  0xc9965c: 'fur',
  0x2f1b0e: 'fur',
  0xf4ead3: 'fur',
  0xf4eee0: 'fur',
  0xe6cfa8: 'fur',
  0x8d5e36: 'fur',
  0xcf9a7d: 'skin_living',
  0x331f16: 'skin_living',
  0x332114: 'plaster',
  0x995824: 'timber',
  0xc47936: 'timber',
  0x3b2412: 'timber',
  0x5c3c20: 'timber',
  0x734139: 'skin_living',
  0xb06660: 'skin_living',
});
const _lutResolve = (name, rgb, p) => {
  
  return _lutHex[rgb] || p;
};
const _lutBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = _lutPrimary(_nm);
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if (!_v) continue;
        const _curSlot = _v >>> 24;
        if (!_curSlot) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _lutResolve(_nm, _rgb, _curKey || _prim);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
rigH.bone = _lutBone;
  const make = createAnatomicalSculptor(rigH);
  const softCoat = (x, y, z) => coatFlowRelief(x, y, z, 0.45, 0.2, 131);
  let sockets = EYE_SOCKETS;

  make('pelvis', 'root', [0, 18, -10], [-16, 7, -28], [16, 33, 1], ({ loft, sweep }) => {
    loft(CHIP_BODY_SPEC, -24, 0, fiveStripePattern, { relief: softCoat, maxReliefPad: 1.2 });
    sweep(
      [
        { x: 0, y: 18.0, z: -21, rx: 7.4, ry: 6.6 },
        { x: 0, y: 17.6, z: -25.5, rx: 3.6, ry: 3.2 },
      ],
      (x, y, z) => fiveStripePattern(x, y, z, 0),
      { capStart: true, capEnd: 'dome' }
    );
  });

  make('torso', 'pelvis', [0, 19, 0], [-16, 8, -7], [16, 33, 24], ({ loft, plug, point }) => {
    plug(CHIP_BODY_SPEC, 0, -1, 0.34, CHIP_PAL.bellyIvory, 2);
    loft(CHIP_BODY_SPEC, 0, 15, fiveStripePattern, { relief: softCoat, maxReliefPad: 1.2 });
    // Sculpted prized chestnut oak acorn tucked snugly against chest between forepaws
    sculptChipmunkAcorn(point, 0, 14, 17);
  });

  make('neck_0', 'torso', [0, 19, 12], [-11, 13, 8], [11, 29, 20], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 19.2, z: 11, rx: 7.8, ry: 6.8 },
        { x: 0, y: 21.2, z: 14.5, rx: 7.2, ry: 6.4 },
        { x: 0, y: 22.6, z: 17, rx: 6.8, ry: 6.0 },
      ],
      (x, y, z) => fiveStripePattern(x, y, z, (y - 19) / 6),
      { startCollar: { length: 3, bendRad: 0.34 }, endCollar: { length: 3, bendRad: 0.32 } }
    );
  });

  // Jaunty upturned dark-striped bottle-brush chipmunk tail
  make('tail_0', 'pelvis', [0, 20, -22], [-9, 13, -39], [9, 49, -14], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 19.5, z: -21, rx: 4.5, ry: 4.2 },
        { x: 0, y: 26.5, z: -30, rx: 5.2, ry: 4.8 },
        { x: 0, y: 36.5, z: -34, rx: 5.0, ry: 4.6 },
        { x: 0, y: 44.5, z: -32, rx: 3.6, ry: 3.3 },
      ],
      (x, y) => {
        if (Math.abs(x) < 1.9) return { color: CHIP_PAL.stripeEspresso, mat: 'fur' };
        if (Math.abs(x) > 3.6) return { color: CHIP_PAL.stripeCream, mat: 'fur' };
        return { color: y > 35 ? CHIP_PAL.warmOchre : CHIP_PAL.russetCoat, mat: 'fur' };
      },
      { capStart: true, capEnd: 'dome', startCollar: { length: 3, bendRad: 0.38 } }
    );
  });

  make('head', 'neck_0', CHIP_HEAD_PIVOT, [-13, 15, 10], [13, 35, 30], ({ point, clear, loft, sweep }) => {
    loft(CHIP_HEAD_SPEC, 13, 27, (x, y, z) => {
      if (z >= 26 && Math.abs(x) <= 1.5 && y >= 21 && y <= 23) return { color: CHIP_PAL.noseButton, mat: 'skin_living' };
      if (y < 19.5) return { color: CHIP_PAL.bellyIvory, mat: 'fur' };
      // Crisp chipmunk facial eye-mask stripes (cream brow & lower eye-ring, dark eye stripe)
      if (z >= 15 && z <= 24 && Math.abs(x) >= 4) {
        if (y >= 26 && y <= 27) return { color: CHIP_PAL.stripeCream, mat: 'fur' };
        if (y >= 21 && y <= 22) return { color: CHIP_PAL.stripeCream, mat: 'fur' };
        if (y >= 23 && y <= 25) return { color: CHIP_PAL.stripeEspresso, mat: 'fur' };
      }
      if (y > 26 && Math.abs(x) <= 2) return { color: CHIP_PAL.stripeEspresso, mat: 'fur' };
      return { color: CHIP_PAL.russetCoat, mat: 'fur' };
    }, { maxReliefPad: 0.9 });

    // Extra-plump acorn-stuffed chipmunk cheek pouches + cute rounded ears
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 5.8, y: 20.2, z: 18, rx: 4.0, ry: 3.4 },
          { x: s * 6.8, y: 19.8, z: 21.5, rx: 3.4, ry: 3.0 },
        ],
        () => ({ color: CHIP_PAL.cheekPuff, mat: 'fur' }),
        { capStart: true, capEnd: 'dome' }
      );
      sweep(
        [
          { x: s * 5.4, y: 27.6, z: 16, rx: 2.5, ry: 2.3 },
          { x: s * 6.2, y: 31.8, z: 15.2, rx: 1.9, ry: 1.6 },
        ],
        (_x, _y, z) => ({ color: z > 15.8 ? CHIP_PAL.earRose : CHIP_PAL.stripeEspresso, mat: 'fur' }),
        { capStart: true, capEnd: 'dome' }
      );
    }
    point(0, 22, 28, CHIP_PAL.noseButton, 'skin_living');
    point(-1, 22, 28, CHIP_PAL.noseButton, 'skin_living');
    point(1, 22, 28, CHIP_PAL.noseButton, 'skin_living');

    sockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: CHIP_HEAD_PIVOT,
      voxelSize: VOXEL_SIZE,
      eyeXAbs: CHIP_EYE.x,
      eyeY: CHIP_EYE.y,
      eyeZ: CHIP_EYE.z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'Round',
      irisHex: CHIP_PAL.irisDark,
      irisBrightHex: CHIP_PAL.irisBright,
      pupilHex: CHIP_PAL.pupil,
      scleraHex: CHIP_PAL.sclera,
      catchlightHex: CHIP_PAL.catchlight,
      eyelidHex: CHIP_PAL.eyelid,
      browHex: CHIP_PAL.brow,
      nocturnal: false,
    });
  });

  make('jaw', 'head', jawPivot, [-6, 15, 18], [6, 21, 27], ({ sweep }) => {
    sweep(
      [
        { x: 0, y: 19.2, z: 19, rx: 3.8, ry: 1.8 },
        { x: 0, y: 19.0, z: 23.5, rx: 2.8, ry: 1.4 },
        { x: 0, y: 19.2, z: 25.8, rx: 1.9, ry: 1.1 },
      ],
      () => ({ color: CHIP_PAL.bellyIvory, mat: 'fur' }),
      { capStart: true, capEnd: true }
    );
  });

  // Nimble chipmunk limbs & solid-fused clawed paws
  buildChipmunkLegs(make);

  const built = rigH.complete();
  built.speciesTaxonomy = SPECIES_TAXONOMY;
  built.expressionSpec = EXPRESSION_SPEC;
  built.eyeProfile = EYE_PROFILE;
  built.eyeSockets = EYE_SOCKETS;
  built.availableActions = AVAILABLE_ACTIONS;
  built.motionProfile = MOTION_PROFILE;
  built.motionFit = MOTION_FIT;
  return built;
}

export function build(ctx = {}) { return buildVisual(ctx); }
export function createInstance(ctx = {}) { return buildVisual(ctx); }

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '橡果花栗鼠',
  nameEn: 'Acorn Striped Chipmunk',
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
