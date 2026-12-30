import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.09,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.09, dorsalKeel: 0.06, ventralKeel: 0.07,
      flankFlat: 0.2, pearBias: 0.06, croupGroove: 0.03,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.11, 0.27, 20),
  });
}
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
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
        -0.03395,
        0,
        0.06805
      ],
      "max": [
        -0.02545,
        0.017,
        0.08505
      ]
    },
    "center": [
      -0.0297,
      0.0085,
      0.07655
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0085,
    "pupilShape": "VerticalSlit",
    "irisHex": "#38d96b",
    "eyelidHex": "#222024",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38d96b",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03405,
        0,
        0.06805
      ],
      "max": [
        0.04255,
        0.017,
        0.08505
      ]
    },
    "center": [
      0.0383,
      0.0085,
      0.07655
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0085,
    "pupilShape": "VerticalSlit",
    "irisHex": "#38d96b",
    "eyelidHex": "#222024",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38d96b",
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


export const ASSET_ID = 'c2_pet_calico_mouser_cat';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0085;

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
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0425, -0.0085, 0.0595]),
      max: Object.freeze([-0.0085, 0.034, 0.0935]),
    }),
    center: Object.freeze([-0.0255, 0.0085, 0.08075]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0085,
    pupilShape: 'VerticalSlit',
    irisHex: '#38d96b',
    eyelidHex: '#222024',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.017, -0.0085, 0.0595]),
      max: Object.freeze([0.051, 0.034, 0.0935]),
    }),
    center: Object.freeze([0.034, 0.0085, 0.08075]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0085,
    pupilShape: 'VerticalSlit',
    irisHex: '#38d96b',
    eyelidHex: '#222024',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['hiss_arch_back', 'paw_lick_groom', 'sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'canid',
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 2.05,
  breathHz: 0.44,
  breath: 0.015,
  sway: 0.062,
  lateral: 0.030,
  counter: 0.054,
  tailLag: 0.72,
  curiosity: 0.28,
  windup: 0.24,
  strike: 0.13,
  recovery: 0.42,
});

function makePalette() {
  return {
    creamWhite: paint('fur', 0xf6f1e5),
    warmCream: paint('fur', 0xe8dfd0),
    gingerOrange: paint('fur', 0xd96e2a),
    charcoalBlack: paint('fur', 0x26242a),
    pinkNose: paint('fur', 0xea939a),
    pinkEar: paint('fur', 0xe59ea5),
    emeraldEye: paint('glaze', 0x2ecc6a),
    eyeSlit: paint('glaze', 0x101814),
    crimsonCollar: paint('silk', 0xc42234),
    collarShadow: paint('silk', 0x8e1624),
    brassBell: paint('metal', 0xe6ba4e),
    pawPink: paint('fur', 0xdca1a8),
    oralGumHex: 0xc86a78,
    oralPalateHex: 0xa04a5a,
    oralTongueHex: 0xe88392,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Agile domestic feline proportions: tucked waist, supple chest, rounded feline skull
  return axialProfile([
    [-22, 18.0, 4.8, 4.8],
    [-14, 21.0, 7.0, 6.8],
    [-3, 20.6, 6.2, 6.2],
    [9, 21.2, 6.8, 6.8],
    [17, 23.0, 5.8, 5.8],
    [22, 27.6, 5.0, 5.0],
    [27, 30.8, 5.8, 5.6],
    [32, 30.4, 6.0, 5.6],
    [36, 28.8, 4.4, 4.4],
    [39, 28.0, 3.0, 3.0],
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
    pelvis: jointLimits('pelvis', 'x', { x: [-0.36, 0.38], y: [-0.34, 0.34], z: [-0.22, 0.22] }),
    torso: jointLimits('torso', 'x', { x: [-0.38, 0.42], y: [-0.38, 0.38], z: [-0.24, 0.24] }),
    neck: jointLimits('neck', 'x', { x: [-0.55, 0.96], y: [-0.62, 0.62], z: [-0.30, 0.30] }),
    head: jointLimits('head', 'x', { x: [-0.50, 0.72], y: [-0.62, 0.62], z: [-0.28, 0.28] }),
    jaw: jointLimits('jaw', 'x', { x: [-0.06, 0.52], y: [-0.10, 0.10], z: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', 'x', { x: [-0.72, 0.78], y: [-0.68, 0.68], z: [-0.38, 0.38] }),
    tail_1: jointLimits('tail_1', 'x', { x: [-0.70, 0.70], y: [-0.68, 0.68], z: [-0.38, 0.38] }),
    tail_2: jointLimits('tail_2', 'x', { x: [-0.70, 0.70], y: [-0.68, 0.68], z: [-0.38, 0.38] }),
    tail_3: jointLimits('tail_3', 'x', { x: [-0.70, 0.70], y: [-0.68, 0.68], z: [-0.38, 0.38] }),
    leg_FL_upper: jointLimits('leg_FL_upper', 'x', { x: [-0.90, 0.85], y: [-0.26, 0.26], z: [-0.26, 0.26] }),
    leg_FL_lower: jointLimits('leg_FL_lower', 'x', { x: [-0.38, 0.95], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_FR_upper: jointLimits('leg_FR_upper', 'x', { x: [-0.90, 0.85], y: [-0.26, 0.26], z: [-0.26, 0.26] }),
    leg_FR_lower: jointLimits('leg_FR_lower', 'x', { x: [-0.38, 0.95], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_BL_upper: jointLimits('leg_BL_upper', 'x', { x: [-0.85, 0.85], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_BL_lower: jointLimits('leg_BL_lower', 'x', { x: [-0.85, 0.45], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
    leg_BR_upper: jointLimits('leg_BR_upper', 'x', { x: [-0.85, 0.85], y: [-0.24, 0.24], z: [-0.24, 0.24] }),
    leg_BR_lower: jointLimits('leg_BR_lower', 'x', { x: [-0.85, 0.45], y: [-0.18, 0.18], z: [-0.18, 0.18] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'canid',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [0, -8 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [0, -8 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -8 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -8 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'pet_head_pat', bone: 'head', at: [0, 7 * vs, 4 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout_tip', bone: 'head', at: [0, -2 * vs, 11 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyCalicoCatMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Expressive S-curved 4-segment feline tail
  const tail = ['tail_0', 'tail_1', 'tail_2', 'tail_3'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 2.8 - i * 0.72;
    if (a === 'sleep') {
      j.rotation.y += 0.36;
      j.rotation.x -= 0.14;
    } else if (a === 'prowl') {
      // Low stalking tail with subtle tip twitch
      j.rotation.x -= 0.16;
      j.rotation.y += (i >= 2 ? 0.24 : 0.08) * Math.sin(ph * 1.6);
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x += 0.18 * Math.sin(ph * 1.4);
      j.rotation.y += 0.16 * Math.cos(ph);
    } else {
      j.rotation.x += 0.08 * Math.sin(ph);
      j.rotation.y += 0.22 * Math.cos(ph * 0.85);
    }
  }

  // Graze brings snout low toward ground for sniffing or lapping
  if (a === 'graze') {
    const lap = Math.sin(t * 4.6);
    if (n.torso) n.torso.rotation.x += 0.16;
    if (n.neck) n.neck.rotation.x += 0.68 + 0.07 * lap;
    if (n.head) n.head.rotation.x += 0.36 - 0.05 * lap;
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.08 * Math.abs(lap);
  } else if (a === 'prowl') {
    if (n.torso) n.torso.rotation.x += 0.10;
    if (n.neck) n.neck.rotation.x += 0.24;
    if (n.head) n.head.rotation.x -= 0.18;
  } else if (a === 'attack_claw_l') {
    const sw = Math.max(0, Math.sin(t * 6.8));
    if (n.leg_FL_upper) n.leg_FL_upper.rotation.x -= 0.72 * sw;
    if (n.leg_FL_lower) n.leg_FL_lower.rotation.x += 0.38 * sw;
  } else if (a === 'attack_claw_r') {
    const sw = Math.max(0, Math.sin(t * 6.8));
    if (n.leg_FR_upper) n.leg_FR_upper.rotation.x -= 0.72 * sw;
    if (n.leg_FR_lower) n.leg_FR_lower.rotation.x += 0.38 * sw;
  } else if (a === 'attack_bite' || a === 'attack') {
    const snap = Math.max(0, Math.sin(t * 7.2));
    if (n.jaw) n.jaw.rotation.x += 0.42 * snap;
  } else if (a === 'special' || a === 'roar') {
    if (n.neck) n.neck.rotation.x -= 0.18;
    if (n.jaw) n.jaw.rotation.x += 0.24 * Math.abs(Math.sin(t * 4.0));
  } else if (a === 'sleep') {
    if (n.neck) {
      n.neck.rotation.x += 0.44;
      n.neck.rotation.y += 0.28;
    }
    if (n.head) n.head.rotation.x += 0.22;
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Tricolor calico saddle patches: crisp cream-white base with ginger-orange and charcoal-black saddles
  const calicoSkin = (x, y, z, v) => {
    // Keep chest bib & belly clean cream-white
    if (v < -0.20) return pal.creamWhite(x, y, z);
    // Charcoal-black saddle across left shoulder/mid-back and right rump
    const blackShoulder = (x <= 1.5 && z >= 1 && z <= 14 && y >= 19);
    const blackRump = (x >= -1.5 && z >= -19 && z <= -9 && y >= 18);
    const blackCrown = (x <= 0.5 && z >= 26 && z <= 35 && y >= 28.5);
    if (blackShoulder || blackRump || blackCrown) return pal.charcoalBlack(x, y, z);
    // Warm ginger-orange saddle across right flank, mid-lumbar, and right cheek/brow
    const gingerFlank = (x >= -1.0 && z >= -8 && z <= 7 && y >= 18.5);
    const gingerHip = (x <= -1.0 && z >= -20 && z <= -10 && y >= 19);
    const gingerBrow = (x >= 0.5 && z >= 26 && z <= 36 && y >= 27.5);
    if (gingerFlank || gingerHip || gingerBrow) return pal.gingerOrange(x, y, z);
    return v > 0.65 ? pal.warmCream(x, y, z) : pal.creamWhite(x, y, z);
  };

  const jawHinge = [0, 27, 29];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 28.6 - (z - 29) * 0.06,
    tip: 39,
    baleen: false,
    skin: calicoSkin,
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
      solve: applyCalicoCatMotion,
    },
  );
  {
    const _lutOrigBone = r.bone.bind(r);
    const _lutPrimary = (bn) => {
      return 'fur';
    };
    const _lutHex = Object.freeze({
      0xea939a: 'skin_living',
      0xe59ea5: 'skin_living',
      0xdca1a8: 'skin_living',
      0xc86a78: 'skin_living',
      0xa04a5a: 'skin_living',
      0xe88392: 'skin_living',
      0xc42234: 'silk',
      0x8e1624: 'silk',
      0xe6ba4e: 'brass',
      0xf6f1e5: 'fur',
      0xe8dfd0: 'fur',
      0xd96e2a: 'fur',
      0x26242a: 'fur',
    });
    const _lutResolve = (bn, rgb, x, y, z, dims, p) => {
      if (bn === 'neck' && (rgb === 0xc42234 || rgb === 0x8e1624)) return 'silk';
      if (bn === 'neck' && rgb === 0xe6ba4e) return 'brass';
      if ((bn === 'head' || bn === 'jaw') && (rgb === 0xea939a || rgb === 0xe59ea5 || rgb === 0xc86a78 || rgb === 0xa04a5a || rgb === 0xe88392)) return 'skin_living';
      if (bn.startsWith('leg_') && bn.endsWith('_lower') && rgb === 0xdca1a8) return 'skin_living';
      return _lutHex[rgb] || p;
    };
    r.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _lutOrigBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _lutOrigBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _lutPrimary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let y = 0; y < dy; y++) {
            for (let z = 0; z < dz; z++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * dx * dz;
                const val = cells[idx];
                if (!val) continue;
                const curSlot = val >>> 24;
                if (!curSlot) continue;
                const curKey = g.materialKeys[curSlot - 1];
                if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
                const rgb = val & 0xFFFFFF;
                const mk = _lutResolve(boneName, rgb, x, y, z, dims, curKey || _p);
                if (mk && mk !== curKey) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }


function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const __legacySweep = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
      draw({ point, clear, sweepLegacy: __legacySweep, loft });
    });
  };
}

  const part = sculptorWithEyeMat(r);

  // 1. Pelvis (agile calico hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -3, 1, 0.22, 2);
  part('pelvis', 'root', [0, 19, -13], [-10, 12, -24], [10, 30, pelvisPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -22, -3, calicoSkin);
    pelvisPlug.draw(loft, pal.creamWhite);
  });

  // 2. Torso (lithe mouser spine with calico saddles & clean cream chest)
  const torsoBackPlug = loftSocketPlug(profile, -4, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 17, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 20, 4], [-10, 12, torsoBackPlug.from - 2], [10, 30, torsoFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -4, 17, calicoSkin);
    torsoBackPlug.draw(loft, pal.creamWhite);
    torsoFrontPlug.draw(loft, pal.creamWhite);
  });

  // 3. Neck (graceful feline neck + crimson silk collar & tiny brass bell)
  const neckBackPlug = loftSocketPlug(profile, 17, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 27, 1, 0.22, 2);
  part('neck', 'torso', [0, 23, 18], [-9, 17, neckBackPlug.from - 2], [9, 36, neckFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, 17, 27, calicoSkin);
    neckBackPlug.draw(loft, pal.creamWhite);
    neckFrontPlug.draw(loft, pal.creamWhite);
    // Crimson collar band around neck
    for (let x = -6; x <= 6; x++) {
      for (let y = 21; y <= 31; y++) {
        const dx = x / 5.6;
        const dy = (y - 26.2) / 5.0;
        const d = dx * dx + dy * dy;
        if (d >= 0.72 && d <= 1.24) {
          const zBand = Math.round(21.5 + (y - 26.2) * 0.35);
          point(x, y, zBand, pal.crimsonCollar(x, y, zBand));
          point(x, y, zBand + 1, pal.collarShadow(x, y, zBand + 1));
        }
      }
    }
    // Tiny brass mouser bell hanging at front of collar
    box(point, -1, 20, 22, 1, 22, 24, pal.brassBell);
  });

  // 4. Head (rounded calico cranium, pointed ears with pink lining, bright emerald eyes, pink nose)
  const headPlug = loftSocketPlug(profile, 27, -1, 0.22, 2);
  part('head', 'neck', [0, 30, 27], [-10, 22, headPlug.from - 2], [10, 44, 42], ({ point, loft }) => {
    headPlug.draw(loft, pal.creamWhite);
    const isOralCat = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    __w13aLoft(point, profile, 27, 39, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(28.6 - (z - 29) * 0.06);
      if (z === 36 && Math.abs(x) <= 2) {
        if (x === 0) {
          if (y < lipZ + 2) return null;
          if (y === lipZ + 2) return pal.oralPalateHex;
        } else if (Math.abs(x) === 1) {
          if (y < lipZ + 1) return null;
          if (y === lipZ + 1) return pal.oralPalateHex;
        } else {
          if (y < lipZ) return null;
          if (y === lipZ) return pal.creamWhite(x, y, z);
        }
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralCat(c) && (Math.abs(u) >= 0.55 || z >= 37)) return calicoSkin(x, y, z, v);
      return c;
    });
    point(0, 30, 36, pal.oralPalateHex);
    // Pointed feline ears: left ear charcoal-black, right ear ginger-orange, both with pink inner lining
    for (const s of [-1, 1]) {
      const earOuter = s < 0 ? pal.charcoalBlack : pal.gingerOrange;
      __w13aSweep(point, [[s * 3.6, 34.0, 29.0, 2.3], [s * 5.2, 38.2, 28.8, 1.8], [s * 5.6, 41.2, 28.6, 1.1]], earOuter);
      box(point, s * 4, 35, 30, s * 5, 38, 30, pal.pinkEar);
      // Option B in-place eye socket: clear old pocket & carve 1-voxel dark backing
      for (const _es of [-1, 1]) {
        for (let _ox = 0; _ox <= 1; _ox++) {
          for (let _oy = 0; _oy <= 1; _oy++) {
            for (let _oz = 0; _oz <= 1; _oz++) {
              if (typeof clear === 'function') clear(_es * (3 + _ox), 30 + _oy, 35 + _oz);
            }
          }
        }
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = -1; _oz <= 1; _oz++) {
            point(_es * (3 - 1), 30 + _oy, 35 + _oz, 0x0e0f12, 1);
          }
        }
      }
      // Orbital eyelid rim ('eyelid_skin', flush within skull contour) & recessed emerald feline eyes ('eye_cornea')
      for (let z = 34; z <= 36; z++) {
        for (let dx = 3; dx <= 4; dx++) {
          const browCol = s < 0 ? pal.charcoalBlack(s * dx, 32, z) : pal.gingerOrange(s * dx, 32, z);
          point(s * dx, 32, z, browCol, 'eyelid_skin');
          point(s * dx, 29, z, pal.creamWhite(s * dx, 29, z), 'eyelid_skin');
        }
      }
      for (let z = 35; z <= 36; z++) {
        for (let y = 30; y <= 31; y++) {
          for (let dx = 3; dx <= 4; dx++) {
            const isSlit = dx === 3 && z === 36;
            point(s * dx, y, z, isSlit ? pal.eyeSlit(s * dx, y, z) : pal.emeraldEye(s * dx, y, z), 'eye_cornea');
          }
        }
      }
      // Soft cream whisker pads
      __w13aSweep(point, [[s * 2.2, 27.8, 36.8, 1.4], [s * 3.4, 27.6, 36.2, 1.2]], pal.creamWhite);
    }
    // Crisp pink cat nose
    box(point, -1, 28, 39, 1, 29, 40, pal.pinkNose);
  });

  // 5. Articulated Jaw (recessed inner tongue trough + sealed cream chin)
  part('jaw', 'head', jawHinge, [-5, 22, 28], [5, 30, 40], ({ point, loft }) => {
    const isOralCatJaw = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
    __w13aLoft(point, profile, 29, 39, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(28.6 - (z - 29) * 0.06);
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 37)) return pal.creamWhite(x, y, z);
      if (z >= 35 && z <= 36 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return pal.oralTongueHex;
          return pal.creamWhite(x, y, z);
        }
        return pal.creamWhite(x, y, z);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralCatJaw(c) && (Math.abs(u) >= 0.55 || z >= 37)) return pal.creamWhite(x, y, z);
      return c;
    });
    for (let z = 35; z <= 36; z++) {
      const lipZ = Math.round(28.6 - (z - 29) * 0.06);
      for (let x = -1; x <= 1; x++) {
        point(x, lipZ - 3, z, pal.oralTongueHex);
        point(x, lipZ - 4, z, pal.creamWhite(x, lipZ - 4, z));
      }
      for (const s of [-2, 2]) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          point(s, y, z, pal.creamWhite(s, y, z));
        }
      }
    }
    // Solid front cream chin wall at z=37..38 hiding internal tongue trough when jaw is closed
    for (let z = 37; z <= 38; z++) {
      const lipZ = Math.round(28.6 - (z - 29) * 0.06);
      const hw = z === 37 ? 2 : 1;
      for (let x = -hw; x <= hw; x++) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          point(x, y, z, pal.creamWhite(x, y, z));
        }
      }
    }
    box(point, -2, 24, 30, 2, 24, 37, pal.creamWhite);
  });

  // 6. Expressive S-Curved 4-Segment Calico Tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  part('tail_0', 'pelvis', [0, 20, -21], [-5, 16, -30], [5, 29, -18], ({ point, rod }) => {
    __w13aSweep(point, [[0, 20.5, -20.5, 2.6], [0, 23.8, -24.5, 2.3], [0, 26.8, -28.0, 2.1]], pal.charcoalBlack);
  });
  part('tail_1', 'tail_0', [0, 27, -28], [-5, 24, -35], [5, 37, -25], ({ point, rod }) => {
    __w13aSweep(point, [[0, 26.8, -27.5, 2.1], [0, 30.8, -30.5, 2.0], [0, 34.6, -32.2, 1.9]], pal.gingerOrange);
  });
  part('tail_2', 'tail_1', [0, 35, -32], [-5, 32, -37], [5, 44, -27], ({ point, rod }) => {
    __w13aSweep(point, [[0, 34.6, -31.8, 1.9], [0, 38.4, -31.6, 1.8], [0, 41.6, -29.8, 1.7]], pal.charcoalBlack);
  });
  part('tail_3', 'tail_2', [0, 42, -30], [-4, 39, -33], [4, 48, -23], ({ point, rod }) => {
    __w13aSweep(point, [[0, 41.6, -29.6, 1.7], [0, 44.0, -27.2, 1.5], [0, 44.8, -24.8, 1.3]], pal.creamWhite);
  });

  // 7. Agile Feline Legs (even-Y lower pivots at y = 8, lo[1] = 0, solid white paws at y = 0..1)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const upperFrontColor = s < 0 ? pal.creamWhite : pal.gingerOrange;
    const upperBackColor = s < 0 ? pal.gingerOrange : pal.charcoalBlack;

    // Front leg
    part(`leg_F${side}_upper`, 'torso', [s * 5, 18, 12], [s * 5 - 4, 7, 8], [s * 5 + 4, 23, 17], ({ point, rod }) => {
      __w13aSweep(point, [[s * 5.0, 20.5, 12.0, 2.6], [s * 5.0, 14.5, 12.4, 2.2], [s * 5.0, 8.2, 12.8, 1.9]], upperFrontColor);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 5, 8, 13], [s * 5 - 4, 0, 9], [s * 5 + 4, 10, 19], ({ point}) => {
      __w13aSweep(point, [[s * 5.0, 8.4, 12.8, 1.9], [s * 5.0, 3.0, 13.4, 1.8]], pal.creamWhite);
      // Grounded white sock paw flush at y = 0..1
      box(point, s * 5 - 2, 0, 12, s * 5 + 2, 1, 17, pal.creamWhite);
      box(point, s * 5 - 1, 0, 13, s * 5 + 1, 0, 16, pal.pawPink);
    });

    // Hind leg
    part(`leg_B${side}_upper`, 'pelvis', [s * 5, 18, -13], [s * 5 - 4, 7, -18], [s * 5 + 4, 23, -8], ({ point, rod }) => {
      __w13aSweep(point, [[s * 5.0, 20.5, -13.0, 2.9], [s * 5.0, 14.0, -14.6, 2.3], [s * 5.0, 8.2, -13.4, 2.0]], upperBackColor);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 5, 8, -13], [s * 5 - 4, 0, -17], [s * 5 + 4, 10, -7], ({ point}) => {
      __w13aSweep(point, [[s * 5.0, 8.4, -13.4, 1.9], [s * 5.0, 3.0, -12.4, 1.8]], pal.creamWhite);
      // Grounded white sock hind paw flush at y = 0..1
      box(point, s * 5 - 2, 0, -14, s * 5 + 2, 1, -9, pal.creamWhite);
      box(point, s * 5 - 1, 0, -13, s * 5 + 1, 0, -10, pal.pawPink);
    });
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
  name: '三花捕鼠猫',
  nameEn: 'Calico Mouser Cat',
  lore: '披着白底橘黑三花斑纹的敏捷捕鼠灵猫，颈系绯红小铃铛，昼伏暖炉旁打盹、夜巡粮仓绝无失手。',
  category: 'pet',
  baseClass: 'TameablePetArchetypeBase',
  sculptArchetype: 'pet_calico_mouser_cat',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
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
