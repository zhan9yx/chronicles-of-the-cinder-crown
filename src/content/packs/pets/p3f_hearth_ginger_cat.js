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
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.13,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.13, dorsalKeel: 0.05, ventralKeel: 0.08,
      flankFlat: 0.17, pearBias: 0.08, croupGroove: 0.03,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.12, 0.27, 21),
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
  voxelSizeMeters: 0.0082,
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
        -0.041,
        0,
        0.0574
      ],
      "max": [
        -0.0246,
        0.0164,
        0.082
      ]
    },
    "center": [
      -0.0328,
      0.0082,
      0.0697
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0082,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f0a624",
    "eyelidHex": "#c9732e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0a624",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0328,
        0,
        0.0574
      ],
      "max": [
        0.0492,
        0.0164,
        0.082
      ]
    },
    "center": [
      0.041,
      0.0082,
      0.0697
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0082,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f0a624",
    "eyelidHex": "#c9732e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0a624",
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


export const ASSET_ID = 'c5_pet_hearth_ginger_cat';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.0082;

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
  pupilShape: "VerticalSlit",
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: "predator_gold",
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.041, -0.0082, 0.0574]),
      max: Object.freeze([-0.0082, 0.0328, 0.082]),
    }),
    center: Object.freeze([-0.0287, 0.0082, 0.0697]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0082,
    pupilShape: 'VerticalSlit',
    irisHex: '#f0a624',
    eyelidHex: '#c9732e',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0164, -0.0082, 0.0574]),
      max: Object.freeze([0.0492, 0.0328, 0.082]),
    }),
    center: Object.freeze([0.0369, 0.0082, 0.0697]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.0082,
    pupilShape: 'VerticalSlit',
    irisHex: '#f0a624',
    eyelidHex: '#c9732e',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "feline_pounce_rake",
  emergentActions: Object.freeze(["hiss_arch_back", "paw_lick_groom", "sun_bask", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  eyeSockets: EYE_SOCKETS,

  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.95,
  breathHz: 0.40,
  breath: 0.016,
  sway: 0.058,
  lateral: 0.028,
  counter: 0.050,
  tailLag: 0.70,
  curiosity: 0.26,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.44,
});

function makePalette() {
  return {
    gingerMain: paint('fur', 0xdc7a30),
    gingerStripe: paint('fur', 0xb2511a),
    honeyHighlight: paint('fur', 0xeb9b4e),
    creamWhite: paint('fur', 0xf7f0e2),
    pinkNose: paint('silk', 0xec969c),
    pinkEar: paint('silk', 0xe69fa5),
    amberEye: paint('glaze', 0xe6a628),
    eyeSlit: paint('glaze', 0x16120e),
    velvetBow: paint('silk', 0x276a4a),
    velvetShadow: paint('silk', 0x1b4d35),
    brassBell: paint('metal', 0xe8bc4e),
    pawPink: paint('silk', 0xdfa2a8),
    oralGumHex: 0xc96b78,
    oralPalateHex: 0xa14b5b,
    oralTongueHex: 0xe98593,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Cozy, slightly rounded hearthside ginger tabby with plush chest and broad feline head
  return axialProfile([
    [-21, 18.2, 5.2, 5.2],
    [-13, 21.2, 7.6, 7.4],
    [-2, 20.8, 7.0, 7.0],
    [9, 21.4, 7.4, 7.4],
    [17, 23.2, 6.2, 6.2],
    [22, 27.8, 5.2, 5.2],
    [27, 31.0, 6.2, 5.8],
    [32, 30.6, 6.4, 5.8],
    [36, 29.0, 4.6, 4.5],
    [39, 28.2, 3.2, 3.2],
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
    pelvis: jointLimits('pelvis', false, { rx: [-0.36, 0.38], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
    torso: jointLimits('torso', false, { rx: [-0.38, 0.42], ry: [-0.38, 0.38], rz: [-0.24, 0.24] }),
    neck: jointLimits('neck', false, { rx: [-0.55, 0.96], ry: [-0.62, 0.62], rz: [-0.30, 0.30] }),
    head: jointLimits('head', false, { rx: [-0.50, 0.72], ry: [-0.62, 0.62], rz: [-0.28, 0.28] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.52], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.72, 0.78], ry: [-0.68, 0.68], rz: [-0.38, 0.38] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.70, 0.70], ry: [-0.68, 0.68], rz: [-0.38, 0.38] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.70, 0.70], ry: [-0.68, 0.68], rz: [-0.38, 0.38] }),
    tail_3: jointLimits('tail_3', false, { rx: [-0.70, 0.70], ry: [-0.68, 0.68], rz: [-0.38, 0.38] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.90, 0.85], ry: [-0.26, 0.26], rz: [-0.26, 0.26] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.95], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.90, 0.85], ry: [-0.26, 0.26], rz: [-0.26, 0.26] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.95], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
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

function applyGingerCatMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Fluffy curled 4-segment hearth cat tail sway
  const tail = ['tail_0', 'tail_1', 'tail_2', 'tail_3'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 2.6 - i * 0.70;
    if (a === 'sleep') {
      j.rotation.y += 0.38;
      j.rotation.x -= 0.14;
    } else if (a === 'prowl') {
      j.rotation.x -= 0.14;
      j.rotation.y += (i >= 2 ? 0.22 : 0.08) * Math.sin(ph * 1.5);
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x += 0.18 * Math.sin(ph * 1.4);
      j.rotation.y += 0.16 * Math.cos(ph);
    } else {
      j.rotation.x += 0.08 * Math.sin(ph);
      j.rotation.y += 0.22 * Math.cos(ph * 0.85);
    }
  }

  // Graze lowers head & snout close to ground for lapping or sniffing treats
  if (a === 'graze') {
    const lap = Math.sin(t * 4.5);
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
    if (n.neck) n.neck.rotation.x -= 0.16;
    if (n.jaw) n.jaw.rotation.x += 0.26 * Math.abs(Math.sin(t * 3.8));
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

  // Ginger tabby dorsal stripes with plush cream-white chest bib, belly & muzzle cheeks
  const gingerTabbySkin = (x, y, z, v) => {
    // Cream-white tuxedo bib, belly, and lower muzzle
    if (v < -0.18 || (z >= 14 && z <= 25 && v < 0.22) || (z >= 35 && y < 29.2)) {
      return pal.creamWhite(x, y, z);
    }
    // Classic dorsal mackerel tabby spine line and flank rib bands
    const spineBand = v > 0.72 && Math.abs(x) <= 1.8 && z >= -20 && z <= 28;
    const ribPhase = Math.sin((z + 18) * 0.62);
    const flankStripe = v > 0.08 && z >= -18 && z <= 16 && ribPhase > 0.56;
    // Forehead tabby "M" markings
    const browMark = z >= 31 && z <= 35 && y >= 32.5 && (Math.abs(x) <= 1 || Math.abs(Math.abs(x) - 3) <= 0.8);
    if (spineBand || flankStripe || browMark) return pal.gingerStripe(x, y, z);
    return v > 0.45 ? pal.honeyHighlight(x, y, z) : pal.gingerMain(x, y, z);
  };

  const jawHinge = [0, 27, 29];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 28.8 - (z - 29) * 0.06,
    tip: 39,
    baleen: false,
    skin: gingerTabbySkin,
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
      solve: applyGingerCatMotion,
    },
  );
  const _origBone = r.bone.bind(r);
  r.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (boneName === 'jaw' && typeof drawFn === 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        drawFn(g);
        const lx0 = pivot[0] - origin[0];
        const ly0 = pivot[1] - origin[1];
        const lz0 = pivot[2] - origin[2];
        const setW = (wx, wy, wz, col) => {
          const gx = Math.round(wx - lx0), gy = Math.round(wy - ly0), gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) g.set(gx, gy, gz, col);
        };
        const clrW = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0), gy = Math.round(wy - ly0), gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) g.clear(gx, gy, gz);
        };
        for (let tz = 32; tz <= 36; tz++) {
          for (let tx = -1; tx <= 1; tx++) {
            clrW(tx, 26, tz);
            clrW(tx, 27, tz);
            clrW(tx, 28, tz);
            clrW(tx, 29, tz);
          }
          setW(0, 25, tz, pal.oralTongueHex);
          setW(-1, 26, tz, pal.oralTongueHex);
          setW(1, 26, tz, pal.oralTongueHex);
          setW(-2, 28, tz, pal.oralTongueHex);
          setW(2, 28, tz, pal.oralTongueHex);
        }
      });
    }
    if (boneName !== 'head' || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      const lx0 = pivot[0] - origin[0];
      const ly0 = pivot[1] - origin[1];
      const lz0 = pivot[2] - origin[2];
      const stampSem = (wx, wy, wz, col, mat) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, col, mat);
        }
      };
      const clearSem = (wx, wy, wz) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.clear(gx, gy, gz);
        }
      };
      // Interior palate ceiling voxels at z = 35..36 (strictly inside closed snout)
      for (let pz = 35; pz <= 36; pz++) {
        clearSem(0, 27, pz);
        clearSem(0, 28, pz);
        clearSem(-1, 28, pz);
        clearSem(1, 28, pz);
        stampSem(0, 30, pz, pal.oralPalateHex, 1);
        stampSem(-1, 29, pz, pal.oralPalateHex, 1);
        stampSem(1, 29, pz, pal.oralPalateHex, 1);
      }
      // Option B recessed eye socket cavity + solid dark backing
      for (const _es of [-1, 1]) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            for (let _ox = 0; _ox <= 1; _ox++) clearSem(_es * (3 + _ox), 30 + _oy, 34 + _oz);
            stampSem(_es * 2, 30 + _oy, 34 + _oz, 0x111014, 1);
          }
          stampSem(_es * 3, 30 + _oy, 33, 0x111014, 1);
        }
      }
        for (const s of [-1, 1]) {
          const ex = s * 3;
          for (let ox = 0; ox <= 2; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 2; oz++) {
                const isPupil = ox === 1 && oz === 2;
                stampSem(ex + s * ox, 30 + oy, 34 + oz, isPupil ? 0x14120e : 0xf0a624, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 2; oz++) {
              stampSem(ex + s * ox, 32, 34 + oz, 0xc9732e, 'eyelid_skin');
              stampSem(ex + s * ox, 33, 34 + oz, 0xc9732e, 'eyelid_skin');
              stampSem(ex + s * ox, 29, 34 + oz, 0xc9732e, 'eyelid_skin');
            }
          }
        }
    });
  };


  const _pbrOrigBone = r.bone.bind(r);
const _i6w14GingerCatLut = new Map([
  [0xdc7a30, 'fur'],
  [0xb2511a, 'fur'],
  [0xeb9b4e, 'fur'],
  [0xf7f0e2, 'fur'],
  [0xec969c, 'skin_living'],
  [0xe69fa5, 'skin_living'],
  [0xdfa2a8, 'skin_living'],
  [0x276a4a, 'silk'],
  [0x1b4d35, 'silk'],
  [0xe8bc4e, 'brass'],
  [0xc96b78, 'skin_living'],
  [0xa14b5b, 'skin_living'],
  [0xe98593, 'skin_living'],
]);
const _pbrClassify = (_name, rgb, curKey) => _i6w14GingerCatLut.get(rgb) || curKey || 'fur';
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'fur';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        const _curSlot = _v >>> 24;
        if (!_v || _curSlot === 0) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _pbrClassify(_nm, _rgb, _curKey);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
r.bone = _pbrBone;
  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (plush ginger tabby hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -3, 1, 0.22, 2);
  part('pelvis', 'root', [0, 19, -12], [-10, 12, -23], [10, 31, pelvisPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -21, -3, gingerTabbySkin);
    pelvisPlug.draw(loft, pal.gingerMain);
  });

  // 2. Torso (cozy rounded tabby barrel + cream-white chest bib)
  const torsoBackPlug = loftSocketPlug(profile, -4, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 17, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 20, 4], [-10, 12, torsoBackPlug.from - 2], [10, 31, torsoFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -4, 17, gingerTabbySkin);
    torsoBackPlug.draw(loft, pal.gingerMain);
    torsoFrontPlug.draw(loft, pal.creamWhite);
  });

  // 3. Neck (warm velvet bow collar + bright brass bell)
  const neckBackPlug = loftSocketPlug(profile, 17, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 27, 1, 0.22, 2);
  part('neck', 'torso', [0, 23, 18], [-9, 17, neckBackPlug.from - 2], [9, 36, neckFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, 17, 27, gingerTabbySkin);
    neckBackPlug.draw(loft, pal.creamWhite);
    neckFrontPlug.draw(loft, pal.gingerMain);
    // Warm forest-green velvet collar around neck
    for (let x = -6; x <= 6; x++) {
      for (let y = 21; y <= 31; y++) {
        const dx = x / 5.8;
        const dy = (y - 26.2) / 5.2;
        const d = dx * dx + dy * dy;
        if (d >= 0.72 && d <= 1.24) {
          const zBand = Math.round(21.5 + (y - 26.2) * 0.35);
          point(x, y, zBand, pal.velvetBow(x, y, zBand));
          point(x, y, zBand + 1, pal.velvetShadow(x, y, zBand + 1));
        }
      }
    }
    // Velvet bow wings at front throat + shiny brass bell
    __w13aSweep(point, [[-3.4, 21.5, 22.8, 1.3], [0, 21.2, 23.4, 1.2], [3.4, 21.5, 22.8, 1.3]], pal.velvetBow);
    box(point, -1, 19, 23, 1, 21, 25, pal.brassBell);
  });

  // 4. Head (broad ginger tabby cranium, tufted perked ears, amber eyes, rosy pink nose)
  const headPlug = loftSocketPlug(profile, 27, -1, 0.22, 2);
  part('head', 'neck', [0, 30, 27], [-10, 22, headPlug.from - 2], [10, 45, 42], ({ point, loft }) => {
    headPlug.draw(loft, pal.gingerMain);
    __w13aLoft(point, profile, 27, 39, mouth.upper);
    for (const s of [-1, 1]) {
      // Slightly perked pointed ginger ears with cream ear tufts & pink inner lining
      __w13aSweep(point, [[s * 3.8, 34.4, 29.0, 2.4], [s * 5.4, 38.6, 28.8, 1.9], [s * 5.8, 41.6, 28.6, 1.2]], pal.gingerMain);
      // Cream ear tufts peeking from tips & inner base
      point(s * 6, 42, 29, pal.creamWhite(s * 6, 42, 29));
      box(point, s * 4, 35, 30, s * 5, 38, 30, pal.pinkEar);
      // Warm amber eyes with vertical dark slit pupil
      box(point, s * 3, 30, 34, s * 4, 31, 35, pal.amberEye);
      point(s * 3, 30, 35, pal.eyeSlit(s * 3, 30, 35));
      point(s * 3, 31, 35, pal.eyeSlit(s * 3, 31, 35));
      // Plush cream whisker pads
      __w13aSweep(point, [[s * 2.2, 28.0, 36.8, 1.5], [s * 3.6, 27.8, 36.2, 1.3]], pal.creamWhite);
    }
    // Rosy pink nose button
    box(point, -1, 28, 39, 1, 29, 40, pal.pinkNose);
  });

  // 5. Articulated Jaw (OralSculpt lower jaw + cream chin + interior tongue trough)
  part('jaw', 'head', jawHinge, [-5, 22, 28], [5, 30, 40], ({ point, loft }) => {
    __w13aLoft(point, profile, 29, 39, mouth.lower);
    box(point, -2, 24, 30, 2, 25, 37, pal.creamWhite);
    // Concave interior tongue trough strictly inside closed cream chin & lips
    for (let tz = 32; tz <= 36; tz++) {
      point(0, 25, tz, pal.oralTongueHex);
      point(0, 26, tz, pal.oralTongueHex);
      point(-1, 27, tz, pal.oralTongueHex);
      point(1, 27, tz, pal.oralTongueHex);
      point(-2, 28, tz, pal.oralTongueHex);
      point(2, 28, tz, pal.oralTongueHex);
    }
  });

  // 6. Fluffy Curled 4-Segment Ringed Ginger Tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  part('tail_0', 'pelvis', [0, 20, -20], [-5, 16, -29], [5, 30, -17], ({ point, rod }) => {
    __w13aSweep(point, [[0, 20.6, -19.5, 3.0], [0, 24.4, -23.5, 2.8], [0, 28.0, -26.8, 2.7]], pal.gingerMain);
  });
  part('tail_1', 'tail_0', [0, 28, -27], [-5, 25, -34], [5, 38, -24], ({ point, rod }) => {
    __w13aSweep(point, [[0, 28.0, -26.5, 2.7], [0, 32.0, -29.2, 2.6], [0, 35.8, -30.5, 2.5]], pal.gingerStripe);
  });
  part('tail_2', 'tail_1', [0, 36, -30], [-5, 33, -35], [5, 45, -24], ({ point, rod }) => {
    __w13aSweep(point, [[0, 35.8, -30.2, 2.5], [0, 39.6, -29.6, 2.4], [0, 42.6, -27.2, 2.2]], pal.gingerMain);
  });
  part('tail_3', 'tail_2', [0, 43, -27], [-4, 40, -30], [4, 49, -20], ({ point, rod }) => {
    __w13aSweep(point, [[0, 42.6, -27.0, 2.2], [0, 44.4, -24.4, 2.0], [0, 44.2, -21.8, 1.7]], pal.creamWhite);
  });

  // 7. Cozy Feline Legs with Cream-White Mittens (even-Y lower pivots at y = 8, lo[1] = 0, solid paws at y = 0..1)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Front leg
    part(`leg_F${side}_upper`, 'torso', [s * 5, 18, 12], [s * 5 - 4, 7, 8], [s * 5 + 4, 23, 17], ({ point, rod }) => {
      __w13aSweep(point, [[s * 5.0, 20.5, 12.0, 2.8], [s * 5.0, 14.5, 12.4, 2.4], [s * 5.0, 8.2, 12.8, 2.1]], pal.gingerMain);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 5, 8, 13], [s * 5 - 4, 0, 9], [s * 5 + 4, 10, 19], ({ point}) => {
      __w13aSweep(point, [[s * 5.0, 8.4, 12.8, 2.0], [s * 5.0, 4.8, 13.2, 1.9]], pal.honeyHighlight);
      __w13aSweep(point, [[s * 5.0, 4.6, 13.2, 1.9], [s * 5.0, 2.2, 13.6, 1.9]], pal.creamWhite);
      // Grounded cream-white mitten paw flush at y = 0..1
      box(point, s * 5 - 2, 0, 12, s * 5 + 2, 1, 17, pal.creamWhite);
      box(point, s * 5 - 1, 0, 13, s * 5 + 1, 0, 16, pal.pawPink);
    });

    // Hind leg
    part(`leg_B${side}_upper`, 'pelvis', [s * 5, 18, -12], [s * 5 - 4, 7, -17], [s * 5 + 4, 23, -7], ({ point, rod }) => {
      __w13aSweep(point, [[s * 5.0, 20.5, -12.0, 3.1], [s * 5.0, 14.0, -13.6, 2.5], [s * 5.0, 8.2, -12.4, 2.1]], pal.gingerMain);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 5, 8, -12], [s * 5 - 4, 0, -16], [s * 5 + 4, 10, -6], ({ point}) => {
      __w13aSweep(point, [[s * 5.0, 8.4, -12.4, 2.0], [s * 5.0, 4.8, -11.8, 1.9]], pal.honeyHighlight);
      __w13aSweep(point, [[s * 5.0, 4.6, -11.8, 1.9], [s * 5.0, 2.2, -11.4, 1.9]], pal.creamWhite);
      // Grounded cream-white hind mitten paw flush at y = 0..1
      box(point, s * 5 - 2, 0, -13, s * 5 + 2, 1, -8, pal.creamWhite);
      box(point, s * 5 - 1, 0, -12, s * 5 + 1, 0, -9, pal.pawPink);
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '暖炉姜橘猫',
  nameEn: 'Hearth Ginger Cat',
  lore: '常蜷卧在炉火绒毯旁的圆润姜橘虎斑猫，胸腹与四爪雪白如霜，颈系绒布领结与铜铃，步态轻盈又贪恋暖阳。',
  category: 'pet',
  baseClass: 'TameablePetArchetypeBase',
  sculptArchetype: 'pet_hearth_ginger_cat',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
