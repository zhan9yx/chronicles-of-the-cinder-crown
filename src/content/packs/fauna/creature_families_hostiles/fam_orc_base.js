/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_orc_base.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 2 (Orc Base and Veteran).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the orc camp raider
 * family (`orc` / `orc`), covering 8 structural looks:
 * ranks `['common', 'veteran']` x forms `['base', 'broad_tusks']` x regional `[null, 'ridged_brow']`.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { commitJoint } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "ogre_troll",
  archetype: "agile_biped",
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
      eyelidHex: "#443830",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#e6a83a",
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
        0.19,
        0.171
      ],
      "max": [
        -0.057,
        0.228,
        0.19
      ]
    },
    "center": [
      -0.0855,
      0.209,
      0.1805
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "Round",
    "irisHex": "#e6a83a",
    "eyelidHex": "#3b4d2a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6a83a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.076,
        0.19,
        0.171
      ],
      "max": [
        0.133,
        0.228,
        0.19
      ]
    },
    "center": [
      0.1045,
      0.209,
      0.1805
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "Round",
    "irisHex": "#e6a83a",
    "eyelidHex": "#3b4d2a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6a83a",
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


const ASSET_ID = 'cfam_orc_camp_raider';
const VOXEL_SIZE_METERS = 0.019;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'broad_tusks']);
const COATS = Object.freeze([null, 'ridged_brow']);

/* ==========================================================================
 * DIRECTIONAL MICRO-VOXEL SURFACE PALETTES AND ORAL TISSUE CONSTANTS
 * ========================================================================== */

const orcHideOlive = paint('scale', 0x4f6838);
const orcHideShadow = paint('scale', 0x354926);
const orcHideBelly = paint('plaster', 0x6c804c);
const orcHideSteppe = paint('scale', 0x5c663c);
const orcScarRidge = paint('plaster', 0x8f6659);
const orcCallusTone = paint('ashlar', 0x42542e);

const boarHidePelt = paint('fur', 0x5d412b);
const darkWarLeather = paint('timber', 0x3b281a);
const saddleLeather = paint('timber', 0x624328);
const weatheredTimber = paint('timber', 0x543923);
const steppeWarpaint = paint('plaster', 0xa89b84);

const forgedIron = paint('metal', 0x4b525a);
const darkIron = paint('metal', 0x353a41);
const tarnishedBronze = paint('metal', 0x9b7438);
const ivoryTusk = paint('plaster', 0xe4d7ba);
const agedBone = paint('plaster', 0xd6cab0);

const THROAT_HEX = 0x311824;
const PALATE_HEX = 0x843241;
const GUM_HEX = 0x5c202e;
const TONGUE_HEX = 0xd65e6b;
const TEETH_HEX = 0xf0deb0;
const EYE_GLOW_HEX = 0xe89b28;
const EYE_PUPIL_HEX = 0x1b1512;

const ORAL_META = Object.freeze({
  back: 10,
  tip: 20,
  lipY: 88,
  throat: THROAT_HEX,
  palate: PALATE_HEX,
  tongue: TONGUE_HEX,
  gum: GUM_HEX,
  teeth: TEETH_HEX,
  baleen: false,
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'orc',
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
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.34,
  moodTint: Object.freeze([0.92, 0.36, 0.14]),
});

export const intelligenceTier = 'Medium';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

// Foot pivots sit at [+/-9, 6, 0] vox; flat war-boot soles rest at y = 0 (-6 vox), mid-sole at z = +3 vox.
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_METERS, 3 * VOXEL_SIZE_METERS]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_METERS, 3 * VOXEL_SIZE_METERS]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 6 * VOXEL_SIZE_METERS, 15 * VOXEL_SIZE_METERS]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 0.361, -0.228]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -4 * VOXEL_SIZE_METERS, -2 * VOXEL_SIZE_METERS]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.133, 0.171, 0.152]),
      max: Object.freeze([-0.038, 0.266, 0.209]),
    }),
    center: Object.freeze([-0.0855, 0.209, 0.171]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'Round',
    irisHex: 0xe85a20,
    eyelidHex: 0x3b4d2a,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.057, 0.171, 0.152]),
      max: Object.freeze([0.152, 0.266, 0.209]),
    }),
    center: Object.freeze([0.1045, 0.209, 0.171]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'Round',
    irisHex: 0xe85a20,
    eyelidHex: 0x3b4d2a,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'forage',
  strideHz: 1.24,
  sway: 0.062,
  lateral: 0.022,
  counter: 0.1,
  crestLag: 0.22,
  breathHz: 0.48,
  breath: 0.008,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.2,
  recovery: 0.5,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'orc',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'base', regional: 'ridged_brow' }),
    Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'broad_tusks', regional: 'ridged_brow' }),
    Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'base', regional: 'ridged_brow' }),
    Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'broad_tusks', regional: 'ridged_brow' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'orc',
  speciesId: 'orc',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Heavy hunched barrel-chested orc raider with upturned lower tusks, rawhide loin-wrap, leather chest baldric, and strapped hide war-boots.',
    }),
    Object.freeze({
      key: 'common_broad_tusks_plain',
      look: Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'broad_tusks', regional: null }),
      structuralSummary: 'Thick wide-flared curving lower ivory tusks and heavier flared mandible jawbone over the common orc raider harness.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Scarred boarhide shoulder mantle with bone-laced edge, heavy iron-studded war-belt, riveted hip plates, iron-banded forearm bracers, and battle scars.',
    }),
    Object.freeze({
      key: 'veteran_broad_tusks_plain',
      look: Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'broad_tusks', regional: null }),
      structuralSummary: 'Wide-flared heavy tusks and broadened mandible paired with veteran scarred shoulder hide, iron-studded war-belt, and riveted bracers.',
    }),
    Object.freeze({
      key: 'common_base_ridged_brow',
      look: Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'base', regional: 'ridged_brow' }),
      structuralSummary: 'High-plateau bony supraorbital brow ridge and weathered steppe war-scar cranial crest on the common raider frame.',
    }),
    Object.freeze({
      key: 'common_broad_tusks_ridged_brow',
      look: Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'broad_tusks', regional: 'ridged_brow' }),
      structuralSummary: 'Wide-flared curving lower tusks and broad mandible paired with high-plateau bony brow ridge and steppe war-scar crest.',
    }),
    Object.freeze({
      key: 'veteran_base_ridged_brow',
      look: Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'base', regional: 'ridged_brow' }),
      structuralSummary: 'Veteran scarred shoulder hide, iron-studded war-belt, and riveted bracers combined with high-plateau bony brow ridge and steppe war-scar crest.',
    }),
    Object.freeze({
      key: 'veteran_broad_tusks_ridged_brow',
      look: Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'broad_tusks', regional: 'ridged_brow' }),
      structuralSummary: 'Full broad-tusked high-plateau veteran silhouette with flared ivory tusks, bony supraorbital crest, scarred boarhide shoulder mantle, and iron-studded belt.',
    }),
  ]),
  botwRoleVariants: Object.freeze([
    'veteran',
    'war_drummer',
    'drummer',
    'horn_lookout',
    'horn_blower',
  ]),
});

/* ==========================================================================
 * BOUNDED BONE LATTICE SCULPTING HELPER AND CONNECTIVITY SEALER
 * ========================================================================== */

const ORC_BASE_SPEC_SET = new Set(['war_drummer', 'drummer', 'horn_lookout', 'horn_blower', 'lookout']);

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  const rawSpec = typeof rawLook.specialty === 'string' ? rawLook.specialty.trim().toLowerCase() : null;
  return {
    familyId: rawLook.familyId ?? 'orc',
    rank: rawLook.rank === 'veteran' || rawLook.rank === 'chief' || rawLook.rank === 'lord' ? 'veteran' : 'common',
    specialty: rawSpec && ORC_BASE_SPEC_SET.has(rawSpec) ? rawSpec : null,
    form: rawLook.form === 'broad_tusks' ? 'broad_tusks' : 'base',
    regional: rawLook.regional === 'ridged_brow' ? 'ridged_brow' : null,
  };
}

function sealBoneConnected(g, ax, ay, az, coreColor, matKey = 'skin_living') {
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
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) {
      vis[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) {
      vis[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) {
      vis[cur - X] = 1;
      queue[tail++] = cur - X;
    }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) {
      vis[cur + X] = 1;
      queue[tail++] = cur + X;
    }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) {
      vis[cur - S] = 1;
      queue[tail++] = cur - S;
    }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) {
      vis[cur + S] = 1;
      queue[tail++] = cur + S;
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) cells[i] = 0;
  }
}

function makeBoneSculptor(boneFn, defaultCore) {
  boneFn('root', null, [0, 0, 0]);
  return function part(name, parent, pivot, lo, hi, drawFn, coreColor = defaultCore, defaultMat = 'skin_living') {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    boneFn(name, parent, pivot, dims, anchor, (g) => {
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
        if (typeof col === 'function') {
          g.box(
            ax0 - ox,
            ay0 - oy,
            az0 - oz,
            ax1 - ox,
            ay1 - oy,
            az1 - oz,
            (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz),
            mat ?? defaultMat
          );
        } else {
          g.box(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz, col, mat ?? defaultMat);
        }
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
      const spine = (nodes, col, mat = defaultMat, stepsPerSeg = 26) => {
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
            color: typeof col === 'number' ? col : 0x4f6838,
            colorFn: fn,
          }
        );
      };
      const line = (points, col, r = 0, mat = defaultMat) => {
        const localPts = points.map(([x, y, z]) => [x - ox, y - oy, z - oz]);
        const localCol = typeof col === 'function'
          ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
          : col;
        strand(g, localPts, localCol, r, mat ?? defaultMat);
      };

      drawFn({ g, set, box, clear, ellipsoid, spine, line });
      sealBoneConnected(g, anchor[0], anchor[1], anchor[2], coreColor, defaultMat);
    });
  };
}

function makeSkinShader(isRidgedBrow) {
  const baseSkin = isRidgedBrow ? orcHideSteppe : orcHideOlive;
  return function skinShade(x, y, z) {
    if (z >= 6 && Math.abs(x) <= 7) return orcHideBelly(x, y, z);
    if (z <= -6 || (y + Math.abs(x)) % 9 === 0) return orcHideShadow(x, y, z);
    return baseSkin(x, y, z);
  };
}

/* ==========================================================================
 * BIPED ORC CAMP RAIDER RIG BUILDER (18 NODES / 17 MESH BONES, LOD0 AND LOD1)
 * ========================================================================== */

function buildOrcCampRaiderRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isDrummer = look.specialty === 'war_drummer' || look.specialty === 'drummer';
  const isHornLookout = look.specialty === 'horn_lookout' || look.specialty === 'horn_blower' || look.specialty === 'lookout';
  const isBroadTusks = look.form === 'broad_tusks';
  const isRidgedBrow = look.regional === 'ridged_brow';
  const skinShade = makeSkinShader(isRidgedBrow);
  const primarySkin = isRidgedBrow ? orcHideSteppe : orcHideOlive;

  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'roar') {
        if (n.name === 'arm_R_upper' || n.name === 'arm_L_upper') {
          n.rotation.x -= 0.78 + 0.14 * Math.sin(t * 5.5);
          n.rotation.z += n.side * 0.34;
        }
        if (n.name === 'arm_R_lower' || n.name === 'arm_L_lower') {
          n.rotation.x -= 0.52;
        }
      } else if (clip === 'attack' || clip === 'attack_charge') {
        if (n.name === 'arm_R_upper') n.rotation.x -= 0.55 * Math.sin(t * 3.0);
        if (n.name === 'arm_R_lower') n.rotation.x -= 0.28;
        if (n.name === 'arm_L_upper') {
          n.rotation.x -= 0.24;
          n.rotation.z -= 0.16;
        }
      } else if (clip === 'backstep') {
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.26;
          n.rotation.z += n.side * 0.18;
        }
      }
    },
  });

  const part = makeBoneSculptor(r.bone, primarySkin);

  // 1. PELVIS ([0, 43, 0]) - Heavy hip girdle, rawhide war-kilt, veteran iron-studded belt
  part('pelvis', 'root', [0, 43, 0], [-18, 29, -13], [18, 57, 14], ({ box, ellipsoid, spine }) => {
    // Joint plugs for waist [0,52,0] and hips [+-8,41,0]
    ellipsoid(0, 52, 0, 8.2, 6.0, 7.2, skinShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 8, 41, 0, 6.2, 6.2, 6.2, darkWarLeather);
    }

    // Broad muscular hip basin wrapped in heavy boarhide breech-wrap
    spine(
      [
        [0, 39, 0, 12.0, 5.4, 8.4],
        [0, 45, 0, 13.0, 5.8, 9.2],
        [0, 51, 0, 11.4, 5.4, 8.2],
      ],
      darkWarLeather
    );

    // Wide leather war-belt and buckle
    ellipsoid(0, 47, 0, 13.8, 3.2, 10.0, saddleLeather);
    box(-3, 45, 9, 3, 49, 11, forgedIron);
    box(-2, 46, 10, 2, 48, 12, isVeteran ? tarnishedBronze : darkIron);

    // Front and rear tattered hide war-kilt panels (stop at Y >= 30)
    for (let x = -7; x <= 7; x += 1) {
      const drop = 31 + ((Math.abs(x) * 2 + 1) % 3);
      box(x, drop, 7, x, 45, 9, Math.abs(x) <= 2 ? boarHidePelt : darkWarLeather);
    }
    for (let x = -8; x <= 8; x += 1) {
      const drop = 32 + (Math.abs(x) % 3);
      box(x, drop, -9, x, 45, -7, boarHidePelt);
    }

    // Left hip raider leather pouch
    box(-15, 41, -3, -11, 47, 4, saddleLeather);
    box(-16, 44, -2, -14, 46, 3, forgedIron);

    // Veteran structural upgrades: heavy iron-studded belt plates and riveted thigh-guard faulds
    if (isVeteran) {
      for (const sx of [-11, -7, 7, 11]) {
        box(sx - 1, 45, 9, sx + 1, 49, 11, forgedIron);
        box(sx - 1, 45, -10, sx + 1, 49, -8, forgedIron);
        box(sx, 46, 11, sx, 48, 12, tarnishedBronze);
      }
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? -16 : 11;
        const x1 = s < 0 ? -11 : 16;
        box(x0, 35, -6, x1, 45, 6, darkWarLeather);
        box(s < 0 ? -17 : 15, 37, -4, s < 0 ? -15 : 17, 44, 4, forgedIron);
        box(s < 0 ? -17 : 16, 40, -1, s < 0 ? -16 : 17, 41, 1, tarnishedBronze);
      }
      // Bone trophy clasp on right belt hip
      box(12, 43, 5, 15, 46, 8, agedBone);
    }
  }, darkWarLeather, 'fur');

  // 2. TORSO ([0, 52, 0]) - Broad barrel chest, heavy trapezius shoulder shelf, veteran scarred shoulder hide
  part('torso', 'pelvis', [0, 52, 0], [-24, 46, -16], [24, 83, 16], ({ box, ellipsoid, spine, line }) => {
    // Joint plugs: waist [0,52,0], shoulders [+-18,73,1], neck [0,77,3]
    ellipsoid(0, 52, 0, 8.2, 6.0, 7.2, skinShade);
    ellipsoid(0, 77, 3, 7.0, 5.6, 6.6, skinShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 18, 73, 1, 6.2, 6.2, 6.2, primarySkin);
    }

    // Massive hunched barrel ribcage and broad muscular latissimus back
    spine(
      [
        [0, 52, 0, 11.4, 5.8, 8.4],
        [0, 59, 0.8, 13.8, 6.8, 10.0],
        [0, 67, 1.2, 16.6, 7.6, 11.4],
        [0, 73, 0.4, 17.4, 7.0, 11.0],
        [0, 77, 2.0, 10.0, 5.2, 8.0],
      ],
      skinShade
    );

    // Heavy trapezius hunched shoulder shelf behind neck
    spine(
      [
        [-14, 74, -2, 6.0, 5.4, 6.4],
        [0, 78, -5, 9.2, 6.0, 7.4],
        [14, 74, -2, 6.0, 5.4, 6.4],
      ],
      orcHideShadow
    );

    // Sculpted pectoral slabs and abdominal ridge
    for (const s of [-1, 1]) {
      ellipsoid(s * 6.5, 67, 7.5, 6.2, 4.8, 4.4, orcHideBelly);
    }
    for (const ay of [56, 60]) {
      box(-5, ay, 8, -1, ay + 2, 10, orcHideBelly);
      box(1, ay, 8, 5, ay + 2, 10, orcHideBelly);
    }

    // Dorsal vertebral ridge along hunched spine
    for (let y = 55; y <= 76; y += 4) {
      ellipsoid(0, y, -10, 2.4, 2.0, 2.4, orcCallusTone);
    }

    // Base leather chest baldric strap
    line([[-14, 76, 6], [-4, 66, 11], [8, 56, 9], [11, 51, 5]], saddleLeather, 1.8);
    line([[-14, 76, -6], [-3, 65, -11], [10, 53, -8]], darkWarLeather, 1.8);
    box(-4, 64, 10, 0, 68, 12, forgedIron);

    // Veteran structural upgrade: scarred boarhide shoulder mantle with bone-laced rim and chest iron clasp
    if (isVeteran) {
      // Heavy boarhide shoulder pelt draped across left shoulder and upper back
      spine(
        [
          [-21, 74, 0, 5.6, 4.8, 7.8],
          [-12, 78, -3, 6.4, 4.6, 8.2],
          [2, 79, -6, 7.0, 4.2, 7.2],
          [14, 75, -5, 5.2, 3.8, 6.2],
        ],
        boarHidePelt
      );
      // Thick scarred hide overhang and bone fang trim on left shoulder
      for (let z = -7; z <= 7; z += 1) {
        const yTop = 80 - Math.round(Math.abs(z) * 0.25);
        box(-22, yTop - 4, z, -12, yTop, z, Math.abs(z) <= 1 ? orcScarRidge : boarHidePelt);
      }
      for (const bz of [-5, 0, 5]) {
        line([[-19, 77, bz], [-23, 81, bz]], agedBone, 1.1);
      }
      // Crossed veteran iron-bossed baldric
      line([[14, 76, 6], [2, 66, 11], [-10, 55, 9]], darkWarLeather, 1.8);
      box(-3, 63, 10, 3, 69, 13, forgedIron);
      box(-1, 65, 12, 1, 67, 14, tarnishedBronze);
      // Battle scar slash across right pectoral
      line([[5, 71, 11], [10, 65, 10], [12, 61, 8]], orcScarRidge, 1.1);
    }

    // High-plateau ridged_brow steppe warpaint ridges across upper shoulder blades
    if (isRidgedBrow || isVeteran) {
      line([[-12, 71, 9], [-6, 69, 11]], steppeWarpaint, 0.9);
      line([[6, 69, 11], [12, 71, 9]], steppeWarpaint, 0.9);
    }
    if (isDrummer) {
      // Slung bronze-rimmed hide war-drum on back with crossed bone mallets
      ellipsoid(0, 62, -13, 8.2, 8.2, 3.6, agedBone);
      ellipsoid(0, 62, -13, 8.8, 8.8, 1.8, tarnishedBronze, 'forged_metal');
      line([[-6, 70, -14], [5, 56, -15]], weatheredTimber, 1.0);
      line([[6, 70, -14], [-5, 56, -15]], weatheredTimber, 1.0);
    }
    if (isHornLookout) {
      // Slung curved bone war-horn across chest baldric
      line([[-13, 72, 8], [-2, 64, 12], [9, 61, 10]], ivoryTusk, 1.8);
      box(7, 59, 9, 12, 64, 13, tarnishedBronze, 'forged_metal');
    }
  });

  // 3. NECK_0 ([0, 77, 3]) - Thick bull-neck bridging hunched shoulders to skull
  part('neck_0', 'torso', [0, 77, 3], [-10, 71, -6], [10, 88, 12], ({ ellipsoid, spine }) => {
    ellipsoid(0, 77, 3, 6.8, 5.6, 6.4, skinShade);
    ellipsoid(0, 82, 5, 6.6, 5.4, 6.2, skinShade);
    spine(
      [
        [0, 76, 2, 6.8, 5.2, 6.6],
        [0, 80, 4, 6.4, 5.0, 6.2],
        [0, 83, 5, 6.2, 4.8, 6.0],
      ],
      skinShade
    );
    ellipsoid(0, 80, -2, 3.2, 3.6, 2.8, orcCallusTone);
    if (isVeteran) {
      ellipsoid(0, 78, 3, 7.4, 2.0, 7.0, darkWarLeather);
    }
  });

  // 4. HEAD ([0, 82, 5]) - Heavy orc cranium, vaulted oral roof, pharynx wall, ridged_brow steppe crest
  part('head', 'neck_0', [0, 82, 5], [-14, 77, -8], [14, 105, 22], ({ set, box, clear, ellipsoid, spine, line }) => {
    // Joint plugs: neck [0,82,5], ears [+-10,92,4]
    ellipsoid(0, 82, 5, 6.4, 5.4, 6.0, skinShade);
    for (const s of [-1, 1]) {
      ellipsoid(s * 10, 92, 4, 4.4, 4.4, 4.4, primarySkin);
    }

    // Solid rear & cheek cranium enclosing jaw condyle (z = -4..10, y = 81..96)
    box(-8, 81, -2, 8, 94, 10, primarySkin);
    ellipsoid(0, 93, 3.5, 9.8, 9.2, 9.8, skinShade);

    // Broad muscular cheeks & heavy zygomatic arches
    for (const s of [-1, 1]) {
      ellipsoid(s * 7.5, 89, 8, 4.4, 4.0, 4.8, primarySkin);
    }

    // Upper muzzle & vaulted oral palate (z = 11..20, lipY = 88)
    for (let z = 11; z <= 20; z += 1) {
      const halfW = z <= 14 ? 7 : z <= 17 ? 6 : 5;
      const topY = z <= 15 ? 95 : 95 - Math.round((z - 15) * 0.7);
      for (let x = -halfW; x <= halfW; x += 1) {
        const span = Math.abs(x) / Math.max(1, halfW - 1);
        const vault = span >= 0.84
          ? 0
          : Math.max(0, Math.round(Math.min(4, (20 - z) * 0.48) * (1 - span * span)));
        const roofY = ORAL_META.lipY + vault;
        for (let y = roofY; y <= topY; y += 1) {
          if (y === roofY) {
            set(x, y, z, vault > 0 ? PALATE_HEX : GUM_HEX);
          } else {
            set(x, y, z, primarySkin);
          }
        }
        // Clean open air below vaulted palate
        clear(x, 78, z, x, roofY - 1, z);
      }
    }

    // Broad upturned orc snout and flaring nostrils
    spine(
      [
        [0, 94, 13, 3.4, 2.4, 3.0],
        [0, 92, 18, 3.2, 2.2, 2.6],
        [0, 91, 20, 2.4, 1.8, 1.8],
      ],
      orcHideBelly
    );
    for (const s of [-1, 1]) {
      set(s * 2, 91, 20, THROAT_HEX);
      set(s * 2, 92, 20, THROAT_HEX);
    }

    // Sealed dark pharynx wall at z = 6..10 covering all 5x5 oral rays
    box(-6, 82, 6, 6, 91, ORAL_META.back, THROAT_HEX);

    // Lateral upper orc canines outside central ray aperture
    for (const s of [-1, 1]) {
      box(s * 4, 86, 14, s * 4, 88, 15, TEETH_HEX);
      box(s * 4, 87, 17, s * 4, 88, 18, TEETH_HEX);
    }

    // Heavy supraorbital brow ridge and deep-set glowing eyes
    for (const s of [-1, 1]) {
      spine(
        [
          [0, 95, 13, 2.8, 2.2, 2.8],
          [s * 5, 96, 13, 3.2, 2.4, 3.0],
          [s * 9, 95, 9, 2.6, 2.2, 2.6],
        ],
        orcCallusTone
      );
      // Mirror-symmetric recessed orc eye sockets at the proven visible orbital coordinates:
      // full 3x2x2 glowing amber eye_cornea blocks (zero competing black pupil voxel under lodStep: 2).
      const ex0 = s < 0 ? -6 : 4;
      const ex1 = s < 0 ? -4 : 6;
      clear(s < 0 ? -7 : 3, 91, 13, s < 0 ? -3 : 7, 94, 17);
      box(s < 0 ? -7 : 3, 91, 12, s < 0 ? -3 : 7, 94, 12, 0x141012);
      box(ex0, 92, 13, ex1, 93, 15, EYE_GLOW_HEX, 'eye_cornea');
      box(s < 0 ? -7 : 3, 94, 13, s < 0 ? -3 : 7, 95, 15, orcCallusTone, 'eyelid_skin');
      box(s < 0 ? -7 : 3, 91, 13, s < 0 ? -3 : 7, 91, 15, orcCallusTone, 'eyelid_skin');
    }

    // Coarse braided orc warrior scalp lock / bristle crest
    spine(
      [
        [0, 101, 4, 2.8, 2.2, 3.4],
        [0, 102, -1, 2.6, 2.4, 3.2],
        [0, 99, -5, 2.2, 2.2, 2.6],
      ],
      darkWarLeather
    );

    // Regional high-plateau ridged_brow: pronounced bony supraorbital brow shelf and steppe war-scar crest
    if (isRidgedBrow) {
      spine(
        [
          [-10, 96, 11, 3.2, 2.8, 3.2],
          [-4, 98, 15, 3.6, 3.0, 3.4],
          [0, 97, 16, 3.8, 3.0, 3.4],
          [4, 98, 15, 3.6, 3.0, 3.4],
          [10, 96, 11, 3.2, 2.8, 3.2],
        ],
        orcCallusTone
      );
      // Bony cranial sagittal ridge and weathered steppe war-scar notches
      spine(
        [
          [0, 99, 13, 2.4, 2.2, 2.8],
          [0, 103, 7, 2.6, 2.6, 3.2],
          [0, 103, 0, 2.4, 2.4, 3.0],
        ],
        agedBone
      );
      line([[-6, 99, 13], [-2, 101, 10]], orcScarRidge, 1.0);
      line([[6, 99, 13], [2, 101, 10]], orcScarRidge, 1.0);
    }

    // Veteran facial battle scar and brow leather-iron warband strap
    if (isVeteran) {
      line([[-7, 98, 12], [-4, 94, 14], [-3, 90, 14]], orcScarRidge, 1.0);
      for (let z = -5; z <= 12; z += 1) {
        for (let x = -10; x <= 10; x += 1) {
          const rad = Math.hypot(x / 10.2, (z - 3.5) / 10.2);
          if (rad >= 0.84 && rad <= 1.06) {
            box(x, 97, z, x, 99, z, darkWarLeather);
          }
        }
      }
      box(-3, 97, 12, 3, 100, 14, forgedIron, 'forged_metal');
      box(-1, 98, 14, 1, 99, 15, tarnishedBronze, 'forged_metal');
      for (const s of [-1, 1]) {
        line([[s * 8, 98, 6], [s * 12, 101, 7], [s * 13, 103, 9]], ivoryTusk, 1.2);
      }
    }
  });

  // 5. JAW ([0, 86, 6]) - Prognathous orc mandible, sculpted U-trough, tongue & upturned tusks
  part('jaw', 'head', [0, 86, 6], [-11, 79, 4], [11, 95, 22], ({ set, box, spine, line }) => {
    // Concealed rear condyle tucked inside head's [-8..8, 81..94, -2..10] cheek mass
    box(-4, 84, 5, 4, 87, 6, GUM_HEX);
    box(-6, 81, 7, 6, 86, 10, primarySkin);
    box(-4, 84, 7, 4, 86, 10, GUM_HEX);

    // Sculpted U-trough lower mandible, alveolar gum shelf & grooved tongue (z = 10..20)
    const flareExtra = isBroadTusks ? 1 : 0;
    for (let z = 10; z <= 20; z += 1) {
      const halfW = Math.max(4, Math.round(7.4 - (z - 10) * 0.24)) + flareExtra;
      const chinBottom = z < 14 ? 80 : 80 + Math.floor((z - 14) * 0.25);
      for (let x = -halfW; x <= halfW; x += 1) {
        const ax = Math.abs(x);
        let topY;
        let topCol;
        if (ax >= halfW - 1 || z >= 19) {
          topY = z >= 19 ? 87 : 86 + (ax === halfW ? 1 : 0);
          topCol = GUM_HEX;
        } else if (z >= 16 && ax >= 2) {
          topY = 86;
          topCol = GUM_HEX;
        } else if (z <= 13) {
          topY = ax === 0 ? 84 : 85;
          topCol = TONGUE_HEX;
        } else if (z <= 16) {
          topY = ax === 0 ? 82 : ax === 1 ? 84 : 83;
          topCol = TONGUE_HEX;
        } else {
          topY = ax === 0 ? 83 : 82;
          topCol = ax === 0 ? TONGUE_HEX : GUM_HEX;
        }
        for (let y = chinBottom; y <= topY; y += 1) {
          set(x, y, z, y >= topY - 1 ? topCol : primarySkin);
        }
      }
    }

    // Heavy prognathous chin shelf
    box(-4 - flareExtra, 80, 18, 4 + flareExtra, 84, 21, orcHideBelly);

    // Lower orc tusks: base upturned tusks vs broad_tusks wide-flared curving ivory tusks
    if (isBroadTusks) {
      for (const s of [-1, 1]) {
        // Broadened lateral mandible flange
        box(s * 6, 81, 14, s * 8, 86, 19, primarySkin);
        // Thick wide-flared curving ivory lower tusks
        spine(
          [
            [s * 5, 85, 18, 2.0, 1.8, 2.0],
            [s * 7.5, 88, 19.5, 1.8, 1.8, 1.8],
            [s * 9.5, 92, 20.5, 1.3, 1.4, 1.3],
            [s * 9.0, 94, 20.5, 0.9, 1.0, 0.9],
          ],
          ivoryTusk
        );
        // Secondary incisor nubs
        box(s * 2, 86, 19, s * 2, 88, 20, TEETH_HEX);
      }
    } else {
      for (const s of [-1, 1]) {
        line([[s * 4, 86, 18], [s * 5, 89, 19], [s * 5, 91, 19]], ivoryTusk, 1.0);
        box(s * 2, 86, 19, s * 2, 88, 19, TEETH_HEX);
      }
    }
  });

  // 6-17. PAIRED EARS, ARMS, FOREARMS, THIGHS, CALVES AND GROUNDED WAR-BOOTS
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    // Pointed thick orc ears
    part(
      `ear_${side}`,
      'head',
      [s * 10, 92, 4],
      [s < 0 ? -19 : 6, 87, -4],
      [s < 0 ? -6 : 19, 98, 8],
      ({ box, ellipsoid, spine }) => {
        ellipsoid(s * 10, 92, 4, 4.0, 4.0, 4.0, primarySkin);
        spine(
          [
            [s * 10, 92, 4, 2.8, 3.0, 2.6],
            [s * 14, 94, 1, 2.4, 2.2, 2.0],
            [s * 17, 96, -2, 1.4, 1.4, 1.2],
          ],
          primarySkin
        );
        if (isVeteran && s > 0) {
          box(13, 90, 1, 14, 92, 3, tarnishedBronze);
        }
      }
    );

    // Massive muscular upper arm with shoulder ball-and-socket plug
    part(
      `arm_${side}_upper`,
      'torso',
      [s * 18, 73, 1],
      [s < 0 ? -28 : 11, 50, -9],
      [s < 0 ? -11 : 28, 81, 10],
      ({ box, ellipsoid, spine }) => {
        ellipsoid(s * 18, 73, 1, 6.0, 6.0, 6.0, primarySkin);
        ellipsoid(s * 21, 56, 2, 5.4, 5.4, 5.4, orcHideShadow);
        spine(
          [
            [s * 18, 73, 1, 5.8, 6.0, 5.8],
            [s * 20, 65, 1.5, 5.2, 5.4, 5.2],
            [s * 21, 56, 2, 5.0, 5.2, 5.0],
          ],
          skinShade
        );
        // Leather bicep strap
        ellipsoid(s * 20, 64, 1.5, 5.6, 2.0, 5.6, darkWarLeather);

        if (isVeteran) {
          if (s < 0) {
            // Scarred boarhide & iron-rimmed shoulder cap
            ellipsoid(-20, 74, 1, 6.6, 5.2, 6.8, boarHidePelt);
            box(-26, 70, -4, -22, 76, 5, forgedIron);
          } else {
            // Right bicep iron arm-ring
            ellipsoid(20, 66, 1.5, 5.9, 2.2, 5.9, forgedIron);
          }
        }
      }
    );

    // Thick muscular orc forearm and heavy clenched fist
    part(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [s * 21, 56, 2],
      [s < 0 ? -29 : 14, 34, -6],
      [s < 0 ? -14 : 29, 62, 13],
      ({ box, ellipsoid, spine }) => {
        ellipsoid(s * 21, 56, 2, 5.4, 5.4, 5.4, orcHideShadow);
        spine(
          [
            [s * 21, 56, 2, 5.2, 5.2, 5.2],
            [s * 22, 47, 4, 4.8, 4.8, 4.8],
            [s * 22, 40, 6, 4.6, 4.4, 4.8],
          ],
          skinShade
        );

        // Forearm wraps vs veteran riveted iron-banded bracers
        if (isVeteran) {
          spine(
            [
              [s * 21.5, 51, 3.2, 5.4, 5.4, 5.4],
              [s * 22, 43, 5.2, 5.2, 5.2, 5.2],
            ],
            darkWarLeather
          );
          box(s * 25, 43, 2, s * 27, 51, 6, forgedIron);
          box(s * 26, 46, 3, s * 27, 48, 5, tarnishedBronze);
        } else {
          ellipsoid(s * 22, 45, 4.5, 5.1, 3.2, 5.1, saddleLeather);
        }

        // Broad clenched orc fist, thumb & knuckles
        ellipsoid(s * 22, 38, 7, 4.4, 3.6, 4.4, orcCallusTone);
        box(s * 19, 36, 9, s * 21, 39, 11, primarySkin);
        for (const fz of [5, 7, 9]) {
          box(s * 21, 34, fz, s * 24, 37, fz + 1, primarySkin);
        }
      }
    );

    // Pillar-like muscular orc thigh
    part(
      `leg_${side}_upper`,
      'pelvis',
      [s * 8, 41, 0],
      [s < 0 ? -17 : 1, 16, -9],
      [s < 0 ? -1 : 17, 48, 10],
      ({ box, ellipsoid, spine }) => {
        ellipsoid(s * 8, 41, 0, 6.2, 6.2, 6.2, darkWarLeather);
        ellipsoid(s * 9, 22, 1, 5.6, 5.6, 5.6, primarySkin);
        spine(
          [
            [s * 8, 41, 0, 6.2, 6.2, 6.2],
            [s * 9, 32, 0.8, 5.8, 5.8, 5.8],
            [s * 9, 22, 1, 5.4, 5.4, 5.4],
          ],
          skinShade
        );
        // Hide breech upper thigh wrap
        spine(
          [
            [s * 8, 40, 0, 6.5, 6.2, 6.5],
            [s * 8.6, 34, 0.5, 6.1, 5.8, 6.1],
          ],
          darkWarLeather
        );
        if (isVeteran) {
          box(s * 7, 20, 5, s * 11, 25, 8, forgedIron);
        }
      },
      darkWarLeather
    );

    // Muscular calf and laced shin-guard (clears y <= 2 so foot_L/R own minY = 0)
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [s * 9, 22, 1],
      [s < 0 ? -17 : 1, 3, -9],
      [s < 0 ? -1 : 17, 29, 9],
      ({ box, clear, ellipsoid, spine }) => {
        ellipsoid(s * 9, 22, 1, 5.6, 5.6, 5.6, primarySkin);
        ellipsoid(s * 9, 6, 0, 5.2, 4.6, 5.2, darkWarLeather);
        spine(
          [
            [s * 9, 22, 1, 5.4, 5.4, 5.4],
            [s * 9, 14, -0.5, 5.0, 5.0, 5.2],
            [s * 9, 6, 0, 5.0, 4.6, 5.0],
          ],
          skinShade
        );
        spine(
          [
            [s * 9, 16, 0, 5.4, 4.4, 5.4],
            [s * 9, 8, 0, 5.4, 4.2, 5.4],
          ],
          isVeteran ? darkWarLeather : saddleLeather
        );
        if (isVeteran) {
          box(s * 7, 8, 3, s * 11, 18, 6, forgedIron);
        }
        clear(s < 0 ? -17 : 1, 0, -9, s < 0 ? -1 : 17, 2, 9);
      }
    );

    // Heavy grounded orc war-boot seated squarely at lattice Y = 0 (minY = 0, footGap = 0)
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [s * 9, 6, 0],
      [s < 0 ? -17 : 1, 0, -7],
      [s < 0 ? -1 : 17, 12, 14],
      ({ box, ellipsoid }) => {
        ellipsoid(s * 9, 6, 0, 5.2, 4.8, 5.2, darkWarLeather);
        // Flat treaded sole strictly at Y = 0..2
        box(s * 9 - 5, 0, -6, s * 9 + 5, 2, 10, darkWarLeather);
        box(s * 9 - 4, 2, -5, s * 9 + 4, 5, 9, saddleLeather);
        // Reinforced toe cap and iron boot-strap
        box(s * 9 - 4, 0, 9, s * 9 + 4, 3, 12, isVeteran ? forgedIron : darkWarLeather);
        box(s * 9 - 5, 3, 2, s * 9 + 5, 5, 5, boarHidePelt);
      },
      darkWarLeather,
      'fur'
    );
  }

  const handle = r.complete();
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  const applyOrcBotw = (joints, t, clip) => {
    const key = String(clip || '').trim().toLowerCase();
    const setClips = new Set(['roast_food', 'warm_fire', 'doze_nod', 'blow_alarm_horn', 'point_taunt', 'rock_toss', 'cower_rain', 'campfire_banter', 'celebrate_beat', 'grab_weapon']);
    if (!setClips.has(key)) return false;
    const byName = Array.isArray(joints) ? Object.fromEntries(joints.map((jj) => [jj.name, jj])) : joints;
    if (!byName?.pelvis) return false;
    for (const jj of Object.values(byName)) {
      if (!jj?.pivotLocal) continue;
      jj.position.x = jj.pivotLocal.x; jj.position.y = jj.pivotLocal.y; jj.position.z = jj.pivotLocal.z;
      jj.rotation.x = 0; jj.rotation.y = 0; jj.rotation.z = 0;
    }
    const setJ = (nm, rx, ry, rz) => { const jn = byName[nm]; if (!jn) return; jn.rotation.x = rx ?? 0; jn.rotation.y = ry ?? 0; jn.rotation.z = rz ?? 0; commitJoint(jn); };
    const s = Math.sin(t * 2.2), c = Math.cos(t * 2.2), s2 = Math.sin(t * 4.4);
    const sm = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
    let pRx = 0, legUp = -0.08, legLo = 0.16;
    if (key === 'roast_food') {
      pRx = 0.08; legUp = -0.24; legLo = 0.4; setJ('torso', 0.15 + 0.03 * s, 0.08 * c, 0); setJ('head', 0.18 + 0.04 * s2, 0.1 * c, 0); setJ('jaw', 0.14 * Math.max(0, s2), 0, 0);
      setJ('arm_R_upper', -0.78 + 0.12 * s, 0.08, 0.12); setJ('arm_R_lower', -0.9 + 0.14 * c, 0, 0); setJ('arm_L_upper', -0.46, 0, -0.12); setJ('arm_L_lower', -0.72, 0, 0);
    } else if (key === 'warm_fire') {
      pRx = 0.06; legUp = -0.26; legLo = 0.46; setJ('torso', 0.14, 0.05 * s, 0.04 * Math.sin(t * 6.5)); setJ('head', 0.1, 0.06 * s, 0);
      setJ('arm_L_upper', -0.82 + 0.06 * s2, 0.1, -0.1); setJ('arm_L_lower', -0.68, 0, 0); setJ('arm_R_upper', -0.82 - 0.06 * s2, -0.1, 0.1); setJ('arm_R_lower', -0.68, 0, 0);
    } else if (key === 'doze_nod') {
      const u = ((t % 3.2) + 3.2) % 3.2 / 3.2, snap = sm((u - 0.7) / 0.1) * (1 - sm((u - 0.88) / 0.12)), dr = (1 - snap) * (0.45 + 0.55 * Math.min(1, u / 0.7));
      pRx = 0.04 * dr; setJ('torso', 0.16 * dr - 0.12 * snap, 0, 0.04 * s * dr); setJ('neck_0', 0.22 * dr - 0.16 * snap, 0, 0); setJ('head', 0.32 * dr - 0.24 * snap, 0, 0.12 * dr);
      setJ('arm_L_upper', 0.14 * dr - 0.36 * snap, 0, -0.1); setJ('arm_R_upper', 0.14 * dr - 0.36 * snap, 0, 0.1);
    } else if (key === 'blow_alarm_horn') {
      const bl = sm(0.5 + 0.5 * Math.sin(t * 2.4)); pRx = -0.05 * bl; setJ('torso', -0.18 * bl, 0.1 * bl, 0); setJ('head', -0.24 * bl, 0, 0); setJ('jaw', 0.38 * bl, 0, 0);
      setJ('arm_R_upper', -1.16 - 0.12 * bl, 0.16, 0.16); setJ('arm_R_lower', -1.1, 0, 0); setJ('arm_L_upper', -0.44 + 0.1 * bl, 0, -0.2); setJ('arm_L_lower', -0.68, 0, 0);
    } else if (key === 'point_taunt') {
      const jab = Math.max(0, Math.sin(t * 4.2)); pRx = 0.05; setJ('torso', 0.12, -0.2 + 0.32 * jab, 0.04 * s); setJ('head', -0.12, 0.18 * s, 0); setJ('jaw', 0.42 * Math.abs(Math.sin(t * 6.0)), 0, 0);
      setJ('arm_R_upper', -1.2 - 0.12 * jab, -0.08, 0.12); setJ('arm_R_lower', -0.16, 0, 0); setJ('arm_L_upper', 0.24 - 0.14 * s, 0, -0.22); setJ('arm_L_lower', -0.8, 0, 0);
    } else if (key === 'rock_toss') {
      const u = ((t % 1.8) + 1.8) % 1.8 / 1.8, sc = sm(u / 0.28) * (1 - sm((u - 0.28) / 0.14)), wn = sm((u - 0.25) / 0.22) * (1 - sm((u - 0.5) / 0.14)), th = sm((u - 0.5) / 0.14) * (1 - sm((u - 0.72) / 0.28));
      pRx = 0.12 * sc - 0.06 * wn + 0.1 * th; legUp = -0.32 * sc - 0.16 * wn - 0.2 * th; legLo = 0.56 * sc + 0.28 * wn + 0.34 * th;
      setJ('torso', 0.16 * sc - 0.16 * wn + 0.16 * th, 0.26 * wn - 0.3 * th, 0); setJ('head', 0.08 * sc - 0.14 * wn + 0.14 * th, -0.12 * wn + 0.14 * th, 0);
      setJ('arm_R_upper', -0.45 * sc - 1.3 * wn - 0.38 * th, 0.18 * wn - 0.18 * th, 0.2 * wn); setJ('arm_R_lower', -0.4 * sc - 1.0 * wn - 0.16 * th, 0, 0); setJ('arm_L_upper', -0.3 * wn + 0.24 * th, 0, -0.18);
    } else if (key === 'cower_rain') {
      pRx = 0.06; legUp = -0.3; legLo = 0.56; setJ('torso', 0.17, 0, 0.05 * Math.sin(t * 10.5)); setJ('head', 0.22, 0, 0.08 * s);
      setJ('arm_L_upper', -1.14, 0.22, -0.16); setJ('arm_L_lower', -1.1, 0, 0); setJ('arm_R_upper', -1.14, -0.22, 0.16); setJ('arm_R_lower', -1.1, 0, 0);
    } else if (key === 'campfire_banter') {
      const tk = Math.sin(t * 3.4); pRx = 0.04; setJ('torso', 0.06 + 0.04 * c, 0.18 * tk, 0.04 * s); setJ('head', 0.08 * s2, 0.2 * c, 0); setJ('jaw', 0.34 * Math.abs(Math.sin(t * 5.8)), 0, 0);
      setJ('arm_L_upper', -0.62 + 0.28 * tk, 0, -0.12); setJ('arm_L_lower', -0.84 + 0.18 * c, 0, 0); setJ('arm_R_upper', -0.62 - 0.28 * tk, 0, 0.12); setJ('arm_R_lower', -0.84 - 0.18 * c, 0, 0);
    } else if (key === 'celebrate_beat') {
      const bt = Math.sin(t * 5.4), hp = 0.5 + 0.5 * Math.sin(t * 10.8); pRx = -0.04; legUp = -0.16 - 0.14 * (1 - hp); legLo = 0.28 + 0.24 * (1 - hp);
      setJ('torso', -0.14, 0.14 * bt, 0.05 * s); setJ('head', -0.18, 0, 0); setJ('jaw', 0.4 * Math.abs(bt), 0, 0);
      setJ('arm_L_upper', -0.92 + 0.32 * bt, 0.12, -0.18); setJ('arm_L_lower', -1.04, 0, 0); setJ('arm_R_upper', -0.92 - 0.32 * bt, -0.12, 0.18); setJ('arm_R_lower', -1.04, 0, 0);
    } else if (key === 'grab_weapon') {
      const u = ((t % 1.6) + 1.6) % 1.6 / 1.6, st = sm(u / 0.38) * (1 - sm((u - 0.38) / 0.24)), ri = sm((u - 0.44) / 0.26);
      pRx = 0.12 * st - 0.04 * ri; legUp = -0.4 * st - 0.14 * ri; legLo = 0.72 * st + 0.24 * ri;
      setJ('torso', 0.17 * st - 0.06 * ri, -0.16 * st + 0.16 * ri, 0); setJ('head', 0.22 * st - 0.1 * ri, 0, 0);
      setJ('arm_R_upper', -0.62 * st - 0.88 * ri, 0, 0.12); setJ('arm_R_lower', -0.34 * st - 0.94 * ri, 0, 0); setJ('arm_L_upper', -0.36 * st - 0.22 * ri, 0, -0.12); setJ('arm_L_lower', -0.5, 0, 0);
    }
    setJ('pelvis', pRx, 0, 0);
    const footX = -(pRx + legUp + legLo);
    for (const sd of ['L', 'R']) { setJ(`leg_${sd}_upper`, legUp, 0, 0); setJ(`leg_${sd}_lower`, legLo, 0, 0); setJ(`foot_${sd}`, footX, 0, 0); }
    const p = byName.pelvis, rt = byName.root;
    if (p && rt) {
      let minY = Infinity;
      const vs = VOXEL_SIZE_METERS;
      const rot = (vx, vy, vz, rx, ry, rz) => {
        const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
        const y1 = vy * cx - vz * sx, z1 = vy * sx + vz * cx, x2 = vx * cy + z1 * sy, z2 = -vx * sy + z1 * cy;
        return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
      };
      const soles = [[-5 * vs, -6 * vs, -5 * vs], [5 * vs, -6 * vs, -5 * vs], [-5 * vs, -6 * vs, 12 * vs], [5 * vs, -6 * vs, 12 * vs]];
      for (const sd of ['L', 'R']) {
        const up = byName[`leg_${sd}_upper`], lo = byName[`leg_${sd}_lower`], ft = byName[`foot_${sd}`];
        if (!up || !lo || !ft) continue;
        for (const pt of soles) {
          let [x, y, z] = rot(pt[0], pt[1], pt[2], ft.rotation.x, ft.rotation.y, ft.rotation.z); x += ft.position.x; y += ft.position.y; z += ft.position.z;
          [x, y, z] = rot(x, y, z, lo.rotation.x, lo.rotation.y, lo.rotation.z); x += lo.position.x; y += lo.position.y; z += lo.position.z;
          [x, y, z] = rot(x, y, z, up.rotation.x, up.rotation.y, up.rotation.z); x += up.position.x; y += up.position.y; z += up.position.z;
          [x, y, z] = rot(x, y, z, p.rotation.x, p.rotation.y, p.rotation.z);
          minY = Math.min(minY, rt.position.y + p.position.y + y);
        }
      }
      if (Number.isFinite(minY)) { p.position.y -= minY; p.object3D?.position.set(p.position.x, p.position.y, p.position.z); }
    }
    return true;
  };
  handle.animate = (t, clip = 'idle', params) => applyOrcBotw(handle.joints, t, clip) || baseAnimate(t, clip, params);
  handle.bindMotion = (group, dna, instanceId) => {
    const driver = baseBindMotion(group, dna, instanceId);
    const bu = driver.update.bind(driver);
    driver.update = (t, clip = 'idle', params) => applyOrcBotw(driver.handle?.joints, t, clip) || bu(t, clip, params);
    return driver;
  };
  handle.object3D.userData.voxelStats = handle.stats;
  handle.object3D.userData.familyLook = look;
  return handle;
}

/* ==========================================================================
 * PURE-DATA DETACHABLE ORC GEAR SCULPTOR (NO DISPLAY STAND, SOCKET-LOCAL)
 * ========================================================================== */

function buildSocketLocalGearMesh(g, anchor, vs, step) {
  const meshGrid = step === 1 ? g : g.downsample(step);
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
  return {
    meshGrid,
    buffers: mesh.buffers,
    bounds: Object.freeze({
      min: Object.freeze(bounds.min),
      max: Object.freeze(bounds.max),
    }),
    stats: Object.freeze({ ...mesh.stats }),
  };
}

export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const vs = 0.016;
  let g = null;
  let anchor = null;
  let socketId = null;

  if (itemId === 'orc_cleaver_axe') {
    socketId = 'hand.R';
    g = grid(18, 66, 30, vs);
    anchor = [9, 16, 12];
    g.box(7, 2, 10, 11, 6, 14, darkIron);
    g.sculptTaperedSpine(
      [
        { x: 9, y: 6, z: 12, rx: 1.9, ry: 1.9, rz: 1.9 },
        { x: 9, y: 28, z: 12, rx: 2.1, ry: 2.1, rz: 2.1 },
        { x: 9, y: 54, z: 12, rx: 2.4, ry: 2.4, rz: 2.4 },
      ],
      { colorFn: weatheredTimber, stepsPerSeg: 26 }
    );
    g.box(7, 12, 10, 11, 22, 14, darkWarLeather);
    // Heavy notched orc cleaver axe-head
    for (let y = 34; y <= 62; y += 1) {
      const flare = Math.round(Math.sin(((y - 34) / 28) * Math.PI) * 8);
      const frontZ = 18 + flare;
      g.box(7, y, 12, 11, y, Math.min(26, frontZ - 2), darkIron);
      g.box(8, y, Math.max(14, frontZ - 2), 10, y, Math.min(28, frontZ), forgedIron);
    }
    g.clearBox(6, 48, 22, 12, 51, 29);
    g.box(7, 45, 7, 11, 51, 11, tarnishedBronze);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], weatheredTimber);
  } else if (itemId === 'orc_war_shield') {
    socketId = 'hand.L';
    g = grid(36, 42, 16, vs);
    anchor = [18, 21, 4];
    g.box(16, 14, 2, 20, 28, 5, darkWarLeather);
    for (let y = 4; y <= 38; y += 1) {
      const hw = Math.round(14 - Math.abs(y - 21) * 0.24);
      for (let x = 18 - hw; x <= 18 + hw; x += 1) {
        const rim = Math.abs(x - 18) >= hw - 2 || y <= 6 || y >= 36;
        g.box(x, y, 5, x, y, rim ? 9 : 8, rim ? forgedIron : weatheredTimber);
      }
    }
    g.ellipsoid(18, 21, 9, 4.2, 4.2, 3.0, darkIron);
    g.box(17, 20, 11, 19, 22, 14, tarnishedBronze);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], weatheredTimber);
  } else if (itemId === 'orc_recurve_bow') {
    socketId = 'hand.L';
    g = grid(16, 68, 28, vs);
    anchor = [8, 34, 18];
    g.sculptTaperedSpine(
      [
        { x: 8, y: 4, z: 10, rx: 1.4, ry: 1.4, rz: 1.4 },
        { x: 8, y: 14, z: 14, rx: 2.0, ry: 2.0, rz: 2.0 },
        { x: 8, y: 34, z: 19, rx: 2.4, ry: 2.4, rz: 2.4 },
        { x: 8, y: 54, z: 14, rx: 2.0, ry: 2.0, rz: 2.0 },
        { x: 8, y: 64, z: 10, rx: 1.4, ry: 1.4, rz: 1.4 },
      ],
      { colorFn: weatheredTimber, stepsPerSeg: 26 }
    );
    g.box(6, 30, 17, 10, 38, 21, darkWarLeather);
    g.box(7, 3, 9, 9, 6, 12, agedBone);
    g.box(7, 62, 9, 9, 65, 12, agedBone);
    strand(g, [[8, 5, 10], [8, 34, 9], [8, 63, 10]], agedBone, 0);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], weatheredTimber);
  } else if (itemId === 'orc_shaman_staff') {
    socketId = 'hand.R';
    g = grid(26, 86, 26, vs);
    anchor = [13, 36, 13];
    g.sculptTaperedSpine(
      [
        { x: 13, y: 2, z: 13, rx: 2.0, ry: 2.0, rz: 2.0 },
        { x: 13, y: 34, z: 13, rx: 2.2, ry: 2.2, rz: 2.2 },
        { x: 12, y: 58, z: 14, rx: 2.4, ry: 2.4, rz: 2.4 },
        { x: 13, y: 70, z: 13, rx: 2.6, ry: 2.6, rz: 2.6 },
      ],
      { colorFn: weatheredTimber, stepsPerSeg: 26 }
    );
    g.box(11, 32, 11, 15, 40, 15, boarHidePelt);
    g.ellipsoid(13, 74, 14, 5.2, 4.8, 5.4, agedBone);
    strand(g, [[8, 76, 13], [3, 81, 11], [2, 84, 14]], ivoryTusk, 1.4);
    strand(g, [[18, 76, 13], [23, 81, 11], [24, 84, 14]], ivoryTusk, 1.4);
    strand(g, [[8, 69, 13], [5, 60, 12]], boarHidePelt, 1.2);
    strand(g, [[18, 69, 13], [21, 60, 12]], boarHidePelt, 1.2);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], weatheredTimber);
  } else {
    throw new RangeError(`Unsupported orc detachable gear itemId: ${String(itemId)}`);
  }

  const built = buildSocketLocalGearMesh(g, anchor, vs, step);
  return Object.freeze({
    itemId,
    socketId,
    lodLevel: step === 1 ? 0 : 1,
    craftTier: MASTER,
    voxelSizeMeters: built.meshGrid.voxelSizeMeters,
    buffers: built.buffers,
    bounds: built.bounds,
    stats: built.stats,
  });
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.5225, y: 0, z: -0.323 }),
  max: Object.freeze({ x: 0.5225, y: 1.995, z: 0.323 }),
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

function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

const SOCKETS = Object.freeze([
  makeSocket('hand.R', 'arm_R_lower', 0.019, -0.342, 0.095),
  makeSocket('hand.L', 'arm_L_lower', -0.019, -0.342, 0.095),
  makeSocket('back.high', 'torso', 0, 0.361, -0.228),
  makeSocket('head', 'head', 0, 0.361, -0.019),
]);

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '丘陵劫掠兽人',
  nameEn: 'Highland Orc Camp Raider',
  lore: '盘踞于丘陵、峡谷与草原营寨的强壮兽人劫掠兵与老兵，肩阔颌厚、獠牙外翻，善以重斧、战盾结阵冲锋并在营寨集结巡哨。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'orc',
    'biped',
    'camp',
    'hills',
    'canyon',
    'grassland',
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
    declaredPrimitives: 17,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['opaque_voxel']),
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
    azimuthDeg: 32,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    eyeProfile,
    intelligenceTier,
    emergentActions,
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    speciesId: 'orc',
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.995,
      shoulderWidth: 0.684,
      chestDepth: 0.433,
      waistWidth: 0.494,
      hipWidth: 0.524,
      armLength: 0.741,
      legLength: 0.779,
      headScale: 1.12,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 48,
    ac: 14,
    speed: 9.0,
    abilities: Object.freeze({ STR: 16, DEX: 12, CON: 16, INT: 9, WIS: 11, CHA: 10 }),
    actions: Object.freeze(['cleaver_axe_hew', 'war_cry_roar', 'brutal_charge']),
    xpReward: 180,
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
        return buildOrcCampRaiderRig(ASSET_ENTRY.id, { look: seededLook });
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
    const handle = buildOrcCampRaiderRig(ASSET_ENTRY.id, ctx);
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
