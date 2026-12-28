/**
 * @file src/content/packs/fauna/pastoral_livestock_and_farm_animals/crt_farmstead_copper_crest_rooster.js
 * Farmstead Copper-Crest Rooster (`crt_farmstead_copper_crest_rooster`).
 * Biome target: `wildflower_meadow` (polity: `kingdom_morningstar`).
 *
 * Proud strutting barnyard rooster (7 solid bones, 12 drawCalls exact at LOD0 & LOD1):
 * - Vivid crimson scalloped 4-lobe comb and plump twin wattles (`skin_living`, >= 2 vox thick).
 * - Rich copper-russet neck hackles & layered burnished chestnut wings (`feather`).
 * - Fountain of 5 iridescent emerald-teal arching sickle tail plumes (`feather`).
 * - Sharp curved golden beak, scaled shanks, rear spurs, and splayed toes at y = 0..1 (`scale`).
 * - Bright symmetric amber `eye_cornea` eyes surviving LOD1 cleanly.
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
  buildAtomicBuffersFromHandle,
  buildPastoralCreatureRig,
  drawSymmetricLateralEyes,
} from './pastoralFarmKit.js';

export const ASSET_ID = 'crt_farmstead_copper_crest_rooster';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'kingdom_morningstar';
export const VOXEL_SIZE_METERS = 0.022;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '农舍赤冠翠尾公鸡';
const ASSET_NAME_EN = 'Farmstead Copper-Crest Rooster';
const ASSET_LORE_ZH =
  '昂首阔步于晨星王国农舍篱笆与谷堆之间的报晓公鸡。鲜红厚实的波浪鸡冠与垂肉熠熠生辉，红铜颈羽如披肩般张扬，五道虹彩翠青镰尾高拱成瀑，金色利距稳踏泥径。';

const MATERIAL_KEYS = Object.freeze(['feather', 'skin_living', 'scale', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_galliform',
  archetype: 'avian',
  intelligenceTier: 'Low',
  dignityTier: 'PastoralLivestock',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.96, 0.72, 0.18]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-4 * VS, 7 * VS, 6 * VS]),
      max: Object.freeze([-2 * VS, 9 * VS, 8 * VS]),
    }),
    center: Object.freeze([-3 * VS, 8 * VS, 7 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f0b129',
    eyelidHex: '#b34719',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([2 * VS, 7 * VS, 6 * VS]),
      max: Object.freeze([4 * VS, 9 * VS, 8 * VS]),
    }),
    center: Object.freeze([3 * VS, 8 * VS, 7 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#f0b129',
    eyelidHex: '#b34719',
    nocturnal: false,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#26140c', eyelidHex: '#b84c1d' },
    mouth: { bone: 'head', lipHex: '#e3a126', backingHex: '#59330a' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#ffcb47' },
  },
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'fly_flap',
  'graze',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  bendSign: 1,
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'preen',
  strideHz: 2.35,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.04,
  tailLag: 0.72,
  wingLag: 0.45,
  crestLag: 0.2,
  breathHz: 0.56,
  breath: 0.01,
  curiosity: 0.34,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.36,
});

export const MOTION_FIT = undefined;

const ROOSTER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.65], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.86 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.38], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.58 }),
  wing_L: jointLimits('wing', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.95, 0.55], bend: 0.92 }),
  wing_R: jointLimits('wing', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.55, 0.95], bend: 0.92 }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'copper_crest_emerald',
    look: Object.freeze({ form: 'copper_emerald', biome: BIOME_ID }),
    summaryZh: '赤冠翠尾公鸡：红铜颈羽、栗棕翼层、虹彩翠青镰尾与鲜红肉冠',
  }),
  Object.freeze({
    id: 'morningstar_silver_amber',
    look: Object.freeze({ form: 'silver_sapphire', biome: BIOME_ID }),
    summaryZh: '银领蓝尾公鸡：霜银鎏金颈羽、深褐铜翼、孔雀靛蓝镰尾与猩红肉冠',
  }),
]);

const P_COPPER = Object.freeze({
  hackleBright: paint('feather', 0xe68b2e, { variance: 0.04 }),
  hackleMain: paint('feather', 0xc7541c, { variance: 0.05 }),
  hackleDeep: paint('feather', 0x8a3110, { variance: 0.04 }),
  chestMain: paint('feather', 0x733219, { variance: 0.04 }),
  chestDark: paint('feather', 0x3a1c14, { variance: 0.04 }),
  wingBase: paint('feather', 0x8a3818, { variance: 0.04 }),
  wingEdge: paint('feather', 0xc96224, { variance: 0.04 }),
  wingBar: paint('feather', 0x229482, { variance: 0.04 }),
  wingTip: paint('feather', 0x1b2b2e, { variance: 0.04 }),
  tailDeep: paint('feather', 0x0f4247, { variance: 0.04 }),
  tailMid: paint('feather', 0x1b8f7a, { variance: 0.04 }),
  tailBright: paint('feather', 0x47cca8, { variance: 0.04 }),
  tailRim: paint('feather', 0x165963, { variance: 0.04 }),
  combBright: paint('fur', 0xeb2d2d, { variance: 0.03 }),
  combMain: paint('fur', 0xcf1f1f, { variance: 0.04 }),
  combDeep: paint('fur', 0x8f1212, { variance: 0.04 }),
  earLobe: paint('fur', 0xf2dfd8, { variance: 0.03 }),
  beakBright: paint('scale', 0xf2bc38, { variance: 0.04 }),
  beakShade: paint('scale', 0xb07314, { variance: 0.04 }),
  legBright: paint('scale', 0xeba928, { variance: 0.04 }),
  legShade: paint('scale', 0xb57916, { variance: 0.04 }),
  spurIvory: paint('scale', 0xe6cf98, { variance: 0.03 }),
  clawDark: 0x3d2a12,
  eyeIris: 0xffbe2e,
  eyePupil: 0x140e0b,
  eyeGlint: 0xfffaf0,
});

const P_SILVER = Object.freeze({
  ...P_COPPER,
  hackleBright: paint('feather', 0xede6d5, { variance: 0.04 }),
  hackleMain: paint('feather', 0xc7bba4, { variance: 0.05 }),
  hackleDeep: paint('feather', 0x857865, { variance: 0.04 }),
  chestMain: paint('feather', 0x2f3338, { variance: 0.04 }),
  chestDark: paint('feather', 0x1b1e21, { variance: 0.04 }),
  wingBase: paint('feather', 0x544b42, { variance: 0.04 }),
  wingEdge: paint('feather', 0xd6caa8, { variance: 0.04 }),
  wingBar: paint('feather', 0x1d4d73, { variance: 0.04 }),
  tailDeep: paint('feather', 0x122645, { variance: 0.04 }),
  tailMid: paint('feather', 0x1d4f80, { variance: 0.04 }),
  tailBright: paint('feather', 0x3c8ec4, { variance: 0.04 }),
  tailRim: paint('feather', 0x143359, { variance: 0.04 }),
});

function drawRoosterFoot(point, rod, cx, cz, pal) {
  // 2-vox thick grounded splayed rooster toes separated cleanly between L/R feet at LOD0 & LOD1
  const outSign = cx < 0 ? -1 : 1;
  const toes = [
    [cx, cz + 6.5],
    [cx + outSign * 3.2, cz + 5.2],
    [cx - outSign * 2.1, cz + 5.0],
    [cx, cz - 3.8],
  ];
  for (const [tx, tz] of toes) {
    rod(
      [
        [cx, 1.0, cz, 1.35],
        [tx, 0.5, tz, 1.15],
      ],
      (wx, wy, wz, t) => ({
        color: t > 0.72 ? pal.clawDark : wy === 0 ? pal.legShade(wx, wy, wz) : pal.legBright(wx, wy, wz),
        mat: 'scale',
      }),
      'scale',
    );
    // Guarantee flush grounded bottom pad across both y=0 and y=1
    const steps = 6;
    for (let i = 0; i <= steps; i += 1) {
      const f = i / steps;
      const px = Math.round(cx + (tx - cx) * f);
      const pz = Math.round(cz + (tz - cz) * f);
      const col = f > 0.75 ? pal.clawDark : pal.legBright;
      point(px, 0, pz, col, 'scale');
      point(px, 1, pz, col, 'scale');
      point(px + (px >= cx ? -1 : 1), 0, pz, col, 'scale');
      point(px + (px >= cx ? -1 : 1), 1, pz, col, 'scale');
    }
  }
}

function attachRoosterMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const isFlap = key === 'fly_flap' || key === 'attack_wing_gust';
    const isWalk = key === 'walk' || key === 'run';
    const isPeck = key === 'graze' || key === 'attack_bite' || key === 'attack';

    if (handle.joints.head && key !== 'death' && key !== 'sleep') {
      const bob = isWalk ? Math.sin(t * 9.0) * 0.14 : Math.sin(t * 2.2) * 0.05;
      const peck = isPeck ? Math.max(0, Math.sin(t * 5.2)) * 0.42 : 0;
      handle.joints.head.rotation.x += bob + peck;
      if (handle.joints.head.object3D) {
        const r = handle.joints.head.rotation;
        handle.joints.head.object3D.rotation.set(r.x, r.y, r.z);
      }
    }
    if (handle.joints.tail && key !== 'death') {
      handle.joints.tail.rotation.x += Math.sin(t * 2.8) * 0.08;
      handle.joints.tail.rotation.y += Math.cos(t * 1.9) * 0.08;
      if (handle.joints.tail.object3D) {
        const r = handle.joints.tail.rotation;
        handle.joints.tail.object3D.rotation.set(r.x, r.y, r.z);
      }
    }
    for (const side of ['L', 'R']) {
      const s = side === 'L' ? 1 : -1;
      const w = handle.joints[`wing_${side}`];
      if (w && isFlap) {
        w.rotation.z = s * (0.28 + Math.sin(t * 12.0) * 0.45);
        if (w.object3D) w.object3D.rotation.set(w.rotation.x, w.rotation.y, w.rotation.z);
      }
    }
    return res;
  };
}

export function buildFarmsteadCopperCrestRoosterVisual(ctx = {}) {
  const form = ctx.look?.form || 'copper_emerald';
  const pal = form === 'silver_sapphire' ? P_SILVER : P_COPPER;

  return buildPastoralCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'avian',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: ROOSTER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachRoosterMotion,
    sculpt(part) {
      // 1. Plump proud strutting barnyard rooster chest & rump ('feather', 1 draw)
      part('torso', 'root', [0, 17, 0], [-10, 8, -14], [10, 28, 14], 'feather', ({ sweep, ellipsoid }) => {
        sweep(
          [
            { x: 0, y: 17.5, z: -8.5, rx: 4.5, ry: 4.6 },
            { x: 0, y: 16.5, z: -2.0, rx: 6.4, ry: 6.6 },
            { x: 0, y: 18.0, z: 4.5, rx: 6.6, ry: 7.0 },
            { x: 0, y: 20.5, z: 8.5, rx: 5.0, ry: 5.4 },
          ],
          (x, y, z) => ({
            color: z >= 5 && y >= 18
              ? pal.hackleMain(x, y, z)
              : y <= 13 ? pal.chestDark(x, y, z) : pal.chestMain(x, y, z),
            mat: 'feather',
          }),
          { capStart: true, capEnd: true },
        );
        // Proud puffed chest breast shield
        ellipsoid(0, 18.5, 6.2, 5.6, 5.4, 5.0, (x, y, z, _nx, ny) => (
          ny > 0.25 ? pal.hackleBright(x, y, z) : ny < -0.35 ? pal.chestDark(x, y, z) : pal.chestMain(x, y, z)
        ), 'feather');
        // Saddle hackles draping back smoothly into tail base
        ellipsoid(0, 21.5, -5.5, 5.0, 2.8, 5.4, (x, y, z) => (
          Math.abs(x) >= 3 ? pal.hackleBright(x, y, z) : pal.hackleMain(x, y, z)
        ), 'feather');
      });

      // 2. Arched copper-russet neck hackles, skull, vivid crimson comb & wattles, golden beak & eyes (4 draws)
      part('head', 'torso', [0, 21, 6], [-8, 15, 2], [8, 39, 22], 'feather', ({ sweep, ellipsoid, rod, box, point }) => {
        // Arched proud feathered neck mantle
        sweep(
          [
            { x: 0, y: 20.0, z: 6.5, rx: 5.2, ry: 5.2 },
            { x: 0, y: 24.0, z: 8.5, rx: 4.5, ry: 4.6 },
            { x: 0, y: 27.5, z: 10.5, rx: 3.9, ry: 4.0 },
          ],
          (x, y, z) => ({
            color: (z <= 8.5 || Math.abs(x) >= 3) && y <= 26
              ? pal.hackleBright(x, y, z)
              : y <= 23 ? pal.hackleDeep(x, y, z) : pal.hackleMain(x, y, z),
            mat: 'feather',
          }),
          { capStart: true, capEnd: true },
        );
        // Draped copper-gold hackle capelet ruff flaring over shoulders
        for (let a = -Math.PI; a <= Math.PI; a += 0.28) {
          const hx = Math.round(Math.sin(a) * 4.6);
          const hz = Math.round(7.4 + Math.cos(a) * 3.8);
          rod(
            [
              [hx * 0.7, 24.5, hz, 1.3],
              [hx, 20.2, hz - 0.6, 1.2],
            ],
            (wx, wy, wz) => (Math.floor(Math.abs(wx) + wz) % 2 === 0 ? pal.hackleBright(wx, wy, wz) : pal.hackleMain(wx, wy, wz)),
            'feather',
          );
        }

        // Proud rounded rooster cranium
        ellipsoid(0, 28.8, 11.4, 3.6, 3.6, 4.0, (x, y, z, _nx, ny) => (
          ny > 0.2 ? pal.hackleBright(x, y, z) : pal.hackleMain(x, y, z)
        ), 'feather');

        // Vivid scalloped 4-lobe crimson comb ('skin_living', 2-3 vox thick for crisp LOD1 survival!)
        box(-1, 31, 8, 1, 33, 14, (x, y, z) => (y === 31 ? pal.combDeep(x, y, z) : pal.combMain(x, y, z)), 'skin_living');
        const lobes = [
          [9, 34, 1.2],
          [11, 36, 1.35],
          [13, 36, 1.3],
          [15, 34, 1.1],
        ];
        for (const [lz, topY, r] of lobes) {
          rod(
            [
              [0, 31.8, lz, 1.2],
              [0, topY, lz, r],
            ],
            (wx, wy, wz, t) => (t > 0.5 ? pal.combBright(wx, wy, wz) : pal.combMain(wx, wy, wz)),
            'skin_living',
          );
        }

        // Plump twin hanging crimson wattles under beak ('skin_living')
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 1.1, 26.2, 13.8, 1.15],
              [s * 1.2, 22.8, 14.4, 1.25],
            ],
            (wx, wy, wz, t) => (t > 0.6 ? pal.combBright(wx, wy, wz) : pal.combDeep(wx, wy, wz)),
            'skin_living',
          );
          // Cheek rosy ear-lobe accents tucked behind eye
          box(s * 3, 27, 9, s * 3, 28, 10, (x, y, z) => pal.earLobe(x, y, z), 'skin_living');
        }

        // Sharp curved golden-ochre beak ('scale', >= 2 vox wide!)
        rod(
          [
            [0, 28.4, 14.4, 1.6],
            [0, 28.0, 17.2, 1.35],
            [0, 27.0, 19.2, 1.05],
          ],
          (wx, wy, wz, t) => (t > 0.72 ? pal.beakShade(wx, wy, wz) : pal.beakBright(wx, wy, wz)),
          'scale',
        );
        rod(
          [
            [0, 26.8, 14.2, 1.2],
            [0, 26.6, 17.2, 0.95],
          ],
          (wx, wy, wz) => pal.beakShade(wx, wy, wz),
          'scale',
        );

        // Symmetric bright golden-amber rooster eyes
        drawSymmetricLateralEyes(point, {
          xInner: 2,
          xOuter: 4,
          yEven: 28,
          zEven: 12,
          iris: pal.eyeIris,
          pupil: pal.eyePupil,
          glint: pal.eyeGlint,
          mat: 'eye_cornea',
        });
      });

      // 3-4. Layered folded burnished chestnut wings with iridescent wing bar ('feather', 2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -12 : 2;
        const xHi = s < 0 ? -2 : 12;
        part(`wing_${side}`, 'torso', [s * 5, 19, 1], [xLo, 11, -12], [xHi, 25, 10], 'feather', ({ ellipsoid, rod }) => {
          // Layered wing covert shoulder curving snugly around flank
          ellipsoid(s * 6.8, 18.8, 0.2, 2.8, 4.8, 7.6, (x, y, z) => {
            if (z <= -4.5) return pal.wingTip(x, y, z);
            if (z <= -1.0 && y <= 20) return pal.wingBar(x, y, z);
            if (y >= 20.5) return pal.wingEdge(x, y, z);
            return pal.wingBase(x, y, z);
          }, 'feather');
          // Rounded flight feathers stepping diagonally backward
          for (let i = 0; i < 3; i += 1) {
            rod(
              [
                [s * 6.4, 19.6 - i * 1.9, 2.5 - i * 1.4, 1.5],
                [s * 6.8, 17.8 - i * 2.0, -7.5 - i * 0.8, 1.25],
              ],
              (wx, wy, wz, t) => (t > 0.65 ? pal.wingTip(wx, wy, wz) : t > 0.3 ? pal.wingBar(wx, wy, wz) : pal.wingEdge(wx, wy, wz)),
              'feather',
            );
          }
        });
      }

      // 5. Iridescent emerald-teal arching sickle tail plumes fanned distinctly in 3D ('feather', 1 draw)
      part('tail', 'torso', [0, 19, -8], [-10, 12, -32], [10, 44, -5], 'feather', ({ rod }) => {
        // Thick overlapping tail base cushion embedded cleanly in rump
        rod(
          [
            [0, 18.5, -7.0, 3.4],
            [0, 23.0, -10.5, 3.2],
          ],
          (wx, wy, wz) => pal.tailDeep(wx, wy, wz),
          'feather',
        );
        // 5 bold fanned arching sickle plumes staggered in height and spread so tips separate cleanly
        const plumes = [
          [0, 39.5, -13.5, 32.5, -24.5, 23.0, -28.0, 1.7],
          [-3.2, 35.5, -12.8, 28.5, -22.5, 19.5, -25.5, 1.55],
          [3.2, 35.5, -12.8, 28.5, -22.5, 19.5, -25.5, 1.55],
          [-5.6, 30.0, -11.8, 23.5, -20.0, 16.5, -22.5, 1.4],
          [5.6, 30.0, -11.8, 23.5, -20.0, 16.5, -22.5, 1.4],
        ];
        for (const [px, yPeak, zPeak, yMid, zMid, yTip, zTip, baseR] of plumes) {
          rod(
            [
              [px * 0.35, 21.0, -9.0, baseR + 0.3],
              [px * 0.72, yPeak * 0.76 + 4.5, (zPeak - 9) * 0.48, baseR + 0.1],
              [px, yPeak, zPeak, baseR],
              [px * 1.15, yMid, zMid, baseR - 0.15],
              [px * 1.25, yTip, zTip, Math.max(1.15, baseR - 0.35)],
            ],
            (wx, wy, wz, t, seg) => {
              if (seg <= 0) return pal.tailDeep(wx, wy, wz);
              if (seg >= 3 && t > 0.35) return pal.tailBright(wx, wy, wz);
              return (Math.floor(wy + Math.abs(wx)) % 2 === 0) ? pal.tailMid(wx, wy, wz) : pal.tailRim(wx, wy, wz);
            },
            'feather',
          );
        }
      });

      // 6-7. Feathered drumsticks + scaled golden shanks + rear spurs + splayed grounded toes (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xHip = s * 5;
        const xLo = s < 0 ? -12 : 0;
        const xHi = s < 0 ? 0 : 12;
        part(`leg_${side}`, 'torso', [xHip, 15, 0], [xLo, 0, -6], [xHi, 20, 10], 'scale', ({ ellipsoid, rod, point }) => {
          // Plump russet feathered drumstick cuff
          ellipsoid(xHip, 13.8, -0.5, 2.7, 3.6, 3.0, (x, y, z) => (
            y <= 11.5 ? pal.chestDark(x, y, z) : pal.chestMain(x, y, z)
          ), 'feather');
          // Golden scaled shank
          rod(
            [
              [xHip, 11.5, -0.8, 1.55],
              [xHip, 6.2, -0.2, 1.4],
              [xHip, 1.2, 0.5, 1.45],
            ],
            (wx, wy, wz) => (wz < 0 ? pal.legShade(wx, wy, wz) : pal.legBright(wx, wy, wz)),
            'scale',
          );
          // Proud sharp amber-to-ivory rear rooster spur (2 vox thick!)
          rod(
            [
              [xHip, 5.2, -0.8, 1.2],
              [xHip, 6.4, -3.5, 1.05],
            ],
            (wx, wy, wz, t) => (t > 0.6 ? pal.spurIvory(wx, wy, wz) : pal.legShade(wx, wy, wz)),
            'scale',
          );
          drawRoosterFoot(point, rod, xHip, 0.5, pal);
        });
      }
    },
  });
}

export function build(ctx = {}) {
  return buildFarmsteadCopperCrestRoosterVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildFarmsteadCopperCrestRoosterVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.209, y: 0, z: -0.55 }),
  max: Object.freeze({ x: 0.209, y: 0.924, z: 0.55 }),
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
    tag: 'pastoral_livestock_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.21, y: 0, z: -0.53 }),
      max: Object.freeze({ x: 0.21, y: 0.90, z: 0.50 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 96,
  maxVertices: 6000,
  declaredVertices: 4400,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['feather', 'skin_living', 'scale']),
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
  azimuthDeg: 42,
  elevationDeg: 18,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['feather']),
  secondaryMaterialIds: Object.freeze(['skin_living']),
  fixedMaterialIds: Object.freeze(['scale']),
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
      level: 1,
      maxHp: 12,
      ac: 12,
      speed: 7.0,
      abilities: { STR: 6, DEX: 14, CON: 9, INT: 2, WIS: 12, CHA: 10 },
      actions: ['beak_peck'],
      xpReward: 10,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildFarmsteadCopperCrestRoosterVisual({ look: variant.look });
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
  subBiomes: Object.freeze(['wildflower_meadow', 'pasture_farmland']),
  tags: Object.freeze(['fauna', 'livestock', 'rooster', 'avian', 'pastoral', 'wildflower_meadow', 'kingdom_morningstar']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'pastoral_barnyard_fowl',
    voxelSizeMeters: VS,
    heightMeters: 0.924,
    bodyLengthMeters: 1.1,
    liveRigDrawCalls: 12,
    plainNamingVerified: true,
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
  buildVisual: buildFarmsteadCopperCrestRoosterVisual,
  build: buildFarmsteadCopperCrestRoosterVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
