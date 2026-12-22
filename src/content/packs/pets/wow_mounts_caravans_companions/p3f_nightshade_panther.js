import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { coatFlowRelief } from '../../../../core/creature_motion/AnatomicalSections.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f5be32",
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
        -0.114,
        0,
        0.133
      ],
      "max": [
        -0.057,
        0.057,
        0.171
      ]
    },
    "center": [
      -0.0855,
      0.0285,
      0.152
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5be32",
    "eyelidHex": "#191a21",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5be32",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.076,
        0,
        0.133
      ],
      "max": [
        0.133,
        0.057,
        0.171
      ]
    },
    "center": [
      0.1045,
      0.0285,
      0.152
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5be32",
    "eyelidHex": "#191a21",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5be32",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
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
// --- End Wave-7B Canonical Block ---


export const ASSET_ID = 'c6_mnt_nightshade_panther';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.019;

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
  'attack_pounce',
  'attack_tail_sweep',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
    );
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.58,
  moodTint: Object.freeze([0.7, 0.4, 1.0]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.114, 0, 0.133], max: [-0.057, 0.057, 0.171] }, center: [-0.0855, 0.0285, 0.152], facing: [0, 0, 1], voxelSize: 0.019, pupilShape: 'VerticalSlit', irisHex: '#b366ff', eyelidHex: '#191a21', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.076, 0, 0.133], max: [0.133, 0.057, 0.171] }, center: [0.1045, 0.0285, 0.152], facing: [0, 0, 1], voxelSize: 0.019, pupilShape: 'VerticalSlit', irisHex: '#b366ff', eyelidHex: '#191a21', nocturnal: true },
]);

const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Medium',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.54,
  breathHz: 0.38,
  breath: 0.014,
  sway: 0.062,
  lateral: 0.028,
  counter: 0.055,
  tailLag: 0.68,
  curiosity: 0.16,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.48,
});

function makePalette() {
  return {
    peltObsidian: paint('fur', 0x191a21),
    peltDusk: paint('fur', 0x26263a),
    peltSlate: paint('fur', 0x3b3d54),
    rosetteViolet: paint('fur', 0x56398f),
    silver: paint('metal', 0xc8d3e0),
    silverDark: paint('metal', 0x6f7c8e),
    eyeViolet: paint('glaze', 0xb366ff),
    amethyst: paint('glaze', 0x9b5de5),
    leather: paint('silk', 0x3e291c),
    leatherDark: paint('silk', 0x261810),
    clawIvory: paint('ashlar', 0xe8e2d5),
    pawPad: paint('ashlar', 0x231e2a),
    oralGumHex: 0x5c2430,
    oralPalateHex: 0x451822,
    oralTongueHex: 0x8f3648,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-28, 36.0, 6.2, 6.4],
    [-18, 38.5, 9.6, 8.8],
    [-5, 36.5, 8.4, 8.2],
    [8, 37.5, 10.6, 10.2],
    [20, 38.5, 9.4, 9.2],
    [27, 43.0, 6.6, 6.8],
    [34, 46.5, 6.2, 6.2],
    [39, 46.0, 6.4, 6.0],
    [44, 44.0, 4.4, 4.6],
    [48, 43.0, 3.2, 3.4],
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
    torso: jointLimits('torso', false, { rx: [-0.30, 0.34], ry: [-0.34, 0.34], rz: [-0.20, 0.20] }),
    neck: jointLimits('neck', false, { rx: [-0.50, 0.95], ry: [-0.55, 0.55], rz: [-0.28, 0.28] }),
    head: jointLimits('head', false, { rx: [-0.45, 0.70], ry: [-0.55, 0.55], rz: [-0.26, 0.26] }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.54], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.65, 0.75], ry: [-0.70, 0.70], rz: [-0.35, 0.35] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.65, 0.65], ry: [-0.70, 0.70], rz: [-0.35, 0.35] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.65, 0.65], ry: [-0.70, 0.70], rz: [-0.35, 0.35] }),
    tail_3: jointLimits('tail_3', false, { rx: [-0.65, 0.65], ry: [-0.70, 0.70], rz: [-0.35, 0.35] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.20], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.20], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-1.05, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.95, 0.95], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-1.05, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.60, 0.60], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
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
      { id: 'saddle_rider_primary', bone: 'torso', at: [0, 11 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'muzzle', bone: 'head', at: [0, -3 * vs, 14 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function smooth01(v) {
  const c = Math.max(0, Math.min(1, v));
  return c * c * (3 - 2 * c);
}

function toJointMap(joints) {
  if (!Array.isArray(joints)) return joints;
  const map = Object.create(null);
  for (const j of joints) map[j.name] = j;
  return map;
}

function applyPantherPoseOverlay(jmap, t, clip, params) {
  const a = String(clip || 'idle').toLowerCase();
  const isAttack = a === 'attack' || a === 'attack_bite' || a === 'attack_pounce' ||
    a === 'attack_claw_l' || a === 'attack_claw_r' || a === 'attack_tail_sweep';
  if (!isAttack && a !== 'roar' && a !== 'graze' && a !== 'prowl' && a !== 'sleep') return;

  const touched = new Set();
  const touch = (k) => {
    const j = jmap[k];
    if (j) touched.add(j);
    return j;
  };

  if (isAttack) {
    const rawElapsed = Math.max(0, params?.attackElapsed ?? params?.actionElapsed ?? t);
    const cycle = MOTION_PROFILE.windup + MOTION_PROFILE.strike + MOTION_PROFILE.recovery;
    const e = rawElapsed % cycle;
    // t = 0: coiled crouch; t = 0.4: full forward lunge + claw swipe + jaw snap; t = 0.75: follow-through recovery
    const coil = smooth01(1 - e / 0.28);
    const strike = smooth01((e - 0.16) / 0.18) * (1 - smooth01((e - 0.44) / 0.24));
    const follow = smooth01((e - 0.42) / 0.20) * (1 - smooth01((e - 0.68) / 0.26));
    const swipeSide = a === 'attack_claw_l' ? -1 : 1;

    const pelvis = touch('pelvis');
    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y - 0.055 * coil + 0.075 * strike - 0.015 * follow;
      pelvis.position.z = pelvis.pivotLocal.z - 0.05 * coil + 0.18 * strike + 0.05 * follow;
      pelvis.rotation.x = 0.14 * coil - 0.24 * strike + 0.08 * follow;
      pelvis.rotation.y = swipeSide * (0.14 * coil - 0.18 * strike + 0.10 * follow);
    }
    const torso = touch('torso');
    if (torso) {
      torso.rotation.x = -0.10 * coil + 0.24 * strike - 0.06 * follow;
      torso.rotation.y = swipeSide * (0.20 * coil - 0.30 * strike + 0.14 * follow);
      torso.rotation.z = swipeSide * (0.10 * coil - 0.16 * strike);
    }
    const neck = touch('neck');
    if (neck) {
      neck.rotation.x = -0.22 * coil + 0.48 * strike - 0.08 * follow;
      neck.rotation.y = -swipeSide * 0.16 * strike;
    }
    const head = touch('head');
    if (head) {
      head.rotation.x = -0.12 * coil - 0.22 * strike + 0.08 * follow;
      head.rotation.y = -swipeSide * 0.12 * strike;
    }
    const jaw = touch('jaw');
    if (jaw) {
      jaw.rotation.x = 0.12 * coil + 0.52 * strike + 0.08 * follow;
    }
    const lead = swipeSide > 0 ? 'FR' : 'FL';
    const brace = swipeSide > 0 ? 'FL' : 'FR';
    const leadU = touch(`leg_${lead}_upper`);
    const leadL = touch(`leg_${lead}_lower`);
    const braceU = touch(`leg_${brace}_upper`);
    const blU = touch('leg_BL_upper');
    const brU = touch('leg_BR_upper');
    if (leadU) {
      leadU.rotation.x = -0.22 * coil - 0.88 * strike + 0.30 * follow;
      leadU.rotation.z = -swipeSide * 0.18 * strike;
    }
    if (leadL) {
      leadL.rotation.x = 0.55 * coil + 0.92 * strike + 0.20 * follow;
    }
    if (braceU) {
      braceU.rotation.x = 0.24 * coil + 0.48 * strike - 0.12 * follow;
    }
    if (blU) blU.rotation.x = -0.18 * coil + 0.56 * strike + 0.10 * follow;
    if (brU) brU.rotation.x = -0.18 * coil + 0.56 * strike + 0.10 * follow;

    for (let i = 0; i < 4; i++) {
      const tj = touch(`tail_${i}`);
      if (!tj) continue;
      tj.rotation.y += swipeSide * (-0.24 * coil + 0.42 * strike - 0.22 * follow) * (0.7 + i * 0.2);
      tj.rotation.x += 0.22 * strike;
    }
  } else if (a === 'prowl') {
    const neck = touch('neck');
    const head = touch('head');
    if (neck) neck.rotation.x += 0.22;
    if (head) head.rotation.x -= 0.14;
  } else if (a === 'roar') {
    const snap = Math.max(0, Math.sin(t * 5.8));
    const neck = touch('neck');
    const jaw = touch('jaw');
    if (neck) neck.rotation.x -= 0.18 * snap;
    if (jaw) jaw.rotation.x = 0.48 * snap;
  } else if (a === 'sleep') {
    const neck = touch('neck');
    const head = touch('head');
    if (neck) neck.rotation.x += 0.40;
    if (head) head.rotation.x += 0.20;
  }

  for (const j of touched) commitJoint(j);
}

function wrapPantherMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animatePanther(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyPantherPoseOverlay(handle.joints, t, clip, params);
    return res;
  };
  handle.bindMotion = function bindPantherMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updatePanther(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyPantherPoseOverlay(jmap, t, clip, params);
      return res;
    };
    return driver;
  };
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const pantherSkin = (x, y, z, v, u) => {
    // Subtle dark-violet shadow rosettes across midnight-indigo flanks
    if (z >= -24 && z <= 22 && v > -0.25 && Math.abs(u) > 0.38) {
      const rx = ((x * 3 + z * 5) & 15);
      const ry = ((y * 5 - z * 3) & 15);
      if (rx < 3 && ry < 3) return pal.rosetteViolet(x, y, z);
    }
    if (v > 0.45) return pal.peltObsidian(x, y, z);
    if (v < -0.45) return pal.peltSlate(x, y, z);
    return ((x + y + z) & 3) === 0 ? pal.peltDusk(x, y, z) : pal.peltObsidian(x, y, z);
  };

  const jawHinge = [0, 42, 36];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 43.2 - (z - 36) * 0.14,
    tip: 48,
    baleen: false,
    skin: pantherSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    ASSET_ID,
    VOXEL_SIZE,
    'quadruped',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
    },
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]
  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (muscular feline haunches & rear scout-saddle crupper strap)
  const pelvisPlug = loftSocketPlug(profile, 0, 1, 0.22, 2);
  const PANTHER_RELIEF = (x, y, z) => coatFlowRelief(x, y, z, 0.48, 0.14, 31);
  const PANTHER_LANDMARKS = [
    { mirror: true, x: 7.2, y: 40.0, z: -16, rx: 5.5, ry: 6.5, rz: 9.0, weight: 0.85 },
    { mirror: false, x: 0, y: 46.5, z: -12, rx: 3.5, ry: 2.5, rz: 10.0, weight: 0.42 },
    { mirror: true, x: 7.6, y: 40.0, z: 12, rx: 5.8, ry: 6.8, rz: 8.5, weight: 0.90 },
    { mirror: false, x: 0, y: 47.0, z: 14, rx: 3.8, ry: 2.8, rz: 8.5, weight: 0.50 },
    { mirror: false, x: 0, y: 31.5, z: 14, rx: 5.0, ry: 4.0, rz: 7.0, weight: 0.55 },
  ];
  part('pelvis', 'root', [0, 37, -16], [-13, 25, -30], [13, 51, pelvisPlug.to + 2], ({ point, loft }) => {
    loftAnatomical(point, profile, -28, 0, pantherSkin, { relief: PANTHER_RELIEF, landmarks: PANTHER_LANDMARKS, maxReliefPad: 2.0 });
    pelvisPlug.draw(loft, pal.peltObsidian);
    // Supple leather crupper strap with silver buckle over croup
    box(point, -2, 46, -21, 2, 48, -4, pal.leather);
    box(point, -2, 47, -18, 2, 49, -15, pal.silver);
  });

  // 2. Torso (lithe barrel, lightweight leather scout saddle, silver-trimmed chest harness)
  const torsoBackPlug = loftSocketPlug(profile, -1, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 20, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 37, 0], [-14, 24, torsoBackPlug.from - 2], [14, 54, torsoFrontPlug.to + 2], ({ point, rod, loft }) => {
    loftAnatomical(point, profile, -1, 20, pantherSkin, { relief: PANTHER_RELIEF, landmarks: PANTHER_LANDMARKS, maxReliefPad: 2.0 });
    torsoBackPlug.draw(loft, pal.peltObsidian);
    torsoFrontPlug.draw(loft, pal.peltObsidian);
    // Lightweight soft-leather scout saddle & silver-trimmed low cantle/pommel
    box(point, -7, 45, -6, 7, 48, 8, pal.leather);
    box(point, -6, 48, -7, 6, 51, -4, pal.leatherDark);
    box(point, -5, 49, -7, 5, 51, -5, pal.silver);
    box(point, -2, 50, -7, 2, 52, -5, pal.amethyst);
    box(point, -5, 48, 6, 5, 50, 8, pal.silver);
    // Silver-buckled leather girth & chest breastplate crescent
    for (const side of [-1, 1]) {
      rod([[side * 10, 44, 2, 0.9], [side * 9.5, 29, 2, 0.9]], pal.leather);
      box(point, side * 10, 36, 1, side * 11, 39, 3, pal.silver);
      rod([[side * 9.5, 44, 10, 0.9], [side * 7.5, 38, 20, 0.9]], pal.leather);
    }
    // Silver crescent chest guard with luminous amethyst brooch
    box(point, -6, 35, 19, 6, 41, 21, pal.silver);
    box(point, -2, 36, 21, 2, 40, 22, pal.amethyst);
  });

  // 3. Neck (sleek feline neck + silver-trimmed scout collar)
  const neckBackPlug = loftSocketPlug(profile, 20, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 34, 1, 0.22, 2);
  part('neck', 'torso', [0, 40, 20], [-11, 30, neckBackPlug.from - 2], [11, 56, neckFrontPlug.to + 2], ({ point, loft }) => {
    loftAnatomical(point, profile, 20, 34, pantherSkin, { relief: PANTHER_RELIEF, maxReliefPad: 1.5 });
    neckBackPlug.draw(loft, pal.peltObsidian);
    neckFrontPlug.draw(loft, pal.peltObsidian);
    // Sleek leather & silver scout collar
    box(point, -7, 38, 25, 7, 48, 28, pal.leather);
    box(point, -7, 39, 26, 7, 47, 27, pal.silver);
    box(point, -2, 36, 27, 2, 39, 29, pal.amethyst);
  });

  // 4. Head (broad feline skull, OralSculpt upper mouth, luminous violet eyes, ears & upper fangs)
  const headPlug = loftSocketPlug(profile, 34, -1, 0.20, 2);
  sculptMatBone(r, 'head', 'neck', [0, 46, 34], [-9, 38, headPlug.from - 2], [9, 58, 50], ops => {
    const { point, clear, rod, loft } = ops;
    const isOralHex = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    loft(profile, 34, 48, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralHex(c) && (Math.abs(u) >= 0.72 || z >= 46)) return pantherSkin(x, y, z, v, u);
      return c;
    });
    headPlug.draw(loft, pal.peltObsidian);
    mouth.dentition(ops, true);
    // Silver scout brow circlet & forehead amethyst jewel
    box(point, -4, 51, 38, 4, 52, 41, pal.silver);
    box(point, -1, 51, 41, 1, 53, 42, pal.amethyst);
    // Pointed feline ears, luminous violet eyes & curved ivory upper canine fangs
    for (const side of [-1, 1]) {
      rod([[side * 4.2, 50.5, 36, 1.8], [side * 5.2, 56.5, 35, 0.9]], pal.peltObsidian);
      box(point, side * 4, 52, 36, side * 5, 55, 37, pal.peltSlate);
      // Option B micro-recessed luminous violet predator eyes with vertical slit & eyelid shutter
      for (let bx = 4; bx <= 6; bx++) {
        for (let by = 46; by <= 48; by++) {
          clear(side * bx, by, 43);
          clear(side * bx, by, 44);
          point(side * bx, by, 40, 0x100c18);
          const col = bx === 5 ? (by === 48 ? 0xf0e0ff : 0x140d20) : pal.eyeViolet(side * bx, by, 42);
          point(side * bx, by, 41, col, 'eye_cornea');
          point(side * bx, by, 42, col, 'eye_cornea');
        }
      }
      for (let bx = 4; bx <= 6; bx++) {
        for (let by = 49; by <= 50; by++) {
          point(side * bx, by, 41, pal.peltObsidian(side * bx, by, 41), 'eyelid_skin');
          point(side * bx, by, 42, pal.peltObsidian(side * bx, by, 42), 'eyelid_skin');
          point(side * bx, by, 43, pal.peltObsidian(side * bx, by, 43), 'eyelid_skin');
        }
      }
      // Prominent ivory upper saber fangs
      rod([[side * 2.5, 42, 46, 0.9], [side * 2.5, 39, 46.5, 0.6]], pal.clawIvory);
    }
    // Interior sealed throat back-wall strictly inside skull contour (y = 40..44, z = 36..37)
    for (let tx = -2; tx <= 2; tx++) {
      for (let ty = 40; ty <= 44; ty++) {
        point(tx, ty, 36, mouth.meta.throat);
        point(tx, ty, 37, mouth.meta.throat);
      }
    }
    // Interior vaulted palate ceiling strictly inside closed muzzle (z = 43..45)
    for (let pz = 43; pz <= 45; pz++) {
      clear(0, 42, pz);
      clear(0, 43, pz);
      clear(0, 44, pz);
      point(0, 45, pz, pal.oralPalateHex);
      clear(-1, 42, pz);
      clear(1, 42, pz);
      clear(-1, 43, pz);
      clear(1, 43, pz);
      point(-1, 44, pz, pal.oralPalateHex);
      point(1, 44, pz, pal.oralPalateHex);
    }
    // Dark feline nose tip
    box(point, -1, 43, 48, 1, 44, 49, pal.pawPad);
  });

  // 5. Jaw (OralSculpt lower jaw + lower feline fangs & solid chin for LOD1 robustness)
  sculptMatBone(r, 'jaw', 'head', jawHinge, [-7, 36, 35], [7, 46, 49], ops => {
    const { point, clear, rod, loft } = ops;
    const isOralHex = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    loft(profile, jawHinge[2], 48, (x, y, z, v, u, depth) => {
      if (y < 43.2 - (z - 36) * 0.14 && (Math.abs(u) >= 0.68 || z >= 47)) return pantherSkin(x, y, z, v, u);
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralHex(c) && (Math.abs(u) >= 0.54 || z >= 45)) return pantherSkin(x, y, z, v, u);
      return c;
    });
    mouth.dentition(ops, false);
    // Solid lower mandible chin & paired ivory lower canine fangs (guarantees non-empty LOD1)
    box(point, -3, 38, 38, 3, 40, 46, pal.peltObsidian);
    // Concave interior tongue trough strictly inside solid obsidian chin & lip walls
    for (let tz = 40; tz <= 44; tz++) {
      for (let tx = -1; tx <= 1; tx++) {
        clear(tx, 41, tz);
        clear(tx, 42, tz);
        clear(tx, 43, tz);
        clear(tx, 44, tz);
      }
      point(-3, 41, tz, pal.peltObsidian(-3, 41, tz));
      point(3, 41, tz, pal.peltObsidian(3, 41, tz));
      point(-3, 42, tz, pal.peltObsidian(-3, 42, tz));
      point(3, 42, tz, pal.peltObsidian(3, 42, tz));
      point(0, 40, tz, pal.oralTongueHex);
      point(-1, 41, tz, pal.oralTongueHex);
      point(1, 41, tz, pal.oralTongueHex);
      point(-2, 43, tz, pal.oralTongueHex);
      point(2, 43, tz, pal.oralTongueHex);
    }
    for (const side of [-1, 1]) {
      rod([[side * 2.2, 40, 45, 0.8], [side * 2.2, 42.5, 45.5, 0.5]], pal.clawIvory);
    }
  });

  // 6. Long S-Curved 4-Segment Balancing Panther Tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  part('tail_0', 'pelvis', [0, 38, -27], [-5, 29, -39], [5, 42, -24], ({ point }) => {
    sweepTransportTube(point, [{ x: 0, y: 38, z: -27, rx: 2.8, ryTop: 2.7, ryBot: 2.5 }, { x: 0, y: 35.5, z: -31.5, rx: 2.5, ryTop: 2.5, ryBot: 2.3 }, { x: 0, y: 33, z: -36, rx: 2.4, ryTop: 2.3, ryBot: 2.1 }], pal.peltObsidian, { relief: PANTHER_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
  });

  part('tail_1', 'tail_0', [0, 33, -36], [-5, 21, -49], [5, 36, -34], ({ point }) => {
    sweepTransportTube(point, [{ x: 0, y: 33, z: -36, rx: 2.4, ryTop: 2.3, ryBot: 2.1 }, { x: 0, y: 28.5, z: -41, rx: 2.2, ryTop: 2.2, ryBot: 2.0 }, { x: 0, y: 24, z: -46, rx: 2.1, ryTop: 2.1, ryBot: 1.9 }], pal.peltDusk, { relief: PANTHER_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
  });

  part('tail_2', 'tail_1', [0, 24, -46], [-5, 19, -59], [5, 28, -44], ({ point }) => {
    sweepTransportTube(point, [{ x: 0, y: 24, z: -46, rx: 2.1, ryTop: 2.1, ryBot: 1.9 }, { x: 0, y: 23, z: -51, rx: 2.0, ryTop: 2.0, ryBot: 1.8 }, { x: 0, y: 22, z: -56, rx: 1.9, ryTop: 1.9, ryBot: 1.7 }], pal.peltObsidian, { relief: PANTHER_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
  });

  part('tail_3', 'tail_2', [0, 22, -56], [-5, 20, -68], [5, 30, -54], ({ point }) => {
    sweepTransportTube(point, [{ x: 0, y: 22, z: -56, rx: 1.9, ryTop: 1.9, ryBot: 1.7 }, { x: 0, y: 24.5, z: -60.5, rx: 1.8, ryTop: 1.8, ryBot: 1.6 }, { x: 0, y: 27, z: -65, rx: 1.6, ryTop: 1.6, ryBot: 1.4 }], pal.rosetteViolet, { relief: PANTHER_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
  });

  // 7. Four Articulated 3-Segment Digitigrade Feline Legs (paws strictly flush at y = 0 on LOD0 & LOD1)
  // Using even paw pivot Y = 6 and lo[1] = 0 ensures anchor[1] = 6 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'FL', parent: 'torso', side: -1, hip: [-8, 34, 14], knee: [-8, 19, 12], ankle: [-8, 6, 15], footZ: 16 },
    { key: 'FR', parent: 'torso', side: 1, hip: [8, 34, 14], knee: [8, 19, 12], ankle: [8, 6, 15], footZ: 16 },
    { key: 'BL', parent: 'pelvis', side: -1, hip: [-8, 35, -18], knee: [-8, 18, -24], ankle: [-8, 6, -21], footZ: -20 },
    { key: 'BR', parent: 'pelvis', side: 1, hip: [8, 35, -18], knee: [8, 18, -24], ankle: [8, 6, -21], footZ: -20 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;
    const [ax, ay, az] = leg.ankle;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [hx - 6, ky - 4, Math.min(hz, kz) - 6],
      [hx + 6, hy + 6, Math.max(hz, kz) + 6],
      ({ point, rod }) => {
        rod([[hx, hy, hz, 3.8], [kx, ky, kz, 2.7]], pal.peltObsidian);
        // Silver-trimmed leather bracer guard on forelimbs
        if (leg.key === 'FL' || leg.key === 'FR') {
          box(point, kx - 2, ky + 2, kz + 1, kx + 2, ky + 7, kz + 3, pal.leather);
          box(point, kx - 2, ky + 4, kz + 3, kx + 2, ky + 5, kz + 3, pal.silver);
        }
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 5, ay - 3, Math.min(kz, az) - 5],
      [kx + 5, ky + 4, Math.max(kz, az) + 5],
      ({ rod }) => {
        rod([[kx, ky, kz, 2.6], [ax, ay, az, 2.1]], pal.peltDusk);
      },
    );

    part(
      `leg_${leg.key}_paw`,
      `leg_${leg.key}_lower`,
      leg.ankle,
      [ax - 5, 0, Math.min(az, leg.footZ) - 5],
      [ax + 5, ay + 4, Math.max(az, leg.footZ) + 5],
      ({ point, rod }) => {
        rod([[ax, ay, az, 2.1], [ax, 3, leg.footZ, 2.6]], pal.peltObsidian);
        // Silent plush feline paw strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, ax - 3, 0, leg.footZ - 2, ax + 3, 2, leg.footZ + 3, pal.peltObsidian);
        box(point, ax - 2, 0, leg.footZ - 1, ax + 2, 1, leg.footZ + 2, pal.pawPad);
        // Retractable ivory claws along front toes
        for (const cx of [-2, 0, 2]) {
          box(point, ax + cx, 0, leg.footZ + 3, ax + cx, 1, leg.footZ + 4, pal.clawIvory);
        }
      },
    );
  }

  const handle = r.complete();
  handle.groundOffsetY = 0;
  return wrapPantherMotion(handle);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '夜影黑豹',
  nameEn: 'Nightshade Saddled Shadow Panther',
  category: 'creature',
  rigCategory: 'quadruped',
  sculptArchetype: 'shadow_panther',
  defaultPolityId: 'concord_emerald_bough',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '通体乌黑泛幽蓝暗纹的敏捷骑乘大豹，背缚轻量化软皮斥候鞍与银扣胸甲，肉垫落地无声适合林地夜行。',
  tags: Object.freeze(['pets', 'mount', 'creature', 'shadow_panther', 'feline_mount', 'night_scout']),
  combatStats: Object.freeze({ level: 5, maxHp: 58, ac: 16, speed: 11.6 }),
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: makeMotionFit(),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
