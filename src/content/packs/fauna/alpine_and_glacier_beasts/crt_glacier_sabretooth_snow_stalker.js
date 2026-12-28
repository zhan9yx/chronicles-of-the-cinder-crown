/**
 * @file src/content/packs/fauna/alpine_and_glacier_beasts/crt_glacier_sabretooth_snow_stalker.js
 * Glacier Sabretooth Snow Stalker (`crt_glacier_sabretooth_snow_stalker`).
 * Biome: `alpine_snowpeak` (vs = 0.03m).
 *
 * Sleek silver-white and slate-dappled alpine sabertooth lynx-tiger
 * (`quadruped`, 7 bones, 10 drawCalls):
 * - Low-slung muscular stalking feline torso (`fur`) with deliberate slate
 *   rosette dapples, lush frosted winter shoulder ruff, and jagged glacial `ice`
 *   rime-crystal spines along the upper collar.
 * - Broad feline skull with tufted winter lynx ears, whiskered cheeks, twin
 *   curved ivory sabertooth fangs (`glaze`), and vivid ice-blue `eye_cornea`
 *   eyes surviving cleanly at LOD1.
 * - Ringed winter lynx-tiger tail and wide padded snow-lynx paws grounded flat
 *   at y = 0..2 with dark slate pads and pale ivory claw tips.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildAlpineBeastEntry,
  buildAlpineBeastRig,
  lerpHex,
} from './alpineBeastsRigKit.js';

export const ASSET_ID = 'crt_glacier_sabretooth_snow_stalker';
export const BIOME_ID = 'alpine_snowpeak';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'glaze', 'ice', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'felid_machairodont',
  archetype: 'predator_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'AlpineApexHunter',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.56,
  moodTint: Object.freeze([0.38, 0.86, 1.0]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.06, 0.24]),
      max: Object.freeze([-0.09, 0.15, 0.33]),
    }),
    center: Object.freeze([-0.135, 0.105, 0.285]),
    facing: Object.freeze([-0.3, 0, 0.95]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#5ce1ff',
    eyelidHex: '#354557',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.09, 0.06, 0.24]),
      max: Object.freeze([0.18, 0.15, 0.33]),
    }),
    center: Object.freeze([0.135, 0.105, 0.285]),
    facing: Object.freeze([0.3, 0, 0.95]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#5ce1ff',
    eyelidHex: '#354557',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'roar',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canine',
  bendSign: -1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.65,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.04,
  tailLag: 0.85,
  crestLag: 0.2,
  breathHz: 0.42,
  breath: 0.01,
  curiosity: 0.32,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.4,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'stalker_silver_slate',
    look: Object.freeze({ form: 'silver_slate', biome: BIOME_ID }),
    summaryZh: '冰隙银斑剑齿猞虎：银白厚毛、板岩斑纹、霜晶肩鬃与冰蓝双眸',
  }),
  Object.freeze({
    id: 'stalker_glacier_dusk',
    look: Object.freeze({ form: 'glacier_dusk', biome: BIOME_ID }),
    summaryZh: '暮川苍纹剑齿猞虎：苍青灰毛、深靛暗斑、寒冰肩刺与苍青双眸',
  }),
]);

const P_SILVER = Object.freeze({
  furSnow: paint('fur', 0xebeff2, { variance: 0.03 }),
  furSilver: paint('fur', 0xcbd5df, { variance: 0.04 }),
  furMist: paint('fur', 0x9aa9b8, { variance: 0.05 }),
  furSlate: paint('fur', 0x4f6073, { variance: 0.05 }),
  furDark: paint('fur', 0x263140, { variance: 0.04 }),
  earInner: paint('fur', 0xd6bfc4, { variance: 0.03 }),
  noseDark: 0x222933,
  clawIvory: 0xe3dfd3,
  fangRoot: paint('glaze', 0xd6ccb6, { variance: 0.03 }),
  fangTip: paint('glaze', 0xf2eee4, { variance: 0.02 }),
  iceDeep: paint('glaze', 0x5caed6, { variance: 0.05 }),
  iceBright: paint('glaze', 0xa6e5f7, { variance: 0.04 }),
  iceCore: paint('glaze', 0xe0f8ff, { variance: 0.03 }),
  eyeIris: 0x5ce1ff,
  eyePupil: 0x0d2036,
  eyeGlint: 0xecfcff,
});

const P_DUSK = Object.freeze({
  ...P_SILVER,
  furSnow: paint('fur', 0xd6e1eb, { variance: 0.03 }),
  furSilver: paint('fur', 0x9db0c4, { variance: 0.04 }),
  furMist: paint('fur', 0x6f859c, { variance: 0.05 }),
  furSlate: paint('fur', 0x354659, { variance: 0.05 }),
  furDark: paint('fur', 0x1a2433, { variance: 0.04 }),
});

const STALKER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.45], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.72 }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.44], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.68 }),
});

const ROSETTES = Object.freeze([
  [-16, 29, 3.4], [-9, 24, 3.0], [-1, 30, 3.3], [6, 23, 3.1], [11, 29, 2.9], [-20, 24, 2.8],
]);

function isDappleSpot(x, y, z) {
  if (Math.abs(x) < 4.8) return 0;
  for (const [rz, ry, rr] of ROSETTES) {
    const d = Math.hypot((z - rz) * 0.9, y - ry);
    if (d <= rr && d >= rr * 0.45) return 2;
    if (d < rr * 0.45) return 1;
  }
  return 0;
}

function buildStalkerProfile() {
  return anatomicalProfile([
    { z: -26, cy: 27.5, rx: 5.2, ryTop: 5.6, ryBot: 5.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 28.0, rx: 7.8, ryTop: 7.8, ryBot: 7.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -3, cy: 26.5, rx: 7.0, ryTop: 6.8, ryBot: 6.0, station: ANATOMY_STATIONS.tucked_flank },
    { z: 9, cy: 27.5, rx: 9.0, ryTop: 8.8, ryBot: 9.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 28.5, rx: 9.6, ryTop: 9.4, ryBot: 9.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 24, cy: 29.0, rx: 7.2, ryTop: 7.0, ryBot: 6.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawSnowPaw(point, cx, cz, pal) {
  for (let y = 0; y <= 3; y += 1) {
    const rx = y <= 1 ? 3.8 : 3.1;
    const rf = y <= 1 ? 4.8 : 3.5;
    const rb = y <= 1 ? 3.2 : 2.8;
    for (let z = Math.floor(cz - rb - 1); z <= Math.ceil(cz + rf + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rf : rb;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rx, dz / rz) > 1.0) continue;
        const isClaw = y <= 1 && dz >= 3.6 && (Math.abs(dx) === 2 || dx === 0);
        const col = isClaw ? pal.clawIvory : y === 0 ? pal.furDark(x, y, z) : dz >= 2.4 ? pal.furSlate(x, y, z) : pal.furSilver(x, y, z);
        point(x, y, z, col, 'fur');
      }
    }
  }
}

function attachStalkerMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const torso = handle.joints.torso;
    const head = handle.joints.head;
    const tail = handle.joints.tail;
    if (clip === 'idle' || clip === 'guard') {
      if (head) {
        head.rotation.y = 0.14 * Math.sin(t * 0.9);
        head.rotation.x = 0.04 * Math.sin(t * 1.8);
      }
      if (tail) tail.rotation.y = 0.24 * Math.sin(t * 2.1);
    } else if (clip === 'roar' || clip === 'special') {
      if (torso) torso.rotation.x = -0.14;
      if (head) head.rotation.x = -0.22 + 0.08 * Math.sin(actionT * 6.0);
    } else if (clip === 'attack' || clip === 'attack_charge') {
      const surge = Math.sin(actionT * 5.0);
      if (torso) torso.rotation.x = 0.14 * surge;
      if (head) head.rotation.x = 0.18 * surge;
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

export function buildGlacierSabretoothSnowStalkerVisual(ctx = {}) {
  const form = ctx.look?.form || 'silver_slate';
  const pal = form === 'glacier_dusk' ? P_DUSK : P_SILVER;
  const profile = buildStalkerProfile();

  return buildAlpineBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: STALKER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachStalkerMotion,
    sculpt(part) {
      // 1. Sleek muscular silver-white dappled feline torso + frosted shoulder ruff + glacial ice crest (2 draws)
      part('torso', 'root', [0, 28, 0], [-14, 14, -28], [14, 48, 28], 'fur', ({ loft, ellipsoid, rod }) => {
        loft(
          profile,
          -25,
          23,
          (x, y, z, v) => {
            if (Math.abs(x) <= 1.2 && v > 0.72) return { color: pal.furSlate(x, y, z), mat: 'fur' };
            const spot = isDappleSpot(x, y, z);
            if (spot === 2 && v > -0.25) return { color: pal.furSlate(x, y, z), mat: 'fur' };
            if (spot === 1 && v > -0.25) return { color: pal.furMist(x, y, z), mat: 'fur' };
            if (v < -0.3) return { color: pal.furSnow(x, y, z), mat: 'fur' };
            if (v > 0.28) return { color: pal.furSnow(x, y, z), mat: 'fur' };
            return { color: v < -0.05 ? pal.furMist(x, y, z) : pal.furSilver(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Lush frosted alpine winter shoulder ruff wrapping broad predatory chest & neck base
        ellipsoid(0, 30.0, 18.0, 11.2, 10.2, 8.0, (x, y, z) => (
          z >= 20 ? pal.furSnow(x, y, z) : Math.abs(x) >= 8.5 ? pal.furSilver(x, y, z) : pal.furSnow(x, y, z)
        ), 'fur');
        // Swept cheek-ruff mane locks flaring backward along collar
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 7.6, 36.0, 18.0, 2.7],
              [s * 10.4, 33.0, 12.5, 2.4],
              [s * 9.8, 30.5, 7.2, 1.9],
            ],
            (x, y, z, t) => (t > 0.65 ? pal.furSlate(x, y, z) : pal.furSnow(x, y, z)),
            'fur',
          );
          // Frosted glacial `ice` shoulder rime-crystal spines emerging out of ruff (2+ vox thick!)
          rod(
            [
              [s * 4.5, 38.0, 15.5, 1.8],
              [s * 6.5, 42.0, 10.5, 1.6],
              [s * 7.2, 44.5, 6.5, 1.35],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.iceCore : t > 0.25 ? pal.iceBright : pal.iceDeep),
            'ice',
          );
        }
        // Central dorsal frost-rime crystal spine at withers
        rod(
          [
            [0, 39.0, 16.0, 1.8],
            [0, 44.0, 11.0, 1.55],
            [0, 46.5, 6.5, 1.35],
          ],
          (_x, _y, _z, t) => (t > 0.55 ? pal.iceCore : pal.iceBright),
          'ice',
        );
      });

      // 2. Broad sabertooth lynx head + wide-set tufted winter ears + dramatic curved fangs + ice-blue eyes (3 draws)
      part('head', 'torso', [0, 33, 20], [-16, 20, 16], [16, 54, 40], 'fur', ({ ellipsoid, rod, bridge, placeSymmetricEyePair }) => {
        // Thick muscular feline neck bridge
        ellipsoid(0, 33.5, 21.5, 7.2, 6.8, 6.2, pal.furSnow, 'fur');
        // Broad predator cranium
        ellipsoid(0, 36.5, 25.5, 7.6, 6.4, 6.8, (x, y, z) => (
          y >= 40 && Math.abs(x) <= 2 ? pal.furSlate(x, y, z) : z >= 28 ? pal.furSnow(x, y, z) : pal.furSilver(x, y, z)
        ), 'fur');
        // Fluffy flared lynx side-whisker cheek ruffs framing jaws
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 6.2, 34.0, 26.5, 2.7],
              [s * 10.0, 31.5, 24.5, 2.4],
              [s * 11.6, 29.5, 22.0, 1.9],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.furSlate : pal.furSnow),
            'fur',
          );
        }

        // Broad prowling upper muzzle & dark feline nose pad
        ellipsoid(0, 34.0, 31.2, 4.6, 3.4, 4.8, (x, y, z) => (
          z >= 34.2 && y >= 33.5 && Math.abs(x) <= 2 ? pal.noseDark : pal.furSnow(x, y, z)
        ), 'fur');
        // Slightly recessed lower jaw so twin ivory fangs stand out dramatically below chin
        ellipsoid(0, 30.2, 29.2, 3.4, 1.8, 3.8, (x, y, z) => (
          y >= 31.0 ? pal.furDark(x, y, z) : pal.furSilver(x, y, z)
        ), 'fur');

        // Wide-set pointed winter lynx ears angled gracefully outward with dark tuft tips (2+ vox thick!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.8, 40.5, 23.2, 2.6],
              [s * 8.4, 44.8, 22.2, 2.1],
              [s * 10.6, 48.2, 21.5, 1.55],
              [s * 11.6, 51.0, 20.5, 1.25],
            ],
            (x, y, z, t) => {
              if (t > 0.66) return pal.furDark(x, y, z);
              if (z >= 23.0 && t < 0.52) return pal.earInner(x, y, z);
              return t > 0.35 ? pal.furSlate(x, y, z) : pal.furSilver(x, y, z);
            },
            'fur',
          );
          // Fierce brow crest tucked cleanly behind/above front eye plane
          bridge(s * 2, 39, 28, s * 6, 39, 27, 'fur', pal.furSlate, 1);

          // Twin curved gleaming ivory sabertooth fangs projecting crisply forward & plunging past jaw (`glaze`)
          rod(
            [
              [s * 3.2, 33.5, 33.0, 1.5],
              [s * 3.7, 29.2, 34.4, 1.4],
              [s * 3.4, 25.0, 33.4, 1.25],
              [s * 3.0, 22.4, 31.6, 1.05],
            ],
            (_x, _y, _z, t) => (t > 0.52 ? pal.fangTip : 0xc4b595),
            'glaze',
          );
        }

        // Crisp symmetric ice-blue `eye_cornea` eyes (even-aligned for rock-solid LOD1!)
        placeSymmetricEyePair({
          xEven: 4,
          yEven: 36,
          zEven: 28,
          width: 2,
          height: 2,
          depth: 3,
          face: 'z',
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_cornea',
        });
      });

      // 3. Thick ringed winter lynx-tiger tail (1 draw)
      part('tail', 'torso', [0, 28, -24], [-6, 18, -50], [6, 36, -20], 'fur', ({ rod }) => {
        rod(
          [
            [0, 28.0, -23.5, 2.8],
            [0, 25.5, -31.0, 2.7],
            [0, 24.5, -38.5, 2.6],
            [0, 27.0, -45.5, 2.4],
          ],
          (x, y, z, t) => {
            if (t > 0.8) return pal.furDark(x, y, z);
            const band = Math.floor(t * 7) % 2 === 0;
            return band ? pal.furSnow(x, y, z) : lerpHex(0x263140, 0x4f6073, t);
          },
          'fur',
        );
      });

      // 4-7. Muscular crouching lynx-tiger legs with bold angled haunches & wide snow-paws (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 16], [false, -17]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 6;
          const xLo = xHip - 6;
          const xHi = xHip + 6;
          part(`leg_${tag}`, 'torso', [xHip, 24, zBase], [xLo, 0, zBase - 10], [xHi, 34, zBase + 10], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xHip, y: 28, z: zBase + (front ? -1.0 : 1.0), rxLat: 5.0, rxMed: 4.0, rFront: 5.2, rBack: 5.8 },
                { x: xHip, y: 18, z: zBase + (front ? 1.8 : -4.2), rxLat: 3.6, rxMed: 3.0, rFront: 3.6, rBack: 3.9 },
                { x: xHip, y: 10, z: zBase + (front ? 1.4 : -2.6), rxLat: 2.9, rxMed: 2.6, rFront: 2.9, rBack: 3.0 },
                { x: xHip, y: 3, z: zBase + 0.8, rxLat: 3.0, rxMed: 2.8, rFront: 3.1, rBack: 2.9 },
              ],
              (x, y, z) => ({
                color: y >= 18 && Math.floor(y / 3.5) % 2 === 0 ? pal.furSlate(x, y, z) : y >= 12 ? pal.furSilver(x, y, z) : pal.furSnow(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawSnowPaw(point, xHip, zBase + 0.8, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildAlpineBeastEntry({
  id: ASSET_ID,
  name: '冰隙剑齿雪猞',
  nameEn: 'Glacier Sabretooth Snow Stalker',
  lore: '潜行于绝峰冰隙之间的顶级剑齿雪虎猞。银白厚毛点缀板岩暗斑，蓬松霜鬃中挺立晶莹冰刺，双耳簇毛高耸，一对弧弯象牙剑齿与冰蓝冷瞳令雪山旅人胆寒。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_snowpeak', 'glacier_crevasse'],
  tier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'large_apex_predator',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.405, y: 0, z: -1.245 }),
    max: Object.freeze({ x: 0.405, y: 1.59, z: 1.245 }),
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
      tag: 'glacier_sabretooth_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.45, y: 0, z: -1.35 }),
        max: Object.freeze({ x: 0.45, y: 1.56, z: 1.02 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 10,
  tags: ['fauna', 'creature', 'sabertooth', 'lynx', 'tiger', 'alpine', 'snowpeak', 'quadruped', BIOME_ID],
  combatStats: {
    level: 7,
    maxHp: 132,
    ac: 15,
    speed: 17.5,
    abilities: { STR: 19, DEX: 18, CON: 16, INT: 4, WIS: 14, CHA: 10 },
    actions: ['sabre_fang_bite', 'glacier_pounce', 'frost_howl'],
    xpReward: 920,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'fangs', parentBoneId: 'head', position: Object.freeze({ x: 0, y: -0.22, z: 0.40 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#263140', eyelidHex: '#354557' },
    mouth: { bone: 'head', lipHex: '#263140', backingHex: '#181c24' },
    overlays: { eyeGlow01: 0.56, eyeGlowHex: '#5ce1ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'fur', secondary: 'ice', fixed: 'glaze' },
  buildVisual: buildGlacierSabretoothSnowStalkerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
