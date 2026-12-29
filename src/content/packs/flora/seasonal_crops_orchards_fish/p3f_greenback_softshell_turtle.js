import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "chelonian_turtle",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0075,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4d5c48",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e6c656",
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
        -0.02255,
        0.015,
        0.0375
      ],
      "max": [
        -0.00755,
        0.03,
        0.06
      ]
    },
    "center": [
      -0.01505,
      0.0225,
      0.04875
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "Round",
    "irisHex": "#d2c45a",
    "eyelidHex": "#4b633c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d2c45a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.01495,
        0.015,
        0.0375
      ],
      "max": [
        0.02995,
        0.03,
        0.06
      ]
    },
    "center": [
      0.02245,
      0.0225,
      0.04875
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "Round",
    "irisHex": "#d2c45a",
    "eyelidHex": "#4b633c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d2c45a",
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


export const ASSET_ID = 'c7_life_greenback_softshell_turtle';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0075;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'swim',
  'dive',
  'surface',
  'attack_bite',
  'graze',
  'hit_flinch',
  'death',
]);


function partMat(bone, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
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
    draw({ point, clear, rod, loft });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.82, 0.77, 0.35]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.02255, 0.015, 0.0375], max: [-0.00755, 0.03, 0.06] }, center: [-0.01505, 0.0225, 0.04875], facing: [-1, 0, 0], voxelSize: 0.0075, pupilShape: 'Round', irisHex: '#d2c45a', eyelidHex: '#4b633c', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.01495, 0.015, 0.0375], max: [0.02995, 0.03, 0.06] }, center: [0.02245, 0.0225, 0.04875], facing: [1, 0, 0], voxelSize: 0.0075, pupilShape: 'Round', irisHex: '#d2c45a', eyelidHex: '#4b633c', nocturnal: false },
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'quadruped',
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'guard',
  strideHz: 1.38,
  breathHz: 0.34,
  breath: 0.0025,
  sway: 0.04,
  lateral: 0.014,
  counter: 0.032,
  tailLag: 0.72,
  curiosity: 0.18,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.44,
});

function makePalette() {
  return {
    oliveCarapace: paint('scale', 0x4b633c),
    oliveDeep: paint('scale', 0x35492b),
    oliveSpot: paint('scale', 0x627c4c),
    skirtRim: paint('scale', 0x6f8252),
    plastronCream: paint('ashlar', 0xe4d9b2),
    skinOlive: paint('scale', 0x5d7248),
    skinUnder: paint('scale', 0x9aa678),
    snoutTip: paint('scale', 0x6e8454),
    webbingOlive: paint('scale', 0x4e613e),
    clawHorn: paint('plaster', 0xd6caa2),
    eyeGold: paint('glaze', 0xd2c45a),
    eyePupil: paint('glaze', 0x121610),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0xa35a5e,
    oralTongueHex: 0xde8b8e,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Broad low-domed leathery softshell carapace tapering smoothly into extensible neck & pointed snout
  return axialProfile([
    [-22, 7.6, 5.2, 2.8],
    [-16, 9.2, 13.5, 5.2],
    [-6, 10.4, 16.5, 6.2],
    [4, 10.4, 16.2, 6.0],
    [13, 9.2, 12.6, 4.8],
    [19, 8.6, 4.6, 3.6],
    [25, 9.4, 3.8, 3.4],
    [31, 10.4, 3.6, 3.4],
    [36, 10.6, 4.2, 3.6],
    [41, 10.0, 3.0, 2.8],
    [45, 9.6, 2.0, 2.0],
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
    pelvis: jointLimits('pelvis', false, { rx: [-0.28, 0.28], ry: [-0.32, 0.32], rz: [-0.24, 0.24] }),
    torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.20, 0.20], bend: 0.45 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.52, 0.68], ry: [-0.58, 0.58], rz: [-0.26, 0.26] }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.48, 0.64], ry: [-0.55, 0.55], rz: [-0.26, 0.26] }),
    head: jointLimits('head', false, { rx: [-0.46, 0.62], ry: [-0.52, 0.52], rz: [-0.24, 0.24] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.54], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.45, 0.45], ry: [-0.58, 0.58], rz: [-0.26, 0.26] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.45, 0.45], ry: [-0.58, 0.58], rz: [-0.26, 0.26] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.65, 0.65], ry: [-0.78, 0.78], rz: [-0.42, 0.42] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.45, 0.55], ry: [-0.65, 0.65], rz: [-0.32, 0.32] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.65, 0.65], ry: [-0.78, 0.78], rz: [-0.42, 0.42] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.45, 0.55], ry: [-0.65, 0.65], rz: [-0.32, 0.32] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.65, 0.65], ry: [-0.78, 0.78], rz: [-0.42, 0.42] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.45, 0.55], ry: [-0.65, 0.65], rz: [-0.32, 0.32] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.65, 0.65], ry: [-0.78, 0.78], rz: [-0.42, 0.42] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.45, 0.55], ry: [-0.65, 0.65], rz: [-0.32, 0.32] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'plantigrade',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [-4 * vs, -4 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [4 * vs, -4 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [-4 * vs, -4 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [4 * vs, -4 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'carapace_crown', bone: 'torso', at: [0, 6 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout_tip', bone: 'head', at: [0, 0, 16 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

const TURTLE_WALK_CLIPS = new Set(['walk', 'run', 'prowl', 'swim', 'dive', 'surface']);
const TURTLE_ATTACK_CLIPS = new Set(['attack', 'attack_bite']);

function toJointMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function smoothstep(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
}

function applySoftshellMotion(joints, t, clip, params) {
  const a = String(clip || 'idle').toLowerCase();
  const n = toJointMap(joints);
  if (!n) return;
  const time = Number.isFinite(t) ? t : 0;
  const touched = [];
  const touch = (name) => {
    const j = n[name];
    if (j) touched.push(j);
    return j;
  };

  if (TURTLE_WALK_CLIPS.has(a)) {
    const isSwim = a === 'swim' || a === 'dive' || a === 'surface';
    const hz = a === 'run' ? 2.0 : MOTION_PROFILE.strideHz;
    const amp = a === 'run' ? 1.15 : a === 'prowl' ? 0.72 : 1.0;
    const phi = time * Math.PI * 2 * hz + 0.25;
    const s = Math.sin(phi);
    const c = Math.cos(phi);
    const pelvis = touch('pelvis');
    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y + (isSwim ? 0.016 : 0.010) * Math.abs(c) * amp;
      pelvis.rotation.y = -0.18 * s * amp;
      pelvis.rotation.z = 0.14 * s * amp;
    }
    const torso = touch('torso');
    if (torso) torso.rotation.y = 0.16 * s * amp;

    // Diagonal sprawling crawl / aquatic flipper sweep (FL + BR vs FR + BL)
    const flu = touch('leg_FL_upper');
    const fll = touch('leg_FL_lower');
    const fru = touch('leg_FR_upper');
    const frl = touch('leg_FR_lower');
    const blu = touch('leg_BL_upper');
    const bll = touch('leg_BL_lower');
    const bru = touch('leg_BR_upper');
    const brl = touch('leg_BR_lower');
    const sweep = isSwim ? 0.72 : 0.66;
    if (flu) {
      flu.rotation.y = sweep * s * amp;
      flu.rotation.z = 0.30 * Math.max(0, c) * amp;
      flu.rotation.x = 0.20 * s * amp;
    }
    if (fll) {
      fll.rotation.x = Math.max(0.08, 0.18 + 0.08 * c * amp);
      fll.rotation.y = -0.38 * c * amp;
      fll.rotation.z = -0.22 * s * amp;
    }
    if (fru) {
      fru.rotation.y = sweep * s * amp;
      fru.rotation.z = -0.30 * Math.max(0, -c) * amp;
      fru.rotation.x = -0.20 * s * amp;
    }
    if (frl) {
      frl.rotation.x = Math.max(0.08, 0.18 - 0.08 * c * amp);
      frl.rotation.y = 0.38 * c * amp;
      frl.rotation.z = 0.22 * s * amp;
    }
    if (blu) {
      blu.rotation.y = -0.60 * s * amp;
      blu.rotation.z = 0.28 * Math.max(0, -c) * amp;
      blu.rotation.x = -0.18 * s * amp;
    }
    if (bll) {
      bll.rotation.x = Math.max(0.08, 0.18 - 0.08 * c * amp);
      bll.rotation.y = 0.34 * c * amp;
      bll.rotation.z = 0.20 * s * amp;
    }
    if (bru) {
      bru.rotation.y = -0.60 * s * amp;
      bru.rotation.z = -0.28 * Math.max(0, c) * amp;
      bru.rotation.x = 0.18 * s * amp;
    }
    if (brl) {
      brl.rotation.x = Math.max(0.08, 0.18 + 0.08 * c * amp);
      brl.rotation.y = -0.34 * c * amp;
      brl.rotation.z = -0.20 * s * amp;
    }

    const n0 = touch('neck_0');
    const n1 = touch('neck_1');
    const head = touch('head');
    if (n0) {
      n0.rotation.x = (a === 'dive' ? 0.24 : a === 'surface' ? -0.24 : -0.10) + 0.14 * c * amp;
      n0.rotation.y = -0.20 * s * amp;
    }
    if (n1) {
      n1.rotation.x = (a === 'dive' ? 0.18 : a === 'surface' ? -0.18 : 0.08) - 0.10 * c * amp;
      n1.rotation.y = 0.16 * s * amp;
    }
    if (head) {
      head.rotation.x = -0.06 + 0.10 * c * amp;
      head.rotation.y = 0.18 * s * amp;
    }
    const t0 = touch('tail_0');
    const t1 = touch('tail_1');
    if (t0) t0.rotation.y = 0.38 * Math.sin(phi - 0.5) * amp;
    if (t1) t1.rotation.y = 0.44 * Math.sin(phi - 1.1) * amp;
  } else if (TURTLE_ATTACK_CLIPS.has(a)) {
    const raw = params?.attackElapsed ?? params?.actionElapsed;
    const elapsed = Math.max(0, raw ?? (time % 1.0));
    const load = smoothstep(elapsed / 0.34) * (1 - smoothstep((elapsed - 0.46) / 0.16));
    const snap = smoothstep((elapsed - 0.48) / 0.18) * (1 - smoothstep((elapsed - 0.82) / 0.18));
    const n0 = touch('neck_0');
    const n1 = touch('neck_1');
    const head = touch('head');
    const jaw = touch('jaw');
    if (n0) n0.rotation.x = -0.34 * load + 0.28 * snap;
    if (n1) n1.rotation.x = 0.36 * load - 0.18 * snap;
    if (head) head.rotation.x = -0.12 * load + 0.12 * snap;
    if (jaw) jaw.rotation.x = 0.42 * load + 0.12 * snap;
  } else if (a === 'idle' || a === 'guard') {
    const pelvis = touch('pelvis');
    if (pelvis) {
      pelvis.position.y = pelvis.pivotLocal.y + 0.0012 * Math.sin(time * Math.PI * 2 * 0.34);
    }
    for (const lname of ['leg_FL_upper', 'leg_FR_upper', 'leg_BL_upper', 'leg_BR_upper']) {
      const lj = touch(lname);
      if (lj) { lj.rotation.x = 0; lj.rotation.y = 0; lj.rotation.z = 0; }
    }
    for (const lname of ['leg_FL_lower', 'leg_FR_lower', 'leg_BL_lower', 'leg_BR_lower']) {
      const lj = touch(lname);
      if (lj) { lj.rotation.x = 0.14; lj.rotation.y = 0; lj.rotation.z = 0; }
    }
  } else if (a === 'graze') {
    const nibble = Math.sin(time * 4.2);
    const n0 = touch('neck_0');
    const n1 = touch('neck_1');
    const head = touch('head');
    const jaw = touch('jaw');
    if (n0) n0.rotation.x += 0.34 + 0.05 * nibble;
    if (n1) n1.rotation.x += 0.28 - 0.04 * nibble;
    if (head) head.rotation.x += 0.18;
    if (jaw) jaw.rotation.x += 0.12 + 0.08 * Math.abs(nibble);
  }
  for (const j of touched) commitJoint(j);
}

function wrapSoftshellMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateSoftshell(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applySoftshellMotion(handle.joints, t, clip, params);
    return res;
  };
  handle.bindMotion = function bindSoftshellMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateSoftshell(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applySoftshellMotion(jmap, t, clip, params);
      return res;
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Smooth leathery olive carapace with thick fleshy skirt rim & pale-yellow soft plastron
  const shellSkin = (x, y, z, v) => {
    if (v < -0.22) return pal.plastronCream(x, y, z);
    // Wide fleshy softshell skirt rim around outer perimeter of shell
    if (z >= -21 && z <= 15 && v <= 0.18) {
      return pal.skirtRim(x, y, z);
    }
    // Subtle dark olive keel & speckled pond camouflage dots
    const dot = ((Math.abs(Math.round(x * 1.3)) + Math.abs(Math.round(z * 1.1))) % 7) === 0;
    if (Math.abs(x) <= 1.5 && v > 0.72) return pal.oliveDeep(x, y, z);
    if (dot && v > 0.35) return pal.oliveSpot(x, y, z);
    return pal.oliveCarapace(x, y, z);
  };

  const neckHeadSkin = (x, y, z, v) => {
    if (v < -0.20) return pal.skinUnder(x, y, z);
    return pal.skinOlive(x, y, z);
  };

  const jawHinge = [0, 9, 34];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 9.8 - (z - 34) * 0.08,
    tip: 45,
    baleen: false,
    skin: neckHeadSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });
  const isOralInner = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const lipZ = Math.round(9.8 - (z - 34) * 0.08);
    if (z >= 41 && z <= 42 && Math.abs(x) <= 2 && Math.abs(u) < 0.70) {
      if (Math.abs(x) <= 1) {
        if (y < lipZ + 2) return null;
        if (y === lipZ + 2) return pal.oralPalateHex;
      } else {
        if (y < lipZ) return null;
        if (y === lipZ) return neckHeadSkin(x, y, z, v);
      }
    }
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (Math.abs(u) > 0.50 || z >= 43 || z <= 39)) return neckHeadSkin(x, y, z, v);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const lipZ = Math.round(9.8 - (z - 34) * 0.08);
    if (y < lipZ && (Math.abs(u) >= 0.60 || z >= 43)) return neckHeadSkin(x, y, z, v);
    if (z >= 41 && z <= 42 && Math.abs(x) <= 2 && y < lipZ) {
      if (Math.abs(x) <= 1) {
        if (y > lipZ - 2) return null;
        if (y === lipZ - 2) return pal.oralTongueHex;
        return neckHeadSkin(x, y, z, v);
      }
      return neckHeadSkin(x, y, z, v);
    }
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c)) return neckHeadSkin(x, y, z, v);
    return c;
  };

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


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = r.bone;
  const _w13EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  r.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'skin_living';
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const _s = val >>> 24;
        const _ck = _s > 0 ? g.materialKeys[_s - 1] : undefined;
        if (_ck === 'eye_cornea' || _ck === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = (/foot|claw|leg|beak|jaw|head/.test(name) && r > 185 && gr > 175 && b > 135) ? 'plaster' : 'skin_living';
        if (nextKey && nextKey !== _ck) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (rear half of leathery olive carapace, wide fleshy skirt rim, cream plastron)
  const pelvisPlug = loftSocketPlug(profile, -2, 1, 0.20, 2);
  part('pelvis', 'root', [0, 9, -11], [-20, 3, -24], [20, 18, pelvisPlug.to + 2], ({ rod, loft }) => {
    loft(profile, -22, -2, shellSkin);
    pelvisPlug.draw(loft, pal.oliveCarapace);
    // Broad fleshy posterior softshell skirt flange
    rod([[-14, 7.6, -13, 2.2], [-9, 7.0, -19, 2.0], [0, 6.8, -22, 2.0], [9, 7.0, -19, 2.0], [14, 7.6, -13, 2.2]], pal.skirtRim);
  });

  // 2. Torso (anterior leathery olive carapace & wide fleshy lateral skirt)
  const torsoBackPlug = loftSocketPlug(profile, -3, -1, 0.20, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 16, 1, 0.20, 2);
  part('torso', 'pelvis', [0, 10, 4], [-20, 3, torsoBackPlug.from - 2], [20, 19, torsoFrontPlug.to + 2], ({ rod, loft }) => {
    loft(profile, -3, 16, shellSkin);
    torsoBackPlug.draw(loft, pal.oliveCarapace);
    torsoFrontPlug.draw(loft, pal.skinOlive);
    // Wide fleshy lateral & anterior skirt rim
    for (const s of [-1, 1]) {
      rod([[s * 16.5, 8.0, -4, 2.2], [s * 16.2, 8.0, 5, 2.2], [s * 13.0, 7.8, 12, 2.0]], pal.skirtRim);
    }
  });

  // 3. Extensible 2-Segment Long Softshell Neck (neck_0 -> neck_1)
  const n0BackPlug = loftSocketPlug(profile, 16, -1, 0.22, 2);
  const n0FrontPlug = loftSocketPlug(profile, 24, 1, 0.22, 2);
  part('neck_0', 'torso', [0, 9, 17], [-7, 4, n0BackPlug.from - 2], [7, 16, n0FrontPlug.to + 2], ({ loft }) => {
    loft(profile, 16, 24, neckHeadSkin);
    n0BackPlug.draw(loft, pal.skinOlive);
    n0FrontPlug.draw(loft, pal.skinOlive);
  });

  const n1BackPlug = loftSocketPlug(profile, 24, -1, 0.22, 2);
  const n1FrontPlug = loftSocketPlug(profile, 32, 1, 0.22, 2);
  part('neck_1', 'neck_0', [0, 10, 25], [-7, 5, n1BackPlug.from - 2], [7, 17, n1FrontPlug.to + 2], ({ loft }) => {
    loft(profile, 24, 32, neckHeadSkin);
    n1BackPlug.draw(loft, pal.skinOlive);
    n1FrontPlug.draw(loft, pal.skinOlive);
  });

  // 4. Head (streamlined softshell skull, gold-ringed eyes embedded solidly, pointed tubular snorkel snout)
  const headPlug = loftSocketPlug(profile, 32, -1, 0.22, 2);
  partMat(r.bone, 'head', 'neck_1', [0, 10, 32], [-7, 5, headPlug.from - 2], [7, 16, 51], ({ point, clear, rod, loft }) => {
    // Cheek housing rod before headPlug & loft so jaw hinge seals solidly
    rod([[-2.8, 9.8, 34.0, 2.8], [2.8, 9.8, 34.0, 2.8]], pal.skinOlive);
    headPlug.draw(loft, pal.skinOlive);
    loft(profile, 32, 45, shadeUpperHead);
    // Internal throat bulkhead strictly inside the skull behind the oral cavity (prevents see-through leaks)
    for (let z = 36; z <= 38; z++) {
      for (let y = 7; y <= 11; y++) {
        for (let x = -2; x <= 2; x++) {
          point(x, y, z, mouth.meta.throat);
        }
      }
      for (let y = 7; y <= 11; y++) {
        for (const s of [-3, 3]) point(s, y, z, pal.skinOlive(s, y, z));
      }
      for (let x = -2; x <= 2; x++) point(x, 6, z, pal.skinUnder(x, 6, z));
    }
    // Signature softshell pointed tubular snorkel snout overlapped solidly into upper skull (LOD0 & LOD1)
    rod([[0, 10.0, 42.0, 2.1], [0, 10.2, 44.6, 1.8], [0, 10.4, 47.0, 1.4], [0, 10.6, 49.0, 1.15]], pal.snoutTip);
    // Re-carve recessed inner palate vault strictly inside z=41..42 after snout rod overlap, capped with olive snout top
    for (let z = 41; z <= 42; z++) {
      const lipZ = Math.round(9.8 - (z - 34) * 0.08);
      for (let x = -1; x <= 1; x++) {
        for (let y = 7; y < lipZ + 2; y++) clear(x, y, z);
        point(x, lipZ + 2, z, pal.oralPalateHex);
        point(x, lipZ + 3, z, pal.skinOlive(x, lipZ + 3, z));
      }
      for (const s of [-2, 2]) {
        point(s, lipZ, z, pal.skinOlive(s, lipZ, z));
        point(s, lipZ + 1, z, pal.skinOlive(s, lipZ + 1, z));
        point(s, lipZ + 2, z, pal.skinOlive(s, lipZ + 2, z));
      }
    }
    // Option B micro-recessed gold-ringed aquatic softshell eyes
    for (const s of [-1, 1]) {
      for (const y of [12, 13]) {
        for (const z of [37, 38, 39]) {
          clear(s * 4, y, z);
          clear(s * 3, y, z);
          point(s * 1, y, z, 0x121610);
          const col = y === 13 && z === 38 ? 0x121610 : y === 13 && z === 39 ? 0xfaf7e8 : 0xd2c45a;
          point(s * 2, y, z, col, 'eye_cornea');
          point(s * 3, y, z, col, 'eye_cornea');
        }
      }
      for (const y of [14, 15]) {
        for (const z of [37, 38, 39]) {
          point(s * 2, y, z, 0x4b633c, 'eyelid_skin');
          point(s * 3, y, z, 0x4b633c, 'eyelid_skin');
        }
      }
    }
  });

  // 5. Articulated Jaw (OralSculpt horny beak lofted solidly onto profile)
  part('jaw', 'head', jawHinge, [-5, 5, 33], [5, 12, 46], ({ point, loft }) => {
    loft(profile, 34, 45, shadeLowerJaw);
    for (let z = 41; z <= 42; z++) {
      const lipZ = Math.round(9.8 - (z - 34) * 0.08);
      for (let x = -1; x <= 1; x++) {
        point(x, lipZ - 2, z, pal.oralTongueHex);
        point(x, lipZ - 3, z, pal.skinUnder(x, lipZ - 3, z));
      }
      for (const s of [-2, 2]) {
        point(s, lipZ, z, pal.skinOlive(s, lipZ, z));
        point(s, lipZ - 1, z, pal.skinOlive(s, lipZ - 1, z));
        point(s, lipZ - 2, z, pal.skinUnder(s, lipZ - 2, z));
      }
    }
    // Solid front beak lip cap at z=43 so zero pink tongue is visible from front (+Z)
    for (let x = -1; x <= 1; x++) {
      for (let y = 6; y <= 8; y++) point(x, y, 43, pal.skinUnder(x, y, 43));
    }
  });

  // 6. Small Tapered Softshell Tail (tail_0 -> tail_1)
  part('tail_0', 'pelvis', [0, 7, -21], [-4, 4, -29], [4, 11, -19], ({ rod }) => {
    rod([[0, 7.4, -20.5, 2.2], [0, 6.6, -24.5, 1.7], [0, 6.0, -27.5, 1.3]], pal.skinOlive);
  });
  part('tail_1', 'tail_0', [0, 6, -27], [-3, 3, -34], [3, 9, -25], ({ rod }) => {
    rod([[0, 6.0, -27.0, 1.3], [0, 5.4, -30.5, 1.0], [0, 5.0, -32.8, 0.8]], pal.skinOlive);
  });

  // 7. Webbed 3-Claw Paddling Limbs (even-Y lower pivots at y = 4, lo[1] = 0, webbed feet flush at y = 0..1)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Front webbed flipper-limb
    part(`leg_F${side}_upper`, 'torso', [s * 12, 6, 10], [s * 12 - 7, 2, 5], [s * 12 + 7, 10, 16], ({ rod }) => {
      rod([[s * 11.5, 6.8, 10.0, 2.6], [s * 15.5, 5.4, 11.8, 2.2], [s * 18.0, 4.2, 13.0, 2.0]], pal.skinOlive);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 18, 4, 13], [s * 18 - 6, 0, 9], [s * 18 + 6, 7, 20], ({ point, rod }) => {
      rod([[s * 18.0, 4.0, 13.0, 2.0], [s * 20.0, 2.0, 15.5, 2.1]], pal.webbingOlive);
      // Broad symmetric webbed foot flush at y = 0..1 (6x6 footprint so LOD1 stays at y = 0)
      box(point, s * 18 - 2 * s, 0, 13, s * 18 + 4 * s, 1, 18, pal.webbingOlive);
      // Three distinct pale horn swimming claws
      for (const dz of [-1, 0, 1]) {
        const cx = s > 0 ? 22 : -22;
        point(cx, 0, 16 + dz * 2, pal.clawHorn(cx, 0, 16 + dz * 2));
        point(cx + s, 0, 16 + dz * 2, pal.clawHorn(cx + s, 0, 16 + dz * 2));
      }
    });

    // Hind webbed flipper-limb
    part(`leg_B${side}_upper`, 'pelvis', [s * 12, 6, -12], [s * 12 - 7, 2, -18], [s * 12 + 7, 10, -7], ({ rod }) => {
      rod([[s * 11.5, 6.8, -12.0, 2.7], [s * 15.5, 5.4, -14.2, 2.3], [s * 18.0, 4.2, -15.5, 2.0]], pal.skinOlive);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 18, 4, -15], [s * 18 - 6, 0, -22], [s * 18 + 6, 7, -11], ({ point, rod }) => {
      rod([[s * 18.0, 4.0, -15.5, 2.0], [s * 20.0, 2.0, -18.0, 2.1]], pal.webbingOlive);
      // Broad symmetric webbed hind paddle foot flush at y = 0..1
      box(point, s * 18 - 2 * s, 0, -20, s * 18 + 4 * s, 1, -15, pal.webbingOlive);
      for (const dz of [-1, 0, 1]) {
        const cx = s > 0 ? 22 : -22;
        point(cx, 0, -18 + dz * 2, pal.clawHorn(cx, 0, -18 + dz * 2));
        point(cx + s, 0, -18 + dz * 2, pal.clawHorn(cx + s, 0, -18 + dz * 2));
      }
    });
  }

  return wrapSoftshellMotion(r.complete());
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
  name: '绿背水鳖',
  nameEn: 'Olive-Back Pond Softshell Turtle',
  lore: '栖于静水荷塘泥底的革质软壳水鳖，裙边宽厚肥润且吻端尖长，常在午后爬上浮木晒背，文火慢炖裙边胶香浓郁。',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  sculptArchetype: 'aquatic_softshell_turtle',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  habitatMedium: 'aquatic',
  dietType: 'omnivore',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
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
