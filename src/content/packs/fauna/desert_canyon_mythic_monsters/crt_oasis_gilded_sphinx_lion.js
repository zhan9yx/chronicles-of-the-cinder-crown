/**
 * @file src/content/packs/fauna/desert_canyon_mythic_monsters/crt_oasis_gilded_sphinx_lion.js
 * Oasis Gilded Sphinx-Lion (`crt_oasis_gilded_sphinx_lion`).
 * Biome: `amber_canyon_badlands` (vs = 0.032m).
 *
 * Regal winged desert guardian sphinx-lion (`winged_drake`, 9 bones, 13 drawCalls):
 * - Powerful warm sandstone-gold lion torso (`fur`) dressed with a gilded royal
 *   desert chest pectoral and saddle band (`brass`).
 * - Noble sculpted lion-sphinx head crowned by a dramatic turquoise-and-gold
 *   striped nemes mane crest (`glaze`, `brass`, `fur`), gilded chin beard,
 *   luminous cerulean brow gem & matching symmetric even-aligned glowing
 *   cerulean eyes (`emissive_rune`).
 * - Sweeping high-arched golden feathered wings (`feather`, 3-4 vox thick with
 *   7 bold radiating primary pinions surviving LOD1 crisply).
 * - Long sweeping tufted lion tail (`fur`) and 4 sturdy feline legs grounded
 *   3 vox thick at y = 0..2 (`fur`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildDesertCreatureEntry,
  buildDesertCreatureRig,
  lerpHex,
} from './desertMonsterRigKit.js';

export const ASSET_ID = 'crt_oasis_gilded_sphinx_lion';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'brass', 'glaze', 'feather', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'sphinx_mythic',
  archetype: 'winged_lion_guardian',
  intelligenceTier: 'High',
  dignityTier: 'OasisSanctuaryGuardian',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.82,
  moodTint: Object.freeze([0.28, 0.88, 1.0]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.192, 0.16, 0.256]),
      max: Object.freeze([-0.096, 0.256, 0.352]),
    }),
    center: Object.freeze([-0.144, 0.208, 0.304]),
    facing: Object.freeze([-0.32, 0.06, 0.94]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#3be6ff',
    eyelidHex: '#9c742e',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.096, 0.16, 0.256]),
      max: Object.freeze([0.192, 0.256, 0.352]),
    }),
    center: Object.freeze([0.144, 0.208, 0.304]),
    facing: Object.freeze([0.32, 0.06, 0.94]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#3be6ff',
    eyelidHex: '#9c742e',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack',
  'attack_wing_gust',
  'special',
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
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.35,
  sway: 0.028,
  lateral: 0.012,
  counter: 0.036,
  tailLag: 0.78,
  wingLag: 0.56,
  crestLag: 0.24,
  breathHz: 0.36,
  breath: 0.01,
  curiosity: 0.26,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.46,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'oasis_gilded_turquoise',
    look: Object.freeze({ form: 'gilded_turquoise', biome: BIOME_ID }),
    summaryZh: '绿洲鎏金斯芬克斯：暖砂金狮身、松石金纹鬃冠、鎏金羽翼与天青眉心圣石',
  }),
  Object.freeze({
    id: 'mirage_ivory_lapis',
    look: Object.freeze({ form: 'ivory_lapis', biome: 'red_mesa' }),
    summaryZh: '蜃景象牙斯芬克斯：浅砂象牙狮躯、青金条纹鬃冕、日耀白金羽翼与碧蓝眉印',
  }),
]);

const P_GILDED = Object.freeze({
  lionTop: paint('fur', 0xe0b462, { variance: 0.04 }),
  lionMain: paint('fur', 0xc99642, { variance: 0.05 }),
  lionShade: paint('fur', 0x8f6224, { variance: 0.05 }),
  lionBelly: paint('fur', 0xf2dfc0, { variance: 0.03 }),
  maneDark: paint('fur', 0x5c3818, { variance: 0.05 }),
  clawDark: 0x261a12,
  brassDark: paint('metal', 0x7a541b, { variance: 0.04 }),
  brassMid: paint('metal', 0xc4902f, { variance: 0.05 }),
  brassGold: paint('metal', 0xf0c254, { variance: 0.04 }),
  turqDark: paint('glaze', 0x105b63, { variance: 0.04 }),
  turqMid: paint('glaze', 0x1da3aa, { variance: 0.05 }),
  turqBright: paint('glaze', 0x59e0d9, { variance: 0.04 }),
  wingIvory: paint('feather', 0xf5ecd5, { variance: 0.03 }),
  wingGold: paint('feather', 0xe3b142, { variance: 0.04 }),
  wingAmber: paint('feather', 0xbd7f24, { variance: 0.05 }),
  wingBronze: paint('feather', 0x694218, { variance: 0.05 }),
  gemCore: 0xd9fbff,
  gemMid: 0x3be6ff,
  gemDeep: 0x107bc4,
  eyePupil: 0x0b2038,
});

const P_IVORY = Object.freeze({
  ...P_GILDED,
  lionTop: paint('fur', 0xefe3c7, { variance: 0.04 }),
  lionMain: paint('fur', 0xd6c39c, { variance: 0.05 }),
  lionShade: paint('fur', 0x99845f, { variance: 0.05 }),
  turqDark: paint('glaze', 0x192e6b, { variance: 0.04 }),
  turqMid: paint('glaze', 0x2a58b5, { variance: 0.05 }),
  turqBright: paint('glaze', 0x6ba0f0, { variance: 0.04 }),
  wingGold: paint('feather', 0xebcf7f, { variance: 0.04 }),
  gemMid: 0x52f2dc,
});

const SPHINX_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.2, 0.22], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.3 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.68 }),
  wing_L: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.4, 0.4], rz: [-0.88, 0.68], bend: 0.92 }),
  wing_R: jointLimits('wing', false, { rx: [-0.55, 0.55], ry: [-0.4, 0.4], rz: [-0.68, 0.88], bend: 0.92 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.36], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.58 }),
});

function buildSphinxProfile() {
  return anatomicalProfile([
    { z: -22, cy: 29.0, rx: 4.8, ryTop: 5.4, ryBot: 5.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -13, cy: 29.8, rx: 7.6, ryTop: 7.6, ryBot: 6.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -3, cy: 28.8, rx: 6.6, ryTop: 6.8, ryBot: 6.0, station: ANATOMY_STATIONS.tucked_flank },
    { z: 7, cy: 30.2, rx: 8.4, ryTop: 8.8, ryBot: 9.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 15, cy: 31.8, rx: 8.8, ryTop: 9.8, ryBot: 9.4, station: ANATOMY_STATIONS.withers_crest },
    { z: 22, cy: 32.8, rx: 6.4, ryTop: 7.6, ryBot: 7.4, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawGoldenWing(point, s, pal) {
  // Inner cambered golden covert airfoil (u = 5..26), rooted cleanly inside shoulder
  for (let u = 5; u <= 26; u += 1) {
    const ut = (u - 5) / 21;
    const yLead = 36.0 + ut * 12.0 + Math.sin(ut * Math.PI) * 3.0;
    const zLead = 10.0 - ut * 5.0;
    const chord = 15.0 + ut * 7.0;
    for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
      const zt = dz / Math.max(1, chord);
      const z = Math.round(zLead - dz);
      const y = Math.round(yLead + Math.sin(zt * Math.PI) * 2.0 - zt * 3.0);
      const col = dz <= 3
        ? pal.wingIvory
        : dz >= chord - 3.2
          ? pal.wingBronze
          : Math.floor((dz + ut * 2) / 3) % 2 === 0
            ? pal.wingGold
            : pal.wingAmber;
      point(s * u, y, z, col, 'feather');
      point(s * u, y - 1, z, col, 'feather');
      point(s * u, y - 2, z, dz >= chord - 4 ? pal.wingBronze : pal.wingAmber, 'feather');
      if (dz <= 4 || ut < 0.5) point(s * u, y + 1, z, pal.wingIvory, 'feather');
    }
  }
  // Outer sweeping wing fan (u = 23..40)
  for (let u = 23; u <= 40; u += 1) {
    const ut = (u - 23) / 17;
    const yLead = 47.0 + ut * 11.5 + Math.sin(ut * Math.PI) * 2.0;
    const zLead = 5.0 - ut * 10.0;
    const chord = 18.0 * (1 - ut * 0.48) + 4.4;
    for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
      const zt = dz / Math.max(1, chord);
      const z = Math.round(zLead - dz);
      const y = Math.round(yLead + Math.sin(zt * Math.PI) * 1.8 - zt * 3.0);
      const col = dz <= 3
        ? pal.wingIvory
        : dz >= chord - 3.6
          ? pal.wingBronze
          : Math.floor(dz / 3) % 2 === 0
            ? pal.wingGold
            : pal.wingAmber;
      point(s * u, y, z, col, 'feather');
      point(s * u, y - 1, z, col, 'feather');
      point(s * u, y - 2, z, dz >= chord - 4 ? pal.wingBronze : pal.wingAmber, 'feather');
      if (dz <= 6) point(s * u, y + 1, z, pal.wingIvory, 'feather');
    }
  }
  // 7 bold radiating golden primary finger feathers (2+ vox thick, 6-connected!)
  const primaries = [
    [38, 0.72, 48, 65, -7],
    [37, 0.78, 49, 60, -12],
    [35, 0.8, 47, 54, -17],
    [32, 0.82, 43, 49, -21],
    [29, 0.82, 39, 44, -24],
    [26, 0.82, 34, 40, -25],
    [23, 0.82, 29, 37, -25],
  ];
  for (const [u0, zFrac, u1, y1, z1] of primaries) {
    const ut0 = (u0 - 23) / 17;
    const yLead0 = 47.0 + ut0 * 11.5 + Math.sin(ut0 * Math.PI) * 2.0;
    const zLead0 = 5.0 - ut0 * 10.0;
    const chord0 = 18.0 * (1 - ut0 * 0.48) + 4.4;
    const dz0 = Math.min(chord0 - 1, chord0 * zFrac);
    const zt0 = dz0 / Math.max(1, chord0);
    const y0 = yLead0 + (Math.sin(zt0 * Math.PI) * 1.8 - zt0 * 3.0);
    const z0 = zLead0 - dz0;
    const steps = Math.max(10, Math.ceil(Math.hypot(u1 - u0, y1 - y0, z1 - z0) * 2.5));
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const cx = Math.round(s * (u0 + (u1 - u0) * t));
      const cy = Math.round(y0 + (y1 - y0) * t);
      const cz = Math.round(z0 + (z1 - z0) * t);
      const stamp = (px, py, pz) => {
        const col = t > 0.65 ? pal.wingBronze : t > 0.3 ? pal.wingGold : pal.wingAmber;
        point(px, py, pz, col, 'feather');
        point(px, py - 1, pz, col, 'feather');
        point(px, py, pz + (pz >= 0 ? -1 : 1), col, 'feather');
        point(px + (px >= 0 ? -1 : 1), py, pz, col, 'feather');
      };
      if (prev) {
        let [px, py, pz] = prev;
        while (px !== cx || py !== cy || pz !== cz) {
          if (Math.abs(cx - px) >= Math.abs(cy - py) && Math.abs(cx - px) >= Math.abs(cz - pz)) px += Math.sign(cx - px);
          else if (Math.abs(cy - py) >= Math.abs(cz - pz)) py += Math.sign(cy - py);
          else pz += Math.sign(cz - pz);
          stamp(px, py, pz);
        }
      } else {
        stamp(cx, cy, cz);
      }
      prev = [cx, cy, cz];
    }
  }
}

function attachSphinxMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlight = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'attack_wing_gust';
    const isFlap = clip === 'fly_flap' || clip === 'attack_wing_gust';
    const breath = Math.sin(t * 2.0);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;

      if (name === 'wing_L' || name === 'wing_R') {
        if (clip === 'preen') {
          const groom = Math.sin(t * 3.0);
          r.z = name === 'wing_L' ? 0.56 + 0.14 * groom : -0.18 - 0.04 * breath;
          r.x = name === 'wing_L' ? 0.12 : 0;
        } else {
          const wave = isFlap ? Math.sin(t * 6.5) * 0.45 : isFlight ? Math.sin(t * 2.0) * 0.1 : Math.sin(t * 1.4) * 0.05;
          const spread = clip === 'sleep' ? -0.32 : isFlight ? 0.14 : 0.02;
          r.z = -side * (spread + wave);
          r.x = isFlap ? 0.1 * Math.cos(t * 6.5) : 0;
        }
      } else if (name === 'tail') {
        r.x = isFlight ? -0.1 : 0.05 * Math.sin(t * 1.9);
        r.y = 0.16 * Math.sin(t * 2.2);
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.52 + 0.10 * Math.sin(t * 3.0);
          r.x = 0.34 + 0.12 * Math.sin(t * 7.2);
          r.z = -0.12;
        } else if (clip === 'attack' || clip === 'special') r.x = 0.14 * Math.sin(actionT * 4.6);
        else { r.y = 0.12 * Math.sin(t * 1.1); r.x = -0.02 * breath; }
      } else if (name === 'torso') {
        if (isFlap) { p.y += VS * 2.0 * Math.sin(t * 6.5 - 0.5); r.x = -0.08; }
        else if (clip === 'fly_glide') { r.x = 0.08; p.y += VS * 1.0 * Math.sin(t * 1.8); }
        else if (clip === 'walk' || clip === 'run') { p.y += VS * 0.7 * Math.abs(Math.sin(t * (clip === 'run' ? 5.6 : 3.2))); r.x = clip === 'run' ? 0.08 : 0.03; }
        else if (clip === 'death') { const e = Math.min(1, Math.max(0, actionT / 0.9)); r.x = -0.65 * e; p.y -= VS * 10 * e; }
        else { r.x = 0.015 * breath; }
      } else if (name.startsWith('leg_')) {
        if (isFlight) r.x = 0.36;
        else if (clip === 'walk' || clip === 'run') {
          const phase = name === 'leg_FL' || name === 'leg_BR' ? 0 : Math.PI;
          r.x = (clip === 'run' ? 0.42 : 0.25) * Math.sin(t * (clip === 'run' ? 5.6 : 3.2) + phase);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildOasisGildedSphinxLionVisual(ctx = {}) {
  const form = ctx.look?.form || 'gilded_turquoise';
  const pal = form === 'ivory_lapis' ? P_IVORY : P_GILDED;
  const profile = buildSphinxProfile();

  return buildDesertCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: SPHINX_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachSphinxMotion,
    sculpt(part) {
      // 1. Regal warm sandstone-gold lion torso + gilded chest pectoral & royal saddle band (2 draws: fur, brass)
      part('torso', 'root', [0, 30, 0], [-13, 18, -24], [13, 44, 26], 'fur', ({ loft, ellipsoid, box }) => {
        loft(
          profile,
          -21,
          21,
          (x, y, z, v) => {
            if (v > 0.65) return { color: pal.lionShade(x, y, z), mat: 'fur' };
            if (v < -0.4) return { color: pal.lionBelly(x, y, z), mat: 'fur' };
            if (v > 0.2) return { color: pal.lionTop(x, y, z), mat: 'fur' };
            return { color: pal.lionMain(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );
        // Sculpted gilded bronze pectoral chest plate & royal back strap
        ellipsoid(0, 32.0, 21.6, 6.2, 5.2, 3.0, (x, y, z) => (
          Math.floor(y / 2) % 2 === 0 ? pal.brassGold(x, y, z) : pal.brassMid(x, y, z)
        ), 'brass');
        // Gilded royal spine-strap hugging the lion's withers between wing roots
        box(-8, 36, -6, 8, 40, 2, (x, y, z) => (
          z === -6 || z === 2 ? pal.brassGold(x, y, z) : pal.brassDark(x, y, z)
        ), 'brass');
        // Thick lion neck base collar
        ellipsoid(0, 37.5, 17.5, 6.8, 6.2, 6.4, pal.lionTop, 'fur');
      });

      // 2. Noble lion-sphinx visage + turquoise-and-gold striped mane crest + cerulean brow gem & glowing eyes (4 draws: fur, glaze, brass, emissive_rune)
      part('head', 'torso', [0, 39, 17], [-14, 30, 8], [14, 58, 34], 'fur', ({ sweep, ellipsoid, superellipsoid, box, stampEvenEye }) => {
        // Arched proud muscular neck
        sweep(
          [
            { x: 0, y: 37.0, z: 16.5, rx: 6.2, ry: 6.2 },
            { x: 0, y: 42.5, z: 18.8, rx: 5.8, ry: 5.8 },
            { x: 0, y: 46.0, z: 21.2, rx: 5.4, ry: 5.4 },
          ],
          (x, y, z) => ({
            color: z >= 21 ? pal.lionBelly(x, y, z) : pal.lionMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Majestic curved turquoise-and-gold striped nemes mane crest (beveled dome silhouette!)
        for (let y = 32; y <= 55; y += 1) {
          const yt = (y - 32) / 23;
          const halfW = 10.6 + Math.sin(yt * Math.PI * 0.88) * 2.2 - Math.max(0, yt - 0.65) * 14.0;
          const zRad = 5.4 + Math.sin(yt * Math.PI * 0.85) * 1.4 - Math.max(0, yt - 0.72) * 5.0;
          const isTurq = Math.floor(y / 2) % 2 === 0;
          superellipsoid(
            0, y, 16.8 + yt * 2.0,
            Math.max(2.5, halfW), 1.0, Math.max(2.5, zRad),
            2.6,
            isTurq ? (y >= 49 ? pal.turqBright : pal.turqMid) : pal.brassGold,
            isTurq ? 'glaze' : 'brass',
          );
        }
        // Flowing layered front mane lappets curving gracefully across chest shoulders
        for (const s of [-1, 1]) {
          superellipsoid(s * 7.8, 40.5, 22.0, 2.4, 7.6, 2.0, 2.8, (x, y, z) => {
            const isTurq = Math.floor(y / 2) % 2 === 0;
            return isTurq ? { color: pal.turqMid(x, y, z), mat: 'glaze' } : { color: pal.brassGold(x, y, z), mat: 'brass' };
          }, 'glaze');
        }

        // Regal sculpted sandstone-gold lion-sphinx skull & strong feline muzzle
        ellipsoid(0, 45.2, 23.8, 6.2, 5.6, 5.8, (x, y, z) => (
          y <= 41.2 ? pal.lionBelly(x, y, z) : y >= 49.0 ? pal.lionShade(x, y, z) : pal.lionTop(x, y, z)
        ), 'fur');
        ellipsoid(0, 42.8, 28.4, 3.8, 3.0, 3.2, pal.lionBelly, 'fur');
        // Dark sculpted feline nose & gilded chin beard pillar
        ellipsoid(0, 43.8, 31.2, 1.8, 1.2, 1.2, pal.maneDark, 'fur');
        box(-2, 35, 25, 2, 41, 27, (x, y, z) => (Math.floor(y / 2) % 2 === 0 ? pal.brassGold(x, y, z) : pal.brassDark(x, y, z)), 'brass');

        // Ornate gilded crown headband & sculpted turquoise brow crest
        superellipsoid(0, 49.8, 23.2, 7.2, 1.4, 4.6, 2.8, pal.brassGold, 'brass');
        // Bold glowing CERULEAN `emissive_rune` brow gem proud at forehead center (even-aligned 2x2x4 + lower base!)
        stampEvenEye(-2, 48, 30, 4, (_ix, iy, _iz, isFront) => {
          if (isFront && iy === 1) return pal.gemCore;
          return isFront ? pal.gemMid : pal.gemDeep;
        }, 'emissive_rune');
        stampEvenEye(0, 48, 30, 4, (_ix, iy, _iz, isFront) => {
          if (isFront && iy === 1) return pal.gemCore;
          return isFront ? pal.gemMid : pal.gemDeep;
        }, 'emissive_rune');

        // Symmetric even-aligned glowing cerulean sphinx eyes (2x2x4 proud of cheek, zero overhang!)
        for (const s of [-1, 1]) {
          stampEvenEye(s < 0 ? -6 : 4, 44, 29, 4, (ix, iy, _iz, isFront) => {
            if (isFront && iy === 1 && ix === (s < 0 ? 1 : 0)) return pal.gemCore;
            if (isFront && iy === 0 && ix === (s < 0 ? 1 : 0)) return pal.eyePupil;
            return pal.gemMid;
          }, 'eye_luminous');
        }
        // Small regal gilded lion ears peeking through crest
        for (const s of [-1, 1]) {
          ellipsoid(s * 6.8, 51.8, 21.8, 1.8, 2.4, 1.6, pal.lionTop, 'fur');
        }
      });

      // 3-4. Sweeping golden feathered sphinx wings (1 draw each: feather, 3-4 vox thick!)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -52 : 4;
        const xHi = s < 0 ? -4 : 52;
        part(`wing_${side}`, 'torso', [s * 8, 36, 7], [xLo, 26, -28], [xHi, 68, 14], 'feather', ({ point }) => {
          drawGoldenWing(point, s, pal);
        });
      }

      // 5. Long sweeping tufted lion tail (`fur`, 1 draw)
      part('tail', 'torso', [0, 30, -20], [-6, 16, -42], [6, 38, -16], 'fur', ({ sweep, ellipsoid }) => {
        sweep(
          [
            { x: 0, y: 29.5, z: -19.5, rx: 2.3, ry: 2.4 },
            { x: 0, y: 25.0, z: -26.0, rx: 2.1, ry: 2.1 },
            { x: 0, y: 23.0, z: -32.5, rx: 2.0, ry: 2.0 },
            { x: 0, y: 28.0, z: -36.5, rx: 2.0, ry: 2.0 },
            { x: 0, y: 33.0, z: -37.5, rx: 1.9, ry: 1.9 },
          ],
          (x, y, z) => ({
            color: lerpHex(0x8f6224, 0xe0b462, Math.max(0, Math.min(1, (y - 22) / 14))),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        ellipsoid(0, 34.0, -37.8, 3.0, 3.2, 3.0, pal.maneDark, 'fur');
      });

      // 6-9. Sturdy muscular sandstone-gold lion legs & broad paw pads grounded y = 0..2 (`fur`, 1 draw each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 13], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 5.8;
          part(`leg_${tag}`, 'torso', [xHip, 26, zBase], [xHip - 5, 0, zBase - 7], [xHip + 5, 34, zBase + 9], 'fur', ({ limb, box }) => {
            limb(
              [
                { x: xHip, y: 30.0, z: zBase, rxLat: 4.0, rxMed: 3.4, rFront: 4.2, rBack: 4.6 },
                { x: xHip, y: 20.0, z: zBase + (front ? 0.6 : -2.6), rxLat: 3.0, rxMed: 2.7, rFront: 3.1, rBack: 3.4 },
                { x: xHip, y: 11.0, z: zBase + (front ? 0.2 : -1.8), rxLat: 2.4, rxMed: 2.3, rFront: 2.5, rBack: 2.6 },
                { x: xHip, y: 3.0, z: zBase + 0.6, rxLat: 2.5, rxMed: 2.4, rFront: 2.7, rBack: 2.6 },
              ],
              (x, y, z) => ({
                color: y >= 22 ? pal.lionTop(x, y, z) : y >= 8 ? pal.lionMain(x, y, z) : pal.lionShade(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Broad grounded lion paw 3 vox thick at y = 0..2
            box(Math.round(xHip - 3), 0, zBase - 1, Math.round(xHip + 3), 2, zBase + 5, (x, y, z) => (
              z >= zBase + 4 && y <= 1 ? pal.clawDark : y === 0 ? pal.lionShade(x, y, z) : pal.lionBelly(x, y, z)
            ), 'fur');
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildDesertCreatureEntry({
  id: ASSET_ID,
  name: '绿洲鎏金斯芬克斯',
  nameEn: 'Oasis Gilded Sphinx-Lion',
  lore: '栖息于琥珀峡谷古绿洲圣所的翼狮守护者。暖砂金色雄狮躯体披挂鎏金胸饰，松石绿釉与金纹相间的狮鬃冕环绕威严面容，宽阔金羽巨翼与眉心天青圣石昭示着古老神佑。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  tier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'large_winged_guardian',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.584, y: 0, z: -1.168 }),
    max: Object.freeze({ x: 1.584, y: 2.112, z: 1.168 }),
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
      tag: 'gilded_sphinx_lion_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.78, y: 0, z: -1.2 }),
        max: Object.freeze({ x: 0.78, y: 1.95, z: 0.96 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'monster', 'desert', 'sphinx', 'winged', 'lion', 'guardian', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 8,
    maxHp: 195,
    ac: 16,
    speed: 16.0,
    abilities: { STR: 19, DEX: 15, CON: 17, INT: 14, WIS: 16, CHA: 15 },
    actions: ['gilded_claw_pounce', 'cerulean_riddle_roar'],
    xpReward: 1550,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.34, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -0.96, y: 0.35, z: -0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 0.96, y: 0.35, z: -0.2 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#7a541b', eyelidHex: '#c4902f' },
    mouth: { bone: 'head', lipHex: '#8f6224', backingHex: '#261a12' },
    overlays: { eyeGlow01: 0.82, eyeGlowHex: '#3be6ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 20, primary: 'fur', secondary: 'feather', fixed: 'glaze' },
  buildVisual: buildOasisGildedSphinxLionVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
