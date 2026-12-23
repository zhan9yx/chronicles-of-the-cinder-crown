/**
 * @file src/content/packs/fauna/b6_p2_northern_grey_wolf.js
 * Session 5 Phase 2 - Wave P2F08 Seat neon03:
 * `c2_fauna_northern_grey_wolf` (packId: `pack_c2_fauna_natural_wildlife`)
 * 北方灰狼 / Northern Grey Wolf.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Lithe, athletic northern timber wolf lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` from the lush 2-segment winter tail (`tail_1 -> tail_2`)
 *   through the tucked-waist pelvis, deep chest, thick winter neck-shoulder ruff,
 *   and long wedge muzzle.
 * - Authentic coat transition: charcoal-black and silver-tipped dorsal saddle grading
 *   through pale silver-grey flanks to cream-white chest, belly, and muzzle cheeks,
 *   paired with alert pointed ears (`ear_L`, `ear_R`) and cold amber wolf eyes.
 * - Snarling/howling canid oral cavity carved via `oralSculpt` with articulated `jaw`
 *   hinge and sharp canines (`oral: mouth.meta`).
 * - Four muscular 3-segment canid legs (`leg_{FL,FR,BL,BR}_upper/lower -> paw_{FL,FR,BL,BR}`)
 *   strictly grounded at `y = 0` (`groundOffsetY = 0`) with calibrated `motionFit`
 *   (`preset: 'canid'`, `contacts: FL/FR/BL/BR`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.12,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.12, dorsalKeel: 0.1, ventralKeel: 0.09,
      flankFlat: 0.22, pearBias: 0.06, croupGroove: 0.05,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.14, 0.27, 8),
  });
}
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c2_fauna_northern_grey_wolf';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE = 0.015; // 1.5cm per voxel (~0.92m tall at ear tips, ~1.89m nose-to-tail)

/* ============================================================================
 * 1. Coherent Northern Grey Wolf Coat & Anatomy Palettes
 * ========================================================================== */

const FUR_SADDLE = paint('fur', 0x353940);
const FUR_DARK = paint('fur', 0x24272c);
const FUR_SILVER = paint('fur', 0x7b818a);
const FUR_FLANK = paint('fur', 0x9ea3ab);
const FUR_RUFF = paint('fur', 0xb8bdc4);
const FUR_CREAM = paint('fur', 0xddd9ce);
const EAR_INNER = paint('fur', 0xc9bfb4);
const PAW_DARK = paint('fur', 0x45484f);
const CLAW_DARK = paint('ashlar', 0x1c1b1e);
const NOSE_BLACK = 0x161619;
const EYE_AMBER = 0xe8a832;
const EYE_PUPIL = 0x1a1510;

const ORAL_GUM = 0x944854;
const ORAL_PALATE = 0xad5a66;
const ORAL_TONGUE = 0xcc6c78;

/* ============================================================================
 * 2. Canid Motion Profile, Contact Fit & Action Repertoire
 * ========================================================================== */

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'jaw' || name === 'eye_L' || name === 'eye_R') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 1);
        eyeG.set(lx, ly, lz, c, mat);
      }
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0];
    const ly = Math.round(y) - eyeLo[1];
    const lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && ly >= 0 && lz >= 0 && lx < eyeG.dimX && ly < eyeG.dimY && lz < eyeG.dimZ) {
      eyeG.clear(lx, ly, lz);
    }
  };
  return { part, eyeSet, eyeClear, eyeBox };
}

export const NIGHT_EYE_STYLE = Object.freeze({
  mode: 'luminous_iris_ring',
  ringHex: '#f5b82e',
  catchlightHex: '#fff4d2',
  maxPupilFillRatio: 0.62,
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
  nightEyeStyle: NIGHT_EYE_STYLE,
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.105,
        0.015,
        0.15
      ],
      "max": [
        -0.075,
        0.045,
        0.18
      ]
    },
    "center": [
      -0.09,
      0.03,
      0.165
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "VerticalSlit",
    "irisHex": "#d99b26",
    "eyelidHex": "#545960",
    "nocturnal": true,
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff4d2",
      "maxPupilFillRatio": 0.62
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.09,
        0.015,
        0.15
      ],
      "max": [
        0.12,
        0.045,
        0.18
      ]
    },
    "center": [
      0.105,
      0.03,
      0.165
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "VerticalSlit",
    "irisHex": "#d99b26",
    "eyelidHex": "#545960",
    "nocturnal": true,
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff4d2",
      "maxPupilFillRatio": 0.62
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'wolf_canid',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.015,
  speciesRigTarget: 'canine_wolf_fox',
  speciesClade: 'wolf_canid',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#24272c',
      eyelidHex: '#545960',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#545960' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#545960' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#24272c',
      backingHex: '#161619',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.55,
      eyeGlowHex: '#f5b82e',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'hound',
  strideHz: 1.74,
  sway: 0.044,
  lateral: 0.018,
  counter: 0.072,
  tailLag: 0.56,
  crestLag: 0.2,
  breathHz: 0.54,
  breath: 0.014,
  curiosity: 0.26,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.4,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['pack_howl', 'play_bow', 'paw_lick_groom', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_charge',
  'attack_claw_l',
  'attack_claw_r',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// All four canid paw pivots sit at y = 6 voxels, flat padded soles strictly at y = 0 (-6 * 0.015 = -0.09m)
const SOLE_Y_M = Number((-6 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-3 * VOXEL_SIZE).toFixed(5)), Number((21 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Unified Continuous Canid Profile (Bushy Tail -> Tucked Loin -> Winter Ruff -> Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-74, 28.0, 1.8, 1.8],
  [-62, 31.5, 4.6, 4.8],
  [-48, 37.0, 4.4, 4.4],
  [-34, 42.0, 4.8, 4.8],
  [-24, 43.5, 9.6, 9.4],
  [-10, 42.5, 8.8, 8.4],
  [4, 44.0, 10.6, 11.4],
  [16, 46.0, 11.8, 12.2],
  [24, 47.5, 10.4, 10.6],
  [30, 48.0, 8.8, 8.8],
  [36, 48.0, 8.4, 8.2],
  [44, 46.2, 5.2, 5.0],
  [52, 45.2, 2.6, 2.6],
]);

const MOUTH_LIP = (z) => 44.2 - Math.max(0, (z - 35) * 0.04);

function shadeWolfBody(x, y, z, v, u) {
  const ax = Math.abs(x);
  // Thick pale silver winter ruff wrapping neck and shoulders (z = 12..29)
  if (z >= 14 && z <= 29 && v < 0.45 && v > -0.45) {
    return ((x + y) & 3) === 0 ? FUR_CREAM(x, y, z) : FUR_RUFF(x, y, z);
  }
  // Charcoal-black & silver-tipped dorsal saddle along spine
  if (v > 0.56 && ax <= 5) {
    return ((x + z) & 3) === 0 ? FUR_SILVER(x, y, z) : FUR_SADDLE(x, y, z);
  }
  if (v > 0.22) return FUR_SILVER(x, y, z);
  // Cream-white chest & underbelly
  if (v < -0.35 && Math.abs(u) < 0.78) return FUR_CREAM(x, y, z);
  return FUR_FLANK(x, y, z);
}

function shadeWolfTail(x, y, z, v) {
  // Charcoal-black dorsal tail stripe and dark brush tip
  if (z <= -66) return FUR_DARK(x, y, z);
  if (v > 0.35) return FUR_SADDLE(x, y, z);
  if (v < -0.35) return FUR_CREAM(x, y, z);
  return FUR_FLANK(x, y, z);
}

function shadeWolfHead(x, y, z, v) {
  const ax = Math.abs(x);
  // Glossy black wolf nose at snout tip
  if (z >= 50 && ax <= 2 && y >= 44 && y <= 47) return NOSE_BLACK;
  // Cold amber wolf eyes beneath dark brow ridge
  if (z >= 39 && z <= 41 && ax >= 4 && ax <= 5 && y >= 48 && y <= 49) {
    return z === 41 && ax === 4 && y === 49 ? EYE_PUPIL : EYE_AMBER;
  }
  // Dark brow & muzzle bridge markings
  if (z >= 36 && z <= 49 && ax <= 2 && y >= 47) return FUR_SADDLE(x, y, z);
  // Cream-white muzzle cheeks & chin ruff
  if ((z >= 38 && y <= 46) || (z >= 30 && z <= 38 && y <= 44)) return FUR_CREAM(x, y, z);
  if (v > 0.45) return FUR_SILVER(x, y, z);
  return FUR_RUFF(x, y, z);
}

/* ============================================================================
 * 4. Articulated Canid Wolf Rig Builder (Lazy)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.45));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 44, 35],
    lip: MOUTH_LIP,
    tip: 51,
    skin: shadeWolfHead,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis <-> torso <-> neck <-> head & tail_1 -> tail_2
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -10, 1, 0.34, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -10, -1, 0.34, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 20, 1, 0.34, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 20, -1, 0.34, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 30, 1, 0.34, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 30, -1, 0.34, 2);
  const tail1Plug = loftSocketPlug(BODY_PROFILE, -34, 1, 0.35, 2);
  const tail2Plug = loftSocketPlug(BODY_PROFILE, -54, 1, 0.35, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      // Wolf howl head-up tilt during roar / special
      if (clip === 'roar' || clip === 'special') {
        if (n.name === 'neck') n.rotation.x -= 0.42;
        if (n.name === 'head') n.rotation.x -= 0.38;
      }
    },
  });

  const { part: add, eyeSet, eyeClear, eyeBox } = createEyeSculptor(builder);

  // 1. Torso: Deep Athletic Chest & Thick Winter Shoulder Ruff
  add('torso', 'root', [0, 45, 6], [-15, 30, -18], [15, 62, 28], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -10, 20, shadeWolfBody);
    torsoToPelvisPlug.draw(loft, FUR_SILVER);
    torsoToNeckPlug.draw(loft, FUR_RUFF);
  });

  // 2. Pelvis: Lithe Tucked-Waist Hindquarters
  add('pelvis', 'torso', [0, 43, -10], [-13, 30, -37], [13, 56, -2], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -34, -10, shadeWolfBody);
    pelvisToTorsoPlug.draw(loft, FUR_SILVER);
  });

  // 3. Neck: Thick Furred Winter Collar
  add('neck', 'torso', [0, 47, 20], [-13, 34, 12], [13, 60, 38], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, 20, 30, shadeWolfBody);
    neckToTorsoPlug.draw(loft, FUR_RUFF);
    neckToHeadPlug.draw(loft, FUR_RUFF);
  });

  // 4. Head: Wedge Wolf Skull, Amber Eyes & Upper Snarling Oral Vault
  add('head', 'neck', [0, 48, 30], [-11, 38, 22], [11, 58, 54], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, 30, 52, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c === null) return null;
      if (c === ORAL_GUM || c === ORAL_TONGUE || c === ORAL_PALATE) {
        if (z >= 46 || Math.abs(u) > 0.45 || y <= 44) return shadeWolfHead(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition({ point }, true);
    for (let z = 42; z <= 45; z++) {
      for (let y = 44; y <= 45; y++) eyeClear(0, y, z);
      eyeSet(0, 46, z, ORAL_PALATE, 1);
    }
    headToNeckPlug.draw(loft, FUR_RUFF);
    // Cold amber wolf eyes (`eye_cornea`) framed beneath dark brow ridges (`eyelid_skin`)
    for (const s of [-1, 1]) {
      eyeBox(s * 5, 51, 39, s * 7, 52, 42, FUR_SADDLE, 'eyelid_skin');
      eyeBox(s * 5, 48, 39, s * 7, 48, 42, FUR_SADDLE, 'eyelid_skin');
      eyeBox(s * 6, 49, 40, s * 7, 50, 41, (x, y, z) => (
        z === 41 && Math.abs(x) === 7 && y === 50 ? EYE_PUPIL : EYE_AMBER
      ), 'eye_cornea');
    }
  });

  // 5. Jaw: Articulated Fanged Lower Wolf Jaw
  add('jaw', 'head', [0, 44, 35], [-8, 38, 30], [8, 48, 52], ({ point, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w13aSweep(point, [[-2.374, 44, 35, 3], [2.374, 44, 35, 3]], mouth.meta.gum);
    __w13aLoft(point, BODY_PROFILE, 34, 51, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if (c === ORAL_GUM || c === ORAL_TONGUE || c === ORAL_PALATE || c === mouth.meta.throat) {
        if (z >= 46 || Math.abs(u) > 0.45 || y <= 42) return shadeWolfHead(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition({ point }, false);
    // Recessed interior tongue strictly enclosed inside closed jaw (chin y<=42 & outer walls x=+-2 stay wolf fur)
    for (let z = 40; z <= 45; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 0 ? 43 : ax === 1 ? 44 : 46;
        eyeSet(x, 42, z, shadeWolfHead(x, 42, z, -0.8), 1);
        for (let y = yTop + 1; y <= 48; y++) eyeClear(x, y, z);
        if (ax <= 1) {
          eyeSet(x, yTop, z, ORAL_TONGUE, 1);
        } else {
          for (let y = 43; y <= yTop; y++) eyeSet(x, y, z, shadeWolfHead(x, y, z, -0.2), 1);
        }
      }
    }
  });

  // 6. Sharp Alert Pointed Wolf Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const ex = sx * 5;
    add(
      `ear_${sideName}`,
      'head',
      [ex, 54, 34],
      [ex - 4, 52, 30],
      [ex + 4, 63, 38],
      ({ point }) => {
        for (let dy = 0; dy <= 8; dy += 1) {
          const halfW = Math.max(0, Math.round(2.8 * (1 - dy / 9.2)));
          for (let dx = -halfW; dx <= halfW; dx += 1) {
            for (let dz = -1; dz <= 1; dz += 1) {
              const isTip = dy >= 7;
              const isInner = dz === 1 && !isTip && Math.abs(dx) < halfW;
              const col = isTip
                ? FUR_DARK(ex + dx, 54 + dy, 34 + dz)
                : isInner
                  ? EAR_INNER(ex + dx, 54 + dy, 34 + dz)
                  : FUR_SADDLE(ex + dx, 54 + dy, 34 + dz);
              point(ex + dx, 54 + dy, 34 + dz, col);
            }
          }
        }
      },
    );
  }

  // 7. Two-Segment Lush Bushy Winter Tail (`tail_1 -> tail_2`)
  add('tail_1', 'pelvis', [0, 42, -34], [-7, 29, -56], [7, 48, -28], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -54, -34, shadeWolfTail);
    tail1Plug.draw(loft, FUR_SADDLE);
  });

  add('tail_2', 'tail_1', [0, 34, -54], [-7, 24, -75], [7, 41, -48], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -74, -54, shadeWolfTail);
    tail2Plug.draw(loft, FUR_SADDLE);
  });

  // 8. Four Athletic Canid Legs (`leg_{FL,FR,BL,BR}_upper/lower -> paw_{FL,FR,BL,BR}`, soles at y = 0)
  const legSpecs = [
    { side: 'FL', lx: -7, lz: 14, hipY: 36, kneeY: 20, kneeZ: 14, rTop: 4.0, rMid: 2.8 },
    { side: 'FR', lx: 7, lz: 14, hipY: 36, kneeY: 20, kneeZ: 14, rTop: 4.0, rMid: 2.8 },
    { side: 'BL', lx: -7, lz: -22, hipY: 37, kneeY: 20, kneeZ: -26, rTop: 4.6, rMid: 3.0 },
    { side: 'BR', lx: 7, lz: -22, hipY: 37, kneeY: 20, kneeZ: -26, rTop: 4.6, rMid: 3.0 },
  ];

  for (const leg of legSpecs) {
    const { side, lx, lz, hipY, kneeY, kneeZ, rTop, rMid } = leg;
    const minZ = Math.min(lz, kneeZ);
    const maxZ = Math.max(lz, kneeZ);

    add(
      `leg_${side}_upper`,
      side.startsWith('F') ? 'torso' : 'pelvis',
      [lx, hipY, lz],
      [lx - 6, kneeY - 3, minZ - 5],
      [lx + 6, hipY + 7, maxZ + 5],
      ({ point }) => {
        fillTaperedLimb(point, lx, hipY + 4, lz, lx, kneeY - 1, kneeZ, rTop, rMid, (x, y, z, t) =>
          t > 0.7 ? FUR_FLANK(x, y, z) : FUR_SILVER(x, y, z),
        );
      },
    );

    add(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, kneeY, kneeZ],
      [lx - 5, 4, minZ - 4],
      [lx + 5, kneeY + 3, maxZ + 5],
      ({ point }) => {
        fillTaperedLimb(point, lx, kneeY + 1, kneeZ, lx, 6, lz, rMid, 2.2, (x, y, z, t) =>
          t > 0.65 ? FUR_CREAM(x, y, z) : FUR_FLANK(x, y, z),
        );
      },
    );

    // Padded Clawed Canid Paw strictly grounded at y = 0
    add(
      `paw_${side}`,
      `leg_${side}_lower`,
      [lx, 6, lz],
      [lx - 4, 0, lz - 4],
      [lx + 4, 8, lz + 7],
      ({ point }) => {
        // Wrist/ankle overlap
        fillTaperedLimb(point, lx, 7, lz, lx, 2, lz, 2.2, 2.4, (x, y, z) => FUR_CREAM(x, y, z));
        // Flat paw pad base strictly at y = 0..2
        for (let z = lz - 2; z <= lz + 3; z += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            for (let y = 0; y <= 2; y += 1) {
              point(lx + dx, y, z, y === 0 ? PAW_DARK(lx + dx, y, z) : FUR_CREAM(lx + dx, y, z));
            }
          }
        }
        // Four forward canid toes with dark claws strictly at y = 0..1
        for (const tx of [-2, -1, 1, 2]) {
          for (let z = lz + 3; z <= lz + 6; z += 1) {
            point(lx + tx, 0, z, z === lz + 6 ? CLAW_DARK(lx + tx, 0, z) : FUR_CREAM(lx + tx, 0, z));
            if (z < lz + 6) point(lx + tx, 1, z, FUR_CREAM(lx + tx, 1, z));
          }
        }
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return handle;
}

/* ============================================================================
 * 5. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.20, y: 0, z: -0.98 }),
  max: Object.freeze({ x: 0.20, y: 0.96, z: 0.98 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.19, y: 0, z: -0.58 }),
      max: Object.freeze({ x: 0.19, y: 0.88, z: 0.78 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-3 * VOXEL_SIZE).toFixed(5)), Number((21 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail_2', offset: Object.freeze([0, -0.09, -0.3]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 120000,
  maxDrawCalls: 24,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_fauna_northern_grey_wolf',
  kind: 'creature_portrait',
  coatHex: 0x7b818a,
  eyeHex: 0xe8a832,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'medium_predator',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
});

export function buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

export function createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '北方灰狼',
    nameEn: 'Northern Grey Wolf',
    lore: '矫健凌厉的寒地犬科掠食者，颈肩披厚实浅灰冬毛围领，炭黑银灰背鞍衔接乳白胸腹，双耳警觉直立，冷冽琥珀狼眼伺机突袭。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'natural_wildlife', 'wolf', 'canid', 'predator', 'quadruped'],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '北方灰狼',
  nameEn: 'Northern Grey Wolf',
  lore: '矫健凌厉的寒地犬科掠食者，颈肩披厚实浅灰冬毛围领，炭黑银灰背鞍衔接乳白胸腹，双耳警觉直立，冷冽琥珀狼眼伺机突袭。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'natural_wildlife',
    'wolf',
    'canid',
    'predator',
    'quadruped',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
