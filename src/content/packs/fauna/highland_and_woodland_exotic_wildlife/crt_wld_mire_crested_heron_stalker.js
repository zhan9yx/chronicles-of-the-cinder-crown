/**
 * @file src/content/packs/fauna/highland_and_woodland_exotic_wildlife/crt_wld_mire_crested_heron_stalker.js
 * Mire Crested Heron Stalker (`crt_wld_mire_crested_heron_stalker`).
 * Sub-biome: `mistfen_willow_mire`, Polity: `rivervale_confederacy` (vs = 0.022m).
 *
 * Tall elegant blue-slate marshland great-heron (`avian_winged`, 7 bones + root, 11 drawCalls):
 * - Sleek upright-angled blue-slate feathered body adorned with cascading white
 *   and charcoal-blue lacy breast hackle plumes (`feather`).
 * - Iconic sinuous S-curved snowy-white neck rising to a sleek white crown bordered
 *   by bold slate-black eyebrow stripes flowing into sweeping trailing crown plumes.
 * - Long sharp golden-amber spear-beak (`glaze`) projecting straight forward, and
 *   bright pale-gold marsh-hunter `eye_cornea` eyes surviving LOD1 identically.
 * - Layered folded blue-slate great-heron wings (`wing_L`, `wing_R`), tapered wedge
 *   tail (`tail`), and tall slender olive-slate stilt legs ending in wide splayed
 *   marsh toes grounded flat at y = 0..1 (`leg_L`, `leg_R`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildExoticWildlifeEntry,
  buildExoticWildlifeRig,
  hash3,
} from './exoticWildlifeRigKit.js';

export const ASSET_ID = 'crt_wld_mire_crested_heron_stalker';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'rivervale_confederacy';
export const VOXEL_SIZE_METERS = 0.022;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'glaze', 'ashlar', 'eye_cornea']);

export const WILDLIFE_LINK = Object.freeze({
  assetId: ASSET_ID,
  subBiome: BIOME_ID,
  polity: POLITY_ID,
  belt: 'mistfen_wetland',
  rarityTier: 2,
  trophicRole: 'wader',
  activityCycle: 'diurnal',
  climateTags: Object.freeze(['wetland', 'mistfen', 'riverine']),
  subBiomes: Object.freeze([BIOME_ID, 'mist_marsh', 'rivervale_reedbeds']),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ardeid_crested_great_heron',
  archetype: 'long_legged_marsh_wader',
  intelligenceTier: 'Instinct',
  dignityTier: 'MireStalkerHeron',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.1,
  moodTint: Object.freeze([0.96, 0.82, 0.2]),
});

// Bone-local meter coordinates relative to head pivot [1, 35, 5]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.088, 0.374, 0.066]),
      max: Object.freeze([-0.044, 0.418, 0.154]),
    }),
    center: Object.freeze([-0.066, 0.396, 0.11]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f2ca30',
    eyelidHex: '#1f2630',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.044, 0.374, 0.066]),
      max: Object.freeze([0.088, 0.418, 0.154]),
    }),
    center: Object.freeze([0.066, 0.396, 0.11]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f2ca30',
    eyelidHex: '#1f2630',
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
  strideHz: 1.48,
  sway: 0.024,
  lateral: 0.014,
  counter: 0.026,
  tailLag: 0.56,
  wingLag: 0.54,
  crestLag: 0.28,
  breathHz: 0.46,
  breath: 0.009,
  curiosity: 0.42,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.28,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'heron_blue_slate',
    look: Object.freeze({ form: 'blue_slate', biome: BIOME_ID }),
    summaryZh: '苍蓝冠羽大鹭：青灰叠翼配雪白曲颈与长冠羽，金珀长矛喙与阔趾沼泽高足',
  }),
  Object.freeze({
    id: 'heron_mist_egret',
    look: Object.freeze({ form: 'mist_egret', biome: 'mist_marsh' }),
    summaryZh: '雾沼雪羽白鹭：珍珠银白披羽淡泛烟青背纹，深琥珀锐喙与暗苔涉水细足',
  }),
]);

const P_SLATE = Object.freeze({
  slateLit: paint('feather', 0x8299b0, { variance: 0.04 }),
  slateMain: paint('feather', 0x566e85, { variance: 0.045 }),
  slateDeep: paint('feather', 0x3b4e61, { variance: 0.04 }),
  wingDark: paint('feather', 0x222a36, { variance: 0.035 }),
  whiteLit: paint('feather', 0xf2f5f7, { variance: 0.02 }),
  whiteShade: paint('feather', 0xcbd5df, { variance: 0.035 }),
  crownBlack: paint('feather', 0x1e242e, { variance: 0.03 }),
  neckStreak: paint('feather', 0x455363, { variance: 0.035 }),
  beakBright: paint('glaze', 0xf0b22e, { variance: 0.03 }),
  beakMain: paint('glaze', 0xd18e19, { variance: 0.035 }),
  beakRidge: paint('glaze', 0x9c620d, { variance: 0.035 }),
  legLit: paint('ashlar', 0x7b8275, { variance: 0.035 }),
  legMain: paint('ashlar', 0x5a6155, { variance: 0.04 }),
  legDark: paint('ashlar', 0x383d35, { variance: 0.035 }),
  clawDark: paint('ashlar', 0x1e211c, { variance: 0.03 }),
  eyeIris: 0xf2ca30,
  eyeLight: 0xfff085,
  eyeDark: 0x9e740b,
  eyePupil: 0x120e06,
  eyeGlint: 0xfffdf0,
});

const P_EGRET = Object.freeze({
  ...P_SLATE,
  slateLit: paint('feather', 0xdbe5eb, { variance: 0.03 }),
  slateMain: paint('feather', 0xb6c5cf, { variance: 0.035 }),
  slateDeep: paint('feather', 0x8698a6, { variance: 0.04 }),
  wingDark: paint('feather', 0x506170, { variance: 0.035 }),
  crownBlack: paint('feather', 0x3b4857, { variance: 0.03 }),
  neckStreak: paint('feather', 0x91a1ad, { variance: 0.03 }),
  beakBright: paint('glaze', 0xe08d1f, { variance: 0.03 }),
  beakMain: paint('glaze', 0xb86612, { variance: 0.035 }),
  legMain: paint('ashlar', 0x3f4742, { variance: 0.04 }),
  legLit: paint('ashlar', 0x5c665f, { variance: 0.035 }),
});

const HERON_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.72], ry: [-0.58, 0.58], rz: [-0.22, 0.22], bend: 0.85 }),
  wing_L: jointLimits('wing', false, { rx: [-0.48, 0.48], ry: [-0.36, 0.36], rz: [-1.15, 0.35], bend: 1.2 }),
  wing_R: jointLimits('wing', false, { rx: [-0.48, 0.48], ry: [-0.36, 0.36], rz: [-0.35, 1.15], bend: 1.2 }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.38], ry: [-0.4, 0.4], rz: [-0.18, 0.18], bend: 0.56 }),
});

function attachHeronMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isFly = clip === 'fly_flap' || clip === 'fly_glide';
    const isAttack = clip === 'attack' || clip === 'special';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 6.2 : isMove ? 3.2 : 1.3;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isFly ? 0.05 * Math.sin(t * 5.8) : isMove ? 0.015 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.12 : isFly ? 0.48 : isAttack ? 0.2 * Math.sin(actionT * 7.0) : isMove ? 0.04 * Math.sin(t * freq * 2) : 0.012 * Math.sin(t * 1.2);
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.52 + 0.10 * Math.sin(t * 2.8);
          r.x = 0.38 + 0.12 * Math.sin(t * 7.4);
          r.z = -0.12;
        } else {
          // Sharp forward marsh-spear strike on attack, serene S-sway on idle
          r.x = isSleep ? 0.24 : isAttack ? 0.62 * Math.sin(actionT * 7.2) : isFly ? -0.32 : 0.04 * Math.sin(t * 1.4);
          r.y = isSleep ? 0.36 : isAttack ? 0 : 0.16 * Math.sin(t * 0.72);
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 2.8);
          r.z = name === 'wing_L' ? 0.56 + 0.14 * groom : -0.18 - 0.04 * Math.sin(t * 1.3);
        } else {
          const wave = clip === 'fly_flap'
            ? Math.sin(t * 5.8) * 0.64
            : isAttack
              ? Math.sin(actionT * 6.0) * 0.22
              : isMove
                ? Math.sin(t * freq) * 0.08
                : Math.sin(t * 1.3) * 0.025;
          const spread = clip === 'fly_flap' ? -0.58 : clip === 'fly_glide' ? -0.88 : isAttack ? -0.18 : 0;
          r.z = -side * (spread + wave);
        }
      } else if (name === 'tail') {
        r.x = isFly ? -0.14 : isMove ? 0.06 * Math.sin(t * freq) : 0.03 * Math.sin(t * 1.2);
      } else if (name.startsWith('leg_')) {
        const phase = name === 'leg_L' ? 0 : Math.PI;
        if (isFly) r.x = -0.95; // Classic trailing straight heron stilts in flight
        else if (isMove) r.x = (clip === 'run' ? 0.3 : 0.18) * Math.sin(t * freq + phase);
        else r.x = 0.01 * Math.sin(t * 1.1);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

function drawLayeredHeronWing(ellipsoid, rod, s, pal) {
  const cx = (u) => 0.5 + s * u;
  ellipsoid(cx(5.6), 33.4, 0.2, 2.2, 3.6, 4.8, (x, y, z) => (
    y >= 34.8 ? pal.slateLit(x, y, z) : pal.slateMain(x, y, z)
  ), 'feather');

  // Layered folded blue-slate scapulars, coverts & jet-slate primary wing tips
  rod(
    [
      [cx(5.8), 33.8, 1.0, 1.9, 2.4, 3.6],
      [cx(6.0), 29.8, -5.2, 1.95, 2.4, 3.4],
      [cx(4.8), 25.0, -11.2, 1.6, 2.0, 2.8],
    ],
    (x, y, z, t) => {
      const n = hash3(Math.abs(x - 0.5), y, z);
      if (t > 0.68) return pal.wingDark(x, y, z);
      if (Math.floor(y) % 3 === 0 && n > 0.56) return pal.slateLit(x, y, z);
      return t < 0.35 ? pal.slateLit(x, y, z) : pal.slateMain(x, y, z);
    },
    'feather',
  );
  // Crisp overlapping upper silvery-blue secondary ridge
  rod(
    [
      [cx(5.4), 34.8, -0.6, 1.5, 1.6, 3.0],
      [cx(5.2), 31.8, -6.8, 1.45, 1.5, 2.6],
      [cx(4.2), 27.8, -11.8, 1.25, 1.3, 2.0],
    ],
    (x, y, z, t) => (t > 0.72 ? pal.slateDeep(x, y, z) : pal.slateLit(x, y, z)),
    'feather',
  );
}

export function buildMireCrestedHeronStalkerVisual(ctx = {}) {
  const form = ctx.look?.form || 'blue_slate';
  const pal = form === 'mist_egret' ? P_EGRET : P_SLATE;

  return buildExoticWildlifeRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: HERON_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachHeronMotion,
    sculpt(part) {
      // 1. Sleek blue-slate marshland heron body with lacy snowy chest plumes (1 draw: feather)
      part('torso', 'root', [1, 30, 0], [-8, 22, -14], [9, 40, 12], 'feather', ({ ellipsoid, rod }) => {
        const stations = [
          { y: 26.2, cz: -6.2, rx: 4.0, ry: 3.0, rz: 4.2 },
          { y: 29.6, cz: -2.2, rx: 5.0, ry: 3.6, rz: 5.2 },
          { y: 33.4, cz: 1.8, rx: 5.2, ry: 3.6, rz: 5.2 },
          { y: 36.4, cz: 4.4, rx: 4.2, ry: 2.8, rz: 4.2 },
        ];
        for (const st of stations) {
          ellipsoid(0.5, st.y, st.cz, st.rx, st.ry, st.rz, (x, y, z, nx, _ny, nz) => {
            const mx = Math.abs(x - 0.5);
            const n = hash3(mx, y, z);
            if (nz > 0.25 && Math.abs(nx) < 0.72) {
              // Streaked white & charcoal-blue breast plumes
              return (Math.round(mx) % 2 === 1 && n > 0.54) ? pal.neckStreak(mx, y, z) : pal.whiteLit(mx, y, z);
            }
            if (nz < -0.45 && n > 0.62) return pal.slateDeep(mx, y, z);
            return n > 0.48 ? pal.slateLit(mx, y, z) : pal.slateMain(mx, y, z);
          }, 'feather');
        }
        // Cascading snowy ornamental breast plume apron
        rod(
          [
            [0.5, 35.6, 5.4, 2.9, 1.9, 2.0],
            [0.5, 30.8, 6.2, 3.0, 1.9, 1.8],
            [0.5, 26.8, 4.8, 2.1, 1.6, 1.5],
          ],
          (x, y, z) => (Math.floor(Math.abs(x - 0.5)) === 1 ? pal.whiteShade(x, y, z) : pal.whiteLit(x, y, z)),
          'feather',
        );
        // Smooth rounded blue-slate upper scapular mantle bridging left/right wings
        ellipsoid(0.5, 34.4, -2.0, 5.2, 2.8, 5.2, (x, y, z) => (
          y >= 35.8 ? pal.slateLit(x, y, z) : pal.slateMain(x, y, z)
        ), 'feather');
      });

      // 2. Sinuous S-curved snowy neck, sweeping crown plumes, black brow band, golden spear-beak & pale-gold eyes (3 draws)
      part('head', 'torso', [1, 35, 5], [-6, 32, -8], [7, 62, 29], 'feather', ({ rod, ellipsoid, placeSymmetricLateralEyePair }) => {
        // Classic graceful S-CURVED HERON NECK (2.3+ vox radius everywhere for smooth curve & unbroken LOD1)
        rod(
          [
            [0.5, 34.4, 4.2, 3.1, 2.9, 3.1],
            [0.5, 37.0, 8.6, 2.55, 2.5, 2.6],
            [0.5, 41.2, 7.6, 2.35, 2.4, 2.4],
            [0.5, 46.2, 5.4, 2.25, 2.3, 2.35],
            [0.5, 50.6, 7.4, 2.3, 2.25, 2.35],
            [0.5, 53.0, 9.2, 2.45, 2.25, 2.6],
          ],
          (x, y, z) => {
            const mx = Math.abs(x - 0.5);
            // Vertical charcoal-blue lance feather streaking along snowy front throat (zero horizontal rungs!)
            if (z >= 6.8 && mx < 0.9 && y >= 37 && y <= 49) return pal.neckStreak(mx, y, z);
            if (z < 5.8 && mx < 2.1) return pal.slateLit(mx, y, z);
            return mx > 1.6 ? pal.whiteShade(mx, y, z) : pal.whiteLit(mx, y, z);
          },
          'feather',
        );

        // Sleek narrow heron cranium shaped for lateral golden eyes & sweeping black eyebrow band
        ellipsoid(0.5, 53.4, 9.8, 3.2, 2.8, 4.0, (x, y, z, _nx, ny) => {
          const mx = Math.abs(x - 0.5);
          if (ny >= 0.3 && mx >= 1.5) return pal.crownBlack(mx, y, z);
          return pal.whiteLit(mx, y, z);
        }, 'feather');

        // Iconic sweeping white & slate-black TRAILING CROWN PLUMES arching smoothly off the occiput
        rod(
          [
            [0.5, 54.6, 8.6, 1.9, 1.4, 1.6],
            [0.5, 55.2, 4.0, 1.5, 1.25, 1.6],
            [0.5, 54.0, -0.4, 1.2, 1.05, 1.3],
            [0.5, 52.0, -3.8, 0.95, 0.9, 1.0],
          ],
          (x, y, z, t) => (Math.abs(x - 0.5) >= 1.0 || t > 0.68 ? pal.crownBlack(x, y, z) : pal.whiteLit(x, y, z)),
          'feather',
        );
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 1.7, 54.2, 8.4, 1.05, 1.0, 1.1],
              [0.5 + s * 2.1, 53.6, 3.8, 0.95, 0.9, 1.05],
              [0.5 + s * 1.7, 52.4, 0.4, 0.85, 0.85, 0.9],
            ],
            (_x, _y, _z, t) => (t < 0.42 ? pal.crownBlack : pal.whiteLit),
            'feather',
          );
        }

        // Long razor-tapered GOLDEN-AMBER SPEAR-BEAK (`glaze`) projecting straight forward
        rod(
          [
            [0.5, 52.9, 12.6, 1.55, 1.5, 1.6],
            [0.5, 52.5, 18.0, 1.25, 1.2, 1.35],
            [0.5, 52.1, 22.8, 0.95, 0.95, 1.05],
            [0.5, 51.8, 26.6, 0.72, 0.74, 0.85],
          ],
          (x, y, z, t) => {
            if (y >= 53.5 || t > 0.82) return pal.beakRidge(x, y, z);
            if (y >= 52.4) return pal.beakBright(x, y, z);
            return pal.beakMain(x, y, z);
          },
          'glaze',
        );

        // Piercing pale-gold marsh-hunter `eye_cornea` lateral eyes (`cx=0.5`, even-bin aligned!)
        placeSymmetricLateralEyePair({
          xInnerEven: 2,
          yEven: 52,
          zEven: 8,
          width: 4,
          height: 2,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x1e242e,
          socketBackMat: 'feather',
          mat: 'eye_cornea',
        });
      });

      // 3-4. Layered folded blue-slate great-heron wings (1 draw each: feather)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -10 : 4;
        const xHi = s < 0 ? -3 : 11;
        part(`wing_${side}`, 'torso', [s < 0 ? -5 : 6, 34, 0], [xLo, 20, -16], [xHi, 40, 8], 'feather', ({ ellipsoid, rod }) => {
          drawLayeredHeronWing(ellipsoid, rod, s, pal);
        });
      }

      // 5. Neat tapered blue-slate tail feathers tucked steeply under wing tips (1 draw: feather)
      part('tail', 'torso', [1, 25, -8], [-4, 18, -18], [5, 29, -4], 'feather', ({ rod }) => {
        rod(
          [
            [0.5, 26.2, -6.8, 2.8, 2.0, 2.4],
            [0.5, 23.6, -10.6, 2.3, 1.6, 2.0],
            [0.5, 20.8, -13.6, 1.6, 1.25, 1.5],
          ],
          (x, y, z, t) => (t > 0.65 ? pal.wingDark(x, y, z) : pal.slateMain(x, y, z)),
          'feather',
        );
      });

      // 6-7. Feathered thigh cuffs & tall slender olive-slate stilt legs + wide splayed marsh toes grounded flat y = 0..1 (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 3.0; // +3.5 (R) and -2.5 (L) -> even bin alignment!
        const xStilt = s > 0 ? 3.5 : -2.5;
        const xLo = s < 0 ? -8 : 0;
        const xHi = s < 0 ? 1 : 9;
        part(`leg_${side}`, 'torso', [Math.round(cx), 25, 0], [xLo, 0, -6], [xHi, 28, 8], 'ashlar', ({ ellipsoid, box, rod }) => {
          // Feathered blue-slate upper heron thigh cuff
          ellipsoid(cx, 24.4, 0.2, 2.1, 3.0, 2.2, (x, y, z) => (
            y >= 24.8 ? pal.slateMain(x, y, z) : pal.whiteShade(x, y, z)
          ), 'feather');

          // Tall slender olive-slate stilt leg: exact 2x2 even-bin columns with vertical sheen (zero bamboo stripes!)
          const bx0 = s > 0 ? 3 : -3;
          const bx1 = s > 0 ? 4 : -2;
          box(bx0, 1, 0, bx1, 22, 1, (x, y, z) => {
            if (y === 11 || y === 12 || y === 13) return pal.legLit(x, y, z);
            return z === 1 ? pal.legMain(x, y, z) : pal.legDark(x, y, z);
          }, 'ashlar');
          // Subtle backward-facing intertarsal ankle bump
          box(bx0, 11, -1, bx1, 13, 0, pal.legLit, 'ashlar');

          // Wide splayed 3-front + 1-rear marsh-walking wading toes grounded flat at y = 0..1
          for (const dx of [-2.2, 0, 2.2]) {
            rod(
              [
                [xStilt, 1.0, 0.8, 0.9, 0.9, 1.0],
                [xStilt + dx, 0.8, 4.4, 0.82, 0.85, 0.9],
                [xStilt + dx * 1.15, 0.6, 5.8, 0.72, 0.72, 0.75],
              ],
              (_x, y, z, t) => (y === 0 || t > 0.78 || z >= 5.2 ? pal.clawDark : pal.legMain),
              'ashlar',
            );
          }
          // Long rear stabilizing marsh hallux toe grounded y = 0..1
          rod(
            [
              [xStilt, 1.0, 0.2, 0.9, 0.9, 1.0],
              [xStilt, 0.8, -3.2, 0.8, 0.8, 0.85],
              [xStilt, 0.6, -4.4, 0.72, 0.72, 0.75],
            ],
            (_x, y, z, t) => (y === 0 || t > 0.78 || z <= -3.8 ? pal.clawDark : pal.legDark),
            'ashlar',
          );
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildExoticWildlifeEntry({
  id: ASSET_ID,
  name: '雾沼冠羽苍鹭',
  nameEn: 'Mire Crested Heron Stalker',
  lore: '静立于河谷邦联雾沼垂柳间的修长青灰大鹭。雪白曲颈垂落缕缕胸羽，墨眉间向后飘曳长冠羽，金色长矛喙如利戟，宽阔分叉的沼泽细趾使其在淤泥浅水中悄无声息地伺机猎鱼。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'mist_marsh', 'rivervale_reedbeds'],
  tier: 2,
  rarityTier: 2,
  rigCategory: 'winged_drake',
  sizeTier: 'tall_marsh_wader',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.176, y: 0, z: -0.473 }),
    max: Object.freeze({ x: 0.176, y: 1.254, z: 0.473 }),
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
      tag: 'mire_crested_heron_stalker_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.176, y: 0, z: -0.473 }),
        max: Object.freeze({ x: 0.176, y: 1.254, z: 0.473 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 108,
  declaredVertices: 5200,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['fauna', 'wildlife', 'heron', 'bird', 'wader', 'avian', 'winged', 'marsh', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 2,
    maxHp: 34,
    ac: 13,
    speed: 16.0,
    abilities: { STR: 9, DEX: 16, CON: 10, INT: 2, WIS: 15, CHA: 12 },
    actions: ['beak_peck_spur', 'wing_gust'],
    xpReward: 105,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.4, z: 0.12 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'back', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.12, z: -0.04 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1e242e', eyelidHex: '#566e85' },
    mouth: { bone: 'head', lipHex: '#d18e19', backingHex: '#2e1d08' },
    overlays: { eyeGlow01: 0.1, eyeGlowHex: '#f2ca30' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  wildlifeLink: WILDLIFE_LINK,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 14, primary: 'feather', secondary: 'glaze', fixed: 'ashlar' },
  buildVisual: buildMireCrestedHeronStalkerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
