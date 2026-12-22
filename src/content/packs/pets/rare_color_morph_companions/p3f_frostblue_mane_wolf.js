import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.14,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.14, dorsalKeel: 0.11, ventralKeel: 0.08,
      flankFlat: 0.21, pearBias: 0.07, croupGroove: 0.05,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.17, 0.27, 17),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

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
      eyeGlow01: 0.25,
      eyeGlowHex: "#70dcff",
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
        -0.114,
        0,
        0.152
      ],
      "max": [
        -0.076,
        0.038,
        0.209
      ]
    },
    "center": [
      -0.095,
      0.019,
      0.1805
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "Round",
    "irisHex": "#5ae2ff",
    "eyelidHex": "#1d4276",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5ae2ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.095,
        0,
        0.152
      ],
      "max": [
        0.133,
        0.038,
        0.209
      ]
    },
    "center": [
      0.114,
      0.019,
      0.1805
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.019,
    "pupilShape": "Round",
    "irisHex": "#5ae2ff",
    "eyelidHex": "#1d4276",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#5ae2ff",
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


export const ASSET_ID = 'c9_pet_frostblue_mane_wolf';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.019;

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
  nightGlow: 0.46,
  moodTint: Object.freeze([0.35, 0.88, 1.0]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.114, 0, 0.152], max: [-0.076, 0.038, 0.209] }, center: [-0.095, 0.019, 0.1805], facing: [-1, 0, 0], voxelSize: 0.019, pupilShape: 'Round', irisHex: '#5ae2ff', eyelidHex: '#1d4276', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.095, 0, 0.152], max: [0.133, 0.038, 0.209] }, center: [0.114, 0.019, 0.1805], facing: [1, 0, 0], voxelSize: 0.019, pupilShape: 'Round', irisHex: '#5ae2ff', eyelidHex: '#1d4276', nocturnal: true },
]);

function sculptHeadWithMat(rigHandle, parent, pivot, lo, hi, draw, boneName = 'head') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(boneName, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => {
      if (color) g.set(x - a, y - b, z - c, color, mat);
    };
    const clear = (x, y, z) => {
      g.clear(x - a, y - b, z - c);
    };
    const __legacySweep = (nodes, color, mat = 1) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: mat, stepsPerSeg: 44 }
      );
    };
    const loft = (profile, start, end, shade) => {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const res = typeof shade === 'function'
              ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy))
              : shade;
            if (res == null) continue;
            if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
            else point(x, y, z, res, 1);
          }
        }
      }
    };
    draw({ point, clear, sweepLegacy: __legacySweep, loft });
  });
}


const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'guard',
  strideHz: 1.72,
  breathHz: 0.36,
  breath: 0.016,
  sway: 0.056,
  lateral: 0.028,
  counter: 0.052,
  tailLag: 0.68,
  curiosity: 0.22,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.44,
});

function makePalette() {
  return {
    silverWhite: paint('fur', 0xe8f1fa),
    iceSilver: paint('fur', 0xc2d6ec),
    frostBlue: paint('fur', 0x3474b8),
    glacierDeep: paint('fur', 0x1d4276),
    cyanHighlight: paint('fur', 0x5ea8e4),
    iceCrystalEye: paint('glaze', 0x5ae2ff),
    eyePupil: paint('glaze', 0x0e1824),
    noseBlack: paint('glaze', 0x161a22),
    saddleLeather: paint('silk', 0x2b3446),
    saddleFurTrim: paint('fur', 0xeaf2fa),
    silverBuckle: paint('metal', 0xd8e4f0),
    clawSteel: paint('ashlar', 0x3b4454),
    pawPad: paint('ashlar', 0x242a34),
    oralGumHex: 0xc26576,
    oralPalateHex: 0x9c485a,
    oralTongueHex: 0xe27d8e,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Sleek, powerful boreal direwolf mount: tucked loin, deep chest, heavy frost-mane ruff, long wolf muzzle
  return axialProfile([
    [-32, 37.0, 6.2, 6.2],
    [-22, 41.5, 9.2, 9.0],
    [-8, 41.0, 8.0, 8.2],
    [8, 42.2, 10.2, 10.6],
    [20, 45.2, 10.8, 11.2],
    [28, 51.8, 8.6, 8.8],
    [35, 56.2, 7.6, 7.2],
    [41, 55.6, 7.2, 6.6],
    [47, 53.2, 4.8, 4.6],
    [53, 52.0, 3.6, 3.6],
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
    pelvis: jointLimits('pelvis', true, { rx: [-0.36, 0.38], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
    torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.22, 0.22], rz: [-0.14, 0.14] }),
    neck: jointLimits('neck', false, { rx: [-0.62, 0.98], ry: [-0.58, 0.58], rz: [-0.28, 0.28] }),
    head: jointLimits('head', false, { rx: [-0.54, 0.74], ry: [-0.58, 0.58], rz: [-0.26, 0.26] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.58], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.45, 0.35], ry: [-0.30, 0.30], rz: [-0.35, 0.35] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.45, 0.35], ry: [-0.30, 0.30], rz: [-0.35, 0.35] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.58, 0.68], ry: [-0.66, 0.66], rz: [-0.34, 0.34] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.58, 0.62], ry: [-0.66, 0.66], rz: [-0.34, 0.34] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.58, 0.62], ry: [-0.66, 0.66], rz: [-0.34, 0.34] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.88, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.94], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.88, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.94], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.88, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.85, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.88, 0.85], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.85, 0], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'canid',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [0, -18 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [0, -18 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -18 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -18 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'mount_seat', bone: 'torso', at: [0, 11 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout_tip', bone: 'head', at: [0, -4 * vs, 18 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

function applyFrostWolfMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Heavy sweeping frostblue brush tail
  const tail = ['tail_0', 'tail_1', 'tail_2'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 3.0 - i * 0.62;
    if (a === 'sleep') {
      j.rotation.y += 0.34;
      j.rotation.x -= 0.12;
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x += 0.16 * Math.sin(ph * 1.4);
      j.rotation.y += 0.14 * Math.cos(ph);
    } else if (a === 'prowl') {
      j.rotation.x -= 0.18;
      j.rotation.y += 0.10 * Math.sin(ph * 0.7);
    } else {
      j.rotation.y += 0.22 * Math.sin(ph);
      j.rotation.x += 0.06 * Math.cos(ph * 0.8);
    }
  }

  // Ears pin back during attack/prowl and perk up in idle
  if (a === 'prowl' || a === 'attack_bite' || a === 'attack_pounce') {
    if (n.ear_L) n.ear_L.rotation.x -= 0.30;
    if (n.ear_R) n.ear_R.rotation.x -= 0.30;
  }

  // Graze lowers wolf muzzle down toward ground/stream to sniff or drink
  if (a === 'graze') {
    const sip = Math.sin(t * 4.0);
    if (n.torso) n.torso.rotation.x += 0.20;
    if (n.neck) n.neck.rotation.x += 0.78 + 0.06 * sip;
    if (n.head) n.head.rotation.x += 0.36 - 0.04 * sip;
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.06 * Math.abs(sip);
  } else if (a === 'prowl') {
    if (n.torso) n.torso.rotation.x += 0.12;
    if (n.neck) n.neck.rotation.x += 0.28;
    if (n.head) n.head.rotation.x -= 0.20;
  } else if (a === 'roar' || a === 'special') {
    // Boreal wolf howl lifting snout skyward
    const howl = 0.5 + 0.5 * Math.sin(t * 3.4);
    if (n.neck) n.neck.rotation.x -= 0.42 * howl;
    if (n.head) n.head.rotation.x -= 0.28 * howl;
    if (n.jaw) n.jaw.rotation.x += 0.40 * howl;
  } else if (a === 'attack_bite' || a === 'attack') {
    const snap = Math.max(0, Math.sin(t * 7.2));
    if (n.jaw) n.jaw.rotation.x += 0.50 * snap;
  } else if (a === 'sleep') {
    if (n.neck) {
      n.neck.rotation.x += 0.48;
      n.neck.rotation.y += 0.24;
    }
    if (n.head) n.head.rotation.x += 0.22;
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Frostblue & silver-white gradient coat with deep glacier dorsal ridge
  const wolfCoat = (x, y, z, v) => {
    if (v < -0.24) return pal.silverWhite(x, y, z);
    // Thick frostblue-to-glacier mane gradient across shoulders & neck
    if (z >= 10 && z <= 32) {
      if (v > 0.48) return pal.glacierDeep(x, y, z);
      if (v > -0.05) return pal.frostBlue(x, y, z);
      return pal.cyanHighlight(x, y, z);
    }
    if (v > 0.62) return pal.frostBlue(x, y, z);
    if (v > 0.22) return pal.iceSilver(x, y, z);
    return pal.silverWhite(x, y, z);
  };

  const jawHinge = [0, 51, 39];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 51.6 - (z - 39) * 0.10,
    tip: 53,
    baleen: false,
    skin: wolfCoat,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });
  const isOralInner = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c)) return wolfCoat(x, y, z, v);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c)) return pal.silverWhite(x, y, z);
    return c;
  };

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
      solve: applyFrostWolfMotion,
    },
  );

  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (lean muscular wolf hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -6, 1, 0.22, 2);
  part('pelvis', 'root', [0, 39, -19], [-12, 26, -34], [12, 54, pelvisPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -32, -6, wolfCoat);
    pelvisPlug.draw(loft, pal.iceSilver);
  });

  // 2. Torso (sleek ribcage + boreal fur-trimmed riding saddle with silver buckles + heavy shoulder mane ruff)
  const torsoBackPlug = loftSocketPlug(profile, -7, -1, 0.22, 4);
  const torsoFrontPlug = loftSocketPlug(profile, 21, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 39, -6], [-15, 26, torsoBackPlug.from - 2], [15, 58, torsoFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, -7, 21, wolfCoat);
    torsoBackPlug.draw(loft, pal.iceSilver);
    torsoFrontPlug.draw(loft, pal.frostBlue);

    // Boreal fur-trimmed riding saddle wrapped snugly to torso contour (z = -11..8)
    for (let z = -11; z <= 8; z++) {
      const isTrim = z === -11 || z === 8;
      const [cy, rx, ry] = profile(z);
      const xLim = Math.floor(rx);
      for (let x = -xLim; x <= xLim; x++) {
        const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
        const yTop = Math.round(cy + dy);
        const col = isTrim ? pal.saddleFurTrim : pal.saddleLeather;
        point(x, yTop, z, col(x, yTop, z));
        point(x, yTop + 1, z, col(x, yTop + 1, z));
      }
      const xSide = Math.round(rx);
      for (const s of [-1, 1]) {
        for (let y = 39; y <= 46; y++) {
          const col = (y === 39 || isTrim) ? pal.saddleFurTrim : pal.saddleLeather;
          point(s * xSide, y, z, col(s * xSide, y, z));
        }
      }
    }
    // Raised leather cantle & pommel with silver trim
    box(point, -7, 51, -10, 7, 53, -8, pal.saddleLeather);
    box(point, -6, 52, 6, 6, 54, 8, pal.saddleLeather);
    box(point, -2, 53, 7, 2, 55, 8, pal.silverBuckle);
    // Saddle girth strap wrapped smoothly around belly ellipse (zero protruding horizontal peg)
    for (const z of [0, 1]) {
      const [cy, rx, ry] = profile(z);
      for (let x = -Math.floor(rx); x <= Math.floor(rx); x++) {
        const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
        const yBot = Math.round(cy - dy);
        point(x, yBot, z, pal.saddleLeather(x, yBot, z));
      }
    }
    const [, rxMid] = profile(0);
    for (const s of [-1, 1]) {
      const xb = s * Math.round(rxMid);
      box(point, xb, 41, -1, xb, 44, 2, pal.silverBuckle);
    }

    // Thick bristling frostblue-to-silver shoulder mane ruff
    for (const s of [-1, 1]) {
      __w13aSweep(point, [[s * 9.5, 49, 17, 3.2], [s * 12.2, 46, 12, 2.6], [s * 11.8, 43, 8, 2.0]], pal.frostBlue);
      __w13aSweep(point, [[s * 8.0, 52, 19, 3.0], [s * 10.6, 50, 14, 2.4]], pal.cyanHighlight);
      __w13aSweep(point, [[s * 6.0, 38, 20, 2.8], [s * 8.5, 35, 16, 2.2]], pal.silverWhite);
    }
    __w13aSweep(point, [[0, 54, 19, 3.4], [0, 56, 13, 2.8], [0, 54, 8, 2.2]], pal.glacierDeep);
  });

  // 3. Neck (thick frostblue & silver-white mane collar + silver-clasped chest strap)
  const neckBackPlug = loftSocketPlug(profile, 21, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 35, 1, 0.22, 2);
  part('neck', 'torso', [0, 45, 22], [-14, 34, neckBackPlug.from - 2], [14, 66, neckFrontPlug.to + 2], ({ point, loft }) => {
    __w13aLoft(point, profile, 21, 35, wolfCoat);
    neckBackPlug.draw(loft, pal.frostBlue);
    neckFrontPlug.draw(loft, pal.iceSilver);
    // Layered frostblue & silver mane tufts flaring around neck
    for (const s of [-1, 1]) {
      __w13aSweep(point, [[s * 7.5, 53, 27, 3.2], [s * 11.2, 50, 22, 2.6]], pal.frostBlue);
      __w13aSweep(point, [[s * 6.5, 47, 29, 2.8], [s * 9.8, 44, 24, 2.4]], pal.silverWhite);
    }
    __w13aSweep(point, [[0, 58, 30, 3.0], [0, 61, 24, 2.8], [0, 59, 19, 2.4]], pal.glacierDeep);
    // Leather breastplate collar & silver clasp
    box(point, -3, 41, 28, 3, 45, 30, pal.silverBuckle);
  });

  // 4. Head (noble boreal wolf skull, icy crystal-blue eyes, frost-white cheek ruffs, black wolf nose)
  const headPlug = loftSocketPlug(profile, 35, -1, 0.22, 2);
  sculptHeadWithMat(r, 'neck', [0, 55, 35], [-11, 45, headPlug.from - 2], [11, 65, 56], ({ point, clear, loft }) => {
    // Cheek housing rod before headPlug & loft so jaw hinge stays sealed
    __w13aSweep(point, [[-5.6, 52.5, 39.0, 4.0], [5.6, 52.5, 39.0, 4.0]], pal.iceSilver);
    headPlug.draw(loft, pal.iceSilver);
    __w13aLoft(point, profile, 35, 53, shadeUpperHead);
    for (const s of [-1, 1]) {
      // Option B recessed living ice-crystal wolf eyes (cleared first)
      for (let ey = 54; ey <= 58; ey++) {
        for (let ez = 42; ez <= 46; ez++) {
          clear(s * 5, ey, ez);
          clear(s * 6, ey, ez);
        }
      }
      // Solid dark backing inside orbital socket
      for (let ey = 55; ey <= 56; ey++) {
        for (let ez = 43; ez <= 45; ez++) {
          point(s * 4, ey, ez, 0x0b1420);
        }
      }
      // Layered orthogonal eye_cornea (ice-crystal iris, dark pupil, bright glint)
      for (let ey = 55; ey <= 56; ey++) {
        for (let ez = 43; ez <= 45; ez++) {
          const isPupil = ey === 56 && ez === 44;
          const isGlint = ey === 56 && ez === 45;
          const col = isGlint
            ? 0xe8fbff
            : (isPupil ? pal.eyePupil(s * 5, ey, ez) : pal.iceCrystalEye(s * 5, ey, ez));
          point(s * 5, ey, ez, col, 'eye_cornea');
          if (ez <= 44) point(s * 6, ey, ez, col, 'eye_cornea');
        }
      }
      // Upper eyelid shutter & 1-voxel brow ridge
      for (let ez = 42; ez <= 46; ez++) {
        point(s * 5, 57, ez, pal.glacierDeep(s * 5, 57, ez), 'eyelid_skin');
        point(s * 6, 57, ez, pal.frostBlue(s * 6, 57, ez), 'eyelid_skin');
        point(s * 5, 58, ez, pal.silverWhite(s * 5, 58, ez), 'eyelid_skin');
      }
      // Swept silver-white cheek fur ruffs
      __w13aSweep(point, [[s * 6.0, 53.5, 39.5, 2.2], [s * 8.6, 52.0, 36.5, 1.8]], pal.silverWhite);
    }
    // Interior-only sealed throat (z = 39..40) wrapped in silver cheek/chin fur & arched palate vault (z = 46..50)
    for (let z = 39; z <= 40; z++) {
      for (let x = -3; x <= 3; x++) point(x, 48, z, pal.silverWhite(x, 48, z));
      for (let y = 49; y <= 53; y++) {
        for (const sx of [-3, 3]) point(sx, y, z, pal.iceSilver(sx, y, z));
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 46; z <= 50; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 54 : 52;
        for (let y = 45; y < yRoof; y++) clear(x, y, z);
        if (ax === 2) {
          for (let y = 52; y <= 54; y++) point(x, y, z, pal.silverWhite(x, y, z));
        } else {
          point(x, 54, z, ax === 0 ? pal.oralPalateHex : pal.silverWhite(x, 54, z));
          point(x, 55, z, pal.iceSilver(x, 55, z));
        }
      }
    }
    // Glossy black wolf nose embedded solidly into snout tip
    box(point, -2, 51, 52, 2, 53, 54, pal.noseBlack);
  });

  // 5. Pointed Alert Boreal Wolf Ears (ear_L, ear_R)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`ear_${side}`, 'head', [s * 5, 61, 38], [s * 5 - 4, 59, 34], [s * 5 + 4, 71, 42], ({ point}) => {
      __w13aSweep(point, [[s * 4.8, 61.0, 38.0, 2.4], [s * 5.8, 65.5, 37.8, 1.9], [s * 6.2, 69.0, 37.6, 1.2]], pal.frostBlue);
      box(point, s * 5, 62, 39, s * 6, 66, 39, pal.silverWhite);
    });
  }

  // 6. Articulated Wolf Jaw (OralSculpt lower jaw lofted solidly onto profile)
  sculptHeadWithMat(r, 'head', jawHinge, [-6, 46, 38], [6, 54, 54], ({ point, clear, loft }) => {
    __w13aLoft(point, profile, 39, 53, shadeLowerJaw);
    for (let z = 46; z <= 50; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 51 : 49;
        for (let y = yTop + 1; y <= 54; y++) clear(x, y, z);
        if (ax === 2) {
          for (let y = 48; y <= 51; y++) point(x, y, z, pal.silverWhite(x, y, z));
        } else {
          point(x, 48, z, pal.silverWhite(x, 48, z));
          point(x, 49, z, ax === 0 ? pal.oralTongueHex : pal.silverWhite(x, 49, z));
        }
      }
    }
  }, 'jaw');

  // 7. Big Fluffy 3-Segment Frostblue-Tipped Brush Tail (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 39, -31], [-7, 29, -45], [7, 46, -28], ({ point, rod }) => {
    __w13aSweep(point, [[0, 39.0, -30.5, 4.4], [0, 36.4, -37.0, 4.8], [0, 34.4, -43.0, 4.6]], pal.silverWhite);
  });
  part('tail_1', 'tail_0', [0, 34, -43], [-7, 25, -57], [7, 42, -40], ({ point, rod }) => {
    __w13aSweep(point, [[0, 34.4, -42.5, 4.6], [0, 33.4, -49.0, 4.4], [0, 33.8, -55.0, 3.8]], pal.cyanHighlight);
  });
  part('tail_2', 'tail_1', [0, 34, -55], [-6, 27, -67], [6, 42, -52], ({ point, rod }) => {
    __w13aSweep(point, [[0, 33.8, -54.5, 3.8], [0, 35.4, -60.5, 3.0], [0, 37.4, -64.8, 1.9]], pal.frostBlue);
  });

  // 8. Powerful Wolf Legs & Claws (even-Y lower pivots at y = 18, lo[1] = 0, solid paws at y = 0..2)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Front leg
    part(`leg_F${side}_upper`, 'torso', [s * 8, 36, 16], [s * 8 - 5, 17, 10], [s * 8 + 5, 44, 22], ({ point, rod }) => {
      __w13aSweep(point, [[s * 8.0, 40.0, 16.0, 4.2], [s * 8.0, 29.0, 16.4, 3.4], [s * 8.0, 18.4, 16.8, 2.8]], pal.iceSilver);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 8, 18, 17], [s * 8 - 5, 0, 12], [s * 8 + 5, 21, 25], ({ point}) => {
      __w13aSweep(point, [[s * 8.0, 18.6, 16.8, 2.8], [s * 8.0, 10.0, 17.2, 2.5], [s * 8.0, 3.0, 17.8, 2.5]], pal.silverWhite);
      // Solid wolf paw flush at y = 0..2 with steel-grey claws
      box(point, s * 8 - 3, 0, 15, s * 8 + 3, 2, 22, pal.silverWhite);
      box(point, s * 8 - 2, 0, 16, s * 8 + 2, 0, 21, pal.pawPad);
      for (const dx of [-2, 0, 2]) {
        box(point, s * 8 + dx, 0, 23, s * 8 + dx, 1, 24, pal.clawSteel);
      }
    });

    // Hind leg
    part(`leg_B${side}_upper`, 'pelvis', [s * 8, 36, -19], [s * 8 - 5, 17, -27], [s * 8 + 5, 44, -12], ({ point, rod }) => {
      __w13aSweep(point, [[s * 8.0, 40.0, -19.0, 4.6], [s * 8.0, 28.5, -22.2, 3.6], [s * 8.0, 18.4, -20.5, 2.9]], pal.iceSilver);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 8, 18, -20], [s * 8 - 5, 0, -25], [s * 8 + 5, 21, -12], ({ point}) => {
      __w13aSweep(point, [[s * 8.0, 18.6, -20.5, 2.8], [s * 8.0, 10.0, -19.5, 2.5], [s * 8.0, 3.0, -18.5, 2.5]], pal.silverWhite);
      // Solid hind wolf paw flush at y = 0..2 with steel-grey claws
      box(point, s * 8 - 3, 0, -21, s * 8 + 3, 2, -14, pal.silverWhite);
      box(point, s * 8 - 2, 0, -20, s * 8 + 2, 0, -15, pal.pawPad);
      for (const dx of [-2, 0, 2]) {
        box(point, s * 8 + dx, 0, -13, s * 8 + dx, 1, -12, pal.clawSteel);
      }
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

export const MOTION_FIT = Object.freeze(makeMotionFit());

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '霜蓝披毛狼',
  nameEn: 'Frostblue Mane Wolf',
  lore: '罕见出没于北境冰川林线的稀有异色巨狼坐骑，颈肩披覆冰霜蔚蓝与银白渐变的厚重鬃毛，双目如冰晶澄澈，披挂毛皮镶银扣骑鞍踏雪无声。',
  category: 'mount',
  baseClass: 'TameableMountArchetypeBase',
  sculptArchetype: 'direwolf_mount',
  rigCategory: 'quadruped',
  sizeTier: 'large_mount',
  habitatMedium: 'terrestrial',
  dietType: 'carnivore',
  voxelSize: VOXEL_SIZE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
