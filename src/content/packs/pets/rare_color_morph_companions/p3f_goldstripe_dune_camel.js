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
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.115,
        0.023,
        0.115
      ],
      "max": [
        -0.092,
        0.069,
        0.184
      ]
    },
    "center": [
      -0.1035,
      0.046,
      0.1495
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.023,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#c8a464",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.115,
        0.023,
        0.115
      ],
      "max": [
        0.138,
        0.069,
        0.184
      ]
    },
    "center": [
      0.1265,
      0.046,
      0.1495
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.023,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#c8a464",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


export const ASSET_ID = 'c9_pet_goldstripe_dune_camel';
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.023;

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'attack',
  'attack_charge',
  'attack_stomp',
  'special',
  'roar',
  'graze',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: false, nightGlow: 0.12, moodTint: Object.freeze([0.36, 0.26, 0.16]) });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.115, 0.023, 0.115], max: [-0.092, 0.069, 0.184] }, center: [-0.1035, 0.046, 0.1495], facing: [-1, 0, 0], voxelSize: 0.023, pupilShape: 'HorizontalRect', irisHex: '#2a1d14', eyelidHex: '#c8a464', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.115, 0.023, 0.115], max: [0.138, 0.069, 0.184] }, center: [0.1265, 0.046, 0.1495], facing: [1, 0, 0], voxelSize: 0.023, pupilShape: 'HorizontalRect', irisHex: '#2a1d14', eyelidHex: '#c8a464', nocturnal: false },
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
    const rod = (nodes, color) => {
      const colFn = safeRodOffset && typeof color === 'function'
        ? (x, y, z) => color(x + a, y + b, z + c)
        : color;
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color: colFn, stepsPerSeg: 44 }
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
    draw({ point, clear, rod, loft, g });
  });
}

const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'quadruped',
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'graze',
  strideHz: 1.28,
  breathHz: 0.30,
  breath: 0.015,
  sway: 0.058,
  lateral: 0.030,
  counter: 0.044,
  tailLag: 0.62,
  curiosity: 0.18,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.52,
});

function makePalette() {
  return {
    warmSand: paint('fur', 0xddb87a),
    goldStripe: paint('fur', 0xc68b2e),
    sunGold: paint('fur', 0xebc66c),
    creamBelly: paint('fur', 0xf2e2bd),
    humpMane: paint('fur', 0xa87028),
    darkEye: paint('glaze', 0x201610),
    brocadeCrimson: paint('silk', 0xa6202c),
    brocadeGold: paint('silk', 0xe8bc48),
    brocadeTeal: paint('silk', 0x225a7a),
    saddleLeather: paint('silk', 0x623b20),
    brassTassel: paint('metal', 0xebbf4e),
    padTan: paint('ashlar', 0x8a7458),
    clawDark: paint('ashlar', 0x3b3026),
    oralGumHex: 0xc6747c,
    oralPalateHex: 0x9e545c,
    oralTongueHex: 0xe0868e,
  };
}

function makeBodyProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Tall Bactrian dune camel with deep chest, graceful U-curved two-segment neck, and proud Roman nose
  return axialProfile([
    [-28, 46.0, 6.2, 6.2],
    [-18, 50.5, 10.2, 10.0],
    [-4, 51.0, 10.6, 10.6],
    [10, 50.8, 10.4, 10.6],
    [20, 48.0, 8.2, 8.6],
    [27, 45.2, 5.4, 5.8],
    [34, 53.0, 5.0, 5.4],
    [40, 64.5, 5.0, 5.2],
    [45, 70.5, 5.6, 5.4],
    [51, 69.8, 5.0, 4.8],
    [57, 67.2, 3.8, 3.8],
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
    torso: jointLimits('torso', false, { rx: [-0.18, 0.20], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.88], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.46, 0.82], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
    head: jointLimits('head', false, { rx: [-0.42, 0.68], ry: [-0.50, 0.50], rz: [-0.24, 0.24] }),
    jaw: jointLimits('jaw', false, { rx: [-0.06, 0.46], ry: [-0.12, 0.12], rz: [-0.06, 0.06] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.48, 0.54], ry: [-0.58, 0.58], rz: [-0.28, 0.28] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.48, 0.54], ry: [-0.58, 0.58], rz: [-0.28, 0.28] }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.82, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.90], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.82, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.90], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.80, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.82, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.80, 0.80], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.82, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'ungulate',
    contacts: [
      { id: 'FL', chain: ['leg_FL_upper', 'leg_FL_lower'], at: [0, -22 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'FR', chain: ['leg_FR_upper', 'leg_FR_lower'], at: [0, -22 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BL', chain: ['leg_BL_upper', 'leg_BL_lower'], at: [0, -22 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'BR', chain: ['leg_BR_upper', 'leg_BR_lower'], at: [0, -22 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'mount_seat', bone: 'torso', at: [0, 14 * vs, -2 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'snout_tip', bone: 'head', at: [0, -4 * vs, 16 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyCamelMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Tufted desert camel tail swish
  const tail = ['tail_0', 'tail_1'];
  for (let i = 0; i < tail.length; i++) {
    const j = n[tail[i]];
    if (!j) continue;
    const ph = t * 2.4 - i * 0.55;
    j.rotation.y += (a === 'sleep' ? 0.12 : 0.24) * Math.sin(ph);
  }

  // Graze lowers long two-segment curved neck deeply toward ground with cud-chewing jaw sway
  if (a === 'graze') {
    const chew = Math.sin(t * 3.8);
    if (n.torso) n.torso.rotation.x += 0.14;
    if (n.neck_0) n.neck_0.rotation.x += 0.62 + 0.05 * chew;
    if (n.neck_1) n.neck_1.rotation.x += 0.52 - 0.04 * chew;
    if (n.head) n.head.rotation.x += 0.28;
    if (n.jaw) {
      n.jaw.rotation.x += 0.10 + 0.07 * Math.abs(chew);
      n.jaw.rotation.y += 0.08 * Math.sin(t * 3.8);
    }
  } else if (a === 'attack_stomp' || a === 'attack') {
    const lift = Math.max(0, Math.sin(t * 5.6));
    if (n.leg_FL_upper) n.leg_FL_upper.rotation.x -= 0.64 * lift;
    if (n.leg_FL_lower) n.leg_FL_lower.rotation.x += 0.52 * lift;
    if (n.neck_0) n.neck_0.rotation.x -= 0.16 * lift;
  } else if (a === 'attack_charge') {
    if (n.neck_0) n.neck_0.rotation.x += 0.22;
    if (n.neck_1) n.neck_1.rotation.x -= 0.18;
  } else if (a === 'roar' || a === 'special') {
    const bellow = Math.abs(Math.sin(t * 4.4));
    if (n.neck_1) n.neck_1.rotation.x -= 0.22;
    if (n.head) n.head.rotation.x -= 0.16;
    if (n.jaw) n.jaw.rotation.x += 0.34 * bellow;
  } else if (a === 'sleep') {
    if (n.neck_0) n.neck_0.rotation.x += 0.38;
    if (n.neck_1) n.neck_1.rotation.x += 0.32;
    if (n.head) n.head.rotation.x += 0.20;
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const pal = makePalette();
  const profile = makeBodyProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  // Warm sand-yellow coat with gilded dune stripes & pale cream belly
  const camelCoat = (x, y, z, v) => {
    if (v < -0.30) return pal.creamBelly(x, y, z);
    // Shimmering goldstripe bands across flanks, thighs, and neck
    const stripeWave = Math.sin((z + 24) * 0.44 + Math.abs(x) * 0.18);
    if (v > -0.05 && z >= -26 && z <= 38 && stripeWave > 0.62) {
      return pal.goldStripe(x, y, z);
    }
    return v > 0.55 ? pal.sunGold(x, y, z) : pal.warmSand(x, y, z);
  };

  const jawHinge = [0, 66, 44];
  const mouth = oralSculpt(profile, {
    hinge: jawHinge,
    lip: z => 68.4 - (z - 44) * 0.08,
    tip: 57,
    baleen: false,
    skin: camelCoat,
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
      solve: applyCamelMotion,
    },
  );

  const part = sculptor({ bone: r.bone });

  // 1. Pelvis (rear quarters + towering rear camel hump)
  const pelvisPlug = loftSocketPlug(profile, -6, 1, 0.22, 2);
  part('pelvis', 'root', [0, 49, -17], [-14, 36, -31], [14, 78, pelvisPlug.to + 2], ({ rod, loft }) => {
    loft(profile, -28, -6, camelCoat);
    pelvisPlug.draw(loft, pal.warmSand);
    // Rear Bactrian camel hump rising proudly over pelvis
    rod([[0, 58, -14, 7.2], [0, 65, -14, 5.8], [0, 71, -14, 4.0]], pal.warmSand);
    rod([[0, 71, -14, 3.6], [0, 75, -14, 2.4]], pal.humpMane);
  });

  // 2. Torso (deep barrel + towering front hump + crimson gold-embroidered brocade blanket + brass-tasseled panniers)
  const torsoBackPlug = loftSocketPlug(profile, -7, -1, 0.22, 4);
  const torsoFrontPlug = loftSocketPlug(profile, 20, 1, 0.22, 2);
  part('torso', 'pelvis', [0, 49, -6], [-18, 36, torsoBackPlug.from - 2], [18, 79, torsoFrontPlug.to + 2], ({ point, rod, loft }) => {
    loft(profile, -7, 20, camelCoat);
    torsoBackPlug.draw(loft, pal.warmSand);
    torsoFrontPlug.draw(loft, pal.warmSand);

    // Front Bactrian camel hump rising over withers
    rod([[0, 59, 9, 7.4], [0, 66, 9, 5.8], [0, 72, 9, 4.0]], pal.warmSand);
    rod([[0, 72, 9, 3.6], [0, 76, 9, 2.4]], pal.humpMane);

    // Crimson & gold-embroidered dune brocade saddle blanket nested between the two humps (z = -9..6)
    for (let z = -9; z <= 6; z++) {
      const isGoldTrim = z === -9 || z === 6;
      const isTealInlay = z === -7 || z === 4;
      const col = isGoldTrim ? pal.brocadeGold : (isTealInlay ? pal.brocadeTeal : pal.brocadeCrimson);
      for (let x = -11; x <= 11; x++) {
        const yTop = Math.round(61.5 - (x * x) * 0.04);
        point(x, yTop, z, col(x, yTop, z));
        point(x, yTop + 1, z, col(x, yTop + 1, z));
      }
      for (const s of [-1, 1]) {
        for (let y = 46; y <= 57; y++) {
          const sideCol = (y === 46 || isGoldTrim) ? pal.brocadeGold : col;
          point(s * 11, y, z, sideCol(s * 11, y, z));
          point(s * 12, y, z, sideCol(s * 12, y, z));
        }
      }
    }

    // Leather girth cinch & twin brass-tasseled caravan saddlebags on flanks
    for (let x = -12; x <= 12; x++) {
      point(x, 40, -1, pal.saddleLeather(x, 40, -1));
      point(x, 40, 0, pal.saddleLeather(x, 40, 0));
    }
    for (const s of [-1, 1]) {
      const xMin = Math.min(s * 12, s * 17);
      const xMax = Math.max(s * 12, s * 17);
      box(point, xMin, 45, -7, xMax, 56, 4, pal.saddleLeather);
      // Crimson & gold embroidered bag flap
      box(point, xMin, 54, -7, xMax, 57, 4, pal.brocadeCrimson);
      box(point, s * 17, 53, -7, s * 17, 54, 4, pal.brocadeGold);
      // Brass buckles & hanging golden tassels along bottom of panniers
      box(point, s * 17, 50, -4, s * 17, 52, -3, pal.brassTassel);
      box(point, s * 17, 50, 1, s * 17, 52, 2, pal.brassTassel);
      for (const tz of [-6, -2, 2]) {
        box(point, s * 16, 41, tz, s * 17, 44, tz + 1, pal.brassTassel);
      }
    }
  });

  // 3. Two-Segment Long Curved Camel Neck (neck_0 -> neck_1)
  const n0BackPlug = loftSocketPlug(profile, 20, -1, 0.22, 2);
  const n0FrontPlug = loftSocketPlug(profile, 33, 1, 0.22, 2);
  part('neck_0', 'torso', [0, 47, 21], [-9, 36, n0BackPlug.from - 2], [9, 60, n0FrontPlug.to + 2], ({ rod, loft }) => {
    loft(profile, 20, 33, camelCoat);
    n0BackPlug.draw(loft, pal.warmSand);
    n0FrontPlug.draw(loft, pal.warmSand);
    // Shaggy golden-brown throat beard along lower neck curve
    rod([[0, 40, 26, 2.8], [0, 44, 31, 2.4]], pal.humpMane);
  });

  const n1BackPlug = loftSocketPlug(profile, 33, -1, 0.22, 2);
  const n1FrontPlug = loftSocketPlug(profile, 44, 1, 0.22, 2);
  part('neck_1', 'neck_0', [0, 53, 34], [-9, 45, n1BackPlug.from - 2], [9, 76, n1FrontPlug.to + 2], ({ point, loft }) => {
    loft(profile, 33, 44, camelCoat);
    n1BackPlug.draw(loft, pal.warmSand);
    n1FrontPlug.draw(loft, pal.warmSand);
    // Crimson & brass caravan halter ring around upper neck
    for (let x = -6; x <= 6; x++) {
      for (let y = 58; y <= 70; y++) {
        const dx = x / 5.8;
        const dy = (y - 64.0) / 5.8;
        const d = dx * dx + dy * dy;
        if (d >= 0.76 && d <= 1.24) {
          point(x, y, 39, pal.brocadeCrimson(x, y, 39));
        }
      }
    }
    box(point, -1, 57, 40, 1, 60, 42, pal.brassTassel);
  });

  // 4. Head (proud camel skull, heavy lidded dark eyes, rounded desert ears, brass-studded bridle)
  const isOralCol = (c) => c === pal.oralGumHex || c === pal.oralPalateHex || c === pal.oralTongueHex || c === mouth.meta.throat;
  const headPlug = loftSocketPlug(profile, 44, -1, 0.48, 2);
  partMatOptB(r.bone, 'head', 'neck_1', [0, 70, 44], [-9, 60, headPlug.from - 2], [9, 79, 60], ({ point, clear, rod, loft }) => {
    headPlug.draw(loft, pal.warmSand);
    loft(profile, 44, 57, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? camelCoat(x, y, z, v) : c;
    });
    // Sealed interior throat bulkhead at z = 45..46 wrapped in warm desert sand coat
    for (let z = 45; z <= 46; z++) {
      for (let y = 64; y <= 68; y++) {
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
        point(-3, y, z, pal.warmSand(-3, y, z));
        point(3, y, z, pal.warmSand(3, y, z));
      }
      for (let x = -2; x <= 2; x++) {
        point(x, 63, z, pal.creamBelly(x, 63, z));
        point(x, 69, z, pal.warmSand(x, 69, z));
      }
    }
    // Interior-only vaulted palate roof at z = 51..54
    for (let z = 51; z <= 54; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 69 : ax === 1 ? 67 : 66;
        for (let y = 62; y < yRoof; y++) clear(x, y, z);
        if (ax === 0) {
          point(x, yRoof, z, pal.oralPalateHex);
          point(x, yRoof + 1, z, pal.warmSand(x, yRoof + 1, z));
        } else {
          for (let y = yRoof; y <= 69; y++) point(x, y, z, pal.warmSand(x, y, z));
        }
      }
    }
    for (let z = 55; z <= 57; z++) {
      clear(0, 66, z);
      point(0, 69, z, pal.warmSand(0, 69, z));
    }
    for (const s of [-1, 1]) {
      // Small rounded desert camel ears
      rod([[s * 4.5, 74.0, 45.5, 1.8], [s * 6.0, 76.5, 45.0, 1.4]], pal.warmSand);
      // Option B locked living camel eyes at exact original coordinates (s*4..5, y=71..73, z=49..51)
      for (let dz = 49; dz <= 51; dz++) {
        for (let dy = 71; dy <= 73; dy++) {
          clear(s * 5, dy, dz);
          clear(s * 6, dy, dz);
        }
      }
      for (let dz = 49; dz <= 51; dz++) {
        for (let dy = 71; dy <= 72; dy++) {
          point(s * 3, dy, dz, 0x120c08);
          const isGlint = dy === 72 && dz === 51;
          const isPupil = dy === 71 && dz === 50;
          point(s * 4, dy, dz, isGlint ? 0xf7f0e0 : isPupil ? 0x0b0806 : 0x2a1d14, 'eye_cornea');
        }
        point(s * 5, 71, dz, dz === 50 ? 0x0b0806 : 0x2a1d14, 'eye_cornea');
        point(s * 5, 72, dz, dz === 51 ? 0xf7f0e0 : 0x2a1d14, 'eye_cornea');
        // Heavy desert upper eyelid shutter + brow ridge
        point(s * 4, 73, dz, 0xc8a464, 'eyelid_skin');
        point(s * 5, 73, dz, 0xc8a464, 'eyelid_skin');
        point(s * 6, 73, dz, 0xc68b2e, 'eyelid_skin');
        point(s * 5, 74, dz, 0xc68b2e, 'eyelid_skin');
      }
      // Slit desert nostrils
      point(s * 2, 68, 57, pal.clawDark(s * 2, 68, 57));
    }
    // Crimson & brass noseband bridle
    for (let x = -5; x <= 5; x++) {
      point(x, 72, 52, pal.brocadeCrimson(x, 72, 52));
    }
    point(0, 73, 52, pal.brassTassel(0, 73, 52));
  });

  // 5. Articulated Jaw (OralSculpt herbivore cheek-teeth & tongue + chin fur)
  partMatOptB(r.bone, 'jaw', 'head', jawHinge, [-5, 61, 43], [5, 70, 58], ({ point, clear, loft }) => {
    loft(profile, 44, 57, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? pal.creamBelly(x, y, z) : c;
    });
    box(point, -2, 63, 46, 2, 64, 55, pal.creamBelly);
    for (let z = 51; z <= 54; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 66 : 64;
        for (let y = yTop + 1; y <= 70; y++) clear(x, y, z);
        point(x, 63, z, pal.creamBelly(x, 63, z));
        if (ax === 2) {
          for (let y = 64; y <= 66; y++) point(x, y, z, pal.warmSand(x, y, z));
        } else if (ax === 1) {
          point(x, 64, z, pal.creamBelly(x, 64, z));
        } else {
          point(x, 64, z, pal.oralTongueHex);
        }
      }
    }
    for (let z = 55; z <= 57; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 63, z, pal.creamBelly(x, 63, z));
        point(x, 64, z, pal.creamBelly(x, 64, z));
      }
    }
  });

  // 6. Tufted 2-Segment Desert Tail (tail_0 -> tail_1)
  part('tail_0', 'pelvis', [0, 47, -27], [-4, 34, -33], [4, 50, -25], ({ rod }) => {
    rod([[0, 47.0, -26.5, 2.2], [0, 41.5, -29.5, 1.8], [0, 36.2, -30.6, 1.5]], pal.warmSand);
  });
  part('tail_1', 'tail_0', [0, 36, -31], [-4, 24, -34], [4, 38, -28], ({ rod }) => {
    rod([[0, 36.2, -30.6, 1.5], [0, 30.5, -31.0, 1.8], [0, 26.2, -30.8, 2.3]], pal.humpMane);
  });

  // 7. Long Endurance Camel Legs & Broad Two-Toed Cushioned Foot Pads (even-Y lower pivots at y = 22, lo[1] = 0, pads at y = 0..2)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Front leg
    part(`leg_F${side}_upper`, 'torso', [s * 8, 44, 15], [s * 8 - 5, 21, 10], [s * 8 + 5, 52, 20], ({ rod }) => {
      rod([[s * 8.0, 48.0, 15.0, 4.0], [s * 8.0, 35.0, 15.2, 3.1], [s * 8.0, 22.4, 15.4, 2.6]], pal.warmSand);
    });
    part(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 8, 22, 15], [s * 8 - 5, 0, 11], [s * 8 + 5, 25, 22], ({ point, rod }) => {
      rod([[s * 8.0, 22.6, 15.4, 2.5], [s * 8.0, 12.0, 15.6, 2.2], [s * 8.0, 3.6, 16.2, 2.6]], pal.warmSand);
      // Broad two-toed cushioned desert foot pad flush at y = 0..2
      box(point, s * 8 - 4, 0, 13, s * 8 + 4, 2, 20, pal.padTan);
      // Distinct twin blunt desert toenails at front of pad
      box(point, s * 8 - 3, 0, 20, s * 8 - 1, 1, 21, pal.clawDark);
      box(point, s * 8 + 1, 0, 20, s * 8 + 3, 1, 21, pal.clawDark);
    });

    // Hind leg
    part(`leg_B${side}_upper`, 'pelvis', [s * 8, 44, -17], [s * 8 - 5, 21, -24], [s * 8 + 5, 52, -12], ({ rod }) => {
      rod([[s * 8.0, 48.0, -17.0, 4.3], [s * 8.0, 34.5, -20.0, 3.3], [s * 8.0, 22.4, -18.2, 2.7]], pal.warmSand);
    });
    part(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 8, 22, -18], [s * 8 - 5, 0, -22], [s * 8 + 5, 25, -11], ({ point, rod }) => {
      rod([[s * 8.0, 22.6, -18.2, 2.5], [s * 8.0, 12.0, -17.4, 2.2], [s * 8.0, 3.6, -16.6, 2.6]], pal.warmSand);
      // Broad two-toed cushioned hind foot pad flush at y = 0..2
      box(point, s * 8 - 4, 0, -20, s * 8 + 4, 2, -13, pal.padTan);
      box(point, s * 8 - 3, 0, -13, s * 8 - 1, 1, -12, pal.clawDark);
      box(point, s * 8 + 1, 0, -13, s * 8 + 3, 1, -12, pal.clawDark);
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
  name: '金纹沙海驼',
  nameEn: 'Goldstripe Dune Camel',
  lore: '披覆暖沙黄与鎏金条纹短毛的稀有沙漠商队双峰巨驼，双峰间覆有深红镶金绣纹沙海织锦鞍毯与黄铜流苏鞍袋，宽厚双趾肉垫足踏沙如履平地。',
  category: 'mount',
  baseClass: 'TameableMountArchetypeBase',
  sculptArchetype: 'dune_camel_mount',
  rigCategory: 'quadruped',
  sizeTier: 'large_mount',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  voxelSize: VOXEL_SIZE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
