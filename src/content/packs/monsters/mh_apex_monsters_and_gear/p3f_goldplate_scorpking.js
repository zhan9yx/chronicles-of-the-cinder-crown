import { rig } from '../../../../core/VoxelV3RigKernel.js';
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
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#ffbe44",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "pairIndex": 0,
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.24,
        0.06,
        0.24
      ],
      "max": [
        -0.18,
        0.15,
        0.33
      ]
    },
    "center": [
      -0.21,
      0.105,
      0.285
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "Compound",
    "irisHex": "#f59e0b",
    "eyelidHex": "#ebb028",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "pairIndex": 0,
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.21,
        0.06,
        0.24
      ],
      "max": [
        0.27,
        0.15,
        0.33
      ]
    },
    "center": [
      0.24,
      0.105,
      0.285
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "Compound",
    "irisHex": "#f59e0b",
    "eyelidHex": "#ebb028",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "pairIndex": 1,
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.12,
        0.18,
        0.15
      ],
      "max": [
        -0.03,
        0.27,
        0.24
      ]
    },
    "center": [
      -0.075,
      0.225,
      0.195
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.03,
    "pupilShape": "Compound",
    "irisHex": "#f59e0b",
    "eyelidHex": "#ebb028",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "pairIndex": 1,
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.06,
        0.18,
        0.15
      ],
      "max": [
        0.15,
        0.27,
        0.24
      ]
    },
    "center": [
      0.105,
      0.225,
      0.195
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.03,
    "pupilShape": "Compound",
    "irisHex": "#f59e0b",
    "eyelidHex": "#ebb028",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f59e0b",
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


export const ASSET_ID = 'c7_apex_goldplate_scorpking';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
export const VOXEL_SIZE = 0.030;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_stomp',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: 0.60,
  moodTint: Object.freeze([0.96, 0.56, 0.12]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.24, 0.06, 0.24], max: [-0.18, 0.15, 0.33] }, center: [-0.21, 0.105, 0.285], facing: [-1, 0, 0], voxelSize: 0.03, pupilShape: 'Compound', irisHex: '#f59e0b', eyelidHex: '#ebb028', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.21, 0.06, 0.24], max: [0.27, 0.15, 0.33] }, center: [0.24, 0.105, 0.285], facing: [1, 0, 0], voxelSize: 0.03, pupilShape: 'Compound', irisHex: '#f59e0b', eyelidHex: '#ebb028', nocturnal: true },
  { side: 'L', bone: 'head', bounds: { min: [-0.12, 0.18, 0.15], max: [-0.03, 0.27, 0.24] }, center: [-0.075, 0.225, 0.195], facing: [0, 0, 1], voxelSize: 0.03, pupilShape: 'Compound', irisHex: '#f59e0b', eyelidHex: '#ebb028', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.06, 0.18, 0.15], max: [0.15, 0.27, 0.24] }, center: [0.105, 0.225, 0.195], facing: [0, 0, 1], voxelSize: 0.03, pupilShape: 'Compound', irisHex: '#f59e0b', eyelidHex: '#ebb028', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Instinct';
export const ATTACK_STYLE = 'tail_whip';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.48,
  breathHz: 0.32,
  breath: 0.012,
  sway: 0.055,
  lateral: 0.024,
  counter: 0.04,
  tailLag: 0.58,
  curiosity: 0.11,
  windup: 0.38,
  strike: 0.2,
  recovery: 0.62,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
});

function makePalette() {
  const goldBase = paint('metal', 0xebb028);
  const goldScale = paint('scale', 0xc27816);
  const goldPlate = (x, y, z) => ((((x + y + z) & 3) === 0) ? goldScale(x, y, z) : goldBase(x, y, z));
  return {
    goldPlate,
    goldTrim: paint('metal', 0xf6cd52),
    darkChitin: paint('ashlar', 0x4f2a10),
    bronzeJoint: paint('scale', 0x8f4e14),
    sandDust: paint('ashlar', 0xa67438),
    venomAmber: paint('glaze', 0xff451a),
    venomCore: paint('glaze', 0xff9a2e),
    mandibleTip: paint('metal', 0x2b180b),
    oralGumHex: 0x6b281c,
    oralPalateHex: 0x4a1a12,
    oralTongueHex: 0xb84a22,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-24, 20.0, 6.2, 4.2],
    [-16, 21.0, 12.2, 7.0],
    [-6, 22.0, 15.2, 8.6],
    [4, 22.4, 16.0, 9.0],
    [14, 22.0, 14.0, 8.0],
    [22, 21.0, 10.2, 6.2],
    [28, 20.0, 5.8, 4.2],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, mat) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x++) {
    for (let y = sy; y <= ey; y++) {
      for (let z = sz; z <= ez; z++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        if (mat !== undefined) point(x, y, z, c, mat);
        else point(x, y, z, c);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
    torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.30, 0.30], rz: [-0.18, 0.18] }),
    head: jointLimits('head', false, { rx: [-0.28, 0.32], ry: [-0.34, 0.34], rz: [-0.20, 0.20] }),
    jaw: jointLimits('jaw', false, { rx: [-0.08, 0.56], ry: [-0.12, 0.12], rz: [-0.08, 0.08] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.55, 0.55], ry: [-0.50, 0.50], rz: [-0.25, 0.25] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.65, 0.65], ry: [-0.45, 0.45], rz: [-0.25, 0.25] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.70, 0.70], ry: [-0.45, 0.45], rz: [-0.25, 0.25] }),
    stinger: jointLimits('stinger', false, { rx: [-0.85, 0.85], ry: [-0.40, 0.40], rz: [-0.25, 0.25] }),
    arm_L: jointLimits('arm_L', false, { rx: [-0.70, 0.65], ry: [-0.65, 0.75], rz: [-0.55, 0.55] }),
    arm_R: jointLimits('arm_R', false, { rx: [-0.70, 0.65], ry: [-0.75, 0.65], rz: [-0.55, 0.55] }),
    leg_1_L_upper: jointLimits('leg_1_L_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.50, 0.50] }),
    leg_1_L_lower: jointLimits('leg_1_L_lower', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.60, 0.60] }),
    leg_1_R_upper: jointLimits('leg_1_R_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.50, 0.50] }),
    leg_1_R_lower: jointLimits('leg_1_R_lower', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.60, 0.60] }),
    leg_2_L_upper: jointLimits('leg_2_L_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.50, 0.50] }),
    leg_2_R_upper: jointLimits('leg_2_R_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.50, 0.50] }),
    leg_3_L_upper: jointLimits('leg_3_L_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.50, 0.50] }),
    leg_3_R_upper: jointLimits('leg_3_R_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.50, 0.50] }),
    leg_4_L_upper: jointLimits('leg_4_L_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.50, 0.50] }),
    leg_4_L_lower: jointLimits('leg_4_L_lower', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.60, 0.60] }),
    leg_4_R_upper: jointLimits('leg_4_R_upper', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.50, 0.50] }),
    leg_4_R_lower: jointLimits('leg_4_R_lower', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.60, 0.60] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'heavy',
    contacts: [
      { id: 'FL', chain: ['leg_1_L_upper', 'leg_1_L_lower'], at: [-5 * vs, -24 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_1_R_upper', 'leg_1_R_lower'], at: [5 * vs, -24 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_4_L_upper', 'leg_4_L_lower'], at: [-5 * vs, -24 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_4_R_upper', 'leg_4_R_lower'], at: [5 * vs, -24 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'stinger_tip', bone: 'stinger', at: [0, -8 * vs, 19 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'mouth', bone: 'head', at: [0, -1 * vs, 14 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyScorpkingMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  const breath = Math.sin(t * 2.0) * 0.03;

  // Tail arching poise and predatory strike
  const tailNames = ['tail_0', 'tail_1', 'tail_2', 'stinger'];
  for (let i = 0; i < tailNames.length; i++) {
    const j = n[tailNames[i]];
    if (!j) continue;
    const phase = t * 2.4 - i * 0.55;
    if (a === 'attack' || a === 'attack_tail_sweep' || a === 'special') {
      const whip = Math.sin(t * 6.5 - i * 0.35);
      j.rotation.x += 0.24 * whip + 0.14;
      j.rotation.y += (a === 'attack_tail_sweep' ? 0.34 : 0.14) * Math.cos(t * 5.2 - i * 0.4);
    } else if (a === 'sleep') {
      j.rotation.x -= 0.14;
      j.rotation.y += 0.12 * Math.sin(t * 0.6);
    } else if (a === 'death') {
      j.rotation.x -= 0.22;
      j.rotation.z += 0.08 * (i % 2 === 0 ? 1 : -1);
    } else {
      j.rotation.x += 0.06 * Math.sin(phase) + breath;
      j.rotation.y += 0.08 * Math.cos(phase * 0.7);
    }
  }

  // Twin gilded pincer animation (guard clap, claw slam, roar raise)
  const cLU = n.arm_L;
  const cRU = n.arm_R;
  if (cLU && cRU) {
    if (a === 'attack_claw_l') {
      const s = Math.sin(t * 6.2);
      cLU.rotation.x += -0.45 * s;
      cLU.rotation.y += 0.35 * s;
    } else if (a === 'attack_claw_r') {
      const s = Math.sin(t * 6.2);
      cRU.rotation.x += -0.45 * s;
      cRU.rotation.y -= 0.35 * s;
    } else if (a === 'attack' || a === 'attack_stomp' || a === 'special' || a === 'roar') {
      const clap = Math.sin(t * 5.4);
      cLU.rotation.x += -0.42 + 0.28 * clap;
      cRU.rotation.x += -0.42 + 0.28 * clap;
      cLU.rotation.y += 0.24 * clap;
      cRU.rotation.y -= 0.24 * clap;
    } else if (a === 'sleep') {
      cLU.rotation.x += 0.18;
      cRU.rotation.x += 0.18;
    } else {
      const sway = Math.sin(t * 1.8) * 0.08;
      cLU.rotation.x += -0.08 + sway;
      cRU.rotation.x += -0.08 - sway;
    }
  }

  // Secondary arthropod walking legs (pairs 2 and 3) alternating scuttle gait
  const isMoving = a === 'walk' || a === 'run' || a === 'prowl' || a === 'backstep' || a === 'attack_charge';
  const freq = a === 'run' || a === 'attack_charge' ? 8.5 : 5.4;
  const amp = isMoving ? (a === 'run' || a === 'attack_charge' ? 0.26 : 0.18) : 0.025;
  const dir = a === 'backstep' ? -1 : 1;
  const midLegs = [
    ['leg_2_L_upper', -1, Math.PI],
    ['leg_2_R_upper', 1, 0],
    ['leg_3_L_upper', -1, 0],
    ['leg_3_R_upper', 1, Math.PI],
  ];
  for (const [upName, side, ph] of midLegs) {
    const up = n[upName];
    if (!up) continue;
    const cyc = Math.sin(t * freq * dir + ph);
    const lift = Math.max(0, Math.cos(t * freq * dir + ph));
    up.rotation.y += cyc * amp;
    up.rotation.z += side * lift * amp * 0.55;
  }
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const carapaceSkin = (x, y, z, v, u) => {
    if (v > 0.35) {
      const band = ((z + 28) % 5 === 0);
      if (band) return pal.darkChitin(x, y, z);
      if (Math.abs(u) > 0.78 || Math.abs(x) <= 1) return pal.goldTrim(x, y, z);
      return pal.goldPlate(x, y, z);
    }
    if (v > -0.15) return pal.bronzeJoint(x, y, z);
    return pal.darkChitin(x, y, z);
  };

  const jawHinge = [0, 19, 15];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 20 - (z - 15) * 0.08,
    tip: 28,
    baleen: false,
    skin: carapaceSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    ASSET_ID,
    VOXEL_SIZE,
    'arachnid',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyScorpkingMotion,
    },
  );

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return r.bone(name, parent, pivot);
      const defaultMat = /^(arm_|claw_|pincer_|stinger|tail_)/.test(name) ? 'brass' : 'scale';
      return r.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // 1. Pelvis (posterior mesosoma with overlapping gilded tergite plates)
  const pelvisPlug = loftSocketPlug(profile, 0, 1, 0.22, 2);
  part('pelvis', 'root', [0, 21, -12], [-18, 12, -26], [18, 35, pelvisPlug.to + 2], ({ point, loft }) => {
    loft(profile, -24, 0, carapaceSkin);
    pelvisPlug.draw(loft, pal.darkChitin);
    // Layered gilded dorsal tergite ridges & median spine keel
    const plateZs = [-21, -16, -11, -6, -1];
    for (const pz of plateZs) {
      const [cy, rx, ry] = profile(pz);
      const topY = Math.round(cy + ry);
      for (let x = -Math.floor(rx); x <= Math.floor(rx); x++) {
        const nx = x / Math.max(1, rx);
        const archY = topY - Math.round(nx * nx * 4.2);
        const isEdge = Math.abs(nx) > 0.82;
        box(point, x, archY, pz - 1, x, archY + 1, pz + 1, isEdge ? pal.goldTrim : pal.goldPlate);
      }
      box(point, -1, topY + 1, pz - 1, 1, topY + 3, pz + 1, pal.goldTrim);
    }
    // Ventral pectine sensory combs
    for (const side of [-1, 1]) {
      box(point, side * 4, 14, -14, side * 8, 15, -4, pal.sandDust);
    }
  });

  // 2. Torso (anterior mesosoma & heavy prosoma gilded carapace shield)
  const torsoBackPlug = loftSocketPlug(profile, -1, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 14, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 22, 2], [-19, 12, torsoBackPlug.from - 2], [19, 36, torsoFrontPlug.to + 2], ({ point, loft }) => {
    loft(profile, -1, 14, carapaceSkin);
    torsoBackPlug.draw(loft, pal.darkChitin);
    torsoFrontPlug.draw(loft, pal.darkChitin);
    // Raised layered gilded prosoma dorsal armor shields
    for (const sz of [3, 8, 12]) {
      const [cy, rx, ry] = profile(sz);
      const topY = Math.round(cy + ry);
      for (let x = -Math.floor(rx) - 1; x <= Math.floor(rx) + 1; x++) {
        const nx = x / Math.max(1, rx + 1);
        const archY = topY - Math.round(nx * nx * 4.6);
        const isRim = Math.abs(nx) > 0.82;
        box(point, x, archY, sz - 2, x, archY + 2, sz + 1, isRim ? pal.goldTrim : pal.goldPlate);
      }
    }
    // Central gilded dorsal keel crest
    box(point, -2, 31, 0, 2, 34, 13, pal.goldTrim);
    // Hammered-bronze flank sockets for pedipalps & legs
    for (const side of [-1, 1]) {
      box(point, side * 12, 18, 10, side * 16, 23, 14, pal.bronzeJoint);
      for (const lz of [2, 9]) {
        box(point, side * 13, 17, lz - 1, side * 17, 21, lz + 1, pal.bronzeJoint);
      }
    }
  });


function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw, defaultMat = 'scale') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = defaultMat) => {
      if (color != null) g.set(x - a, y - b, z - c, color, resolveMat(mat));
    };
    const rod = (nodes, color, mat = defaultMat) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, matKey: resolveMat(mat), stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, mat = defaultMat) => {
      const resolvedMat = resolveMat(mat);
      const onlyEmpty = Boolean(mat && typeof mat === 'object' && mat.onlyEmpty);
      const z0 = Math.min(from, to);
      const z1 = Math.max(from, to);
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = profile(z);
        const m = Math.ceil(rx);
        const n = Math.ceil(ry);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            const x = dx;
            const y = Math.round(cy) + dy;
            const d = Math.hypot(dx / Math.max(0.5, rx), dy / Math.max(0.5, ry));
            if (d > 1) continue;
            if (onlyEmpty && g.isSolid(x - a, y - b, z - c)) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], resolveMat(res[1]));
            else g.set(x - a, y - b, z - c, res, resolvedMat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

  // 3. Head (anterior ocular carapace + OralSculpt upper mouth + Option B glowing amber eyes)
  const headPlug = loftSocketPlug(profile, 14, -1, 0.22, 2);
  sculptBoneWithMat(r, 'head', 'torso', [0, 21, 14], [-16, 13, headPlug.from - 2], [16, 33, 30], ops => {
    const { point, rod, loft, clear } = ops;
    loft(profile, 14, 28, mouth.upper);
    headPlug.draw(loft, pal.darkChitin);
    mouth.dentition(ops, true);
    // Horned gilded brow plate (eyelid_skin orbital rim)
    box(point, -7, 27, 15, 7, 29, 21, pal.goldPlate, 'eyelid_skin');
    box(point, -2, 29, 16, 2, 31, 20, pal.goldTrim);
    // Option B median twin glowing amber-crimson eyes + lateral ocelli (eye_cornea) + upper cheliceral fangs
    for (const side of [-1, 1]) {
      box(point, side * 2, 27, 19, side * 4, 29, 21, pal.venomAmber, 'eye_cornea');
      for (let dz = 22; dz <= 24; dz++) {
        for (let dy = 23; dy <= 25; dy++) {
          clear(side * 9, dy, dz);
        }
      }
      box(point, side * 7, 23, 22, side * 8, 25, 24, pal.venomCore, 'eye_cornea');
      box(point, side * 7, 26, 22, side * 9, 27, 24, pal.goldPlate, 'eyelid_skin');
      rod([[side * 3.5, 20, 25, 1.8], [side * 2.5, 17, 29, 1.0]], pal.mandibleTip);
    }
    // Strictly interior oral roof palate vault at z=22..25, x=-2..2
    for (let z = 22; z <= 25; z++) {
      for (let y = 19; y <= 22; y++) clear(0, y, z);
      point(0, 23, z, pal.oralPalateHex);
      for (const sx of [-1, 1]) {
        for (let y = 19; y <= 21; y++) clear(sx, y, z);
        point(sx, 22, z, pal.oralPalateHex);
        clear(sx * 2, 19, z);
        point(sx * 2, 20, z, pal.oralGumHex);
      }
    }
  });

  // 4. Jaw (OralSculpt lower mouth + armored chelicerae mandible keel for LOD1 robustness)
  sculptBoneWithMat(r, 'jaw', 'head', jawHinge, [-12, 12, 13], [12, 24, 30], ops => {
    const { point, rod, loft, clear } = ops;
    loft(profile, jawHinge[2], 28, mouth.lower);
    mouth.dentition(ops, false);
    // Solid lower mandible armor plate & paired hooked chelicerae (guarantees non-empty LOD1)
    box(point, -4, 14, 16, 4, 17, 25, pal.darkChitin);
    box(point, -3, 13, 17, 3, 15, 24, pal.bronzeJoint);
    // Strictly interior tongue trough at z=22..25, x=-2..2 (enclosed by solid mandible armor & z=26..28 tip)
    for (let z = 22; z <= 25; z++) {
      for (let y = 18; y <= 20; y++) {
        clear(0, y, z);
        clear(-1, y, z);
        clear(1, y, z);
      }
      point(0, 17, z, pal.oralTongueHex);
      point(-1, 18, z, pal.oralTongueHex);
      point(1, 18, z, pal.oralTongueHex);
      point(-2, 20, z, pal.oralGumHex);
      point(2, 20, z, pal.oralGumHex);
    }
    for (const side of [-1, 1]) {
      rod([[side * 3.5, 16, 22, 1.8], [side * 2.2, 19, 28, 1.1]], pal.mandibleTip);
    }
  });

  // 5. Five-Segment Arching Segmented Scorpion Tail (tail_0 -> tail_1 -> tail_2 -> tail_3 -> stinger)
  part('tail_0', 'pelvis', [0, 22, -23], [-8, 16, -36], [8, 35, -18], ({ point, rod }) => {
    rod([[0, 22, -23, 4.8], [0, 30, -33, 4.0]], pal.darkChitin);
    rod([[0, 24.5, -23, 3.4], [0, 32, -32.5, 2.8]], pal.goldPlate);
    box(point, -1, 26, -31, 1, 34, -24, pal.goldTrim);
    rod([[0, 22, -23, 5.1], [0, 23.5, -25, 4.7]], pal.bronzeJoint);
  });

  part('tail_1', 'tail_0', [0, 29, -32], [-7, 24, -42], [7, 47, -27], ({ point, rod }) => {
    rod([[0, 29, -32, 4.2], [0, 42, -36.5, 3.6]], pal.darkChitin);
    rod([[0, 30, -33.5, 3.0], [0, 42.5, -38, 2.5]], pal.goldPlate);
    box(point, -1, 32, -40, 1, 43, -36, pal.goldTrim);
    rod([[0, 29, -32, 4.5], [0, 31, -33, 4.2]], pal.bronzeJoint);
  });

  part('tail_2', 'tail_1', [0, 41, -36], [-7, 36, -41], [7, 63, -13], ({ point, rod }) => {
    rod([[0, 41, -36, 3.8], [0, 53, -28.5, 3.4]], pal.darkChitin);
    rod([[0, 43, -37, 2.8], [0, 54.5, -29.5, 2.5]], pal.goldPlate);
    box(point, -1, 46, -36, 1, 56, -30, pal.goldTrim);
    rod([[0, 41, -36, 4.1], [0, 43, -34.5, 3.8]], pal.bronzeJoint);
    rod([[0, 52, -29, 3.5], [0, 57.5, -16.5, 3.2]], pal.darkChitin);
    rod([[0, 54, -29, 2.6], [0, 59.2, -17, 2.4]], pal.goldPlate);
    for (const side of [-1, 1]) {
      rod([[side * 2.6, 53.5, -27, 1.2], [side * 2.4, 57.5, -18, 1.1]], pal.venomAmber);
    }
    rod([[0, 52, -29, 3.8], [0, 53, -27, 3.6]], pal.bronzeJoint);
  });

  part('stinger', 'tail_2', [0, 57, -17], [-8, 46, -21], [8, 66, 5], ({ point, rod }) => {
    // Bulbous gilded telson venom ampulla
    rod([[0, 57, -17, 4.2], [0, 59.5, -9.5, 5.2], [0, 58, -5, 2.8]], pal.goldPlate);
    box(point, -2, 62, -13, 2, 65, -7, pal.goldTrim);
    // Glowing amber-crimson venom gland windows on both flanks
    for (const side of [-1, 1]) {
      box(point, side * 3, 56, -13, side * 5, 61, -7, pal.venomAmber);
      box(point, side * 4, 57, -11, side * 5, 60, -8, pal.venomCore);
    }
    // Curved razor aculeus stinger barb curving forward & downward
    rod([[0, 58, -5.5, 2.4], [0, 55, -0.5, 1.7], [0, 49.5, 2.0, 1.0]], pal.venomAmber);
    rod([[0, 53, 0.5, 1.3], [0, 48.5, 2.5, 0.9]], pal.venomCore);
  });

  // 6. Twin Heavy Gold-Plated Pedipalp Pincers (arm_{L,R})
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const upPivot = [side * 14, 21, 13];
    const aLoX = side < 0 ? -38 : 9;
    const aHiX = side < 0 ? -9 : 38;
    part(`arm_${tag}`, 'torso', upPivot, [aLoX, 11, 8], [aHiX, 30, 50], ({ point, rod }) => {
      rod([[side * 14, 21, 13, 4.2], [side * 25, 20, 24, 4.6]], pal.darkChitin);
      rod([[side * 15, 23.2, 14, 3.4], [side * 24, 22.5, 23, 3.8]], pal.goldPlate);
      box(point, side * 18 - 2, 24, 16, side * 18 + 2, 27, 22, pal.goldTrim);
      // Vulnerable hammered-bronze hinge joint at elbow
      rod([[side * 23.5, 20, 22.5, 5.0], [side * 26, 20, 25, 4.4]], pal.bronzeJoint);
      // Massive gold-plated crushing chela manus
      rod([[side * 25, 20, 24, 5.4], [side * 23.5, 20, 34, 6.2]], pal.goldPlate);
      box(point, side * 24 - 4, 24, 26, side * 24 + 4, 27, 35, pal.goldTrim);
      box(point, side * 24 - 3, 15, 26, side * 24 + 3, 17, 35, pal.darkChitin);
      // Outer fixed crushing pincer finger
      rod([
        [side * 27.5, 20, 34, 3.4],
        [side * 28.5, 19.5, 41, 2.4],
        [side * 25.0, 19.0, 46.5, 1.2],
      ], pal.goldPlate);
      rod([[side * 27.5, 19.5, 42, 1.9], [side * 24.5, 19.0, 47.0, 1.1]], pal.mandibleTip);
      // Inner movable dactylus finger
      rod([
        [side * 20.5, 20, 34, 3.0],
        [side * 19.0, 19.5, 40.5, 2.2],
        [side * 22.2, 19.0, 46.0, 1.1],
      ], pal.bronzeJoint);
      rod([[side * 20.0, 19.5, 41.5, 1.7], [side * 22.5, 19.0, 46.5, 1.0]], pal.mandibleTip);
      // Crushing serration teeth inside pincer gap
      box(point, side * 25 - 1, 19, 37, side * 25 + 1, 21, 42, pal.goldTrim);
    });
  }

  // 7. Four Pairs of Armored Arthropod Walking Legs (strictly flush at y = 0 on LOD0 & LOD1)
  // Using even kneeY = 24 and lo[1] = 0 ensures anchor[1] = 24 (even), so y = 0..1 maps to exact world min.y = 0 on both LOD0 & LOD1.
  const legSpecs = [
    { idx: 1, parent: 'torso', hipZ: 10, kneeX: 21, kneeZ: 13, footX: 26, footZ: 15 },
    { idx: 2, parent: 'torso', hipZ: 3, kneeX: 23, kneeZ: 4, footX: 29, footZ: 5 },
    { idx: 3, parent: 'pelvis', hipZ: -4, kneeX: 23, kneeZ: -5, footX: 29, footZ: -6 },
    { idx: 4, parent: 'pelvis', hipZ: -12, kneeX: 21, kneeZ: -15, footX: 26, footZ: -17 },
  ];

  for (const spec of legSpecs) {
    for (const side of [-1, 1]) {
      const tag = side < 0 ? 'L' : 'R';
      const hipX = side * 13;
      const hipY = 19;
      const kneeX = side * spec.kneeX;
      const kneeY = 24;
      const footX = side * spec.footX;

      const drawUpper = ({ rod }) => {
        rod([[hipX, hipY, spec.hipZ, 2.8], [kneeX, kneeY, spec.kneeZ, 2.5]], pal.darkChitin);
        rod([[hipX + side, hipY + 1.5, spec.hipZ, 2.0], [kneeX, kneeY + 1.6, spec.kneeZ, 2.0]], pal.goldPlate);
        rod([[kneeX - side, kneeY, spec.kneeZ, 3.0], [kneeX, kneeY, spec.kneeZ, 2.8]], pal.bronzeJoint);
      };
      const drawLower = ({ point, rod }) => {
        const midX = kneeX + (footX - kneeX) * 0.55;
        const midZ = spec.kneeZ + (spec.footZ - spec.kneeZ) * 0.55;
        rod([[kneeX, kneeY, spec.kneeZ, 2.5], [midX, 12, midZ, 2.1]], pal.darkChitin);
        rod([[kneeX + side * 0.8, kneeY, spec.kneeZ, 1.7], [midX + side * 0.8, 12, midZ, 1.5]], pal.goldPlate);
        rod([[midX, 12, midZ, 2.0], [footX, 2.5, spec.footZ, 1.7]], pal.bronzeJoint);

        // Grounded armored tarsal foot pad strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, footX - 2, 0, spec.footZ - 2, footX + 2, 2, spec.footZ + 2, pal.darkChitin);
        box(point, footX - 1, 0, spec.footZ - 1, footX + 1, 1, spec.footZ + 1, pal.sandDust);
        box(point, footX + side * 1, 0, spec.footZ - 1, footX + side * 3, 1, spec.footZ + 1, pal.mandibleTip);
      };

      if (spec.idx === 2 || spec.idx === 3) {
        const mLoX = Math.min(hipX, kneeX, footX) - 6;
        const mHiX = Math.max(hipX, kneeX, footX) + 6;
        const mLoZ = Math.min(spec.hipZ, spec.kneeZ, spec.footZ) - 6;
        const mHiZ = Math.max(spec.hipZ, spec.kneeZ, spec.footZ) + 6;
        // Even hipY=20 ensures anchor[1]=20 (even) so y=0..1 stays flush at world min.y=0 on LOD0 & LOD1
        part(`leg_${spec.idx}_${tag}_upper`, spec.parent, [hipX, 20, spec.hipZ], [mLoX, 0, mLoZ], [mHiX, 30, mHiZ], (ops) => {
          drawUpper(ops);
          drawLower(ops);
        });
      } else {
        const uLoX = Math.min(hipX, kneeX) - 5;
        const uHiX = Math.max(hipX, kneeX) + 5;
        const uLoZ = Math.min(spec.hipZ, spec.kneeZ) - 5;
        const uHiZ = Math.max(spec.hipZ, spec.kneeZ) + 5;
        part(`leg_${spec.idx}_${tag}_upper`, spec.parent, [hipX, hipY, spec.hipZ], [uLoX, 14, uLoZ], [uHiX, 30, uHiZ], drawUpper);

        const lLoX = Math.min(kneeX, footX) - 6;
        const lHiX = Math.max(kneeX, footX) + 6;
        const lLoZ = Math.min(spec.kneeZ, spec.footZ) - 6;
        const lHiZ = Math.max(spec.kneeZ, spec.footZ) + 6;
        part(`leg_${spec.idx}_${tag}_lower`, `leg_${spec.idx}_${tag}_upper`, [kneeX, kneeY, spec.kneeZ], [lLoX, 0, lLoZ], [lHiX, 28, lHiZ], drawLower);
      }
    }
  }

  return r.complete();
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
  name: '金甲巨钳蝎',
  nameEn: 'Goldplate Desert Scorpking',
  category: 'creature',
  rigCategory: 'arachnid',
  sizeTier: 'colossal_megafauna',
  habitatZone: 'great_sand_sea',
  threatTier: 'S',
  weaknessDamageType: 'thunder_bludgeoning',
  primaryStratumIndex: 0,
  dietCategory: 'carnivore',
  trophicTier: 5,
  circadianHabit: 'nocturnal',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '霸占沙漠绿洲古废墟，高举双螯叩响金甲即砸地横扫前兆，雷属性锤击螯节脆弱铰链可卸下厚重鎏金螯。',
  tags: Object.freeze(['monster', 'apex', 'great_sand_sea', 'goldplate_scorpking', 'scorpion']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  motionProfile: MOTION_PROFILE,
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
