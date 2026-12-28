/**
 * @file src/content/packs/fauna/nocturnal_and_cavern_predators/crt_moonlit_shadow_dire_lynx.js
 * Moonlit Shadow Dire Lynx (`crt_moonlit_shadow_dire_lynx`).
 * Biome: `whispering_forest` (vs = 0.030m).
 *
 * Sleek nocturnal moonlit forest predator lynx (`quadruped`, 7 bones, 13 drawCalls):
 * - Athletic prowling silver-slate spotted winter-pelt torso (`fur`) rising from
 *   sleek shoulders to high muscular hindquarters/haunches, marked with organic
 *   obsidian-charcoal lynx rosettes and a crisp silver-white chest ruff.
 * - Broad triangular feline head centered on `HC = -0.5` framed by flared plush
 *   cheek ruffs, tall pointed ears tipped with unmistakable long jet-black hair
 *   tufts, snarling muzzle with twin curved ivory fangs (`glaze`), and piercing
 *   luminous moon-gold eyes (`emissive_rune`).
 * - Iconic short thick bobbed lynx tail dipped jet-black at the tip (`fur`).
 * - Muscular forelimbs and powerful high-hocked hindlimbs ending in wide padded
 *   snowshoe-lynx paws (`fur` + `ashlar` hooked claws grounded flat at `y = 0..2`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildPredatorEntry,
  buildPredatorRig,
  lerpHex,
} from './predatorsRigKit.js';

export const ASSET_ID = 'crt_moonlit_shadow_dire_lynx';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'glaze', 'ashlar', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'felidae_shadow_lynx',
  archetype: 'nocturnal_stalker_lynx',
  intelligenceTier: 'Instinct',
  dignityTier: 'MoonlitForestApexStalker',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.9,
  moodTint: Object.freeze([1.0, 0.86, 0.34]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.09, 0.24]),
      max: Object.freeze([-0.12, 0.15, 0.36]),
    }),
    center: Object.freeze([-0.15, 0.12, 0.3]),
    facing: Object.freeze([-0.24, 0.04, 0.97]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffda52',
    eyelidHex: '#252d38',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.09, 0.24]),
      max: Object.freeze([0.18, 0.15, 0.36]),
    }),
    center: Object.freeze([0.15, 0.12, 0.3]),
    facing: Object.freeze([0.24, 0.04, 0.97]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffda52',
    eyelidHex: '#252d38',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  bendSign: -1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.55,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.045,
  tailLag: 0.38,
  crestLag: 0.22,
  breathHz: 0.36,
  breath: 0.012,
  curiosity: 0.36,
  windup: 0.3,
  strike: 0.15,
  recovery: 0.34,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'dire_lynx_silver_moonpelt',
    look: Object.freeze({ form: 'silver_moonpelt', biome: BIOME_ID }),
    summaryZh: '月影银斑恐猞猁：银灰冬毛斑纹、宽厚颊髯、墨尖长簇耳与月金猎眸',
  }),
  Object.freeze({
    id: 'dire_lynx_twilight_duskcoat',
    look: Object.freeze({ form: 'twilight_duskcoat', biome: 'silverwoods' }),
    summaryZh: '暮蓝霜影恐猞猁：深蓝石板冬毛、银白胸髯、曜紫耳羽与寒珀夜瞳',
  }),
]);

const P_SILVER = Object.freeze({
  coatLit: paint('fur', 0xbcc7d4, { variance: 0.05 }),
  coatMain: paint('fur', 0x8795a6, { variance: 0.05 }),
  coatShade: paint('fur', 0x566273, { variance: 0.05 }),
  belly: paint('fur', 0xdde3eb, { variance: 0.04 }),
  spotDark: paint('fur', 0x262d38, { variance: 0.04 }),
  tuftBlack: paint('fur', 0x161a21, { variance: 0.03 }),
  earInner: paint('fur', 0xa6949b, { variance: 0.04 }),
  noseDark: 0x1f191c,
  fangIvory: paint('glaze', 0xf0e9dc, { variance: 0.02 }),
  fangRoot: paint('glaze', 0xbfb4a3, { variance: 0.03 }),
  clawDark: paint('ashlar', 0x3b3f47, { variance: 0.04 }),
  clawTip: paint('ashlar', 0xd8dce3, { variance: 0.03 }),
  eyeIris: 0xffda52,
  eyeCore: 0xfff8cf,
  pupilDark: 0x1a1305,
});

const P_TWILIGHT = Object.freeze({
  ...P_SILVER,
  coatLit: paint('fur', 0x8694b0, { variance: 0.05 }),
  coatMain: paint('fur', 0x52607d, { variance: 0.05 }),
  coatShade: paint('fur', 0x313b52, { variance: 0.05 }),
  belly: paint('fur', 0xbcc7db, { variance: 0.04 }),
  spotDark: paint('fur', 0x1c2030, { variance: 0.04 }),
  tuftBlack: paint('fur', 0x12121f, { variance: 0.03 }),
  eyeIris: 0xf7e388,
});

const LYNX_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.24], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.44], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.72 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.38], ry: [-0.44, 0.44], rz: [-0.2, 0.2], bend: 0.56 }),
});

function buildLynxProfile() {
  // Authentic lynx wedge profile: deep athletic ribcage/shoulders -> high muscular hindquarters/haunches!
  return anatomicalProfile([
    { z: -22, cy: 28.8, rx: 5.0, ryTop: 6.0, ryBot: 4.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -13, cy: 30.2, rx: 7.8, ryTop: 8.2, ryBot: 6.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 27.6, rx: 6.8, ryTop: 7.0, ryBot: 6.4, station: ANATOMY_STATIONS.tucked_flank },
    { z: 9, cy: 27.0, rx: 7.8, ryTop: 7.6, ryBot: 8.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 17, cy: 28.2, rx: 8.2, ryTop: 8.0, ryBot: 7.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 29.2, rx: 6.0, ryTop: 6.2, ryBot: 6.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

// Organic bilateral lynx rosette spots (distinct sleek spotted winter pelt, no broad saddle blotch)
function isLynxSpot(x, y, z) {
  const ax = Math.abs(x);
  if (ax <= 0.8 && y >= 33.8) return true;
  const s1 = Math.sin(z * 0.62 + y * 0.42) * Math.cos(ax * 0.78 - z * 0.2);
  const s2 = Math.sin(z * 0.48 - y * 0.66 + 1.8) * Math.cos(y * 0.56 + z * 0.3);
  return s1 > 0.72 || s2 > 0.76;
}

function attachLynxMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'attack_charge';
    const spd = clip === 'run' || clip === 'attack_charge' ? 6.6 : 3.6;
    const breath = Math.sin(t * 2.1);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;

      if (name === 'torso') {
        if (isMove) {
          p.y += VS * 0.85 * Math.abs(Math.sin(t * spd));
          r.x = clip === 'run' ? 0.08 : 0.03;
        } else if (clip === 'attack' || clip === 'special') {
          p.y += VS * 1.4 * Math.sin(actionT * 5.8);
          r.x = -0.14 * Math.sin(actionT * 5.8);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.85));
          r.z = 0.52 * e;
          p.y -= VS * 10 * e;
        } else {
          r.x = 0.015 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'attack' || clip === 'special') r.x = 0.2 * Math.sin(actionT * 6.0);
        else { r.y = 0.16 * Math.sin(t * 1.2); r.x = -0.025 * breath; }
      } else if (name === 'tail') {
        r.x = 0.12 * Math.sin(t * 2.8);
        r.y = 0.24 * Math.sin(t * 2.2);
      } else if (name.startsWith('leg_')) {
        if (isMove) {
          const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
          r.x = (clip === 'run' ? 0.46 : 0.28) * Math.sin(t * spd + phase);
        } else if (clip === 'attack') {
          if (name.startsWith('leg_F')) r.x = -0.35 * Math.sin(actionT * 5.8);
        } else if (clip === 'sleep') {
          r.x = name.startsWith('leg_F') ? 0.26 : -0.22;
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildMoonlitShadowDireLynxVisual(ctx = {}) {
  const form = ctx.look?.form || 'silver_moonpelt';
  const pal = form === 'twilight_duskcoat' ? P_TWILIGHT : P_SILVER;
  const profile = buildLynxProfile();
  const HC = -0.5;

  return buildPredatorRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: LYNX_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachLynxMotion,
    sculpt(part) {
      // 1. Sleek silver-slate spotted winter-pelt torso with high muscular haunches (1 draw: fur)
      part('torso', 'root', [0, 28, 0], [-14, 16, -24], [14, 42, 26], 'fur', ({ loft, ellipsoid }) => {
        loft(
          profile,
          -21,
          21,
          (x, y, z, v) => {
            if (v < -0.44) return { color: pal.belly(x, y, z), mat: 'fur' };
            if (v > -0.18 && isLynxSpot(x, y, z)) return { color: pal.spotDark(x, y, z), mat: 'fur' };
            if (v > 0.56) return { color: pal.coatShade(x, y, z), mat: 'fur' };
            if (v > 0.14) return { color: pal.coatLit(x, y, z), mat: 'fur' };
            return { color: pal.coatMain(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );
        // Thick snow-silver chest ruff bridging up into neck base
        ellipsoid(0, 29.8, 18.8, 6.8, 6.6, 5.4, (x, y, z) => (
          y <= 27 || Math.abs(x) < 3.6 ? pal.belly(x, y, z) : pal.coatLit(x, y, z)
        ), 'fur');
      });

      // 2. Iconic dire lynx head centered on HC = -0.5: wide flared cheek ruffs, tall black-tufted ears, ivory fangs & moon-gold eyes (3 draws)
      part('head', 'torso', [0, 32, 18], [-16, 24, 12], [16, 58, 36], 'fur', ({ sweep, ellipsoid, rod, placeSymmetricEyePair }) => {
        sweep(
          [
            { x: HC, y: 30.5, z: 17.5, rx: 5.8, ry: 5.8 },
            { x: HC, y: 34.5, z: 20.5, rx: 5.4, ry: 5.4 },
            { x: HC, y: 37.0, z: 23.2, rx: 5.4, ry: 5.2 },
          ],
          (x, y, z) => ({
            color: y < 32 ? pal.belly(x, y, z) : pal.coatMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Broad feline skull + heavy brow frame so moon-gold eyes sit menacingly recessed
        ellipsoid(HC, 37.5, 25.0, 6.8, 5.6, 5.8, (x, y, z) => (
          y >= 41.2 ? pal.coatShade(x, y, z) : y <= 34.0 ? pal.belly(x, y, z) : pal.coatLit(x, y, z)
        ), 'fur');
        // Dark forehead lynx M-markings & subtle predator brow overhang above sockets
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 1.8, 41.2, 28.2, 1.05],
              [HC + s * 2.8, 42.2, 25.0, 1.05],
            ],
            pal.spotDark,
            'fur',
          );
          ellipsoid(HC + s * 4.5, 40.4, 27.6, 2.2, 1.05, 1.8, pal.coatShade, 'fur');
        }

        // Unmistakable wide flared plush lynx cheek ruffs sweeping outward & downward!
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 5.2, 36.2, 24.4, 2.9],
              [HC + s * 8.6, 33.8, 23.2, 2.5],
              [HC + s * 10.6, 30.8, 22.0, 1.95],
            ],
            (_x, _y, _z, t) => (t > 0.68 ? pal.spotDark : t > 0.25 ? pal.belly : pal.coatLit),
            'fur',
          );
          ellipsoid(HC + s * 6.8, 34.2, 24.0, 3.0, 2.6, 2.5, pal.belly, 'fur');
        }

        // Short powerful feline muzzle, dark nose pad & slight snarling lower jaw
        ellipsoid(HC, 35.8, 29.6, 3.9, 2.5, 3.2, pal.coatLit, 'fur');
        ellipsoid(HC, 36.6, 32.4, 1.7, 1.1, 1.0, pal.noseDark, 'fur');
        ellipsoid(HC, 32.8, 28.6, 3.2, 1.4, 3.2, (x, y, z) => (
          y >= 33.4 ? pal.noseDark : pal.belly(x, y, z)
        ), 'fur');

        // Compact broad triangular lynx ears angled outward + sleek black ear-tip plumes (authentic feline proportions!)
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 4.6, 41.2, 23.4, 2.7, 2.5, 1.9],
              [HC + s * 6.5, 44.8, 22.6, 1.85, 1.8, 1.5],
              [HC + s * 7.8, 47.0, 22.0, 1.35, 1.4, 1.25],
            ],
            (_x, _y, z, t) => (t > 0.72 ? pal.tuftBlack : z > 22.6 && Math.abs(t - 0.35) < 0.25 ? pal.earInner : pal.coatShade),
            'fur',
          );
          // Sleek short arched black lynx ear-tip hair tuft curving slightly back & up (2 vox thick for LOD1!)
          rod(
            [
              [HC + s * 7.8, 46.8, 22.0, 1.35],
              [HC + s * 8.6, 49.4, 21.0, 1.2],
              [HC + s * 9.0, 51.4, 20.0, 1.05],
            ],
            pal.tuftBlack,
            'fur',
          );
        }

        // Gleaming ivory canines (`glaze`)
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 2.4, 35.4, 30.8, 1.05],
              [HC + s * 2.4, 33.2, 31.0, 0.9],
            ],
            (_x, _y, _z, t) => (t > 0.45 ? pal.fangIvory : pal.fangRoot),
            'glaze',
          );
        }

        // Bilateral piercing luminous moon-gold eyes (`emissive_rune`, deeply socketed flush at z = 25..28!)
        placeSymmetricEyePair({
          xEven: 4,
          yEven: 38,
          zEven: 26,
          width: 2,
          height: 2,
          depth: 3,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.eyeIris,
          pupilHex: pal.pupilDark,
          glintHex: pal.eyeCore,
          mat: 'eye_luminous',
        });
      });

      // 3. Iconic short muscular bobbed lynx tail angled gently upward with jet-black dipped tip (1 draw: fur)
      part('tail', 'torso', [0, 30, -20], [-6, 22, -34], [6, 40, -16], 'fur', ({ rod }) => {
        rod(
          [
            [0, 30.2, -20.5, 2.9],
            [0, 32.8, -25.2, 2.6],
            [0, 36.2, -29.2, 2.4],
          ],
          (_x, _y, _z, t) => (t > 0.56 ? pal.tuftBlack : pal.coatMain),
          'fur',
        );
      });

      // 4-7. Muscular forelimbs & high-hocked hindlimbs ending in wide rounded snowshoe-lynx paws grounded at y = 0..2 (2 draws each: fur, ashlar)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 14], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 5.6;
          part(`leg_${tag}`, 'torso', [xHip, 25, zBase], [xHip - 6, 0, zBase - 8], [xHip + 6, 34, zBase + 9], 'fur', ({ limb, ellipsoid, rod }) => {
            limb(
              [
                { x: xHip, y: front ? 28.0 : 30.0, z: zBase, rxLat: 4.5, rxMed: 3.7, rFront: 4.8, rBack: 5.4 },
                { x: xHip, y: 19.5, z: zBase + (front ? 1.0 : -4.4), rxLat: 3.5, rxMed: 2.9, rFront: 3.6, rBack: 4.2 },
                { x: xHip, y: 10.5, z: zBase + (front ? 0.4 : -2.6), rxLat: 2.8, rxMed: 2.5, rFront: 2.9, rBack: 3.1 },
                { x: xHip, y: 2.8, z: zBase + 0.6, rxLat: 2.9, rxMed: 2.6, rFront: 3.3, rBack: 3.1 },
              ],
              (x, y, z) => ({
                color: y >= 20 && isLynxSpot(x, y, z)
                  ? pal.spotDark(x, y, z)
                  : y >= 18
                    ? pal.coatLit(x, y, z)
                    : y >= 8
                      ? pal.coatMain(x, y, z)
                      : lerpHex(0x262d38, 0x8795a6, y / 8),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Rounded plush snowshoe-lynx paw pad grounded flat y = 0..2 with curved slate claws (`ashlar`)
            ellipsoid(xHip, 1.0, zBase + 1.4, 3.4, 1.6, 3.6, (x, y, z) => (
              y === 0 ? pal.spotDark(x, y, z) : pal.coatMain(x, y, z)
            ), 'fur');
            for (const dx of [-1.9, 0, 1.9]) {
              rod(
                [
                  [xHip + dx, 1.3, zBase + 3.4, 1.05],
                  [xHip + dx, 0.7, zBase + 5.6, 0.85],
                ],
                (_x, _y, _z, t) => (t > 0.5 ? pal.clawTip : pal.clawDark),
                'ashlar',
              );
            }
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildPredatorEntry({
  id: ASSET_ID,
  name: '月影银斑恐猞猁',
  nameEn: 'Moonlit Shadow Dire Lynx',
  lore: '游弋于低语之森月影林隙的沉默夜间猎王。银灰冬毛遍布玄炭斑纹，高耸有力的后臀蓄满扑击之力，宽大雪掌落林无声，黑尖长簇耳与炽金夜瞳在林雾深处骤然亮起。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'silverwoods', 'eastmere_woods'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'large_feline_predator',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.39, y: 0, z: -0.975 }),
    max: Object.freeze({ x: 0.39, y: 1.59, z: 0.975 }),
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
      tag: 'moonlit_dire_lynx_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.39, y: 0, z: -0.975 }),
        max: Object.freeze({ x: 0.39, y: 1.59, z: 0.975 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'monster', 'nocturnal', 'forest', 'lynx', 'feline', 'quadruped', BIOME_ID],
  combatStats: {
    level: 7,
    maxHp: 138,
    ac: 16,
    speed: 18.0,
    abilities: { STR: 17, DEX: 20, CON: 14, INT: 6, WIS: 16, CHA: 9 },
    actions: ['shadow_pounce_rake', 'throat_bite', 'silent_stalk'],
    xpReward: 1150,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.22, z: 0.34 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.08, z: -0.28 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#161a21', eyelidHex: '#566273' },
    mouth: { bone: 'head', lipHex: '#8795a6', backingHex: '#1f191c' },
    overlays: { eyeGlow01: 0.9, eyeGlowHex: '#ffda52' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'fur', secondary: 'ashlar', fixed: 'glaze' },
  buildVisual: buildMoonlitShadowDireLynxVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
