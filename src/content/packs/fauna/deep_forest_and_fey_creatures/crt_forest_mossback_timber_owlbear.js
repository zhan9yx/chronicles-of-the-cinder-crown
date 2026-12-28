/**
 * @file src/content/packs/fauna/deep_forest_and_fey_creatures/crt_forest_mossback_timber_owlbear.js
 * Forest Mossback Timber Owlbear (`crt_forest_mossback_timber_owlbear`).
 * Biome: `ancient_dense_pinewood` (vs = 0.03m).
 *
 * Heavy feathered-and-furred woodland apex owlbear (`biped`, 7 bones, 11 drawCalls):
 * - Massive hunched bear torso wrapped in layered tawny-umber fur, pine-bark
 *   dorsal ridge armor (`timber`), and emerald-moss & fern shoulder mantle (`foliage`).
 * - Broad great-horned owl head with cream scalloped facial disc, sweeping thick
 *   tufted ear-feathers (`feather`), fierce curved obsidian-amber hooked owl beak
 *   (`glaze`), and piercing golden-amber `eye_cornea` eyes.
 * - Colossal feathered-and-furred clawed forepaws, stubby fanned owl tail, and
 *   grounded plantigrade bear hindlegs 3 vox thick at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildFeyCreatureEntry,
  buildFeyForestCreatureRig,
  hash3,
} from './feyForestRigKit.js';

export const ASSET_ID = 'crt_forest_mossback_timber_owlbear';
export const BIOME_ID = 'ancient_dense_pinewood';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'feather', 'foliage', 'timber', 'glaze', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ursid_strigid',
  archetype: 'heavy_biped',
  intelligenceTier: 'Instinct',
  dignityTier: 'WoodlandApexPredator',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([1.0, 0.72, 0.16]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.21, 0.15, 0.24]),
      max: Object.freeze([-0.09, 0.24, 0.36]),
    }),
    center: Object.freeze([-0.15, 0.195, 0.30]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffad24',
    eyelidHex: '#3b2c1e',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.09, 0.15, 0.24]),
      max: Object.freeze([0.21, 0.24, 0.36]),
    }),
    center: Object.freeze([0.15, 0.195, 0.30]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffad24',
    eyelidHex: '#3b2c1e',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_claw_l',
  'attack_claw_r',
  'roar',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'bear_maul',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.055,
  lateral: 0.025,
  counter: 0.1,
  crestLag: 0.12,
  breathHz: 0.38,
  breath: 0.012,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.52,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'mossback_owlbear_pine_umber',
    look: Object.freeze({ form: 'pine_umber', biome: BIOME_ID }),
    summaryZh: '古松苔背枭熊：深棕毛皮、奶油面盘羽耳、松皮脊甲与苍翠苔藓肩披',
  }),
  Object.freeze({
    id: 'mossback_owlbear_autumn_russet',
    look: Object.freeze({ form: 'autumn_russet', biome: BIOME_ID }),
    summaryZh: '赤枫苔背枭熊：栗褐毛皮、暖米雕羽、古橡皮甲与金苔苍叶肩披',
  }),
]);

const P_PINE = Object.freeze({
  furMain: paint('fur', 0x5c422c, { variance: 0.06 }),
  furDark: paint('fur', 0x38271a, { variance: 0.06 }),
  furWarm: paint('fur', 0x7d5c3b, { variance: 0.06 }),
  furBelly: paint('fur', 0x9e7d58, { variance: 0.05 }),
  clawDark: 0x1c1815,
  clawTip: 0xc9bca4,
  plumeDark: paint('feather', 0x3b2a1c, { variance: 0.05 }),
  plumeMid: paint('feather', 0x6e4f34, { variance: 0.05 }),
  plumeTawny: paint('feather', 0xa67c52, { variance: 0.05 }),
  discCream: paint('feather', 0xebe0c7, { variance: 0.04 }),
  discRing: paint('feather', 0x452f1e, { variance: 0.04 }),
  barkDark: paint('timber', 0x3a2a1f, { plankW: 3, plankLen: 14, variance: 0.07 }),
  barkMid: paint('timber', 0x594230, { plankW: 3, plankLen: 14, variance: 0.06 }),
  mossDeep: paint('plaster', 0x18381d, { variance: 0.07 }),
  mossMid: paint('plaster', 0x2c5928, { variance: 0.07 }),
  mossLit: paint('plaster', 0x528238, { variance: 0.06 }),
  beakBase: paint('glaze', 0xebb134, { variance: 0.04 }),
  beakMid: paint('glaze', 0xb57c22, { variance: 0.04 }),
  beakTip: paint('glaze', 0x33261d, { variance: 0.04 }),
  eyeIris: 0xffad24,
  eyePupil: 0x140e0a,
  eyeGlint: 0xfff8db,
});

const P_AUTUMN = Object.freeze({
  ...P_PINE,
  furMain: paint('fur', 0x6e3d24, { variance: 0.06 }),
  furDark: paint('fur', 0x422114, { variance: 0.06 }),
  furWarm: paint('fur', 0x995830, { variance: 0.06 }),
  mossMid: paint('plaster', 0x787a2c, { variance: 0.07 }),
  mossLit: paint('plaster', 0xc29e38, { variance: 0.06 }),
});

const OWLBEAR_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.3], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.4 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.62, 0.62], rz: [-0.32, 0.32], bend: 0.85 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.36], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.52 }),
  arm_L: jointLimits('limb', false, { rx: [-1.4, 1.1], ry: [-0.8, 0.8], rz: [-0.8, 0.35], bend: 1.4 }),
  arm_R: jointLimits('limb', false, { rx: [-1.4, 1.1], ry: [-0.8, 0.8], rz: [-0.35, 0.8], bend: 1.4 }),
  leg_L: jointLimits('limb', false, { rx: [-0.85, 0.85], ry: [-0.3, 0.3], rz: [-0.25, 0.25], bend: 0.9 }),
  leg_R: jointLimits('limb', false, { rx: [-0.85, 0.85], ry: [-0.3, 0.3], rz: [-0.25, 0.25], bend: 0.9 }),
});

function attachOwlbearMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const attackT = Number.isFinite(params?.attackElapsed) ? params.attackElapsed : actionT;
    const breath = Math.sin(t * 2.1);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;

      if (clip === 'idle' || clip === 'guard') {
        if (name === 'torso') { r.x = 0.06 + 0.025 * breath; r.y = 0.03 * Math.sin(t * 0.8); }
        else if (name === 'head') { r.x = -0.05 - 0.02 * breath; r.y = 0.14 * Math.sin(t * 1.1); }
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -0.14 + 0.04 * breath; r.z = side * (0.08 + 0.02 * breath); }
        else if (name === 'tail') { r.y = 0.08 * Math.sin(t * 1.6); }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? 5.8 : 3.2;
        const amp = clip === 'run' ? 0.52 : 0.32;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') {
          p.y += VS * (clip === 'run' ? 1.4 : 0.7) * Math.abs(Math.sin(t * pace));
          r.x = clip === 'run' ? 0.18 : 0.08;
          r.y = 0.09 * Math.sin(t * pace);
          r.z = 0.05 * Math.sin(t * pace);
        } else if (name === 'head') { r.x = -0.12; r.y = -0.08 * Math.sin(t * pace); }
        else if (name === 'leg_L' || name === 'leg_R') { r.x = amp * sw; }
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -amp * 0.9 * sw - 0.12; r.z = side * 0.1; }
      } else if (clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r') {
        const ph = ((attackT % 1.2) + 1.2) % 1.2 / 1.2;
        const swing = ph < 0.42 ? -Math.sin((ph / 0.42) * Math.PI * 0.5) : Math.sin(((ph - 0.42) / 0.58) * Math.PI);
        const useL = clip === 'attack' || clip === 'attack_claw_l';
        const useR = clip === 'attack' || clip === 'attack_claw_r';
        if (name === 'torso') { r.x = 0.2 * swing; if (clip === 'attack_claw_l') r.y = 0.22 * swing; if (clip === 'attack_claw_r') r.y = -0.22 * swing; }
        else if (name === 'head') { r.x = -0.12 * swing; }
        else if (name === 'arm_L' && useL) { r.x = -1.05 + 1.35 * Math.max(0, swing) + 0.35 * Math.min(0, swing); r.z = -0.22; }
        else if (name === 'arm_R' && useR) { r.x = -1.05 + 1.35 * Math.max(0, swing) + 0.35 * Math.min(0, swing); r.z = 0.22; }
      } else if (clip === 'roar' || clip === 'special') {
        const pulse = Math.sin(actionT * 5.0);
        if (name === 'torso') r.x = -0.18 + 0.05 * pulse;
        else if (name === 'head') r.x = -0.28 + 0.08 * pulse;
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -0.85 - 0.14 * pulse; r.z = side * (0.42 + 0.12 * pulse); }
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 5.0));
        if (name === 'torso') { p.y += VS * hop; p.z -= VS * 0.8 * hop; r.x = -0.1 * hop; }
        else if (name === 'leg_L' || name === 'leg_R') r.x = 0.22 * hop;
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 7.5);
        if (name === 'torso') { r.x = -0.18 + 0.06 * wob; r.z = 0.08 * wob; }
        else if (name === 'head') { r.x = -0.15; r.y = 0.16 * wob; }
      } else if (clip === 'sleep') {
        if (name === 'torso') { p.y -= VS * 8.0; r.x = 0.24; }
        else if (name === 'head') r.x = 0.32 + 0.03 * breath;
        else if (name === 'leg_L' || name === 'leg_R') r.x = -0.45;
      } else if (clip === 'death') {
        const fall = Math.min(1, Math.max(0, actionT / 0.85));
        const e = fall * fall * (3 - 2 * fall);
        if (name === 'torso') { r.x = -1.25 * e; p.y -= VS * 14.0 * e; }
        else if (name === 'arm_L' || name === 'arm_R') { r.z = side * 0.55 * e; }
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildForestMossbackTimberOwlbearVisual(ctx = {}) {
  const form = ctx.look?.form || 'pine_umber';
  const pal = form === 'autumn_russet' ? P_AUTUMN : P_PINE;

  return buildFeyForestCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: OWLBEAR_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachOwlbearMotion,
    sculpt(part) {
      // 1. Torso: massive bulky woodland bear barrel + feathered chest + pine-bark dorsal armor + mossy mantle (3 draws)
      part('torso', 'root', [0, 26, 0], [-24, 16, -20], [24, 62, 18], 'fur', ({ superellipsoid, ellipsoid, box, rod }) => {
        // Heavy hunched bear barrel with scalloped owl breast chevrons
        superellipsoid(0, 38, 0, 16.5, 16.8, 13.5, 2.35, (x, y, z) => {
          if (z >= 7 && y >= 28 && y <= 50) {
            const arch = Math.cos(x * 0.16) * 2.2;
            const tier = Math.floor((y + arch) / 3.0) % 2;
            if (Math.abs(x) <= 10.5 - Math.abs(y - 39) * 0.25) {
              return tier ? pal.furBelly(x, y, z) : pal.furWarm(x, y, z);
            }
          }
          if (y <= 25) return pal.furDark(x, y, z);
          return Math.abs(x) >= 12 ? pal.furWarm(x, y, z) : pal.furMain(x, y, z);
        }, 'fur');

        // Sturdy pelvis/hip base bridging cleanly into plantigrade hindlegs
        ellipsoid(0, 24, -1, 13.0, 7.6, 10.2, pal.furDark, 'fur');

        // Thick furrowed pine-bark armor ridge plates down hunched dorsal back (`timber`)
        ellipsoid(0, 46, -9.0, 13.0, 11.4, 6.4, (x, y, z) => (
          Math.abs(x) % 4 === 0 ? pal.barkDark(x, y, z) : pal.barkMid(x, y, z)
        ), 'timber');
        for (let i = 0; i < 3; i += 1) {
          const ry = 51 - i * 8;
          const rz = -13.2 - (i === 1 ? 1.6 : 0);
          ellipsoid(0, ry, rz, 10.0 - i * 1.4, 2.5, 3.8, pal.barkDark, 'timber');
        }

        // Organic draped woodland moss & fern mantle wrapping seamlessly across shoulders and back (`foliage`)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 5.0, 55.5, -5.5, 3.8],
              [s * 12.5, 53.0, -3.5, 4.2],
              [s * 16.5, 49.0, -1.0, 3.4],
            ],
            (x, y, z) => (y >= 53 ? pal.mossLit(x, y, z) : z <= -6 ? pal.mossDeep(x, y, z) : pal.mossMid(x, y, z)),
            'foliage',
          );
          // Irregular trailing moss tendrils cascading down dorsal bark armor
          rod(
            [
              [s * 11.5, 52.0, -9.0, 2.8],
              [s * 10.0, 44.5, -13.0, 2.4],
              [s * 7.0, 36.5, -14.0, 2.0],
            ],
            (x, y, z) => (y >= 46 ? pal.mossLit(x, y, z) : pal.mossDeep(x, y, z)),
            'foliage',
          );
          // Small shoulder bark crest tying moss into bear hide
          ellipsoid(s * 13.5, 51.0, -3.5, 6.2, 3.6, 7.6, pal.barkMid, 'timber');
        }
        ellipsoid(0, 54.5, -8.0, 11.6, 3.2, 6.0, (x, y, z) => (y >= 55.5 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)), 'foliage');

        // Muscular bear shoulder ruff collar supporting neck
        box(-8, 52, -4, 8, 59, 8, pal.furWarm, 'fur');
      });

      // 2. Great-Horned Owl Head: cream facial disc, fierce tufted ear-feathers, hooked glossy beak, glowing eyes (3 draws)
      part('head', 'torso', [0, 56, 4], [-20, 50, -8], [20, 76, 20], 'feather', ({ ellipsoid, sweep, rod, bridge, point }) => {
        // Thick feathered owl neck & massive round cranium
        ellipsoid(0, 56, 4, 8.2, 5.2, 7.6, pal.plumeDark, 'feather');
        ellipsoid(0, 62, 6, 10.6, 8.4, 9.2, (x, y, z) => {
          if (y >= 67) return pal.plumeMid(x, y, z);
          if (z <= 1) return pal.plumeDark(x, y, z);
          const bar = Math.floor((y + Math.abs(x) * 0.4) / 3) % 2;
          return bar ? pal.plumeTawny(x, y, z) : pal.plumeMid(x, y, z);
        }, 'feather');

        // Iconic heart-shaped cream-ivory owl facial disc framed by dark ring feathers
        for (const s of [-1, 1]) {
          ellipsoid(s * 4.5, 62, 11.8, 5.2, 5.4, 3.2, (x, y, z) => {
            const d = Math.hypot((x - s * 4.5) / 5.2, (y - 62) / 5.4);
            return d > 0.78 ? pal.discRing(x, y, z) : pal.discCream(x, y, z);
          }, 'feather');

          // Bold swept-up tufted great-horned owl ear-feathers (2-3 vox thick for rock-solid LOD1!)
          rod(
            [
              [s * 4.5, 66.5, 11.0, 2.2],
              [s * 9.5, 70.0, 8.0, 2.1],
              [s * 14.5, 73.5, 5.0, 1.85],
            ],
            (x, y, z, t) => (t > 0.55 ? pal.plumeDark(x, y, z) : t > 0.2 ? pal.plumeTawny(x, y, z) : pal.discCream(x, y, z)),
            'feather',
          );
          // Fierce angled brow ridge framing eye socket
          bridge(s * 2, 65, 14, s * 8, 67, 13, 'feather', pal.plumeDark, 1);

          // Huge piercing golden-amber owl eyes (`eye_cornea`, 3x2x2+ deep, symmetric!)
          for (let y = 61; y <= 63; y += 1) {
            for (let xOff = 3; xOff <= 6; xOff += 1) {
              const isPupil = y === 62 && (xOff === 4 || xOff === 5);
              const isGlint = y === 63 && xOff === 5;
              const col = isGlint ? pal.eyeGlint : isPupil ? pal.eyePupil : pal.eyeIris;
              point(s * xOff, y, 14, col, 'eye_cornea');
              point(s * xOff, y, 15, col, 'eye_cornea');
            }
          }
        }

        // Fierce curved hooked owl beak (`glaze`, 2+ vox thick!)
        sweep(
          [
            { x: 0, y: 61.5, z: 13.0, rx: 3.1, ry: 3.2 },
            { x: 0, y: 60.2, z: 16.5, rx: 2.3, ry: 2.6 },
            { x: 0, y: 57.5, z: 18.2, rx: 1.6, ry: 1.9 },
            { x: 0, y: 54.6, z: 17.8, rx: 1.25, ry: 1.4 },
          ],
          (_x, y, z) => ({
            color: y <= 57.5 || z >= 17.5 ? pal.beakTip(0, y, z) : z <= 14.2 ? pal.beakBase(0, y, z) : pal.beakMid(0, y, z),
            mat: 'glaze',
          }),
          { capStart: true, capEnd: true },
        );
      });

      // 3. Broad fanned woodland owl tail stub (`feather`, 1 draw)
      part('tail', 'torso', [0, 26, -12], [-10, 14, -28], [10, 32, -8], 'feather', ({ ellipsoid }) => {
        ellipsoid(0, 24, -15, 7.6, 4.2, 6.2, (x, y, z) => (
          z <= -18 ? pal.plumeDark(x, y, z) : (Math.floor(x / 2) % 2 === 0 ? pal.plumeTawny(x, y, z) : pal.plumeMid(x, y, z))
        ), 'feather');
        ellipsoid(0, 22, -21, 8.8, 2.2, 5.2, pal.plumeDark, 'feather');
      });

      // 4-5. Massive heavy bent bear arms with colossal splayed clawed forepaws (`fur`, 2 draws)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const ax0 = Math.min(s * 12, s * 34);
        const ax1 = Math.max(s * 12, s * 34);
        part(`arm_${side}`, 'torso', [s * 17, 48, 0], [ax0, 12, -10], [ax1, 56, 20], 'fur', ({ rod, ellipsoid }) => {
          // Muscular arched bear deltoid sweeping down into bent heavy forearm
          rod(
            [
              [s * 16.5, 48.0, 0.0, 6.8],
              [s * 23.0, 40.0, -0.5, 6.1],
              [s * 25.0, 29.0, 3.8, 6.2],
              [s * 23.5, 19.0, 8.8, 6.6],
            ],
            (x, y, z) => (y >= 41 ? pal.furWarm(x, y, z) : z >= 7 ? pal.furDark(x, y, z) : pal.furMain(x, y, z)),
            'fur',
          );
          // Broad heavy bear forepaw palm
          ellipsoid(s * 23.5, 17.5, 10.5, 6.4, 4.6, 5.6, pal.furDark, 'fur');
          // 4 massive curved splayed bear claws (`fur` tinted dark horn to pale tip!)
          for (const ox of [-4.2, -1.4, 1.4, 4.2]) {
            rod(
              [
                [s * 23.5 + ox, 17.5, 13.0, 1.5],
                [s * 23.5 + ox * 1.12, 14.5, 17.0, 1.25],
              ],
              (_x, _y, _z, t) => (t > 0.55 ? pal.clawTip : pal.clawDark),
              'fur',
            );
          }
        });
      }

      // 6-7. Heavy grounded plantigrade bear hindlegs (`fur`, y = 0..2 rock-solid!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx0 = Math.min(s * 2, s * 18);
        const lx1 = Math.max(s * 2, s * 18);
        part(`leg_${side}`, 'torso', [s * 9, 24, -1], [lx0, 0, -12], [lx1, 28, 14], 'fur', ({ rod, box }) => {
          rod(
            [
              [s * 9.0, 24.0, -1.0, 6.2],
              [s * 9.5, 14.0, -1.0, 5.6],
              [s * 9.5, 5.0, 0.5, 5.8],
            ],
            (x, y, z) => (y >= 16 ? pal.furMain(x, y, z) : pal.furDark(x, y, z)),
            'fur',
          );
          // Wide grounded plantigrade bear foot pad (3 vox thick y = 0..2)
          box(s * 4, 0, -8, s * 15, 2, 7, pal.furDark, 'fur');
          // Splayed front toes + pale-tipped bear claws flush on floor y = 0..2
          for (const tx of [s * 5, s * 9, s * 13]) {
            box(tx - 1, 0, 6, tx + 1, 2, 10, pal.clawDark, 'fur');
            box(tx - 1, 0, 10, tx + 1, 1, 12, pal.clawTip, 'fur');
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildFeyCreatureEntry({
  id: ASSET_ID,
  name: '古松苔背枭熊',
  nameEn: 'Forest Mossback Timber Owlbear',
  lore: '盘踞于古老浓密松林的林间霸主枭熊，魁梧棕熊躯干披覆厚重松皮脊甲与苍翠苔藓蕨叶肩披，大角鸮面盘锐目金黄，弯钩硬喙凌厉，巨掌利爪足以撕裂古树。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['ancient_dense_pinewood', 'whispering_forest'],
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'heavy_woodland_apex',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.945, y: 0, z: -0.705 }),
    max: Object.freeze({ x: 0.945, y: 2.28, z: 0.705 }),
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
      tag: 'forest_owlbear_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.84, y: 0, z: -0.78 }),
        max: Object.freeze({ x: 0.84, y: 2.22, z: 0.78 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['fauna', 'creature', 'owlbear', 'apex', 'forest', 'biped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 7,
    maxHp: 148,
    ac: 15,
    speed: 11.0,
    abilities: { STR: 21, DEX: 12, CON: 18, INT: 3, WIS: 14, CHA: 8 },
    actions: ['beak_rend', 'dual_claw_maul', 'pinewood_roar'],
    xpReward: 950,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'claw_l', parentBoneId: 'arm_L', position: Object.freeze({ x: -0.21, y: -0.96, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'claw_r', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.21, y: -0.96, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#241a12', eyelidHex: '#3b2c1e' },
    mouth: { bone: 'head', lipHex: '#875818', backingHex: '#1f140d' },
    overlays: { eyeGlow01: 0.42, eyeGlowHex: '#ffad24' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'fur', secondary: 'feather', fixed: 'foliage' },
  buildVisual: buildForestMossbackTimberOwlbearVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
