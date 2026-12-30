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
  voxelSizeMeters: 0.009,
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
        -0.045,
        0.009,
        0.054
      ],
      "max": [
        -0.027,
        0.027,
        0.072
      ]
    },
    "center": [
      -0.036,
      0.018,
      0.063
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#e8edf2",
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
        0.036,
        0.009,
        0.054
      ],
      "max": [
        0.054,
        0.027,
        0.072
      ]
    },
    "center": [
      0.045,
      0.018,
      0.063
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.009,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#e8edf2",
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


export const ASSET_ID = 'c9_pet_snowfluff_lop_rabbit';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.009;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'special',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: false, nightGlow: 0.22, moodTint: Object.freeze([0.73, 0.11, 0.11]) });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.045, 0.009, 0.054], max: [-0.027, 0.027, 0.072] }, center: [-0.036, 0.018, 0.063], facing: [-1, 0, 0], voxelSize: 0.009, pupilShape: 'Round', irisHex: '#b91c1c', eyelidHex: '#e8edf2', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.036, 0.009, 0.054], max: [0.054, 0.027, 0.072] }, center: [0.045, 0.018, 0.063], facing: [1, 0, 0], voxelSize: 0.009, pupilShape: 'Round', irisHex: '#b91c1c', eyelidHex: '#e8edf2', nocturnal: false },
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
  idle: 'graze',
  strideHz: 1.95,
  breathHz: 0.56,
  breath: 0.018,
  sway: 0.056,
  lateral: 0.028,
  counter: 0.044,
  tailLag: 0.52,
  curiosity: 0.28,
  windup: 0.22,
  strike: 0.14,
  recovery: 0.40,
});

function makePalette() {
  return {
    snowFluff: paint('fur', 0xf9f8f5),
    warmFluff: paint('fur', 0xedeae2),
    brightSnow: paint('fur', 0xfdfcf9),
    earPink: paint('ashlar', 0xf0b2be),
    nosePink: paint('glaze', 0xee96a4),
    rubyEye: paint('glaze', 0x9c1c30),
    eyeGlint: paint('glaze', 0xfafcff),
    toothIvory: paint('ashlar', 0xf7f2e4),
    ribbonIceBlue: paint('silk', 0x7ab4e2),
    ribbonShadow: paint('silk', 0x5288b8),
    silverBell: paint('metal', 0xdce4ee),
    pawPink: paint('ashlar', 0xeab6c0),
    oralGumHex: 0x2e2420,
    oralPalateHex: 0xb45c6a,
    oralTongueHex: 0xf092a0,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Plump, round snow-ball lop rabbit silhouette with arched back, fluffy dewlap & cute rounded head
  return axialProfile([
    [-19, 13.5, 6.2, 6.0],
    [-11, 17.5, 9.6, 9.2],
    [-1, 17.8, 9.2, 9.0],
    [8, 17.4, 8.2, 8.2],
    [14, 19.2, 6.8, 6.8],
    [19, 22.8, 6.4, 6.2],
    [24, 24.4, 6.6, 6.2],
    [28, 23.6, 5.6, 5.4],
    [32, 22.2, 3.8, 3.6],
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
    torso: jointLimits('torso', false, { rx: [-0.38, 0.42], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
    neck: jointLimits('neck', false, { rx: [-0.48, 0.92], ry: [-0.55, 0.55], rz: [-0.26, 0.26] }),
    head: jointLimits('head', false, { rx: [-0.46, 0.70], ry: [-0.56, 0.56], rz: [-0.26, 0.26] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.42], ry: [-0.10, 0.10], rz: [-0.06, 0.06] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.42, 0.42], ry: [-0.28, 0.28], rz: [-0.52, 0.52] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.42, 0.42], ry: [-0.28, 0.28], rz: [-0.52, 0.52] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.40, 0.45], ry: [-0.42, 0.42], rz: [-0.28, 0.28] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.82, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.90], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.82, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.90], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.88, 0.85], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.85, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.88, 0.85], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.85, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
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
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -6 * vs, 3 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -6 * vs, 3 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'pet_head_pat', bone: 'head', at: [0, 6 * vs, 3 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout_tip', bone: 'head', at: [0, -2 * vs, 10 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyLopRabbitMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Long soft lop ears bounce gently during hopping and sway while nibbling
  const hopEar = (a === 'run' || a === 'walk') ? 0.24 * Math.sin(t * 7.8) : 0.06 * Math.sin(t * 2.8);
  if (n.ear_L) {
    n.ear_L.rotation.z -= hopEar;
    n.ear_L.rotation.x += a === 'graze' ? 0.18 : 0.04 * Math.cos(t * 2.4);
  }
  if (n.ear_R) {
    n.ear_R.rotation.z += hopEar;
    n.ear_R.rotation.x += a === 'graze' ? 0.18 : 0.04 * Math.cos(t * 2.4);
  }

  // Cottonball tail wiggle
  if (n.tail_0) {
    n.tail_0.rotation.y += (a === 'sleep' ? 0.04 : 0.18) * Math.sin(t * 5.2);
    n.tail_0.rotation.x += 0.08 * Math.cos(t * 4.2);
  }

  // Graze lowers pink twitching nose close to ground for rapid clover nibbling
  if (a === 'graze') {
    const nibble = Math.sin(t * 7.6);
    if (n.torso) n.torso.rotation.x += 0.16;
    if (n.neck) n.neck.rotation.x += 0.64 + 0.05 * nibble;
    if (n.head) n.head.rotation.x += 0.34 - 0.04 * nibble;
    if (n.jaw) n.jaw.rotation.x += 0.10 + 0.09 * Math.abs(nibble);
  } else if (a === 'special') {
    // Playful rabbit binky / upright curiosity nose-twitch
    if (n.torso) n.torso.rotation.x -= 0.20;
    if (n.neck) n.neck.rotation.x -= 0.18;
    if (n.head) n.head.rotation.y += 0.22 * Math.sin(t * 3.4);
  } else if (a === 'attack_bite' || a === 'attack') {
    const nip = Math.max(0, Math.sin(t * 7.4));
    if (n.jaw) n.jaw.rotation.x += 0.34 * nip;
  } else if (a === 'sleep') {
    if (n.neck) n.neck.rotation.x += 0.38;
    if (n.head) n.head.rotation.x += 0.22;
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Pure snowy-white fluffy coat with soft warm-ivory underside shading
  const rabbitSkin = (x, y, z, v) => {
    if (v < -0.35) return pal.warmFluff(x, y, z);
    if (v > 0.55) return pal.brightSnow(x, y, z);
    return pal.snowFluff(x, y, z);
  };

  const jawHinge = [0, 21, 22];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 22.8 - (z - 22) * 0.06,
    tip: 32,
    baleen: false,
    skin: rabbitSkin,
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
      solve: applyLopRabbitMotion,
    },
  );

const _w14ResolveMat_LUT = [
  [249, 248, 245, 'fur', null],
  [237, 234, 226, 'fur', null],
  [253, 252, 249, 'fur', null],
  [240, 178, 190, 'skin_living', null],
  [238, 150, 164, 'skin_living', null],
  [234, 182, 192, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [180, 92, 106, 'skin_living', null],
  [240, 146, 160, 'skin_living', null],
  [247, 242, 228, 'plaster', null],
  [122, 180, 226, 'fabric', null],
  [82, 136, 184, 'fabric', null],
  [220, 228, 238, 'metal', null],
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

  // 1. Pelvis (round plush snowball hindquarters)
  const pelvisPlug = loftSocketPlug(profile, -2, 1, 0.22, 2);
  part('pelvis', 'root', [0, 16, -11], [-12, 8, -22], [12, 29, pelvisPlug.to + 2], ({ loft }) => {
    loft(profile, -19, -2, rabbitSkin);
    pelvisPlug.draw(loft, pal.snowFluff);
  });

  // 2. Torso (round plump snowfluff barrel + plush chest dewlap)
  const torsoBackPlug = loftSocketPlug(profile, -3, -1, 0.22, 2);
  const torsoFrontPlug = loftSocketPlug(profile, 14, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 17, 4], [-11, 8, torsoBackPlug.from - 2], [11, 29, torsoFrontPlug.to + 2], ({ sweep, loft }) => {
    loft(profile, -3, 14, rabbitSkin);
    // W16B anatomical detail: plush snowfluff chest ruff & shoulder fluff curls
    for (const s of [-1, 1]) {
      sweep([
        { x: s * 5.0, y: 18.0, z: 10.5, rx: 3.2, ryTop: 3.0, ryBot: 2.8 },
        { x: s * 6.4, y: 15.2, z: 12.2, rx: 2.8, ryTop: 2.6, ryBot: 2.4 },
      ], () => 0xf7f5f0);
    }
    sweep([
      { x: 0, y: 14.5, z: 11.8, rx: 4.4, ryTop: 3.2, ryBot: 2.8 },
      { x: 0, y: 12.8, z: 13.8, rx: 3.6, ryTop: 2.6, ryBot: 2.4 },
    ], () => 0xfbfaf7);
    torsoBackPlug.draw(loft, pal.snowFluff);
    torsoFrontPlug.draw(loft, pal.brightSnow);
    // Soft snowy rabbit dewlap ruff under chest
    sweep([{ x: 0, y: 13.5, z: 13.0, rx: 4.4, ryTop: 4.4, ryBot: 4.4 }, { x: 0, y: 14.8, z: 15.5, rx: 3.8, ryTop: 3.8, ryBot: 3.8 }], pal.brightSnow);
  });

  // 3. Neck (short plush neck + ice-blue silk ribbon bow & tiny silver bell)
  const neckBackPlug = loftSocketPlug(profile, 14, -1, 0.22, 2);
  const neckFrontPlug = loftSocketPlug(profile, 22, 1, 0.22, 2);
  part('neck', 'torso', [0, 19, 15], [-9, 12, neckBackPlug.from - 2], [9, 31, neckFrontPlug.to + 2], ({ point, sweep, loft }) => {
    loft(profile, 14, 22, rabbitSkin);
    neckBackPlug.draw(loft, pal.snowFluff);
    neckFrontPlug.draw(loft, pal.snowFluff);
    // Ice-blue silk collar ribbon & front bow + silver bell
    for (let x = -6; x <= 6; x++) {
      for (let y = 16; y <= 26; y++) {
        const dx = x / 6.4;
        const dy = (y - 21.0) / 5.4;
        const d = dx * dx + dy * dy;
        if (d >= 0.74 && d <= 1.24) {
          const zBand = Math.round(17.5 + (y - 21.0) * 0.30);
          point(x, y, zBand, pal.ribbonIceBlue(x, y, zBand));
          point(x, y, zBand + 1, pal.ribbonShadow(x, y, zBand + 1));
        }
      }
    }
    sweep([{ x: -3.2, y: 16.5, z: 19.5, rx: 1.2, ryTop: 1.2, ryBot: 1.2 }, { x: 0, y: 16.2, z: 20.2, rx: 1.2, ryTop: 1.2, ryBot: 1.2 }, { x: 3.2, y: 16.5, z: 19.5, rx: 1.2, ryTop: 1.2, ryBot: 1.2 }], pal.ribbonIceBlue);
    box(point, -1, 14, 20, 1, 16, 22, pal.silverBell);
  });

  // 4. Head (round snowy lop cranium, chubby cheeks, ruby eyes, cute pink Y-shaped nose)
  const headPlug = loftSocketPlug(profile, 22, -1, 0.22, 2);
  partMatOptB(r.bone, 'head', 'neck', [0, 24, 22], [-10, 16, headPlug.from - 2], [10, 33, 35], ({ point, clear, sweep, loft }) => {
    headPlug.draw(loft, pal.snowFluff);
    loft(profile, 22, 32, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === pal.oralPalateHex || c === pal.oralGumHex || c === mouth.meta.throat) && (Math.abs(x) > 2 || z >= 30)) {
        return rabbitSkin(x, y, z, v, u, depth);
      }
      return c;
    });
    // Solid internal throat bulkhead (z=26..27) & vaulted palate roof (z=28..29, sigma=1.20)
    for (let bz = 26; bz <= 27; bz++) {
      for (let bx = -2; bx <= 2; bx++) {
        for (let by = 19; by <= 24; by++) point(bx, by, bz, mouth.meta.throat);
      }
    }
    for (let pz = 28; pz <= 29; pz++) {
      for (let y = 21; y <= 24; y++) clear(0, y, pz);
      point(0, 25, pz, pal.oralPalateHex);
      for (const sx of [-1, 1]) {
        for (let y = 21; y <= 23; y++) clear(sx, y, pz);
        point(sx, 24, pz, pal.oralPalateHex);
      }
      for (const sx of [-2, 2]) {
        clear(sx, 21, pz);
        point(sx, 22, pz, pal.oralGumHex);
      }
    }
    for (const s of [-1, 1]) {
      // Fluffy chubby rabbit cheeks
      sweep([{ x: s * 4.4, y: 22.0, z: 26.2, rx: 2.6, ryTop: 2.6, ryBot: 2.6 }, { x: s * 5.2, y: 21.6, z: 27.6, rx: 2.1, ryTop: 2.1, ryBot: 2.1 }], pal.brightSnow);
      // Option B locked living rabbit eyes at exact original coordinates (s*4..5, y=25..27, z=28..29)
      for (let dz = 28; dz <= 29; dz++) {
        for (let dy = 25; dy <= 27; dy++) {
          clear(s * 5, dy, dz);
          clear(s * 6, dy, dz);
        }
      }
      for (let dz = 28; dz <= 29; dz++) {
        for (let dy = 25; dy <= 26; dy++) {
          point(s * 3, dy, dz, 0x3b0a12);
          const isGlint = dy === 26 && dz === 29;
          const isPupil = dy === 25 && dz === 28;
          const col = isGlint ? 0xfafcff : isPupil ? 0x5c0e1c : 0xb91c1c;
          point(s * 4, dy, dz, col, 'eye_cornea');
          point(s * 5, dy, dz, col, 'eye_cornea');
        }
        point(s * 4, 27, dz, 0xe8edf2, 'eyelid_skin');
        point(s * 5, 27, dz, 0xe8edf2, 'eyelid_skin');
        point(s * 4, 28, dz, 0xdbe2e8, 'eyelid_skin');
      }
    }
    // Delicate pink cleft nose & tiny ivory incisors
    box(point, -1, 22, 32, 1, 24, 33, pal.nosePink);
    point(-1, 21, 31, pal.toothIvory(-1, 21, 31));
    point(1, 21, 31, pal.toothIvory(1, 21, 31));
  });

  // 5. Long Plush Drooping Lop Ears (ear_L, ear_R hugging cheeks with pale pink inner lining)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`ear_${side}`, 'head', [s * 6, 27, 24], [s * 6 - 4, 8, 19], [s * 6 + 5, 30, 30], ({ point, sweep }) => {
      sweep([
          { x: s * 6.0, y: 27.2, z: 24.0, rx: 2.5, ryTop: 2.5, ryBot: 2.5 },
          { x: s * 7.8, y: 22.0, z: 24.4, rx: 2.6, ryTop: 2.6, ryBot: 2.6 },
          { x: s * 8.4, y: 16.2, z: 25.0, rx: 2.5, ryTop: 2.5, ryBot: 2.5 },
          { x: s * 8.2, y: 11.4, z: 25.6, rx: 2.1, ryTop: 2.1, ryBot: 2.1 },
        ], pal.snowFluff);
      // Soft pink inner ear blush along cheek-facing inner side
      box(point, s * 7, 13, 25, s * 7, 23, 26, pal.earPink);
    });
  }

  // 6. Articulated Jaw (OralSculpt lower jaw + snowy chin fluff)
  partMatOptB(r.bone, 'jaw', 'head', jawHinge, [-5, 16, 21], [5, 24, 33], ({ point, clear, loft }) => {
    loft(profile, 22, 32, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if ((c === pal.oralTongueHex || c === pal.oralGumHex || c === mouth.meta.throat) && (Math.abs(x) > 2 || z >= 30 || y <= 19)) {
        return pal.brightSnow(x, y, z);
      }
      return c;
    });
    box(point, -3, 18, 23, 3, 19, 31, pal.brightSnow);
    // Sculpted tongue trough (z=28..29, [23, 21, 20, 21, 23], sigma=1.20)
    for (let tz = 28; tz <= 29; tz++) {
      for (let y = 21; y <= 23; y++) clear(0, y, tz);
      point(0, 20, tz, pal.oralTongueHex);
      for (const sx of [-1, 1]) {
        for (let y = 22; y <= 23; y++) clear(sx, y, tz);
        point(sx, 21, tz, pal.oralTongueHex);
      }
      for (const sx of [-2, 2]) {
        point(sx, 23, tz, pal.oralGumHex);
      }
    }
    // Resting closed front lip seal on jaw
    for (let lz = 30; lz <= 32; lz++) {
      for (let lx = -2; lx <= 2; lx++) {
        for (let ly = 20; ly <= 22; ly++) point(lx, ly, lz, pal.brightSnow(lx, ly, lz));
      }
    }
  });

  // 7. Plump Snowball Cotton Tail (tail_0)
  part('tail_0', 'pelvis', [0, 14, -19], [-6, 9, -28], [6, 22, -17], ({ sweep }) => {
    // W16B anatomical detail: plush layered snow-cotton powderpuff tail volume
    for (const [ox, oy, oz, r] of [
      [-2.2, 16.0, -23.2, 2.5],
      [2.2, 16.0, -23.2, 2.5],
      [0.0, 18.2, -23.8, 2.4],
      [0.0, 15.2, -25.4, 2.3],
    ]) {
      sweep(
        [
          { x: ox, y: oy, z: oz, rx: r, ryTop: r, ryBot: r * 0.9 },
          { x: ox * 1.12, y: oy + 0.8, z: oz - 1.2, rx: r * 0.72, ryTop: r * 0.72, ryBot: r * 0.65 },
        ],
        () => 0xf7f5f0,
      );
    }
    sweep([{ x: 0, y: 14.5, z: -19.0, rx: 4.0, ryTop: 4.0, ryBot: 4.0 }, { x: 0, y: 15.8, z: -22.5, rx: 4.6, ryTop: 4.6, ryBot: 4.6 }, { x: 0, y: 16.5, z: -24.5, rx: 3.6, ryTop: 3.6, ryBot: 3.6 }], pal.brightSnow);
  });

  // 8. Nimble Forepaws & Strong Springing Hind Legs (even-Y lower pivots at y = 6, lo[1] = 0, paws flush at y = 0..1)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Front leg (delicate compact foreleg)
    part(`leg_F${side}_upper`, 'torso', [s * 5, 13, 10], [s * 5 - 4, 5, 6], [s * 5 + 4, 18, 15], ({ sweep }) => {
      sweep([{ x: s * 5.0, y: 15.5, z: 10.0, rx: 2.7, ryTop: 2.7, ryBot: 2.7 }, { x: s * 5.0, y: 10.5, z: 10.5, rx: 2.3, ryTop: 2.3, ryBot: 2.3 }, { x: s * 5.0, y: 6.2, z: 11.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }], pal.snowFluff);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 5, 6, 11], [s * 5 - 4, 0, 7], [s * 5 + 4, 8, 17], ({ point, sweep }) => {
      sweep([{ x: s * 5.0, y: 6.4, z: 11.0, rx: 2.0, ryTop: 2.0, ryBot: 2.0 }, { x: s * 5.0, y: 2.4, z: 11.8, rx: 1.9, ryTop: 1.9, ryBot: 1.9 }], pal.brightSnow);
      // Grounded dainty snow-white forepaw flush at y = 0..1
      box(point, s * 5 - 2, 0, 10, s * 5 + 2, 1, 15, pal.brightSnow);
      box(point, s * 5 - 1, 0, 11, s * 5 + 1, 0, 14, pal.pawPink);
    });

    // Hind leg (strong muscular rabbit haunch & long springing hind foot)
    part(`leg_B${side}_upper`, 'pelvis', [s * 6, 13, -10], [s * 6 - 5, 5, -18], [s * 6 + 5, 21, -4], ({ sweep }) => {
      sweep([{ x: s * 6.0, y: 17.0, z: -10.0, rx: 4.2, ryTop: 4.2, ryBot: 4.2 }, { x: s * 6.2, y: 11.0, z: -13.5, rx: 3.4, ryTop: 3.4, ryBot: 3.4 }, { x: s * 6.0, y: 6.2, z: -12.0, rx: 2.5, ryTop: 2.5, ryBot: 2.5 }], pal.snowFluff);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 6, 6, -12], [s * 6 - 4, 0, -16], [s * 6 + 4, 8, -1], ({ point, sweep }) => {
      sweep([{ x: s * 6.0, y: 6.4, z: -12.0, rx: 2.4, ryTop: 2.4, ryBot: 2.4 }, { x: s * 6.0, y: 2.6, z: -9.0, rx: 2.2, ryTop: 2.2, ryBot: 2.2 }], pal.snowFluff);
      // Long elongated rabbit hind foot flush at y = 0..1
      box(point, s * 6 - 2, 0, -14, s * 6 + 2, 1, -3, pal.brightSnow);
      box(point, s * 6 - 1, 0, -12, s * 6 + 1, 0, -5, pal.pawPink);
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
  name: '雪绒垂耳兔',
  nameEn: 'Snowfluff Lop Rabbit',
  lore: '浑身蓬松如雪球的稀有纯白垂耳兔，双耳修长柔软贴颊垂落、内透淡樱粉，三瓣粉鼻轻颤觅食，蹦跳间雪白棉尾球分外灵动。',
  category: 'pet',
  baseClass: 'TameablePetArchetypeBase',
  sculptArchetype: 'lop_rabbit',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  voxelSize: VOXEL_SIZE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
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
