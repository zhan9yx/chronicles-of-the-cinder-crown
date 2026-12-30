import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.16,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.16, dorsalKeel: 0.07, ventralKeel: 0.08,
      flankFlat: 0.17, pearBias: 0.08, croupGroove: 0.04,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.13, 0.27, 16),
  });
}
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
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.01,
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
        -0.04,
        -0.01,
        0.07
      ],
      "max": [
        -0.03,
        0.01,
        0.1
      ]
    },
    "center": [
      -0.035,
      0,
      0.085
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0b848",
    "eyelidHex": "#6b4428",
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
        0.04,
        -0.01,
        0.07
      ],
      "max": [
        0.05,
        0.01,
        0.1
      ]
    },
    "center": [
      0.045,
      0,
      0.085
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0b848",
    "eyelidHex": "#6b4428",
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


export const ASSET_ID = 'c9_pet_blacknose_truffle_hound';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.010;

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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.42, 0.28, 0.18]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const __legacySweep = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 }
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
    draw({ point, clear, sweepLegacy: __legacySweep, loft, g });
  });
}

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.04, -0.01, 0.07], max: [-0.03, 0.01, 0.1] }, center: [-0.035, 0, 0.085], facing: [-1, 0, 0], voxelSize: 0.01, pupilShape: 'Round', irisHex: '#3b2418', eyelidHex: '#6b4428', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.04, -0.01, 0.07], max: [0.05, 0.01, 0.1] }, center: [0.045, 0, 0.085], facing: [1, 0, 0], voxelSize: 0.01, pupilShape: 'Round', irisHex: '#3b2418', eyelidHex: '#6b4428', nocturnal: true },
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.64,
  breathHz: 0.46,
  breath: 0.015,
  sway: 0.060,
  lateral: 0.030,
  counter: 0.052,
  tailLag: 0.66,
  curiosity: 0.30,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.42,
  anatomicalPreset: 'canid',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'High',
  emergentActions: Object.freeze(['doze', 'sleep', 'play_bounce', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

function makePalette() {
  return {
    creamCurl: paint('fur', 0xf6eedb),
    warmCream: paint('fur', 0xe7dac0),
    chestnutCurl: paint('fur', 0x8e5630),
    chestnutLight: paint('fur', 0xa96d40),
    wetBlackNose: paint('glaze', 0x141418),
    noseShine: paint('glaze', 0x3a404c),
    darkEye: paint('glaze', 0x221612),
    leatherCollar: paint('silk', 0x4e2f1b),
    brassBell: paint('metal', 0xe8bc4c),
    linenPouch: paint('silk', 0xc9b38c),
    pouchTrim: paint('silk', 0x6b4226),
    truffleNugget: paint('ashlar', 0x362820),
    pawPad: paint('ashlar', 0x302622),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0xa24c58,
    oralTongueHex: 0xec8694,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Compact, sturdy curly-coated Lagotto-style truffle hound with plush rounded skull & broad sniffer snout
  return axialProfile([
    [-24, 24.5, 5.6, 5.6],
    [-16, 28.0, 8.4, 8.2],
    [-4, 27.6, 7.8, 7.8],
    [9, 28.4, 8.6, 8.6],
    [18, 30.6, 7.4, 7.6],
    [24, 36.2, 6.4, 6.4],
    [30, 40.4, 7.2, 6.8],
    [35, 39.8, 7.0, 6.4],
    [40, 37.8, 5.0, 4.8],
    [44, 37.0, 3.8, 3.6],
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
    pelvis: jointLimits('pelvis', false, { rx: [-0.34, 0.36], ry: [-0.32, 0.32], rz: [-0.20, 0.20] }),
    torso: jointLimits('torso', false, { rx: [-0.36, 0.40], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
    neck: jointLimits('neck', false, { rx: [-0.52, 0.98], ry: [-0.62, 0.62], rz: [-0.28, 0.28] }),
    head: jointLimits('head', false, { rx: [-0.48, 0.74], ry: [-0.62, 0.62], rz: [-0.26, 0.26] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.52], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.38, 0.38], ry: [-0.28, 0.28], rz: [-0.46, 0.46] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.38, 0.38], ry: [-0.28, 0.28], rz: [-0.46, 0.46] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.60, 0.72], ry: [-0.74, 0.74], rz: [-0.36, 0.36] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.60, 0.65], ry: [-0.74, 0.74], rz: [-0.36, 0.36] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.60, 0.65], ry: [-0.74, 0.74], rz: [-0.36, 0.36] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.92], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.92], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.85, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.85, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'canid',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [0, -12 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [0, -12 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -12 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -12 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'truffle_sniffer', bone: 'head', at: [0, -2 * vs, 15 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'pet_head_pat', bone: 'head', at: [0, 7 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyTruffleHoundMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Cheerful fluffy truffle-hound tail wag
  const tail = ['tail_0', 'tail_1', 'tail_2'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 4.8 - i * 0.58;
    if (a === 'sleep') {
      j.rotation.y += 0.26;
      j.rotation.x -= 0.12;
    } else if (a === 'graze' || a === 'prowl') {
      // Excited scent-tracking tail wag while nose is to the ground
      j.rotation.y += 0.42 * Math.sin(ph * 1.25);
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.y += 0.34 * Math.sin(ph * 1.3);
      j.rotation.x += 0.14 * Math.cos(ph);
    } else {
      j.rotation.y += 0.36 * Math.sin(ph);
      j.rotation.x += 0.08 * Math.cos(ph * 0.85);
    }
  }

  // Soft curly floppy ears bounce with every step
  const earFlop = (a === 'run' || a === 'walk' || a === 'graze') ? 0.18 * Math.sin(t * 7.6) : 0.06 * Math.sin(t * 2.4);
  if (n.ear_L) n.ear_L.rotation.z -= earFlop;
  if (n.ear_R) n.ear_R.rotation.z += earFlop;

  // Graze brings glossy black truffle-sniffer nose close to ground with side-to-side scent sweeping
  if (a === 'graze') {
    const sniff = Math.sin(t * 5.6);
    const sweep = Math.sin(t * 2.8);
    if (n.torso) n.torso.rotation.x += 0.18;
    if (n.neck) {
      n.neck.rotation.x += 0.74 + 0.06 * sniff;
      n.neck.rotation.y += 0.24 * sweep;
    }
    if (n.head) {
      n.head.rotation.x += 0.34 - 0.04 * sniff;
      n.head.rotation.y += 0.18 * sweep;
    }
    if (n.jaw) n.jaw.rotation.x += 0.08 + 0.05 * Math.abs(sniff);
  } else if (a === 'prowl') {
    if (n.torso) n.torso.rotation.x += 0.10;
    if (n.neck) n.neck.rotation.x += 0.32;
    if (n.head) n.head.rotation.x += 0.12;
  } else if (a === 'attack_bite' || a === 'attack') {
    const snap = Math.max(0, Math.sin(t * 7.2));
    if (n.jaw) n.jaw.rotation.x += 0.44 * snap;
  } else if (a === 'roar' || a === 'special') {
    const bark = Math.max(0, Math.sin(t * 6.0));
    if (n.neck) n.neck.rotation.x -= 0.16;
    if (n.jaw) n.jaw.rotation.x += 0.36 * bark;
  } else if (a === 'sleep') {
    if (n.neck) {
      n.neck.rotation.x += 0.46;
      n.neck.rotation.y += 0.24;
    }
    if (n.head) n.head.rotation.x += 0.22;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Curly warm-chestnut and cream-white bicolor truffle hound coat
  const truffleCoat = (x, y, z, v) => {
    // Cream-white chest, belly, and muzzle chin
    if (v < -0.18 || (z >= 12 && z <= 24 && v < 0.20)) {
      return pal.creamCurl(x, y, z);
    }
    // Curly texture ripple (subtle alternating curl highlights)
    const curlHi = ((Math.abs(Math.round(x)) + Math.abs(Math.round(y)) + Math.abs(Math.round(z))) % 3) === 0;
    // Warm chestnut saddle across back, left hip, and eye-mask patches
    const saddle = z >= -14 && z <= 13 && v > 0.06;
    const rumpPatch = z >= -24 && z <= -12 && x <= 2 && v > 0.10;
    const headMask = z >= 28 && z <= 39 && (Math.abs(x) >= 2.2 || y >= 43.2);
    if (saddle || rumpPatch || headMask) {
      return curlHi ? pal.chestnutLight(x, y, z) : pal.chestnutCurl(x, y, z);
    }
    return curlHi ? pal.creamCurl(x, y, z) : pal.warmCream(x, y, z);
  };

  const jawHinge = [0, 36, 33];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 36.2 - (z - 33) * 0.12,
    tip: 44,
    baleen: false,
    skin: truffleCoat,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });
  const isOralInner = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c)) return truffleCoat(x, y, z, v);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c)) return pal.creamCurl(x, y, z);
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
      oral: { ...mouth.meta, back: 33, tip: 43 },
      limits,
      motionFit,
      eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyTruffleHoundMotion,
    },
  );


  // I6-W14: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w14OrigBone = r.bone;
  const _w14EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
const _w14ResolveMat_LUT = [
  [246, 238, 219, 'fur', null],
  [231, 218, 192, 'fur', null],
  [142, 86, 48, 'fur', null],
  [169, 109, 64, 'fur', null],
  [20, 20, 24, 'skin_living', null],
  [58, 64, 76, 'skin_living', null],
  [48, 38, 34, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [162, 76, 88, 'skin_living', null],
  [236, 134, 148, 'skin_living', null],
  [78, 47, 27, 'fur', null],
  [232, 188, 76, 'brass', null],
  [201, 179, 140, 'fabric', null],
  [107, 66, 38, 'fabric', null],
  [54, 40, 32, 'soil', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  r.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'fur';
    return _w14OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = _w14ResolveMat(name, r, gr, b, primaryMat);
        if (nextKey !== curKey) {
          cells[i] = ((_w14EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (curly sturdy hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -3, 1, 0.22, 2);
  part('pelvis', 'root', [0, 26, -15], [-11, 16, -27], [11, 39, pelvisPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -24, -3, truffleCoat);
    pelvisPlug.draw(loft, pal.chestnutCurl);
  });

  // 2. Torso (curly bicolor barrel + leather harness strap + miniature linen truffle pouches on flanks)
  const torsoBackPlug = loftSocketPlug(profile, -4, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 18, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 27, 4], [-14, 16, torsoBackPlug.from - 2], [14, 40, torsoFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -4, 18, truffleCoat);
    torsoBackPlug.draw(loft, pal.chestnutCurl);
    torsoFrontPlug.draw(loft, pal.creamCurl);
    // Leather harness girth strap wrapped snugly around rounded belly & back ellipse
    for (const z of [2, 3]) {
      const [cy, rx, ry] = profile(z);
      for (let x = -Math.floor(rx); x <= Math.floor(rx); x++) {
        const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
        const yBot = Math.round(cy - dy);
        const yTop = Math.round(cy + dy);
        point(x, yTop, z, pal.leatherCollar(x, yTop, z));
        point(x, yBot, z, pal.leatherCollar(x, yBot, z));
      }
    }
    // Twin miniature linen truffle pouches slung on sides with dark truffle peeking out
    for (const s of [-1, 1]) {
      const xIn = s * 9;
      const xOut = s * 13;
      const xMin = Math.min(xIn, xOut);
      const xMax = Math.max(xIn, xOut);
      box(point, xMin, 24, -3, xMax, 33, 6, pal.linenPouch);
      box(point, xMin, 32, -3, xMax, 34, 6, pal.pouchTrim);
      // Brass buckle on pouch flap
      box(point, s * 13, 28, 1, s * 13, 30, 2, pal.brassBell);
      // Freshly foraged dark truffle nugget peeking from top of right pouch
      if (s > 0) {
        box(point, 10, 34, 0, 12, 36, 3, pal.truffleNugget);
      }
    }
  });

  // 3. Neck (plush curly neck + brown leather collar + gleaming brass bell)
  const neckBackPlug = loftSocketPlug(profile, 18, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 30, 1, 0.22, 2);
  part('neck', 'torso', [0, 31, 19], [-10, 22, neckBackPlug.from - 2], [10, 47, neckFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, 18, 30, truffleCoat);
    neckBackPlug.draw(loft, pal.creamCurl);
    neckFrontPlug.draw(loft, pal.chestnutCurl);
    // Brown leather collar around neck
    for (let x = -7; x <= 7; x++) {
      for (let y = 29; y <= 42; y++) {
        const dx = x / 7.0;
        const dy = (y - 35.5) / 6.5;
        const d = dx * dx + dy * dy;
        if (d >= 0.74 && d <= 1.24) {
          const zBand = Math.round(23.5 + (y - 35.5) * 0.36);
          point(x, y, zBand, pal.leatherCollar(x, y, zBand));
          point(x, y, zBand + 1, pal.leatherCollar(x, y, zBand + 1));
        }
      }
    }
    // Gleaming brass bell hanging under throat
    box(point, -2, 27, 24, 2, 30, 27, pal.brassBell);
  });

  // 4. Head (curly plush forehead, dark warm eyes, signature big glossy wet black nose!)
  const headPlug = loftSocketPlug(profile, 30, -1, 0.22, 2);
  sculptHeadWithMat(r, 'head', 'neck', [0, 40, 30], [-10, 31, headPlug.from - 2], [10, 49, 48], ({ point, clear, loft }) => {
    // Cheek housing rod before headPlug & loft so jaw hinge stays sealed
    __w13aSweep(point, [[-5.2, 37.5, 33.0, 3.8], [5.2, 37.5, 33.0, 3.8]], pal.chestnutCurl);
    headPlug.draw(loft, pal.chestnutCurl);
    __w13aLoft(point, profile, 30, 44, shadeUpperHead);
    for (const s of [-1, 1]) {
      // Option B micro-recessed warm dark hound eyes under cream-curl eyebrows
      for (let ey = 39; ey <= 42; ey++) {
        for (let ez = 37; ez <= 40; ez++) {
          clear(s * 6, ey, ez);
          clear(s * 5, ey, ez);
          point(s * 3, ey, ez, 0x140d0a);
        }
      }
      for (let ez = 37; ez <= 40; ez++) {
        point(s * 5, 41, ez, 0x6b4428, 'eyelid_skin');
        point(s * 5, 42, ez, 0x6b4428, 'eyelid_skin');
        point(s * 4, 41, ez, 0x6b4428, 'eyelid_skin');
        point(s * 4, 42, ez, 0x6b4428, 'eyelid_skin');
      }
      for (let ey = 39; ey <= 40; ey++) {
        for (let ez = 37; ez <= 39; ez++) {
          const isGlint = ey === 40 && ez === 39;
          const isIris = ey === 39 && ez === 38;
          const col = isGlint ? 0xfaf7f2 : isIris ? 0x4a2e1e : 0x221612;
          point(s * 4, ey, ez, col, 'eye_cornea');
        }
      }
      __w13aSweep(point, [[s * 3.0, 43.0, 37.2, 1.8], [s * 5.2, 42.4, 38.0, 1.5]], pal.creamCurl);
    }
    // Internal throat bulkhead & vaulted palate roof strictly inside hound muzzle
    for (let z = 31; z <= 33; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = 34; y <= 39; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 35; z <= 40; z++) {
      for (let x = -1; x <= 1; x++) {
        const ax = Math.abs(x);
        const roofY = 37 + (ax === 0 ? 3 : 1);
        for (let y = 36; y < roofY; y++) clear(x, y, z);
        point(x, roofY, z, pal.oralPalateHex);
      }
      for (const s of [-1, 1]) {
        point(s * 2, 36, z, pal.creamCurl(s * 2, 36, z));
        point(s * 2, 37, z, pal.creamCurl(s * 2, 37, z));
      }
    }
    for (let z = 39; z <= 43; z++) clear(0, 35, z);
    // Signature prominent glossy wet black truffle-sniffer nose embedded solidly into muzzle tip
    box(point, -2, 36, 43, 2, 39, 46, pal.wetBlackNose);
    point(-1, 39, 46, pal.noseShine(-1, 39, 46));
    point(0, 39, 46, pal.noseShine(0, 39, 46));
  });

  // 5. Soft Curly Drooping Hound Ears (ear_L, ear_R)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`ear_${side}`, 'head', [s * 6, 42, 33], [s * 6 - 4, 30, 28], [s * 6 + 4, 45, 38], ({ point, rod }) => {
      __w13aSweep(point, 
        [
          [s * 6.2, 42.5, 33.0, 2.4],
          [s * 7.8, 38.0, 33.4, 2.4],
          [s * 7.6, 33.2, 34.2, 2.1],
        ],
        pal.chestnutCurl,
      );
    });
  }

  // 6. Articulated Jaw (OralSculpt lower jaw lofted solidly onto profile)
  sculptHeadWithMat(r, 'jaw', 'head', jawHinge, [-6, 32, 32], [6, 39, 45], ({ point, clear, loft }) => {
    __w13aLoft(point, profile, 33, 44, shadeLowerJaw);
    for (let z = 35; z <= 44; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 32, z, pal.creamCurl(x, 32, z));
        point(x, 33, z, pal.creamCurl(x, 33, z));
      }
    }
    for (let z = 35; z <= 40; z++) {
      for (let x = -1; x <= 1; x++) {
        const ax = Math.abs(x);
        const floorY = ax === 0 ? 33 : 35;
        for (let y = floorY + 1; y <= 36; y++) clear(x, y, z);
        point(x, floorY, z, ax === 1 ? pal.oralGumHex : pal.oralTongueHex);
      }
    }
    for (let z = 35; z <= 44; z++) {
      for (const s of [-1, 1]) {
        for (const dx of [2, 3]) {
          point(s * dx, 35, z, pal.creamCurl(s * dx, 35, z));
          point(s * dx, 36, z, pal.creamCurl(s * dx, 36, z));
        }
      }
    }
    for (let z = 41; z <= 44; z++) {
      for (let x = -2; x <= 2; x++) {
        point(x, 34, z, pal.creamCurl(x, 34, z));
        point(x, 35, z, pal.creamCurl(x, 35, z));
        point(x, 36, z, pal.creamCurl(x, 36, z));
      }
    }
  });

  // 7. Fluffy Cheerful 3-Segment Wagging Tail (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 28, -23], [-5, 23, -33], [5, 37, -20], ({ point, rod }) => {
    __w13aSweep(point, [[0, 28.0, -22.5, 3.2], [0, 30.8, -27.2, 3.0], [0, 33.6, -31.0, 2.8]], pal.chestnutCurl);
  });
  part('tail_1', 'tail_0', [0, 34, -31], [-5, 31, -39], [5, 44, -28], ({ point, rod }) => {
    __w13aSweep(point, [[0, 33.6, -30.5, 2.8], [0, 37.2, -33.5, 2.6], [0, 40.6, -34.8, 2.5]], pal.chestnutLight);
  });
  part('tail_2', 'tail_1', [0, 41, -35], [-5, 38, -38], [5, 48, -28], ({ point, rod }) => {
    __w13aSweep(point, [[0, 40.6, -34.5, 2.5], [0, 43.2, -32.8, 2.3], [0, 44.6, -30.2, 1.9]], pal.creamCurl);
  });

  // 8. Nimble Curly-Fur Legs (even-Y lower pivots at y = 12, lo[1] = 0, solid cream paws at y = 0..2)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Front leg
    part(`leg_F${side}_upper`, 'torso', [s * 6, 24, 13], [s * 6 - 5, 11, 8], [s * 6 + 5, 30, 18], ({ point, rod }) => {
      __w13aSweep(point, [[s * 6.0, 27.0, 13.0, 3.2], [s * 6.0, 19.5, 13.4, 2.7], [s * 6.0, 12.4, 13.8, 2.4]], pal.creamCurl);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 6, 12, 14], [s * 6 - 5, 0, 9], [s * 6 + 5, 15, 20], ({ point}) => {
      __w13aSweep(point, [[s * 6.0, 12.6, 13.8, 2.3], [s * 6.0, 6.5, 14.2, 2.1], [s * 6.0, 2.4, 14.8, 2.1]], pal.creamCurl);
      // Grounded curly paw flush at y = 0..2
      box(point, s * 6 - 3, 0, 12, s * 6 + 3, 2, 18, pal.creamCurl);
      box(point, s * 6 - 2, 0, 13, s * 6 + 2, 0, 17, pal.pawPad);
    });

    // Hind leg
    part(`leg_B${side}_upper`, 'pelvis', [s * 6, 24, -14], [s * 6 - 5, 11, -21], [s * 6 + 5, 30, -9], ({ point, rod }) => {
      __w13aSweep(point, [[s * 6.0, 27.0, -14.0, 3.6], [s * 6.0, 19.0, -16.5, 2.8], [s * 6.0, 12.4, -15.2, 2.4]], s < 0 ? pal.chestnutCurl : pal.creamCurl);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 6, 12, -15], [s * 6 - 5, 0, -20], [s * 6 + 5, 15, -9], ({ point}) => {
      __w13aSweep(point, [[s * 6.0, 12.6, -15.2, 2.3], [s * 6.0, 6.5, -14.4, 2.1], [s * 6.0, 2.4, -13.6, 2.1]], pal.creamCurl);
      // Grounded curly hind paw flush at y = 0..2
      box(point, s * 6 - 3, 0, -16, s * 6 + 3, 2, -10, pal.creamCurl);
      box(point, s * 6 - 2, 0, -15, s * 6 + 2, 0, -11, pal.pawPad);
    });
  }

  return r.complete();
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '黑鼻寻宝犬',
  nameEn: 'Blacknose Truffle Hound',
  lore: '披着暖栗与奶油白双色短卷毛的稀有寻宝伴侣犬，湿亮乌黑的嗅探大鼻能隔着厚落叶嗅出深埋林下的黑松露与遗落宝匣。',
  category: 'pet',
  baseClass: 'TameablePetArchetypeBase',
  sculptArchetype: 'truffle_hound',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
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
