import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, loftSocketPlug, createAnatomicalSculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.007,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0bc52",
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
        -0.028,
        0,
        0.042
      ],
      "max": [
        -0.014,
        0.014,
        0.056
      ]
    },
    "center": [
      -0.021,
      0.007,
      0.049
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.007,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#a63a1e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.021,
        0,
        0.042
      ],
      "max": [
        0.035,
        0.014,
        0.056
      ]
    },
    "center": [
      0.028,
      0.007,
      0.049
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.007,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#a63a1e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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


export const ASSET_ID = 'c9_pet_mapleleaf_tail_squirrel';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.007;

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

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: false, nightGlow: 0.14, moodTint: Object.freeze([0.38, 0.22, 0.14]) });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.028, 0, 0.042], max: [-0.014, 0.014, 0.056] }, center: [-0.021, 0.007, 0.049], facing: [-1, 0, 0], voxelSize: 0.007, pupilShape: 'Round', irisHex: '#161214', eyelidHex: '#a63a1e', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.021, 0, 0.042], max: [0.035, 0.014, 0.056] }, center: [0.028, 0.007, 0.049], facing: [1, 0, 0], voxelSize: 0.007, pupilShape: 'Round', irisHex: '#161214', eyelidHex: '#a63a1e', nocturnal: false },
]);

function partMatOptB(boneFn, name, parent, pivot, lo, hi, draw, safeRodOffset = false) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      if (mat) g.set(ix, iy, iz, color, mat);
      else g.set(ix, iy, iz, color);
    };
    const clear = (x, y, z) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      g.clear(ix, iy, iz);
    };
    const sweep = (pts, colFn, opts) => {
      const localPts = pts.map((p) => ({
        x: p.x - a,
        y: p.y - b,
        z: p.z - c,
        rx: p.rx ?? p.r ?? 1.5,
        ryTop: p.ryTop ?? p.r ?? 1.5,
        ryBot: p.ryBot ?? p.r ?? 1.5,
      }));
      sweepTransportTube(
        (lx, ly, lz, col) => point(Math.round(lx + a), Math.round(ly + b), Math.round(lz + c), col),
        localPts,
        (lx, ly, lz) => (typeof colFn === 'function' ? colFn(lx + a, ly + b, lz + c) : colFn),
        opts ?? { stepsPerSeg: 24 },
      );
    };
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
    draw({ point, clear, sweep, loft, g });
  });
}

const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'quadruped',
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'guard',
  strideHz: 1.95,
  breathHz: 0.56,
  breath: 0.015,
  sway: 0.068,
  lateral: 0.032,
  counter: 0.056,
  tailLag: 0.72,
  curiosity: 0.30,
  windup: 0.22,
  strike: 0.13,
  recovery: 0.38,
});

function makePalette() {
  return {
    autumnCrimson: paint('fur', 0xb63a22),
    mapleDeep: paint('fur', 0x8f2816),
    mapleScarlet: paint('fur', 0xcf4122),
    mapleFlame: paint('fur', 0xe66c24),
    mapleGoldTip: paint('fur', 0xf2aa34),
    creamBelly: paint('fur', 0xf5ebd8),
    earPink: paint('ashlar', 0xe49da2),
    noseRose: paint('glaze', 0x8c423a),
    eyeDark: paint('glaze', 0x161214),
    eyeGlint: paint('glaze', 0xfafcff),
    toothIvory: paint('ashlar', 0xf7f2e4),
    ribbonMoss: paint('silk', 0x4a783c),
    charmGold: paint('metal', 0xe8a832),
    pawPink: paint('ashlar', 0xdca4a8),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0xa24c58,
    oralTongueHex: 0xe68492,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Agile arched squirrel torso, plush rounded cheeks, compact tapered rodent muzzle
  return axialProfile([
    [-17, 13.5, 4.8, 4.8],
    [-10, 17.5, 7.2, 7.2],
    [-2, 17.0, 6.4, 6.4],
    [7, 16.8, 6.2, 6.2],
    [14, 18.6, 5.4, 5.4],
    [19, 22.8, 5.0, 5.0],
    [24, 25.4, 5.8, 5.4],
    [28, 24.8, 5.4, 5.0],
    [32, 23.4, 3.8, 3.6],
    [35, 22.6, 2.6, 2.6],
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
    pelvis: jointLimits('pelvis', true),
    torso: jointLimits('torso', false, { rx: [-0.42, 0.44], ry: [-0.38, 0.38], rz: [-0.24, 0.24] }),
    neck: jointLimits('neck', false, { rx: [-0.56, 0.96], ry: [-0.62, 0.62], rz: [-0.30, 0.30] }),
    head: jointLimits('head', false, { rx: [-0.52, 0.74], ry: [-0.62, 0.62], rz: [-0.28, 0.28] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.48], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.65, 0.72], ry: [-0.58, 0.58], rz: [-0.32, 0.32] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.65, 0.68], ry: [-0.58, 0.58], rz: [-0.32, 0.32] }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.65, 0.68], ry: [-0.58, 0.58], rz: [-0.32, 0.32] }),
    tail_3: jointLimits('tail_3', false, { rx: [-0.65, 0.68], ry: [-0.58, 0.58], rz: [-0.32, 0.32] }),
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
    preset: 'plantigrade',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -6 * vs, 2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'pet_head_pat', bone: 'head', at: [0, 6 * vs, 3 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout_tip', bone: 'head', at: [0, -2 * vs, 11 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'maple_plume_tip', bone: 'tail_3', at: [0, 8 * vs, 6 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyMapleSquirrelMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Signature mapleleaf plume tail bounce & autumn flutter
  const tail = ['tail_0', 'tail_1', 'tail_2', 'tail_3'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 4.4 - i * 0.58;
    if (a === 'sleep') {
      j.rotation.x += 0.22;
      j.rotation.y += 0.16;
    } else if (a === 'run' || a === 'attack_pounce') {
      j.rotation.x += 0.18 * Math.sin(ph * 1.4);
      j.rotation.y += 0.14 * Math.cos(ph);
    } else if (a === 'special' || a === 'roar') {
      // Excited maple-tail puff & shake
      j.rotation.x += 0.24 * Math.sin(ph * 1.8);
      j.rotation.y += 0.22 * Math.cos(ph * 1.5);
    } else {
      j.rotation.x += 0.10 * Math.sin(ph);
      j.rotation.y += 0.12 * Math.cos(ph * 0.85);
    }
  }

  // Graze lowers head close to ground for rapid acorn / maple-seed nibbling
  if (a === 'graze') {
    const nibble = Math.sin(t * 7.2);
    if (n.torso) n.torso.rotation.x += 0.18;
    if (n.neck) n.neck.rotation.x += 0.68 + 0.06 * nibble;
    if (n.head) n.head.rotation.x += 0.36 - 0.04 * nibble;
    if (n.jaw) n.jaw.rotation.x += 0.12 + 0.10 * Math.abs(nibble);
  } else if (a === 'special' || a === 'roar') {
    if (n.torso) n.torso.rotation.x -= 0.22;
    if (n.neck) n.neck.rotation.x -= 0.20;
    if (n.jaw) n.jaw.rotation.x += 0.24 * Math.abs(Math.sin(t * 6.0));
  } else if (a === 'attack_bite' || a === 'attack') {
    const nip = Math.max(0, Math.sin(t * 7.8));
    if (n.jaw) n.jaw.rotation.x += 0.38 * nip;
  } else if (a === 'sleep') {
    if (n.neck) {
      n.neck.rotation.x += 0.44;
      n.neck.rotation.y += 0.24;
    }
    if (n.head) n.head.rotation.x += 0.24;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Autumn maple-russet fur with deep chestnut dorsal tone and soft cream chest/belly
  const squirrelSkin = (x, y, z, v) => {
    if (v < -0.18 || (z >= 10 && z <= 22 && v < 0.18)) {
      return pal.creamBelly(x, y, z);
    }
    if (v > 0.62) return pal.mapleDeep(x, y, z);
    if (v > 0.20) return pal.autumnCrimson(x, y, z);
    return pal.mapleScarlet(x, y, z);
  };

  const jawHinge = [0, 22, 25];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 23.4 - (z - 25) * 0.06,
    tip: 35,
    baleen: false,
    skin: squirrelSkin,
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
      solve: applyMapleSquirrelMotion,
    },
  );

const _w14ResolveMat_LUT = [
  [182, 58, 34, 'fur', null],
  [143, 40, 22, 'fur', null],
  [207, 65, 34, 'fur', null],
  [230, 108, 36, 'fur', null],
  [242, 170, 52, 'fur', null],
  [245, 235, 216, 'fur', null],
  [228, 157, 162, 'skin_living', null],
  [140, 66, 58, 'skin_living', null],
  [220, 164, 168, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [162, 76, 88, 'skin_living', null],
  [230, 132, 146, 'skin_living', null],
  [247, 242, 228, 'plaster', null],
  [74, 120, 60, 'fabric', null],
  [232, 168, 50, 'brass', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  _i6w14WrapRigMaterials(r, 'fur', (bn, p) => _w14ResolveMat(bn, p.r, p.g, p.b, 'fur'));

  const part = createAnatomicalSculptor({ bone: r.bone });

  // 1. Pelvis (rounded agile hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -3, 1, 0.22, 2);
  part('pelvis', 'root', [0, 16, -10], [-9, 9, -19], [9, 26, pelvisPlug.to + 2], ({ loft }) => {
    loft(profile, -17, -3, squirrelSkin);
    pelvisPlug.draw(loft, pal.autumnCrimson);
  });

  // 2. Torso (arched lithe autumn squirrel spine + cream chest)
  const torsoBackPlug = loftSocketPlug(profile, -4, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 14, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 17, 3], [-9, 9, torsoBackPlug.from - 2], [9, 25, torsoFrontPlug.to + 2], ({ loft }) => {
    loft(profile, -4, 14, squirrelSkin);
    torsoBackPlug.draw(loft, pal.autumnCrimson);
    torsoFrontPlug.draw(loft, pal.creamBelly);
  });

  // 3. Neck (compact agile neck + forest-moss ribbon & tiny maple-gold charm)
  const neckBackPlug = loftSocketPlug(profile, 14, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 24, 1, 0.22, 2);
  part('neck', 'torso', [0, 20, 15], [-8, 14, neckBackPlug.from - 2], [8, 31, neckFrontPlug.to + 2], ({ point, loft }) => {
    loft(profile, 14, 24, squirrelSkin);
    neckBackPlug.draw(loft, pal.creamBelly);
    neckFrontPlug.draw(loft, pal.autumnCrimson);
    // Slender forest-moss ribbon collar + tiny golden maple charm
    for (let x = -5; x <= 5; x++) {
      for (let y = 17; y <= 26; y++) {
        const dx = x / 5.4;
        const dy = (y - 21.5) / 4.8;
        const d = dx * dx + dy * dy;
        if (d >= 0.74 && d <= 1.24) {
          const zBand = Math.round(18.5 + (y - 21.5) * 0.35);
          point(x, y, zBand, pal.ribbonMoss(x, y, zBand));
        }
      }
    }
    box(point, -1, 16, 19, 1, 18, 21, pal.charmGold);
  });

  // 4. Head (plush rounded cheek pouches, tufted perked ears, bright dark eyes, tiny incisors)
  const headPlug = loftSocketPlug(profile, 24, -1, 0.22, 2);
  partMatOptB(r.bone, 'head', 'neck', [0, 25, 24], [-9, 17, headPlug.from - 2], [9, 39, 38], ({ point, clear, sweep, loft }) => {
    headPlug.draw(loft, pal.autumnCrimson);
    loft(profile, 24, 35, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === pal.oralPalateHex || c === pal.oralGumHex || c === mouth.meta.throat) && (Math.abs(x) > 2 || z >= 33)) {
        return squirrelSkin(x, y, z, v, u, depth);
      }
      return c;
    });
    // Solid internal throat bulkhead (z=29..30) & vaulted palate roof (z=31..32, sigma=1.20)
    for (let bz = 29; bz <= 30; bz++) {
      for (let bx = -2; bx <= 2; bx++) {
        for (let by = 20; by <= 25; by++) point(bx, by, bz, mouth.meta.throat);
      }
    }
    for (let pz = 31; pz <= 32; pz++) {
      for (let y = 22; y <= 25; y++) clear(0, y, pz);
      point(0, 26, pz, pal.oralPalateHex);
      for (const sx of [-1, 1]) {
        for (let y = 22; y <= 24; y++) clear(sx, y, pz);
        point(sx, 25, pz, pal.oralPalateHex);
      }
      for (const sx of [-2, 2]) {
        clear(sx, 22, pz);
        point(sx, 23, pz, pal.oralGumHex);
      }
    }
    for (const s of [-1, 1]) {
      // Plush rounded squirrel cheek pouches
      sweep([{ x: s * 3.8, y: 23.0, z: 28.5, rx: 2.5, ryTop: 2.5, ryBot: 2.5 }, { x: s * 4.6, y: 22.8, z: 29.8, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }], pal.creamBelly);
      // Perked pointed ears with golden-red autumn ear tufts & pink inner lining
      sweep([{ x: s * 3.6, y: 28.8, z: 25.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }, { x: s * 4.8, y: 33.2, z: 24.4, rx: 1.5, ryTop: 1.5, ryBot: 1.5 }, { x: s * 5.2, y: 36.2, z: 24.0, rx: 1.0, ryTop: 1.0, ryBot: 1.0 }], pal.autumnCrimson);
      sweep([{ x: s * 5.2, y: 36.2, z: 24.0, rx: 1.0, ryTop: 1.0, ryBot: 1.0 }, { x: s * 5.5, y: 37.8, z: 23.6, rx: 0.8, ryTop: 0.8, ryBot: 0.8 }], pal.mapleGoldTip);
      box(point, s * 4, 30, 26, s * 5, 33, 26, pal.earPink);
      // Option B locked living squirrel eyes at exact original coordinates (s*3..4, y=25..27, z=30..31)
      for (let dz = 30; dz <= 31; dz++) {
        for (let dy = 25; dy <= 27; dy++) {
          clear(s * 4, dy, dz);
          clear(s * 5, dy, dz);
        }
      }
      for (let dz = 30; dz <= 31; dz++) {
        for (let dy = 25; dy <= 26; dy++) {
          point(s * 2, dy, dz, 0x0c090a);
          const isGlint = dy === 26 && dz === 31;
          point(s * 3, dy, dz, isGlint ? 0xfafcff : 0x161214, 'eye_cornea');
          point(s * 4, dy, dz, isGlint ? 0xfafcff : 0x161214, 'eye_cornea');
        }
        point(s * 3, 27, dz, 0xa63a1e, 'eyelid_skin');
        point(s * 4, 27, dz, 0xa63a1e, 'eyelid_skin');
        point(s * 3, 28, dz, 0x8f2816, 'eyelid_skin');
      }
    }
    // Rosy-brown nose tip & tiny ivory front incisors
    box(point, -1, 23, 35, 1, 24, 36, pal.noseRose);
    point(-1, 22, 34, pal.toothIvory(-1, 22, 34));
    point(1, 22, 34, pal.toothIvory(1, 22, 34));
  });

  // 5. Articulated Jaw (OralSculpt lower jaw + cream chin)
  partMatOptB(r.bone, 'jaw', 'head', jawHinge, [-5, 17, 24], [5, 25, 36], ({ point, clear, loft }) => {
    loft(profile, 25, 35, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === pal.oralTongueHex || c === pal.oralGumHex || c === mouth.meta.throat) && (Math.abs(x) > 2 || z >= 33 || y <= 20)) {
        return pal.creamBelly(x, y, z);
      }
      return c;
    });
    box(point, -3, 19, 26, 3, 20, 34, pal.creamBelly);
    // Sculpted tongue trough (z=31..32, [24, 22, 21, 22, 24], sigma=1.20)
    for (let tz = 31; tz <= 32; tz++) {
      for (let y = 22; y <= 24; y++) clear(0, y, tz);
      point(0, 21, tz, pal.oralTongueHex);
      for (const sx of [-1, 1]) {
        for (let y = 23; y <= 24; y++) clear(sx, y, tz);
        point(sx, 22, tz, pal.oralTongueHex);
      }
      for (const sx of [-2, 2]) {
        point(sx, 24, tz, pal.oralGumHex);
      }
    }
    // Resting closed front lip seal on jaw
    for (let lz = 33; lz <= 35; lz++) {
      for (let lx = -2; lx <= 2; lx++) {
        for (let ly = 21; ly <= 23; ly++) point(lx, ly, lz, pal.creamBelly(lx, ly, lz));
      }
    }
  });

  // 6. Signature Wide Upcurled Mapleleaf-Shaped Red-Gold Gradient Tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  part('tail_0', 'pelvis', [0, 16, -16], [-6, 12, -26], [6, 28, -14], ({ sweep }) => {
    sweep([{ x: 0, y: 16.5, z: -15.5, rx: 3.6, ryTop: 3.6, ryBot: 3.6 }, { x: 0, y: 20.8, z: -20.5, rx: 4.2, ryTop: 4.2, ryBot: 4.2 }, { x: 0, y: 25.6, z: -23.0, rx: 4.6, ryTop: 4.6, ryBot: 4.6 }], pal.mapleDeep);
  });
  part('tail_1', 'tail_0', [0, 26, -23], [-8, 22, -29], [8, 40, -17], ({ sweep }) => {
    sweep([{ x: 0, y: 25.6, z: -22.5, rx: 4.6, ryTop: 4.6, ryBot: 4.6 }, { x: 0, y: 31.8, z: -23.5, rx: 5.4, ryTop: 5.4, ryBot: 5.4 }, { x: 0, y: 37.8, z: -22.2, rx: 5.8, ryTop: 5.8, ryBot: 5.8 }], pal.mapleScarlet);
    // Lateral maple-leaf lower lobes flaring out from mid-tail
    for (const s of [-1, 1]) {
      sweep([{ x: s * 3.2, y: 32.0, z: -23.0, rx: 3.0, ryTop: 3.0, ryBot: 3.0 }, { x: s * 6.0, y: 34.5, z: -22.0, rx: 2.2, ryTop: 2.2, ryBot: 2.2 }], pal.mapleFlame);
    }
  });
  part('tail_2', 'tail_1', [0, 38, -22], [-9, 34, -27], [9, 50, -10], ({ sweep }) => {
    // W16B anatomical detail: broad fanned mapleleaf plume side-fronds along tail_2
    for (const s of [-1, 1]) {
      sweep(
        [
          { x: s * 2.2, y: 39.2, z: -20.5, rx: 2.2, ryTop: 2.6, ryBot: 2.2 },
          { x: s * 5.6, y: 42.8, z: -17.8, rx: 2.0, ryTop: 2.3, ryBot: 2.0 },
          { x: s * 7.2, y: 45.6, z: -14.2, rx: 1.4, ryTop: 1.6, ryBot: 1.4 },
        ],
        (x, y, zz) => (Math.abs(x) >= 5.2 ? 0xe07a2c : 0xc84a20),
      );
    }
    sweep([{ x: 0, y: 37.8, z: -21.8, rx: 5.8, ryTop: 5.8, ryBot: 5.8 }, { x: 0, y: 43.2, z: -18.5, rx: 5.6, ryTop: 5.6, ryBot: 5.6 }, { x: 0, y: 46.8, z: -13.5, rx: 5.0, ryTop: 5.0, ryBot: 5.0 }], pal.mapleFlame);
    // Broad autumn maple-leaf side lobes fanning outward
    for (const s of [-1, 1]) {
      sweep([{ x: s * 3.6, y: 42.5, z: -18.5, rx: 3.2, ryTop: 3.2, ryBot: 3.2 }, { x: s * 7.2, y: 44.5, z: -16.5, rx: 2.4, ryTop: 2.4, ryBot: 2.4 }], pal.mapleFlame);
      sweep([{ x: s * 6.8, y: 44.5, z: -16.5, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }, { x: s * 8.2, y: 46.2, z: -15.2, rx: 1.4, ryTop: 1.4, ryBot: 1.4 }], pal.mapleGoldTip);
    }
  });
  part('tail_3', 'tail_2', [0, 47, -13], [-7, 41, -16], [7, 54, -1], ({ sweep }) => {
    // Broad upcurled red-gold mapleleaf crown curling forward over back
    sweep([{ x: 0, y: 46.8, z: -13.0, rx: 5.0, ryTop: 5.0, ryBot: 5.0 }, { x: 0, y: 48.2, z: -8.2, rx: 4.4, ryTop: 4.4, ryBot: 4.4 }, { x: 0, y: 46.8, z: -4.0, rx: 3.2, ryTop: 3.2, ryBot: 3.2 }], pal.mapleGoldTip);
    for (const s of [-1, 1]) {
      sweep([{ x: s * 2.5, y: 47.6, z: -9.0, rx: 2.6, ryTop: 2.6, ryBot: 2.6 }, { x: s * 5.2, y: 48.8, z: -7.2, rx: 1.8, ryTop: 1.8, ryBot: 1.8 }], pal.mapleGoldTip);
    }
  });

  // 7. Nimble Grasping Squirrel Limbs (even-Y lower pivots at y = 6, lo[1] = 0, solid paws at y = 0..1)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Front leg
    part(`leg_F${side}_upper`, 'torso', [s * 5, 14, 10], [s * 5 - 4, 5, 6], [s * 5 + 4, 19, 15], ({ sweep }) => {
      sweep([{ x: s * 5.0, y: 16.5, z: 10.0, rx: 2.6, ryTop: 2.6, ryBot: 2.6 }, { x: s * 5.0, y: 11.2, z: 10.5, rx: 2.2, ryTop: 2.2, ryBot: 2.2 }, { x: s * 5.0, y: 6.2, z: 11.0, rx: 1.9, ryTop: 1.9, ryBot: 1.9 }], pal.autumnCrimson);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 5, 6, 11], [s * 5 - 4, 0, 7], [s * 5 + 4, 8, 17], ({ point, sweep }) => {
      sweep([{ x: s * 5.0, y: 6.4, z: 11.0, rx: 1.9, ryTop: 1.9, ryBot: 1.9 }, { x: s * 5.0, y: 2.4, z: 11.8, rx: 1.8, ryTop: 1.8, ryBot: 1.8 }], pal.mapleScarlet);
      // Grounded nimble front paw flush at y = 0..1
      box(point, s * 5 - 2, 0, 10, s * 5 + 2, 1, 15, pal.creamBelly);
      box(point, s * 5 - 1, 0, 11, s * 5 + 1, 0, 14, pal.pawPink);
    });

    // Hind leg (strong springing squirrel haunch + elongated hind foot)
    part(`leg_B${side}_upper`, 'pelvis', [s * 5, 14, -9], [s * 5 - 4, 5, -15], [s * 5 + 4, 20, -4], ({ sweep }) => {
      sweep([{ x: s * 5.0, y: 17.0, z: -9.0, rx: 3.2, ryTop: 3.2, ryBot: 3.2 }, { x: s * 5.0, y: 11.0, z: -11.5, rx: 2.6, ryTop: 2.6, ryBot: 2.6 }, { x: s * 5.0, y: 6.2, z: -10.0, rx: 2.1, ryTop: 2.1, ryBot: 2.1 }], pal.autumnCrimson);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 5, 6, -10], [s * 5 - 4, 0, -14], [s * 5 + 4, 8, -3], ({ point, sweep }) => {
      sweep([{ x: s * 5.0, y: 6.4, z: -10.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }, { x: s * 5.0, y: 2.4, z: -8.5, rx: 1.9, ryTop: 1.9, ryBot: 1.9 }], pal.mapleScarlet);
      // Grounded elongated hind paw flush at y = 0..1
      box(point, s * 5 - 2, 0, -11, s * 5 + 2, 1, -5, pal.creamBelly);
      box(point, s * 5 - 1, 0, -10, s * 5 + 1, 0, -6, pal.pawPink);
    });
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
  name: '红叶尾松鼠',
  nameEn: 'Mapleleaf-Tail Squirrel',
  lore: '披着秋枫红棕蓬松绒毛的稀有林间伴侣松鼠，宽大上卷的枫叶状红金渐变长尾宛如燃霞，双颊圆润常替旅人寻回林下松果与橡实。',
  category: 'pet',
  baseClass: 'TameablePetArchetypeBase',
  sculptArchetype: 'red_squirrel',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionFit: MOTION_FIT,
  motionProfile: MOTION_PROFILE,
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


function _i6w14RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w14WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w14RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
