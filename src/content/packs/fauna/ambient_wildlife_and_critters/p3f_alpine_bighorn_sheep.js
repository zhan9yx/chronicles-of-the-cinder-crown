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
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#544438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8b654",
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
        -0.096,
        -0.016,
        0.064
      ],
      "max": [
        -0.064,
        0.064,
        0.144
      ]
    },
    "center": [
      -0.08,
      0.024,
      0.104
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": 7299667,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.08,
        -0.016,
        0.064
      ],
      "max": [
        0.112,
        0.064,
        0.144
      ]
    },
    "center": [
      0.096,
      0.024,
      0.104
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": 7299667,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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


export const ASSET_ID = 'c10_amb_alpine_bighorn_sheep';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.016;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_charge',
  'attack_stomp',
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
      min: Object.freeze([-0.096, -0.016, 0.064]),
      max: Object.freeze([-0.064, 0.064, 0.144]),
    }),
    center: Object.freeze([-0.08, 0.024, 0.104]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd99b26,
    eyelidHex: 0x6f6253,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, -0.016, 0.064]),
      max: Object.freeze([0.112, 0.064, 0.144]),
    }),
    center: Object.freeze([0.096, 0.024, 0.104]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd99b26,
    eyelidHex: 0x6f6253,
    nocturnal: false,
  }),
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.78,
  breathHz: 0.38,
  breath: 0.014,
  sway: 0.048,
  lateral: 0.022,
  counter: 0.045,
  tailLag: 0.45,
  curiosity: 0.16,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.52,
  intelligenceTier: 'Low',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
});

function makePalette() {
  return {
    coatGreyBrown: paint('fur', 0x7b6d60),
    coatWarm: paint('fur', 0x8f7e6e),
    coatDark: paint('fur', 0x4f453d),
    coatCream: paint('fur', 0xe8dfd0),
    hornLight: paint('ashlar', 0xc9b38c),
    hornGroove: paint('ashlar', 0x8a7554),
    hoofSlate: paint('ashlar', 0x22252a),
    eyeAmber: paint('glaze', 0xd69f2a),
    noseDark: paint('ashlar', 0x2c2624),
    oralGumHex: 0x7d3a42,
    oralPalateHex: 0x5c272e,
    oralTongueHex: 0xb85866,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  return axialProfile([
    [-24, 36.0, 7.6, 7.6],
    [-15, 38.0, 10.6, 10.0],
    [-3, 37.0, 10.2, 10.2],
    [9, 38.0, 11.4, 11.0],
    [18, 40.0, 9.6, 9.6],
    [24, 46.5, 6.8, 7.2],
    [30, 52.0, 5.8, 6.0],
    [34, 53.0, 5.4, 5.6],
  ]);
}

function makeHeadProfile() {
  // Strictly ascending Z tuples for ovine cranium and tapered muzzle
  return axialProfile([
    [23, 51.0, 5.2, 5.4],
    [29, 53.0, 5.6, 5.8],
    [34, 52.0, 5.2, 5.4],
    [39, 49.5, 4.0, 4.4],
    [44, 47.5, 3.0, 3.4],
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
    pelvis: jointLimits('pelvis', true, { rx: [-0.26, 0.28], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
    torso: jointLimits('torso', false, { rx: [-0.26, 0.28], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
    neck: jointLimits('neck', false, { rx: [-0.45, 0.95], ry: [-0.50, 0.50], rz: [-0.28, 0.28] }),
    head: jointLimits('head', false, { rx: [-0.45, 0.72], ry: [-0.55, 0.55], rz: [-0.26, 0.26] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.45], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.45, 0.55], ry: [-0.45, 0.45], rz: [-0.25, 0.25] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.85, 0.90], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.15], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_FL_hoof: jointLimits('leg_FL_hoof', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.85, 0.90], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.15], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_FR_hoof: jointLimits('leg_FR_hoof', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.85, 0.85], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.95, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BL_hoof: jointLimits('leg_BL_hoof', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.85, 0.85], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.95, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BR_hoof: jointLimits('leg_BR_hoof', false, { rx: [-0.55, 0.55], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'ungulate',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower', 'leg_FL_hoof'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower', 'leg_FR_hoof'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower', 'leg_BL_hoof'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower', 'leg_BR_hoof'], at: [0, -6 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'horn_crown', bone: 'head', at: [0, 9 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'muzzle', bone: 'head', at: [0, -4.5 * vs, 15 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyBighornMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  if (n.tail_0) {
    n.tail_0.rotation.y += 0.16 * Math.sin(t * 3.0);
    n.tail_0.rotation.x += 0.08 * Math.cos(t * 2.2);
  }

  // Graze lowers head and muzzle toward alpine lichen with rhythmic chewing
  if (a === 'graze') {
    const chew = Math.sin(t * 4.4);
    if (n.neck) n.neck.rotation.x += 0.68 + 0.08 * Math.sin(t * 1.1);
    if (n.head) n.head.rotation.x += 0.34 - 0.05 * Math.sin(t * 1.1);
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.09 * Math.abs(chew);
  } else if (a === 'attack_charge' || a === 'attack' || a === 'special') {
    // Classic bighorn ram horn-lowering headbutt charge
    const ram = Math.sin(t * 5.6);
    if (n.neck) n.neck.rotation.x += 0.38 + 0.14 * ram;
    if (n.head) n.head.rotation.x += 0.32 + 0.10 * ram;
  } else if (a === 'roar') {
    if (n.neck) n.neck.rotation.x -= 0.18;
    if (n.jaw) n.jaw.rotation.x += 0.26 * Math.max(0, Math.sin(t * 5.0));
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.42;
    if (n.head) n.head.rotation.x += 0.22;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const bodyProfile = makeBodyProfile();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const sheepBodySkin = (x, y, z, v, u) => {
    // Iconic bright cream rump patch on posterior hindquarters
    if (z <= -17 && v > -0.35 && Math.abs(u) < 0.85) return pal.coatCream(x, y, z);
    // Cream-white underbelly
    if (v < -0.45) return pal.coatCream(x, y, z);
    // Dark slate-brown dorsal stripe and brisket
    if (v > 0.72 && Math.abs(x) <= 2) return pal.coatDark(x, y, z);
    if (z >= 14 && v < 0.15) return pal.coatDark(x, y, z);
    return ((x + y + z) & 3) === 0 ? pal.coatWarm(x, y, z) : pal.coatGreyBrown(x, y, z);
  };

  const sheepHeadSkin = (x, y, z, v) => {
    // Cream-white alpine sheep muzzle
    if (z >= 39) return pal.coatCream(x, y, z);
    if (v < -0.35) return pal.coatCream(x, y, z);
    return pal.coatGreyBrown(x, y, z);
  };

  const jawHinge = [0, 48, 32];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: z => 49.6 - (z - 32) * 0.22,
    tip: 44,
    baleen: false,
    skin: sheepHeadSkin,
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
      solve: applyBighornMotion,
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

  // 1. Pelvis (muscular alpine hindquarters + bright cream rump patch)
  const pelvisPlug = loftSocketPlug(bodyProfile, -1, 1, 0.22, 2);
  part('pelvis', 'root', [0, 37, -14], [-13, 24, -26], [13, 50, pelvisPlug.to + 2], ({ loft }) => {
    loft(bodyProfile, -24, -1, sheepBodySkin);
    pelvisPlug.draw(loft, pal.coatDark);
  });

  // 2. Torso (stocky alpine wool barrel & deep mountain chest)
  const torsoBackPlug = loftSocketPlug(bodyProfile, -2, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(bodyProfile, 18, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 37, 0], [-14, 24, torsoBackPlug.from - 2], [14, 52, torsoFrontPlug.to + 2], ({ loft }) => {
    loft(bodyProfile, -2, 18, sheepBodySkin);
    torsoBackPlug.draw(loft, pal.coatDark);
    torsoFrontPlug.draw(loft, pal.coatDark);
  });

  // 3. Neck (sturdy ram neck with thick winter ruff)
  const neckBackPlug = loftSocketPlug(bodyProfile, 18, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(bodyProfile, 29, 1, 0.16, 2);
  part('neck', 'torso', [0, 41, 18], [-10, 31, neckBackPlug.from - 2], [10, 60, neckFrontPlug.to + 2], ({ loft }) => {
    loft(bodyProfile, 18, 29, sheepBodySkin);
    neckBackPlug.draw(loft, pal.coatDark);
    neckFrontPlug.draw(loft, pal.coatDark);
  });

  // 4. Head (ovine skull, OralSculpt upper mouth, massive ribbed spiral bighorn horns, ears & amber eyes)
  const headPlug = loftSocketPlug(headProfile, 29, -1, 0.20, 2);
  partEye('head', 'neck', [0, 52, 29], [-18, 42, 16], [18, 67, 46], (ops, setMat, clearMat) => {
    const { point, rod, loft } = ops;
    loft(headProfile, 29, 44, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === pal.oralPalateHex || col === pal.oralGumHex) {
        return sheepHeadSkin(x, y, z, v);
      }
      return col;
    });
    headPlug.draw(loft, pal.coatDark);
    mouth.dentition(ops, true);

    // Massive thick ribbed curved bighorn horns curling up, back, outward, down & forward
    const hornPaint = (x, y, z) => ((((Math.round(x) + Math.round(y) + Math.round(z)) % 3) === 0) ? pal.hornGroove(x, y, z) : pal.hornLight(x, y, z));
    for (const side of [-1, 1]) {
      rod([
        [side * 2.5, 57.5, 31, 3.3],
        [side * 7.5, 62.5, 25, 3.1],
        [side * 13.0, 58.0, 20, 2.7],
        [side * 14.5, 50.0, 24, 2.3],
        [side * 13.0, 46.5, 33, 1.9],
        [side * 11.0, 49.5, 39, 1.3],
      ], hornPaint);

      // Alert lateral ovine ears tucked beneath horn curve
      rod([[side * 5.2, 54.0, 29, 1.4], [side * 8.8, 53.5, 27, 1.0]], pal.coatGreyBrown);
      // Golden-amber horizontal-pupil eyes (semantic eyelid rim + exposed cornea)
      for (let x = Math.min(side * 5, side * 6); x <= Math.max(side * 5, side * 6); x++) {
        for (let y = 51; y <= 55; y++) {
          for (let z = 33; z <= 37; z++) {
            clearMat(x, y, z);
            setMat(x, y, z, 0x161414, 1);
            const isCore = y >= 52 && y <= 54 && z >= 34 && z <= 36;
            if (isCore) setMat(x, y, z, pal.eyeAmber, 'eye_cornea');
            else if (y >= 54 || y <= 51 || z === 33 || z === 37) setMat(x, y, z, pal.coatGreyBrown, 'eyelid_skin');
          }
        }
      }
    }
    // Interior-only sealed throat bulkhead (z = 32..33) wrapped in cream/coat fur & vaulted upper palate
    for (let z = 32; z <= 33; z++) {
      for (let x = -3; x <= 3; x++) point(x, 45, z, pal.coatCream(x, 45, z));
      for (let y = 46; y <= 50; y++) {
        for (const sx of [-3, 3]) point(sx, y, z, pal.coatGreyBrown(sx, y, z));
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 39; z <= 41; z++) {
      for (let y = 42; y <= 50; y++) clearMat(0, y, z);
      point(0, 51, z, pal.oralPalateHex);
    }
    // Dark velvety alpine nose
    box(point, -1, 47, 44, 1, 49, 45, pal.noseDark);
  });

  // 5. Jaw (OralSculpt lower jaw + solid cream muzzle chin for LOD1 robustness)
  partEye('jaw', 'head', jawHinge, [-6, 42, 33], [6, 51, 45], (ops, _setMat, clearMat) => {
    const { point, loft } = ops;
    // Solid lower chin beneath oral cavity (guarantees non-empty LOD1 without flattening tongue trough)
    box(point, -3, 44, 33, 3, 45, 42, pal.coatCream);
    loft(headProfile, jawHinge[2] + 1, 44, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === pal.oralTongueHex || col === pal.oralGumHex) {
        return pal.coatCream(x, y, z);
      }
      return col;
    });
    mouth.dentition(ops, false);
    for (let z = 39; z <= 41; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = ax === 2 ? 47 : 45;
        for (let y = topY + 1; y <= 51; y++) clearMat(x, y, z);
        if (ax === 2) {
          for (let y = 44; y <= 47; y++) point(x, y, z, pal.coatCream(x, y, z));
        } else {
          point(x, 44, z, pal.coatCream(x, 44, z));
          point(x, 45, z, ax === 0 ? pal.oralTongueHex : pal.coatCream(x, 45, z));
        }
      }
    }
  });

  // 6. Short Dark-Tipped Alpine Sheep Tail
  part('tail_0', 'pelvis', [0, 38, -24], [-4, 30, -30], [4, 41, -22], ({ rod }) => {
    rod([[0, 38, -24, 2.2], [0, 33, -27, 1.6]], pal.coatDark);
  });

  // 7. Four Sure-Footed 3-Segment Ungulate Legs (split hooves strictly flush at y = 0 on LOD0 & LOD1)
  // Using even hoof pivot Y = 6 and lo[1] = 0 ensures anchor[1] = 6 (even), so y = 0..1 maps to exact world y = 0 on both LOD0 & LOD1.
  const legs = [
    { key: 'FL', parent: 'torso', hip: [-8, 33, 12], knee: [-8, 19, 13], ankle: [-8, 6, 12], footZ: 13 },
    { key: 'FR', parent: 'torso', hip: [8, 33, 12], knee: [8, 19, 13], ankle: [8, 6, 12], footZ: 13 },
    { key: 'BL', parent: 'pelvis', hip: [-8, 34, -16], knee: [-8, 19, -20], ankle: [-8, 6, -18], footZ: -17 },
    { key: 'BR', parent: 'pelvis', hip: [8, 34, -16], knee: [8, 19, -20], ankle: [8, 6, -18], footZ: -17 },
  ];

  for (const leg of legs) {
    const [hx, hy, hz] = leg.hip;
    const [kx, ky, kz] = leg.knee;
    const [ax, ay, az] = leg.ankle;

    part(
      `leg_${leg.key}_upper`,
      leg.parent,
      leg.hip,
      [hx - 5, ky - 4, Math.min(hz, kz) - 5],
      [hx + 5, hy + 5, Math.max(hz, kz) + 5],
      ({ rod }) => {
        rod([[hx, hy, hz, 3.6], [kx, ky, kz, 2.5]], pal.coatGreyBrown);
      },
    );

    part(
      `leg_${leg.key}_lower`,
      `leg_${leg.key}_upper`,
      leg.knee,
      [kx - 4, ay - 3, Math.min(kz, az) - 4],
      [kx + 4, ky + 4, Math.max(kz, az) + 4],
      ({ rod }) => {
        rod([[kx, ky, kz, 2.4], [ax, ay, az, 2.0]], pal.coatDark);
      },
    );

    part(
      `leg_${leg.key}_hoof`,
      `leg_${leg.key}_lower`,
      leg.ankle,
      [ax - 4, 0, Math.min(az, leg.footZ) - 4],
      [ax + 4, ay + 3, Math.max(az, leg.footZ) + 4],
      ({ point, rod }) => {
        rod([[ax, ay, az, 1.9], [ax, 3, leg.footZ, 2.2]], pal.coatDark);
        // Hardened non-slip split cloven hooves strictly flush at y = 0 and y = 1 (survives LOD1 step=2 at lo[1]=0)
        box(point, ax - 2, 0, leg.footZ - 2, ax + 2, 2, leg.footZ + 2, pal.hoofSlate);
        // Twin front cloven toes separated by central cleft at z + 3
        box(point, ax - 2, 0, leg.footZ + 2, ax - 1, 2, leg.footZ + 3, pal.hoofSlate);
        box(point, ax + 1, 0, leg.footZ + 2, ax + 2, 2, leg.footZ + 3, pal.hoofSlate);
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
  name: '高山弯角岩羊',
  nameEn: 'Alpine Curved-Horn Cliff Sheep',
  category: 'fauna',
  rigCategory: 'quadruped',
  sizeTier: 'medium_herd_predator',
  ecologicalGroup: 'alpine_arid_nocturnal',
  polityId: 'commonwealth_copperanvil',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  voxelSizeMeters: VOXEL_SIZE,
  lore: '如履平地攀行于陡峭花岗岩壁与雪线碎石坡的灰褐岩羊，双蹄外缘坚硬防滑，头顶粗壮弯角啃食高山地衣。',
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'alpine_arid_nocturnal', 'bighorn_sheep', 'ungulate']),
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
