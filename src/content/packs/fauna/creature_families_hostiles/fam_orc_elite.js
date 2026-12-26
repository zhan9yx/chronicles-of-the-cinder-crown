/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_orc_elite.js
 * Session 5 Priority 2 Hostile Creature Families - Seat 2 (Orc Specialists, Chief and Lord).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the orc warband
 * hierarchy (`orc` / `orc`), covering 20 structural looks:
 * - specialist (`heavy`, `archer`, `shaman`) x forms (`base`, `broad_tusks`) x regional (`null`, `ridged_brow`) = 12
 * - chief x forms (`base`, `broad_tusks`) x regional (`null`, `ridged_brow`) = 4
 * - lord x forms (`base`, `broad_tusks`) x regional (`null`, `ridged_brow`) = 4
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
        -0.12,
        0.2,
        0.18
      ],
      "max": [
        -0.06,
        0.24,
        0.22
      ]
    },
    "center": [
      -0.09,
      0.22,
      0.2
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#e6a83a",
    "eyelidHex": "#344426",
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
        0.08,
        0.2,
        0.18
      ],
      "max": [
        0.14,
        0.24,
        0.22
      ]
    },
    "center": [
      0.11,
      0.22,
      0.2
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#e6a83a",
    "eyelidHex": "#344426",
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


const ASSET_ID = 'cfam_orc_warband_hierarchy';
const VOXEL_SIZE_METERS = 0.02;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'broad_tusks']);
const SPECIALTIES = Object.freeze(['heavy', 'archer', 'shaman']);
const COATS = Object.freeze([null, 'ridged_brow']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'orc',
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
          familyId: 'orc',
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
  familyId: 'orc',
  speciesId: 'orc',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
  botwRoleVariants: Object.freeze([
    'iron_warchief',
    'war_drummer',
    'drummer',
    'siege_breacher',
    'horn_lookout',
    'horn_blower',
  ]),
});

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.40,
  moodTint: Object.freeze([0.96, 0.28, 0.14]),
});
export const intelligenceTier = 'High';
export const emergentActions = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

const ORC_FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const ORC_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_METERS, 3 * VOXEL_SIZE_METERS]),
      ...ORC_FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_METERS, 3 * VOXEL_SIZE_METERS]),
      ...ORC_FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -6 * VOXEL_SIZE_METERS, 0]),
      ...ORC_FIT_FRAME,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 14 * VOXEL_SIZE_METERS, -10 * VOXEL_SIZE_METERS]),
      ...ORC_FIT_FRAME,
    }),
  ]),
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.22, 0.18, 0.04]),
      max: Object.freeze([0.02, 0.34, 0.24]),
    }),
    center: Object.freeze([-0.09, 0.22, 0.18]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xf44620,
    eyelidHex: 0x344426,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, 0.18, 0.04]),
      max: Object.freeze([0.24, 0.34, 0.24]),
    }),
    center: Object.freeze([0.11, 0.22, 0.18]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'Round',
    irisHex: 0xf44620,
    eyelidHex: 0x344426,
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
  idle: 'guard',
  strideHz: 1.18,
  sway: 0.058,
  lateral: 0.02,
  counter: 0.095,
  crestLag: 0.2,
  breathHz: 0.44,
  breath: 0.009,
  curiosity: 0.12,
  windup: 0.48,
  strike: 0.21,
  recovery: 0.52,
});

/* ==========================================================================
 * DIRECTIONAL MICRO-VOXEL SURFACE PALETTES AND ORAL TISSUE CONSTANTS
 * ========================================================================== */

const orcSkinBase = paint('scale', 0x4b6435);
const orcSkinDark = paint('scale', 0x334724);
const orcSkinBelly = paint('plaster', 0x677c48);
const orcSkinSteppe = paint('scale', 0x58623a);
const orcSkinWarlord = paint('scale', 0x3d512b);
const orcScarTint = paint('plaster', 0x8e6357);

const boarHidePelt = paint('fur', 0x593d28);
const peltCowlWolf = paint('fur', 0x6d665c);
const darkLeather = paint('timber', 0x3a2618);
const warmLeather = paint('timber', 0x634328);
const woodShaft = paint('timber', 0x563a24);
const warClothCrimson = paint('silk', 0x7a2620);
const steppeChalk = paint('plaster', 0xa89c86);

const forgedIron = paint('metal', 0x495058);
const cinderIron = paint('metal', 0x343940);
const warBronze = paint('metal', 0x9b7236);
const ivoryTusk = paint('plaster', 0xe6d8bc);
const agedBone = paint('plaster', 0xd7cab0);
const featherTotem = paint('feather', 0x873828);
const braidHair = paint('fur', 0x221c18);

const THROAT_HEX = 0x311824;
const PALATE_HEX = 0x843241;
const GUM_HEX = 0x5c202e;
const TONGUE_HEX = 0xd65e6b;
const TEETH_HEX = 0xf2dfb2;
const EYE_EMISSIVE_HEX = 0xff9d24;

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

const ORC_ELITE_ALIASES = Object.freeze({
  iron_warchief: { rank: 'lord', specialty: null },
  war_drummer: { rank: 'chief', specialty: null },
  drummer: { rank: 'chief', specialty: null },
  siege_breacher: { rank: 'specialist', specialty: 'heavy' },
  horn_lookout: { rank: 'specialist', specialty: 'archer' },
  horn_blower: { rank: 'specialist', specialty: 'archer' },
  lookout: { rank: 'specialist', specialty: 'archer' },
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rawSpec = typeof raw.specialty === 'string' ? raw.specialty.trim().toLowerCase() : '';
  const alias = ORC_ELITE_ALIASES[rawSpec] ?? null;
  const rank = alias ? alias.rank : (RANKS.includes(raw.rank) ? raw.rank : 'chief');
  const specialty = alias ? alias.specialty : (rank === 'specialist' && SPECIALTIES.includes(rawSpec) ? rawSpec : null);
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'ridged_brow' ? 'ridged_brow' : null;
  return { familyId: 'orc', rank, specialty, form, regional, roleTag: alias ? rawSpec : null };
}

/* ==========================================================================
 * BOUNDED BONE LATTICE SCULPTING HELPER AND CONNECTIVITY SEALER
 * ========================================================================== */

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

function createWorldPartBuilder(rigInstance, defaultCore) {
  rigInstance.bone('root', null, [0, 0, 0]);
  return function buildBone(name, parent, pivot, lo, hi, drawFn, coreColor = defaultCore, defaultMat = 'skin_living') {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    rigInstance.bone(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const api = {
        g,
        set(x, y, z, col, mat = defaultMat) {
          const c = typeof col === 'function' ? col(x, y, z) : col;
          if (c != null) g.set(x - ox, y - oy, z - oz, c, mat ?? defaultMat);
        },
        clear(x, y, z) {
          g.clear(x - ox, y - oy, z - oz);
        },
        box(x0, y0, z0, x1, y1, z1, col, mat = defaultMat) {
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
        },
        clearBox(x0, y0, z0, x1, y1, z1) {
          const ax0 = Math.min(x0, x1);
          const ax1 = Math.max(x0, x1);
          const ay0 = Math.min(y0, y1);
          const ay1 = Math.max(y0, y1);
          const az0 = Math.min(z0, z1);
          const az1 = Math.max(z0, z1);
          g.clearBox(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz);
        },
        lobe(cx, cy, cz, rx, ry, rz, col, mat = defaultMat) {
          const fn = typeof col === 'function'
            ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
            : col;
          g.ellipsoid(cx - ox, cy - oy, cz - oz, rx, ry, rz, fn, mat ?? defaultMat);
        },
        spine(nodes, col, mat = defaultMat, stepsPerSeg = 26) {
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
              color: typeof col === 'number' ? col : 0x4b6435,
              colorFn: fn,
            }
          );
        },
        line(pts, col, r = 0, mat = defaultMat) {
          const localPts = pts.map(([x, y, z]) => [x - ox, y - oy, z - oz]);
          const fn = typeof col === 'function'
            ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
            : col;
          strand(g, localPts, fn, r, mat ?? defaultMat);
        },
      };
      drawFn(api);
      sealBoneConnected(g, anchor[0], anchor[1], anchor[2], coreColor, defaultMat);
    });
  };
}

function solveOrcElitePose(node, t, clip) {
  const r = node.rotation;
  const key = node.name;
  if (key === 'arm_L_upper' || key === 'arm_R_upper') {
    r.x = -r.x * 0.82 - 0.1;
    r.z = node.side * (0.14 + 0.03 * Math.sin(2 * t + node.side));
    if (clip === 'roar') {
      r.x = -0.86 + 0.14 * Math.sin(5.5 * t);
      r.z = node.side * 0.38;
    } else if (clip === 'attack' || clip === 'attack_charge') {
      if (node.side > 0) {
        r.x -= 0.56 * Math.pow((1 - Math.cos(3.6 * t)) * 0.5, 2);
        r.y -= 0.16;
      } else {
        r.x -= 0.24;
        r.z = -0.22;
      }
    }
  } else if (key === 'arm_L_lower' || key === 'arm_R_lower') {
    const swing = Math.sin(t * 3.8 + (node.side < 0 ? 0 : Math.PI));
    const travel = clip === 'run' ? 0.38 : clip === 'walk' ? 0.22 : 0.05;
    r.x = -0.34 - Math.max(0, swing) * travel;
    if (clip === 'roar') r.x = -0.58;
    if ((clip === 'attack' || clip === 'attack_charge') && node.side > 0) r.x = -0.46;
  } else if (key === 'foot_L' || key === 'foot_R') {
    if (clip === 'walk' || clip === 'run') {
      r.x = -0.12 * Math.sin(t * 3.8 + node.phase);
    }
  }
}

/* ==========================================================================
 * BIPED ORC WARBAND HIERARCHY RIG BUILDER (18 NODES / 17 MESH BONES)
 * ========================================================================== */

function buildOrcEliteRig(id, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const { rank, specialty, form, regional } = look;
  const isBroadTusks = form === 'broad_tusks';
  const isRidgedBrow = regional === 'ridged_brow';
  const isHeavy = specialty === 'heavy';
  const isArcher = specialty === 'archer';
  const isShaman = specialty === 'shaman';
  const isChief = rank === 'chief';
  const isLord = rank === 'lord';
  const isDrummer = look.roleTag === 'war_drummer' || look.roleTag === 'drummer';
  const isHornLookout = look.roleTag === 'horn_lookout' || look.roleTag === 'horn_blower' || look.roleTag === 'lookout';

  const primarySkin = isRidgedBrow ? orcSkinSteppe : isLord ? orcSkinWarlord : orcSkinBase;
  const skinShade = (x, y, z) => {
    if (z >= 6 && Math.abs(x) <= 7) return orcSkinBelly(x, y, z);
    if (z <= -6 || (y + Math.abs(x)) % 9 === 0) return orcSkinDark(x, y, z);
    return primarySkin(x, y, z);
  };

  // Max draw calls across all 20 looks + BotW variants: <= 24.
  const r = rig(id, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    motionFit: ctx.motionFit ?? ORC_MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    solve: solveOrcElitePose,
  });

  const part = createWorldPartBuilder(r, primarySkin);

  // 1. PELVIS ([0, 43, 0]) - Heavy hip girdle, rank tassets, shaman fetishes, archer pouch
  part('pelvis', 'root', [0, 43, 0], [-20, 28, -14], [20, 57, 15], (b) => {
    b.lobe(0, 52, 0, 8.4, 6.0, 7.4, skinShade);
    for (const s of [-1, 1]) {
      b.lobe(s * 8, 41, 0, 6.2, 6.2, 6.2, darkLeather);
    }

    const hipScale = isArcher ? 0.92 : isLord ? 1.08 : 1.0;
    b.spine(
      [
        [0, 39, 0, 12.0 * hipScale, 5.4, 8.4 * hipScale],
        [0, 45, 0, 13.0 * hipScale, 5.8, 9.2 * hipScale],
        [0, 51, 0, 11.4 * hipScale, 5.4, 8.2 * hipScale],
      ],
      darkLeather
    );

    // Wide war-belt
    b.lobe(0, 47, 0, 13.8 * hipScale, 3.2, 10.0 * hipScale, warmLeather);
    const tabardCol = isLord || isChief ? warClothCrimson : isShaman ? boarHidePelt : darkLeather;
    b.box(-6, 31, 8, 6, 45, 10, tabardCol);
    b.box(-4, 29, 9, 4, 32, 11, warBronze, 'forged_metal');

    if (isHeavy) {
      b.box(-7, 32, 9, 7, 46, 12, cinderIron, 'forged_metal');
      for (const s of [-1, 1]) {
        b.box(s < 0 ? -17 : 12, 34, -7, s < 0 ? -12 : 17, 46, 7, forgedIron, 'forged_metal');
      }
    } else if (isArcher) {
      b.box(11, 39, -4, 16, 47, 5, warmLeather);
      b.box(12, 47, -2, 15, 49, 3, agedBone);
      b.box(-14, 41, -3, -11, 46, 4, darkLeather);
    } else if (isShaman) {
      for (const sx of [-12, -8, 8, 12]) {
        b.line([[sx, 46, 7], [sx, 33, 8]], agedBone, 1.3);
      }
      b.lobe(-13, 43, 0, 3.0, 3.4, 3.0, agedBone);
      b.lobe(13, 43, 0, 3.0, 3.4, 3.0, agedBone);
    } else if (isChief) {
      b.lobe(0, 47, 11, 3.6, 3.4, 2.8, agedBone);
      b.line([[-3, 48, 12], [-7, 51, 13]], ivoryTusk, 1.2);
      b.line([[3, 48, 12], [7, 51, 13]], ivoryTusk, 1.2);
      for (const s of [-1, 1]) {
        b.box(s < 0 ? -16 : 12, 35, -6, s < 0 ? -12 : 16, 46, 6, warmLeather);
        b.box(s < 0 ? -17 : 15, 38, -3, s < 0 ? -15 : 17, 43, 3, warBronze, 'forged_metal');
      }
    } else if (isLord) {
      b.box(-4, 44, 10, 4, 50, 14, warBronze, 'forged_metal');
      b.box(-2, 45, 13, 2, 49, 15, cinderIron, 'forged_metal');
      for (const s of [-1, 1]) {
        const xIn = s < 0 ? -18 : 12;
        const xOut = s < 0 ? -12 : 18;
        b.box(xIn, 39, -7, xOut, 47, 8, cinderIron, 'forged_metal');
        b.box(xIn - (s < 0 ? 1 : 0), 33, -6, xOut + (s > 0 ? 1 : 0), 39, 7, forgedIron, 'forged_metal');
        b.box(xIn, 29, -5, xOut, 33, 6, warBronze, 'forged_metal');
      }
      b.box(-9, 32, -12, 9, 46, -9, forgedIron, 'forged_metal');
    }
  }, darkLeather, 'fur');

  // 2. TORSO ([0, 52, 0]) - Broad barrel chest, heavy trapezius shelf & BotW war-banner / drum / totem rack
  part('torso', 'pelvis', [0, 52, 0], [-28, 42, -20], [28, 98, 17], (b) => {
    b.lobe(0, 52, 0, 8.4, 6.0, 7.4, skinShade);
    b.lobe(0, 77, 3, 7.0, 5.6, 6.6, skinShade);
    for (const s of [-1, 1]) {
      b.lobe(s * 18, 73, 1, 6.4, 6.4, 6.4, primarySkin);
    }

    const chestScale = isArcher ? 0.91 : isLord ? 1.07 : isChief ? 1.04 : 1.0;
    b.spine(
      [
        [0, 52, 0, 11.4 * chestScale, 5.8, 8.4 * chestScale],
        [0, 59, 0.8, 13.8 * chestScale, 6.8, 10.0 * chestScale],
        [0, 67, 1.2, 16.6 * chestScale, 7.6, 11.4 * chestScale],
        [0, 73, 0.4, 17.4 * chestScale, 7.0, 11.0 * chestScale],
        [0, 77, 2.0, 10.0, 5.2, 8.0],
      ],
      skinShade
    );

    // Heavy trapezius shoulder shelf
    b.spine(
      [
        [-14, 74, -2, 6.0, 5.4, 6.4],
        [0, 78, -5, 9.2 * chestScale, 6.0, 7.4],
        [14, 74, -2, 6.0, 5.4, 6.4],
      ],
      orcSkinDark
    );
    b.lobe(0, 66, 6, 9.4 * chestScale, 6.4, 5.4, orcSkinBelly);

    if (isHeavy) {
      // Thick riveted iron-and-boarhide chest armor, neck gorget & heavy shoulder bolster
      b.lobe(0, 66, 2, 17.6, 10.0, 12.6, forgedIron, 'forged_metal');
      b.box(-12, 56, 9, 12, 74, 14, cinderIron, 'forged_metal');
      b.box(-11, 57, -14, 11, 74, -10, cinderIron, 'forged_metal');
      b.box(-10, 73, -9, 10, 79, 11, forgedIron, 'forged_metal');
      b.clearBox(-5, 75, -3, 5, 80, 7);
      b.lobe(0, 77, 3, 6.6, 5.4, 6.2, skinShade);
      for (const sx of [-9, 0, 9]) {
        b.box(sx - 1, 61, 14, sx + 1, 63, 15, warBronze, 'forged_metal');
        b.box(sx - 1, 70, 14, sx + 1, 72, 15, warBronze, 'forged_metal');
      }
      // Boarhide padding under shoulder rim
      b.spine(
        [
          [-21, 75, 0, 4.8, 4.4, 7.6],
          [0, 79, -5, 7.4, 4.6, 7.6],
          [21, 75, 0, 4.8, 4.4, 7.6],
        ],
        boarHidePelt
      );
    } else if (isArcher) {
      // Leaner scout leather harness & dorsal arrow quiver packed with fletched arrows
      b.box(-12, 56, -10, 12, 73, 10, warmLeather);
      b.line([[-13, 75, 8], [11, 56, 10]], darkLeather, 1.8);
      b.line([[13, 75, 8], [-11, 56, 10]], darkLeather, 1.8);
      b.spine(
        [
          [-4, 56, -11, 3.6, 3.0, 3.2],
          [5, 69, -13, 4.0, 3.2, 3.4],
          [10, 79, -14, 4.2, 3.2, 3.6],
        ],
        darkLeather
      );
      b.line([[8, 77, -14], [11, 85, -16]], woodShaft, 1.0);
      b.line([[11, 77, -13], [14, 86, -14]], woodShaft, 1.0);
      b.line([[12, 76, -15], [15, 84, -17]], featherTotem, 1.1);
      if (isHornLookout) {
        b.line([[-13, 72, 9], [-2, 64, 13], [9, 61, 11]], ivoryTusk, 1.8);
        b.box(7, 59, 10, 12, 64, 14, warBronze, 'forged_metal');
      }
    } else if (isShaman) {
      b.spine(
        [
          [-20, 74, -2, 5.2, 4.6, 8.0],
          [0, 79, -4, 8.6, 5.4, 9.0],
          [20, 74, -2, 5.2, 4.6, 8.0],
        ],
        peltCowlWolf
      );
      b.line([[-11, 75, 9], [-5, 68, 12], [0, 66, 13], [5, 68, 12], [11, 75, 9]], darkLeather, 1.2);
      for (const [bx, by] of [[-7, 69], [-3, 66], [0, 65], [3, 66], [7, 69]]) {
        b.line([[bx, by, 13], [bx, by - 5, 13]], agedBone, 1.1);
      }
      // Towering shaman totem pole frame with hanging skull charms & ember beads
      b.line([[0, 60, -12], [0, 92, -16]], woodShaft, 1.6);
      b.line([[-12, 85, -15], [12, 85, -15]], agedBone, 1.4);
      b.lobe(0, 88, -14, 3.2, 3.2, 3.0, agedBone);
      b.line([[-10, 84, -15], [-12, 70, -17]], featherTotem, 1.3);
      b.line([[10, 84, -15], [12, 70, -17]], featherTotem, 1.3);
      b.box(-11, 67, -18, -9, 71, -15, 0x72f058);
      b.box(9, 67, -18, 11, 71, -15, 0x72f058);
    } else if (isChief) {
      // Towering war-leader / war-drummer: horned mantle, bronze chest harness, slung war-drum & compact pennant
      b.box(-13, 57, -11, 13, 74, 11, darkLeather);
      b.box(-9, 60, 10, 9, 72, 13, warBronze, 'forged_metal');
      b.box(-10, 64, 12, 10, 67, 14, cinderIron, 'forged_metal');
      b.lobe(0, 66, 14, 3.0, 2.8, 2.2, agedBone);
      b.spine(
        [
          [-22, 76, -1, 5.6, 4.8, 8.2],
          [0, 80, -4, 8.6, 5.2, 8.8],
          [22, 76, -1, 5.6, 4.8, 8.2],
        ],
        boarHidePelt
      );
      for (const s of [-1, 1]) {
        b.spine(
          [
            [s * 18, 78, -1, 2.8, 2.8, 2.8],
            [s * 23, 82, -2, 2.0, 2.0, 2.0],
            [s * 25, 87, 0, 1.2, 1.2, 1.2],
          ],
          ivoryTusk
        );
      }
      // Slung bronze-rimmed hide war-drum on back + twin crossed bone mallets (especially rich on war_drummer)
      b.lobe(0, 62, -13, isDrummer ? 9.4 : 7.8, isDrummer ? 9.4 : 7.8, 3.8, agedBone);
      b.lobe(0, 62, -13, isDrummer ? 10.0 : 8.4, isDrummer ? 10.0 : 8.4, 1.8, warBronze, 'forged_metal');
      b.line([[-7, 71, -15], [7, 54, -15]], woodShaft, 1.1);
      b.line([[7, 71, -15], [-7, 54, -15]], woodShaft, 1.1);
      // Compact shoulder pennant (stays <= chief crown height!)
      b.line([[-11, 72, -8], [-14, 92, -13]], cinderIron, 1.1, 'forged_metal');
      b.box(-22, 74, -14, -14, 90, -12, (x, y, z) => {
        if (y <= 76 && Math.abs(x + 18) <= 1) return null;
        const colFn = y >= 88 || x === -14 || x === -22 ? warBronze : warClothCrimson;
        return typeof colFn === 'function' ? colFn(x, y, z) : colFn;
      }, 'fabric');
      b.line([[-12, 74, 10], [10, 58, 11]], agedBone, 1.3);
    } else if (isLord) {
      // Iron-Warchief: layered banded breastplate, skull-and-tusk medallion (zero flat square!), twin forked war-banners
      b.lobe(0, 67, 2, 18.4, 10.6, 13.0, cinderIron, 'forged_metal');
      b.box(-12, 58, 11, 12, 74, 14, forgedIron, 'forged_metal');
      for (const ry of [60, 65, 70]) {
        b.box(-11, ry, 14, 11, ry + 1, 15, warBronze, 'forged_metal');
      }
      // Carved skull & tusk medallion over sternum
      b.lobe(0, 67, 15, 3.8, 3.6, 2.4, agedBone);
      b.line([[-3, 66, 15], [-7, 70, 16]], ivoryTusk, 1.3);
      b.line([[3, 66, 15], [7, 70, 16]], ivoryTusk, 1.3);
      b.spine(
        [
          [-23, 76, -1, 5.8, 4.8, 8.6],
          [0, 81, -3, 9.2, 5.4, 9.4],
          [23, 76, -1, 5.8, 4.8, 8.6],
        ],
        cinderIron,
        'forged_metal'
      );
      b.spine(
        [
          [-24, 72, -1, 4.8, 3.2, 7.6],
          [0, 77, -4, 7.6, 3.8, 8.4],
          [24, 72, -1, 4.8, 3.2, 7.6],
        ],
        warBronze,
        'forged_metal'
      );
      for (const s of [-1, 1]) {
        b.line([[s * 19, 79, -1], [s * 25, 86, -2]], ivoryTusk, 1.5);
        b.line([[s * 15, 80, -3], [s * 18, 86, -5]], forgedIron, 1.4, 'forged_metal');
        // Twin towering shoulder war-banner poles with tusk finials
        b.line([[s * 11, 66, -11], [s * 14, 95, -16]], cinderIron, 1.3, 'forged_metal');
        b.lobe(s * 14, 95, -16, 2.2, 2.4, 2.2, agedBone);
      }
      // Sculpted billowing forked crimson war-banner cloth between twin poles
      for (let x = -12; x <= 12; x += 1) {
        const billow = Math.round(Math.sin((x + 12) * 0.38) * 1.4);
        const drop = 44 + Math.abs(x % 4) + (Math.abs(x) <= 3 ? 6 : 0);
        for (let y = drop; y <= 90; y += 1) {
          const zW = -15 + (y < 60 ? billow - 1 : 0);
          const col = Math.abs(x) >= 11 || y <= drop + 1 ? warBronze
            : Math.abs(x) <= 3 && y >= 68 && y <= 78 && (x === 0 || y === 73) ? steppeChalk
            : y % 6 === 0 ? 0x541814 : warClothCrimson;
          b.set(x, y, zW, col, 'fabric');
        }
      }
    }

    if (isRidgedBrow || isLord || isChief) {
      b.line([[-13, 70, 11], [-7, 68, 13]], steppeChalk, 1.0);
      b.line([[7, 68, 13], [13, 70, 11]], steppeChalk, 1.0);
    }
  });

  // 3. NECK_0 ([0, 77, 3]) - Bull-neck bridge
  part('neck_0', 'torso', [0, 77, 3], [-10, 71, -6], [10, 88, 12], (b) => {
    b.lobe(0, 77, 3, 6.8, 5.6, 6.4, skinShade);
    b.lobe(0, 82, 5, 6.6, 5.4, 6.2, skinShade);
    b.spine(
      [
        [0, 76, 2, 6.8, 5.2, 6.6],
        [0, 80, 4, 6.4, 5.0, 6.2],
        [0, 83, 5, 6.2, 4.8, 6.0],
      ],
      skinShade
    );
    const torcCol = isLord || isChief ? warBronze : isShaman ? agedBone : darkLeather;
    b.lobe(0, 79, 3, 7.6, 2.0, 7.2, torcCol);
  });

  // 4. HEAD ([0, 82, 5]) - Heavy cranium, vaulted oral roof, pharynx wall, ridged_brow & rank headgear
  part('head', 'neck_0', [0, 82, 5], [-16, 77, -12], [16, 111, 22], (b) => {
    b.lobe(0, 82, 5, 6.4, 5.4, 6.0, skinShade);
    for (const s of [-1, 1]) {
      b.lobe(s * 10, 92, 4, 4.4, 4.4, 4.4, primarySkin);
    }

    // Rear & cheek cranium enclosing jaw condyle (z = -2..10)
    b.box(-8, 81, -2, 8, 94, 10, primarySkin);
    b.lobe(0, 93, 3.5, 9.8, 9.2, 9.8, skinShade);
    for (const s of [-1, 1]) {
      b.lobe(s * 7.5, 89, 8, 4.4, 4.0, 4.8, primarySkin);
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
            b.set(x, y, z, vault > 0 ? PALATE_HEX : GUM_HEX);
          } else {
            b.set(x, y, z, primarySkin);
          }
        }
        b.clearBox(x, 78, z, x, roofY - 1, z);
      }
    }

    // Broad orc snout & nostrils
    b.spine(
      [
        [0, 94, 13, 3.4, 2.4, 3.0],
        [0, 92, 18, 3.2, 2.2, 2.6],
        [0, 91, 20, 2.4, 1.8, 1.8],
      ],
      orcSkinBelly
    );
    for (const s of [-1, 1]) {
      b.set(s * 2, 91, 20, THROAT_HEX);
      b.set(s * 2, 92, 20, THROAT_HEX);
    }

    // Sealed dark pharynx wall at z = 6..10 covering all 5x5 oral rays
    b.box(-6, 82, 6, 6, 91, ORAL_META.back, THROAT_HEX);

    // Lateral upper orc canines outside central aperture
    for (const s of [-1, 1]) {
      b.box(s * 4, 86, 14, s * 4, 88, 15, TEETH_HEX);
      b.box(s * 4, 87, 17, s * 4, 88, 18, TEETH_HEX);
    }

    // Supraorbital brow & glowing amber warrior eyes (carve orbital recess matching fam_orc_base, clearly legible in FRONT +Z)
    for (const s of [-1, 1]) {
      const xLo = s < 0 ? -7 : 3;
      const xHi = s < 0 ? -3 : 7;
      const exLo = s < 0 ? -6 : 4;
      const exHi = s < 0 ? -4 : 6;
      b.spine(
        [
          [0, 96, 13, 2.6, 1.9, 2.4],
          [s * 5, 97, 13, 3.0, 1.9, 2.4],
          [s * 9, 96, 9, 2.4, 1.9, 2.4],
        ],
        orcSkinDark,
        'eyelid_skin'
      );
      // Option B recessed orc elite eye socket: unobstructed front recess, dark backing, luminous amber iris + pupil + glint
      b.clearBox(xLo, 91, 14, xHi, 94, 18);
      b.box(xLo, 91, 13, xHi, 94, 13, 0x141012);
      b.box(exLo, 92, 14, exHi, 93, 15, EYE_EMISSIVE_HEX, 'eye_cornea');
      b.set(s * 5, 92, 15, 0x1a120d, 'eye_cornea');
      b.set(s * 4, 93, 15, 0xfff4c2, 'eye_cornea');
      b.box(xLo, 94, 14, xHi, 94, 15, orcSkinDark, 'eyelid_skin');
      b.box(xLo, 91, 14, xHi, 91, 15, orcSkinDark, 'eyelid_skin');
    }

    // Regional high-plateau ridged_brow bony supraorbital shelf & steppe war-scar crest
    if (isRidgedBrow) {
      b.spine(
        [
          [-10, 96, 11, 3.2, 2.8, 3.2],
          [-4, 98, 15, 3.6, 3.0, 3.4],
          [0, 97, 16, 3.8, 3.0, 3.4],
          [4, 98, 15, 3.6, 3.0, 3.4],
          [10, 96, 11, 3.2, 2.8, 3.2],
        ],
        orcSkinDark
      );
      b.spine(
        [
          [0, 99, 13, 2.4, 2.2, 2.8],
          [0, 103, 7, 2.6, 2.6, 3.2],
          [0, 103, 0, 2.4, 2.4, 3.0],
        ],
        agedBone
      );
      b.line([[-6, 99, 13], [-2, 101, 10]], orcScarTint, 1.0);
      b.line([[6, 99, 13], [2, 101, 10]], orcScarTint, 1.0);
    }

    // Distinct 3D Structural Headgear by Rank & Specialty
    if (isHeavy) {
      // Riveted iron kettle-helm with nasal bar & cheek plates
      b.lobe(0, 99, 3, 10.8, 6.8, 10.8, forgedIron, 'forged_metal');
      b.lobe(0, 96, 4, 12.0, 1.8, 11.8, cinderIron, 'forged_metal');
      b.box(-1, 91, 13, 1, 97, 15, cinderIron, 'forged_metal');
      b.line([[0, 104, -3], [0, 106, 8]], warBronze, 1.4, 'forged_metal');
      for (const s of [-1, 1]) {
        b.box(s < 0 ? -11 : 9, 87, 1, s < 0 ? -9 : 11, 95, 8, forgedIron, 'forged_metal');
      }
    } else if (isArcher) {
      // Stitched scout leather cap with swept brow visor
      b.lobe(0, 98, 2, 10.2, 6.2, 10.4, warmLeather);
      b.spine(
        [
          [-8, 97, 10, 2.2, 1.6, 2.4],
          [0, 98, 15, 3.2, 1.6, 3.0],
          [8, 97, 10, 2.2, 1.6, 2.4],
        ],
        darkLeather
      );
    } else if (isShaman) {
      // Weathered wolf-pelt cowl hood + bone trophy horns & feather plume
      b.lobe(0, 99, 2, 11.0, 7.0, 11.2, peltCowlWolf);
      b.box(-11, 86, -6, 11, 99, 3, peltCowlWolf);
      b.lobe(0, 101, 7, 6.8, 3.6, 6.2, agedBone);
      for (const s of [-1, 1]) {
        b.spine(
          [
            [s * 7, 101, 5, 2.4],
            [s * 12, 104, 3, 1.8],
            [s * 14, 108, 6, 1.1],
          ],
          ivoryTusk
        );
      }
      b.line([[0, 103, -2], [0, 109, -7]], featherTotem, 1.6);
    } else if (isChief) {
      // Bronze-iron war-leader brow circlet & swept warrior top-braid
      b.lobe(0, 98, 4, 10.6, 2.4, 10.4, warBronze, 'forged_metal');
      b.box(-3, 98, 13, 3, 102, 15, cinderIron, 'forged_metal');
      b.spine(
        [
          [0, 102, 4, 3.4, 3.0, 3.4],
          [0, 106, 0, 2.8, 2.8, 2.8],
          [0, 104, -7, 2.2, 2.2, 2.2],
        ],
        braidHair
      );
      b.lobe(0, 104, 2, 3.2, 1.4, 3.2, warBronze, 'forged_metal');
    } else if (isLord) {
      // Massive warlord horned iron-and-bronze war-crown + glowing brow ember + sweeping mammoth tusks + topknot
      b.lobe(0, 98, 4, 11.0, 2.8, 10.8, cinderIron, 'forged_metal');
      b.lobe(0, 100, 4, 10.4, 2.0, 10.2, warBronze, 'forged_metal');
      b.line([[0, 100, 13], [0, 107, 15]], cinderIron, 1.4, 'forged_metal');
      b.line([[-6, 100, 11], [-9, 105, 12]], warBronze, 1.3, 'forged_metal');
      b.line([[6, 100, 11], [9, 105, 12]], warBronze, 1.3, 'forged_metal');
      for (const s of [-1, 1]) {
        b.spine([[s * 8, 99, 5, 2.2], [s * 12, 104, 7, 1.7], [s * 14, 109, 10, 1.1]], ivoryTusk);
        b.line([[s * 7, 91, 14], [s * 4, 88, 17]], steppeChalk, 0.9);
      }
      b.box(-1, 98, 14, 1, 101, 15, 0xff5a22);
      b.spine(
        [
          [0, 102, 4, 3.6, 3.2, 3.6],
          [0, 109, 2, 2.8, 2.8, 2.8],
          [0, 107, -4, 2.4, 2.4, 2.4],
          [0, 101, -9, 2.0, 2.0, 2.0],
        ],
        braidHair
      );
      b.lobe(0, 105, 3, 3.4, 1.6, 3.4, warBronze, 'forged_metal');
      b.lobe(0, 108, 0, 3.0, 1.4, 3.0, warBronze, 'forged_metal');
    }
  });

  // 5. JAW ([0, 86, 6]) - Prognathous orc mandible, U-trough, grooved tongue & base/broad_tusks
  part('jaw', 'head', [0, 86, 6], [-11, 79, 4], [11, 95, 22], (b) => {
    // Concealed rear condyle inside head's cheek mass
    b.box(-4, 84, 5, 4, 87, 6, GUM_HEX);
    b.box(-6, 81, 7, 6, 86, 10, primarySkin);
    b.box(-4, 84, 7, 4, 86, 10, GUM_HEX);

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
          b.set(x, y, z, y >= topY - 1 ? topCol : primarySkin);
        }
      }
    }

    b.box(-4 - flareExtra, 80, 18, 4 + flareExtra, 84, 21, orcSkinBelly);

    if (isBroadTusks) {
      for (const s of [-1, 1]) {
        b.box(s * 6, 81, 14, s * 8, 86, 19, primarySkin);
        b.spine(
          [
            [s * 5, 85, 18, 2.0, 1.8, 2.0],
            [s * 7.5, 88, 19.5, 1.8, 1.8, 1.8],
            [s * 9.5, 92, 20.5, 1.3, 1.4, 1.3],
            [s * 9.0, 94, 20.5, 0.9, 1.0, 0.9],
          ],
          ivoryTusk
        );
        b.box(s * 2, 86, 19, s * 2, 88, 20, TEETH_HEX);
      }
    } else {
      for (const s of [-1, 1]) {
        b.line([[s * 4, 86, 18], [s * 5, 89, 19], [s * 5, 91, 19]], ivoryTusk, 1.0);
        b.box(s * 2, 86, 19, s * 2, 88, 19, TEETH_HEX);
      }
    }

    if (isLord || isChief) {
      b.box(-3, 79, 17, 3, 81, 21, isLord ? cinderIron : warBronze);
    }
  });

  // 6-17. PAIRED EARS, ARMS, FOREARMS, THIGHS, CALVES AND GROUNDED WAR-BOOTS
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    part(
      `ear_${side}`,
      'head',
      [s * 10, 92, 4],
      [s < 0 ? -19 : 6, 87, -4],
      [s < 0 ? -6 : 19, 98, 8],
      (b) => {
        b.lobe(s * 10, 92, 4, 4.0, 4.0, 4.0, primarySkin);
        b.spine(
          [
            [s * 10, 92, 4, 2.8, 3.0, 2.6],
            [s * 14, 94, 1, 2.4, 2.2, 2.0],
            [s * 17, 96, -2, 1.4, 1.4, 1.2],
          ],
          primarySkin
        );
        if (isChief || isLord || isShaman) {
          b.box(s * 13, 90, 1, s * 14, 92, 3, warBronze);
        }
      }
    );

    part(
      `arm_${side}_upper`,
      'torso',
      [s * 18, 73, 1],
      [s < 0 ? -30 : 11, 50, -10],
      [s < 0 ? -11 : 30, 84, 11],
      (b) => {
        b.lobe(s * 18, 73, 1, 6.2, 6.2, 6.2, primarySkin);
        b.lobe(s * 21, 56, 2, 5.4, 5.4, 5.4, orcSkinDark);
        const armScale = isArcher ? 0.9 : 1.0;
        b.spine(
          [
            [s * 18, 73, 1, 5.8 * armScale, 6.0 * armScale, 5.8 * armScale],
            [s * 20, 65, 1.5, 5.2 * armScale, 5.4 * armScale, 5.2 * armScale],
            [s * 21, 56, 2, 5.0 * armScale, 5.2 * armScale, 5.0 * armScale],
          ],
          skinShade
        );

        if (isHeavy) {
          // Thick riveted iron-and-boarhide pauldrons
          b.lobe(s * 21, 74, 1, 7.0, 5.6, 7.6, forgedIron);
          b.lobe(s * 21, 70, 1, 6.4, 2.4, 6.8, boarHidePelt);
          b.line([[s * 23, 77, 1], [s * 28, 82, 1]], cinderIron, 1.4);
        } else if (isLord) {
          // Spiked bone-and-iron warlord pauldrons
          b.lobe(s * 21, 75, 1, 7.4, 6.0, 8.0, cinderIron);
          b.lobe(s * 22, 70, 1, 6.6, 2.6, 7.0, warBronze);
          b.line([[s * 23, 78, 1], [s * 29, 83, 1]], ivoryTusk, 1.5);
        } else if (isChief) {
          // Heavy horned boarhide-and-bronze shoulder pauldron
          b.lobe(s * 21, 74, 1, 6.8, 5.4, 7.2, boarHidePelt);
          b.lobe(s * 22, 73, 1, 6.0, 3.0, 6.4, warBronze);
          b.line([[s * 23, 76, 0], [s * 27, 81, 0]], ivoryTusk, 1.3);
        } else if (isShaman) {
          b.lobe(s * 20, 66, 1.5, 5.8, 2.2, 5.8, agedBone);
          b.line([[s * 23, 67, 0], [s * 26, 61, -2]], featherTotem, 1.2);
        } else {
          b.lobe(s * 20, 65, 1.5, 5.4, 2.0, 5.4, darkLeather);
        }
      }
    );

    part(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [s * 21, 56, 2],
      [s < 0 ? -30 : 14, 34, -6],
      [s < 0 ? -14 : 30, 62, 13],
      (b) => {
        b.lobe(s * 21, 56, 2, 5.4, 5.4, 5.4, orcSkinDark);
        b.spine(
          [
            [s * 21, 56, 2, 5.2, 5.2, 5.2],
            [s * 22, 47, 4, 4.8, 4.8, 4.8],
            [s * 22, 40, 6, 4.6, 4.4, 4.8],
          ],
          skinShade
        );

        if (isArcher && s < 0) {
          // Reinforced archer leather bow-arm bracer
          b.box(-28, 42, 0, -20, 54, 8, darkLeather);
          b.box(-29, 44, 1, -27, 52, 7, agedBone);
        } else if (isHeavy || isLord) {
          b.lobe(s * 22, 47, 4, 5.5, 5.8, 5.5, forgedIron);
        } else if (isChief) {
          b.lobe(s * 22, 47, 4, 5.4, 5.2, 5.4, warBronze);
        } else {
          b.lobe(s * 22, 46, 4, 5.2, 4.4, 5.2, warmLeather);
        }

        // Broad clenched orc fist
        b.lobe(s * 22, 38, 7, 4.4, 3.6, 4.4, orcSkinDark);
        b.box(s * 19, 36, 9, s * 21, 39, 11, primarySkin);
        for (const fz of [5, 7, 9]) {
          b.box(s * 21, 34, fz, s * 24, 37, fz + 1, primarySkin);
        }
      }
    );

    part(
      `leg_${side}_upper`,
      'pelvis',
      [s * 8, 41, 0],
      [s < 0 ? -17 : 1, 16, -9],
      [s < 0 ? -1 : 17, 48, 10],
      (b) => {
        b.lobe(s * 8, 41, 0, 6.2, 6.2, 6.2, darkLeather);
        b.lobe(s * 9, 22, 1, 5.6, 5.6, 5.6, primarySkin);
        b.spine(
          [
            [s * 8, 41, 0, 6.2, 6.2, 6.2],
            [s * 9, 32, 0.8, 5.8, 5.8, 5.8],
            [s * 9, 22, 1, 5.4, 5.4, 5.4],
          ],
          skinShade
        );
        b.spine(
          [
            [s * 8, 40, 0, 6.5, 6.2, 6.5],
            [s * 8.6, 34, 0.5, 6.1, 5.8, 6.1],
          ],
          darkLeather
        );
        if (isHeavy || isLord) {
          b.box(s < 0 ? -16 : 11, 25, -5, s < 0 ? -11 : 16, 37, 5, forgedIron);
        }
      },
      darkLeather
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [s * 9, 22, 1],
      [s < 0 ? -17 : 1, 3, -9],
      [s < 0 ? -1 : 17, 29, 9],
      (b) => {
        b.lobe(s * 9, 22, 1, 5.6, 5.6, 5.6, primarySkin);
        b.lobe(s * 9, 6, 0, 5.2, 4.6, 5.2, darkLeather);
        b.spine(
          [
            [s * 9, 22, 1, 5.4, 5.4, 5.4],
            [s * 9, 14, -0.5, 5.0, 5.0, 5.2],
            [s * 9, 6, 0, 5.0, 4.6, 5.0],
          ],
          skinShade
        );
        if (isHeavy || isLord) {
          b.box(s < 0 ? -14 : 4, 8, 2, s < 0 ? -4 : 14, 21, 7, cinderIron);
        } else if (isShaman) {
          b.lobe(s * 9, 13, 0, 5.5, 5.0, 5.5, peltCowlWolf);
        } else {
          b.lobe(s * 9, 13, 0, 5.4, 4.6, 5.4, warmLeather);
        }
        b.clearBox(s < 0 ? -17 : 1, 0, -9, s < 0 ? -1 : 17, 2, 9);
      }
    );

    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [s * 9, 6, 0],
      [s < 0 ? -17 : 1, 0, -7],
      [s < 0 ? -1 : 17, 12, 14],
      (b) => {
        b.lobe(s * 9, 6, 0, 5.2, 4.8, 5.2, darkLeather);
        const bootCol = isHeavy || isLord ? cinderIron : darkLeather;
        b.box(s * 9 - 5, 0, -6, s * 9 + 5, 2, 10, bootCol);
        b.box(s * 9 - 4, 2, -5, s * 9 + 4, 5, 9, warmLeather);
        b.box(s * 9 - 4, 0, 9, s * 9 + 4, 3, 12, isHeavy || isLord || isChief ? forgedIron : darkLeather);
        b.box(s * 9 - 5, 3, 2, s * 9 + 5, 5, 5, boarHidePelt);
      },
      darkLeather,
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
    g.box(7, 2, 10, 11, 6, 14, cinderIron, 'forged_metal');
    g.sculptTaperedSpine(
      [
        { x: 9, y: 6, z: 12, rx: 1.9, ry: 1.9, rz: 1.9 },
        { x: 9, y: 28, z: 12, rx: 2.1, ry: 2.1, rz: 2.1 },
        { x: 9, y: 54, z: 12, rx: 2.4, ry: 2.4, rz: 2.4 },
      ],
      { colorFn: woodShaft, stepsPerSeg: 26 }
    );
    g.box(7, 12, 10, 11, 22, 14, darkLeather);
    for (let y = 34; y <= 62; y += 1) {
      const flare = Math.round(Math.sin(((y - 34) / 28) * Math.PI) * 8);
      const frontZ = 18 + flare;
      g.box(7, y, 12, 11, y, Math.min(26, frontZ - 2), cinderIron, 'forged_metal');
      g.box(8, y, Math.max(14, frontZ - 2), 10, y, Math.min(28, frontZ), forgedIron, 'forged_metal');
    }
    g.clearBox(6, 48, 22, 12, 51, 29);
    g.box(7, 45, 7, 11, 51, 11, warBronze, 'forged_metal');
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], woodShaft);
  } else if (itemId === 'orc_war_shield') {
    socketId = 'hand.L';
    g = grid(36, 42, 16, vs);
    anchor = [18, 21, 4];
    g.box(16, 14, 2, 20, 28, 5, darkLeather);
    for (let y = 4; y <= 38; y += 1) {
      const hw = Math.round(14 - Math.abs(y - 21) * 0.24);
      for (let x = 18 - hw; x <= 18 + hw; x += 1) {
        const rim = Math.abs(x - 18) >= hw - 2 || y <= 6 || y >= 36;
        g.box(x, y, 5, x, y, rim ? 9 : 8, rim ? forgedIron : woodShaft, rim ? 'forged_metal' : 1);
      }
    }
    g.ellipsoid(18, 21, 9, 4.2, 4.2, 3.0, cinderIron, 'forged_metal');
    g.box(17, 20, 11, 19, 22, 14, warBronze, 'forged_metal');
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], woodShaft);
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
      { colorFn: woodShaft, stepsPerSeg: 26 }
    );
    g.box(6, 30, 17, 10, 38, 21, darkLeather);
    g.box(7, 3, 9, 9, 6, 12, agedBone);
    g.box(7, 62, 9, 9, 65, 12, agedBone);
    strand(g, [[8, 5, 10], [8, 34, 9], [8, 63, 10]], agedBone, 0);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], woodShaft);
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
      { colorFn: woodShaft, stepsPerSeg: 26 }
    );
    g.box(11, 32, 11, 15, 40, 15, boarHidePelt);
    g.ellipsoid(13, 74, 14, 5.2, 4.8, 5.4, agedBone);
    g.box(11, 74, 18, 12, 75, 19, EYE_EMISSIVE_HEX, 'emissive_rune');
    g.box(14, 74, 18, 15, 75, 19, EYE_EMISSIVE_HEX, 'emissive_rune');
    strand(g, [[8, 76, 13], [3, 81, 11], [2, 84, 14]], ivoryTusk, 1.4);
    strand(g, [[18, 76, 13], [23, 81, 11], [24, 84, 14]], ivoryTusk, 1.4);
    strand(g, [[8, 69, 13], [5, 60, 12]], featherTotem, 1.2);
    strand(g, [[18, 69, 13], [21, 60, 12]], featherTotem, 1.2);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], woodShaft);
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
  min: Object.freeze({ x: -0.57, y: 0, z: -0.34 }),
  max: Object.freeze({ x: 0.57, y: 2.18, z: 0.34 }),
});

function makeRigidSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix: Object.freeze([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      x, y, z, 1,
    ]),
    inheritScale: false,
  });
}

const CREATURE_SOCKETS = Object.freeze([
  makeRigidSocket('hand.R', 'arm_R_lower', 0.02, -0.36, 0.1),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.02, -0.36, 0.1),
  makeRigidSocket('back.high', 'torso', 0, 0.38, -0.24),
  makeRigidSocket('head', 'head', 0, 0.38, -0.02),
]);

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

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'orc',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

const CREATURE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '兽人战帮精锐与酋长',
  nameEn: 'Orc Warband Specialist and Warlord',
  lore: '兽人战帮的精锐职阶与统领阶层，涵盖铁甲重卫、斥候弓手、骨饰萨满以及双角战酋与铁冠战帮大领主，肩背兽皮铁甲并统率丘陵高原营寨。',
  tags: ['creature', 'fauna', 'orc', 'camp', 'biped', 'elite'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE_METERS,
  combatStats: {
    level: 7,
    maxHp: 92,
    ac: 16,
    speed: 9.0,
    abilities: { STR: 18, DEX: 13, CON: 18, INT: 10, WIS: 12, CHA: 13 },
    actions: ['attack_charge', 'roar', 'attack_stomp'],
    xpReward: 420,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE_METERS, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildOrcEliteRig(ASSET_ID, {
      lodLevel: 0,
      look: ALL_COVERED_LOOKS[idx],
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '兽人战帮精锐与酋长',
  nameEn: 'Orc Warband Specialist and Warlord',
  lore: '兽人战帮的精锐职阶与统领阶层，涵盖铁甲重卫、斥候弓手、骨饰萨满以及双角战酋与铁冠战帮大领主，肩背兽皮铁甲并统率丘陵高原营寨。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'creature',
    'fauna',
    'orc',
    'camp',
    'biped',
    'elite',
    'specialist',
    'chief',
    'lord',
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
    usesSmoothPrimitives: false,
    declaredPrimitives: 17,
    maxPrimitives: 160,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['skin_living', 'fur', 'fabric', 'forged_metal', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${ASSET_ID}`,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    speciesId: 'orc',
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'roar']),
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  creatureFamily: CREATURE_FAMILY,
  motionFit: ORC_MOTION_FIT,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
  polymorphicInstance: CREATURE_ARCHETYPE_INSTANCE,
  createInstance() {
    return _w7bAttachContracts(CREATURE_ARCHETYPE_INSTANCE);
  },
  buildVisual(ctx = {}) {
    const handle = buildOrcEliteRig(ASSET_ID, ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
