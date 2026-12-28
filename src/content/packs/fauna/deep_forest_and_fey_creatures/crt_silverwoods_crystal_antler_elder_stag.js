/**
 * @file src/content/packs/fauna/deep_forest_and_fey_creatures/crt_silverwoods_crystal_antler_elder_stag.js
 * Silverwoods Crystal-Antler Elder Stag (`crt_silverwoods_crystal_antler_elder_stag`).
 * Biomes: `whispering_forest`, `concord_emerald_bough` (vs = 0.03m).
 *
 * Majestic ivory-and-silver forest spirit stag (`quadruped`, 7 bones, 11 drawCalls):
 * - Graceful pearlescent ivory-silver barrel torso with subtle dappled silver-slate
 *   dorsal crest, emerald moss-and-fern shoulder garland (`foliage`), and glowing
 *   chest spirit-diamond sigil (`emissive_rune`).
 * - Long arched neck crowned by flowing silver-ivory wavy mane, sculpted narrow
 *   cervid head, leaf-shaped ears, and sweeping 2+ vox thick branching emerald-cyan
 *   crystal antlers (`emissive_rune`).
 * - Slender yet LOD1-safe articulated hooves grounded 3 vox thick at y = 0..2,
 *   plus symmetric glowing emerald-cyan `eye_cornea` spirit eyes.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildFeyCreatureEntry,
  buildFeyForestCreatureRig,
  hash3,
  lerpHex,
} from './feyForestRigKit.js';

export const ASSET_ID = 'crt_silverwoods_crystal_antler_elder_stag';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'emissive_rune', 'foliage', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cervid_spirit',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'ElderForestSpirit',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.72,
  moodTint: Object.freeze([0.36, 0.98, 0.84]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.51, 0.30]),
      max: Object.freeze([-0.09, 0.60, 0.39]),
    }),
    center: Object.freeze([-0.135, 0.555, 0.345]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#3bf2c8',
    eyelidHex: '#7d8a96',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.09, 0.51, 0.30]),
      max: Object.freeze([0.18, 0.60, 0.39]),
    }),
    center: Object.freeze([0.135, 0.555, 0.345]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#3bf2c8',
    eyelidHex: '#7d8a96',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'antler_gore',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'graze',
  strideHz: 1.55,
  sway: 0.024,
  lateral: 0.01,
  counter: 0.028,
  tailLag: 0.72,
  crestLag: 0.25,
  breathHz: 0.38,
  breath: 0.008,
  curiosity: 0.26,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.48,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'elder_stag_silver_emerald',
    look: Object.freeze({ form: 'silver_emerald', biome: BIOME_ID }),
    summaryZh: '银霜翡翠古鹿：象牙银白被毛、翠青晶辉巨角与苔藓蕨叶肩饰',
  }),
  Object.freeze({
    id: 'elder_stag_moon_teal',
    look: Object.freeze({ form: 'moon_teal', biome: 'concord_emerald_bough' }),
    summaryZh: '月露碧澜古鹿：冷月青灰皮毛、冰蓝灵晶双角与浅金叶蔓肩环',
  }),
]);

const P_SILVER = Object.freeze({
  coatTop: paint('fur', 0xf0eee8, { variance: 0.03 }),
  coatMain: paint('fur', 0xdcded8, { variance: 0.04 }),
  coatShade: paint('fur', 0xb6bec4, { variance: 0.04 }),
  coatDorsal: paint('fur', 0x8796a3, { variance: 0.05 }),
  coatBelly: paint('fur', 0xf2f0eb, { variance: 0.03 }),
  maneBright: paint('fur', 0xedf2f2, { variance: 0.03 }),
  maneSilver: paint('fur', 0xc2cfd6, { variance: 0.04 }),
  maneDeep: paint('fur', 0x8a9dab, { variance: 0.04 }),
  dappleHex: 0xf4f8f5,
  muzzleDark: paint('fur', 0x3b4852, { variance: 0.04 }),
  earInner: paint('fur', 0xd4b6ba, { variance: 0.04 }),
  hoofDark: 0x1d2e2b,
  hoofRim: 0x528076,
  pasternDark: paint('fur', 0x768591, { variance: 0.04 }),
  mossDeep: paint('plaster', 0x1a4229, { variance: 0.06 }),
  mossMid: paint('plaster', 0x2c6b3f, { variance: 0.06 }),
  mossLit: paint('plaster', 0x529954, { variance: 0.06 }),
  blossomGold: 0xedd36b,
  crystalRoot: 0x0b5e59,
  crystalMid: 0x14b898,
  crystalBright: 0x52ebd0,
  crystalTip: 0xdcfcf7,
  eyeIris: 0x36f0c5,
  eyePupil: 0x0c2420,
  eyeGlint: 0xeafffb,
});

const P_MOON = Object.freeze({
  ...P_SILVER,
  coatTop: paint('fur', 0xdfe8ed, { variance: 0.03 }),
  coatMain: paint('fur', 0xc5d2dc, { variance: 0.04 }),
  coatShade: paint('fur', 0x94a8b8, { variance: 0.04 }),
  coatDorsal: paint('fur', 0x61788c, { variance: 0.05 }),
  mossMid: paint('plaster', 0x458062, { variance: 0.06 }),
  mossLit: paint('plaster', 0x84bd7b, { variance: 0.06 }),
  crystalRoot: 0x1a5e8f,
  crystalMid: 0x33a6eb,
  crystalBright: 0x82e2ff,
  crystalTip: 0xe8fbff,
  eyeIris: 0x57d6ff,
});

const STAG_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.2], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.3 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.65], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.85 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.42], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.62 }),
});

function buildStagProfile() {
  return anatomicalProfile([
    { z: -23, cy: 35.5, rx: 3.8, ryTop: 4.8, ryBot: 4.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -15, cy: 36.0, rx: 7.4, ryTop: 7.8, ryBot: 7.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -5, cy: 35.0, rx: 6.4, ryTop: 6.6, ryBot: 6.0, station: ANATOMY_STATIONS.tucked_flank },
    { z: 5, cy: 36.0, rx: 7.8, ryTop: 8.6, ryBot: 8.4, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 14, cy: 37.5, rx: 8.6, ryTop: 10.2, ryBot: 9.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 21, cy: 38.5, rx: 6.0, ryTop: 7.4, ryBot: 7.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawClovenHoof(point, cx, cz, pal) {
  // Multi-zone ungulate stag hoof (3 vox thick grounded base y = 0..2 for LOD0 & LOD1)
  for (let y = 0; y <= 5; y += 1) {
    const rX = y <= 2 ? 2.8 : 2.2;
    const rF = y <= 2 ? 3.8 : 2.6;
    const rB = y <= 2 ? 2.8 : 2.4;
    for (let z = Math.floor(cz - rB - 1); z <= Math.ceil(cz + rF + 1); z += 1) {
      const dz = z - cz;
      const rz = dz >= 0 ? rF : rB;
      for (let x = Math.floor(cx - rX - 1); x <= Math.ceil(cx + rX + 1); x += 1) {
        const dx = x - cx;
        if (Math.hypot(dx / rX, dz / rz) > 1.02) continue;
        // Subtle front cloven notch while keeping both sides >= 2 vox wide
        if (y <= 1 && dx === 0 && dz >= 2.8) continue;
        const col = y === 4 ? pal.hoofRim : y <= 3 ? pal.hoofDark : pal.pasternDark(x, y, z);
        point(x, y, z, col, 'fur');
      }
    }
  }
  // Delicate rear silver fetlock tuft
  for (let y = 4; y <= 8; y += 1) {
    point(cx, y, cz - 2.6, pal.maneBright, 'fur');
    point(cx + 1, y, cz - 2.4, pal.maneSilver, 'fur');
    point(cx - 1, y, cz - 2.4, pal.maneSilver, 'fur');
  }
}

function drawCrystalAntler(rod, s, pal) {
  const crysCol = (_x, y, _z, t) => {
    const h = (y - 59) / 28;
    const k = t * 0.65 + h * 0.35;
    if (k > 0.86) return pal.crystalTip;
    if (k > 0.56) return pal.crystalBright;
    if (k > 0.24) return pal.crystalMid;
    return pal.crystalRoot;
  };

  // Main sweeping grand royal beam (radius 2.2 -> 1.5 so 3-4 vox thick -> zero breaks at LOD1!)
  rod(
    [
      [s * 3.0, 58.0, 21.5, 2.2],
      [s * 8.0, 63.0, 19.5, 2.0],
      [s * 15.0, 68.5, 16.5, 1.9],
      [s * 21.5, 74.0, 14.5, 1.75],
      [s * 24.5, 81.5, 16.0, 1.55],
    ],
    crysCol,
    'emissive_rune',
  );

  // Forward brow crystal tine
  rod(
    [
      [s * 7.5, 62.5, 20.0, 1.7],
      [s * 10.0, 66.5, 26.5, 1.55],
      [s * 9.5, 71.5, 30.0, 1.45],
    ],
    (_x, _y, _z, t) => (t > 0.65 ? pal.crystalTip : t > 0.25 ? pal.crystalBright : pal.crystalMid),
    'emissive_rune',
  );

  // Upper mid trez crystal tine reaching gracefully forward & up
  rod(
    [
      [s * 14.5, 68.0, 16.5, 1.75],
      [s * 17.5, 74.0, 22.0, 1.55],
      [s * 16.5, 80.5, 24.5, 1.45],
    ],
    (_x, _y, _z, t) => (t > 0.6 ? pal.crystalTip : pal.crystalBright),
    'emissive_rune',
  );

  // Rear crown fork sweeping backward into soaring spire
  rod(
    [
      [s * 20.0, 72.5, 14.5, 1.7],
      [s * 22.5, 76.5, 9.0, 1.55],
      [s * 21.5, 82.0, 6.5, 1.45],
    ],
    (_x, _y, _z, t) => (t > 0.55 ? pal.crystalTip : pal.crystalBright),
    'emissive_rune',
  );

  // Inner royal crown prong forming iconic crescent halo
  rod(
    [
      [s * 21.0, 74.0, 14.8, 1.65],
      [s * 14.0, 79.5, 14.0, 1.5],
      [s * 11.5, 85.0, 14.5, 1.4],
    ],
    (_x, _y, _z, t) => (t > 0.45 ? pal.crystalTip : pal.crystalBright),
    'emissive_rune',
  );
}

function attachStagMotion(handle) {
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (t, clip = 'idle', params = {}) => {
    const res = baseAnimate(t, clip, params);
    const key = String(clip || 'idle').toLowerCase();
    const head = handle.joints.head;
    const torso = handle.joints.torso;
    const tail = handle.joints.tail;
    if (key === 'graze' && head && torso) {
      torso.rotation.x = 0;
      torso.rotation.y = 0;
      head.rotation.x = 0.58 + Math.sin(t * 2.2) * 0.05;
      head.rotation.y = Math.sin(t * 1.1) * 0.14;
      if (torso.object3D) torso.object3D.rotation.set(torso.rotation.x, torso.rotation.y, torso.rotation.z);
      if (head.object3D) head.object3D.rotation.set(head.rotation.x, head.rotation.y, head.rotation.z);
    } else if (key === 'special' && head && torso) {
      const surge = Math.sin(t * 3.8);
      torso.rotation.x = -0.14 * Math.max(0, surge);
      head.rotation.x = -0.24 + 0.1 * surge;
      head.rotation.y = 0.22 * Math.cos(t * 2.4);
      if (torso.object3D) torso.object3D.rotation.set(torso.rotation.x, torso.rotation.y, torso.rotation.z);
      if (head.object3D) head.object3D.rotation.set(head.rotation.x, head.rotation.y, head.rotation.z);
    }
    if (tail && key !== 'death') {
      tail.rotation.y += Math.sin(t * 2.5) * 0.12;
      if (tail.object3D) tail.object3D.rotation.set(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    }
    return res;
  };
}

export function buildSilverwoodsCrystalAntlerElderStagVisual(ctx = {}) {
  const form = ctx.look?.form || 'silver_emerald';
  const pal = form === 'moon_teal' ? P_MOON : P_SILVER;
  const profile = buildStagProfile();

  return buildFeyForestCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: STAG_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachStagMotion,
    sculpt(part) {
      // 1. Torso: noble ivory-silver stag body + emerald moss collar + glowing spirit chest sigil (3 draws)
      part('torso', 'root', [0, 36, 0], [-14, 22, -26], [14, 52, 24], 'fur', ({ loft, box, ellipsoid, point, rod }) => {
        loft(
          profile,
          -22,
          20,
          (x, y, z, v) => {
            if (v > 0.62) return { color: pal.coatDorsal(x, y, z), mat: 'fur' };
            if (v < -0.45) return { color: pal.coatBelly(x, y, z), mat: 'fur' };
            const dapple = v > 0.05 && v < 0.56 && hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 23) > 0.84;
            if (dapple && z < 10 && z > -18) return { color: pal.dappleHex, mat: 'fur' };
            if (v > 0.25) return { color: pal.coatTop(x, y, z), mat: 'fur' };
            return { color: v < -0.15 ? pal.coatShade(x, y, z) : pal.coatMain(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Lush layered emerald-moss & wild-fern garland mantle draped across withers & chest
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 2.0, 46.5, 11.0, 2.2],
              [s * 7.8, 44.0, 14.5, 2.3],
              [s * 8.2, 38.0, 18.5, 2.1],
              [s * 3.5, 34.0, 21.0, 2.0],
              [0, 33.5, 21.8, 2.1],
            ],
            (x, y, z, t) => {
              const blossom = t > 0.25 && t < 0.8 && hash3(x, y, z, 51) > 0.88;
              if (blossom) return pal.blossomGold;
              return y >= 43 ? pal.mossLit(x, y, z) : y <= 36 ? pal.mossDeep(x, y, z) : pal.mossMid(x, y, z);
            },
            'foliage',
          );
          // Trailing fern shoulder-tuft along upper flank
          rod(
            [
              [s * 7.8, 44.0, 12.5, 2.1],
              [s * 9.0, 42.5, 6.0, 1.9],
              [s * 8.5, 42.0, 0.0, 1.6],
            ],
            (x, y, z) => (y >= 43 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)),
            'foliage',
          );
        }

        // Flowing chest fur ruff + proudly framed emerald-cyan spirit diamond crest
        ellipsoid(0, 32.5, 19.6, 5.2, 4.4, 3.8, pal.maneBright, 'fur');
        ellipsoid(0, 36.2, 22.8, 2.3, 3.1, 1.8, (x, y) => {
          const d = Math.hypot(x * 0.92, (y - 36.2) * 0.72);
          return d <= 1.0 ? pal.crystalTip : d <= 1.9 ? pal.crystalBright : pal.crystalMid;
        }, 'emissive_rune');

        // Organic undulating emerald-moss vine spine ridge + embedded faceted crystal pips (no flat box!)
        rod(
          [
            [0, 46.8, 12.0, 2.2],
            [0, 44.8, 5.0, 2.0],
            [0, 42.8, -4.0, 2.0],
            [0, 42.8, -13.0, 1.9],
          ],
          (x, y, z) => (y >= 45 ? pal.mossLit(x, y, z) : z <= -6 ? pal.mossDeep(x, y, z) : pal.mossMid(x, y, z)),
          'foliage',
        );
        for (const [rz, ry] of [[6, 46.4], [-2, 44.6], [-10, 44.2]]) {
          ellipsoid(0, ry, rz, 1.5, 2.2, 1.6, (_x, y) => (
            y >= ry + 0.8 ? pal.crystalTip : y >= ry ? pal.crystalBright : pal.crystalMid
          ), 'emissive_rune');
        }
      });

      // 2. Graceful arched neck + silver wavy mane + regal cervid head + ears + sweeping CRYSTAL ANTLERS (3 draws)
      part('head', 'torso', [0, 42, 16], [-28, 36, 4], [28, 88, 36], 'fur', ({ sweep, ellipsoid, rod, bridge, point }) => {
        // Arched noble swan-like stag neck curving gracefully upward & forward
        sweep(
          [
            { x: 0, y: 40, z: 15, rx: 5.8, ry: 6.4 },
            { x: 0, y: 47, z: 17.5, rx: 4.8, ry: 5.4 },
            { x: 0, y: 53, z: 20.0, rx: 4.3, ry: 4.6 },
            { x: 0, y: 56.5, z: 22.0, rx: 4.0, ry: 4.2 },
          ],
          (x, y, z) => ({
            color: z <= 18 ? pal.coatDorsal(x, y, z) : y >= 50 ? pal.coatTop(x, y, z) : pal.coatMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Flowing silver-ivory wavy spirit mane cascading down rear crest of neck (2+ vox thick!)
        rod(
          [
            [0, 58, 19.0, 2.5],
            [0, 52, 15.0, 2.6],
            [0, 46, 12.2, 2.7],
            [0, 41, 12.8, 2.4],
          ],
          (x, y, z) => (y >= 52 ? pal.maneBright(x, y, z) : z <= 14 ? pal.maneDeep(x, y, z) : pal.maneSilver(x, y, z)),
          'fur',
        );

        // Sculpted narrow regal stag cranium + slender noble muzzle
        ellipsoid(0, 57.5, 23.0, 4.4, 4.4, 5.2, (x, y, z) => (y >= 59 ? pal.coatTop(x, y, z) : pal.coatMain(x, y, z)), 'fur');
        sweep(
          [
            { x: 0, y: 56.8, z: 24.5, rx: 3.4, ry: 3.5 },
            { x: 0, y: 55.2, z: 29.0, rx: 2.6, ry: 2.7 },
            { x: 0, y: 54.0, z: 33.2, rx: 2.1, ry: 2.1 },
          ],
          (x, y, z) => ({
            color: z >= 31.5 ? pal.muzzleDark(x, y, z) : y >= 56 ? pal.coatTop(x, y, z) : pal.coatMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Sculpted dark velvet nose tip & proud chin
        ellipsoid(0, 54.3, 34.2, 1.8, 1.5, 1.5, pal.muzzleDark, 'fur');

        // Alert leaf-shaped silver stag ears angled gracefully outward & back (2+ vox thick!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 3.5, 58.5, 20.5, 1.8],
              [s * 7.8, 62.0, 18.0, 1.6],
              [s * 10.6, 64.0, 16.5, 1.35],
            ],
            (x, y, z) => (z >= 18.5 && Math.abs(x) >= 6 ? pal.earInner(x, y, z) : pal.coatTop(x, y, z)),
            'fur',
          );
          // Silver brow pedestal anchoring glowing crystal antler firmly into skull
          bridge(s * 2, 59, 22, s * 4, 60, 21, 'fur', pal.coatDorsal, 1);
          // Glowing emerald-cyan spirit eye (`eye_cornea`, 2x2x3 lateral-forward flush, symmetric!)
          for (let y = 57; y <= 58; y += 1) {
            for (let z = 25; z <= 27; z += 1) {
              const col = y === 58 && z === 27 ? pal.eyeGlint : y === 57 && z === 26 ? pal.eyePupil : pal.eyeIris;
              point(s * 3, y, z, col, 'eye_luminous');
              point(s * 4, y, z, col, 'eye_luminous');
            }
          }
          // Sweeping branching crystal antler!
          drawCrystalAntler(rod, s, pal);
        }

        // Small glowing crystal brow-gem crowning forehead between antler roots
        ellipsoid(0, 60.5, 25.0, 1.5, 1.9, 1.5, (x, y) => (y >= 61 ? pal.crystalTip : pal.crystalBright), 'emissive_rune');
      });

      // 3. Plumed silver-ivory stag tail (`fur`, 1 draw)
      part('tail', 'torso', [0, 36.5, -21], [-6, 20, -36], [6, 40, -18], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 36.5, z: -20.5, rx: 2.3, ry: 2.4 },
            { x: 0, y: 32.0, z: -26.5, rx: 2.8, ry: 2.6 },
            { x: 0, y: 26.5, z: -31.0, rx: 2.4, ry: 2.2 },
            { x: 0, y: 22.5, z: -33.0, rx: 1.8, ry: 1.8 },
          ],
          (x, y, z) => ({
            color: z <= -29 ? pal.maneBright(x, y, z) : lerpHex(0x8796a3, 0xf0eee8, (y - 22) / 14),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-7. Slender yet LOD1-solid articulated stag legs & cloven hooves (`fur`, 4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 13], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 5;
          const xLo = s * 5 - 6;
          const xHi = s * 5 + 6;
          part(`leg_${tag}`, 'torso', [xHip, 32, zBase], [xLo, 0, zBase - 8], [xHi, 40, zBase + 8], 'fur', ({ limb, point }) => {
            limb(
              [
                { x: xHip, y: 36, z: zBase, rxLat: 3.8, rxMed: 3.1, rFront: 4.0, rBack: 4.5 },
                { x: xHip, y: 24, z: zBase + (front ? 0.6 : -2.6), rxLat: 2.6, rxMed: 2.3, rFront: 2.8, rBack: 3.1 },
                { x: xHip, y: 15, z: zBase + (front ? 0.1 : -2.0), rxLat: 2.1, rxMed: 2.0, rFront: 2.2, rBack: 2.3 },
                { x: xHip, y: 5, z: zBase, rxLat: 2.0, rxMed: 2.0, rFront: 2.0, rBack: 2.1 },
              ],
              (x, y, z) => ({
                color: y >= 26 ? pal.coatTop(x, y, z) : y >= 13 ? pal.coatMain(x, y, z) : pal.pasternDark(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawClovenHoof(point, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildFeyCreatureEntry({
  id: ASSET_ID,
  name: '银林晶角古鹿',
  nameEn: 'Silverwoods Crystal-Antler Elder Stag',
  lore: '栖息于翡翠枝契约银林深处的灵鹿长者，象牙银白身躯缀以苔藓蕨叶肩饰与微光胸纹，双角凝结着枝桠舒展的翠青灵晶，步履轻盈而圣洁。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'concord_emerald_bough', 'silverwoods'],
  tier: 3,
  rigCategory: 'quadruped',
  sizeTier: 'large_spirit_stag',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.765, y: 0, z: -1.05 }),
    max: Object.freeze({ x: 0.765, y: 2.61, z: 1.05 }),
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
      tag: 'fey_elder_stag_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.60, y: 0, z: -1.02 }),
        max: Object.freeze({ x: 0.60, y: 2.40, z: 1.02 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5600,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['fauna', 'creature', 'fey', 'forest', 'stag', 'spirit', 'quadruped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 6,
    maxHp: 118,
    ac: 15,
    speed: 16.0,
    abilities: { STR: 16, DEX: 17, CON: 15, INT: 12, WIS: 18, CHA: 16 },
    actions: ['crystal_antler_sweep', 'silverwood_blessing'],
    xpReward: 780,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.45, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'antler_crown', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 1.15, z: 0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#253836', eyelidHex: '#7d8a96' },
    mouth: { bone: 'head', lipHex: '#3b4852', backingHex: '#182428' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#3bf2c8' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'emissive_rune', fixed: 'foliage' },
  buildVisual: buildSilverwoodsCrystalAntlerElderStagVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
