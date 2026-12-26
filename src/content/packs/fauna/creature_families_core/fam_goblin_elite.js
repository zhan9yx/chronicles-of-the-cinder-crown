/**
 * @file src/content/packs/fauna/creature_families_core/fam_goblin_elite.js
 * Session 5 Priority 1 Creature Family Modeling - Goblin Specialists, Chief and Lord.
 * Covers 24 of 32 canonical goblin looks (16 specialist + 4 chief + 4 lord) across
 * forms (base, short_ear) and regional coats (null, dust_coat) on an 18-node articulated
 * V3 Mastercraft biped skeleton at 0.015m micro-voxel pitch.
 *
 * Strict hygiene: zero emoji, zero middle-dot, zero smooth geometry primitives,
 * self-contained 4-level relative imports only.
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
  clade: "goblin",
  archetype: "agile_biped",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#485a32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#f0b838",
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
        -0.09,
        0.105,
        0.135
      ],
      "max": [
        -0.03,
        0.135,
        0.165
      ]
    },
    "center": [
      -0.06,
      0.12,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "Round",
    "irisHex": "#f0b838",
    "eyelidHex": "#485a32",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.045,
        0.105,
        0.135
      ],
      "max": [
        0.105,
        0.135,
        0.165
      ]
    },
    "center": [
      0.075,
      0.12,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "Round",
    "irisHex": "#f0b838",
    "eyelidHex": "#485a32",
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


const ASSET_ID = 'cfam_goblin_elite_hierarchy';
const VOXEL_SIZE = 0.015;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'short_ear']);
const SPECIALTIES = Object.freeze(['archer', 'heavy', 'mage', 'shaman']);
const COATS = Object.freeze([null, 'dust_coat']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'goblin',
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
          familyId: 'goblin',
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
  familyId: 'goblin',
  speciesId: 'goblin_scavenger',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
  botwRoleVariants: Object.freeze([
    'scrap_warlord',
    'bone_shaman',
    'fire_alchemist',
    'fire_bomber',
    'horn_lookout',
    'horn_blower',
    'lookout',
  ]),
});

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.38,
  sway: 0.056,
  lateral: 0.015,
  counter: 0.095,
  crestLag: 0.24,
  breathHz: 0.52,
  breath: 0.007,
  curiosity: 0.16,
  windup: 0.42,
  strike: 0.19,
  recovery: 0.48,
});

const ORAL_COLORS = Object.freeze({
  throat: 0x351d29,
  palate: 0x813442,
  gum: 0x354822,
  tongue: 0xda6570,
  teeth: 0xf6deae,
});

const ORAL_META = Object.freeze({
  back: 4,
  tip: 15,
  lipY: 67,
  throat: ORAL_COLORS.throat,
  palate: ORAL_COLORS.palate,
  tongue: ORAL_COLORS.tongue,
  gum: ORAL_COLORS.gum,
  teeth: ORAL_COLORS.teeth,
  baleen: false,
});

const SKIN_BASE = paint('scale', 0x5d7a3a);
const SKIN_BELLY = paint('scale', 0x7c934c);
const SKIN_SCAR = paint('scale', 0x455c2b);
const SKIN_ASH = paint('scale', 0x647548);
const LEATHER_DARK = paint('timber', 0x4b3323);
const LEATHER_WARM = paint('timber', 0x6b482e);
const CLOTH_CRIMSON = paint('silk', 0x7d2924);
const CLOTH_ARCANE = paint('silk', 0x4a2f5e);
const CLOTH_SHAMAN = paint('thatch', 0x6d5839);
const CLOTH_DUST = paint('silk', 0x847968);
const IRON_DARK = paint('metal', 0x4a5058);
const IRON_CINDER = paint('metal', 0x383c44);
const BRONZE_WAR = paint('metal', 0x9c7238);
const BONE_AGED = paint('plaster', 0xd8ccb2);
const WOOD_SHAFT = paint('timber', 0x593d26);
const FEATHER_TOTEM = paint('feather', 0x8c3a2b);

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rawSpec = typeof raw.specialty === 'string' ? raw.specialty.trim().toLowerCase() : '';
  const aliasMap = {
    horn_lookout: 'archer',
    horn_blower: 'archer',
    lookout: 'archer',
    fire_alchemist: 'mage',
    fire_bomber: 'mage',
    bone_shaman: 'shaman',
    scrap_warlord: 'lord',
  };
  let rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  let specialty = SPECIALTIES.includes(rawSpec) ? rawSpec : (aliasMap[rawSpec] ?? null);
  if (rawSpec === 'scrap_warlord') { rank = 'lord'; specialty = null; }
  else if (specialty && rank !== 'specialist') rank = 'specialist';
  if (rank !== 'specialist') specialty = null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'dust_coat' ? 'dust_coat' : null;
  return { familyId: 'goblin', rank, specialty, form, regional };
}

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
  makeRigidSocket('grip.R', 'arm_R_lower', 0.015, -0.195, 0.045),
  makeRigidSocket('grip.L', 'arm_L_lower', -0.015, -0.195, 0.045),
  makeRigidSocket('head', 'head', 0, 0.18, 0),
  makeRigidSocket('back.high', 'torso', 0, 0.18, -0.135),
  makeRigidSocket('belt.R', 'pelvis', 0.165, 0.045, 0.015),
]);

/**
 * Enforce single 6-connected component per bone anchored at the joint pivot.
 */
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

function createWorldPartBuilder(rigInstance) {
  rigInstance.bone('root', null, [0, 0, 0]);
  return function buildBone(name, parent, pivot, lo, hi, drawFn, coreColor = SKIN_BASE, defaultMat = 'skin_living') {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    rigInstance.bone(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const api = {
        g,
        set(x, y, z, col, mat = defaultMat) {
          const c = typeof col === 'function' ? col(x, y, z) : col;
          g.set(x - ox, y - oy, z - oz, c, mat ?? defaultMat);
        },
        clear(x, y, z) {
          g.clear(x - ox, y - oy, z - oz);
        },
        box(x0, y0, z0, x1, y1, z1, col, mat = defaultMat) {
          const fn = typeof col === 'function'
            ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
            : col;
          g.box(x0 - ox, y0 - oy, z0 - oz, x1 - ox, y1 - oy, z1 - oz, fn, mat ?? defaultMat);
        },
        clearBox(x0, y0, z0, x1, y1, z1) {
          g.clearBox(x0 - ox, y0 - oy, z0 - oz, x1 - ox, y1 - oy, z1 - oz);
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
              color: typeof col === 'number' ? col : 0x6b7c45,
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

function solveGoblinElitePose(node, t, clip) {
  const r = node.rotation;
  const key = node.name;
  if (key === 'arm_L_upper' || key === 'arm_R_upper') {
    // Contralateral bipedal arm swing + alert goblin elbow flare
    r.x = -r.x * 0.86 - 0.12;
    r.z = node.side * (0.15 + 0.035 * Math.sin(2 * t + node.side));
    if (clip === 'roar') {
      r.x = -0.92 + 0.14 * Math.sin(6 * t);
      r.z = node.side * 0.42;
    } else if (clip === 'attack') {
      if (node.side > 0) {
        r.x -= 0.72 * Math.pow((1 - Math.cos(5 * t)) * 0.5, 2);
        r.y -= 0.24;
      } else {
        r.x -= 0.28;
        r.z = -0.32;
      }
    } else if (clip === 'graze') {
      r.x = -0.58 + 0.12 * Math.sin(3 * t + node.side);
    }
  } else if (key === 'arm_L_lower' || key === 'arm_R_lower') {
    const swing = Math.sin(t * 4 + (node.side < 0 ? 0 : Math.PI));
    const travel = clip === 'run' ? 0.42 : clip === 'walk' ? 0.24 : 0.05;
    r.x = -0.36 - Math.max(0, swing) * travel;
    if (clip === 'roar') r.x = -0.62;
    if (clip === 'attack' && node.side > 0) r.x = -0.48;
  } else if (key === 'foot_L' || key === 'foot_R') {
    if (clip === 'walk' || clip === 'run') {
      r.x = -0.14 * Math.sin(t * 4 + node.phase);
    }
  }
}

function buildGoblinEliteRig(id, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const { rank, specialty, form, regional } = look;
  const isDust = regional === 'dust_coat';
  const isLord = rank === 'lord';
  const isChief = rank === 'chief';
  const skinTone = isDust ? SKIN_ASH : isLord ? SKIN_SCAR : SKIN_BASE;

  // Keep <= 21 draw calls across all 24 looks: 17 base bone meshes + forged_metal on
  // pelvis/torso/head + emissive_eye on head/torso (= max 21 draw calls <= 24).
  const r = rig(id, VOXEL_SIZE, 'biped', ctx, {
    lodStep: 2,
    oral: ORAL_META,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    solve: solveGoblinElitePose,
  });

  const part = createWorldPartBuilder(r);

  /* ==========================================================================
   * 1. PELVIS ([0, 32, 0]) - Main Trunk Root, Hip Sockets & Rank Tassets
   * ======================================================================== */
  part(
    'pelvis',
    'root',
    [0, 32, 0],
    [-17, 21, -12],
    [17, 47, 14],
    (b) => {
      // Joint plugs for waist [0,42,0] and hips [+-7,30,0]
      b.lobe(0, 42, 0, 6.4, 5.2, 5.8, skinTone);
      b.lobe(-7, 30, 0, 5.2, 5.2, 5.2, LEATHER_DARK);
      b.lobe(7, 30, 0, 5.2, 5.2, 5.2, LEATHER_DARK);

      // Core hip girdle & brigandine breech-top
      b.spine(
        [
          [0, 29, 0, 9.6, 4.6, 6.8],
          [0, 35, 0, 10.6, 5.0, 7.6],
          [0, 41, 0, 9.4, 4.8, 6.8],
        ],
        LEATHER_DARK
      );

      // Heavy studded war-belt
      b.lobe(0, 36, 0, 11.4, 2.8, 8.4, LEATHER_WARM);
      for (const sx of [-9, -5, 5, 9]) {
        b.box(sx - 1, 35, 7, sx, 37, 8, BRONZE_WAR, 'forged_metal');
        b.box(sx - 1, 35, -8, sx, 37, -7, BRONZE_WAR, 'forged_metal');
      }

      // Front war-tabard / loin apron (stops at Y >= 22, well above sole Y = 0)
      const tabardCol = isLord || isChief
        ? CLOTH_CRIMSON
        : specialty === 'mage'
          ? CLOTH_ARCANE
          : specialty === 'shaman'
            ? CLOTH_SHAMAN
            : LEATHER_WARM;
      b.box(-4, 24, 7, 4, 35, 8, tabardCol);
      b.box(-3, 22, 8, 3, 25, 9, BRONZE_WAR);

      // Variant-specific 3D pelvic gear
      if (isChief) {
        // Horned trophy beast-skull belt buckle & bone hip plates
        b.lobe(0, 36, 9, 3.2, 3.0, 2.6, BONE_AGED);
        b.line([[-2, 37, 10], [-5, 39, 11]], BONE_AGED, 1.1);
        b.line([[2, 37, 10], [5, 39, 11]], BONE_AGED, 1.1);
        for (const s of [-1, 1]) {
          b.box(s * 10, 29, -4, s * 12, 35, 5, LEATHER_WARM);
          b.box(s * 11, 31, -2, s * 13, 33, 3, BRONZE_WAR, 'forged_metal');
        }
      } else if (isLord) {
        // Broad multi-tiered riveted iron warlord tassets & cinder-iron war-buckle
        b.box(-3, 34, 8, 3, 39, 12, BRONZE_WAR, 'forged_metal');
        b.box(-2, 35, 11, 2, 38, 13, IRON_CINDER, 'forged_metal');
        for (const s of [-1, 1]) {
          const xIn = s < 0 ? -15 : 10;
          const xOut = s < 0 ? -10 : 15;
          b.box(xIn, 31, -6, xOut, 37, 7, IRON_CINDER, 'forged_metal');
          b.box(xIn - (s < 0 ? 1 : 0), 26, -5, xOut + (s > 0 ? 1 : 0), 31, 6, IRON_DARK, 'forged_metal');
          b.box(xIn, 22, -4, xOut, 26, 5, BRONZE_WAR, 'forged_metal');
        }
        b.box(-7, 25, -10, 7, 35, -8, IRON_DARK, 'forged_metal');
      } else if (specialty === 'archer') {
        // Scout belt fletching pouch & spare bowstring coil on right hip
        b.box(10, 30, -3, 14, 37, 4, LEATHER_WARM);
        b.box(11, 37, -1, 13, 39, 2, BONE_AGED);
      } else if (specialty === 'heavy') {
        // Riveted scrap-iron fauld plates front and sides
        b.box(-6, 25, 8, 6, 36, 10, IRON_DARK, 'forged_metal');
        for (const s of [-1, 1]) {
          b.box(s < 0 ? -13 : 10, 27, -5, s < 0 ? -10 : 13, 36, 6, IRON_CINDER, 'forged_metal');
        }
      } else if (specialty === 'mage') {
        // Belt row of cinder-ash alchemical phials & scroll tube
        for (const sx of [-11, -8, 8, 11]) {
          b.box(sx - 1, 31, 4, sx + 1, 36, 7, CLOTH_ARCANE);
          b.box(sx - 1, 36, 5, sx, 38, 6, BONE_AGED);
        }
        b.spine([[-11, 33, -7, 2.2], [-3, 31, -9, 2.2]], LEATHER_WARM);
      } else if (specialty === 'shaman') {
        // Hanging carved bone fetishes & miniature totem skulls around waist
        for (const sx of [-11, -7, 7, 11]) {
          b.line([[sx, 35, 5], [sx, 25, 6]], BONE_AGED, 1.3);
        }
        b.lobe(-11, 33, 0, 2.6, 3.2, 2.6, BONE_AGED);
        b.lobe(11, 33, 0, 2.6, 3.2, 2.6, BONE_AGED);
      }
    },
    LEATHER_DARK
  );

  /* ==========================================================================
   * 2. TORSO ([0, 42, 0]) - Ribcage, Shoulders, Role Harness & Dust Shawl
   * ======================================================================== */
  part(
    'torso',
    'pelvis',
    [0, 42, 0],
    [-21, 35, -18],
    [21, 71, 15],
    (b) => {
      // Joint ball-and-socket cores at waist [0,42,0], shoulders [+-13,55,0], neck [0,58,0]
      b.lobe(0, 42, 0, 6.4, 5.6, 5.8, skinTone);
      b.lobe(-13, 55, 0, 5.0, 5.0, 5.0, skinTone);
      b.lobe(13, 55, 0, 5.0, 5.0, 5.0, skinTone);
      b.lobe(0, 58, 0, 5.4, 5.0, 5.2, skinTone);

      // Muscular slightly hunched goblin ribcage & pectorals
      b.spine(
        [
          [0, 42, 0, 9.6, 5.0, 7.0],
          [0, 49, 0, 11.4, 6.2, 8.4],
          [0, 55, -1, 12.6, 5.8, 8.8],
          [0, 58, 0, 8.4, 4.4, 6.6],
        ],
        skinTone
      );
      b.lobe(0, 49, 4, 7.8, 6.2, 5.0, SKIN_BELLY);

      // Base leather cross-harness
      b.line([[-11, 56, 5], [9, 43, 7]], LEATHER_DARK, 1.4);
      b.line([[11, 56, -6], [-9, 43, -7]], LEATHER_DARK, 1.4);

      if (specialty === 'archer') {
        // Stitched scout jerkin + diagonal wooden arrow quiver on back packed with arrows
        b.box(-10, 44, -8, 10, 56, 8, LEATHER_WARM);
        b.spine(
          [
            [-3, 44, -9, 3.0, 2.6, 2.8],
            [4, 55, -11, 3.4, 2.8, 3.0],
            [8, 63, -12, 3.6, 2.8, 3.2],
          ],
          LEATHER_DARK
        );
        b.line([[6, 61, -12], [8, 68, -14]], WOOD_SHAFT, 0.9);
        b.line([[8, 61, -11], [11, 69, -12]], WOOD_SHAFT, 0.9);
        b.line([[9, 60, -13], [12, 67, -15]], FEATHER_TOTEM, 1.0);
      } else if (specialty === 'heavy') {
        // Riveted scrap-iron breastplate shell, backplate & high wrap-around iron neck gorget
        b.lobe(0, 50, 2, 12.8, 7.8, 9.8, IRON_DARK, 'forged_metal');
        b.box(-9, 44, 7, 9, 57, 11, IRON_CINDER, 'forged_metal');
        b.box(-8, 45, -11, 8, 57, -8, IRON_CINDER, 'forged_metal');
        b.box(-8, 56, -8, 8, 61, 10, IRON_DARK, 'forged_metal');
        b.clearBox(-4, 58, -4, 4, 62, 5);
        b.lobe(0, 58, 0, 5.2, 4.6, 5.0, skinTone);
        for (const sx of [-7, 0, 7]) {
          b.box(sx - 1, 47, 11, sx, 49, 12, BRONZE_WAR, 'forged_metal');
        }
      } else if (specialty === 'mage') {
        // Layered arcane vestment + diagonal phial/scroll bandolier across chest & back
        b.lobe(0, 50, 0, 12.0, 7.4, 9.0, CLOTH_ARCANE);
        b.line([[-11, 57, 7], [10, 44, 9]], LEATHER_WARM, 1.8);
        for (const [vx, vy, vz] of [[-5, 53, 9], [0, 50, 10], [5, 47, 9]]) {
          b.box(vx - 1, vy - 2, vz, vx + 1, vy + 2, vz + 2, 0xff7a2e, 'emissive_rune');
        }
        b.spine([[-8, 54, -10, 2.4], [8, 54, -10, 2.4]], BONE_AGED);
        b.spine([[-6, 47, -10, 2.2], [6, 47, -10, 2.2]], LEATHER_WARM);
      } else if (specialty === 'shaman') {
        // Broad feathered fetish shoulder mantle & dorsal bone-totem spine rack
        b.spine(
          [
            [-16, 55, -2, 3.8, 3.6, 6.2],
            [0, 58, -4, 5.0, 4.2, 7.6],
            [16, 55, -2, 3.8, 3.6, 6.2],
          ],
          FEATHER_TOTEM
        );
        for (const sx of [-7, -3, 3, 7]) {
          b.line([[sx, 53, 8], [sx, 45, 9]], BONE_AGED, 1.1);
        }
        b.line([[0, 52, -9], [0, 67, -13]], WOOD_SHAFT, 1.5);
        b.line([[-6, 63, -12], [6, 63, -12]], BONE_AGED, 1.2);
      } else if (isChief) {
        // Bronze-iron command chest harness, asymmetric right shoulder ridge & trophy fang baldric
        b.box(-10, 46, -9, 11, 57, 9, LEATHER_DARK);
        b.box(-7, 48, 8, 8, 56, 10, BRONZE_WAR, 'forged_metal');
        b.spine(
          [
            [8, 57, 0, 4.2, 3.4, 6.2],
            [16, 60, -1, 3.4, 3.0, 5.4],
          ],
          IRON_CINDER,
          'forged_metal'
        );
        b.line([[14, 60, -1], [18, 65, -2]], BRONZE_WAR, 1.1, 'forged_metal');
        b.line([[-10, 56, 8], [8, 44, 9]], BONE_AGED, 1.2);
      } else if (isLord) {
        // Double-tiered plated cinder-iron war-mantle & dorsal warlord trophy-spike rack
        b.lobe(0, 51, 1, 13.4, 8.2, 10.2, IRON_CINDER, 'forged_metal');
        b.box(-9, 46, 9, 9, 58, 12, BRONZE_WAR, 'forged_metal');
        b.box(-5, 49, 11, 5, 55, 13, CLOTH_CRIMSON);
        b.spine(
          [
            [-18, 56, -1, 4.0, 3.2, 6.8],
            [0, 60, -2, 5.6, 3.8, 7.8],
            [18, 56, -1, 4.0, 3.2, 6.8],
          ],
          IRON_DARK,
          'forged_metal'
        );
        b.spine(
          [
            [-19, 52, -1, 3.4, 2.4, 6.0],
            [0, 56, -3, 4.6, 2.8, 7.0],
            [19, 52, -1, 3.4, 2.4, 6.0],
          ],
          BRONZE_WAR,
          'forged_metal'
        );
        b.line([[-5, 56, -9], [-8, 70, -14]], IRON_CINDER, 1.3, 'forged_metal');
        b.line([[5, 56, -9], [8, 70, -14]], IRON_CINDER, 1.3, 'forged_metal');
      }

      // Regional ruin dust_coat: weathered ash shawl & draped cape folds across upper back & flanks
      if (isDust) {
        b.spine(
          [
            [-14, 56, -4, 3.2, 3.4, 5.4],
            [0, 58, -8, 5.6, 4.0, 5.0],
            [14, 56, -4, 3.2, 3.4, 5.4],
          ],
          CLOTH_DUST
        );
        for (let fx = -11; fx <= 11; fx += 2) {
          const waveZ = -10 - (Math.abs(fx) % 4 === 0 ? 3 : 1);
          const dropY = 37 + (Math.abs(fx) % 3) * 2;
          b.line([[fx, 56, -7], [fx, 47, waveZ], [fx, dropY, waveZ - 2]], CLOTH_DUST, 1.3);
        }
      }
    },
    skinTone
  );

  /* ==========================================================================
   * 3. NECK_0 ([0, 58, 0]) - Spine Bridge Between Torso [0,58,0] & Head [0,63,0]
   * ======================================================================== */
  part(
    'neck_0',
    'torso',
    [0, 58, 0],
    [-8, 52, -8],
    [8, 69, 8],
    (b) => {
      b.lobe(0, 58, 0, 5.4, 5.2, 5.2, skinTone);
      b.lobe(0, 63, 0, 5.4, 5.2, 5.2, skinTone);
      b.spine(
        [
          [0, 56, 0, 5.6, 4.0, 5.4],
          [0, 61, 0, 5.4, 4.0, 5.2],
          [0, 64, 0, 5.2, 3.8, 5.0],
        ],
        skinTone
      );
      const torcCol = isLord || isChief ? BRONZE_WAR : specialty === 'shaman' ? BONE_AGED : LEATHER_DARK;
      b.lobe(0, 59, 0, 6.0, 1.8, 5.8, torcCol);
    },
    skinTone
  );

  /* ==========================================================================
   * 4. HEAD ([0, 63, 0]) - Cranium, Hooked Nose, Vaulted Oral Roof & Rank Crowns
   * ======================================================================== */
  part(
    'head',
    'neck_0',
    [0, 63, 0],
    [-16, 57, -14],
    [16, 93, 18],
    (b) => {
      // Ball-and-socket core at neck [0,63,0], ear sockets [+-9,71,0], and jaw condyle housing [0,66,0]
      b.lobe(0, 63, 0, 5.4, 5.2, 5.0, skinTone);
      b.lobe(-9, 71, 0, 4.4, 4.4, 4.4, skinTone);
      b.lobe(9, 71, 0, 4.4, 4.4, 4.4, skinTone);

      // Rear & mid cranium enclosing jaw condyle (z <= 4, y = 61..77)
      b.box(-7, 61, -6, 7, 72, 4, skinTone);
      b.lobe(0, 71, -1, 9.4, 7.6, 9.2, skinTone);

      // Prominent goblin brow ridge, cheekbones & hooked aquiline goblin nose (above palate y >= 70)
      b.spine(
        [
          [-7, 73, 6, 2.8, 2.2, 2.8],
          [0, 72, 8, 3.4, 2.2, 3.0],
          [7, 73, 6, 2.8, 2.2, 2.8],
        ],
        SKIN_SCAR
      );
      b.lobe(-7, 69, 5, 3.2, 2.8, 3.8, skinTone);
      b.lobe(7, 69, 5, 3.2, 2.8, 3.8, skinTone);

      // Upper muzzle & hooked goblin snout (y >= 67..73, z = 5..15)
      for (let z = 5; z <= 15; z += 1) {
        const halfW = Math.max(3, Math.round(7.4 - (z - 5) * 0.34));
        const topY = z <= 11 ? 73 : 73 - Math.round((z - 11) * 0.6);
        for (let x = -halfW; x <= halfW; x += 1) {
          const span = Math.abs(x) / Math.max(1, halfW - 1);
          const vault = span >= 0.82
            ? 0
            : Math.max(0, Math.round(Math.min(4, (15 - z) * 0.48) * (1 - span * span)));
          const roofY = ORAL_META.lipY + vault;
          for (let y = roofY; y <= topY; y += 1) {
            if (y === roofY) {
              b.set(x, y, z, vault > 0 ? ORAL_COLORS.palate : ORAL_COLORS.gum);
            } else {
              b.set(x, y, z, skinTone);
            }
          }
          // Clean air below vaulted palate in front of pharynx wall
          for (let y = 58; y < roofY; y += 1) {
            b.clear(x, y, z);
          }
        }
      }
      // Hooked goblin nose tip overhanging upper lip at z = 14..17, y = 69..72
      b.spine(
        [
          [0, 72, 9, 2.4, 2.0, 2.4],
          [0, 71, 14, 2.0, 1.8, 2.2],
          [0, 69, 16, 1.4, 1.4, 1.6],
        ],
        SKIN_BELLY
      );

      // Sealed dark pharynx wall at z = 1..4 covering all 5x5 oral rays (x in [-4..4], y in [63..70])
      b.box(-4, 63, 1, 4, 70, ORAL_META.back, ORAL_COLORS.throat);

      // Lateral upper goblin fangs outside central ray aperture
      for (const s of [-1, 1]) {
        b.line([[s * 4, 68, 8], [s * 4, 65, 8]], ORAL_COLORS.teeth, 0);
        b.line([[s * 4, 68, 11], [s * 4, 66, 11]], ORAL_COLORS.teeth, 0);
      }

      // Option B recessed glowing amber goblin eyes (1v recessed behind cheek/brow face plane, unobstructed in front)
      for (const s of [-1, 1]) {
        const xLo = s < 0 ? -6 : 3;
        const xHi = s < 0 ? -3 : 6;
        b.clearBox(xLo, 70, 10, xHi, 72, 14);
        b.box(xLo, 70, 8, xHi, 71, 8, 0x16100c);
        b.box(xLo, 70, 9, xHi, 71, 10, 0xf0b838, 'eye_cornea');
        b.box(s * 4, 70, 10, s * 4, 71, 10, 0x16100c, 'eye_cornea');
        b.set(s * 5, 71, 10, 0xfff8dc, 'eye_cornea');
        b.box(xLo, 72, 9, xHi, 72, 11, SKIN_SCAR, 'eyelid_skin');
      }

      // Distinct 3D Structural Headgear by Rank & Specialty
      if (specialty === 'archer') {
        b.lobe(0, 74, -2, 9.8, 6.4, 10.2, LEATHER_WARM);
        b.spine(
          [
            [-8, 74, 6, 2.0, 1.6, 2.4],
            [0, 75, 11, 3.2, 1.6, 3.2],
            [8, 74, 6, 2.0, 1.6, 2.4],
          ],
          LEATHER_DARK
        );
        b.line([[0, 77, -6], [0, 79, -11]], LEATHER_DARK, 2.2);
      } else if (specialty === 'heavy') {
        b.lobe(0, 76, -1, 10.4, 6.8, 10.4, IRON_DARK, 'forged_metal');
        b.lobe(0, 74, 0, 11.6, 1.8, 11.4, IRON_CINDER, 'forged_metal');
        b.box(-1, 70, 9, 1, 75, 11, IRON_CINDER, 'forged_metal');
        b.line([[0, 81, -7], [0, 83, 4]], BRONZE_WAR, 1.4, 'forged_metal');
        for (const s of [-1, 1]) {
          b.box(s < 0 ? -10 : 8, 66, -2, s < 0 ? -8 : 10, 74, 5, IRON_DARK, 'forged_metal');
        }
      } else if (specialty === 'mage') {
        b.lobe(0, 75, -2, 10.0, 6.8, 10.2, CLOTH_ARCANE);
        b.spine(
          [
            [0, 78, -3, 6.2, 4.2, 6.2],
            [0, 83, -7, 3.6, 3.0, 4.0],
            [0, 86, -11, 1.8, 1.8, 2.2],
          ],
          CLOTH_ARCANE
        );
        b.lobe(0, 75, 4, 8.6, 1.4, 6.2, BRONZE_WAR, 'forged_metal');
        b.box(-1, 75, 8, 1, 80, 10, 0xff5e1a, 'emissive_rune');
      } else if (specialty === 'shaman') {
        b.lobe(0, 77, 1, 9.4, 5.4, 9.6, BONE_AGED);
        b.spine(
          [
            [0, 76, 6, 4.4, 2.8, 4.2],
            [0, 75, 11, 2.8, 2.0, 3.2],
          ],
          BONE_AGED
        );
        for (const s of [-1, 1]) {
          b.spine(
            [
              [s * 7, 77, 1, 2.6],
              [s * 12, 81, -1, 2.0],
              [s * 14, 87, 3, 1.2],
            ],
            BONE_AGED
          );
        }
        b.line([[0, 80, -3], [0, 90, -7]], FEATHER_TOTEM, 1.8);
        b.line([[-4, 79, -3], [-6, 88, -6]], FEATHER_TOTEM, 1.4);
        b.line([[4, 79, -3], [6, 88, -6]], FEATHER_TOTEM, 1.4);
      } else if (isChief) {
        b.lobe(0, 75, 0, 10.0, 2.2, 9.8, BRONZE_WAR, 'forged_metal');
        const spikes = [
          [0, 76, 8, 0, 85, 10],
          [-6, 76, 6, -8, 83, 7],
          [6, 76, 6, 8, 83, 7],
          [-9, 76, 0, -11, 82, 0],
          [9, 76, 0, 11, 82, 0],
        ];
        for (const [x0, y0, z0, x1, y1, z1] of spikes) {
          b.line([[x0, y0, z0], [x1, y1, z1]], IRON_CINDER, 1.3, 'forged_metal');
        }
      } else if (isLord) {
        b.lobe(0, 75, 0, 10.4, 2.8, 10.2, IRON_CINDER, 'forged_metal');
        b.lobe(0, 77, 0, 9.8, 2.0, 9.6, BRONZE_WAR, 'forged_metal');
        b.line([[0, 77, 8], [0, 92, 10]], IRON_CINDER, 1.6, 'forged_metal');
        b.line([[-4, 77, 7], [-6, 89, 8]], BRONZE_WAR, 1.4, 'forged_metal');
        b.line([[4, 77, 7], [6, 89, 8]], BRONZE_WAR, 1.4, 'forged_metal');
        b.box(-1, 77, 9, 1, 81, 11, 0xff4d14, 'emissive_rune');
        for (const s of [-1, 1]) {
          b.spine(
            [
              [s * 8, 77, 1, 2.4],
              [s * 13, 82, -1, 1.8],
              [s * 15, 89, -3, 1.1],
            ],
            IRON_CINDER,
            'forged_metal'
          );
        }
      }
    },
    skinTone
  );

  /* ==========================================================================
   * 5. JAW ([0, 66, 0]) - Enclosed Condyle, Sculpted U-Trough, Tongue & Tusks
   * ======================================================================== */
  part(
    'jaw',
    'head',
    [0, 66, 0],
    [-8, 59, -2],
    [8, 71, 16],
    (b) => {
      // Rear condyle at z = -1..0 tucked inside head's [-7..7, 61..72, -6..4] cheek mass (exposed === 0),
      // plus solid ramus bridge at z = 1..3 connecting down to chinBottom y = 60..66.
      b.box(-4, 64, -1, 4, 67, 0, ORAL_COLORS.gum);
      b.box(-5, 61, 1, 5, 66, 3, skinTone);
      b.box(-3, 64, 1, 3, 66, 3, ORAL_COLORS.gum);

      // Sculpted U-trough lower mandible, alveolar gum shelf & arched grooved tongue (z = 4..15, y < 67)
      for (let z = 4; z <= 15; z += 1) {
        const halfW = Math.max(3, Math.round(6.6 - (z - 3) * 0.24));
        const chinBottom = z < 8 ? 60 : 60 + Math.floor((z - 8) * 0.28);
        for (let x = -halfW; x <= halfW; x += 1) {
          const ax = Math.abs(x);
          let topY;
          let topCol;
          if (ax >= halfW - 1 || z >= 14) {
            // Outer U-shaped alveolar gum & lip wall
            topY = z >= 14 ? 66 : 65 + (ax === halfW ? 1 : 0);
            topCol = ORAL_COLORS.gum;
          } else if (z >= 11 && ax >= 2) {
            // Anterior-lateral sublingual gum ridge (creates crisp U-trough relief in [-2..2] x [6..12])
            topY = 65;
            topCol = ORAL_COLORS.gum;
          } else if (z <= 7) {
            // Raised posterior tongue root arch with central sulcus
            topY = ax === 0 ? 64 : 65;
            topCol = ORAL_COLORS.tongue;
          } else if (z <= 10) {
            // Mid-oral deep muscular tongue trough & midline groove
            topY = ax === 0 ? 61 : ax === 1 ? 63 : 62;
            topCol = ORAL_COLORS.tongue;
          } else {
            // Anterior tongue tip & sublingual floor hollow
            topY = ax === 0 ? 62 : 61;
            topCol = ax === 0 ? ORAL_COLORS.tongue : ORAL_COLORS.gum;
          }

          for (let y = chinBottom; y <= topY; y += 1) {
            b.set(x, y, z, y >= topY - 1 ? topCol : skinTone);
          }
        }
      }

      // Prominent upward-jutting goblin lower tusky fangs at lateral front corners
      for (const s of [-1, 1]) {
        b.line([[s * 4, 65, 13], [s * 4, 69, 14]], ORAL_COLORS.teeth, 0);
        b.line([[s * 3, 65, 14], [s * 4, 68, 14]], ORAL_COLORS.teeth, 0);
      }

      // Lord / Chief iron-capped chin guard stud
      if (isLord || isChief) {
        b.box(-2, 59, 12, 2, 61, 15, isLord ? IRON_CINDER : BRONZE_WAR);
      }
    },
    skinTone
  );

  /* ==========================================================================
   * 6. EARS (ear_L & ear_R at [+-9, 71, 0]) - Base Long Swept vs Short Notched
   * ======================================================================== */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(
      `ear_${side}`,
      'head',
      [s * 9, 71, 0],
      [s < 0 ? -25 : 4, 66, -9],
      [s < 0 ? -4 : 25, 80, 5],
      (b) => {
        b.lobe(s * 9, 71, 0, 4.2, 4.2, 4.2, skinTone);
        if (form === 'base') {
          b.spine(
            [
              [s * 9, 71, 0, 2.6, 3.0, 2.6],
              [s * 15, 74, -2, 2.4, 2.4, 2.0],
              [s * 20, 76, -4, 1.8, 1.6, 1.5],
              [s * 24, 78, -6, 1.0, 1.0, 1.0],
            ],
            skinTone
          );
          b.line([[s * 11, 70, 1], [s * 19, 74, -2]], SKIN_BELLY, 1.0);
          if (isChief || isLord || specialty === 'shaman') {
            b.box(s * 14, 68, -2, s * 15, 71, 0, BRONZE_WAR);
          }
        } else {
          b.spine(
            [
              [s * 9, 71, 0, 2.8, 3.0, 2.6],
              [s * 13, 73, -1, 2.4, 2.5, 2.0],
              [s * 15, 73, -2, 1.6, 1.8, 1.4],
            ],
            SKIN_SCAR
          );
          b.clearBox(
            s < 0 ? -15 : 13,
            71,
            -3,
            s < 0 ? -13 : 15,
            72,
            -1
          );
        }
      },
      skinTone
    );
  }

  /* ==========================================================================
   * 7. ARMS (arm_L/R_upper [+-13,55,0] -> arm_L/R_lower [+-17,41,1])
   * ======================================================================== */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(
      `arm_${side}_upper`,
      'torso',
      [s * 13, 55, 0],
      [s < 0 ? -24 : 8, 36, -8],
      [s < 0 ? -8 : 24, 65, 8],
      (b) => {
        b.lobe(s * 13, 55, 0, 4.8, 4.8, 4.8, skinTone);
        b.lobe(s * 17, 41, 1, 4.5, 4.5, 4.5, skinTone);
        b.spine(
          [
            [s * 13, 55, 0, 4.4, 4.6, 4.4],
            [s * 16, 48, 0, 4.0, 4.2, 4.0],
            [s * 17, 41, 1, 3.8, 4.0, 3.8],
          ],
          skinTone
        );

        if (specialty === 'heavy') {
          b.lobe(s * 16, 56, 0, 5.2, 4.4, 5.6, IRON_DARK);
          b.line([[s * 17, 58, 0], [s * 21, 63, 0]], IRON_CINDER, 1.3);
          b.line([[s * 16, 57, -3], [s * 19, 61, -5]], BRONZE_WAR, 1.1);
        } else if (isLord) {
          b.lobe(s * 17, 56, 0, 5.6, 4.8, 6.0, IRON_CINDER);
          b.lobe(s * 18, 52, 0, 5.0, 2.4, 5.4, BRONZE_WAR);
          b.line([[s * 18, 58, 1], [s * 23, 64, 1]], IRON_CINDER, 1.4);
        } else if (isChief && s > 0) {
          b.lobe(16, 56, 0, 5.4, 4.4, 5.6, BRONZE_WAR);
          b.line([[17, 58, 0], [22, 63, 0]], IRON_CINDER, 1.3);
        } else if (specialty === 'shaman') {
          b.lobe(s * 16, 50, 0, 4.6, 2.0, 4.6, BONE_AGED);
          b.line([[s * 18, 51, -1], [s * 21, 47, -3]], FEATHER_TOTEM, 1.2);
        }
      },
      skinTone
    );

    part(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [s * 17, 41, 1],
      [s < 0 ? -24 : 12, 23, -6],
      [s < 0 ? -12 : 24, 46, 10],
      (b) => {
        b.lobe(s * 17, 41, 1, 4.5, 4.5, 4.5, skinTone);
        b.spine(
          [
            [s * 17, 41, 1, 3.8, 3.8, 3.8],
            [s * 18, 34, 3, 3.4, 3.4, 3.4],
            [s * 18, 28, 4, 3.6, 3.2, 3.8],
          ],
          skinTone
        );
        for (const dz of [2, 4, 6]) {
          b.line([[s * 18, 27, dz], [s * 17, 25, dz + 1]], SKIN_SCAR, 1.1);
        }

        if (specialty === 'archer' && s < 0) {
          b.box(-22, 30, -1, -16, 39, 6, LEATHER_DARK);
          b.box(-23, 32, 0, -21, 38, 5, BONE_AGED);
        } else if (specialty === 'heavy' || isLord) {
          b.lobe(s * 18, 34, 3, 4.2, 4.8, 4.2, IRON_DARK);
        } else if (specialty === 'mage') {
          b.lobe(s * 18, 33, 3, 4.0, 3.6, 4.0, CLOTH_ARCANE);
          b.box(s * 19, 32, 4, s * 20, 34, 5, BRONZE_WAR);
        } else {
          b.lobe(s * 18, 34, 3, 3.9, 3.8, 3.9, LEATHER_WARM);
        }
      },
      skinTone
    );
  }

  /* ==========================================================================
   * 8. LEGS & GROUNDED FEET (leg_L/R_upper -> leg_L/R_lower -> foot_L/R)
   * Both soles sit strictly at lattice Y = 0 (minY === 0, footGap === 0).
   * ======================================================================== */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(
      `leg_${side}_upper`,
      'pelvis',
      [s * 7, 30, 0],
      [s < 0 ? -14 : 2, 11, -7],
      [s < 0 ? -2 : 14, 36, 7],
      (b) => {
        b.lobe(s * 7, 30, 0, 5.0, 5.0, 5.0, LEATHER_DARK);
        b.lobe(s * 8, 16, -1, 4.6, 4.6, 4.6, skinTone);
        b.spine(
          [
            [s * 7, 30, 0, 4.8, 4.8, 4.8],
            [s * 8, 23, 0, 4.4, 4.4, 4.4],
            [s * 8, 16, -1, 4.2, 4.2, 4.2],
          ],
          LEATHER_DARK
        );
        if (isLord || specialty === 'heavy') {
          b.box(s < 0 ? -13 : 9, 19, -4, s < 0 ? -9 : 13, 28, 4, IRON_DARK);
        }
      },
      LEATHER_DARK
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [s * 8, 16, -1],
      [s < 0 ? -14 : 2, 3, -7],
      [s < 0 ? -2 : 14, 21, 7],
      (b) => {
        b.lobe(s * 8, 16, -1, 4.6, 4.6, 4.6, skinTone);
        b.spine(
          [
            [s * 8, 16, -1, 4.1, 4.1, 4.2],
            [s * 8, 11, -1, 3.8, 3.8, 4.0],
            [s * 8, 6, 0, 4.2, 3.2, 4.2],
          ],
          skinTone
        );
        if (isDust) {
          b.spine(
            [
              [s * 8, 15, -1, 4.8, 3.4, 4.8],
              [s * 8, 8, 0, 4.6, 3.2, 4.6],
            ],
            CLOTH_DUST
          );
          b.box(s < 0 ? -12 : 4, 10, -4, s < 0 ? -4 : 12, 12, 4, LEATHER_DARK);
        } else if (isLord || specialty === 'heavy') {
          b.box(s < 0 ? -12 : 4, 7, 1, s < 0 ? -4 : 12, 16, 5, IRON_CINDER);
        } else {
          b.lobe(s * 8, 10, 0, 4.1, 3.2, 4.1, LEATHER_WARM);
        }
        b.clearBox(s < 0 ? -14 : 2, 0, -7, s < 0 ? -2 : 14, 2, 7);
      },
      skinTone
    );

    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [s * 8, 5, 0],
      [s < 0 ? -14 : 2, 0, -6],
      [s < 0 ? -2 : 14, 10, 13],
      (b) => {
        b.lobe(s * 8, 5, 0, 4.4, 4.2, 4.4, LEATHER_DARK);
        const bootCol = isLord || specialty === 'heavy' ? IRON_DARK : LEATHER_DARK;
        b.box(s * 8 - 4, 0, -4, s * 8 + 4, 3, 7, bootCol);
        b.box(s * 8 - 3, 2, -2, s * 8 + 3, 5, 6, LEATHER_WARM);

        for (const dx of [-3, 0, 3]) {
          const tx = s * 8 + dx;
          b.box(tx - 1, 0, 7, tx + 1, 2, 10, skinTone);
          b.box(tx, 0, 10, tx, 1, 12, BONE_AGED);
        }
      },
      LEATHER_DARK
    );
  }

  return r.complete();
}

/**
 * Pure-data V3 micro-voxel detachable equipment buffer sculptor for Goblin Camp Elites.
 * Supports:
 *  - 'goblin_shaman_totem_staff' ('grip.R')
 *  - 'goblin_warlord_cleaver'    ('grip.R')
 *  - 'goblin_scout_shortbow'     ('grip.L')
 *  - 'goblin_iron_crown'         ('head')
 */
export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const vs = 0.014;
  let g = null;
  let anchor = null;
  let socketId = null;

  if (itemId === 'goblin_shaman_totem_staff') {
    socketId = 'grip.R';
    g = grid(24, 84, 24, vs);
    anchor = [12, 34, 12];
    g.sculptTaperedSpine(
      [
        { x: 12, y: 2, z: 12, rx: 1.8, ry: 1.8, rz: 1.8 },
        { x: 12, y: 28, z: 12, rx: 2.1, ry: 2.1, rz: 2.1 },
        { x: 11, y: 52, z: 13, rx: 2.3, ry: 2.3, rz: 2.3 },
        { x: 12, y: 66, z: 12, rx: 2.6, ry: 2.6, rz: 2.6 },
      ],
      { colorFn: WOOD_SHAFT, stepsPerSeg: 28 }
    );
    g.box(10, 31, 10, 14, 37, 14, LEATHER_WARM);
    g.ellipsoid(12, 71, 13, 5.0, 4.6, 5.4, BONE_AGED);
    g.box(10, 71, 17, 11, 72, 18, 0xff6a1a, 'emissive_rune');
    g.box(13, 71, 17, 14, 72, 18, 0xff6a1a, 'emissive_rune');
    strand(g, [[8, 73, 12], [3, 78, 10], [2, 82, 13]], BONE_AGED, 1.4);
    strand(g, [[16, 73, 12], [21, 78, 10], [22, 82, 13]], BONE_AGED, 1.4);
    strand(g, [[7, 67, 12], [4, 58, 11]], FEATHER_TOTEM, 1.2);
    strand(g, [[17, 67, 12], [20, 58, 11]], FEATHER_TOTEM, 1.2);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], WOOD_SHAFT);
  } else if (itemId === 'goblin_warlord_cleaver') {
    socketId = 'grip.R';
    g = grid(18, 62, 26, vs);
    anchor = [9, 14, 11];
    g.box(8, 3, 10, 10, 6, 12, BRONZE_WAR, 'forged_metal');
    g.box(8, 6, 10, 10, 19, 12, LEATHER_DARK);
    g.box(7, 19, 7, 11, 22, 16, BRONZE_WAR, 'forged_metal');
    g.box(8, 22, 8, 10, 56, 14, IRON_CINDER, 'forged_metal');
    g.box(8, 24, 14, 10, 58, 19, IRON_DARK, 'forged_metal');
    g.box(9, 26, 19, 9, 59, 22, BONE_AGED, 'forged_metal');
    g.clearBox(7, 42, 7, 11, 45, 10);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], IRON_CINDER);
  } else if (itemId === 'goblin_scout_shortbow') {
    socketId = 'grip.L';
    g = grid(16, 56, 26, vs);
    anchor = [8, 28, 17];
    g.sculptTaperedSpine(
      [
        { x: 8, y: 4, z: 7, rx: 1.3, ry: 1.3, rz: 1.3 },
        { x: 8, y: 14, z: 14, rx: 1.8, ry: 1.8, rz: 1.8 },
        { x: 8, y: 28, z: 17, rx: 2.2, ry: 2.4, rz: 2.2 },
        { x: 8, y: 42, z: 14, rx: 1.8, ry: 1.8, rz: 1.8 },
        { x: 8, y: 52, z: 7, rx: 1.3, ry: 1.3, rz: 1.3 },
      ],
      { colorFn: WOOD_SHAFT, stepsPerSeg: 26 }
    );
    g.box(7, 25, 15, 9, 31, 19, LEATHER_WARM);
    g.box(7, 3, 6, 9, 6, 8, BONE_AGED);
    g.box(7, 50, 6, 9, 53, 8, BONE_AGED);
    strand(g, [[8, 5, 7], [8, 28, 7], [8, 51, 7]], BONE_AGED, 0);
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], WOOD_SHAFT);
  } else if (itemId === 'goblin_iron_crown') {
    socketId = 'head';
    g = grid(26, 18, 26, vs);
    anchor = [13, 3, 13];
    for (let deg = 0; deg < 360; deg += 8) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(13 + Math.cos(rad) * 9.5);
      const rz = Math.round(13 + Math.sin(rad) * 9.5);
      g.box(rx - 1, 2, rz - 1, rx + 1, 6, rz + 1, IRON_CINDER, 'forged_metal');
    }
    g.box(4, 2, 12, 22, 4, 14, BRONZE_WAR, 'forged_metal');
    g.box(12, 2, 4, 14, 4, 22, BRONZE_WAR, 'forged_metal');
    const crownSpikes = [
      [13, 6, 22, 13, 15, 23],
      [6, 6, 19, 5, 13, 20],
      [20, 6, 19, 21, 13, 20],
      [4, 6, 13, 3, 12, 13],
      [22, 6, 13, 23, 12, 13],
    ];
    for (const [x0, y0, z0, x1, y1, z1] of crownSpikes) {
      strand(g, [[x0, y0, z0], [x1, y1, z1]], BRONZE_WAR, 1.2, 'forged_metal');
    }
    g.box(12, 6, 22, 14, 9, 24, 0xff5518, 'emissive_rune');
    sealBoneConnected(g, anchor[0], anchor[1], anchor[2], BRONZE_WAR);
  } else {
    return null;
  }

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
  const bounds = {
    min: { x: 0, y: 0, z: 0 },
    max: { x: 0, y: 0, z: 0 },
  };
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

// Exact 5-decimal-place AABB matching default look (chief / base / uncoated) at LOD0
const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.3825, y: 0, z: -0.21 }),
  max: Object.freeze({ x: 0.3825, y: 1.305, z: 0.21 }),
});

const CREATURE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '哥布林精锐头目',
  nameEn: 'Goblin Camp Specialist and Warlord',
  lore: '哥布林营地中的专精职阶与统领阶层，涵盖弓手、重甲卫、术士、萨满以及统领与营寨领主，披挂废墟战利冠饰并擅长压阵或谈判脱身。',
  tags: ['creature', 'fauna', 'goblin', 'goblin_scavenger', 'camp', 'biped', 'elite'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'biped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 4,
    maxHp: 46,
    ac: 15,
    speed: 9.0,
    abilities: { STR: 14, DEX: 15, CON: 14, INT: 11, WIS: 12, CHA: 12 },
    actions: ['attack_charge', 'roar', 'backstep'],
    xpReward: 220,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildGoblinEliteRig(ASSET_ID, {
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

function _w7b_orig_createInstance() {
  return CREATURE_ARCHETYPE_INSTANCE;
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '哥布林精锐头目',
  nameEn: 'Goblin Camp Specialist and Warlord',
  lore: '哥布林营地中的专精职阶与统领阶层，涵盖弓手、重甲卫、术士、萨满以及统领与营寨领主，披挂废墟战利冠饰并擅长压阵或谈判脱身。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'creature',
    'fauna',
    'goblin',
    'goblin_scavenger',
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
  colliders: Object.freeze([
    Object.freeze({
      id: 'body_main',
      kind: 'aabb',
      isTrigger: false,
      floorId: 0,
      revision: 1,
      bounds: DEFAULT_BOUNDS,
    }),
  ]),
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 128,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['skin_living', 'fur', 'forged_metal', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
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
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'goblin_scavenger',
    sockets: CREATURE_SOCKETS,
  }),
  creatureFamily: Object.freeze({
    version: 1,
    id: 'goblin',
    ranks: RANKS,
    forms: FORMS,
    looks: Object.freeze(EXPLICIT_LOOKS),
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: CREATURE_ARCHETYPE_INSTANCE,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildGoblinEliteRig(ASSET_ID, ctx);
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

export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
