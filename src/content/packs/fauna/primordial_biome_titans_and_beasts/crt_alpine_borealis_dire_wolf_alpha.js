/**
 * @file src/content/packs/fauna/primordial_biome_titans_and_beasts/crt_alpine_borealis_dire_wolf_alpha.js
 * Alpine Borealis Dire-Wolf Alpha (`crt_alpine_borealis_dire_wolf_alpha`).
 * Biome: `alpine_frost_ridge` (vs = 0.033m).
 *
 * Legendary frostpeak alpha dire-wolf (`quadruped`, 7 bones, 14 drawCalls):
 * - Broad muscular lupine torso wrapped in thick snow-white chest/shoulder
 *   fur ruff and midnight-indigo dorsal mantle (`fur`), crowned along the nape,
 *   massive shoulders, and spine by a jagged crystalline glacial-blue ice-spine
 *   crest (`ice`) inlaid with shimmering aurora-cyan veins (`emissive_rune`).
 * - Fierce noble dire-wolf head centered on `HC = -0.5` with flared snow-white
 *   cheek ruffs, tall pointed frost-tipped ears, snarling muzzle with ivory-white
 *   fangs, and symmetrical glowing cyan predator eyes (`emissive_rune`).
 * - Lush snow-white alpha banner tail plume (`snow`, glacial blue-indigo base)
 *   sweeping proudly behind muscular haunches.
 * - Four powerful wolf limbs (`fur`) sheathed in crystalline glacial-blue
 *   frost-armored paws & ice claws (`ice`) grounded flat at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildPrimordialEntry,
  buildPrimordialRig,
  lerpHex,
} from './primordialsRigKit.js';

export const ASSET_ID = 'crt_alpine_borealis_dire_wolf_alpha';
export const BIOME_ID = 'alpine_frost_ridge';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.033;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'ice', 'snow', 'emissive_rune', 'eye_cornea', 'eyelid_skin']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'canidae_borealis_alpha',
  archetype: 'alpine_frostpeak_dire_wolf_alpha',
  attackFlavor: 'bite_lunge',
  intelligenceTier: 'Instinct',
  dignityTier: 'AlpineFrostRidgeAlpha',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.94,
  moodTint: Object.freeze([0.32, 0.9, 1.0]),
});

// head pivot [0, 34, 19]; recessed hooded Option-B predator eyes R x=4..5, L x=-6..-5, y=40..41, z=30
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-6 * VS, 6 * VS, 11 * VS]),
      max: Object.freeze([-4 * VS, 8 * VS, 12 * VS]),
    }),
    center: Object.freeze([-5 * VS, 7 * VS, 11.5 * VS]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#4ae8ff',
    eyelidHex: '#18223d',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([4 * VS, 6 * VS, 11 * VS]),
      max: Object.freeze([6 * VS, 8 * VS, 12 * VS]),
    }),
    center: Object.freeze([5 * VS, 7 * VS, 11.5 * VS]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#4ae8ff',
    eyelidHex: '#18223d',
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
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.048,
  tailLag: 0.42,
  crestLag: 0.22,
  breathHz: 0.34,
  breath: 0.013,
  curiosity: 0.32,
  windup: 0.3,
  strike: 0.16,
  recovery: 0.36,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'borealis_alpha_midnight_aurora',
    look: Object.freeze({ form: 'midnight_aurora', biome: BIOME_ID }),
    summaryZh: '极光冰脊雪原恐狼王：夜靛背毛、厚雪白胸鬃、冰晶脊棱与寒青猎眸',
  }),
  Object.freeze({
    id: 'borealis_alpha_starlight_glacier',
    look: Object.freeze({ form: 'starlight_glacier', biome: 'alpine_snowpeak' }),
    summaryZh: '星辉霜影恐狼王：岚银蓝披毛、霜象牙围领、紫晶冰棘与星青极光脉纹',
  }),
]);

const P_AURORA = Object.freeze({
  indigoDeep: paint('fur', 0x161f38, { variance: 0.05 }),
  indigoMain: paint('fur', 0x26355c, { variance: 0.05 }),
  indigoLit: paint('fur', 0x42588a, { variance: 0.05 }),
  frostWhite: paint('fur', 0xe8f1fa, { variance: 0.03 }),
  frostMist: paint('fur', 0xb6cae3, { variance: 0.04 }),
  earInner: paint('fur', 0x7384a6, { variance: 0.04 }),
  fangIvory: 0xf4f8ff,
  noseDark: 0x141724,
  iceDeep: paint('glaze', 0x245d8c, { variance: 0.04 }),
  iceMain: paint('glaze', 0x4ca6db, { variance: 0.05 }),
  iceTip: paint('glaze', 0xa8e8ff, { variance: 0.03 }),
  snowBase: paint('plaster', 0x5c7399, { variance: 0.04 }),
  snowMid: paint('plaster', 0xadc6e6, { variance: 0.04 }),
  snowBright: paint('plaster', 0xeaf4ff, { variance: 0.03 }),
  auroraCore: 0xd9ffff,
  auroraHalo: 0x2ce6ff,
  eyeCore: 0xf0ffff,
  eyeIris: 0x4ae8ff,
  pupilDark: 0x051824,
});

const P_STARLIGHT = Object.freeze({
  ...P_AURORA,
  indigoDeep: paint('fur', 0x29324d, { variance: 0.05 }),
  indigoMain: paint('fur', 0x465578, { variance: 0.05 }),
  indigoLit: paint('fur', 0x6f82a8, { variance: 0.05 }),
  frostWhite: paint('fur', 0xf0f4fa, { variance: 0.03 }),
  iceDeep: paint('glaze', 0x42337d, { variance: 0.04 }),
  iceMain: paint('glaze', 0x7a66bd, { variance: 0.05 }),
  iceTip: paint('glaze', 0xc9b8ff, { variance: 0.03 }),
  auroraCore: 0xf4e8ff,
  auroraHalo: 0x9970ff,
  eyeIris: 0x62f2ff,
});

const WOLF_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.32 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.44], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.7 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.56 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.9, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.9, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.9, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.9, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
});

function buildWolfProfile() {
  // Powerful alpha dire-wolf profile: broad deep chest & massive ruffed shoulders tapering smoothly to strong muscular haunches.
  return anatomicalProfile([
    { z: -24, cy: 29.0, rx: 5.8, ryTop: 6.4, ryBot: 5.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 29.5, rx: 9.4, ryTop: 8.8, ryBot: 7.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 28.2, rx: 8.2, ryTop: 7.8, ryBot: 7.0, station: ANATOMY_STATIONS.tucked_flank },
    { z: 10, cy: 29.2, rx: 10.0, ryTop: 9.8, ryBot: 9.4, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 19, cy: 31.0, rx: 10.4, ryTop: 10.4, ryBot: 9.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 24, cy: 31.2, rx: 7.6, ryTop: 7.4, ryBot: 6.8, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function attachWolfMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'attack_charge';
    const spd = clip === 'run' || clip === 'attack_charge' ? 6.8 : 3.6;
    const breath = Math.sin(t * 2.0);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;

      if (name === 'root') continue;

      if (name === 'torso') {
        if (isMove) {
          p.y += VS * 0.9 * Math.abs(Math.sin(t * spd));
          r.x = clip === 'run' ? 0.08 : 0.03;
        } else if (clip === 'attack' || clip === 'special') {
          p.y += VS * 1.2 * Math.sin(actionT * 5.6);
          r.x = -0.14 * Math.sin(actionT * 5.6);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 0.9));
          r.z = 0.56 * e;
          p.y -= VS * 11 * e;
        } else {
          r.x = 0.014 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'attack' || clip === 'attack_charge') r.x = 0.24 * Math.sin(actionT * 6.0);
        else if (clip === 'special') r.x = -0.34 * Math.sin(actionT * 3.8);
        else { r.y = 0.14 * Math.sin(t * 1.15); r.x = -0.025 * breath; }
      } else if (name === 'tail') {
        r.x = 0.14 * Math.sin(t * 2.4);
        r.y = 0.26 * Math.sin(t * 2.0);
      } else if (name.startsWith('leg_')) {
        const isLower = name.endsWith('_lower');
        const isDiagA = name.startsWith('leg_FL') || name.startsWith('leg_BR');
        const phase = isDiagA ? 0 : Math.PI;
        if (isMove) {
          const swing = Math.sin(t * spd + phase);
          if (isLower) {
            r.x = -(clip === 'run' || clip === 'attack_charge' ? 0.58 : 0.34) * Math.max(0, -swing);
          } else {
            r.x = (clip === 'run' || clip === 'attack_charge' ? 0.46 : 0.28) * swing;
          }
        } else if (clip === 'attack') {
          if (name.startsWith('leg_F')) {
            r.x = isLower ? -0.35 * Math.max(0, Math.sin(actionT * 5.6)) : -0.3 * Math.sin(actionT * 5.6);
          }
        } else if (clip === 'sleep') {
          r.x = isLower ? -0.45 : (name.startsWith('leg_F') ? 0.26 : -0.22);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildAlpineBorealisDireWolfAlphaVisual(ctx = {}) {
  const form = ctx.look?.form || 'midnight_aurora';
  const pal = form === 'starlight_glacier' ? P_STARLIGHT : P_AURORA;
  const profile = buildWolfProfile();
  const HC = -0.5;

  return buildPrimordialRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: WOLF_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachWolfMotion,
    sculpt(part) {
      // 1. Snow-white & midnight-indigo dire-wolf torso crowned with crystalline glacial-blue ice-spine crest & aurora veins (3 draws: fur, ice, emissive_rune)
      part('torso', 'root', [0, 29, 0], [-16, 17, -28], [16, 56, 28], 'fur', ({ loft, ellipsoid, rod, box }) => {
        loft(
          profile,
          -23,
          23,
          (x, y, z, v) => {
            const ax = Math.abs(x);
            if (v < -0.32 || z > 17) return { color: pal.frostWhite(x, y, z), mat: 'fur' };
            if (v < 0.08 && Math.sin(z * 0.45 + ax * 0.4) > 0.1) return { color: pal.frostMist(x, y, z), mat: 'fur' };
            if (v > 0.56) return { color: pal.indigoDeep(x, y, z), mat: 'fur' };
            if (v > 0.18) return { color: pal.indigoMain(x, y, z), mat: 'fur' };
            return { color: pal.indigoLit(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Thick luxurious snow-white alpha ruff wrapping neck base, broad shoulders & chest keel!
        ellipsoid(0, 32.2, 19.8, 10.6, 8.8, 7.6, (x, y, z) => {
          const lock = Math.sin(Math.atan2(y - 32.2, x) * 8 + z * 0.35);
          return y < 29 || lock > 0.15 ? pal.frostWhite(x, y, z) : pal.frostMist(x, y, z);
        }, 'fur');
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.5, 38.0, 17.5, 3.8],
              [s * 9.5, 33.5, 16.5, 3.6],
              [s * 10.4, 26.5, 14.5, 2.8],
            ],
            (_x, y, _z, t) => (y < 31 || t > 0.4 ? pal.frostWhite : pal.frostMist),
            'fur',
          );
        }

        // Jagged crystalline glacial-blue ice-spine crest soaring along shoulders, spine & haunches (`ice`)!
        const spineCrystals = [
          { x: 0, z: 18.0, yBase: 38.0, h: 14.5, lean: -5.5, r: 2.8 },
          { x: 0, z: 10.0, yBase: 37.5, h: 12.2, lean: -5.0, r: 2.5 },
          { x: 0, z: 2.0, yBase: 35.5, h: 9.8, lean: -4.2, r: 2.2 },
          { x: 0, z: -6.5, yBase: 35.2, h: 8.6, lean: -4.0, r: 2.1 },
          { x: 0, z: -15.0, yBase: 36.2, h: 7.4, lean: -4.2, r: 1.9 },
        ];
        for (const c of spineCrystals) {
          rod(
            [
              [c.x, c.yBase - 1.5, c.z, c.r],
              [c.x, c.yBase + c.h * 0.55, c.z + c.lean * 0.48, c.r * 0.72],
              [c.x, c.yBase + c.h, c.z + c.lean, 1.05],
            ],
            (_x, _y, _z, t) => (t > 0.7 ? pal.iceTip : t > 0.3 ? pal.iceMain : pal.iceDeep),
            'ice',
          );
          // Shimmering aurora-cyan rune vein core nested cleanly along each crystal blade base!
          box(c.x - 1, Math.round(c.yBase + 1), Math.round(c.z - 1), c.x + 1, Math.round(c.yBase + c.h * 0.42), Math.round(c.z), (x, y) => (
            x === 0 && y > c.yBase + 2 ? pal.auroraCore : pal.auroraHalo
          ), 'emissive_rune');
        }
        // Flanking twin glacial shoulder crystal pauldrons (centered on HC = -0.5 for exact 0.00% LOD1 X drift!)
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 7.2, 36.5, 16.0, 2.5],
              [HC + s * 11.6, 42.8, 12.2, 2.0],
              [HC + s * 14.2, 47.0, 9.2, 1.5],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.iceTip : pal.iceMain),
            'ice',
          );
          rod(
            [
              [HC + s * 6.8, 35.2, 8.8, 2.2],
              [HC + s * 10.8, 40.2, 5.0, 1.7],
              [HC + s * 12.4, 43.2, 2.8, 1.3],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.iceTip : pal.iceMain),
            'ice',
          );
        }
      });

      // 2. Fierce noble dire-wolf head centered on HC = -0.5: white cheek ruffs, tall pointed ears, snarling fangs & recessed cyan eyes
      part('head', 'torso', [0, 34, 19], [-16, 26, 12], [16, 56, 42], 'fur', ({ sweep, ellipsoid, rod, recessedEyePair }) => {
        // Powerful arched lupine neck
        sweep(
          [
            { x: HC, y: 32.0, z: 18.5, rx: 6.4, ry: 6.4 },
            { x: HC, y: 36.5, z: 22.0, rx: 5.8, ry: 5.8 },
            { x: HC, y: 39.2, z: 25.0, rx: 5.6, ry: 5.4 },
          ],
          (x, y, z) => (
            y < 34 || z > 24.5 ? pal.frostWhite(x, y, z) : pal.indigoMain(x, y, z)
          ),
          { capStart: true, capEnd: true },
        );

        // Broad alpha dire-wolf skull (z <= 32.5 so z = 28..31 eyes sit clearly visible!)
        ellipsoid(HC, 39.8, 26.8, 6.8, 5.8, 5.8, (x, y, z) => (
          y >= 43.2 ? pal.indigoDeep(x, y, z) : y <= 36.2 ? pal.frostWhite(x, y, z) : pal.indigoMain(x, y, z)
        ), 'fur');
        // Heavy brow furrow & dark cheekbone frame accentuating slanted glowing cyan alpha eyes
        for (const s of [-1, 1]) {
          ellipsoid(HC + s * 4.2, 42.4, 29.8, 2.4, 1.05, 2.2, pal.indigoDeep, 'fur');
          ellipsoid(HC + s * 6.0, 40.2, 29.0, 1.3, 1.4, 1.6, pal.indigoDeep, 'fur');
          // Thick flared snow-white wolf cheek ruffs!
          rod(
            [
              [HC + s * 5.2, 38.0, 26.0, 3.0],
              [HC + s * 8.8, 35.6, 24.2, 2.6],
              [HC + s * 10.6, 32.6, 22.2, 1.9],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.frostMist : pal.frostWhite),
            'fur',
          );
          // Tall fierce pointed frost-tipped wolf ears angled alertly upward & outward
          rod(
            [
              [HC + s * 4.4, 44.0, 25.0, 2.6, 2.4, 1.9],
              [HC + s * 6.4, 48.8, 24.0, 1.9, 1.9, 1.4],
              [HC + s * 7.6, 52.8, 23.0, 1.15, 1.3, 1.05],
            ],
            (_x, _y, z, t) => (t > 0.72 ? pal.frostWhite : z > 24.2 && Math.abs(t - 0.35) < 0.25 ? pal.earInner : pal.indigoDeep),
            'fur',
          );
        }

        // Long powerful lupine snout, dark nose pad, snarling lower jaw & crisp ivory canines
        rod(
          [
            [HC, 38.4, 30.0, 4.1, 3.2, 3.0],
            [HC, 37.8, 36.2, 3.0, 2.4, 2.6],
            [HC, 37.4, 39.2, 2.4, 2.0, 2.0],
          ],
          (_x, y, z) => (z >= 39 ? pal.noseDark : y < 37.0 ? pal.frostWhite : pal.indigoLit),
          'fur',
        );
        ellipsoid(HC, 35.0, 34.4, 2.8, 1.35, 4.4, (x, y, z) => (
          y >= 35.6 ? pal.noseDark : pal.frostWhite(x, y, z)
        ), 'fur');
        // Pale-ivory canines framing the snarling jaw
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 2.2, 37.4, 37.0, 0.95],
              [HC + s * 2.2, 35.6, 37.2, 0.8],
            ],
            pal.fangIvory,
            'fur',
          );
        }

        // Recessed hooded Option-B frost-cyan predator eyes (R x=4..5, L x=-6..-5, y=40..41, z=30)
        // Sitting 1 full voxel inside the overhanging dark-indigo lupine brow ridge (zero protrusion!)
        recessedEyePair({
          xCorneaPos: 4,
          yEven: 40,
          zEven: 30,
          face: 'z',
          irisHex: pal.eyeIris,
          pupilHex: pal.pupilDark,
          glintHex: pal.eyeCore,
          eyelidHex: 0x18223d,
          browHex: pal.indigoDeep,
          browMat: 'fur',
          mat: 'eye_cornea',
        });
      });

      // 3. Thick sweeping snow-white alpha banner tail plume curving gracefully behind haunches (1 draw: snow)
      part('tail', 'torso', [0, 31, -22], [-8, 18, -46], [8, 44, -18], 'snow', ({ rod }) => {
        rod(
          [
            [0, 30.8, -22.2, 3.6],
            [0, 29.5, -28.8, 4.9, 4.6, 3.8],
            [0, 27.6, -35.8, 5.2, 4.8, 4.0],
            [0, 30.8, -41.5, 4.0, 3.8, 3.2],
            [0, 35.0, -43.5, 2.2, 2.4, 2.2],
          ],
          (_x, y, _z, t) => (t > 0.78 ? pal.snowBase : y < 27 || t < 0.25 ? pal.snowMid : pal.snowBright),
          'snow',
        );
      });

      // 4-11. True 2-segment articulated digitigrade dire-wolf legs (`upper -> lower`) tucked cleanly INSIDE torso!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 15], [false, -15]]) {
          const tag = (front ? 'F' : 'B') + side;
          // Tucked flush inside chest & haunches (outer x <= ±9.2 vs torso ±9.4..10.4, ZERO thigh overhang!)
          const xHip = s * (front ? 5.8 : 5.4);
          const pivotX = s * (front ? 6 : 5);
          const kneeY = front ? 15 : 16;
          const kneeZ = zBase + (front ? 0.6 : -3.2);
          const xLo = Math.floor(xHip - 5);
          const xHi = Math.ceil(xHip + 5);

          part(`leg_${tag}_upper`, 'torso', [pivotX, 27, zBase], [xLo, kneeY - 3, zBase - 9], [xHi, 32, zBase + 8], 'fur', ({ limb, ellipsoid }) => {
            // Rounded shoulder/hip joint ball deeply embedded inside chest/pelvis so ±40° run never detaches
            ellipsoid(xHip, 27.5, zBase, 3.5, 3.6, 4.2, (x, y, z) => pal.indigoMain(x, y, z), 'fur');
            limb(
              [
                { x: xHip, y: 28.5, z: zBase, rxLat: 3.5, rxMed: 3.3, rFront: 4.3, rBack: 4.8 },
                { x: xHip, y: 21.5, z: zBase + (front ? 0.8 : -2.6), rxLat: 3.1, rxMed: 2.9, rFront: 3.5, rBack: 3.9 },
                { x: xHip, y: kneeY, z: kneeZ, rxLat: 2.7, rxMed: 2.5, rFront: 2.9, rBack: 3.1 },
              ],
              (x, y, z) => ({
                color: y >= 21 ? pal.indigoMain(x, y, z) : pal.frostMist(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pivotX, kneeY, Math.round(kneeZ)], [xLo, 0, zBase - 9], [xHi, kneeY + 4, zBase + 9], 'fur', ({ limb, ellipsoid, rod, box }) => {
            limb(
              [
                { x: xHip, y: kneeY + 2, z: kneeZ, rxLat: 2.7, rxMed: 2.5, rFront: 2.9, rBack: 3.0 },
                { x: xHip, y: 10.5, z: zBase + (front ? 0.4 : -2.0), rxLat: 2.6, rxMed: 2.4, rFront: 2.8, rBack: 3.0 },
                { x: xHip, y: 4.8, z: zBase + 0.6, rxLat: 2.9, rxMed: 2.7, rFront: 3.1, rBack: 3.1 },
              ],
              (x, y, z) => ({
                color: y >= 10 ? pal.frostMist(x, y, z) : lerpHex(0xb6cae3, 0xe8f1fa, y / 10),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            ellipsoid(xHip, 3.2, zBase + 1.0, 3.2, 2.2, 3.5, (x, y, z) => (
              y >= 4.2 ? pal.iceTip(x, y, z) : pal.iceMain(x, y, z)
            ), 'ice');
            box(xHip - 3, 0, zBase - 2, xHip + 3, 2, zBase + 4, (x, y, z) => (
              y === 2 || z >= zBase + 3 ? pal.iceTip(x, y, z) : pal.iceDeep(x, y, z)
            ), 'ice');
            for (const dx of [-1.8, 0, 1.8]) {
              rod(
                [
                  [xHip + dx, 1.4, zBase + 3.6, 1.0],
                  [xHip + dx, 0.8, zBase + 5.8, 0.82],
                ],
                (_x, _y, _z, t) => (t > 0.5 ? pal.iceTip : pal.iceMain),
                'ice',
              );
            }
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildPrimordialEntry({
  id: ASSET_ID,
  name: '极光冰脊雪原恐狼王',
  nameEn: 'Alpine Borealis Dire-Wolf Alpha',
  lore: '统御霜脊雪岭的传奇极光狼王。夜靛背毛衬托厚实雪白胸鬃，肩脊耸立着涌动极光脉纹的晶蓝冰棘，四足覆满坚冰护甲，一对寒青利眸穿透暴风雪锁住猎物。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_frost_ridge', 'alpine_snowpeak', 'frozen_pass'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'colossal_alpha_lupine',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.528, y: 0, z: -1.419 }),
    max: Object.freeze({ x: 0.528, y: 1.815, z: 1.419 }),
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
      tag: 'borealis_dire_wolf_alpha_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.528, y: 0, z: -1.419 }),
        max: Object.freeze({ x: 0.528, y: 1.815, z: 1.419 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 18,
  tags: ['fauna', 'monster', 'mini_boss', 'primordial', 'alpine', 'wolf', 'dire_wolf', 'quadruped', BIOME_ID],
  discoveryMeta: Object.freeze({
    schemaVersion: 1,
    rarityTier: 4,
    provenanceEligible: true,
    familyId: 'fam_primordial_borealis_alpha',
    variantId: 'borealis_alpha_midnight_aurora',
    biomeTags: Object.freeze(['alpine_frost_ridge', 'alpine_snowpeak']),
    climateTags: Object.freeze(['alpine', 'glacial_frost']),
    cultureTags: Object.freeze(['marches_ironthorn']),
    sourceEventTags: Object.freeze(['overworld_apex_encounter']),
  }),
  combatStats: {
    level: 14,
    maxHp: 580,
    ac: 18,
    speed: 19.5,
    abilities: { STR: 22, DEX: 20, CON: 20, INT: 8, WIS: 18, CHA: 14 },
    actions: ['bite_lunge', 'aurora_howl', 'glacial_pounce'],
    xpReward: 4150,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.14, z: -0.4 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#141724', eyelidHex: '#26355c' },
    mouth: { bone: 'head', lipHex: '#26355c', backingHex: '#141724' },
    overlays: { eyeGlow01: 0.94, eyeGlowHex: '#4ae8ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'fur', secondary: 'ice', fixed: 'snow' },
  buildVisual: buildAlpineBorealisDireWolfAlphaVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
