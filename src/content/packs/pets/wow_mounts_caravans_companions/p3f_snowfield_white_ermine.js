import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "mustelid_otter",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0075,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#46382c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#e8b23c",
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
        -0.02995,
        0,
        0.045
      ],
      "max": [
        -0.02245,
        0.0225,
        0.0675
      ]
    },
    "center": [
      -0.0262,
      0.01125,
      0.05625
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "Round",
    "irisHex": "#e8b23c",
    "eyelidHex": "#f6f8fc",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b23c",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03005,
        0,
        0.045
      ],
      "max": [
        0.03755,
        0.0225,
        0.0675
      ]
    },
    "center": [
      0.0338,
      0.01125,
      0.05625
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "Round",
    "irisHex": "#e8b23c",
    "eyelidHex": "#f6f8fc",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b23c",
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


export const ASSET_ID = 'c6_mnt_snowfield_white_ermine';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';

function _w16aLoftTube(pointFn, nodes, shadeFn, opts = {}) {
  const rxMul = opts.rxMul ?? 1.04;
  const ryMul = opts.ryMul ?? 1.06;
  const stations = nodes.map((pt) => {
    const [x, y, z, r = 1.0] = pt;
    const rad = Math.max(0.55, r);
    return { x, y, z, rx: rad * rxMul, ry: rad * ryMul };
  });
  const colFn = typeof shadeFn === 'function' ? shadeFn : () => shadeFn;
  return sweepTransportTube(
    (x, y, z, col) => pointFn(x, y, z, col),
    stations,
    (x, y, z, u, v, t) => colFn(x, y, z, u, v, t),
    {
      capStart: opts.capStart ?? true,
      capEnd: opts.capEnd ?? true,
      linear: opts.linear ?? false,
      relief: opts.relief ?? null,
      maxReliefPad: opts.maxReliefPad ?? 2.0,
    }
  );
}

export const VOXEL_SIZE = 0.0075;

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
  nightGlow: 0.16,
  moodTint: Object.freeze([0.18, 0.15, 0.20]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.02995, 0, 0.045], max: [-0.02245, 0.0225, 0.0675] }, center: [-0.0262, 0.01125, 0.05625], facing: [-1, 0, 0], voxelSize: 0.0075, pupilShape: 'Round', irisHex: '#141218', eyelidHex: '#f6f8fc', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.03005, 0, 0.045], max: [0.03755, 0.0225, 0.0675] }, center: [0.0338, 0.01125, 0.05625], facing: [1, 0, 0], voxelSize: 0.0075, pupilShape: 'Round', irisHex: '#141218', eyelidHex: '#f6f8fc', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Low';
export const ATTACK_STYLE = 'feline_pounce_rake';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.95,
  breathHz: 0.52,
  breath: 0.016,
  sway: 0.070,
  lateral: 0.032,
  counter: 0.055,
  tailLag: 0.64,
  curiosity: 0.24,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.42,
  anatomicalPreset: 'plantigrade',
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
});

function makePalette() {
  return {
    snowWhite: paint('fur', 0xf6f8fc),
    creamBelly: paint('fur', 0xe6ebf3),
    tailBlack: paint('fur', 0x16181f),
    eyeBead: paint('glaze', 0x141218),
    nosePink: paint('glaze', 0xe58b99),
    harnessLeather: paint('silk', 0x6b4024),
    acornCap: paint('ashlar', 0x4a2c16),
    brassClasp: paint('metal', 0xdba948),
    pawPink: paint('ashlar', 0xdca5ae),
    oralGumHex: 0xc26576,
    oralPalateHex: 0x9c485a,
    oralTongueHex: 0xe27d8f,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-30, 14.5, 4.6, 4.6],
    [-20, 16.5, 6.8, 6.6],
    [-6, 15.5, 6.0, 5.8],
    [8, 16.0, 6.6, 6.4],
    [19, 17.5, 5.8, 5.8],
    [26, 22.0, 5.0, 5.0],
    [32, 25.5, 5.2, 5.0],
    [37, 25.0, 5.4, 4.8],
    [41, 23.6, 3.8, 3.8],
    [44, 22.8, 2.8, 2.8],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, mat = 1) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x++) {
    for (let y = sy; y <= ey; y++) {
      for (let z = sz; z <= ez; z++) {
        point(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.36, 0.38], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
    torso: jointLimits('torso', false, { rx: [-0.38, 0.42], ry: [-0.38, 0.38], rz: [-0.24, 0.24] }),
    neck: jointLimits('neck', false, { rx: [-0.55, 0.95], ry: [-0.60, 0.60], rz: [-0.30, 0.30] }),
    head: jointLimits('head', false, { rx: [-0.50, 0.72], ry: [-0.60, 0.60], rz: [-0.28, 0.28] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.50], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.65, 0.75], ry: [-0.65, 0.65], rz: [-0.35, 0.35] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.65, 0.65], ry: [-0.65, 0.65], rz: [-0.35, 0.35] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.65, 0.65], ry: [-0.65, 0.65], rz: [-0.35, 0.35] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.35, 0.95], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.35, 0.95], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.85, 0.45], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.85, 0.45], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'plantigrade',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'companion_head_pat', bone: 'head', at: [0, 6 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'nose_tip', bone: 'head', at: [0, -2 * vs, 12 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyErmineMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Nimble black-tipped tail flick
  const tail = ['tail_0', 'tail_1', 'tail_2'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 3.4 - i * 0.6;
    if (a === 'sleep') {
      j.rotation.y += 0.32;
      j.rotation.x -= 0.10;
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x += 0.22 * Math.sin(ph * 1.4);
      j.rotation.y += 0.14 * Math.cos(ph);
    } else {
      j.rotation.x += 0.10 * Math.sin(ph);
      j.rotation.y += 0.20 * Math.cos(ph * 0.9);
    }
  }

  // Graze lowers pink snout close to ground with sniffing bob & gentle nibble
  if (a === 'graze') {
    const sniff = Math.sin(t * 4.8);
    if (n.neck) n.neck.rotation.x += 0.64 + 0.08 * sniff;
    if (n.head) n.head.rotation.x += 0.34 - 0.05 * sniff;
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.08 * Math.abs(sniff);
  } else if (a === 'special' || a === 'roar') {
    // Curious upright periscope-peek posture
    if (n.torso) n.torso.rotation.x -= 0.18;
    if (n.neck) {
      n.neck.rotation.x -= 0.26;
      n.neck.rotation.y += 0.28 * Math.sin(t * 2.8);
    }
    if (n.head) n.head.rotation.y += 0.24 * Math.sin(t * 2.8);
  } else if (a === 'attack_bite' || a === 'attack') {
    const nip = Math.max(0, Math.sin(t * 7.2));
    if (n.jaw) n.jaw.rotation.x += 0.36 * nip;
  } else if (a === 'sleep') {
    if (n.neck) {
      n.neck.rotation.x += 0.44;
      n.neck.rotation.y += 0.24;
    }
    if (n.head) n.head.rotation.x += 0.24;
  }
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function _w7b_orig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const ermineSkin = (x, y, z, v) => (v < -0.35 ? pal.creamBelly(x, y, z) : pal.snowWhite(x, y, z));

  const jawHinge = [0, 22, 33];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 23.0 - (z - 33) * 0.08,
    tip: 44,
    baleen: false,
    skin: ermineSkin,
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
      motionProfile: { ...MOTION_PROFILE, idle: 'guard' },
      availableActions: AVAILABLE_ACTIONS,
      solve: applyErmineMotion,
    },
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]
  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return r.bone(name, parent, pivot);
      return r.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, typeof mat === 'string' && mat.length > 0 ? mat : 'fur');
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // 1. Pelvis (rounded snow-white mustelid hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -2, 1, 0.30, 3);
  part('pelvis', 'root', [0, 15, -18], [-9, 8, -32], [9, 26, pelvisPlug.to + 2], ({ loft }) => {
    loft(profile, -30, -2, ermineSkin);
    pelvisPlug.draw(loft, pal.creamBelly);
  });

  // 2. Torso (elongated lithe snow-white spine + fine leather harness & acorn pouch)
  const torsoBackPlug = loftSocketPlug(profile, -4, -1, 0.36, 3);
  const torsoFrontPlug = loftSocketPlug(profile, 19, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 16, -4], [-10, 8, torsoBackPlug.from - 2], [11, 26, torsoFrontPlug.to + 2], ({ point, rod, loft }) => {
    loft(profile, -5, 19, ermineSkin);
    torsoBackPlug.draw(loft, pal.creamBelly);
    torsoFrontPlug.draw(loft, pal.creamBelly);
    // Fine leather companion harness girth & brass clasp
    for (let y = 10; y <= 23; y++) {
      box(point, -7, y, 5, -6, y, 7, pal.harnessLeather);
      box(point, 6, y, 5, 7, y, 7, pal.harnessLeather);
    }
    box(point, -6, 22, 5, 6, 23, 7, pal.harnessLeather);
    box(point, -2, 22, 5, 2, 24, 7, pal.brassClasp);
    // Tiny woven acorn pouch slung on right flank (lore detail)
    _w16aLoftTube(point, [[7.5, 18, 2, 2.2], [8.0, 14, 1, 2.5]], pal.harnessLeather, { rxMul: 1.06, ryMul: 1.10, relief: (u, v, t) => Math.sin(t * 10.0) * 0.22 });
    box(point, 6, 17, 0, 10, 19, 4, pal.acornCap);
    box(point, 8, 16, 1, 10, 17, 3, pal.brassClasp);
  });

  // 3. Neck (long agile raised mustelid neck + leather collar)
  const neckBackPlug = loftSocketPlug(profile, 19, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 32, 1, 0.22, 2);
  part('neck', 'torso', [0, 19, 19], [-8, 11, neckBackPlug.from - 2], [8, 32, neckFrontPlug.to + 2], ({ point, loft }) => {
    loft(profile, 19, 32, ermineSkin);
    neckBackPlug.draw(loft, pal.creamBelly);
    neckFrontPlug.draw(loft, pal.creamBelly);
    // Fine leather collar with brass bell clasp
    box(point, -6, 17, 22, 6, 25, 24, pal.harnessLeather);
    box(point, -1, 16, 24, 1, 18, 26, pal.brassClasp);
  });


function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw, defaultMat = 'fur') {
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

  // 4. Head (OralSculpt upper mouth, rounded ears, Option B living eyes, pink nose)
  const isOralCol = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
  const headPlug = loftSocketPlug(profile, 32, -1, 0.20, 2);
  sculptBoneWithMat(r, 'head', 'neck', [0, 25, 32], [-8, 18, headPlug.from - 2], [8, 35, 46], ops => {
    const { point, rod, loft, clear } = ops;
    loft(profile, 32, 44, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? ermineSkin(x, y, z, v) : c;
    });
    headPlug.draw(loft, pal.creamBelly);
    mouth.dentition(ops, true);
    // Sealed interior throat bulkhead at z = 33..34 wrapped in snow-white winter coat
    for (let z = 33; z <= 34; z++) {
      for (let y = 20; y <= 24; y++) {
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
        point(-3, y, z, pal.snowWhite(-3, y, z));
        point(3, y, z, pal.snowWhite(3, y, z));
      }
      for (let x = -2; x <= 2; x++) {
        point(x, 19, z, pal.creamBelly(x, 19, z));
        point(x, 25, z, pal.snowWhite(x, 25, z));
      }
    }
    // Interior-only vaulted palate at z = 40..41 shielded above, on sides, and in front by snow-white muzzle
    for (let z = 40; z <= 41; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 25 : ax === 1 ? 23 : 22;
        for (let y = 18; y < roofY; y++) clear(x, y, z);
        if (ax === 0) {
          point(x, roofY, z, pal.oralPalateHex);
          point(x, roofY + 1, z, pal.snowWhite(x, roofY + 1, z));
        } else {
          for (let y = roofY; y <= 25; y++) point(x, y, z, pal.snowWhite(x, y, z));
        }
      }
    }
    for (let z = 42; z <= 43; z++) {
      point(0, 25, z, pal.snowWhite(0, 25, z));
    }
    // Rounded winter-white ears with rosy pink inner hollows + dark bead eyes
    for (const side of [-1, 1]) {
      _w16aLoftTube(point, [[side * 3.8, 29.5, 34, 1.8], [side * 4.6, 32.5, 34, 1.4]], pal.snowWhite, { rxMul: 1.06, ryMul: 1.10, relief: (u, v, t) => Math.sin(t * 10.0) * 0.22 });
      box(point, side * 4, 30, 35, side * 5, 32, 35, pal.nosePink);
      // Option B micro-recessed glossy bead eyes (eye_cornea) + upper eyelid shutter (eyelid_skin) + brow ridge
      for (let z = 38; z <= 40; z++) {
        for (let y = 25; y <= 27; y++) {
          clear(side * 5, y, z);
          point(side * 3, y, z, 0x100e14, 'fur');
          const col = (y === 27 && z === 40) ? 0xeef6ff : ((y === 26 && z === 39) ? pal.eyeBead(side * 4, y, z) : 0xe8b23c);
          point(side * 4, y, z, col, 'eye_cornea');
        }
        point(side * 4, 28, z, pal.snowWhite(side * 4, 28, z), 'eyelid_skin');
        point(side * 5, 28, z, pal.snowWhite(side * 5, 28, z), 'eyelid_skin');
        point(side * 4, 29, z, pal.snowWhite(side * 4, 29, z), 'fur');
      }
    }
    // Cute rosy pink nose tip
    box(point, -1, 23, 44, 1, 24, 45, pal.nosePink);
  });

  // 5. Jaw (OralSculpt lower jaw + solid snow-white chin for LOD1 robustness)
  sculptBoneWithMat(r, 'jaw', 'head', jawHinge, [-6, 17, 32], [6, 25, 45], ops => {
    const { point, clear, loft } = ops;
    loft(profile, jawHinge[2], 44, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? pal.snowWhite(x, y, z) : c;
    });
    mouth.dentition(ops, false);
    // Solid snow-white lower chin (guarantees non-empty LOD1)
    box(point, -3, 19, 34, 3, 20, 42, pal.snowWhite);
    // Interior-only cupped tongue trough at z = 40..41
    for (let z = 40; z <= 41; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 22 : 20;
        for (let y = yTop + 1; y <= 25; y++) clear(x, y, z);
        point(x, 19, z, pal.snowWhite(x, 19, z));
        if (ax === 2) {
          for (let y = 20; y <= 22; y++) point(x, y, z, pal.snowWhite(x, y, z));
        } else if (ax === 1) {
          point(x, 20, z, pal.snowWhite(x, 20, z));
        } else {
          point(x, 20, z, pal.oralTongueHex);
        }
      }
    }
    for (let z = 42; z <= 43; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 19, z, pal.snowWhite(x, 19, z));
        point(x, 20, z, pal.snowWhite(x, 20, z));
      }
    }
  });

  // 6. Fluffy 3-Segment Black-Tipped Ermine Tail (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 15, -29], [-5, 11, -42], [5, 20, -27], ({ point }) => {
    _w16aLoftTube(point, [[0, 15, -29, 2.8], [0, 16, -40, 2.7]], pal.snowWhite, { rxMul: 1.06, ryMul: 1.10, relief: (u, v, t) => Math.sin(t * 10.0) * 0.22 });
  });

  part('tail_1', 'tail_0', [0, 16, -40], [-5, 12, -52], [5, 23, -38], ({ point }) => {
    _w16aLoftTube(point, [[0, 16, -40, 2.7], [0, 19, -50, 2.8]], pal.snowWhite, { rxMul: 1.06, ryMul: 1.10, relief: (u, v, t) => Math.sin(t * 10.0) * 0.22 });
  });

  part('tail_2', 'tail_1', [0, 19, -50], [-5, 15, -64], [5, 27, -48], ({ point }) => {
    // Iconic jet-black winter ermine tail tip
    _w16aLoftTube(point, [[0, 19, -50, 2.8], [0, 22, -58, 3.0], [0, 23, -62, 2.0]], pal.tailBlack, { rxMul: 1.06, ryMul: 1.10, relief: (u, v, t) => Math.sin(t * 10.0) * 0.22 });
  });

  // 7. Four Short Agile 2-Segment Mustelid Legs (paws strictly flush at y = 0 on LOD0 & LOD1)
  // Using even lower pivot Y = 6 and lo[1] = 0 ensures anchor[1] = 6 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'FL', parent: 'torso', hip: [-5, 13, 14], knee: [-5, 6, 15], footZ: 17 },
    { key: 'FR', parent: 'torso', hip: [5, 13, 14], knee: [5, 6, 15], footZ: 17 },
    { key: 'BL', parent: 'pelvis', hip: [-5, 14, -20], knee: [-5, 6, -22], footZ: -20 },
    { key: 'BR', parent: 'pelvis', hip: [5, 14, -20], knee: [5, 6, -22], footZ: -20 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [hx - 4, ky - 3, Math.min(hz, kz) - 4],
      [hx + 4, hy + 4, Math.max(hz, kz) + 4],
      ({ point }) => {
        _w16aLoftTube(point, [[hx, hy, hz, 2.6], [kx, ky, kz, 2.1]], pal.snowWhite, { rxMul: 1.06, ryMul: 1.10, relief: (u, v, t) => Math.sin(t * 10.0) * 0.22 });
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 4, 0, Math.min(kz, leg.footZ) - 4],
      [kx + 4, ky + 3, Math.max(kz, leg.footZ) + 4],
      ({ point }) => {
        _w16aLoftTube(point, [[kx, ky, kz, 2.0], [kx, 2.5, leg.footZ, 2.1]], pal.snowWhite, { rxMul: 1.06, ryMul: 1.10, relief: (u, v, t) => Math.sin(t * 10.0) * 0.22 });
        // Fluffy little white paw strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, kx - 2, 0, leg.footZ - 2, kx + 2, 2, leg.footZ + 2, pal.snowWhite);
        box(point, kx - 1, 0, leg.footZ - 1, kx + 1, 1, leg.footZ + 1, pal.pawPink);
      },
    );
  }

  return r.complete();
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
  name: '雪原白貂',
  nameEn: 'Snowfield White-Coat Ermine',
  category: 'pet',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  sculptArchetype: 'pet_white_ermine',
  defaultPolityId: 'marches_ironthorn',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '尾尖乌黑的灵巧雪原白貂，身系细皮背带与橡果小袋，喜欢钻进斗篷领口取暖，能替旅人拾回缝隙掉落物。',
  tags: Object.freeze(['pets', 'companion', 'pet', 'white_ermine', 'ferret_kin', 'agile_helper']),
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
