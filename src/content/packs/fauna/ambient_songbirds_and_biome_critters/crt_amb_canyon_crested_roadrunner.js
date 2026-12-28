/**
 * @file src/content/packs/fauna/ambient_songbirds_and_biome_critters/crt_amb_canyon_crested_roadrunner.js
 * Canyon Crested Roadrunner (`crt_amb_canyon_crested_roadrunner`).
 * Biome: `amber_canyon_badlands` (vs = 0.018m).
 *
 * Fleet-footed desert-canyon BotW crested runner-bird (`winged_drake` rig /
 * `avian_winged` motion, 9 solid bones + root, 12 drawCalls):
 * - Sleek streamlined horizontal runner body clad in streaked buff, ivory, and
 *   ochre-bronze plumage (`feather`).
 * - Spiky swept-back dark-bronze 3-plume mohawk crest, long slightly decurved
 *   bronze-horn beak (`brass`), vivid turquoise-and-coral bare facial streak
 *   (`skin_living`), and sharp lateral golden `eye_cornea` eyes surviving
 *   symmetrically at LOD0 and LOD1.
 * - Long dramatic upturned balanced rudder tail (`tail_0`, `tail_1`) tipped
 *   with crisp cream chevron edges, and tall sturdy yellow-slate running legs
 *   (`scale`) grounded flat at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildAmbientCritterEntry,
  buildAmbientCritterRig,
} from './ambientCrittersRigKit.js';

export const ASSET_ID = 'crt_amb_canyon_crested_roadrunner';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.018;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'brass', 'scale', 'skin_living', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cuculid_canyon_roadrunner',
  archetype: 'cursorial_desert_bird',
  intelligenceTier: 'Instinct',
  dignityTier: 'CanyonCrestedRoadrunner',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.96, 0.78, 0.2]),
});

// Bone-local meter coordinates relative to head pivot [1, 21, 9]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.09, 0.018, 0.018]),
      max: Object.freeze([-0.054, 0.09, 0.09]),
    }),
    center: Object.freeze([-0.072, 0.054, 0.054]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f2c12e',
    eyelidHex: '#332418',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.054, 0.018, 0.018]),
      max: Object.freeze([0.09, 0.09, 0.09]),
    }),
    center: Object.freeze([0.072, 0.054, 0.054]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f2c12e',
    eyelidHex: '#332418',
    nocturnal: false,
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
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 3.6,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.03,
  tailLag: 0.78,
  wingLag: 0.36,
  crestLag: 0.28,
  breathHz: 0.85,
  breath: 0.015,
  curiosity: 0.56,
  windup: 0.22,
  strike: 0.11,
  recovery: 0.26,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'roadrunner_canyon_bronze',
    look: Object.freeze({ form: 'canyon_bronze', biome: BIOME_ID }),
    summaryZh: '琥珀冠走鹃：沙棕纵纹羽衣、暗铜尖羽冠、碧蓝眼纹与高翘白边舵尾',
  }),
  Object.freeze({
    id: 'roadrunner_redmesa_copper',
    look: Object.freeze({ form: 'redmesa_copper', biome: 'red_mesa' }),
    summaryZh: '赤岩铜冠走鹃：赤赭条纹羽衣、乌檀耸冠、暖青面纹与矫健黄灰跑足',
  }),
]);

const P_BRONZE = Object.freeze({
  buffLight: paint('feather', 0xede0c2, { variance: 0.03 }),
  buffMid: paint('feather', 0xcfa972, { variance: 0.04 }),
  ochreBack: paint('feather', 0x996e3b, { variance: 0.045 }),
  bronzeDark: paint('feather', 0x45311f, { variance: 0.04 }),
  crestDeep: paint('feather', 0x291c12, { variance: 0.035 }),
  streakIvory: paint('feather', 0xf2ebd9, { variance: 0.025 }),
  tailWhite: paint('feather', 0xf0ead8, { variance: 0.025 }),
  tailBronze: paint('feather', 0x3b2a1c, { variance: 0.035 }),
  beakHorn: paint('metal', 0x99805e, { variance: 0.035 }),
  beakTip: paint('metal', 0x52402b, { variance: 0.03 }),
  patchAzure: paint('plaster', 0x3ca6c4, { variance: 0.03 }),
  patchCoral: paint('plaster', 0xd9614a, { variance: 0.03 }),
  legSlate: paint('plaster', 0xc4b88d, { variance: 0.04 }),
  legShade: paint('plaster', 0x8f8563, { variance: 0.04 }),
  clawDark: paint('plaster', 0x3b3324, { variance: 0.03 }),
  eyeIris: 0xf2c12e,
  eyePupil: 0x14100b,
  eyeGlint: 0xfffce8,
});

const P_COPPER = Object.freeze({
  ...P_BRONZE,
  buffLight: paint('feather', 0xf0d8c0, { variance: 0.03 }),
  buffMid: paint('feather', 0xc98b5b, { variance: 0.04 }),
  ochreBack: paint('feather', 0x8c4a2b, { variance: 0.045 }),
  bronzeDark: paint('feather', 0x3d2219, { variance: 0.04 }),
  crestDeep: paint('feather', 0x24130f, { variance: 0.035 }),
  patchAzure: paint('plaster', 0x4b99b8, { variance: 0.03 }),
  patchCoral: paint('plaster', 0xe0583f, { variance: 0.03 }),
  eyeIris: 0xffb324,
});

const ROADRUNNER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.36 }),
  neck: jointLimits('neck', false, { rx: [-0.52, 0.58], ry: [-0.45, 0.45], rz: [-0.2, 0.2], bend: 0.72 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.56], ry: [-0.75, 0.75], rz: [-0.3, 0.3], bend: 0.88 }),
  wing_L: jointLimits('wing', false, { rx: [-0.45, 0.45], ry: [-0.4, 0.4], rz: [-0.88, 0.45], bend: 0.94 }),
  wing_R: jointLimits('wing', false, { rx: [-0.45, 0.45], ry: [-0.4, 0.4], rz: [-0.45, 0.88], bend: 0.94 }),
  tail_0: jointLimits('tail', false, { rx: [-0.46, 0.46], ry: [-0.48, 0.48], rz: [-0.2, 0.2], bend: 0.65 }),
  tail_1: jointLimits('tail', false, { rx: [-0.48, 0.48], ry: [-0.56, 0.56], rz: [-0.22, 0.22], bend: 0.7 }),
});

function attachRoadrunnerMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isRun = clip === 'run';
    const isFly = clip === 'fly_flap' || clip === 'fly_glide';
    const isStrike = clip === 'attack' || clip === 'special';
    const isSleep = clip === 'sleep';
    const freq = isRun ? 14.5 : isMove ? 7.8 : 2.2;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isRun ? 0.015 * Math.abs(Math.sin(t * freq)) : isFly ? 0.03 * Math.sin(t * 9.0) : 0);
        r.x = isSleep ? 0.14 : isRun ? 0.22 : isStrike ? 0.26 * Math.sin(actionT * 9.5) : 0.02 * Math.sin(t * 2.0);
      } else if (name === 'neck') {
        if (clip === 'preen') {
          r.x = 0.34 + 0.08 * Math.sin(t * 7.2);
          r.y = -0.44 + 0.08 * Math.sin(t * 3.0);
        } else {
          r.x = isSleep ? 0.36 : isRun ? 0.26 : isStrike ? 0.44 * Math.sin(actionT * 9.5) : 0.05 * Math.sin(t * 2.1);
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.46 + 0.10 * Math.sin(t * 3.0);
          r.x = 0.36 + 0.14 * Math.sin(t * 8.4);
          r.z = -0.12;
        } else {
          r.y = isSleep ? 0.32 : isRun ? 0.04 * Math.sin(t * freq) : 0.28 * Math.sin(t * 1.9);
          r.x = isSleep ? 0.24 : isRun ? -0.32 : isStrike ? 0.3 * Math.sin(actionT * 9.5) : 0.06 * Math.cos(t * 2.6);
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.0);
          r.z = name === 'wing_L' ? 0.54 + 0.14 * groom : -0.16 - 0.04 * Math.sin(t * 2.0);
        } else {
          const flap = clip === 'fly_flap'
            ? Math.sin(t * 11.2) * 0.56
            : isRun
              ? -0.22 + 0.14 * Math.sin(t * freq)
              : isStrike
                ? 0.26 * Math.sin(actionT * 8.0)
                : 0.03 * Math.sin(t * 2.2);
          r.z = -side * (clip === 'fly_glide' ? -0.52 : flap);
        }
      } else if (name === 'tail_0') {
        r.x = isRun ? -0.36 : 0.12 * Math.sin(t * 1.8);
        r.y = (isMove ? 0.18 : 0.1) * Math.sin(t * (isMove ? freq * 0.5 : 1.7));
      } else if (name === 'tail_1') {
        r.x = isRun ? -0.18 : 0.16 * Math.sin(t * 1.8 - 0.6);
        r.y = (isMove ? 0.24 : 0.14) * Math.sin(t * (isMove ? freq * 0.5 : 1.7) - 0.7);
      } else if (name === 'leg_L' || name === 'leg_R') {
        const phase = name === 'leg_L' ? 0 : Math.PI;
        if (isFly) r.x = 0.48;
        else if (isMove) r.x = (isRun ? 0.68 : 0.42) * Math.sin(t * freq + phase);
        else r.x = isSleep ? 0.3 : 0.015 * Math.sin(t * 1.6 + phase);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildCanyonCrestedRoadrunnerVisual(ctx = {}) {
  const form = ctx.look?.form || 'canyon_bronze';
  const pal = form === 'redmesa_copper' ? P_COPPER : P_BRONZE;

  return buildAmbientCritterRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: ROADRUNNER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachRoadrunnerMotion,
    sculpt(part) {
      // 1. Sleek horizontal streamlined runner body with longitudinal buff-and-ochre feather streaks (1 draw)
      part('torso', 'root', [1, 13, 0], [-8, 8, -12], [9, 20, 12], 'feather', ({ ellipsoid }) => {
        for (let z = -10; z <= 9; z += 1) {
          const t = (z + 10) / 19;
          const rx = 3.8 + Math.sin(t * Math.PI) * 1.65;
          const ry = 3.6 + Math.sin(t * Math.PI) * 1.15;
          const cy = 13.4 + (t - 0.35) * 1.8;
          ellipsoid(0.5, cy, z, rx, ry, 1.35, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            // Longitudinal plumage streaks aligned with body axis (no vertical LOD1 zebra banding!)
            const rowBand = Math.floor((ny + 1.0) * 3.0) % 2 === 0;
            if (ny < -0.3) return pal.buffLight(mx, y, zz);
            if (ny > 0.32) return (Math.abs(nx) < 0.32 || rowBand) ? pal.bronzeDark(mx, y, zz) : pal.ochreBack(mx, y, zz);
            return rowBand ? pal.buffLight(mx, y, zz) : pal.buffMid(mx, y, zz);
          }, 'feather');
        }
      });

      // 2. Slender forward-angled streaked runner neck (1 draw)
      part('neck', 'torso', [1, 16, 7], [-6, 13, 3], [7, 23, 14], 'feather', ({ rod }) => {
        rod(
          [
            [0.5, 14.8, 7.6, 2.9, 2.7, 2.7],
            [0.5, 18.2, 8.6, 2.55, 2.5, 2.5],
            [0.5, 21.4, 9.2, 2.45, 2.45, 2.45],
          ],
          (x, y, z) => {
            const mx = x < 1 ? 1 - x : x;
            if (z >= 10) return (Math.floor(mx / 2) % 2 === 0) ? pal.bronzeDark(mx, y, z) : pal.buffLight(mx, y, z);
            return (Math.floor(mx / 2) % 2 === 0) ? pal.ochreBack(mx, y, z) : pal.buffMid(mx, y, z);
          },
          'feather',
        );
      });

      // 3. Sleek crested head cradling flush lateral eyes, spiky dark-bronze 3-spike mohawk & blue-coral streak (4 draws)
      part('head', 'neck', [1, 21, 9], [-6, 18, 0], [7, 33, 22], 'feather', ({ ellipsoid, rod, placeSymmetricLateralEyePair }) => {
        // Wider rounded cheek/brow shell so lateral eyes sit cleanly flush!
        ellipsoid(0.5, 23.0, 10.6, 4.9, 3.9, 4.7, (x, y, z, _nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          if (ny > 0.35) return pal.bronzeDark(mx, y, z);
          if (ny < -0.3) return pal.buffLight(mx, y, z);
          return (Math.floor(y / 2) % 2 === 0) ? pal.buffMid(mx, y, z) : pal.ochreBack(mx, y, z);
        }, 'feather');

        // Iconic spiky dark-bronze swept-back 3-plume mohawk crest locked to odd y = 31!
        rod(
          [
            [0.5, 25.4, 11.4, 1.75, 1.65, 1.85],
            [0.5, 29.0, 9.2, 1.5, 1.6, 1.6],
            [0.5, 30.2, 6.2, 1.2, 1.25, 1.3],
          ],
          (x, y, z, t) => (t > 0.5 ? pal.crestDeep(x, y, z) : pal.bronzeDark(x, y, z)),
          'feather',
        );
        rod(
          [
            [0.5, 25.2, 8.8, 1.55, 1.45, 1.55],
            [0.5, 27.6, 4.8, 1.3, 1.35, 1.35],
          ],
          pal.crestDeep,
          'feather',
        );
        rod(
          [
            [0.5, 24.4, 7.4, 1.45, 1.35, 1.45],
            [0.5, 25.8, 3.2, 1.2, 1.2, 1.25],
          ],
          pal.bronzeDark,
          'feather',
        );

        // Long sleek slightly decurved desert-canyon beak (`brass`), odd tip z = 19
        rod(
          [
            [0.5, 22.6, 14.2, 1.5, 1.4, 1.3],
            [0.5, 22.2, 16.8, 1.1, 1.1, 1.1],
            [0.5, 21.6, 18.6, 0.85, 0.85, 0.9],
          ],
          (x, y, z, t) => (t > 0.7 ? pal.beakTip(x, y, z) : pal.beakHorn(x, y, z)),
          'brass',
        );

        // Iconic vivid turquoise-azure & coral bare roadrunner eye streak behind each eye (`skin_living`)
        for (const s of [-1, 1]) {
          const sx = 0.5 + s * 4.2;
          rod(
            [
              [sx, 23.0, 9.2, 0.95, 1.0, 1.0],
              [sx - s * 0.4, 22.8, 6.8, 0.9, 0.95, 1.0],
            ],
            (x, y, z, t) => (t > 0.55 ? pal.patchCoral(x, y, z) : pal.patchAzure(x, y, z)),
            'skin_living',
          );
        }

        // Sharp piercing golden lateral `eye_cornea` eyes (flush & even-aligned!)
        placeSymmetricLateralEyePair({
          xInnerEven: 4,
          yEven: 22,
          zEven: 10,
          widthZ: 4,
          heightY: 4,
          depthX: 2,
          irisHex: pal.eyeIris,
          irisLightHex: 0xffe478,
          irisDarkHex: 0xb08014,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x291c12,
          socketBackMat: 'feather',
          mat: 'eye_cornea',
        });
      });

      // 4-5. Sleek tucked desert-runner wings with longitudinal scalloped streaks (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -9 : 3;
        const xHi = s < 0 ? -2 : 10;
        part(`wing_${side}`, 'torso', [s < 0 ? -4 : 5, 14, 2], [xLo, 10, -11], [xHi, 19, 8], 'feather', ({ ellipsoid }) => {
          for (let z = -9; z <= 6; z += 1) {
            const t = (z + 9) / 15;
            const cy = 14.0 + (t - 0.3) * 1.2;
            const ry = 2.1 + Math.sin(t * Math.PI) * 1.15;
            const wx = 0.5 + s * (4.4 + Math.sin(t * Math.PI) * 1.0);
            ellipsoid(wx, cy, z, 1.75, ry, 1.3, (x, y, zz) => {
              const mx = x < 1 ? 1 - x : x;
              if (y === 14 && (Math.abs(zz) % 4 < 2)) return pal.streakIvory(mx, y, zz);
              return (y > 14.5) ? pal.ochreBack(mx, y, zz) : pal.bronzeDark(mx, y, zz);
            }, 'feather');
          }
          ellipsoid(0.5 + s * 3.8, 14.2, 2.0, 1.8, 2.1, 3.2, pal.ochreBack, 'feather');
        });
      }

      // 6. Upturned balanced rudder tail base (1 draw)
      part('tail_0', 'torso', [1, 14, -9], [-6, 10, -24], [7, 23, -6], 'feather', ({ rod }) => {
        rod(
          [
            [0.5, 13.8, -8.5, 2.8, 2.2, 1.9],
            [0.5, 16.0, -14.5, 2.55, 1.9, 1.7],
            [0.5, 18.8, -20.5, 2.35, 1.8, 1.6],
          ],
          (x, y, z) => {
            const mx = x < 1 ? 1 - x : x;
            if (mx >= 2.2) return pal.tailWhite(mx, y, z);
            return (Math.floor(y / 2) % 2 === 0) ? pal.tailBronze(mx, y, z) : pal.ochreBack(mx, y, z);
          },
          'feather',
        );
      });

      // 7. Long sweeping upturned rudder tail-fan nested cleanly inside tail_0, min z = -36 even (1 draw)
      part('tail_1', 'tail_0', [1, 19, -20], [-6, 16, -38], [7, 30, -16], 'feather', ({ rod }) => {
        rod(
          [
            [0.5, 18.8, -18.8, 2.0, 1.5, 1.4],
            [0.5, 22.0, -25.4, 2.25, 1.55, 1.45],
            [0.5, 25.0, -31.0, 2.05, 1.45, 1.4],
            [0.5, 27.6, -35.0, 1.55, 1.3, 1.25],
          ],
          (x, y, z, t) => {
            const mx = x < 1 ? 1 - x : x;
            if (t > 0.82 || mx >= 2.2) return pal.tailWhite(mx, y, z);
            return pal.tailBronze(mx, y, z);
          },
          'feather',
        );
      });

      // 8-9. Tall sturdy desert-running legs & broad zygodactyl gripping toes grounded flat at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 2.6;
        const xLo = s < 0 ? -6 : 0;
        const xHi = s < 0 ? 1 : 7;
        part(`leg_${side}`, 'torso', [Math.round(cx), 11, -1], [xLo, 0, -6], [xHi, 14, 7], 'scale', ({ ellipsoid, rod }) => {
          rod(
            [
              [cx, 12.2, 0.2, 1.9, 2.2, 1.9],
              [cx, 7.6, -2.0, 1.35, 1.45, 1.4],
              [cx, 1.8, 0.4, 1.35, 1.35, 1.45],
            ],
            (x, y, z) => (y % 2 === 0 ? pal.legSlate(x, y, z) : pal.legShade(x, y, z)),
            'scale',
          );
          ellipsoid(cx, 0.9, 0.8, 1.75, 1.15, 2.0, (x, y, z) => (
            y === 0 ? pal.legShade(x, y, z) : pal.legSlate(x, y, z)
          ), 'scale');
          for (const [dx, dz] of [[-1.6, 3.8], [1.6, 3.8], [-1.5, -2.8], [1.5, -2.8]]) {
            rod(
              [
                [cx, 0.8, 0.8, 0.95, 0.95, 0.95],
                [cx + dx, 0.6, 0.8 + dz, 0.9, 0.9, 0.9],
              ],
              (x, y, z) => (Math.abs(z - (0.8 + dz)) < 0.8 ? pal.clawDark(x, y, z) : pal.legSlate(x, y, z)),
              'scale',
            );
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAmbientCritterEntry({
  id: ASSET_ID,
  name: '琥珀冠走鹃',
  nameEn: 'Canyon Crested Roadrunner',
  lore: '疾驰于琥珀峡谷赤砂地带的冠羽走鹃。暗铜尖耸羽冠迎风立起，眼后一抹碧青赤珊瑚斑纹分外醒目，高翘白边长尾稳稳控住高速转弯。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  climateTags: ['arid', 'canyon', 'warm'],
  tier: 1,
  rarityTier: 1,
  rigCategory: 'winged_drake',
  sizeTier: 'small_ambient',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.126, y: 0, z: -0.504 }),
    max: Object.freeze({ x: 0.126, y: 0.576, z: 0.504 }),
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
      tag: 'canyon_crested_roadrunner_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.18, y: 0, z: -0.54 }),
        max: Object.freeze({ x: 0.18, y: 0.58, z: 0.36 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'ambient', 'critter', 'bird', 'roadrunner', 'canyon', 'desert', BIOME_ID],
  combatStats: {
    level: 1,
    maxHp: 16,
    ac: 14,
    speed: 17.5,
    abilities: { STR: 4, DEX: 18, CON: 8, INT: 3, WIS: 14, CHA: 13 },
    actions: ['canyon_sprint', 'beak_jab'],
    xpReward: 15,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.08 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail_tip', parentBoneId: 'tail_1', position: Object.freeze({ x: 0, y: 0.14, z: -0.26 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#291c12', eyelidHex: '#996e3b' },
    mouth: { bone: 'head', lipHex: '#99805e', backingHex: '#52402b' },
    overlays: { eyeGlow01: 0.06, eyeGlowHex: '#f2c12e' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 46, elevationDeg: 16, primary: 'feather', secondary: 'scale', fixed: 'skin_living' },
  buildVisual: buildCanyonCrestedRoadrunnerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
