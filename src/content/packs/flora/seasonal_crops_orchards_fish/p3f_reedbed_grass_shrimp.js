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
      eyeGlowHex: "#f2c852",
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
        0.0116,
        0.0812
      ],
      "max": [
        -0.0232,
        0.029,
        0.0928
      ]
    },
    "center": [
      -0.029,
      0.0203,
      0.087
    ],
    "facing": [
      0,
      -1,
      0
    ],
    "voxelSize": 0.0058,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": "#5c9a74",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "cephalothorax",
    "bounds": {
      "min": [
        0.029,
        0.0116,
        0.0812
      ],
      "max": [
        0.0406,
        0.029,
        0.0928
      ]
    },
    "center": [
      0.0348,
      0.0203,
      0.087
    ],
    "facing": [
      0,
      -1,
      0
    ],
    "voxelSize": 0.0058,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": "#5c9a74",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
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


export const ASSET_ID = 'c7_life_reedbed_grass_shrimp';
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
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.06, 0.08, 0.08]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'cephalothorax', bounds: { min: [-0.0406, 0.0116, 0.0812], max: [-0.0232, 0.029, 0.0986] }, center: [-0.0319, 0.0203, 0.0899], facing: [-1, 0, 0], voxelSize: 0.0058, pupilShape: 'Compound', irisHex: '#101414', eyelidHex: '#5c9a74', nocturnal: false },
  { side: 'R', bone: 'cephalothorax', bounds: { min: [0.029, 0.0116, 0.0812], max: [0.0464, 0.029, 0.0986] }, center: [0.0377, 0.0203, 0.0899], facing: [1, 0, 0], voxelSize: 0.0058, pupilShape: 'Compound', irisHex: '#101414', eyelidHex: '#5c9a74', nocturnal: false },
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'coil',
  strideHz: 1.55,
  breathHz: 0.50,
  breath: 0.0025,
  sway: 0.05,
  lateral: 0.016,
  counter: 0.032,
  tailLag: 0.80,
  curiosity: 0.18,
  windup: 0.20,
  strike: 0.13,
  recovery: 0.32,
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze({
  carapaceShell: Object.freeze({
    channel: 'glass',
    colorHex: 0x9ad4b0,
    roughness: 0.18,
    opacity: 0.76,
  }),
  innerTint: Object.freeze({
    channel: 'glass',
    colorHex: 0xc6e288,
    roughness: 0.24,
    opacity: 0.82,
  }),
  tailFan: Object.freeze({
    channel: 'glass',
    colorHex: 0x8cc9a4,
    roughness: 0.16,
    opacity: 0.72,
  }),
});

function makePalette() {
  return {
    jadeShell: paint('scale', 0x9ad4b0),
    jadePale: paint('scale', 0xc2ead0),
    reedStripe: paint('scale', 0x5c9a74),
    mossSpine: paint('scale', 0x467c5c),
    innerAmber: paint('scale', 0xc6e288),
    legJade: paint('scale', 0xb6e0c4),
    tailEdge: paint('scale', 0xd6e8a6),
    eyeBlack: paint('scale', 0x101414),
    eyeGlint: paint('scale', 0xecfff2),
    oralGumHex: 0x7cb896,
    oralPalateHex: 0x5e9878,
    oralTongueHex: 0x9ed4b4,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Lithe freshwater grass shrimp with slightly sharper humped pleon and slender rostrum
  return axialProfile([
    [-35, 10.2, 2.2, 2.0],
    [-27, 13.8, 3.6, 3.6],
    [-17, 18.2, 4.9, 4.9],
    [-7, 20.2, 5.6, 5.5],
    [3, 19.0, 6.2, 5.8],
    [13, 17.8, 6.4, 6.0],
    [21, 16.8, 5.2, 5.0],
    [27, 16.4, 3.8, 3.8],
    [32, 16.2, 2.6, 2.6],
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
    antenna_L: jointLimits('antenna_L', false, { rx: [-0.48, 0.48], ry: [-0.58, 0.58], rz: [-0.36, 0.36] }),
    antenna_R: jointLimits('antenna_R', false, { rx: [-0.48, 0.48], ry: [-0.58, 0.58], rz: [-0.36, 0.36] }),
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
      { id: 'base', chain: ['cephalothorax'], at: [0, -17 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'rostrum_tip', bone: 'cephalothorax', at: [0, 3 * vs, 25 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'tail_fan_tip', bone: 'tail_02', at: [0, -2 * vs, -12 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyGrassShrimpMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Continuous 5-segment shrimp pleon & fan-tail undulation
  const chain = ['spine_01', 'spine_02', 'spine_03', 'tail_01', 'tail_02'];
  for (let i = 0; i < chain.length; i++) {
    const j = n[chain[i]];
    if (!j) continue;
    const ph = t * 4.5 - i * 0.64;
    if (a === 'backstep' || a === 'hit_flinch') {
      const flick = Math.max(0, Math.sin(t * 8.0));
      j.rotation.x += (0.30 + i * 0.06) * flick;
    } else if (a === 'swim') {
      j.rotation.x += 0.15 * Math.sin(ph * 1.25);
      j.rotation.y += 0.12 * Math.cos(ph);
    } else if (a === 'dive') {
      j.rotation.x -= 0.09 + 0.10 * Math.sin(ph);
    } else if (a === 'surface') {
      j.rotation.x += 0.10 + 0.10 * Math.sin(ph);
    } else if (a === 'bank') {
      j.rotation.y += 0.22 + 0.10 * Math.sin(ph);
      j.rotation.z += 0.12;
    } else if (a === 'death') {
      j.rotation.x += 0.24;
      j.rotation.z += 0.18;
    } else {
      j.rotation.x += 0.08 * Math.sin(ph * 0.85);
      j.rotation.y += 0.08 * Math.cos(ph * 0.72);
    }
  }

  // Graceful trailing reed-shrimp antennae sweep
  const antWave = Math.sin(t * 2.6);
  if (n.antenna_L) {
    n.antenna_L.rotation.y += 0.20 * antWave;
    n.antenna_L.rotation.x += 0.11 * Math.cos(t * 2.0);
  }
  if (n.antenna_R) {
    n.antenna_R.rotation.y -= 0.20 * antWave;
    n.antenna_R.rotation.x += 0.11 * Math.cos(t * 2.0 + 0.5);
  }

  // Fine walking legs paddling rhythmically along reed roots
  const legs = ['leg_FL', 'leg_FR', 'leg_ML', 'leg_MR', 'leg_BL', 'leg_BR'];
  const paddleFreq = a === 'swim' ? 7.8 : 3.6;
  for (let i = 0; i < legs.length; i++) {
    const leg = n[legs[i]];
    if (!leg) continue;
    leg.rotation.x += 0.20 * Math.sin(t * paddleFreq + i * 0.85);
  }

  if (n.cephalothorax && n.cephalothorax.position && n.cephalothorax.pivotLocal && n.cephalothorax.position.y < n.cephalothorax.pivotLocal.y - 0.018) {
    n.cephalothorax.position.y = n.cephalothorax.pivotLocal.y - 0.018;
  }

  // Subtle foraging maxilliped movement
  if (n.jaw) {
    n.jaw.rotation.x += 0.09 + 0.08 * Math.abs(Math.sin(t * 5.6));
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Translucent reed-green freshwater shrimp shell with delicate moss dorsal line & pale jade somite bands
  const reedShell = (x, y, z, v) => {
    if (Math.abs(x) <= 1.2 && v > 0.42 && z >= -32 && z <= 13) {
      return pal.mossSpine(x, y, z);
    }
    // Soft translucent chartreuse-amber inner organ tint inside cephalothorax
    if (Math.abs(x) <= 2.4 && z >= 5 && z <= 14 && y >= 15.5 && y <= 20.5) {
      return pal.innerAmber(x, y, z);
    }
    // Delicate translucent jade somite stripes
    if (z <= 3 && Math.abs((z + 36) % 9) <= 1) {
      return pal.reedStripe(x, y, z);
    }
    return v > 0.55 ? pal.jadePale(x, y, z) : pal.jadeShell(x, y, z);
  };

  const jawHinge = [0, 15, 20];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 16.6 - (z - 20) * 0.04,
    tip: 32,
    baleen: false,
    skin: reedShell,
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
      oral: { ...mouth.meta, back: 22, tip: 29 },
      limits,
      motionProfile: MOTION_PROFILE,
      motionFit: MOTION_FIT,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyGrassShrimpMotion,
    },
  );

  const _pbrOrigBone = r.bone.bind(r);
const _pbrClassify = (name, r, g, b, maxC, minC, lum) => {
  if (name.includes('antenna')) return 'scale';
  if (name.includes('jaw') || name.includes('claw') || name.includes('leg')) return 'glass';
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

  // 1. Cephalothorax (thin translucent reed-green carapace, finely serrated rostrum, glossy black stalked eyes)
  const cephaloBackPlug = loftSocketPlug(profile, 2, -1, 0.22, 2);
  partMat(r.bone, 'cephalothorax', 'root', [0, 17, 12], [-10, 10, cephaloBackPlug.from - 2], [10, 27, 42], ({ point, clear, rod, loft }) => {
    loft(profile, 2, 21, reedShell);
    cephaloBackPlug.draw(loft, pal.jadeShell);
    loft(profile, 20, 32, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === pal.oralPalateHex || c === pal.oralGumHex) {
        return reedShell(x, y, z, v);
      }
      return c;
    });
    // Finely serrated upturned grass-shrimp rostrum
    rod([[0, 20.2, 23, 1.4], [0, 21.8, 31, 1.1], [0, 23.4, 39, 0.8]], pal.jadePale);
    for (let z = 24; z <= 37; z += 2) {
      point(0, Math.round(21.4 + (z - 24) * 0.22), z, pal.reedStripe(0, 22, z));
    }
    // Option B micro-recessed stalked compound shrimp eyes with dorsal orbital hood
    for (const s of [-1, 1]) {
      rod([[s * 3.0, 19.2, 23.5, 1.1], [s * 5.6, 20.2, 26.5, 1.1]], pal.reedStripe);
      for (const dx of [5, 6, 7]) {
        for (const y of [19, 20, 21]) {
          for (const z of [26, 27, 28]) {
            clear(s * dx, y, z);
            if (dx === 7 || z === 28) continue;
            const col = z === 27 && y === 21 && dx === 6 ? 0xecfff2 : 0x101414;
            point(s * dx, y, z, col, 'eye_cornea');
          }
        }
        for (const y of [22, 23]) {
          for (const z of [26, 27, 28]) {
            point(s * dx, y, z, 0x5c9a74, 'eyelid_skin');
          }
        }
      }
    }
    // Interior-only sealed throat bulkhead (z = 20) + enclosed vaulted palate cavity (z = 24..26)
    for (let x = -2; x <= 2; x++) {
      for (let y = 13; y <= 17; y++) point(x, y, 20, mouth.meta.throat);
      point(x, 12, 20, pal.legJade(x, 12, 20));
    }
    for (const s of [-1, 1]) {
      for (let y = 13; y <= 17; y++) point(s * 3, y, 20, pal.jadeShell(s * 3, y, 20));
    }
    for (let z = 24; z <= 26; z++) {
      for (let y = 10; y < 18; y++) clear(0, y, z);
      point(0, 18, z, pal.oralPalateHex);
      point(0, 19, z, pal.jadePale(0, 19, z));
      for (const s of [-1, 1]) {
        for (let y = 10; y < 16; y++) clear(s, y, z);
        for (let y = 16; y <= 18; y++) point(s, y, z, pal.jadeShell(s, y, z));
        for (let y = 10; y < 15; y++) clear(s * 2, y, z);
        for (let y = 15; y <= 18; y++) point(s * 2, y, z, pal.jadeShell(s * 2, y, z));
      }
    }
    point(0, 18, 27, pal.jadePale(0, 18, 27));
    for (let z = 27; z <= 33; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 13; y <= 15; y++) clear(x, y, z);
      }
    }
  });

  // 2. Articulated Mouthparts & Maxillipeds (OralSculpt lower jaw)
  part('jaw', 'cephalothorax', jawHinge, [-5, 10, 20], [5, 19, 33], ({ point, rod, loft }) => {
    const troughAt = (x) => (Math.abs(x) === 2 ? 14 : 12);
    const safePt = (x, y, z, col) => {
      if (z >= 24 && z <= 26 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      point(x, y, z, col);
    };
    for (let z = 20; z <= 22; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 14; y <= 16; y++) point(x, y, z, pal.legJade(x, y, z));
      }
    }
    loft(profile, 20, 32, (x, y, z, v, u, depth) => {
      if (z >= 24 && z <= 26 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === pal.oralTongueHex || c === pal.oralGumHex) return reedShell(x, y, z, v);
      return c;
    });
    box(safePt, -2, 11, 21, 2, 13, 29, pal.legJade);
    for (const s of [-1, 1]) {
      rod([[s * 2.0, 12.5, 25, 0.8], [s * 2.6, 11.2, 30, 0.8]], pal.jadePale);
    }
    for (let z = 24; z <= 26; z++) {
      point(0, 11, z, pal.legJade(0, 11, z));
      point(0, 12, z, pal.oralTongueHex);
      for (const s of [-1, 1]) {
        point(s, 11, z, pal.legJade(s, 11, z));
        point(s, 12, z, pal.legJade(s, 12, z));
        for (let y = 11; y <= 14; y++) point(s * 2, y, z, pal.jadeShell(s * 2, y, z));
      }
    }
    point(0, 12, 27, pal.legJade(0, 12, 27));
  });

  // 3. Long Flowing Grass-Shrimp Antennae (antenna_L, antenna_R)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`antenna_${side}`, 'cephalothorax', [s * 3, 18, 27], [s * 2 - 15, 14, -20], [s * 2 + 15, 33, 37], ({ rod }) => {
      rod(
        [
          [s * 3.0, 18.2, 27.0, 1.1],
          [s * 7.0, 21.8, 34.0, 0.95],
          [s * 11.2, 25.4, 22.0, 0.9],
          [s * 12.8, 27.4, 2.0, 0.85],
          [s * 11.5, 26.4, -16.0, 0.8],
        ],
        pal.jadePale,
      );
    });
  }

  // 4. Continuous 5-Segment Arched Abdomen & Tail Fan Chain (spine_01 -> spine_02 -> spine_03 -> tail_01 -> tail_02)
  const s1FrontPlug = loftSocketPlug(profile, 2, 1, 0.22, 2);
  const s1BackPlug = loftSocketPlug(profile, -7, -1, 0.22, 2);
  part('spine_01', 'cephalothorax', [0, 19, 1], [-8, 10, s1BackPlug.from - 2], [8, 28, s1FrontPlug.to + 2], ({ rod, loft }) => {
    loft(profile, -7, 2, reedShell);
    s1FrontPlug.draw(loft, pal.jadeShell);
    s1BackPlug.draw(loft, pal.jadeShell);
    // Fine ventral swimmerets (pleopods)
    for (const s of [-1, 1]) {
      rod([[s * 2.6, 14.2, -3, 0.9], [s * 3.0, 10.8, -5, 0.8]], pal.legJade);
    }
  });

  const s2FrontPlug = loftSocketPlug(profile, -7, 1, 0.22, 2);
  const s2BackPlug = loftSocketPlug(profile, -17, -1, 0.22, 2);
  part('spine_02', 'spine_01', [0, 19, -8], [-7, 10, s2BackPlug.from - 2], [7, 28, s2FrontPlug.to + 2], ({ rod, loft }) => {
    loft(profile, -17, -7, reedShell);
    s2FrontPlug.draw(loft, pal.jadeShell);
    s2BackPlug.draw(loft, pal.jadeShell);
    for (const s of [-1, 1]) {
      rod([[s * 2.4, 13.6, -12, 0.9], [s * 2.8, 10.2, -14, 0.8]], pal.legJade);
    }
  });

  const s3FrontPlug = loftSocketPlug(profile, -17, 1, 0.22, 2);
  const s3BackPlug = loftSocketPlug(profile, -26, -1, 0.22, 2);
  part('spine_03', 'spine_02', [0, 17, -18], [-6, 8, s3BackPlug.from - 2], [6, 25, s3FrontPlug.to + 2], ({ rod, loft }) => {
    loft(profile, -26, -17, reedShell);
    s3FrontPlug.draw(loft, pal.jadeShell);
    s3BackPlug.draw(loft, pal.jadeShell);
    for (const s of [-1, 1]) {
      rod([[s * 2.0, 11.4, -21, 0.85], [s * 2.4, 8.6, -23, 0.8]], pal.legJade);
    }
  });

  const t1FrontPlug = loftSocketPlug(profile, -26, 1, 0.22, 2);
  part('tail_01', 'spine_03', [0, 14, -27], [-5, 6, -37], [5, 20, t1FrontPlug.to + 2], ({ loft }) => {
    loft(profile, -35, -26, reedShell);
    t1FrontPlug.draw(loft, pal.jadeShell);
  });

  // Fan-shaped translucent reed-jade uropods & central telson with subtle golden-green rim
  part('tail_02', 'tail_01', [0, 10, -35], [-11, 5, -48], [11, 15, -33], ({ rod }) => {
    rod([[0, 10.4, -34.5, 1.8], [0, 9.2, -40.5, 1.4], [0, 8.4, -45.5, 1.0]], pal.reedStripe);
    for (const s of [-1, 1]) {
      rod([[s * 1.4, 10.2, -35.0, 1.7], [s * 4.8, 9.0, -40.5, 1.5], [s * 8.2, 8.2, -45.2, 1.2]], pal.jadeShell);
      rod([[s * 1.0, 10.2, -35.5, 1.6], [s * 2.8, 9.0, -41.5, 1.4], [s * 4.5, 8.2, -46.2, 1.1]], pal.tailEdge);
    }
  });

  // 5. Six Fine Articulated Walking Legs / Pereiopods (even-Y pivots, lo[1] = 0, foot tips flush at y = 0..1)
  const legPairs = [
    { key: 'F', zHip: 19, zFoot: 22, xSpread: 6 },
    { key: 'M', zHip: 12, zFoot: 13, xSpread: 7 },
    { key: 'B', zHip: 5, zFoot: 4, xSpread: 6 },
  ];
  for (const lp of legPairs) {
    for (const side of ['L', 'R']) {
      const s = side === 'L' ? -1 : 1;
      const fx = s * lp.xSpread;
      part(
        `leg_${lp.key}${side}`,
        'cephalothorax',
        [s * 4, 12, lp.zHip],
        [Math.min(s * 2, fx) - 3, 0, Math.min(lp.zHip, lp.zFoot) - 3],
        [Math.max(s * 2, fx) + 3, 18, Math.max(lp.zHip, lp.zFoot) + 3],
        ({ point, rod }) => {
          rod(
            [
              [s * 2.5, 16.0, lp.zHip, 1.6],
              [s * 4.2, 12.6, lp.zHip, 1.2],
              [fx, 7.0, lp.zFoot, 1.1],
              [fx, 2.0, lp.zFoot, 1.05],
            ],
            pal.legJade,
          );
          // Delicate translucent foot pad flush at y = 0..1 (survives LOD1 step = 2)
          box(point, fx - 1, 0, lp.zFoot - 1, fx + 1, 1, lp.zFoot + 1, pal.jadePale);
        },
      );
    }
  }

  const out = r.complete();
  const baseShrimpAnimate = out.animate.bind(out);
  out.animate = (t, clip = 'idle', params) => {
    const res = baseShrimpAnimate(t, clip, params);
    const c = out.joints?.cephalothorax;
    if (c && c.position && c.pivotLocal && c.position.y < c.pivotLocal.y - 0.018) {
      c.position.y = c.pivotLocal.y - 0.018;
    }
    return res;
  };
  const _applyShrimpMat = (node, key) => {
    if (!node || !Array.isArray(node.buffers)) return;
    for (const buf of node.buffers) {
      if (buf.materialKey === 'eye_cornea' || buf.materialKey === 'eyelid_skin') continue;
      buf.materialKey = key;
    }
  };
  for (const _bn of ['cephalothorax', 'spine_01', 'spine_02', 'spine_03', 'tail_01', 'tail_02']) {
    _applyShrimpMat(out.joints?.[_bn], 'glass');
  }
  for (const _bn of ['antenna_L', 'antenna_R']) {
    _applyShrimpMat(out.joints?.[_bn], 'scale');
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
  name: '芦苇草虾',
  nameEn: 'Reed-Bed Translucent Grass Shrimp',
  lore: '抱附湖岸水草根须觅食的青壳淡水河虾，壳薄半透泛水草青碧光泽且额角细锯，岸边抄网轻兜即可捕获，盐水白灼鲜甜弹牙。',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  sculptArchetype: 'aquatic_shrimp',
  rigCategory: 'serpentine_aquatic',
  sizeTier: 'tiny_critter',
  habitatMedium: 'aquatic',
  dietType: 'omnivore',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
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
