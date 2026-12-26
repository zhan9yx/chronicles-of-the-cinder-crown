/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_lizardfolk_base.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 1 (Lizardfolk Common & Veteran).
 *
 * Implements the V3.2 Mastercraft articulated amphibious reptilian biped model for
 * the marsh stalker family (`lizardfolk` / `lizardfolk_stalker`), covering 8 structural
 * looks: ranks `['common', 'veteran']` x forms `['base', 'broad_crest']` x regional
 * `[null, 'reed_frill']`.
 */

import { sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

const ASSET_ID = 'cfam_lizardfolk_marsh_stalker';
const VOXEL_SIZE_METERS = 0.0176;

/* ==========================================================================
 * AMPHIBIOUS REPTILIAN MICRO-VOXEL PALETTES & ORAL TISSUE CONSTANTS
 * ========================================================================== */

const scaleMarshOlive = paint('scale', 0x3b6344);
const scaleDeepTeal = paint('scale', 0x244638);
const scaleBellyOchre = paint('scale', 0x9aa368);
const scaleRidgeMoss = paint('scale', 0x2b4e33);
const scaleCrestAmber = paint('scale', 0x7e8a3c);
const scaleScarPale = paint('plaster', 0x8d896e);

const reedFrondGreen = paint('thatch', 0x4b6e35);
const reedDrySedge = paint('thatch', 0x867a47);
const swampHideDark = paint('timber', 0x3f3122);
const wovenSinew = paint('timber', 0x624a2e);
const boneIvory = paint('plaster', 0xded5be);
const turtleShellDark = paint('ashlar', 0x3d4a35);
const turtleShellRim = paint('ashlar', 0x736c45);
const marshAmberGlow = 0xe8a428;

const THROAT_HEX = 0x2e1722;
const PALATE_HEX = 0x863244;
const GUM_HEX = 0x5c2030;
const TONGUE_HEX = 0xd45668;
const TEETH_HEX = 0xf2e4bf;
const EYE_IRIS_HEX = 0xeab826;
const EYE_SLIT_HEX = 0x141210;

const ORAL_META = Object.freeze({
  back: 12,
  tip: 26,
  lipY: 88,
  throat: THROAT_HEX,
  palate: PALATE_HEX,
  tongue: TONGUE_HEX,
  gum: GUM_HEX,
  teeth: TEETH_HEX,
  baleen: false,
});

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'broad_crest']);
const COATS = Object.freeze([null, 'reed_frill']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'lizardfolk',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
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
  nightGlow: 0.40,
  moodTint: Object.freeze([0.88, 0.72, 0.16]),
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
  nightEyeStyle: NIGHT_EYE_STYLE,
});

export const INTELLIGENCE_TIER = 'Medium';

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'lizardfolk_reptile',
  archetype: 'biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0176,
  speciesRigTarget: 'reptilian_lizardfolk',
  speciesClade: 'lizardfolk_reptile',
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
      lashHex: '#221d1a',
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
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.4,
      eyeGlowHex: '#f5b82e',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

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
      at: Object.freeze([0, 0.306, -0.17]),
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
        -0.1232,
        0.1408,
        0.088
      ],
      "max": [
        -0.1056,
        0.1936,
        0.1408
      ]
    },
    "center": [
      -0.1144,
      0.1672,
      0.1144
    ],
    "facing": [
      -0.7071,
      0,
      0.7071
    ],
    "voxelSize": 0.0176,
    "pupilShape": "VerticalSlit",
    "irisHex": 14464040,
    "eyelidHex": 4152886,
    "nocturnal": true,
    "nearLodMode": "option_2",
    "farLodMode": "option_1",
    "corneaMaterialId": 30,
    "eyelidMaterialId": 31,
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
        0.1056,
        0.1408,
        0.088
      ],
      "max": [
        0.1232,
        0.1936,
        0.1408
      ]
    },
    "center": [
      0.1144,
      0.1672,
      0.1144
    ],
    "facing": [
      0.7071,
      0,
      0.7071
    ],
    "voxelSize": 0.0176,
    "pupilShape": "VerticalSlit",
    "irisHex": 14464040,
    "eyelidHex": 4152886,
    "nocturnal": true,
    "nearLodMode": "option_2",
    "farLodMode": "option_1",
    "corneaMaterialId": 30,
    "eyelidMaterialId": 31,
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5b82e",
      "catchlightHex": "#fff4d2",
      "maxPupilFillRatio": 0.62
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  topology: 'humanoid',
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: INTELLIGENCE_TIER,
  speciesTaxonomy: SPECIES_TAXONOMY,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  nightEyeStyle: NIGHT_EYE_STYLE,
  expressionSpec: EXPRESSION_SPEC,
  emergentActions: EMERGENT_ACTIONS,
  idle: 'forage',
  strideHz: 1.32,
  sway: 0.072,
  lateral: 0.022,
  counter: 0.12,
  crestLag: 0.26,
  breathHz: 0.48,
  breath: 0.007,
  curiosity: 0.19,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.45,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'lizardfolk',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'base', regional: 'reed_frill' }),
    Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'broad_crest', regional: 'reed_frill' }),
    Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'reed_frill' }),
    Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'broad_crest', regional: 'reed_frill' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'lizardfolk',
  speciesId: 'lizardfolk_stalker',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Low reptilian cranial ridge, smooth marsh-olive osteoderm spine, woven sinew hip belt, and 3-segment keeled swimming tail.',
    }),
    Object.freeze({
      key: 'common_broad_crest_plain',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'broad_crest', regional: null }),
      structuralSummary: 'Tall flared iguana cranial-dorsal scale crest with swept jaw frill ridges over lean marsh stalker frame.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Battle-scarred heavier dorsal osteoderm scutes, snout slash scar, lashed bone shoulder guard, and thick armored forearm and shin plates.',
    }),
    Object.freeze({
      key: 'veteran_broad_crest_plain',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'broad_crest', regional: null }),
      structuralSummary: 'Notched broad basilisk cranial-dorsal crest paired with veteran armored osteoderm plates, snout scar, and bone shoulder guard.',
    }),
    Object.freeze({
      key: 'common_base_reed_frill',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'base', regional: 'reed_frill' }),
      structuralSummary: 'Marsh-reed camouflage gill-frills fanning behind jaw and neck with woven sedge shoulder tufts and back-reed drape.',
    }),
    Object.freeze({
      key: 'common_broad_crest_reed_frill',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'common', specialty: null, form: 'broad_crest', regional: 'reed_frill' }),
      structuralSummary: 'Tall broad basilisk scale crest integrated with swamp reed gill-frills and woven sedge camouflage shoulder tufts.',
    }),
    Object.freeze({
      key: 'veteran_base_reed_frill',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'reed_frill' }),
      structuralSummary: 'Veteran battle-scarred osteoderm plates and bone shoulder guard layered with marsh-reed gill-frills and woven sedge camouflage tufts.',
    }),
    Object.freeze({
      key: 'veteran_broad_crest_reed_frill',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'broad_crest', regional: 'reed_frill' }),
      structuralSummary: 'Notched broad cranial-dorsal crest, veteran scarred osteoderm armor, marsh-reed gill-frills, and woven sedge shoulder tufts.',
    }),
  ]),
  highTierVariants: Object.freeze([
    Object.freeze({
      id: 'marsh_stalker',
      labelZh: '沼泽潜猎蜥人',
      labelEn: 'Marsh Stalker',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: 'marsh_stalker', form: 'broad_crest', regional: 'reed_frill' }),
    }),
    Object.freeze({
      id: 'reed_blowgunner',
      labelZh: '芦苇吹箭蜥人',
      labelEn: 'Reed-Blowgunner',
      look: Object.freeze({ familyId: 'lizardfolk', rank: 'veteran', specialty: 'reed_blowgunner', form: 'base', regional: 'reed_frill' }),
    }),
  ]),
});

/* ==========================================================================
 * BOUNDED BONE LATTICE SCULPTOR & SCALE SHADING
 * ========================================================================== */

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'lizardfolk',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'broad_crest' ? 'broad_crest' : 'base',
    regional: rawLook.regional === 'reed_frill' ? 'reed_frill' : null,
  };
}

function scaleShade(x, y, z) {
  if (z >= 5 && Math.abs(x) <= 6) return scaleBellyOchre(x, y, z);
  if (z <= -5 || (y + Math.abs(x)) % 6 === 0) return scaleDeepTeal(x, y, z);
  return scaleMarshOlive(x, y, z);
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
            color: typeof col === 'number' ? col : 0x3b6344,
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
 * AMPHIBIOUS BIPED LIZARDFOLK RIG BUILDER (19 NODES / 18 MESH BONES)
 * ========================================================================== */

function solveLizardfolkPose(n, t, clip) {
  const name = n.name;
  if (name === 'tail_0' || name === 'tail_1' || name === 'tail_2') {
    const idx = name === 'tail_0' ? 0 : name === 'tail_1' ? 1 : 2;
    const wave = Math.sin(t * (clip === 'swim' ? 6.5 : 3.2) - idx * 0.75);
    if (clip === 'swim') {
      n.rotation.y += (0.28 + idx * 0.12) * wave;
      n.rotation.x += 0.06;
    } else if (clip === 'attack_tail_sweep') {
      n.rotation.y += (0.42 + idx * 0.16) * Math.sin(t * 7.5);
    } else {
      n.rotation.y += (0.12 + idx * 0.06) * wave;
    }
  } else if (clip === 'roar') {
    if (name === 'arm_R_upper' || name === 'arm_L_upper') {
      n.rotation.x -= 0.72 + 0.12 * Math.sin(t * 5);
      n.rotation.z += n.side * 0.28;
    }
  } else if (clip === 'swim') {
    if (name === 'torso') n.rotation.x += 0.45;
    if (name === 'arm_R_upper' || name === 'arm_L_upper') {
      n.rotation.x += 0.35 + 0.22 * Math.sin(t * 5 + n.side);
    }
  } else if (clip === 'attack' || clip === 'attack_claw_r' || clip === 'attack_claw_l') {
    if (name === 'arm_R_upper') n.rotation.x -= 0.96 * Math.sin(t * 5.2);
    if (name === 'arm_L_upper') n.rotation.x -= 0.54 * Math.cos(t * 5.2);
  }
}

function buildLizardfolkMarshStalkerRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const rawVariant = String(ctx.variant ?? ctx.specialty ?? ctx.look?.variant ?? ctx.look?.specialty ?? '').trim().toLowerCase();
  const isMarshStalker = rawVariant === 'marsh_stalker';
  const isReedBlowgunner = rawVariant === 'reed_blowgunner';
  const isVeteran = isMarshStalker || isReedBlowgunner || look.rank === 'veteran';
  const isBroadCrest = isMarshStalker || look.form === 'broad_crest';
  const hasReedFrill = isMarshStalker || isReedBlowgunner || look.regional === 'reed_frill';

  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    solve: solveLizardfolkPose,
  });

  const part = makeBoneSculptor(r);

  // 1. PELVIS ([0, 44, 0]) - Reptilian hip basin, hip sockets, tail root & reed loin-harness
  part('pelvis', 'root', [0, 44, 0], [-16, 33, -15], [16, 56, 13], ({ box, ellipsoid, spine, line }) => {
    ellipsoid(0, 44, 0, 9.6, 6.2, 7.6, scaleShade);
    ellipsoid(0, 52, 0, 7.6, 5.4, 6.4, scaleShade);
    ellipsoid(0, 42, -9, 5.8, 5.2, 5.6, scaleDeepTeal);
    for (const s of [-1, 1]) {
      ellipsoid(s * 8, 42, 0, 5.4, 5.4, 5.4, scaleShade);
    }

    // Woven marsh-sinew belt & asymmetrical swamp-hide loin skirt
    ellipsoid(0, 46, 0, 10.4, 2.5, 8.2, swampHideDark);
    box(-3, 45, 7, 3, 48, 9, boneIvory);
    for (let x = -6; x <= 6; x += 1) {
      const drop = 35 + (Math.abs(x) % 3);
      box(x, drop, 6, x, 45, 8, Math.abs(x) <= 2 ? wovenSinew : swampHideDark);
    }
    for (let x = -5; x <= 5; x += 1) {
      box(x, 37, -8, x, 44, -6, swampHideDark);
    }

    if (isVeteran) {
      // Heavy osteoderm hip ridges & lashed bone hip-guards
      for (const s of [-1, 1]) {
        box(s * 10, 38, -4, s * 12, 46, 5, turtleShellDark);
        box(s * 11, 40, -2, s * 13, 44, 3, boneIvory);
      }
      spine([[0, 44, -9, 2.6], [0, 51, -8, 2.4]], scaleRidgeMoss);
    }

    if (hasReedFrill) {
      // Swamp sedge hip fringe tucked along belt flanks
      for (const s of [-1, 1]) {
        for (const zOff of [-4, -1, 2, 5]) {
          line([[s * 10, 45, zOff], [s * 13, 38, zOff - 1]], zOff % 2 === 0 ? reedFrondGreen : reedDrySedge, 1.1);
        }
      }
    }
  });

  // 2. TAIL_0 ([0, 42, -9]) - Thick muscular crocodilian tail base with dorsal scale keel
  part('tail_0', 'pelvis', [0, 42, -9], [-10, 29, -30], [10, 50, -3], ({ box, ellipsoid, spine }) => {
    ellipsoid(0, 42, -9, 5.8, 5.2, 5.6, scaleDeepTeal);
    spine(
      [
        [0, 42, -9, 5.8, 5.4, 5.6],
        [0, 38, -18, 5.0, 4.8, 5.0],
        [0, 35, -26, 4.4, 4.4, 4.4],
      ],
      scaleShade
    );
    ellipsoid(0, 35, -26, 4.4, 4.4, 4.4, scaleDeepTeal);
    // Ventral pale tail underside
    spine([[0, 37, -11, 3.6, 2.0, 3.6], [0, 32, -24, 2.8, 1.8, 2.8]], scaleBellyOchre);
    // Dorsal osteoderm scale ridge
    for (let z = -11; z >= -25; z -= 3) {
      const yTop = Math.round(46 - ((-z - 11) / 14) * 6);
      const h = isVeteran || isBroadCrest ? 3 : 2;
      box(-1, yTop, z - 1, 1, yTop + h, z, isBroadCrest ? scaleCrestAmber : scaleRidgeMoss);
    }
  });

  // 3. TAIL_1 ([0, 35, -26]) - Mid reptilian swimming tail with serrated dorsal keel
  part('tail_1', 'tail_0', [0, 35, -26], [-8, 22, -48], [8, 43, -21], ({ box, ellipsoid, spine }) => {
    ellipsoid(0, 35, -26, 4.4, 4.4, 4.4, scaleDeepTeal);
    spine(
      [
        [0, 35, -26, 4.2, 4.2, 4.2],
        [0, 31, -35, 3.4, 3.8, 3.6],
        [0, 28, -44, 3.0, 3.4, 3.2],
      ],
      scaleShade
    );
    ellipsoid(0, 28, -44, 3.2, 3.4, 3.2, scaleDeepTeal);
    for (let z = -28; z >= -43; z -= 3) {
      const yTop = Math.round(39 - ((-z - 28) / 15) * 6);
      const h = isBroadCrest ? 3 : 2;
      box(-1, yTop, z - 1, 1, yTop + h, z, isBroadCrest ? scaleCrestAmber : scaleRidgeMoss);
    }
  });

  // 4. TAIL_2 ([0, 28, -44]) - Tapered amphibious rudder tail tip (stays well above y = 17)
  part('tail_2', 'tail_1', [0, 28, -44], [-6, 18, -64], [6, 35, -39], ({ box, ellipsoid, spine }) => {
    ellipsoid(0, 28, -44, 3.2, 3.4, 3.2, scaleDeepTeal);
    spine(
      [
        [0, 28, -44, 3.0, 3.4, 3.0],
        [0, 26, -52, 2.0, 3.2, 2.4],
        [0, 25, -60, 1.2, 2.4, 1.8],
      ],
      scaleDeepTeal
    );
    // Vertical swimming rudder fin keel (+ serrated bone tail blade on Marsh Stalker!)
    for (let z = -47; z >= -61; z -= 2) {
      const finH = isMarshStalker ? (z > -57 ? 5 : 4) : (z > -55 ? 3 : 2);
      box(0, 28, z - 1, 0, 28 + finH, z, isMarshStalker && z <= -53 ? boneIvory : scaleCrestAmber, isMarshStalker && z <= -53 ? 'ashlar' : 'scale');
    }
    if (isMarshStalker) {
      // Serrated bone tail-slasher spur lashed to tail tip
      box(-1, 23, -62, 1, 29, -56, boneIvory, 'ashlar');
    }
  });

  // 5. TORSO ([0, 52, 0]) - Muscular reptilian chest, belly scutes, dorsal ridge & reed/veteran armor
  part('torso', 'pelvis', [0, 52, 0], [-22, 46, -16], [22, 82, 16], ({ box, ellipsoid, spine, line }) => {
    ellipsoid(0, 52, 0, 7.6, 5.4, 6.4, scaleShade);
    spine(
      [
        [0, 52, 0, 8.2, 5.6, 6.8],
        [0, 60, 1, 10.6, 6.8, 8.4],
        [0, 69, 1, 12.6, 6.8, 9.0],
        [0, 75, 2, 8.4, 4.8, 7.0],
      ],
      scaleShade
    );
    ellipsoid(0, 76, 2, 6.4, 5.2, 6.0, scaleShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 14, 71, 0, 5.4, 5.4, 5.4, scaleMarshOlive);
    }

    // Layered ventral crocodile-style belly scutes
    for (let y = 52; y <= 72; y += 3) {
      box(-5, y, 7, 5, y + 1, 9, scaleBellyOchre);
    }

    // Dorsal spinal osteoderm ridge
    for (let y = 52; y <= 74; y += 3) {
      const h = isBroadCrest ? 4 : isVeteran ? 3 : 2;
      box(-1, y, -8 - h, 1, y + 1, -7, isBroadCrest ? scaleCrestAmber : scaleRidgeMoss);
    }

    // Diagonal marsh-sinew scout harness
    line([[-12, 74, 5], [-3, 64, 9], [8, 53, 8]], wovenSinew, 1.5);
    line([[-12, 74, -5], [-2, 63, -8], [8, 53, -7]], wovenSinew, 1.5);
    box(-2, 62, 8, 2, 66, 10, boneIvory);

    if (isVeteran) {
      // Heavy osteoderm back ridges + lashed bone & turtle-shell left shoulder guard
      for (const s of [-1, 1]) {
        for (let y = 56; y <= 70; y += 4) {
          box(s * 5, y, -10, s * 7, y + 2, -7, turtleShellDark);
        }
      }
      for (let z = -6; z <= 6; z += 1) {
        for (let x = -19; x <= -9; x += 1) {
          const dome = 76 - Math.round(0.28 * Math.abs(x + 14) + 0.18 * Math.abs(z));
          box(x, dome - 2, z, x, dome, z, Math.abs(z) >= 5 ? boneIvory : turtleShellDark);
        }
      }
      box(-17, 76, -2, -11, 79, 1, boneIvory);
      line([[10, 73, 5], [2, 64, 9], [-7, 54, 8]], swampHideDark, 1.5);
    }

    if (hasReedFrill) {
      // Woven swamp-reed shoulder tufts & camouflage dorsal reed thatch
      for (const s of [-1, 1]) {
        for (const zOff of [-5, -2, 1, 4]) {
          line(
            [[s * 11, 75, zOff], [s * 16, 78, zOff - 1], [s * 19, 73, zOff - 2]],
            zOff % 2 === 0 ? reedFrondGreen : reedDrySedge,
            1.3
          );
        }
      }
      for (let x = -9; x <= 9; x += 3) {
        line([[x, 75, -7], [x, 64, -12], [x, 54, -13]], Math.abs(x) % 2 === 0 ? reedFrondGreen : reedDrySedge, 1.2);
      }
    }
    if (isReedBlowgunner) {
      // Woven reed dart-quiver across back with glowing venom-tipped blowgun darts
      spine([[-3, 55, -10, 2.8, 2.6, 2.8], [5, 72, -13, 3.0, 2.8, 3.0]], reedDrySedge);
      for (const [dx, dy] of [[4, 78], [7, 77], [1, 79]]) {
        line([[dx, dy - 5, -13], [dx + 1, dy, -14]], boneIvory, 0.7);
        box(dx, dy, -15, dx + 2, dy + 2, -13, 0x86f034, 'emissive_rune');
      }
    }
  });

  // 6. NECK_0 ([0, 76, 2]) - Forward-angled reptilian neck with throat dewlap & reed gill-frills
  part('neck_0', 'torso', [0, 76, 2], [-12, 70, -10], [12, 90, 14], ({ box, ellipsoid, spine, line }) => {
    ellipsoid(0, 76, 2, 6.2, 5.2, 5.8, scaleShade);
    spine(
      [
        [0, 75, 2, 6.0, 5.2, 5.8],
        [0, 80, 3.5, 5.6, 5.0, 5.6],
        [0, 84, 5, 5.8, 5.0, 5.8],
      ],
      scaleShade
    );
    ellipsoid(0, 84, 5, 5.8, 5.0, 5.8, scaleShade);
    // Reptilian throat dewlap ridge
    spine([[0, 77, 7, 2.2, 3.2, 2.4], [0, 82, 8, 1.8, 2.6, 2.0]], scaleBellyOchre);

    // Dorsal neck crest spines
    for (let y = 76; y <= 84; y += 3) {
      const backZ = isBroadCrest ? -7 : -4;
      box(-1, y, backZ, 1, y + 2, -2, isBroadCrest ? scaleCrestAmber : scaleRidgeMoss);
    }

    if (hasReedFrill) {
      // Amphibious swamp gill-frill fronds flaring laterally from neck sides
      for (const s of [-1, 1]) {
        line([[s * 5, 82, 2], [s * 10, 84, -1]], reedFrondGreen, 1.2);
        line([[s * 5, 79, 1], [s * 11, 80, -3]], reedDrySedge, 1.2);
        line([[s * 5, 76, 0], [s * 10, 76, -4]], reedFrondGreen, 1.1);
      }
    }
  });

  // 7. HEAD ([0, 84, 5]) - Crocodilian/iguana snout, vaulted palate, sealed pharynx, broad_crest & gill frills
  part('head', 'neck_0', [0, 84, 5], [-14, 78, -10], [14, 108, 29], ({ set, box, clear, ellipsoid, spine, line }) => {
    ellipsoid(0, 84, 5, 5.8, 5.0, 5.6, scaleShade);

    // Cranium & rear cheek housing enclosing jaw condyle at [0, 86, 9]
    ellipsoid(0, 91, 5, 8.2, 6.4, 8.6, scaleShade);
    box(-7, 81, 1, 7, 94, 10, scaleDeepTeal);

    // Elongated crocodilian/iguana upper snout (z = 10..26, y >= 88)
    for (let z = 10; z <= 26; z += 1) {
      const t = (z - 10) / 16;
      const hw = Math.max(3, Math.round(7.0 - 3.6 * t));
      const topY = Math.round(95.5 - 3.2 * t);
      box(-hw, 88, z, hw, topY, z, z % 3 === 0 ? scaleDeepTeal : scaleMarshOlive);
    }
    // Rounded snout tip & raised nostril bosses
    ellipsoid(0, 90, 26, 3.2, 2.2, 2.2, scaleMarshOlive);
    for (const s of [-1, 1]) {
      box(s * 2, 91, 24, s * 2, 93, 25, scaleRidgeMoss);
      set(s * 2, 92, 25, THROAT_HEX);
    }

    // Heavy reptilian supraorbital brow ridges & slit-pupil amber eyes
    for (const s of [-1, 1]) {
      spine(
        [
          [s * 3, 95, 13, 2.0],
          [s * 6, 96, 10, 2.2],
          [s * 7, 95, 6, 1.8],
        ],
        scaleRidgeMoss
      );
      // Option B recessed reptilian eye socket: clear outer recess, solid dark backing, layered cornea + slit, 2-vox brow overhang & lower shutter
      clear(s * 7, 92, 10, s * 7, 94, 13);
      box(s * 4, 91, 9, s * 4, 95, 12, 0x141012);
      box(s * 5, 92, 10, s * 7, 94, 13, EYE_IRIS_HEX, 'eye_cornea');
      box(s * 7, 92, 11, s * 7, 94, 11, EYE_SLIT_HEX, 'eye_cornea');
      set(s * 7, 94, 12, 0xeef6ff, 'eye_cornea');
      set(s * 7, 94, 13, 0xeef6ff, 'eye_cornea');
      // Wave-16C: Sculpted reptilian supraorbital brow & snout ridge via AnatomyLoft sweepTransportTube
      const _ptLiz = (x, y, z, col) => box(Math.round(x), Math.round(y), Math.round(z), Math.round(x), Math.round(y), Math.round(z), col);
      __w16cSweep(_ptLiz, [
        [s * 5.5, 96.0, 9.0, 1.35],
        [s * 6.2, 96.2, 13.0, 1.25],
        [s * 5.0, 94.5, 19.0, 1.05],
        [s * 3.2, 92.6, 25.0, 0.85],
      ], scaleRidgeMoss);
      box(s * 5, 95, 10, s * 7, 96, 13, scaleRidgeMoss, 'eyelid_skin');
      box(s * 5, 91, 10, s * 7, 91, 12, scaleRidgeMoss, 'eyelid_skin');
      box(s * 6, 92, 9, s * 7, 94, 9, scaleRidgeMoss, 'eyelid_skin');
    }

    // Clear below upper snout in front of pharynx
    clear(-12, 78, 12, 12, 87, 29);

    // Sculpted vaulted upper oral cavity roof (palate dome + recessed interior alveolar gums; exterior rim stays scale-clad)
    for (let z = 13; z <= 25; z += 1) {
      const outerHw = z <= 16 ? 5 : z <= 21 ? 4 : 3;
      const innerHw = outerHw - 1;
      for (let x = -innerHw; x <= innerHw; x += 1) {
        const span = x / Math.max(1.3, innerHw + 0.35);
        const vault = z >= 25 ? 0 : Math.max(0, Math.round((3.8 - (z - 13) * 0.22) * (1 - span * span)));
        if (vault > 0) {
          clear(x, 88, z, x, 88 + vault - 1, z);
          set(x, 88 + vault, z, PALATE_HEX);
          set(x, 88 + vault + 1, z, scaleMarshOlive);
        } else {
          set(x, 88, z, z >= 25 ? scaleMarshOlive : GUM_HEX);
        }
      }
      // Exterior closed jawline lip rim strictly wears outer marsh-olive scale skin (zero exterior maroon gum bleed)
      set(-outerHw, 88, z, scaleMarshOlive);
      set(outerHw, 88, z, scaleMarshOlive);
    }
    box(-2, 88, 26, 2, 89, 26, scaleMarshOlive);

    // Serrated upper reptilian teeth along outer alveolar rim (clear of central ray corridor)
    for (const s of [-1, 1]) {
      box(s * 4, 86, 15, s * 4, 88, 15, TEETH_HEX);
      box(s * 4, 86, 18, s * 4, 88, 18, TEETH_HEX);
      box(s * 3, 86, 21, s * 3, 88, 21, TEETH_HEX);
      box(s * 2, 87, 24, s * 2, 88, 24, TEETH_HEX);
    }

    // Sealed dark pharynx wall at z = 7..12 strictly recessed inside outer cheek scales (zero exterior bleed)
    box(-3, 82, 7, 3, 91, ORAL_META.back, THROAT_HEX);
    for (const s of [-1, 1]) {
      box(s * 4, 83, 7, s * 5, 90, ORAL_META.back, scaleDeepTeal);
    }

    // Cranial crest: low ridge (base) vs tall flared basilisk crest & jaw frill ridges (broad_crest)
    if (isBroadCrest) {
      const crestFin = [
        [0, 96, 13, 0, 100, 12],
        [0, 96, 9, 0, 105, 7],
        [0, 95, 5, 0, 107, 1],
        [0, 93, 1, 0, 104, -4],
        [0, 89, -2, 0, 98, -7],
      ];
      for (const [x0, y0, z0, x1, y1, z1] of crestFin) {
        line([[x0, y0, z0], [x1, y1, z1]], scaleCrestAmber, 1.3);
      }
      // Flared cheek/jaw frill ridges
      for (const s of [-1, 1]) {
        spine(
          [
            [s * 7, 92, 6, 2.0],
            [s * 11, 93, 2, 1.8],
            [s * 12, 91, -3, 1.4],
          ],
          scaleCrestAmber
        );
        line([[s * 7, 88, 5], [s * 11, 87, 0]], scaleRidgeMoss, 1.3);
      }
    } else {
      for (let z = 10; z >= -2; z -= 3) {
        box(-1, 96, z - 1, 1, 98, z, scaleRidgeMoss);
      }
    }

    if (isVeteran) {
      // Battle snout slash scar & notched crest battle mark
      line([[-3, 95, 16], [1, 94, 20], [3, 92, 22]], scaleScarPale, 1.1);
      if (isBroadCrest) {
        clear(-2, 102, 1, 2, 106, 4);
      }
      // Lashed bone brow-plate talisman
      box(-4, 96, 8, 4, 98, 11, boneIvory);
    }

    if (hasReedFrill) {
      // Swamp-reed gill-frill fronds fanning laterally behind cheek
      for (const s of [-1, 1]) {
        line([[s * 7, 90, 3], [s * 12, 93, -2]], reedFrondGreen, 1.1);
        line([[s * 7, 87, 2], [s * 13, 88, -3]], reedDrySedge, 1.1);
      }
    }
    if (isReedBlowgunner) {
      // Woven sedge ambush hood cowl draping over skull & nape
      ellipsoid(0, 96, 3, 9.2, 4.4, 9.2, reedDrySedge);
      line([[0, 98, -3], [0, 96, -9]], reedFrondGreen, 1.8);
    }
  });

  // 8. JAW ([0, 86, 9]) - Concealed condyle, elongated U-trough mandible, grooved tongue & serrated teeth
  part('jaw', 'head', [0, 86, 9], [-8, 80, 6], [8, 90, 27], ({ set, box, ellipsoid }) => {
    // Rear condyle tucked inside head cheek/throat mass (z = 7..9) with outer scale color
    box(-3, 84, 7, 3, 88, 9, scaleDeepTeal);
    ellipsoid(0, 86, 9, 4.0, 2.4, 2.2, scaleDeepTeal);

    for (let z = 10; z <= 26; z += 1) {
      const t = (z - 10) / 16;
      const hw = Math.max(2, Math.round(5.6 - 3.0 * t));
      const botY = z <= 15 ? 82 : z <= 22 ? 81 : 82;

      for (let x = -hw; x <= hw; x += 1) {
        const ax = Math.abs(x);
        const onOuterRim = ax === hw || z >= 25;
        const onInnerRim = !onOuterRim && ax === hw - 1;
        if (onOuterRim) {
          // Exterior mandible skin strictly scale-clad up through closed lip line (y = 87)
          box(x, botY, z, x, 87, z, z >= 24 ? scaleMarshOlive : scaleDeepTeal);
        } else if (onInnerRim) {
          box(x, botY, z, x, 86, z, scaleDeepTeal);
          set(x, 87, z, GUM_HEX);
        } else {
          box(x, botY, z, x, botY + 1, z, scaleBellyOchre);
          if (ax === 0) {
            const grooveTop = z <= 16 ? 85 : 83;
            box(x, botY + 2, z, x, grooveTop, z, TONGUE_HEX);
          } else if (ax === 1) {
            const lobeTop = z <= 17 ? 86 : 84;
            box(x, botY + 2, z, x, lobeTop, z, TONGUE_HEX);
          } else {
            box(x, botY + 2, z, x, 85, z, TONGUE_HEX);
            box(x, 86, z, x, 87, z, GUM_HEX);
          }
        }
      }
    }

    // Serrated lower reptilian fangs
    for (const s of [-1, 1]) {
      box(s * 3, 87, 16, s * 3, 89, 16, TEETH_HEX);
      box(s * 3, 87, 20, s * 3, 89, 20, TEETH_HEX);
      box(s * 2, 87, 23, s * 2, 89, 23, TEETH_HEX);
    }
  });

  // 9-18. PAIRED ARMS, FOREARMS, THIGHS, CALVES & WEBBED CLAWED FEET
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Upper Arm ([s * 14, 71, 0] -> elbow [s * 18, 56, 2])
    const armUpLoX = s < 0 ? -24 : 8;
    const armUpHiX = s < 0 ? -8 : 24;
    part(`arm_${side}_upper`, 'torso', [s * 14, 71, 0], [armUpLoX, 50, -8], [armUpHiX, 79, 9], ({ box, ellipsoid, spine, line }) => {
      ellipsoid(s * 14, 71, 0, 5.0, 5.0, 5.0, scaleMarshOlive);
      spine(
        [
          [s * 14, 71, 0, 4.6],
          [s * 16.5, 63, 1, 4.1],
          [s * 18, 56, 2, 4.3],
        ],
        scaleShade
      );
      ellipsoid(s * 18, 56, 2, 4.3, 4.3, 4.3, scaleDeepTeal);

      if (isVeteran) {
        ellipsoid(s * 16.5, 65, 1, 4.7, 3.2, 4.7, turtleShellDark);
        box(s * 19, 64, -2, s * 20, 67, 2, boneIvory);
      } else {
        ellipsoid(s * 16.5, 64, 1, 4.4, 1.8, 4.4, wovenSinew);
      }

      if (hasReedFrill) {
        line([[s * 15, 73, -2], [s * 20, 74, -5]], reedFrondGreen, 1.2);
        line([[s * 16, 70, -2], [s * 21, 69, -5]], reedDrySedge, 1.2);
      }
    });

    // Lower Arm & Clawed Reptilian Hand ([s * 18, 56, 2] -> wrist/hand [s * 19, 41, 6])
    const armLoX = s < 0 ? -25 : 12;
    const armHiX = s < 0 ? -12 : 25;
    const armHiZ = (isMarshStalker || isReedBlowgunner) && s > 0 ? 34 : 13;
    const armLoZ = (isMarshStalker || isReedBlowgunner) && s > 0 ? -16 : -5;
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 18, 56, 2], [armLoX, 34, armLoZ], [armHiX, 62, armHiZ], ({ set, box, ellipsoid, spine, line }) => {
      ellipsoid(s * 18, 56, 2, 4.3, 4.3, 4.3, scaleDeepTeal);
      spine(
        [
          [s * 18, 56, 2, 4.0],
          [s * 19, 48, 4, 3.6],
          [s * 19, 41, 6, 3.8],
        ],
        scaleShade
      );

      // Forearm osteoderm fin / veteran bracer
      if (isVeteran) {
        spine([[s * 18.5, 53, 2.8, 4.4], [s * 19, 45, 5.0, 4.2]], turtleShellDark);
        box(s * 21, 46, 2, s * 22, 52, 5, boneIvory);
      } else {
        ellipsoid(s * 19, 46, 4.8, 4.0, 2.2, 4.0, wovenSinew);
      }

      // Muscular clawed reptilian hand
      ellipsoid(s * 19, 40, 6.5, 3.6, 2.8, 3.4, scaleMarshOlive);
      box(s * 17, 39, 8, s * 18, 41, 10, scaleMarshOlive);
      set(s * 17, 39, 11, boneIvory);
      for (const fz of [5, 7, 9]) {
        box(s * 19, 36, fz, s * 21, 39, fz + 1, scaleMarshOlive);
        box(s * 20, 35, fz + 1, s * 20, 36, fz + 2, boneIvory);
      }
      if (isMarshStalker && s > 0) {
        // Barbed bone-tipped marsh harpoon spear gripped in right claw
        line([[19, 40, -14], [19, 40, 26]], wovenSinew, 1.1, 'timber');
        spine([[19, 40, 24, 2.0], [19, 40, 32, 0.7]], boneIvory, 'ashlar');
        line([[19, 40, 27], [17, 42, 24]], boneIvory, 0.8, 'ashlar');
        line([[19, 40, 27], [21, 38, 24]], boneIvory, 0.8, 'ashlar');
      } else if (isReedBlowgunner && s > 0) {
        // Long hollow reed blowgun tube wrapped with sinew rings & poison muzzle ring
        line([[19, 40, -10], [19, 40, 32]], reedDrySedge, 1.15, 'timber');
        box(18, 39, 30, 20, 41, 32, 0x86f034, 'emissive_rune');
      }
    });

    // Thigh ([s * 8, 42, 0] -> knee [s * 9, 23, -2])
    const legUpLoX = s < 0 ? -16 : 1;
    const legUpHiX = s < 0 ? -1 : 16;
    part(`leg_${side}_upper`, 'pelvis', [s * 8, 42, 0], [legUpLoX, 17, -9], [legUpHiX, 48, 9], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 8, 42, 0, 5.2, 5.2, 5.2, scaleShade);
      spine(
        [
          [s * 8, 42, 0, 5.2],
          [s * 9, 32, 1, 4.8],
          [s * 9, 23, 1, 4.6],
        ],
        scaleShade
      );
      ellipsoid(s * 9, 23, 1, 4.6, 4.6, 4.6, scaleDeepTeal);
      if (isVeteran) {
        box(s * 11, 27, -3, s * 13, 37, 4, turtleShellDark);
        box(s * 8, 22, 2, s * 11, 26, 4, boneIvory);
      }
    });

    // Calf ([s * 9, 23, -2] -> ankle [s * 8, 6, 0])
    const legLoX = s < 0 ? -16 : 2;
    const legHiX = s < 0 ? -2 : 16;
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 9, 23, 1], [legLoX, 3, -9], [legHiX, 29, 8], ({ box, clear, ellipsoid, spine }) => {
      ellipsoid(s * 9, 23, 1, 4.5, 4.5, 4.5, scaleDeepTeal);
      spine(
        [
          [s * 9, 23, 1, 4.2],
          [s * 8.5, 14, 0, 3.8],
          [s * 8, 6, 0, 4.0],
        ],
        scaleShade
      );
      ellipsoid(s * 8, 6, 0, 4.2, 4.0, 4.2, scaleDeepTeal);
      if (isVeteran) {
        box(s * 6, 10, 1, s * 11, 20, 4, turtleShellDark);
      } else {
        ellipsoid(s * 8.5, 12, -1, 4.1, 2.4, 4.1, wovenSinew);
      }
      clear(legLoX, 0, -9, legHiX, 2, 7);
    });

    // Webbed Clawed Foot grounded strictly flat at Y = 0
    const footLoX = s < 0 ? -15 : 1;
    const footHiX = s < 0 ? -1 : 15;
    part(`foot_${side}`, `leg_${side}_lower`, [s * 8, 6, 0], [footLoX, 0, -7], [footHiX, 11, 16], ({ box, ellipsoid, spine }) => {
      ellipsoid(s * 8, 6, 0, 4.2, 4.0, 4.2, scaleDeepTeal);
      // Flat reptilian heel & sole pad strictly at Y = 0
      box(s * 8 - 4, 0, -5, s * 8 + 4, 2, 6, scaleDeepTeal);
      box(s * 8 - 3, 2, -4, s * 8 + 3, 5, 4, scaleMarshOlive);
      // Inter-digital amphibious webbing membrane at Y = 0..1
      box(s * 8 - 4, 0, 5, s * 8 + 4, 1, 10, scaleCrestAmber);
      // 3 splayed reptilian toes + curved ivory claws at Y = 0..1
      for (const dx of [-3, 0, 3]) {
        const tx = s * 8 + dx;
        const reach = dx === 0 ? 14 : 12;
        spine([[tx, 2, 5, 1.5], [tx, 1, reach - 2, 1.3]], scaleMarshOlive);
        box(tx - 1, 0, 5, tx + 1, 1, reach - 2, scaleMarshOlive);
        box(tx, 0, reach - 1, tx, 1, reach + 1, boneIvory);
      }
    });
  }

  const handle = r.complete();
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  handle.nightEyeStyle = NIGHT_EYE_STYLE;
  handle.object3D.userData.voxelStats = handle.stats;
  handle.object3D.userData.familyLook = look;
  handle.object3D.userData.expressionSpec = EXPRESSION_SPEC;
  handle.object3D.userData.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.object3D.userData.eyeSockets = EYE_SOCKETS;
  handle.object3D.userData.nightEyeStyle = NIGHT_EYE_STYLE;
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
    // Barbed bone spearhead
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
  min: Object.freeze({ x: -0.396, y: 0, z: -0.8008 }),
  max: Object.freeze({ x: 0.396, y: 1.7424, z: 0.8008 }),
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
    position: Object.freeze({ x: 0.017, y: -0.272, z: 0.0765 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'hand.L',
    parentBoneId: 'arm_L_lower',
    position: Object.freeze({ x: -0.017, y: -0.272, z: 0.0765 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.high',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.306, z: -0.17 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.238, z: 0.017 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '泽鳞潜伏蜥蜴人',
  nameEn: 'Lizardfolk Marsh Stalker',
  lore: '栖息于芦苇泽地与河岸浅滩的两栖蜥蜴人潜伏兵与老练猎手，擅借长尾游弋与水草伪装伏击，亦能在领地边界以低吼威慑或短暂议和。',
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
    sharedMaterialKeys: Object.freeze(['scale', 'ashlar', 'timber', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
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
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  nightEyeStyle: NIGHT_EYE_STYLE,
  expressionSpec: EXPRESSION_SPEC,
  intelligenceTier: INTELLIGENCE_TIER,
  speciesTaxonomy: SPECIES_TAXONOMY,
  emergentActions: EMERGENT_ACTIONS,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    speciesId: 'lizardfolk_stalker',
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.74,
      shoulderWidth: 0.476,
      chestDepth: 0.306,
      waistWidth: 0.323,
      hipWidth: 0.34,
      armLength: 0.629,
      legLength: 0.714,
      headScale: 1.06,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'swim', 'attack', 'attack_tail_sweep', 'roar']),
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    nightEyeStyle: NIGHT_EYE_STYLE,
    expressionSpec: EXPRESSION_SPEC,
    intelligenceTier: INTELLIGENCE_TIER,
    speciesTaxonomy: SPECIES_TAXONOMY,
    emergentActions: EMERGENT_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 34,
    ac: 14,
    speed: 9.0,
    abilities: Object.freeze({ STR: 14, DEX: 13, CON: 14, INT: 8, WIS: 12, CHA: 8 }),
    actions: Object.freeze(['attack_bite', 'attack_tail_sweep', 'attack_claw_r']),
    xpReward: 125,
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
        const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
        return buildLizardfolkMarshStalkerRig(ASSET_ENTRY.id, { look: seededLook });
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
    const handle = buildLizardfolkMarshStalkerRig(ASSET_ENTRY.id, ctx);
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
