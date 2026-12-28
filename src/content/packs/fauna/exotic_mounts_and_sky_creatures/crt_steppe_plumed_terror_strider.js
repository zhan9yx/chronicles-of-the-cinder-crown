/**
 * @file src/content/packs/fauna/exotic_mounts_and_sky_creatures/crt_steppe_plumed_terror_strider.js
 * Steppe Plumed Terror Strider (`crt_steppe_plumed_terror_strider`).
 * Biome target: `steppe_windgrass_plateau` (secondary polity: `neutral_steppe_nomad_khanate`).
 *
 * Articulated bipedal riding bird mount (8 solid bones, 12 drawCalls exact at LOD0 & LOD1):
 * - Iridescent teal-and-ochre layered plumage with dramatic crest & tail fan plumes (`feather`).
 * - Deep curved ivory raptor beak (`glaze`, >= 2 vox thick for crisp LOD1).
 * - Sculpted nomad wooden saddle tree (`timber`) over crimson-gold blanket (`fabric`, `saddleSocket`).
 * - Muscular clawed cursorial scaled legs (`scale`) grounded 2 vox thick at y = 0..1.
 * - Symmetric amber `eye_cornea` eyes (2 vox deep) and flared aerodynamic balance wing-tufts.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildAtomicBuffersFromHandle,
  buildExoticCreatureRig,
  createBoneAlignedSaddleSocket,
  hash3,
} from './exoticMountKit.js';

export const ASSET_ID = 'crt_steppe_plumed_terror_strider';
export const BIOME_ID = 'steppe_windgrass_plateau';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '彩羽草原恐鸟骑兽';
const ASSET_NAME_EN = 'Steppe Plumed Terror Strider';
const ASSET_LORE_ZH =
  '风草高原游牧汗国驯养的疾驰恐鸟坐骑，虹彩孔雀青与赭金冠羽迎风怒张，宽扇尾羽缀金斑，象牙弯喙凌厉，粗壮覆鳞利爪双足日行数百里，背鞍以胡杨木与绯毡绑扎。';

const MATERIAL_KEYS = Object.freeze(['feather', 'timber', 'fabric', 'glaze', 'scale', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_raptor',
  archetype: 'avian_cursorial',
  intelligenceTier: 'Low',
  dignityTier: 'ExoticSteppeMount',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.96, 0.72, 0.18]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.16, 0.032, 0.064]),
      max: Object.freeze([-0.096, 0.128, 0.128]),
    }),
    center: Object.freeze([-0.128, 0.08, 0.096]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f5b828',
    eyelidHex: '#183d42',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.096, 0.032, 0.064]),
      max: Object.freeze([0.16, 0.128, 0.128]),
    }),
    center: Object.freeze([0.128, 0.08, 0.096]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f5b828',
    eyelidHex: '#183d42',
    nocturnal: false,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#102426', eyelidHex: '#1c4d52' },
    mouth: { bone: 'head', lipHex: '#e6d8be', backingHex: '#2e221b' },
    overlays: { eyeGlow01: 0.18, eyeGlowHex: '#ffca3d' },
  },
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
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
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'perch',
  strideHz: 2.35,
  sway: 0.042,
  lateral: 0.018,
  counter: 0.05,
  tailLag: 0.88,
  wingLag: 0.52,
  crestLag: 0.36,
  breathHz: 0.56,
  breath: 0.01,
  curiosity: 0.28,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.42,
});

export const MOTION_FIT = undefined;

const STRIDER_LIMITS = Object.freeze({
  body: jointLimits('torso', true, { rx: [-0.22, 0.26], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.36 }),
  neck: jointLimits('neck', false, { rx: [-0.42, 0.58], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.78 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.5], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.76 }),
  tail_0: jointLimits('tail', false, { rx: [-0.36, 0.44], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.62 }),
  wing_L: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.4, 0.4], rz: [-0.65, 0.45], bend: 0.72 }),
  wing_R: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.4, 0.4], rz: [-0.45, 0.65], bend: 0.72 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'terror_strider_khanate_teal',
    look: Object.freeze({ form: 'khanate_teal', biome: BIOME_ID }),
    summaryZh: '孔雀青赭汗国恐鸟：虹彩青翠冠尾、赭金胸羽、象牙巨喙与绯红木鞍',
  }),
  Object.freeze({
    id: 'terror_strider_windgrass_saffron',
    look: Object.freeze({ form: 'windgrass_saffron', biome: BIOME_ID }),
    summaryZh: '藏蓝金穗高原恐鸟：靛蓝金羽冠尾、暖赭躯干与钴蓝铜饰木鞍',
  }),
]);

export const SADDLE_SOCKET = createBoneAlignedSaddleSocket(
  'body',
  [0, 12.5 * VS, -1 * VS],
  Number((48.5 * VS).toFixed(4)),
  'Forward-cantled nomad saddle nestled directly over cursorial hips and feathered wings.',
);

const P_TEAL = Object.freeze({
  tealDeep: paint('feather', 0x103b42, { variance: 0.04 }),
  tealMid: paint('feather', 0x1b6d73, { variance: 0.05 }),
  tealBright: paint('feather', 0x2ba1a6, { variance: 0.04 }),
  emerald: paint('feather', 0x35b89a, { variance: 0.04 }),
  ochreMain: paint('feather', 0xcf8c30, { variance: 0.05 }),
  ochreGold: paint('feather', 0xebb646, { variance: 0.04 }),
  ochreShade: paint('feather', 0x8f5b1e, { variance: 0.05 }),
  bellyCream: paint('feather', 0xe6d6b5, { variance: 0.04 }),
  browMask: 0x132629,
  beakIvory: paint('glaze', 0xefe7d5, { variance: 0.03 }),
  beakShade: paint('glaze', 0xc7bba0, { variance: 0.04 }),
  beakEdge: paint('glaze', 0x453b31, { variance: 0.04 }),
  legScale: paint('scale', 0xc99636, { variance: 0.05 }),
  legShade: paint('scale', 0x8c631c, { variance: 0.05 }),
  clawDark: 0x1c1a18,
  woodMain: paint('timber', 0x7a4222, { variance: 0.04 }),
  woodDark: paint('timber', 0x4a2713, { variance: 0.04 }),
  woodGold: 0xe3b142,
  padBase: paint('silk', 0x992624, { variance: 0.04 }),
  padBorder: 0xe6b440,
  padAccent: paint('silk', 0x23757d, { variance: 0.04 }),
  eyeIris: 0xf5b828,
  eyePupil: 0x12100d,
  eyeGlint: 0xfffce8,
});

const P_SAFFRON = Object.freeze({
  ...P_TEAL,
  tealDeep: paint('feather', 0x1c2447, { variance: 0.04 }),
  tealMid: paint('feather', 0x2e3e7a, { variance: 0.05 }),
  tealBright: paint('feather', 0x4a63ad, { variance: 0.04 }),
  emerald: paint('feather', 0x7a5cb8, { variance: 0.04 }),
  ochreMain: paint('feather', 0xd6962a, { variance: 0.05 }),
  padBase: paint('silk', 0x1e406b, { variance: 0.04 }),
  padAccent: paint('silk', 0xb8382c, { variance: 0.04 }),
});

function buildStriderProfile() {
  return anatomicalProfile([
    { z: -18, cy: 38.0, rx: 4.5, ryTop: 4.8, ryBot: 4.5, station: ANATOMY_STATIONS.muscular_croup },
    { z: -11, cy: 38.5, rx: 8.6, ryTop: 8.2, ryBot: 7.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -1, cy: 37.5, rx: 9.8, ryTop: 8.8, ryBot: 9.0, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 9, cy: 39.0, rx: 9.0, ryTop: 9.4, ryBot: 9.8, station: ANATOMY_STATIONS.chest_keel },
    { z: 16, cy: 41.5, rx: 5.8, ryTop: 6.8, ryBot: 6.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawCursorialFoot(point, cx, cz, pal) {
  // Powerful splayed 3-front-1-back running terror-bird foot grounded 2 vox thick at y = 0..1
  for (let y = 0; y <= 3; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dx * dx + dz * dz <= 5) {
          point(cx + dx, y, cz + dz, y === 0 ? pal.legShade : pal.legScale, 'scale');
        }
      }
    }
  }
  const toes = [
    [0, 8],
    [-4, 6],
    [4, 6],
    [0, -5],
  ];
  for (const [endDx, endDz] of toes) {
    const steps = 12;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const tx = Math.round(cx + endDx * t);
      const tz = Math.round(cz + endDz * t);
      const col = t > 0.72 ? pal.clawDark : pal.legScale;
      const sideShift = endDx < 0 ? 1 : -1;
      point(tx, 0, tz, col, 'scale');
      point(tx, 1, tz, col, 'scale');
      point(tx + sideShift, 0, tz, col, 'scale');
      point(tx + sideShift, 1, tz, col, 'scale');
    }
  }
}

function attachStriderMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const isRun = key === 'run' || key === 'attack_charge';
    const isWalk = key === 'walk' || isRun;
    const freq = isRun ? 7.4 : isWalk ? 4.2 : 1.8;
    const swing = isRun ? 0.56 : isWalk ? 0.34 : 0.0;
    const legL = handle.joints.leg_L;
    const legR = handle.joints.leg_R;
    if (legL && legR && key !== 'death' && key !== 'sleep') {
      legL.rotation.x = Math.sin(t * freq) * swing;
      legR.rotation.x = -Math.sin(t * freq) * swing;
      if (legL.object3D) legL.object3D.rotation.set(legL.rotation.x, legL.rotation.y, legL.rotation.z);
      if (legR.object3D) legR.object3D.rotation.set(legR.rotation.x, legR.rotation.y, legR.rotation.z);
    }
    for (const side of ['L', 'R']) {
      const sign = side === 'L' ? 1 : -1;
      const w = handle.joints[`wing_${side}`];
      if (w) {
        if (key === 'preen') {
          const groom = Math.sin(t * 3.1);
          w.rotation.z = side === 'L' ? 0.52 + 0.14 * groom : -0.18 - 0.04 * Math.sin(t * 2.0);
        } else {
          w.rotation.z = sign * (isRun ? 0.28 + Math.sin(t * freq * 2) * 0.14 : 0.06 + Math.sin(t * 2.2) * 0.04);
        }
        if (w.object3D) w.object3D.rotation.set(w.rotation.x, w.rotation.y, w.rotation.z);
      }
    }
    const tail = handle.joints.tail_0;
    if (tail && key !== 'death') {
      tail.rotation.y += Math.sin(t * (isWalk ? freq : 1.6)) * 0.12;
      tail.rotation.x = isRun ? -0.14 : 0.04 * Math.cos(t * 1.4);
      if (tail.object3D) tail.object3D.rotation.set(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    }
    return res;
  };
}

export function buildSteppePlumedTerrorStriderVisual(ctx = {}) {
  const form = ctx.look?.form || 'khanate_teal';
  const pal = form === 'windgrass_saffron' ? P_SAFFRON : P_TEAL;
  const profile = buildStriderProfile();

  return buildExoticCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'avian',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: STRIDER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    saddleSocket: SADDLE_SOCKET,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachStriderMotion,
    sculpt(part) {
      // 1. Body: iridescent plumage ('feather') + nomad blanket ('fabric') + high wooden saddle tree ('timber') = 3 draws
      part('body', 'root', [0, 38, 0], [-14, 24, -20], [14, 56, 20], 'feather', ({ loft, point, bridge, sweep, ring }) => {
        loft(
          profile,
          -17,
          15,
          (x, y, z, v) => {
            if (v < -0.52) return { color: pal.bellyCream(x, y, z), mat: 'feather' };
            // Overlapping iridescent chevron feather tiers
            const tier = Math.floor((z + Math.abs(x) * 0.55) / 3) % 3;
            if (v > 0.22) {
              return {
                color: tier === 0 ? pal.tealDeep(x, y, z) : tier === 1 ? pal.tealMid(x, y, z) : pal.tealBright(x, y, z),
                mat: 'feather',
              };
            }
            if (z >= 4 && v < 0.15) return { color: pal.ochreGold(x, y, z), mat: 'feather' };
            return {
              color: hash3(x, y, z) > 0.65 ? pal.ochreShade(x, y, z) : pal.ochreMain(x, y, z),
              mat: 'feather',
            };
          },
          { capStart: true, capEnd: true },
        );

        // Layered ochre-to-cream chest breast hackles easing into S-curved neck
        for (let y = 34; y <= 46; y += 1) {
          const hw = Math.round(4.6 - Math.abs(y - 40) * 0.25);
          for (let x = -hw; x <= hw; x += 1) {
            const zOut = Math.round(16.0 - Math.abs(x) * 0.25 - (y - 38) * 0.15);
            const col = y <= 37 ? pal.bellyCream : y <= 42 ? pal.ochreGold : pal.tealBright;
            point(x, y, zOut, col, 'feather');
          }
        }

        // Feathered upper thigh cuffs framing hip joints naturally
        for (const s of [-1, 1]) {
          sweep(
            [
              { x: s * 6.5, y: 34, z: -2, rx: 4.5, ry: 4.6 },
              { x: s * 6.5, y: 27, z: -2, rx: 3.6, ry: 3.8 },
            ],
            (x, y, z) => ({ color: y < 29 ? pal.ochreGold(x, y, z) : pal.tealMid(x, y, z), mat: 'feather' }),
            { capStart: true, capEnd: true },
          );
        }

        // Nomad saddle-blanket ('fabric') hugging mid-back & flanks
        for (let z = -9; z <= 7; z += 1) {
          const sec = profile(z);
          for (let x = -11; x <= 11; x += 1) {
            const u = x / (sec.rx + 1.1);
            if (Math.abs(u) > 0.98) continue;
            const archY = Math.round(sec.cy + (sec.ryTop + 1.0) * Math.sqrt(Math.max(0.1, 1 - u * u * 0.8)));
            const isBorder = z === -9 || z === 7 || Math.abs(x) >= 9;
            const isStripe = Math.abs(z) <= 1;
            const col = isBorder ? pal.padBorder : isStripe ? pal.padAccent : pal.padBase;
            point(x, archY, z, col, 'fabric');
            point(x, archY - 1, z, pal.padBase, 'fabric');
          }
        }
        // 6-connected girth straps anchoring saddle beneath deep breast keel
        for (const gz of [-3, 3]) {
          ring(profile(gz), gz, 0.75, 'fabric', () => pal.padBase);
        }

        // High-cantle carved wooden nomad saddle pommel & cantle ('timber')
        for (const [zBow, hTop] of [[5, 52], [-7, 53]]) {
          for (let x = -6; x <= 6; x += 1) {
            const arch = Math.round(hTop - (x * x) / 14);
            for (let y = 44; y <= arch; y += 1) {
              point(x, y, zBow, y === arch ? pal.woodGold : pal.woodMain, 'timber');
              point(x, y, zBow + (zBow > 0 ? 1 : -1), pal.woodDark, 'timber');
            }
          }
        }
        // Longitudinal timber saddle side bars & sturdy 2-vox stirrup straps surviving LOD1 cleanly
        bridge(-6, 46, -7, -6, 46, 5, 'timber', () => pal.woodDark, 1);
        bridge(6, 46, -7, 6, 46, 5, 'timber', () => pal.woodDark, 1);
        for (const s of [-1, 1]) {
          bridge(s * 6, 45, -1, s * 10, 44, -1, 'timber', () => pal.woodDark, 1);
          bridge(s * 10, 44, -1, s * 10, 33, -1, 'timber', () => pal.woodDark, 1);
          for (let dx = -1; dx <= 1; dx += 1) {
            for (let dz = -1; dz <= 1; dz += 1) {
              point(s * 10 + dx, 32, -1 + dz, pal.woodGold, 'timber');
              point(s * 10 + dx, 33, -1 + dz, dx === 0 ? pal.woodDark : pal.woodGold, 'timber');
            }
          }
        }
      });

      // 2. Tall S-curved feathered runner neck ('feather', 1 draw)
      part('neck', 'body', [0, 43, 12], [-8, 38, 6], [8, 66, 24], 'feather', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 41, z: 12, rx: 5.8, ry: 6.2 },
            { x: 0, y: 49, z: 17, rx: 4.5, ry: 4.8 },
            { x: 0, y: 57, z: 16, rx: 3.9, ry: 4.2 },
            { x: 0, y: 63, z: 18, rx: 3.8, ry: 4.0 },
          ],
          (x, y, z) => ({
            color: z >= 18
              ? pal.ochreGold(x, y, z)
              : y >= 55
                ? pal.tealBright(x, y, z)
                : (Math.floor(y / 3) % 2 === 0 ? pal.tealMid(x, y, z) : pal.emerald(x, y, z)),
            mat: 'feather',
          }),
          { capStart: true, capEnd: true },
        );
      });

      // 3. Fierce skull + iridescent teal-ochre crest plumes + deep curved ivory beak + symmetric eyes (3 draws)
      part('head', 'neck', [0, 62, 18], [-8, 56, 4], [8, 78, 38], 'feather', ({ ellipsoid, sweep, bridge, point }) => {
        ellipsoid(0, 63.5, 20.5, 4.4, 4.0, 5.2, (x, y, z) => {
          if (Math.abs(x) >= 3 && y >= 63 && y <= 66 && z >= 20 && z <= 25) return pal.browMask;
          if (y >= 66) return pal.emerald(x, y, z);
          if (y <= 61) return pal.ochreGold(x, y, z);
          return pal.tealBright(x, y, z);
        }, 'feather');

        // Dramatic fan of iridescent teal-and-ochre head crest plumes swept high & back (2+ vox thick!)
        const crestPlumes = [
          [0, 67, 19, 0, 76, 8, pal.ochreGold],
          [-2, 66, 18, -3, 73, 7, pal.tealBright],
          [2, 66, 18, 3, 73, 7, pal.tealBright],
          [0, 65, 17, 0, 70, 5, pal.emerald],
        ];
        for (const [x0, y0, z0, x1, y1, z1, tipCol] of crestPlumes) {
          bridge(x0, y0, z0, x1, y1, z1, 'feather', (_x, _y, z) => (z < 11 ? tipCol : z < 15 ? pal.tealMid : pal.tealDeep), 1);
        }

        // Massive deep laterally-compressed curved ivory terror-bird beak ('glaze', >= 2 vox thick!)
        sweep(
          [
            { x: 0, y: 63.8, z: 24.0, rx: 2.8, ry: 3.6 },
            { x: 0, y: 63.2, z: 29.0, rx: 2.2, ry: 3.2 },
            { x: 0, y: 61.5, z: 33.5, rx: 1.6, ry: 2.4 },
            { x: 0, y: 58.6, z: 35.0, rx: 1.2, ry: 1.4 },
          ],
          (_x, y, z) => ({
            color: y <= 59.5 || z >= 34 ? pal.beakEdge(0, y, z) : y <= 61 ? pal.beakShade(0, y, z) : pal.beakIvory(0, y, z),
            mat: 'glaze',
          }),
          { capStart: true, capEnd: true },
        );
        // Dark cutting-line lower mandible
        bridge(0, 60.5, 24, 0, 60.0, 31, 'glaze', () => pal.beakEdge, 1);

        // Symmetric fierce golden-amber eyes ('eye_cornea', 2x2 across y=64..65, z=21..22, 2+ vox deep!)
        for (const s of [-1, 1]) {
          for (let y = 64; y <= 65; y += 1) {
            for (let z = 21; z <= 22; z += 1) {
              const col = y === 65 && z === 22 ? pal.eyeGlint : y === 65 && z === 21 ? pal.eyePupil : pal.eyeIris;
              point(s * 3, y, z, col, 'eye_cornea');
              point(s * 4, y, z, col, 'eye_cornea');
              point(s * 5, y, z, col, 'eye_cornea');
            }
          }
        }
      });

      // 4. Broad fan-shaped iridescent teal-and-ochre tail plumes (webbed base + 5 lush vanes, >= 2 vox thick, 1 draw)
      part('tail_0', 'body', [0, 38, -16], [-14, 24, -46], [14, 52, -14], 'feather', ({ bridge, ellipsoid, point }) => {
        // Anchoring tail cushion
        ellipsoid(0, 38.5, -18, 4.5, 3.8, 4.2, (x, y, z) => pal.tealDeep(x, y, z), 'feather');
        // Webbed secondary tail covert fan filling between vane shafts so tail reads lush & peacock-like
        for (let z = -33; z <= -18; z += 1) {
          const t = (-18 - z) / 15;
          const halfW = Math.round(3.2 + t * 5.8);
          const yMid = Math.round(39.0 + t * 3.8);
          for (let x = -halfW; x <= halfW; x += 1) {
            const col = Math.abs(x) >= halfW - 1
              ? pal.tealDeep(x, yMid, z)
              : t > 0.65
                ? pal.emerald(x, yMid, z)
                : pal.tealMid(x, yMid, z);
            point(x, yMid, z, col, 'feather');
            point(x, yMid - 1, z, pal.tealDeep(x, yMid - 1, z), 'feather');
          }
        }
        const vanes = [
          [0, 40, -18, 0, 49, -43],
          [-2, 39, -18, -7, 45, -41],
          [2, 39, -18, 7, 45, -41],
          [-3, 38, -18, -11, 39, -37],
          [3, 38, -18, 11, 39, -37],
        ];
        for (const [x0, y0, z0, x1, y1, z1] of vanes) {
          bridge(x0, y0, z0, x1, y1, z1, 'feather', (x, y, z) => {
            if (z <= -37) return pal.ochreGold(x, y, z);
            if (z <= -32) return pal.emerald(x, y, z);
            if (z <= -26) return pal.tealBright(x, y, z);
            return pal.tealMid(x, y, z);
          }, 2);
          // Broad scalloped eyespot tip pad at vane end (guarantees lush fan at LOD1!)
          ellipsoid(x1, y1, z1, 2.4, 2.0, 2.8, (_x, _y, z) => (z < z1 - 1 ? pal.tealDeep : pal.ochreGold), 'feather');
        }
      });

      // 5-6. Short flared aerodynamic vestigial balance wing-tufts ('feather', 2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -18 : 7;
        const xHi = s < 0 ? -7 : 18;
        part(`wing_${side}`, 'body', [s * 8, 39, 4], [xLo, 31, -12], [xHi, 45, 9], 'feather', ({ bridge, ellipsoid }) => {
          ellipsoid(s * 10.5, 38.5, 1.5, 3.2, 3.0, 5.5, (x, y, z) => (z > 2 ? pal.ochreGold(x, y, z) : pal.tealMid(x, y, z)), 'feather');
          for (let i = 0; i < 4; i += 1) {
            bridge(
              s * 10, 39 - i, 1 - i,
              s * (15 - i * 0.5), 37 - i * 1.1, -9 + i * 0.8,
              'feather',
              (_x, _y, z) => (z < -6 ? pal.tealDeep : i % 2 === 0 ? pal.emerald : pal.ochreGold),
              1,
            );
          }
        });
      }

      // 7-8. Muscular clawed cursorial scaled running legs grounded 2 vox thick at y = 0..1 ('scale', 2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xHip = s * 6;
        const xLo = s < 0 ? -14 : 0;
        const xHi = s < 0 ? 0 : 14;
        part(`leg_${side}`, 'body', [xHip, 30, -2], [xLo, 0, -12], [xHi, 34, 10], 'scale', ({ limb, point }) => {
          limb(
            [
              { x: xHip, y: 31, z: -2, rxLat: 3.1, rxMed: 2.8, rFront: 3.2, rBack: 3.4 },
              { x: xHip, y: 18, z: -4.2, rxLat: 2.3, rxMed: 2.1, rFront: 2.4, rBack: 2.5 },
              { x: xHip, y: 11, z: -2.0, rxLat: 2.0, rxMed: 1.9, rFront: 2.0, rBack: 2.1 },
              { x: xHip, y: 3, z: 0, rxLat: 2.0, rxMed: 1.9, rFront: 2.0, rBack: 2.1 },
            ],
            (x, y, z) => ({
              color: y >= 18 ? pal.legScale(x, y, z) : pal.legShade(x, y, z),
              mat: 'scale',
            }),
            { sideSign: s, capStart: true, capEnd: true },
          );
          // Subtle scale scute ridges down front shin
          for (let y = 5; y <= 16; y += 3) {
            point(xHip, y, 1 - (y > 11 ? 2 : 0), pal.clawDark, 'scale');
          }
          drawCursorialFoot(point, xHip, 0, pal);
        });
      }
    },
  });
}

export function build(ctx = {}) {
  return buildSteppePlumedTerrorStriderVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildSteppePlumedTerrorStriderVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.496, y: 0, z: -1.312 }),
  max: Object.freeze({ x: 0.496, y: 2.496, z: 1.312 }),
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}_body`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'exotic_steppe_mount_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.46, y: 0, z: -1.24 }),
      max: Object.freeze({ x: 0.46, y: 2.38, z: 1.24 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  SADDLE_SOCKET,
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 112,
  maxVertices: 6000,
  declaredVertices: 5400,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['feather', 'timber', 'scale']),
  instanced: false,
  voxelSizeMeters: VS,
  usesSmoothPrimitives: false,
  geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
});

export const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  assetId: ASSET_ID,
  track: 'atlas',
  projection: 'orthographic',
  geometryId: `geo_${ASSET_ID}`,
  azimuthDeg: 38,
  elevationDeg: 18,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['feather']),
  secondaryMaterialIds: Object.freeze(['scale']),
  fixedMaterialIds: Object.freeze(['timber']),
});

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    icon: ICON_RECIPE.recipeId,
    tags: [...ASSET_ENTRY.tags],
    rigCategory: 'avian',
    voxelSize: VS,
    combatStats: {
      level: 4,
      maxHp: 84,
      ac: 14,
      speed: 19.0,
      abilities: { STR: 15, DEX: 18, CON: 14, INT: 2, WIS: 13, CHA: 10 },
      actions: ['beak_strike'],
      xpReward: 290,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildSteppePlumedTerrorStriderVisual({ look: variant.look });
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: Object.freeze(['steppe_windgrass_plateau', 'steppe_grassland']),
  tags: Object.freeze(['fauna', 'mount', 'terror_bird', 'steppe_windgrass_plateau', 'neutral_steppe_nomad_khanate', 'biped']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  saddleSocket: SADDLE_SOCKET,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'exotic_steppe_mount',
    voxelSizeMeters: VS,
    heightMeters: 2.464,
    bodyLengthMeters: 2.688,
    liveRigDrawCalls: 12,
    plainNamingVerified: true,
    saddleSocket: SADDLE_SOCKET,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
    biomeId: BIOME_ID,
    polityId: POLITY_ID,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildSteppePlumedTerrorStriderVisual,
  build: buildSteppePlumedTerrorStriderVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
