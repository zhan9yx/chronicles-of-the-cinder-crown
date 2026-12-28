/**
 * @file src/content/packs/fauna/village_companions_and_working_beasts/pet_post_messenger_barn_owl.js
 * Messenger Barn-Owl (`pet_post_messenger_barn_owl`).
 * Biomes: `whispering_forest`, `silver_spire_academy` (vs = 0.018m).
 *
 * Perched heart-faced cream-and-cinnamon courier barn-owl companion
 * (`winged_drake` rig / `avian_winged` motionProfile, 7 solid bones + root, 11 drawCalls):
 * - Upright plump snowy-cream feathered breast speckled subtly with golden-buff
 *   teardrop flecks, backed by a warm cinnamon-buff mantle.
 * - Tiny crimson leather message-scroll pouch (`fabric`) strapped diagonally at
 *   the breast with an ivory parchment scroll roll peeking out and a gleaming
 *   brass pouch clasp (`brass`).
 * - Iconic crisp heart-shaped ivory facial disc framed in cinnamon-rust ruff,
 *   dainty hooked ivory beak (`glaze`), and large expressive dark-amber 4x4x2
 *   `eye_cornea` eyes surviving identically at LOD1.
 * - Sculpted speckled golden-buff folded wings (`wing_L`, `wing_R`), barred
 *   fanned tail (`tail`), and fluffy feathered legs ending in perched pale-slate
 *   talons grounded flat at y = 0..1 (`leg_L`, `leg_R`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildVillageCompanionEntry,
  buildVillageCompanionRig,
  hash3,
} from './villageCompanionsRigKit.js';

export const ASSET_ID = 'pet_post_messenger_barn_owl';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const VOXEL_SIZE_METERS = 0.018;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'fabric', 'brass', 'glaze', 'eye_cornea']);

export const COMPANION_LINK = Object.freeze({
  assetId: ASSET_ID,
  polityId: POLITY_ID,
  factionOrigin: 'silver_spire_academy',
  schoolOrigin: 'academy_courier_post',
  rarityTier: 2,
  climateTags: Object.freeze(['temperate', 'forest', 'homestead']),
  subBiomes: Object.freeze(['whispering_forest', 'silver_spire_academy']),
  companionPerk: Object.freeze({
    id: 'perk_barn_owl_swift_post',
    name: '羽翼传书',
    nameEn: 'Barn-Owl Swift Post',
    effect: 'mail_dispatch_speed_and_night_scouting',
    magnitude: 0.18,
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'tyto_courier_barn_owl',
  archetype: 'perched_avian_courier',
  intelligenceTier: 'Medium',
  dignityTier: 'SwiftLetterBearer',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.18,
  moodTint: Object.freeze([0.78, 0.42, 0.12]),
});

// Bone-local meter coordinates relative to head pivot [1, 21, 1]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.09, 0.054, 0.108]),
      max: Object.freeze([-0.018, 0.126, 0.144]),
    }),
    center: Object.freeze([-0.054, 0.09, 0.126]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9c4d14',
    eyelidHex: '#7d4d2c',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.018, 0.054, 0.108]),
      max: Object.freeze([0.09, 0.126, 0.144]),
    }),
    center: Object.freeze([0.054, 0.09, 0.126]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9c4d14',
    eyelidHex: '#7d4d2c',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.6,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.032,
  tailLag: 0.62,
  wingLag: 0.5,
  crestLag: 0.2,
  breathHz: 0.82,
  breath: 0.016,
  curiosity: 0.52,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.32,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'owl_cream_cinnamon',
    look: Object.freeze({ form: 'cream_cinnamon', biome: BIOME_ID }),
    summaryZh: '奶油肉桂传信仓鸮：心形雪白面盘、金褐斑羽折翼、绯红信囊与象牙卷轴',
  }),
  Object.freeze({
    id: 'owl_frost_slate',
    look: Object.freeze({ form: 'frost_slate', biome: BIOME_ID }),
    summaryZh: '霜灰学院传信仓鸮：月白心盘、银褐灰斑折翼、深蓝信囊与黄铜搭扣',
  }),
]);

const P_CINNAMON = Object.freeze({
  discIvory: paint('feather', 0xfaf0e2, { variance: 0.016 }),
  discWarm: paint('feather', 0xf0dfca, { variance: 0.02 }),
  chestCream: paint('feather', 0xf5e9d7, { variance: 0.02 }),
  chestSpeck: paint('feather', 0xa67044, { variance: 0.026 }),
  buffLight: paint('feather', 0xdba970, { variance: 0.024 }),
  buffMid: paint('feather', 0xc2874c, { variance: 0.026 }),
  cinnamonRich: paint('feather', 0x99582d, { variance: 0.028 }),
  cinnamonDark: paint('feather', 0x63361b, { variance: 0.026 }),
  speckWhite: 0xf7eee0,
  speckDark: 0x3f2618,
  pouchMain: paint('silk', 0xa3262d, { variance: 0.024 }),
  pouchDark: paint('silk', 0x6e171c, { variance: 0.022 }),
  scrollPaper: paint('silk', 0xf0e3c6, { variance: 0.02 }),
  brassBright: paint('metal', 0xebc052, { variance: 0.02 }),
  brassMid: paint('metal', 0xb88628, { variance: 0.024 }),
  beakIvory: paint('glaze', 0xebdcc2, { variance: 0.018 }),
  beakTip: paint('glaze', 0x8a755c, { variance: 0.02 }),
  talonTan: 0x6b5848,
  clawDark: 0x261f1a,
  eyeIris: 0xc96e1d,
  eyeLight: 0xf0a33c,
  eyeDark: 0x5c2709,
  eyePupil: 0x120905,
  eyeGlint: 0xfffce8,
});

const P_FROST = Object.freeze({
  ...P_CINNAMON,
  buffLight: paint('feather', 0xc2c6cd, { variance: 0.024 }),
  buffMid: paint('feather', 0x9497a1, { variance: 0.026 }),
  cinnamonRich: paint('feather', 0x676b78, { variance: 0.028 }),
  cinnamonDark: paint('feather', 0x40434e, { variance: 0.026 }),
  chestSpeck: paint('feather', 0x6f7380, { variance: 0.026 }),
  pouchMain: paint('silk', 0x244678, { variance: 0.024 }),
  pouchDark: paint('silk', 0x162b4d, { variance: 0.022 }),
});

const OWL_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.42], ry: [-0.95, 0.95], rz: [-0.36, 0.36], bend: 1.05 }),
  wing_L: jointLimits('wing', false, { rx: [-0.45, 0.45], ry: [-0.42, 0.42], rz: [-0.9, 0.35], bend: 0.95 }),
  wing_R: jointLimits('wing', false, { rx: [-0.45, 0.45], ry: [-0.42, 0.42], rz: [-0.35, 0.9], bend: 0.95 }),
  tail: jointLimits('tail', false, { rx: [-0.42, 0.42], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.62 }),
});

function attachOwlMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isFly = clip === 'fly_flap' || clip === 'fly_glide';
    const isExcited = clip === 'special' || clip === 'attack';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 8.8 : isMove ? 5.2 : 1.9;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isFly ? 0.04 * Math.sin(t * 7.6) : isMove ? 0.014 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.12 : isFly ? 0.26 : isMove ? 0.05 * Math.sin(t * freq * 2) : 0.016 * Math.sin(t * 1.6);
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.54 + 0.10 * Math.sin(t * 3.0);
          r.x = 0.34 + 0.12 * Math.sin(t * 7.6);
          r.z = -0.14;
        } else {
          // Signature curious owl head-tilt & wide swivel!
          r.y = isSleep ? 0.42 : isExcited ? 0.36 * Math.sin(actionT * 3.0) : 0.22 * Math.sin(t * 1.0);
          r.z = isSleep ? 0.08 : isExcited ? 0.22 * Math.sin(actionT * 2.1) : 0.12 * Math.sin(t * 0.75 + 0.5);
          r.x = isSleep ? 0.22 : isExcited ? -0.1 : 0.03 * Math.sin(t * 1.7);
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.0);
          r.z = name === 'wing_L' ? 0.54 + 0.14 * groom : -0.18 - 0.04 * Math.sin(t * 1.7);
        } else {
          const wave = clip === 'fly_flap'
            ? Math.sin(t * 8.6) * 0.62
            : isExcited
              ? Math.sin(actionT * 6.5) * 0.28
              : isMove
                ? Math.sin(t * freq) * 0.1
                : Math.sin(t * 1.7) * 0.035;
          const spread = clip === 'fly_flap' ? -0.45 : clip === 'fly_glide' ? -0.58 : isExcited ? -0.16 : 0;
          r.z = -side * (spread + wave);
        }
      } else if (name === 'tail') {
        r.x = isFly ? -0.12 : isMove ? 0.08 * Math.sin(t * freq) : 0.04 * Math.sin(t * 1.6);
        r.y = isExcited ? 0.2 * Math.sin(actionT * 4.2) : 0.04 * Math.cos(t * 1.4);
      } else if (name.startsWith('leg_')) {
        const phase = name === 'leg_L' ? 0 : Math.PI;
        if (isFly) r.x = -0.35;
        else if (isMove) r.x = (clip === 'run' ? 0.3 : 0.22) * Math.sin(t * freq + phase);
        else r.x = 0.01 * Math.sin(t * 1.5);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

function drawFoldedOwlWing(ellipsoid, point, s, pal) {
  const cx = (u) => 0.5 + s * u;
  // Plump layered teardrop folded barn-owl wing tucked snugly against flank
  for (let y = 7; y <= 21; y += 1) {
    const t = (y - 7) / 14;
    const xCenter = 6.1 + Math.sin(t * Math.PI * 0.92) * 1.1;
    const zCenter = -1.6 - (1.0 - t) * 4.2;
    const rx = 2.0 + Math.sin(t * Math.PI) * 1.15;
    const rz = 3.2 + Math.sin(t * Math.PI * 0.9) * 3.0;
    ellipsoid(cx(xCenter), y, zCenter, rx, 1.15, rz, (x, yy, z, _nx, _ny, nz) => {
      const n = hash3(Math.abs(x - 0.5), yy, z);
      // Iconic barn-owl pearl teardrop flecks across golden-buff wing coverts
      const isSpeckle = ((yy + Math.round(z)) % 3 === 0) && (Math.round(yy - z * 0.6) % 4 === 0) && t > 0.28;
      if (isSpeckle && n > 0.44) {
        return n > 0.68 ? pal.speckWhite : pal.speckDark;
      }
      // Barred cinnamon-dark primary flight tips toward rear & bottom
      if (t < 0.26 || nz < -0.58) {
        return yy % 3 === 0 ? pal.cinnamonDark(x, yy, z) : pal.cinnamonRich(x, yy, z);
      }
      return t > 0.62 ? pal.buffLight(x, yy, z) : pal.buffMid(x, yy, z);
    }, 'feather');
  }
  // Pointed primary wing tip tucking snugly toward barred tail
  ellipsoid(cx(5.2), 6.2, -7.0, 1.7, 2.0, 2.4, (x, y, z) => (
    y % 2 === 0 ? pal.cinnamonDark(x, y, z) : pal.cinnamonRich(x, y, z)
  ), 'feather');
}

export function buildPostMessengerBarnOwlVisual(ctx = {}) {
  const form = ctx.look?.form || 'cream_cinnamon';
  const pal = form === 'frost_slate' ? P_FROST : P_CINNAMON;

  return buildVillageCompanionRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: OWL_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachOwlMotion,
    sculpt(part) {
      // 1. Plump upright barn-owl torso with speckled cream breast, crimson courier pouch & ivory scroll (3 draws)
      part('torso', 'root', [1, 13, 0], [-8, 5, -10], [9, 24, 12], 'feather', ({ ellipsoid, rod, box }) => {
        for (let y = 7; y <= 21; y += 1) {
          const t = (y - 7) / 14;
          const rx = 5.1 + Math.sin(t * Math.PI * 0.92) * 1.9;
          const rz = 4.9 + Math.sin(t * Math.PI * 0.88) * 1.8;
          const cz = -1.6 + t * 2.4;
          ellipsoid(0.5, y, cz, rx, 1.15, rz, (x, yy, z, nx, _ny, nz) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, yy, z);
            if (nz > 0.15) {
              // Plush snowy-cream breast with delicate golden-brown flecks
              const isFleck = ((yy % 3 === 0) && (Math.round(mx) % 3 === 1) && Math.abs(nx) < 0.72 && t > 0.12 && t < 0.82 && n > 0.56);
              return isFleck ? pal.chestSpeck(mx, yy, z) : (n > 0.45 ? pal.chestCream(mx, yy, z) : pal.discWarm(mx, yy, z));
            }
            // Warm golden-buff & cinnamon speckled dorsal mantle
            if (n > 0.78 && nz < -0.3) return pal.speckWhite;
            if (n < 0.18 && nz < -0.3) return pal.cinnamonDark(mx, yy, z);
            return n > 0.5 ? pal.buffMid(mx, yy, z) : pal.cinnamonRich(mx, yy, z);
          }, 'feather');
        }

        // Diagonal crimson leather harness strap wrapping breast-to-shoulder cleanly
        rod(
          [
            [-4.6, 19.6, 2.2, 1.15],
            [-1.2, 17.6, 6.2, 1.1],
            [2.4, 15.2, 7.2, 1.1],
            [5.8, 12.8, 5.2, 1.1],
          ],
          (x, y, z) => (y >= 16 ? pal.pouchMain(x, y, z) : pal.pouchDark(x, y, z)),
          'fabric',
        );
        // Tiny leather back strap closing shoulder loop visually
        rod(
          [
            [-4.6, 19.6, 2.2, 1.1],
            [-4.2, 19.2, -3.0, 1.05],
            [4.8, 14.2, -3.2, 1.05],
            [5.8, 12.8, 5.2, 1.1],
          ],
          pal.pouchDark,
          'fabric',
        );

        // Cute crimson courier message-scroll pouch centered symmetrically on cx = 0.5!
        box(-2, 10, 6, 3, 14, 9, (x, y, z) => {
          if (y === 14 && z >= 8) return pal.pouchMain(x, y, z);
          if (z === 9) return pal.pouchMain(x, y, z);
          return pal.pouchDark(x, y, z);
        }, 'fabric');
        // Rolled parchment scroll ends protruding symmetrically on [-3..-2] and [3..4] (2x2 thick for LOD1!)
        box(-3, 11, 7, -2, 13, 8, pal.scrollPaper, 'fabric');
        box(3, 11, 7, 4, 13, 8, pal.scrollPaper, 'fabric');
        // Gleaming brass pouch clasp buckle dead-center on front flap (`0..1`)
        box(0, 11, 9, 1, 13, 10, (x, y, z) => (
          y >= 12 ? pal.brassBright(x, y, z) : pal.brassMid(x, y, z)
        ), 'brass');
      });

      // 2. Iconic heart-faced snowy barn-owl head, cinnamon rim, hooked ivory beak & large dark-amber eyes (3 draws)
      part('head', 'torso', [1, 21, 1], [-10, 18, -6], [11, 35, 12], 'feather', ({ ellipsoid, rod, point, placeSymmetricEyePair }) => {
        // Fluffy neck ruff collar bridging cleanly into torso
        ellipsoid(0.5, 21.0, 1.0, 5.4, 3.2, 4.4, (x, y, z, _nx, _ny, nz) => (
          nz > 0.35 ? pal.cinnamonRich(x, y, z) : pal.buffMid(x, y, z)
        ), 'feather');

        // Rounded cinnamon-buff owl cranium
        ellipsoid(0.5, 26.2, 1.4, 7.2, 5.8, 5.6, (x, y, z, _nx, ny, nz) => {
          const mx = x < 1 ? 1 - x : x;
          const n = hash3(mx, y, z);
          if (nz > 0.35 && ny < 0.7) {
            return pal.discIvory(mx, y, z);
          }
          if (ny > 0.58 || nz < -0.25) {
            return n > 0.65 ? pal.buffLight(mx, y, z) : pal.buffMid(mx, y, z);
          }
          return n > 0.55 ? pal.buffLight(mx, y, z) : pal.cinnamonRich(mx, y, z);
        }, 'feather');

        // Iconic flat snowy HEART-SHAPED facial disc outlined cleanly on its outer perimeter by cinnamon-rust ruff!
        for (let y = 21; y <= 31; y += 1) {
          for (let x = -6; x <= 7; x += 1) {
            const ax = Math.abs(x - 0.5);
            const ly = y - 26.0;
            // Parametric heart envelope: wide twin rounded lobes above eyes (y=28..30), tapering cleanly to a chin V at y=21!
            const lobeTop = ly > 0
              ? 30.8 - Math.pow((ax - 3.4) / 3.5, 2) * 3.4
              : 30.8;
            const heartHalfW = ly >= 0
              ? 6.6 - Math.pow(ly / 5.4, 2) * 1.4
              : Math.max(0.8, 6.6 * (1.0 - Math.pow((-ly) / 5.6, 1.12)));
            const isCenterDip = ax < 1.2 && ly > 2.2;
            if (ax > heartHalfW || y > lobeTop || isCenterDip) continue;
            const isRim = (ax >= heartHalfW - 1.15) || (ly >= 0 && y >= lobeTop - 1.0) || (ly < -3.8);
            const col = isRim ? pal.cinnamonRich(x, y, 6) : pal.discIvory(x, y, 6);
            point(x, y, 5, pal.discWarm(x, y, 5), 'feather');
            point(x, y, 6, col, 'feather');
          }
        }
        // Subtle cinnamon center V ridge tucked softly between eyes above hooked ivory beak
        point(0, 29, 6, pal.cinnamonRich(0, 29, 6), 'feather');
        point(1, 29, 6, pal.cinnamonRich(1, 29, 6), 'feather');
        point(0, 28, 6, pal.cinnamonRich(0, 28, 6), 'feather');
        point(1, 28, 6, pal.cinnamonRich(1, 28, 6), 'feather');
        point(0, 27, 6, pal.cinnamonDark(0, 27, 6), 'feather');
        point(1, 27, 6, pal.cinnamonDark(1, 27, 6), 'feather');
        point(0, 26, 6, pal.cinnamonDark(0, 26, 6), 'feather');
        point(1, 26, 6, pal.cinnamonDark(1, 26, 6), 'feather');

        // Dainty hooked ivory-cream barn-owl beak (`glaze`, centered cx=0.5 between eyes)
        rod(
          [
            [0.5, 24.4, 6.4, 1.5, 1.35, 1.25],
            [0.5, 23.4, 8.2, 1.15, 1.15, 1.1],
            [0.5, 21.8, 9.0, 0.95, 1.05, 0.95],
          ],
          (x, y, z, t) => (t > 0.65 ? pal.beakTip(x, y, z) : pal.beakIvory(x, y, z)),
          'glaze',
        );

        // Large expressive dark-amber owl eyes (4x4x2 bilateral cx=0.5 even-bin aligned!)
        placeSymmetricEyePair({
          xInnerEven: 2,
          yEven: 24,
          zEven: 6,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          pupilShape: 'round',
          socketBackHex: 0x3b2213,
          socketBackMat: 'feather',
          mat: 'eye_cornea',
        });
      });

      // 3-4. Speckled golden-buff folded wings hugging flanks smoothly (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -12 : 4;
        const xHi = s < 0 ? -3 : 13;
        part(`wing_${side}`, 'torso', [s < 0 ? -5 : 6, 17, 0], [xLo, 4, -12], [xHi, 23, 6], 'feather', ({ ellipsoid, point }) => {
          drawFoldedOwlWing(ellipsoid, point, s, pal);
        });
      }

      // 5. Neat squared barred barn-owl tail sweeping back & down (1 draw)
      part('tail', 'torso', [1, 9, -6], [-6, 2, -16], [7, 13, -4], 'feather', ({ box }) => {
        for (let i = 0; i <= 7; i += 1) {
          const y = 9 - Math.floor(i * 0.65);
          const z = -6 - i;
          const hw = 2 + Math.floor(i * 0.25);
          const isBar = i % 3 === 1;
          box(-hw + 1, y - 1, z, hw, y + 1, z, (x, yy, zz) => (
            isBar ? pal.cinnamonDark(x, yy, zz) : i > 5 ? pal.cinnamonRich(x, yy, zz) : pal.buffMid(x, yy, zz)
          ), 'feather');
        }
      });

      // 6-7. Fluffy cream feathered legs ending in perched dark-tipped talons grounded flat at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 3.1;
        const xLo = s < 0 ? -8 : 1;
        const xHi = s < 0 ? 0 : 9;
        part(`leg_${side}`, 'torso', [Math.round(cx), 8, 0], [xLo, 0, -4], [xHi, 11, 7], 'feather', ({ ellipsoid, rod }) => {
          // Fluffy feathered owl trouser thigh
          ellipsoid(cx, 7.2, 0.2, 2.3, 3.0, 2.4, pal.chestCream, 'feather');
          rod(
            [
              [cx, 6.2, 0.2, 1.85],
              [cx, 2.2, 0.6, 1.65],
            ],
            (x, y, z) => (y <= 2.8 ? pal.discWarm(x, y, z) : pal.chestCream(x, y, z)),
            'feather',
          );
          // Spread sturdy perched toes grounded flat y = 0..1 with dark claw tips
          ellipsoid(cx, 1.0, 1.8, 2.5, 1.25, 3.0, (x, y, z) => (
            y === 0 ? pal.clawDark : z >= 3.4 ? pal.clawDark : pal.talonTan
          ), 'feather');
          // Rear stabilizing hallux toe
          ellipsoid(cx, 0.9, -1.2, 1.4, 1.0, 1.6, (_x, y, z) => (
            y === 0 || z <= -2.0 ? pal.clawDark : pal.talonTan
          ), 'feather');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildVillageCompanionEntry({
  id: ASSET_ID,
  name: '传信仓鸮',
  nameEn: 'Messenger Barn-Owl',
  lore: '受训于银塔学院与微语森林驿站的信使仓鸮。心形雪白面盘配上一对深琥珀圆眸，金褐斑羽双翼温顺收拢，胸前斜挎着装有象牙卷轴的绯红皮信囊与黄铜搭扣。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'silver_spire_academy'],
  tier: 2,
  rarityTier: 2,
  rigCategory: 'winged_drake',
  sizeTier: 'small_companion',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.18, y: 0, z: -0.216 }),
    max: Object.freeze({ x: 0.18, y: 0.576, z: 0.216 }),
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
      tag: 'messenger_barn_owl_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.22, y: 0, z: -0.26 }),
        max: Object.freeze({ x: 0.22, y: 0.6, z: 0.22 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 106,
  declaredVertices: 5100,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['pet', 'companion', 'village', 'homestead', 'courier', 'owl', 'avian', 'winged', BIOME_ID, 'silver_spire_academy'],
  combatStats: {
    level: 2,
    maxHp: 46,
    ac: 14,
    speed: 15.0,
    abilities: { STR: 7, DEX: 17, CON: 10, INT: 10, WIS: 16, CHA: 14 },
    actions: ['wing_gust', 'beak_nip', 'courier_hoot'],
    xpReward: 75,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.1 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'scroll_pouch', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: -0.02, z: 0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#451d07', eyelidHex: '#94552a' },
    mouth: { bone: 'head', lipHex: '#e8d9be', backingHex: '#3b2213' },
    overlays: { eyeGlow01: 0.18, eyeGlowHex: '#d98026' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  companionLink: COMPANION_LINK,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 16, primary: 'feather', secondary: 'fabric', fixed: 'brass' },
  buildVisual: buildPostMessengerBarnOwlVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
