/**
 * @file src/content/packs/fauna/coastal_and_abyssal_monsters/cfam_mar_storm_siren_harpy.js
 * Coastal cliff & tide-cave monster for `coastal_saltmarsh_harbor`:
 *   Storm Siren Harpy (~1.95m tall, ~2.55m sweeping wingspan).
 *
 * Sculptural anatomy:
 * - Graceful storm-slate & iridescent sea-foam winged coastal cliff siren
 *   with two-segment sweeping scalloped wing-pinions (`feather`).
 * - Pale storm-kissed alabaster-teal torso & sculpted siren visage (`skin_living`),
 *   iridescent feather collar mantle, and a glowing sea-pearl throat brooch
 *   nested cleanly at the clavicle (`emissive_rune`).
 * - Sweeping wind-tossed storm-slate & cyan plume mane (`feather`) crowned by a
 *   dramatic branching rose-coral crown crest (`glaze`, peaking at y = 78 -> 1.95m).
 * - Long forked storm-petrel tailfan (`feather`) streaming behind feathered hips.
 * - Feathered upper thighs descending to dark sea-slate scaled shins and broad
 *   webbed raptor talon feet (`scale`, grounded at y = 0..2 at LOD0 & LOD1).
 * - Pure JS (zero `three` imports), canonical semantic materials only,
 *   6-connected bones, strict `drawCalls <= 18`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'cfam_mar_storm_siren_harpy';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
const ASSET_NAME_ZH = '岚潮塞壬海妖';
const ASSET_NAME_EN = 'Storm Siren Harpy';
const ASSET_LORE_ZH =
  '栖息咸沼海崖与礁洞之间的风暴塞壬，展翼如海沫与暴云交织的层叠羽扇，额生玫瑰珊瑚棘冠，喉嵌幽亮海珠胸针，下化覆鳞蹼爪立足礁巅。';

const VOXEL_SIZE_METERS = 0.025;

const CANONICAL_MATERIALS = new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'eye_luminous',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

function checkMat(matKey, fallback) {
  const k = matKey ?? fallback;
  if (!CANONICAL_MATERIALS.has(k)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

function makeWorldSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'feather') => {
    const safeDef = checkMat(defaultMat);
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const inLat = (x, y, z) =>
        x >= lo[0] && x <= hi[0] && y >= lo[1] && y <= hi[1] && z >= lo[2] && z <= hi[2];
      const resolveCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);

      const point = (x, y, z, col, mat = safeDef) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        if (!inLat(ix, iy, iz)) return;
        const c = resolveCol(col, ix, iy, iz);
        if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, checkMat(mat, safeDef));
      };

      const box = (x0, y0, z0, x1, y1, z1, col, mat = safeDef) => {
        const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
        const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
        const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
        const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
        const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
        const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
        const mk = checkMat(mat, safeDef);
        for (let y = ay0; y <= ay1; y += 1) {
          for (let z = az0; z <= az1; z += 1) {
            for (let x = ax0; x <= ax1; x += 1) {
              const c = resolveCol(col, x, y, z);
              if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
            }
          }
        }
      };

      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat = safeDef) => {
        const ix0 = Math.max(lo[0], Math.floor(cx - rx - 1));
        const ix1 = Math.min(hi[0], Math.ceil(cx + rx + 1));
        const iy0 = Math.max(lo[1], Math.floor(cy - ry - 1));
        const iy1 = Math.min(hi[1], Math.ceil(cy + ry + 1));
        const iz0 = Math.max(lo[2], Math.floor(cz - rz - 1));
        const iz1 = Math.min(hi[2], Math.ceil(cz + rz + 1));
        const mk = checkMat(mat, safeDef);
        const irx = 1 / Math.max(0.5, rx);
        const iry = 1 / Math.max(0.5, ry);
        const irz = 1 / Math.max(0.5, rz);
        for (let y = iy0; y <= iy1; y += 1) {
          const dy = (y - cy) * iry;
          const dy2 = dy * dy;
          if (dy2 > 1.02) continue;
          for (let z = iz0; z <= iz1; z += 1) {
            const dz = (z - cz) * irz;
            const dyz2 = dy2 + dz * dz;
            if (dyz2 > 1.02) continue;
            for (let x = ix0; x <= ix1; x += 1) {
              const dx = (x - cx) * irx;
              if (dx * dx + dyz2 <= 1.0) {
                const c = resolveCol(col, x, y, z);
                if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
              }
            }
          }
        }
      };

      const sweep = (nodes, col, mat = safeDef) => {
        const mk = checkMat(mat, safeDef);
        for (let i = 0; i < nodes.length - 1; i += 1) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const steps = Math.max(2, Math.ceil(dist * 2.5));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const cx = a[0] + (b[0] - a[0]) * t;
            const cy = a[1] + (b[1] - a[1]) * t;
            const cz = a[2] + (b[2] - a[2]) * t;
            const rx = a[3] + (b[3] - a[3]) * t;
            const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
            const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
            ellipsoid(cx, cy, cz, rx, ry, rz, col, mk);
          }
        }
      };

      drawFn({ g, point, box, ellipsoid, sweep });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Iridescent sea-foam & storm-slate plumage, alabaster-teal skin, rose-coral crown & pearl brooch
const slateDark = paint('fur', 0x203347, { variance: 0.08 });
const slateMid = paint('fur', 0x35516e, { variance: 0.09 });
const slateMist = paint('fur', 0x52738f, { variance: 0.08 });
const foamDeep = paint('fur', 0x3aa39f, { variance: 0.08 });
const foamBright = paint('fur', 0x6fd9ce, { variance: 0.07 });
const foamCrest = paint('fur', 0xc9f7f2, { variance: 0.05 });
const sirenSkin = paint('plaster', 0x99c4c2, { variance: 0.06 });
const sirenSkinShade = paint('plaster', 0x6d999b, { variance: 0.06 });
const coralBase = paint('glaze', 0xc94e52, { variance: 0.07 });
const coralRose = paint('glaze', 0xeb8d88, { variance: 0.07 });
const coralTip = paint('glaze', 0xf2dcd6, { variance: 0.05 });
const talonDark = paint('scale', 0x293f4a, { variance: 0.07 });
const talonMid = paint('scale', 0x43636e, { variance: 0.08 });

const pearlEyeGlow = (x, y) => {
  if (y === 63 && Math.abs(x) === 3) return 0xe8fffc;
  if (y === 62 && Math.abs(x) === 3) return 0x82fff2;
  return 0x24c7be;
};

const pearlBroochGlow = (x, y) => {
  if (x === 0 && y === 52) return 0xf2fffd;
  if (Math.abs(x) <= 1 && y >= 51 && y <= 52) return 0x8cfff4;
  return 0x29cfc4;
};

function skinShade(x, y, z) {
  return z < 0 || y < 38 ? sirenSkinShade(x, y, z) : sirenSkin(x, y, z);
}

function wingPlumeColor(spanT, heightT, x, y, z) {
  // Leading edge crest glows pale sea-foam; mid coverts shimmer iridescent aqua; primary tips storm-slate!
  const bar = Math.sin(spanT * 18 + heightT * 3.0);
  if (heightT > 0.84) return foamCrest(x, y, z);
  if (heightT > 0.62) return bar > 0.25 ? foamBright(x, y, z) : foamDeep(x, y, z);
  if (heightT > 0.34) return bar > 0.15 ? slateMist(x, y, z) : slateMid(x, y, z);
  return bar > 0.35 ? slateMid(x, y, z) : slateDark(x, y, z);
}

function bodyPlumeShade(x, y, z) {
  const wave = Math.sin(x * 0.6 + y * 0.5 + z * 0.4);
  if (wave > 0.55) return foamBright(x, y, z);
  if (wave > 0.05) return foamDeep(x, y, z);
  if (wave < -0.55) return slateDark(x, y, z);
  return slateMid(x, y, z);
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'siren_avian',
  archetype: 'avian',
  intelligenceTier: 'High',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.9,
  moodTint: Object.freeze([0.48, 0.98, 0.94]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.05, 0.125]),
      max: Object.freeze([-0.025, 0.125, 0.2]),
    }),
    center: Object.freeze([-0.0625, 0.0875, 0.1625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#72fff0',
    eyelidHex: '#203347',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.025, 0.05, 0.125]),
      max: Object.freeze([0.1, 0.125, 0.2]),
    }),
    center: Object.freeze([0.0625, 0.0875, 0.1625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#72fff0',
    eyelidHex: '#203347',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#203347',
      eyelidHex: '#6d999b',
    },
    mouth: {
      bone: 'head',
      lipHex: '#4f7a85',
      backingHex: '#1b2c3b',
    },
    overlays: {
      eyeGlow01: 0.9,
      eyeGlowHex: '#72fff0',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_wing_gust',
  'attack',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: 1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['preen', 'doze', 'flee_panic']),
  idle: 'perch',
  strideHz: 1.25,
  sway: 0.065,
  lateral: 0.032,
  counter: 0.12,
  tailLag: 0.28,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.014,
  curiosity: 0.28,
  windup: 0.36,
  strike: 0.2,
  recovery: 0.4,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'coastal_storm_siren',
    look: Object.freeze({ familyId: 'storm_siren_harpy', rank: 'elite', form: 'coral_crown_harpy', regional: BIOME_ID }),
    structuralSummary: 'Iridescent sea-foam and storm-slate winged coastal siren with sweeping scalloped wing-pinions, rose-coral crown crest, glowing sea-pearl throat brooch, forked tailfan, and webbed talon feet.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.2875, y: 0, z: -0.525 }),
  max: Object.freeze({ x: 1.2875, y: 1.975, z: 0.525 }),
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
    tag: 'coastal_monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_pearl_brooch', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.36, z: 0.18 }) }),
  Object.freeze({ id: 'socket_wing_l_tip', bone: 'wing_L_outer', offset: Object.freeze({ x: -0.58, y: 0.22, z: -0.18 }) }),
  Object.freeze({ id: 'socket_wing_r_tip', bone: 'wing_R_outer', offset: Object.freeze({ x: 0.58, y: 0.22, z: -0.18 }) }),
]);

// Total drawCalls: pelvis(1: feather) + torso(3: skin_living,feather,emissive_rune) +
// neck(1: skin_living) + head(4: skin_living,glaze,feather,emissive_rune) +
// wing_L_inner(1: feather) + wing_L_outer(1: feather) + wing_R_inner(1: feather) + wing_R_outer(1: feather) +
// tail(1: feather) + leg_L_upper(1: feather) + leg_R_upper(1: feather) + leg_L_lower(1: scale) + leg_R_lower(1: scale) = 18 <= 18
export function buildStormSirenHarpyVisual(ctx = {}) {
  const safeCtx = ctx?.motionFit === null ? { ...ctx, motionFit: undefined } : ctx;
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'avian', safeCtx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.25, 0.28], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.36 },
      neck: { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.44 },
      head: { rx: [-0.34, 0.34], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.54 },
      wing_L_inner: { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.65, 0.55], bend: 0.85 },
      wing_R_inner: { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.55, 0.65], bend: 0.85 },
      wing_L_outer: { rx: [-0.35, 0.35], ry: [-0.3, 0.3], rz: [-0.75, 0.45], bend: 0.85 },
      wing_R_outer: { rx: [-0.35, 0.35], ry: [-0.3, 0.3], rz: [-0.45, 0.75], bend: 0.85 },
      tail: { rx: [-0.35, 0.3], ry: [-0.35, 0.35], rz: [-0.18, 0.18], bend: 0.46 },
      leg_L_upper: { rx: [-0.48, 0.42], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_R_upper: { rx: [-0.48, 0.42], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_L_lower: { rx: [-0.15, 0.6], ry: [-0.15, 0.15], rz: [-0.12, 0.12] },
      leg_R_lower: { rx: [-0.15, 0.6], ry: [-0.15, 0.15], rz: [-0.12, 0.12] },
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS (1 drawCall: feather skirt)
  part('pelvis', 'root', [0, 31, 0], [-11, 21, -10], [11, 37, 8], ({ ellipsoid, sweep }) => {
    ellipsoid(0, 31, 0, 7.6, 5.2, 6.2, bodyPlumeShade, 'feather');
    // Layered scalloped hip-plume skirt flaring softly downward
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 5.2, 31, 1, 3.6, 3.4, 4.0],
          [s * 7.2, 25, -1, 3.0, 3.6, 3.6],
          [s * 8.2, 22, -3, 2.0, 2.4, 2.4],
        ],
        (x, y, z) => (y <= 24 ? foamBright(x, y, z) : slateMid(x, y, z)),
        'feather'
      );
    }
  }, 'feather');

  // 2. TORSO (3 drawCalls: skin_living + feather shoulder mantle + emissive_rune sea-pearl throat brooch!)
  part('torso', 'pelvis', [0, 35, 0], [-13, 33, -9], [13, 57, 9], ({ sweep, ellipsoid, box }) => {
    // Slender arched alabaster-teal siren torso
    sweep(
      [
        [0, 35, 0, 5.6, 4.2, 4.8],
        [0, 42, 0.8, 5.4, 4.4, 4.6],
        [0, 49, 1.2, 7.2, 5.2, 5.4],
        [0, 54, 0.5, 6.6, 3.8, 4.8],
      ],
      skinShade,
      'skin_living'
    );
    // Iridescent sea-foam & storm-slate feather collar mantle draping shoulders & upper back!
    ellipsoid(0, 51, -2.5, 9.6, 5.4, 5.6, bodyPlumeShade, 'feather');
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 5.5, 53, 2.2, 3.2, 2.4, 2.8],
          [s * 9.5, 51, 0, 3.4, 2.6, 3.2],
          [s * 11, 46, -2.5, 2.6, 3.2, 2.8],
        ],
        (x, y, z) => (y >= 51 ? foamCrest(x, y, z) : foamBright(x, y, z)),
        'feather'
      );
    }
    // Lower waist scalloped feather transition blending torso naturally into hip plumage
    ellipsoid(0, 36.2, 0, 6.9, 2.6, 5.4, slateMid, 'feather');
    for (const wx of [-5, -2, 2, 5]) {
      sweep([[wx, 37, 4.2, 1.5, 1.6, 1.4], [wx, 34.5, 4.8, 1.1, 1.4, 1.2]], foamBright, 'feather');
    }

    // Faceted round luminous SEA-PEARL THROAT BROOCH gleaming smoothly at clavicle (`emissive_rune`)
    ellipsoid(0, 51.5, 6.2, 2.2, 2.2, 1.5, pearlBroochGlow, 'emissive_rune');
    box(-1, 51.5, 7.2, 1, 52, 7.8, () => 0xf2fffd, 'emissive_rune');
  }, 'skin_living');

  // 3. NECK (1 drawCall: skin_living)
  part('neck', 'torso', [0, 54, 0], [-4, 52, -4], [4, 61, 4], ({ sweep }) => {
    sweep(
      [
        [0, 53, 0.4, 2.8, 2.4, 2.8],
        [0, 59, 1.0, 2.4, 2.4, 2.5],
      ],
      skinShade,
      'skin_living'
    );
  }, 'skin_living');

  // 4. HEAD (4 drawCalls: skin_living + glaze rose-coral crown + feather plume mane + emissive_rune eyes)
  part('head', 'neck', [0, 58, 1], [-12, 56, -13], [12, 78, 11], ({ ellipsoid, sweep, box }) => {
    // Sculpted siren head & tapered jaw
    ellipsoid(0, 62.5, 1.4, 5.0, 5.6, 5.2, skinShade, 'skin_living');
    box(-2.5, 58, 3.5, 2.5, 61, 6.2, sirenSkin, 'skin_living');
    // Subtle cheek/ear fin-frills on skin
    for (const s of [-1, 1]) {
      box(s * 4.5, 60.5, 0, s * 6, 62.5, 2.5, sirenSkinShade, 'skin_living');
    }

    // Sweeping wind-tossed storm-slate & sea-foam plume hair/mane trailing backward (`feather`)
    ellipsoid(0, 65.5, -0.5, 5.8, 4.4, 5.6, slateMid, 'feather');
    sweep(
      [
        [0, 65, -3.5, 5.6, 4.4, 4.4],
        [0, 62, -7.5, 4.8, 4.0, 3.8],
        [0, 58, -10.5, 3.2, 3.0, 2.6],
      ],
      (x, y, z) => (y >= 63 ? foamBright(x, y, z) : (z <= -8 ? foamDeep(x, y, z) : slateDark(x, y, z))),
      'feather'
    );
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 4.8, 63, 0, 2.2, 2.8, 2.4],
          [s * 6.8, 60, -4, 1.9, 2.4, 2.2],
          [s * 8.0, 57, -7, 1.3, 1.8, 1.5],
        ],
        foamBright,
        'feather'
      );
    }

    // Dramatic branching forked ROSE-CORAL CROWN CREST peaking at y = 78 -> 1.95m! (`glaze`)
    const prongs = [
      { pts: [[0, 67.5, 3.0, 1.5], [0, 72, 3.5, 1.2], [-1.5, 76, 3.4, 1.0], [-2.0, 78, 3.2, 0.9]] },
      { pts: [[0, 72, 3.5, 1.2], [1.8, 75.5, 3.3, 1.0], [2.2, 77.5, 3.0, 0.9]] },
      { pts: [[-3.2, 67, 2.2, 1.4], [-6.8, 71.5, 1.5, 1.15], [-9.2, 75.5, 0.5, 0.95]] },
      { pts: [[-6.8, 71.5, 1.5, 1.0], [-7.5, 74.5, 2.8, 0.85]] },
      { pts: [[3.2, 67, 2.2, 1.4], [6.8, 71.5, 1.5, 1.15], [9.2, 75.5, 0.5, 0.95]] },
      { pts: [[6.8, 71.5, 1.5, 1.0], [7.5, 74.5, 2.8, 0.85]] },
      { pts: [[-5.0, 66, -0.5, 1.25], [-9.8, 68.5, -2.5, 0.95]] },
      { pts: [[5.0, 66, -0.5, 1.25], [9.8, 68.5, -2.5, 0.95]] },
    ];
    for (const p of prongs) {
      sweep(p.pts, (_x, y) => (y >= 74 ? coralTip(_x, y, 0) : (y >= 70 ? coralRose(_x, y, 0) : coralBase(_x, y, 0))), 'glaze');
    }

    // Haunting glowing pearl-aqua siren eyes (2 vox deep, smooth iris gradient!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -4 : 2;
      const ex1 = s < 0 ? -2 : 4;
      box(ex0, 62, 5.2, ex1, 63, 6.8, pearlEyeGlow, 'eye_luminous');
    }
  }, 'skin_living');

  // 5. SWEEPING TWO-SEGMENT SCALLOPED WING-PINIONS (4 x 1 = 4 drawCalls, span ~2.55m -> x = -51..51!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Inner wing (shoulder -> mid-wing wrist arch)
    const iPivot = [s * 8, 50, -1];
    const iLo = s < 0 ? [-31, 29, -15] : [6, 29, -15];
    const iHi = s < 0 ? [-6, 65, 5] : [31, 65, 5];

    part(`wing_${side}_inner`, 'torso', iPivot, iLo, iHi, ({ sweep, box }) => {
      // Strong curved wing-arm leading bone arching upward & outward
      sweep(
        [
          [s * 8, 50, -1, 2.8, 2.8, 2.8],
          [s * 16, 56, -1.5, 2.6, 2.8, 2.6],
          [s * 24, 60, -2.5, 2.4, 2.6, 2.6],
          [s * 30, 60, -3.5, 2.2, 2.4, 2.4],
        ],
        foamCrest,
        'feather'
      );
      // Scalloped secondary feather fan hanging cleanly below leading arch (2 vox thick!)
      for (let ax = 10; ax <= 30; ax += 1) {
        const t = (ax - 10) / 20;
        const yTop = Math.round(51 + Math.sin(t * Math.PI * 0.65) * 9);
        const scallop = Math.round(Math.abs(Math.sin(t * Math.PI * 5)) * 3.5);
        const yBot = Math.round(32 + t * 5 + scallop);
        const zBack = Math.round(-2 - t * 3 - (1 - t) * 4);
        for (let y = yBot; y <= yTop; y += 1) {
          const ht = (y - yBot) / Math.max(1, yTop - yBot);
          const col = wingPlumeColor(t * 0.48, ht, s * ax, y, zBack);
          box(s * ax, y, zBack - 1, s * ax, y, zBack + 1, col, 'feather');
        }
      }
    }, 'feather');

    // Outer wing (sweeping grand primary pinion blades arching wide to x = ±51 -> 2.55m span!)
    const oPivot = [s * 29, 60, -3.5];
    const oLo = s < 0 ? [-51, 31, -22] : [27, 31, -22];
    const oHi = s < 0 ? [-27, 73, 2] : [51, 73, 2];

    part(`wing_${side}_outer`, `wing_${side}_inner`, oPivot, oLo, oHi, ({ sweep, box }) => {
      // Sweeping outer leading edge pinion arc rising to y = 70!
      sweep(
        [
          [s * 28, 60, -3.5, 2.2, 2.4, 2.4],
          [s * 36, 65, -5.5, 2.0, 2.2, 2.2],
          [s * 44, 68, -8.5, 1.8, 1.9, 1.9],
          [s * 50, 71, -12.0, 1.3, 1.4, 1.5],
        ],
        foamCrest,
        'feather'
      );
      // Bold overlapping scalloped primary flight feathers fanning rearward & downward
      for (let k = 0; k < 6; k += 1) {
        const t = k / 5;
        const bx = s * (30 + t * 19);
        const by = 60 + Math.round(t * 10);
        const bz = -4 - t * 7.5;
        const tx = s * (29 + t * 21.5);
        const ty = 34 + t * 22;
        const tz = -12 - t * 8.5;
        sweep(
          [
            [bx, by, bz, 1.8, 1.8, 1.8],
            [(bx + tx) * 0.5, (by + ty) * 0.5, (bz + tz) * 0.5, 1.8, 1.8, 1.6],
            [tx, ty, tz, 1.1, 1.4, 1.2],
          ],
          (x, y, z) => {
            const ht = (y - ty) / Math.max(1, by - ty);
            return wingPlumeColor(0.5 + t * 0.5, ht, x, y, z);
          },
          'feather'
        );
      }
      // Solid inner web membrane bridging leading feathers so no gaps appear at LOD1
      for (let ax = 28; ax <= 46; ax += 1) {
        const t = (ax - 28) / 18;
        const yTop = Math.round(60 + t * 9);
        const yBot = Math.round(41 + t * 12);
        const zMid = Math.round(-4 - t * 6);
        for (let y = yBot; y <= yTop; y += 1) {
          const ht = (y - yBot) / Math.max(1, yTop - yBot);
          box(s * ax, y, zMid - 1, s * ax, y, zMid + 1, wingPlumeColor(0.5 + t * 0.35, ht, s * ax, y, zMid), 'feather');
        }
      }
    }, 'feather');
  }

  // 6. FORKED STORM-PETREL TAILFAN (1 drawCall: feather, reaches z = -31!)
  part('tail', 'pelvis', [0, 30, -5], [-14, 14, -31], [14, 34, -2], ({ sweep }) => {
    // Central covert tail wedge
    sweep(
      [
        [0, 30, -4, 4.8, 2.2, 4.0],
        [0, 26, -11, 5.2, 2.0, 4.4],
        [0, 23, -17, 3.6, 1.6, 3.4],
      ],
      slateMid,
      'feather'
    );
    // Dramatic forked outer tail-streamers sweeping down and rearward
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 3.5, 29, -6, 2.4, 1.8, 2.8],
          [s * 7.5, 24, -15, 2.2, 1.6, 2.4],
          [s * 10.5, 19, -24, 1.8, 1.5, 2.0],
          [s * 12.2, 16, -29.5, 1.2, 1.2, 1.4],
        ],
        (x, y, z) => (z <= -22 ? foamCrest(x, y, z) : (z <= -14 ? foamBright(x, y, z) : slateDark(x, y, z))),
        'feather'
      );
    }
  }, 'feather');

  // 7. HARPY LEGS: feathered upper thighs (feather) + scaled shins & webbed raptor talons (scale, y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const hip = [s * 5.2, 28, 0];
    const uLo = s < 0 ? [-11, 14, -6] : [1, 14, -6];
    const uHi = s < 0 ? [-1, 33, 6] : [11, 33, 6];

    part(`leg_${side}_upper`, 'pelvis', hip, uLo, uHi, ({ sweep, ellipsoid }) => {
      sweep(
        [
          [s * 5.2, 29, 0, 4.2, 4.4, 4.4],
          [s * 5.8, 22, 1, 3.6, 3.8, 3.8],
          [s * 6.0, 15, -1, 2.8, 2.8, 3.0],
        ],
        bodyPlumeShade,
        'feather'
      );
      // Flared feathery thigh ruff cuff at knee
      ellipsoid(s * 6, 17, -1, 3.4, 2.6, 3.4, foamBright, 'feather');
    }, 'feather');

    const knee = [s * 6, 15, -1];
    const lLo = s < 0 ? [-13, 0, -9] : [1, 0, -9];
    const lHi = s < 0 ? [-1, 18, 12] : [13, 18, 12];

    part(`leg_${side}_lower`, `leg_${side}_upper`, knee, lLo, lHi, ({ sweep, box }) => {
      // Digitigrade raptor-scaled sea-bird shin descending cleanly to ground
      sweep(
        [
          [s * 6.0, 16, -1, 2.4, 2.4, 2.6],
          [s * 6.2, 9, -2.5, 2.2, 2.4, 2.4],
          [s * 6.4, 3, -0.5, 2.5, 2.2, 2.8],
        ],
        talonMid,
        'scale'
      );
      // Broad splayed webbed raptor talon foot pad (solid 2 vox thick at y = 0..2 for LOD0 & LOD1 exact grounding!)
      const fx0 = s < 0 ? -11 : 2;
      const fx1 = s < 0 ? -2 : 11;
      box(fx0, 0, -3, fx1, 2, 5, talonDark, 'scale');
      // Three spread clawed webbed toes forward
      const txList = s < 0 ? [-11, -7, -2] : [2, 7, 11];
      for (const tx of txList) {
        box(tx - 1, 0, 4, tx + 1, 2, 9, talonMid, 'scale');
        box(tx, 0, 9, tx, 1, 11, talonDark, 'scale');
      }
      // Webbing membrane between toes at y = 0..1
      box(fx0 + 1, 0, 4, fx1 - 1, 1, 8, foamDeep, 'scale');
      // Rear gripping dew-claw spur for balance & authentic raptor silhouette
      box(s * 6 - 1, 0, -8, s * 6 + 1, 2, -2, talonDark, 'scale');
    }, 'scale');
  }

  const handle = r.complete();
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 7,
      maxHp: 96,
      ac: 15,
      speed: 10.5,
      abilities: { STR: 13, DEX: 18, CON: 13, INT: 12, WIS: 14, CHA: 16 },
      actions: ['siren_tempest_song', 'wing_gale_slash', 'reef_talon_dive'],
      xpReward: 820,
    },
    buildRigFn() {
      return buildStormSirenHarpyVisual();
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      return rigHandle?.animate?.(elapsed, animState) ?? null;
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  subBiomeId: BIOME_ID,
  subBiomes: Object.freeze([BIOME_ID, 'coastal_harbor']),
  tier: 2,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'coastal', 'monster', 'siren', 'harpy', 'avian', BIOME_ID]),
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
    declaredPrimitives: 13,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['feather', 'skin_living', 'glaze', 'scale', 'emissive_rune', 'eye_luminous']),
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
    elevationDeg: 18,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.975,
      width: 2.575,
      bodyLength: 1.05,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'High',
    tier: 2,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildStormSirenHarpyVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
