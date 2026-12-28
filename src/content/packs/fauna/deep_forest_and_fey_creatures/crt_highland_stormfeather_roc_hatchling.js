/**
 * @file src/content/packs/fauna/deep_forest_and_fey_creatures/crt_highland_stormfeather_roc_hatchling.js
 * Highland Stormfeather Roc Hatchling (`crt_highland_stormfeather_roc_hatchling`).
 * Biome: `highland_windswept_larch` (vs = 0.03m).
 *
 * Articulated highland giant thunder-falcon (`winged_drake`, 7 bones, 11 drawCalls):
 * - Slate-indigo & gilded-amber striped plumage across proud barrel torso (`feather`)
 *   with glowing pale-cyan storm-crest lightning markings across chest keel (`emissive_rune`).
 * - Fierce falcon skull crowned by triple swept lightning-crest plumes (`feather` +
 *   `emissive_rune`), curved ivory-horn hooked raptor beak (`glaze`), and piercing
 *   pale-cyan/amber `eye_cornea` eyes.
 * - Dramatic cambered outstretched falcon wings with 7 thick 2-3 vox radiating primary
 *   finger feathers (`feather`), wide barred fan tail (`feather`), and golden-amber
 *   scaled legs with splayed ivory-tipped talons grounded at y = 0..2 (`scale`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildFeyCreatureEntry,
  buildFeyForestCreatureRig,
} from './feyForestRigKit.js';

export const ASSET_ID = 'crt_highland_stormfeather_roc_hatchling';
export const BIOME_ID = 'highland_windswept_larch';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'emissive_rune', 'glaze', 'scale', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_thunderbird',
  archetype: 'avian_raptor',
  intelligenceTier: 'Medium',
  dignityTier: 'HighlandSkyPredator',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.65,
  moodTint: Object.freeze([0.48, 0.92, 1.0]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.12, 0.18]),
      max: Object.freeze([-0.09, 0.21, 0.27]),
    }),
    center: Object.freeze([-0.135, 0.165, 0.225]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#63e8ff',
    eyelidHex: '#232c4a',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.09, 0.12, 0.18]),
      max: Object.freeze([0.18, 0.21, 0.27]),
    }),
    center: Object.freeze([0.135, 0.165, 0.225]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#63e8ff',
    eyelidHex: '#232c4a',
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
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'perch',
  strideHz: 1.8,
  sway: 0.036,
  lateral: 0.015,
  counter: 0.045,
  tailLag: 0.85,
  wingLag: 0.6,
  crestLag: 0.28,
  breathHz: 0.45,
  breath: 0.01,
  curiosity: 0.3,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'stormfeather_indigo_amber',
    look: Object.freeze({ form: 'indigo_amber', biome: BIOME_ID }),
    summaryZh: '风岭靛金雷隼雏：板岩靛蓝与鎏金琥珀斑羽、苍青电光冠纹与象牙钩喙',
  }),
  Object.freeze({
    id: 'stormfeather_squall_slate',
    look: Object.freeze({ form: 'squall_slate', biome: 'alpine_snowpeak' }),
    summaryZh: '霜岚银青雷隼雏：风暴青灰与霜白金纹羽、冰蓝雷纹顶冠与曜角弯喙',
  }),
]);

const P_INDIGO = Object.freeze({
  indigoAbyss: paint('feather', 0x161d36, { variance: 0.04 }),
  indigoDeep: paint('feather', 0x243059, { variance: 0.05 }),
  indigoMid: paint('feather', 0x3b4e87, { variance: 0.05 }),
  slateBlue: paint('feather', 0x5d7ab3, { variance: 0.05 }),
  amberGold: paint('feather', 0xdca034, { variance: 0.04 }),
  amberBright: paint('feather', 0xf2c65e, { variance: 0.04 }),
  breastCream: paint('feather', 0xede6d5, { variance: 0.03 }),
  beakIvory: paint('glaze', 0xf2ecdd, { variance: 0.03 }),
  beakShade: paint('glaze', 0xc9beab, { variance: 0.04 }),
  beakTip: paint('glaze', 0x363b47, { variance: 0.04 }),
  cereGold: paint('glaze', 0xe0a52f, { variance: 0.04 }),
  talonScale: paint('scale', 0xd99e32, { variance: 0.05 }),
  talonShade: paint('scale', 0x99691c, { variance: 0.05 }),
  clawDark: 0x1d2029,
  clawIvory: 0xded8c8,
  cyanCore: 0xe6ffff,
  cyanBright: 0x63e8ff,
  cyanDeep: 0x1e8cd6,
  eyeIris: 0x63e8ff,
  eyePupil: 0x0e182e,
  eyeGlint: 0xf4ffff,
});

const P_SQUALL = Object.freeze({
  ...P_INDIGO,
  indigoAbyss: paint('feather', 0x182530, { variance: 0.04 }),
  indigoDeep: paint('feather', 0x2e4557, { variance: 0.05 }),
  indigoMid: paint('feather', 0x4e6e85, { variance: 0.05 }),
  slateBlue: paint('feather', 0x82a7bd, { variance: 0.05 }),
  amberGold: paint('feather', 0xd6b865, { variance: 0.04 }),
});

const ROC_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.28], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.5], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.85 }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.44], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.62 }),
  wing_L: jointLimits('wing', false, { rx: [-0.6, 0.6], ry: [-0.45, 0.45], rz: [-0.92, 0.72], bend: 0.96 }),
  wing_R: jointLimits('wing', false, { rx: [-0.6, 0.6], ry: [-0.45, 0.45], rz: [-0.72, 0.92], bend: 0.96 }),
  leg_L: jointLimits('limb', false, { rx: [-0.75, 0.75], ry: [-0.3, 0.3], rz: [-0.25, 0.25], bend: 0.85 }),
  leg_R: jointLimits('limb', false, { rx: [-0.75, 0.75], ry: [-0.3, 0.3], rz: [-0.25, 0.25], bend: 0.85 }),
});

function drawStormWing(point, s, pal) {
  // Inner cambered airfoil covert panel (u = 4..27) rooted deeply inside shoulder
  for (let u = 4; u <= 27; u += 1) {
    const ut = (u - 4) / 23;
    const yLead = 34.0 + ut * 11.0 + Math.sin(ut * Math.PI) * 3.0;
    const zLead = 9.0 - ut * 4.5;
    const chord = 16.0 + ut * 7.0;
    for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
      const zt = dz / Math.max(1, chord);
      const z = Math.round(zLead - dz);
      const y = Math.round(yLead + Math.sin(zt * Math.PI) * 2.2 - zt * 3.2);
      const isAmberBar = dz >= 5 && dz <= 8;
      const isTrail = dz >= chord - 3.2;
      const col = isTrail
        ? pal.indigoAbyss
        : isAmberBar
          ? (dz === 6 ? pal.amberBright : pal.amberGold)
          : dz <= 4
            ? pal.slateBlue
            : Math.floor((dz + ut * 2) / 4) % 2 === 0
              ? pal.indigoMid
              : pal.indigoDeep;
      // 3-4 voxels thick in Y so airfoil stays lush & unbroken at LOD1
      point(s * u, y, z, col, 'feather');
      point(s * u, y - 1, z, col, 'feather');
      point(s * u, y - 2, z, isAmberBar ? pal.amberGold : pal.indigoDeep, 'feather');
      if (dz <= 4 || ut < 0.5) point(s * u, y + 1, z, dz <= 3 ? pal.slateBlue : pal.indigoMid, 'feather');
    }
  }

  // Outer wing fan (u = 24..42) sweeping grandly outward & upward
  for (let u = 24; u <= 42; u += 1) {
    const ut = (u - 24) / 18;
    const yLead = 44.5 + ut * 11.5 + Math.sin(ut * Math.PI) * 2.0;
    const zLead = 4.5 - ut * 9.5;
    const chord = 19.0 * (1 - ut * 0.48) + 4.4;
    for (let dz = 0; dz <= Math.ceil(chord); dz += 1) {
      const zt = dz / Math.max(1, chord);
      const z = Math.round(zLead - dz);
      const y = Math.round(yLead + Math.sin(zt * Math.PI) * 1.8 - zt * 3.0);
      const isAmberStripe = dz >= 4 && dz <= 7;
      const isTip = dz >= chord - 3.6;
      const col = isTip
        ? pal.indigoAbyss
        : isAmberStripe
          ? pal.amberBright
          : dz <= 3
            ? pal.slateBlue
            : pal.indigoDeep;
      point(s * u, y, z, col, 'feather');
      point(s * u, y - 1, z, col, 'feather');
      if (dz <= 5) point(s * u, y + 1, z, pal.slateBlue, 'feather');
    }
  }

  // 7 bold radiating falcon primary finger feathers (>= 2x2 thick, guaranteed 6-connected!)
  const primaries = [
    [40, 0.72, 51, 64, -6],
    [39, 0.78, 52, 59, -11],
    [37, 0.80, 50, 54, -16],
    [34, 0.82, 46, 49, -20],
    [31, 0.82, 41, 44, -23],
    [27, 0.82, 36, 40, -24],
    [24, 0.82, 31, 37, -24],
  ];
  for (const [u0, zFrac, u1, y1, z1] of primaries) {
    const ut0 = (u0 - 24) / 18;
    const yLead0 = 44.5 + ut0 * 11.5 + Math.sin(ut0 * Math.PI) * 2.0;
    const zLead0 = 4.5 - ut0 * 9.5;
    const chord0 = 19.0 * (1 - ut0 * 0.48) + 4.4;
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
        const col = t > 0.62 ? pal.indigoAbyss : t > 0.34 ? pal.amberGold : pal.indigoDeep;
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

function attachRocMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isFlight = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'attack_wing_gust';
    const isFlap = clip === 'fly_flap' || clip === 'attack_wing_gust';
    const breath = Math.sin(t * 2.2);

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
          const groom = Math.sin(t * 3.1);
          r.z = name === 'wing_L' ? 0.54 + 0.14 * groom : -0.18 - 0.04 * breath;
          r.x = name === 'wing_L' ? 0.12 : 0;
        } else {
          const wave = isFlap ? Math.sin(t * 7.2) * 0.48 : isFlight ? Math.sin(t * 2.1) * 0.1 : Math.sin(t * 1.5) * 0.06;
          const spread = clip === 'sleep' ? -0.35 : isFlight ? 0.16 : 0.02;
          r.z = -side * (spread + wave);
          r.x = isFlap ? 0.12 * Math.cos(t * 7.2) : 0;
        }
      } else if (name === 'tail') {
        r.x = isFlight ? -0.14 : 0.06 * Math.sin(t * 2.0);
        r.y = 0.12 * Math.sin(t * 2.3);
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.52 + 0.10 * Math.sin(t * 3.1);
          r.x = 0.36 + 0.12 * Math.sin(t * 7.6);
          r.z = -0.14;
        } else if (clip === 'fly_glide') r.x = -0.16;
        else if (clip === 'attack' || clip === 'special') r.x = 0.18 * Math.sin(actionT * 5.0);
        else { r.y = 0.16 * Math.sin(t * 1.3); r.x = -0.04 * breath; }
      } else if (name === 'torso') {
        if (isFlap) { p.y += VS * 2.2 * Math.sin(t * 7.2 - 0.6); r.x = -0.12; }
        else if (clip === 'fly_glide') { r.x = 0.14; p.y += VS * 1.2 * Math.sin(t * 2.0); }
        else if (clip === 'walk' || clip === 'run') { p.y += VS * 0.8 * Math.abs(Math.sin(t * (clip === 'run' ? 6.0 : 3.6))); r.x = clip === 'run' ? 0.18 : 0.06; }
        else if (clip === 'death') { const e = Math.min(1, actionT / 0.8); r.x = -1.2 * e * e; p.y -= VS * 10 * e; }
        else { r.x = 0.025 * breath; }
      } else if (name === 'leg_L' || name === 'leg_R') {
        if (isFlight) r.x = 0.42;
        else if (clip === 'walk' || clip === 'run') r.x = (clip === 'run' ? 0.45 : 0.28) * Math.sin(t * (clip === 'run' ? 6.0 : 3.6) + (side < 0 ? Math.PI : 0));
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildHighlandStormfeatherRocHatchlingVisual(ctx = {}) {
  const form = ctx.look?.form || 'indigo_amber';
  const pal = form === 'squall_slate' ? P_SQUALL : P_INDIGO;

  return buildFeyForestCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: ROC_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachRocMotion,
    sculpt(part) {
      // 1. Torso: broad proud falcon breast with indigo/amber barring + pale-cyan storm lightning mark (2 draws)
      part('torso', 'root', [0, 26, 0], [-14, 14, -22], [14, 48, 18], 'feather', ({ ellipsoid, rod }) => {
        // Powerful pitched thunder-falcon torso silhouette
        ellipsoid(0, 28, -2, 10.6, 11.2, 14.5, (x, y, z) => {
          // Proud gilded-amber and cream horizontal falcon breast barring
          if (z >= 2 && y <= 34) {
            const stripe = Math.floor((y + Math.abs(x) * 0.25) / 2.5) % 2;
            return Math.abs(x) <= 6 ? (stripe ? pal.breastCream(x, y, z) : pal.amberBright(x, y, z)) : (stripe ? pal.amberGold(x, y, z) : pal.indigoDeep(x, y, z));
          }
          if (y >= 33) return Math.floor(z / 4) % 2 === 0 ? pal.slateBlue(x, y, z) : pal.indigoMid(x, y, z);
          return pal.indigoDeep(x, y, z);
        }, 'feather');
        // Broad proud muscular keel chest thrust forward
        ellipsoid(0, 32, 8.5, 8.4, 8.6, 6.8, (x, y, z) => (
          Math.floor(y / 2.5) % 2 === 0 ? pal.breastCream(x, y, z) : pal.amberGold(x, y, z)
        ), 'feather');
        // Sturdy neck base collar
        ellipsoid(0, 39, 7.0, 6.6, 5.2, 6.4, pal.indigoMid, 'feather');

        // Glowing pale-cyan storm-crest chevron lightning markings across chest keel (`emissive_rune`, 2+ vox thick!)
        rod(
          [
            [-4.5, 36.0, 12.2, 1.5],
            [0.0, 31.0, 14.6, 1.8],
            [4.5, 36.0, 12.2, 1.5],
          ],
          (x, y) => (Math.abs(x) <= 1.2 && y <= 33 ? pal.cyanCore : pal.cyanBright),
          'emissive_rune',
        );
        // Glowing shoulder storm bolts hugging upper flanks
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 7.8, 35.5, 5.0, 1.5],
              [s * 9.5, 33.5, -2.5, 1.4],
              [s * 8.5, 30.5, -8.5, 1.3],
            ],
            (_x, _y, _z, t) => (t < 0.4 ? pal.cyanCore : pal.cyanBright),
            'emissive_rune',
          );
        }
      });

      // 2. Fierce falcon head + triple swept storm-crest + hooked ivory beak + glowing eyes + cyan crest markings (4 draws)
      part('head', 'torso', [0, 39, 7], [-10, 35, -8], [10, 60, 26], 'feather', ({ ellipsoid, sweep, rod, point }) => {
        // Arched muscular raptor neck & proud falcon cranium
        ellipsoid(0, 42.5, 8.5, 5.8, 5.6, 5.8, pal.indigoMid, 'feather');
        ellipsoid(0, 47.0, 10.5, 6.2, 5.6, 6.8, (x, y, z) => (
          y >= 50 ? pal.indigoAbyss(x, y, z) : z >= 12 ? pal.slateBlue(x, y, z) : pal.indigoDeep(x, y, z)
        ), 'feather');
        // Golden cheek hackle ruff framing face
        for (const s of [-1, 1]) {
          ellipsoid(s * 5.2, 44.5, 9.5, 2.2, 3.0, 3.4, pal.amberGold, 'feather');
        }

        // Triple dramatic swept-back falcon storm-crest plumes (2+ vox thick!)
        rod([[0, 51.0, 9.0, 2.2], [0, 55.5, 1.5, 1.9], [0, 57.0, -5.0, 1.5]], (x, y, z, t) => (t > 0.55 ? pal.amberBright : pal.indigoAbyss), 'feather');
        for (const s of [-1, 1]) {
          rod([[s * 3.0, 50.0, 8.5, 1.8], [s * 5.5, 53.5, 2.0, 1.6], [s * 6.5, 54.0, -4.0, 1.35]], (_x, _y, _z, t) => (t > 0.5 ? pal.slateBlue : pal.indigoDeep), 'feather');
          // Glowing pale-cyan storm-crest markings flanking crown (`emissive_rune`, 2 vox thick!)
          rod([[s * 3.2, 49.5, 12.0, 1.35], [s * 5.0, 51.5, 6.0, 1.35], [s * 5.5, 53.0, 1.0, 1.25]], (_x, _y, _z, t) => (t < 0.4 ? pal.cyanCore : pal.cyanBright), 'emissive_rune');
          // Symmetric piercing pale-cyan storm eyes (`eye_cornea`, even-aligned 2x2x3 proud!)
          for (let y = 46; y <= 47; y += 1) {
            for (let z = 12; z <= 14; z += 1) {
              const col = y === 47 && z === 14 ? pal.eyeGlint : y === 46 && z === 13 ? pal.eyePupil : pal.eyeIris;
              point(s * 4, y, z, col, 'eye_cornea');
              point(s * 5, y, z, col, 'eye_cornea');
            }
          }
        }

        // Sharp curved ivory-horn hooked raptor beak with golden cere (`glaze`, 2+ vox thick!)
        sweep(
          [
            { x: 0, y: 47.0, z: 14.5, rx: 3.1, ry: 3.0 },
            { x: 0, y: 46.2, z: 18.5, rx: 2.3, ry: 2.5 },
            { x: 0, y: 44.0, z: 21.8, rx: 1.6, ry: 1.9 },
            { x: 0, y: 40.8, z: 22.2, rx: 1.2, ry: 1.4 },
          ],
          (_x, y, z) => ({
            color: z <= 16 ? pal.cereGold(0, y, z) : y <= 42.5 || z >= 21.5 ? pal.beakTip(0, y, z) : z >= 19 ? pal.beakShade(0, y, z) : pal.beakIvory(0, y, z),
            mat: 'glaze',
          }),
          { capStart: true, capEnd: true },
        );
      });

      // 3-4. Wide dramatic outstretched stormfeather wings (`feather`, 2 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -54 : 4;
        const xHi = s < 0 ? -4 : 54;
        part(`wing_${side}`, 'torso', [s * 8, 34, 6], [xLo, 26, -28], [xHi, 68, 12], 'feather', ({ point }) => {
          drawStormWing(point, s, pal);
        });
      }

      // 5. Broad fanned wedge-shaped barred thunder-falcon tail (`feather`, 1 draw)
      part('tail', 'torso', [0, 26, -13], [-14, 14, -40], [14, 34, -10], 'feather', ({ ellipsoid, rod }) => {
        ellipsoid(0, 25, -18, 6.2, 3.8, 7.6, pal.indigoDeep, 'feather');
        for (const s of [-1, -0.5, 0, 0.5, 1]) {
          rod(
            [
              [s * 4.2, 25.0, -16.0, 2.2],
              [s * 8.4, 22.5, -27.0, 2.1],
              [s * 10.6, 20.0, -35.0, 1.85],
            ],
            (_x, _y, _z, t) => (t > 0.72 ? pal.indigoAbyss : t > 0.45 && t < 0.68 ? pal.amberGold : pal.indigoMid),
            'feather',
          );
        }
      });

      // 6-7. Sturdy golden-amber scaled falcon legs + splayed sharp ivory-tipped talons (`scale`, y = 0..2 grounded!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const xHip = s * 5.5;
        const xLo = Math.min(s * 1, s * 13);
        const xHi = Math.max(s * 1, s * 13);
        part(`leg_${side}`, 'torso', [xHip, 20, -1], [xLo, 0, -10], [xHi, 26, 12], 'scale', ({ rod, point }) => {
          // Muscular flared crus-thigh tapering organically back-then-forward into agile golden scaled tarsus
          rod(
            [
              [xHip, 23.0, -0.5, 5.2],
              [xHip, 15.5, -2.5, 3.8],
              [xHip, 10.5, -1.5, 2.4],
              [xHip, 3.5, 0.0, 2.3],
            ],
            (x, y, z) => (y >= 14 ? 0x243059 : y >= 11 ? pal.talonShade(x, y, z) : pal.talonScale(x, y, z)),
            'scale',
          );
          // Grounded talon hub + 4 splayed toes 2-3 vox thick at y = 0..2
          for (let y = 0; y <= 3; y += 1) {
            for (let dx = -2; dx <= 2; dx += 1) {
              for (let dz = -2; dz <= 2; dz += 1) {
                if (dx * dx + dz * dz <= 5) point(xHip + dx, y, dz, y === 0 ? pal.talonShade : pal.talonScale, 'scale');
              }
            }
          }
          const toes = [[0, 7], [-4.5, 5.5], [4.5, 5.5], [0, -5.5]];
          for (const [ex, ez] of toes) {
            for (let i = 1; i <= 10; i += 1) {
              const t = i / 10;
              const tx = Math.round(xHip + ex * t);
              const tz = Math.round(ez * t);
              const col = t > 0.78 ? pal.clawIvory : t > 0.58 ? pal.clawDark : pal.talonScale;
              const sx = ex < 0 ? 1 : -1;
              point(tx, 0, tz, col, 'scale');
              point(tx, 1, tz, col, 'scale');
              point(tx + sx, 0, tz, col, 'scale');
              point(tx + sx, 1, tz, col, 'scale');
            }
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildFeyCreatureEntry({
  id: ASSET_ID,
  name: '风岭雷羽鹏雏',
  nameEn: 'Highland Stormfeather Roc Hatchling',
  lore: '筑巢于高地风落松绝壁的巨型雷隼雏鸟，板岩靛蓝与鎏金琥珀条纹羽翼宽展御风，胸脊与头冠闪烁苍青电光雷纹，象牙钩喙与张开利爪锋利无比。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['highland_windswept_larch', 'alpine_snowpeak', 'highland_ridge'],
  tier: 3,
  rigCategory: 'winged_drake',
  sizeTier: 'large_sky_raptor',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.575, y: 0, z: -0.9 }),
    max: Object.freeze({ x: 1.575, y: 1.95, z: 0.9 }),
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
      tag: 'stormfeather_roc_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.78, y: 0, z: -1.08 }),
        max: Object.freeze({ x: 0.78, y: 1.86, z: 0.78 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5600,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['fauna', 'creature', 'roc', 'falcon', 'winged', 'storm', 'highland', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 6,
    maxHp: 124,
    ac: 15,
    speed: 19.0,
    abilities: { STR: 17, DEX: 18, CON: 15, INT: 5, WIS: 15, CHA: 11 },
    actions: ['storm_talon_dive', 'thunder_wing_gust'],
    xpReward: 840,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.30, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -0.92, y: 0.32, z: -0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 0.92, y: 0.32, z: -0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#161d36', eyelidHex: '#232c4a' },
    mouth: { bone: 'head', lipHex: '#c9beab', backingHex: '#2a2220' },
    overlays: { eyeGlow01: 0.65, eyeGlowHex: '#63e8ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 22, primary: 'feather', secondary: 'emissive_rune', fixed: 'scale' },
  buildVisual: buildHighlandStormfeatherRocHatchlingVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
