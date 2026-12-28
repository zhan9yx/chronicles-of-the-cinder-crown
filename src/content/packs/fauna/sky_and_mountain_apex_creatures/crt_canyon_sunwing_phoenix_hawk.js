/**
 * @file src/content/packs/fauna/sky_and_mountain_apex_creatures/crt_canyon_sunwing_phoenix_hawk.js
 * Canyon Sunwing Phoenix Hawk (`crt_canyon_sunwing_phoenix_hawk`).
 * Biome: `amber_canyon_badlands` (vs = 0.030m).
 *
 * Radiant desert-canyon solar falcon (`winged_drake`, 7 solid bones + root, 13 drawCalls):
 * - Sleek athletic crimson-and-burnished-gold raptor torso (`feather`) with
 *   sunlit chevron breast markings and feathered hip cuffs.
 * - Regally crested head centered on `cx = 0.5` (`pivot[0] = 1`) featuring dark
 *   crimson malar cheek markings, a sweeping triple solar crown crest tipped in
 *   glowing amber-gold `emissive_rune`, hooked burnished-brass falcon beak, and
 *   luminous symmetric `4x4x2` amber `eye_cornea` eyes.
 * - Sharp swept-back falcon scythe wings (`wing_L`, `wing_R`) layered from deep
 *   crimson coverts to burnished gold edges and stepped amber-gold flame-feather
 *   primary tips (`emissive_rune`, zero static fluids).
 * - Dramatic trailing triple stepped flame-feather tail streamers (`tail`) and
 *   slender bronze-scaled talons (`leg_L`, `leg_R`, `scale`) grounded at `y = 0..1`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildSkyApexEntry,
  buildSkyApexRig,
  buildSymmetricEyeSockets,
  hash3,
} from './skyApexRigKit.js';

export const ASSET_ID = 'crt_canyon_sunwing_phoenix_hawk';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.030;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'brass', 'scale', 'emissive_rune', 'eye_luminous']);
const HEAD_PIVOT = Object.freeze([1, 46, 6]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_solar_phoenix_falcon',
  archetype: 'crested_falcon',
  intelligenceTier: 'High',
  dignityTier: 'CanyonSolarApex',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.72,
  moodTint: Object.freeze([1.0, 0.72, 0.14]),
});

export const EYE_SOCKETS = buildSymmetricEyeSockets({
  headPivot: HEAD_PIVOT,
  voxelSize: VS,
  xInnerEven: 4,
  yEven: 50,
  zEven: 14,
  width: 4,
  height: 4,
  depth: 2,
  pupilShape: 'Round',
  irisHex: '#ffaa1c',
  eyelidHex: '#5c1814',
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
  strideHz: 1.72,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.04,
  tailLag: 0.78,
  wingLag: 0.46,
  crestLag: 0.34,
  breathHz: 0.44,
  breath: 0.016,
  curiosity: 0.35,
  windup: 0.3,
  strike: 0.13,
  recovery: 0.36,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'phoenix_crimson_solar',
    look: Object.freeze({ form: 'crimson_solar', biome: BIOME_ID }),
    summaryZh: '赤日炎隼：绯红鎏金羽衣、琥珀金阶梯烈羽长尾、炽金双目与日冕冠羽',
  }),
  Object.freeze({
    id: 'phoenix_canyon_vermilion',
    look: Object.freeze({ form: 'canyon_vermilion', biome: 'red_mesa' }),
    summaryZh: '丹崖阳翎隼：朱砂赤金羽披、曜白金辉长尾羽带、赤铜弯喙与珀光鹰瞳',
  }),
]);

const P_CRIMSON = Object.freeze({
  plumGarnet: paint('feather', 0x5c1414, { variance: 0.045 }),
  plumCrimson: paint('feather', 0x9e211b, { variance: 0.05 }),
  plumVermilion: paint('feather', 0xd64820, { variance: 0.045 }),
  plumGold: paint('feather', 0xe8a82e, { variance: 0.04 }),
  plumCream: paint('feather', 0xf7e0a8, { variance: 0.03 }),
  plumMalar: paint('feather', 0x2e0b0c, { variance: 0.035 }),
  beakGold: paint('metal', 0xf0be4a, { variance: 0.03 }),
  beakBronze: paint('metal', 0xba7520, { variance: 0.035 }),
  beakTip: paint('metal', 0x3b2210, { variance: 0.03 }),
  legScale: paint('ashlar', 0xd1942c, { variance: 0.04 }),
  legScaleDark: paint('ashlar', 0x875414, { variance: 0.04 }),
  talonDark: 0x241812,
  sunCore: 0xfff5c0,
  sunGold: 0xffc633,
  sunAmber: 0xff7b1c,
  sunDeep: 0xd93814,
  eyeIris: 0xffaa1c,
  eyeLight: 0xffe46e,
  eyeDark: 0xb84a0c,
  eyePupil: 0x1c0d09,
  eyeGlint: 0xfffdf0,
  socketBack: 0x2e0c0d,
});

const P_VERMILION = Object.freeze({
  ...P_CRIMSON,
  plumGarnet: paint('feather', 0x6e2414, { variance: 0.045 }),
  plumCrimson: paint('feather', 0xbd401c, { variance: 0.05 }),
  plumVermilion: paint('feather', 0xe8732a, { variance: 0.045 }),
  plumGold: paint('feather', 0xf2c55a, { variance: 0.04 }),
  sunGold: 0xffdd59,
  sunAmber: 0xff9f2b,
  eyeIris: 0xffc629,
});

const PHOENIX_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.44], ry: [-0.66, 0.66], rz: [-0.26, 0.26], bend: 0.8 }),
  wing_L: jointLimits('wing', false, { rx: [-0.56, 0.56], ry: [-0.44, 0.44], rz: [-0.95, 0.72], bend: 0.98 }),
  wing_R: jointLimits('wing', false, { rx: [-0.56, 0.56], ry: [-0.44, 0.44], rz: [-0.72, 0.95], bend: 0.98 }),
  tail: jointLimits('tail', false, { rx: [-0.44, 0.44], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.66 }),
});

function drawPhoenixScytheWing(helpers, s, pal) {
  const { point, rod, featherBlade } = helpers;
  const xOf = (u) => 0.5 + s * u;

  // Sleek high-angle swept falcon wing arm climbing toward pointed solar scythe apex
  rod(
    [
      [xOf(6.0), 36.5, 2.0, 2.8],
      [xOf(14.5), 46.5, 4.5, 2.5],
      [xOf(24.5), 56.5, 3.0, 2.25],
      [xOf(36.0), 63.0, -2.5, 1.85],
      [xOf(46.0), 65.5, -8.5, 1.55],
    ],
    (x, y, z, t) => (t > 0.65 ? pal.plumGold(x, y, z) : t > 0.28 ? pal.plumVermilion(x, y, z) : pal.plumCrimson(x, y, z)),
    'feather',
  );

  // Tapered crimson-vermilion-gold inner wing covert membrane (2-3 vox thick)
  for (let u = 6; u <= 42; u += 1) {
    const ut = (u - 6) / 36;
    const yLead = 36.5 + Math.sin(Math.min(1, ut * 0.92) * Math.PI * 0.54) * 28.0;
    const zLead = 2.0 + Math.sin(ut * Math.PI) * 3.2 - ut * 9.5;
    const chord = 17.5 * (1 - ut * 0.42) + Math.sin(ut * Math.PI) * 4.5;
    const steps = Math.ceil(chord);
    for (let dz = 0; dz <= steps; dz += 1) {
      const vt = dz / Math.max(1, steps);
      const z = zLead - dz;
      const y = yLead + Math.sin(vt * Math.PI) * 1.4 - vt * (11.0 + ut * 5.0);
      const wave = Math.sin(u * 0.8 + Math.floor(vt * 3.5) * 1.3);
      const col = vt < 0.25
        ? (wave > 0.1 ? pal.plumGold(u, y, z) : pal.plumVermilion(u, y, z))
        : vt < 0.62
          ? (wave > 0.2 ? pal.plumVermilion(u, y, z) : pal.plumCrimson(u, y, z))
          : pal.plumGarnet(u, y, z);
      for (let dy = -2; dy <= 1; dy += 1) {
        point(xOf(u), y + dy, z, dy === -2 ? pal.plumGarnet(u, y + dy, z) : col, 'feather');
      }
    }
  }

  // 6 dramatic pointed solar scythe primaries tipped with stepped incandescent amber-gold runes
  const scythes = [
    [37.0, 62.5, -3.5, 48.0, 67.5, -7.5, 57.5, 70.5, -13.0, 2.5, 1.35],
    [35.0, 59.0, -5.8, 45.5, 62.0, -10.5, 54.0, 62.8, -17.0, 2.6, 1.4],
    [31.5, 54.5, -8.2, 41.5, 56.0, -13.8, 49.0, 55.2, -20.5, 2.7, 1.45],
    [27.5, 49.8, -10.0, 36.5, 49.5, -16.0, 42.8, 47.0, -22.5, 2.7, 1.45],
    [22.5, 44.5, -11.0, 30.0, 42.5, -17.5, 35.0, 38.5, -23.0, 2.75, 1.5],
    [16.5, 39.2, -10.8, 22.5, 35.8, -16.8, 26.5, 31.0, -21.5, 2.8, 1.55],
  ];
  for (let i = 0; i < scythes.length; i += 1) {
    const [u0, y0, z0, um, ym, zm, u1, y1, z1, wMid, wTip] = scythes[i];
    featherBlade({
      p0: [xOf(u0), y0, z0],
      pMid: [xOf(um), ym, zm],
      p1: [xOf(u1), y1, z1],
      chordVec: [0.25 * s, 0.35, -1],
      widthRoot: 2.3,
      widthMid: wMid,
      widthTip: wTip,
      thick: 1.4,
      mat: 'feather',
      shadeFn: (x, y, z, t, wt) => {
        if (t > 0.62) {
          return {
            color: t > 0.86 ? pal.sunCore : t > 0.72 ? pal.sunGold : pal.sunAmber,
            mat: 'emissive_rune',
          };
        }
        if (Math.abs(wt) > 0.55) return pal.plumGold(x, y, z);
        return i % 2 === 0 ? pal.plumVermilion(x, y, z) : pal.plumCrimson(x, y, z);
      },
    });
  }

  // 2 inner warm secondary coverts bridging wing root smoothly into flank
  for (let j = 0; j < 2; j += 1) {
    const u0 = 8.5 + j * 4.2;
    featherBlade({
      p0: [xOf(u0), 34.5 + j * 1.6, -5.0],
      pMid: [xOf(u0 + 2.0), 29.8 + j * 1.4, -10.5],
      p1: [xOf(u0 + 3.8), 25.0 + j * 1.4, -15.5],
      chordVec: [s, 0.12, 0],
      widthRoot: 2.4,
      widthMid: 2.7,
      widthTip: 1.8,
      thick: 1.4,
      mat: 'feather',
      shadeFn: (x, y, z, t) => (
        t > 0.72 ? pal.plumGold(x, y, z) : t > 0.35 ? pal.plumCrimson(x, y, z) : pal.plumGarnet(x, y, z)
      ),
    });
  }
}

function attachPhoenixMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlight = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isFlap = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isMove = clip === 'walk' || clip === 'run';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 6.2 : 3.4;
    const breath = Math.sin(t * 2.1);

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
          p.y = b.y + VS * 2.5 * Math.sin(t * 6.8 - 0.5);
          r.x = -0.16;
        } else if (clip === 'fly_glide') {
          p.y = b.y + VS * 1.1 * Math.sin(t * 2.0);
          r.x = 0.08;
        } else if (isMove) {
          p.y = b.y + VS * 0.7 * Math.abs(Math.sin(t * freq * 2));
          r.x = clip === 'run' ? 0.12 : 0.04;
        } else if (isSleep) {
          p.y = b.y - VS * 3.0;
          r.x = 0.16;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.x = -0.62 * e;
          p.y = b.y - VS * 10 * e;
        } else {
          r.x = 0.02 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.54 + 0.10 * Math.sin(t * 3.2);
          r.x = 0.36 + 0.12 * Math.sin(t * 7.8);
          r.z = -0.14;
        } else if (clip === 'roar' || clip === 'special') {
          r.x = -0.26 + 0.08 * Math.sin(actionT * 6.2);
          r.y = 0.14 * Math.sin(actionT * 3.2);
        } else if (clip === 'attack') {
          r.x = 0.28 * Math.sin(actionT * 5.8);
        } else if (isSleep) {
          r.x = 0.34;
          r.y = 0.42;
        } else {
          r.y = 0.22 * Math.sin(t * 1.15);
          r.x = -0.02 * breath;
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.2);
          if (name === 'wing_L') {
            r.z = 0.56 + 0.14 * groom;
            r.x = 0.14;
            r.y = -0.18;
          } else {
            r.z = -0.18 - 0.05 * breath;
          }
        } else {
          const wave = isFlap
            ? Math.sin(t * 6.8) * 0.54
            : clip === 'fly_glide'
              ? Math.sin(t * 2.0) * 0.08
              : clip === 'roar' || clip === 'special'
                ? Math.sin(actionT * 5.2) * 0.24
                : isMove
                  ? Math.sin(t * freq) * 0.14
                  : Math.sin(t * 1.9) * 0.05;
          const spread = isSleep ? -0.36 : isFlight ? 0.16 : clip === 'special' ? 0.2 : 0.04;
          r.z = -side * (spread + wave);
          r.x = isFlap ? 0.12 * Math.cos(t * 6.8) : 0;
        }
      } else if (name === 'tail') {
        r.x = isFlap ? 0.18 * Math.sin(t * 6.8 - 0.8) : 0.08 * Math.sin(t * 2.1 - 0.6);
        r.y = 0.16 * Math.sin(t * 1.4 - 0.5);
      } else if (name === 'leg_L' || name === 'leg_R') {
        if (isFlight) r.x = 0.44;
        else if (isMove) {
          const phase = name === 'leg_L' ? 0 : Math.PI;
          r.x = (clip === 'run' ? 0.38 : 0.24) * Math.sin(t * freq + phase);
        } else if (isSleep) {
          r.x = 0.22;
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

export function buildCanyonSunwingPhoenixHawkVisual(ctx = {}) {
  const form = ctx.look?.form || 'crimson_solar';
  const pal = form === 'canyon_vermilion' ? P_VERMILION : P_CRIMSON;

  return buildSkyApexRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: PHOENIX_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachPhoenixMotion,
    sculpt(part) {
      // 1. Sleek athletic crimson-and-gold solar falcon body + feathered hip cuffs (1 draw: feather)
      part('torso', 'root', [1, 29, 0], [-14, 12, -20], [15, 50, 18], 'feather', ({ ellipsoid, rod }) => {
        for (let i = 0; i <= 24; i += 1) {
          const t = i / 24;
          const cy = 18.0 + t * 28.0;
          const cz = -10.5 + t * 18.0;
          const rx = 6.2 + Math.sin(t * Math.PI) * 3.8 - (t > 0.7 ? (t - 0.7) * 5.0 : 0);
          const ry = 5.8 + Math.sin(t * Math.PI) * 3.0;
          const rz = 6.5 + Math.sin(t * Math.PI) * 3.6 - (t > 0.7 ? (t - 0.7) * 4.5 : 0);
          ellipsoid(0.5, cy, cz, rx, ry, rz, (x, y, z, nx, ny, nz) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, z);
            const chev = Math.sin(y * 0.75 + Math.abs(mx - 0.5) * 0.5);
            if (nz > 0.14 && t > 0.22 && t < 0.88) {
              return chev > 0.18 ? pal.plumCream(mx, y, z) : pal.plumGold(mx, y, z);
            }
            if (t >= 0.72 && ny > -0.1) return pal.plumGold(mx, y, z);
            if (ny > 0.4 || nz < -0.35) {
              return chev > 0.28 ? pal.plumVermilion(mx, y, z) : n > 0.45 ? pal.plumCrimson(mx, y, z) : pal.plumGarnet(mx, y, z);
            }
            return pal.plumVermilion(mx, y, z);
          }, 'feather');
        }
        // Sunlit feathered ruff collar at throat
        ellipsoid(0.5, 42.8, 7.6, 8.2, 4.4, 6.6, (x, y, z, nx, ny) => (
          Math.sin(Math.atan2(ny, nx) * 7.0) > 0.15 ? pal.plumGold(x, y, z) : pal.plumVermilion(x, y, z)
        ), 'feather');
        // Slender athletic feathered thigh cuffs overlapping leg hips
        for (const s of [-1, 1]) {
          const tx = 0.5 + s * 5.8;
          rod(
            [
              [tx, 23.0, 1.0, 3.8],
              [tx, 18.0, 1.8, 3.2],
              [tx, 14.0, 2.2, 2.7],
            ],
            (x, y, z) => (y <= 16.0 ? pal.plumGarnet(x, y, z) : z >= 3.2 ? pal.plumGold(x, y, z) : pal.plumCrimson(x, y, z)),
            'feather',
          );
        }
      });

      // 2. Regal crested solar falcon head, malar marks, glowing crest & amber eyes (4 draws)
      part('head', 'torso', [1, 46, 6], [-12, 42, -16], [13, 72, 28], 'feather', ({ ellipsoid, rod, placeSymmetricEyePair }) => {
        rod(
          [
            [0.5, 43.0, 6.2, 5.8, 5.2, 5.6],
            [0.5, 48.2, 8.4, 5.5, 5.2, 5.6],
          ],
          (x, y, z) => (z >= 10.5 ? pal.plumGold(x, y, z) : pal.plumCrimson(x, y, z)),
          'feather',
        );
        ellipsoid(0.5, 51.8, 10.6, 6.8, 5.6, 6.4, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          const n = hash3(mx, y, z);
          if (ny > 0.35 && z < 13.5) return pal.plumGarnet(mx, y, z);
          if (Math.abs(mx - 0.5) >= 4.0 && y >= 47.0 && y <= 50.5 && z >= 11.5) return pal.plumMalar(mx, y, z);
          if (z >= 12.2 && ny > -0.25) return pal.plumGold(mx, y, z);
          return n > 0.45 ? pal.plumVermilion(mx, y, z) : pal.plumCrimson(mx, y, z);
        }, 'feather');

        // Fierce swept falcon V-brow tucked behind front eye plane
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.2, 54.4, 13.6, 1.15],
              [0.5 + s * 5.6, 55.4, 13.1, 1.2],
              [0.5 + s * 7.2, 55.0, 11.4, 1.15],
            ],
            pal.plumMalar,
            'feather',
          );
        }

        // Tall sweeping triple solar crown crest with stepped glowing amber-gold tips
        const crown = [
          [0.0, 56.8, 9.6, 0.0, 64.5, 1.2, 0.0, 69.5, -10.5, 1.7],
          [-2.8, 56.0, 9.0, -5.8, 62.5, 1.0, -8.5, 65.5, -9.8, 1.45],
          [2.8, 56.0, 9.0, 5.8, 62.5, 1.0, 8.5, 65.5, -9.8, 1.45],
        ];
        for (const [dx0, y0, z0, dx1, y1, z1, dx2, y2, z2, r0] of crown) {
          rod(
            [
              [0.5 + dx0, y0, z0, r0],
              [0.5 + dx1, y1, z1, r0 * 0.85],
              [0.5 + dx2, y2, z2, Math.max(1.15, r0 * 0.7)],
            ],
            (x, y, z, t) => {
              if (t > 0.56) {
                return { color: t > 0.84 ? pal.sunCore : t > 0.68 ? pal.sunGold : pal.sunAmber, mat: 'emissive_rune' };
              }
              return t > 0.25 ? pal.plumGold(x, y, z) : pal.plumCrimson(x, y, z);
            },
            'feather',
          );
        }

        // Sleek hooked burnished-brass falcon beak
        rod(
          [
            [0.5, 51.0, 14.8, 2.5, 2.2, 2.0],
            [0.5, 50.2, 18.8, 1.9, 1.9, 1.85],
            [0.5, 48.8, 22.4, 1.35, 1.65, 1.5],
            [0.5, 46.2, 23.4, 1.05, 1.3, 1.1],
          ],
          (x, y, z, t) => (t > 0.76 ? pal.beakTip(x, y, z) : t > 0.35 ? pal.beakBronze(x, y, z) : pal.beakGold(x, y, z)),
          'brass',
        );

        // Luminous symmetric `4x4x2` amber `eye_cornea` eyes
        placeSymmetricEyePair({
          xInnerEven: 4,
          yEven: 50,
          zEven: 14,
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
          mat: 'eye_luminous',
        });
      });

      // 3-4. Sharp swept-back falcon scythe wings with amber-gold flame tips (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -62 : 4;
        const xHi = s < 0 ? -3 : 63;
        part(`wing_${side}`, 'torso', [s < 0 ? -5 : 6, 36, 2], [xLo, 26, -28], [xHi, 76, 12], 'feather', (helpers) => {
          drawPhoenixScytheWing(helpers, s, pal);
        });
      }

      // 5. Trailing stepped amber-gold flame-feather tail streamers (`emissive_rune`, NO static fluids!)
      part('tail', 'torso', [1, 18, -11], [-22, 6, -54], [23, 30, -6], 'feather', ({ featherBlade, rod }) => {
        // Structured crimson-and-gold base fan
        for (let i = -2; i <= 2; i += 1) {
          const sx = i * 4.2;
          featherBlade({
            p0: [0.5 + i * 1.2, 18.5, -10.5],
            pMid: [0.5 + sx * 0.6, 15.8, -19.5],
            p1: [0.5 + sx, 13.0, -27.5],
            chordVec: [1, 0, 0],
            widthRoot: 2.0,
            widthMid: 2.4,
            widthTip: 1.5,
            thick: 1.35,
            mat: 'feather',
            shadeFn: (x, y, z, t) => (
              t > 0.72 ? { color: pal.sunGold, mat: 'emissive_rune' } : t > 0.4 ? pal.plumVermilion(x, y, z) : pal.plumCrimson(x, y, z)
            ),
          });
        }
        // Signature triple trailing stepped flame-feather streamers (`emissive_rune` tips)
        const streamers = [
          [[0.5, 18.0, -11.5, 2.2], [0.5, 15.5, -24.0, 2.0], [0.5, 19.5, -36.5, 1.85], [0.5, 24.5, -49.5, 1.6]],
          [[-3.0, 17.6, -11.5, 1.85], [-8.5, 13.5, -22.5, 1.75], [-14.0, 15.5, -33.5, 1.6], [-18.5, 18.5, -44.0, 1.35]],
          [[4.0, 17.6, -11.5, 1.85], [9.5, 13.5, -22.5, 1.75], [15.0, 15.5, -33.5, 1.6], [19.5, 18.5, -44.0, 1.35]],
        ];
        for (const nodes of streamers) {
          rod(
            nodes,
            (x, y, z, t) => {
              const stepBand = Math.floor(t * 7);
              if (t > 0.44) {
                return {
                  color: t > 0.8 ? pal.sunCore : stepBand % 2 === 0 ? pal.sunGold : pal.sunAmber,
                  mat: 'emissive_rune',
                };
              }
              return t > 0.22 ? pal.plumGold(x, y, z) : pal.plumVermilion(x, y, z);
            },
            'feather',
          );
          // Stepped ornamental flame diamond vane near tail tip
          const tip = nodes[nodes.length - 1];
          const prev = nodes[nodes.length - 2];
          featherBlade({
            p0: [prev[0], prev[1], prev[2]],
            pMid: [(prev[0] + tip[0]) * 0.5, (prev[1] + tip[1]) * 0.5 + 1.0, (prev[2] + tip[2]) * 0.5],
            p1: [tip[0], tip[1], tip[2]],
            chordVec: [1, 0.25, 0],
            widthRoot: 1.4,
            widthMid: 2.8,
            widthTip: 1.2,
            thick: 1.25,
            mat: 'emissive_rune',
            shadeFn: (_x, _y, _z, t, wt) => (
              t > 0.72 || Math.abs(wt) < 0.35 ? pal.sunCore : t > 0.35 ? pal.sunGold : pal.sunDeep
            ),
          });
        }
      });

      // 6-7. Slender athletic golden-bronze talons grounded solidly at y = 0..1 (1 draw each: scale)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 5.8;
        const xLo = s < 0 ? -12 : 0;
        const xHi = s < 0 ? 1 : 13;
        part(`leg_${side}`, 'torso', [Math.round(cx), 16, 2], [xLo, 0, -8], [xHi, 20, 14], 'scale', ({ rod, box }) => {
          rod(
            [
              [cx, 17.0, 1.8, 2.35],
              [cx, 10.6, 0.6, 2.05],
              [cx, 5.2, 2.2, 1.95],
              [cx, 2.2, 3.0, 2.2],
            ],
            (x, y, z) => (Math.floor(y) % 3 === 0 ? pal.legScaleDark(x, y, z) : pal.legScale(x, y, z)),
            'scale',
          );
          box(cx - 2.0, 0, 1.0, cx + 2.0, 2, 5.2, (x, y, z) => (
            y === 0 ? pal.talonDark : pal.legScaleDark(x, y, z)
          ), 'scale');
          for (const [dx, tz] of [[-3.8, 9.8], [0, 11.2], [3.8, 9.8]]) {
            rod(
              [
                [cx + dx * 0.25, 1.5, 4.4, 1.35, 1.2, 1.4],
                [cx + dx * 0.72, 1.1, (4.4 + tz) * 0.5, 1.2, 1.05, 1.25],
                [cx + dx, 0.85, tz, 1.0, 0.95, 1.1],
              ],
              (x, y, z, t) => (t > 0.65 || y === 0 ? pal.talonDark : pal.legScale(x, y, z)),
              'scale',
            );
          }
          rod(
            [
              [cx, 1.5, 1.5, 1.35, 1.2, 1.4],
              [cx, 1.0, -4.8, 1.1, 1.0, 1.15],
            ],
            (x, y, z, t) => (t > 0.6 || y === 0 ? pal.talonDark : pal.legScale(x, y, z)),
            'scale',
          );
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildSkyApexEntry({
  id: ASSET_ID,
  name: '赤日炎隼',
  nameEn: 'Canyon Sunwing Phoenix Hawk',
  lore: '翱翔于琥珀赤岩峡谷上空的日冕猛禽。绯红与鎏金羽毛流光溢彩，锐利弯折的镰形双翼末梢缀满琥珀炽光符纹，三条阶梯状烈羽尾带迎风舒曳，如灼日流星掠过赤壁。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  tier: 4,
  rarityTier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'large_solar_raptor',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.77, y: 0, z: -1.125 }),
    max: Object.freeze({ x: 1.77, y: 2.16, z: 1.125 }),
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
      tag: 'sunwing_phoenix_hawk_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.95, y: 0, z: -1.35 }),
        max: Object.freeze({ x: 0.95, y: 2.16, z: 0.76 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'sky', 'apex', 'phoenix', 'hawk', 'falcon', 'solar', 'winged', BIOME_ID],
  combatStats: {
    level: 10,
    maxHp: 215,
    ac: 18,
    speed: 22.0,
    abilities: { STR: 18, DEX: 22, CON: 16, INT: 11, WIS: 16, CHA: 16 },
    actions: ['sunwing_lance_dive', 'solar_plume_sweep', 'canyon_flare_cry'],
    xpReward: 1950,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.28, z: 0.28 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -1.1, y: 0.48, z: -0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 1.1, y: 0.48, z: -0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail_streamer', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.16, z: -1.1 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#2e0b0c', eyelidHex: '#9e211b' },
    mouth: { bone: 'head', lipHex: '#ba7520', backingHex: '#241812' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#ffc633' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'feather', secondary: 'brass', fixed: 'emissive_rune', climateTags: ['arid', 'canyon', 'solar', 'aerial'] },
  buildVisual: buildCanyonSunwingPhoenixHawkVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
