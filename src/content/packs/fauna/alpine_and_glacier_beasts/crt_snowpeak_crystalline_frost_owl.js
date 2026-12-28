/**
 * @file src/content/packs/fauna/alpine_and_glacier_beasts/crt_snowpeak_crystalline_frost_owl.js
 * Snowpeak Crystalline Frost Owl (`crt_snowpeak_crystalline_frost_owl`).
 * Biome: `alpine_snowpeak` (vs = 0.03m).
 *
 * Majestic snowy mountain giant great-owl (`winged_drake`, 8 bones, 13 drawCalls):
 * - Perched cleanly upon a stepped alpine granite `stone` crag capped with
 *   sculpted `snow` drifts grounded flat at `minY === 0` at LOD0 & LOD1.
 * - Plump snow-and-silver barred owl body (`feather`) with glowing pale-cyan
 *   `emissive_rune` frost-crest chevron across its proud sternum.
 * - Wide snowy facial disc, sweeping thick great-horned ear-tufts tipped with
 *   glowing pale-cyan `emissive_rune` frost crystals, hooked obsidian-ivory
 *   beak (`glaze`), and large symmetric golden-amber `eye_cornea` eyes.
 * - Dramatic half-spread barred snow-and-silver wings with 6 fanned primary
 *   finger feathers each and densely feathered gripping talons seated solidly
 *   on the crag summit.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildAlpineBeastEntry,
  buildAlpineBeastRig,
} from './alpineBeastsRigKit.js';

export const ASSET_ID = 'crt_snowpeak_crystalline_frost_owl';
export const BIOME_ID = 'alpine_snowpeak';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'emissive_rune', 'glaze', 'stone', 'snow', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_strigid_spirit',
  archetype: 'avian_raptor',
  intelligenceTier: 'Medium',
  dignityTier: 'AlpineFrostGuardian',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.72,
  moodTint: Object.freeze([1.0, 0.78, 0.2]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.24, 0.12, 0.18]),
      max: Object.freeze([-0.12, 0.24, 0.30]),
    }),
    center: Object.freeze([-0.18, 0.18, 0.24]),
    facing: Object.freeze([-0.2, 0, 0.98]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffc436',
    eyelidHex: '#526278',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.12, 0.18]),
      max: Object.freeze([0.24, 0.24, 0.30]),
    }),
    center: Object.freeze([0.18, 0.18, 0.24]),
    facing: Object.freeze([0.2, 0, 0.98]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffc436',
    eyelidHex: '#526278',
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
  'attack_wing_gust',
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
  idle: 'perch',
  strideHz: 1.4,
  sway: 0.025,
  lateral: 0.012,
  counter: 0.032,
  tailLag: 0.78,
  wingLag: 0.56,
  crestLag: 0.25,
  breathHz: 0.38,
  breath: 0.01,
  curiosity: 0.36,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'frost_owl_snow_silver',
    look: Object.freeze({ form: 'snow_silver', biome: BIOME_ID }),
    summaryZh: '晶冠雪峰巨鸮：霜白银纹展翼、苍青冰冠羽耳与金琥珀锐目',
  }),
  Object.freeze({
    id: 'frost_owl_glacier_ash',
    look: Object.freeze({ form: 'glacier_ash', biome: BIOME_ID }),
    summaryZh: '寒岚灰银巨鸮：月灰斑纹巨翼、天青霜冠与赤金圆目',
  }),
]);

const P_SNOW = Object.freeze({
  plumagePure: paint('feather', 0xf0f4f7, { variance: 0.02 }),
  plumageSnow: paint('feather', 0xdde6ee, { variance: 0.03 }),
  plumageSilver: paint('feather', 0xa6b6c7, { variance: 0.04 }),
  plumageSlate: paint('feather', 0x5c6e82, { variance: 0.05 }),
  plumageAbyss: paint('feather', 0x263242, { variance: 0.04 }),
  beakLight: paint('glaze', 0x627080, { variance: 0.04 }),
  beakDark: paint('glaze', 0x232b36, { variance: 0.03 }),
  cyanCore: 0xeaffff,
  cyanBright: 0x72ebff,
  cyanDeep: 0x2899db,
  cragDark: paint('ashlar', 0x3b4452, { courseH: 4, blockW: 8, variance: 0.06 }),
  cragMid: paint('ashlar', 0x586475, { courseH: 4, blockW: 8, variance: 0.06 }),
  cragLit: paint('ashlar', 0x788699, { courseH: 4, blockW: 8, variance: 0.05 }),
  snowCap: paint('plaster', 0xedf2f7, { variance: 0.03 }),
  snowShade: paint('plaster', 0xc9d7e6, { variance: 0.04 }),
  talonDark: 0x252c36,
  eyeIris: 0xffc436,
  eyePupil: 0x171412,
  eyeGlint: 0xfffce0,
});

const P_ASH = Object.freeze({
  ...P_SNOW,
  plumagePure: paint('feather', 0xdde4eb, { variance: 0.03 }),
  plumageSnow: paint('feather', 0xbac7d4, { variance: 0.04 }),
  plumageSilver: paint('feather', 0x8092a6, { variance: 0.05 }),
  plumageSlate: paint('feather', 0x415063, { variance: 0.05 }),
  eyeIris: 0xffa02e,
});

const OWL_LIMITS = Object.freeze({
  perch: jointLimits('torso', true, { rx: [0, 0], ry: [0, 0], rz: [0, 0], bend: 0.01 }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.38], ry: [-0.88, 0.88], rz: [-0.28, 0.28], bend: 0.96 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.52 }),
  wing_L: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.85, 0.65], bend: 0.92 }),
  wing_R: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.65, 0.85], bend: 0.92 }),
});

function drawHalfSpreadFrostWing(point, rod, s, pal) {
  // Inner broad cambered covert arch rising cleanly out of owl shoulder (u = 4..24)
  for (let u = 4; u <= 24; u += 1) {
    const ut = (u - 4) / 20;
    const yLead = 36.5 + Math.sin(ut * Math.PI * 0.72) * 12.5;
    const zLead = 5.5 - ut * 3.0;
    const chord = 17.5 + ut * 5.0;
    for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
      const zt = dz / Math.max(1, chord);
      const z = Math.round(zLead - dz);
      const y = Math.round(yLead + Math.sin(zt * Math.PI) * 2.0 - zt * 8.5 - ut * 2.5);
      const bar = Math.floor((dz + u * 0.2) / 3.0) % 2 === 0;
      const isTrail = dz >= chord - 3.2;
      const col = isTrail
        ? pal.plumageAbyss
        : dz <= 4
          ? pal.plumagePure
          : bar
            ? pal.plumageSilver
            : pal.plumageSnow;
      point(s * u, y, z, col, 'feather');
      point(s * u, y - 1, z, col, 'feather');
      point(s * u, y - 2, z, isTrail ? pal.plumageSlate : pal.plumageSilver, 'feather');
      if (dz <= 6 || ut < 0.45) point(s * u, y + 1, z, dz <= 3 ? pal.plumagePure : pal.plumageSnow, 'feather');
    }
  }

  // Drooped half-spread outer mantle curving outward & down like a perched great-owl display
  for (let u = 22; u <= 37; u += 1) {
    const ut = (u - 22) / 15;
    const yLead = 47.0 - ut * 9.0;
    const zLead = 2.5 - ut * 6.5;
    const chord = 19.5 * (1 - ut * 0.36) + 3.0;
    for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
      const zt = dz / Math.max(1, chord);
      const z = Math.round(zLead - dz);
      const y = Math.round(yLead + Math.sin(zt * Math.PI) * 1.4 - zt * 11.0);
      const bar = Math.floor((dz + ut * 4) / 3.2) % 2 === 0;
      const isTip = dz >= chord - 3.2;
      const col = isTip ? pal.plumageAbyss : dz <= 4 ? pal.plumageSnow : bar ? pal.plumageSlate : pal.plumageSilver;
      point(s * u, y, z, col, 'feather');
      point(s * u, y - 1, z, col, 'feather');
      if (dz <= 5) point(s * u, y + 1, z, pal.plumagePure, 'feather');
    }
  }

  // 6 broad fanned snowy-owl primary finger feathers (2-3 vox thick, rock-solid LOD1!)
  const primaries = [
    [35, 0.55, 44, 41, -11],
    [34, 0.65, 45, 35, -16],
    [32, 0.72, 43, 29, -20],
    [29, 0.76, 39, 24, -22],
    [26, 0.80, 34, 21, -23],
    [22, 0.82, 29, 19, -22],
  ];
  for (const [u0, zFrac, u1, y1, z1] of primaries) {
    const ut0 = (u0 - 22) / 15;
    const yLead0 = 47.0 - ut0 * 9.0;
    const zLead0 = 2.5 - ut0 * 6.5;
    const chord0 = 19.5 * (1 - ut0 * 0.36) + 3.0;
    const dz0 = Math.min(chord0 - 1, chord0 * zFrac);
    const zt0 = dz0 / Math.max(1, chord0);
    const y0 = yLead0 + Math.sin(zt0 * Math.PI) * 1.4 - zt0 * 11.0;
    const z0 = zLead0 - dz0;
    rod(
      [
        [s * u0, y0, z0, 2.0],
        [s * ((u0 + u1) * 0.5), (y0 + y1) * 0.5, (z0 + z1) * 0.5, 1.85],
        [s * u1, y1, z1, 1.6],
      ],
      (_x, _y, _z, t) => (t > 0.66 ? pal.plumageAbyss : t > 0.38 ? pal.plumageSlate : pal.plumageSilver),
      'feather',
    );
  }
}

function attachOwlMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlap = clip === 'fly_flap' || clip === 'attack_wing_gust';
    const breath = Math.sin(t * 2.0);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root' || name === 'perch') continue;

      if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 2.9);
          r.z = name === 'wing_L' ? 0.54 + 0.14 * groom : -0.18 - 0.04 * breath;
        } else {
          const wave = isFlap ? Math.sin(t * 6.5) * 0.42 : clip === 'fly_glide' ? Math.sin(t * 1.9) * 0.08 : Math.sin(t * 1.4) * 0.05;
          const spread = clip === 'sleep' ? 0.38 : isFlap ? -0.14 : 0.02;
          r.z = -side * (spread + wave);
        }
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.54 + 0.10 * Math.sin(t * 2.9);
          r.x = 0.36 + 0.12 * Math.sin(t * 7.4);
          r.z = -0.14;
        } else if (clip === 'attack' || clip === 'special') r.x = 0.16 * Math.sin(actionT * 5.0);
        else if (clip === 'sleep') r.x = 0.24;
        else { r.y = 0.28 * Math.sin(t * 0.9); r.x = -0.04 * breath; }
      } else if (name === 'tail') {
        r.x = 0.08 * Math.sin(t * 1.7);
        r.y = 0.1 * Math.sin(t * 2.1);
      } else if (name === 'torso') {
        r.x = clip === 'attack' ? 0.12 * Math.sin(actionT * 4.5) : 0.02 * breath;
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildSnowpeakCrystallineFrostOwlVisual(ctx = {}) {
  const form = ctx.look?.form || 'snow_silver';
  const pal = form === 'glacier_ash' ? P_ASH : P_SNOW;

  return buildAlpineBeastRig({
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
      // 1. Asymmetric jagged alpine granite snow-crag outcrop grounded solid at y = 0..2 (2 draws: stone + snow)
      part('perch', 'root', [0, 0, 0], [-20, 0, -18], [20, 22, 18], 'stone', ({ ellipsoid }) => {
        // Broad irregular stepped granite anchor mounds flush with y = 0..3 (zero bricky corners!)
        ellipsoid(-4.0, 2.2, 1.5, 11.8, 3.6, 9.2, (x, y, z) => (y <= 1 ? pal.cragDark(x, y, z) : pal.cragMid(x, y, z)), 'stone');
        ellipsoid(5.0, 2.0, -3.0, 9.4, 3.2, 8.0, (x, y, z) => (y <= 1 ? pal.cragDark(x, y, z) : pal.cragMid(x, y, z)), 'stone');
        // Angular offset split rock buttresses rising diagonally to high perch pinnacle
        ellipsoid(-3.2, 8.0, -0.5, 9.6, 6.8, 7.6, (x, y, z) => (
          y >= 11 || z >= 4 ? pal.cragLit(x, y, z) : x <= -7 ? pal.cragDark(x, y, z) : pal.cragMid(x, y, z)
        ), 'stone');
        ellipsoid(6.0, 6.4, -2.5, 6.4, 5.2, 6.2, (x, y, z) => (z >= 2 ? pal.cragLit(x, y, z) : pal.cragDark(x, y, z)), 'stone');
        ellipsoid(1.5, 12.5, 0.5, 9.5, 5.6, 7.6, (x, y, z) => (
          y >= 15 ? pal.cragLit(x, y, z) : x <= -5 ? pal.cragDark(x, y, z) : pal.cragMid(x, y, z)
        ), 'stone');
        // Diagonal stepped wind-drifted snow caps across crag shelves (asymmetric organic Alpine silhouette!)
        ellipsoid(0.5, 16.5, 1.0, 8.8, 2.3, 6.4, (x, y, z) => (y >= 17 ? pal.snowCap(x, y, z) : pal.snowShade(x, y, z)), 'snow');
        ellipsoid(-8.0, 10.6, 2.0, 5.0, 2.0, 4.4, pal.snowCap, 'snow');
        ellipsoid(8.0, 8.8, -1.5, 5.0, 2.0, 4.6, pal.snowShade, 'snow');
        ellipsoid(-3.0, 3.8, 7.6, 7.0, 1.9, 4.0, pal.snowCap, 'snow');
        ellipsoid(5.5, 3.0, 3.8, 4.5, 1.6, 3.5, pal.snowShade, 'snow');
      });

      // 2. Plump proud barred snowy-owl torso + glowing pale-cyan frost-crest chest sigil (2 draws)
      part('torso', 'root', [0, 30, 0], [-14, 18, -16], [14, 48, 16], 'feather', ({ ellipsoid, rod }) => {
        ellipsoid(0, 32, 0, 10.6, 12.2, 10.2, (x, y, z) => {
          if (z >= 4 && Math.abs(x) <= 7) {
            const bar = Math.floor(y / 3.0) % 2 === 0;
            return bar ? pal.plumagePure(x, y, z) : pal.plumageSilver(x, y, z);
          }
          if (z <= -3) return Math.floor((y + x * 0.4) / 3) % 2 === 0 ? pal.plumageSlate(x, y, z) : pal.plumageSilver(x, y, z);
          return pal.plumageSnow(x, y, z);
        }, 'feather');
        // Proud puffed snowy owl chest breastwork
        ellipsoid(0, 36.5, 4.5, 8.8, 7.6, 7.2, (x, y, z) => (
          Math.floor(y / 2.8) % 2 === 0 ? pal.plumagePure(x, y, z) : pal.plumageSnow(x, y, z)
        ), 'feather');

        // Glowing pale-cyan frost-crest chevron sigil nested on upper sternum (`emissive_rune`, 2+ vox thick!)
        rod(
          [
            [-4.2, 39.0, 9.8, 1.45],
            [0.0, 34.0, 11.4, 1.75],
            [4.2, 39.0, 9.8, 1.45],
          ],
          (x, y) => (Math.abs(x) <= 1.2 && y <= 36 ? pal.cyanCore : pal.cyanBright),
          'emissive_rune',
        );
      });

      // 3. Broad snowy great-owl head + facial disc + glowing ear-tuft crests + hooked beak + golden eyes (4 draws)
      part('head', 'torso', [0, 42, 3], [-18, 38, -10], [18, 66, 22], 'feather', ({ ellipsoid, rod, bridge, sweep, placeSymmetricEyePair }) => {
        // Thick fluffy snowy owl neck collar & full rounded barred cranium
        ellipsoid(0, 44.5, 3.0, 7.8, 5.0, 7.2, pal.plumageSnow, 'feather');
        ellipsoid(0, 50.5, 3.2, 9.8, 8.0, 9.2, (x, y, z) => {
          if (z <= -1) return Math.floor((y + Math.abs(x) * 0.45) / 2.8) % 2 === 0 ? pal.plumageSilver(x, y, z) : pal.plumageSlate(x, y, z);
          if (y >= 55) return pal.plumageSilver(x, y, z);
          return pal.plumagePure(x, y, z);
        }, 'feather');

        for (const s of [-1, 1]) {
          // Heart-shaped bright snowy facial disc ringed by slate-silver feathers
          ellipsoid(s * 4.4, 50.5, 9.4, 5.0, 5.4, 2.8, (x, y, z) => {
            const d = Math.hypot((x - s * 4.4) / 5.0, (y - 50.5) / 5.4);
            return d > 0.78 ? pal.plumageSlate(x, y, z) : pal.plumagePure(x, y, z);
          }, 'feather');

          // Bold swept feathered ear-tufts (3 vox thick!)
          rod(
            [
              [s * 5.2, 55.0, 7.0, 2.2],
              [s * 10.2, 59.0, 4.5, 2.0],
              [s * 14.5, 62.5, 2.5, 1.7],
            ],
            (x, y, z, t) => (t > 0.6 ? pal.plumageSlate(x, y, z) : t > 0.25 ? pal.plumageSilver(x, y, z) : pal.plumagePure(x, y, z)),
            'feather',
          );
          // Glowing pale-cyan crystalline frost-crest accent hugging each ear-tuft & brow (`emissive_rune`)
          rod(
            [
              [s * 2.8, 56.0, 8.8, 1.4],
              [s * 7.0, 58.8, 6.2, 1.4],
              [s * 10.5, 62.0, 3.8, 1.3],
            ],
            (_x, _y, _z, t) => (t < 0.4 ? pal.cyanCore : t < 0.78 ? pal.cyanBright : pal.cyanDeep),
            'emissive_rune',
          );
          // Subtle angled owl brow ridge framing eyes cleanly from above (never overhanging +Z)
          bridge(s * 2, 54, 11, s * 8, 55, 10, 'feather', pal.plumageSlate, 1);
        }

        // Central crown crystal crest spire
        rod(
          [
            [0, 56.5, 7.5, 1.5],
            [0, 61.0, 5.5, 1.35],
          ],
          (_x, _y, _z, t) => (t > 0.5 ? pal.cyanCore : pal.cyanBright),
          'emissive_rune',
        );

        // Large fierce golden-amber owl eyes (even-aligned 4x4x2 with crisp dark pupils & glint!)
        placeSymmetricEyePair({
          xEven: 4,
          yEven: 50,
          zEven: 12,
          width: 4,
          height: 4,
          depth: 2,
          face: 'z',
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_luminous',
        });

        // Fierce hooked obsidian-slate raptor beak (`glaze`, 2+ vox thick!)
        sweep(
          [
            { x: 0, y: 49.5, z: 11.5, rx: 2.3, ry: 2.6 },
            { x: 0, y: 48.0, z: 14.5, rx: 1.8, ry: 2.1 },
            { x: 0, y: 45.2, z: 16.0, rx: 1.35, ry: 1.5 },
            { x: 0, y: 43.2, z: 15.2, rx: 1.1, ry: 1.2 },
          ],
          (_x, y, z) => ({
            color: y <= 46 || z >= 15.5 ? pal.beakDark(0, y, z) : pal.beakLight(0, y, z),
            mat: 'glaze',
          }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-5. Dramatic half-spread barred snowy great-owl wings (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -48 : 4;
        const xHi = s < 0 ? -4 : 48;
        part(`wing_${side}`, 'torso', [s * 8, 36, 2], [xLo, 14, -26], [xHi, 54, 10], 'feather', ({ point, rod }) => {
          drawHalfSpreadFrostWing(point, rod, s, pal);
        });
      }

      // 6. Broad silver-barred snowy fan tail draping behind granite crag (1 draw)
      part('tail', 'torso', [0, 26, -8], [-12, 10, -32], [12, 32, -4], 'feather', ({ ellipsoid, rod }) => {
        ellipsoid(0, 24, -12, 6.2, 4.2, 6.4, pal.plumageSnow, 'feather');
        for (const s of [-1, -0.5, 0, 0.5, 1]) {
          rod(
            [
              [s * 3.8, 24.0, -10.5, 2.0],
              [s * 7.2, 19.0, -19.5, 1.9],
              [s * 9.0, 14.0, -27.5, 1.65],
            ],
            (_x, _y, _z, t) => (t > 0.72 ? pal.plumageAbyss : Math.floor(t * 6) % 2 === 0 ? pal.plumageSilver : pal.plumagePure),
            'feather',
          );
        }
      });

      // 7-8. Densely feathered owl trousers + hooked dark slate talons clutching granite snow-crag (2 draws)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const xHip = s * 4.5;
        const xLo = Math.min(s * 0, s * 12);
        const xHi = Math.max(s * 0, s * 12);
        part(`leg_${side}`, 'torso', [xHip, 24, 1], [xLo, 14, -8], [xHi, 28, 10], 'feather', ({ rod, point }) => {
          rod(
            [
              [xHip, 26.0, 0.5, 4.2],
              [xHip, 21.0, 1.0, 3.6],
              [xHip, 17.5, 1.5, 2.9],
            ],
            (x, y, z) => (y >= 20 ? pal.plumagePure(x, y, z) : pal.plumageSilver(x, y, z)),
            'feather',
          );
          // Dark slate talons firmly seated 2 vox deep into granite crag ledge (y = 16..18)
          const toes = [[0, 6.2], [-3.2, 4.8], [3.2, 4.8], [0, -3.5]];
          for (const [ox, oz] of toes) {
            rod(
              [
                [xHip, 18.0, 1.5, 1.35],
                [xHip + ox * 0.75, 17.2, 1.5 + oz * 0.75, 1.25],
                [xHip + ox, 15.8, 1.5 + oz, 1.15],
              ],
              pal.talonDark,
              'feather',
            );
          }
          point(xHip, 16, 1, pal.talonDark, 'feather');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAlpineBeastEntry({
  id: ASSET_ID,
  name: '雪峰晶冠巨鸮',
  nameEn: 'Snowpeak Crystalline Frost Owl',
  lore: '栖息于绝峰花岗岩雪崖的巨型冰羽大角鸮。银白条纹巨翼半展如霜云，羽耳与胸脊萦绕苍青冰晶符纹，金琥珀巨目俯瞰群山风雪，利爪紧扣雪岩峭壁。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_snowpeak', 'highland_ridge'],
  tier: 3,
  rigCategory: 'winged_drake',
  sizeTier: 'large_perched_raptor',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.395, y: 0, z: -0.705 }),
    max: Object.freeze({ x: 1.395, y: 1.95, z: 0.705 }),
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
      tag: 'frost_owl_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.72, y: 0, z: -0.84 }),
        max: Object.freeze({ x: 0.72, y: 1.92, z: 0.54 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5700,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'creature', 'owl', 'frost', 'alpine', 'snowpeak', 'winged', 'perched', BIOME_ID],
  combatStats: {
    level: 6,
    maxHp: 116,
    ac: 15,
    speed: 18.0,
    abilities: { STR: 14, DEX: 18, CON: 14, INT: 8, WIS: 18, CHA: 13 },
    actions: ['frost_wing_gust', 'silent_talon_dive', 'glacier_gaze'],
    xpReward: 820,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.30, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -0.78, y: 0.22, z: -0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 0.78, y: 0.22, z: -0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#263242', eyelidHex: '#526278' },
    mouth: { bone: 'head', lipHex: '#627080', backingHex: '#1f252e' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#72ebff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'feather', secondary: 'emissive_rune', fixed: 'stone' },
  buildVisual: buildSnowpeakCrystallineFrostOwlVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
