/**
 * @file src/content/packs/fauna/deep_ocean_and_river_leviathans/crt_coastal_barnacle_hullcrusher_troll.js
 * Coastal Barnacle Hullcrusher Troll (`crt_coastal_barnacle_hullcrusher_troll`).
 * Biome: `coastal_saltmarsh_harbor`, Polity: `black_sail_brotherhood` (vs = 0.032m).
 *
 * Towering sea-battered coastal troll brute (`biped`, 6 bones, 14 drawCalls):
 * - Massive hunched broad-shouldered brine-teal torso (`skin_living`) heavily
 *   encrusted with pale cratered barnacle plates (`ashlar`), draped emerald
 *   sea-kelp shoulder mantle (`foliage`), and a heavy rusted iron anchor-chain
 *   baldric strapped diagonally across chest and belt (`iron`).
 * - Brutish horned sea-troll head (`head`) with chalk-white barnacle crown,
 *   jutting lower ivory tusks (`ashlar`), and piercing pale-jade even-aligned
 *   eyes (`emissive_rune`, 4x2x4).
 * - Asymmetric massive arms: `arm_L` knuckle-crushing forearm armored in pale
 *   barnacle plates (`skin_living`, `ashlar`), and `arm_R` wielding a heavy
 *   rusted iron ship-anchor war-maul (`skin_living`, `ashlar`, `iron`).
 * - Pillar-strong clawed sea-troll legs grounded 3 vox thick at y = 0..2
 *   (`leg_L`, `leg_R`: `skin_living`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  BLACK_SAIL_POLITY_ID,
  buildLeviathanCreatureEntry,
  buildLeviathanCreatureRig,
  hash3,
} from './leviathanRigKit.js';

export const ASSET_ID = 'crt_coastal_barnacle_hullcrusher_troll';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = BLACK_SAIL_POLITY_ID;
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['skin_living', 'ashlar', 'foliage', 'iron', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'sea_troll_giant',
  archetype: 'hulking_biped',
  intelligenceTier: 'Low',
  dignityTier: 'CorsairShorelineBrute',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.9,
  moodTint: Object.freeze([0.44, 0.98, 0.72]),
});

// Relative to `head` pivot [0, 50, 5]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.256, 0.064, 0.16]),
      max: Object.freeze([-0.128, 0.128, 0.32]),
    }),
    center: Object.freeze([-0.192, 0.096, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#63ffb8',
    eyelidHex: '#213f42',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.128, 0.064, 0.16]),
      max: Object.freeze([0.256, 0.128, 0.32]),
    }),
    center: Object.freeze([0.192, 0.096, 0.24]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#63ffb8',
    eyelidHex: '#213f42',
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
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.85,
  sway: 0.035,
  lateral: 0.018,
  counter: 0.05,
  breathHz: 0.34,
  breath: 0.014,
  curiosity: 0.16,
  windup: 0.48,
  strike: 0.2,
  recovery: 0.52,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'hullcrusher_slate_kelp',
    look: Object.freeze({ form: 'slate_kelp', biome: BIOME_ID }),
    summaryZh: '藤壶破舷海巨魔：海青灰粗皮、苍白藤壶甲簇、翡翠海带披肩与锈铁船锚链带',
  }),
  Object.freeze({
    id: 'hullcrusher_abyss_barnacle',
    look: Object.freeze({ form: 'abyss_barnacle', biome: BIOME_ID }),
    summaryZh: '黑帆沉船海巨魔：暗礁墨绿肌躯、灰粉牡蛎壳甲、深褐海藻鬃带与重锈铁锚槌',
  }),
]);

const P_SLATE = Object.freeze({
  skinDeep: paint('plaster', 0x20393d, { variance: 0.05 }),
  skinMid: paint('plaster', 0x355c61, { variance: 0.06 }),
  skinLit: paint('plaster', 0x528082, { variance: 0.05 }),
  skinBelly: paint('plaster', 0x76948d, { variance: 0.04 }),
  barnDark: paint('ashlar', 0x8d8e86, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  barnMid: paint('ashlar', 0xc9c7b8, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  barnTip: paint('ashlar', 0xeae6d8, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  kelpDeep: paint('plaster', 0x18452e, { variance: 0.06 }),
  kelpMid: paint('plaster', 0x2b7347, { variance: 0.06 }),
  kelpBright: paint('plaster', 0x54a862, { variance: 0.05 }),
  ironDark: paint('metal', 0x332c2b, { variance: 0.05 }),
  ironMid: paint('metal', 0x544b48, { variance: 0.05 }),
  ironRust: paint('metal', 0x8a482c, { variance: 0.06 }),
  jadeDeep: 0x1ab87f,
  jadeMid: 0x63ffb8,
  jadeCore: 0xdcffee,
  eyePupil: 0x0b2b20,
});

const P_ABYSS = Object.freeze({
  ...P_SLATE,
  skinDeep: paint('plaster', 0x1a2e2c, { variance: 0.05 }),
  skinMid: paint('plaster', 0x2b4a46, { variance: 0.06 }),
  skinLit: paint('plaster', 0x456b64, { variance: 0.05 }),
  barnMid: paint('ashlar', 0xbab0a6, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  kelpMid: paint('plaster', 0x3b6332, { variance: 0.06 }),
  kelpBright: paint('plaster', 0x739c43, { variance: 0.05 }),
  ironRust: paint('metal', 0xa34d26, { variance: 0.06 }),
  jadeMid: 0x8cf7a2,
});

const TROLL_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.16], ry: [-0.24, 0.24], rz: [-0.1, 0.1], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.26, 0.28], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.5 }),
  arm_L: jointLimits('limb', false, { rx: [-0.95, 0.72], ry: [-0.4, 0.4], rz: [-0.5, 0.2], bend: 1.0 }),
  arm_R: jointLimits('limb', false, { rx: [-1.15, 0.85], ry: [-0.4, 0.4], rz: [-0.2, 0.5], bend: 1.18 }),
  leg_L: jointLimits('limb', false, { rx: [-0.42, 0.42], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.48 }),
  leg_R: jointLimits('limb', false, { rx: [-0.42, 0.42], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.48 }),
});

function attachTrollMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const pulse = Math.sin(t * 1.5);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      if (name === 'root') continue;

      const side = name.endsWith('_L') ? -1 : 1;

      if (clip === 'idle' || clip === 'guard') {
        if (name === 'torso') { r.x = 0.025 * pulse; r.y = 0.03 * Math.sin(t * 0.7); }
        else if (name === 'head') r.y = 0.09 * Math.sin(t * 0.9);
        else if (name === 'arm_L') { r.x = -0.1 + 0.03 * pulse; r.z = -0.05; }
        else if (name === 'arm_R') { r.x = -0.18 - 0.03 * pulse; r.z = 0.06; }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? 4.0 : 2.3;
        const amp = clip === 'run' ? 0.3 : 0.2;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') { p.y = b.y + VS * 0.35 * Math.abs(Math.sin(t * pace)); r.x = clip === 'run' ? 0.08 : 0.04; r.z = 0.04 * Math.sin(t * pace); }
        else if (name === 'head') r.x = -0.03;
        else if (name === 'leg_L' || name === 'leg_R') r.x = amp * sw;
        else if (name === 'arm_L' || name === 'arm_R') r.x = -amp * 0.6 * sw;
      } else if (clip === 'attack') {
        const ph = (((actionT % 1.2) + 1.2) % 1.2) / 1.2;
        const swing = ph < 0.4 ? -Math.sin((ph / 0.4) * Math.PI * 0.5) : Math.sin(((ph - 0.4) / 0.6) * Math.PI);
        if (name === 'torso') { r.y = -0.18 * swing; r.x = 0.1 * Math.max(0, swing); }
        else if (name === 'arm_R') { r.x = -0.95 + 1.4 * Math.max(0, swing) + 0.25 * Math.min(0, swing); r.z = 0.12; }
        else if (name === 'arm_L') { r.x = -0.3 + 0.2 * swing; r.z = -0.14; }
      } else if (clip === 'special') {
        const surge = Math.sin(actionT * 3.8);
        if (name === 'torso') r.x = -0.07 + 0.04 * surge;
        else if (name === 'arm_R') { r.x = -0.88 - 0.2 * surge; r.z = 0.22; }
        else if (name === 'arm_L') { r.x = -0.75 - 0.15 * surge; r.z = -0.22; }
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 6.0);
        if (name === 'torso') { r.x = -0.09; r.z = 0.06 * wob; }
        else if (name === 'head') r.y = 0.12 * wob;
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 4.0));
        if (name === 'torso') p.z = b.z - VS * 0.6 * hop;
      } else if (clip === 'sleep') {
        if (name === 'head') r.x = 0.22;
        else if (name === 'arm_L' || name === 'arm_R') r.x = 0.08;
      } else if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.9));
        const s = e * e * (3 - 2 * e);
        if (name === 'torso') { r.x = -1.0 * s; p.y = b.y - VS * 10 * s; }
        else if (name === 'arm_L' || name === 'arm_R') r.z = side * 0.4 * s;
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

function stampBarnacleCluster(ellipsoid, box, cx, cy, cz, scale, pal) {
  ellipsoid(cx, cy, cz, 2.3 * scale, 1.9 * scale, 2.1 * scale, (x, y, z) => (
    y >= cy + 0.7 ? pal.barnTip(x, y, z) : y <= cy - 0.5 ? pal.barnDark(x, y, z) : pal.barnMid(x, y, z)
  ), 'ashlar');
  box(cx - 1, cy, cz - 1, cx + 1, cy + Math.round(1.6 * scale), cz + 1, pal.barnTip, 'ashlar');
  // Recessed dark volcanic crater mouth inside barnacle cone
  box(cx, cy + Math.round(1.6 * scale), cz, cx, cy + Math.round(1.6 * scale), cz, pal.barnDark, 'ashlar');
}

export function buildCoastalBarnacleHullcrusherTrollVisual(ctx = {}) {
  const form = ctx.look?.form || 'slate_kelp';
  const pal = form === 'abyss_barnacle' ? P_ABYSS : P_SLATE;

  return buildLeviathanCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: TROLL_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachTrollMotion,
    sculpt(part) {
      // 1. Massive hunched sea-troll torso + barnacle crust + emerald kelp shoulders + rusted iron anchor-chain baldric (4 draws)
      part('torso', 'root', [0, 32, 0], [-22, 16, -16], [22, 56, 15], 'skin_living', ({ sweep, ellipsoid, box, rod }) => {
        // Broad barrel torso & hunched muscular upper back
        sweep(
          [
            { x: 0, y: 19.0, z: -1.0, rx: 10.6, ry: 8.6 },
            { x: 0, y: 27.5, z: -0.5, rx: 12.2, ry: 9.8 },
            { x: 0, y: 37.5, z: 0.5, rx: 14.8, ry: 11.2 },
            { x: 0, y: 46.0, z: 2.0, rx: 15.2, ry: 10.6 },
          ],
          (x, y, z) => {
            if (z >= 6.0 && Math.abs(x) <= 7.5 && y <= 40) return pal.skinBelly(x, y, z);
            if (y >= 42.0) return pal.skinLit(x, y, z);
            return hash3(x, y, z) > 0.65 ? pal.skinDeep(x, y, z) : pal.skinMid(x, y, z);
          },
          { capStart: true, capEnd: true },
        );
        // Heavy hunched dorsal hump bridging solidly into neck/head base
        ellipsoid(0, 48.0, -3.5, 11.5, 7.2, 8.2, pal.skinDeep, 'skin_living');
        // Solid hip skirt block connecting cleanly to both pillar legs
        box(-11, 17, -7, 11, 22, 7, pal.skinDeep, 'skin_living');

        // Pale chalk-white cratered barnacle plate clusters encrusted across shoulders, back & ribs
        stampBarnacleCluster(ellipsoid, box, -13, 47, 0, 1.35, pal);
        stampBarnacleCluster(ellipsoid, box, 13, 46, -1, 1.25, pal);
        stampBarnacleCluster(ellipsoid, box, -7, 50, -8, 1.15, pal);
        stampBarnacleCluster(ellipsoid, box, 8, 42, -9, 1.2, pal);
        stampBarnacleCluster(ellipsoid, box, -10, 31, 6, 1.0, pal);
        stampBarnacleCluster(ellipsoid, box, 11, 35, -6, 1.1, pal);

        // Draped asymmetric emerald kelp mantle cascading broadly across both shoulders & collar
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 5.0, 51.0, 3.0, 3.4, 2.2, 3.6],
              [s * 12.5, 49.0, 2.0, 3.4, 2.4, 3.8],
              [s * 16.5, 42.5, -1.5, 2.8, 2.2, 3.0],
              [s * 15.8, 33.5 + (s < 0 ? 0 : 2.5), -3.5, 2.2, 1.8, 2.2],
            ],
            (x, y, z, t) => (t > 0.7 ? pal.kelpBright(x, y, z) : Math.floor(y / 3) % 2 === 0 ? pal.kelpDeep(x, y, z) : pal.kelpMid(x, y, z)),
            'foliage',
          );
          // Overlapping kelp cowl fronds spilling forward over upper pectorals
          rod(
            [
              [s * 8.0, 49.5, 5.5, 2.6, 2.0, 2.6],
              [s * 11.8, 43.0, 9.2, 2.3, 1.8, 2.2],
              [s * 11.0, 36.0 + (s < 0 ? -2 : 1), 9.6, 1.7, 1.5, 1.7],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.kelpBright : pal.kelpMid),
            'foliage',
          );
        }
        // Central back kelp shawl strips
        for (const x of [-4, 1, 6]) {
          rod(
            [
              [x, 51.0, -7.0, 2.0],
              [x + 1, 41.0, -11.5, 1.9],
              [x - 1, 31.0, -10.5, 1.6],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.kelpBright : pal.kelpDeep),
            'foliage',
          );
        }

        // Heavy rusted iron anchor-chain baldric slung diagonally across torso front & back + iron belt buckle
        const chainFront = [
          [-11.5, 47.0, 7.5],
          [-7.5, 43.0, 10.8],
          [-3.0, 38.5, 11.8],
          [1.5, 33.5, 11.6],
          [6.5, 28.5, 10.8],
          [10.5, 24.0, 8.2],
        ];
        for (let i = 0; i < chainFront.length - 1; i += 1) {
          const a = chainFront[i];
          const b = chainFront[i + 1];
          rod(
            [[a[0], a[1], a[2], 1.75], [b[0], b[1], b[2], 1.75]],
            (x, y, z) => (hash3(x, y, z) > 0.45 ? pal.ironRust(x, y, z) : pal.ironMid(x, y, z)),
            'iron',
          );
        }
        // Return iron chain across back
        const chainBack = [
          [-11.5, 47.0, 7.5],
          [-12.0, 46.5, -7.0],
          [-5.0, 38.0, -11.5],
          [4.0, 30.0, -11.0],
          [10.5, 24.0, -7.5],
          [10.5, 24.0, 8.2],
        ];
        for (let i = 0; i < chainBack.length - 1; i += 1) {
          const a = chainBack[i];
          const b = chainBack[i + 1];
          rod(
            [[a[0], a[1], a[2], 1.7], [b[0], b[1], b[2], 1.7]],
            (x, y, z) => (hash3(x, y, z) > 0.5 ? pal.ironRust(x, y, z) : pal.ironDark(x, y, z)),
            'iron',
          );
        }
        // Heavy rusted iron waist chain belt + sculpted iron anchor-plate buckle (chunky links, zero checkerboard)
        for (const z of [-9, 9]) {
          box(-11, 22, z, 11, 25, z + (z > 0 ? 1 : -1), (x, y, z2) => (
            Math.floor((x + 12) / 3) % 2 === 0 ? pal.ironRust(x, y, z2) : pal.ironDark(x, y, z2)
          ), 'iron');
        }
        box(-4, 21, 9, 4, 27, 12, pal.ironRust, 'iron');
        box(-2, 23, 12, 2, 25, 13, pal.ironMid, 'iron');
      });

      // 2. Brutish sea-troll head + barnacle crown + ivory lower tusks + piercing pale-jade eyes (3 draws)
      part('head', 'torso', [0, 50, 5], [-10, 44, -4], [10, 64, 18], 'skin_living', ({ ellipsoid, rod, box, stampEvenEye }) => {
        // Thick craggy sea-troll skull & heavy forward jaw
        ellipsoid(0, 53.0, 5.5, 7.6, 7.2, 7.4, (x, y, z) => {
          if (y >= 57.5) return pal.skinLit(x, y, z);
          if (y <= 48.0) return pal.skinDeep(x, y, z);
          return pal.skinMid(x, y, z);
        }, 'skin_living');
        // Heavy jutting lower troll chin strictly below eyes (y=46..50)
        box(-6, 46, 6, 6, 49, 14, pal.skinBelly, 'skin_living');
        // Craggy brow ridge raised cleanly >= 2 vox above eyes (eyes y=52..53, brow y=55..57)
        box(-7, 55, 9, 7, 57, 14, pal.skinDeep, 'skin_living');

        // Pale chalk-white barnacle plates crowning the skull & cheek
        stampBarnacleCluster(ellipsoid, box, -5, 59, 4, 1.0, pal);
        stampBarnacleCluster(ellipsoid, box, 4, 59, 6, 1.15, pal);
        stampBarnacleCluster(ellipsoid, box, 7, 54, 2, 0.85, pal);

        // Two brutal protruding upward ivory lower tusks (`ashlar`)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.2, 47.5, 13.0, 1.25],
              [s * 4.8, 50.8, 14.5, 1.0],
            ],
            pal.barnTip,
            'ashlar',
          );
          // Piercing even-aligned pale-jade emissive_rune eyes (4x2x5 at y=52..53, zFront=14, 100% clear at LOD0 & LOD1!)
          stampEvenEye(
            s < 0 ? -6 : 2,
            52,
            14,
            5,
            (ix, iy, _iz, isFront) => {
              if (isFront && iy === 1 && ix === (s < 0 ? 2 : 1)) return pal.jadeCore;
              if (isFront) return pal.jadeMid;
              return pal.jadeDeep;
            },
            'eye_luminous',
            4,
            2,
          );
        }
      });

      // 3. Massive left crushing arm with barnacle forearm armor (2 draws: skin_living, ashlar)
      part('arm_L', 'torso', [-15, 44, 0], [-28, 12, -10], [-10, 50, 14], 'skin_living', ({ rod, ellipsoid, box }) => {
        rod(
          [
            [-13.5, 44.5, 0.5, 5.2, 4.8, 5.2],
            [-19.5, 36.0, 1.5, 4.6, 4.4, 4.6],
            [-22.0, 26.0, 4.5, 4.8, 4.6, 4.8],
            [-21.5, 18.0, 8.0, 5.2, 4.6, 5.2],
          ],
          (x, y, z) => (y >= 40 ? pal.skinLit(x, y, z) : hash3(x, y, z) > 0.6 ? pal.skinDeep(x, y, z) : pal.skinMid(x, y, z)),
          'skin_living',
        );
        // Thick curled brute knuckle fist
        box(-25, 14, 5, -17, 20, 12, pal.skinDeep, 'skin_living');
        // Barnacle encrustation plates on left shoulder & forearm bracer
        stampBarnacleCluster(ellipsoid, box, -18, 44, 0, 1.25, pal);
        stampBarnacleCluster(ellipsoid, box, -24, 28, 4, 1.15, pal);
        stampBarnacleCluster(ellipsoid, box, -24, 21, 9, 0.9, pal);
      });

      // 4. Massive right arm wielding heavy rusted iron ship-anchor war-maul (3 draws: skin_living, ashlar, iron)
      part('arm_R', 'torso', [15, 44, 0], [10, 6, -12], [32, 50, 34], 'skin_living', ({ rod, ellipsoid, box }) => {
        rod(
          [
            [13.5, 44.5, 0.5, 5.2, 4.8, 5.2],
            [19.5, 35.5, 2.0, 4.6, 4.4, 4.6],
            [21.5, 26.0, 6.5, 4.8, 4.6, 4.8],
            [21.5, 21.0, 11.5, 5.0, 4.5, 5.0],
          ],
          (x, y, z) => (y >= 40 ? pal.skinLit(x, y, z) : pal.skinMid(x, y, z)),
          'skin_living',
        );
        box(18, 17, 8, 25, 24, 15, pal.skinDeep, 'skin_living');
        stampBarnacleCluster(ellipsoid, box, 18, 43, -1, 1.2, pal);
        stampBarnacleCluster(ellipsoid, box, 24, 29, 5, 1.0, pal);

        // Colossal rusted iron ship-anchor war-maul gripped in right fist! (kept safely above y = 6)
        rod(
          [
            [22.0, 21.0, 2.0, 2.0],
            [22.0, 21.0, 26.0, 2.1],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.45 ? pal.ironRust(x, y, z) : pal.ironMid(x, y, z)),
          'iron',
        );
        // Anchor top ring & crossbar stock near fist butt
        box(19, 18, -1, 25, 24, 3, pal.ironDark, 'iron');
        // Heavy curved double anchor flukes crowning the business end (`z = 22..32`)
        rod(
          [
            [22.0, 21.0, 26.0, 2.6],
            [22.0, 13.0, 29.0, 2.2],
            [22.0, 8.5, 23.0, 1.8],
          ],
          (_x, _y, _z, t) => (t > 0.6 ? pal.ironRust : pal.ironMid),
          'iron',
        );
        rod(
          [
            [22.0, 21.0, 26.0, 2.6],
            [22.0, 29.0, 29.0, 2.2],
            [22.0, 33.5, 23.0, 1.8],
          ],
          (_x, _y, _z, t) => (t > 0.6 ? pal.ironRust : pal.ironMid),
          'iron',
        );
        // Broad iron fluke wedge tips
        box(20, 8, 22, 24, 12, 27, pal.ironRust, 'iron');
        box(20, 30, 22, 24, 34, 27, pal.ironRust, 'iron');
        // Crossbar anchor stock at forward shaft
        box(15, 19, 19, 29, 23, 21, pal.ironDark, 'iron');
      });

      // 5-6. Sturdy pillar sea-troll legs grounded 3 vox thick at y = 0..2 (1 draw each: skin_living)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = s * 7.5;
        const xLo = Math.min(s * 1, s * 15);
        const xHi = Math.max(s * 1, s * 15);
        part(legName, 'torso', [cx, 20, 0], [xLo, 0, -8], [xHi, 23, 12], 'skin_living', ({ rod, box }) => {
          rod(
            [
              [cx, 21.0, 0.0, 5.6, 5.0, 5.6],
              [cx + s * 1.0, 12.0, 1.4, 5.0, 4.4, 4.8],
              [cx + s * 1.0, 3.2, 0.5, 4.6, 3.2, 4.6],
            ],
            (x, y, z) => (y >= 11 && y <= 14 ? pal.skinBelly(x, y, z) : y <= 4 ? pal.skinDeep(x, y, z) : pal.skinMid(x, y, z)),
            'skin_living',
          );
          // Broad rounded grounded sea-troll foot pad (3 vox thick y = 0..2)
          box(cx + s * 1 - 4, 0, -5, cx + s * 1 + 4, 2, 7, pal.skinDeep, 'skin_living');
          // Rounded splayed forward toes
          for (const dx of [-3, 0, 3]) {
            box(cx + s * 1 + dx - 1, 0, 7, cx + s * 1 + dx + 1, 2, 10, pal.skinBelly, 'skin_living');
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildLeviathanCreatureEntry({
  id: ASSET_ID,
  name: '藤壶破舷海巨魔',
  nameEn: 'Coastal Barnacle Hullcrusher Troll',
  lore: '受黑帆兄弟会驱使或盘踞暗礁栈桥的海岸巨魔。厚重海青皮肉覆满苍白藤壶壳甲，双肩披垂翡翠海带，斜挎锈铁船锚巨链，手抡沉船大铁锚足以一击劈开舰舷。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['coastal_saltmarsh_harbor', 'pirate_cove_camp'],
  tier: 4,
  rigCategory: 'biped',
  sizeTier: 'large_coastal_troll',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.896, y: 0, z: -0.72 }),
    max: Object.freeze({ x: 0.896, y: 1.984, z: 0.72 }),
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
      tag: 'barnacle_hullcrusher_troll_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.78, y: 0, z: -0.42 }),
        max: Object.freeze({ x: 0.92, y: 2.0, z: 0.96 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'monster', 'coastal', 'troll', 'leviathan', 'barnacle', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 7,
    maxHp: 215,
    ac: 15,
    speed: 9.0,
    abilities: { STR: 22, DEX: 10, CON: 21, INT: 5, WIS: 10, CHA: 7 },
    actions: ['anchor_cleave', 'hull_breaker_slam'],
    xpReward: 1450,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.28 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.22, y: -0.72, z: 0.65 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#20393d', eyelidHex: '#355c61' },
    mouth: { bone: 'head', lipHex: '#76948d', backingHex: '#20393d' },
    overlays: { eyeGlow01: 0.9, eyeGlowHex: '#63ffb8' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'skin_living', secondary: 'ashlar', fixed: 'iron' },
  buildVisual: buildCoastalBarnacleHullcrusherTrollVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
