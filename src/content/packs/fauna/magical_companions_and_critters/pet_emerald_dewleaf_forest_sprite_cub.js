/**
 * @file src/content/packs/fauna/magical_companions_and_critters/pet_emerald_dewleaf_forest_sprite_cub.js
 * Emerald Dewleaf Forest Sprite Cub (`pet_emerald_dewleaf_forest_sprite_cub`).
 * Biomes: `whispering_forest`, `concord_emerald_bough` (vs = 0.019m).
 *
 * Whimsical mossy green-and-birch woodland spirit cub
 * (`quadruped`, 7 solid bones + root, 13 drawCalls):
 * - Chubby rounded birch-ivory and mossy-emerald spirit body (`fur`) draped
 *   with a scalloped leafy shoulder mantle (`foliage`) and warm birch-bark
 *   collar clasp & markings (`timber`).
 * - Signature sprouted three-lobed clover-leaf hood-cap (`foliage`) framing
 *   the face safely above the eye plane, crowned with a curving twin-leaf
 *   sprout stem and glowing emerald-gold `emissive_rune` dew-gem drop.
 * - Oversized symmetric 4x4x2 sparkling emerald-gold `eye_cornea` eyes,
 *   curled fern-bud tail tipped with a dew-sparkle, and rounded stubby paws
 *   grounded flat at y = 0..1.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMagicalCompanionEntry,
  buildMagicalCompanionRig,
  hash3,
} from './magicalCompanionsRigKit.js';

export const ASSET_ID = 'pet_emerald_dewleaf_forest_sprite_cub';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.019;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'foliage', 'timber', 'emissive_rune', 'eye_cornea']);

export const COMPANION_LINK = Object.freeze({
  assetId: ASSET_ID,
  polityId: POLITY_ID,
  factionOrigin: 'concord_emerald_bough',
  schoolOrigin: 'sylvan_dewcraft',
  rarityTier: 3,
  climateTags: Object.freeze(['temperate', 'woodland', 'humid']),
  subBiomes: Object.freeze(['whispering_forest', 'concord_emerald_bough']),
  companionPerk: Object.freeze({
    id: 'perk_dewleaf_forager_blessing',
    name: '翠露寻草',
    nameEn: 'Dewleaf Forager Blessing',
    effect: 'alchemy_herb_yield_and_poison_resist',
    magnitude: 0.17,
  }),
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'sylvan_sprite_cub',
  archetype: 'compact_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'GentleWoodlandSprite',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.58,
  moodTint: Object.freeze([0.48, 0.96, 0.54]),
});

// Bone-local meter coordinates relative to head pivot [1, 15, 7]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.095, 0.019, 0.171]),
      max: Object.freeze([-0.019, 0.095, 0.209]),
    }),
    center: Object.freeze([-0.057, 0.057, 0.19]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#5ee870',
    eyelidHex: '#2f6e3c',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.019, 0.019, 0.171]),
      max: Object.freeze([0.095, 0.095, 0.209]),
    }),
    center: Object.freeze([0.057, 0.057, 0.19]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#5ee870',
    eyelidHex: '#2f6e3c',
    nocturnal: true,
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
  anatomicalPreset: 'heavy',
  bendSign: -1,
  attackStyle: 'bear_maul',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.5,
  sway: 0.055,
  lateral: 0.024,
  counter: 0.032,
  tailLag: 0.65,
  crestLag: 0.34,
  breathHz: 0.78,
  breath: 0.022,
  curiosity: 0.42,
  windup: 0.28,
  strike: 0.16,
  recovery: 0.36,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'sprite_cub_emerald_birch',
    look: Object.freeze({ form: 'emerald_birch', biome: BIOME_ID }),
    summaryZh: '翠露桦皮森灵幼：嫩苔圆身、白桦绒面、三叶草帽与翠金露珠',
  }),
  Object.freeze({
    id: 'sprite_cub_autumn_lichen',
    look: Object.freeze({ form: 'autumn_lichen', biome: BIOME_ID }),
    summaryZh: '青蕨秋苔森灵幼：松绿绒背、暖霜颊毛、金边叶兜与晨露晶珠',
  }),
]);

const P_EMERALD = Object.freeze({
  birchIvory: paint('fur', 0xf0ebe0, { variance: 0.028 }),
  birchCream: paint('fur', 0xdcd4c1, { variance: 0.035 }),
  birchShadow: paint('fur', 0xbab19b, { variance: 0.04 }),
  mossSoft: paint('fur', 0x7fb06b, { variance: 0.04 }),
  mossRich: paint('fur', 0x4d8246, { variance: 0.045 }),
  mossDeep: paint('fur', 0x2e542e, { variance: 0.045 }),
  leafLight: 0x6ac963,
  leafMid: 0x3b9647,
  leafDark: 0x215e30,
  barkMid: paint('timber', 0x8a6b4e, { variance: 0.045 }),
  barkDark: paint('timber', 0x57402d, { variance: 0.04 }),
  noseBark: 0x402d21,
  blushPeach: 0xe8b29b,
  pawPad: 0x3a2e25,
  dewCore: 0xf7ffd1,
  dewGold: 0xaeff6e,
  dewEmerald: 0x3ee888,
  eyeIris: 0x5ee870,
  eyePupil: 0x102116,
  eyeGlint: 0xf7ffea,
});

const P_LICHEN = Object.freeze({
  ...P_EMERALD,
  mossSoft: paint('fur', 0x99b56c, { variance: 0.04 }),
  mossRich: paint('fur', 0x5c8045, { variance: 0.045 }),
  leafLight: 0xa4d154,
  leafMid: 0x62963a,
  leafDark: 0x335c26,
  dewGold: 0xffe46b,
  eyeIris: 0x91e65c,
});

const SPRITE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.32 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.36], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.74 }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.58 }),
});

function attachSpriteMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run';
    const isExcited = clip === 'special' || clip === 'attack';
    const isSleep = clip === 'sleep';
    const freq = clip === 'run' ? 8.8 : isMove ? 5.2 : 1.7;

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;
      if (name === 'torso') {
        p.y = b.y + (isExcited ? 0.03 * Math.abs(Math.sin(actionT * 5.0)) : isMove ? 0.015 * Math.abs(Math.sin(t * freq)) : 0);
        r.z = isMove ? 0.065 * Math.sin(t * freq) : 0.02 * Math.sin(t * 1.4);
        r.x = isSleep ? 0.14 : 0.016 * Math.sin(t * 1.6);
      } else if (name === 'head') {
        r.y = isSleep ? 0.22 : isExcited ? 0.26 * Math.sin(actionT * 3.0) : 0.14 * Math.sin(t * 1.2 + 0.4);
        r.z = isExcited ? 0.16 * Math.cos(actionT * 2.5) : 0.045 * Math.sin(t * 1.5);
        r.x = isSleep ? 0.24 : 0.04 * Math.sin(t * 1.8);
      } else if (name === 'tail') {
        r.y = (isExcited ? 0.36 : isMove ? 0.24 : 0.16) * Math.sin(t * (isMove ? freq : 2.3));
        r.x = isExcited ? 0.22 : 0.06 * Math.cos(t * 1.8);
      } else if (name.startsWith('leg_')) {
        const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
        if (isMove) r.x = (clip === 'run' ? 0.34 : 0.24) * Math.sin(t * freq + phase);
        else r.x = isSleep ? 0.2 : 0.02 * Math.sin(t * 1.5 + phase);
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildEmeraldDewleafForestSpriteCubVisual(ctx = {}) {
  const form = ctx.look?.form || 'emerald_birch';
  const pal = form === 'autumn_lichen' ? P_LICHEN : P_EMERALD;

  return buildMagicalCompanionRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: SPRITE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachSpriteMotion,
    sculpt(part) {
      // 1. Chubby mossy-green & birch-cream woodland spirit cub body + leafy cape + bark clasp (3 draws)
      part('torso', 'root', [1, 11, 0], [-10, 4, -14], [11, 20, 12], 'fur', ({ ellipsoid, rod }) => {
        for (let z = -10; z <= 8; z += 1) {
          const t = (z + 10) / 18;
          const rx = 6.2 + Math.sin(t * Math.PI) * 1.8;
          const ry = 5.4 + Math.sin(t * Math.PI) * 1.3;
          const cy = 11.2 + (t > 0.65 ? (t - 0.65) * 1.6 : 0);
          ellipsoid(0.5, cy, z, rx, ry, 1.05, (x, y, zz, nx, ny) => {
            const mx = x < 1 ? 1 - x : x;
            const n = hash3(mx, y, zz);
            if (ny < -0.22) return n > 0.4 ? pal.birchIvory(mx, y, zz) : pal.birchCream(mx, y, zz);
            // Cute subtle birch-bark dashed stripes on flanks
            if (Math.abs(ny) < 0.25 && Math.abs(nx) > 0.68 && (zz + 10) % 5 === 0) {
              return { color: pal.barkMid(mx, y, zz), mat: 'timber' };
            }
            if (ny > 0.56) return n > 0.55 ? pal.mossDeep(mx, y, zz) : pal.mossRich(mx, y, zz);
            return n > 0.5 ? pal.mossSoft(mx, y, zz) : pal.mossRich(mx, y, zz);
          }, 'fur');
        }
        // Scalloped clover-leaf shoulder mantle capelet hugging back & chest (`foliage`)
        ellipsoid(0.5, 14.0, 5.2, 6.8, 3.8, 4.4, (x, y, z, nx, ny) => {
          if (ny < -0.35 && z > 6) return null;
          const lobe = Math.sin(Math.atan2(ny, nx) * 5.0);
          const col = ny > 0.35 ? pal.leafLight : lobe > 0.2 ? pal.leafMid : pal.leafDark;
          return col;
        }, 'foliage');
        // Warm birch-bark toggle clasp centered cleanly on chest rim (`timber`)
        rod(
          [
            [-1.2, 12.2, 9.2, 1.25],
            [2.2, 12.2, 9.2, 1.25],
          ],
          (x, y, z) => (Math.abs(x - 0.5) < 0.8 ? pal.barkDark(x, y, z) : pal.barkMid(x, y, z)),
          'timber',
        );
      });

      // 2. Adorable birch-white sprite face + clover-leaf hood-cap + twin-leaf sprout + glowing dew-gem + 4x4x2 eyes (4 draws)
      part('head', 'torso', [1, 15, 7], [-12, 10, 0], [13, 38, 22], 'fur', ({ ellipsoid, rod, placeSymmetricEyePair }) => {
        // Seamless neck & rounded chubby spirit face
        ellipsoid(0.5, 15.8, 8.2, 5.4, 4.0, 3.6, pal.birchCream, 'fur');
        ellipsoid(0.5, 19.8, 11.4, 7.6, 6.2, 6.2, (x, y, z, nx, ny) => {
          const mx = x < 1 ? 1 - x : x;
          const n = hash3(mx, y, z);
          if (ny > 0.45 || z < 9.5) return n > 0.5 ? pal.mossRich(mx, y, z) : pal.mossSoft(mx, y, z);
          if (z >= 14.5 && ny < 0.08 && Math.abs(nx) > 0.52 && Math.abs(nx) < 0.82) return pal.blushPeach;
          return n > 0.45 ? pal.birchIvory(mx, y, z) : pal.birchCream(mx, y, z);
        }, 'fur');

        // Tiny cute dark-bark button nose centered below eye bridge
        ellipsoid(0.5, 16.6, 17.2, 1.05, 0.85, 1.0, pal.noseBark, 'fur');

        // Oversized sparkling emerald-gold `eye_cornea` eyes (4x4x2 bilateral cx=0.5 even-bin aligned!)
        placeSymmetricEyePair({
          xInnerEven: 2,
          yEven: 18,
          zEven: 16,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: 0xc2ff9c,
          irisDarkHex: 0x1e7a3c,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          socketBackHex: 0x2e542e,
          socketBackMat: 'fur',
          mat: 'eye_cornea',
        });

        // Signature three-lobed clover-leaf hood-cap wrapping top & sides (clears y >= 22 above eyes!)
        ellipsoid(0.5, 24.4, 11.2, 8.8, 4.4, 7.2, (x, y, z, nx, ny) => {
          if (z >= 16.2 && y <= 23.2) return null; // keep front eye plane 100% open!
          if (ny < -0.25 && z > 10.0) return null;
          const rib = Math.abs(nx) < 0.14 || Math.abs(Math.sin(nx * 4.5)) < 0.12;
          return rib ? pal.leafDark : ny > 0.45 ? pal.leafLight : pal.leafMid;
        }, 'foliage');

        // Three plump rounded clover hood lobes flaring cute silhouette left, right & back
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 7.2, 22.8, 10.4, 3.6, 3.2, 4.6, (_x, y) => (
            y >= 24 ? pal.leafLight : y >= 22 ? pal.leafMid : pal.leafDark
          ), 'foliage');
        }
        ellipsoid(0.5, 22.6, 5.2, 5.6, 3.8, 3.4, (_x, y) => (
          y >= 24 ? pal.leafMid : pal.leafDark
        ), 'foliage');

        // Happy upward V-angled twin-leaf sprout stem rising cleanly from hood crown (2+ vox thick!)
        rod(
          [
            [0.5, 27.2, 11.2, 1.55],
            [0.5, 30.6, 12.2, 1.4],
            [0.5, 32.8, 13.0, 1.35],
          ],
          (_x, _y, _z, t) => (t > 0.5 ? pal.leafLight : pal.leafMid),
          'foliage',
        );
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 0.6, 32.2, 12.8, 1.45],
              [0.5 + s * 3.6, 34.4, 12.4, 1.9, 1.4, 1.9],
              [0.5 + s * 6.0, 35.8, 11.8, 1.35],
            ],
            (_x, _y, _z, t) => (t > 0.45 ? pal.leafLight : pal.leafMid),
            'foliage',
          );
        }

        // Faceted glowing emerald-gold `emissive_rune` dew-gem nested proudly on front hood crown!
        ellipsoid(0.5, 26.2, 17.6, 2.0, 2.4, 1.8, (x, y, z) => {
          const dist = Math.hypot((x - 0.5) / 2.0, (y - 26.2) / 2.4);
          if (z >= 18.6 || dist < 0.36) return pal.dewCore;
          if (dist < 0.72) return pal.dewGold;
          return pal.dewEmerald;
        }, 'emissive_rune');
        // Solid stem bridge grounding dew-gem straight into hood cap (`foliage`)
        rod(
          [
            [0.5, 26.2, 13.5, 1.35],
            [0.5, 26.2, 16.4, 1.25],
          ],
          pal.leafDark,
          'foliage',
        );
      });

      // 3. Whimsical curled mossy fern-bud tail with glowing dew-sparkle bead (2 draws)
      part('tail', 'torso', [1, 11, -10], [-6, 8, -22], [7, 22, -8], 'foliage', ({ rod, ellipsoid }) => {
        rod(
          [
            [0.5, 11.2, -9.6, 2.5],
            [0.5, 12.8, -14.2, 2.1],
            [0.5, 16.6, -16.0, 1.75],
            [0.5, 18.8, -14.2, 1.45],
          ],
          (_x, _y, _z, t) => (t > 0.55 ? pal.leafLight : t > 0.25 ? pal.leafMid : pal.leafDark),
          'foliage',
        );
        ellipsoid(0.5, 19.2, -13.8, 1.7, 1.7, 1.7, (_x, y) => (
          y >= 19.6 ? pal.dewCore : pal.dewGold
        ), 'emissive_rune');
      });

      // 4-7. Chubby rounded stubby mossy-and-birch paws grounded flat at y = 0..1 (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const fcx = 0.5 + s * 4.4;
        const bcx = 0.5 + s * 4.6;
        const xLo = s < 0 ? -10 : 1;
        const xHi = s < 0 ? 0 : 11;

        part(`leg_F${side}`, 'torso', [Math.round(fcx), 9, 4], [xLo, 0, -2], [xHi, 14, 10], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(fcx, 9.2, 4.4, 2.9, 3.0, 2.9, pal.mossRich, 'fur');
          rod(
            [
              [fcx, 8.6, 4.4, 2.55],
              [fcx, 4.2, 4.6, 2.4],
              [fcx, 1.8, 4.8, 2.45],
            ],
            (x, y, z) => (y <= 3.5 ? pal.birchIvory(x, y, z) : y <= 5.5 ? pal.mossSoft(x, y, z) : pal.mossRich(x, y, z)),
            'fur',
          );
          ellipsoid(fcx, 1.0, 5.2, 2.7, 1.4, 2.9, (x, y, z) => (
            y === 0 ? pal.pawPad : z >= 6.8 ? pal.birchIvory(x, y, z) : pal.birchCream(x, y, z)
          ), 'fur');
        });

        part(`leg_B${side}`, 'torso', [Math.round(bcx), 9, -6], [xLo, 0, -12], [xHi, 14, -2], 'fur', ({ ellipsoid, rod }) => {
          ellipsoid(bcx, 9.6, -6.2, 3.0, 3.2, 3.1, pal.mossRich, 'fur');
          rod(
            [
              [bcx, 8.8, -6.2, 2.6],
              [bcx, 4.4, -6.4, 2.4],
              [bcx, 1.8, -6.2, 2.45],
            ],
            (x, y, z) => (y <= 3.5 ? pal.birchIvory(x, y, z) : y <= 5.5 ? pal.mossSoft(x, y, z) : pal.mossRich(x, y, z)),
            'fur',
          );
          ellipsoid(bcx, 1.0, -5.8, 2.7, 1.4, 2.9, (x, y, z) => (
            y === 0 ? pal.pawPad : z >= -4.2 ? pal.birchIvory(x, y, z) : pal.birchCream(x, y, z)
          ), 'fur');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildMagicalCompanionEntry({
  id: ASSET_ID,
  name: '翠露叶帽灵幼',
  nameEn: 'Emerald Dewleaf Forest Sprite Cub',
  lore: '栖身于微语古林与翡翠枝盟圣苑的温顺小森灵。圆润桦白与苔绿身躯披着三叶草叶兜帽，帽顶新芽垂落晶莹翠金露珠，短足踏过之处草木生辉。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'concord_emerald_bough'],
  tier: 2,
  rarityTier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'small_familiar',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.209, y: 0, z: -0.3515 }),
    max: Object.freeze({ x: 0.209, y: 0.722, z: 0.3515 }),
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
      tag: 'dewleaf_sprite_cub_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.24, y: 0, z: -0.3 }),
        max: Object.freeze({ x: 0.24, y: 0.64, z: 0.32 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 106,
  declaredVertices: 5100,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['pet', 'companion', 'familiar', 'sprite', 'forest', 'dewleaf', BIOME_ID, 'concord_emerald_bough'],
  combatStats: {
    level: 2,
    maxHp: 62,
    ac: 13,
    speed: 12.0,
    abilities: { STR: 10, DEX: 13, CON: 14, INT: 10, WIS: 17, CHA: 16 },
    actions: ['dew_hop', 'leaf_swirl', 'moss_mending'],
    xpReward: 115,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.2, z: 0.12 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'dew_gem', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.22, z: 0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#215e30', eyelidHex: '#4d8246' },
    mouth: { bone: 'head', lipHex: '#8a6b4e', backingHex: '#261a12' },
    overlays: { eyeGlow01: 0.58, eyeGlowHex: '#aeff6e' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  companionLink: COMPANION_LINK,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 22, primary: 'foliage', secondary: 'fur', fixed: 'emissive_rune' },
  buildVisual: buildEmeraldDewleafForestSpriteCubVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
