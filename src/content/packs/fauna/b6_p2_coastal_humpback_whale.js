import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits, commitJoint } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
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
      lashHex: '#221b18',
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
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
        -1.144,
        -0.088,
        0.704
      ],
      "max": [
        -0.88,
        0.088,
        0.88
      ]
    },
    "center": [
      -1.012,
      0.0,
      0.792
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.088,
    "pupilShape": "Round",
    "irisHex": "#f2ca52",
    "eyelidHex": "#1d2630",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2ca52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.88,
        -0.088,
        0.704
      ],
      "max": [
        1.144,
        0.088,
        0.88
      ]
    },
    "center": [
      1.012,
      0.0,
      0.792
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.088,
    "pupilShape": "Round",
    "irisHex": "#f2ca52",
    "eyelidHex": "#1d2630",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2ca52",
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


export const ASSET_ID = 'c2_fauna_coastal_humpback_whale';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.088;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_charge',
  'attack_bite',
  'attack_tail_sweep',
  'attack_breach_slam',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const origSet = g.set.bind(g);
      g.set = (x, y, z, col, mat) => origSet(x, y, z, col, mat === undefined || mat === 1 ? 'skin_living' : mat);
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'eye_L' || name === 'eye_R') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 'skin_living');
        eyeG.set(lx, ly, lz, c, mat);
      }
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  return { part, eyeSet, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-1.056, -0.176, 0.616]),
      max: Object.freeze([-0.792, 0.352, 0.968]),
    }),
    center: Object.freeze([-0.924, 0.044, 0.792]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.088,
    pupilShape: 'Round',
    irisHex: '#26323c',
    eyelidHex: '#1d2630',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.88, -0.176, 0.616]),
      max: Object.freeze([1.144, 0.352, 0.968]),
    }),
    center: Object.freeze([1.012, 0.044, 0.792]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.088,
    pupilShape: 'Round',
    irisHex: '#26323c',
    eyelidHex: '#1d2630',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'prowl',
  tailLag: 0.78,
  strideHz: 0.72,
  sway: 0.06,
  breathHz: 0.25,
  breath: 0.025,
  curiosity: 0.03,
  windup: 0.75,
  strike: 0.35,
  recovery: 0.9,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'gel',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['body']),
      at: Object.freeze([0, -22 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([]),
});
export const motionFit = MOTION_FIT;


const WHALE_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.28, 0.3], ry: [-0.26, 0.26], rz: [-0.18, 0.18], bend: 0.34 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.72], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.26, 0.26], ry: [-0.22, 0.22], rz: [-0.14, 0.14], bend: 0.3 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.3, 0.3], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.34 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.38], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.42 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.46, 0.46], ry: [-0.36, 0.36], rz: [-0.2, 0.2], bend: 0.48 }),
  fluke: jointLimits('tail_fluke', false, { rx: [-0.52, 0.52], ry: [-0.24, 0.24], rz: [-0.22, 0.22], bend: 0.54 }),
  flipper_L_inner: jointLimits('fin_L', false, { rx: [-0.45, 0.45], ry: [-0.4, 0.4], rz: [-0.65, 0.65] }),
  flipper_L_tip: jointLimits('fin_L_tip', false, { rx: [-0.35, 0.35], ry: [-0.3, 0.3], rz: [-0.5, 0.5] }),
  flipper_R_inner: jointLimits('fin_R', false, { rx: [-0.45, 0.45], ry: [-0.4, 0.4], rz: [-0.65, 0.65] }),
  flipper_R_tip: jointLimits('fin_R_tip', false, { rx: [-0.35, 0.35], ry: [-0.3, 0.3], rz: [-0.5, 0.5] }),
});

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -4.356, y: 0, z: -6.38 }),
  max: Object.freeze({ x: 4.356, y: 3.08, z: 6.38 }),
});

const PAL = Object.freeze({
  slateDeep: 0x1e2c3a,
  slateMid: 0x2b3f52,
  slateLight: 0x3e586e,
  dorsalSheen: 0x52718a,
  bellyCream: 0xe6e1d3,
  bellyPale: 0xd0cbbd,
  pleatGroove: 0x7b8894,
  barnacleLight: 0xf2ede0,
  barnacleGray: 0xb8b2a2,
  tubercleDark: 0x243444,
  blowholeDark: 0x121b24,
  eyeGlow: 0x8adcf2,
  eyeRim: 0x141d26,
  baleenGum: 0x5c3c44,
  baleenPalate: 0x3b262e,
  baleenTongue: 0x9c6570,
  flukeMottle: 0xd9d6cc,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function whaleShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Ventral throat pleats & pleated cream belly (grooved longitudinal furrows)
  if (ny < -0.22 && z > -14) {
    const pleat = Math.abs(x) % 2 === 0;
    if (z > 4 && pleat && ny < -0.35) return PAL.pleatGroove;
    if (n > 0.86) return PAL.barnacleLight;
    if (n > 0.78) return PAL.barnacleGray;
    return n > 0.45 ? PAL.bellyCream : PAL.bellyPale;
  }
  // Mottled light ventral underside along tail peduncle
  if (ny < -0.45) {
    return n > 0.6 ? PAL.bellyPale : PAL.slateLight;
  }
  // Barnacle clusters scattered near throat margin & chin
  if (z > 24 && Math.abs(ny) < 0.25 && n > 0.9) {
    return PAL.barnacleLight;
  }
  // Deep rock-slate blue-gray dorsal skin with subtle highlight sheen
  if (ny > 0.65) {
    return n > 0.7 ? PAL.dorsalSheen : n < 0.25 ? PAL.slateDeep : PAL.slateMid;
  }
  return n > 0.72 ? PAL.slateLight : n < 0.25 ? PAL.slateDeep : PAL.slateMid;
}

function fillBox({ point }, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const c = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (c != null) point(x, y, z, c);
      }
    }
  }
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

function buildWhaleProfile() {
  // Unified streamlined coastal humpback whale body from peduncle tip (-88) to rostrum tip (+67) (~14.26m at 0.088m)
  return axialProfile([
    [-88, 24.0, 1.8, 1.6],
    [-80, 24.0, 2.6, 2.4],
    [-70, 24.0, 3.6, 3.5],
    [-58, 23.8, 4.8, 4.9],
    [-44, 23.5, 6.2, 6.4],
    [-32, 23.0, 7.8, 8.2],
    [-20, 22.5, 10.2, 10.2],
    [-8, 22.0, 12.6, 12.0],
    [4, 21.6, 14.4, 13.2],
    [16, 21.8, 15.6, 13.8],
    [28, 22.0, 14.8, 12.8],
    [38, 22.4, 13.0, 11.2],
    [48, 22.6, 10.6, 9.2],
    [56, 22.8, 7.8, 6.8],
    [63, 23.1, 4.6, 4.2],
    [67, 23.3, 2.2, 2.2],
  ]);
}

function buildFlipperSegment(draw, side, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, chordStart, chordEnd, isTip) {
  const steps = Math.abs(xEnd - xStart);
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(xStart + (xEnd - xStart) * t);
    const cy = yStart + (yEnd - yStart) * t;
    const zLead = zLeadStart + (zLeadEnd - zLeadStart) * t;
    const chord = chordStart + (chordEnd - chordStart) * t;
    // Characteristic scalloped leading-edge tubercles on humpback pectoral flippers
    const knob = Math.sin(i * 0.95) > 0.45 ? 1.5 : 0;
    const z0 = Math.floor(zLead - chord);
    const z1 = Math.ceil(zLead + knob);

    for (let z = z0; z <= z1; z++) {
      const cz = (zLead + knob - z) / Math.max(1, chord + knob);
      const thick = Math.max(1, Math.round(Math.sin(Math.min(1, Math.max(0, cz)) * Math.PI) * (isTip ? 2.2 : 3.4)));
      for (let dy = -thick; dy <= thick; dy++) {
        const y = Math.round(cy + dy);
        const isLeading = z >= zLead - 1;
        let col;
        if (isLeading && knob > 0 && hash3(x, y, z) > 0.45) {
          col = PAL.barnacleLight;
        } else if (dy < 0) {
          col = hash3(x, y, z) > 0.72 ? PAL.bellyPale : PAL.bellyCream;
        } else if (dy === thick) {
          col = hash3(x, y, z) > 0.85 ? PAL.barnacleGray : PAL.slateDeep;
        } else {
          col = PAL.slateMid;
        }
        draw.point(x, y, z, col);
      }
    }
  }
}

function jointsMap(joints) {
  if (!joints) return null;
  return Array.isArray(joints) ? Object.fromEntries(joints.map((j) => [j.name, j])) : joints;
}

function applyWhaleSwimPose(joints, t, clip, params) {
  const byName = jointsMap(joints);
  if (!byName) return;
  const elapsed = Math.max(0, params?.actionElapsed ?? t);
  const active =
    clip === 'swim' || clip === 'walk' || clip === 'run' || clip === 'dive' || clip === 'surface' || clip === 'bank';
  const fast = clip === 'run' || clip === 'dive';
  const hz = fast ? 1.05 : active ? MOTION_PROFILE.strideHz : 0.34;
  const phase = elapsed * Math.PI * 2 * hz;
  const amp = fast ? 1.2 : active ? 1.0 : 0.28;
  const set = (name, rx, ry, rz) => {
    const j = byName[name];
    if (!j) return;
    if (rx != null) j.rotation.x = rx;
    if (ry != null) j.rotation.y = ry;
    if (rz != null) j.rotation.z = rz;
    commitJoint(j);
  };
  // Dorsoventral (vertical) cetacean fluke wave along spine -> tail -> fluke
  const body = byName.body;
  if (body) {
    body.position.y = body.pivotLocal.y + (active ? 0.28 : 0.08) * Math.sin(phase);
    if (clip !== 'attack_breach_slam') {
      body.rotation.x = (active ? 0.1 : 0.03) * Math.cos(phase) + (clip === 'dive' ? 0.28 : clip === 'surface' ? -0.24 : 0);
      body.rotation.y = 0.035 * amp * Math.sin(phase * 0.5);
    }
    commitJoint(body);
  }
  set('head', -0.07 * amp * Math.cos(phase + 0.35), 0.025 * amp * Math.sin(phase * 0.5), null);
  set('spine_1', 0.16 * amp * Math.sin(phase - 0.55), 0.02 * amp * Math.sin(phase), null);
  set('spine_2', 0.22 * amp * Math.sin(phase - 1.15), 0.025 * amp * Math.sin(phase - 0.5), null);
  set('tail_1', 0.3 * amp * Math.sin(phase - 1.8), 0.03 * amp * Math.sin(phase - 1.0), null);
  set('tail_2', 0.38 * amp * Math.sin(phase - 2.45), 0.03 * amp * Math.sin(phase - 1.5), null);
  set('fluke', 0.46 * amp * Math.sin(phase - 3.1), 0, null);
  // Graceful pectoral flipper rowing strokes
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const stroke = Math.sin(phase - 0.4);
    const sweep = Math.cos(phase - 0.4);
    set(`flipper_${tag}_inner`, 0.24 * amp * sweep, s * 0.14 * amp * sweep, s * (0.08 + 0.38 * amp * stroke));
    set(`flipper_${tag}_tip`, 0.14 * amp * Math.sin(phase - 1.0), 0, s * 0.26 * amp * Math.sin(phase - 1.05));
  }
}

function wrapWhaleHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateWhale(t, clip = 'idle', params) {
    const resolved = clip === 'walk' ? 'swim' : clip;
    const out = baseAnimate(t, resolved, params);
    if (out !== false) applyWhaleSwimPose(handle.joints, t, resolved, params);
    return out;
  };
  handle.bindMotion = function bindWhaleMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateWhale(t, clip = 'idle', params) {
      const resolved = clip === 'walk' ? 'swim' : clip;
      const out = baseUpdate(t, resolved, params);
      if (out !== false) applyWhaleSwimPose(driver.handle?.joints, t, resolved, params);
      return out;
    };
    return driver;
  };
  return handle;
}

function buildHumpbackWhaleRig(id = ASSET_ID, ctx = {}) {
  const profile = buildWhaleProfile();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Filter-feeding baleen whale oral cavity (baleen: true)
  const mouth = oralSculpt(profile, {
    hinge: [0, 19, 34],
    lip: (z) => Math.round(20.4 + 0.08 * (z - 34)),
    tip: 65,
    baleen: true,
    skin: (x, y, z, ny, nx) => whaleShade(x, y, z, ny, nx),
    gum: PAL.baleenGum,
    palate: PAL.baleenPalate,
    tongue: PAL.baleenTongue,
  });

  const isOuterLip = (x, z) => {
    const [, rx] = profile(z);
    return Math.abs(x) >= rx - 2.4;
  };

  // Seamless inter-segment socket plugs along the continuous flexible spine
  const plugHead = loftSocketPlug(profile, 32, -1, 0.34, 3);
  const plugSpine1 = loftSocketPlug(profile, 10, 1, 0.34, 3);
  const plugSpine2 = loftSocketPlug(profile, -8, 1, 0.36, 3);
  const plugTail1 = loftSocketPlug(profile, -24, 1, 0.38, 3);
  const plugTail2 = loftSocketPlug(profile, -48, 1, 0.4, 3);
  const plugFluke = loftSocketPlug(profile, -78, 1, 0.4, 3);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: mouth.meta,
    limits: WHALE_JOINT_LIMITS,
    eyeProfile: EYE_PROFILE,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const { part, eyeBox } = createEyeSculptor(kernel);

  // 1. BODY (main anterior thorax with pleated ventral throat sac)
  part('body', 'root', [0, 22, 20], [-18, 6, 6], [18, 38, 35], (draw) => {
    draw.loft(profile, 10, 32, whaleShade);
  });

  // 2. HEAD (rostrum with baleen oralSculpt upper cavity, blowholes, snout tubercles & eyes)
  part('head', 'body', [0, 22, 32], [-16, 9, 22], [16, 36, 69], (draw) => {
    plugHead.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, 32, 67, (x, y, z, ny, nx, depth) => {
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if ((c === PAL.baleenGum || c === PAL.baleenPalate) && isOuterLip(x, z)) {
        return whaleShade(x, y, z, ny, nx);
      }
      if (c === mouth.meta.throat && (isOuterLip(x, z) || depth <= 1.5)) {
        return whaleShade(x, y, z, ny, nx);
      }
      return c;
    });
    mouth.dentition(draw, true);

    // Paired dorsal blowholes recessed slightly on crown
    for (const side of [-1, 1]) {
      fillBox(draw, side * 2, 33, 36, side * 2, 34, 39, PAL.blowholeDark);
    }

    // Characteristic humpback rostrum tubercles (sensory knobs along upper snout)
    for (let z = 40; z <= 62; z += 5) {
      const [cy, rx, ry] = profile(z);
      const topY = Math.round(cy + ry);
      for (const side of [-1, 1]) {
        const kx = Math.round(side * rx * 0.58);
        fillEllipsoid(draw, kx, topY, z, 1.3, 1.1, 1.3, (x, y, z2) =>
          hash3(x, y, z2) > 0.55 ? PAL.barnacleGray : PAL.tubercleDark,
        );
      }
      fillEllipsoid(draw, 0, topY, z + 2, 1.2, 1.0, 1.2, PAL.tubercleDark);
    }

    // Expressive glowing lateral whale eyes (`eye_cornea`) with orbital ridges (`eyelid_skin`)
    for (const side of [-1, 1]) {
      eyeBox(side * 10, 24, 39, side * 12, 25, 42, PAL.eyeRim, 'eyelid_skin');
      eyeBox(side * 10, 20, 39, side * 12, 20, 42, PAL.eyeRim, 'eyelid_skin');
      // Solid opaque backing inside the socket so eye_cornea never exposes inside-facing quads
      eyeBox(side * 10, 21, 40, side * 10, 22, 41, PAL.eyeRim, 'eyelid_skin');
      eyeBox(side * 11, 21, 40, side * 12, 22, 41, PAL.eyeGlow, 'eye_cornea');
    }
  });

  // 3. JAW (independent articulated filter-feeding lower jaw with tucked interior hinge)
  part('jaw', 'head', [0, 19, 34], [-14, 7, 32], [14, 24, 67], (draw) => {
    draw.loft(profile, 33, 65, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.42 || Math.abs(u) > 0.86)) return null;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if ((c === PAL.baleenGum || c === PAL.baleenTongue) && (isOuterLip(x, z) || depth <= 1.2)) {
        return whaleShade(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition(draw, false);
    // Compact interior hinge axle strictly inside the jaw contour (avoids oversized baleen condyle block)
    draw.rod([[-6.2, 19.5, 34.5, 3.6], [6.2, 19.5, 34.5, 3.6]], PAL.slateDeep);
    // Chin barnacle cluster at lower mandible tip
    fillEllipsoid(draw, 0, 21, 64, 2.2, 1.6, 2.0, (x, y, z) =>
      hash3(x, y, z) > 0.4 ? PAL.barnacleLight : PAL.barnacleGray,
    );
  });

  // 4. LONG KNOBBY PECTORAL FLIPPERS: flipper_{L,R}_inner -> flipper_{L,R}_tip
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sx = side * 14;
    const mx = side * 32;
    const ex = side * 49;

    part(
      `flipper_${tag}_inner`,
      'body',
      [sx, 16, 24],
      [Math.min(sx, mx) - 2, 7, 4],
      [Math.max(sx, mx) + 2, 23, 30],
      (draw) => {
        buildFlipperSegment(draw, side, sx, mx, 16, 13, 26, 20, 12, 11, false);
      },
    );

    part(
      `flipper_${tag}_tip`,
      `flipper_${tag}_inner`,
      [mx, 13, 18],
      [Math.min(mx, ex) - 2, 4, -2],
      [Math.max(mx, ex) + 2, 20, 24],
      (draw) => {
        buildFlipperSegment(draw, side, mx, ex, 13, 11, 20, 10, 11, 4, true);
      },
    );
  }

  // 5. SPINE_1 (mid trunk, z = -8..10)
  part('spine_1', 'body', [0, 22, 10], [-16, 7, -10], [16, 38, 20], (draw) => {
    plugSpine1.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -8, 10, whaleShade);
  });

  // 6. SPINE_2 (posterior trunk with iconic humpback dorsal fin & fleshy hump ridge, z = -24..-8)
  part('spine_2', 'spine_1', [0, 22, -8], [-14, 8, -26], [14, 44, 2], (draw) => {
    plugSpine2.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -24, -8, whaleShade);

    // Characteristic fleshy hump & swept-back falcate dorsal fin (z = -20..-9)
    for (let z = -20; z <= -9; z++) {
      const t = (z + 20) / 11; // 0 = rear, 1 = front
      const finH = Math.round(Math.sin(t * Math.PI) * 8.5 + (1 - t) * 2.5);
      const [cy, , ry] = profile(z);
      const baseTop = Math.floor(cy + ry) - 1;
      for (let dy = 0; dy <= finH; dy++) {
        const halfW = dy < 3 ? 2 : dy < 6 ? 1 : 0;
        for (let dx = -halfW; dx <= halfW; dx++) {
          draw.point(dx, baseTop + dy, z, dy > finH - 2 ? PAL.dorsalSheen : PAL.slateDeep);
        }
      }
    }
  });

  // 7. TAIL_1 (muscular caudal peduncle front, z = -48..-24)
  part('tail_1', 'spine_2', [0, 23, -24], [-11, 11, -50], [11, 35, -15], (draw) => {
    plugTail1.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -48, -24, whaleShade);
    // Dorsal peduncle knuckle ridge
    for (let z = -46; z <= -26; z += 4) {
      const [cy, , ry] = profile(z);
      fillEllipsoid(draw, 0, Math.round(cy + ry), z, 1.3, 1.4, 1.6, PAL.slateDeep);
    }
  });

  // 8. TAIL_2 (narrow caudal peduncle stock, z = -78..-48)
  part('tail_2', 'tail_1', [0, 24, -48], [-8, 14, -80], [8, 33, -40], (draw) => {
    plugTail2.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -78, -48, whaleShade);
  });

  // 9. FLUKE (broad horizontal notched humpback tail fluke with mottled underside, z = -94..-76)
  part('fluke', 'tail_2', [0, 24, -78], [-27, 19, -96], [27, 29, -70], (draw) => {
    plugFluke.draw(draw.loft, PAL.slateDeep);
    draw.loft(profile, -88, -78, whaleShade);

    // Broad crescent-shaped horizontal tail fluke wings (x = -26..+26)
    for (let x = -26; x <= 26; x++) {
      const ax = Math.abs(x) / 26;
      // Central median fluke notch at x near 0
      const notch = ax < 0.08 ? (0.08 - ax) * 32 : 0;
      const zLead = -78 - Math.pow(ax, 1.35) * 10;
      const chord = (1 - Math.pow(ax, 1.5)) * 12 + 2 - notch;
      const z0 = Math.floor(zLead - Math.max(1, chord));
      const z1 = Math.ceil(zLead);

      for (let z = z0; z <= z1; z++) {
        const cz = (zLead - z) / Math.max(1, chord);
        // Subtle scalloped trailing edge
        if (cz > 0.84 && Math.abs(x) % 3 === 1) continue;
        const thick = cz < 0.35 && ax < 0.55 ? 2 : 1;
        for (let dy = -thick; dy <= thick; dy++) {
          const y = 24 + dy;
          let col;
          if (dy < 0) {
            col = hash3(x, y, z) > 0.38 ? PAL.flukeMottle : PAL.slateLight;
          } else if (cz > 0.82) {
            col = PAL.dorsalSheen;
          } else {
            col = PAL.slateDeep;
          }
          draw.point(x, y, z, col);
        }
      }
    }
  });

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return wrapWhaleHandle(handle);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildHumpbackWhaleRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const WHALE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '近海座头鲸',
  nameEn: 'Coastal Humpback Whale',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildHumpbackWhaleRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '近海座头鲸',
  nameEn: 'Coastal Humpback Whale',
  lore: '巡游于近海深水湾的庞大座头鲸，深岩蓝灰背脊配结节长胸鳍与斑驳藤壶腹喉褶皱，能张开鲸须滤食并跃水拍浪。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'aquatic', 'whale', 'humpback', 'serpentine_aquatic', 'baleen']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 144,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['skin_living', 'ashlar', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'coastal_humpback_whale',
  }),
  bounds: DEFAULT_BOUNDS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: WHALE_ARCHETYPE_INSTANCE,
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
