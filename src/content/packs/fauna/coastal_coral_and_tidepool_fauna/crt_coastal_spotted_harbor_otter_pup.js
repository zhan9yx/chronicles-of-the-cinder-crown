/**
 * @file src/content/packs/fauna/coastal_coral_and_tidepool_fauna/crt_coastal_spotted_harbor_otter_pup.js
 * Coastal Spotted Harbor Otter Pup (`crt_coastal_spotted_harbor_otter_pup`).
 * Biome target: `coastal_saltmarsh_harbor`.
 *
 * Articulated alertly perched harbor sea-otter (`quadruped`, vs = 0.025m,
 * 10 drawCalls):
 * - Seated rounded mahogany-and-cream body (`torso`: `fur`) with organic
 *   honey-cream spotted flank mottling and plush ivory chest/belly apron.
 * - Round expressive otter head (`head`: `fur`, `skin_living`, `eye_cornea`)
 *   with small rounded ears, velvety dark nose pad, flared sculpted cream
 *   cheek whisker tufts (>= 2 vox thick for crisp LOD1), and big glossy eyes.
 * - Forearms (`arm_L`, `arm_R`: `fur`) wrapping warmly forward with webbed
 *   dark-espresso mitten paws cradling a fluted glossy teal-and-pearl oyster
 *   shell (`shell`: `glaze`).
 * - Oversized splayed webbed hind flipper-paws (`leg_BL`, `leg_BR`: `fur`)
 *   planted solidly flat at y = 0..2 (`minY === 0` at LOD0 & LOD1).
 * - Thick flattened rudder tail (`tail`: `fur`) curling playfully forward
 *   along the ground flank for an unmistakable silhouette from every angle.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';
import {
  buildAtomicBuffersFromHandle,
  buildCoastalCreatureRig,
  hash3,
} from './coastalFaunaKit.js';

export const ASSET_ID = 'crt_coastal_spotted_harbor_otter_pup';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const VOXEL_SIZE_METERS = 0.025;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '斑纹港湾海獭幼崽';
const ASSET_NAME_EN = 'Coastal Spotted Harbor Otter Pup';
const ASSET_LORE_ZH =
  '常在港湾浅礁仰卧或端坐的灵巧海獭幼崽。红褐油亮毛皮间点缀着浅蜜斑纹，圆润奶油面颊翘着俏皮胡须，宽大蹼足稳立礁边，怀里紧紧捧着一枚青瓷光泽的扇贝牡蛎壳。';

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'glaze',
  'skin_living',
  'eye_cornea',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'mammal_mustelid',
  archetype: 'quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'CoastalWildlife',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.1,
  moodTint: Object.freeze([0.38, 0.24, 0.14]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.05, 0.125]),
      max: Object.freeze([-0.075, 0.125, 0.2]),
    }),
    center: Object.freeze([-0.1125, 0.0875, 0.1625]),
    facing: Object.freeze([-0.38, 0.08, 0.92]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#24160e',
    eyelidHex: '#613822',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, 0.05, 0.125]),
      max: Object.freeze([0.15, 0.125, 0.2]),
    }),
    center: Object.freeze([0.1125, 0.0875, 0.1625]),
    facing: Object.freeze([0.38, 0.08, 0.92]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#24160e',
    eyelidHex: '#613822',
    nocturnal: false,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#26140c', eyelidHex: '#5c3622' },
    mouth: { bone: 'head', lipHex: '#301d16', backingHex: '#1f120d' },
    overlays: { eyeGlow01: 0.1, eyeGlowHex: '#d4a36e' },
  },
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.5,
  sway: 0.03,
  lateral: 0.015,
  counter: 0.03,
  tailLag: 0.6,
  breathHz: 0.56,
  breath: 0.012,
  curiosity: 0.48,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.34,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'otter_mahogany_cream_teal',
    look: Object.freeze({ form: 'mahogany_cream_teal', biome: BIOME_ID }),
    summaryZh: '红褐奶油斑纹幼獭怀抱青釉扇贝牡蛎壳',
  }),
  Object.freeze({
    id: 'otter_silver_sable_pearl',
    look: Object.freeze({ form: 'silver_sable_pearl', biome: BIOME_ID }),
    summaryZh: '银貂灰白幼獭怀抱海雾珍珠牡蛎壳',
  }),
]);

const P_MAHOGANY = Object.freeze({
  coatDeep: paint('fur', 0x3b2013, { variance: 0.05 }),
  coatMain: paint('fur', 0x6b3a22, { variance: 0.06 }),
  coatWarm: paint('fur', 0x8f5332, { variance: 0.05 }),
  spotHoney: paint('fur', 0xc99c6d, { variance: 0.04 }),
  cream: paint('fur', 0xebd9be, { variance: 0.03 }),
  creamShade: paint('fur', 0xcfb48e, { variance: 0.04 }),
  pawDark: paint('fur', 0x2e1a12, { variance: 0.04 }),
  nosePad: paint('plaster', 0x261a18, { variance: 0.03 }),
  earInner: paint('plaster', 0xa66a58, { variance: 0.04 }),
  oysterDark: paint('glaze', 0x104c54, { variance: 0.05 }),
  oysterTeal: paint('glaze', 0x22848c, { variance: 0.05 }),
  oysterAqua: paint('glaze', 0x57b8b8, { variance: 0.04 }),
  oysterPearl: paint('glaze', 0xe6eae6, { variance: 0.03 }),
});

const P_SILVER = Object.freeze({
  ...P_MAHOGANY,
  coatDeep: paint('fur', 0x2f2b29, { variance: 0.05 }),
  coatMain: paint('fur', 0x59514c, { variance: 0.06 }),
  coatWarm: paint('fur', 0x7a7068, { variance: 0.05 }),
  spotHoney: paint('fur', 0xbab0a2, { variance: 0.04 }),
  cream: paint('fur', 0xe6e0d6, { variance: 0.03 }),
  creamShade: paint('fur', 0xc4bcb0, { variance: 0.04 }),
  oysterDark: paint('glaze', 0x264854, { variance: 0.05 }),
  oysterTeal: paint('glaze', 0x4b8799, { variance: 0.05 }),
  oysterAqua: paint('glaze', 0x89c2c9, { variance: 0.04 }),
});

const OTTER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.34], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.54 }),
  shell: jointLimits('shell', false, { rx: [-0.05, 0.05], ry: [-0.05, 0.05], rz: [-0.05, 0.05], bend: 0.08 }),
  arm_L: jointLimits('arm', false, { rx: [-0.16, 0.16], ry: [-0.12, 0.12], rz: [-0.1, 0.1], bend: 0.2 }),
  arm_R: jointLimits('arm', false, { rx: [-0.16, 0.16], ry: [-0.12, 0.12], rz: [-0.1, 0.1], bend: 0.2 }),
  leg_BL: jointLimits('leg', false, { rx: [-0.06, 0.06], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  leg_BR: jointLimits('leg', false, { rx: [-0.06, 0.06], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  tail: jointLimits('tail', false, { rx: [-0.08, 0.12], ry: [-0.24, 0.24], rz: [-0.08, 0.08], bend: 0.26 }),
});

function isSpottedCoat(x, y, z) {
  return (
    Math.hypot(x - 5.8, y - 15.0, z + 3.2) < 2.2 ||
    Math.hypot(x + 6.0, y - 18.0, z + 2.4) < 2.1 ||
    Math.hypot(x - 4.0, y - 10.5, z + 6.0) < 2.1 ||
    Math.hypot(x + 4.2, y - 11.2, z + 5.6) < 2.0 ||
    Math.hypot(x - 6.0, y - 21.5, z + 0.8) < 1.9 ||
    Math.hypot(x + 5.2, y - 13.0, z + 0.5) < 2.0 ||
    Math.hypot(x - 3.0, y - 15.5, z + 6.8) < 1.8 ||
    Math.hypot(x + 2.8, y - 19.5, z + 6.4) < 1.8 ||
    Math.hypot(x - 1.5, y - 9.0, z + 7.2) < 1.9
  );
}

export function buildCoastalSpottedHarborOtterPupVisual(ctx = {}) {
  const form = ctx?.look?.form ?? 'mahogany_cream_teal';
  const pal = form === 'silver_sable_pearl' ? P_SILVER : P_MAHOGANY;

  return buildCoastalCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: OTTER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postAnimate(handle, t) {
      // Keep the perched otter seated firmly while tilting its head curiously
      // and cradling the glossy teal oyster shell tightly between both paws.
      const torso = handle.joints.torso;
      if (torso && torso.pivotLocal) {
        torso.position.x = torso.pivotLocal.x;
        torso.position.y = torso.pivotLocal.y;
        torso.position.z = torso.pivotLocal.z;
        torso.rotation.x = 0.025 * Math.sin(t * 2.1);
        torso.object3D?.position?.set?.(torso.position.x, torso.position.y, torso.position.z);
        torso.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
      }
      for (const name of ['leg_BL', 'leg_BR']) {
        const leg = handle.joints[name];
        if (leg) {
          leg.rotation.x = 0;
          leg.rotation.z = 0;
          leg.object3D?.rotation?.set?.(0, leg.rotation.y, 0);
        }
      }
      const shell = handle.joints.shell;
      if (shell) {
        shell.rotation.z = 0.025 * Math.sin(t * 1.9);
        shell.object3D?.rotation?.set?.(shell.rotation.x, shell.rotation.y, shell.rotation.z);
      }
    },
    sculpt(part) {
      // 1. Plump Pear-Shaped Seated Otter Body (`torso`: fur, grounded bottom haunch y = 0..28!)
      part('torso', 'root', [0, 12, 0], [-10, 0, -11], [10, 30, 10], 'fur', ({ sweep, ellipsoid, box }) => {
        sweep(
          [
            [0, 6.4, -2.6, 8.6, 6.4, 8.0],
            [0, 13.2, -1.2, 8.0, 7.0, 7.2],
            [0, 20.5, 0.8, 6.2, 6.0, 5.8],
            [0, 26.8, 2.8, 5.1, 4.6, 4.9],
          ],
          (x, y, z) => {
            const frontBelly = z >= 3.2 - Math.max(0, 12 - y) * 0.14 && Math.abs(x) <= 4.6 && y >= 7 && y <= 26;
            if (frontBelly) return Math.abs(x) >= 3.5 ? pal.creamShade(x, y, z) : pal.cream(x, y, z);
            if (z <= -6.2 && y <= 14.0) return pal.coatDeep(x, y, z);
            if (isSpottedCoat(x, y, z)) return pal.spotHoney(x, y, z);
            return y >= 18.0 && z <= 1.0 ? pal.coatWarm(x, y, z) : pal.coatMain(x, y, z);
          },
          'fur',
        );
        // Solid seated lower haunch pad ensuring rock-solid grounding (y = 0..3)
        box(-6, 0, -7, 6, 3, 2, (x, y, z) => (y === 0 ? pal.coatDeep(x, y, z) : pal.coatMain(x, y, z)), 'fur');
        // Rounded cream shoulder bib framing the cradled oyster shell
        ellipsoid(0, 24.4, 4.4, 4.4, 3.0, 2.6, pal.cream, 'fur');
      });

      // 2. Round Plush Otter Head with Whiskered Snout, Velvety Nose & Big Glossy Eyes (`head`: fur + skin_living + eye_cornea)
      part('head', 'torso', [0, 28, 3], [-11, 24, -4], [11, 39, 14], 'fur', ({ ellipsoid, sweep, box }) => {
        // Wide adorable flattened sea-otter cranium
        ellipsoid(0, 31.8, 3.6, 6.9, 5.6, 5.9, (x, y, z) => {
          const faceMask = z >= 5.2 && y <= 33.4;
          const cheekPuff = z >= 4.0 && y <= 31.4 && Math.abs(x) >= 2.2;
          if (faceMask || cheekPuff) return hash3(x, y, z) > 0.7 ? pal.creamShade(x, y, z) : pal.cream(x, y, z);
          if (y >= 35.6 || z <= -0.8) return pal.coatDeep(x, y, z);
          return pal.coatMain(x, y, z);
        }, 'fur');

        // Plush rounded snout muzzle cushion
        ellipsoid(0, 29.8, 8.2, 4.2, 2.8, 3.0, (x, y, z) => (y <= 28.4 ? pal.creamShade(x, y, z) : pal.cream(x, y, z)), 'fur');
        // Broad velvety dark nose pad (`skin_living`)
        ellipsoid(0, 31.0, 10.6, 1.9, 1.3, 1.3, pal.nosePad, 'skin_living');

        // Small rounded mahogany ears (2-3 vox thick for crisp LOD1!)
        for (const s of [-1, 1]) {
          ellipsoid(s * 6.0, 34.8, 2.0, 1.8, 2.2, 1.6, pal.coatDeep, 'fur');
          box(s < 0 ? -7 : 6, 34, 3, s < 0 ? -6 : 7, 35, 3, pal.earInner, 'skin_living');
        }

        // Playful swept cream cheek whisker tufts (`2`-vox thick for zero LOD1 loss!)
        for (const s of [-1, 1]) {
          sweep(
            [
              [s * 3.4, 30.2, 8.2, 1.4, 1.2, 1.2],
              [s * 7.8, 29.6, 7.6, 1.15, 1.1, 1.1],
              [s * 9.8, 28.8, 6.2, 1.0, 1.0, 1.0],
            ],
            pal.cream,
            'fur',
          );
          sweep(
            [
              [s * 3.4, 28.8, 8.0, 1.3, 1.15, 1.15],
              [s * 7.4, 27.6, 7.2, 1.05, 1.05, 1.05],
            ],
            pal.creamShade,
            'fur',
          );
        }

        // Expressive symmetric glossy dark-espresso `eye_cornea` eyes with bright front catchlights!
        for (const s of [-1, 1]) {
          const ex0 = s < 0 ? -5 : 3;
          const ex1 = s < 0 ? -3 : 5;
          box(ex0, 32, 7, ex1, 33, 8, (x, y, z) => {
            if (z === 8 && y === 33 && Math.abs(x) === 4) return 0xffffff;
            if (z === 8 && y === 32 && Math.abs(x) === 4) return 0x160d08;
            return 0x2c1b12;
          }, 'eye_cornea');
        }
      });

      // 3. Fluted Glossy Teal-and-Pearl Oyster Shell held cleanly proud of chest (zero z-fighting!)
      part('shell', 'torso', [0, 19, 8], [-7, 13, 4], [7, 25, 15], 'glaze', ({ ellipsoid, box }) => {
        // Fan-shaped scalloped bivalve oyster cradled cleanly at z = 9.0..12.6
        ellipsoid(0, 19.2, 10.6, 4.6, 4.4, 2.2, (x, y, z) => {
          const rib = Math.sin(Math.atan2(y - 16.0, x) * 12.0);
          if (y >= 22.4 || Math.abs(x) >= 4.2) return pal.oysterPearl(x, y, z);
          if (rib > 0.35) return pal.oysterAqua(x, y, z);
          if (rib < -0.45) return pal.oysterDark(x, y, z);
          return pal.oysterTeal(x, y, z);
        }, 'glaze');
        // Narrow interior hinge plug connecting cleanly into otter chest (never coplanar with outer cream ribs)
        box(-2, 17, 5, 2, 20, 9, pal.oysterDark, 'glaze');
        // Luminous scalloped mother-of-pearl crown highlight
        box(-2, 22, 10, 2, 23, 12, pal.oysterPearl, 'glaze');
      });

      // 4. Short Muscular Forearms & Webbed Mitten Forepaws cupping the Oyster's LEFT/RIGHT rims (`arm_L`, `arm_R`: fur)
      for (const [aname, s] of [
        ['arm_L', -1],
        ['arm_R', 1],
      ]) {
        const x0 = Math.min(s * 3, s * 10);
        const x1 = Math.max(s * 3, s * 10);
        part(aname, 'torso', [s * 6, 22, 3], [x0, 15, 0], [x1, 26, 14], 'fur', ({ sweep, ellipsoid }) => {
          sweep(
            [
              [s * 5.8, 22.4, 2.4, 2.4, 2.4, 2.4],
              [s * 7.2, 19.8, 6.4, 2.0, 2.0, 2.1],
              [s * 5.4, 18.8, 10.6, 1.8, 1.9, 1.8],
            ],
            (x, y, z) => (z >= 8.4 ? pal.pawDark(x, y, z) : pal.coatMain(x, y, z)),
            'fur',
          );
          // Broad dark-espresso webbed mitten paw hugging the lateral rim of the shell cleanly (zero front coplanar overlap!)
          ellipsoid(s * 5.2, 18.8, 10.6, 1.8, 2.2, 2.0, pal.pawDark, 'fur');
        });
      }

      // 5. Oversized Splayed Webbed Hind Flipper-Paws grounded solidly (`leg_BL`, `leg_BR`: fur, minY === 0!)
      for (const [lname, s] of [
        ['leg_BL', -1],
        ['leg_BR', 1],
      ]) {
        const x0 = Math.min(s * 2, s * 12);
        const x1 = Math.max(s * 2, s * 12);
        part(lname, 'torso', [s * 6, 6, -1], [x0, 0, -6], [x1, 12, 12], 'fur', ({ sweep, box }) => {
          sweep(
            [
              [s * 5.6, 6.8, -1.8, 3.6, 3.4, 3.6],
              [s * 6.8, 3.4, 1.8, 2.8, 2.6, 3.0],
              [s * 7.2, 1.6, 5.2, 2.4, 1.6, 2.6],
            ],
            (x, y, z) => (z >= 3.8 ? pal.pawDark(x, y, z) : pal.coatMain(x, y, z)),
            'fur',
          );
          // Flat splayed webbed hind flipper toes planted flush at y = 0..2
          box(s < 0 ? -10 : 4, 0, 2, s < 0 ? -4 : 10, 2, 10, pal.pawDark, 'fur');
          box(s < 0 ? -11 : 9, 0, 5, s < 0 ? -9 : 11, 1, 10, pal.coatDeep, 'fur');
        });
      }

      // 6. Thick Flattened Rudder Tail curling playfully forward along the right flank (`tail`: fur, minY === 0!)
      part('tail', 'torso', [0, 4, -5], [-6, 0, -20], [16, 8, -2], 'fur', ({ sweep, box }) => {
        sweep(
          [
            [0, 3.8, -5.0, 4.2, 2.8, 3.6],
            [1.6, 2.8, -10.8, 3.8, 2.4, 3.4],
            [5.8, 2.2, -15.6, 3.2, 2.0, 2.8],
            [10.8, 2.0, -14.8, 2.6, 1.8, 2.4],
            [13.4, 1.8, -9.8, 2.1, 1.6, 2.0],
          ],
          (x, y, z) => {
            if (y <= 1.4) return pal.creamShade(x, y, z);
            return x >= 9.0 && z >= -13.0 ? pal.coatWarm(x, y, z) : pal.coatDeep(x, y, z);
          },
          'fur',
        );
        // Flat base contact strip along tail root & curl curve (y = 0..1)
        box(-2, 0, -10, 3, 1, -5, pal.coatDeep, 'fur');
        box(3, 0, -17, 11, 1, -13, pal.coatDeep, 'fur');
      });
    },
  });
}

export function build(ctx = {}) {
  return buildCoastalSpottedHarborOtterPupVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildCoastalSpottedHarborOtterPupVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.3375, y: 0, z: -0.3875 }),
  max: Object.freeze({ x: 0.3375, y: 0.95, z: 0.3875 }),
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'harbor_otter_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.14, z: 0.16 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'oyster_held',
    parentBoneId: 'shell',
    position: Object.freeze({ x: 0, y: 0.02, z: 0.08 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 102,
  maxVertices: 6000,
  declaredVertices: 5200,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['fur', 'glaze', 'skin_living']),
  instanced: false,
  voxelSizeMeters: VS,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

export const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 34,
  elevationDeg: 22,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.85,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['fur']),
  secondaryMaterialIds: Object.freeze(['glaze']),
  fixedMaterialIds: Object.freeze(['skin_living']),
});

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [...ASSET_ENTRY.tags],
    rigCategory: 'quadruped',
    voxelSize: VS,
    combatStats: {
      level: 1,
      maxHp: 20,
      ac: 12,
      speed: 8.5,
      abilities: { STR: 6, DEX: 15, CON: 11, INT: 3, WIS: 12, CHA: 13 },
      actions: ['pounce_nip', 'oyster_tap'],
      xpReward: 40,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildCoastalSpottedHarborOtterPupVisual({ look: variant.look });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
  tags: Object.freeze(['fauna', 'wildlife', 'otter', 'coastal', 'harbor', 'oyster', BIOME_ID]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_wildlife',
    voxelSizeMeters: VS,
    liveRigDrawCalls: 10,
    plainNamingVerified: true,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Instinct',
    biomeId: BIOME_ID,
    polityId: POLITY_ID,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildCoastalSpottedHarborOtterPupVisual,
  build: buildCoastalSpottedHarborOtterPupVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
