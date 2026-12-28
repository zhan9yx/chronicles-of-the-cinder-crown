/**
 * @file src/content/packs/fauna/village_companions_and_working_beasts/pet_highland_shepherd_collie_hound.js
 * Highland Shepherd Collie Hound (`pet_highland_shepherd_collie_hound`).
 * Biomes: `wildflower_meadow`, `kingdom_morningstar` (vs = 0.020m).
 *
 * Friendly sable-and-white fluffy highland sheepdog companion
 * (`quadruped`, 10 solid bones + root, 14 drawCalls):
 * - Rich sable-mahogany saddle mantle over golden-tan flanks with an overflowing
 *   plush cream-white lion ruff around the chest and feathered leg fringes.
 * - Red leather guild collar (`fabric`) buckled cleanly in the upper ruff with
 *   a gleaming rounded brass nameplate tag (`brass`).
 * - Graceful collie head with snowy central nose blaze, glossy dark button nose
 *   (`glaze`), warm espresso-amber 4x4x2 `eye_cornea` eyes, and semi-perked
 *   forward-folded shepherd ears (`ear_L`, `ear_R`).
 * - Sweeping two-segment plumed wagging tail (`tail_0`, `tail_1`) tipped in pure
 *   cream-white, and sturdy white-socked paws grounded flat at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildVillageCompanionEntry,
  buildVillageCompanionRig,
  hash3,
} from './villageCompanionsRigKit.js';

export const ASSET_ID = 'pet_highland_shepherd_collie_hound';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'kingdom_morningstar';
export const VOXEL_SIZE_METERS = 0.02;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'brass', 'glaze', 'eye_cornea']);

export const COMPANION_LINK = Object.freeze({
  assetId: ASSET_ID,
  polityId: POLITY_ID,
  factionOrigin: 'kingdom_morningstar',
  schoolOrigin: 'pastoral_herding_guild',
  rarityTier: 1,
  climateTags: Object.freeze(['temperate', 'meadow', 'homestead']),
  subBiomes: Object.freeze(['wildflower_meadow', 'kingdom_morningstar']),
  companionPerk: Object.freeze({
    id: 'perk_shepherd_flock_watch',
    name: '牧犬守望',
    nameEn: 'Shepherd Flock Watch',
    effect: 'homestead_alert_and_stamina_regen',
    magnitude: 0.14,
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'canis_shepherd_collie',
  archetype: 'digitigrade_herder',
  intelligenceTier: 'Medium',
  dignityTier: 'LoyalShepherdHound',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.82, 0.52, 0.2]),
});

// Bone-local meter coordinates relative to head pivot [1, 19, 9]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.02, 0.1]),
      max: Object.freeze([-0.02, 0.06, 0.16]),
    }),
    center: Object.freeze([-0.05, 0.04, 0.14]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9e5c1f',
    eyelidHex: '#593318',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, 0.02, 0.1]),
      max: Object.freeze([0.08, 0.06, 0.16]),
    }),
    center: Object.freeze([0.05, 0.04, 0.14]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9e5c1f',
    eyelidHex: '#593318',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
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
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.5,
  sway: 0.042,
  lateral: 0.02,
  counter: 0.036,
  tailLag: 0.72,
  crestLag: 0.26,
  breathHz: 0.72,
  breath: 0.018,
  curiosity: 0.44,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.34,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'collie_sable_white',
    look: Object.freeze({ form: 'sable_white', biome: BIOME_ID }),
    summaryZh: '金貂白领高地牧羊犬：暖棕毛背、丰厚奶白胸襟、朱红公会皮圈与黄铜铭牌',
  }),
  Object.freeze({
    id: 'collie_tricolor_black',
    look: Object.freeze({ form: 'tricolor_black', biome: BIOME_ID }),
    summaryZh: '三色墨羽高地牧羊犬：乌黑鞍背、栗棕颊纹、雪白胸襟与靛蓝公会皮圈',
  }),
]);

const P_SABLE = Object.freeze({
  sableDeep: paint('fur', 0x5c371c, { variance: 0.025 }),
  sableMid: paint('fur', 0x995f2b, { variance: 0.028 }),
  sableGold: paint('fur', 0xc98d44, { variance: 0.026 }),
  sableLight: paint('fur', 0xdba760, { variance: 0.024 }),
  creamWarm: paint('fur', 0xeee0c8, { variance: 0.02 }),
  creamWhite: paint('fur', 0xf7f1e4, { variance: 0.018 }),
  earInner: paint('fur', 0xdeada0, { variance: 0.024 }),
  collarMain: paint('silk', 0xb82e2e, { variance: 0.024 }),
  collarDark: paint('silk', 0x801c1c, { variance: 0.022 }),
  brassBright: paint('metal', 0xebc052, { variance: 0.022 }),
  brassMid: paint('metal', 0xc49430, { variance: 0.024 }),
  noseDark: paint('glaze', 0x1e1817, { variance: 0.018 }),
  noseGloss: paint('glaze', 0x453836, { variance: 0.018 }),
  pawPad: 0x261f1e,
  eyeIris: 0xc27623,
  eyeLight: 0xe6a147,
  eyeDark: 0x542b0f,
  eyePupil: 0x140b06,
  eyeGlint: 0xfffce8,
});

const P_TRICOLOR = Object.freeze({
  ...P_SABLE,
  sableDeep: paint('fur', 0x201f24, { variance: 0.024 }),
  sableMid: paint('fur', 0x353238, { variance: 0.026 }),
  sableGold: paint('fur', 0xb06f38, { variance: 0.026 }),
  sableLight: paint('fur', 0xc9884f, { variance: 0.024 }),
  collarMain: paint('silk', 0x2c568c, { variance: 0.024 }),
  collarDark: paint('silk', 0x1c375e, { variance: 0.022 }),
  eyeIris: 0xc98026,
  eyeLight: 0xeba94e,
});

const COLLIE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.38], ry: [-0.66, 0.66], rz: [-0.28, 0.28], bend: 0.78 }),
  ear_L: jointLimits('ear', false, { rx: [-0.26, 0.26], ry: [-0.2, 0.2], rz: [-0.3, 0.25], bend: 0.4 }),
  ear_R: jointLimits('ear', false, { rx: [-0.26, 0.26], ry: [-0.2, 0.2], rz: [-0.25, 0.3], bend: 0.4 }),
  tail_0: jointLimits('tail', false, { rx: [-0.42, 0.42], ry: [-0.54, 0.54], rz: [-0.24, 0.24], bend: 0.68 }),
  tail_1: jointLimits('tail', false, { rx: [-0.46, 0.46], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.74 }),
});

function buildFoldedCollieEar(sideSign, rod, ellipsoid, pal) {
  // Graceful semi-perked collie ear with gentle forward-folded tip closer to crown
  const xBase = 0.5 + sideSign * 3.8;
  rod(
    [
      [xBase, 25.0, 11.4, 1.95, 2.0, 1.85],
      [xBase + sideSign * 0.9, 28.0, 11.2, 1.65, 1.7, 1.6],
      [xBase + sideSign * 1.2, 30.0, 11.6, 1.35, 1.35, 1.35],
    ],
    (x, y, z, t) => {
      const mx = x < 1 ? 1 - x : x;
      if (z >= 12.2 && t < 0.72) return pal.earInner(mx, y, z);
      if (t > 0.68) return pal.sableDeep(mx, y, z);
      return pal.sableMid(mx, y, z);
    },
    'fur',
  );
  // Softly drooping forward-folded ear tip
  rod(
    [
      [xBase + sideSign * 1.2, 29.8, 11.9, 1.3, 1.25, 1.35],
      [xBase + sideSign * 1.8, 28.6, 13.4, 1.15, 1.1, 1.2],
    ],
    (x, y, z) => pal.sableDeep(x < 1 ? 1 - x : x, y, z),
    'fur',
  );
  // Soft inner cream ear feathering at base
  ellipsoid(xBase + sideSign * 0.1, 26.0, 12.1, 1.0, 1.4, 1.0, pal.creamWarm, 'fur');
}

function attachCollieMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isRun = clip === 'run';
    const isWalk = clip === 'walk';
    const isMove = isWalk || isRun;
    const isAttack = clip === 'attack';
    const isExcited = clip === 'special';
    const isSleep = clip === 'sleep';
    const isDeath = clip === 'death';
    const freq = isRun ? 9.2 : isWalk ? 5.6 : 1.8;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;
      if (isDeath) {
        if (name === 'torso') {
          r.z = 1.15;
          p.y = b.y - 0.12;
        } else if (name === 'head') {
          r.x = 0.25;
        }
      } else if (name === 'torso') {
        if (isAttack) {
          const lunge = Math.pow(Math.max(0, Math.sin(actionT * 4.8)), 1.6);
          p.y = b.y + 0.03 * lunge;
          p.z = b.z + 0.08 * lunge;
          r.x = -0.14 * lunge + 0.06;
        } else if (isExcited) {
          // Playful shepherd play-bow bounce!
          const bow = 0.5 + 0.5 * Math.sin(actionT * 5.2);
          p.y = b.y - 0.03 * bow;
          r.x = 0.22 * bow;
        } else if (isMove) {
          const bounce = isRun ? 0.032 : 0.018;
          p.y = b.y + bounce * Math.abs(Math.sin(t * freq));
          r.x = (isRun ? 0.11 : 0.04) * Math.sin(t * freq * (isRun ? 1 : 2));
          r.y = (isRun ? 0.06 : 0.045) * Math.sin(t * freq);
          r.z = (isRun ? 0.045 : 0.028) * Math.cos(t * freq);
        } else {
          r.x = isSleep ? 0.10 : 0.016 * Math.sin(t * 1.6);
          r.y = isSleep ? 0 : 0.018 * Math.sin(t * 1.1);
        }
      } else if (name === 'head') {
        if (isAttack) {
          const snap = Math.sin(actionT * 4.8);
          r.x = -0.18 + 0.24 * Math.max(0, snap);
          r.y = 0.12 * Math.sin(actionT * 3.0);
        } else if (isExcited) {
          r.x = -0.22;
          r.y = 0.24 * Math.sin(actionT * 4.0);
          r.z = 0.16 * Math.cos(actionT * 2.4);
        } else if (isMove) {
          r.x = isRun ? -0.10 * Math.sin(t * freq) : -0.04 * Math.sin(t * freq * 2);
          r.y = -0.05 * Math.sin(t * freq);
          r.z = 0.03 * Math.cos(t * freq);
        } else {
          r.y = isSleep ? 0.26 : 0.15 * Math.sin(t * 1.3);
          r.x = isSleep ? 0.24 : 0.04 * Math.sin(t * 1.9);
          r.z = isSleep ? 0.06 : 0.05 * Math.cos(t * 1.1);
        }
      } else if (name === 'ear_L' || name === 'ear_R') {
        const s = name === 'ear_L' ? -1 : 1;
        const bounce = isMove ? 0.16 * Math.abs(Math.sin(t * freq)) : (isExcited || isAttack) ? 0.24 * Math.sin(actionT * 6.0) : 0.06 * Math.sin(t * 2.0);
        r.x = 0.08 * Math.sin(t * (isExcited ? 5.5 : 2.0));
        r.z = s * bounce;
      } else if (name === 'tail_0') {
        r.y = (isExcited ? 0.48 : isMove ? 0.34 : 0.28) * Math.sin(t * (isMove ? freq * 1.1 : 3.8));
        r.x = isExcited ? 0.20 : isAttack ? -0.14 : 0.06 * Math.sin(t * 2.1);
      } else if (name === 'tail_1') {
        r.y = (isExcited ? 0.62 : isMove ? 0.44 : 0.36) * Math.sin(t * (isMove ? freq * 1.1 : 3.8) - 0.65);
        r.x = isExcited ? 0.24 : 0.08 * Math.cos(t * 2.1);
      } else if (name.startsWith('leg_')) {
        const isFront = name.startsWith('leg_F');
        const diagPhase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
        const gallopPhase = isFront ? (name === 'leg_FL' ? 0 : 0.45) : (name === 'leg_BL' ? Math.PI : Math.PI + 0.45);
        if (isRun) {
          const ph = t * freq + gallopPhase;
          r.x = 0.48 * Math.sin(ph);
          p.y = b.y + 0.018 * Math.max(0, Math.cos(ph));
        } else if (isWalk) {
          const ph = t * freq + diagPhase;
          r.x = 0.34 * Math.sin(ph);
          p.y = b.y + 0.012 * Math.max(0, Math.cos(ph));
        } else if (isAttack) {
          const lunge = Math.max(0, Math.sin(actionT * 4.8));
          r.x = isFront ? -0.45 * lunge : 0.38 * lunge;
        } else if (isExcited) {
          const bow = 0.5 + 0.5 * Math.sin(actionT * 5.2);
          r.x = isFront ? -0.32 * bow : 0.14 * bow;
        } else {
          r.x = isSleep ? 0.24 : 0;
        }
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildHighlandShepherdCollieVisual(ctx = {}) {
  const form = ctx.look?.form || 'sable_white';
  const pal = form === 'tricolor_black' ? P_TRICOLOR : P_SABLE;

  return buildVillageCompanionRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: COLLIE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachCollieMotion,
    sculpt(part) {
      // 1. Fluffy highland sheepdog trunk, overflowing cream chest ruff, red guild collar & brass tag (3 draws)
      part('torso', 'root', [1, 14, 0], [-10, 8, -15], [11, 25, 15], 'fur', ({ ellipsoid, box }) => {
        for (let z = -12; z <= 10; z += 1) {
          const t = (z + 12) / 22;
          const rx = 5.2 + Math.sin(t * Math.PI) * 1.4 + (t > 0.65 ? (t - 0.65) * 1.8 : 0);
          const ry = 4.6 + Math.sin(t * Math.PI) * 1.05 + (t > 0.62 ? (t - 0.62) * 2.2 : 0);
          const cy = 14.0 + (t > 0.65 ? (t - 0.65) * 2.0 : 0);
          ellipsoid(0.5, cy, z, rx, ry, 1.05, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            // Fluffy white belly skirt and feathered lower flanks
            if (ny < -0.26 || (t > 0.72 && ny < 0.35)) {
              return ny < -0.42 || t > 0.8 ? pal.creamWhite(mx, y, zz) : pal.creamWarm(mx, y, zz);
            }
            // Smooth sable saddle mantle flowing into warm golden flanks (no noisy speckles)
            if (ny > 0.44 && t > 0.08 && t < 0.72) {
              return ny > 0.68 ? pal.sableDeep(mx, y, zz) : pal.sableMid(mx, y, zz);
            }
            if (t > 0.68 && ny > 0.35) return pal.sableMid(mx, y, zz);
            return ny > 0.1 ? pal.sableGold(mx, y, zz) : pal.sableLight(mx, y, zz);
          }, 'fur');
        }
        // Signature plush scalloped cream-white lion ruff overflowing around chest & shoulders
        ellipsoid(0.5, 15.0, 9.6, 6.2, 5.0, 3.4, (x, y, z, nx, ny) => {
          const curl = Math.sin(Math.atan2(ny, nx) * 8.0);
          if (ny > 0.62 && z < 10.2) return pal.sableMid(x, y, z);
          return curl > 0.1 || z >= 10.4 ? pal.creamWhite(x, y, z) : pal.creamWarm(x, y, z);
        }, 'fur');
        // Shaggy lower apron fringe hanging softly between front shoulders
        ellipsoid(0.5, 11.4, 10.6, 4.2, 2.5, 2.3, (x, y, z, _nx, ny) => (
          ny > -0.2 ? pal.creamWhite(x, y, z) : pal.creamWarm(x, y, z)
        ), 'fur');

        // Vibrant red leather guild collar encircling neck crest (sits proud & visible at LOD0 & LOD1!)
        ellipsoid(0.5, 18.2, 8.8, 5.0, 2.2, 3.8, (x, y, z) => (
          y <= 17.2 ? pal.collarDark(x, y, z) : pal.collarMain(x, y, z)
        ), 'fabric');
        // Front collar band wrapping proud around upper white ruff
        box(-4, 17, 11, 5, 18, 13, (x, y, z) => (
          y === 17 ? pal.collarDark(x, y, z) : pal.collarMain(x, y, z)
        ), 'fabric');

        // Gleaming rounded brass guild medallion tag dangling proud at center chest (survives LOD1!)
        ellipsoid(0.5, 15.2, 13.3, 2.0, 2.0, 1.6, (x, y, z) => (
          y >= 16 || z >= 14 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z)
        ), 'brass');
      });

      // 2. Graceful collie head with cream nose blaze, glossy dark nose & RECESSED warm expressive eyes (3 draws)
      part('head', 'torso', [1, 19, 9], [-10, 15, 4], [11, 30, 25], 'fur', ({ ellipsoid, point, clearBox }) => {
        // Thick fluffy neck bridge into upper torso collar
        ellipsoid(0.5, 19.0, 9.2, 4.8, 3.8, 3.6, (_x, y, z, _nx, ny) => (
          ny < -0.1 ? pal.creamWhite(0, y, z) : pal.sableMid(0, y, z)
        ), 'fur');

        // Fuller rounded highland collie cranium so eye sockets nestle cleanly inside skull contour
        ellipsoid(0.5, 22.4, 12.6, 6.2, 5.2, 5.9, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          const n = hash3(mx, y, z);
          // Classic collie white blaze running vertically between eyes up forehead
          if (z >= 14.5 && Math.abs(x - 0.5) <= 1.5 && ny > -0.35) {
            return pal.creamWhite(mx, y, z);
          }
          // Warm cream fluffy lower cheeks and chin
          if (ny < -0.18 || (z >= 13.8 && Math.abs(nx) > 0.52 && ny < 0.18)) {
            return n > 0.4 ? pal.creamWhite(mx, y, z) : pal.creamWarm(mx, y, z);
          }
          // Tricolor tan eyebrow pips / sable warm brow
          if (z >= 15.4 && ny > 0.32 && Math.abs(nx) >= 0.25 && Math.abs(nx) <= 0.65) {
            return pal.sableGold(mx, y, z);
          }
          if (ny > 0.34 && z < 16.5) return n > 0.5 ? pal.sableDeep(mx, y, z) : pal.sableMid(mx, y, z);
          return n > 0.55 ? pal.sableGold(mx, y, z) : pal.sableMid(mx, y, z);
        }, 'fur');

        // Plush fluffy outward cheek fringes framing face gently
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 5.3, 20.0, 12.4, 2.2, 2.1, 2.4, (x, y, z, _nx, ny) => (
            ny > 0.35 ? pal.sableGold(x, y, z) : pal.creamWhite(x, y, z)
          ), 'fur');
          // Soft overhanging sable brow ridge framing each recessed eye from above
          ellipsoid(0.5 + s * 3.1, 23.6, 15.8, 2.2, 1.0, 1.5, pal.sableDeep, 'fur');
        }

        // Graceful classic collie wedge muzzle with white bridge & cream jaw
        for (let z = 15; z <= 22; z += 1) {
          const t = (z - 15) / 7;
          const rx = 3.2 - t * 1.15;
          const ry = 2.45 - t * 0.6;
          const cy = 19.8 - t * 0.85;
          ellipsoid(0.5, cy, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => {
            if (Math.abs(x - 0.5) <= 1.2 && ny > 0.1) return pal.creamWhite(x, y, zz);
            if (ny < -0.15) return pal.creamWhite(x, y, zz);
            return zz >= 20 ? pal.creamWarm(x, y, zz) : pal.sableLight(x, y, zz);
          }, 'fur');
        }

        // Glossy dark button nose at muzzle tip (centered cx=0.5, even-bin aligned to survive LOD1!)
        ellipsoid(0.5, 19.2, 22.8, 1.65, 1.35, 1.45, (_x, y) => (
          y >= 19.7 ? pal.noseGloss(0, y, 23) : pal.noseDark(0, y, 23)
        ), 'glaze');

        // Recessed flush Option-B 4x2x4 canine eyes (even-aligned y=20..21, z=14..17, brow overhanging y=23,
        // downsamples to exact symmetric 2x1x2 = 4 LOD1 eye voxels per side with >= 32 visible LOD1 vertices!)
        for (const s of [1, -1]) {
          // Carve recessed brow/cheek socket opening right in front of the eye so front & inner bevels read crisply
          for (let dy = 0; dy < 2; dy += 1) {
            const y = 20 + dy;
            for (let da = 0; da < 4; da += 1) {
              const rx = 2 + da;
              const x = s > 0 ? rx : 1 - rx;
              // Clear outer cheek fur directly in front of the recessed eye opening
              point(x, y, 13, 0x26170e, 'fur');
              for (let dz = 0; dz < 4; dz += 1) {
                const z = 14 + dz;
                const isFront = dz === 3;
                let col;
                if (!isFront) {
                  // Even-aligned LOD1 bin colors (2x1x2 = 4 bins per side, identical L & R!)
                  col = da < 2 ? pal.eyePupil : pal.eyeIris;
                } else {
                  const isGlint = dy === 1 && da === 1;
                  const isPupil = (da === 1 || da === 2) && !isGlint;
                  const isInnerIris = da === 0;
                  col = isGlint
                    ? pal.eyeGlint
                    : isPupil
                      ? pal.eyePupil
                      : isInnerIris
                        ? (dy === 0 ? pal.eyeLight : pal.eyeIris)
                        : (dy === 1 ? pal.eyeDark : pal.eyeIris);
                }
                point(x, y, z, col, 'eye_cornea');
              }
            }
          }
          // Carve crisp 1-voxel recessed step right in front of the eye (z = 18..19) so front & side faces stay unoccluded at LOD1
          const xClear0 = s > 0 ? 2 : -4;
          const xClear1 = s > 0 ? 5 : -1;
          clearBox(xClear0, 20, 18, xClear1, 21, 19);
        }
      });

      // 3-4. Semi-perked forward-folded shepherd ears mirrored around cx = 0.5 (2 draws)
      part('ear_L', 'head', [-4, 25, 11], [-12, 23, 8], [0, 35, 16], 'fur', ({ rod, ellipsoid }) => {
        buildFoldedCollieEar(-1, rod, ellipsoid, pal);
      });
      part('ear_R', 'head', [5, 25, 11], [2, 23, 8], [13, 35, 16], 'fur', ({ rod, ellipsoid }) => {
        buildFoldedCollieEar(1, rod, ellipsoid, pal);
      });

      // 5. Lush plumed tail base (1 draw)
      part('tail_0', 'torso', [1, 14, -11], [-6, 7, -24], [7, 21, -8], 'fur', ({ rod }) => {
        rod(
          [
            [0.5, 14.0, -10.5, 2.8],
            [0.5, 12.2, -15.5, 3.2, 2.9, 2.8],
            [0.5, 13.0, -20.5, 3.4, 3.2, 2.8],
          ],
          (x, y, z, t) => {
            const mx = x < 1 ? 1 - x : x;
            if (y < 11.2) return pal.creamWarm(mx, y, z);
            if (t > 0.65 && y >= 14.2) return pal.sableDeep(mx, y, z);
            return pal.sableMid(mx, y, z);
          },
          'fur',
        );
      });

      // 6. Sweeping fluffy wagging cream-tipped collie plume (1 draw)
      part('tail_1', 'tail_0', [1, 13, -20], [-6, 9, -32], [7, 26, -16], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0.5, 13.0, -19.5, 3.2, 3.0, 2.8],
            [0.5, 16.4, -24.5, 3.5, 3.4, 3.2],
            [0.5, 20.4, -26.8, 3.0, 3.1, 2.8],
            [0.5, 23.2, -25.8, 2.0, 2.2, 2.0],
          ],
          (x, y, z, t) => {
            const mx = x < 1 ? 1 - x : x;
            if (t >= 0.66) return pal.creamWhite(mx, y, z);
            if (y < 15.2 || t >= 0.5) return pal.creamWarm(mx, y, z);
            if (y >= 18.2 && t < 0.45) return pal.sableDeep(mx, y, z);
            return pal.sableGold(mx, y, z);
          },
          'fur',
        );
        ellipsoid(0.5, 23.0, -25.8, 2.3, 2.4, 2.1, pal.creamWhite, 'fur');
      });

      // 7-10. Feathered highland shepherd legs TUCKED SNUGLY INSIDE ribcage/haunches (no pop-out in walk/run!)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const fcx = 0.5 + s * 3.1;
        const bcx = 0.5 + s * 3.2;
        const xLo = s < 0 ? -8 : 0;
        const xHi = s < 0 ? 1 : 9;

        part(`leg_F${side}`, 'torso', [Math.round(fcx), 12, 6], [xLo, 0, 2], [xHi, 18, 12], 'fur', ({ ellipsoid, rod }) => {
          // Deeply embedded rounded shoulder socket cap overlapping inside torso ribcage
          ellipsoid(fcx - s * 0.6, 13.8, 6.0, 2.6, 3.6, 2.9, (x, y, z) => (
            y <= 11.2 ? pal.creamWhite(x, y, z) : pal.sableGold(x, y, z)
          ), 'fur');
          rod(
            [
              [fcx - s * 0.4, 13.0, 6.0, 2.15],
              [fcx, 7.2, 5.6, 1.8],
              [fcx, 2.2, 6.3, 1.85],
            ],
            (x, y, z) => (y <= 6.2 ? pal.creamWhite(x, y, z) : z <= 4.7 ? pal.creamWarm(x, y, z) : pal.sableGold(x, y, z)),
            'fur',
          );
          // Feathered rear elbow fringe
          ellipsoid(fcx, 8.6, 4.4, 1.4, 2.2, 1.4, pal.creamWarm, 'fur');
          ellipsoid(fcx, 1.0, 6.9, 2.2, 1.35, 2.6, (x, y, z) => (
            y === 0 ? pal.pawPad : pal.creamWhite(x, y, z)
          ), 'fur');
        });

        part(`leg_B${side}`, 'torso', [Math.round(bcx), 13, -8], [xLo, 0, -14], [xHi, 19, -2], 'fur', ({ ellipsoid, rod }) => {
          // Deeply embedded muscular haunch socket cap overlapping inside torso croup
          ellipsoid(bcx - s * 0.6, 14.0, -8.0, 2.8, 4.0, 3.5, (x, y, z, _nx, ny) => (
            ny > 0.35 ? pal.sableDeep(x, y, z) : ny < -0.25 ? pal.creamWarm(x, y, z) : pal.sableMid(x, y, z)
          ), 'fur');
          rod(
            [
              [bcx - s * 0.4, 12.6, -7.8, 2.25],
              [bcx, 8.4, -6.0, 1.9],
              [bcx, 4.8, -9.2, 1.75],
              [bcx, 2.0, -8.2, 1.8],
            ],
            (x, y, z) => (y <= 5.5 ? pal.creamWhite(x, y, z) : y <= 7.8 ? pal.creamWarm(x, y, z) : pal.sableMid(x, y, z)),
            'fur',
          );
          ellipsoid(bcx, 1.0, -7.6, 2.2, 1.35, 2.6, (x, y, z) => (
            y === 0 ? pal.pawPad : pal.creamWhite(x, y, z)
          ), 'fur');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildVillageCompanionEntry({
  id: ASSET_ID,
  name: '高地牧羊柯利犬',
  nameEn: 'Highland Shepherd Collie Hound',
  lore: '晨星王国野花牧场与村落广场最受欢迎的牧羊犬。蓬松的金貂毛背衬着丰厚雪白胸襟，脖颈系着朱红公会皮圈与黄铜铭牌，折尖双耳与暖琥珀圆目透着温顺与机警。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['wildflower_meadow', 'kingdom_morningstar'],
  tier: 1,
  rarityTier: 1,
  rigCategory: 'quadruped',
  sizeTier: 'small_companion',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.14, y: 0, z: -0.54 }),
    max: Object.freeze({ x: 0.14, y: 0.64, z: 0.54 }),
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
      tag: 'highland_shepherd_collie_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.22, y: 0, z: -0.56 }),
        max: Object.freeze({ x: 0.22, y: 0.66, z: 0.48 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['pet', 'companion', 'village', 'homestead', 'dog', 'collie', 'shepherd', 'quadruped', BIOME_ID],
  combatStats: {
    level: 1,
    maxHp: 56,
    ac: 13,
    speed: 14.0,
    abilities: { STR: 10, DEX: 15, CON: 12, INT: 8, WIS: 15, CHA: 16 },
    actions: ['friendly_bark', 'herd_nudge', 'loyal_nip'],
    xpReward: 60,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'collar_tag', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.04, z: 0.26 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#47230d', eyelidHex: '#995d28' },
    mouth: { bone: 'head', lipHex: '#33241c', backingHex: '#140b06' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#d9923d' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  companionLink: COMPANION_LINK,
  iconRecipeCfg: { azimuthDeg: 35, elevationDeg: 20, primary: 'fur', secondary: 'fabric', fixed: 'brass' },
  buildVisual: buildHighlandShepherdCollieVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
