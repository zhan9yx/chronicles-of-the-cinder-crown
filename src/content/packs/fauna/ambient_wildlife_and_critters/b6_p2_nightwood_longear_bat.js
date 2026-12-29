/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_nightwood_longear_bat.js
 * Creature V3.2 ambient wildlife module: Nightwood Long-Eared Bat (夜林棕长耳蝠, c10_amb_nightwood_longear_bat).
 * Velvety charcoal-brown furry body, oversized tall ribbed echolocation ears with inner tragus,
 * tiny sculpted nose leaf, articulated fanged screeching jaw via oralSculpt, mandatory 4-segment
 * folded leathery patagium wings (wing_{L,R}_{shoulder,inner,wrist,tip}) with finger ribs and
 * wrist thumb claws, uropatagium tail web, and delicate gripping hind claws grounded flush at y = 0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_nightwood_longear_bat';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const NIGHT_EYE_STYLE = Object.freeze({
  mode: 'luminous_iris_ring',
  ringHex: '#f5b82e',
  catchlightHex: '#fff4d2',
  maxPupilFillRatio: 0.62,
});
export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
  nightEyeStyle: NIGHT_EYE_STYLE,
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.04,
        0.008,
        0.04
      ],
      "max": [
        -0.032,
        0.024,
        0.056
      ]
    },
    "center": [
      -0.036,
      0.016,
      0.048
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "VerticalSlit",
    "irisHex": "#eab04e",
    "eyelidHex": "#3b3330",
    "nocturnal": true,
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff4d2",
      "maxPupilFillRatio": 0.62
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04,
        0.008,
        0.04
      ],
      "max": [
        0.048,
        0.024,
        0.056
      ]
    },
    "center": [
      0.044,
      0.016,
      0.048
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "VerticalSlit",
    "irisHex": "#eab04e",
    "eyelidHex": "#3b3330",
    "nocturnal": true,
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff4d2",
      "maxPupilFillRatio": 0.62
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'chiroptera_bat',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  speciesRigTarget: 'nightwood_longear_bat',
  speciesClade: 'chiroptera_bat',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#3b3330',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#3b3330' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#3b3330' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.55,
      eyeGlowHex: '#f5b82e',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'prowl',
  hearing: 'hound',
  wingLag: 0.28,
  glideRatio: 0.36,
  strideHz: 1.56,
  sway: 0.06,
  bob: 0.016,
  headBob: 0.05,
  earTwitch: 0.42,
  jawOpen: 0.48,
  tailLag: 0.28,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
});

const BAT_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.52], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.52], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.54 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.56], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.42, 0.42], ry: [-0.44, 0.44], rz: [-0.48, 0.48] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.42, 0.42], ry: [-0.44, 0.44], rz: [-0.48, 0.48] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.34], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.34 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.6, 0.6], ry: [-1.15, 1.15], rz: [-1.35, 1.35] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.6, 0.6], ry: [-1.15, 1.15], rz: [-1.35, 1.35] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.44, 0.44], ry: [-0.52, 0.52], rz: [-0.95, 0.95] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.44, 0.44], ry: [-0.52, 0.52], rz: [-0.95, 0.95] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.38, 0.38], ry: [-0.62, 0.62], rz: [-0.9, 0.9] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.38, 0.38], ry: [-0.62, 0.62], rz: [-0.9, 0.9] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.32, 0.32], ry: [-0.52, 0.52], rz: [-0.75, 0.75] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.32, 0.32], ry: [-0.52, 0.52], rz: [-0.75, 0.75] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Velvety charcoal-brown bat fur
  furHighlight: 0x675246,
  furMain: 0x4d3c33,
  furDeep: 0x352923,
  chestTaupe: 0x7a685d,
  // Leathery patagium wing membrane & dark bony finger ribs
  wingBone: 0x221b1e,
  wingMemDark: 0x2e262a,
  wingMemMid: 0x40353a,
  wingMemLight: 0x54454a,
  thumbClaw: 0xd8cbb8,
  // Tall ribbed echolocation ears & tiny nose leaf
  earOuter: 0x3b2e2a,
  earRidge: 0x5c4749,
  earInner: 0x856368,
  earTragus: 0x99747a,
  noseLeaf: 0x6b4b50,
  noseDark: 0x473035,
  // Nocturnal eyes, fangs & oral cavity
  eyeDark: 0x110f14,
  eyeGlint: 0xf4f8ff,
  fangIvory: 0xf4f0e6,
  throat: 0x351d29,
  palate: 0x92434c,
  gum: 0xb85b66,
  tongue: 0xdd7b85,
  // Delicate hind legs & hooked gripping claws
  legSkin: 0x4a3936,
  clawDark: 0x231d1f,
  clawTip: 0xc9bdae,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function fillEllipsoid({ point }, cx, cy, cz, rx, ry, rz, shadeFn) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let z = iz0; z <= iz1; z++) {
    const dz = (z - cz) / rz;
    for (let y = iy0; y <= iy1; y++) {
      const dy = (y - cy) / ry;
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = typeof shadeFn === 'function' ? shadeFn(x, y, z, dx, dy, dz) : shadeFn;
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function shadeBatFur(x, y, z, ny = 0) {
  const h = hash3(x, y, z);
  // Soft ash-taupe chest fur
  if (ny < -0.3) {
    return h > 0.55 ? PAL.chestTaupe : PAL.furHighlight;
  }
  return h > 0.72 ? PAL.furHighlight : h < 0.26 ? PAL.furDeep : PAL.furMain;
}

function buildProfiles() {
  // Compact velvety furry bat torso angled slightly upright (z = -12..10)
  const body = axialProfile([
    [-12, 11.2, 3.0, 3.0],
    [-7, 13.6, 5.6, 5.4],
    [-1, 16.4, 7.0, 6.8],
    [5, 19.8, 6.4, 6.2],
    [10, 22.8, 5.0, 4.8],
  ]);

  // Compact pug-nosed bat skull tapering into fanged screeching muzzle (z = 4..20)
  const head = axialProfile([
    [4, 22.0, 4.4, 4.4],
    [8, 24.4, 5.4, 5.2],
    [13, 24.8, 5.0, 4.8],
    [17, 24.0, 3.4, 3.6],
    [19, 23.4, 2.2, 2.4],
    [20, 23.2, 1.6, 1.8],
  ]);

  // Short uropatagium webbed tail membrane (z = -20..-9)
  const tail = axialProfile([
    [-20, 8.2, 1.4, 0.9],
    [-16, 9.4, 3.8, 1.2],
    [-12, 10.8, 4.4, 2.0],
    [-9, 12.2, 4.0, 2.6],
  ]);

  return { body, head, tail };
}

function buildBatRig(id = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated fanged screeching bat jaw via oralSculpt
  const hinge = [0, 22, 13];
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 22.4 - 0.04 * (z - 13),
    tip: 19,
    baleen: false,
    skin: (x, y, z, ny, nx) => {
      if (z >= 19 && ny > 0.1 && Math.abs(nx) < 0.7) return PAL.noseLeaf;
      return shadeBatFur(x, y, z, ny);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugNeckTorso = loftSocketPlug(body, 6, -1, 0.34, 2);
  const plugHeadNeck = loftSocketPlug(head, 9, -1, 0.36, 2);
  const plugTailTorso = loftSocketPlug(tail, -12, 1, 0.32, 2);

  const kernel = rig(id, VOXEL_SIZE, 'avian', ctx, {
    oral: { ...mouth.meta, back: 13, tip: 19 },
    limits: BAT_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const _pbrOrigBone = kernel.bone.bind(kernel);
const _pbrHexLut = new Map([
  [PAL.furHighlight, 'fur'],
  [PAL.furMain, 'fur'],
  [PAL.furDeep, 'fur'],
  [PAL.chestTaupe, 'fur'],
  [PAL.wingBone, 'fur'],
  [PAL.wingMemDark, 'fur'],
  [PAL.wingMemMid, 'fur'],
  [PAL.wingMemLight, 'fur'],
  [PAL.thumbClaw, 'plaster'],
  [PAL.fangIvory, 'plaster'],
  [PAL.earOuter, 'fur'],
  [PAL.earRidge, 'fur'],
  [PAL.earInner, 'skin_living'],
  [PAL.earTragus, 'skin_living'],
  [PAL.noseLeaf, 'skin_living'],
  [PAL.noseDark, 'skin_living'],
  [PAL.throat, 'skin_living'],
  [PAL.palate, 'skin_living'],
  [PAL.gum, 'skin_living'],
  [PAL.tongue, 'skin_living'],
  [PAL.clawDark, 'plaster'],
  [PAL.clawTip, 'plaster'],
]);
const _pbrClassify = (name, r, g, b) => {
  const rgb = (r << 16) | (g << 8) | b;
  if (_pbrHexLut.has(rgb)) return _pbrHexLut.get(rgb);
  if (name.includes('claw')) return 'plaster';
  return 'fur';
};
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'fur';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if ((_v >>> 24) !== 1) continue;
        const _r = (_v >>> 16) & 255;
        const _g = (_v >>> 8) & 255;
        const _b = _v & 255;
        const _maxC = _r > _g ? (_r > _b ? _r : _b) : (_g > _b ? _g : _b);
        const _minC = _r < _g ? (_r < _b ? _r : _b) : (_g < _b ? _g : _b);
        const _lum = (_r * 299 + _g * 587 + _b * 114) / 1000;
        const _key = _pbrClassify(_nm, _r, _g, _b, _maxC, _minC, _lum);
        if (_key !== _prim) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | (_v & 0x00ffffff);
        }
      }
    }
    return _out;
  });
};
kernel.bone = _pbrBone;
  const part = sculptor(kernel);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    kernel.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. TORSO (velvety charcoal-brown furry bat body)
  part('torso', 'root', [0, 16, 0], [-9, 8, -14], [9, 25, 10], (draw) => {
    draw.loft(body, -12, 8, shadeBatFur);
  });

  // 2. NECK_0 (plush furry ruff collar with socket plug into torso)
  part('neck_0', 'torso', [0, 20, 6], [-7, 15, plugNeckTorso.from], [7, 26, 12], (draw) => {
    plugNeckTorso.draw(draw.loft, PAL.furDeep);
    draw.loft(body, 6, 10, shadeBatFur);
  });

  // 3. HEAD (tiny sculpted nose leaf, bright nocturnal bead eyes, upper fanged screeching jaw)
  partEye('head', 'neck_0', [0, 24, 9], [-7, 18, plugHeadNeck.from], [7, 32, 22], (draw, setMat, clearMat) => {
    plugHeadNeck.draw(draw.loft, PAL.furMain);
    draw.loft(head, 8, 19, (x, y, z, ny, nx, depth) => {
      // Recessed eye sockets
      if (Math.abs(x) >= 3 && (z - 14) ** 2 + (y - 25) ** 2 <= 2) return null;
      return mouth.upper(x, y, z, ny, nx, depth);
    });

    // Solid internal throat bulkhead enclosing the jaw hinge (zero exterior bleed)
    for (let z = hinge[2] - 2; z <= 13; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = hinge[1] - 2; y <= hinge[1] + 2; y++) {
          draw.point(x, y, z, z === 13 ? mouth.meta.throat : PAL.furDeep);
        }
      }
    }
    // Vaulted internal palate roof strictly inside skull cavity (z=15..16, x=-2..2)
    for (let z = 15; z <= 16; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 22 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 18; y < roofY; y++) clearMat(x, y, z);
        draw.point(x, roofY, z, PAL.palate);
      }
    }
    // Ensure central oral aperture ray (0, 22) is unobstructed at z=17..19 when jaw opens
    for (let z = 17; z <= 19; z++) {
      clearMat(0, 22, z);
    }
    mouth.dentition(draw, true);

    // Pair of crisp tiny upper needle fangs visible when screeching
    draw.point(-2, 22, 18, PAL.fangIvory);
    draw.point(2, 22, 18, PAL.fangIvory);
    draw.point(-2, 21, 18, PAL.fangIvory);
    draw.point(2, 21, 18, PAL.fangIvory);

    // Tiny sculpted upright leaf-shaped nose on snout tip
    draw.point(0, 24, 20, PAL.noseLeaf);
    draw.point(-1, 24, 20, PAL.noseDark);
    draw.point(1, 24, 20, PAL.noseDark);
    draw.point(0, 25, 20, PAL.noseLeaf);
    draw.point(0, 26, 20, PAL.noseDark);

    // Glossy dark nocturnal bead eyes with bright glint (semantic eyelid + exposed cornea)
    for (const s of [-1, 1]) {
      for (let x = Math.min(s * 3, s * 5); x <= Math.max(s * 3, s * 5); x++) {
        for (let y = 24; y <= 27; y++) {
          for (let z = 13; z <= 16; z++) {
            clearMat(x, y, z);
            setMat(x, y, z, 0x161414, 1);
            const isCore = Math.abs(x) >= 4 && y >= 25 && y <= 26 && z >= 14 && z <= 15;
            if (isCore) {
              const col = (Math.abs(x) === 5 && y === 25 && z === 15) ? PAL.eyeGlint : (y === 26 && z === 14 ? 0x18141c : 0xeab04e);
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 27 || y === 24 || z === 13 || z === 16) {
              setMat(x, y, z, PAL.furMain, 'eyelid_skin');
            }
          }
        }
      }
    }
  });

  // 4. JAW (articulated lower fanged screeching mandible & recessed tongue trough)
  partEye('jaw', 'head', hinge, [-5, 18, hinge[2] - 2], [5, 24, 20], (draw, _setMat, clearMat) => {
    draw.rod([[-1.5, hinge[1], hinge[2], 1.4], [1.5, hinge[1], hinge[2], 1.4]], PAL.furDeep);
    draw.loft(head, hinge[2] + 1, 18, (x, y, z, ny, nx, depth) => {
      if (z <= 14 && (ny < -0.42 || Math.abs(nx) > 0.85)) return null;
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return Math.abs(x) >= 3 || z >= 18 ? PAL.furDeep : c;
    });
    // Contoured internal tongue trough strictly inside fur chin shell (z=15..16)
    for (let z = 15; z <= 16; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 22 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 24; y++) clearMat(x, y, z);
        draw.point(x, floorY, z, PAL.tongue);
        for (let y = 18; y < floorY; y++) draw.point(x, y, z, PAL.furDeep);
      }
      // Solid outer fur chin sides enclosing tongue
      for (let y = 19; y <= 22; y++) {
        draw.point(-3, y, z, PAL.furDeep);
        draw.point(3, y, z, PAL.furDeep);
      }
    }
    // Solid front fur chin cap at z=17..18 (zero pink exterior bleed)
    for (let z = 17; z <= 18; z++) {
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 19, z, PAL.furDeep);
        draw.point(x, 20, z, PAL.furDeep);
        draw.point(x, 21, z, PAL.furMain);
      }
    }
    mouth.dentition(draw, false);
    // Tiny lower canine tips
    draw.point(-1, 22, 17, PAL.fangIvory);
    draw.point(1, 22, 17, PAL.fangIvory);
  });

  // 5-6. OVERSIZED TALL RIBBED ECHOLOCATION EARS (ear_L, ear_R) nearly as long as torso
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const x0 = s < 0 ? -11 : 2;
    const x1 = s < 0 ? -2 : 11;
    part(name, 'head', [s * 3, 28, 11], [x0, 26, 6], [x1, 46, 15], (draw) => {
      for (let dy = 0; dy <= 16; dy++) {
        const t = dy / 16;
        const y = 28 + dy;
        const cx = s * (3.2 + t * 4.4);
        const cz = 11.4 - t * 2.2;
        const halfW = Math.max(1, Math.round(2.6 * (1 - t * 0.55)));
        const isAcousticRib = dy % 3 === 0 && dy >= 2 && dy <= 13;
        for (let ix = -halfW; ix <= halfW; ix++) {
          const x = Math.round(cx) + ix;
          const zBack = Math.round(cz) - 1;
          const zFront = Math.round(cz);
          const isRim = Math.abs(ix) === halfW || dy === 16;
          draw.point(x, y, zBack, PAL.earOuter);
          if (isRim) {
            draw.point(x, y, zFront, PAL.earOuter);
          } else {
            draw.point(x, y, zFront, isAcousticRib ? PAL.earRidge : PAL.earInner);
          }
        }
        // Slender inner tragus flap inside lower half of ear
        if (dy >= 1 && dy <= 7) {
          draw.point(Math.round(cx - s * 0.5), y, Math.round(cz) + 1, PAL.earTragus);
        }
      }
    });
  }

  // 7-14. MANDATORY 4-SEGMENT FOLDED LEATHERY PATAGIUM WINGS (wing_{L,R}_shoulder -> inner -> wrist -> tip)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Segment 1: wing_{L,R}_shoulder (furry upper arm bone + proximal patagium fold)
    const [sx0, sx1] = xPad(4, 12);
    part(`wing_${side}_shoulder`, 'torso', [s * 6, 19, 3], [sx0, 12, -4], [sx1, 24, 8], (draw) => {
      draw.rod(
        [
          [s * 5.8, 19.0, 3.0, 2.0],
          [s * 9.2, 20.6, 1.5, 1.6],
        ],
        PAL.furDeep,
      );
      // Proximal leathery membrane sheet hanging beneath upper arm
      for (let z = -3; z <= 3; z++) {
        for (let y = 13; y <= 19; y++) {
          const x = Math.round(s * (7.5 + (y - 13) * 0.3));
          draw.point(x, y, z, y <= 14 ? PAL.wingBone : PAL.wingMemDark);
        }
      }
    });

    // Segment 2: wing_{L,R}_inner (forearm leading edge + broad scalloped patagium web)
    const [ix0, ix1] = xPad(6, 15);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 9, 21, 1], [ix0, 8, -9], [ix1, 26, 6], (draw) => {
      // Forearm leading-edge spar rising to wrist apex
      draw.rod(
        [
          [s * 9.2, 20.6, 1.5, 1.4],
          [s * 12.2, 24.4, -2.5, 1.3],
        ],
        PAL.wingBone,
      );
      // Leathery patagium sheet draped cleanly beneath forearm with scalloped bottom edge
      for (let z = -8; z <= 3; z++) {
        const t = (3 - z) / 11;
        const yTop = Math.round(21.0 + t * 3.0);
        const scallop = Math.round(Math.sin(t * Math.PI * 2) * 1.4);
        const yBot = Math.round(11.0 + scallop);
        const xCenter = s * (9.4 + t * 2.8);
        for (let y = yBot; y <= yTop; y++) {
          const x = Math.round(xCenter);
          const col = y === yBot ? PAL.wingBone : (y + z) % 4 === 0 ? PAL.wingMemLight : PAL.wingMemMid;
          draw.point(x, y, z, col);
          draw.point(x - s, y, z, PAL.wingMemDark);
        }
      }
    });

    // Segment 3: wing_{L,R}_wrist (carpal joint, hooked thumb claw & radiating finger-bone ribs)
    const [wx0, wx1] = xPad(7, 16);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 12, 24, -2], [wx0, 7, -16], [wx1, 28, 1], (draw) => {
      fillEllipsoid(draw, s * 12.2, 24.4, -2.5, 1.5, 1.6, 1.6, PAL.wingBone);
      // Signature hooked bat thumb claw atop the wrist joint
      draw.point(s * 12, 26, -2, PAL.thumbClaw);
      draw.point(s * 12, 27, -1, PAL.thumbClaw);
      draw.point(s * 12, 26, 0, PAL.thumbClaw);

      // Swept metacarpal leading edge & ribbed patagium membrane
      for (let z = -15; z <= -3; z++) {
        const t = (-3 - z) / 12;
        const yTop = Math.round(24.2 - t * 4.6);
        const scallop = Math.round(Math.sin(t * Math.PI) * 1.6);
        const yBot = Math.round(10.5 - t * 1.5 + scallop);
        const xCenter = s * (12.2 - t * 1.2);
        const isFingerRib = z === -8 || z === -13;
        for (let y = yBot; y <= yTop; y++) {
          const x = Math.round(xCenter);
          const col =
            y === yTop || y === yBot || isFingerRib
              ? PAL.wingBone
              : hash3(x, y, z) > 0.65
                ? PAL.wingMemLight
                : PAL.wingMemMid;
          draw.point(x, y, z, col);
          draw.point(x - s, y, z, PAL.wingMemDark);
        }
      }
    });

    // Segment 4: wing_{L,R}_tip (tapered outer finger pinion & scalloped bat-wing tip)
    const [tx0, tx1] = xPad(4, 14);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 11, 20, -14], [tx0, 7, -24], [tx1, 22, -12], (draw) => {
      fillEllipsoid(draw, s * 11.0, 19.8, -14.2, 1.3, 1.5, 1.4, PAL.wingBone);
      for (let z = -23; z <= -14; z++) {
        const t = (-14 - z) / 9;
        const yTop = Math.round(19.8 - t * 6.2);
        const yBot = Math.round(10.2 + t * 2.2);
        const xCenter = s * (11.0 - t * 4.8);
        for (let y = yBot; y <= yTop; y++) {
          const x = Math.round(xCenter);
          const col = y === yTop || y === yBot || t > 0.72 ? PAL.wingBone : PAL.wingMemDark;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 15. SHORT UROPATAGIUM WEBBED TAIL (tail_0)
  part('tail_0', 'torso', [0, 11, -12], [-6, 6, -22], [6, 15, plugTailTorso.to + 1], (draw) => {
    plugTailTorso.draw(draw.loft, PAL.furDeep);
    draw.loft(tail, -20, -12, (x, y, z) => {
      if (Math.abs(x) === 0) return PAL.wingBone;
      return hash3(x, y, z) > 0.6 ? PAL.wingMemMid : PAL.wingMemDark;
    });
  });

  // 16-21. DELICATE GRIPPING HIND LEGS & HOOKED CLAWS (grounded flush at y = 0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLeg = s * 3.6;
    const zLeg = -5.0;
    const cx = Math.round(xLeg);
    const cz = Math.round(zLeg);

    part(
      `leg_${side}_upper`,
      'torso',
      [xLeg, 10, zLeg],
      [cx - 3, 5, cz - 3],
      [cx + 3, 13, cz + 3],
      (draw) => {
        draw.rod(
          [
            [xLeg, 10.4, zLeg, 1.6],
            [xLeg, 6.2, zLeg - 0.4, 1.2],
          ],
          (x, y) => (y >= 8.5 ? PAL.furDeep : PAL.legSkin),
        );
      },
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [xLeg, 6, zLeg - 0.4],
      [cx - 3, 2, cz - 3],
      [cx + 3, 8, cz + 3],
      (draw) => {
        draw.rod(
          [
            [xLeg, 6.6, zLeg - 0.4, 1.15],
            [xLeg, 2.4, zLeg + 0.2, 1.1],
          ],
          PAL.legSkin,
        );
      },
    );

    // Delicate 5-clawed gripping bat foot flush at y = 0
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [cx, 2, cz],
      [cx - 4, 0, cz - 3],
      [cx + 4, 4, cz + 5],
      (draw) => {
        for (let y = 0; y <= 2; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              draw.point(cx + dx, y, cz + dz, PAL.legSkin);
            }
          }
        }
        // Delicate fanned hooked gripping claws flush at y = 0
        for (const dx of [-2, -1, 0, 1, 2]) {
          const zExt = Math.abs(dx) === 2 ? 2 : 3;
          draw.point(cx + dx, 0, cz + zExt - 1, PAL.legSkin);
          draw.point(cx + dx, 1, cz + zExt - 1, PAL.clawDark);
          draw.point(cx + dx, 0, cz + zExt, PAL.clawTip);
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return wrapBatWalkGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyBatWalkGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.2 : 1.0;
  const phi = t * Math.PI * 2 * MOTION_PROFILE.strideHz * speed + 4.65;
  const flap = Math.sin(phi);
  const u = 0.5 + 0.5 * flap;
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.position.y = torso.pivotLocal.y + (0.012 + 0.064 * u) * amp;
    torso.rotation.x = (0.20 * (1 - u) - 0.16 * u) * amp;
    torso.rotation.z = 0.10 * Math.cos(phi) * amp;
  }
  const head = touch('head');
  if (head) head.rotation.x = (-0.10 * (1 - u) + 0.12 * u) * amp;
  const tail = touch('tail_0');
  if (tail) tail.rotation.x = 0.28 * flap * amp;
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const ws = touch(`wing_${side}_shoulder`);
    const wi = touch(`wing_${side}_inner`);
    const ww = touch(`wing_${side}_wrist`);
    const wt = touch(`wing_${side}_tip`);
    if (ws) {
      ws.rotation.x = 0.24 * flap * amp;
      ws.rotation.y = -s * (0.36 + 0.62 * (1 - u)) * amp;
      ws.rotation.z = s * (-0.32 + 1.08 * u) * amp;
    }
    if (wi) wi.rotation.z = s * (0.12 + 0.52 * flap) * amp;
    if (ww) {
      ww.rotation.y = -s * 0.34 * u * amp;
      ww.rotation.z = s * (-0.28 + 0.44 * flap) * amp;
    }
    if (wt) wt.rotation.z = s * (0.22 * flap) * amp;
    const ear = touch(`ear_${side}`);
    if (ear) {
      ear.rotation.x = -0.18 * u * amp;
      ear.rotation.z = s * (0.18 + 0.20 * flap) * amp;
    }
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = (-0.42 * u + s * 0.24 * flap) * amp;
    if (lo) lo.rotation.x = 0.52 * u * amp;
    if (ft) ft.rotation.x = -0.22 * u * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapBatWalkGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateBat(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyBatWalkGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindBatMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateBat(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyBatWalkGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

export function buildVisual(ctx = {}) {
  const handle = buildBatRig(ASSET_ID, ctx);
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

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const BAT_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '夜林棕长耳蝠',
  nameEn: 'Night-Forest Brown Long-Eared Bat',
  rigCategory: 'avian',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildBatRig(ASSET_ID, {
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

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '夜林棕长耳蝠',
  nameEn: 'Night-Forest Brown Long-Eared Bat',
  lore: '白昼收拢皮革翼膜栖息在古树洞裂隙边的棕毛小蝠，一对具声学横纹的长耳几与身躯等长，鼻叶精巧、尖牙鸣叫，黄昏悬停于林冠捕食夜蛾。',
  category: 'fauna',
  subCategory: 'alpine_arid_nocturnal',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.26, h: 0.37, d: 0.37 }),
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'alpine_arid_nocturnal', 'longear_bat', 'bat', 'nocturnal', 'winged']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 114,
    maxPrimitives: 168,
    sharedMaterialKeys: Object.freeze(['fur', 'plaster', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'nightwood_longear_bat',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: BAT_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
