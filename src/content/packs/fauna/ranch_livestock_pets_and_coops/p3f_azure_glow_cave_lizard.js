import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "lizardfolk_reptile",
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
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#6ce6ff",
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
        -0.04495,
        0,
        0.02255
      ],
      "max": [
        -0.02245,
        0.015,
        0.04505
      ]
    },
    "center": [
      -0.0337,
      0.0075,
      0.0338
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "VerticalSlit",
    "irisHex": "#38bdf8",
    "eyelidHex": "#1e3a8a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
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
        0.02255
      ],
      "max": [
        0.05255,
        0.015,
        0.04505
      ]
    },
    "center": [
      0.0413,
      0.0075,
      0.0338
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0075,
    "pupilShape": "VerticalSlit",
    "irisHex": "#38bdf8",
    "eyelidHex": "#1e3a8a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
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


export const ASSET_ID = 'c8_rnch_azure_glow_cave_lizard';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.0075;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_tail_sweep',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
    };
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
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.52,
  moodTint: Object.freeze([0.38, 0.88, 0.98]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.04495, 0, 0.02255], max: [-0.02245, 0.015, 0.04505] }, center: [-0.0337, 0.0075, 0.0338], facing: [-1, 0, 0], voxelSize: 0.0075, pupilShape: 'VerticalSlit', irisHex: '#38bdf8', eyelidHex: '#1e3a8a', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.03005, 0, 0.02255], max: [0.05255, 0.015, 0.04505] }, center: [0.0413, 0.0075, 0.0338], facing: [1, 0, 0], voxelSize: 0.0075, pupilShape: 'VerticalSlit', irisHex: '#38bdf8', eyelidHex: '#1e3a8a', nocturnal: true },
]);

const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'plantigrade',
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.95,
  breathHz: 0.44,
  breath: 0.015,
  sway: 0.078,
  lateral: 0.036,
  counter: 0.058,
  tailLag: 0.72,
  curiosity: 0.22,
  windup: 0.26,
  strike: 0.16,
  recovery: 0.44,
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze({
  dorsalSpines: Object.freeze({
    channel: 'glass',
    colorHex: 0x2ad4ff,
    emissiveHex: 0x1690d8,
    emissiveIntensity: 1.45,
  }),
  lateralSpots: Object.freeze({
    channel: 'emissive_rune',
    colorHex: 0x45e2ff,
    emissiveHex: 0x2ad4ff,
    emissiveIntensity: 1.85,
  }),
  tailLure: Object.freeze({
    channel: 'emissive_rune',
    colorHex: 0x8af6ff,
    emissiveHex: 0x2ad4ff,
    emissiveIntensity: 2.1,
  }),
  bodyScales: Object.freeze({
    channel: 'scale',
    colorHex: 0x283342,
  }),
});

function makePalette() {
  return {
    slateDark: paint('scale', 0x1c2430),
    slateMid: paint('scale', 0x283342),
    slateLight: paint('scale', 0x3b4b60),
    slateBelly: paint('scale', 0x4a5b6e),
    azureGlow: paint('silk', 0x2ad4ff),
    azureCore: paint('silk', 0x8af6ff),
    azureDeep: paint('silk', 0x1690d8),
    eyeGoldCyan: paint('glaze', 0x62f5d4),
    clawDark: paint('plaster', 0x181c22),
    oralGumHex: 0x52344c,
    oralPalateHex: 0x382036,
    oralTongueHex: 0x45d6ff,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-20, 12.0, 4.4, 3.6],
    [-12, 13.0, 6.8, 4.8],
    [-2, 12.5, 7.6, 5.0],
    [9, 13.0, 7.2, 5.0],
    [16, 14.0, 5.4, 4.4],
    [22, 15.0, 5.8, 4.6],
    [28, 14.2, 4.4, 3.6],
    [34, 13.5, 2.8, 2.6],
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
    pelvis: jointLimits('pelvis', 'y', { x: [-0.28, 0.30], y: [-0.42, 0.42], z: [-0.22, 0.22] }),
    torso: jointLimits('torso', 'y', { x: [-0.28, 0.30], y: [-0.45, 0.45], z: [-0.22, 0.22] }),
    neck: jointLimits('neck', 'y', { x: [-0.42, 0.72], y: [-0.55, 0.55], z: [-0.28, 0.28] }),
    head: jointLimits('head', 'x', { x: [-0.40, 0.65], y: [-0.55, 0.55], z: [-0.28, 0.28] }),
    jaw: jointLimits('jaw', 'x', { x: [-0.06, 0.58], y: [-0.10, 0.10], z: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', 'y', { x: [-0.45, 0.45], y: [-0.72, 0.72], z: [-0.30, 0.30] }),
    tail_1: jointLimits('tail_1', 'y', { x: [-0.45, 0.45], y: [-0.75, 0.75], z: [-0.30, 0.30] }),
    tail_2: jointLimits('tail_2', 'y', { x: [-0.45, 0.45], y: [-0.78, 0.78], z: [-0.30, 0.30] }),
    tail_3: jointLimits('tail_3', 'y', { x: [-0.45, 0.45], y: [-0.80, 0.80], z: [-0.30, 0.30] }),
    leg_FL_upper: jointLimits('leg_FL_upper', 'y', { x: [-0.55, 0.55], y: [-0.65, 0.65], z: [-0.45, 0.45] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.65, 0], ry: [-0.35, 0.35], rz: [-0.55, 0.55] }),
    leg_FR_upper: jointLimits('leg_FR_upper', 'y', { x: [-0.55, 0.55], y: [-0.65, 0.65], z: [-0.45, 0.45] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.65, 0], ry: [-0.35, 0.35], rz: [-0.55, 0.55] }),
    leg_BL_upper: jointLimits('leg_BL_upper', 'y', { x: [-0.55, 0.55], y: [-0.65, 0.65], z: [-0.45, 0.45] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.65, 0], ry: [-0.35, 0.35], rz: [-0.55, 0.55] }),
    leg_BR_upper: jointLimits('leg_BR_upper', 'y', { x: [-0.55, 0.55], y: [-0.65, 0.65], z: [-0.45, 0.45] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.65, 0], ry: [-0.35, 0.35], rz: [-0.55, 0.55] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'plantigrade',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [-2 * vs, -8 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [2 * vs, -8 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [-2 * vs, -8 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [2 * vs, -8 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'tail_lure_beacon', bone: 'tail_3', at: [0, 2 * vs, -9 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout', bone: 'head', at: [0, -1 * vs, 12 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyLizardMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Sinuous reptilian 4-segment tail undulation & glowing lure sway
  const tail = ['tail_0', 'tail_1', 'tail_2', 'tail_3'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 3.2 - i * 0.70;
    if (a === 'attack_tail_sweep' || a === 'special') {
      j.rotation.y += 0.52 * Math.sin(t * 6.4 - i * 0.45);
      j.rotation.x += 0.14 * Math.cos(ph);
    } else if (a === 'walk' || a === 'run' || a === 'prowl') {
      const sp = a === 'run' ? 6.5 : 4.2;
      j.rotation.y += 0.30 * Math.sin(t * sp - i * 0.65);
    } else if (a === 'sleep') {
      j.rotation.y += 0.28;
      j.rotation.x -= 0.06;
    } else {
      j.rotation.y += 0.18 * Math.sin(ph);
      j.rotation.x += 0.05 * Math.cos(ph * 0.8);
    }
  }

  // Lateral reptilian body undulation while scurrying
  if (a === 'walk' || a === 'run' || a === 'prowl') {
    const sp = a === 'run' ? 6.5 : 4.2;
    if (n.torso) n.torso.rotation.y += 0.14 * Math.sin(t * sp);
    if (n.pelvis) n.pelvis.rotation.y -= 0.12 * Math.sin(t * sp);
  }

  // Graze lowers lizard snout & darts jaw to catch cave crickets
  if (a === 'graze') {
    const dart = Math.sin(t * 4.8);
    if (n.neck) n.neck.rotation.x += 0.44 + 0.08 * dart;
    if (n.head) n.head.rotation.x += 0.26;
    if (n.jaw) n.jaw.rotation.x += 0.12 + 0.14 * Math.max(0, dart);
  } else if (a === 'attack_bite' || a === 'attack' || a === 'roar') {
    const snap = Math.max(0, Math.sin(t * 6.8));
    if (n.jaw) n.jaw.rotation.x += 0.48 * snap;
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.30;
    if (n.head) n.head.rotation.x += 0.18;
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const lizardSkin = (x, y, z, v, u) => {
    if (v < -0.35) return pal.slateBelly(x, y, z);
    // Luminous azure lateral bio-luminescent spots along sleek cave-slate flanks
    if (Math.abs(u) > 0.48 && v > -0.15 && v < 0.45) {
      const sz = ((z + 24) % 6);
      const sy = ((y + 8) % 5);
      if (sz <= 1 && sy <= 1) return sz === 0 ? pal.azureCore(x, y, z) : pal.azureGlow(x, y, z);
    }
    // Glowing azure dorsal midline stripe
    if (v > 0.72 && Math.abs(x) <= 1 && ((z + 24) % 3) === 0) return pal.azureGlow(x, y, z);
    return ((x + y + z) & 3) === 0 ? pal.slateLight(x, y, z) : pal.slateMid(x, y, z);
  };

  const jawHinge = [0, 13, 21];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 14.0 - (z - 21) * 0.08,
    tip: 34,
    baleen: false,
    skin: lizardSkin,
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
      oral: { ...mouth.meta, back: 23, tip: 30 },
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyLizardMotion,
    },
  );

  const _i6w14CaveLizardLut = new Map([
    [0x1c2430, 'scale'],
    [0x283342, 'scale'],
    [0x3b4b60, 'scale'],
    [0x4a5b6e, 'scale'],
    [0x2ad4ff, 'emissive_rune'],
    [0x8af6ff, 'emissive_rune'],
    [0x1690d8, 'emissive_rune'],
    [0x181c22, 'plaster'],
    [0x52344c, 'skin_living'],
    [0x382036, 'skin_living'],
    [0x45d6ff, 'skin_living'],
  ]);
  _w14WrapBones(
    r,
    () => 'scale',
    (_n, _r, _g, _b, p, rgb) => _i6w14CaveLizardLut.get(rgb) || p,
  );

  // sculptor() automatically registers virtual root at [0, 0, 0]
  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (sleek cave-slate hindquarters + azure bio-luminescent dorsal crystal spines)
  const pelvisPlug = loftSocketPlug(profile, -1, 1, 0.22, 2);
  part('pelvis', 'root', [0, 12, -11], [-10, 6, -22], [10, 23, pelvisPlug.to + 2], ({ point, loft }) => {
    loft(profile, -20, -1, lizardSkin);
    pelvisPlug.draw(loft, pal.slateDark);
    // Raised glowing azure crystal dorsal spines
    for (let z = -18; z <= -3; z += 4) {
      const [cy, , ry] = profile(z);
      const topY = Math.round(cy + ry);
      box(point, -1, topY, z, 1, topY + 2, z + 1, pal.azureGlow);
      box(point, 0, topY + 2, z, 0, topY + 3, z, pal.azureCore);
    }
  });

  // 2. Torso (sprawling cave-slate trunk + glowing azure dorsal spine crest & lateral spots)
  const torsoBackPlug = loftSocketPlug(profile, -2, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 14, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 13, 3], [-10, 6, torsoBackPlug.from - 2], [10, 24, torsoFrontPlug.to + 2], ({ point, loft }) => {
    loft(profile, -2, 14, lizardSkin);
    torsoBackPlug.draw(loft, pal.slateDark);
    torsoFrontPlug.draw(loft, pal.slateDark);
    for (let z = 1; z <= 13; z += 4) {
      const [cy, , ry] = profile(z);
      const topY = Math.round(cy + ry);
      box(point, -1, topY, z, 1, topY + 3, z + 1, pal.azureGlow);
      box(point, 0, topY + 3, z, 0, topY + 4, z, pal.azureCore);
    }
  });

  // 3. Neck (supple reptilian neck with dorsal azure spine nodules)
  const neckBackPlug = loftSocketPlug(profile, 14, -1, 0.20, 2);
  const neckFrontPlug = loftSocketPlug(profile, 22, 1, 0.20, 2);
  part('neck', 'torso', [0, 14, 14], [-8, 8, neckBackPlug.from - 2], [8, 24, neckFrontPlug.to + 2], ({ point, loft }) => {
    loft(profile, 14, 22, lizardSkin);
    neckBackPlug.draw(loft, pal.slateDark);
    neckFrontPlug.draw(loft, pal.slateDark);
    box(point, -1, 18, 16, 1, 21, 19, pal.azureGlow);
  });

  // 4. Head (triangular lizard skull, OralSculpt upper mouth, glowing cyan-gold eyes & brow crest)
  const headPlug = loftSocketPlug(profile, 22, -1, 0.20, 2);
  sculptMatBone(r, 'head', 'neck', [0, 15, 22], [-8, 9, headPlug.from - 2], [8, 23, 36], ops => {
    const { point, clear, loft } = ops;
    loft(profile, 22, 34, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return lizardSkin(x, y, z, v, u);
      }
      return col;
    });
    headPlug.draw(loft, pal.slateDark);
    mouth.dentition(ops, true);
    // Option B micro-recessed cyan-gold subterranean eyes & azure brow ridges
    for (const side of [-1, 1]) {
      for (let ey = 15; ey <= 18; ey++) {
        for (let ez = 25; ez <= 28; ez++) {
          clear(side * 6, ey, ez);
          clear(side * 5, ey, ez);
          clear(side * 4, ey, ez);
        }
      }
      for (let ey = 15; ey <= 16; ey++) {
        for (let ez = 25; ez <= 27; ez++) {
          point(side * 3, ey, ez, 0x0f172a);
          const isPupil = ez === 26;
          const isGlint = ey === 16 && ez === 27;
          const col = isGlint ? 0xffffff : isPupil ? 0x09090b : pal.eyeGoldCyan;
          point(side * 4, ey, ez, col, 'eye_cornea');
          point(side * 5, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 25; ez <= 27; ez++) {
        point(side * 4, 17, ez, 0x1e3a8a, 'eyelid_skin');
        point(side * 5, 17, ez, 0x1e3a8a, 'eyelid_skin');
        point(side * 6, 17, ez, 0x1e3a8a, 'eyelid_skin');
        point(side * 4, 18, ez, 0x1e3a8a, 'eyelid_skin');
        point(side * 5, 18, ez, 0x1e3a8a, 'eyelid_skin');
      }
      box(point, side * 3, 19, 23, side * 5, 19, 27, pal.azureDeep);
    }
    // Crown azure glow jewel scale
    box(point, -1, 19, 23, 1, 20, 25, pal.azureCore);
    // Interior-only sealed throat bulkhead at z = 21 wrapped in slate hide
    for (let x = -2; x <= 2; x++) {
      for (let y = 11; y <= 15; y++) point(x, y, 21, mouth.meta.throat);
      point(x, 10, 21, pal.slateDark(x, 10, 21));
    }
    for (let y = 11; y <= 15; y++) {
      for (const sx of [-3, 3]) point(sx, y, 21, pal.slateDark(sx, y, 21));
    }
    // Interior-only vaulted palate cavity (z = 25..27) strictly at x = 0 beneath dorsal skull
    for (let z = 25; z <= 27; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 16 : 14;
        for (let y = 9; y < roofY; y++) clear(x, y, z);
        if (ax === 0) {
          point(0, roofY, z, pal.oralPalateHex);
          point(0, roofY + 1, z, pal.slateDark(0, roofY + 1, z));
        } else {
          for (let y = roofY; y <= 16; y++) point(x, y, z, pal.slateDark(x, y, z));
        }
      }
    }
    for (let z = 25; z <= 30; z++) clear(0, 13, z);
  });

  // 5. Jaw (OralSculpt lower lizard jaw + solid slate lower chin for LOD1 robustness)
  part('jaw', 'head', jawHinge, [-6, 8, 21], [6, 17, 35], ops => {
    const { point, loft } = ops;
    const troughAt = (x) => (Math.abs(x) <= 1 ? 11 : 13);
    const safePt = (x, y, z, col, mat) => {
      if (z >= 25 && z <= 27 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      point(x, y, z, col, mat);
    };
    for (let z = 21; z <= 23; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 12; y <= 14; y++) point(x, y, z, pal.slateDark(x, y, z));
      }
    }
    loft(profile, jawHinge[2], 34, (x, y, z, v, u, depth) => {
      if (z >= 25 && z <= 27 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return lizardSkin(x, y, z, v, u);
      }
      return col;
    });
    mouth.dentition({ ...ops, point: safePt }, false);
    // Solid lower slate chin (guarantees non-empty LOD1)
    box(safePt, -3, 10, 22, 3, 12, 32, pal.slateBelly);
    for (let z = 25; z <= 27; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        point(x, 9, z, pal.slateBelly(x, 9, z));
        point(x, 10, z, pal.slateBelly(x, 10, z));
        if (ax === 0) {
          point(0, 11, z, pal.oralTongueHex);
        } else {
          for (let y = 11; y <= troughAt(x); y++) point(x, y, z, pal.slateDark(x, y, z));
        }
      }
    }
    point(0, 11, 28, pal.slateBelly(0, 11, 28));
  });

  // 6. Flexible 4-Segment Bioluminescent Cave-Lizard Tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  part('tail_0', 'pelvis', [0, 12, -19], [-6, 7, -32], [6, 20, -17], ({ point, rod }) => {
    rod([[0, 12, -19, 3.6], [0, 11.5, -30, 3.0]], pal.slateMid);
    box(point, -1, 15, -28, 1, 17, -21, pal.azureGlow);
  });

  part('tail_1', 'tail_0', [0, 11, -30], [-5, 6, -42], [5, 18, -28], ({ point, rod }) => {
    rod([[0, 11, -30, 3.0], [0, 10.5, -40, 2.5]], pal.slateDark);
    box(point, -1, 13, -38, 1, 15, -32, pal.azureGlow);
  });

  part('tail_2', 'tail_1', [0, 10, -40], [-5, 6, -52], [5, 17, -38], ({ point, rod }) => {
    rod([[0, 10, -40, 2.5], [0, 10.5, -50, 2.0]], pal.slateMid);
    box(point, -1, 12, -48, 1, 14, -42, pal.azureDeep);
  });

  part('tail_3', 'tail_2', [0, 10, -50], [-6, 6, -63], [6, 19, -48], ({ point, rod }) => {
    rod([[0, 10, -50, 2.0], [0, 11.5, -56, 1.8]], pal.slateDark);
    // Glowing azure crystal bio-luminescent tail-tip lure bulb
    rod([[0, 11.5, -55, 2.4], [0, 12.5, -60, 2.8], [0, 13.0, -62, 1.6]], pal.azureGlow);
    box(point, -2, 11, -61, 2, 14, -57, pal.azureCore);
  });

  // 7. Four Sprawling 2-Segment Reptilian Legs (feet strictly flush at y = 0 on LOD0 & LOD1)
  // Using even lower pivot Y = 8 and lo[1] = 0 ensures anchor[1] = 8 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'FL', parent: 'torso', side: -1, hip: [-6, 11, 9], knee: [-11, 8, 11], footX: -13, footZ: 13 },
    { key: 'FR', parent: 'torso', side: 1, hip: [6, 11, 9], knee: [11, 8, 11], footX: 13, footZ: 13 },
    { key: 'BL', parent: 'pelvis', side: -1, hip: [-6, 11, -11], knee: [-11, 8, -13], footX: -13, footZ: -15 },
    { key: 'BR', parent: 'pelvis', side: 1, hip: [6, 11, -11], knee: [11, 8, -13], footX: 13, footZ: -15 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [Math.min(hx, kx) - 4, ky - 3, Math.min(hz, kz) - 4],
      [Math.max(hx, kx) + 4, hy + 4, Math.max(hz, kz) + 4],
      ({ point, rod }) => {
        rod([[hx, hy, hz, 2.4], [kx, ky, kz, 2.0]], pal.slateMid);
        // Subtle azure glow knuckle spot on sprawling elbow/knee
        box(point, kx - 1, ky + 1, kz - 1, kx + 1, ky + 2, kz + 1, pal.azureGlow);
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [Math.min(kx, leg.footX) - 4, 0, Math.min(kz, leg.footZ) - 4],
      [Math.max(kx, leg.footX) + 4, ky + 3, Math.max(kz, leg.footZ) + 4],
      ({ point, rod }) => {
        rod([[kx, ky, kz, 1.9], [leg.footX, 2, leg.footZ, 1.8]], pal.slateDark);
        // Splayed reptilian foot pad strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, leg.footX - 2, 0, leg.footZ - 2, leg.footX + 2, 2, leg.footZ + 2, pal.slateMid);
        // Splayed gecko/lizard toes gripping cave stone
        box(point, leg.footX + leg.side * 2, 0, leg.footZ - 1, leg.footX + leg.side * 3, 1, leg.footZ + 1, pal.clawDark);
        box(point, leg.footX - 1, 0, leg.footZ + 2, leg.footX + 1, 1, leg.footZ + 3, pal.clawDark);
      },
    );
  }

  const built = r.complete();
  const applyMaterialChannel = (node, channelKey) => {
    if (!node || !Array.isArray(node.buffers)) return;
    for (const buf of node.buffers) {
      buf.materialKey = channelKey;
    }
  };
  applyMaterialChannel(built.joints?.tail_3, 'emissive_rune');
  applyMaterialChannel(built.joints?.torso, 'scale');
  applyMaterialChannel(built.joints?.pelvis, 'scale');
  built.specialMaterialChannels = SPECIAL_MATERIAL_CHANNELS;
  return built;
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
  name: '幽蓝荧光蜥',
  nameEn: 'Azure Glow Cave Lizard',
  category: 'pet',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  sculptArchetype: 'glow_lizard',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  voxelSizeMeters: VOXEL_SIZE,
  specialMaterialChannels: SPECIAL_MATERIAL_CHANNELS,
  lore: '脊背生有微亮天青鳞斑，捕食夜蛾与蟋蟀后鳞光柔和清润，夜里跟在提灯旁可照亮脚边石阶。',
  tags: Object.freeze(['fauna', 'pet', 'c8_ranch', 'cave_lizard', 'bioluminescent']),
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: Object.freeze(makeMotionFit()),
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

function _w14WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          const curSlot = v >>> 24;
          if (!v || curSlot === 0) continue;
          const curKey = g.materialKeys[curSlot - 1];
          if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, curKey || primary, rgb);
          if (nextKey && nextKey !== curKey) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
