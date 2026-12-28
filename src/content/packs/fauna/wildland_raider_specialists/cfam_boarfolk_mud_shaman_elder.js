/**
 * @file src/content/packs/fauna/wildland_raider_specialists/cfam_boarfolk_mud_shaman_elder.js
 * T2/T3 Monster Camp Tactical Specialist (`Shaman`) for `boarfolk_mud_stockade`:
 *   Boarfolk Mud Shaman Elder (~1.88m tall).
 *
 * Sculptural anatomy (0.020m voxel pitch, 12-bone humanoid rig, drawCalls === 18):
 * - Hunched weathered Boarfolk elder mystic with dark mud-umber bristled hide (`skin_living`),
 *   rounded elder shoulder hump, protruding pig-snout & lower ivory tusk nubs.
 * - Crowned with an oversized sun-bleached giant tusked-boar skull headdress (`ashlar`)
 *   featuring sweeping curved side-tusks and deep hollow eye sockets over squinting glowing amber eyes.
 * - Moss-draped tattered ritual cloak (`fabric`) heavily festooned with thick emerald-olive
 *   hanging swamp-moss curtains and tendrils (`foliage`).
 * - Prominent looped bone-bead fetish necklace (`ashlar`) across chest cradling a radiant
 *   glowing amber spirit amulet (`emissive_rune`).
 * - Gnarled bog-oak shaman totem staff (`timber`) topped with curved bone-claw prongs (`ashlar`)
 *   held in the right hand; thick mud-caked cloven trotter boots grounded at `y = 0` at LOD0 & LOD1.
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

export const ASSET_ID = 'cfam_boarfolk_mud_shaman_elder';
export const CAMP_ROLE = 'Shaman';
export const CAMP_ROLE_ID = 'shaman';
export const BIOME_ID = 'marsh_fen';
const ASSET_NAME_ZH = '野猪人泥沼萨满长老';
const ASSET_NAME_EN = 'Boarfolk Mud Shaman Elder';
const ASSET_LORE_ZH =
  '泥垒营地中最年迈的野猪人通灵者，驼背身披腐苔垂挂的破烂祭袍，头顶巨大的惨白野猪獠牙骨冠。胸前串连着粗大骨珠项链，中央悬坠散发幽暖琥珀灵光的护符，手持绑缚骨爪的沼橡图腾杖。';

const VOXEL_SIZE_METERS = 0.02;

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
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
  'eye_cornea',
  'eyelid_skin',
  'eye_luminous',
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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'fabric') => {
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

      const clear = (x0, y0, z0, x1, y1, z1) => {
        const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
        const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
        const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
        const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
        const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
        const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
        g.clearBox(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz);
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

      drawFn({ g, point, box, clear, ellipsoid, sweep });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Mud-umber boar hide, sun-bleached giant boar skull, tattered ritual cloak, swamp moss & radiant amber amulet
const hideDark = paint('plaster', 0x3b2e26, { variance: 0.08 });
const hideMid = paint('plaster', 0x574337, { variance: 0.08 });
const hideSnout = paint('plaster', 0x735248, { variance: 0.07 });
const hideNostril = paint('plaster', 0x241915, { variance: 0.04 });
const robeDark = paint('plaster', 0x2b251c, { variance: 0.08 });
const robeMid = paint('plaster', 0x453b2c, { variance: 0.08 });
const robeMud = paint('plaster', 0x362a1d, { variance: 0.09 });
const robeTrim = paint('plaster', 0x755939, { variance: 0.07 });
const mossDeep = paint('plaster', 0x284a22, { variance: 0.08 });
const mossMid = paint('plaster', 0x447533, { variance: 0.09 });
const mossTip = paint('plaster', 0x719e49, { variance: 0.07 });
const bonePale = paint('ashlar', 0xddd4bc, { courseH: 3, blockW: 6, blockD: 6, variance: 0.06 });
const boneOld = paint('ashlar', 0xab9f82, { courseH: 3, blockW: 6, blockD: 6, variance: 0.07 });
const boneDark = paint('ashlar', 0x363129, { courseH: 3, blockW: 6, blockD: 6, variance: 0.04 });
const legMud = paint('fur', 0x2e231a, { variance: 0.08 });
const legFur = paint('fur', 0x4c3c2f, { variance: 0.08 });
const hoofDark = paint('fur', 0x1f1916, { variance: 0.06 });
const staffBark = paint('timber', 0x473322, { variance: 0.09 });
const staffDark = paint('timber', 0x291e14, { variance: 0.07 });

function cloakShade(x, y, z) {
  if (y <= 31) return robeMud(x, y, z);
  const w = Math.sin(x * 0.55 + y * 0.25 + z * 0.35);
  if (Math.abs(x) >= 10 && y >= 50) return robeTrim(x, y, z);
  if (w < -0.5) return robeDark(x, y, z);
  if (w > 0.65 && y >= 45) return robeTrim(x, y, z);
  return robeMid(x, y, z);
}

function mossShade(x, y, z) {
  const wave = Math.sin(y * 0.48 + x * 0.58 + z * 0.38);
  if (y <= 46 || wave > 0.55) return mossTip(x, y, z);
  if (wave < -0.35) return mossDeep(x, y, z);
  return mossMid(x, y, z);
}

function amberAmulet(x, y, z) {
  const d = Math.hypot(x, y - 55, z - 10.5);
  if (d <= 1.7) return 0xfff3ad;
  if (d <= 2.9) return 0xffbe38;
  return 0xd66c11;
}

function mysticEye(x, y) {
  const ax = Math.abs(x);
  if (y === 73 && ax === 3) return 0xfff2a6;
  return 0xf59a23;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'boarfolk',
  archetype: 'biped',
  intelligenceTier: 'Wise',
  dignityTier: 'ElderMystic',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.9,
  moodTint: Object.freeze([1.0, 0.72, 0.2]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.04, 0.14]),
      max: Object.freeze([-0.02, 0.08, 0.2]),
    }),
    center: Object.freeze([-0.05, 0.06, 0.17]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffbe38',
    eyelidHex: '#3b2e26',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, 0.04, 0.14]),
      max: Object.freeze([0.08, 0.08, 0.2]),
    }),
    center: Object.freeze([0.05, 0.06, 0.17]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffbe38',
    eyelidHex: '#3b2e26',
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
      lashHex: '#241915',
      eyelidHex: '#3b2e26',
    },
    mouth: {
      bone: 'head',
      lipHex: '#735248',
      backingHex: '#241915',
    },
    overlays: {
      eyeGlow01: 0.9,
      eyeGlowHex: '#ffbe38',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_claw_l',
  'attack_claw_r',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Wise',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['ritual_chant', 'warm_hands_at_fire']),
  idle: 'guard',
  strideHz: 0.86,
  sway: 0.072,
  lateral: 0.036,
  counter: 0.12,
  crestLag: 0.3,
  breathHz: 0.28,
  breath: 0.011,
  curiosity: 0.26,
  windup: 0.48,
  strike: 0.18,
  recovery: 0.46,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([-0.02, -0.4, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0.02, -0.4, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.02, 0.22]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.3, -0.22]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.04, -0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'boarfolk_mud_shaman_elder',
    look: Object.freeze({ familyId: 'boarfolk_mud_shaman_elder', rank: 'specialist', role: 'shaman', form: 'skull_crowned_elder', regional: BIOME_ID }),
    structuralSummary: 'Hunched weathered boarfolk elder crowned with a bleached giant tusked-boar skull headdress, moss-draped tattered ritual cloak, bone-bead fetish necklace, glowing amber spirit amulet, and gnarled totem staff.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.42, y: 0, z: -0.37 }),
  max: Object.freeze({ x: 0.42, y: 1.9, z: 0.37 }),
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
    tag: 'camp_specialist_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_amulet', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.16, z: 0.22 }) }),
  Object.freeze({ id: 'socket_staff_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.04, y: 0.42, z: 0.16 }) }),
  Object.freeze({ id: 'socket_skull_crown', bone: 'head', offset: Object.freeze({ x: 0, y: 0.3, z: 0.06 }) }),
]);

// drawCalls exact: pelvis(1: fabric) + torso(4: fabric,foliage,ashlar,emissive_rune) +
// neck(1: skin_living) + head(3: skin_living,ashlar,emissive_rune) +
// arm_L_upper(1: fabric) + arm_R_upper(1: fabric) +
// arm_L_lower(1: skin_living) + arm_R_lower(2: timber,ashlar) +
// leg_L_upper(1: fur) + leg_R_upper(1: fur) +
// leg_L_lower(1: fur) + leg_R_lower(1: fur) = 18 <= 18
export function buildBoarfolkMudShamanElderVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.22, 0.32], ry: [-0.28, 0.28], rz: [-0.15, 0.15], bend: 0.4 },
      neck: { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.46 },
      head: { rx: [-0.32, 0.32], ry: [-0.44, 0.44], rz: [-0.2, 0.2], bend: 0.5 },
      arm_L_upper: { rx: [-1.05, 0.55], ry: [-0.38, 0.38], rz: [-0.48, 0.28] },
      arm_R_upper: { rx: [-1.1, 0.55], ry: [-0.38, 0.38], rz: [-0.28, 0.48] },
      arm_L_lower: { rx: [-1.05, 0.2], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      arm_R_lower: { rx: [-1.05, 0.2], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      leg_L_upper: { rx: [-0.5, 0.42], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_R_upper: { rx: [-0.5, 0.42], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_L_lower: { rx: [-0.14, 0.62], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
      leg_R_lower: { rx: [-0.14, 0.62], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS (1 drawCall: fabric mud-caked tattered ritual skirt/apron)
  part('pelvis', 'root', [0, 39, 0], [-15, 22, -13], [15, 45, 11], ({ ellipsoid, box, clear }) => {
    ellipsoid(0, 40, 0, 10.6, 5.4, 8.2, robeMid, 'fabric');
    for (let y = 25; y <= 41; y += 1) {
      const flare = (41 - y) * 0.14;
      const hw = Math.round(10.4 + flare);
      const rz = Math.round(-8.2 - flare * 0.45);
      const fz = Math.round(7.2 + flare * 0.25);
      box(-hw, y, rz, hw, y, fz, cloakShade, 'fabric');
    }
    // Hollow skirt interior & jagged tattered mud-stained hem strips
    clear(-6, 24, -5, 6, 31, 4);
    clear(-5, 24, 6, -1.5, 29, 10);
    clear(2.5, 24, 6, 6, 28, 10);
    clear(-8.5, 24, -12, -4.5, 29, -8);
    clear(4, 24, -12, 8.5, 30, -8);
    clear(-13, 24, -3, -9.5, 28, 2);
    clear(9.5, 24, -3, 13, 28, 2);
  }, 'fabric');

  // 2. TORSO (4 drawCalls: fabric tattered ritual cloak, foliage hanging swamp-moss, ashlar bone-bead necklace, emissive_rune amber amulet!)
  part('torso', 'pelvis', [0, 43, 0], [-18, 30, -16], [18, 72, 15], ({ ellipsoid, box, sweep, clear }) => {
    // Broad hunched elder ritual cloak & rounded mystical shoulder hump
    ellipsoid(0, 56, -1.5, 13.8, 11.4, 9.8, cloakShade, 'fabric');
    ellipsoid(0, 48, 0, 10.8, 6.8, 8.0, cloakShade, 'fabric');
    // Hunched rear cloak mantle trailing behind hips
    sweep(
      [
        [0, 66, -4.5, 12.2, 5.0, 5.5],
        [0, 55, -8.5, 13.5, 6.5, 5.0],
        [0, 43, -10.5, 14.0, 5.5, 4.0],
        [0, 35, -11.5, 12.0, 2.5, 3.0],
      ],
      cloakShade,
      'fabric'
    );
    clear(-4, 33, -15, -1, 40, -10);
    clear(5, 33, -15, 8, 39, -10);
    // Upturned thick tattered shawl hood collar behind neck
    ellipsoid(0, 66, -4.5, 11.2, 4.6, 5.4, robeDark, 'fabric');

    // Lush thick hanging SWAMP-MOSS curtains & tendrils draped over shoulders & lower cloak (`foliage`)
    const mossStrands = [
      [[-12, 65, 2, 2.6], [-13, 56, 4.5, 2.2], [-12.5, 46, 5.5, 1.8], [-11.5, 35, 5, 1.4]],
      [[-9, 67, -5, 3.0], [-10, 56, -10, 2.6], [-8.5, 44, -12, 2.2], [-7, 32, -12.5, 1.6]],
      [[-2, 68, -7, 3.2], [-2, 58, -12, 2.8], [-1, 47, -13, 2.2], [0, 35, -13, 1.6]],
      [[8, 67, -5, 3.0], [9.5, 55, -10.5, 2.6], [8.5, 43, -12, 2.0], [7.5, 33, -12, 1.5]],
      [[12, 65, 1, 2.6], [13.5, 56, 4, 2.2], [12.5, 47, 5, 1.8], [11.5, 37, 4.5, 1.3]],
    ];
    for (const st of mossStrands) {
      sweep(st, mossShade, 'foliage');
    }

    // Prominent looped BONE-BEAD fetish necklace draped across upper chest (`ashlar`)
    sweep(
      [
        [-8.5, 65, 3.5, 1.8, 1.8, 1.8],
        [-6.5, 61, 7.6, 2.0, 2.0, 2.0],
        [-3.0, 58, 9.2, 2.0, 2.0, 2.0],
        [0, 57, 9.8, 2.2, 2.2, 2.2],
        [3.0, 58, 9.2, 2.0, 2.0, 2.0],
        [6.5, 61, 7.6, 2.0, 2.0, 2.0],
        [8.5, 65, 3.5, 1.8, 1.8, 1.8],
      ],
      (x, y, z) => (Math.sin(x * 1.4 + y * 0.9) > 0.2 ? bonePale(x, y, z) : boneOld(x, y, z)),
      'ashlar'
    );
    // Bone charm teeth flanking the central amber amulet bezel
    box(-5.5, 52, 8.2, -3.5, 57, 10.2, bonePale, 'ashlar');
    box(3.5, 52, 8.2, 5.5, 57, 10.2, bonePale, 'ashlar');
    // Carved bone cradle frame gripping the amber amulet
    box(-3.2, 51, 8.0, 3.2, 58, 10.2, boneOld, 'ashlar');

    // Large radiant glowing AMBER SPIRIT AMULET suspended dead-center over chest (`emissive_rune`)
    ellipsoid(0, 54.5, 10.6, 3.1, 3.8, 2.4, amberAmulet, 'emissive_rune');
    box(-1.5, 52, 10.5, 1.5, 57, 12.6, amberAmulet, 'emissive_rune');
  }, 'fabric');

  // 3. NECK (1 drawCall: skin_living hunched forward boarfolk neck)
  part('neck', 'torso', [0, 65, 2], [-6, 62, -4], [6, 72, 8], ({ sweep }) => {
    sweep(
      [
        [0, 64, 1, 4.8, 3.0, 4.6],
        [0, 70.5, 4.0, 4.4, 3.0, 4.4],
      ],
      hideMid,
      'skin_living'
    );
  }, 'skin_living');

  // 4. HEAD (3 drawCalls: skin_living weathered boar snout, ashlar giant tusked-boar skull headdress, emissive_rune amber eyes!)
  part('head', 'neck', [0, 69, 4], [-17, 65, -7], [17, 94, 21], ({ ellipsoid, box, sweep, clear }) => {
    // Weathered Boarfolk face, lower bristled cheeks & stout projecting hog snout
    ellipsoid(0, 73, 5, 6.8, 6.2, 6.6, hideMid, 'skin_living');
    // Projecting flattened porcine snout & dark nostrils
    sweep(
      [
        [0, 71.5, 9, 4.6, 3.8, 3.8],
        [0, 71, 14, 3.8, 3.0, 3.2],
      ],
      hideSnout,
      'skin_living'
    );
    box(-3, 69.5, 15.5, 3, 73, 17, hideSnout, 'skin_living');
    box(-2, 71, 16.5, -1, 72, 17.5, hideNostril, 'skin_living');
    box(1, 71, 16.5, 2, 72, 17.5, hideNostril, 'skin_living');
    // Elder lower boar chin & drooped weathered ear flaps
    ellipsoid(0, 67.5, 7.5, 5.2, 2.8, 5.0, hideDark, 'skin_living');
    for (const s of [-1, 1]) {
      sweep([[s * 6.5, 73, 3, 1.8, 2.4, 2.0], [s * 9.5, 71, 1.5, 1.4, 2.2, 1.6]], hideDark, 'skin_living');
    }

    // Piercing glowing AMBER elder shaman eyes peeking under skull brow (`emissive_rune`, 2 vox deep!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -5 : 2;
      const ex1 = s < 0 ? -2 : 5;
      clear(ex0, 72.5, 9.5, ex1, 74.5, 12.2);
      box(ex0, 72.5, 9.2, ex1, 74.5, 11.4, mysticEye, 'eye_luminous');
    }

    // Iconic sun-bleached GIANT TUSKED-BOAR SKULL HEADDRESS crowning elder (`ashlar`, peaks y = 94 -> 1.88m!)
    ellipsoid(0, 81, 3.5, 8.8, 7.6, 9.2, (x, y, z) => (
      y >= 86 || z <= -2 ? boneOld(x, y, z) : bonePale(x, y, z)
    ), 'ashlar');
    // Swept forward bleached boar-skull nasal crest visor arching over shaman's brow
    sweep(
      [
        [0, 84, 7, 5.6, 3.4, 4.6],
        [0, 80, 14, 4.2, 2.6, 4.4],
        [0, 76.5, 18.5, 3.2, 2.0, 2.6],
      ],
      bonePale,
      'ashlar'
    );
    // Swept curved sagittal bone crest sloping organically back across skull crown (no blunt box!)
    sweep(
      [
        [0, 86.5, 6.5, 1.8, 1.8, 2.4],
        [0, 90.5, 2.5, 1.7, 2.0, 2.6],
        [0, 92.5, -1.5, 1.5, 1.8, 2.4],
        [0, 90.0, -5.0, 1.3, 1.4, 1.8],
      ],
      bonePale,
      'ashlar'
    );
    // Elder boar's own projecting lower ivory snout tusks
    for (const s of [-1, 1]) {
      sweep([[s * 3.4, 69, 13.5, 1.1, 1.2, 1.1], [s * 4.4, 71.5, 15.6, 0.9, 1.1, 0.9]], bonePale, 'ashlar');
    }
    // Deep recessed hollow eye sockets carved into skull visor
    for (const s of [-1, 1]) {
      const sx0 = s < 0 ? -6.5 : 3.2;
      const sx1 = s < 0 ? -3.2 : 6.5;
      box(sx0, 80, 10.5, sx1, 83, 12.8, boneDark, 'ashlar');
    }
    // DRAMATIC sweeping giant curved ivory side-tusks flaring out from skull cheeks (x = -16..+16!)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 7.2, 77.5, 9, 2.2, 2.2, 2.2],
          [s * 12, 80, 10.5, 1.9, 1.9, 1.9],
          [s * 15, 85, 9.5, 1.6, 1.6, 1.6],
          [s * 15.5, 90, 7, 1.2, 1.2, 1.2],
        ],
        bonePale,
        'ashlar'
      );
    }
  }, 'skin_living');

  // 5. ARMS (upper: fabric cloak sleeves, L lower: skin_living mystic claw, R lower: timber shaman staff + ashlar bone prongs!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const shPivot = [s * 12.5, 60, 0];
    const uLo = s < 0 ? [-20, 44, -6] : [9, 44, -6];
    const uHi = s < 0 ? [-9, 66, 7] : [20, 66, 7];

    part(`arm_${side}_upper`, 'torso', shPivot, uLo, uHi, ({ sweep, box }) => {
      sweep(
        [
          [s * 12.5, 60, 0, 5.0, 5.0, 5.0],
          [s * 15, 53, 1.5, 4.5, 4.6, 4.6],
          [s * 15.5, 46, 3.5, 4.8, 4.4, 4.8],
        ],
        cloakShade,
        'fabric'
      );
      // Tattered bell sleeve cuff
      box(s * 11, 44, -1.5, s * 19, 48, 7.5, robeTrim, 'fabric');
    }, 'fabric');

    const elPivot = [s * 15.5, 46, 3.5];
    if (side === 'L') {
      // Left weathered boarfolk clawed mystic arm extended slightly forward in casting gesture
      part('arm_L_lower', 'arm_L_upper', elPivot, [-21, 30, -1], [-10, 48, 14], ({ sweep, box }) => {
        sweep(
          [
            [-15.5, 46, 3.5, 3.6, 3.4, 3.6],
            [-16, 39.5, 7, 3.2, 3.2, 3.2],
            [-15, 35, 10.5, 3.4, 3.0, 3.4],
          ],
          hideMid,
          'skin_living'
        );
        // Thick curled dark-clawed fingers
        for (const fx of [-17, -15, -13]) {
          box(fx, 31.5, 10, fx + 0.8, 35, 13, hideDark, 'skin_living');
        }
      }, 'skin_living');
    } else {
      // Right arm gripping gnarled bog-oak SHAMAN TOTEM STAFF topped with curved bone-claw prongs!
      part('arm_R_lower', 'arm_R_upper', elPivot, [11, 14, -1], [22, 82, 18], ({ sweep, box, ellipsoid }) => {
        // Thick wrapped staff grip hand merged seamlessly into staff shaft
        sweep(
          [
            [15.5, 46, 3.5, 3.6, 3.4, 3.6],
            [16.2, 41, 7.5, 3.3, 3.2, 3.3],
            [16.5, 40, 10.5, 3.4, 3.2, 3.4],
          ],
          staffDark,
          'timber'
        );
        // Tall gnarled bog-oak totem staff shaft (y = 15..73, grounded above y = 0!)
        sweep(
          [
            [15.8, 16, 9, 1.5, 1.5, 1.5],
            [16.5, 32, 10, 1.8, 1.8, 1.8],
            [16.5, 46, 10.5, 1.8, 1.8, 1.8],
            [17.2, 60, 12, 2.0, 2.0, 2.0],
            [16.5, 72, 12.5, 2.2, 2.2, 2.2],
          ],
          (x, y, z) => (Math.sin(y * 0.45) > 0.4 ? staffDark(x, y, z) : staffBark(x, y, z)),
          'timber'
        );
        // Bleached BONE-CLAW finial cradle & mini hanging tusk fetish crowning staff top (`ashlar`)
        box(14, 70, 10, 19, 73, 15, boneOld, 'ashlar');
        sweep([[14.5, 72, 12.5, 1.5, 1.5, 1.5], [12.5, 77, 13.5, 1.4, 1.4, 1.4], [14.5, 80.5, 13, 1.1, 1.1, 1.1]], bonePale, 'ashlar');
        sweep([[18.5, 72, 12.5, 1.5, 1.5, 1.5], [20.5, 77, 13.5, 1.4, 1.4, 1.4], [18.5, 80.5, 13, 1.1, 1.1, 1.1]], bonePale, 'ashlar');
        // Central hanging skull totem bead inside prongs
        ellipsoid(16.5, 76, 12.5, 2.2, 2.5, 2.2, bonePale, 'ashlar');
      }, 'timber');
    }
  }

  // 6. LEGS (heavy mud-dark bristled leg wraps & cloven boarfolk hooves grounded at y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const hip = [s * 6.4, 37, 0];
    const uLo = s < 0 ? [-12, 20, -6] : [1, 20, -6];
    const uHi = s < 0 ? [-1, 41, 6] : [12, 41, 6];

    part(`leg_${side}_upper`, 'pelvis', hip, uLo, uHi, ({ sweep }) => {
      sweep(
        [
          [s * 6.4, 38, 0, 4.8, 4.8, 5.0],
          [s * 6.6, 29, 0.5, 4.3, 4.5, 4.5],
          [s * 6.8, 21, 0.8, 4.0, 4.0, 4.2],
        ],
        legFur,
        'fur'
      );
    }, 'fur');

    const knee = [s * 6.8, 21, 0.5];
    const lLo = s < 0 ? [-13, 0, -6] : [1, 0, -6];
    const lHi = s < 0 ? [-1, 24, 12] : [13, 24, 12];

    part(`leg_${side}_lower`, `leg_${side}_upper`, knee, lLo, lHi, ({ sweep, box }) => {
      sweep(
        [
          [s * 6.8, 22, 0.5, 4.4, 3.4, 4.6],
          [s * 7.0, 14, 0, 4.0, 3.6, 4.2],
          [s * 7.0, 4, 1.5, 4.2, 3.2, 4.6],
        ],
        (x, y, z) => (y <= 10 ? legMud(x, y, z) : legFur(x, y, z)),
        'fur'
      );
      // Heavy flat-soled cloven boarfolk hoof-boots grounded cleanly at y = 0..2 for LOD0 & LOD1!
      const bx0 = s < 0 ? -11 : 3;
      const bx1 = s < 0 ? -3 : 11;
      box(bx0, 0, -4, bx1, 2.2, 10.5, hoofDark, 'fur');
      box(bx0, 2.2, 4, bx1, 4.8, 10, legMud, 'fur');
    }, 'fur');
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
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 6,
      maxHp: 94,
      ac: 13,
      speed: 7.0,
      abilities: { STR: 13, DEX: 10, CON: 14, INT: 12, WIS: 17, CHA: 13 },
      actions: ['amber_spirit_ward', 'mire_totem_hex', 'staff_bash'],
      xpReward: 640,
    },
    buildRigFn() {
      return buildBoarfolkMudShamanElderVisual();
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
  subBiomes: Object.freeze(['marsh_fen', 'mist_marsh', 'whispering_forest', 'boarfolk_mud_stockade']),
  tier: 3,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'boarfolk', 'specialist', 'shaman', 'elder', 'boarfolk_mud_stockade']),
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
    declaredPrimitives: 12,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['fabric', 'foliage', 'ashlar', 'emissive_rune', 'skin_living', 'timber', 'fur', 'eye_luminous']),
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
  campRole: CAMP_ROLE,
  campRoleId: CAMP_ROLE_ID,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.88,
      width: 0.88,
      bodyLength: 0.82,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Wise',
    tier: 3,
    campRole: CAMP_ROLE,
    campRoleId: CAMP_ROLE_ID,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildBoarfolkMudShamanElderVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
