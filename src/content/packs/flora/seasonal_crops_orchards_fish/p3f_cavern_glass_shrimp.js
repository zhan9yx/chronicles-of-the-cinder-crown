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
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0058,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#74f0ff",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "cephalothorax",
    "bounds": {
      "min": [
        -0.0348,
        0.0464,
        0.0812
      ],
      "max": [
        -0.029,
        0.058,
        0.0986
      ]
    },
    "center": [
      -0.0319,
      0.0522,
      0.0899
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0058,
    "pupilShape": "Compound",
    "irisHex": "#74f0ff",
    "eyelidHex": "#8cc8e6",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#74f0ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "cephalothorax",
    "bounds": {
      "min": [
        0.0348,
        0.0464,
        0.0812
      ],
      "max": [
        0.0406,
        0.058,
        0.0986
      ]
    },
    "center": [
      0.0377,
      0.0522,
      0.0899
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0058,
    "pupilShape": "Compound",
    "irisHex": "#74f0ff",
    "eyelidHex": "#8cc8e6",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#74f0ff",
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


export const ASSET_ID = 'c7_life_cavern_glass_shrimp';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0058;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'swim',
  'dive',
  'surface',
  'bank',
  'backstep',
  'hit_flinch',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.35,
  moodTint: Object.freeze([0.62, 0.96, 1.0]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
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
    draw({ point, clear, rod, loft, g });
  });
}

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'cephalothorax', bounds: { min: [-0.0348, 0.0464, 0.0812], max: [-0.029, 0.058, 0.0986] }, center: [-0.0319, 0.0522, 0.0899], facing: [-1, 0, 0], voxelSize: 0.0058, pupilShape: 'Compound', irisHex: '#10141c', eyelidHex: '#8cc8e6', nocturnal: true },
  { side: 'R', bone: 'cephalothorax', bounds: { min: [0.0348, 0.0464, 0.0812], max: [0.0406, 0.058, 0.0986] }, center: [0.0377, 0.0522, 0.0899], facing: [1, 0, 0], voxelSize: 0.0058, pupilShape: 'Compound', irisHex: '#10141c', eyelidHex: '#8cc8e6', nocturnal: true },
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  strideHz: 1.45,
  breathHz: 0.48,
  breath: 0.003,
  sway: 0.08,
  lateral: 0.036,
  counter: 0.045,
  tailLag: 0.82,
  curiosity: 0.20,
  windup: 0.22,
  strike: 0.14,
  recovery: 0.38,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze({
  carapaceShell: Object.freeze({
    channel: 'glass',
    colorHex: 0xc8f0ff,
    roughness: 0.16,
    opacity: 0.72,
  }),
  gutLine: Object.freeze({
    channel: 'emissive_rune',
    colorHex: 0x56c8ff,
    emissiveHex: 0x2898e8,
    emissiveIntensity: 1.35,
  }),
  springCore: Object.freeze({
    channel: 'emissive_rune',
    colorHex: 0x9ef4ff,
    emissiveHex: 0x46d8ff,
    emissiveIntensity: 1.85,
  }),
  tailFan: Object.freeze({
    channel: 'glass',
    colorHex: 0xb6e8ff,
    roughness: 0.14,
    opacity: 0.68,
  }),
});

function makePalette() {
  return {
    crystalIce: paint('glaze', 0xc8f0ff),
    crystalFrost: paint('glaze', 0xe2f7ff),
    crystalRim: paint('glaze', 0x9cd8f4),
    gutBlue: paint('glaze', 0x56c8ff),
    springCoreGlow: paint('glaze', 0x9ef4ff),
    legTranslucent: paint('glaze', 0xd6f2fc),
    eyeBlack: paint('glaze', 0x10141c),
    eyeGlint: paint('glaze', 0xe8fbff),
    oralGumHex: 0x7ec8e8,
    oralPalateHex: 0x5eaed4,
    oralTongueHex: 0x9ee0f8,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Arched translucent shrimp pleon tapering posteriorly to fan tail and anteriorly to rostrum
  return axialProfile([
    [-34, 10.5, 2.2, 2.0],
    [-26, 14.0, 3.6, 3.6],
    [-16, 17.6, 4.8, 4.8],
    [-6, 19.6, 5.6, 5.4],
    [4, 18.8, 6.2, 5.8],
    [14, 17.6, 6.4, 6.0],
    [22, 16.8, 5.4, 5.2],
    [28, 16.4, 3.8, 3.8],
    [33, 16.2, 2.6, 2.6],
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
    cephalothorax: jointLimits('cephalothorax', false, { rx: [-0.36, 0.36], ry: [-0.36, 0.36], rz: [-0.28, 0.28] }),
    jaw: jointLimits('jaw', false, { rx: [-0.08, 0.42], ry: [-0.14, 0.14], rz: [-0.08, 0.08] }),
    antenna_L: jointLimits('antenna_L', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.35, 0.35] }),
    antenna_R: jointLimits('antenna_R', false, { rx: [-0.45, 0.45], ry: [-0.55, 0.55], rz: [-0.35, 0.35] }),
    spine_01: jointLimits('spine_01', false, { rx: [-0.55, 0.65], ry: [-0.42, 0.42], rz: [-0.24, 0.24] }),
    spine_02: jointLimits('spine_02', false, { rx: [-0.60, 0.72], ry: [-0.44, 0.44], rz: [-0.24, 0.24] }),
    spine_03: jointLimits('spine_03', false, { rx: [-0.62, 0.75], ry: [-0.46, 0.46], rz: [-0.26, 0.26] }),
    tail_01: jointLimits('tail_01', false, { rx: [-0.68, 0.80], ry: [-0.50, 0.50], rz: [-0.28, 0.28] }),
    tail_02: jointLimits('tail_02', false, { rx: [-0.72, 0.85], ry: [-0.54, 0.54], rz: [-0.30, 0.30] }),
    leg_FL: jointLimits('leg_FL', false, { rx: [-0.55, 0.55], ry: [-0.28, 0.28], rz: [-0.28, 0.28] }),
    leg_FR: jointLimits('leg_FR', false, { rx: [-0.55, 0.55], ry: [-0.28, 0.28], rz: [-0.28, 0.28] }),
    leg_ML: jointLimits('leg_ML', false, { rx: [-0.55, 0.55], ry: [-0.28, 0.28], rz: [-0.28, 0.28] }),
    leg_MR: jointLimits('leg_MR', false, { rx: [-0.55, 0.55], ry: [-0.28, 0.28], rz: [-0.28, 0.28] }),
    leg_BL: jointLimits('leg_BL', false, { rx: [-0.55, 0.55], ry: [-0.28, 0.28], rz: [-0.28, 0.28] }),
    leg_BR: jointLimits('leg_BR', false, { rx: [-0.55, 0.55], ry: [-0.28, 0.28], rz: [-0.28, 0.28] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'gel',
    contacts: [
      { id: 'base', chain: ['cephalothorax'], at: [0, -11 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'spring_core', bone: 'cephalothorax', at: [0, 1 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'rostrum_tip', bone: 'cephalothorax', at: [0, 2 * vs, 24 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'tail_fan_tip', bone: 'tail_02', at: [0, -2 * vs, -12 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyShrimpMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Continuous 5-segment shrimp abdomen & fan-tail articulation
  const chain = ['spine_01', 'spine_02', 'spine_03', 'tail_01', 'tail_02'];
  for (let i = 0; i < chain.length; i++) {
    const j = n[chain[i]];
    if (!j) continue;
    const ph = t * 4.2 - i * 0.62;
    if (a === 'backstep' || a === 'hit_flinch') {
      // Rapid caridoid escape tail-flick curling forward
      const flick = Math.max(0, Math.sin(t * 7.8));
      j.rotation.x += (0.28 + i * 0.06) * flick;
    } else if (a === 'swim') {
      j.rotation.x += 0.14 * Math.sin(ph * 1.25);
      j.rotation.y += 0.12 * Math.cos(ph);
    } else if (a === 'dive') {
      j.rotation.x -= 0.08 + 0.10 * Math.sin(ph);
    } else if (a === 'surface') {
      j.rotation.x += 0.10 + 0.10 * Math.sin(ph);
    } else if (a === 'bank') {
      j.rotation.y += 0.22 + 0.10 * Math.sin(ph);
      j.rotation.z += 0.12;
    } else if (a === 'death') {
      j.rotation.x += 0.22;
      j.rotation.z += 0.18;
    } else {
      // Gentle hovering water-current undulation
      j.rotation.x += 0.08 * Math.sin(ph * 0.8);
      j.rotation.y += 0.08 * Math.cos(ph * 0.7);
    }
  }

  // Long sweeping crystal antennae drifting in spring current
  const antWave = Math.sin(t * 2.4);
  if (n.antenna_L) {
    n.antenna_L.rotation.y += 0.18 * antWave;
    n.antenna_L.rotation.x += 0.10 * Math.cos(t * 1.9);
  }
  if (n.antenna_R) {
    n.antenna_R.rotation.y -= 0.18 * antWave;
    n.antenna_R.rotation.x += 0.10 * Math.cos(t * 1.9 + 0.6);
  }

  // Rhythmic paddling of fine pereiopod walking legs
  const legs = ['leg_FL', 'leg_FR', 'leg_ML', 'leg_MR', 'leg_BL', 'leg_BR'];
  const paddleFreq = a === 'swim' ? 7.5 : 3.2;
  for (let i = 0; i < legs.length; i++) {
    const leg = n[legs[i]];
    if (!leg) continue;
    leg.rotation.x += 0.18 * Math.sin(t * paddleFreq + i * 0.85);
  }

  // Subtle maxilliped mouthpart foraging motion
  if (n.jaw) {
    n.jaw.rotation.x += 0.08 + 0.08 * Math.abs(Math.sin(t * 5.2));
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Translucent crystal shrimp carapace with visible internal pale-blue gut line & frosty segment rims
  const shrimpShell = (x, y, z, v) => {
    // Internal pale-blue gut line visible along dorsal-central axis
    if (Math.abs(x) <= 1.2 && v > 0.35 && z >= -30 && z <= 14) {
      return pal.gutBlue(x, y, z);
    }
    // Faint glowing cold-spring crystal core inside cephalothorax
    if (Math.abs(x) <= 2.4 && z >= 6 && z <= 15 && y >= 15.5 && y <= 20.5) {
      return pal.springCoreGlow(x, y, z);
    }
    // Subtle translucent crystal somite segment bands
    if (z <= 4 && Math.abs((z + 36) % 9) <= 1) {
      return pal.crystalRim(x, y, z);
    }
    return v > 0.55 ? pal.crystalFrost(x, y, z) : pal.crystalIce(x, y, z);
  };

  const jawHinge = [0, 15, 21];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 16.6 - (z - 21) * 0.04,
    tip: 33,
    baleen: false,
    skin: shrimpShell,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    ASSET_ID,
    VOXEL_SIZE,
    'serpentine_aquatic',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: { ...mouth.meta, back: 23, tip: 30 },
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyShrimpMotion,
    },
  );

  const _pbrOrigBone = r.bone.bind(r);
const _pbrClassify = (name, r, g, b, maxC, minC, lum) => {
  if (name.includes('antenna')) return 'emissive_rune';
  if (name.includes('leg')) return 'glass';
  return 'glass';
};
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'glass';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if ((_v >>> 24) !== 1) continue;
        const _r = (_v >>> 16) & 255;
        const _g = (_v >>> 8) & 255;
        const _b = _v & 255;
        const _maxC = _r > _g ? (_r > _b ? _r : _b) : (_g > _b ? _g : _b);
        const _minC = _r < _g ? (_r < _b ? _r : _b) : (_g < _b ? _g : _b);
        const _lum = (_r * 299 + _g * 587 + _b * 114) / 1000;
        const _key = _pbrClassify(_nm, _r, _g, _b, _maxC, _minC, _lum);
        if (_key !== _prim) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | (_v & 0x00ffffff);
        }
      }
    }
    return _out;
  });
};
r.bone = _pbrBone;
  const part = sculptor({ bone: r.bone });

  // 1. Cephalothorax (translucent crystal carapace, internal spring core, serrated rostrum, glossy black stalked eyes)
  const cephaloBackPlug = loftSocketPlug(profile, 3, -1, 0.22, 2);
  sculptHeadWithMat(r, 'cephalothorax', 'root', [0, 11, 13], [-10, 10, cephaloBackPlug.from - 2], [10, 27, 41], ({ point, clear, rod, loft }) => {
    loft(profile, 3, 33, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shrimpShell(x, y, z, v, u);
      }
      return col;
    });
    cephaloBackPlug.draw(loft, pal.crystalIce);
    // Serrated translucent crystal rostrum horn projecting forward
    rod([[0, 20.5, 24, 1.4], [0, 21.8, 31, 1.1], [0, 22.8, 38, 0.8]], pal.crystalFrost);
    for (let z = 25; z <= 35; z += 3) {
      point(0, 23, z, pal.crystalRim(0, 23, z));
    }
    // Option B micro-recessed stalked compound eyes with crystal eyelid hood
    for (const s of [-1, 1]) {
      rod([[s * 3.0, 19.2, 24.5, 1.1], [s * 5.0, 20.2, 27.5, 1.1]], pal.crystalRim);
      for (let ey = 19; ey <= 22; ey++) {
        for (let ez = 27; ez <= 30; ez++) {
          clear(s * 8, ey, ez);
          clear(s * 7, ey, ez);
          point(s * 5, ey, ez, 0x0a0d14);
        }
      }
      for (let ez = 27; ez <= 30; ez++) {
        point(s * 7, 23, ez, 0xa8dcf5);
        point(s * 6, 23, ez, 0xa8dcf5);
        point(s * 7, 21, ez, 0x8cc8e6, 'eyelid_skin');
        point(s * 7, 22, ez, 0x8cc8e6, 'eyelid_skin');
        point(s * 6, 21, ez, 0x8cc8e6, 'eyelid_skin');
        point(s * 6, 22, ez, 0x8cc8e6, 'eyelid_skin');
      }
      for (let ey = 19; ey <= 20; ey++) {
        for (let ez = 27; ez <= 29; ez++) {
          const isGlint = ey === 20 && ez === 29;
          const col = isGlint ? 0xe8fbff : 0x10141c;
          point(s * 6, ey, ez, col, 'eye_cornea');
        }
      }
    }
    // Interior-only sealed throat bulkhead at z = 21 wrapped in crystal shell
    for (let x = -2; x <= 2; x++) {
      for (let y = 13; y <= 17; y++) point(x, y, 21, mouth.meta.throat);
      point(x, 12, 21, pal.crystalIce(x, 12, 21));
    }
    for (let y = 13; y <= 17; y++) {
      for (const sx of [-3, 3]) point(sx, y, 21, pal.crystalIce(sx, y, 21));
    }
    // Interior-only vaulted palate cavity (z = 25..27) strictly at x = 0 beneath crystal carapace
    for (let z = 25; z <= 27; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 18 : 16;
        for (let y = 10; y < roofY; y++) clear(x, y, z);
        if (ax === 0) {
          point(0, roofY, z, pal.oralPalateHex);
          point(0, roofY + 1, z, pal.crystalFrost(0, roofY + 1, z));
        } else {
          for (let y = roofY; y <= 18; y++) point(x, y, z, pal.crystalIce(x, y, z));
        }
      }
    }
    point(0, 18, 28, pal.crystalIce(0, 18, 28));
    for (let z = 25; z <= 30; z++) clear(0, 15, z);
  });

  // 2. Articulated Mouthparts / Maxillipeds (OralSculpt lower jaw)
  part('jaw', 'cephalothorax', jawHinge, [-5, 10, 21], [5, 19, 34], ({ point, rod, loft }) => {
    const troughAt = (x) => (Math.abs(x) <= 1 ? 12 : 14);
    const safePt = (x, y, z, col) => {
      if (z >= 25 && z <= 27 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      point(x, y, z, col);
    };
    for (let z = 21; z <= 23; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 14; y <= 16; y++) point(x, y, z, pal.crystalIce(x, y, z));
      }
    }
    loft(profile, 21, 33, (x, y, z, v, u, depth) => {
      if (z >= 25 && z <= 27 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shrimpShell(x, y, z, v, u);
      }
      return col;
    });
    // Fine translucent maxilliped feelers below mouth
    box(safePt, -2, 11, 22, 2, 13, 30, pal.legTranslucent);
    for (const s of [-1, 1]) {
      rod([[s * 2.0, 12.5, 26, 0.8], [s * 2.6, 11.2, 31, 0.8]], pal.crystalFrost);
    }
    for (let z = 25; z <= 27; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        point(x, 10, z, pal.legTranslucent(x, 10, z));
        point(x, 11, z, pal.legTranslucent(x, 11, z));
        if (ax === 0) {
          point(0, 12, z, pal.oralTongueHex);
        } else {
          for (let y = 12; y <= troughAt(x); y++) point(x, y, z, pal.crystalIce(x, y, z));
        }
      }
    }
    point(0, 12, 28, pal.legTranslucent(0, 12, 28));
  });

  // 3. Long Sweeping Translucent Antennae (antenna_L, antenna_R)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`antenna_${side}`, 'cephalothorax', [s * 3, 18, 28], [s * 2 - 14, 14, -18], [s * 2 + 14, 32, 36], ({ rod }) => {
      rod(
        [
          [s * 3.0, 18.2, 28.0, 1.1],
          [s * 6.5, 21.5, 33.0, 0.95],
          [s * 10.5, 25.0, 22.0, 0.9],
          [s * 12.2, 26.8, 4.0, 0.85],
          [s * 11.0, 26.0, -14.0, 0.8],
        ],
        pal.crystalFrost,
      );
    });
  }

  // 4. Continuous 5-Segment Arched Abdomen & Tail Fan Chain (spine_01 -> spine_02 -> spine_03 -> tail_01 -> tail_02)
  const s1FrontPlug = loftSocketPlug(profile, 3, 1, 0.22, 2);
  const s1BackPlug = loftSocketPlug(profile, -6, -1, 0.22, 2);
  part('spine_01', 'cephalothorax', [0, 19, 2], [-8, 11, s1BackPlug.from - 2], [8, 27, s1FrontPlug.to + 2], ({ rod, loft }) => {
    loft(profile, -6, 3, shrimpShell);
    s1FrontPlug.draw(loft, pal.crystalIce);
    s1BackPlug.draw(loft, pal.crystalIce);
    // Tiny ventral pleopod swimmerets
    for (const s of [-1, 1]) {
      rod([[s * 2.6, 14.0, -2, 0.9], [s * 3.0, 11.0, -4, 0.8]], pal.legTranslucent);
    }
  });

  const s2FrontPlug = loftSocketPlug(profile, -6, 1, 0.22, 2);
  const s2BackPlug = loftSocketPlug(profile, -16, -1, 0.22, 2);
  part('spine_02', 'spine_01', [0, 19, -7], [-7, 10, s2BackPlug.from - 2], [7, 27, s2FrontPlug.to + 2], ({ rod, loft }) => {
    loft(profile, -16, -6, shrimpShell);
    s2FrontPlug.draw(loft, pal.crystalIce);
    s2BackPlug.draw(loft, pal.crystalIce);
    for (const s of [-1, 1]) {
      rod([[s * 2.4, 13.4, -11, 0.9], [s * 2.8, 10.4, -13, 0.8]], pal.legTranslucent);
    }
  });

  const s3FrontPlug = loftSocketPlug(profile, -16, 1, 0.22, 2);
  const s3BackPlug = loftSocketPlug(profile, -25, -1, 0.22, 2);
  part('spine_03', 'spine_02', [0, 17, -17], [-6, 8, s3BackPlug.from - 2], [6, 24, s3FrontPlug.to + 2], ({ rod, loft }) => {
    loft(profile, -25, -16, shrimpShell);
    s3FrontPlug.draw(loft, pal.crystalIce);
    s3BackPlug.draw(loft, pal.crystalIce);
    for (const s of [-1, 1]) {
      rod([[s * 2.0, 11.4, -20, 0.85], [s * 2.4, 8.8, -22, 0.8]], pal.legTranslucent);
    }
  });

  const t1FrontPlug = loftSocketPlug(profile, -25, 1, 0.22, 2);
  part('tail_01', 'spine_03', [0, 14, -26], [-5, 6, -36], [5, 20, t1FrontPlug.to + 2], ({ loft }) => {
    loft(profile, -34, -25, shrimpShell);
    t1FrontPlug.draw(loft, pal.crystalIce);
  });

  // Fan-shaped translucent crystal uropods & central telson
  part('tail_02', 'tail_01', [0, 10, -34], [-11, 5, -47], [11, 15, -32], ({ rod }) => {
    // Central telson spine
    rod([[0, 10.6, -33.5, 1.8], [0, 9.4, -39.5, 1.4], [0, 8.6, -44.5, 1.0]], pal.crystalRim);
    // Broad splayed translucent fan uropod blades
    for (const s of [-1, 1]) {
      rod([[s * 1.4, 10.4, -34.0, 1.7], [s * 4.8, 9.2, -39.5, 1.5], [s * 8.2, 8.4, -44.2, 1.2]], pal.crystalIce);
      rod([[s * 1.0, 10.4, -34.5, 1.6], [s * 2.8, 9.2, -40.5, 1.4], [s * 4.5, 8.4, -45.2, 1.1]], pal.crystalFrost);
    }
  });

  // 5. Six Fine Articulated Walking Legs / Pereiopods (even-Y pivots at y = 6, lo[1] = 0, foot tips flush at y = 0..1)
  const legPairs = [
    { key: 'F', zHip: 20, zFoot: 23, xSpread: 6 },
    { key: 'M', zHip: 13, zFoot: 14, xSpread: 7 },
    { key: 'B', zHip: 6, zFoot: 5, xSpread: 6 },
  ];
  for (const lp of legPairs) {
    for (const side of ['L', 'R']) {
      const s = side === 'L' ? -1 : 1;
      const fx = s * lp.xSpread;
      part(
        `leg_${lp.key}${side}`,
        'cephalothorax',
        [s * 4, 12, lp.zHip],
        [Math.min(s * 4, fx) - 3, 0, Math.min(lp.zHip, lp.zFoot) - 3],
        [Math.max(s * 4, fx) + 3, 15, Math.max(lp.zHip, lp.zFoot) + 3],
        ({ point, rod }) => {
          rod(
            [
              [s * 4.2, 12.6, lp.zHip, 1.2],
              [fx, 7.0, lp.zFoot, 1.1],
              [fx, 2.0, lp.zFoot, 1.05],
            ],
            pal.legTranslucent,
          );
          // Delicate translucent foot pad flush at y = 0..1 (survives LOD1 step = 2)
          box(point, fx - 1, 0, lp.zFoot - 1, fx + 1, 1, lp.zFoot + 1, pal.crystalFrost);
        },
      );
    }
  }

  const out = r.complete();
  const applyMat = (node, key) => {
    if (!node || !Array.isArray(node.buffers)) return;
    for (const buf of node.buffers) {
      if (buf.materialKey === 'eye_cornea' || buf.materialKey === 'eyelid_skin') continue;
      buf.materialKey = key;
    }
  };
  for (const boneName of ['cephalothorax', 'spine_01', 'spine_02', 'spine_03', 'tail_01', 'tail_02']) {
    applyMat(out.joints?.[boneName], 'glass');
  }
  for (const boneName of ['antenna_L', 'antenna_R']) {
    applyMat(out.joints?.[boneName], 'emissive_rune');
  }
  out.specialMaterialChannels = SPECIAL_MATERIAL_CHANNELS;
  return out;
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
  name: '岩穴透明虾',
  nameEn: 'Crystal-Clear Cavern Spring Shrimp',
  lore: '地下冷泉钙华池中成群游动的冰晶透明小虾，体内淡蓝肠线与微弱冷泉晶核隐约可见，长触须轻摆、弹尾灵动。',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  sculptArchetype: 'aquatic_shrimp',
  rigCategory: 'serpentine_aquatic',
  sizeTier: 'tiny_critter',
  habitatMedium: 'aquatic',
  dietType: 'omnivore',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionFit: MOTION_FIT,
  motionProfile: MOTION_PROFILE,
  specialMaterialChannels: SPECIAL_MATERIAL_CHANNELS,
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
