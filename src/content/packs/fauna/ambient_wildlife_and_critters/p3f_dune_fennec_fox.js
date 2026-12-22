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
  bendSign: 1,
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
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const foxSkin = (x, y, z, v) => {
    if (v < -0.25) return pal.creamBelly(x, y, z);
    if (z >= 27 && v < 0.20) return pal.creamBelly(x, y, z);
    return ((x + y + z) & 3) === 0 ? pal.sandWarm(x, y, z) : pal.sandBuff(x, y, z);
  };

  const jawHinge = [0, 25, 26];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 26.2 - (z - 26) * 0.12,
    tip: 36,
    baleen: false,
    skin: foxSkin,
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
      solve: applyFennecMotion,
    },
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]
  const part = sculptor({ bone: r.bone });
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    r.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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

  // 1. Pelvis (slender sandy-buff desert fox hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -2, 1, 0.22, 2);
  part('pelvis', 'root', [0, 21, -11], [-9, 12, -22], [9, 30, pelvisPlug.to + 2], ({ loft }) => {
    loft(profile, -20, -2, foxSkin);
    pelvisPlug.draw(loft, pal.sandWarm);
  });

  // 2. Torso (lithe desert fox barrel & cream chest)
  const torsoBackPlug = loftSocketPlug(profile, -3, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 15, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 21, 2], [-9, 12, torsoBackPlug.from - 2], [9, 30, torsoFrontPlug.to + 2], ({ loft }) => {
    loft(profile, -3, 15, foxSkin);
    torsoBackPlug.draw(loft, pal.sandWarm);
    torsoFrontPlug.draw(loft, pal.sandWarm);
  });

  // 3. Neck (slender agile fox neck)
  const neckBackPlug = loftSocketPlug(profile, 15, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 25, 1, 0.20, 2);
  part('neck', 'torso', [0, 23, 15], [-7, 16, neckBackPlug.from - 2], [7, 34, neckFrontPlug.to + 2], ({ loft }) => {
    loft(profile, 15, 25, foxSkin);
    neckBackPlug.draw(loft, pal.sandWarm);
    neckFrontPlug.draw(loft, pal.sandWarm);
  });

  // 4. Head (OralSculpt upper mouth, oversized pale-cream/peach bat-like ears, dark eyes & nose)
  const headPlug = loftSocketPlug(profile, 25, -1, 0.20, 2);
  partEye('head', 'neck', [0, 28, 25], [-16, 21, 18], [16, 48, 38], (ops, setMat, clearMat) => {
    const { point, rod, loft } = ops;
    loft(profile, 25, 36, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === pal.oralPalateHex || col === pal.oralGumHex) {
        return foxSkin(x, y, z, v);
      }
      return col;
    });
    headPlug.draw(loft, pal.sandWarm);
    mouth.dentition(ops, true);

    // Oversized heat-radiating pale-cream & peach bat-like fennec ears
    for (const side of [-1, 1]) {
      // Broad outer sand-cream ear leaf sweeping tall and wide
      rod([
        [side * 3.0, 31.5, 25.0, 2.2],
        [side * 7.0, 37.5, 24.0, 3.0],
        [side * 10.5, 42.5, 23.0, 2.2],
        [side * 12.5, 45.5, 22.5, 1.1],
      ], pal.sandBuff);
      // Warm pale-peach inner ear pinna concavity facing forward
      rod([
        [side * 3.8, 32.5, 26.2, 1.4],
        [side * 7.2, 37.5, 25.2, 2.0],
        [side * 10.2, 41.8, 24.2, 1.3],
      ], pal.earPeach);
      // Fluffy cream ear-base tufts
      box(point, side * 3, 31, 26, side * 5, 33, 27, pal.creamBelly);
      // Large expressive dark fennec eyes (semantic eyelid rim + exposed cornea)
      for (let x = Math.min(side * 4, side * 5); x <= Math.max(side * 4, side * 5); x++) {
        for (let y = 27; y <= 31; y++) {
          for (let z = 28; z <= 32; z++) {
            clearMat(x, y, z);
            setMat(x, y, z, 0x161414, 1);
            const isCore = y >= 28 && y <= 30 && z >= 29 && z <= 31;
            if (isCore) { const eyeCol = (y === 30 && z === 31) ? 0xf2f7ff : ((y === 29 && z === 30) ? pal.eyeDark : 0xd89c42); setMat(x, y, z, eyeCol, 'eye_cornea'); }
            else if (y === 31 || y === 27 || z === 28 || z === 32) setMat(x, y, z, pal.sandWarm, 'eyelid_skin');
          }
        }
      }
    }
    // Interior-only sealed throat bulkhead (z = 26..27) wrapped in cream/sand fur & vaulted upper palate (z = 33)
    for (let z = 26; z <= 27; z++) {
      for (let x = -3; x <= 3; x++) point(x, 22, z, pal.creamBelly(x, 22, z));
      for (let y = 23; y <= 27; y++) {
        for (const sx of [-3, 3]) point(sx, y, z, pal.sandWarm(sx, y, z));
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 33; z <= 33; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 27 : 25;
        for (let y = 21; y < roofY; y++) clearMat(x, y, z);
        if (ax === 2) {
          for (let y = 25; y <= 27; y++) point(x, y, z, pal.sandWarm(x, y, z));
        } else {
          point(x, 27, z, ax === 0 ? pal.oralPalateHex : pal.sandWarm(x, 27, z));
          point(x, 28, z, pal.sandWarm(x, 28, z));
        }
      }
    }
    // Delicate dark button nose tip
    box(point, -1, 25, 36, 1, 26, 37, pal.noseDark);
  });

  // 5. Jaw (OralSculpt lower jaw + solid cream chin for LOD1 robustness)
  partEye('jaw', 'head', jawHinge, [-5, 20, 27], [5, 28, 37], (ops, _setMat, clearMat) => {
    const { point, loft } = ops;
    // Solid cream-furred lower chin beneath oral cavity (guarantees non-empty LOD1)
    box(point, -2, 22, 27, 2, 23, 34, pal.creamBelly);
    loft(profile, jawHinge[2] + 1, 36, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === pal.oralTongueHex || col === pal.oralGumHex) {
        return pal.creamBelly(x, y, z);
      }
      return col;
    });
    mouth.dentition(ops, false);
    for (let z = 33; z <= 33; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = ax === 2 ? 25 : 23;
        for (let y = topY + 1; y <= 28; y++) clearMat(x, y, z);
        if (ax === 2) {
          for (let y = 22; y <= 25; y++) point(x, y, z, pal.creamBelly(x, y, z));
        } else {
          point(x, 22, z, pal.creamBelly(x, 22, z));
          point(x, 23, z, ax === 0 ? pal.oralTongueHex : pal.creamBelly(x, 23, z));
        }
      }
    }
    for (let z = 34; z <= 35; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 23, z, pal.creamBelly(x, 23, z));
        point(x, 24, z, pal.creamBelly(x, 24, z));
      }
    }
  });

  // 6. Bushy 3-Segment Dark-Tipped Fennec Fox Tail (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 21, -19], [-5, 15, -31], [5, 26, -17], ({ point, rod }) => {
    rod([[0, 21, -19, 2.6], [0, 20, -29, 3.2]], pal.sandBuff);
    // Characteristic dark supracaudal spot near tail base
    box(point, -1, 22, -24, 1, 24, -21, pal.tailTipDark);
  });

  part('tail_1', 'tail_0', [0, 20, -29], [-6, 13, -42], [6, 25, -27], ({ rod }) => {
    rod([[0, 20, -29, 3.2], [0, 18, -40, 3.4]], pal.sandWarm);
  });

  part('tail_2', 'tail_1', [0, 18, -40], [-6, 13, -53], [6, 26, -38], ({ rod }) => {
    rod([[0, 18, -40, 3.4], [0, 20, -47, 2.8]], pal.sandBuff);
    // Dark espresso-brown bushy fennec tail tip
    rod([[0, 20, -46, 2.8], [0, 22, -51, 1.8]], pal.tailTipDark);
  });

  // 7. Four Slender 3-Segment Canid Legs (paws strictly flush at y = 0 on LOD0 & LOD1)
  // Using even paw pivot Y = 6 and lo[1] = 0 ensures anchor[1] = 6 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'FL', parent: 'torso', hip: [-5, 19, 11], knee: [-5, 12, 10], ankle: [-5, 6, 11], footZ: 12 },
    { key: 'FR', parent: 'torso', hip: [5, 19, 11], knee: [5, 12, 10], ankle: [5, 6, 11], footZ: 12 },
    { key: 'BL', parent: 'pelvis', hip: [-5, 20, -13], knee: [-5, 12, -16], ankle: [-5, 6, -15], footZ: -14 },
    { key: 'BR', parent: 'pelvis', hip: [5, 20, -13], knee: [5, 12, -16], ankle: [5, 6, -15], footZ: -14 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;
    const [ax, ay, az] = leg.ankle;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [hx - 4, ky - 3, Math.min(hz, kz) - 4],
      [hx + 4, hy + 4, Math.max(hz, kz) + 4],
      ({ rod }) => {
        rod([[hx, hy, hz, 2.5], [kx, ky, kz, 1.9]], pal.sandBuff);
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 3, ay - 2, Math.min(kz, az) - 3],
      [kx + 3, ky + 3, Math.max(kz, az) + 3],
      ({ rod }) => {
        rod([[kx, ky, kz, 1.8], [ax, ay, az, 1.6]], pal.pawCream);
      },
    );

    part(
      `leg_${leg.key}_paw`,
      `leg_${leg.key}_lower`,
      leg.ankle,
      [ax - 4, 0, Math.min(az, leg.footZ) - 4],
      [ax + 4, ay + 3, Math.max(az, leg.footZ) + 4],
      ({ point, rod }) => {
        rod([[ax, ay, az, 1.6], [ax, 2.5, leg.footZ, 1.9]], pal.pawCream);
        // Sand-insulated furry fennec paw strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, ax - 2, 0, leg.footZ - 2, ax + 2, 2, leg.footZ + 2, pal.pawCream);
        box(point, ax - 1, 0, leg.footZ - 1, ax + 1, 1, leg.footZ + 1, pal.sandWarm);
      },
    );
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
