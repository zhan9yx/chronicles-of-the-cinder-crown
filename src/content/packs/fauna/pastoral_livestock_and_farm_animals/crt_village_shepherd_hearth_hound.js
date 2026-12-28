/**
 * @file src/content/packs/fauna/pastoral_livestock_and_farm_animals/crt_village_shepherd_hearth_hound.js
 * Village Shepherd Hearth Hound (`crt_village_shepherd_hearth_hound`).
 * Biome target: `wildflower_meadow` (polity: `kingdom_morningstar`).
 *
 * Loyal shaggy village shepherd dog (7 solid bones, 14 drawCalls exact at LOD0 & LOD1):
 * - Tawny-gold and dark-sable shaggy coat with fluffy cream chest ruff (`fur`).
 * - Crimson woven neck kerchief and triangular bandana chest bib (`fabric`).
 * - Expressive dark muzzle, glossy nose leather (`scale`), and perky folded ears (`fur`).
 * - Feathered curled shepherd tail waving warmly over hindquarters (`fur`).
 * - Cushioned paws grounded at y = 0..1 with dark toe claws (`scale`) and warm `eye_cornea` eyes.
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
  buildPastoralCreatureRig,
  drawSymmetricLateralEyes,
} from './pastoralFarmKit.js';

export const ASSET_ID = 'crt_village_shepherd_hearth_hound';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'kingdom_morningstar';
export const VOXEL_SIZE_METERS = 0.022;
const VS = VOXEL_SIZE_METERS;

const ASSET_NAME_ZH = '乡村暖炉牧羊犬';
const ASSET_NAME_EN = 'Village Shepherd Hearth Hound';
const ASSET_LORE_ZH =
  '守候于晨星王国农舍暖炉与羊群旁的忠诚长毛牧羊犬。茶金与深貂色毛发蓬松厚实，双耳半折灵动警觉，绯红编织方巾系于胸前绒毛之间，卷翘羽尾随时摇出欢快弧线。';

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'scale', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'canid_shepherd',
  archetype: 'canid_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'PastoralCompanion',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.78, 0.48, 0.2]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-4.5 * VS, 3.5 * VS, 9.5 * VS]),
      max: Object.freeze([-3.5 * VS, 5.5 * VS, 11.5 * VS]),
    }),
    center: Object.freeze([-4 * VS, 4.5 * VS, 10.5 * VS]),
    facing: Object.freeze([-0.72, 0, 0.69]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#eba134',
    eyelidHex: '#422f22',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([3.5 * VS, 3.5 * VS, 9.5 * VS]),
      max: Object.freeze([4.5 * VS, 5.5 * VS, 11.5 * VS]),
    }),
    center: Object.freeze([4 * VS, 4.5 * VS, 10.5 * VS]),
    facing: Object.freeze([0.72, 0, 0.69]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#eba134',
    eyelidHex: '#422f22',
    nocturnal: true,
  }),
]);

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VS,
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#1f1612', eyelidHex: '#4a3526' },
    mouth: { bone: 'head', lipHex: '#33241a', backingHex: '#2b1414' },
    overlays: { eyeGlow01: 0.12, eyeGlowHex: '#ffb95e' },
  },
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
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
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'prowl',
  strideHz: 1.85,
  sway: 0.036,
  lateral: 0.014,
  counter: 0.038,
  tailLag: 0.92,
  crestLag: 0.18,
  breathHz: 0.54,
  breath: 0.009,
  curiosity: 0.36,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.36,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({ id: 'FL', chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']), at: Object.freeze([0, -12 * VS, 1 * VS]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'FR', chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']), at: Object.freeze([0, -12 * VS, 1 * VS]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BL', chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']), at: Object.freeze([0, -12 * VS, 2 * VS]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'BR', chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']), at: Object.freeze([0, -12 * VS, 2 * VS]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 2 * VS, 17 * VS]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

const HOUND_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.54], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.84 }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.42], ry: [-0.55, 0.55], rz: [-0.28, 0.28], bend: 0.68 }),
  leg_FL_upper: jointLimits('shoulder', true, { rx: [-0.72, 0.72], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('shoulder', true, { rx: [-0.72, 0.72], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_FL_lower: jointLimits('elbow', true, { rx: [0, 0.88], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_FR_lower: jointLimits('elbow', true, { rx: [0, 0.88], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BL_upper: jointLimits('hip', true, { rx: [-0.78, 0.78], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('hip', true, { rx: [-0.78, 0.78], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_BL_lower: jointLimits('knee', true, { rx: [-0.82, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
  leg_BR_lower: jointLimits('knee', true, { rx: [-0.82, 0], ry: [-0.10, 0.10], rz: [-0.10, 0.10] }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'hearth_tawny_sable',
    look: Object.freeze({ form: 'tawny_sable', biome: BIOME_ID }),
    summaryZh: '暖炉茶金牧羊犬：茶金深貂毛色、奶白胸毛与绯红编织方巾',
  }),
  Object.freeze({
    id: 'rivervale_amber_ash',
    look: Object.freeze({ form: 'amber_ash', biome: BIOME_ID }),
    summaryZh: '河谷琥灰牧羊犬：蜜琥珀与烟灰背毛、象牙前胸与森绿编织方巾',
  }),
]);

const P_TAWNY = Object.freeze({
  tawnyBright: paint('fur', 0xebb160, { variance: 0.03 }),
  tawnyMain: paint('fur', 0xd69244, { variance: 0.04 }),
  tawnyShade: paint('fur', 0xa6692c, { variance: 0.03 }),
  sableMain: paint('fur', 0x5c402b, { variance: 0.04 }),
  sableDeep: paint('fur', 0x38261a, { variance: 0.03 }),
  creamBright: paint('fur', 0xf5ebd6, { variance: 0.03 }),
  creamMain: paint('fur', 0xdecbb0, { variance: 0.03 }),
  innerEar: paint('fur', 0xd4a485, { variance: 0.03 }),
  muzzleDark: paint('fur', 0x302219, { variance: 0.03 }),
  noseBlack: paint('scale', 0x1a1514, { variance: 0.03 }),
  clawDark: 0x1f1916,
  kerchiefBright: paint('silk', 0xd43028, { variance: 0.03 }),
  kerchiefMain: paint('silk', 0xb5241d, { variance: 0.03 }),
  kerchiefDeep: paint('silk', 0x7d1712, { variance: 0.03 }),
  kerchiefTrim: 0xf2e6c8,
  eyeIris: 0xeba134,
  eyePupil: 0x140e0b,
  eyeGlint: 0xfffaf0,
});

const P_ASH = Object.freeze({
  ...P_TAWNY,
  tawnyBright: paint('fur', 0xdba96e, { variance: 0.04 }),
  tawnyMain: paint('fur', 0xbd8a52, { variance: 0.05 }),
  tawnyShade: paint('fur', 0x876038, { variance: 0.04 }),
  sableMain: paint('fur', 0x494d54, { variance: 0.05 }),
  sableDeep: paint('fur', 0x2d3036, { variance: 0.04 }),
  kerchiefBright: paint('silk', 0x2d7850, { variance: 0.04 }),
  kerchiefMain: paint('silk', 0x1f593b, { variance: 0.04 }),
  kerchiefDeep: paint('silk', 0x133b26, { variance: 0.04 }),
});

function buildHoundProfile() {
  return anatomicalProfile([
    { z: -20, cy: 22.0, rx: 4.4, ryTop: 4.8, ryBot: 4.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -14, cy: 22.2, rx: 6.4, ryTop: 6.6, ryBot: 5.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -6, cy: 21.8, rx: 6.0, ryTop: 6.2, ryBot: 4.8, station: ANATOMY_STATIONS.tucked_flank },
    { z: 5, cy: 21.2, rx: 7.4, ryTop: 7.2, ryBot: 7.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 14, cy: 22.4, rx: 7.4, ryTop: 7.8, ryBot: 7.6, station: ANATOMY_STATIONS.chest_keel },
    { z: 18.5, cy: 23.0, rx: 5.2, ryTop: 5.8, ryBot: 5.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function houndCoatColor(pal, x, y, z, ny = 0) {
  // Fluffy cream chest ruff & underbelly
  if (z >= 12 && y <= 24 && Math.abs(x) <= 5.5) return pal.creamBright(x, y, z);
  if (y <= 16.5 && Math.abs(x) <= 4.5) return pal.creamMain(x, y, z);
  // Rich dark sable saddle blanketing the spine & upper flanks
  const saddleEdge = 22.5 + Math.sin(z * 0.18) * 1.4 - Math.abs(x) * 0.4;
  if (z >= -17 && z <= 13 && y >= saddleEdge) {
    return y >= 27.0 ? pal.sableDeep(x, y, z) : pal.sableMain(x, y, z);
  }
  if (ny > 0.3) return pal.tawnyBright(x, y, z);
  if (ny < -0.35) return pal.tawnyShade(x, y, z);
  return pal.tawnyMain(x, y, z);
}

function drawCanidPaw(point, cx, cz, pal) {
  // Cushioned cream shepherd paw grounded strictly at y = 0..1 with dark charcoal toe tips (single 'fur' mat so 2-seg legs fit drawCalls <= 14!)
  for (let y = 0; y <= 3; y += 1) {
    const rX = y <= 1 ? 2.5 : 2.0;
    const rF = y <= 1 ? 3.5 : 2.2;
    const rB = 1.9;
    for (let z = Math.floor(cz - rB - 1); z <= Math.ceil(cz + rF + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rX - 1); x <= Math.ceil(cx + rX + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rX, dz / rz) > 1.02) continue;
        const isClaw = y <= 1 && dz >= 2.1 && Math.abs(Math.round(dx)) >= 1;
        const isPad = y === 0 && dz <= 1.5 && Math.abs(dx) <= 1.6;
        if (isClaw || isPad) {
          point(x, y, z, pal.clawDark, 'fur');
        } else {
          point(x, y, z, y === 0 ? pal.creamMain(x, y, z) : pal.creamBright(x, y, z), 'fur');
        }
      }
    }
  }
}

function attachHoundMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    if (handle.joints.tail && key !== 'death') {
      const wagSpeed = key === 'idle' ? 4.8 : key === 'walk' || key === 'run' ? 6.5 : 2.5;
      const wagAmp = key === 'idle' || key === 'walk' ? 0.32 : key === 'sleep' ? 0.04 : 0.16;
      handle.joints.tail.rotation.y += Math.sin(t * wagSpeed) * wagAmp;
      handle.joints.tail.rotation.z += Math.cos(t * wagSpeed) * (wagAmp * 0.45);
      if (handle.joints.tail.object3D) {
        const r = handle.joints.tail.rotation;
        handle.joints.tail.object3D.rotation.set(r.x, r.y, r.z);
      }
    }
    return res;
  };
}

export function buildVillageShepherdHearthHoundVisual(ctx = {}) {
  const form = ctx.look?.form || 'tawny_sable';
  const pal = form === 'amber_ash' ? P_ASH : P_TAWNY;
  const profile = buildHoundProfile();

  return buildPastoralCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: HOUND_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachHoundMotion,
    sculpt(part) {
      // 1. Shaggy tawny-sable coat, plush cream chest ruff & crimson woven kerchief (2 draws)
      part('torso', 'root', [0, 22, 0], [-12, 11, -22], [12, 34, 24], 'fur', ({ loft, ellipsoid, ring, box }) => {
        loft(
          profile,
          -19,
          18,
          (x, y, z, v) => ({ color: houndCoatColor(pal, x, y, z, v), mat: 'fur' }),
          { capStart: true, capEnd: true },
        );
        // Fluffy sculpted cream chest mane bib
        ellipsoid(0, 21.5, 16.5, 6.2, 6.2, 4.8, (x, y, z, _nx, ny) => (
          ny < -0.3 ? pal.creamMain(x, y, z) : pal.creamBright(x, y, z)
        ), 'fur');
        // Shaggy mantle fluff across shoulders
        ellipsoid(0, 27.6, 11.5, 6.2, 2.8, 5.4, (x, y, z) => (
          Math.abs(x) >= 3.5 ? pal.tawnyMain(x, y, z) : pal.sableMain(x, y, z)
        ), 'fur');

        // Crimson woven village neck kerchief ('fabric') wrapping proudly around neck
        const kerchiefSec = { cy: 23.6, rx: 6.4, ryTop: 6.0, ryBot: 6.6 };
        ring(kerchiefSec, 15.8, 0.95, 'fabric', (x, y) => (
          y <= 21 ? pal.kerchiefDeep(x, y, 16) : pal.kerchiefMain(x, y, 16)
        ), 2);
        // Solid crisp triangular woven crimson bandana bib proud in front of chest ruff (2 vox thick!)
        for (let dy = 0; dy <= 7; dy += 1) {
          const hw = Math.max(0, Math.round(4.6 * (1 - dy / 7.8)));
          const y = 21 - dy;
          const zFront = Math.round(22.6 - dy * 0.12);
          for (let x = -hw; x <= hw; x += 1) {
            const isHem = dy === 7 || (Math.abs(x) === hw && dy >= 5);
            const col = isHem ? pal.kerchiefTrim : (dy <= 1 ? pal.kerchiefBright(x, y, zFront) : pal.kerchiefMain(x, y, zFront));
            box(x, y, zFront - 2, x, y, zFront, col, 'fabric');
          }
        }
        // Small knotted tie perched at nape
        box(-2, 29, 13, 2, 31, 15, (x, y, z) => pal.kerchiefBright(x, y, z), 'fabric');
      });

      // 2. Joyful curled feathered shepherd tail ('fur', 1 draw)
      part('tail', 'torso', [0, 23, -17], [-6, 18, -36], [6, 40, -14], 'fur', ({ rod }) => {
        rod(
          [
            [0, 23.2, -17.5, 2.3],
            [0, 24.8, -23.0, 2.5],
            [0, 29.0, -27.5, 2.7],
            [0, 34.0, -27.2, 2.45],
            [0, 36.2, -23.2, 1.95],
          ],
          (wx, wy, wz, t, seg) => {
            if (seg >= 3 && t > 0.35) return pal.sableDeep(wx, wy, wz);
            if (wz <= -26.5 || wy >= 31.5) return pal.sableMain(wx, wy, wz);
            if (wy <= 27.5) return pal.creamBright(wx, wy, wz);
            return pal.tawnyMain(wx, wy, wz);
          },
          'fur',
        );
      });

      // 3. Arched neck, sable-masked face, perky folded ears, glossy dark nose & RECESSED flush Option-B eyes (3 draws)
      part('head', 'torso', [0, 26, 15], [-12, 19, 10], [12, 43, 35], 'fur', ({ sweep, ellipsoid, rod, box, point, clear }) => {
        sweep(
          [
            { x: 0, y: 23.2, z: 13.8, rx: 5.8, ry: 5.9 },
            { x: 0, y: 26.8, z: 17.4, rx: 5.3, ry: 5.4 },
            { x: 0, y: 30.0, z: 20.6, rx: 5.0, ry: 5.0 },
          ],
          (x, y, z) => ({
            color: y <= 26.5 && z >= 15.5 ? pal.creamBright(x, y, z) : (y >= 29.2 ? pal.sableMain(x, y, z) : pal.tawnyMain(x, y, z)),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Fuller rounded shepherd cranium so recessed eyes sit cleanly inside the skull cheek/brow contour
        ellipsoid(0, 30.4, 22.6, 5.4, 4.9, 5.6, (x, y, z, _nx, ny) => {
          if (y >= 32.0 && z >= 21) return pal.sableMain(x, y, z);
          if (ny < -0.28) return pal.creamBright(x, y, z);
          if (Math.abs(x) >= 3.6) return pal.tawnyBright(x, y, z);
          return pal.tawnyMain(x, y, z);
        }, 'fur');

        // Sculpted overhanging sable brow ridges + warm pale-cream eyebrow pips framing eye sockets cleanly
        for (const s of [-1, 1]) {
          ellipsoid(s * 3.6, 32.8, 25.0, 1.8, 1.0, 1.7, pal.sableDeep, 'fur');
          box(s * 2, 33, 25, s * 3, 33, 26, pal.creamBright, 'fur');
          // Plush lower cheek tufts cradling eye sockets from below
          ellipsoid(s * 4.4, 28.4, 23.8, 1.7, 1.5, 2.0, pal.tawnyBright, 'fur');
        }

        // Expressive dark-sable friendly muzzle with pale cream lower jaw & forehead blaze
        sweep(
          [
            { x: 0, y: 28.8, z: 24.4, rx: 3.4, ry: 3.2 },
            { x: 0, y: 27.9, z: 28.0, rx: 2.5, ry: 2.5 },
            { x: 0, y: 27.5, z: 31.0, rx: 2.0, ry: 1.9 },
          ],
          (x, y, z) => ({
            color: y <= 26.2 ? pal.creamMain(x, y, z) : pal.muzzleDark(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Glossy button nose leather tip ('scale', >= 2 vox wide!)
        box(-1, 27, 31, 1, 29, 32, (x, y, z) => pal.noseBlack(x, y, z), 'scale');

        // Sleek triangular perky folded shepherd ears (thickly joined so LOD1 stays 1 component!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 3.2, 32.8, 21.4, 2.2],
              [s * 4.4, 36.2, 21.2, 1.8],
              [s * 4.8, 37.8, 21.6, 1.65],
            ],
            (wx, wy, wz) => (wz >= 22.0 && Math.abs(wx) <= 4.2 ? pal.innerEar(wx, wy, wz) : pal.sableMain(wx, wy, wz)),
            'fur',
          );
          rod(
            [
              [s * 4.6, 37.4, 21.6, 1.7],
              [s * 5.4, 35.6, 23.6, 1.5],
            ],
            (wx, wy, wz) => pal.sableDeep(wx, wy, wz),
            'fur',
          );
        }

        // RECESSED FLUSH Option-B honey-amber eyes strictly at x = ±4 (INSIDE skull width 5.4, ZERO protrusion!)
        for (const s of [-1, 1]) {
          // Clear any outer cheek voxels at x = ±5..±6 in front of the eye opening
          for (let ey = 30; ey <= 31; ey += 1) {
            for (let ez = 25; ez <= 27; ez += 1) {
              clear(s * 5, ey, ez);
              clear(s * 6, ey, ez);
            }
          }
          // Solid dark recessed backing at x = ±3, z = 24..26
          for (let ey = 29; ey <= 31; ey += 1) {
            for (let ez = 24; ez <= 26; ez += 1) {
              point(s * 3, ey, ez, 0x1a1410, 'fur');
            }
          }
          // Even-aligned 2x2x2 recessed eye_cornea at x = ±4 (inner depth ±3..±4 so LOD1 survives cleanly!)
          for (const ax of [3, 4]) {
            for (let dy = 0; dy <= 1; dy += 1) {
              for (let dz = 0; dz <= 1; dz += 1) {
                const isGlint = ax === 4 && dy === 1 && dz === 0;
                const isPupil = ax === 4 && dz === 1 && dy === 1;
                const col = isGlint ? 0xf2dfc0 : isPupil ? pal.eyePupil : (dy === 0 ? pal.eyeIris : 0x8f561c);
                point(s * ax, 30 + dy, 25 + dz, col, 'eye_cornea');
              }
            }
          }
        }
      });

      // 4-11. REAL 2-SEGMENT ARTICULATED CANINE LEGS (upper + lower with knee/hock flexion & tucked torso sockets!)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 13], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 4.6;
          const kneeZ = front ? zBase - 1 : zBase - 3;
          const xLo = s < 0 ? -10 : 0;
          const xHi = s < 0 ? 0 : 10;

          // Upper limb: nestled deeply INSIDE torso ribcage/haunches (x = s*2.8 at y = 23) so it NEVER pops out!
          part(`leg_${tag}_upper`, 'torso', [Math.round(xHip), 20, zBase], [xLo, 10, zBase - 7], [xHi, 26, zBase + 6], 'fur', ({ limb }) => {
            limb(
              [
                { x: xHip - s * 1.6, y: 23.5, z: zBase, rxLat: 2.9, rxMed: 2.6, rFront: 3.4, rBack: 3.6 },
                { x: xHip - s * 0.4, y: 19.5, z: zBase, rxLat: 2.7, rxMed: 2.4, rFront: 3.1, rBack: 3.3 },
                { x: xHip, y: 12.0, z: kneeZ, rxLat: 2.1, rxMed: 2.0, rFront: 2.3, rBack: 2.5 },
              ],
              (x, y, z) => ({
                color: y >= 16 && z <= zBase - 1 ? pal.sableMain(x, y, z) : pal.tawnyMain(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          // Lower limb: articulated elbow/hock knee -> slender cream sock -> grounded cushioned paw at y = 0..1!
          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [Math.round(xHip), 12, kneeZ], [xLo, 0, zBase - 7], [xHi, 15, zBase + 6], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xHip, y: 13.0, z: kneeZ, rxLat: 2.1, rxMed: 2.0, rFront: 2.2, rBack: 2.4 },
                { x: xHip, y: 7.0, z: (kneeZ + zBase) * 0.5, rxLat: 1.75, rxMed: 1.65, rFront: 1.85, rBack: 1.95 },
                { x: xHip, y: 3.0, z: zBase, rxLat: 1.65, rxMed: 1.55, rFront: 1.75, rBack: 1.75 },
              ],
              (x, y, z) => ({
                color: y <= 7.5 ? pal.creamBright(x, y, z) : pal.tawnyBright(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawCanidPaw(point, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export function build(ctx = {}) {
  return buildVillageShepherdHearthHoundVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  return buildAtomicBuffersFromHandle(ASSET_ID, buildVillageShepherdHearthHoundVisual(ctx));
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.165, y: 0, z: -0.682 }),
  max: Object.freeze({ x: 0.165, y: 0.88, z: 0.682 }),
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
    tag: 'pastoral_companion_hitbox',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.165, y: 0, z: -0.68 }),
      max: Object.freeze({ x: 0.165, y: 0.88, z: 0.68 }),
    }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.1, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  Object.freeze({ socketId: 'collar', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.02, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
]);

export const BUDGET = Object.freeze({
  category: 'fauna',
  geometryMode: 'greedy_micro_voxel',
  maxPrimitives: 120,
  declaredPrimitives: 100,
  maxVertices: 6000,
  declaredVertices: 4600,
  maxDrawCalls: 3,
  declaredDrawCalls: 3,
  sharedMaterialKeys: Object.freeze(['fur', 'fabric', 'scale']),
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
  elevationDeg: 20,
  bakeResolutionPx: 256,
  outputSizePx: 128,
  cameraFramingRatio: 0.84,
  safePaddingRatio: 0.08,
  tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  primaryMaterialIds: Object.freeze(['fur']),
  secondaryMaterialIds: Object.freeze(['fabric']),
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
    rigCategory: 'quadruped',
    voxelSize: VS,
    combatStats: {
      level: 2,
      maxHp: 34,
      ac: 13,
      speed: 12.0,
      abilities: { STR: 13, DEX: 14, CON: 13, INT: 4, WIS: 14, CHA: 11 },
      actions: ['bite'],
      xpReward: 45,
    },
    buildRigFn(_materials, _voxelSize, variantSeed = 0) {
      const variant = VARIANT_MATRIX[Math.abs(Math.trunc(variantSeed)) % VARIANT_MATRIX.length];
      return buildVillageShepherdHearthHoundVisual({ look: variant.look });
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
  tags: Object.freeze(['fauna', 'companion', 'shepherd_dog', 'canid', 'pastoral', 'wildflower_meadow', 'kingdom_morningstar']),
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
    rigCategory: 'quadruped',
    sizeTier: 'pastoral_hearth_companion',
    voxelSizeMeters: VS,
    heightMeters: 0.88,
    bodyLengthMeters: 1.364,
    liveRigDrawCalls: 14,
    plainNamingVerified: true,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Medium',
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
  buildVisual: buildVillageShepherdHearthHoundVisual,
  build: buildVillageShepherdHearthHoundVisual,
  buildAtomicBuffers,
});

export default ASSET_ENTRY;
