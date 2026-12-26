/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_lizardfolk_elite.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 1 (Lizardfolk Specialists & Chief).
 *
 * Implements the V3.2 Mastercraft articulated amphibious reptilian biped model for
 * the marsh hierarchy (`lizardfolk` / `lizardfolk_stalker`), covering 20 of 28 canonical
 * looks: 16 specialist looks (`archer`, `heavy`, `mage`, `shaman`) + 4 `chief` looks
 * across forms `['base', 'broad_crest']` and regional coats `[null, 'reed_frill']`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

const ASSET_ID = 'cfam_lizardfolk_marsh_hierarchy';
const VOXEL_SIZE_METERS = 0.017;

const RANKS = Object.freeze(['specialist', 'chief']);
const FORMS = Object.freeze(['base', 'broad_crest']);
const SPECIALTIES = Object.freeze(['archer', 'heavy', 'mage', 'shaman']);
const COATS = Object.freeze([null, 'reed_frill']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'lizardfolk',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const EXPLICIT_LOOKS = [];
const ALL_COVERED_LOOKS = [];

for (const rank of RANKS) {
  const roles = rank === 'specialist' ? SPECIALTIES : [null];
  for (const specialty of roles) {
    for (const form of FORMS) {
      for (const regional of COATS) {
        const tuple = Object.freeze({
          familyId: 'lizardfolk',
          rank,
          specialty,
          form,
          regional,
        });
        ALL_COVERED_LOOKS.push(tuple);
        if (!(specialty === null && regional === null)) {
          EXPLICIT_LOOKS.push(tuple);
        }
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'lizardfolk',
  speciesId: 'lizardfolk_stalker',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
  highTierVariants: Object.freeze([
    Object.freeze({
      id: 'sun_crest_chieftain',
      labelZh: '日冠蜥人酋长',
      labelEn: 'Sun-Crest Chieftain',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'chief', specialty: 'sun_crest_chieftain', form: 'broad_crest', regional: null }),
    }),
    Object.freeze({
      id: 'spine_frill_shaman',
      labelZh: '棘领萨满蜥人',
      labelEn: 'Spine-Frill Shaman',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'specialist', specialty: 'spine_frill_shaman', form: 'broad_crest', regional: 'reed_frill' }),
    }),
  ]),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
  'attack_tail_sweep',
  'attack_bite',
  'roar',
  'swim',
  'prowl',
  'attack_charge',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
]);

export const NIGHT_EYE_STYLE = Object.freeze({
  mode: 'luminous_iris_ring',
  ringHex: '#f5b82e',
  catchlightHex: '#fff4d2',
  maxPupilFillRatio: 0.62,
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.44,
  moodTint: Object.freeze([0.92, 0.76, 0.16]),
  nightEyeStyle: NIGHT_EYE_STYLE,
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const INTELLIGENCE_TIER = 'High';

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'lizardfolk_reptile',
  archetype: 'biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);
const BACK_AXIS = Object.freeze([0, 0, -1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: 1,
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, Number((-6 * VOXEL_SIZE_METERS).toFixed(5)), Number((3 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
      bendSign: 1,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, Number((-6 * VOXEL_SIZE_METERS).toFixed(5)), Number((3 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
      bendSign: 1,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([Number((1 * VOXEL_SIZE_METERS).toFixed(5)), Number((-16 * VOXEL_SIZE_METERS).toFixed(5)), Number((4.5 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([Number((-1 * VOXEL_SIZE_METERS).toFixed(5)), Number((-16 * VOXEL_SIZE_METERS).toFixed(5)), Number((4.5 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back_high',
      bone: 'torso',
      at: Object.freeze([0, 0.315, -0.175]),
      up: UP_AXIS,
      forward: BACK_AXIS,
    }),
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((6 * VOXEL_SIZE_METERS).toFixed(5)), Number((21 * VOXEL_SIZE_METERS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.119,
        0.136,
        0.085
      ],
      "max": [
        -0.102,
        0.187,
        0.136
      ]
    },
    "center": [
      -0.1105,
      0.1615,
      0.1105
    ],
    "facing": [
      -0.7071,
      0,
      0.7071
    ],
    "voxelSize": 0.017,
    "pupilShape": "VerticalSlit",
    "irisHex": 16103470,
    "eyelidHex": 4152886,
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
        0.102,
        0.136,
        0.085
      ],
      "max": [
        0.119,
        0.187,
        0.136
      ]
    },
    "center": [
      0.1105,
      0.1615,
      0.1105
    ],
    "facing": [
      0.7071,
      0,
      0.7071
    ],
    "voxelSize": 0.017,
    "pupilShape": "VerticalSlit",
    "irisHex": 16103470,
    "eyelidHex": 4152886,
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

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.017,
  speciesRigTarget: 'reptilian_lizardfolk',
  speciesClade: 'lizardfolk_reptile',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 3,
      eyeHeightV: 3,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#1c2b1d',
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#1e3f33',
      backingHex: '#2e1722',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.44,
      eyeGlowHex: '#f5b82e',
    },
  },
});

export const MOTION_PROFILE = Object.freeze({
  topology: 'humanoid',
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_ACTIONS,
  idle: 'guard',
  strideHz: 1.24,
  sway: 0.064,
  lateral: 0.019,
  counter: 0.11,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.008,
  curiosity: 0.15,
  windup: 0.42,
  strike: 0.19,
  recovery: 0.48,
});

/* ==========================================================================
 * AMPHIBIOUS HIERARCHY PALETTES & ORAL TISSUE CONSTANTS
 * ========================================================================== */

const scaleMarshOlive = paint('scale', 0x355c3e);
const scaleDeepTeal = paint('scale', 0x1e3f33);
const scaleAlphaSlate = paint('scale', 0x2a4a3f);
const scaleBellyOchre = paint('scale', 0x9fa86c);
const scaleRidgeMoss = paint('scale', 0x26482f);
const scaleCrestAmber = paint('scale', 0x8d933a);

const reedFrondGreen = paint('thatch', 0x4b6e35);
const reedDrySedge = paint('thatch', 0x897d49);
const swampHideDark = paint('timber', 0x3d2f20);
const wovenSinew = paint('timber', 0x664d30);
const boneIvory = paint('plaster', 0xe0d7c0);
const turtleShellDark = paint('ashlar', 0x3a4934);
const turtleShellRim = paint('ashlar', 0x766e46);
const featherMarshRed = paint('feather', 0x8f3a2a);
const featherTealPlume = paint('feather', 0x2e6f69);
const marshAmberGlow = 0xf0a624;

const THROAT_HEX = 0x2e1722;
const PALATE_HEX = 0x863244;
const GUM_HEX = 0x5c2030;
const TONGUE_HEX = 0xd45668;
const TEETH_HEX = 0xf2e4bf;
const EYE_IRIS_HEX = 0xf5b82e;
const EYE_SLIT_HEX = 0x141210;
const EYE_CATCHLIGHT_HEX = 0xfff4d2;

const ORAL_META = Object.freeze({
  back: 12,
  tip: 26,
  lipY: 89,
  throat: THROAT_HEX,
  palate: PALATE_HEX,
  tongue: TONGUE_HEX,
  gum: GUM_HEX,
  teeth: TEETH_HEX,
  baleen: false,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty)
    ? raw.specialty
    : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'reed_frill' ? 'reed_frill' : null;
  return { familyId: 'lizardfolk', rank, specialty, form, regional };
}

function makeScaleShader(baseScale) {
  return function shade(x, y, z) {
    if (z >= 5 && Math.abs(x) <= 6) return scaleBellyOchre(x, y, z);
    if (z <= -5 || (y + Math.abs(x)) % 6 === 0) return scaleDeepTeal(x, y, z);
    return baseScale(x, y, z);
  };
}

function sealBoneConnected(g, ax, ay, az, coreColor, matKey = 'scale') {
  const cx = Math.max(0, Math.min(g.dimX - 2, Math.round(ax)));
  const cy = Math.max(0, Math.min(g.dimY - 2, Math.round(ay)));
  const cz = Math.max(0, Math.min(g.dimZ - 2, Math.round(az)));
  if (!g.get(cx, cy, cz)) {
    g.box(cx, cy, cz, cx + 1, cy + 1, cz + 1, coreColor, matKey);
  }
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const seed = Math.round(ay) * S + Math.round(az) * X + Math.round(ax);
  let start = g.inBounds(Math.round(ax), Math.round(ay), Math.round(az)) && cells[seed]
    ? seed
    : cy * S + cz * X + cx;
  if (!cells[start]) {
    start = cells.findIndex((v) => v !== 0);
    if (start < 0) return;
  }

  const vis = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) { vis[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) { vis[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) { vis[cur - X] = 1; queue[tail++] = cur - X; }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) { vis[cur + X] = 1; queue[tail++] = cur + X; }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) { vis[cur - S] = 1; queue[tail++] = cur - S; }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) { vis[cur + S] = 1; queue[tail++] = cur + S; }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) cells[i] = 0;
  }
}

function makeBoneSculptor(rigInstance) {
  rigInstance.bone('root', null, [0, 0, 0]);
  return function part(name, parent, pivot, lo, hi, drawFn, coreColor = scaleMarshOlive, defaultMat = 'scale') {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    rigInstance.bone(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const set = (x, y, z, col, mat = defaultMat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        if (c != null) g.set(x - ox, y - oy, z - oz, c, mat ?? defaultMat);
      };
      const box = (x0, y0, z0, x1, y1, z1, col, mat = defaultMat) => {
        const ax0 = Math.min(x0, x1);
        const ax1 = Math.max(x0, x1);
        const ay0 = Math.min(y0, y1);
        const ay1 = Math.max(y0, y1);
        const az0 = Math.min(z0, z1);
        const az1 = Math.max(z0, z1);
        const fn = typeof col === 'function'
          ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
          : col;
        g.box(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz, fn, mat ?? defaultMat);
      };
      const clear = (x0, y0, z0, x1, y1, z1) => {
        const ax0 = Math.min(x0, x1);
        const ax1 = Math.max(x0, x1);
        const ay0 = Math.min(y0, y1);
        const ay1 = Math.max(y0, y1);
        const az0 = Math.min(z0, z1);
        const az1 = Math.max(z0, z1);
        g.clearBox(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat = defaultMat) => {
        const fn = typeof col === 'function'
          ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
          : col;
        g.ellipsoid(cx - ox, cy - oy, cz - oz, rx, ry, rz, fn, mat ?? defaultMat);
      };
      const spine = (nodes, col, mat = defaultMat, stepsPerSeg = 30) => {
        const fn = typeof col === 'function'
          ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, rx, ry = rx, rz = rx]) => ({
            x: x - ox,
            y: y - oy,
            z: z - oz,
            rx,
            ry,
            rz,
          })),
          {
            matKey: mat ?? defaultMat,
            stepsPerSeg,
            color: typeof col === 'number' ? col : 0x355c3e,
            colorFn: fn,
          }
        );
      };
      const line = (points, col, r = 0, mat = defaultMat) => {
        const localPts = points.map(([x, y, z]) => [x - ox, y - oy, z - oz]);
        const fn = typeof col === 'function'
          ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
          : col;
        strand(g, localPts, fn, r, mat ?? defaultMat);
      };

      drawFn({ g, set, box, clear, ellipsoid, spine, line });
      sealBoneConnected(g, anchor[0], anchor[1], anchor[2], coreColor, defaultMat);
    });
  };
}

/* ==========================================================================
 * LIZARDFOLK ELITE & CHIEF RIG BUILDER (19 NODES / 18 MESH BONES)
 * ========================================================================== */

function solveLizardfolkElitePose(n, t, clip) {
  const name = n.name;
  if (name === 'tail_0' || name === 'tail_1' || name === 'tail_2') {
    const idx = name === 'tail_0' ? 0 : name === 'tail_1' ? 1 : 2;
    const wave = Math.sin(t * (clip === 'swim' ? 6.2 : 3.0) - idx * 0.72);
    if (clip === 'swim') {
      n.rotation.y += (0.28 + idx * 0.12) * wave;
      n.rotation.x += 0.06;
    } else if (clip === 'attack_tail_sweep') {
      n.rotation.y += (0.46 + idx * 0.16) * Math.sin(t * 7.2);
    } else {
      n.rotation.y += (0.11 + idx * 0.05) * wave;
    }
  } else if (clip === 'roar') {
    if (name === 'arm_R_upper' || name === 'arm_L_upper') {
      n.rotation.x -= 0.82 + 0.14 * Math.sin(t * 5.2);
      n.rotation.z += n.side * 0.34;
    }
  } else if (clip === 'swim') {
    if (name === 'torso') n.rotation.x += 0.44;
    if (name === 'arm_R_upper' || name === 'arm_L_upper') {
      n.rotation.x += 0.34 + 0.22 * Math.sin(t * 5 + n.side);
    }
  } else if (clip === 'attack' || clip === 'attack_claw_r' || clip === 'attack_claw_l') {
    if (name === 'arm_R_upper') n.rotation.x -= 1.02 * Math.sin(t * 5.0);
    if (name === 'arm_L_upper') n.rotation.x -= 0.56 * Math.cos(t * 5.0);
  }
}

function buildLizardfolkMarshHierarchyRig(id, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? ctx.look?.variant ?? ctx.look?.specialty ?? '').trim().toLowerCase();
  const isSunCrest = rawVariant === 'sun_crest_chieftain';
  const isSpineFrill = rawVariant === 'spine_frill_shaman';
  const rank = isSunCrest ? 'chief' : isSpineFrill ? 'specialist' : look.rank;
  const specialty = isSunCrest ? null : isSpineFrill ? 'shaman' : look.specialty;
  const form = isSunCrest || isSpineFrill ? 'broad_crest' : look.form;
  const regional = isSpineFrill ? 'reed_frill' : look.regional;
  const isChief = rank === 'chief';
  const isBroadCrest = form === 'broad_crest';
  const hasReedFrill = regional === 'reed_frill';

  const primaryScale = isChief ? scaleAlphaSlate : scaleMarshOlive;
  const scaleShade = makeScaleShader(primaryScale);

  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    solve: solveLizardfolkElitePose,
  });

  const part = makeBoneSculptor(r);

  // 1. PELVIS ([0, 44, 0]) - Broad reptilian hip basin & role-specific pelvic harness
  part('pelvis', 'root', [0, 44, 0], [-18, 33, -15], [18, 57, 14], ({ box, ellipsoid, line }) => {
    const hipW = isChief || specialty === 'heavy' ? 10.6 : 9.6;
    ellipsoid(0, 44, 0, hipW, 6.4, 7.8, scaleShade);
    ellipsoid(0, 53, 0, 8.2, 5.4, 6.6, scaleShade);
    ellipsoid(0, 42, -9, 6.0, 5.2, 5.8, scaleDeepTeal);
    for (const s of [-1, 1]) {
      ellipsoid(s * 8, 42, 0, 5.6, 5.6, 5.6, scaleShade);
    }

    ellipsoid(0, 46, 0, hipW + 0.8, 2.6, 8.4, swampHideDark);
    box(-3, 45, 7, 3, 48, 9, boneIvory);
    for (let x = -6; x <= 6; x += 1) {
      box(x, 35 + (Math.abs(x) % 3), 6, x, 45, 8, Math.abs(x) <= 2 ? wovenSinew : swampHideDark);
    }

    if (isChief) {
      // Alpha trophy crocodile-jaw belt buckle & layered bone hip tassets
      ellipsoid(0, 46, 9, 3.6, 3.2, 2.8, boneIvory);
      line([[-3, 47, 10], [-6, 49, 11]], boneIvory, 1.1);
      line([[3, 47, 10], [6, 49, 11]], boneIvory, 1.1);
      for (const s of [-1, 1]) {
        box(s * 11, 36, -5, s * 14, 46, 6, turtleShellDark);
        box(s * 12, 39, -3, s * 15, 43, 4, boneIvory);
      }
    } else if (specialty === 'heavy') {
      // Heavy armored osteoderm hip plates & turtle-shell front fauld
      box(-7, 36, 8, 7, 46, 11, turtleShellDark);
      box(-5, 38, 10, 5, 44, 12, turtleShellRim);
      for (const s of [-1, 1]) {
        box(s * 11, 37, -5, s * 14, 46, 6, turtleShellDark);
      }
    } else if (specialty === 'archer') {
      // Lithe stalker reed-woven arrow pouch on right hip
      box(10, 38, -3, 14, 46, 4, reedDrySedge);
      box(11, 46, -1, 13, 48, 2, boneIvory);
    } else if (specialty === 'mage') {
      // Marsh-amber charm belt & carved amber-rune hip talismans
      for (const sx of [-11, -7, 7, 11]) {
        box(sx - 1, 41, 5, sx + 1, 46, 8, boneIvory);
        box(sx, 42, 8, sx, 44, 9, marshAmberGlow, 'emissive_rune');
      }
    } else if (specialty === 'shaman') {
      // Hanging bone fetish ribs & marsh feathers around waist
      for (const sx of [-11, -7, 7, 11]) {
        line([[sx, 45, 5], [sx, 36, 7]], boneIvory, 1.2);
      }
      ellipsoid(-11, 43, 0, 2.8, 3.2, 2.8, boneIvory);
      ellipsoid(11, 43, 0, 2.8, 3.2, 2.8, boneIvory);
    }

    if (hasReedFrill) {
      for (const s of [-1, 1]) {
        for (const zOff of [-4, -1, 2, 5]) {
          line([[s * 11, 45, zOff], [s * 14, 38, zOff - 1]], zOff % 2 === 0 ? reedFrondGreen : reedDrySedge, 1.1);
        }
      }
    }
  }, primaryScale);

  // 2. TAIL_0 ([0, 42, -9]) - Heavy alpha/elite crocodilian tail base with tall osteoderm ridge
  part('tail_0', 'pelvis', [0, 42, -9], [-11, 29, -31], [11, 52, -3], ({ box, ellipsoid, spine }) => {
    const bulk = isChief || specialty === 'heavy' ? 1.1 : 1.0;
    ellipsoid(0, 42, -9, 6.0 * bulk, 5.4 * bulk, 5.8, scaleDeepTeal);
    spine(
      [
        [0, 42, -9, 6.0 * bulk, 5.6 * bulk, 5.8],
        [0, 38, -18, 5.2 * bulk, 5.0 * bulk, 5.2],
        [0, 35, -26, 4.6 * bulk, 4.6 * bulk, 4.6],
      ],
      scaleShade
    );
    ellipsoid(0, 35, -26, 4.6, 4.6, 4.6, scaleDeepTeal);
    spine([[0, 37, -11, 3.8, 2.0, 3.8], [0, 32, -24, 3.0, 1.8, 3.0]], scaleBellyOchre);
    for (let z = -11; z >= -25; z -= 3) {
      const yTop = Math.round(46 - ((-z - 11) / 14) * 6);
      const h = isChief || isBroadCrest ? 4 : specialty === 'heavy' ? 3 : 2;
      box(-1, yTop, z - 1, 1, yTop + h, z, isChief || isBroadCrest ? scaleCrestAmber : scaleRidgeMoss);
    }
  }, primaryScale);

  // 3. TAIL_1 ([0, 35, -26]) - Mid swimming tail with serrated dorsal keel
  part('tail_1', 'tail_0', [0, 35, -26], [-8, 22, -49], [8, 44, -21], ({ box, ellipsoid, spine }) => {
    ellipsoid(0, 35, -26, 4.6, 4.6, 4.6, scaleDeepTeal);
    spine(
      [
        [0, 35, -26, 4.4, 4.4, 4.4],
        [0, 31, -35, 3.6, 4.0, 3.8],
        [0, 28, -44, 3.2, 3.6, 3.4],
      ],
      scaleShade
    );
    ellipsoid(0, 28, -44, 3.4, 3.6, 3.4, scaleDeepTeal);
    for (let z = -28; z >= -43; z -= 3) {
      const yTop = Math.round(39 - ((-z - 28) / 15) * 6);
      const h = isChief || isBroadCrest ? 3 : 2;
      box(-1, yTop, z - 1, 1, yTop + h, z, isChief || isBroadCrest ? scaleCrestAmber : scaleRidgeMoss);
    }
  }, primaryScale);

  // 4. TAIL_2 ([0, 28, -44]) - Tapered amphibious rudder tail tip
  part('tail_2', 'tail_1', [0, 28, -44], [-6, 18, -65], [6, 36, -39], ({ box, ellipsoid, spine }) => {
    ellipsoid(0, 28, -44, 3.4, 3.6, 3.4, scaleDeepTeal);
    spine(
      [
        [0, 28, -44, 3.2, 3.6, 3.2],
        [0, 26, -53, 2.1, 3.4, 2.5],
        [0, 25, -61, 1.3, 2.5, 1.8],
      ],
      scaleDeepTeal
    );
    for (let z = -47; z >= -62; z -= 2) {
      const finH = isSunCrest ? (z > -56 ? 5 : 4) : (z > -56 ? 3 : 2);
      box(0, 28, z - 1, 0, 28 + finH, z, isSunCrest && z <= -53 ? boneIvory : scaleCrestAmber, isSunCrest && z <= -53 ? 'ashlar' : 'scale');
    }
    if (isSunCrest) {
      box(-1, 23, -63, 1, 31, -55, boneIvory, 'ashlar');
    }
  }, primaryScale);

  // 5. TORSO ([0, 53, 0]) - Broad alpha/specialist chest, role armor, bone mantle, quiver & reed tufts
  part('torso', 'pelvis', [0, 53, 0], [-24, 47, -18], [24, 86, 17], ({ box, ellipsoid, spine, line }) => {
    const chestScale = isChief || specialty === 'heavy' ? 1.12 : specialty === 'archer' ? 0.94 : 1.0;
    ellipsoid(0, 53, 0, 8.0, 5.6, 6.6, scaleShade);
    spine(
      [
        [0, 53, 0, 8.6 * chestScale, 5.8, 7.0],
        [0, 61, 1, 11.2 * chestScale, 7.0, 8.8],
        [0, 70, 1, 13.4 * chestScale, 7.0, 9.4],
        [0, 76, 2, 8.8, 5.0, 7.2],
      ],
      scaleShade
    );
    ellipsoid(0, 77, 2, 6.6, 5.4, 6.2, scaleShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 15, 72, 0, 5.6, 5.6, 5.6, primaryScale);
    }

    // Ventral pale scutes
    for (let y = 53; y <= 73; y += 3) {
      box(-5, y, 8, 5, y + 1, 10, scaleBellyOchre);
    }

    // Dorsal spinal osteoderm ridge (tallest on Chief & Broad Crest)
    for (let y = 53; y <= 75; y += 3) {
      const h = isChief ? 5 : isBroadCrest || specialty === 'heavy' ? 4 : 2;
      box(-1, y, -9 - h, 1, y + 1, -8, isChief || isBroadCrest ? scaleCrestAmber : scaleRidgeMoss);
    }

    // Distinct 3D Structural Silhouettes by Specialty & Rank
    if (specialty === 'archer') {
      // Woven reed quiver-harness slung diagonally across back with fletched arrows
      line([[-12, 75, 6], [8, 54, 9]], wovenSinew, 1.5);
      spine(
        [
          [-4, 55, -10, 3.2, 2.8, 3.0],
          [3, 66, -12, 3.5, 3.0, 3.2],
          [8, 76, -13, 3.6, 3.0, 3.2],
        ],
        reedDrySedge
      );
      line([[6, 74, -13], [9, 82, -15]], boneIvory, 0.9);
      line([[9, 73, -12], [12, 81, -14]], featherMarshRed, 1.0);
    } else if (specialty === 'heavy') {
      // Thick armored osteoderm ridge plates across chest, back & collar
      ellipsoid(0, 64, 2, 14.2, 8.6, 10.6, turtleShellDark);
      box(-10, 56, 8, 10, 72, 12, turtleShellDark);
      box(-8, 58, 11, 8, 70, 13, turtleShellRim);
      for (const s of [-1, 1]) {
        for (let y = 56; y <= 72; y += 4) {
          box(s * 6, y, -12, s * 9, y + 2, -8, boneIvory);
        }
      }
    } else if (specialty === 'mage') {
      // Glowing marsh-amber scale markings & carved bone-charm collar
      for (const [mx, my, mz] of [[-6, 68, 9], [0, 65, 10], [6, 68, 9], [-4, 59, 9], [4, 59, 9]]) {
        box(mx - 1, my - 1, mz, mx + 1, my + 1, mz + 1, marshAmberGlow, 'emissive_rune');
      }
      spine(
        [
          [-11, 74, 4, 2.6],
          [0, 71, 9, 3.0],
          [11, 74, 4, 2.6],
        ],
        boneIvory
      );
      for (const sx of [-5, 0, 5]) {
        box(sx - 1, 67, 9, sx + 1, 71, 11, boneIvory);
      }
    } else if (specialty === 'shaman') {
      // Feathered marsh-crest shoulder mantle & dorsal bone-totem rack
      spine(
        [
          [-17, 73, -2, 3.8, 3.6, 6.2],
          [0, 76, -4, 5.2, 4.2, 7.6],
          [17, 73, -2, 3.8, 3.6, 6.2],
        ],
        featherTealPlume
      );
      line([[0, 66, -10], [0, 84, -14]], wovenSinew, 1.5);
      line([[-7, 80, -13], [7, 80, -13]], boneIvory, 1.3);
      line([[-7, 80, -13], [-9, 73, -14]], featherMarshRed, 1.1);
      line([[7, 80, -13], [9, 73, -14]], featherMarshRed, 1.1);
    } else if (isChief) {
      // Towering broad-shouldered alpha with trophy bone mantle & ridged shoulder ribs
      spine(
        [
          [-19, 75, -1, 4.6, 3.8, 7.0],
          [0, 78, -3, 6.2, 4.2, 8.2],
          [19, 75, -1, 4.6, 3.8, 7.0],
        ],
        boneIvory
      );
      for (const s of [-1, 1]) {
        line([[s * 14, 77, -1], [s * 21, 84, -3]], boneIvory, 1.5);
        line([[s * 10, 76, 4], [s * 4, 66, 10]], boneIvory, 1.3);
      }
      box(-6, 62, 9, 6, 70, 12, turtleShellDark);
      box(-3, 64, 11, 3, 68, 13, boneIvory);
    }

    if (hasReedFrill) {
      for (const s of [-1, 1]) {
        for (const zOff of [-5, -2, 1, 4]) {
          line(
            [[s * 12, 76, zOff], [s * 18, 79, zOff - 1], [s * 21, 74, zOff - 2]],
            zOff % 2 === 0 ? reedFrondGreen : reedDrySedge,
            1.3
          );
        }
      }
      for (let x = -9; x <= 9; x += 3) {
        line([[x, 76, -8], [x, 65, -13], [x, 55, -14]], Math.abs(x) % 2 === 0 ? reedFrondGreen : reedDrySedge, 1.2);
      }
    }
  }, primaryScale);

  // 6. NECK_0 ([0, 77, 2]) - Thick reptilian neck with throat dewlap & reed gill-frills
  part('neck_0', 'torso', [0, 77, 2], [-13, 71, -11], [13, 91, 14], ({ box, ellipsoid, spine, line }) => {
    ellipsoid(0, 77, 2, 6.4, 5.4, 6.0, scaleShade);
    spine(
      [
        [0, 76, 2, 6.2, 5.4, 6.0],
        [0, 81, 3.5, 5.8, 5.2, 5.8],
        [0, 85, 5, 6.0, 5.2, 6.0],
      ],
      scaleShade
    );
    ellipsoid(0, 85, 5, 6.0, 5.2, 6.0, scaleShade);
    spine([[0, 78, 7, 2.4, 3.4, 2.4], [0, 83, 8, 2.0, 2.8, 2.2]], scaleBellyOchre);

    for (let y = 77; y <= 85; y += 3) {
      const backZ = isChief || isBroadCrest ? -8 : -4;
      box(-1, y, backZ, 1, y + 2, -2, isChief || isBroadCrest ? scaleCrestAmber : scaleRidgeMoss);
    }

    if (hasReedFrill) {
      for (const s of [-1, 1]) {
        line([[s * 5, 83, 2], [s * 11, 85, -1]], reedFrondGreen, 1.2);
        line([[s * 5, 80, 1], [s * 12, 81, -3]], reedDrySedge, 1.2);
        line([[s * 5, 77, 0], [s * 11, 77, -4]], reedFrondGreen, 1.1);
      }
    }
    if (isSpineFrill) {
      // Dramatic flared spiny radial neck frill fan around collar
      for (const s of [-1, 1]) {
        for (const [fy, fz] of [[87, -2], [83, -5], [78, -6]]) {
          line([[s * 5, fy - 2, 1], [s * 12, fy + 2, fz]], scaleCrestAmber, 1.1);
          box(s * 11, fy + 1, fz - 1, s * 12, fy + 3, fz, boneIvory);
        }
      }
    }
  }, primaryScale);

  // 7. HEAD ([0, 85, 5]) - Elongated reptilian skull, vaulted oral cavity, crests & role headgear
  part('head', 'neck_0', [0, 85, 5], [-16, 79, -12], [16, 113, 29], ({ set, box, clear, ellipsoid, spine, line }) => {
    ellipsoid(0, 85, 5, 6.0, 5.2, 5.8, scaleShade);
    ellipsoid(0, 92, 5, 8.4, 6.6, 8.8, scaleShade);
    box(-7, 82, 1, 7, 95, 10, scaleDeepTeal);

    // Elongated crocodilian upper snout (z = 10..26, y >= 89)
    for (let z = 10; z <= 26; z += 1) {
      const t = (z - 10) / 16;
      const hw = Math.max(3, Math.round(7.2 - 3.6 * t));
      const topY = Math.round(96.5 - 3.2 * t);
      box(-hw, 89, z, hw, topY, z, z % 3 === 0 ? scaleDeepTeal : primaryScale);
    }
    ellipsoid(0, 91, 26, 3.2, 2.2, 2.2, primaryScale);
    for (const s of [-1, 1]) {
      box(s * 2, 92, 24, s * 2, 94, 25, scaleRidgeMoss);
      set(s * 2, 93, 25, THROAT_HEX);
    }

    // Supraorbital brows & glowing amber slit eyes
    for (const s of [-1, 1]) {
      spine(
        [
          [s * 3, 96, 13, 2.0],
          [s * 6, 97, 10, 2.2],
          [s * 7, 96, 6, 1.8],
        ],
        scaleRidgeMoss
      );
      // Option B recessed reptilian elite eye socket: clear outer recess, solid dark backing, layered amber iris + slit + catchlight, 2-vox brow overhang & lower shutter
      clear(s * 7, 93, 10, s * 7, 95, 13);
      box(s * 4, 92, 9, s * 4, 96, 12, 0x141012);
      box(s * 5, 93, 10, s * 7, 95, 13, EYE_IRIS_HEX, 'eye_cornea');
      box(s * 7, 93, 11, s * 7, 95, 11, EYE_SLIT_HEX, 'eye_cornea');
      set(s * 7, 95, 12, EYE_CATCHLIGHT_HEX, 'eye_cornea');
      set(s * 7, 95, 13, EYE_CATCHLIGHT_HEX, 'eye_cornea');
      box(s * 5, 96, 10, s * 7, 97, 13, scaleRidgeMoss, 'eyelid_skin');
      box(s * 5, 92, 10, s * 7, 92, 12, scaleRidgeMoss, 'eyelid_skin');
      box(s * 6, 93, 9, s * 7, 95, 9, scaleRidgeMoss, 'eyelid_skin');
    }

    clear(-12, 79, 12, 12, 88, 29);

    // Sculpted vaulted upper oral palate dome + recessed interior alveolar gum rim (exterior rim stays scale-clad)
    for (let z = 13; z <= 25; z += 1) {
      const outerHw = z <= 16 ? 5 : z <= 21 ? 4 : 3;
      const innerHw = outerHw - 1;
      for (let x = -innerHw; x <= innerHw; x += 1) {
        const span = x / Math.max(1.3, innerHw + 0.35);
        const vault = z >= 25 ? 0 : Math.max(0, Math.round((3.8 - (z - 13) * 0.22) * (1 - span * span)));
        if (vault > 0) {
          clear(x, 89, z, x, 89 + vault - 1, z);
          set(x, 89 + vault, z, PALATE_HEX);
          set(x, 89 + vault + 1, z, primaryScale);
        } else {
          set(x, 89, z, z >= 25 ? primaryScale : GUM_HEX);
        }
      }
      // Exterior closed jawline lip rim strictly wears outer scale skin (zero exterior maroon gum bleed)
      set(-outerHw, 89, z, primaryScale);
      set(outerHw, 89, z, primaryScale);
    }
    box(-2, 89, 26, 2, 90, 26, primaryScale);

    // Serrated upper reptilian teeth
    for (const s of [-1, 1]) {
      box(s * 4, 87, 15, s * 4, 89, 15, TEETH_HEX);
      box(s * 4, 87, 18, s * 4, 89, 18, TEETH_HEX);
      box(s * 3, 87, 21, s * 3, 89, 21, TEETH_HEX);
      box(s * 2, 88, 24, s * 2, 89, 24, TEETH_HEX);
    }

    // Sealed dark pharynx wall at z = 7..12 strictly recessed inside outer cheek scales (zero exterior bleed)
    box(-3, 83, 7, 3, 92, ORAL_META.back, THROAT_HEX);
    for (const s of [-1, 1]) {
      box(s * 4, 84, 7, s * 5, 91, ORAL_META.back, scaleDeepTeal);
    }

    // Form: broad_crest (tall flared basilisk crest + jaw frills) vs base
    if (isBroadCrest) {
      const crestFin = [
        [0, 97, 13, 0, 102, 12],
        [0, 97, 9, 0, 107, 7],
        [0, 96, 5, 0, 109, 1],
        [0, 94, 1, 0, 106, -4],
        [0, 90, -2, 0, 100, -7],
      ];
      for (const [x0, y0, z0, x1, y1, z1] of crestFin) {
        line([[x0, y0, z0], [x1, y1, z1]], scaleCrestAmber, 1.3);
      }
      for (const s of [-1, 1]) {
        spine([[s * 7, 93, 6, 2.0], [s * 12, 94, 2, 1.8], [s * 13, 92, -3, 1.4]], scaleCrestAmber);
        line([[s * 7, 89, 5], [s * 12, 88, 0]], scaleRidgeMoss, 1.3);
      }
    } else {
      for (let z = 10; z >= -2; z -= 3) {
        box(-1, 97, z - 1, 1, 99, z, scaleRidgeMoss);
      }
    }

    // Role & Rank 3D Headgear / Cranial Structures
    if (specialty === 'archer') {
      // Woven reed scout brow-hood
      ellipsoid(0, 96, 3, 9.0, 4.4, 9.4, reedDrySedge);
      line([[0, 98, -4], [0, 99, -10]], reedFrondGreen, 2.0);
    } else if (specialty === 'heavy') {
      // Heavy osteoderm skull-cap & bone brow-horns
      ellipsoid(0, 97, 4, 9.4, 5.2, 9.6, turtleShellDark);
      for (const s of [-1, 1]) {
        line([[s * 6, 97, 8], [s * 10, 102, 10]], boneIvory, 1.4);
      }
    } else if (specialty === 'mage') {
      // Glowing marsh-amber forehead rune crest & bone circlet
      ellipsoid(0, 97, 5, 8.8, 2.0, 8.8, boneIvory);
      box(-1, 96, 12, 1, 102, 14, marshAmberGlow, 'emissive_rune');
    } else if (specialty === 'shaman') {
      // Feathered marsh-crest & horned bone-skull headdress
      ellipsoid(0, 99, 6, 8.2, 4.6, 8.4, boneIvory);
      for (const s of [-1, 1]) {
        spine([[s * 6, 99, 5, 2.2], [s * 11, 104, 3, 1.6], [s * 13, 109, 6, 1.1]], boneIvory);
      }
      line([[0, 101, 1], [0, 111, -5]], featherMarshRed, 1.8);
      line([[-4, 100, 1], [-7, 109, -4]], featherTealPlume, 1.4);
      line([[4, 100, 1], [7, 109, -4]], featherTealPlume, 1.4);
      if (isSpineFrill) {
        // Glowing amber shaman brow-gem & radial cheek spines
        box(-1, 99, 13, 1, 102, 15, marshAmberGlow, 'emissive_rune');
        for (const s of [-1, 1]) {
          line([[s * 8, 94, 4], [s * 15, 98, -2]], scaleCrestAmber, 1.2);
          line([[s * 8, 90, 3], [s * 15, 92, -3]], boneIvory, 1.1);
        }
      }
    } else if (isChief) {
      // Towering alpha ridged dorsal-cranial crown & swept bone-horn brow
      const alphaSpines = [
        [0, 98, 12, 0, 105, 11],
        [0, 98, 7, 0, 110, 5],
        [0, 97, 2, 0, 111, -2],
        [0, 94, -2, 0, 105, -8],
      ];
      for (const [x0, y0, z0, x1, y1, z1] of alphaSpines) {
        line([[x0, y0, z0], [x1, y1, z1]], scaleCrestAmber, 1.5);
      }
      for (const s of [-1, 1]) {
        spine([[s * 6, 98, 6, 2.2], [s * 11, 103, 2, 1.7], [s * 14, 108, -2, 1.2]], boneIvory);
      }
      if (isSunCrest) {
        // Flared golden-amber radial sun-crest fan crowning the Chieftain's skull!
        for (const [dx, dy, dz] of [[-12, 109, 2], [-7, 112, 4], [0, 112, 5], [7, 112, 4], [12, 109, 2]]) {
          line([[dx * 0.35, 97, 5], [dx, dy, dz]], 0xe8a828, 1.3);
        }
        box(-2, 98, 10, 2, 102, 13, marshAmberGlow, 'emissive_rune');
      }
    }

    if (hasReedFrill) {
      for (const s of [-1, 1]) {
        line([[s * 7, 91, 3], [s * 13, 94, -2]], reedFrondGreen, 1.1);
        line([[s * 7, 88, 2], [s * 14, 89, -3]], reedDrySedge, 1.1);
      }
    }
  }, primaryScale);

  // 8. JAW ([0, 87, 9]) - Concealed condyle, elongated U-trough mandible, grooved tongue & fangs
  part('jaw', 'head', [0, 87, 9], [-8, 81, 6], [8, 91, 27], ({ set, box, ellipsoid }) => {
    box(-3, 85, 7, 3, 89, 9, scaleDeepTeal);
    ellipsoid(0, 87, 9, 4.0, 2.4, 2.2, scaleDeepTeal);

    for (let z = 10; z <= 26; z += 1) {
      const t = (z - 10) / 16;
      const hw = Math.max(2, Math.round(5.6 - 3.0 * t));
      const botY = z <= 15 ? 83 : z <= 22 ? 82 : 83;

      for (let x = -hw; x <= hw; x += 1) {
        const ax = Math.abs(x);
        const onOuterRim = ax === hw || z >= 25;
        const onInnerRim = !onOuterRim && ax === hw - 1;
        if (onOuterRim) {
          box(x, botY, z, x, 88, z, z >= 24 ? primaryScale : scaleDeepTeal);
        } else if (onInnerRim) {
          box(x, botY, z, x, 87, z, scaleDeepTeal);
          set(x, 88, z, GUM_HEX);
        } else {
          box(x, botY, z, x, botY + 1, z, scaleBellyOchre);
          if (ax === 0) {
            const grooveTop = z <= 16 ? 86 : 84;
            box(x, botY + 2, z, x, grooveTop, z, TONGUE_HEX);
          } else if (ax === 1) {
            const lobeTop = z <= 17 ? 87 : 85;
            box(x, botY + 2, z, x, lobeTop, z, TONGUE_HEX);
          } else {
            box(x, botY + 2, z, x, 86, z, TONGUE_HEX);
            box(x, 87, z, x, 88, z, GUM_HEX);
          }
        }
      }
    }

    for (const s of [-1, 1]) {
      box(s * 3, 88, 16, s * 3, 90, 16, TEETH_HEX);
      box(s * 3, 88, 20, s * 3, 90, 20, TEETH_HEX);
      box(s * 2, 88, 23, s * 2, 90, 23, TEETH_HEX);
    }
  }, primaryScale);

  // 9-18. PAIRED ARMS, FOREARMS, THIGHS, CALVES & WEBBED CLAWED FEET
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    const armUpLoX = s < 0 ? -26 : 9;
    const armUpHiX = s < 0 ? -9 : 26;
    part(`arm_${side}_upper`, 'torso', [s * 15, 72, 0], [armUpLoX, 51, -8], [armUpHiX, 82, 9], ({ box, ellipsoid, spine, line }) => {
      const bulk = isChief || specialty === 'heavy' ? 1.1 : 1.0;
      ellipsoid(s * 15, 72, 0, 5.2 * bulk, 5.2 * bulk, 5.2 * bulk, primaryScale);
      spine(
        [
          [s * 15, 72, 0, 4.8 * bulk],
          [s * 17.5, 64, 1, 4.3 * bulk],
          [s * 19, 56, 2, 4.4],
        ],
        scaleShade
      );
      ellipsoid(s * 19, 56, 2, 4.4, 4.4, 4.4, scaleDeepTeal);

      if (specialty === 'heavy') {
        ellipsoid(s * 18, 72, 0, 5.6, 4.6, 5.8, turtleShellDark);
        line([[s * 19, 74, 0], [s * 23, 79, 0]], boneIvory, 1.3);
      } else if (isChief) {
        ellipsoid(s * 18, 72, 0, 5.8, 4.8, 6.0, boneIvory);
        line([[s * 19, 75, 0], [s * 24, 80, -1]], boneIvory, 1.4);
      } else if (specialty === 'shaman') {
        ellipsoid(s * 17.5, 66, 1, 4.8, 2.2, 4.8, boneIvory);
        line([[s * 20, 67, -1], [s * 23, 62, -3]], featherMarshRed, 1.2);
      } else if (specialty === 'mage') {
        ellipsoid(s * 17.5, 66, 1, 4.6, 2.2, 4.6, boneIvory);
      } else {
        ellipsoid(s * 17.5, 65, 1, 4.5, 2.0, 4.5, wovenSinew);
      }

      if (hasReedFrill) {
        line([[s * 16, 74, -2], [s * 22, 75, -5]], reedFrondGreen, 1.2);
        line([[s * 17, 71, -2], [s * 23, 70, -5]], reedDrySedge, 1.2);
      }
    }, primaryScale);

    const armLoX = s < 0 ? -27 : 13;
    const armHiX = s < 0 ? -13 : 27;
    const armLoZ = (isSunCrest || isSpineFrill) && s > 0 ? -18 : -5;
    const armHiZ = (isSunCrest || isSpineFrill) && s > 0 ? 36 : 13;
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 19, 56, 2], [armLoX, 34, armLoZ], [armHiX, 62, armHiZ], ({ set, box, ellipsoid, spine, line }) => {
      ellipsoid(s * 19, 56, 2, 4.4, 4.4, 4.4, scaleDeepTeal);
      spine(
        [
          [s * 19, 56, 2, 4.1],
          [s * 20, 48, 4, 3.7],
          [s * 20, 41, 6, 3.8],
        ],
        scaleShade
      );

      if (specialty === 'heavy' || isChief) {
        spine([[s * 19.5, 53, 2.8, 4.6], [s * 20, 45, 5.0, 4.4]], turtleShellDark);
        box(s * 22, 46, 2, s * 24, 52, 5, boneIvory);
      } else if (specialty === 'archer' && s < 0) {
        box(-24, 45, 1, -18, 54, 7, swampHideDark);
        box(-25, 47, 2, -23, 52, 6, boneIvory);
      } else {
        ellipsoid(s * 20, 47, 4.8, 4.1, 2.4, 4.1, wovenSinew);
      }

      ellipsoid(s * 20, 40, 6.5, 3.6, 2.8, 3.4, primaryScale);
      box(s * 18, 39, 8, s * 19, 41, 10, primaryScale);
      set(s * 18, 39, 11, boneIvory);
      for (const fz of [5, 7, 9]) {
        box(s * 20, 36, fz, s * 22, 39, fz + 1, primaryScale);
        box(s * 21, 35, fz + 1, s * 21, 36, fz + 2, boneIvory);
      }
      if (isSunCrest && s > 0) {
        // Carved giant bone war-spear with golden-bronze sun collar gripped in right hand
        line([[20, 40, -16], [20, 40, 26]], wovenSinew, 1.3, 'timber');
        box(18, 38, 22, 22, 42, 25, 0xc89232, 'brass');
        spine([[20, 40, 25, 2.3], [20, 40, 35, 0.7]], boneIvory, 'ashlar');
      } else if (isSpineFrill && s > 0) {
        // Glowing marsh-amber skull fetish shaman staff
        line([[20, 40, -14], [20, 40, 28]], wovenSinew, 1.2, 'timber');
        ellipsoid(20, 40, 30, 3.0, 2.6, 3.2, boneIvory, 'ashlar');
        box(19, 39, 32, 21, 41, 34, marshAmberGlow, 'emissive_rune');
      }
    }, primaryScale);

    const legUpLoX = s < 0 ? -17 : 1;
    const legUpHiX = s < 0 ? -1 : 17;
    part(`leg_${side}_upper`, 'pelvis', [s * 8, 42, 0], [legUpLoX, 17, -9], [legUpHiX, 49, 9], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 8, 42, 0, 5.4, 5.4, 5.4, scaleShade);
      spine(
        [
          [s * 8, 42, 0, 5.4],
          [s * 9, 32, 1, 4.9],
          [s * 9, 23, 1, 4.7],
        ],
        scaleShade
      );
      ellipsoid(s * 9, 23, 1, 4.7, 4.7, 4.7, scaleDeepTeal);
      if (specialty === 'heavy' || isChief) {
        box(s * 11, 27, -4, s * 14, 37, 4, turtleShellDark);
        box(s * 8, 22, 2, s * 11, 26, 5, boneIvory);
      }
    }, primaryScale);

    const legLoX = s < 0 ? -16 : 2;
    const legHiX = s < 0 ? -2 : 16;
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 23, 1], [legLoX, 3, -9], [legHiX, 29, 8], ({ box, clear, ellipsoid, spine }) => {
      ellipsoid(s * 9, 23, 1, 4.6, 4.6, 4.6, scaleDeepTeal);
      spine(
        [
          [s * 9, 23, 1, 4.3],
          [s * 8.5, 14, 0, 3.9],
          [s * 8, 6, 0, 4.1],
        ],
        scaleShade
      );
      ellipsoid(s * 8, 6, 0, 4.3, 4.1, 4.3, scaleDeepTeal);
      if (specialty === 'heavy' || isChief) {
        box(s * 6, 10, 1, s * 11, 20, 4, turtleShellDark);
      } else {
        ellipsoid(s * 8.5, 12, -1, 4.2, 2.4, 4.2, wovenSinew);
      }
      clear(legLoX, 0, -9, legHiX, 2, 7);
    }, primaryScale);

    const footLoX = s < 0 ? -15 : 1;
    const footHiX = s < 0 ? -1 : 15;
    part(`foot_${side}`, `leg_${side}_lower`, [s * 8, 6, 0], [footLoX, 0, -7], [footHiX, 11, 16], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 8, 6, 0, 4.3, 4.1, 4.3, scaleDeepTeal);
      box(s * 8 - 4, 0, -5, s * 8 + 4, 2, 6, scaleDeepTeal);
      box(s * 8 - 3, 2, -4, s * 8 + 3, 5, 4, primaryScale);
      box(s * 8 - 4, 0, 5, s * 8 + 4, 1, 10, scaleCrestAmber);
      for (const dx of [-3, 0, 3]) {
        const tx = s * 8 + dx;
        const reach = dx === 0 ? 14 : 12;
        spine([[tx, 2, 5, 1.5], [tx, 1, reach - 2, 1.3]], primaryScale);
        box(tx - 1, 0, 5, tx + 1, 1, reach - 2, primaryScale);
        box(tx, 0, reach - 1, tx, 1, reach + 1, boneIvory);
      }
    }, primaryScale);
  }

  const handle = r.complete();
  handle.object3D.userData.voxelStats = handle.stats;
  handle.object3D.userData.familyLook = look;
  return handle;
}

/* ==========================================================================
 * PURE-DATA DETACHABLE MARSH GEAR SCULPTOR (SOCKET-LOCAL, ZERO BAKED WEAPONS)
 * ========================================================================== */

export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const vs = 0.014;
  let g = null;
  let anchor = null;
  let socketId = null;

  if (itemId === 'lizard_reed_spear') {
    socketId = 'hand.R';
    g = grid(14, 96, 16, vs);
    anchor = [7, 42, 8];
    g.sculptTaperedSpine(
      [
        { x: 7, y: 2, z: 8, rx: 1.5, ry: 1.5, rz: 1.5 },
        { x: 7, y: 42, z: 8, rx: 1.8, ry: 1.8, rz: 1.8 },
        { x: 7, y: 74, z: 8, rx: 1.9, ry: 1.9, rz: 1.9 },
      ],
      { colorFn: (x, y, z) => (y % 6 === 0 ? reedDrySedge(x, y, z) : wovenSinew(x, y, z)), stepsPerSeg: 32 }
    );
    g.box(5, 38, 6, 9, 46, 10, swampHideDark);
    g.box(5, 72, 6, 9, 76, 10, reedFrondGreen);
    for (let y = 76; y <= 93; y += 1) {
      const t = (y - 76) / 17;
      const hw = Math.max(0, Math.round(3.4 * (1 - t)));
      g.box(7 - Math.max(0, hw - 1), y, 8 - hw, 7 + Math.max(0, hw - 1), y, 8 + hw, boneIvory);
    }
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], wovenSinew);
  } else if (itemId === 'lizard_turtle_buckler') {
    socketId = 'hand.L';
    g = grid(34, 38, 16, vs);
    anchor = [17, 19, 4];
    g.box(15, 13, 2, 19, 25, 5, swampHideDark);
    g.box(9, 17, 5, 25, 21, 7, wovenSinew);
    for (let y = 3; y <= 35; y += 1) {
      for (let x = 3; x <= 31; x += 1) {
        const rx = (x - 17) / 13.5;
        const ry = (y - 19) / 15.5;
        const dist = Math.hypot(rx, ry);
        if (dist <= 1.0) {
          const domeZ = 7 + Math.round((1 - dist * dist) * 5.5);
          const isRim = dist >= 0.82;
          const isScuteSeam = (Math.abs(x - 17) % 6 === 0) || (Math.abs(y - 19) % 7 === 0);
          g.box(x, y, 7, x, y, domeZ, isRim ? turtleShellRim : isScuteSeam ? scaleBellyOchre : turtleShellDark);
        }
      }
    }
    g.box(15, 17, 12, 19, 21, 14, boneIvory);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], turtleShellDark);
  } else if (itemId === 'lizard_bone_bow') {
    socketId = 'hand.L';
    g = grid(16, 68, 28, vs);
    anchor = [8, 34, 18];
    g.sculptTaperedSpine(
      [
        { x: 8, y: 4, z: 7, rx: 1.4, ry: 1.4, rz: 1.4 },
        { x: 8, y: 18, z: 15, rx: 2.0, ry: 2.0, rz: 2.0 },
        { x: 8, y: 34, z: 18, rx: 2.4, ry: 2.4, rz: 2.4 },
        { x: 8, y: 50, z: 15, rx: 2.0, ry: 2.0, rz: 2.0 },
        { x: 8, y: 64, z: 7, rx: 1.4, ry: 1.4, rz: 1.4 },
      ],
      { colorFn: boneIvory, stepsPerSeg: 28 }
    );
    g.box(6, 30, 16, 10, 38, 20, swampHideDark);
    strand(g, [[8, 5, 7], [8, 34, 7], [8, 63, 7]], wovenSinew, 0);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], boneIvory);
  } else if (itemId === 'lizard_shaman_totem') {
    socketId = 'hand.R';
    g = grid(26, 86, 26, vs);
    anchor = [13, 36, 13];
    g.sculptTaperedSpine(
      [
        { x: 13, y: 2, z: 13, rx: 1.8, ry: 1.8, rz: 1.8 },
        { x: 13, y: 36, z: 13, rx: 2.2, ry: 2.2, rz: 2.2 },
        { x: 13, y: 66, z: 13, rx: 2.4, ry: 2.4, rz: 2.4 },
      ],
      { colorFn: wovenSinew, stepsPerSeg: 28 }
    );
    g.box(11, 33, 11, 15, 39, 15, swampHideDark);
    g.ellipsoid(13, 72, 14, 4.8, 4.4, 5.8, boneIvory);
    g.box(11, 72, 19, 12, 73, 20, marshAmberGlow, 'emissive_rune');
    g.box(14, 72, 19, 15, 73, 20, marshAmberGlow, 'emissive_rune');
    strand(g, [[8, 72, 13], [3, 79, 11]], reedFrondGreen, 1.3);
    strand(g, [[18, 72, 13], [23, 79, 11]], reedFrondGreen, 1.3);
    strand(g, [[13, 76, 12], [13, 84, 10]], reedDrySedge, 1.4);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], wovenSinew);
  } else {
    throw new RangeError(`Unsupported lizardfolk detachable gear itemId: ${String(itemId)}`);
  }

  const meshGrid = step > 1 ? g.downsample(step) : g;
  const mesh = meshGrid.meshWithBakedAO();
  const lo = [Infinity, Infinity, Infinity];
  for (let i = 0; i < meshGrid.cells.length; i += 1) {
    if (meshGrid.cells[i]) {
      lo[0] = Math.min(lo[0], i % meshGrid.dimX);
      lo[1] = Math.min(lo[1], Math.floor(i / meshGrid._strideY));
      lo[2] = Math.min(lo[2], Math.floor(i / meshGrid.dimX) % meshGrid.dimZ);
    }
  }
  const axes = ['x', 'y', 'z'];
  const bounds = { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
  for (let i = 0; i < 3; i += 1) {
    const k = axes[i];
    const delta = (lo[i] * step - anchor[i]) * vs - mesh.bounds.min[k];
    for (const buf of mesh.buffers) {
      for (let j = i; j < buf.positions.length; j += 3) {
        buf.positions[j] += delta;
      }
    }
    bounds.min[k] = +(mesh.bounds.min[k] + delta).toFixed(5);
    bounds.max[k] = +(mesh.bounds.max[k] + delta).toFixed(5);
  }

  return Object.freeze({
    itemId,
    socketId,
    lodLevel: step === 1 ? 0 : 1,
    craftTier: MASTER,
    voxelSizeMeters: meshGrid.voxelSizeMeters,
    buffers: mesh.buffers,
    bounds: Object.freeze({
      min: Object.freeze(bounds.min),
      max: Object.freeze(bounds.max),
    }),
    stats: Object.freeze({ ...mesh.stats }),
  });
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR & EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.4335, y: 0, z: -0.7735 }),
  max: Object.freeze({ x: 0.4335, y: 1.921, z: 0.7735 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'hand.R',
    parentBoneId: 'arm_R_lower',
    position: Object.freeze({ x: 0.0175, y: -0.28, z: 0.07875 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'hand.L',
    parentBoneId: 'arm_L_lower',
    position: Object.freeze({ x: -0.0175, y: -0.28, z: 0.07875 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.315, z: -0.175 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.2625, z: 0.0175 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '泽鳞部族精锐与酋长',
  nameEn: 'Lizardfolk Marsh Specialist and Chief',
  lore: '沼泽蜥蜴人营地的专精猎手、甲壳重卫、琥珀咒鳞术士、羽冠萨满与巨脊酋长，凭借骨甲图腾与厚重尾脊统御河泽防线。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'lizardfolk',
    'lizardfolk_stalker',
    'biped',
    'camp',
    'marsh',
    'river',
    'swamp',
    'elite',
    'specialist',
    'chief',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 18,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['scale', 'ashlar', 'timber', 'brass', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 34,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: Object.freeze({
    version: 1,
    id: 'lizardfolk',
    ranks: RANKS,
    forms: FORMS,
    looks: Object.freeze(EXPLICIT_LOOKS),
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  nightEyeStyle: NIGHT_EYE_STYLE,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    speciesId: 'lizardfolk_stalker',
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.92,
      shoulderWidth: 0.56,
      chestDepth: 0.33,
      waistWidth: 0.35,
      hipWidth: 0.37,
      armLength: 0.665,
      legLength: 0.735,
      headScale: 1.08,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'swim', 'attack', 'attack_tail_sweep', 'roar']),
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    nightEyeStyle: NIGHT_EYE_STYLE,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentActions: EMERGENT_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 5,
    maxHp: 58,
    ac: 16,
    speed: 9.0,
    abilities: Object.freeze({ STR: 16, DEX: 14, CON: 16, INT: 10, WIS: 14, CHA: 11 }),
    actions: Object.freeze(['attack_tail_sweep', 'attack_bite', 'attack_charge', 'roar']),
    xpReward: 260,
  }),
  createInstance() {
    const inst = new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      icon: ASSET_ENTRY.iconRecipe.recipeId,
      rigCategory: 'biped',
      voxelSize: VOXEL_SIZE_METERS,
      combatStats: {
        ...ASSET_ENTRY.combatStats,
        abilities: { ...ASSET_ENTRY.combatStats.abilities },
        actions: [...ASSET_ENTRY.combatStats.actions],
      },
      buildRigFn(_materials, _voxelSize = VOXEL_SIZE_METERS, variantSeed = 0) {
        const seededLook = ALL_COVERED_LOOKS[Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length];
        return buildLizardfolkMarshHierarchyRig(ASSET_ENTRY.id, { look: seededLook });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
    inst.sizeTier = 'medium';
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildLizardfolkMarshHierarchyRig(ASSET_ENTRY.id, ctx);
    if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
      const rawDispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(rawDispose);
      handle.dispose = () => {
        cancel?.();
        rawDispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
