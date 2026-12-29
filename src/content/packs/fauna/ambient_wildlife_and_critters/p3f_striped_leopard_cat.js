import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { coatFlowRelief } from '../../../../core/creature_motion/AnatomicalSections.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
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
        -0.044,
        0,
        0.066
      ],
      "max": [
        -0.033,
        0.022,
        0.077
      ]
    },
    "center": [
      -0.0385,
      0.011,
      0.0715
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#c8b434",
    "eyelidHex": "#2e241c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#c8b434",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.044,
        0,
        0.066
      ],
      "max": [
        0.055,
        0.022,
        0.077
      ]
    },
    "center": [
      0.0495,
      0.011,
      0.0715
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.011,
    "pupilShape": "VerticalSlit",
    "irisHex": "#c8b434",
    "eyelidHex": "#2e241c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#c8b434",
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


export const ASSET_ID = 'c10_amb_striped_leopard_cat';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.011;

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
  'special',
  'roar',
  'hit_flinch',
  'stagger',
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
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head') {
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
      if (c != null) eyeG.set(lx, ly, lz, c, mat);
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
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});
export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  idle: 'prowl',
  strideHz: 2.05,
  breathHz: 0.44,
  breath: 0.014,
  sway: 0.064,
  lateral: 0.028,
  counter: 0.052,
  tailLag: 0.68,
  curiosity: 0.20,
  windup: 0.28,
  strike: 0.15,
  recovery: 0.45,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['hiss_arch_back', 'paw_lick_groom', 'sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

function makePalette() {
  return {
    coatTawny: paint('fur', 0xc9934c),
    coatGold: paint('fur', 0xdba861),
    stripeDark: paint('fur', 0x261a12),
    creamBelly: paint('fur', 0xf0e4cc),
    earBackWhite: paint('fur', 0xede5d4),
    eyeAmberGreen: paint('glaze', 0xf5c032),
    noseBrick: paint('glaze', 0xb8665e),
    pawPad: paint('ashlar', 0x2b201c),
    clawIvory: paint('ashlar', 0xeae4d8),
    oralGumHex: 0xa84c5c,
    oralPalateHex: 0x7d3240,
    oralTongueHex: 0xd46a7d,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-24, 24.0, 5.2, 5.4],
    [-15, 26.0, 7.8, 7.4],
    [-3, 25.0, 7.0, 7.0],
    [9, 25.5, 8.2, 8.0],
    [18, 26.5, 7.2, 7.0],
    [24, 30.0, 5.4, 5.4],
    [30, 32.5, 5.8, 5.4],
    [35, 31.8, 5.2, 4.8],
    [38, 30.5, 3.6, 3.6],
    [40, 29.8, 2.8, 2.8],
  ]);
}

const WILDCAT_RELIEF = (x, y, z) => coatFlowRelief(x, y, z, 0.42, 0.16, 17);
const WILDCAT_LANDMARKS = Object.freeze([
  { mirror: true, x: 5.2, y: 27.5, z: -15, rx: 4.5, ry: 5.5, rz: 7.5, weight: 0.72 }, // haunch musculature
  { mirror: false, x: 0, y: 31.8, z: -11, rx: 3.0, ry: 2.2, rz: 9.0, weight: 0.35 },  // lumbar spine ridge
  { mirror: true, x: 5.6, y: 27.5, z: 10, rx: 4.5, ry: 5.5, rz: 7.0, weight: 0.68 },  // scapula shoulder mass
  { mirror: false, x: 0, y: 32.8, z: 12, rx: 3.2, ry: 2.4, rz: 7.5, weight: 0.42 },   // withers crest
  { mirror: false, x: 0, y: 20.5, z: 12, rx: 4.5, ry: 3.5, rz: 6.0, weight: 0.45 },   // deep brisket keel
]);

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
    pelvis: jointLimits('pelvis', 'x', { x: [-0.24, 0.26], y: [-0.26, 0.26], z: [-0.14, 0.14] }),
    torso: jointLimits('torso', 'x', { x: [-0.24, 0.26], y: [-0.28, 0.28], z: [-0.16, 0.16] }),
    neck: jointLimits('neck', 'x', { x: [-0.42, 0.72], y: [-0.48, 0.48], z: [-0.22, 0.22] }),
    head: jointLimits('head', 'x', { x: [-0.38, 0.56], y: [-0.48, 0.48], z: [-0.22, 0.22] }),
    jaw: jointLimits('jaw', 'x', { x: [-0.06, 0.48], y: [-0.08, 0.08], z: [-0.05, 0.05] }),
    tail_0: jointLimits('tail_0', 'x', { x: [-0.52, 0.58], y: [-0.56, 0.56], z: [-0.28, 0.28] }),
    tail_1: jointLimits('tail_1', 'x', { x: [-0.52, 0.52], y: [-0.56, 0.56], z: [-0.28, 0.28] }),
    tail_2: jointLimits('tail_2', 'x', { x: [-0.52, 0.52], y: [-0.56, 0.56], z: [-0.28, 0.28] }),
    tail_3: jointLimits('tail_3', 'x', { x: [-0.52, 0.52], y: [-0.56, 0.56], z: [-0.28, 0.28] }),
    leg_FL_upper: jointLimits('leg_FL_upper', 'x', { x: [-0.62, 0.62], y: [-0.16, 0.16], z: [-0.16, 0.16] }),
    leg_FL_lower: jointLimits('leg_FL_lower', 'x', { x: [-0.18, 0.85], y: [-0.12, 0.12], z: [-0.12, 0.12] }),
    leg_FL_paw: jointLimits('leg_FL_paw', 'x', { x: [-0.42, 0.42], y: [-0.10, 0.10], z: [-0.10, 0.10] }),
    leg_FR_upper: jointLimits('leg_FR_upper', 'x', { x: [-0.62, 0.62], y: [-0.16, 0.16], z: [-0.16, 0.16] }),
    leg_FR_lower: jointLimits('leg_FR_lower', 'x', { x: [-0.18, 0.85], y: [-0.12, 0.12], z: [-0.12, 0.12] }),
    leg_FR_paw: jointLimits('leg_FR_paw', 'x', { x: [-0.42, 0.42], y: [-0.10, 0.10], z: [-0.10, 0.10] }),
    leg_BL_upper: jointLimits('leg_BL_upper', 'x', { x: [-0.62, 0.62], y: [-0.16, 0.16], z: [-0.16, 0.16] }),
    leg_BL_lower: jointLimits('leg_BL_lower', 'x', { x: [-0.78, 0.28], y: [-0.12, 0.12], z: [-0.12, 0.12] }),
    leg_BL_paw: jointLimits('leg_BL_paw', 'x', { x: [-0.42, 0.42], y: [-0.10, 0.10], z: [-0.10, 0.10] }),
    leg_BR_upper: jointLimits('leg_BR_upper', 'x', { x: [-0.62, 0.62], y: [-0.16, 0.16], z: [-0.16, 0.16] }),
    leg_BR_lower: jointLimits('leg_BR_lower', 'x', { x: [-0.78, 0.28], y: [-0.12, 0.12], z: [-0.12, 0.12] }),
    leg_BR_paw: jointLimits('leg_BR_paw', 'x', { x: [-0.42, 0.42], y: [-0.10, 0.10], z: [-0.10, 0.10] }),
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
      { id: 'muzzle', bone: 'head', at: [0, -2.5 * vs, 10 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'tail_tip', bone: 'tail_3', at: [0, 3 * vs, -8 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyWildcatMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Ringed balancing wildcat tail sway
  const tail = ['tail_0', 'tail_1', 'tail_2', 'tail_3'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 3.0 - i * 0.65;
    if (a === 'sleep') {
      j.rotation.y += 0.28;
      j.rotation.x -= 0.10;
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x += 0.16 + 0.08 * Math.sin(ph * 1.5);
      j.rotation.y += 0.14 * Math.sin(ph);
    } else {
      j.rotation.y += 0.24 * Math.sin(ph);
      j.rotation.x += 0.08 * Math.cos(ph * 0.8);
    }
  }

  // Graze lowers snout close to ground with subtle jaw motion
  if (a === 'graze') {
    const dip = 0.5 + 0.5 * Math.sin(t * 1.4);
    if (n.neck) n.neck.rotation.x += 0.66 + 0.10 * dip;
    if (n.head) n.head.rotation.x += 0.32 - 0.05 * dip;
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.08 * Math.abs(Math.sin(t * 4.5));
  } else if (a === 'prowl') {
    if (n.neck) n.neck.rotation.x += 0.26;
    if (n.head) n.head.rotation.x -= 0.14;
  } else if (a === 'attack_bite' || a === 'attack_pounce' || a === 'attack' || a === 'roar') {
    const snap = Math.max(0, Math.sin(t * 6.2));
    if (n.jaw) n.jaw.rotation.x += 0.42 * snap;
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.42;
    if (n.head) n.head.rotation.x += 0.22;
  }
}

export const MOTION_FIT = makeMotionFit();
export const motionFit = MOTION_FIT;

function _w7b_orig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const catBodySkin = (x, y, z, v, u) => {
    // Pale cream belly with occasional dark spots
    if (v < -0.32) {
      const spot = ((Math.abs(x * 3 + z * 2) % 9) === 0 && (Math.abs(z) % 4 === 0));
      return spot ? pal.stripeDark(x, y, z) : pal.creamBelly(x, y, z);
    }
    // Bold dark-brown dorsal longitudinal stripes along spine
    if (v > 0.55 && (Math.abs(x) <= 1 || Math.abs(x) === 4)) return pal.stripeDark(x, y, z);
    // Bold dark-brown leopard-cat rosettes along tawny flanks
    if (Math.abs(u) > 0.35 && v > -0.25) {
      const rz = ((z + 32) % 6);
      const ry = ((y + 16) % 5);
      if ((rz === 0 || rz === 1) && (ry === 0 || ry === 1)) return pal.stripeDark(x, y, z);
    }
    return ((x + y + z) & 3) === 0 ? pal.coatGold(x, y, z) : pal.coatTawny(x, y, z);
  };

  const catHeadSkin = (x, y, z, v, u) => {
    // Iconic pale facial stripes running from inner eyes up the forehead & cream chin/cheeks
    if (z >= 32 && v > 0.05 && Math.abs(x) === 2) return pal.creamBelly(x, y, z);
    if (z >= 30 && v > 0.35 && (Math.abs(x) === 0 || Math.abs(x) === 3)) return pal.stripeDark(x, y, z);
    if (v < -0.15 || (z >= 35 && Math.abs(u) > 0.45)) return pal.creamBelly(x, y, z);
    return pal.coatTawny(x, y, z);
  };

  const jawHinge = [0, 29, 30];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 30.4 - (z - 30) * 0.12,
    tip: 40,
    baleen: false,
    skin: catHeadSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = MOTION_FIT;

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
      solve: applyWildcatMotion,
    },
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]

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
    const primaryMat = ((n) => 'fur')(name);
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val || (val >>> 24) !== 1) continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = _i6w13SemPick(rgb, [
          0xc9934c, 'fur', 0xdba861, 'fur', 0x261a12, 'fur', 0xf0e4cc, 'fur', 0xede5d4, 'fur',
          0xb8665e, 'skin_living', 0xa84c5c, 'skin_living', 0x7d3240, 'skin_living', 0xd46a7d, 'skin_living',
          0x2b201c, 'skin_living', 0xeae4d8, 'plaster',
        ], primaryMat);
        if (nextKey !== primaryMat) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const { part, eyeBox } = createEyeSculptor(r);

  // 1. Pelvis (agile tawny-ochre hindquarters with dark rosettes & dorsal stripes)
  const pelvisPlug = loftSocketPlug(profile, -1, 1, 0.22, 2);
  part('pelvis', 'root', [0, 25, -13], [-11, 15, -26], [11, 37, pelvisPlug.to + 2], ({ point, loft }) => {
    loftAnatomical(point, profile, -24, -1, catBodySkin, { relief: WILDCAT_RELIEF, landmarks: WILDCAT_LANDMARKS, maxReliefPad: 2.0 });
    pelvisPlug.draw(loft, pal.coatTawny);
  });

  // 2. Torso (lithe striped wildcat barrel & cream chest with scapula/withers/keel relief)
  const torsoBackPlug = loftSocketPlug(profile, -2, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 18, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 25, 2], [-11, 15, torsoBackPlug.from - 2], [11, 38, torsoFrontPlug.to + 2], ({ point, loft }) => {
    loftAnatomical(point, profile, -2, 18, catBodySkin, { relief: WILDCAT_RELIEF, landmarks: WILDCAT_LANDMARKS, maxReliefPad: 2.0 });
    torsoBackPlug.draw(loft, pal.coatTawny);
    torsoFrontPlug.draw(loft, pal.coatTawny);
  });

  // 3. Neck (supple striped wildcat neck with parallel-transport sweep)
  const neckBackPlug = loftSocketPlug(profile, 18, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 30, 1, 0.20, 2);
  part('neck', 'torso', [0, 27, 18], [-9, 18, neckBackPlug.from - 2], [9, 40, neckFrontPlug.to + 2], ({ point, loft }) => {
    sweepTransportTube(point, [
      { x: 0, y: 26.5, z: 18, rx: 7.0, ryTop: 7.0, ryBot: 6.4, dorsalKeel: 0.14 },
      { x: 0, y: 29.8, z: 24, rx: 5.5, ryTop: 5.5, ryBot: 5.2, dorsalKeel: 0.12 },
      { x: 0, y: 32.5, z: 30, rx: 5.8, ryTop: 5.4, ryBot: 5.0, dorsalKeel: 0.08 },
    ], catBodySkin, { relief: WILDCAT_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.5 });
    neckBackPlug.draw(loft, pal.coatTawny);
    neckFrontPlug.draw(loft, pal.coatTawny);
  });

  // 4. Head (OralSculpt upper mouth, pale facial stripes, rounded ears with white back spots, yellow-green eyes)
  const headPlug = loftSocketPlug(profile, 30, -1, 0.20, 2);
  part('head', 'neck', [0, 32, 30], [-8, 25, headPlug.from - 2], [8, 43, 42], ops => {
    const { point, rod, loft } = ops;
    const isOralCat = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    loft(profile, 30, 40, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(30.4 - (z - 30) * 0.12);
      if (z >= 35 && z <= 38 && Math.abs(x) <= 2 && Math.abs(u) < 0.60) {
        const dome = (Math.abs(x) <= 1 && z >= 36 && z <= 37) ? 3 : 1;
        if (y < lipZ + dome) return null;
        if (y === lipZ + dome) return pal.oralPalateHex;
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralCat(c) && (Math.abs(u) >= 0.55 || z >= 39)) return catHeadSkin(x, y, z, v, u);
      return c;
    });
    // Internal throat bulkhead strictly inside the skull behind the oral cavity
    for (let z = 32; z <= 34; z++) {
      for (let y = 27; y <= 31; y++) {
        for (let x = -2; x <= 2; x++) {
          point(x, y, z, mouth.meta.throat);
        }
      }
      // Outer fur cheek/chin wrap so zero dark throat bleeds laterally
      for (const sx of [-3, 3]) {
        for (let y = 27; y <= 30; y++) point(sx, y, z, pal.creamBelly(sx, y, z));
      }
    }
    headPlug.draw(loft, pal.coatTawny);
    mouth.dentition(ops, true);
    for (const side of [-1, 1]) {
      // Rounded wildcat ears with dark outer back & symmetric inner cream tufts + white ocelli
      rod([[side * 3.8, 36.5, 31, 1.8], [side * 4.6, 41.0, 31, 1.1]], pal.stripeDark);
      box(point, side * 3, 38, 30, side * 5, 39, 30, pal.earBackWhite);
      box(point, side * 3, 37, 32, side * 4, 39, 32, pal.creamBelly);
      // Crisp bright amber-gold nocturnal cat eyes visible in +Z, FRONT 3/4, and SIDE (+X)
      for (let z = 34; z <= 37; z++) {
        for (let y = 31; y <= 34; y++) {
          for (let ax = 2; ax <= 5; ax++) {
            const x = side * ax;
            const isEye = ax >= 3 && ax <= 4 && y >= 32 && y <= 33 && z >= 35 && z <= 37;
            if (isEye) {
              eyeBox(x, y, z, x, y, z, pal.eyeAmberGreen, 'eye_cornea');
            } else if (y === 34 && ax >= 3 && ax <= 4 && z >= 35 && z <= 36) {
              eyeBox(x, y, z, x, y, z, pal.stripeDark, 'eyelid_skin');
            }
          }
        }
      }
      // Fine ivory upper fangs
      rod([[side * 2.0, 29.5, 38.5, 0.7], [side * 2.0, 27.5, 38.8, 0.5]], pal.clawIvory);
    }
    // Centered brick-pink wildcat nose tip (even span aligns symmetrically under lodStep: 2)
    box(point, -2, 30, 40, 1, 31, 41, pal.noseBrick);
  });

  // 5. Jaw (OralSculpt lower jaw + solid cream chin for LOD1 robustness)
  part('jaw', 'head', jawHinge, [-6, 24, 29], [6, 33, 41], ops => {
    const { point, loft } = ops;
    const isOralJaw = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    // Tapered cream lower chin flush with profile(z) underside (zero underbite shelf, seals tongue trough & LOD1)
    for (let z = 31; z <= 37; z++) {
      const [cy, rx, ry] = profile(z);
      const hw = z <= 34 ? 2 : 1;
      for (let x = -hw; x <= hw; x++) {
        const ratio = Math.min(0.95, Math.abs(x) / Math.max(1, rx));
        const yFloor = Math.round(cy - ry * Math.sqrt(Math.max(0, 1 - ratio * ratio)));
        point(x, yFloor, z, pal.creamBelly);
        if (Math.abs(x) <= 1 && z >= 33 && z <= 37) {
          point(x, Math.max(26, yFloor - 1), z, pal.creamBelly);
        }
      }
    }
    loft(profile, jawHinge[2], 40, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(30.4 - (z - 30) * 0.12);
      if (y < lipZ && (Math.abs(u) >= 0.60 || z >= 39)) return catHeadSkin(x, y, z, v, u);
      if (z >= 35 && z <= 38 && Math.abs(x) <= 2 && Math.abs(u) < 0.60 && y < lipZ) {
        const drop = (Math.abs(x) <= 1 && z >= 36 && z <= 37) ? 3 : 1;
        if (y > lipZ - drop) return null;
        if (y === lipZ - drop) return Math.abs(x) <= 1 ? pal.oralTongueHex : catHeadSkin(x, y, z, v, u);
        return catHeadSkin(x, y, z, v, u);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralJaw(c) && (Math.abs(u) >= 0.55 || z >= 39)) return catHeadSkin(x, y, z, v, u);
      return c;
    });
    mouth.dentition(ops, false);
  });

  // 6. Ringed 4-Segment Balancing Wildcat Tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  const ringedTail = (x, y, z) => (((Math.abs(Math.round(z)) % 4) < 2) ? pal.stripeDark(x, y, z) : pal.coatTawny(x, y, z));

  part('tail_0', 'pelvis', [0, 25, -23], [-5, 19, -34], [5, 29, -21], ({ point }) => {
    sweepTransportTube(point, [
      { x: 0, y: 25, z: -23, rx: 2.5, ryTop: 2.5, ryBot: 2.2 },
      { x: 0, y: 24.2, z: -27.5, rx: 2.4, ryTop: 2.3, ryBot: 2.1 },
      { x: 0, y: 23, z: -32, rx: 2.3, ryTop: 2.2, ryBot: 2.1 },
    ], ringedTail, { relief: WILDCAT_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
  });

  part('tail_1', 'tail_0', [0, 23, -32], [-5, 15, -43], [5, 26, -30], ({ point }) => {
    sweepTransportTube(point, [
      { x: 0, y: 23, z: -32, rx: 2.3, ryTop: 2.2, ryBot: 2.1 },
      { x: 0, y: 20.5, z: -36.5, rx: 2.2, ryTop: 2.1, ryBot: 2.0 },
      { x: 0, y: 18, z: -41, rx: 2.1, ryTop: 2.1, ryBot: 1.9 },
    ], ringedTail, { relief: WILDCAT_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
  });

  part('tail_2', 'tail_1', [0, 18, -41], [-5, 14, -52], [5, 22, -39], ({ point }) => {
    sweepTransportTube(point, [
      { x: 0, y: 18, z: -41, rx: 2.1, ryTop: 2.1, ryBot: 1.9 },
      { x: 0, y: 17.2, z: -45.5, rx: 2.05, ryTop: 2.0, ryBot: 1.9 },
      { x: 0, y: 17, z: -50, rx: 2.0, ryTop: 1.9, ryBot: 1.8 },
    ], ringedTail, { relief: WILDCAT_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
  });

  part('tail_3', 'tail_2', [0, 17, -50], [-5, 15, -60], [5, 24, -48], ({ point }) => {
    sweepTransportTube(point, [
      { x: 0, y: 17, z: -50, rx: 2.0, ryTop: 1.9, ryBot: 1.8 },
      { x: 0, y: 18.4, z: -54.5, rx: 1.9, ryTop: 1.9, ryBot: 1.7 },
      { x: 0, y: 20, z: -58, rx: 1.7, ryTop: 1.7, ryBot: 1.5 },
    ], pal.stripeDark, { relief: WILDCAT_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
  });

  // 7. Four Agile 3-Segment Digitigrade Wildcat Legs (paws strictly flush at y = 0 on LOD0 & LOD1)
  // Using even paw pivot Y = 6 and lo[1] = 0 ensures anchor[1] = 6 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legRing = (x, y, z) => (((Math.round(y) % 4) === 0) ? pal.stripeDark(x, y, z) : pal.coatTawny(x, y, z));
  const legs = [
    { key: 'FL', parent: 'torso', hip: [-6, 23, 12], knee: [-6, 13, 11], ankle: [-6, 6, 13], footZ: 14 },
    { key: 'FR', parent: 'torso', hip: [6, 23, 12], knee: [6, 13, 11], ankle: [6, 6, 13], footZ: 14 },
    { key: 'BL', parent: 'pelvis', hip: [-6, 24, -15], knee: [-6, 13, -19], ankle: [-6, 6, -17], footZ: -16 },
    { key: 'BR', parent: 'pelvis', hip: [6, 24, -15], knee: [6, 13, -19], ankle: [6, 6, -17], footZ: -16 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;
    const [ax, ay, az] = leg.ankle;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [hx - 5, ky - 3, Math.min(hz, kz) - 5],
      [hx + 5, hy + 4, Math.max(hz, kz) + 5],
      ({ point }) => {
        const isHind = leg.key.startsWith('B');
        sweepTransportTube(point, [
          { x: hx, y: hy, z: hz, rx: isHind ? 3.5 : 3.2, ryTop: isHind ? 3.7 : 3.3, ryBot: isHind ? 3.4 : 3.0 },
          { x: hx * 0.99, y: (hy + ky) * 0.5, z: (hz + kz) * 0.5 + (isHind ? -0.6 : 0.4), rx: isHind ? 2.9 : 2.7, ryTop: isHind ? 3.0 : 2.7, ryBot: isHind ? 2.7 : 2.5 },
          { x: kx, y: ky, z: kz, rx: 2.2, ryTop: 2.3, ryBot: 2.1 },
        ], legRing, { relief: WILDCAT_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 4, ay - 2, Math.min(kz, az) - 4],
      [kx + 4, ky + 3, Math.max(kz, az) + 4],
      ({ point }) => {
        sweepTransportTube(point, [
          { x: kx, y: ky, z: kz, rx: 2.2, ryTop: 2.2, ryBot: 2.0 },
          { x: kx, y: (ky + ay) * 0.5, z: (kz + az) * 0.5, rx: 2.0, ryTop: 2.0, ryBot: 1.9 },
          { x: ax, y: ay, z: az, rx: 1.85, ryTop: 1.9, ryBot: 1.75 },
        ], legRing, { relief: WILDCAT_RELIEF, capStart: true, capEnd: true, maxReliefPad: 1.0 });
      },
    );

    part(
      `leg_${leg.key}_paw`,
      `leg_${leg.key}_lower`,
      leg.ankle,
      [ax - 4, 0, Math.min(az, leg.footZ) - 4],
      [ax + 4, ay + 3, Math.max(az, leg.footZ) + 4],
      ({ point, rod }) => {
        rod([[ax, ay, az, 1.8], [ax, 2.5, leg.footZ, 2.1]], pal.coatGold);
        // Silent wildcat paw strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, ax - 2, 0, leg.footZ - 2, ax + 2, 2, leg.footZ + 2, pal.coatTawny);
        box(point, ax - 1, 0, leg.footZ - 1, ax + 1, 1, leg.footZ + 1, pal.pawPad);
        for (const cx of [-2, 0, 2]) {
          box(point, ax + cx, 0, leg.footZ + 2, ax + cx, 1, leg.footZ + 3, pal.clawIvory);
        }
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.044, 0, 0.066]),
      max: Object.freeze([-0.033, 0.022, 0.077]),
    }),
    center: Object.freeze([-0.0385, 0.011, 0.0715]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'VerticalSlit',
    irisHex: '#c8b434',
    eyelidHex: '#2e241c',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.044, 0, 0.066]),
      max: Object.freeze([0.055, 0.022, 0.077]),
    }),
    center: Object.freeze([0.0495, 0.011, 0.0715]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.011,
    pupilShape: 'VerticalSlit',
    irisHex: '#c8b434',
    eyelidHex: '#2e241c',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '黑纹花狸猫',
  nameEn: 'Black-Striped Forest Wildcat',
  category: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'small_game',
  ecologicalGroup: 'forest_creek_predator',
  habitatMedium: 'terrestrial',
  dietType: 'predator',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '独居于山林溪涧与岩缝灌木间的矫健野猫，黄褐皮毛布满黑褐纵纹，擅长借夜色悄无声息伏击田鼠。',
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'leopard_cat', 'wildcat', 'feline']),
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }

function _i6w13SemPick(rgb, pal, fallback) {
  const r = (rgb >>> 16) & 255, g = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback, bestD = 1e12;
  for (let i = 0; i < pal.length; i += 2) {
    const h = pal[i];
    const dr = r - ((h >>> 16) & 255);
    const dg = g - ((h >>> 8) & 255);
    const db = b - (h & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = pal[i + 1]; }
  }
  return best;
}
