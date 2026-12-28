/**
 * @file src/content/packs/fauna/magical_companions_and_critters/pet_astral_starlight_gryphlet.js
 * Astral Starlight Gryphlet (`pet_astral_starlight_gryphlet`).
 * Biomes: `wildflower_meadow`, `silver_spire_academy` (vs = 0.018m).
 *
 * Adorable miniature silver-and-indigo winged baby gryphon familiar
 * (`winged_drake`, 9 solid bones + root, 14 drawCalls):
 * - Plump silver-white feathered breast and shoulders transitioning smoothly
 *   into soft royal-indigo lion-cub hindquarters (`feather`, `fur`).
 * - Oversized expressive owl-eagle head with indigo crown cap, feathered ear
 *   tufts, hooked golden-amber little beak (`brass`), glowing cerulean
 *   `emissive_rune` three-plume star-crest tuft, and large symmetric 4x4x2
 *   golden `eye_cornea` eyes surviving cleanly at LOD1.
 * - Arched half-spread twilight silver-and-indigo wings with fanned scalloped
 *   primary feathers, curled indigo cub tail tipped with a luminous cerulean
 *   star-plume, and fluffy feathered front talon-paws grounded at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMagicalCompanionEntry,
  buildMagicalCompanionRig,
  hash3,
} from './magicalCompanionsRigKit.js';

export const ASSET_ID = 'pet_astral_starlight_gryphlet';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const VOXEL_SIZE_METERS = 0.018;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'fur', 'brass', 'emissive_rune', 'eye_luminous']);

export const COMPANION_LINK = Object.freeze({
  assetId: ASSET_ID,
  polityId: POLITY_ID,
  factionOrigin: 'silver_spire_academy',
  schoolOrigin: 'astral_starweaving',
  rarityTier: 4,
  climateTags: Object.freeze(['temperate', 'meadow', 'astral']),
  subBiomes: Object.freeze(['wildflower_meadow', 'silver_spire_academy']),
  companionPerk: Object.freeze({
    id: 'perk_starlight_wing_beacon',
    name: '星辉引路',
    nameEn: 'Starlight Wing Beacon',
    effect: 'night_sight_and_mana_regen_aura',
    magnitude: 0.18,
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'gryphon_hatchling_familiar',
  archetype: 'winged_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'StarlightCurious',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.62,
  moodTint: Object.freeze([1.0, 0.82, 0.28]),
});

// Bone-local meter coordinates relative to head pivot [1, 18, 8]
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
    irisHex: '#ffc633',
    eyelidHex: '#334078',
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
    irisHex: '#ffc633',
    eyelidHex: '#334078',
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
  strideHz: 2.8,
  sway: 0.04,
  lateral: 0.02,
  counter: 0.035,
  tailLag: 0.72,
  wingLag: 0.48,
  crestLag: 0.28,
  breathHz: 0.85,
  breath: 0.018,
  curiosity: 0.45,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.34,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'gryphlet_silver_indigo',
    look: Object.freeze({ form: 'silver_indigo', biome: BIOME_ID }),
    summaryZh: '星辉银靛小狮鹫：霜银绒胸、暮靛狮身、天青星冠与金琥珀圆目',
  }),
  Object.freeze({
    id: 'gryphlet_moon_amethyst',
    look: Object.freeze({ form: 'moon_amethyst', biome: BIOME_ID }),
    summaryZh: '月华紫羽小狮鹫：珍珠白翼、绛紫绒臀、冰蓝星羽与暖金圆目',
  }),
]);

const P_SILVER = Object.freeze({
  plumPure: paint('feather', 0xf0f4fa, { variance: 0.025 }),
  plumSilver: paint('feather', 0xcad6e8, { variance: 0.035 }),
  plumMist: paint('feather', 0x90a4c9, { variance: 0.04 }),
  plumIndigo: paint('feather', 0x3b4d85, { variance: 0.045 }),
  plumMidnight: paint('feather', 0x222c54, { variance: 0.04 }),
  plumCeruleanTip: paint('feather', 0x56b6e8, { variance: 0.04 }),
  furIndigo: paint('fur', 0x3c4c80, { variance: 0.045 }),
  furSlate: paint('fur', 0x52649c, { variance: 0.045 }),
  furBelly: paint('fur', 0xdde5f2, { variance: 0.035 }),
  furDeep: paint('fur', 0x253057, { variance: 0.04 }),
  beakGold: paint('metal', 0xf2ba49, { variance: 0.03 }),
  beakAmber: paint('metal', 0xc98824, { variance: 0.035 }),
  beakTip: paint('metal', 0x734a14, { variance: 0.03 }),
  talonSlate: 0x333c4f,
  starCore: 0xe6fbff,
  starBright: 0x6ce3ff,
  starDeep: 0x2a8be0,
  eyeIris: 0xffc633,
  eyePupil: 0x161224,
  eyeGlint: 0xfffce8,
});

const P_AMETHYST = Object.freeze({
  ...P_SILVER,
  plumMist: paint('feather', 0xa799cf, { variance: 0.04 }),
  plumIndigo: paint('feather', 0x584087, { variance: 0.045 }),
  plumMidnight: paint('feather', 0x302152, { variance: 0.04 }),
  furIndigo: paint('fur', 0x5a4287, { variance: 0.045 }),
  furSlate: paint('fur', 0x7b63ab, { variance: 0.045 }),
  furDeep: paint('fur', 0x352457, { variance: 0.04 }),
  starBright: 0x8ce8ff,
  eyeIris: 0xffb32b,
});

const GRYPHLET_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.42], ry: [-0.72, 0.72], rz: [-0.32, 0.32], bend: 0.85 }),
  tail: jointLimits('tail', false, { rx: [-0.48, 0.48], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.72 }),
  wing_L: jointLimits('wing', false, { rx: [-0.62, 0.62], ry: [-0.48, 0.48], rz: [-0.95, 0.65], bend: 0.98 }),
  wing_R: jointLimits('wing', false, { rx: [-0.62, 0.62], ry: [-0.48, 0.48], rz: [-0.65, 0.95], bend: 0.98 }),
});

function drawGryphletWing(point, rod, s, pal) {
  const cx = (u) => 0.5 + s * u;
  // Plump rounded silver-to-indigo baby wing covert arch rising cleanly out of shoulder
  for (let u = 4; u <= 16; u += 1) {
    const ut = (u - 4) / 12;
    const yLead = 15.5 + Math.sin(ut * Math.PI * 0.72) * 8.2;
    const zLead = 4.5 - ut * 2.5;
    const chord = 9.5 + ut * 3.5;
    for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
      const zt = dz / Math.max(1, chord);
      const z = Math.round(zLead - dz);
      const y = Math.round(yLead + Math.sin(zt * Math.PI) * 1.4 - zt * 4.5 - ut * 1.4);
      const col = zt > 0.72
        ? pal.plumIndigo(u, y, z)
        : zt > 0.42
          ? pal.plumMist(u, y, z)
          : dz <= 2
            ? pal.plumPure(u, y, z)
            : pal.plumSilver(u, y, z);
      point(cx(u), y, z, col, 'feather');
      point(cx(u), y - 1, z, zt > 0.65 ? pal.plumMidnight(u, y, z) : pal.plumSilver(u, y, z), 'feather');
      point(cx(u), y - 2, z, pal.plumIndigo(u, y, z), 'feather');
      if (dz <= 5 || ut < 0.5) {
        point(cx(u), y + 1, z, dz <= 2 ? pal.plumPure(u, y, z) : pal.plumSilver(u, y, z), 'feather');
      }
    }
  }
  // 5 adorable fanned baby primary feathers tipped in shimmering cerulean starlight (2+ vox thick, seated deeply into arch!)
  const feathers = [
    [12.0, 21.6, 1.5, 20.8, 24.4, -2.5],
    [12.5, 19.8, -0.5, 21.8, 20.4, -6.2],
    [12.0, 17.8, -2.2, 20.6, 16.5, -9.2],
    [10.8, 16.0, -3.6, 18.2, 13.0, -10.2],
    [8.8, 14.8, -4.6, 14.6, 10.6, -10.2],
  ];
  for (const [u0, y0, z0, u1, y1, z1] of feathers) {
    rod(
      [
        [cx(u0), y0, z0, 1.85],
        [cx((u0 + u1) * 0.5), (y0 + y1) * 0.5 + 0.4, (z0 + z1) * 0.5, 1.65],
        [cx(u1), y1, z1, 1.45],
      ],
      (x, y, z, t) => {
        if (t > 0.72) return pal.plumCeruleanTip(x, y, z);
        if (t > 0.42) return pal.plumIndigo(x, y, z);
        return pal.plumSilver(x, y, z);
      },
      'feather',
    );
  }
}

function attachGryphletMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isFly = clip === 'fly_flap' || clip === 'fly_glide';
    const isExcited = clip === 'special' || clip === 'attack';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 9.6 : isMove ? 5.8 : 2.1;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isFly ? 0.04 * Math.sin(t * 7.2) : isMove ? 0.015 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.14 : isExcited ? -0.14 : isMove ? 0.04 * Math.sin(t * freq * 2) : 0.018 * Math.sin(t * 1.9);
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.52 + 0.10 * Math.sin(t * 3.1);
          r.x = 0.36 + 0.12 * Math.sin(t * 7.6);
          r.z = -0.14;
        } else {
          r.y = isSleep ? 0.25 : isExcited ? 0.26 * Math.sin(actionT * 3.8) : 0.16 * Math.sin(t * 1.3);
          r.z = isExcited ? 0.15 * Math.sin(actionT * 2.4) : 0.04 * Math.cos(t * 1.1);
          r.x = isSleep ? 0.28 : isExcited ? -0.12 : 0.04 * Math.sin(t * 2.1);
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.1);
          r.z = name === 'wing_L' ? 0.56 + 0.14 * groom : -0.18 - 0.04 * Math.sin(t * 2.2);
        } else {
          const wave = clip === 'fly_flap'
            ? Math.sin(t * 8.4) * 0.56
            : isExcited
              ? Math.sin(actionT * 7.5) * 0.42
              : isMove
                ? Math.sin(t * freq) * 0.22
                : Math.sin(t * 2.2) * 0.08;
          const spread = isSleep ? 0.34 : clip === 'fly_flap' ? -0.18 : 0.04;
          r.z = -side * (spread + wave);
        }
      } else if (name === 'tail') {
        r.y = (isExcited ? 0.34 : isMove ? 0.22 : 0.14) * Math.sin(t * (isMove ? freq : 2.8) - 0.6);
        r.x = isSleep ? 0.25 : isExcited ? 0.18 : 0.06 * Math.cos(t * 2.1);
      } else if (name.startsWith('leg_')) {
        const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
        if (isFly) r.x = -0.35;
        else if (isMove) r.x = (clip === 'run' ? 0.38 : 0.26) * Math.sin(t * freq + phase);
        else r.x = isSleep ? 0.28 : 0.02 * Math.sin(t * 1.7 + phase);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildAstralStarlightGryphletVisual(ctx = {}) {
  const form = ctx.look?.form || 'silver_indigo';
  const pal = form === 'moon_amethyst' ? P_AMETHYST : P_SILVER;

  return buildMagicalCompanionRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: GRYPHLET_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachGryphletMotion,
    sculpt(part) {
      // 1. Plump silver-feathered front & royal-indigo lion-cub hindquarters (2 draws: feather + fur)
      part('torso', 'root', [1, 13, 0], [-10, 6, -14], [11, 22, 12], 'feather', ({ ellipsoid }) => {
        for (let z = -11; z <= 9; z += 1) {
          const t = (z + 11) / 20;
          const rx = 5.4 + Math.sin(t * Math.PI) * 1.55;
          const ry = 5.0 + Math.sin(t * Math.PI) * 1.0 + (t > 0.55 ? (t - 0.55) * 2.2 : 0);
          const cy = 12.6 + (t > 0.62 ? (t - 0.62) * 2.4 : 0);
          ellipsoid(0.5, cy, z, rx, ry, 1.05, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, zz);
            const scalloped = t + Math.sin(Math.atan2(ny, nx) * 6.0) * 0.055;
            if (scalloped >= 0.44) {
              // Silvery-white baby gryphon feathered chest & mantle
              const mat = 'feather';
              if (ny > 0.52 && t < 0.72) return { color: n > 0.5 ? pal.plumMist(mx, y, zz) : pal.plumSilver(mx, y, zz), mat };
              if (ny < -0.25 || t > 0.72) return { color: n > 0.4 ? pal.plumPure(mx, y, zz) : pal.plumSilver(mx, y, zz), mat };
              return { color: pal.plumSilver(mx, y, zz), mat };
            }
            // Soft royal-indigo lion-cub haunches & cream underbelly
            const mat = 'fur';
            if (ny < -0.32) return { color: pal.furBelly(mx, y, zz), mat };
            if (ny > 0.62 && Math.abs(nx) < 0.35) return { color: pal.furDeep(mx, y, zz), mat };
            return { color: n > 0.58 ? pal.furSlate(mx, y, zz) : pal.furIndigo(mx, y, zz), mat };
          }, 'feather');
        }
        // Plush fluffy silver-white ruff around proud baby chest
        ellipsoid(0.5, 14.4, 8.2, 5.8, 4.6, 3.0, (x, y, z, nx, ny) => {
          const curl = Math.sin(Math.atan2(ny, nx) * 7.0);
          return curl > 0.25 || z >= 9.5 ? pal.plumPure(x, y, z) : pal.plumSilver(x, y, z);
        }, 'feather');
      });

      // 2. Oversized owl-gryphon head, indigo crown tufts, golden hooked beak, glowing cerulean star-crest & 4x4x2 eyes (4 draws)
      part('head', 'torso', [1, 18, 8], [-12, 14, 2], [13, 36, 22], 'feather', ({ ellipsoid, rod, placeSymmetricEyePair }) => {
        // Seamless neck collar bridging cleanly into torso
        ellipsoid(0.5, 17.4, 8.8, 4.8, 3.8, 3.4, pal.plumPure, 'feather');
        // Big adorable rounded baby gryphon skull
        ellipsoid(0.5, 22.0, 11.8, 7.2, 6.2, 6.2, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          const n = hash3(mx, y, z);
          if (ny > 0.36 && z < 15.8) return n > 0.5 ? pal.plumMidnight(mx, y, z) : pal.plumIndigo(mx, y, z);
          if (z >= 14.2 && ny > -0.25 && ny < 0.42) return pal.plumPure(mx, y, z);
          if (ny < -0.28) return pal.plumPure(mx, y, z);
          return n > 0.5 ? pal.plumSilver(mx, y, z) : pal.plumMist(mx, y, z);
        }, 'feather');

        // Soft cheek feather ruffs (cool silver framing eyes so catchlights pop) & swept ear-tufts
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 6.4, 20.2, 12.2, 2.3, 2.4, 2.8, pal.plumSilver, 'feather');
          rod(
            [
              [0.5 + s * 5.2, 26.2, 11.0, 2.0],
              [0.5 + s * 8.4, 29.8, 8.6, 1.7],
              [0.5 + s * 10.6, 32.5, 6.4, 1.4],
            ],
            (x, y, z, t) => (t > 0.65 ? pal.plumCeruleanTip(x, y, z) : t > 0.25 ? pal.plumIndigo(x, y, z) : pal.plumSilver(x, y, z)),
            'feather',
          );
          // Indigo-silver brow tucked strictly behind front eye plane & above eye top (`y >= 24`)
          rod(
            [
              [0.5 + s * 2.2, 25.4, 14.8, 1.15],
              [0.5 + s * 5.4, 25.8, 14.2, 1.15],
            ],
            pal.plumIndigo,
            'feather',
          );
        }

        // Signature splayed glowing cerulean `emissive_rune` star-crest tiara on forehead!
        rod(
          [
            [0.5, 25.8, 14.0, 1.75],
            [0.5, 29.6, 12.8, 1.6],
            [0.5, 33.4, 11.2, 1.3],
          ],
          (_x, _y, _z, t) => (t > 0.62 ? pal.starCore : t > 0.25 ? pal.starBright : pal.starDeep),
          'emissive_rune',
        );
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 1.6, 25.8, 13.8, 1.45],
              [0.5 + s * 4.2, 28.4, 12.4, 1.35],
              [0.5 + s * 6.0, 30.6, 10.6, 1.2],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.starCore : t > 0.3 ? pal.starBright : pal.starDeep),
            'emissive_rune',
          );
        }

        // Cute dainty hooked golden-amber little beak (`brass`, centered between eyes)
        rod(
          [
            [0.5, 19.6, 16.0, 1.85, 1.65, 1.5],
            [0.5, 18.8, 18.2, 1.4, 1.35, 1.3],
            [0.5, 17.2, 19.3, 1.15, 1.2, 1.15],
          ],
          (x, y, z, t) => (t > 0.7 ? pal.beakTip(x, y, z) : t > 0.3 ? pal.beakAmber(x, y, z) : pal.beakGold(x, y, z)),
          'brass',
        );

        // Oversized expressive golden `eye_cornea` eyes (4x4x2 bilateral cx=0.5 even-bin aligned!)
        placeSymmetricEyePair({
          xInnerEven: 2,
          yEven: 20,
          zEven: 16,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: 0xffe478,
          irisDarkHex: 0xc27813,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x1e2852,
          socketBackMat: 'feather',
          mat: 'eye_luminous',
        });
      });

      // 3-4. Arched half-spread twilight silver-and-indigo baby wings (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -24 : 4;
        const xHi = s < 0 ? -4 : 25;
        part(`wing_${side}`, 'torso', [s < 0 ? -4 : 5, 15, 2], [xLo, 8, -14], [xHi, 26, 8], 'feather', ({ point, rod }) => {
          drawGryphletWing(point, rod, s, pal);
        });
      }

      // 5. Curled indigo lion-cub tail ending in a rich cerulean-to-ivory starlight lantern-tuft (2 draws)
      part('tail', 'torso', [1, 13, -10], [-6, 8, -28], [7, 26, -8], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0.5, 12.8, -9.8, 2.2],
            [0.5, 11.4, -15.5, 1.9],
            [0.5, 14.2, -20.5, 1.75],
            [0.5, 19.6, -21.5, 1.7],
          ],
          (x, y, z, t) => (t > 0.65 ? pal.furSlate(x, y, z) : pal.furIndigo(x, y, z)),
          'fur',
        );
        ellipsoid(0.5, 21.8, -21.2, 2.7, 3.0, 2.6, (_x, y, _z, _nx, ny) => {
          if (y >= 23.6) return pal.starCore;
          if (ny > 0.05) return pal.starBright;
          return pal.starDeep;
        }, 'emissive_rune');
        rod(
          [
            [0.5, 23.2, -21.2, 1.45],
            [0.5, 25.4, -20.4, 1.15],
          ],
          pal.starCore,
          'emissive_rune',
        );
      });

      // 6-7. Fluffy feathered front talon-paws grounded at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 3.8;
        const xLo = s < 0 ? -8 : 1;
        const xHi = s < 0 ? 0 : 9;
        part(`leg_F${side}`, 'torso', [Math.round(cx), 10, 5], [xLo, 0, 1], [xHi, 15, 11], 'feather', ({ ellipsoid, rod }) => {
          ellipsoid(cx, 10.6, 5.2, 2.6, 3.2, 2.8, pal.plumPure, 'feather');
          rod(
            [
              [cx, 10.0, 5.2, 2.2],
              [cx, 5.6, 5.2, 1.9],
              [cx, 2.2, 5.8, 1.95],
            ],
            (x, y, z) => (y <= 3 ? pal.plumMist(x, y, z) : y <= 6 ? pal.plumSilver(x, y, z) : pal.plumPure(x, y, z)),
            'feather',
          );
          // Plump grounded feathered paw with dark slate talon-toes at y = 0..1
          ellipsoid(cx, 1.0, 6.2, 2.4, 1.35, 2.8, (x, y, z) => (
            y === 0 ? pal.talonSlate : z >= 7.8 ? pal.plumCeruleanTip(x, y, z) : pal.plumPure(x, y, z)
          ), 'feather');
        });
      }

      // 8-9. Soft indigo lion-cub rear paws grounded at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 4.2;
        const xLo = s < 0 ? -8 : 1;
        const xHi = s < 0 ? 0 : 9;
        part(`leg_B${side}`, 'torso', [Math.round(cx), 11, -7], [xLo, 0, -13], [xHi, 16, -2], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(cx, 11.4, -7.2, 2.8, 3.6, 3.2, pal.furIndigo, 'fur');
          rod(
            [
              [cx, 10.5, -6.8, 2.3],
              [cx, 7.0, -5.2, 1.95],
              [cx, 4.2, -8.0, 1.8],
              [cx, 1.8, -7.2, 1.85],
            ],
            (x, y, z) => (y <= 3 ? pal.furBelly(x, y, z) : y <= 6 ? pal.furSlate(x, y, z) : pal.furIndigo(x, y, z)),
            'fur',
          );
          ellipsoid(cx, 1.0, -6.6, 2.3, 1.35, 2.6, (x, y, z) => (
            y === 0 ? pal.talonSlate : z >= -5.2 ? pal.plumPure(x, y, z) : pal.furBelly(x, y, z)
          ), 'fur');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildMagicalCompanionEntry({
  id: ASSET_ID,
  name: '星辉小狮鹫',
  nameEn: 'Astral Starlight Gryphlet',
  lore: '银塔学院与野花牧场偶现的星辉幼狮鹫。雪银羽胸与暮靛幼狮身躯相映，额生苍青星晶羽冠，双翼半展泛着星尘微光，圆润金眸与绒羽前爪格外亲人。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['wildflower_meadow', 'silver_spire_academy'],
  tier: 3,
  rarityTier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'small_familiar',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.414, y: 0, z: -0.396 }),
    max: Object.freeze({ x: 0.414, y: 0.63, z: 0.396 }),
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
      tag: 'starlight_gryphlet_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.32, y: 0, z: -0.38 }),
        max: Object.freeze({ x: 0.32, y: 0.6, z: 0.34 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['pet', 'companion', 'familiar', 'gryphon', 'astral', 'winged', BIOME_ID, 'silver_spire_academy'],
  combatStats: {
    level: 2,
    maxHp: 58,
    ac: 14,
    speed: 14.0,
    abilities: { STR: 9, DEX: 17, CON: 11, INT: 10, WIS: 14, CHA: 16 },
    actions: ['starlight_flutter', 'beak_nip', 'beacon_chirp'],
    xpReward: 120,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.12 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -0.26, y: 0.08, z: -0.08 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 0.26, y: 0.08, z: -0.08 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#222c54', eyelidHex: '#3b4d85' },
    mouth: { bone: 'head', lipHex: '#c98824', backingHex: '#2b1c0b' },
    overlays: { eyeGlow01: 0.62, eyeGlowHex: '#6ce3ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  companionLink: COMPANION_LINK,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'feather', secondary: 'fur', fixed: 'emissive_rune' },
  buildVisual: buildAstralStarlightGryphletVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
