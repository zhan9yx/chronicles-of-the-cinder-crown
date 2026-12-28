/**
 * @file src/content/packs/fauna/sky_and_mountain_apex_creatures/crt_alpine_frostcrown_thunder_roc.js
 * Alpine Frostcrown Thunder Roc (`crt_alpine_frostcrown_thunder_roc`).
 * Biome: `alpine_snowpeak` (vs = 0.034m).
 *
 * Colossal highland thunder-eagle roc (`winged_drake`, 7 solid bones + root, 13 drawCalls):
 * - Upright muscular barrel-chested eagle torso (`feather`) with scalloped
 *   silver-white breast plumage, slate-blue overlapping mantle coverts, deep
 *   fluffy neck ruff, and feathered drumstick thigh cuffs overlapping the hips.
 * - Proud crested head centered on `cx = 0.5` (`pivot[0] = 1`) with a swept
 *   five-plume frostcrown crest tipped in pale-cyan `emissive_rune` thunder
 *   accents, fiercely hooked golden `brass` eagle beak, protective dark brow
 *   shield, and symmetric `4x4x2` storm-gold `eye_cornea` slit eyes.
 * - Sweeping high-raised broad slotted eagle wings (`wing_L`, `wing_R`) layered
 *   across three covert tiers and seven splayed primary flight blades tipped
 *   with glowing frost-rimmed pale-cyan thunder runes (`emissive_rune`).
 * - Broad banded fan tail (`tail`) and massive scaly golden-ochre taloned legs
 *   (`leg_L`, `leg_R`, `scale`) grounded solidly at `y = 0..1`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildSkyApexEntry,
  buildSkyApexRig,
  buildSymmetricEyeSockets,
  hash3,
} from './skyApexRigKit.js';

export const ASSET_ID = 'crt_alpine_frostcrown_thunder_roc';
export const BIOME_ID = 'alpine_snowpeak';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'brass', 'scale', 'emissive_rune', 'eye_cornea']);
const HEAD_PIVOT = Object.freeze([1, 51, 8]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_thunder_roc',
  archetype: 'giant_raptor',
  intelligenceTier: 'High',
  dignityTier: 'AlpineSkyApex',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.42,
  moodTint: Object.freeze([1.0, 0.78, 0.18]),
});

export const EYE_SOCKETS = buildSymmetricEyeSockets({
  headPivot: HEAD_PIVOT,
  voxelSize: VS,
  xInnerEven: 4,
  yEven: 56,
  zEven: 16,
  width: 4,
  height: 4,
  depth: 2,
  pupilShape: 'Slit',
  irisHex: '#ffbe24',
  eyelidHex: '#2f3d54',
  nocturnal: false,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'takeoff',
  'land',
  'attack',
  'attack_wing_gust',
  'roar',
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
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.18,
  sway: 0.025,
  lateral: 0.015,
  counter: 0.035,
  tailLag: 0.62,
  wingLag: 0.52,
  crestLag: 0.3,
  breathHz: 0.36,
  breath: 0.014,
  curiosity: 0.25,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'roc_slate_frostcrown',
    look: Object.freeze({ form: 'slate_frostcrown', biome: BIOME_ID }),
    summaryZh: '霜冠雷鹏：铅灰银叠层羽翼、苍青霜纹飞羽尖、鎏金弯喙与雷金锐眸',
  }),
  Object.freeze({
    id: 'roc_glacier_tempest',
    look: Object.freeze({ form: 'glacier_tempest', biome: 'glacier_icefield' }),
    summaryZh: '冰穹暴翼鹏：深靛冰白重羽、紫青寒雷羽芒、淡金钩喙与炽珀鹰目',
  }),
]);

const P_SLATE = Object.freeze({
  plumDark: paint('feather', 0x263245, { variance: 0.045 }),
  plumSlate: paint('feather', 0x41536e, { variance: 0.05 }),
  plumSteel: paint('feather', 0x677e9e, { variance: 0.045 }),
  plumSilver: paint('feather', 0xd6e1ee, { variance: 0.035 }),
  plumFrost: paint('feather', 0xeef5fc, { variance: 0.025 }),
  plumStormTip: paint('feather', 0x1b2433, { variance: 0.04 }),
  beakGold: paint('metal', 0xf0b532, { variance: 0.03 }),
  beakAmber: paint('metal', 0xc7861c, { variance: 0.035 }),
  beakHook: paint('metal', 0x2a2f3b, { variance: 0.03 }),
  legScale: paint('ashlar', 0xc7922e, { variance: 0.045 }),
  legScaleDark: paint('ashlar', 0x8a5f18, { variance: 0.045 }),
  talonHorn: 0x1e222b,
  runeCore: 0xe6fcff,
  runeBright: 0x7de7ff,
  runeDeep: 0x2899d6,
  eyeIris: 0xffbe24,
  eyeLight: 0xffe875,
  eyeDark: 0xb87009,
  eyePupil: 0x12151f,
  eyeGlint: 0xfffef0,
  socketBack: 0x1b2436,
});

const P_GLACIER = Object.freeze({
  ...P_SLATE,
  plumDark: paint('feather', 0x1f2642, { variance: 0.045 }),
  plumSlate: paint('feather', 0x35436e, { variance: 0.05 }),
  plumSteel: paint('feather', 0x5c76ab, { variance: 0.045 }),
  plumSilver: paint('feather', 0xc9dff5, { variance: 0.035 }),
  beakGold: paint('metal', 0xe8c776, { variance: 0.03 }),
  runeBright: 0x99e4ff,
  runeDeep: 0x5a70e8,
  eyeIris: 0xff9f1a,
});

const ROC_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.44], ry: [-0.62, 0.62], rz: [-0.26, 0.26], bend: 0.78 }),
  wing_L: jointLimits('wing', false, { rx: [-0.56, 0.56], ry: [-0.44, 0.44], rz: [-0.95, 0.72], bend: 0.98 }),
  wing_R: jointLimits('wing', false, { rx: [-0.56, 0.56], ry: [-0.44, 0.44], rz: [-0.72, 0.95], bend: 0.98 }),
  tail: jointLimits('tail', false, { rx: [-0.4, 0.4], ry: [-0.44, 0.44], rz: [-0.2, 0.2], bend: 0.58 }),
});

function drawRocWing(helpers, s, pal) {
  const { point, rod, featherBlade } = helpers;
  const xOf = (u) => 0.5 + s * u;

  // Heavy muscular wing leading-edge arm rising high into sovereign thunder-eagle arch
  const armNodes = [
    [xOf(8.0), 40.0, 2.0, 3.6],
    [xOf(16.0), 49.0, 4.0, 3.2],
    [xOf(26.0), 58.0, 4.2, 2.9],
    [xOf(36.0), 63.0, 1.5, 2.45],
    [xOf(46.0), 64.5, -2.5, 2.05],
  ];
  rod(
    armNodes,
    (x, y, z, t) => (t > 0.6 ? pal.plumSilver(x, y, z) : t > 0.25 ? pal.plumSteel(x, y, z) : pal.plumSlate(x, y, z)),
    'feather',
  );

  // Broad overlapping three-tier dorsal covert deck bridging solidly down to secondaries
  for (let u = 8; u <= 45; u += 1) {
    const ut = (u - 8) / 37;
    const yLead = 40.0 + Math.sin(Math.min(1, ut * 1.15) * Math.PI * 0.64) * 24.5;
    const zLead = 2.0 + Math.sin(ut * Math.PI) * 3.0 - ut * 4.5;
    const chord = 20.0 + Math.sin(ut * Math.PI) * 9.0 - ut * 7.0;
    const steps = Math.ceil(chord);
    for (let dz = 0; dz <= steps; dz += 1) {
      const vt = dz / Math.max(1, steps);
      const z = zLead - dz;
      const y = yLead + Math.sin(vt * Math.PI) * 2.4 - vt * (12.0 + ut * 4.0);
      const scallop = Math.sin(u * 0.75 + Math.floor(vt * 4) * 1.4);
      const col = vt < 0.26
        ? (scallop > 0.2 ? pal.plumFrost(u, y, z) : pal.plumSilver(u, y, z))
        : vt < 0.56
          ? (scallop > 0.15 ? pal.plumSteel(u, y, z) : pal.plumSlate(u, y, z))
          : vt < 0.84
            ? pal.plumSlate(u, y, z)
            : pal.plumDark(u, y, z);
      const thickTop = vt < 0.5 ? 2 : 1;
      for (let dy = -2; dy <= thickTop; dy += 1) {
        const shadeCol = dy === -2 ? pal.plumDark(u, y + dy, z) : col;
        point(xOf(u), y + dy, z, shadeCol, 'feather');
      }
    }
  }

  // Subtle glowing pale-cyan carpal thunder sigil rune across the upper shoulder arch
  rod(
    [
      [xOf(22.0), 54.0, 5.2, 1.45],
      [xOf(26.5), 58.2, 5.4, 1.35],
      [xOf(31.5), 56.5, 4.4, 1.25],
    ],
    (_x, _y, _z, t) => (t > 0.65 ? pal.runeCore : t > 0.25 ? pal.runeBright : pal.runeDeep),
    'emissive_rune',
  );

  // 7 crisp splayed slotted primary eagle flight feathers with frost-rimmed cyan rune tips
  const primaries = [
    [40.0, 62.5, -1.0, 52.0, 68.5, 1.0, 62.5, 72.5, 2.5, 2.8, 1.55],
    [40.0, 59.5, -3.5, 53.0, 63.0, -2.5, 64.5, 65.5, -2.0, 3.0, 1.6],
    [38.5, 55.8, -6.2, 51.5, 57.5, -7.2, 62.5, 58.0, -8.5, 3.1, 1.6],
    [35.5, 52.0, -8.8, 47.5, 52.0, -11.0, 58.0, 50.5, -13.5, 3.2, 1.65],
    [31.5, 48.0, -10.8, 42.5, 46.8, -14.2, 52.0, 44.0, -17.5, 3.2, 1.65],
    [27.0, 44.0, -12.5, 36.5, 41.5, -16.8, 44.5, 37.5, -21.0, 3.3, 1.7],
    [21.5, 40.2, -13.2, 29.0, 36.8, -18.2, 35.5, 32.0, -22.5, 3.3, 1.75],
  ];
  for (let i = 0; i < primaries.length; i += 1) {
    const [u0, y0, z0, um, ym, zm, u1, y1, z1, wMid, wTip] = primaries[i];
    featherBlade({
      p0: [xOf(u0), y0, z0],
      pMid: [xOf(um), ym, zm],
      p1: [xOf(u1), y1, z1],
      chordVec: [0, 0.35, -1],
      widthRoot: 2.8,
      widthMid: wMid,
      widthTip: wTip,
      thick: 1.5,
      mat: 'feather',
      shadeFn: (x, y, z, t, wt) => {
        if (t > 0.72) {
          return {
            color: t > 0.87 ? pal.runeCore : Math.abs(wt) > 0.45 ? pal.runeDeep : pal.runeBright,
            mat: 'emissive_rune',
          };
        }
        if (t > 0.56) return pal.plumStormTip(x, y, z);
        if (Math.abs(wt) > 0.58) return pal.plumSilver(x, y, z);
        return i % 2 === 0 ? pal.plumSlate(x, y, z) : pal.plumDark(x, y, z);
      },
    });
  }

  // Secondary scalloped trailing feathers bridging cleanly back toward inner flank
  for (let j = 0; j < 5; j += 1) {
    const u0 = 9.0 + j * 3.8;
    const u1 = u0 + 4.2;
    featherBlade({
      p0: [xOf(u0), 39.5 + j * 1.4, -5.5],
      pMid: [xOf(u0 + 2.2), 34.0 + j * 1.2, -12.0],
      p1: [xOf(u1), 27.5 + j * 1.1, -17.5],
      chordVec: [s, 0.12, 0],
      widthRoot: 2.8,
      widthMid: 3.1,
      widthTip: 2.0,
      thick: 1.5,
      mat: 'feather',
      shadeFn: (x, y, z, t) => (
        t > 0.72 ? pal.plumSilver(x, y, z) : t > 0.38 ? pal.plumSlate(x, y, z) : pal.plumDark(x, y, z)
      ),
    });
  }
}

function attachRocMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlight = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isFlap = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isMove = clip === 'walk' || clip === 'run';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 5.2 : 2.8;
    const breath = Math.sin(t * 1.65);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;
      if (name === 'torso') {
        if (isFlap) {
          p.y = b.y + VS * 2.4 * Math.sin(t * 5.6 - 0.5);
          r.x = -0.14;
        } else if (clip === 'fly_glide') {
          p.y = b.y + VS * 1.2 * Math.sin(t * 1.5);
          r.x = 0.08;
        } else if (isMove) {
          p.y = b.y + VS * 0.65 * Math.abs(Math.sin(t * freq * 2));
          r.x = clip === 'run' ? 0.1 : 0.04;
        } else if (isSleep) {
          p.y = b.y - VS * 3.5;
          r.x = 0.18;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.x = -0.62 * e;
          p.y = b.y - VS * 12 * e;
        } else {
          r.x = 0.018 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.54 + 0.10 * Math.sin(t * 3.1);
          r.x = 0.36 + 0.12 * Math.sin(t * 7.6);
          r.z = -0.14;
        } else if (clip === 'roar' || clip === 'special') {
          r.x = -0.24 + 0.08 * Math.sin(actionT * 5.4);
          r.y = 0.12 * Math.sin(actionT * 2.8);
        } else if (clip === 'attack') {
          r.x = 0.24 * Math.sin(actionT * 5.0);
        } else if (isSleep) {
          r.x = 0.34;
          r.y = 0.38;
        } else {
          r.y = 0.18 * Math.sin(t * 0.95);
          r.x = -0.025 * breath;
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.1);
          if (name === 'wing_L') {
            r.z = 0.56 + 0.14 * groom;
            r.x = 0.14;
            r.y = -0.18;
          } else {
            r.z = -0.18 - 0.05 * breath;
          }
        } else {
          const wave = isFlap
            ? Math.sin(t * 5.6) * 0.5
            : clip === 'fly_glide'
              ? Math.sin(t * 1.6) * 0.08
              : clip === 'roar' || clip === 'special'
                ? Math.sin(actionT * 4.4) * 0.22
                : isMove
                  ? Math.sin(t * freq) * 0.12
                  : Math.sin(t * 1.55) * 0.045;
          const spread = isSleep ? -0.34 : isFlight ? 0.14 : clip === 'roar' ? 0.18 : 0.03;
          r.z = -side * (spread + wave);
          r.x = isFlap ? 0.1 * Math.cos(t * 5.6) : 0;
        }
      } else if (name === 'tail') {
        r.x = isFlap ? 0.14 * Math.sin(t * 5.6) : 0.05 * Math.sin(t * 1.65);
        r.y = 0.12 * Math.sin(t * 1.2);
      } else if (name === 'leg_L' || name === 'leg_R') {
        if (isFlight) r.x = 0.42;
        else if (isMove) {
          const phase = name === 'leg_L' ? 0 : Math.PI;
          r.x = (clip === 'run' ? 0.36 : 0.22) * Math.sin(t * freq + phase);
        } else if (isSleep) {
          r.x = 0.2;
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

export function buildAlpineFrostcrownThunderRocVisual(ctx = {}) {
  const form = ctx.look?.form || 'slate_frostcrown';
  const pal = form === 'glacier_tempest' ? P_GLACIER : P_SLATE;

  return buildSkyApexRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: ROC_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachRocMotion,
    sculpt(part) {
      // 1. Massive upright highland thunder-eagle torso + feathered thigh trousers (1 draw: feather)
      part('torso', 'root', [1, 32, 0], [-16, 12, -22], [17, 56, 20], 'feather', ({ ellipsoid, rod }) => {
        for (let i = 0; i <= 26; i += 1) {
          const t = i / 26;
          const cy = 19.5 + t * 31.5;
          const cz = -12.5 + t * 21.5;
          const rx = 8.4 + Math.sin(t * Math.PI) * 5.2 - (t > 0.72 ? (t - 0.72) * 8.0 : 0);
          const ry = 7.4 + Math.sin(t * Math.PI) * 3.8;
          const rz = 8.2 + Math.sin(t * Math.PI) * 4.4 - (t > 0.72 ? (t - 0.72) * 6.0 : 0);
          ellipsoid(0.5, cy, cz, rx, ry, rz, (x, y, z, nx, ny, nz) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, z);
            const band = Math.sin(y * 0.68 + Math.abs(mx - 0.5) * 0.32);
            if (nz > 0.16 && t > 0.18 && t < 0.88) {
              return band > 0.25 ? pal.plumFrost(mx, y, z) : pal.plumSilver(mx, y, z);
            }
            if (t >= 0.76 && ny > -0.1) {
              return n > 0.4 ? pal.plumSilver(mx, y, z) : pal.plumFrost(mx, y, z);
            }
            if (ny > 0.4 || nz < -0.35) {
              return band > 0.3 ? pal.plumSteel(mx, y, z) : n > 0.45 ? pal.plumSlate(mx, y, z) : pal.plumDark(mx, y, z);
            }
            return band > 0.2 ? pal.plumSilver(mx, y, z) : pal.plumSteel(mx, y, z);
          }, 'feather');
        }
        // Broad imperial ruff mantle collar framing base of neck
        ellipsoid(0.5, 48.0, 9.0, 10.6, 5.8, 8.6, (x, y, z, nx, ny) => {
          const curl = Math.sin(Math.atan2(ny, nx) * 8.0);
          return curl > 0.18 || z >= 12 ? pal.plumFrost(x, y, z) : pal.plumSilver(x, y, z);
        }, 'feather');
        // Thick shaggy feathered drumstick thighs overlapping leg hip pivots
        for (const s of [-1, 1]) {
          const tx = 0.5 + s * 7.6;
          rod(
            [
              [tx, 26.0, 1.5, 5.2],
              [tx, 20.5, 2.5, 4.4],
              [tx, 15.5, 3.0, 3.6],
            ],
            (x, y, z) => (y <= 17.5 ? pal.plumDark(x, y, z) : z >= 4.0 ? pal.plumSilver(x, y, z) : pal.plumSlate(x, y, z)),
            'feather',
          );
        }
      });

      // 2. Fierce thunder-eagle head, swept frostcrown crest, hooked gold beak & storm-gold eyes (4 draws)
      part('head', 'torso', [1, 51, 8], [-12, 46, -12], [13, 76, 30], 'feather', ({ ellipsoid, rod, placeSymmetricEyePair }) => {
        // Muscular feathered neck bridging deep into ruff
        rod(
          [
            [0.5, 48.0, 7.5, 7.2, 6.2, 6.8],
            [0.5, 54.0, 9.8, 6.6, 6.0, 6.5],
          ],
          (x, y, z) => (z >= 12 ? pal.plumFrost(x, y, z) : y >= 52 ? pal.plumSilver(x, y, z) : pal.plumSteel(x, y, z)),
          'feather',
        );
        // Sculpted noble raptor skull
        ellipsoid(0.5, 57.5, 12.2, 7.8, 6.2, 7.2, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          const n = hash3(mx, y, z);
          if (ny > 0.35 && z < 15.2) return n > 0.45 ? pal.plumDark(mx, y, z) : pal.plumSlate(mx, y, z);
          if (z >= 14.0 && ny > -0.3) return pal.plumFrost(mx, y, z);
          if (ny < -0.3) return pal.plumSilver(mx, y, z);
          return n > 0.45 ? pal.plumSilver(mx, y, z) : pal.plumSteel(mx, y, z);
        }, 'feather');

        // Fierce angled eagle supraorbital brow shields tucked behind front eye plane
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.2, 60.4, 15.2, 1.3],
              [0.5 + s * 6.0, 61.5, 14.8, 1.35],
              [0.5 + s * 8.4, 61.0, 12.6, 1.25],
            ],
            pal.plumDark,
            'feather',
          );
          // Cheek mantle tufts framing storm-gold eyes clearly
          ellipsoid(0.5 + s * 7.4, 55.2, 11.6, 2.3, 2.5, 3.0, pal.plumFrost, 'feather');
        }

        // Dramatic five-plume swept frostcrown crest tipped with glowing pale-cyan thunder runes
        const crestSpecs = [
          [0.0, 62.5, 11.2, 0.0, 69.5, 3.5, 0.0, 73.5, -5.5, 1.9],
          [-2.8, 61.8, 10.6, -5.2, 68.0, 3.0, -7.2, 71.2, -5.0, 1.65],
          [2.8, 61.8, 10.6, 5.2, 68.0, 3.0, 7.2, 71.2, -5.0, 1.65],
          [-5.0, 60.2, 9.8, -8.5, 65.0, 2.4, -10.4, 67.2, -5.5, 1.45],
          [5.0, 60.2, 9.8, 8.5, 65.0, 2.4, 10.4, 67.2, -5.5, 1.45],
        ];
        for (const [dx0, y0, z0, dx1, y1, z1, dx2, y2, z2, r0] of crestSpecs) {
          rod(
            [
              [0.5 + dx0, y0, z0, r0],
              [0.5 + dx1, y1, z1, r0 * 0.85],
              [0.5 + dx2, y2, z2, Math.max(1.15, r0 * 0.65)],
            ],
            (x, y, z, t) => {
              if (t > 0.72) {
                return { color: t > 0.88 ? pal.runeCore : pal.runeBright, mat: 'emissive_rune' };
              }
              return t > 0.35 ? pal.plumSteel(x, y, z) : pal.plumDark(x, y, z);
            },
            'feather',
          );
        }

        // Heavy fiercely hooked golden eagle beak (`brass`, centered between eyes)
        rod(
          [
            [0.5, 56.6, 16.5, 3.1, 2.8, 2.4],
            [0.5, 55.8, 21.0, 2.35, 2.45, 2.2],
            [0.5, 54.4, 24.8, 1.7, 2.1, 1.85],
            [0.5, 51.4, 26.2, 1.35, 1.7, 1.3],
            [0.5, 49.4, 25.0, 1.05, 1.25, 1.05],
          ],
          (x, y, z, t) => (
            t > 0.76 ? pal.beakHook(x, y, z) : t > 0.35 ? pal.beakAmber(x, y, z) : pal.beakGold(x, y, z)
          ),
          'brass',
        );
        // Sculpted lower mandible tucked cleanly under hook
        rod(
          [
            [0.5, 53.6, 17.0, 2.2, 1.4, 1.6],
            [0.5, 53.4, 21.5, 1.5, 1.15, 1.4],
          ],
          pal.beakAmber,
          'brass',
        );

        // Fierce storm-gold `4x4x2` symmetric `eye_cornea` slit eyes
        placeSymmetricEyePair({
          xInnerEven: 4,
          yEven: 56,
          zEven: 16,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: pal.socketBack,
          socketBackMat: 'feather',
          fierceSlit: true,
          mat: 'eye_cornea',
        });
      });

      // 3-4. Sweeping colossal slate-and-silver eagle wings with glowing cyan primary runes (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -68 : 6;
        const xHi = s < 0 ? -5 : 69;
        part(`wing_${side}`, 'torso', [s < 0 ? -7 : 8, 40, 2], [xLo, 26, -26], [xHi, 76, 12], 'feather', (helpers) => {
          drawRocWing(helpers, s, pal);
        });
      }

      // 5. Grand nine-feather royal banded fan tail with frost-cyan rune tips (2 draws)
      part('tail', 'torso', [1, 20, -13], [-24, 6, -40], [25, 28, -8], 'feather', ({ featherBlade }) => {
        for (let i = -3; i <= 3; i += 1) {
          const spreadX = i * 5.6;
          const archDrop = Math.abs(i) * 1.4;
          featherBlade({
            p0: [0.5 + i * 1.6, 21.0, -12.0],
            pMid: [0.5 + spreadX * 0.55, 16.5 - archDrop * 0.5, -24.0 + Math.abs(i) * 1.2],
            p1: [0.5 + spreadX, 11.5 - archDrop, -34.5 + Math.abs(i) * 2.5],
            chordVec: [1, 0, 0],
            widthRoot: 2.6,
            widthMid: 3.1,
            widthTip: 2.0,
            thick: 1.45,
            mat: 'feather',
            shadeFn: (x, y, z, t) => {
              if (t > 0.84) return { color: pal.runeBright, mat: 'emissive_rune' };
              if (t > 0.68) return pal.plumFrost(x, y, z);
              if (t > 0.44) return pal.plumStormTip(x, y, z);
              return pal.plumSlate(x, y, z);
            },
          });
        }
      });

      // 6-7. Massive scaly golden-ochre taloned legs grounded firmly at y = 0..1 (1 draw each: scale)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 7.6;
        const xLo = s < 0 ? -16 : 0;
        const xHi = s < 0 ? 1 : 17;
        part(`leg_${side}`, 'torso', [Math.round(cx), 18, 3], [xLo, 0, -10], [xHi, 22, 16], 'scale', ({ rod, box }) => {
          // Muscular scaled raptor tarsus extending cleanly from feathered thigh cuff
          rod(
            [
              [cx, 19.0, 2.8, 2.9, 2.9, 2.9],
              [cx, 11.0, 3.0, 2.5, 2.5, 2.6],
              [cx, 2.8, 3.8, 2.7, 2.5, 2.8],
            ],
            (x, y, z) => (Math.floor(y) % 3 === 0 ? pal.legScaleDark(x, y, z) : pal.legScale(x, y, z)),
            'scale',
          );
          // Grounded palm pad at y = 0..1
          box(cx - 2.6, 0, 1.5, cx + 2.6, 2, 6.2, (x, y, z) => (
            y === 0 ? pal.talonHorn : pal.legScaleDark(x, y, z)
          ), 'scale');
          // Three massive splayed forward gripping toes + razor curved claws at y = 0..1
          for (const [dx, tz] of [[-4.8, 11.4], [0, 13.0], [4.8, 11.4]]) {
            rod(
              [
                [cx + dx * 0.25, 1.6, 5.2, 1.6, 1.35, 1.6],
                [cx + dx * 0.72, 1.15, (5.2 + tz) * 0.5, 1.4, 1.2, 1.4],
                [cx + dx, 0.85, tz, 1.15, 1.0, 1.25],
              ],
              (x, y, z, t) => (t > 0.68 || y === 0 ? pal.talonHorn : pal.legScale(x, y, z)),
              'scale',
            );
          }
          // Powerful rear hallux locking backward at y = 0..1
          rod(
            [
              [cx, 1.6, 2.0, 1.6, 1.35, 1.6],
              [cx, 1.15, -3.5, 1.35, 1.15, 1.4],
              [cx, 0.85, -7.2, 1.15, 1.0, 1.2],
            ],
            (x, y, z, t) => (t > 0.65 || y === 0 ? pal.talonHorn : pal.legScale(x, y, z)),
            'scale',
          );
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildSkyApexEntry({
  id: ASSET_ID,
  name: '霜冠雷鹏',
  nameEn: 'Alpine Frostcrown Thunder Roc',
  lore: '盘踞于高山雪峰绝壁的巨型雷霆巨禽。铅灰与银白叠层宽翼舒展蔽空，修长指状飞羽末梢燃动苍青寒雷符纹，额顶五羽雷冠熠熠生辉，鎏金钩喙与巨爪足以撕裂暴雪罡风。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_snowpeak', 'glacier_icefield'],
  tier: 5,
  rarityTier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'colossal_aerial_apex',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -2.244, y: 0, z: -1.071 }),
    max: Object.freeze({ x: 2.244, y: 2.55, z: 1.071 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'frostcrown_thunder_roc_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.1, y: 0, z: -1.15 }),
        max: Object.freeze({ x: 1.1, y: 2.55, z: 0.92 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'sky', 'apex', 'roc', 'eagle', 'thunder', 'winged', BIOME_ID],
  combatStats: {
    level: 12,
    maxHp: 280,
    ac: 17,
    speed: 20.0,
    abilities: { STR: 22, DEX: 18, CON: 19, INT: 10, WIS: 16, CHA: 14 },
    actions: ['thunder_wing_gale', 'frostcrown_dive_talon', 'tempest_shriek'],
    xpReward: 2600,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.34, z: 0.3 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -1.4, y: 0.56, z: -0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 1.4, y: 0.56, z: -0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#1b2433', eyelidHex: '#41536e' },
    mouth: { bone: 'head', lipHex: '#c7861c', backingHex: '#1e222b' },
    overlays: { eyeGlow01: 0.42, eyeGlowHex: '#7de7ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'feather', secondary: 'brass', fixed: 'emissive_rune', climateTags: ['alpine', 'glacial', 'aerial'] },
  buildVisual: buildAlpineFrostcrownThunderRocVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
