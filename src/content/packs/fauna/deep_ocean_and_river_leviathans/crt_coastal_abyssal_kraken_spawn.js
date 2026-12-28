/**
 * @file src/content/packs/fauna/deep_ocean_and_river_leviathans/crt_coastal_abyssal_kraken_spawn.js
 * Coastal Abyssal Kraken Spawn (`crt_coastal_abyssal_kraken_spawn`).
 * Biome: `coastal_saltmarsh_harbor` (vs = 0.032m).
 *
 * Multi-tentacled indigo-and-coral reef kraken (`arachnid`, 6 bones, 14 drawCalls):
 * - Bulbous swept-back ridged cephalopod mantle (`scale`) lined with wavy
 *   rose-coral lateral swimming fins, dorsal coral spire crests (`glaze`), and
 *   pulsing bioluminescent cyan flank stripes (`emissive_rune`).
 * - Armored cephalopod head-collar facing +Z with heavy indigo brow hood,
 *   curved ivory parrot beak (`glaze`), and large symmetric even-aligned bright
 *   amber eyes (`emissive_rune`).
 * - Eight sprawling indigo-and-coral tentacles distributed across four
 *   articulated paired limb bones (`leg_FL`, `leg_FR`, `leg_BL`, `leg_BR`),
 *   grounded flat at y = 0..2 with glowing bioluminescent cyan `emissive_rune`
 *   suction spots along the coils.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildLeviathanCreatureEntry,
  buildLeviathanCreatureRig,
  hash3,
} from './leviathanRigKit.js';

export const ASSET_ID = 'crt_coastal_abyssal_kraken_spawn';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['scale', 'skin_living', 'glaze', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cephalopod_leviathan',
  archetype: 'multi_tentacle_kraken',
  intelligenceTier: 'Low',
  dignityTier: 'CoastalReefApex',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Horizontal',
  nocturnalDilate: true,
  nightGlow: 0.92,
  moodTint: Object.freeze([1.0, 0.72, 0.16]),
});

// Relative to `head` pivot [0, 14, 4]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.256, 0.0, 0.192]),
      max: Object.freeze([-0.128, 0.064, 0.288]),
    }),
    center: Object.freeze([-0.192, 0.032, 0.24]),
    facing: Object.freeze([-0.42, 0.05, 0.9]),
    voxelSize: VS,
    pupilShape: 'Horizontal',
    irisHex: '#ffba2e',
    eyelidHex: '#231c4f',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.128, 0.0, 0.192]),
      max: Object.freeze([0.256, 0.064, 0.288]),
    }),
    center: Object.freeze([0.192, 0.032, 0.24]),
    facing: Object.freeze([0.42, 0.05, 0.9]),
    voxelSize: VS,
    pupilShape: 'Horizontal',
    irisHex: '#ffba2e',
    eyelidHex: '#231c4f',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_charge',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.15,
  sway: 0.042,
  lateral: 0.03,
  counter: 0.05,
  breathHz: 0.44,
  breath: 0.018,
  curiosity: 0.24,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'kraken_indigo_coral',
    look: Object.freeze({ form: 'indigo_coral', biome: BIOME_ID }),
    summaryZh: '渊蓝珊冠海妖幼体：靛紫脊膜外套、绯红珊鳍与骨喙、荧光青吸盘与琥珀横瞳',
  }),
  Object.freeze({
    id: 'kraken_midnight_orchid',
    look: Object.freeze({ form: 'midnight_orchid', biome: BIOME_ID }),
    summaryZh: '夜潮兰珊海妖幼体：墨靛玄壳、紫玫瑰珊翼、冰蓝吸盘光点与金橙巨眼',
  }),
]);

const P_INDIGO = Object.freeze({
  indigoDeep: paint('scale', 0x16143d, { variance: 0.05 }),
  indigoMid: paint('scale', 0x2a2566, { variance: 0.06 }),
  indigoBright: paint('scale', 0x454194, { variance: 0.05 }),
  skinDeep: paint('plaster', 0x1f1b4d, { variance: 0.05 }),
  skinMid: paint('plaster', 0x35317a, { variance: 0.06 }),
  skinLit: paint('plaster', 0x5652a8, { variance: 0.05 }),
  coralDark: paint('glaze', 0x9e324a, { variance: 0.05 }),
  coralMid: paint('glaze', 0xd95968, { variance: 0.05 }),
  coralBright: paint('glaze', 0xf08c84, { variance: 0.04 }),
  coralSkin: paint('plaster', 0xc95567, { variance: 0.05 }),
  coralSkinTip: paint('plaster', 0xe88a87, { variance: 0.04 }),
  beakIvory: paint('glaze', 0xebe0c7, { variance: 0.03 }),
  beakTip: paint('glaze', 0xb8a384, { variance: 0.04 }),
  cyanGlow: 0x36f5eb,
  cyanCore: 0xc2fffb,
  eyeCore: 0xfff5b8,
  eyeAmber: 0xffb326,
  eyeRim: 0xc96210,
  eyePupil: 0x261208,
});

const P_ORCHID = Object.freeze({
  ...P_INDIGO,
  indigoDeep: paint('scale', 0x121c38, { variance: 0.05 }),
  indigoMid: paint('scale', 0x213566, { variance: 0.06 }),
  indigoBright: paint('scale', 0x3b5899, { variance: 0.05 }),
  skinDeep: paint('plaster', 0x19254a, { variance: 0.05 }),
  skinMid: paint('plaster', 0x2b4075, { variance: 0.06 }),
  skinLit: paint('plaster', 0x4b68ad, { variance: 0.05 }),
  coralDark: paint('glaze', 0x7d295c, { variance: 0.05 }),
  coralMid: paint('glaze', 0xb84688, { variance: 0.05 }),
  coralBright: paint('glaze', 0xe07cb4, { variance: 0.04 }),
  coralSkin: paint('plaster', 0xa6427d, { variance: 0.05 }),
  coralSkinTip: paint('plaster', 0xd67ab0, { variance: 0.04 }),
  cyanGlow: 0x4ce0ff,
});

const KRAKEN_LIMITS = Object.freeze({
  head: jointLimits('torso', true, { rx: [-0.14, 0.14], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.28 }),
  mantle: jointLimits('head', false, { rx: [-0.28, 0.28], ry: [-0.24, 0.24], rz: [-0.18, 0.18], bend: 0.38 }),
  leg_FL: jointLimits('limb', false, { rx: [-0.22, 0.22], ry: [-0.3, 0.3], rz: [-0.16, 0.16], bend: 0.36 }),
  leg_FR: jointLimits('limb', false, { rx: [-0.22, 0.22], ry: [-0.3, 0.3], rz: [-0.16, 0.16], bend: 0.36 }),
  leg_BL: jointLimits('limb', false, { rx: [-0.18, 0.18], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.32 }),
  leg_BR: jointLimits('limb', false, { rx: [-0.18, 0.18], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.32 }),
});

function attachKrakenMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const wave = Math.sin(t * 2.1);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      if (name === 'root') continue;

      const isLeft = name.endsWith('L');
      const side = isLeft ? -1 : 1;
      const isFront = name.includes('_F');

      if (name === 'head') {
        if (clip === 'walk' || clip === 'run' || clip === 'prowl') {
          const pace = clip === 'run' ? 4.2 : 2.5;
          r.y = 0.08 * Math.sin(t * pace);
          p.y = b.y + VS * 0.45 * Math.abs(Math.sin(t * pace));
        } else if (clip === 'attack' || clip === 'attack_charge') {
          const surge = Math.sin(actionT * 4.8);
          r.x = 0.08 * surge;
          p.z = b.z + VS * 1.2 * Math.max(0, surge);
        } else if (clip === 'hit_flinch' || clip === 'stagger') {
          r.z = 0.08 * Math.sin(actionT * 7.2);
          p.z = b.z - VS * 0.6;
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.85));
          r.x = 0.1 * e;
        } else {
          r.y = 0.05 * Math.sin(t * 1.1);
        }
      } else if (name === 'mantle') {
        if (clip === 'special') {
          r.x = -0.18 + 0.12 * Math.sin(actionT * 4.5);
          r.z = 0.09 * Math.sin(actionT * 3.0);
        } else if (clip === 'attack' || clip === 'attack_charge') {
          r.x = 0.14 * Math.sin(actionT * 4.8);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.85));
          r.x = 0.25 * e;
          r.z = 0.16 * e;
        } else {
          r.x = -0.04 + 0.07 * wave;
          r.z = 0.05 * Math.cos(t * 1.5);
        }
      } else if (name.startsWith('leg_')) {
        const phase = (isFront ? 0 : Math.PI * 0.5) + (isLeft ? 0 : Math.PI);
        if (clip === 'walk' || clip === 'run' || clip === 'prowl') {
          const pace = clip === 'run' ? 4.4 : 2.6;
          r.y = 0.18 * Math.sin(t * pace + phase);
        } else if (clip === 'attack' || clip === 'attack_charge') {
          const lash = Math.sin(actionT * 5.2 + (isLeft ? 0 : 0.7));
          r.y = isFront ? side * -0.22 * lash : side * 0.08 * lash;
          r.x = clip === 'attack_charge'
            ? (isFront ? 0.24 * lash : 0.14 * Math.sin(actionT * 5.2 + phase))
            : (isFront ? -0.10 * Math.max(0, lash) : 0);
        } else if (clip === 'special') {
          r.y = 0.2 * Math.sin(actionT * 3.8 + phase);
        } else if (clip === 'backstep') {
          r.y = side * 0.1 * Math.sin(actionT * 4.0);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.85));
          r.y = side * 0.12 * e;
        } else {
          r.y = 0.09 * Math.sin(t * 1.8 + phase);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

function drawTentacleArm(rod, ellipsoid, box, nodes, pal, suctionIndices, raisedTip = false) {
  rod(
    nodes,
    (x, y, z, t) => {
      if (t > 0.72) {
        return y % 2 === 0 ? pal.coralSkinTip(x, y, z) : pal.coralSkin(x, y, z);
      }
      if (y <= 2 || Math.sin(t * 18.0) > 0.72) {
        return pal.coralSkin(x, y, z);
      }
      if (hash3(x, y, z) > 0.72) return pal.skinLit(x, y, z);
      return y >= 5 ? pal.skinMid(x, y, z) : pal.skinDeep(x, y, z);
    },
    'skin_living',
  );

  // Even-aligned glowing bioluminescent cyan suction pads clearly visible along flanks & coil crests
  for (const idx of suctionIndices) {
    const n = nodes[idx];
    if (!n) continue;
    const sx = Math.floor(n[0] / 2) * 2;
    const sy = Math.max(0, Math.floor((n[1] - (raisedTip && idx >= nodes.length - 2 ? 0 : 1)) / 2) * 2);
    const sz = Math.floor(n[2] / 2) * 2;
    const padColor = (x, y, z) => (hash3(x, y, z) > 0.6 ? pal.cyanCore : pal.cyanGlow);
    // Anchor suction pad directly onto side/bottom of coil to guarantee 6-connectivity
    const signX = n[0] < 0 ? -1 : 1;
    box(sx, sy, sz, sx + 1, sy + 1, sz + 1, padColor, 'emissive_rune');
    box(sx + signX, sy + 1, sz, sx + signX, sy + 2, sz + 1, pal.cyanGlow, 'emissive_rune');
  }
  // Ensure thick grounded tentacle pad for clean LOD1 retention
  if (!raisedTip) {
    const last = nodes[nodes.length - 1];
    ellipsoid(last[0], 1.5, last[2], 2.8, 1.8, 2.8, pal.coralSkin, 'skin_living');
  }
}

export function buildCoastalAbyssalKrakenSpawnVisual(ctx = {}) {
  const form = ctx.look?.form || 'indigo_coral';
  const pal = form === 'midnight_orchid' ? P_ORCHID : P_INDIGO;

  return buildLeviathanCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'arachnid',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: KRAKEN_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachKrakenMotion,
    sculpt(part) {
      // 1. Armored cephalopod head-collar + brow hood + curved ivory beak + bright amber eyes (3 draws)
      part('head', 'root', [0, 14, 4], [-14, 0, -10], [14, 24, 19], 'skin_living', ({ ellipsoid, box, rod, stampEvenEye }) => {
        // Solid central grounded base cushion bridging all 4 tentacle roots & pinning minY === 0
        box(-8, 0, -6, 8, 5, 6, (x, y, z) => (y <= 1 ? pal.coralSkin(x, y, z) : pal.skinDeep(x, y, z)), 'skin_living');
        ellipsoid(0, 10.5, 2.5, 10.5, 7.8, 9.5, (x, y, z) => {
          if (y >= 16.5 && z >= 4) return pal.skinLit(x, y, z);
          if (y <= 6.5) return pal.skinDeep(x, y, z);
          return Math.floor(y / 3) % 2 === 0 ? pal.skinMid(x, y, z) : pal.skinDeep(x, y, z);
        }, 'skin_living');

        // Heavy overhanging indigo supraorbital brow arches (raised >= 2 vox above eyes y=14..15)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.0, 18.2, 8.5, 2.2],
              [s * 7.8, 18.4, 11.2, 2.0],
              [s * 9.8, 16.6, 8.2, 1.8],
            ],
            pal.skinLit,
            'skin_living',
          );
          // Raised coral cheek ridge flaring beneath brow
          rod(
            [
              [s * 8.0, 11.5, 6.0, 1.8],
              [s * 10.5, 11.8, 10.0, 1.6],
            ],
            pal.coralMid,
            'glaze',
          );
          // Bright symmetric even-aligned amber emissive_rune eyes (4x2x5, proud forward!)
          stampEvenEye(
            s < 0 ? -8 : 4,
            14,
            14,
            5,
            (ix, iy, _iz, isFront) => {
              if (isFront && iy === 0 && (ix === (s < 0 ? 1 : 2))) return pal.eyePupil;
              if (isFront && iy === 1) return ix === (s < 0 ? 2 : 1) ? pal.eyeCore : pal.eyeAmber;
              if (isFront) return pal.eyeAmber;
              return pal.eyeRim;
            },
            'eye_luminous',
            4,
            2,
          );
        }

        // Curved ivory-bone parrot beak jutting forward & down cleanly between anterior tentacles
        rod(
          [
            [0, 11.8, 9.5, 3.6, 3.0, 2.8],
            [0, 10.6, 13.5, 2.8, 2.6, 2.4],
            [0, 7.6, 16.5, 1.9, 2.2, 1.9],
            [0, 4.8, 17.0, 1.3, 1.5, 1.4],
          ],
          (_x, _y, _z, t) => (t > 0.68 ? pal.beakTip : pal.beakIvory),
          'glaze',
        );
        // Lower interlocking bone beak prong
        rod(
          [
            [0, 7.2, 9.5, 2.8, 2.2, 2.2],
            [0, 5.4, 13.2, 2.0, 1.8, 1.8],
            [0, 6.2, 15.2, 1.4, 1.4, 1.4],
          ],
          pal.beakTip,
          'glaze',
        );
        // Dorsal neck collar ring linking firmly into `mantle`
        ellipsoid(0, 16.5, -1.5, 8.6, 5.2, 6.8, pal.skinMid, 'skin_living');
        // Coral gill-plate collar nodules flanking the head base
        for (const s of [-1, 1]) {
          ellipsoid(s * 9.0, 14.5, -1.0, 2.4, 2.8, 2.6, pal.coralBright, 'glaze');
        }
      });

      // 2. Towering ridged cephalopod mantle dome + rose-coral fins + glowing cyan bioluminescence (3 draws)
      part('mantle', 'head', [0, 19, -2], [-20, 14, -26], [20, 50, 12], 'scale', ({ sweep, rod, ellipsoid, box }) => {
        sweep(
          [
            { x: 0, y: 17.0, z: -1.5, rx: 8.8, ry: 7.4 },
            { x: 0, y: 24.5, z: -5.5, rx: 11.4, ry: 9.8 },
            { x: 0, y: 33.0, z: -9.5, rx: 12.2, ry: 10.6 },
            { x: 0, y: 40.5, z: -13.0, rx: 9.6, ry: 8.6 },
            { x: 0, y: 46.0, z: -15.5, rx: 5.2, ry: 4.8 },
          ],
          (x, y, z) => {
            const ang = Math.atan2(x, z + 10);
            const ridge = Math.cos(ang * 6.0);
            if (ridge > 0.72) return pal.indigoBright(x, y, z);
            if (ridge < -0.58) return pal.indigoDeep(x, y, z);
            return Math.floor(y / 4) % 2 === 0 ? pal.indigoMid(x, y, z) : pal.indigoDeep(x, y, z);
          },
          { capStart: true, capEnd: true },
        );

        // Glowing cyan bioluminescent mantle stripes running down front-flanks & upper crown
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 7.8, 24.0, -0.5, 1.5],
              [s * 9.8, 32.0, -2.5, 1.6],
              [s * 7.6, 39.5, -6.5, 1.4],
            ],
            (_x, _y, _z, t) => (t > 0.45 && t < 0.7 ? pal.cyanCore : pal.cyanGlow),
            'emissive_rune',
          );
          // Even-aligned flank bioluminescent mantle spots
          box(s < 0 ? -12 : 10, 28, -10, s < 0 ? -11 : 11, 31, -7, pal.cyanGlow, 'emissive_rune');
          box(s < 0 ? -10 : 8, 36, -14, s < 0 ? -9 : 9, 39, -11, pal.cyanCore, 'emissive_rune');
        }

        // Bold scalloped rose-coral lateral swimming mantle fins (3 vox thick for crisp LOD1)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 9.0, 26.5, -7.5, 2.2, 2.0, 3.0],
              [s * 14.5, 31.5, -10.5, 2.4, 2.2, 3.6],
              [s * 17.8, 38.0, -13.5, 2.1, 2.0, 3.4],
              [s * 14.0, 44.0, -16.5, 1.9, 1.8, 2.8],
              [s * 6.0, 46.2, -16.0, 2.0, 1.9, 2.4],
            ],
            (_x, _y, _z, t) => (t > 0.35 && t < 0.8 ? pal.coralBright : pal.coralMid),
            'glaze',
          );
          // Fin webbing filling smoothly between dome side and outer coral rim
          for (let i = 0; i <= 5; i += 1) {
            const ft = i / 5;
            const y0 = 28 + ft * 16;
            const z0 = -8 - ft * 8;
            const xOuter = 11.5 + Math.sin(ft * Math.PI) * 6.0;
            const lx0 = Math.min(s * 6.5, s * xOuter);
            const lx1 = Math.max(s * 6.5, s * xOuter);
            box(lx0, y0 - 1, z0 - 2, lx1, y0 + 1, z0 + 1, (x, y, z) => (
              Math.abs(x) >= xOuter - 2.4 ? pal.coralBright(x, y, z) : pal.coralDark(x, y, z)
            ), 'glaze');
          }
        }

        // Branching rose-coral crest antler crowning the dorsal mantle peak & rear ridge
        const spires = [
          [[0, 43.0, -11.0, 2.0], [0, 48.5, -9.0, 1.4]],
          [[0, 36.0, -5.0, 2.0], [0, 41.0, -1.5, 1.4]],
          [[0, 29.0, -1.0, 2.1], [0, 33.5, 3.5, 1.3]],
          [[0, 41.0, -16.5, 1.9], [0, 43.5, -21.5, 1.3]],
          [[0, 31.0, -15.5, 2.1], [0, 33.0, -21.0, 1.3]],
        ];
        for (const sp of spires) {
          rod(sp, (_x, _y, _z, t) => (t > 0.5 ? pal.coralBright : pal.coralMid), 'glaze');
        }
        // Rear bioluminescent cyan chevrons balancing BACK 3/4 view
        for (const s of [-1, 1]) {
          box(s < 0 ? -8 : 6, 30, -19, s < 0 ? -6 : 8, 34, -15, pal.cyanGlow, 'emissive_rune');
          box(s < 0 ? -6 : 4, 38, -19, s < 0 ? -4 : 6, 42, -16, pal.cyanCore, 'emissive_rune');
        }
        // Subtle chalk-coral reef crust bumps along rear dome crest
        ellipsoid(0, 34.0, -18.5, 3.8, 3.2, 2.4, pal.coralDark, 'glaze');
      });

      // 3-4. Front paired tentacles (`leg_FL`, `leg_FR`): 1 soaring coiled striking whip + 1 grounded sweeping front arm (2 draws each)
      for (const [bName, s] of [['leg_FL', -1], ['leg_FR', 1]]) {
        const xLo = Math.min(s * 2, s * 28);
        const xHi = Math.max(s * 2, s * 28);
        part(bName, 'head', [s * 7, 7, 5], [xLo, 0, -2], [xHi, 22, 28], 'skin_living', ({ rod, ellipsoid, box }) => {
          // Grounded thick front sprawling anchor tentacle (y = 0..2 at base & pad!)
          const lowNodes = [
            [s * 6.0, 6.0, 4.5, 4.0, 3.6, 3.8],
            [s * 10.5, 3.2, 10.0, 3.6, 3.0, 3.4],
            [s * 14.5, 2.2, 17.5, 3.1, 2.2, 3.0],
            [s * 12.0, 1.8, 23.0, 2.5, 1.8, 2.5],
            [s * 7.5, 1.6, 25.0, 1.9, 1.6, 1.9],
          ];
          drawTentacleArm(rod, ellipsoid, box, lowNodes, pal, [1, 2, 3], false);

          // Dramatic raised & curled front-flank grappling tentacle
          const highNodes = [
            [s * 8.0, 8.0, 4.0, 3.6, 3.4, 3.4],
            [s * 14.5, 5.5, 9.0, 3.2, 2.9, 3.0],
            [s * 21.0, 7.5, 14.5, 2.8, 2.6, 2.6],
            [s * 24.5, 13.5, 17.5, 2.3, 2.2, 2.2],
            [s * 22.0, 18.5, 15.0, 1.8, 1.8, 1.8],
          ];
          drawTentacleArm(rod, ellipsoid, box, highNodes, pal, [1, 2, 3], true);
          // Organic rounded grounded knuckle cushion ensuring clean minY === 0 without boxy slabs
          ellipsoid(s * 9.5, 1.6, 9.5, 4.2, 1.9, 4.2, pal.skinDeep, 'skin_living');
          box(Math.min(s * 7, s * 11), 0, 7, Math.max(s * 7, s * 11), 2, 11, pal.coralSkin, 'skin_living');
        });
      }

      // 5-6. Mid/rear paired tentacles (`leg_BL`, `leg_BR`): 1 sweeping lateral whip + 1 grounded rear anchor coil (2 draws each)
      for (const [bName, s] of [['leg_BL', -1], ['leg_BR', 1]]) {
        const xLo = Math.min(s * 2, s * 30);
        const xHi = Math.max(s * 2, s * 30);
        part(bName, 'head', [s * 7, 6, -3], [xLo, 0, -26], [xHi, 18, 6], 'skin_living', ({ rod, ellipsoid, box }) => {
          // Sweeping wide lateral tentacle arching out & curling upward
          const midNodes = [
            [s * 7.0, 6.2, -1.5, 3.9, 3.4, 3.8],
            [s * 14.5, 3.4, -2.0, 3.4, 2.8, 3.2],
            [s * 22.0, 2.8, -4.5, 2.8, 2.4, 2.8],
            [s * 26.5, 6.8, -8.5, 2.2, 2.2, 2.2],
            [s * 25.0, 12.8, -11.5, 1.7, 1.7, 1.7],
          ];
          drawTentacleArm(rod, ellipsoid, box, midNodes, pal, [1, 2, 3], true);

          // Grounded sweeping rear anchor tentacle curving tightly around back
          const rearNodes = [
            [s * 6.5, 5.6, -4.5, 3.8, 3.3, 3.6],
            [s * 12.0, 2.8, -11.5, 3.4, 2.6, 3.2],
            [s * 14.0, 2.0, -19.5, 2.8, 2.0, 2.8],
            [s * 9.0, 1.8, -23.0, 2.3, 1.8, 2.2],
            [s * 4.5, 1.6, -21.5, 1.8, 1.6, 1.8],
          ];
          drawTentacleArm(rod, ellipsoid, box, rearNodes, pal, [1, 2, 3], false);
          ellipsoid(s * 9.5, 1.6, -9.5, 4.2, 1.9, 4.2, pal.skinDeep, 'skin_living');
          box(Math.min(s * 7, s * 11), 0, -11, Math.max(s * 7, s * 11), 2, -7, pal.coralSkin, 'skin_living');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildLeviathanCreatureEntry({
  id: ASSET_ID,
  name: '渊蓝珊冠海妖',
  nameEn: 'Coastal Abyssal Kraken Spawn',
  lore: '盘踞于咸沼港外暗礁海沟的深海巨妖幼体。靛紫脊膜外套覆满绯红珊瑚翼鳍与幽青发光条纹，骨白鹦鹉巨喙前开八条粗壮珊瑚卷腕，满布荧青吸盘，一对炽琥珀横瞳冷冽噬光。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['coastal_saltmarsh_harbor', 'coastal_littoral'],
  tier: 4,
  rigCategory: 'arachnid',
  sizeTier: 'large_coastal_kraken',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.928, y: 0, z: -0.848 }),
    max: Object.freeze({ x: 0.928, y: 1.632, z: 0.848 }),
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
      tag: 'abyssal_kraken_spawn_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.88, y: 0, z: -0.78 }),
        max: Object.freeze({ x: 0.88, y: 1.56, z: 0.86 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'monster', 'coastal', 'kraken', 'leviathan', 'bioluminescent', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 7,
    maxHp: 175,
    ac: 15,
    speed: 9.0,
    abilities: { STR: 18, DEX: 14, CON: 17, INT: 6, WIS: 12, CHA: 8 },
    actions: ['tentacle_crush', 'ink_burst'],
    xpReward: 1350,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'mantle_crest', parentBoneId: 'mantle', position: Object.freeze({ x: 0, y: 0.72, z: -0.28 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#16143d', eyelidHex: '#35317a' },
    mouth: { bone: 'head', lipHex: '#ebe0c7', backingHex: '#16143d' },
    overlays: { eyeGlow01: 0.92, eyeGlowHex: '#ffb326' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 22, primary: 'scale', secondary: 'glaze', fixed: 'emissive_rune' },
  buildVisual: buildCoastalAbyssalKrakenSpawnVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
