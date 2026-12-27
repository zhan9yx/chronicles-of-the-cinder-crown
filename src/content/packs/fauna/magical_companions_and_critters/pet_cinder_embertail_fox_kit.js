/**
 * @file src/content/packs/fauna/magical_companions_and_critters/pet_cinder_embertail_fox_kit.js
 * Cinder Embertail Fox Kit (`pet_cinder_embertail_fox_kit`).
 * Biome: `cinder_charred_thicket` (vs = 0.018m).
 *
 * Playful charcoal-and-russet baby cinder-fox familiar
 * (`quadruped`, 9 solid bones + root, 13 drawCalls):
 * - Oversized upright pointed ears (`ear_L`, `ear_R`) with charcoal backs,
 *   soot tips, and warm peach-cream fluffy inner suede (3 vox thick for LOD1).
 * - Expressive russet-and-charcoal rounded fox-kit skull with lush cream
 *   cheek tufts, glossy dark button nose (`glaze`), and oversized symmetric
 *   4x4x2 bright amber `eye_cornea` eyes surviving cleanly at LOD1.
 * - Sweeping two-segment lush bushy tail (`tail_0`, `tail_1`) bursting into a
 *   blazing amber-gold `emissive_rune` flame tip.
 * - Nimble charcoal-stockinged paws grounded flat at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMagicalCompanionEntry,
  buildMagicalCompanionRig,
  hash3,
} from './magicalCompanionsRigKit.js';

export const ASSET_ID = 'pet_cinder_embertail_fox_kit';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'kingdom_morningstar';
export const VOXEL_SIZE_METERS = 0.018;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'emissive_rune', 'glaze', 'eye_cornea']);

export const COMPANION_LINK = Object.freeze({
  assetId: ASSET_ID,
  polityId: POLITY_ID,
  factionOrigin: 'cinder_charred_wardens',
  schoolOrigin: 'ember_pyromancy',
  rarityTier: 3,
  climateTags: Object.freeze(['volcanic', 'charred', 'warm']),
  subBiomes: Object.freeze(['cinder_charred_thicket']),
  companionPerk: Object.freeze({
    id: 'perk_embertail_hearth_spark',
    name: '余烬暖尾',
    nameEn: 'Embertail Hearth Spark',
    effect: 'frost_resist_and_torch_radius',
    magnitude: 0.16,
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'vulpes_ember_familiar',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'PlayfulEmberKit',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.52,
  moodTint: Object.freeze([1.0, 0.68, 0.18]),
});

// Bone-local meter coordinates relative to head pivot [1, 16, 8]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.09, 0.036, 0.144]),
      max: Object.freeze([-0.018, 0.108, 0.18]),
    }),
    center: Object.freeze([-0.054, 0.072, 0.162]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffaa24',
    eyelidHex: '#2b2426',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.018, 0.036, 0.144]),
      max: Object.freeze([0.09, 0.108, 0.18]),
    }),
    center: Object.freeze([0.054, 0.072, 0.162]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffaa24',
    eyelidHex: '#2b2426',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canine',
  bendSign: -1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 3.1,
  sway: 0.048,
  lateral: 0.022,
  counter: 0.04,
  tailLag: 0.78,
  crestLag: 0.3,
  breathHz: 0.9,
  breath: 0.02,
  curiosity: 0.48,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.32,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'embertail_charcoal_russet',
    look: Object.freeze({ form: 'charcoal_russet', biome: BIOME_ID }),
    summaryZh: '炭背赤尾火狐幼崽：焦炭绒背、赭红颊毛、明琥珀焰尾与亮金圆目',
  }),
  Object.freeze({
    id: 'embertail_ash_crimson',
    look: Object.freeze({ form: 'ash_crimson', biome: BIOME_ID }),
    summaryZh: '灰烬绯毛火狐幼崽：烟灰耳尖、绯橙短绒、白金火尾与橙琥珀双瞳',
  }),
]);

const P_RUSSET = Object.freeze({
  charcoalDeep: paint('fur', 0x1d181a, { variance: 0.035 }),
  charcoalMid: paint('fur', 0x332b2d, { variance: 0.045 }),
  charcoalSoft: paint('fur', 0x4f4142, { variance: 0.045 }),
  russetDeep: paint('fur', 0x823018, { variance: 0.045 }),
  russetMid: paint('fur', 0xba4c20, { variance: 0.05 }),
  russetBright: paint('fur', 0xe0702b, { variance: 0.045 }),
  creamWarm: paint('fur', 0xf0d6b4, { variance: 0.03 }),
  creamIvory: paint('fur', 0xf7e8ce, { variance: 0.025 }),
  earPeach: paint('fur', 0xe8a894, { variance: 0.035 }),
  noseObsidian: paint('glaze', 0x1a1414, { variance: 0.02 }),
  noseGloss: paint('glaze', 0x3f3130, { variance: 0.02 }),
  pawPad: 0x1a1414,
  flameCore: 0xfff3ad,
  flameGold: 0xffc633,
  flameAmber: 0xf7861e,
  flameDeep: 0xd94816,
  eyeIris: 0xffaa24,
  eyePupil: 0x140d0a,
  eyeGlint: 0xfff9e6,
});

const P_CRIMSON = Object.freeze({
  ...P_RUSSET,
  charcoalMid: paint('fur', 0x3d3840, { variance: 0.045 }),
  russetDeep: paint('fur', 0x8a241e, { variance: 0.045 }),
  russetMid: paint('fur', 0xc93b28, { variance: 0.05 }),
  russetBright: paint('fur', 0xeb6338, { variance: 0.045 }),
  flameCore: 0xfff6c7,
  flameAmber: 0xff701f,
  eyeIris: 0xff911c,
});

const FOX_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.4], ry: [-0.68, 0.68], rz: [-0.3, 0.3], bend: 0.8 }),
  ear_L: jointLimits('ear', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.32, 0.24], bend: 0.4 }),
  ear_R: jointLimits('ear', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.24, 0.32], bend: 0.4 }),
  tail_0: jointLimits('tail', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.68 }),
  tail_1: jointLimits('tail', false, { rx: [-0.46, 0.46], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.72 }),
});

function buildFoxEar(sideSign, point, pal) {
  // Wide expressive triangular fox-kit ears mirrored symmetrically around cx = 0.5 (3 vox thick!)
  for (let y = 21; y <= 34; y += 1) {
    const t = (y - 21) / 13;
    const cx = 0.5 + sideSign * (4.0 + t * 2.8);
    const cz = 11.4 - t * 0.5;
    const halfW = t > 0.88 ? 0.9 : t > 0.68 ? 1.8 : Math.max(1.8, (1.0 - Math.pow(t, 1.15)) * 4.8 + 0.8);
    const iw = Math.ceil(halfW);
    for (let u = -iw; u <= iw; u += 1) {
      const f = u / Math.max(1, halfW);
      if (Math.abs(f) > 1.04) continue;
      const wx = Math.round(cx + u);
      const isOuter = Math.abs(f) > 0.66;
      const isMedial = sideSign * u < -halfW * 0.48 && t > 0.08 && t < 0.68;
      const isTip = t > 0.7;
      const frontZ = Math.round(cz + 0.8);
      const innerCol = isTip
        ? pal.charcoalDeep(wx, y, frontZ)
        : isMedial
          ? pal.creamIvory(wx, y, frontZ)
          : isOuter
            ? pal.charcoalMid(wx, y, frontZ)
            : t > 0.42
              ? pal.russetDeep(wx, y, frontZ)
              : pal.earPeach(wx, y, frontZ);
      point(wx, y, frontZ, innerCol, 'fur');
      point(wx, y, frontZ - 1, isTip ? pal.charcoalDeep(wx, y, frontZ - 1) : pal.russetMid(wx, y, frontZ - 1), 'fur');
      point(wx, y, frontZ - 2, isTip ? pal.charcoalDeep(wx, y, frontZ - 2) : pal.charcoalMid(wx, y, frontZ - 2), 'fur');
      if (t < 0.52) {
        point(wx, y, frontZ - 3, pal.charcoalDeep(wx, y, frontZ - 3), 'fur');
      }
    }
  }
}

function attachFoxMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'prowl';
    const isExcited = clip === 'special' || clip === 'attack';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 10.6 : isMove ? 6.0 : 2.0;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isMove ? 0.015 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.14 : isMove ? 0.04 * Math.sin(t * freq * 2) : 0.018 * Math.sin(t * 1.6);
        r.y = isMove ? 0.05 * Math.sin(t * freq) : 0.02 * Math.sin(t * 1.2);
      } else if (name === 'head') {
        r.y = isSleep ? 0.3 : isExcited ? 0.28 * Math.sin(actionT * 3.4) : (isMove ? -0.06 : 0.15) * Math.sin(t * 1.4 + 0.5);
        r.x = isSleep ? 0.25 : isExcited ? -0.14 : 0.04 * Math.sin(t * 2.0);
        r.z = isExcited ? 0.16 * Math.sin(actionT * 2.2) : 0.03 * Math.cos(t * 1.3);
      } else if (name === 'ear_L' || name === 'ear_R') {
        const s = name === 'ear_L' ? -1 : 1;
        const twitch = isExcited ? 0.22 * Math.sin(actionT * 7.2) : 0.07 * Math.sin(t * 2.4);
        r.z = s * (0.04 + twitch * 0.6);
        r.x = 0.08 * Math.sin(t * (isExcited ? 6.0 : 2.1) + (s > 0 ? 0.7 : 0));
      } else if (name === 'tail_0') {
        r.y = (isExcited ? 0.36 : isMove ? 0.26 : 0.16) * Math.sin(t * (isMove ? freq : 2.7) - 0.5);
        r.x = isExcited ? 0.18 : 0.06 * Math.sin(t * 1.9);
      } else if (name === 'tail_1') {
        r.y = (isExcited ? 0.48 : isMove ? 0.34 : 0.22) * Math.sin(t * (isMove ? freq : 2.7) - 1.2);
        r.x = isExcited ? 0.2 : 0.08 * Math.cos(t * 1.9);
      } else if (name.startsWith('leg_')) {
        const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
        if (isMove) r.x = (clip === 'run' ? 0.4 : 0.28) * Math.sin(t * freq + phase);
        else r.x = isSleep ? 0.25 : 0.025 * Math.sin(t * 1.7 + phase);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildCinderEmbertailFoxKitVisual(ctx = {}) {
  const form = ctx.look?.form || 'charcoal_russet';
  const pal = form === 'ash_crimson' ? P_CRIMSON : P_RUSSET;

  return buildMagicalCompanionRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: FOX_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachFoxMotion,
    sculpt(part) {
      // 1. Plump compact charcoal-backed, russet-flanked baby fox trunk with plush cream chest ruff (1 draw)
      part('torso', 'root', [1, 12, 0], [-10, 6, -12], [11, 22, 12], 'fur', ({ ellipsoid }) => {
        for (let z = -9; z <= 9; z += 1) {
          const t = (z + 9) / 18;
          const rx = 5.6 + Math.sin(t * Math.PI) * 1.45;
          const ry = 5.0 + Math.sin(t * Math.PI) * 1.0 + (t > 0.62 ? (t - 0.62) * 2.0 : 0);
          const cy = 12.2 + (t > 0.65 ? (t - 0.65) * 1.8 : 0);
          ellipsoid(0.5, cy, z, rx, ry, 1.05, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, zz);
            if (ny < -0.28) return n > 0.45 ? pal.creamIvory(mx, y, zz) : pal.creamWarm(mx, y, zz);
            if (ny > 0.56 && Math.abs(nx) < 0.48) return n > 0.5 ? pal.charcoalDeep(mx, y, zz) : pal.charcoalMid(mx, y, zz);
            if (ny > 0.25) return n > 0.55 ? pal.russetDeep(mx, y, zz) : pal.russetMid(mx, y, zz);
            return n > 0.58 ? pal.russetBright(mx, y, zz) : pal.russetMid(mx, y, zz);
          }, 'fur');
        }
        // Plush curled cream chest ruff framing neck
        ellipsoid(0.5, 13.8, 8.8, 5.8, 4.6, 2.8, (x, y, z, nx, ny) => {
          const curl = Math.sin(Math.atan2(ny, nx) * 7.0);
          if (ny > 0.55 && z < 9.5) return pal.russetBright(x, y, z);
          return curl > 0.22 || z >= 9.8 ? pal.creamIvory(x, y, z) : pal.creamWarm(x, y, z);
        }, 'fur');
      });

      // 2. Expressive rounded charcoal-and-russet fox-kit head, glossy button nose & bright amber 4x4x2 eyes (3 draws)
      part('head', 'torso', [1, 16, 8], [-10, 12, 4], [11, 28, 24], 'fur', ({ ellipsoid, placeSymmetricEyePair }) => {
        ellipsoid(0.5, 16.4, 9.0, 4.4, 3.6, 3.2, (_x, _y, _z, _nx, ny) => (
          ny < -0.2 ? pal.creamIvory(0, 16, 9) : pal.russetMid(0, 16, 9)
        ), 'fur');

        // Rounded fox-kit cranium
        ellipsoid(0.5, 20.0, 12.2, 6.4, 5.2, 5.6, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          const n = hash3(mx, y, z);
          if (ny < -0.22 || (z >= 14.5 && Math.abs(nx) > 0.42 && ny < 0.22)) {
            return n > 0.4 ? pal.creamIvory(mx, y, z) : pal.creamWarm(mx, y, z);
          }
          if (ny > 0.48 && Math.abs(nx) < 0.46 && z < 16) return n > 0.45 ? pal.charcoalDeep(mx, y, z) : pal.charcoalMid(mx, y, z);
          if (z >= 15.2 && Math.abs(nx) < 0.24 && ny > 0.15) return pal.creamWarm(mx, y, z);
          return n > 0.55 ? pal.russetBright(mx, y, z) : pal.russetMid(mx, y, z);
        }, 'fur');

        // Fluffy outward cream cheek tufts
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 5.6, 17.8, 12.4, 2.4, 2.2, 2.6, (x, y, z, _nx, ny) => (
            ny > 0.4 ? pal.russetBright(x, y, z) : pal.creamIvory(x, y, z)
          ), 'fur');
        }

        // Dainty short kit muzzle centered cleanly below eye band
        for (let z = 15; z <= 20; z += 1) {
          const t = (z - 15) / 5;
          const rx = 3.2 - t * 1.3;
          const ry = 2.4 - t * 0.7;
          const cy = 17.8 - t * 0.55;
          ellipsoid(0.5, cy, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => (
            ny < -0.15 ? pal.creamIvory(x, y, zz) : ny > 0.5 && zz < 19 ? pal.russetBright(x, y, zz) : pal.creamWarm(x, y, zz)
          ), 'fur');
        }

        // Glossy obsidian button nose (`glaze`, 2+ vox thick centered on cx=0.5)
        ellipsoid(0.5, 17.6, 20.6, 1.35, 1.1, 1.15, (_x, y) => (
          y >= 18 ? pal.noseGloss(0, y, 21) : pal.noseObsidian(0, y, 21)
        ), 'glaze');

        // Oversized bright amber `eye_cornea` eyes (4x4x2 bilateral cx=0.5 even-bin aligned!)
        placeSymmetricEyePair({
          xInnerEven: 2,
          yEven: 18,
          zEven: 16,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: 0xffe26b,
          irisDarkHex: 0xb85e09,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x1d181a,
          socketBackMat: 'fur',
          mat: 'eye_cornea',
        });
      });

      // 3-4. Oversized upright pointed ears mirrored cleanly around cx = 0.5 (2 draws)
      part('ear_L', 'head', [-3, 22, 10], [-12, 20, 4], [0, 40, 16], 'fur', ({ point }) => {
        buildFoxEar(-1, point, pal);
      });
      part('ear_R', 'head', [4, 22, 10], [2, 20, 4], [13, 40, 16], 'fur', ({ point }) => {
        buildFoxEar(1, point, pal);
      });

      // 5. Lush curving tail base (1 draw)
      part('tail_0', 'torso', [1, 12, -8], [-6, 6, -22], [7, 20, -6], 'fur', ({ ellipsoid }) => {
        for (let z = -20; z <= -7; z += 1) {
          const t = (z + 20) / 13;
          const r = 3.8 + Math.sin(t * Math.PI * 0.9) * 1.4;
          const cy = 12.2 + Math.pow(1.0 - t, 1.25) * 3.0;
          ellipsoid(0.5, cy, z, r, r * 0.96, 1.1, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            if (ny < -0.28) return pal.creamWarm(mx, y, zz);
            if (ny > 0.52 && Math.abs(nx) < 0.45) return pal.charcoalMid(mx, y, zz);
            return pal.russetMid(mx, y, zz);
          }, 'fur');
        }
      });

      // 6. Big fluffy curled tail plume bursting into a blazing amber-gold `emissive_rune` teardrop flame (2 draws)
      part('tail_1', 'tail_0', [1, 15, -18], [-8, 8, -32], [9, 34, -14], 'fur', ({ ellipsoid }) => {
        for (let i = 0; i <= 18; i += 1) {
          const t = i / 18;
          const cz = -18.0 - Math.sin(t * Math.PI * 0.85) * 8.2;
          const cy = 14.5 + Math.pow(t, 1.05) * 12.5;
          const r = t < 0.54 ? 4.8 + Math.sin(t * Math.PI * 1.1) * 1.25 : Math.max(2.0, 5.2 * (1.0 - (t - 0.5) / 0.58));
          ellipsoid(0.5, cy, cz, r * 0.98, r * 0.98, 1.35, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            if (t >= 0.56) {
              const coreDist = Math.hypot(nx, ny);
              if (t >= 0.8 || (t >= 0.68 && coreDist < 0.5)) return { color: pal.flameCore, mat: 'emissive_rune' };
              if (t >= 0.66 || coreDist < 0.55) return { color: pal.flameGold, mat: 'emissive_rune' };
              return { color: ny < -0.25 ? pal.flameDeep : pal.flameAmber, mat: 'emissive_rune' };
            }
            if (t >= 0.44) {
              const lick = Math.sin(Math.atan2(y - cy, x - 0.5) * 5.0) * 0.08 + t;
              if (lick > 0.53) return { color: pal.flameDeep, mat: 'emissive_rune' };
              return pal.charcoalDeep(mx, y, zz);
            }
            if (ny < -0.28) return pal.creamWarm(mx, y, zz);
            if (ny > 0.52) return pal.charcoalMid(mx, y, zz);
            return pal.russetBright(mx, y, zz);
          }, 'fur');
        }
        // Sculpted teardrop flame crown licking upward from plush tail tip (2+ vox thick!)
        ellipsoid(0.5, 28.0, -21.8, 2.5, 3.2, 2.3, (_x, y, _z, nx, ny) => (
          y >= 29.0 || (Math.abs(nx) < 0.35 && ny > -0.2) ? pal.flameCore : y >= 27.2 ? pal.flameGold : pal.flameAmber
        ), 'emissive_rune');
        ellipsoid(0.5, 31.2, -21.0, 1.45, 2.0, 1.4, pal.flameCore, 'emissive_rune');
      });

      // 7-10. Nimble charcoal-stockinged legs grounded flat at y = 0..1 (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const fcx = 0.5 + s * 3.8;
        const bcx = 0.5 + s * 4.0;
        const xLo = s < 0 ? -8 : 1;
        const xHi = s < 0 ? 0 : 9;

        part(`leg_F${side}`, 'torso', [Math.round(fcx), 10, 6], [xLo, 0, 2], [xHi, 15, 11], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(fcx, 10.8, 5.8, 2.3, 3.0, 2.5, (x, y, z, _nx, ny) => (
            ny < -0.3 ? pal.creamWarm(x, y, z) : pal.russetMid(x, y, z)
          ), 'fur');
          rod(
            [
              [fcx, 10.2, 5.8, 2.0],
              [fcx, 5.8, 5.4, 1.75],
              [fcx, 2.0, 6.2, 1.7],
            ],
            (x, y, z) => (y <= 4.5 ? pal.charcoalMid(x, y, z) : y <= 6.5 ? pal.russetDeep(x, y, z) : pal.russetMid(x, y, z)),
            'fur',
          );
          ellipsoid(fcx, 1.0, 6.6, 2.2, 1.35, 2.6, (x, y, z) => (
            y === 0 ? pal.pawPad : z >= 8.0 ? pal.creamWarm(x, y, z) : pal.charcoalSoft(x, y, z)
          ), 'fur');
        });

        part(`leg_B${side}`, 'torso', [Math.round(bcx), 11, -7], [xLo, 0, -12], [xHi, 16, -2], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(bcx, 11.4, -7.2, 2.5, 3.5, 3.1, (x, y, z, _nx, ny) => (
            ny > 0.4 ? pal.charcoalMid(x, y, z) : pal.russetMid(x, y, z)
          ), 'fur');
          rod(
            [
              [bcx, 10.6, -6.8, 2.1],
              [bcx, 7.2, -5.2, 1.8],
              [bcx, 4.2, -8.2, 1.7],
              [bcx, 1.8, -7.2, 1.68],
            ],
            (x, y, z) => (y <= 4.5 ? pal.charcoalMid(x, y, z) : y <= 6.5 ? pal.russetDeep(x, y, z) : pal.russetMid(x, y, z)),
            'fur',
          );
          ellipsoid(bcx, 1.0, -6.8, 2.2, 1.35, 2.6, (x, y, z) => (
            y === 0 ? pal.pawPad : z >= -5.4 ? pal.creamWarm(x, y, z) : pal.charcoalSoft(x, y, z)
          ), 'fur');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildMagicalCompanionEntry({
  id: ASSET_ID,
  name: '余烬火尾小狐',
  nameEn: 'Cinder Embertail Fox Kit',
  lore: '栖息于余烬焦林边缘的灵巧幼狐。焦炭绒背衬着暖赭侧腹与乳白蓬胸，一对高耸大耳随声轻颤，蓬松卷尾末端跃动着温润琥珀金焰。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['cinder_charred_thicket'],
  tier: 2,
  rarityTier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'small_familiar',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.18, y: 0, z: -0.441 }),
    max: Object.freeze({ x: 0.18, y: 0.63, z: 0.441 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'embertail_fox_kit_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.2, y: 0, z: -0.52 }),
        max: Object.freeze({ x: 0.2, y: 0.66, z: 0.36 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 108,
  declaredVertices: 5200,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['pet', 'companion', 'familiar', 'fox', 'ember', 'quadruped', BIOME_ID],
  combatStats: {
    level: 2,
    maxHp: 54,
    ac: 14,
    speed: 14.5,
    abilities: { STR: 8, DEX: 18, CON: 11, INT: 9, WIS: 13, CHA: 16 },
    actions: ['ember_yip', 'cinder_pounce', 'flame_tail_flick'],
    xpReward: 110,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail_flame', parentBoneId: 'tail_1', position: Object.freeze({ x: 0, y: 0.22, z: -0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#1d181a', eyelidHex: '#ba4c20' },
    mouth: { bone: 'head', lipHex: '#332b2d', backingHex: '#140d0a' },
    overlays: { eyeGlow01: 0.52, eyeGlowHex: '#ffc633' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  companionLink: COMPANION_LINK,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 20, primary: 'fur', secondary: 'emissive_rune', fixed: 'glaze' },
  buildVisual: buildCinderEmbertailFoxKitVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
