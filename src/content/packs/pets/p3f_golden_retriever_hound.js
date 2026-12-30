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
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.18,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.18, dorsalKeel: 0.07, ventralKeel: 0.06,
      flankFlat: 0.16, pearBias: 0.08, croupGroove: 0.04,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.16, 0.27, 9),
  });
}
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f2b434",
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
        -0.072,
        0,
        0.096
      ],
      "max": [
        -0.048,
        0.024,
        0.132
      ]
    },
    "center": [
      -0.06,
      0.012,
      0.114
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b434",
    "eyelidHex": "#d9b37c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.06,
        0,
        0.096
      ],
      "max": [
        0.084,
        0.024,
        0.132
      ]
    },
    "center": [
      0.072,
      0.012,
      0.114
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.012,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b434",
    "eyelidHex": "#d9b37c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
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


export const ASSET_ID = 'c2_pet_golden_retriever_hound';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.012;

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
      min: Object.freeze([-0.072, -0.012, 0.084]),
      max: Object.freeze([-0.036, 0.048, 0.144]),
    }),
    center: Object.freeze([-0.06, 0.012, 0.114]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'VerticalSlit',
    irisHex: 0x382418,
    eyelidHex: 0xd9b37c,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.048, -0.012, 0.084]),
      max: Object.freeze([0.084, 0.048, 0.144]),
    }),
    center: Object.freeze([0.072, 0.012, 0.114]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'VerticalSlit',
    irisHex: 0x382418,
    eyelidHex: 0xd9b37c,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['pack_howl', 'play_bow', 'paw_lick_groom', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'canid',
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.50,
  breathHz: 0.42,
  breath: 0.016,
  sway: 0.056,
  lateral: 0.028,
  counter: 0.048,
  tailLag: 0.65,
  curiosity: 0.25,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.44,
});

function makePalette() {
  return {
    honeyGold: paint('fur', 0xd89c46),
    amberGold: paint('fur', 0xc2802e),
    creamFeather: paint('fur', 0xf2dfb8),
    velvetEar: paint('fur', 0xb87428),
    darkEye: paint('glaze', 0x241812),
    noseBlack: paint('fur', 0x1e1816),
    leatherCollar: paint('fur', 0x442a1a),
    cobaltScarf: paint('silk', 0x2856a8),
    cobaltShadow: paint('silk', 0x1c3d7a),
    brassTag: paint('metal', 0xe6ba4c),
    pawPad: paint('fur', 0x362c28),
    oralGumHex: 0x9c525c,
    oralPalateHex: 0x7a3c44,
    oralTongueHex: 0xc26c78,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Athletic medium-large retriever torso, deep chest, strong neck, friendly broad skull & muzzle
  return axialProfile([
    [-28, 30.0, 6.2, 6.2],
    [-19, 34.0, 9.0, 8.8],
    [-6, 33.4, 8.2, 8.2],
    [10, 34.4, 9.4, 9.4],
    [20, 36.8, 8.2, 8.4],
    [26, 43.2, 7.0, 7.0],
    [32, 48.0, 7.4, 7.2],
    [38, 47.6, 7.4, 6.8],
    [43, 45.2, 5.2, 5.0],
    [48, 44.2, 3.8, 3.8],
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
    neck: jointLimits('neck', false, { rx: [-0.52, 0.96], ry: [-0.58, 0.58], rz: [-0.28, 0.28] }),
    head: jointLimits('head', false, { rx: [-0.48, 0.72], ry: [-0.58, 0.58], rz: [-0.26, 0.26] }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.38], ry: [-0.06, 0.06], rz: [-0.04, 0.04] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.35, 0.35], ry: [-0.25, 0.25], rz: [-0.42, 0.42] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.35, 0.35], ry: [-0.25, 0.25], rz: [-0.42, 0.42] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.58, 0.68], ry: [-0.72, 0.72], rz: [-0.35, 0.35] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.58, 0.62], ry: [-0.72, 0.72], rz: [-0.35, 0.35] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.58, 0.62], ry: [-0.72, 0.72], rz: [-0.35, 0.35] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.35, 0.92], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.85, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.35, 0.92], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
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
    preset: 'canid',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [0, -14 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [0, -14 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -14 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -14 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'pet_head_pat', bone: 'head', at: [0, 8 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout_tip', bone: 'head', at: [0, -3 * vs, 15 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyRetrieverMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  const key = n.name;

  if (key.startsWith('tail_')) {
    const i = Number(key.slice(5)) || 0;
    const ph = t * 4.2 - i * 0.55;
    if (a === 'sleep') {
      n.rotation.y += 0.24;
      n.rotation.x -= 0.10;
    } else if (a === 'run' || a === 'attack_pounce') {
      n.rotation.y += 0.30 * Math.sin(ph * 1.3);
      n.rotation.x += 0.12 * Math.cos(ph);
    } else {
      n.rotation.y += 0.32 * Math.sin(ph);
      n.rotation.x += 0.06 * Math.cos(ph * 0.8);
    }
  } else if (key === 'ear_L' || key === 'ear_R') {
    const earFlop = (a === 'run' || a === 'walk') ? 0.14 * Math.sin(t * 6.8) : 0.04 * Math.sin(t * 2.2);
    n.rotation.z += (key === 'ear_L' ? -earFlop : earFlop);
  } else if (key === 'jaw' && (a === 'attack_bite' || a === 'attack')) {
    n.rotation.x += 0.30 * Math.max(0, Math.sin(t * 6.5));
  } else if (key === 'neck' && a === 'sleep') {
    n.rotation.x += 0.42;
    n.rotation.y += 0.22;
  } else if (key === 'head' && a === 'sleep') {
    n.rotation.x += 0.18;
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Honey-gold coat with warm amber dorsal gradient and lighter cream chest/ruff/belly
  const retrieverSkin = (x, y, z, v) => {
    if (v < -0.22 || (z >= 10 && z <= 25 && v < 0.15)) return pal.creamFeather(x, y, z);
    if (v > 0.55) return pal.amberGold(x, y, z);
    return pal.honeyGold(x, y, z);
  };

  const jawHinge = [0, 43, 35];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 44.0 - (z - 35) * 0.08,
    tip: 47,
    baleen: false,
    skin: retrieverSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });
  const isOralHex = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    ASSET_ID,
    VOXEL_SIZE,
    'quadruped',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: { ...mouth.meta, back: 36, tip: 47 },
    limits: { leg_FL_lower: { rx: [0, 1.4], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }, leg_FR_lower: { rx: [0, 1.4], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }, leg_BL_lower: { rx: [-1.4, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }, leg_BR_lower: { rx: [-1.4, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] } },
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyRetrieverMotion,
    },
  );
  {
    const _lutOrigBone = r.bone.bind(r);
    const _lutPrimary = (bn) => {
      return 'fur';
    };
    const _lutHex = Object.freeze({
      0xd89c46: 'fur',
      0xc2802e: 'fur',
      0xf2dfb8: 'fur',
      0xb87428: 'fur',
      0x442a1a: 'fur',
      0x1e1816: 'skin_living',
      0x362c28: 'skin_living',
      0x9c525c: 'skin_living',
      0x7a3c44: 'skin_living',
      0xc26c78: 'skin_living',
      0x2856a8: 'silk',
      0x1c3d7a: 'silk',
      0xe6ba4c: 'brass',
    });
    const _lutResolve = (bn, rgb, x, y, z, dims, p) => {
      if (bn === 'neck' && (rgb === 0x2856a8 || rgb === 0x1c3d7a)) return 'silk';
      if (bn === 'neck' && rgb === 0xe6ba4c) return 'brass';
      if (bn.startsWith('leg_') && bn.endsWith('_lower') && rgb === 0x362c28) return 'skin_living';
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

  // 1. Pelvis (muscular retriever hindquarters + cream breeching feathering)
  const pelvisPlug = loftSocketPlug(profile, -4, 1, 0.48, 2);
  part('pelvis', 'root', [0, 32, -17], [-12, 20, -31], [12, 46, pelvisPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -28, -4, retrieverSkin);
    pelvisPlug.draw(loft, pal.honeyGold);
    // Feathered cream-gold breeching along rear haunches
    for (const s of [-1, 1]) {
      __w13aSweep(point, [[s * 6.5, 31, -24, 2.2], [s * 6.2, 25, -26, 1.8]], pal.creamFeather);
    }
  });

  // 2. Torso (athletic ribcage + lush lighter cream chest ruff)
  const torsoBackPlug = loftSocketPlug(profile, -5, -1, 0.56, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 20, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 33, 4], [-13, 20, Math.min(-14, torsoBackPlug.from - 2)], [13, 47, torsoFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -5, 20, retrieverSkin);
    torsoBackPlug.draw(loft, pal.honeyGold);
    __w13aSweep(point, [[0, 33, 4, 7.6], [0, 32, -11, 7.0]], pal.honeyGold);
    torsoFrontPlug.draw(loft, pal.creamFeather);
    // Feathered chest ruff under brisket
    __w13aSweep(point, [[0, 27, 16, 4.6], [0, 25, 19, 3.8], [0, 24, 21, 2.6]], pal.creamFeather);
  });

  // 3. Neck (strong friendly neck + dark-leather collar + cobalt-blue neckerchief + brass tag)
  const neckBackPlug = loftSocketPlug(profile, 20, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 32, 1, 0.22, 2);
  part('neck', 'torso', [0, 37, 21], [-11, 25, neckBackPlug.from - 2], [11, 55, neckFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, 20, 32, retrieverSkin);
    neckBackPlug.draw(loft, pal.creamFeather);
    neckFrontPlug.draw(loft, pal.honeyGold);
    // Dark-leather collar around neck
    for (let x = -8; x <= 8; x++) {
      for (let y = 34; y <= 49; y++) {
        const dx = x / 7.6;
        const dy = (y - 41.8) / 7.2;
        const d = dx * dx + dy * dy;
        if (d >= 0.76 && d <= 1.24) {
          const zBand = Math.round(25.0 + (y - 41.8) * 0.38);
          point(x, y, zBand, pal.leatherCollar(x, y, zBand));
          point(x, y, zBand + 1, pal.leatherCollar(x, y, zBand + 1));
        }
      }
    }
    // Cobalt-blue triangular neckerchief draped across front chest ruff
    for (let dy = 0; dy <= 10; dy++) {
      const halfW = Math.max(1, Math.round(6.5 - dy * 0.58));
      const y = 37 - dy;
      const z = Math.round(24.5 + (10 - dy) * 0.12);
      for (let x = -halfW; x <= halfW; x++) {
        const col = Math.abs(x) === halfW ? pal.cobaltShadow : pal.cobaltScarf;
        point(x, y, z, col(x, y, z));
        point(x, y, z + 1, col(x, y, z + 1));
      }
    }
    // Neckerchief knot at nape
    __w13aSweep(point, [[0, 48, 25, 1.8], [-3, 47, 23, 1.3]], pal.cobaltShadow);
    __w13aSweep(point, [[0, 48, 25, 1.8], [3, 47, 23, 1.3]], pal.cobaltShadow);
    // Brass ID tag hanging from leather collar
    box(point, -1, 33, 26, 1, 35, 28, pal.brassTag);
  });

  // 4. Head (broad friendly retriever cranium, solid upper muzzle seamlessly joined to dark nose)
  const headPlug = loftSocketPlug(profile, 32, -1, 0.22, 2);
  part('head', 'neck', [0, 47, 32], [-11, 37, headPlug.from - 2], [11, 57, 51], ({ point, loft }) => {
    headPlug.draw(loft, pal.honeyGold);
    __w13aLoft(point, profile, 32, 48, (x, y, z, v, u, depth) => {
      if (z >= 38 && z <= 44 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 47 : ax === 1 ? 45 : 44;
        if (y < yRoof) return null;
        if (ax === 0 && y === yRoof) return mouth.meta.palate;
        return retrieverSkin(x, y, z, v);
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralHex(c) ? retrieverSkin(x, y, z, v) : c;
    });
    for (let z = 38; z <= 44; z++) {
      point(0, 47, z, mouth.meta.palate);
      point(0, 48, z, pal.honeyGold(0, 48, z));
      for (const sx of [-1, 1]) point(sx, 45, z, pal.honeyGold(sx, 45, z));
      for (const sx of [-2, 2]) point(sx, 44, z, pal.honeyGold(sx, 44, z));
    }
    // Sealed interior throat bulkhead at z = 35..36 wrapped in exterior retriever coat
    for (let z = 35; z <= 36; z++) {
      for (let y = 41; y <= 45; y++) {
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
        point(-3, y, z, pal.honeyGold(-3, y, z));
        point(3, y, z, pal.honeyGold(3, y, z));
      }
      for (let x = -2; x <= 2; x++) {
        point(x, 40, z, pal.creamFeather(x, 40, z));
        point(x, 46, z, pal.honeyGold(x, 46, z));
      }
    }
    // Solid upper muzzle bridge reinforcing seamless attachment to nose leather across LOD0 & LOD1
    box(point, -2, 47, 42, 2, 48, 48, pal.honeyGold);
    for (const s of [-1, 1]) {
      // Option B in-place eye socket: clear old pocket & carve 1-voxel dark backing
      for (const _es of [-1, 1]) {
        for (let _ox = 0; _ox <= 1; _ox++) {
          for (let _oy = 0; _oy <= 1; _oy++) {
            for (let _oz = 0; _oz <= 1; _oz++) {
              if (typeof clear === 'function') clear(_es * (5 + _ox), 47 + _oy, 40 + _oz);
            }
          }
        }
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = -1; _oz <= 1; _oz++) {
            point(_es * (5 - 1), 47 + _oy, 40 + _oz, 0x0e0f12, 1);
          }
        }
      }
      // Orbital eyelid rim ('eyelid_skin') & warm dark expressive retriever eyes ('eye_cornea')
      for (let z = 39; z <= 43; z++) {
        for (let dx = 4; dx <= 6; dx++) {
          point(s * dx, 49, z, pal.creamFeather(s * dx, 49, z), 'eyelid_skin');
          point(s * dx, 50, z, pal.creamFeather(s * dx, 50, z), 'eyelid_skin');
          point(s * dx, 46, z, pal.honeyGold(s * dx, 46, z), 'eyelid_skin');
        }
      }
      for (let z = 40; z <= 42; z++) {
        for (let y = 47; y <= 48; y++) {
          for (let dx = 5; dx <= 6; dx++) {
            point(s * dx, y, z, pal.darkEye(s * dx, y, z), 'eye_cornea');
          }
        }
      }
      __w13aSweep(point, [[s * 3.8, 50.2, 39.5, 1.8], [s * 5.6, 49.5, 40.5, 1.5]], pal.creamFeather);
    }
    // Dark retriever leather nose seated firmly into upper muzzle tip (z = 47..50 overlaps loft)
    box(point, -2, 44, 47, 2, 46, 50, pal.noseBlack);
  });

  // 5. Soft Drooping Velvety Ears (articulated ear_L & ear_R)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`ear_${side}`, 'head', [s * 7, 50, 35], [s * 7 - 4, 37, 30], [s * 7 + 4, 53, 40], ({ point, rod }) => {
      __w13aSweep(point, 
        [
          [s * 7.0, 50.0, 35.0, 2.5],
          [s * 8.4, 45.2, 35.4, 2.4],
          [s * 8.2, 40.5, 36.2, 2.0],
        ],
        pal.velvetEar,
      );
    });
  }

  // 6. Articulated Jaw (OralSculpt lower jaw + cream chin flush beneath upper muzzle)
  part('jaw', 'head', jawHinge, [-7, 38, 34], [7, 46, 49], ({ point, loft }) => {
    __w13aLoft(point, profile, jawHinge[2], 47, (x, y, z, v, u, depth) => {
      if (z >= 38 && z <= 44 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = ax === 2 ? 42 : 40;
        if (y > troughY) return null;
        if (ax === 0 && y === 40) return mouth.meta.tongue;
        return pal.creamFeather(x, y, z);
      }
      if (y < 44.0 - (z - 35) * 0.08 && (Math.abs(u) >= 0.68 || z >= 46)) return pal.creamFeather(x, y, z);
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralHex(c) ? pal.creamFeather(x, y, z) : c;
    });
    box(point, -2, 38, 36, 2, 39, 46, pal.creamFeather);
    for (let z = 38; z <= 44; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 40; y <= 42; y++) point(sx, y, z, pal.creamFeather(sx, y, z));
      }
      for (const sx of [-1, 1]) point(sx, 40, z, pal.creamFeather(sx, 40, z));
      point(0, 40, z, mouth.meta.tongue);
    }
    for (let z = 45; z <= 46; z++) {
      for (let x = -2; x <= 2; x++) point(x, 40, z, pal.creamFeather(x, 40, z));
    }
  });

  // 7. Feathered 3-Segment Wagging Tail (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 33, -27], [-6, 25, -39], [6, 40, -24], ({ point, rod }) => {
    __w13aSweep(point, [[0, 33.0, -26.5, 3.6], [0, 32.8, -32.0, 3.2], [0, 33.4, -37.5, 2.9]], pal.honeyGold);
    // Lush cream tail feathering underneath
    __w13aSweep(point, [[0, 30.0, -29.0, 2.2], [0, 29.4, -36.5, 2.2]], pal.creamFeather);
  });
  part('tail_1', 'tail_0', [0, 33, -38], [-6, 26, -50], [6, 42, -35], ({ point, rod }) => {
    __w13aSweep(point, [[0, 33.4, -37.0, 2.9], [0, 35.0, -43.0, 2.6], [0, 37.2, -48.5, 2.3]], pal.honeyGold);
    __w13aSweep(point, [[0, 30.6, -39.0, 2.2], [0, 32.8, -47.5, 2.0]], pal.creamFeather);
  });
  part('tail_2', 'tail_1', [0, 37, -49], [-5, 31, -60], [5, 46, -46], ({ point, rod }) => {
    __w13aSweep(point, [[0, 37.2, -48.0, 2.3], [0, 39.8, -53.5, 1.9], [0, 42.2, -57.5, 1.5]], pal.creamFeather);
  });

  // 8. Athletic Feathered Legs (even-Y lower pivots at y = 14, lo[1] = 0, solid paws at y = 0..2)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Front leg
    part(`leg_F${side}_upper`, 'torso', [s * 7, 29, 15], [s * 7 - 5, 13, 9], [s * 7 + 5, 36, 21], ({ point, rod }) => {
      __w13aSweep(point, [[s * 7.0, 32.0, 15.0, 3.6], [s * 7.0, 23.0, 15.4, 3.0], [s * 7.0, 14.4, 15.8, 2.6]], pal.honeyGold);
      // Cream foreleg feathering behind elbow
      __w13aSweep(point, [[s * 7.0, 25.0, 12.6, 1.8], [s * 7.0, 16.5, 13.4, 1.5]], pal.creamFeather);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 7, 14, 16], [s * 7 - 5, 0, 11], [s * 7 + 5, 17, 23], ({ point}) => {
      __w13aSweep(point, [[s * 7.0, 14.6, 15.8, 2.6], [s * 7.0, 7.5, 16.2, 2.3], [s * 7.0, 2.6, 16.8, 2.3]], pal.honeyGold);
      // Grounded retriever paw flush at y = 0..2
      box(point, s * 7 - 3, 0, 14, s * 7 + 3, 2, 21, pal.creamFeather);
      box(point, s * 7 - 2, 0, 15, s * 7 + 2, 0, 20, pal.pawPad);
    });

    // Hind leg
    part(`leg_B${side}_upper`, 'pelvis', [s * 7, 29, -17], [s * 7 - 5, 13, -24], [s * 7 + 5, 36, -11], ({ point, rod }) => {
      __w13aSweep(point, [[s * 7.0, 32.0, -17.0, 4.0], [s * 7.0, 22.5, -19.5, 3.2], [s * 7.0, 14.4, -18.0, 2.7]], pal.honeyGold);
      __w13aSweep(point, [[s * 7.0, 24.0, -21.8, 1.9], [s * 7.0, 16.0, -20.5, 1.5]], pal.creamFeather);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 7, 14, -18], [s * 7 - 5, 0, -23], [s * 7 + 5, 17, -11], ({ point}) => {
      __w13aSweep(point, [[s * 7.0, 14.6, -18.0, 2.6], [s * 7.0, 7.5, -17.2, 2.3], [s * 7.0, 2.6, -16.4, 2.3]], pal.honeyGold);
      // Grounded hind paw flush at y = 0..2
      box(point, s * 7 - 3, 0, -19, s * 7 + 3, 2, -12, pal.creamFeather);
      box(point, s * 7 - 2, 0, -18, s * 7 + 2, 0, -13, pal.pawPad);
    });
  }

  const handle = r.complete();
  handle.groundOffsetY = 0;
  return handle;
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const MOTION_FIT = makeMotionFit();

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '金毛寻回猎犬',
  nameEn: 'Golden Retriever Hunting Hound',
  lore: '河谷猎户与旅商信赖的温顺寻回犬，丰厚金毛在阳光下泛着暖琥珀渐变光泽，嗅觉灵敏，擅长在落叶与碎石下嗅出松露与遗落木匣。',
  category: 'pet',
  baseClass: 'TameablePetArchetypeBase',
  sculptArchetype: 'canine_hound',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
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
