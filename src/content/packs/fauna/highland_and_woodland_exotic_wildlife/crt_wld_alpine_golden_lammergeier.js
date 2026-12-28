/**
 * @file src/content/packs/fauna/highland_and_woodland_exotic_wildlife/crt_wld_alpine_golden_lammergeier.js
 * Alpine Golden Lammergeier (`crt_wld_alpine_golden_lammergeier`).
 * Sub-biome: `alpine_frost_ridge`, Polity: `marches_ironthorn` (vs = 0.020m).
 *
 * Majestic alpine bearded vulture-eagle (`avian_winged`, 7 bones + root, 13 drawCalls):
 * - Broad rust-gold and burnt-ochre feathered breast & leg ruff plumage (`feather`),
 *   contrasting cleanly against a deep charcoal-slate mantle and sweeping layered
 *   folded primary wings (`wing_L`, `wing_R`).
 * - Snowy-cream crowned head framed by a stiff jet-black lore mask tapering into
 *   the species-defining drooping chin beard tuft (`fur`).
 * - Bold crimson scleral eye-rings (`eyelid_skin`) encircling piercing golden-amber
 *   `eye_cornea` eyes, and a fierce hooked ivory raptor beak (`glaze`).
 * - Iconic long wedge-shaped charcoal-slate tail (`tail`) and feathered thighs
 *   ending in scaled slate splayed talons grounded flat at y = 0..1 (`leg_L`, `leg_R`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildExoticWildlifeEntry,
  buildExoticWildlifeRig,
  hash3,
} from './exoticWildlifeRigKit.js';

export const ASSET_ID = 'crt_wld_alpine_golden_lammergeier';
export const BIOME_ID = 'alpine_frost_ridge';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.02;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'fur', 'glaze', 'ashlar', 'eyelid_skin', 'eye_cornea']);

export const WILDLIFE_LINK = Object.freeze({
  assetId: ASSET_ID,
  subBiome: BIOME_ID,
  polity: POLITY_ID,
  belt: 'alpine_highland',
  rarityTier: 2,
  trophicRole: 'scavenger',
  activityCycle: 'diurnal',
  climateTags: Object.freeze(['alpine', 'cold', 'highland']),
  subBiomes: Object.freeze([BIOME_ID, 'alpine_snowpeak', 'granite_scree_ridge']),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'accipitrid_bearded_lammergeier',
  archetype: 'alpine_soaring_scavenger',
  intelligenceTier: 'Instinct',
  dignityTier: 'AlpineBoneBreaker',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.96, 0.72, 0.14]),
});

// Bone-local meter coordinates relative to head pivot [1, 31, 4]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.14, 0.0]),
      max: Object.freeze([-0.06, 0.18, 0.08]),
    }),
    center: Object.freeze([-0.08, 0.16, 0.04]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f0b220',
    eyelidHex: '#d12a22',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.14, 0.0]),
      max: Object.freeze([0.1, 0.18, 0.08]),
    }),
    center: Object.freeze([0.08, 0.16, 0.04]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f0b220',
    eyelidHex: '#d12a22',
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
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.15,
  sway: 0.032,
  lateral: 0.016,
  counter: 0.03,
  tailLag: 0.65,
  wingLag: 0.56,
  crestLag: 0.18,
  breathHz: 0.58,
  breath: 0.012,
  curiosity: 0.36,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.38,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'lammergeier_cinder_rust',
    look: Object.freeze({ form: 'cinder_rust', biome: BIOME_ID }),
    summaryZh: '赤金铁羽胡兀鹫：锈金胸羽与雪白鬓冠，深炭灰长翼与猩红眼圈',
  }),
  Object.freeze({
    id: 'lammergeier_frost_white',
    look: Object.freeze({ form: 'frost_white', biome: 'alpine_snowpeak' }),
    summaryZh: '霜雪白胸胡兀鹫：浅霜淡赭胸羽、蓝灰炭色主飞羽与宝石红眼环',
  }),
]);

const P_RUST = Object.freeze({
  rustBright: paint('feather', 0xe68d30, { variance: 0.04 }),
  rustMain: paint('feather', 0xc9621e, { variance: 0.045 }),
  rustDeep: paint('feather', 0x944014, { variance: 0.045 }),
  snowLit: paint('feather', 0xf7f3eb, { variance: 0.025 }),
  snowShade: paint('feather', 0xd6cfc2, { variance: 0.035 }),
  slateLit: paint('feather', 0x525866, { variance: 0.04 }),
  slateMain: paint('feather', 0x353a45, { variance: 0.04 }),
  slateDark: paint('feather', 0x1e2129, { variance: 0.035 }),
  quillSilver: paint('feather', 0x8d95a6, { variance: 0.03 }),
  beardBlack: paint('fur', 0x1d1c20, { variance: 0.035 }),
  beardCharcoal: paint('fur', 0x2f2d34, { variance: 0.04 }),
  beakIvory: paint('glaze', 0xf0e3c7, { variance: 0.025 }),
  beakBase: paint('glaze', 0xb8a88d, { variance: 0.03 }),
  beakTip: paint('glaze', 0x3d342d, { variance: 0.03 }),
  eyeRingHex: 0xd12a22,
  talonScale: paint('ashlar', 0x4b4f57, { variance: 0.04 }),
  talonShade: paint('ashlar', 0x2b2e33, { variance: 0.04 }),
  clawDark: paint('ashlar', 0x16171a, { variance: 0.03 }),
  eyeIris: 0xf0b220,
  eyeLight: 0xffdf6b,
  eyeDark: 0x9e5e08,
  eyePupil: 0x120b05,
  eyeGlint: 0xfffce8,
});

const P_FROST = Object.freeze({
  ...P_RUST,
  rustBright: paint('feather', 0xeee5d5, { variance: 0.03 }),
  rustMain: paint('feather', 0xd9bf96, { variance: 0.04 }),
  rustDeep: paint('feather', 0xb08b5a, { variance: 0.04 }),
  slateLit: paint('feather', 0x627082, { variance: 0.04 }),
  slateMain: paint('feather', 0x3b4654, { variance: 0.04 }),
  slateDark: paint('feather', 0x212833, { variance: 0.035 }),
  eyeRingHex: 0xb81f2c,
});

const LAMMERGEIER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.28], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.45], ry: [-0.72, 0.72], rz: [-0.3, 0.3], bend: 0.85 }),
  wing_L: jointLimits('wing', false, { rx: [-0.5, 0.5], ry: [-0.4, 0.4], rz: [-1.15, 0.35], bend: 1.2 }),
  wing_R: jointLimits('wing', false, { rx: [-0.5, 0.5], ry: [-0.4, 0.4], rz: [-0.35, 1.15], bend: 1.2 }),
  tail: jointLimits('tail', false, { rx: [-0.4, 0.4], ry: [-0.44, 0.44], rz: [-0.2, 0.2], bend: 0.62 }),
});

function attachLammergeierMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isFly = clip === 'fly_flap' || clip === 'fly_glide';
    const isAttack = clip === 'attack' || clip === 'special';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 7.8 : isMove ? 4.6 : 1.5;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isFly ? 0.06 * Math.sin(t * 6.4) : isMove ? 0.018 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.14 : isFly ? 0.36 : isAttack ? 0.28 * Math.sin(actionT * 5.0) : isMove ? 0.06 * Math.sin(t * freq * 2) : 0.018 * Math.sin(t * 1.4);
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.52 + 0.10 * Math.sin(t * 2.9);
          r.x = 0.36 + 0.12 * Math.sin(t * 7.6);
          r.z = -0.14;
        } else {
          r.y = isSleep ? 0.45 : isAttack ? 0.18 * Math.sin(actionT * 4.2) : 0.24 * Math.sin(t * 0.85);
          r.x = isSleep ? 0.26 : isFly ? -0.22 : isAttack ? -0.18 : 0.04 * Math.sin(t * 1.5);
          r.z = isSleep ? 0.06 : 0.06 * Math.sin(t * 0.7);
        }
      } else if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 2.9);
          r.z = name === 'wing_L' ? 0.56 + 0.14 * groom : -0.18 - 0.04 * Math.sin(t * 1.4);
        } else {
          const wave = clip === 'fly_flap'
            ? Math.sin(t * 7.2) * 0.68
            : isAttack
              ? Math.sin(actionT * 6.0) * 0.34
              : isMove
                ? Math.sin(t * freq) * 0.12
                : Math.sin(t * 1.4) * 0.03;
          const spread = clip === 'fly_flap' ? -0.62 : clip === 'fly_glide' ? -0.92 : isAttack ? -0.28 : 0;
          r.z = -side * (spread + wave);
        }
      } else if (name === 'tail') {
        r.x = isFly ? -0.2 : isMove ? 0.08 * Math.sin(t * freq) : 0.04 * Math.sin(t * 1.4);
        r.y = isAttack ? 0.22 * Math.sin(actionT * 4.0) : 0.05 * Math.cos(t * 1.1);
      } else if (name.startsWith('leg_')) {
        const phase = name === 'leg_L' ? 0 : Math.PI;
        if (isFly) r.x = -0.52;
        else if (isAttack) r.x = -0.35 * Math.sin(actionT * 5.2);
        else if (isMove) r.x = (clip === 'run' ? 0.34 : 0.22) * Math.sin(t * freq + phase);
        else r.x = 0.01 * Math.sin(t * 1.2);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

function drawSweptRaptorWing(ellipsoid, rod, s, pal) {
  const cx = (u) => 0.5 + s * u;
  // Upper sculpted broad shoulder covert arch
  ellipsoid(cx(7.2), 26.8, 1.2, 3.0, 4.4, 5.2, (x, y, z) => {
    const mx = Math.abs(x - 0.5);
    return y >= 29.0 && mx < 7.8 ? pal.slateLit(x, y, z) : pal.slateMain(x, y, z);
  }, 'feather');

  // Overlapping layered folded covert -> secondary -> long primary flight feathers
  const layers = [
    { u0: 7.4, y0: 27.6, z0: 1.5, u1: 8.6, y1: 18.8, z1: -6.8, rx: 2.3, ry: 2.4, rz: 4.2, mode: 'covert' },
    { u0: 7.8, y0: 23.0, z0: -2.0, u1: 7.2, y1: 14.2, z1: -11.4, rx: 2.1, ry: 2.1, rz: 3.8, mode: 'secondary' },
    { u0: 6.9, y0: 17.6, z0: -6.6, u1: 5.4, y1: 10.6, z1: -16.8, rx: 1.85, ry: 1.75, rz: 3.0, mode: 'primary' },
  ];
  for (const L of layers) {
    rod(
      [
        [cx(L.u0), L.y0, L.z0, L.rx, L.ry, L.rz],
        [cx((L.u0 + L.u1) * 0.5), (L.y0 + L.y1) * 0.5, (L.z0 + L.z1) * 0.5, L.rx * 0.92, L.ry * 0.88, L.rz * 0.88],
        [cx(L.u1), L.y1, L.z1, Math.max(1.3, L.rx * 0.72), Math.max(1.3, L.ry * 0.7), Math.max(1.6, L.rz * 0.65)],
      ],
      (x, y, z, t) => {
        const n = hash3(Math.abs(x - 0.5), y, z);
        if (L.mode === 'covert') {
          if (Math.floor(y) % 3 === 0 && n > 0.62) return pal.quillSilver(x, y, z);
          return t < 0.4 ? pal.slateLit(x, y, z) : pal.slateMain(x, y, z);
        }
        if (L.mode === 'secondary') {
          if (Math.floor(y - z * 0.5) % 4 === 0 && n > 0.52) return pal.quillSilver(x, y, z);
          return t > 0.72 ? pal.slateDark(x, y, z) : pal.slateMain(x, y, z);
        }
        // Long sweeping charcoal-black primary tips with silver feather vane ribs
        if (Math.round(y + z) % 3 === 0 && t < 0.7 && n > 0.58) return pal.slateLit(x, y, z);
        return t > 0.35 ? pal.slateDark(x, y, z) : pal.slateMain(x, y, z);
      },
      'feather',
    );
  }
  // Sharp stepped trailing primary wing-tip feather crossing neatly near tail
  rod(
    [
      [cx(5.6), 12.0, -14.2, 1.5, 1.45, 2.0],
      [cx(4.2), 9.2, -19.2, 1.25, 1.2, 1.8],
    ],
    (x, y, z, t) => (t > 0.4 ? pal.slateDark(x, y, z) : pal.slateMain(x, y, z)),
    'feather',
  );
}

export function buildAlpineGoldenLammergeierVisual(ctx = {}) {
  const form = ctx.look?.form || 'cinder_rust';
  const pal = form === 'frost_white' ? P_FROST : P_RUST;

  return buildExoticWildlifeRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: LAMMERGEIER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachLammergeierMotion,
    sculpt(part) {
      // 1. Broad proud rust-gold raptor chest & deep charcoal-slate dorsal mantle (1 draw: feather)
      part('torso', 'root', [1, 20, 0], [-10, 10, -16], [11, 35, 14], 'feather', ({ ellipsoid, rod }) => {
        // Sloped muscular raptor fuselage rising proud from pelvis toward broad chest
        const stations = [
          { y: 14.5, cz: -6.8, rx: 5.2, ry: 4.0, rz: 4.8 },
          { y: 18.2, cz: -3.2, rx: 6.4, ry: 4.4, rz: 5.8 },
          { y: 22.4, cz: 0.4, rx: 7.0, ry: 4.8, rz: 6.4 },
          { y: 26.8, cz: 2.8, rx: 6.6, ry: 4.4, rz: 5.8 },
          { y: 30.6, cz: 3.8, rx: 5.4, ry: 3.4, rz: 4.6 },
        ];
        for (const st of stations) {
          ellipsoid(0.5, st.y, st.cz, st.rx, st.ry, st.rz, (x, y, z, nx, ny, nz) => {
            const mx = Math.abs(x - 0.5);
            const n = hash3(mx, y, z);
            // Dorsal mantle & back in charcoal-slate with subtle pale feather shaft sheen
            if (nz < -0.18 || (y < 19 && nz < 0.05)) {
              if (Math.floor(y + z * 0.5) % 4 === 0 && n > 0.68) return pal.slateLit(mx, y, z);
              return n > 0.48 ? pal.slateMain(mx, y, z) : pal.slateDark(mx, y, z);
            }
            // Layered hackled rust-gold breast & throat plumage
            if (y >= 26.0 && nz > 0.25 && Math.abs(nx) < 0.72) {
              return n > 0.52 ? pal.rustBright(mx, y, z) : pal.rustMain(mx, y, z);
            }
            if (Math.floor(y) % 3 === 0 && nz > 0.12 && n > 0.62) return pal.rustBright(mx, y, z);
            if (ny < -0.45 || mx > st.rx * 0.78) return pal.rustDeep(mx, y, z);
            return n > 0.45 ? pal.rustMain(mx, y, z) : pal.rustDeep(mx, y, z);
          }, 'feather');
        }
        // Subtle proud ruffed breast-keel hackle crest
        rod(
          [
            [0.5, 29.8, 6.2, 3.6, 2.2, 2.4],
            [0.5, 24.4, 7.6, 4.4, 2.6, 2.6],
            [0.5, 19.6, 4.4, 3.8, 2.6, 2.4],
          ],
          (x, y, z) => (hash3(Math.abs(x - 0.5), y, z) > 0.46 ? pal.rustBright(x, y, z) : pal.rustMain(x, y, z)),
          'feather',
        );
      });

      // 2. Snowy bearded crown, rust-gold hackles, black lore mask & beard, tight crimson eye-rings, hooked ivory beak (5 draws)
      part('head', 'torso', [1, 31, 4], [-8, 26, -6], [9, 47, 19], 'feather', ({ ellipsoid, rod, placeSymmetricLateralEyePair }) => {
        // Thick muscular arched rust-gold neck ruff blending gracefully into snowy bearded crown
        rod(
          [
            [0.5, 29.8, 3.2, 4.4, 3.4, 4.0],
            [0.5, 34.4, 4.0, 3.9, 3.2, 3.9],
            [0.5, 38.2, 4.8, 3.8, 3.0, 4.0],
          ],
          (x, y, z, t) => {
            const mx = Math.abs(x - 0.5);
            const n = hash3(mx, y, z);
            if (t > 0.58 || (t > 0.44 && z >= 5.2 && mx < 2.8)) {
              return n > 0.35 ? pal.snowLit(mx, y, z) : pal.snowShade(mx, y, z);
            }
            if (z < 2.2) return n > 0.5 ? pal.rustDeep(mx, y, z) : pal.rustMain(mx, y, z);
            return n > 0.45 ? pal.rustBright(mx, y, z) : pal.rustMain(mx, y, z);
          },
          'feather',
        );

        // Sleek snowy-white raptor cranium with fierce dark nape transition & proud brow ridges
        ellipsoid(0.5, 39.8, 5.4, 4.5, 4.0, 5.2, (x, y, z, _nx, ny, nz) => {
          const mx = Math.abs(x - 0.5);
          const n = hash3(mx, y, z);
          if (ny < -0.35 && z > 6.4) return pal.beardBlack(mx, y, z);
          if (nz < -0.62 && ny < 0.25) return pal.rustDeep(mx, y, z);
          if (ny > 0.5) return pal.snowLit(mx, y, z);
          return n > 0.4 ? pal.snowLit(mx, y, z) : pal.snowShade(mx, y, z);
        }, 'feather');

        // Sculpted overhanging fierce snowy brow ridges crowning the eye sockets symmetrically
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.5, 41.0, 3.0, 1.35, 1.0, 1.6],
              [0.5 + s * 3.8, 41.2, 6.2, 1.35, 1.0, 1.6],
              [0.5 + s * 3.0, 40.4, 9.0, 1.25, 0.95, 1.35],
            ],
            pal.snowLit,
            'feather',
          );
        }

        // Signature jet-black bandit lore mask running tightly across beak base & temples
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 1.9, 38.6, 9.6, 1.3, 1.15, 1.3],
              [0.5 + s * 3.6, 38.6, 7.8, 1.1, 1.1, 1.25],
              [0.5 + s * 3.8, 38.6, 2.8, 1.05, 1.05, 1.25],
            ],
            (x, y, z) => (hash3(Math.abs(x - 0.5), y, z) > 0.65 ? pal.beardCharcoal(x, y, z) : pal.beardBlack(x, y, z)),
            'fur',
          );
        }

        // Iconic stiff bristly drooping BLACK CHIN BEARD tuft anchored directly into lower jaw (zero air gap!)
        rod(
          [
            [0.5, 37.6, 8.6, 2.2, 1.8, 2.2],
            [0.5, 36.2, 10.6, 1.55, 1.55, 1.65],
            [0.5, 33.8, 12.0, 1.25, 1.35, 1.25],
            [0.5, 31.6, 12.8, 0.95, 1.15, 0.95],
          ],
          (x, y, z, t) => (t > 0.55 ? pal.beardBlack(x, y, z) : pal.beardCharcoal(x, y, z)),
          'fur',
        );

        // Fierce hooked ivory vulture-eagle beak (`glaze`) with crisp dark slate hook tip
        rod(
          [
            [0.5, 38.6, 9.6, 1.75, 1.65, 1.6],
            [0.5, 38.3, 12.6, 1.45, 1.5, 1.5],
            [0.5, 37.4, 14.8, 1.15, 1.3, 1.3],
            [0.5, 35.0, 15.8, 0.95, 1.15, 1.05],
          ],
          (x, y, z, t) => {
            if (t > 0.72) return pal.beakTip(x, y, z);
            if (t < 0.22 && y >= 39.2) return pal.beakBase(x, y, z);
            return pal.beakIvory(x, y, z);
          },
          'glaze',
        );

        // Piercing golden-amber lateral raptor eyes with symmetric depth-2 CRIMSON upper/lower eye-rings (`eyelid_skin`)
        placeSymmetricLateralEyePair({
          xInnerEven: 4,
          yEven: 38,
          zEven: 4,
          width: 4,
          height: 2,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x261210,
          socketBackMat: 'fur',
          ringHex: pal.eyeRingHex,
          ringMat: 'eyelid_skin',
          ringDepth: 2,
          skipRingCorners: true,
          mat: 'eye_cornea',
        });
      });

      // 3-4. Sweeping layered folded charcoal-slate primary wings (1 draw each: feather)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -12 : 4;
        const xHi = s < 0 ? -2 : 13;
        part(`wing_${side}`, 'torso', [s < 0 ? -6 : 7, 26, 2], [xLo, 6, -24], [xHi, 34, 8], 'feather', ({ ellipsoid, rod }) => {
          drawSweptRaptorWing(ellipsoid, rod, s, pal);
        });
      }

      // 5. Iconic long wedge/diamond-tipped charcoal-slate tail (1 draw: feather)
      part('tail', 'torso', [1, 16, -9], [-8, 2, -28], [9, 20, -4], 'feather', ({ box, ellipsoid }) => {
        for (let i = 0; i <= 15; i += 1) {
          const z = -6 - i;
          const y = 16 - Math.floor(i * 0.56);
          // Diamond wedge contour widening cleanly to mid-tail then tapering to a sharp arrow tip
          const hw = i <= 6
            ? 2 + Math.floor(i * 0.48)
            : Math.max(1, Math.round(5.0 - (i - 6) * 0.42));
          box(1 - hw, y - 1, z, hw, y + 1, z, (x, yy, zz) => {
            const ax = Math.abs(x - 0.5);
            if (ax < 1.1 && i < 12) return pal.slateLit(x, yy, zz);
            if (i > 11 || ax >= hw - 0.6) return pal.slateDark(x, yy, zz);
            return Math.floor(i) % 3 === 1 ? pal.slateLit(x, yy, zz) : pal.slateMain(x, yy, zz);
          }, 'feather');
        }
        // Solid anchor bridge inside rump so LOD1 tail never detaches from torso
        ellipsoid(0.5, 16.0, -7.2, 3.2, 2.2, 2.6, pal.slateMain, 'feather');
      });

      // 6-7. Shaggy rust-gold feathered raptor thighs & splayed scaled slate talons grounded flat at y = 0..1 (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 3.5; // +4.0 (R) and -3.0 (L)
        const xLo = s < 0 ? -8 : 0;
        const xHi = s < 0 ? 1 : 9;
        part(`leg_${side}`, 'torso', [Math.round(cx), 15, 0], [xLo, 0, -6], [xHi, 18, 8], 'feather', ({ ellipsoid, rod }) => {
          // Fluffy rust-gold feathered raptor trouser thigh
          ellipsoid(cx, 12.6, 0.2, 2.6, 4.2, 2.8, (x, y, z) => (
            hash3(Math.abs(x - 0.5), y, z) > 0.5 ? pal.rustBright(x, y, z) : pal.rustMain(x, y, z)
          ), 'feather');
          rod(
            [
              [cx, 11.4, 0.2, 2.2, 2.2, 2.2],
              [cx, 6.2, 0.4, 1.8, 1.8, 1.8],
            ],
            pal.rustDeep,
            'feather',
          );
          // Scaled slate tarsus shank bridging smoothly into feathered trouser cuff
          rod(
            [
              [cx, 6.4, 0.4, 1.5, 1.5, 1.5],
              [cx, 1.6, 0.8, 1.45, 1.45, 1.45],
            ],
            (x, y, z) => (y % 2 === 0 ? pal.talonScale(x, y, z) : pal.talonShade(x, y, z)),
            'ashlar',
          );
          // Three bold splayed forward raptor toes grounded flat y = 0..1 with curved black talons
          for (const dx of [-1.8, 0, 1.8]) {
            rod(
              [
                [cx, 1.0, 1.2, 1.05, 1.0, 1.1],
                [cx + dx, 0.9, 4.2, 0.95, 0.95, 1.0],
                [cx + dx * 1.15, 0.7, 5.4, 0.78, 0.8, 0.85],
              ],
              (_x, y, z, t) => (y === 0 || t > 0.7 || z >= 4.8 ? pal.clawDark : pal.talonScale),
              'ashlar',
            );
          }
          // Sturdy rear stabilizing hallux talon grounded y = 0..1
          rod(
            [
              [cx, 1.0, 0.2, 1.05, 1.0, 1.1],
              [cx, 0.8, -2.6, 0.9, 0.9, 1.0],
              [cx, 0.6, -3.6, 0.78, 0.78, 0.82],
            ],
            (_x, y, z, t) => (y === 0 || t > 0.65 || z <= -3.0 ? pal.clawDark : pal.talonShade),
            'ashlar',
          );
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildExoticWildlifeEntry({
  id: ASSET_ID,
  name: '雪峰金胸胡兀鹫',
  nameEn: 'Alpine Golden Lammergeier',
  lore: '盘旋于霜岭铁荆边境绝壁的巨型胡兀鹫。锈金色胸羽如落日熔铁，宽厚炭灰叠翼与长菱尾利于高空滑翔，雪白羽冠间一圈猩红眼环配漆黑颌须，常将兽骨衔向高崖摔碎啄食。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'alpine_snowpeak', 'granite_scree_ridge'],
  tier: 2,
  rarityTier: 2,
  rigCategory: 'winged_drake',
  sizeTier: 'large_alpine_raptor',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.2, y: 0, z: -0.38 }),
    max: Object.freeze({ x: 0.2, y: 0.88, z: 0.38 }),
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
      tag: 'alpine_golden_lammergeier_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.2, y: 0, z: -0.38 }),
        max: Object.freeze({ x: 0.2, y: 0.88, z: 0.38 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'wildlife', 'raptor', 'vulture', 'lammergeier', 'avian', 'winged', 'scavenger', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 4,
    maxHp: 58,
    ac: 14,
    speed: 18.0,
    abilities: { STR: 14, DEX: 16, CON: 13, INT: 3, WIS: 15, CHA: 11 },
    actions: ['raptor_talon_dive', 'wing_gust'],
    xpReward: 180,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'back', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.14, z: -0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1d1c20', eyelidHex: '#d12a22' },
    mouth: { bone: 'head', lipHex: '#f0e3c7', backingHex: '#2b2420' },
    overlays: { eyeGlow01: 0.14, eyeGlowHex: '#f0b220' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  wildlifeLink: WILDLIFE_LINK,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'feather', secondary: 'glaze', fixed: 'eyelid_skin' },
  buildVisual: buildAlpineGoldenLammergeierVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
