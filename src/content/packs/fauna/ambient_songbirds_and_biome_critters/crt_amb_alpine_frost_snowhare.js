/**
 * @file src/content/packs/fauna/ambient_songbirds_and_biome_critters/crt_amb_alpine_frost_snowhare.js
 * Alpine Snow-Hare (`crt_amb_alpine_frost_snowhare`).
 * Biome: `alpine_frost_ridge` (vs = 0.017m).
 *
 * Plump winter-white BotW-inspired alpine mountain hare (`quadruped`, 9 solid
 * bones + root, 11 drawCalls):
 * - Rounded snowy teardrop coat (`fur`) with cool glacial-blue underside shadow
 *   sculpting so white fur stays crisp and dimensional under bright daylight.
 * - Tall arched black-tipped alpine ears (`ear_L`, `ear_R`) with blush-rose
 *   inner grooves (3 vox thick for crisp LOD1 survival).
 * - Cute twitching rosy nose (`skin_living`), fluffy cotton-puff tail (`tail`),
 *   oversized snowshoe hind paws grounded flat at y = 0..1, and gleaming
 *   symmetric dark-amber `eye_cornea` eyes surviving cleanly at LOD1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildAmbientCritterEntry,
  buildAmbientCritterRig,
  hash3,
} from './ambientCrittersRigKit.js';

export const ASSET_ID = 'crt_amb_alpine_frost_snowhare';
export const BIOME_ID = 'alpine_frost_ridge';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const VOXEL_SIZE_METERS = 0.017;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'skin_living', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'leporid_alpine_snowhare',
  archetype: 'hopping_lagomorph',
  intelligenceTier: 'Instinct',
  dignityTier: 'AlpineFrostSnowhare',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.78, 0.44, 0.14]),
});

// Bone-local meter coordinates relative to head pivot [1, 14, 7]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.085, 0.034, 0.119]),
      max: Object.freeze([-0.017, 0.102, 0.153]),
    }),
    center: Object.freeze([-0.051, 0.068, 0.136]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9c5219',
    eyelidHex: '#d5dde8',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.017, 0.034, 0.119]),
      max: Object.freeze([0.085, 0.102, 0.153]),
    }),
    center: Object.freeze([0.051, 0.068, 0.136]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9c5219',
    eyelidHex: '#d5dde8',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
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
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 3.3,
  sway: 0.03,
  lateral: 0.016,
  counter: 0.025,
  tailLag: 0.45,
  crestLag: 0.36,
  breathHz: 1.05,
  breath: 0.022,
  curiosity: 0.56,
  windup: 0.22,
  strike: 0.11,
  recovery: 0.26,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'snowhare_winter_ermine',
    look: Object.freeze({ form: 'winter_ermine', biome: BIOME_ID }),
    summaryZh: '冬白雪兔：霜雪白绒配淡冰蓝腹影，黑尖长耳、粉鼻与圆润暗琥珀目',
  }),
  Object.freeze({
    id: 'snowhare_spring_molt',
    look: Object.freeze({ form: 'spring_molt', biome: 'alpine_snowpeak' }),
    summaryZh: '春斑雪兔：银白冬绒间杂鸽灰褐斑，炭尖长耳与雪地宽厚后足',
  }),
]);

const P_WINTER = Object.freeze({
  coatPure: paint('fur', 0xf2f5fa, { variance: 0.018 }),
  coatCream: paint('fur', 0xe2e8f0, { variance: 0.025 }),
  coatShadow: paint('fur', 0xc2cedf, { variance: 0.03 }),
  coatMolt: paint('fur', 0xe2e8f0, { variance: 0.025 }),
  earTipBlack: paint('fur', 0x1e2026, { variance: 0.028 }),
  earCharcoal: paint('fur', 0x3b404c, { variance: 0.03 }),
  earPink: paint('fur', 0xe8aeb8, { variance: 0.028 }),
  pawShade: paint('fur', 0xb6c1d1, { variance: 0.028 }),
  noseRose: paint('plaster', 0xe08b9d, { variance: 0.02 }),
  noseShade: paint('plaster', 0xc26c7e, { variance: 0.02 }),
  eyeIris: 0x5c2f14,
  eyePupil: 0x120a07,
  eyeGlint: 0xfffce8,
});

const P_MOLT = Object.freeze({
  ...P_WINTER,
  coatMolt: paint('fur', 0x8f8a88, { variance: 0.04 }),
  coatShadow: paint('fur', 0xb6b6bd, { variance: 0.035 }),
  earTipBlack: paint('fur', 0x262426, { variance: 0.028 }),
  eyeIris: 0x6e3a18,
});

const HARE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-0.14, 0.14], bend: 0.36 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.42], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.78 }),
  ear_L: jointLimits('ear', false, { rx: [-0.45, 0.35], ry: [-0.24, 0.24], rz: [-0.32, 0.22], bend: 0.55 }),
  ear_R: jointLimits('ear', false, { rx: [-0.45, 0.35], ry: [-0.24, 0.24], rz: [-0.22, 0.32], bend: 0.55 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.28], ry: [-0.3, 0.3], rz: [-0.16, 0.16], bend: 0.42 }),
});

function drawHareEar(s, point, pal) {
  // Tall curved teardrop alpine hare ear flaring gently outward, 3 vox thick, odd tip y = 33
  for (let y = 18; y <= 33; y += 1) {
    const t = (y - 18) / 15;
    const cx = 0.5 + s * (3.1 + t * 3.1 + Math.sin(t * Math.PI) * 0.9);
    const cz = 8.4 - t * 4.2;
    const halfW = t > 0.9 ? 1.05 : t > 0.76 ? 1.65 : 1.75 + Math.sin(t * Math.PI * 0.92) * 1.1;
    const iw = Math.ceil(halfW);
    for (let u = -iw; u <= iw; u += 1) {
      if (Math.abs(u) > halfW + 0.1) continue;
      const wx = Math.round(cx + u);
      const isTip = t >= 0.7;
      const isInner = Math.abs(u) <= halfW * 0.48 && t > 0.08 && t < 0.68;
      const frontZ = Math.round(cz + 0.8);
      const frontCol = isTip
        ? (t > 0.78 ? pal.earTipBlack(wx, y, frontZ) : pal.earCharcoal(wx, y, frontZ))
        : isInner
          ? pal.earPink(wx, y, frontZ)
          : pal.coatPure(wx, y, frontZ);
      point(wx, y, frontZ, frontCol, 'fur');
      point(wx, y, frontZ - 1, isTip ? pal.earTipBlack(wx, y, frontZ - 1) : pal.coatCream(wx, y, frontZ - 1), 'fur');
      point(wx, y, frontZ - 2, isTip ? pal.earTipBlack(wx, y, frontZ - 2) : pal.coatShadow(wx, y, frontZ - 2), 'fur');
    }
  }
}

function attachHareMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isHop = clip === 'run' || clip === 'special' || clip === 'attack';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 11.5 : isMove ? 7.0 : 2.3;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isHop ? 0.036 * Math.abs(Math.sin(t * freq * 0.5)) : isMove ? 0.014 * Math.abs(Math.sin(t * freq)) : 0);
        r.x = isSleep ? 0.16 : isHop ? -0.18 * Math.sin(t * freq) : isMove ? 0.06 * Math.sin(t * freq) : 0.02 * Math.sin(t * 2.2);
      } else if (name === 'head') {
        r.y = isSleep ? 0.25 : clip === 'special' ? 0.22 * Math.sin(actionT * 4.5) : 0.16 * Math.sin(t * 1.4);
        r.x = isSleep ? 0.24 : 0.05 * Math.sin(t * 4.2);
        r.z = 0.05 * Math.cos(t * 1.7);
      } else if (name === 'ear_L' || name === 'ear_R') {
        const s = name === 'ear_L' ? -1 : 1;
        const twitch = Math.sin(t * (isHop ? 9.0 : 3.1) + (s > 0 ? 0.5 : 0));
        r.x = isSleep ? -0.45 : isHop ? -0.25 + 0.12 * twitch : 0.07 * twitch;
        r.z = s * (0.04 + 0.05 * twitch);
      } else if (name === 'tail') {
        r.x = isMove ? 0.18 * Math.sin(t * freq) : 0.06 * Math.sin(t * 3.0);
      } else if (name === 'leg_FL' || name === 'leg_FR') {
        const phase = name === 'leg_FL' ? 0 : 0.2;
        if (isHop) r.x = 0.42 * Math.sin(t * freq + phase);
        else if (isMove) r.x = 0.28 * Math.sin(t * freq + (name === 'leg_FL' ? 0 : Math.PI));
        else r.x = isSleep ? 0.28 : 0.015 * Math.sin(t * 2.2);
      } else if (name === 'leg_BL' || name === 'leg_BR') {
        const phase = name === 'leg_BL' ? Math.PI : Math.PI + 0.2;
        if (isHop) r.x = -0.48 * Math.sin(t * freq + phase);
        else if (isMove) r.x = 0.3 * Math.sin(t * freq + phase);
        else r.x = isSleep ? 0.12 : 0.01 * Math.sin(t * 2.2);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildAlpineFrostSnowhareVisual(ctx = {}) {
  const form = ctx.look?.form || 'winter_ermine';
  const pal = form === 'spring_molt' ? P_MOLT : P_WINTER;

  return buildAmbientCritterRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: HARE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachHareMotion,
    sculpt(part) {
      // 1. Smooth plump winter-white rounded alpine hare body with icy under-shadowing (1 draw)
      part('torso', 'root', [1, 10, 0], [-10, 4, -14], [11, 20, 12], 'fur', ({ ellipsoid }) => {
        for (let z = -11; z <= 8; z += 1) {
          const t = (z + 11) / 19;
          const rx = 5.4 + Math.sin(t * Math.PI) * 1.9 - t * 0.9;
          const ry = 5.2 + Math.sin(t * Math.PI) * 1.65 - (t > 0.65 ? (t - 0.65) * 2.6 : 0);
          const cy = 9.8 + (1 - t) * 1.2;
          ellipsoid(0.5, cy, z, rx, ry, 1.45, (x, y, zz, _nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, zz);
            if (ny < -0.32) return pal.coatShadow(mx, y, zz);
            if (ny > 0.36 && z > -8 && z < 4 && n > 0.56) return pal.coatMolt(mx, y, zz);
            return n > 0.35 ? pal.coatPure(mx, y, zz) : pal.coatCream(mx, y, zz);
          }, 'fur');
        }
        // Soft fluffy chest bib puff framing chin
        ellipsoid(0.5, 10.6, 7.8, 5.2, 4.0, 2.8, (x, y, z, _nx, ny) => (
          ny < -0.35 ? pal.coatCream(x, y, z) : pal.coatPure(x, y, z)
        ), 'fur');
      });

      // 2. Plump rounded hare head, LOD1-surviving 2x2x2 rosy nose & dark glossy espresso-amber eyes (3 draws)
      part('head', 'torso', [1, 14, 7], [-10, 9, 2], [11, 24, 19], 'fur', ({ box, ellipsoid, placeSymmetricEyePair }) => {
        // Neck bridge overlapping cleanly into torso
        ellipsoid(0.5, 13.8, 7.6, 4.6, 3.6, 3.2, pal.coatPure, 'fur');
        // Fuller rounded hare cranium cradling eyes seamlessly
        ellipsoid(0.5, 17.6, 10.6, 6.4, 5.2, 5.4, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          const n = hash3(mx, y, z);
          if (ny < -0.32) return pal.coatCream(mx, y, z);
          if (ny > 0.46 && Math.abs(nx) < 0.45 && n > 0.52) return pal.coatMolt(mx, y, z);
          return n > 0.35 ? pal.coatPure(mx, y, z) : pal.coatCream(mx, y, z);
        }, 'fur');
        // Plump soft cheeks framing short bunny snout
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 4.8, 14.8, 11.8, 2.5, 2.3, 2.6, pal.coatPure, 'fur');
        }
        // Cute short rounded white snout
        ellipsoid(0.5, 14.8, 14.6, 3.2, 2.2, 2.3, pal.coatPure, 'fur');
        // Centered 2x2x2 even-aligned rosy twitching button nose (`skin_living`, survives LOD1!)
        box(0, 14, 16, 1, 15, 17, (_x, y) => (
          y >= 15 ? pal.noseRose(0, y, 16) : pal.noseShade(0, y, 16)
        ), 'skin_living');

        // Glossy rich dark-espresso amber `eye_cornea` eyes (4x4x2 even-bin aligned, zero goggle look!)
        placeSymmetricEyePair({
          xInnerEven: 2,
          yEven: 16,
          zEven: 14,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: 0x8f4e24,
          irisDarkHex: 0x361a0a,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0xc2cedf,
          socketBackMat: 'fur',
          mat: 'eye_cornea',
        });
      });

      // 3-4. Tall black-tipped alpine hare ears (2 draws)
      part('ear_L', 'head', [-3, 19, 8], [-10, 17, 0], [0, 35, 12], 'fur', ({ point }) => {
        drawHareEar(-1, point, pal);
      });
      part('ear_R', 'head', [4, 19, 8], [2, 17, 0], [11, 35, 12], 'fur', ({ point }) => {
        drawHareEar(1, point, pal);
      });

      // 5. Big fluffy cotton-puff pom-pom tail perched high on rump, min z = -16 even (1 draw)
      part('tail', 'torso', [1, 10, -10], [-6, 6, -18], [7, 17, -8], 'fur', ({ ellipsoid }) => {
        ellipsoid(0.5, 11.4, -12.6, 3.6, 3.6, 3.2, (x, y, z, _nx, ny) => (
          ny < -0.35 ? pal.coatCream(x, y, z) : pal.coatPure(x, y, z)
        ), 'fur');
        ellipsoid(0.5, 12.2, -14.2, 2.2, 2.2, 1.9, pal.coatPure, 'fur');
      });

      // 6-7. Dainty tucked winter-white forepaws grounded flat at y = 0..1 (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 3.4;
        const xLo = s < 0 ? -8 : 1;
        const xHi = s < 0 ? 0 : 9;
        part(`leg_F${side}`, 'torso', [Math.round(cx), 8, 5], [xLo, 0, 1], [xHi, 11, 12], 'fur', ({ ellipsoid, rod }) => {
          rod(
            [
              [cx, 8.2, 5.2, 2.15, 2.6, 2.3],
              [cx, 4.4, 5.8, 1.85, 2.0, 1.9],
              [cx, 1.6, 6.8, 1.95, 1.35, 2.2],
            ],
            (x, y, z) => (y <= 1 ? pal.pawShade(x, y, z) : pal.coatPure(x, y, z)),
            'fur',
          );
          ellipsoid(cx, 0.9, 7.6, 2.2, 1.25, 2.6, (x, y, z) => (
            y === 0 ? pal.pawShade(x, y, z) : pal.coatPure(x, y, z)
          ), 'fur');
        });
      }

      // 8-9. Plump muscular alpine haunches + oversized snowshoe hind paws locked to x in [-8..9] (2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const cx = 0.5 + s * 5.2;
        const xLo = s < 0 ? -10 : 1;
        const xHi = s < 0 ? 0 : 11;
        part(`leg_B${side}`, 'torso', [Math.round(cx), 8, -7], [xLo, 0, -14], [xHi, 14, 2], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(cx, 8.4, -7.4, 3.2, 4.6, 4.4, (x, y, z, _nx, ny) => (
            ny < -0.35 ? pal.coatShadow(x, y, z) : pal.coatPure(x, y, z)
          ), 'fur');
          rod(
            [
              [cx, 5.8, -8.8, 2.4, 2.5, 2.6],
              [cx, 1.6, -9.2, 2.3, 1.4, 2.6],
              [cx, 1.2, -3.4, 2.65, 1.35, 3.0],
            ],
            (x, y, z) => (y === 0 ? pal.pawShade(x, y, z) : pal.coatPure(x, y, z)),
            'fur',
          );
          ellipsoid(cx, 0.9, -4.4, 2.8, 1.25, 5.4, (x, y, z) => (
            y === 0 ? pal.pawShade(x, y, z) : pal.coatCream(x, y, z)
          ), 'fur');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAmbientCritterEntry({
  id: ASSET_ID,
  name: '霜岭雪兔',
  nameEn: 'Alpine Snow-Hare',
  lore: '栖息于高寒霜岭的圆润雪兔。洁白冬绒衬着冰蓝腹影，双耳高耸黑尖，粉嫩鼻头随嗅探微动，宽大雪鞋后足让它在深雪间轻盈跃行。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_frost_ridge', 'alpine_snowpeak'],
  climateTags: ['alpine', 'snow', 'cold'],
  tier: 1,
  rarityTier: 1,
  rigCategory: 'quadruped',
  sizeTier: 'small_ambient',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.153, y: 0, z: -0.289 }),
    max: Object.freeze({ x: 0.153, y: 0.578, z: 0.289 }),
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
      tag: 'alpine_frost_snowhare_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.18, y: 0, z: -0.3 }),
        max: Object.freeze({ x: 0.18, y: 0.6, z: 0.32 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 104,
  declaredVertices: 5000,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['fauna', 'ambient', 'critter', 'hare', 'rabbit', 'alpine', 'snow', BIOME_ID],
  combatStats: {
    level: 1,
    maxHp: 14,
    ac: 13,
    speed: 15.0,
    abilities: { STR: 3, DEX: 16, CON: 8, INT: 3, WIS: 13, CHA: 15 },
    actions: ['snow_hop', 'startle_dash'],
    xpReward: 12,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.08, z: 0.08 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.02, z: -0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#3b404c', eyelidHex: '#e3e8f0' },
    mouth: { bone: 'head', lipHex: '#de8798', backingHex: '#59333a' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#de8e38' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'fur', secondary: 'skin_living', fixed: 'eye_cornea' },
  buildVisual: buildAlpineFrostSnowhareVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
