import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0085,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#544234",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#f0b848",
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
        -0.0425,
        -0.0085,
        0.0255
      ],
      "max": [
        -0.0255,
        0.034,
        0.068
      ]
    },
    "center": [
      -0.034,
      0.01275,
      0.04675
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0b848",
    "eyelidHex": 14267266,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0b848",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.034,
        -0.0085,
        0.0255
      ],
      "max": [
        0.051,
        0.034,
        0.068
      ]
    },
    "center": [
      0.0425,
      0.01275,
      0.04675
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0b848",
    "eyelidHex": 14267266,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0b848",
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


export const ASSET_ID = 'c10_amb_dune_fennec_fox';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0085;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_pounce',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.12, moodTint: 'warm_amber' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0425, -0.0085, 0.0255]),
      max: Object.freeze([-0.0255, 0.034, 0.068]),
    }),
    center: Object.freeze([-0.034, 0.01275, 0.04675]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0085,
    pupilShape: 'HorizontalRect',
    irisHex: 0x1d1614,
    eyelidHex: 0xd9b382,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.034, -0.0085, 0.0255]),
      max: Object.freeze([0.051, 0.034, 0.068]),
    }),
    center: Object.freeze([0.0425, 0.01275, 0.04675]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0085,
    pupilShape: 'HorizontalRect',
    irisHex: 0x1d1614,
    eyelidHex: 0xd9b382,
    nocturnal: true,
  }),
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 2.25,
  breathHz: 0.48,
  breath: 0.015,
  sway: 0.062,
  lateral: 0.028,
  counter: 0.050,
  tailLag: 0.66,
  curiosity: 0.25,
  windup: 0.26,
  strike: 0.15,
  recovery: 0.44,
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['pack_howl', 'play_bow', 'paw_lick_groom', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  eyeSockets: EYE_SOCKETS,
});

function makePalette() {
  return {
    sandBuff: paint('fur', 0xe6cda3),
    sandWarm: paint('fur', 0xdab886),
    creamBelly: paint('fur', 0xf6ebd6),
    earPeach: paint('fur', 0xf0b59c),
    tailTipDark: paint('fur', 0x3b2d24),
    eyeDark: paint('glaze', 0x1b1512),
    noseDark: paint('ashlar', 0x261d1a),
    pawCream: paint('fur', 0xf2e4c9),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0x8f3e4b,
    oralTongueHex: 0xd97585,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-20, 20.0, 4.8, 4.8],
    [-12, 22.0, 6.8, 6.6],
    [-2, 21.0, 6.2, 6.2],
    [8, 21.5, 7.0, 6.8],
    [15, 22.5, 6.0, 6.0],
    [20, 26.0, 4.8, 4.8],
    [25, 28.5, 5.4, 5.2],
    [29, 27.8, 4.8, 4.6],
    [33, 26.2, 3.2, 3.2],
    [36, 25.5, 2.2, 2.2],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x++) {
    for (let y = sy; y <= ey; y++) {
      for (let z = sz; z <= ez; z++) {
        point(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.30, 0.34], ry: [-0.30, 0.30], rz: [-0.20, 0.20] }),
    torso: jointLimits('torso', false, { rx: [-0.30, 0.34], ry: [-0.32, 0.32], rz: [-0.20, 0.20] }),
    neck: jointLimits('neck', false, { rx: [-0.50, 0.95], ry: [-0.58, 0.58], rz: [-0.30, 0.30] }),
    head: jointLimits('head', false, { rx: [-0.45, 0.72], ry: [-0.60, 0.60], rz: [-0.34, 0.34] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.48], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.60, 0.70], ry: [-0.65, 0.65], rz: [-0.30, 0.30] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.60, 0.60], ry: [-0.65, 0.65], rz: [-0.30, 0.30] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.60, 0.60], ry: [-0.65, 0.65], rz: [-0.30, 0.30] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.90, 0.90], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.15], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.90, 0.90], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.15], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.90, 0.90], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.00, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.90, 0.90], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.00, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'canid',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'ear_crown', bone: 'head', at: [0, 14 * vs, -1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout', bone: 'head', at: [0, -3 * vs, 11 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyFennecMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Bushy dark-tipped tail balance & wag
  const tail = ['tail_0', 'tail_1', 'tail_2'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 3.2 - i * 0.6;
    if (a === 'sleep') {
      j.rotation.y += 0.34;
      j.rotation.x -= 0.12;
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x += 0.16 + 0.10 * Math.sin(ph * 1.5);
      j.rotation.y += 0.16 * Math.cos(ph);
    } else {
      j.rotation.y += 0.24 * Math.sin(ph);
      j.rotation.x += 0.08 * Math.cos(ph * 0.8);
    }
  }

  // Graze lowers delicate snout toward sand to listen & forage for desert beetles
  if (a === 'graze') {
    const sniff = Math.sin(t * 4.5);
    if (n.neck) n.neck.rotation.x += 0.66 + 0.08 * sniff;
    if (n.head) n.head.rotation.x += 0.34 - 0.05 * sniff;
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.08 * Math.abs(sniff);
  } else if (a === 'special' || a === 'prowl') {
    // Alert desert ear-listening head tilt
    if (n.head) {
      n.head.rotation.z += 0.24 * Math.sin(t * 2.4);
      n.head.rotation.y += 0.22 * Math.cos(t * 1.8);
    }
  } else if (a === 'attack_bite' || a === 'attack' || a === 'roar') {
    const snap = Math.max(0, Math.sin(t * 6.5));
    if (n.jaw) n.jaw.rotation.x += 0.36 * snap;
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.42;
    if (n.head) n.head.rotation.x += 0.24;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const vs = VOXEL_SIZE;
  const r = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const sand = 0xe3c699;
  const sandLight = 0xf2dfbe;
  const sandDeep = 0xb89668;
  const cream = 0xfcf5e8;
  const tipBlack = 0x26201b;
  const earPink = 0xe8b5a0;
  const pawPad = 0x3b2f26;

  const fennecProf = anatomicalProfile([
    { z: -22, cy: 25, rx: 4.5, ryTop: 5.5, ryBot: 5.8, ...ANATOMY_STATIONS.muscular_croup },
    { z: -14, cy: 26, rx: 8.6, ryTop: 8.8, ryBot: 9.8, ...ANATOMY_STATIONS.muscular_croup },
    { z: -4, cy: 25, rx: 9.2, ryTop: 9.0, ryBot: 10.6, ...ANATOMY_STATIONS.tucked_flank },
    { z: 6, cy: 25, rx: 9.5, ryTop: 9.6, ryBot: 11.2, ...ANATOMY_STATIONS.deep_ribcage },
    { z: 14, cy: 26, rx: 8.6, ryTop: 10.0, ryBot: 10.2, ...ANATOMY_STATIONS.withers_crest },
    { z: 20, cy: 26, rx: 5.8, ryTop: 7.0, ryBot: 7.6, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const fennecShade = (x, y, z, vNorm) => {
    if (vNorm < -0.40) return { color: cream, mat: 'fur' };
    const f = coatFlowRelief(x, y, z, 0.42, 0.14, 127);
    if (f > 0.24) return { color: sandLight, mat: 'fur' };
    if (f < -0.24) return { color: sandDeep, mat: 'fur' };
    return { color: sand, mat: 'fur' };
  };

  const bone = createAnatomicalSculptor(r);
  const HEAD_PIVOT = [0, 34, 22];

  bone('torso', 'root', [0, 25, 0], [-14, 12, -28], [14, 42, 26], ({ loft }) => {
    loft(fennecProf, -22, 20, fennecShade, { capStart: true, capEnd: true });
  });

  bone('neck_0', 'torso', [0, 27, 16], [-9, 20, 10], [9, 40, 26], ({ sweep }) => {
    sweep([
      { x: 0, y: 27, z: 14, rx: 6.4, ryTop: 6.8, ryBot: 6.6 },
      { x: 0, y: 31, z: 18, rx: 5.6, ryTop: 6.0, ryBot: 5.8 },
      { x: 0, y: 34, z: 22, rx: 5.4, ryTop: 5.6, ryBot: 5.4 },
    ], (x, y, z, vNorm) => ({ color: vNorm < -0.35 ? cream : sand, mat: 'fur' }), { capStart: true, capEnd: true });
  });

  // Cute broad fennec head with forward-facing recessed Option B eyes
  const builtSockets = [];
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 26, 17], [10, 44, 38], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 34, z: 21, rx: 6.8, ryTop: 6.6, ryBot: 6.2 },
      { x: 0, y: 34, z: 26, rx: 6.9, ryTop: 6.6, ryBot: 6.2 },
      { x: 0, y: 32, z: 31, rx: 3.8, ryTop: 3.5, ryBot: 3.0 },
      { x: 0, y: 31, z: 35, rx: 2.2, ryTop: 2.1, ryBot: 1.8 },
    ], (x, y, z, vNorm) => {
      if (z >= 34) return { color: tipBlack, mat: 'hide' };
      if (vNorm < -0.30 || (z >= 26 && Math.abs(x) >= 3 && y < 34)) return { color: cream, mat: 'fur' };
      return { color: sand, mat: 'fur' };
    }, { capStart: true, capEnd: 'dome' });

    // Forward-facing carved recessed Option B predator eyes (eye_cornea ID 30 + eyelid_skin ID 31)
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const ex = s * 4;
      const ey = 35;
      const ez = 30;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          clear(ex + dx, ey + dy, ez + 1);
          clear(ex + dx, ey + dy, ez);
        }
      }
      // Eyelid rim (ID 31)
      for (let dx = -1; dx <= 1; dx++) {
        point(ex + dx, ey + 1, ez, sandDeep, 'eyelid_skin');
        point(ex + dx, ey - 1, ez, sandDeep, 'eyelid_skin');
      }
      point(ex + s, ey, ez, sandDeep, 'eyelid_skin');
      // Cornea (ID 30): bright warm amber iris + catchlight seated visibly in socket
      point(ex - s, ey, ez, 0xc27e35, 'eye_cornea');
      point(ex, ey, ez, 0x120d0a, 'eye_cornea');
      point(ex, ey + 1, ez, 0xffffff, 'eye_cornea');
      point(ex - s, ey - 1, ez, 0xe09a44, 'eye_cornea');
      point(ex, ey - 1, ez, 0xb8732a, 'eye_cornea');
      builtSockets.push({
        side, bone: 'head',
        center: [+(ex * vs).toFixed(4), +((ey - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        facing: [0, 0, 1],
        bounds: {
          min: [+((ex - 1) * vs).toFixed(4), +((ey - 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - 1 - HEAD_PIVOT[2]) * vs).toFixed(4)],
          max: [+((ex + 1) * vs).toFixed(4), +((ey + 1 - HEAD_PIVOT[1]) * vs).toFixed(4), +((ez - HEAD_PIVOT[2]) * vs).toFixed(4)],
        },
        voxelSize: vs, pupilShape: 'VerticalSlit', irisHex: '#9e6328', eyelidHex: '#b89668', nocturnal: true,
      });
    }
  });

  bone('jaw', 'head', [0, 31, 26], [-4, 27, 24], [4, 33, 35], ({ sweep }) => {
    sweep([
      { x: 0, y: 31.2, z: 25, rx: 3.4, ryTop: 1.5, ryBot: 1.7 },
      { x: 0, y: 30.4, z: 30, rx: 2.3, ryTop: 1.1, ryBot: 1.3 },
      { x: 0, y: 29.8, z: 34, rx: 1.6, ryTop: 0.9, ryBot: 1.0 },
    ], (x, y, z) => ({ color: z >= 33 ? tipBlack : cream, mat: z >= 33 ? 'hide' : 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // SIGNATURE OVERSIZED FENNEC EARS!
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 4.5, 39, 22], [s < 0 ? -18 : 2, 37, 16], [s < 0 ? -2 : 18, 62, 28], ({ sweep }) => {
      sweep([
        { x: s * 4.5, y: 38, z: 22, rx: 2.8, ryTop: 2.6, ryBot: 2.6 },
        { x: s * 8.2, y: 45, z: 21.5, rx: 3.4, ryTop: 2.8, ryBot: 2.2 },
        { x: s * 11.4, y: 52, z: 21.0, rx: 2.8, ryTop: 2.2, ryBot: 1.8 },
        { x: s * 13.0, y: 58, z: 20.5, rx: 1.3, ryTop: 1.2, ryBot: 1.1 },
      ], (x, y, z) => ({ color: z > 21.6 ? (Math.abs(x) < 11 ? earPink : cream) : (y > 54 ? sandDeep : sand), mat: 'fur' }), { capStart: true, capEnd: 'dome' });
    });
  }

  // Big bushy black-tipped fennec tail
  bone('tail_0', 'torso', [0, 26, -21], [-8, 16, -48], [8, 34, -18], ({ sweep }) => {
    sweep([
      { x: 0, y: 26, z: -20, rx: 3.4, ryTop: 3.4, ryBot: 3.4 },
      { x: 0, y: 23, z: -28, rx: 5.0, ryTop: 4.8, ryBot: 4.8 },
      { x: 0, y: 20, z: -36, rx: 5.4, ryTop: 5.0, ryBot: 5.0 },
      { x: 0, y: 18, z: -44, rx: 2.8, ryTop: 2.6, ryBot: 2.6 },
    ], (x, y, z) => ({ color: z <= -38 ? tipBlack : (z >= -24 ? sandDeep : sandLight), mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // 4 Digitigrade fox legs (>= 5v, rounded sandy paws flush at y=0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 5.6;
    const hx = s * 5.8;
    bone(`leg_F${side}_upper`, 'torso', [fx, 21, 13], [fx - 7, 10, 6], [fx + 7, 30, 20], ({ limb }) => {
      limb([
        { x: fx, y: 26, z: 12, rxLat: 3.6, rxMed: 3.6, rFront: 4.4, rBack: 4.2 },
        { x: fx, y: 18, z: 13, rxLat: 3.1, rxMed: 3.1, rFront: 3.5, rBack: 3.6 },
        { x: fx, y: 11, z: 13, rxLat: 2.8, rxMed: 2.8, rFront: 3.0, rBack: 3.1 },
      ], (x, y, z, vNorm) => fennecShade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 11, 13], [fx - 6, 4, 7], [fx + 6, 14, 19], ({ limb }) => {
      limb([
        { x: fx, y: 12, z: 13, rxLat: 2.8, rxMed: 2.8, rFront: 3.0, rBack: 3.1 },
        { x: fx, y: 8, z: 13, rxLat: 2.7, rxMed: 2.7, rFront: 2.8, rBack: 2.9 },
        { x: fx, y: 4, z: 13.5, rxLat: 2.8, rxMed: 2.8, rFront: 2.8, rBack: 3.0 },
      ], () => ({ color: sandLight, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_F${side}_paw`, `leg_F${side}_lower`, [fx, 4, 13.5], [fx - 6, 0, 8], [fx + 6, 6, 20], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 10 + z * z / 17 <= 1) {
            for (let y = 0; y <= 4; y++) {
              point(fx + x, y, 14 + z, y === 0 ? pawPad : cream, y === 0 ? 'hide' : 'fur');
            }
          }
        }
      }
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 22, -13], [hx - 8, 10, -24], [hx + 8, 32, -5], ({ limb }) => {
      limb([
        { x: hx, y: 27, z: -12, rxLat: 4.2, rxMed: 4.2, rFront: 5.4, rBack: 5.2 },
        { x: hx, y: 18, z: -15, rxLat: 3.4, rxMed: 3.4, rFront: 4.2, rBack: 4.4 },
        { x: hx, y: 11, z: -16, rxLat: 2.8, rxMed: 2.8, rFront: 3.1, rBack: 3.2 },
      ], (x, y, z, vNorm) => fennecShade(x, y, z, vNorm), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 11, -16], [hx - 6, 4, -22], [hx + 6, 14, -10], ({ limb }) => {
      limb([
        { x: hx, y: 12, z: -16, rxLat: 2.8, rxMed: 2.8, rFront: 3.0, rBack: 3.2 },
        { x: hx, y: 8, z: -15.2, rxLat: 2.7, rxMed: 2.7, rFront: 2.8, rBack: 2.9 },
        { x: hx, y: 4, z: -14.5, rxLat: 2.8, rxMed: 2.8, rFront: 2.8, rBack: 3.0 },
      ], () => ({ color: sandLight, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`leg_B${side}_paw`, `leg_B${side}_lower`, [hx, 4, -14.5], [hx - 6, 0, -20], [hx + 6, 6, -8], ({ point }) => {
      for (let x = -3; x <= 3; x++) {
        for (let z = -3; z <= 4; z++) {
          if (x * x / 10 + z * z / 17 <= 1) {
            for (let y = 0; y <= 4; y++) {
              point(hx + x, y, -14 + z, y === 0 ? pawPad : cream, y === 0 ? 'hide' : 'fur');
            }
          }
        }
      }
    });
  }

  const handle = r.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w8aAttachContracts(handle);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '沙丘耳廓小狐',
  nameEn: 'Sand-Dune Large-Eared Fennec Fox',
  category: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  ecologicalGroup: 'alpine_arid_nocturnal',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '白昼隐居沙丘背阴洞穴的浅沙色迷你小狐，一对宽大耳廓既能散热又能辨听沙层下蜥蜴与甲虫的细微爬动。',
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'alpine_arid_nocturnal', 'fennec_fox', 'desert_canid']),
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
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
