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
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0055,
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
      eyeGlow01: 0.55,
      eyeGlowHex: "#ffbe44",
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
        -0.03305,
        -0.0055,
        0.01105
      ],
      "max": [
        -0.02755,
        0.022,
        0.03855
      ]
    },
    "center": [
      -0.0303,
      0.00825,
      0.0248
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0055,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": "#4d3c28",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03295,
        -0.0055,
        0.01105
      ],
      "max": [
        0.03845,
        0.022,
        0.03855
      ]
    },
    "center": [
      0.0357,
      0.00825,
      0.0248
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0055,
    "pupilShape": "Compound",
    "irisHex": "#ffbe44",
    "eyelidHex": "#4d3c28",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffbe44",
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


export const ASSET_ID = 'c10_amb_nightwood_fireflies';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0055;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'graze',
  'sleep',
  'attack',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Compound', nocturnalDilate: 0.15, nightGlow: 0.35, moodTint: 'amber_chitin' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.033, -0.011, 0.0055]),
      max: Object.freeze([-0.0165, 0.0275, 0.044]),
    }),
    center: Object.freeze([-0.02475, 0.00825, 0.02475]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0055,
    pupilShape: 'Compound',
    irisHex: '#1a1c22',
    eyelidHex: '#4d3c28',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.022, -0.011, 0.0055]),
      max: Object.freeze([0.0385, 0.0275, 0.044]),
    }),
    center: Object.freeze([0.03025, 0.00825, 0.02475]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0055,
    pupilShape: 'Compound',
    irisHex: '#1a1c22',
    eyelidHex: '#4d3c28',
    nocturnal: true,
  }),
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 2.6,
  breathHz: 0.62,
  breath: 0.018,
  sway: 0.068,
  lateral: 0.032,
  counter: 0.048,
  tailLag: 0.55,
  curiosity: 0.22,
  windup: 0.24,
  strike: 0.16,
  recovery: 0.42,
  intelligenceTier: 'Instinct',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
});

function makePalette() {
  return {
    elytraDark: paint('ashlar', 0x2c2018),
    elytraWarm: paint('ashlar', 0x453123),
    elytraRim: paint('scale', 0xc99338),
    pronotumAmber: paint('scale', 0xd9732e),
    chitinLeg: paint('ashlar', 0x241914),
    lanternGlow: paint('glaze', 0xd8ff3b),
    lanternLime: paint('glaze', 0x9ef01a),
    lanternCore: paint('glaze', 0xf6ff85),
    wingMembrane: paint('glaze', 0xdbe8c8),
    wingVein: paint('ashlar', 0x5c4a38),
    eyeGloss: paint('glaze', 0x161210),
    oralGumHex: 0x5c3824,
    oralPalateHex: 0x3f2416,
    oralTongueHex: 0x8f5d38,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-24, 15.0, 4.2, 3.8],
    [-16, 15.5, 6.8, 5.6],
    [-6, 16.0, 7.2, 5.8],
    [4, 16.8, 6.8, 5.8],
    [12, 16.5, 5.6, 5.0],
    [18, 15.8, 4.4, 4.0],
    [24, 15.0, 3.0, 3.0],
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
    pelvis: jointLimits('pelvis', true, { rx: [-0.30, 0.34], ry: [-0.28, 0.28], rz: [-0.22, 0.22] }),
    torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.28, 0.28], rz: [-0.22, 0.22] }),
    head: jointLimits('head', false, { rx: [-0.40, 0.65], ry: [-0.45, 0.45], rz: [-0.28, 0.28] }),
    jaw: jointLimits('jaw', false, { rx: [-0.08, 0.45], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.22, 0.22] }),
    wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.55, 0.55], ry: [-0.65, 0.65], rz: [-1.10, 1.10] }),
    wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.95, 0.95] }),
    wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.85, 0.85] }),
    wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.35, 0.35], ry: [-0.40, 0.40], rz: [-0.75, 0.75] }),
    wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.55, 0.55], ry: [-0.65, 0.65], rz: [-1.10, 1.10] }),
    wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.95, 0.95] }),
    wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.40, 0.40], ry: [-0.45, 0.45], rz: [-0.85, 0.85] }),
    wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.35, 0.35], ry: [-0.40, 0.40], rz: [-0.75, 0.75] }),
    leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.65, 0.65], ry: [-0.35, 0.35], rz: [-0.40, 0.40] }),
    leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.65], ry: [-0.25, 0.25], rz: [-0.45, 0.45] }),
    leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.65, 0.65], ry: [-0.35, 0.35], rz: [-0.40, 0.40] }),
    leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.65], ry: [-0.25, 0.25], rz: [-0.45, 0.45] }),
    leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.65, 0.65], ry: [-0.35, 0.35], rz: [-0.40, 0.40] }),
    leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.65], ry: [-0.25, 0.25], rz: [-0.45, 0.45] }),
    leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.65, 0.65], ry: [-0.35, 0.35], rz: [-0.40, 0.40] }),
    leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.65], ry: [-0.25, 0.25], rz: [-0.45, 0.45] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'arachnid',
    contacts: [
      { id: 'FL', chain: ['leg_L1_upper', 'leg_L1_lower'], at: [-2 * vs, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_R1_upper', 'leg_R1_lower'], at: [2 * vs, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_L3_upper', 'leg_L3_lower'], at: [-2 * vs, -6 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_R3_upper', 'leg_R3_lower'], at: [2 * vs, -6 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'lantern_beacon', bone: 'tail_0', at: [0, 0, -4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'mouthparts', bone: 'head', at: [0, -1 * vs, 12 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyFireflyMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  const isFlying = a === 'fly_flap' || a === 'takeoff' || a === 'run' || a === 'special';
  const isGliding = a === 'fly_glide' || a === 'land';

  // Articulated 4-segment firefly wing beat and folded rest posture
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sh = n[`wing_${tag}_shoulder`];
    const inn = n[`wing_${tag}_inner`];
    const wr = n[`wing_${tag}_wrist`];
    const tip = n[`wing_${tag}_tip`];
    if (!sh || !inn || !wr || !tip) continue;

    if (isFlying) {
      const beat = Math.sin(t * 18.0);
      sh.rotation.z += side * (0.28 + 0.52 * beat);
      inn.rotation.z += side * (0.18 + 0.34 * Math.sin(t * 18.0 - 0.5));
      wr.rotation.z += side * (0.12 + 0.24 * Math.sin(t * 18.0 - 1.0));
      tip.rotation.z += side * (0.08 + 0.18 * Math.sin(t * 18.0 - 1.4));
    } else if (isGliding) {
      const flutter = Math.sin(t * 6.0) * 0.10;
      sh.rotation.z += side * (0.16 + flutter);
      inn.rotation.z += side * 0.08;
      wr.rotation.z += side * 0.05;
      tip.rotation.z += side * 0.04;
    } else if (a === 'sleep') {
      // Folded resting elytra & tucked gossamer wings
      sh.rotation.z += -side * 0.24;
      sh.rotation.y += -side * 0.32;
      inn.rotation.y += -side * 0.22;
      wr.rotation.z += -side * 0.16;
      tip.rotation.z += -side * 0.12;
    } else {
      const shimmer = Math.sin(t * 4.2) * 0.06;
      sh.rotation.z += side * (0.08 + shimmer);
      inn.rotation.z += side * shimmer * 0.7;
      wr.rotation.z += side * shimmer * 0.5;
      tip.rotation.z += side * shimmer * 0.4;
    }
  }

  // Bioluminescent lantern abdomen rhythmic bobbing pulse
  if (n.tail_0) {
    n.tail_0.rotation.x += 0.12 * Math.sin(t * 3.6);
    n.tail_0.rotation.y += 0.08 * Math.cos(t * 2.4);
  }

  // Graze lowers head and insect mouthparts to sip dewdrop nectar
  if (a === 'graze') {
    if (n.head) n.head.rotation.x += 0.38 + 0.06 * Math.sin(t * 4.0);
    if (n.jaw) n.jaw.rotation.x += 0.14 + 0.10 * Math.abs(Math.sin(t * 5.2));
  } else if (a === 'attack' || a === 'roar') {
    if (n.jaw) n.jaw.rotation.x += 0.28 * Math.max(0, Math.sin(t * 6.0));
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const abdomenSkin = (x, y, z, v) => {
    // Emissive yellow-green bioluminescent lantern across posterior abdomen segments
    if (z <= -8) {
      if (v < 0.20) return z <= -16 ? pal.lanternCore(x, y, z) : pal.lanternGlow(x, y, z);
      return ((z & 1) === 0) ? pal.lanternLime(x, y, z) : pal.lanternGlow(x, y, z);
    }
    return v > 0.25 ? pal.elytraDark(x, y, z) : pal.elytraWarm(x, y, z);
  };

  const thoraxSkin = (x, y, z, v, u) => {
    // Classic firefly orange-amber pronotum collar rim framing dark center shield
    if (v > 0.25 && (Math.abs(u) > 0.60 || z > 9)) return pal.pronotumAmber(x, y, z);
    if (v > 0.25) return pal.elytraDark(x, y, z);
    return pal.elytraWarm(x, y, z);
  };

  const headSkin = (x, y, z, v) => (v > 0.20 ? pal.elytraDark(x, y, z) : pal.elytraWarm(x, y, z));

  const jawHinge = [0, 14, 13];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 15.2 - (z - 13) * 0.08,
    tip: 24,
    baleen: false,
    skin: headSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    ASSET_ID,
    VOXEL_SIZE,
    'avian',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyFireflyMotion,
    },
  );

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return r.bone(name, parent, pivot);
      const defaultMat = name === 'tail_0' ? 'emissive_rune' : /^wing_/.test(name) ? 'glaze' : 'scale';
      return r.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : defaultMat,
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    semRig.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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

  // 1. Pelvis (segmented bioluminescent yellow-green lantern abdomen)
  const pelvisPlug = loftSocketPlug(profile, -1, 1, 0.22, 2);
  part('pelvis', 'root', [0, 15, -12], [-9, 8, -26], [9, 24, pelvisPlug.to + 2], ({ point, loft }) => {
    loft(profile, -24, -1, abdomenSkin);
    pelvisPlug.draw(loft, pal.elytraWarm);
    // Ventral glowing yellow-green bioluminescent lantern plates
    box(point, -4, 10, -21, 4, 13, -10, pal.lanternGlow);
    box(point, -3, 9, -20, 3, 11, -12, pal.lanternCore);
  });

  // 2. Tail_0 (glowing bioluminescent lantern apex bulb)
  part('tail_0', 'pelvis', [0, 15, -23], [-6, 10, -31], [6, 20, -21], ({ point, rod }) => {
    rod([[0, 15, -23, 3.6], [0, 15.2, -28.5, 2.2]], pal.lanternGlow);
    box(point, -2, 13, -29, 2, 17, -25, pal.lanternCore);
  });

  // 3. Torso (pronotum shield with warm orange-amber firefly collar rim)
  const torsoBackPlug = loftSocketPlug(profile, -2, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 12, 1, 0.20, 2);
  part('torso', 'pelvis', [0, 16, 4], [-9, 9, torsoBackPlug.from - 2], [9, 25, torsoFrontPlug.to + 2], ({ point, loft }) => {
    loft(profile, -2, 12, thoraxSkin);
    torsoBackPlug.draw(loft, pal.elytraWarm);
    torsoFrontPlug.draw(loft, pal.elytraWarm);
    // Raised pronotum collar shield crest
    box(point, -6, 21, 3, 6, 23, 11, pal.pronotumAmber);
    box(point, -3, 22, 4, 3, 24, 10, pal.elytraDark);
  });

  // 4. Head (OralSculpt upper insect mouthparts, glossy compound eyes & sweeping antennae)
  const headPlug = loftSocketPlug(profile, 12, -1, 0.20, 2);
  partEye('head', 'torso', [0, 16, 12], [-10, 10, headPlug.from - 2], [10, 29, 32], (ops, setMat, clearMat) => {
    const { point, rod, loft } = ops;
    const isOralFf = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    loft(profile, 12, 24, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralFf(c) && (Math.abs(u) >= 0.55 || z >= 22)) return headSkin(x, y, z, v);
      return c;
    });
    headPlug.draw(loft, pal.elytraWarm);
    // Internal vaulted insect palate strictly inside closed head (|x| <= 1, z = 15..21)
    for (let z = 15; z <= 21; z++) {
      const ly = Math.round(15.2 - (z - 13) * 0.08);
      for (const sx of [-2, 2]) {
        point(sx, ly, z, pal.elytraWarm(sx, ly, z));
      }
      for (let x = -1; x <= 1; x++) {
        const vaultY = x === 0 ? ly + 3 : ly + 2;
        for (let y = ly; y < vaultY; y++) {
          clearMat(x, y, z);
        }
        point(x, vaultY, z, pal.oralPalateHex);
      }
    }
    // Glossy dark compound eyes & sweeping segmented firefly antennae
    for (const side of [-1, 1]) {
      for (let x = Math.min(side * 4, side * 6); x <= Math.max(side * 4, side * 6); x++) {
        for (let y = 14; y <= 20; y++) {
          for (let z = 13; z <= 19; z++) {
            clearMat(x, y, z);
            setMat(x, y, z, 0x161414, 'eyelid_skin');
            const isCore = Math.abs(x) >= 5 && y >= 15 && y <= 19 && z >= 14 && z <= 18;
            if (isCore) {
              const isPupil = y === 17 && z === 16;
              const isCatchlight = y === 18 && z === 17;
              const isInnerRing = Math.abs(y - 17) <= 1 && Math.abs(z - 16) <= 1;
              const eyeCol = isCatchlight
                ? 0xf5f7fa
                : isPupil
                  ? 0x14100e
                  : (isInnerRing ? 0xffd65c : 0xf4ba3c);
              setMat(x, y, z, eyeCol, 'eye_cornea');
            }
            else if (y === 20 && z >= 14 && z <= 18) setMat(x, y, z, pal.elytraWarm, 'eyelid_skin');
          }
        }
      }
      rod([
        [side * 2.2, 19.0, 19.0, 1.1],
        [side * 4.8, 23.0, 24.5, 0.9],
        [side * 7.2, 26.5, 29.5, 0.8],
      ], pal.chitinLeg);
    }
  });

  // 5. Jaw (OralSculpt lower insect labium/mandibles with recessed oral trough & solid outer chitin keel)
  partEye('jaw', 'head', jawHinge, [-6, 8, 12], [6, 18, 25], (ops, _setMat, clearMat) => {
    const { point, loft } = ops;
    const isOralFf = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    loft(profile, jawHinge[2], 24, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralFf(c) && (Math.abs(u) >= 0.55 || z >= 22)) return headSkin(x, y, z, v);
      return c;
    });
    // Solid lower insect labium keel (underneath recessed oral trough, guarantees non-empty LOD1)
    box(point, -3, 9, 14, 3, 10, 22, pal.elytraWarm);
    // Recessed internal oral trough strictly inside closed mandibles (|x| <= 1, z = 15..21)
    for (let z = 15; z <= 21; z++) {
      const ly = Math.round(15.2 - (z - 13) * 0.08);
      for (const sx of [-2, 2]) {
        point(sx, ly - 1, z, pal.elytraWarm(sx, ly - 1, z));
      }
      for (let x = -1; x <= 1; x++) {
        const floorY = x === 0 ? ly - 4 : ly - 3;
        for (let y = floorY + 1; y <= ly; y++) {
          clearMat(x, y, z);
        }
        point(x, floorY, z, pal.oralTongueHex);
        point(x, floorY - 1, z, pal.elytraWarm(x, floorY - 1, z));
      }
    }
  });

  // 6. Eight Articulated 4-Segment Wings (wing_{L,R}_{shoulder,inner,wrist,tip})
  // Dark-brown elytra covers on shoulder + translucent-style veined gossamer flight wings across inner/wrist/tip
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const xSh = side * 6;
    const xIn = side * 14;
    const xWr = side * 23;
    const xTp = side * 31;

    const shLoX = side < 0 ? -16 : 4;
    const shHiX = side < 0 ? -4 : 16;
    part(`wing_${tag}_shoulder`, 'torso', [xSh, 20, 6], [shLoX, 16, -6], [shHiX, 26, 10], ({ point, rod }) => {
      // Raised dark-brown protective firefly elytra wing-cover with golden trim
      rod([[xSh, 20, 6, 2.2], [xIn, 22, 1, 2.0]], pal.elytraDark);
      box(point, Math.min(xSh, xIn), 20, -4, Math.max(xSh, xIn), 22, 6, pal.elytraDark);
      box(point, Math.min(xSh, xIn), 22, -4, Math.max(xSh, xIn), 23, -2, pal.elytraRim);
    });

    const inLoX = side < 0 ? -25 : 12;
    const inHiX = side < 0 ? -12 : 25;
    part(`wing_${tag}_inner`, `wing_${tag}_shoulder`, [xIn, 21, 3], [inLoX, 17, -7], [inHiX, 26, 9], ({ point, rod }) => {
      // Gossamer hind flight wing inner span with chitin leading vein
      rod([[xIn, 21, 5, 1.5], [xWr, 22, 4, 1.3]], pal.wingVein);
      box(point, Math.min(xIn, xWr), 20, -5, Math.max(xIn, xWr), 22, 5, pal.wingMembrane);
      box(point, Math.min(xIn, xWr), 21, 3, Math.max(xIn, xWr), 22, 5, pal.wingVein);
    });

    const wrLoX = side < 0 ? -33 : 21;
    const wrHiX = side < 0 ? -21 : 33;
    part(`wing_${tag}_wrist`, `wing_${tag}_inner`, [xWr, 22, 3], [wrLoX, 18, -6], [wrHiX, 26, 8], ({ point, rod }) => {
      rod([[xWr, 22, 4, 1.3], [xTp, 22, 2, 1.1]], pal.wingVein);
      box(point, Math.min(xWr, xTp), 21, -4, Math.max(xWr, xTp), 23, 4, pal.wingMembrane);
      box(point, Math.min(xWr, xTp), 22, 2, Math.max(xWr, xTp), 23, 4, pal.wingVein);
    });

    const tpLoX = side < 0 ? -40 : 29;
    const tpHiX = side < 0 ? -29 : 40;
    part(`wing_${tag}_tip`, `wing_${tag}_wrist`, [xTp, 22, 2], [tpLoX, 18, -5], [tpHiX, 26, 6], ({ point, rod }) => {
      const xEnd = side * 38;
      rod([[xTp, 22, 2, 1.2], [xEnd, 22, 0, 1.0]], pal.wingVein);
      box(point, Math.min(xTp, xEnd), 21, -3, Math.max(xTp, xEnd), 23, 3, pal.wingMembrane);
    });
  }

  // 7. Four Grounded 2-Segment Insect Landing Legs (strictly flush at y = 0 on LOD0 & LOD1)
  // Using even lower pivot Y = 6 and lo[1] = 0 ensures anchor[1] = 6 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'L1', parent: 'torso', side: -1, hip: [-5, 13, 8], knee: [-8, 6, 10], footX: -10, footZ: 12 },
    { key: 'R1', parent: 'torso', side: 1, hip: [5, 13, 8], knee: [8, 6, 10], footX: 10, footZ: 12 },
    { key: 'L3', parent: 'pelvis', side: -1, hip: [-5, 13, -7], knee: [-8, 6, -9], footX: -10, footZ: -11 },
    { key: 'R3', parent: 'pelvis', side: 1, hip: [5, 13, -7], knee: [8, 6, -9], footX: 10, footZ: -11 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [Math.min(hx, kx) - 3, ky - 3, Math.min(hz, kz) - 3],
      [Math.max(hx, kx) + 3, hy + 3, Math.max(hz, kz) + 3],
      ({ rod }) => {
        rod([[hx, hy, hz, 1.6], [kx, ky, kz, 1.4]], pal.chitinLeg);
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [Math.min(kx, leg.footX) - 3, 0, Math.min(kz, leg.footZ) - 3],
      [Math.max(kx, leg.footX) + 3, ky + 3, Math.max(kz, leg.footZ) + 3],
      ({ point, rod }) => {
        rod([[kx, ky, kz, 1.4], [leg.footX, 2, leg.footZ, 1.3]], pal.chitinLeg);
        // Grounded insect tarsal landing pad strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, leg.footX - 2, 0, leg.footZ - 2, leg.footX + 2, 2, leg.footZ + 2, pal.chitinLeg);
      },
    );
  }

  const handle = r.complete();

  // Wire Skill 13 special material channels: bioluminescent lantern abdomen + glossy gossamer wings
  const applyMaterialChannel = (node, channelKey) => {
    if (!node || !Array.isArray(node.buffers)) return;
    for (const buf of node.buffers) {
      buf.materialKey = channelKey;
    }
  };
  applyMaterialChannel(handle.joints.tail_0, 'emissive_rune');
  for (const side of ['L', 'R']) {
    for (const seg of ['shoulder', 'inner', 'wrist', 'tip']) {
      applyMaterialChannel(handle.joints[`wing_${side}_${seg}`], 'glaze');
    }
  }

  return handle;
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
  name: '林夜萤火虫群',
  nameEn: 'Night-Wood Dewgrass Firefly Swarm',
  category: 'fauna',
  rigCategory: 'avian',
  sizeTier: 'tiny_critter',
  ecologicalGroup: 'alpine_arid_nocturnal',
  habitatMedium: 'aerial',
  dietType: 'omnivore',
  voxelSizeMeters: VOXEL_SIZE,
  emissiveAccentHex: 0xd8ff3b,
  lore: '夏夜萦绕在林间潮湿露草与溪畔蕨叶上的发光甲虫群，腹端闪烁柔和黄绿微光，随晚风在水草梢头明灭起落。',
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'fireflies', 'bioluminescent', 'winged_insect', 'emissive_rune', 'iridescent_scale']),
  sharedMaterialKeys: Object.freeze(['emissive_rune', 'iridescent_scale', 'opaque_voxel']),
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
