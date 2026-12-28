/**
 * @file src/content/packs/fauna/sky_and_mountain_apex_creatures/crt_coastal_galewing_albatross_drake.js
 * Coastal Galewing Albatross Drake (`crt_coastal_galewing_albatross_drake`).
 * Biome: `coastal_saltmarsh_harbor` (vs = 0.032m).
 *
 * Sleek sea-cliff coastal sky-drake (`winged_drake`, 7 solid bones + root, 12 drawCalls):
 * - Aerodynamic scaled sea-teal drake torso (`torso`, `scale`) with pale
 *   seafoam-ivory belly plates, low dorsal gale-fin ridge, and scaled thigh
 *   cuffs overlapping the leg hips.
 * - Sinuous S-curved slender sea-teal neck rising to a refined horned coastal
 *   drake head (`head`, `scale`, `glaze`, `emissive_rune`) centered on
 *   `cx = 0.5` (`pivot[0] = 1`), featuring swept ivory `glaze` horns, flared
 *   snout crest, and glowing symmetric `4x4x2` seafoam-jade `emissive_rune` eyes.
 * - Ultra-sleek high-aspect-ratio soaring albatross wings (`wing_L`, `wing_R`)
 *   combining sea-teal `scale` leading spars with crisp ivory-and-slate gull
 *   feathered coverts and dark storm-charcoal swept wingtips (`feather`).
 * - Long sinuous scaled tail terminating in twin ivory-and-slate feathered
 *   aerodynamic rudder tail-vanes (`tail`), perched on webbed sea-teal talons
 *   (`leg_L`, `leg_R`, `scale`) grounded cleanly at `y = 0..1`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildSkyApexEntry,
  buildSkyApexRig,
  buildSymmetricEyeSockets,
  hash3,
} from './skyApexRigKit.js';

export const ASSET_ID = 'crt_coastal_galewing_albatross_drake';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'scale', 'glaze', 'emissive_rune', 'eye_luminous']);
const HEAD_PIVOT = Object.freeze([1, 44, 9]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'pelagic_albatross_drake',
  archetype: 'coastal_sky_drake',
  intelligenceTier: 'High',
  dignityTier: 'CoastalCliffApex',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.82,
  moodTint: Object.freeze([0.28, 0.96, 0.78]),
});

export const EYE_SOCKETS = buildSymmetricEyeSockets({
  headPivot: HEAD_PIVOT,
  voxelSize: VS,
  xInnerEven: 4,
  yEven: 50,
  zEven: 18,
  width: 4,
  height: 4,
  depth: 2,
  pupilShape: 'Slit',
  irisHex: '#3ef0bf',
  eyelidHex: '#194d5c',
  nocturnal: true,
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
  strideHz: 1.48,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.04,
  tailLag: 0.76,
  wingLag: 0.56,
  crestLag: 0.28,
  breathHz: 0.42,
  breath: 0.014,
  curiosity: 0.34,
  windup: 0.34,
  strike: 0.15,
  recovery: 0.4,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'galewing_sea_teal_ivory',
    look: Object.freeze({ form: 'sea_teal_ivory', biome: BIOME_ID }),
    summaryZh: '朔风信天海龙：象牙青灰鸥羽长翼、海青鳞颈、白瓷双角与碧浪辉瞳',
  }),
  Object.freeze({
    id: 'galewing_storm_cerulean',
    look: Object.freeze({ form: 'storm_cerulean', biome: 'coastal_cliffs' }),
    summaryZh: '怒潮苍翼海龙：银灰墨尖滑翔翼、深海蔚蓝细鳞、珍珠龙角与冰薄荷眸',
  }),
]);

const P_TEAL = Object.freeze({
  scaleDeep: paint('ashlar', 0x164452, { variance: 0.045 }),
  scaleTeal: paint('ashlar', 0x246b78, { variance: 0.05 }),
  scaleAqua: paint('ashlar', 0x42999e, { variance: 0.045 }),
  bellyFoam: paint('ashlar', 0xcfe8e4, { variance: 0.035 }),
  bellyShade: paint('ashlar', 0x89bdb8, { variance: 0.04 }),
  clawDark: 0x1c2b33,
  featherIvory: paint('feather', 0xf0f4f7, { variance: 0.025 }),
  featherPearl: paint('feather', 0xcdd8e3, { variance: 0.035 }),
  featherSlate: paint('feather', 0x62778f, { variance: 0.045 }),
  featherTip: paint('feather', 0x243140, { variance: 0.04 }),
  hornIvory: paint('glaze', 0xf0ece0, { variance: 0.02 }),
  hornTip: paint('glaze', 0x6d7d8a, { variance: 0.03 }),
  eyeIris: 0x3ef0bf,
  eyeLight: 0xa6ffe6,
  eyeDark: 0x148a7a,
  eyePupil: 0x0d2129,
  eyeGlint: 0xf7fffc,
  socketBack: 0x143845,
});

const P_CERULEAN = Object.freeze({
  ...P_TEAL,
  scaleDeep: paint('ashlar', 0x192e54, { variance: 0.045 }),
  scaleTeal: paint('ashlar', 0x294d85, { variance: 0.05 }),
  scaleAqua: paint('ashlar', 0x4f80bf, { variance: 0.045 }),
  bellyFoam: paint('ashlar', 0xd8e6f5, { variance: 0.035 }),
  featherSlate: paint('feather', 0x4e607a, { variance: 0.045 }),
  featherTip: paint('feather', 0x1a2230, { variance: 0.04 }),
  eyeIris: 0x5ce6e6,
});

const DRAKE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.44], ry: [-0.64, 0.64], rz: [-0.26, 0.26], bend: 0.78 }),
  wing_L: jointLimits('wing', false, { rx: [-0.54, 0.54], ry: [-0.44, 0.44], rz: [-0.92, 0.7], bend: 0.96 }),
  wing_R: jointLimits('wing', false, { rx: [-0.54, 0.54], ry: [-0.44, 0.44], rz: [-0.7, 0.92], bend: 0.96 }),
  tail: jointLimits('tail', false, { rx: [-0.42, 0.42], ry: [-0.54, 0.54], rz: [-0.22, 0.22], bend: 0.68 }),
});

function drawAlbatrossDrakeWing(helpers, s, pal) {
  const { point, rod, featherBlade } = helpers;
  const xOf = (u) => 0.5 + s * u;

  // Slender soaring albatross gull-arch wing spar armored in sea-teal scales
  rod(
    [
      [xOf(6.0), 34.0, 4.0, 2.5],
      [xOf(18.0), 43.0, 5.8, 2.2],
      [xOf(32.0), 49.5, 4.0, 1.9],
      [xOf(48.0), 50.2, -1.5, 1.65],
      [xOf(63.0), 47.0, -7.8, 1.35],
    ],
    (x, y, z, t) => (t > 0.7 ? pal.scaleDeep(x, y, z) : t > 0.3 ? pal.scaleAqua(x, y, z) : pal.scaleTeal(x, y, z)),
    'scale',
  );
  // Subtle coastal thumb claw hook at soaring wrist bend
  rod(
    [
      [xOf(31.5), 50.0, 4.4, 1.5],
      [xOf(32.5), 53.6, 6.2, 1.2],
    ],
    pal.scaleDeep,
    'scale',
  );

  // Sleek narrow high-aspect-ratio gull-feathered wing deck (ivory leading/underside, slate coverts, charcoal tips)
  for (let u = 6; u <= 63; u += 1) {
    const ut = (u - 6) / 57;
    const yLead = 34.0 + Math.sin(Math.min(1, ut * 1.1) * Math.PI * 0.78) * 16.5 - Math.max(0, ut - 0.55) * 8.0;
    const zLead = 4.0 + Math.sin(ut * Math.PI) * 2.5 - ut * 11.5;
    const chord = 15.0 * (1 - ut * 0.62) + Math.sin(ut * Math.PI) * 3.0;
    const steps = Math.ceil(chord);
    for (let dz = 0; dz <= steps; dz += 1) {
      const vt = dz / Math.max(1, steps);
      const z = zLead - dz;
      const y = yLead + Math.sin(vt * Math.PI) * 1.2 - vt * 4.5;
      const col = ut > 0.76
        ? pal.featherTip(u, y, z)
        : vt < 0.28
          ? pal.featherIvory(u, y, z)
          : vt < 0.66
            ? pal.featherSlate(u, y, z)
            : pal.featherPearl(u, y, z);
      for (let dy = -1; dy <= 1; dy += 1) {
        const shadeCol = dy === -1 && ut <= 0.76 ? pal.featherIvory(u, y + dy, z) : col;
        point(xOf(u), y + dy, z, shadeCol, 'feather');
      }
    }
  }

  // Sweeping crisp notched soaring primary wingtip blades fanning gently off outer wrist
  const tips = [
    [52.0, 48.2, -6.2, 62.0, 46.8, -10.2, 70.0, 44.8, -14.5, 2.0, 1.15],
    [45.0, 47.0, -8.5, 54.5, 45.2, -13.6, 62.5, 42.8, -18.8, 2.1, 1.2],
    [36.0, 45.8, -9.8, 43.5, 43.8, -15.5, 49.5, 41.2, -20.8, 2.2, 1.25],
    [25.0, 43.0, -9.8, 30.8, 40.5, -16.0, 35.0, 37.8, -21.5, 2.3, 1.3],
  ];
  for (const [u0, y0, z0, um, ym, zm, u1, y1, z1, wMid, wTip] of tips) {
    featherBlade({
      p0: [xOf(u0), y0, z0],
      pMid: [xOf(um), ym, zm],
      p1: [xOf(u1), y1, z1],
      chordVec: [0.15 * s, 0.25, -1],
      widthRoot: 2.1,
      widthMid: wMid,
      widthTip: wTip,
      thick: 1.25,
      mat: 'feather',
      shadeFn: (x, y, z, t) => (t > 0.56 ? pal.featherTip(x, y, z) : t > 0.26 ? pal.featherSlate(x, y, z) : pal.featherIvory(x, y, z)),
    });
  }
}

function attachDrakeMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlight = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isFlap = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust';
    const isMove = clip === 'walk' || clip === 'run';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 5.8 : 3.0;
    const breath = Math.sin(t * 1.8);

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
          p.y = b.y + VS * 2.2 * Math.sin(t * 5.8 - 0.5);
          r.x = -0.14;
        } else if (clip === 'fly_glide') {
          p.y = b.y + VS * 1.0 * Math.sin(t * 1.6);
          r.x = 0.06;
        } else if (isMove) {
          p.y = b.y + VS * 0.65 * Math.abs(Math.sin(t * freq * 2));
          r.x = clip === 'run' ? 0.1 : 0.03;
        } else if (isSleep) {
          p.y = b.y - VS * 3.0;
          r.x = 0.15;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.x = -0.6 * e;
          p.y = b.y - VS * 11 * e;
        } else {
          r.x = 0.018 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.54 + 0.10 * Math.sin(t * 3.0);
          r.x = 0.36 + 0.12 * Math.sin(t * 7.4);
          r.z = -0.14;
        } else if (clip === 'roar' || clip === 'special') {
          r.x = -0.24 + 0.08 * Math.sin(actionT * 5.6);
          r.y = 0.16 * Math.sin(actionT * 3.0);
        } else if (clip === 'attack') {
          r.x = 0.28 * Math.sin(actionT * 5.2);
        } else if (isSleep) {
          r.x = 0.34;
          r.y = 0.38;
        } else {
          r.y = 0.2 * Math.sin(t * 1.05);
          r.x = -0.02 * breath;
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.0);
          if (name === 'wing_L') {
            r.z = 0.56 + 0.14 * groom;
            r.x = 0.14;
            r.y = -0.18;
          } else {
            r.z = -0.18 - 0.05 * breath;
          }
        } else {
          const wave = isFlap
            ? Math.sin(t * 5.8) * 0.52
            : clip === 'fly_glide'
              ? Math.sin(t * 1.6) * 0.08
              : clip === 'roar' || clip === 'special'
                ? Math.sin(actionT * 4.5) * 0.22
                : isMove
                  ? Math.sin(t * freq) * 0.12
                  : Math.sin(t * 1.6) * 0.05;
          const spread = isSleep ? -0.35 : isFlight ? 0.12 : 0.03;
          r.z = -side * (spread + wave);
        }
      } else if (name === 'tail') {
        r.x = isFlap ? 0.14 * Math.sin(t * 5.8 - 0.7) : 0.06 * Math.sin(t * 1.8 - 0.6);
        r.y = 0.18 * Math.sin(t * 1.35 - 0.4);
      } else if (name === 'leg_L' || name === 'leg_R') {
        if (isFlight) r.x = 0.44;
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

export function buildCoastalGalewingAlbatrossDrakeVisual(ctx = {}) {
  const form = ctx.look?.form || 'sea_teal_ivory';
  const pal = form === 'storm_cerulean' ? P_CERULEAN : P_TEAL;

  return buildSkyApexRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: DRAKE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachDrakeMotion,
    sculpt(part) {
      // 1. Sleek aerodynamic sea-teal drake torso + pale seafoam belly plates (1 draw: scale)
      part('torso', 'root', [1, 28, 0], [-12, 12, -22], [13, 46, 20], 'scale', ({ ellipsoid, rod }) => {
        for (let i = 0; i <= 26; i += 1) {
          const t = i / 26;
          const cy = 19.0 + t * 23.0;
          const cz = -13.0 + t * 23.0;
          const rx = 5.4 + Math.sin(t * Math.PI) * 3.2;
          const ry = 5.0 + Math.sin(t * Math.PI) * 2.8;
          const rz = 6.2 + Math.sin(t * Math.PI) * 3.0;
          ellipsoid(0.5, cy, cz, rx, ry, rz, (x, y, z, _nx, ny, nz) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, z);
            const plate = Math.floor(i) % 2 === 0;
            if (nz > 0.2 || ny < -0.35) {
              return plate ? pal.bellyFoam(mx, y, z) : pal.bellyShade(mx, y, z);
            }
            if (ny > 0.5) return pal.scaleDeep(mx, y, z);
            return n > 0.48 ? pal.scaleAqua(mx, y, z) : pal.scaleTeal(mx, y, z);
          }, 'scale');
        }
        // Subtle aerodynamic dorsal keel crest running along spine
        for (let k = 0; k < 5; k += 1) {
          const t = 0.2 + k * 0.14;
          const cy = 22.5 + t * 21.0;
          const cz = -11.0 + t * 20.0;
          rod(
            [
              [0.5, cy + 2.0, cz, 1.4],
              [0.5, cy + 5.8, cz - 2.6, 1.15],
            ],
            (_x, _y, _z, st) => (st > 0.55 ? pal.bellyFoam : pal.scaleDeep),
            'scale',
          );
        }
        // Scaled thigh cuffs overlapping leg hips
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 5.2, 22.5, 1.0, 3.6],
              [0.5 + s * 5.6, 15.5, 1.8, 2.8],
            ],
            (x, y, z) => (y <= 17 ? pal.scaleDeep(x, y, z) : pal.scaleTeal(x, y, z)),
            'scale',
          );
        }
      });

      // 2. Sinuous slender sea-teal neck, horned drake snout & glowing seafoam-jade eyes (3 draws)
      part('head', 'torso', [1, 44, 9], [-12, 38, -8], [13, 66, 36], 'scale', ({ ellipsoid, rod, placeSymmetricEyePair }) => {
        // Elegant S-curved slender coastal sea-drake neck
        rod(
          [
            [0.5, 39.5, 7.2, 4.8, 4.4, 4.6],
            [0.5, 45.5, 10.5, 3.9, 3.8, 4.0],
            [0.5, 51.0, 12.2, 3.8, 3.8, 4.0],
          ],
          (x, y, z) => (z >= 12.5 ? pal.bellyFoam(x, y, z) : pal.scaleTeal(x, y, z)),
          'scale',
        );
        // Sculpted cheek-flared drake skull supporting forward-angled bright eyes
        ellipsoid(0.5, 52.8, 14.8, 7.4, 4.8, 5.4, (x, y, z, _nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          if (ny > 0.36) return pal.scaleDeep(mx, y, z);
          if (ny < -0.35) return pal.bellyFoam(mx, y, z);
          return pal.scaleAqua(mx, y, z);
        }, 'scale');
        // Elongated refined coastal sky-drake snout with sleek diagonal nasal bridge
        rod(
          [
            [0.5, 53.2, 16.5, 3.8, 2.9, 3.2],
            [0.5, 51.6, 22.0, 3.1, 2.4, 2.8],
            [0.5, 50.8, 28.5, 2.2, 1.85, 2.2],
            [0.5, 50.4, 32.0, 1.75, 1.6, 1.85],
            [0.5, 48.8, 33.8, 1.3, 1.4, 1.3],
          ],
          (x, y, z, t) => (t > 0.72 ? pal.scaleDeep(x, y, z) : y <= 50.0 ? pal.bellyFoam(x, y, z) : pal.scaleTeal(x, y, z)),
          'scale',
        );
        // Lower streamlined jaw
        rod(
          [
            [0.5, 48.8, 18.0, 2.6, 1.35, 2.0],
            [0.5, 48.6, 26.5, 1.7, 1.15, 1.5],
          ],
          pal.bellyFoam,
          'scale',
        );

        // Twin swept-back gleaming ivory `glaze` coastal drake horns + snout crest horn
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.5, 55.8, 13.8, 1.75],
              [0.5 + s * 7.8, 60.2, 6.5, 1.45],
              [0.5 + s * 10.2, 63.0, -2.5, 1.2],
            ],
            (x, y, z, t) => (t > 0.74 ? pal.hornTip(x, y, z) : pal.hornIvory(x, y, z)),
            'glaze',
          );
          // Fierce brow ridge cleanly behind front eye plane
          rod(
            [
              [0.5 + s * 3.2, 54.6, 16.8, 1.15],
              [0.5 + s * 5.8, 55.6, 16.2, 1.2],
              [0.5 + s * 7.6, 55.2, 14.5, 1.15],
            ],
            pal.scaleDeep,
            'scale',
          );
        }
        rod(
          [
            [0.5, 52.8, 29.5, 1.2],
            [0.5, 55.0, 28.0, 1.05],
          ],
          pal.hornIvory,
          'glaze',
        );

        // Bright glowing seafoam-jade `4x4x2` symmetric `emissive_rune` eyes
        placeSymmetricEyePair({
          xInnerEven: 4,
          yEven: 50,
          zEven: 18,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: pal.socketBack,
          socketBackMat: 'scale',
          fierceSlit: true,
          mat: 'eye_luminous',
        });
      });

      // 3-4. Ultra-sleek long soaring ivory-and-slate gull-feathered wings (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -76 : 4;
        const xHi = s < 0 ? -3 : 77;
        part(`wing_${side}`, 'torso', [s < 0 ? -5 : 6, 34, 4], [xLo, 26, -26], [xHi, 58, 12], 'feather', (helpers) => {
          drawAlbatrossDrakeWing(helpers, s, pal);
        });
      }

      // 5. Long sinuous sea-teal tail with dramatic twin feathered aerodynamic rudder vanes (2 draws)
      part('tail', 'torso', [1, 19, -12], [-22, 8, -54], [23, 28, -8], 'scale', ({ rod, featherBlade }) => {
        rod(
          [
            [0.5, 19.0, -11.5, 3.8],
            [0.5, 16.5, -22.5, 2.9],
            [0.5, 17.5, -34.0, 2.2],
            [0.5, 20.0, -42.5, 1.7],
          ],
          (x, y, z, t) => (y <= 16.0 ? pal.bellyFoam(x, y, z) : t > 0.65 ? pal.scaleDeep(x, y, z) : pal.scaleTeal(x, y, z)),
          'scale',
        );
        // Twin splayed ivory-and-slate aerodynamic rudder tail-vanes!
        for (const s of [-1, 1]) {
          featherBlade({
            p0: [0.5 + s * 1.4, 19.2, -39.5],
            pMid: [0.5 + s * 9.2, 20.5, -45.5],
            p1: [0.5 + s * 17.8, 22.8, -50.8],
            chordVec: [0, 0.3, -1],
            widthRoot: 2.3,
            widthMid: 3.1,
            widthTip: 1.5,
            thick: 1.35,
            mat: 'feather',
            shadeFn: (x, y, z, t) => (
              t > 0.68 ? pal.featherTip(x, y, z) : t > 0.32 ? pal.featherSlate(x, y, z) : pal.featherIvory(x, y, z)
            ),
          });
        }
      });

      // 6-7. Sleek webbed sea-teal coastal talons grounded solidly at y = 0..1 (1 draw each: scale)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 5.6;
        const xLo = s < 0 ? -12 : 0;
        const xHi = s < 0 ? 1 : 13;
        part(`leg_${side}`, 'torso', [Math.round(cx), 16, 2], [xLo, 0, -8], [xHi, 20, 14], 'scale', ({ rod, box }) => {
          rod(
            [
              [cx, 17.0, 1.5, 2.35],
              [cx, 10.6, 0.2, 2.0],
              [cx, 5.2, 2.0, 1.9],
              [cx, 2.2, 2.8, 2.15],
            ],
            (x, y, z) => (Math.floor(y) % 3 === 0 ? pal.scaleDeep(x, y, z) : pal.scaleTeal(x, y, z)),
            'scale',
          );
          box(cx - 2.4, 0, 1.2, cx + 2.4, 1, 8.2, (x, y, z) => (
            y === 0 ? pal.clawDark : pal.scaleAqua(x, y, z)
          ), 'scale');
          for (const [dx, tz] of [[-4.0, 10.2], [0, 11.4], [4.0, 10.2]]) {
            rod(
              [
                [cx + dx * 0.25, 1.4, 4.4, 1.3, 1.15, 1.35],
                [cx + dx, 0.85, tz, 1.0, 0.95, 1.1],
              ],
              (x, y, z, t) => (t > 0.65 || y === 0 ? pal.clawDark : pal.scaleTeal(x, y, z)),
              'scale',
            );
          }
          rod(
            [
              [cx, 1.4, 1.5, 1.25, 1.15, 1.3],
              [cx, 0.95, -4.5, 1.05, 0.95, 1.1],
            ],
            (x, y, z, t) => (t > 0.62 || y === 0 ? pal.clawDark : pal.scaleTeal(x, y, z)),
            'scale',
          );
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildSkyApexEntry({
  id: ASSET_ID,
  name: '朔风信天海龙',
  nameEn: 'Coastal Galewing Albatross Drake',
  lore: '盘旋于灰港海岬峭壁上的修长海龙。海青细鳞长颈与白瓷龙角流线凌厉，极窄极长的象牙青灰鸥羽双翼擅借罡风长途滑翔，双叉舵尾破浪分风，碧浪辉瞳在海雾中清晰如灯。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['coastal_saltmarsh_harbor', 'coastal_cliffs'],
  tier: 4,
  rarityTier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'large_coastal_sky_drake',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -2.272, y: 0, z: -1.728 }),
    max: Object.freeze({ x: 2.272, y: 2.08, z: 1.088 }),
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
      tag: 'galewing_albatross_drake_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.95, y: 0, z: -1.55 }),
        max: Object.freeze({ x: 0.95, y: 2.05, z: 1.08 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'sky', 'apex', 'drake', 'albatross', 'coastal', 'winged', BIOME_ID],
  combatStats: {
    level: 10,
    maxHp: 224,
    ac: 17,
    speed: 21.5,
    abilities: { STR: 18, DEX: 21, CON: 17, INT: 12, WIS: 16, CHA: 15 },
    actions: ['galewing_shear_dive', 'rudder_tail_whip', 'seafoam_squall'],
    xpReward: 1880,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.28, z: 0.4 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -1.45, y: 0.44, z: -0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 1.45, y: 0.44, z: -0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail_rudder', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.14, z: -1.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#164452', eyelidHex: '#246b78' },
    mouth: { bone: 'head', lipHex: '#89bdb8', backingHex: '#0d2129' },
    overlays: { eyeGlow01: 0.82, eyeGlowHex: '#3ef0bf' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'feather', secondary: 'scale', fixed: 'glaze', climateTags: ['coastal', 'maritime', 'aerial'] },
  buildVisual: buildCoastalGalewingAlbatrossDrakeVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
