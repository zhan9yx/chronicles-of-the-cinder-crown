/**
 * @file src/content/packs/fauna/wildland_raider_specialists/cfam_orc_war_drummer_herald.js
 * T2/T3 Monster Camp Tactical Specialist (`Drummer`) for `orc_rib_palisade_warcamp`:
 *   Orc War Drummer Herald (~2.05m tall).
 *
 * Sculptural anatomy (0.022m voxel pitch, 12-bone humanoid rig, drawCalls === 18):
 * - Hulking Redfang Orc brute adorned in bold crimson war-paint streaks across chest,
 *   shoulders, brow ridge & jaw over dark ash-olive orc muscle (`skin_living`).
 * - Jutting heavy brow, broad snout, glowing fierce amber-painted war-eyes, and curved
 *   ivory lower boar-tusks (`ashlar`).
 * - Strapped waist-mounted stretched-rawhide war-drum (`fur`) with crimson Redfang
 *   glyph across the pale cream drumhead, oak-toned tension rim & shoulder harness.
 * - Heavy riveted iron forearm bracers (`iron`) wielding twin curved bleached-bone
 *   war-drum strikers (`ashlar`) poised in mid-beat thunder posture.
 * - Towering lashed timber skull-and-banner back rack (`timber`) crowned by a bleached
 *   horned war-skull (`ashlar`) and trailing tattered crimson Redfang war-pennants (`fabric`).
 * - Thick rawhide war-boots grounded cleanly at `y = 0` at LOD0 and LOD1.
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

export const ASSET_ID = 'cfam_orc_war_drummer_herald';
export const CAMP_ROLE = 'Drummer';
export const CAMP_ROLE_ID = 'drummer';
export const BIOME_ID = 'highland_steppe';
const ASSET_NAME_ZH = '赤牙兽人战鼓司号手';
const ASSET_NAME_EN = 'Orc War Drummer Herald';
const ASSET_LORE_ZH =
  '赤牙兽人肋骨寨中的巨型战鼓司号手，青灰铁肌绘满猩红战纹，腰间斜挎蒙以生牛皮的赤牙巨鼓。双臂铁护腕紧握弯骨鼓槌，背后高耸木架悬着角骷颅与撕裂赤红战旗，擂响时全营兽人齐声扑杀。';

const VOXEL_SIZE_METERS = 0.022;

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'skin_living') => {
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

// Ash-olive orc muscle, crimson Redfang war-paint, rawhide war-drum, bleached bone & iron bracers
const orcDark = paint('plaster', 0x334029, { variance: 0.08 });
const orcMid = paint('plaster', 0x4b5e3c, { variance: 0.08 });
const orcHi = paint('plaster', 0x62784d, { variance: 0.07 });
const paintRed = paint('plaster', 0xb3201c, { variance: 0.07 });
const paintRedDark = paint('plaster', 0x7d1414, { variance: 0.06 });
const drumHead = paint('fur', 0xd6c198, { variance: 0.07 });
const drumRim = paint('fur', 0x472d1c, { variance: 0.08 });
const drumBody = paint('fur', 0x5c3921, { variance: 0.08 });
const drumLace = paint('fur', 0xb0966c, { variance: 0.06 });
const hideDark = paint('fur', 0x261d17, { variance: 0.08 });
const hideMid = paint('fur', 0x3e2d22, { variance: 0.08 });
const rackTimber = paint('timber', 0x4a3120, { variance: 0.08 });
const rackDark = paint('timber', 0x2b1d14, { variance: 0.07 });
const bonePale = paint('ashlar', 0xd9d0b8, { courseH: 3, blockW: 6, blockD: 6, variance: 0.06 });
const boneOld = paint('ashlar', 0x9c9278, { courseH: 3, blockW: 6, blockD: 6, variance: 0.07 });
const boneSocket = paint('ashlar', 0x2d2922, { courseH: 3, blockW: 6, blockD: 6, variance: 0.04 });
const bannerRed = paint('plaster', 0x8f1919, { variance: 0.08 });
const bannerBright = paint('plaster', 0xb52420, { variance: 0.07 });
const bannerEdge = paint('plaster', 0x291716, { variance: 0.06 });
const ironDark = paint('metal', 0x2c3036, { variance: 0.07 });
const ironMid = paint('metal', 0x4b535c, { variance: 0.08 });
const ironEdge = paint('metal', 0x76808a, { variance: 0.06 });

function orcTorsoPaint(x, y, z) {
  const ax = Math.abs(x);
  // Iconic diagonal crimson Redfang war-paint streaks across chest & deltoids
  if (z >= 2 && y >= 50 && y <= 65 && Math.abs((y - 58) + ax * 0.65 - 6) <= 1.7) {
    return paintRed(x, y, z);
  }
  if (z >= 3 && y >= 52 && y <= 60 && Math.abs(ax - 7) <= 1.4) {
    return paintRedDark(x, y, z);
  }
  if (z <= -5 && y >= 50 && y <= 64 && Math.abs((y - 52) - ax * 0.8) <= 1.6) {
    return paintRed(x, y, z);
  }
  if (y >= 62 && z >= -2) return orcHi(x, y, z);
  if (y <= 46) return orcDark(x, y, z);
  return Math.sin(x * 0.4 + y * 0.35) > 0.5 ? orcHi(x, y, z) : orcMid(x, y, z);
}

function orcArmPaint(x, y, z) {
  if ((y >= 58 && y <= 61) || (y >= 51 && y <= 53)) {
    return paintRed(x, y, z);
  }
  return Math.sin(y * 0.5 + x * 0.35) < -0.4 ? orcDark(x, y, z) : orcMid(x, y, z);
}

function orcFacePaint(x, y, z) {
  const ax = Math.abs(x);
  // Crimson jaw stripes & cheek slash
  if (z >= 3 && y >= 68 && y <= 75 && Math.abs(ax - (76 - y) * 0.9 - 2) <= 1.2) {
    return paintRed(x, y, z);
  }
  if (z >= 4 && y >= 78 && y <= 81 && ax <= 2) return paintRedDark(x, y, z);
  if (y >= 78 && z >= 2) return orcHi(x, y, z);
  if (y <= 70) return orcDark(x, y, z);
  return orcMid(x, y, z);
}

function drumHeadPaint(x, y, z) {
  const r = Math.hypot(x, z - 15);
  // Bold crimson Redfang sun-fang glyph across top rawhide drumhead!
  if (r <= 2.3) return paintRed(x, y, z);
  if (r >= 4.2 && r <= 5.8 && Math.abs(Math.sin(Math.atan2(x, z - 15) * 4)) > 0.45) {
    return paintRedDark(x, y, z);
  }
  if (r >= 8.2) return drumRim(x, y, z);
  return drumHead(x, y, z);
}

function drumShellPaint(x, y, z) {
  const ang = Math.atan2(x, z - 15);
  // Sinew zig-zag tension lacing around drum barrel
  const zig = Math.abs(((ang / Math.PI) * 6 + 6) % 2 - 1);
  const targetY = 34 + zig * 9;
  if (Math.abs(y - targetY) <= 1.1) return drumLace(x, y, z);
  if (y >= 42 || y <= 34) return drumRim(x, y, z);
  return drumBody(x, y, z);
}

function bannerPaint(x, y, z) {
  const ax = Math.abs(x);
  if (ax >= 17 || Math.abs(ax - 7) <= 0.6) return bannerEdge(x, y, z);
  // Crisp pale ivory Redfang chevron zig-zag across crimson war-pennants
  if (y >= 62 && y <= 65 && ((Math.round(ax) % 4) < 2)) return bonePale(x, y, z);
  if (Math.abs((y - 77) + (ax - 12) * 0.65) <= 1.5 || Math.abs((y - 72) - (ax - 12) * 0.65) <= 1.5) {
    return bonePale(x, y, z);
  }
  return Math.sin(y * 0.42 + x * 0.35) > 0.15 ? bannerBright(x, y, z) : bannerRed(x, y, z);
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'orcish',
  archetype: 'biped',
  intelligenceTier: 'Cunning',
  dignityTier: 'EliteWarrior',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.35,
  moodTint: Object.freeze([0.96, 0.58, 0.16]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.088, 0.088, 0.132]),
      max: Object.freeze([-0.022, 0.132, 0.198]),
    }),
    center: Object.freeze([-0.055, 0.11, 0.165]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Slit',
    irisHex: '#f5a125',
    eyelidHex: '#334029',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.022, 0.088, 0.132]),
      max: Object.freeze([0.088, 0.132, 0.198]),
    }),
    center: Object.freeze([0.055, 0.11, 0.165]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Slit',
    irisHex: '#f5a125',
    eyelidHex: '#334029',
    nocturnal: false,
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
      lashHex: '#261e17',
      eyelidHex: '#334029',
    },
    mouth: {
      bone: 'head',
      lipHex: '#334029',
      backingHex: '#241410',
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: '#f5a125',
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
  attackStyle: 'club_overhead',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['chest_beat_rally', 'taunt_dance']),
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.062,
  lateral: 0.032,
  counter: 0.14,
  crestLag: 0.28,
  breathHz: 0.32,
  breath: 0.012,
  curiosity: 0.18,
  windup: 0.44,
  strike: 0.2,
  recovery: 0.44,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([-0.02, -0.42, 0.06]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0.02, -0.42, 0.06]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.04, 0.18]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.34, -0.26]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.04, -0.1]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'orc_redfang_drummer',
    look: Object.freeze({ familyId: 'orc_war_drummer_herald', rank: 'specialist', role: 'drummer', form: 'redfang_war_drummer', regional: BIOME_ID }),
    structuralSummary: 'Hulking crimson war-paint Redfang orc drummer carrying a waist-mounted hide war-drum, twin curved bone strikers, spiked iron bracers, and a towering skull-and-banner back rack.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.5, y: 0, z: -0.46 }),
  max: Object.freeze({ x: 0.5, y: 2.14, z: 0.46 }),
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
  Object.freeze({ id: 'socket_drum_center', bone: 'pelvis', offset: Object.freeze({ x: 0, y: 0.06, z: 0.33 }) }),
  Object.freeze({ id: 'socket_striker_r', bone: 'arm_R_lower', offset: Object.freeze({ x: -0.04, y: -0.18, z: 0.24 }) }),
  Object.freeze({ id: 'socket_banner_peak', bone: 'torso', offset: Object.freeze({ x: 0, y: 1.05, z: -0.26 }) }),
]);

// drawCalls exact: pelvis(1: fur drum+kilt) + torso(4: skin_living,timber,ashlar,fabric) +
// neck(1: skin_living) + head(2: skin_living,ashlar) +
// arm_L_upper(1: skin_living) + arm_R_upper(1: skin_living) +
// arm_L_lower(2: iron,ashlar) + arm_R_lower(2: iron,ashlar) +
// leg_L_upper(1: fur) + leg_R_upper(1: fur) +
// leg_L_lower(1: fur) + leg_R_lower(1: fur) = 18 <= 18
export function buildOrcWarDrummerHeraldVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.22, 0.28], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.36 },
      neck: { rx: [-0.26, 0.28], ry: [-0.34, 0.34], rz: [-0.15, 0.15], bend: 0.42 },
      head: { rx: [-0.3, 0.32], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.48 },
      arm_L_upper: { rx: [-1.15, 0.55], ry: [-0.4, 0.4], rz: [-0.48, 0.28] },
      arm_R_upper: { rx: [-1.15, 0.55], ry: [-0.4, 0.4], rz: [-0.28, 0.48] },
      arm_L_lower: { rx: [-1.05, 0.2], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      arm_R_lower: { rx: [-1.05, 0.2], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      leg_L_upper: { rx: [-0.52, 0.44], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_R_upper: { rx: [-0.52, 0.44], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_L_lower: { rx: [-0.14, 0.65], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
      leg_R_lower: { rx: [-0.14, 0.65], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS (1 drawCall: fur loin-fauld + massive waist-mounted stretched hide WAR-DRUM!)
  part('pelvis', 'root', [0, 39, 0], [-14, 24, -11], [14, 51, 26], ({ ellipsoid, box, sweep, clear }) => {
    // Heavy war-belt & tapered layered rawhide loin-fauld flaps
    ellipsoid(0, 41, 0, 11.2, 5.4, 8.2, hideDark, 'fur');
    box(-10, 36, -9.5, 10, 42, -5, drumRim, 'fur');
    box(-9.5, 27, -9, 9.5, 37, -5.5, (x, y, z) => (
      y >= 35 ? drumLace(x, y, z) : (Math.abs(x) <= 2 ? hideDark(x, y, z) : hideMid(x, y, z))
    ), 'fur');
    // Tattered notched vents separating rear hide flaps
    clear(-3, 26, -10, -1, 31, -5);
    clear(2, 26, -10, 4, 30, -5);
    box(-11, 29, -8, -7, 40, 5, hideDark, 'fur');
    box(7, 29, -8, 11, 40, 5, hideDark, 'fur');
    // Massive waist-mounted HIDE WAR-DRUM suspended in front of belly (z = +6..+24!)
    box(-9, 34, 4, 9, 44, 12, drumRim, 'fur');
    for (let y = 32; y <= 45; y += 1) {
      const barrelRad = 9.5 + Math.sin(((y - 32) / 13) * Math.PI) * 1.1;
      for (let z = 5; z <= 25; z += 1) {
        for (let x = -11; x <= 11; x += 1) {
          const d = Math.hypot(x, z - 15);
          if (d <= barrelRad) {
            const col = y >= 44 ? drumHeadPaint(x, y, z) : drumShellPaint(x, y, z);
            box(x, y, z, x, y, z, col, 'fur');
          }
        }
      }
    }
    // Thick rawhide side suspension straps latching drum firmly onto hip belt
    sweep([[-10.5, 42, 3, 1.8, 1.8, 1.8], [-11, 42, 12, 1.8, 1.8, 1.8]], drumRim, 'fur');
    sweep([[10.5, 42, 3, 1.8, 1.8, 1.8], [11, 42, 12, 1.8, 1.8, 1.8]], drumRim, 'fur');
  }, 'fur');

  // 2. TORSO (4 drawCalls: skin_living hulking painted torso, timber back rack, ashlar war-skull, fabric crimson banners)
  part('torso', 'pelvis', [0, 44, 0], [-20, 42, -18], [20, 96, 12], ({ ellipsoid, box, sweep, clear }) => {
    // Broad hulking Redfang Orc chest, heavy trapezius hump & crimson war-paint!
    ellipsoid(0, 58, 0, 15.2, 11.4, 9.6, orcTorsoPaint, 'skin_living');
    ellipsoid(0, 48, 0, 11.6, 6.4, 8.2, orcDark, 'skin_living');
    // Broad sculpted shoulder mounds
    ellipsoid(-12.5, 62, 0, 5.2, 4.8, 6.2, orcTorsoPaint, 'skin_living');
    ellipsoid(12.5, 62, 0, 5.2, 4.8, 6.2, orcTorsoPaint, 'skin_living');

    // Towering lashed TIMBER skull-and-banner back rack (`timber`, soaring cleanly to y = 94!)
    // Solid cross-mounts locking frame into orc upper back
    box(-8, 52, -12, 8, 56, -5, rackDark, 'timber');
    box(-8, 64, -13, 8, 67, -5, rackDark, 'timber');
    // Twin vertical ironwood rack poles rising high behind shoulders
    sweep([[-8, 48, -11, 2.0, 2.0, 2.0], [-10, 74, -12.5, 1.9, 1.9, 1.9], [-12, 92, -13, 1.6, 1.6, 1.6]], rackTimber, 'timber');
    sweep([[8, 48, -11, 2.0, 2.0, 2.0], [10, 74, -12.5, 1.9, 1.9, 1.9], [12, 92, -13, 1.6, 1.6, 1.6]], rackTimber, 'timber');
    // Upper horizontal crossbar supporting tattered Redfang banner
    box(-19, 82, -14, 19, 85, -11, rackTimber, 'timber');
    // Center crown upright pole for war-skull trophy
    box(-2, 65, -14, 2, 90, -11, rackDark, 'timber');

    // Bleached horned WAR-SKULL crowning the back rack (`ashlar`)
    ellipsoid(0, 88, -11, 5.2, 4.8, 4.8, bonePale, 'ashlar');
    box(-3, 82.5, -10, 3, 86, -7, boneOld, 'ashlar');
    // Hollow dark eye sockets
    box(-3.2, 87, -7, -1.2, 89, -6, boneSocket, 'ashlar');
    box(1.2, 87, -7, 3.2, 89, -6, boneSocket, 'ashlar');
    // Bold sweeping curved rack horns flanking the skull
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 4.5, 89, -11, 2.0, 2.0, 2.0],
          [s * 8.5, 92, -10.5, 1.7, 1.7, 1.7],
          [s * 10.5, 95, -9, 1.2, 1.2, 1.2],
        ],
        bonePale,
        'ashlar'
      );
      // Small side pole trophy skulls at bar tips
      ellipsoid(s * 12, 93, -12.5, 2.6, 2.6, 2.6, boneOld, 'ashlar');
    }

    // Twin wide tattered CRIMSON Redfang war-banner pennants hanging from crossbar (`fabric`, 2 vox thick!)
    for (const [x0, x1] of [[-18, -7], [7, 18]]) {
      box(x0, 58, -14, x1, 82.5, -12, bannerPaint, 'fabric');
      // Jagged swallowtail notches along bottom edge
      clear(x0 + 3, 57, -15, x0 + 6, 62, -11);
      clear(x0 + 8, 57, -15, x0 + 9, 60, -11);
    }
  }, 'skin_living');

  // 3. NECK (1 drawCall: skin_living)
  part('neck', 'torso', [0, 64, 1], [-7, 62, -5], [7, 71, 6], ({ sweep }) => {
    sweep(
      [
        [0, 63, 0.5, 5.8, 3.4, 5.4],
        [0, 70, 2.0, 5.4, 3.4, 5.0],
      ],
      orcFacePaint,
      'skin_living'
    );
  }, 'skin_living');

  // 4. HEAD (2 drawCalls: skin_living ferocious orc head, ashlar tusks & fierce amber eye glints)
  part('head', 'neck', [0, 68, 2], [-10, 65, -7], [10, 86, 13], ({ ellipsoid, box, sweep, clear }) => {
    // Broad rounded orc cranium & menacing angled supraorbital brow ridges (no flat slab!)
    ellipsoid(0, 76, 1.5, 7.6, 7.8, 7.4, orcFacePaint, 'skin_living');
    sweep([[-6.5, 78.2, 6.2, 2.2, 1.7, 2.2], [-2.5, 77.2, 8.2, 1.9, 1.5, 2.0], [0, 76.6, 8.6, 1.6, 1.4, 1.8]], orcHi, 'skin_living');
    sweep([[6.5, 78.2, 6.2, 2.2, 1.7, 2.2], [2.5, 77.2, 8.2, 1.9, 1.5, 2.0], [0, 76.6, 8.6, 1.6, 1.4, 1.8]], orcHi, 'skin_living');
    // Broad flat orc nose & heavy underbite prognathic jaw
    box(-3, 73, 7, 3, 76.5, 10.2, orcMid, 'skin_living');
    ellipsoid(0, 70, 4.5, 7.2, 4.2, 6.2, orcFacePaint, 'skin_living');
    // Snarling dark mouth cavity
    clear(-4.5, 70, 8.5, 4.5, 71.8, 11.5);
    box(-4.5, 70, 7.5, 4.5, 71.8, 8.5, (x, y, z) => (
      y === 70 ? boneSocket(x, y, z) : orcDark(x, y, z)
    ), 'skin_living');
    // Pointed notched orc ears
    for (const s of [-1, 1]) {
      sweep([[s * 7, 75, 1, 1.8, 2.4, 2.0], [s * 9.5, 77, -1, 1.3, 1.6, 1.6]], orcDark, 'skin_living');
    }
    // Fierce top-knot shaved war-ridge crest on crown
    box(-2.5, 81.5, -4, 2.5, 85, 2, paintRedDark, 'skin_living');

    // Bold pale eyes with bright amber irises (`ashlar` reuses tusk draw call!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -5.5 : 2.2;
      const ex1 = s < 0 ? -2.2 : 5.5;
      clear(ex0, 75, 7.5, ex1, 77, 10);
      box(ex0, 75, 6.8, ex1, 77, 8.8, (x, y) => (
        Math.abs(x) === 4 && y === 76 ? 0xf7a428 : (Math.abs(x) === 3 ? 0x1e1612 : 0xe3dac2)
      ), 'eye_cornea');
    }

    // Prominent curved ivory lower BOAR-ORC TUSKS flanking jaw (`ashlar`)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 4.6, 69.5, 8.5, 1.6, 1.8, 1.6],
          [s * 5.6, 72.5, 10.6, 1.4, 1.6, 1.4],
          [s * 5.8, 75.5, 11.4, 1.0, 1.2, 1.0],
        ],
        bonePale,
        'ashlar'
      );
    }
    // Upper snarl teeth row
    box(-3, 71, 8.6, -2, 72, 9.6, boneOld, 'ashlar');
    box(2, 71, 8.6, 3, 72, 9.6, boneOld, 'ashlar');
  }, 'skin_living');

  // 5. ARMS (upper: skin_living painted biceps, lower: iron spiked bracers + ashlar curved bone strikers!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const shPivot = [s * 14, 60, 0];
    const uLo = s < 0 ? [-22, 46, -6] : [10, 46, -6];
    const uHi = s < 0 ? [-10, 66, 7] : [22, 66, 7];

    part(`arm_${side}_upper`, 'torso', shPivot, uLo, uHi, ({ sweep }) => {
      sweep(
        [
          [s * 14, 60, 0, 5.2, 5.2, 5.2],
          [s * 17, 54, 1.5, 4.6, 4.8, 4.8],
          [s * 17.5, 48, 4, 4.8, 4.4, 4.8],
        ],
        orcArmPaint,
        'skin_living'
      );
    }, 'skin_living');

    const elPivot = [s * 17.5, 48, 4];
    if (side === 'L') {
      // Left raised iron-bracer arm lifting curved bone drum striker high for thunder downbeat!
      part('arm_L_lower', 'arm_L_upper', elPivot, [-23, 45, -1], [-4, 64, 19], ({ sweep, box, ellipsoid }) => {
        // Heavy riveted spiked IRON forearm bracer & armored war-knuckle fist
        sweep(
          [
            [-17.5, 48, 4, 4.4, 4.0, 4.4],
            [-15.5, 51, 9.5, 4.0, 3.8, 4.0],
            [-12.5, 54, 14.5, 4.2, 3.8, 4.2],
          ],
          (x, y, z) => (z >= 10 && Math.abs(x + 15) <= 1 ? ironEdge(x, y, z) : (y >= 52 ? ironMid(x, y, z) : ironDark(x, y, z))),
          'iron'
        );
        // Iron bracer fin spikes
        box(-20.5, 49, 6, -18, 52, 9, ironEdge, 'iron');
        box(-19, 51.5, 11, -16.5, 54.5, 13.5, ironEdge, 'iron');

        // Curved bleached-BONE war-drum striker mallet gripped tightly in fist (`ashlar`)
        sweep(
          [
            [-11.5, 54, 14.5, 1.6, 1.6, 1.6],
            [-8, 58, 15, 1.5, 1.5, 1.5],
            [-5.5, 61, 15.5, 2.2, 2.2, 2.2],
          ],
          bonePale,
          'ashlar'
        );
        ellipsoid(-5.5, 61, 15.5, 2.6, 2.5, 2.6, boneOld, 'ashlar');
      }, 'iron');
    } else {
      // Right iron-bracer arm swinging curved bone striker sharply across the hide war-drum!
      part('arm_R_lower', 'arm_R_upper', elPivot, [0, 39, -1], [23, 52, 20], ({ sweep, box, ellipsoid }) => {
        sweep(
          [
            [17.5, 48, 4, 4.4, 4.0, 4.4],
            [15.5, 46, 9.5, 4.0, 3.8, 4.0],
            [11.5, 45.5, 14.5, 4.2, 3.8, 4.2],
          ],
          (x, y, z) => (z >= 10 && Math.abs(x - 15) <= 1 ? ironEdge(x, y, z) : (y >= 46.5 ? ironMid(x, y, z) : ironDark(x, y, z))),
          'iron'
        );
        box(18, 47, 6, 20.5, 50, 9, ironEdge, 'iron');
        box(16.5, 46, 11, 19, 49, 13.5, ironEdge, 'iron');

        // Second curved BONE drum striker aimed inward over the glowing redfang drum glyph!
        sweep(
          [
            [10.5, 45.5, 14.5, 1.6, 1.6, 1.6],
            [6.5, 46.5, 15.5, 1.5, 1.5, 1.5],
            [2.5, 47.5, 15.5, 2.2, 2.2, 2.2],
          ],
          bonePale,
          'ashlar'
        );
        ellipsoid(2.5, 47.5, 15.5, 2.6, 2.5, 2.6, boneOld, 'ashlar');
      }, 'iron');
    }
  }

  // 6. LEGS (heavy rawhide war-trousers & strapped thick boots grounded at y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const hip = [s * 6.8, 37, 0];
    const uLo = s < 0 ? [-13, 20, -7] : [1, 20, -7];
    const uHi = s < 0 ? [-1, 41, 7] : [13, 41, 7];

    part(`leg_${side}_upper`, 'pelvis', hip, uLo, uHi, ({ sweep }) => {
      sweep(
        [
          [s * 6.8, 38, 0, 5.2, 5.2, 5.4],
          [s * 7.2, 29, 0.5, 4.6, 4.8, 4.8],
          [s * 7.4, 21, 0.8, 4.4, 4.4, 4.6],
        ],
        (x, y, z) => (y <= 25 ? hideDark(x, y, z) : hideMid(x, y, z)),
        'fur'
      );
    }, 'fur');

    const knee = [s * 7.4, 21, 0.5];
    const lLo = s < 0 ? [-14, 0, -7] : [1, 0, -7];
    const lHi = s < 0 ? [-1, 24, 13] : [14, 24, 13];

    part(`leg_${side}_lower`, `leg_${side}_upper`, knee, lLo, lHi, ({ sweep, box }) => {
      sweep(
        [
          [s * 7.4, 22, 0.5, 4.8, 3.6, 5.0],
          [s * 7.6, 15, 0, 4.4, 3.8, 4.6],
          [s * 7.6, 4.5, 1.5, 4.6, 3.4, 5.0],
        ],
        (x, y, z) => (y >= 17 || y <= 5 ? drumLace(x, y, z) : hideDark(x, y, z)),
        'fur'
      );
      // Heavy flat-soled orc war-boot base (y = 0..2 for LOD0 & LOD1 exact grounding!)
      const bx0 = s < 0 ? -12 : 3;
      const bx1 = s < 0 ? -3 : 12;
      box(bx0, 0, -4.5, bx1, 2.2, 11.5, hideDark, 'fur');
      box(bx0, 2.2, 4.5, bx1, 5.5, 10.5, hideMid, 'fur');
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
      maxHp: 118,
      ac: 14,
      speed: 7.5,
      abilities: { STR: 18, DEX: 11, CON: 16, INT: 9, WIS: 11, CHA: 14 },
      actions: ['war_drum_rally_alarm', 'bone_striker_flurry', 'shoulder_barge'],
      xpReward: 680,
    },
    buildRigFn() {
      return buildOrcWarDrummerHeraldVisual();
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
  subBiomes: Object.freeze(['highland_steppe', 'wind_grassland', 'windscar_prairie', 'orc_rib_palisade_warcamp']),
  tier: 3,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'orc', 'redfang', 'specialist', 'drummer', 'orc_rib_palisade_warcamp']),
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
    sharedMaterialKeys: Object.freeze(['skin_living', 'fur', 'timber', 'ashlar', 'fabric', 'iron', 'eye_cornea']),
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
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 2.05,
      width: 1.0,
      bodyLength: 0.96,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Cunning',
    tier: 3,
    campRole: CAMP_ROLE,
    campRoleId: CAMP_ROLE_ID,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildOrcWarDrummerHeraldVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
