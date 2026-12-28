/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_fire_elemental_elite.js
 * Session 5 Phase 4 (Wave P4F08 / Seat neon04) standalone Creature V3.2 module:
 * `cfam_fire_elemental_elite` (pack_fauna_creature_families_expansion).
 *
 * Molten Core Fire Elemental Lord Elite (熔核火元素领主):
 * - Towering caldera and lava-wastes overlord (`caldera` / `lava_wastes` /
 *   `dungeon`) sculpted with `VoxelV3RigKernel`, `AnatomyLoft`, and
 *   `JointConstraints`: massive cracked obsidian-basalt heavy armor plates over
 *   chest and colossal pauldrons (`metallic_forged`) split open by white-hot
 *   magma fissures (`emissive_rune`), a blazing trident solar-corona flame
 *   crown (`emissive_rune` + `translucent_crystal`), orbiting crimson-crystal
 *   ember shards (`orb_L`, `orb_R`), colossal molten-rock giant fists, and a
 *   swirling incandescent magma vortex pillar descending strictly flush to
 *   y = 0 on both LOD0 and LOD1.
 * - Directly binds Skill 13 material channels (`emissive_rune`,
 *   `translucent_crystal`, `metallic_forged`, and matte voxel) onto compiled
 *   mesh buffers, with strict `L = -X, R = +X` mirroring, detachable sockets
 *   (`hand.R`, `hand.L`, `back.high`, `head`), and `floating_ethereal` motion
 *   profile (`strideHz = 1.46`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  loftSocketPlug,
  sculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amorphous_slime_elemental",
  archetype: "amorphous_slime",
  intelligenceTier: "Medium",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3b2c24",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#ffb838",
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
        -0.088,
        0.176,
        0.154
      ],
      "max": [
        -0.022,
        0.242,
        0.198
      ]
    },
    "center": [
      -0.055,
      0.209,
      0.176
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.022,
    "pupilShape": "GlowingCore",
    "irisHex": "#fff4d0",
    "eyelidHex": "#2e2624",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.044,
        0.176,
        0.154
      ],
      "max": [
        0.11,
        0.242,
        0.198
      ]
    },
    "center": [
      0.077,
      0.209,
      0.176
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.022,
    "pupilShape": "GlowingCore",
    "irisHex": "#fff4d0",
    "eyelidHex": "#2e2624",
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


export const ASSET_ID = 'cfam_fire_elemental_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.022;

const RANKS = Object.freeze(['elite', 'cinder_warden', 'solar_lord']);
const FORMS = Object.freeze(['base', 'solar_corona']);
const COATS = Object.freeze([null, 'blue_plasma', 'ash_caldera']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'fire_elemental',
  rank: 'elite',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  for (const form of FORMS) {
    for (const regional of COATS) {
      const tuple = Object.freeze({
        familyId: 'fire_elemental',
        rank,
        specialty: null,
        form,
        regional,
      });
      ALL_COVERED_LOOKS.push(tuple);
      if (!(rank === 'elite' && form === 'base' && regional === null)) {
        EXPLICIT_LOOKS.push(tuple);
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'fire_elemental',
  speciesId: 'fire_elemental',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'fire_elemental',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

// Strictly whitelisted from CreatureActions.actionNames
export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.0,
  nightGlow: 0.95,
  moodTint: 'solar_flame',
});
export const INTELLIGENCE_TIER = 'Instinct';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 1.46,
  sway: 0.068,
  lateral: 0.042,
  counter: 0.085,
  tailLag: 0.44,
  crestLag: 0.28,
  breathHz: 0.42,
  breath: 0.022,
  curiosity: 0.16,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.44,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze']),
  eyeProfile: Object.freeze({ pupilShape: 'GlowingCore', nocturnalDilate: 0.0, nightGlow: 0.95, moodTint: 'solar_flame' }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -38.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0.06, -0.5, 0.2]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([-0.06, -0.5, 0.2]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 0.46, 0.04]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Evaluated surface painters (ALWAYS invoked immediately with (x, y, z) to return concrete hex)
const obsidianDarkPaint = paint('metal', 0x1e1a22);
const obsidianEdgePaint = paint('metal', 0x3a3240);
const basaltCharPaint = paint('plaster', 0x2b2429);
const basaltAshPaint = paint('plaster', 0x4a434a);
const emberCrimsonPaint = paint('glaze', 0xdc2626);
const flameOrangePaint = paint('glaze', 0xf97316);
const plasmaBluePaint = paint('glaze', 0x2563eb);

const PAL = Object.freeze({
  // Incandescent white-hot & solar-gold magma fissures (`emissive_rune`)
  magmaWhite: 0xfffbeb,
  magmaSolar: 0xfde047,
  magmaGold: 0xf59e0b,
  magmaRed: 0xef4444,
  // Blue-plasma variant accent
  plasmaCore: 0xe0f2fe,
  plasmaBright: 0x38bdf8,
  // Crimson translucent flame & ember shards (`translucent_crystal`)
  shardCrimson: 0xe11d48,
  shardAmber: 0xfb923c,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = COATS.includes(raw.regional) ? raw.regional : null;
  return { familyId: 'fire_elemental', rank, specialty: null, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.34, 0.42], ry: [-0.38, 0.38], rz: [-0.24, 0.24], bend: 0.34 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.3, 0.38], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.3, 0.42], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.36 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.6, 1.6], ry: [-0.5, 0.5], rz: [-0.95, 0.95], bend: 0.65 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.5, 1.2], ry: [-0.36, 0.36], rz: [-0.4, 0.4], bend: 0.6 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.6, 1.6], ry: [-0.5, 0.5], rz: [-0.95, 0.95], bend: 0.65 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.5, 1.2], ry: [-0.36, 0.36], rz: [-0.4, 0.4], bend: 0.6 }),
  orb_L: jointLimits('orb_L', false, { rx: [-0.4, 0.4], ry: [-0.52, 0.52], rz: [-0.4, 0.4] }),
  orb_R: jointLimits('orb_R', false, { rx: [-0.4, 0.4], ry: [-0.52, 0.52], rz: [-0.4, 0.4] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.36], ry: [-0.36, 0.36], rz: [-0.28, 0.28] }),
});

// Blazing elemental neck profile (z = -5..7)
const NECK_PROFILE = axialProfile([
  [-5, 75.0, 6.2, 5.8],
  [0, 78.5, 5.6, 5.4],
  [4, 82.0, 5.2, 5.0],
  [7, 84.5, 4.8, 4.8],
]);

// Material-aware bone sculptor: binds canonical semantic materials directly into compiled mesh buffers
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'ashlar') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => {
        if (typeof m === 'string' && m.length > 0) {
          return m === 'metallic_forged' ? 'forged_metal' : m;
        }
        return defaultMat;
      };
      const evalCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
      const point = (x, y, z, color, mat = defaultMat) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(mat));
      };
      const rod = (nodes, color, mat = defaultMat) => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0xf97316,
            colorFn: fn,
            matKey: safeMat(mat),
            stepsPerSeg: 36,
          }
        );
      };
      const loft = (profile, start, end, shade, mat = defaultMat) => {
        const mk = safeMat(mat);
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx);
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, mk);
            }
          }
        }
      };
      draw({ point, rod, loft });
    });
  };
}

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 'ashlar') {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  const r = Math.ceil(radius);
  const r2 = radius * radius;
  for (let dz = -r; dz <= r; dz++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy + dz * dz <= r2) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          const res = fn(x, y, z);
          if (res == null) continue;
          if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
          else point(x, y, z, res, mat);
        }
      }
    }
  }
}

function buildFireElementalEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const look = normalizeLook(ctx.look);
  const rigCtx = { ...ctx, lodLevel };
  const isPlasma = look.regional === 'blue_plasma';
  const isAsh = look.regional === 'ash_caldera';
  const isCinderWarden = look.rank === 'cinder_warden';
  const isSolarLord = look.rank === 'solar_lord';
  const isSolarCorona = look.form === 'solar_corona';
  const grandCorona = isSolarCorona || isSolarLord;

  const shadeObsidian = (x, y, z) => (isAsh ? basaltAshPaint(x, y, z) : obsidianDarkPaint(x, y, z));

  const shadeMagma = (x, y, z) => {
    if (isPlasma) return (y & 3) === 0 ? PAL.plasmaCore : PAL.plasmaBright;
    return (y & 3) === 0 ? PAL.magmaSolar : PAL.magmaGold;
  };

  const shadeFlameCrystal = (x, y, z) => (isPlasma ? plasmaBluePaint(x, y, z) : flameOrangePaint(x, y, z));

  const neck0Plug = loftSocketPlug(NECK_PROFILE, 0, -1, 0.34, 3);

  const rigHandle = rig(id, VOXEL_SIZE, 'slime_elemental', rigCtx, {
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  // 1. PELVIS: Swirling incandescent magma vortex pillar descending strictly flush to y = 0..2
  //    (uses matte basalt rock chunks + emissive_rune incandescent core + translucent_crystal outer flame spiral)
  partMat('pelvis', 'root', [0, 38, 0], [-16, 0, -16], [16, 48, 16], ({ point }) => {
    for (let y = 0; y <= 46; y++) {
      const t = y / 46;
      // Wide swirling magma base at y = 0..4 (preserves minY = 0 at LOD1 step = 2), tapering at waist then flaring to torso
      const baseFlare = y <= 8 ? (8 - y) * 0.65 : 0;
      const rOuter = 6.2 + t * 5.8 + baseFlare;
      const rCore = Math.max(2.6, rOuter * 0.58);
      const swirlAngle = y * 0.28;
      const ox = Math.sin(swirlAngle) * (1.8 * (1 - t));
      const oz = Math.cos(swirlAngle) * (1.8 * (1 - t));

      for (let x = -15; x <= 15; x++) {
        for (let z = -15; z <= 15; z++) {
          const dx = x - ox;
          const dz = z - oz;
          const dist = Math.hypot(dx, dz);
          if (dist > rOuter) continue;

          const ang = Math.atan2(dz, dx) + y * 0.22;
          const spiralBand = Math.sin(ang * 3);

          if (dist <= rCore) {
            point(x, y, z, shadeMagma(x, y, z), 'emissive_rune');
          } else if (spiralBand > 0.35 && y >= 4 && y <= 40) {
            point(x, y, z, basaltCharPaint(x, y, z), 'ashlar');
          } else {
            point(x, y, z, shadeFlameCrystal(x, y, z), 'translucent_crystal');
          }
        }
      }
    }
  });

  // 2. TORSO: Towering cracked volcanic obsidian-basalt heavy chestplate & colossal pauldrons
  //    with incandescent white-hot magma fissures (`metallic_forged` + `emissive_rune` + `translucent_crystal`)
  partMat('torso', 'pelvis', [0, 46, 0], [-26, 42, -16], [26, 98, 16], ({ point, rod }) => {
    for (let y = 43; y <= 78; y++) {
      const t = (y - 43) / 35;
      const rx = 10.0 + 9.2 * Math.pow(t, 0.72) * (1 - 0.12 * Math.max(0, t - 0.85) * 6);
      const rz = 8.4 + 4.4 * Math.sin(t * Math.PI * 0.82);
      for (let x = -20; x <= 20; x++) {
        for (let z = -13; z <= 14; z++) {
          const d = (x * x) / (rx * rx) + (z * z) / (rz * rz);
          if (d > 1.0) continue;

          const isFissure =
            (Math.abs(x) <= 2 && y >= 50 && y <= 74 && z >= 4)
            || (Math.abs(Math.abs(x) - Math.round((y - 48) * 0.45)) <= 1 && y >= 50 && y <= 72 && z >= 2)
            || (Math.abs(y - 62) <= 1 && Math.abs(x) <= 10 && z >= 3)
            || d < 0.62;

          if (isFissure) {
            point(x, y, z, shadeMagma(x, y, z), 'emissive_rune');
          } else {
            point(x, y, z, shadeObsidian(x, y, z), 'forged_metal');
          }
        }
      }
    }

    fillSphere(point, 0, 63, 12, isSolarLord ? 4.4 : 3.6, (x, y, z) => {
      const d = Math.hypot(x, y - 63, z - 12);
      if (d <= (isSolarLord ? 2.8 : 2.3)) return [PAL.magmaWhite, 'emissive_rune'];
      return [shadeFlameCrystal(x, y, z), 'translucent_crystal'];
    });

    for (const s of [-1, 1]) {
      rod(
        [
          [s * 14.0, 74.0, 0.0, 6.2],
          [s * 19.5, 76.5, -1.0, 5.4],
          [s * 22.0, 81.5, -2.5, 3.4],
        ],
        (x, y, z) => shadeObsidian(x, y, z),
        'forged_metal'
      );
      rod(
        [
          [s * 18.5, 78.5, -1.5, 2.2],
          [s * 21.5, 84.5, -4.5, 1.5],
        ],
        (x, y, z) => shadeFlameCrystal(x, y, z),
        'translucent_crystal'
      );
      if (isCinderWarden) {
        // Cinder Warden: towering forged-obsidian battlement shoulder-shield plates & twin back furnace stacks
        rod([[s * 18, 78, 2, 2.8], [s * 23, 88, 2, 2.0]], shadeObsidian, 'forged_metal');
        rod([[s * 10, 76, -11, 2.2], [s * 13, 89, -14, 1.6]], shadeObsidian, 'forged_metal');
        fillSphere(point, s * 13, 90, -14, 1.8, shadeMagma, 'emissive_rune');
      } else if (isSolarLord) {
        // Solar Lord: blazing circular solar-flare halo ring arching behind shoulders and head
        for (let deg = 10; deg <= 170; deg += 10) {
          const rad = (deg * Math.PI) / 180;
          const hx = Math.round(Math.cos(rad) * 20);
          const hy = Math.round(77 + Math.sin(rad) * 19);
          fillSphere(point, hx, hy, -12, 1.4, shadeMagma, 'emissive_rune');
        }
      }
    }
  });

  // 3. NECK_0: Incandescent magma collar rising into the elemental helm (z = 0..5)
  partMat('neck_0', 'torso', [0, 76, 0], [-8, 72, neck0Plug.from - 2], [8, 88, 9], ({ loft }) => {
    neck0Plug.draw(loft, () => [PAL.magmaGold, 'emissive_rune']);
    loft(NECK_PROFILE, 0, 5, (x, y, z) => [shadeMagma(x, y, z), 'emissive_rune']);
  });

  // 4. HEAD: Volcanic obsidian elemental visage, roaring molten furnace maw (direct voxel) &
  //    TOWERING TRIDENT SOLAR-CORONA FLAME CROWN (三叉日冕烈焰角冠)
  partMat('head', 'neck_0', [0, 82, 2], [-18, 78, -9], [18, 114, 15], ({ point, rod }) => {
    // Cracked obsidian helm & blazing elemental inner skull (y = 81..97, z = -5..11)
    for (let y = 81; y <= 97; y++) {
      const ty = (y - 81) / 16;
      const rx = 6.2 + 1.8 * Math.sin(ty * Math.PI);
      const rz = 6.6 + 1.4 * Math.sin(ty * Math.PI);
      for (let x = -9; x <= 9; x++) {
        for (let z = -6; z <= 12; z++) {
          const dz = z - 3.0;
          const d = (x * x) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d > 1.0) continue;

          // Roaring jagged molten furnace mouth slit & blazing elemental eyes (Turn 24 eye_cornea / eyelid_skin)
          const isMaw = z >= 8 && y >= 83 && y <= 87 && Math.abs(x) <= 4;
          const isEye = z >= 8 && y >= 90 && y <= 92 && Math.abs(x) >= 2 && Math.abs(x) <= 4;
          const isEyelid = z >= 7 && (
            ((y === 89 || y === 93) && Math.abs(x) >= 1 && Math.abs(x) <= 5)
            || (y >= 90 && y <= 92 && (Math.abs(x) === 1 || Math.abs(x) === 5))
          );
          const isBrowCrack = z >= 7 && y === 94 && Math.abs(x) <= 1;

          if (isEye) {
            point(x, y, z, PAL.magmaWhite, 'eye_luminous');
          } else if (isEyelid) {
            point(x, y, z, shadeObsidian(x, y, z), 'eyelid_skin');
          } else if (isMaw || isBrowCrack || d < 0.6) {
            point(x, y, z, shadeMagma(x, y, z), 'emissive_rune');
          } else {
            point(x, y, z, shadeObsidian(x, y, z), 'metallic_forged');
          }
        }
      }
    }

    // TRIDENT SOLAR-CORONA FLAME CROWN (central towering flame spire + paired curved obsidian-and-fire horns)
    // Central solar-corona prong
    rod(
      [
        [0, 96.0, 5.0, 2.2],
        [0, 103.5, 4.0, 1.8],
        [0, grandCorona ? 113.0 : 110.5, 2.0, 1.1],
      ],
      (x, y, z) => (y >= 102 ? PAL.magmaWhite : shadeMagma(x, y, z)),
      'emissive_rune'
    );
    // Translucent flame aura wrapping the central prong
    rod(
      [
        [0, 97.5, 3.0, 2.8],
        [0, 106.0, 1.0, 2.2],
        [0, 111.5, -1.5, 1.4],
      ],
      (x, y, z) => shadeFlameCrystal(x, y, z),
      'translucent_crystal'
    );
    // Paired curved trident outer crown horns (obsidian base erupting into blazing solar tips)
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 5.0, 94.5, 3.5, 2.1],
          [s * 10.5, 99.5, 2.5, 1.7],
          [s * 14.0, 106.5, 1.0, 1.3],
        ],
        (x, y, z) => shadeObsidian(x, y, z),
        'metallic_forged'
      );
      rod(
        [
          [s * 13.5, 105.5, 1.0, 1.6],
          [s * 15.5, grandCorona ? 112.5 : 110.0, -1.5, 1.1],
        ],
        (x, y, z) => shadeMagma(x, y, z),
        'emissive_rune'
      );
      rod(
        [
          [s * 11.0, 101.0, 0.5, 1.8],
          [s * 14.5, 108.5, -3.5, 1.2],
        ],
        (x, y, z) => shadeFlameCrystal(x, y, z),
        'translucent_crystal'
      );
      if (isSolarCorona) {
        // Unconditional solar_corona radiating plasma spikes distinct across all 3 ranks
        rod([[s * 8, 97, 3, 1.4], [s * 16, 102, 5, 1.0]], shadeMagma, 'emissive_rune');
        rod([[s * 6, 99, 1, 1.3], [s * 12, 111, 2, 0.9]], shadeMagma, 'emissive_rune');
      }
    }
  });

  // 5-6. ORBITING CRIMSON-CRYSTAL EMBER SHARDS (`orb_L`, `orb_R`) tethered by flame arcs to torso
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -28 : 12;
    const xHi = s < 0 ? -12 : 28;
    partMat(`orb_${side}`, 'torso', [s * 16, 62, -6], [xLo, 50, -16], [xHi, 74, 2], ({ point, rod }) => {
      // Flame-arc tether connecting into torso back so there is zero parent-child gap
      rod(
        [
          [s * 14.5, 62.0, -5.0, 1.5],
          [s * 20.5, 63.0, -9.5, 1.2],
          [s * 23.0, 64.0, -11.5, 1.0],
        ],
        (x, y, z) => shadeFlameCrystal(x, y, z),
        'translucent_crystal'
      );
      // Faceted crimson-crystal ember shard with incandescent white-hot core
      for (let dy = -6; dy <= 6; dy++) {
        const rad = Math.max(1, Math.round(3.6 - Math.abs(dy) * 0.52));
        for (let dx = -rad; dx <= rad; dx++) {
          for (let dz = -rad; dz <= rad; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= rad + 1) {
              const px = s * 23 + dx;
              const py = 64 + dy;
              const pz = -11 + dz;
              const isCore = Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && Math.abs(dy) <= 2;
              point(
                px,
                py,
                pz,
                isCore ? PAL.magmaWhite : PAL.shardCrimson,
                'translucent_crystal'
              );
            }
          }
        }
      }
    });
  }

  // 7. TAIL_0: Billowing rear flame-plume vortex train behind the torso/pelvis
  partMat('tail_0', 'pelvis', [0, 42, -9], [-12, 18, -24], [12, 56, -5], ({ rod }) => {
    rod(
      [
        [0, 43.0, -8.0, 5.2],
        [0, 36.0, -14.0, 4.4],
        [0, 27.0, -18.5, 3.2],
        [0, 20.0, -21.5, 2.0],
      ],
      (x, y, z) => shadeFlameCrystal(x, y, z),
      'translucent_crystal'
    );

  });

  // 8-11. COLOSSAL MOLTEN-ROCK ARMS & GIANT LAVA FISTS (`arm_{L,R}_{upper,lower}`, strict L = -X, R = +X)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xArmLo = s < 0 ? -34 : 10;
    const xArmHi = s < 0 ? -10 : 34;

    // Massive muscular molten upper arm wrapped in cracked obsidian bicep armor (y = 48..76)
    partMat(`arm_${side}_upper`, 'torso', [s * 17, 70, 0], [xArmLo, 46, -9], [xArmHi, 78, 10], ({ rod }) => {
      rod(
        [
          [s * 14.0, 71.0, 0.0, 5.8],
          [s * 17.5, 69.0, 0.5, 5.2],
          [s * 21.5, 60.0, 1.5, 4.8],
          [s * 23.0, 50.0, 3.0, 4.4],
        ],
        (x, y, z) => shadeMagma(x, y, z),
        'emissive_rune'
      );
      // Cracked obsidian bicep armor band wrapping the outer arm
      rod(
        [
          [s * 20.5, 65.0, 1.0, 5.4],
          [s * 23.5, 57.0, 2.0, 5.0],
        ],
        (x, y, z) => shadeObsidian(x, y, z),
        'metallic_forged'
      );
    });

    // Colossal cracked-obsidian gauntlet & HUGE GLOWING LAVA GIANT FIST (y = 22..53; hand.L / hand.R clear)
    partMat(`arm_${side}_lower`, `arm_${side}_upper`, [s * 23, 50, 3], [xArmLo, 20, -6], [xArmHi, 58, 18], ({ point, rod }) => {
      // Heavy cracked obsidian forearm bracer over blazing lava core
      rod(
        [
          [s * 22.5, 53.0, 2.5, 5.0],
          [s * 23.5, 48.0, 3.5, 4.8],
          [s * 24.5, 41.0, 5.5, 5.4],
          [s * 25.0, 32.0, 8.0, 6.0],
        ],
        (x, y, z) => shadeObsidian(x, y, z),
        'metallic_forged'
      );
      // Glowing incandescent lava fissures & giant fist knuckles (y = 22..35, z = 6..15)
      fillSphere(point, s * 25, 29, 9, 6.2, (x, y, z) => {
        const d = Math.hypot(x - s * 25, y - 29, z - 9);
        const isKnuckle = z >= 12 && y <= 31 && y >= 25;
        const isCrack = ((x + y + z) & 3) === 0 || d < 4.0;
        if (isKnuckle || isCrack) return [shadeMagma(x, y, z), 'emissive_rune'];
        return [shadeObsidian(x, y, z), 'metallic_forged'];
      });
      // Jagged obsidian knuckle spikes on the massive lava fist
      for (const fz of [8, 11, 14]) {
        rod(
          [
            [s * 25.5, 26.5, fz, 1.5],
            [s * 26.5, 22.5, fz + 1.5, 1.0],
          ],
          (x, y, z) => shadeMagma(x, y, z),
          'emissive_rune'
        );
      }
    });
  }

  const handle = rigHandle.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelStats = handle.stats;
    handle.object3D.userData.familyLook = look;
  }

  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildFireElementalEliteRig(ASSET_ID, ctx);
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

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildFireElementalEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.74, y: 0, z: -0.54 }),
  max: Object.freeze({ x: 0.74, y: 2.52, z: 0.42 }),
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
  makeRigidSocket('hand.R', 'arm_R_lower', 0.06, -0.5, 0.2),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.06, -0.5, 0.2),
  makeRigidSocket('back.high', 'torso', 0, 0.52, -0.32),
  makeRigidSocket('head', 'head', 0, 0.46, 0.04),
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

const FIRE_ELEMENTAL_ELITE_ARCHETYPE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '熔核火元素领主',
  nameEn: 'Molten Core Fire Elemental Lord Elite',
  lore: '诞生于活火山口、炽热熔岩荒原与地心遗迹深处的精英阶火元素领主，披挂裂岩黑曜石熔岩重甲肩胸，裂隙透出白炽熔浆，冠顶三叉日冕烈焰角冠，周身环绕浮动赤晶余烬片，以粗壮熔岩巨拳与直抵地面的炽热旋涡熔柱碾碎一切敌手。',
  tags: ['creature', 'fauna', 'fire_elemental', 'floating_ethereal', 'elite', 'caldera', 'lava_wastes', 'dungeon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'floating_ethereal',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 14,
    maxHp: 192,
    ac: 18,
    speed: 9.6,
    abilities: { STR: 21, DEX: 14, CON: 20, INT: 12, WIS: 14, CHA: 16 },
    actions: ['special', 'attack_claw_r', 'attack_charge', 'roar'],
    xpReward: 1080,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildFireElementalEliteRig(ASSET_ID, {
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.11, 0.154, 0.11]),
      max: Object.freeze([0, 0.264, 0.198]),
    }),
    center: Object.freeze([-0.055, 0.209, 0.165]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'GlowingCore',
    irisHex: 0xfff4d0,
    eyelidHex: 0x2e2624,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.022, 0.154, 0.11]),
      max: Object.freeze([0.132, 0.264, 0.198]),
    }),
    center: Object.freeze([0.077, 0.209, 0.165]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'GlowingCore',
    irisHex: 0xfff4d0,
    eyelidHex: 0x2e2624,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '熔核火元素领主',
  nameEn: 'Molten Core Fire Elemental Lord Elite',
  lore: '诞生于活火山口、炽热熔岩荒原与地心遗迹深处的精英阶火元素领主，披挂裂岩黑曜石熔岩重甲肩胸，裂隙透出白炽熔浆，冠顶三叉日冕烈焰角冠，周身环绕浮动赤晶余烬片，以粗壮熔岩巨拳与直抵地面的炽热旋涡熔柱碾碎一切敌手。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze(['creature', 'fauna', 'fire_elemental', 'floating_ethereal', 'elite', 'solar_lord', 'caldera', 'lava_wastes', 'dungeon']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sockets: CREATURE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'floating_ethereal',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'fire_elemental',
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  archetype: FIRE_ELEMENTAL_ELITE_ARCHETYPE,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
