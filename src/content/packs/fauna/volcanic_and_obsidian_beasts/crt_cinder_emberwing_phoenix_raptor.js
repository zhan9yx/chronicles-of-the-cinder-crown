/**
 * @file src/content/packs/fauna/volcanic_and_obsidian_beasts/crt_cinder_emberwing_phoenix_raptor.js
 * Cinder Emberwing Phoenix Raptor (`crt_cinder_emberwing_phoenix_raptor`).
 * Biome: `cinder_charred_thicket` | Polity: `cinder_abyss_cult` (`vs = 0.03m`).
 *
 * Regal fiery volcanic raptor-bird (`winged_drake`, 7 mesh bones, 12 drawCalls):
 * - Charcoal-and-crimson layered plumage across proud pitched barrel breast (`feather`),
 *   topped by fierce falcon skull with sweeping triple flame-crest plumes (`feather` +
 *   `emissive_rune`), curved blackened obsidian hooked beak (`glaze`), and symmetric
 *   even-aligned blazing ember-gold eyes.
 * - Dramatic cambered outstretched wings with charcoal coverts, rich crimson secondary
 *   bars, and 7 thick radiating primary finger feathers tipped in blazing ember-gold
 *   (`emissive_rune`, 2-3 vox thick for crisp LOD1 survival).
 * - Broad fanned tail erupting into 3 sweeping fiery streamers (`feather` + `emissive_rune`)
 *   and sturdy blackened-scale legs with hooked talons grounded at y = 0..2 (`scale`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  SYM_CX,
  VOXEL_SIZE_METERS,
  buildVolcanicBeastEntry,
  buildVolcanicBeastRig,
} from './volcanicBeastsRigKit.js';

export const ASSET_ID = 'crt_cinder_emberwing_phoenix_raptor';
export const BIOME_ID = 'cinder_charred_thicket';
export const POLITY_ID = 'cinder_abyss_cult';
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['feather', 'glaze', 'emissive_rune', 'scale', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_phoenix_raptor',
  archetype: 'avian_raptor',
  intelligenceTier: 'Cunning',
  dignityTier: 'VolcanicSkySovereign',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.9,
  moodTint: Object.freeze([1.0, 0.72, 0.14]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.18, 0.18, 0.12]),
      max: Object.freeze([-0.12, 0.24, 0.18]),
    }),
    center: Object.freeze([-0.15, 0.21, 0.15]),
    facing: Object.freeze([-0.68, 0, 0.73]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffba26',
    eyelidHex: '#1c1518',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.18, 0.12]),
      max: Object.freeze([0.18, 0.24, 0.18]),
    }),
    center: Object.freeze([0.15, 0.21, 0.15]),
    facing: Object.freeze([0.68, 0, 0.73]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffba26',
    eyelidHex: '#1c1518',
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
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'perch',
  strideHz: 1.7,
  sway: 0.038,
  lateral: 0.015,
  counter: 0.048,
  tailLag: 0.86,
  wingLag: 0.62,
  crestLag: 0.28,
  breathHz: 0.44,
  breath: 0.01,
  curiosity: 0.28,
  windup: 0.36,
  strike: 0.15,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'emberwing_crimson_gold',
    look: Object.freeze({ form: 'crimson_gold', biome: BIOME_ID }),
    summaryZh: '烬翼赤金凤隼：炭黑与深绯层羽、炽金飞羽锋尖、黑曜钩喙与流焰长尾',
  }),
  Object.freeze({
    id: 'emberwing_ash_vermilion',
    look: Object.freeze({ form: 'ash_vermilion', biome: 'caldera_rim' }),
    summaryZh: '灰羽朱曜凤隼：焦灰玄羽、朱红翼带、炽白日炎尾羽与乌铁利爪',
  }),
]);

const P_CRIMSON = Object.freeze({
  charcoalAbyss: paint('feather', 0x17141a, { variance: 0.04 }),
  charcoalMid: paint('feather', 0x2b242c, { variance: 0.05 }),
  charcoalLit: paint('feather', 0x453942, { variance: 0.05 }),
  crimsonDeep: paint('feather', 0x6e1818, { variance: 0.05 }),
  crimsonMid: paint('feather', 0xa8251e, { variance: 0.05 }),
  crimsonBright: paint('feather', 0xd64822, { variance: 0.04 }),
  breastAmber: paint('feather', 0xeb8423, { variance: 0.04 }),
  breastGold: paint('feather', 0xf2ba38, { variance: 0.03 }),
  beakObsidian: paint('glaze', 0x17151f, { variance: 0.04 }),
  beakEdge: paint('glaze', 0x3b3447, { variance: 0.04 }),
  cereCrimson: paint('glaze', 0x8f2419, { variance: 0.04 }),
  legBlack: paint('scale', 0x1f1c24, { variance: 0.04 }),
  legAsh: paint('scale', 0x3b343d, { variance: 0.04 }),
  clawDark: 0x0f0e14,
  emberDeep: 0xd64113,
  emberMid: 0xff8317,
  emberGold: 0xffc636,
  emberCore: 0xfff5ab,
  eyeIris: 0xffc224,
  eyeGlint: 0xffffc2,
});

const P_VERMILION = Object.freeze({
  ...P_CRIMSON,
  charcoalAbyss: paint('feather', 0x1c1c24, { variance: 0.04 }),
  charcoalMid: paint('feather', 0x383842, { variance: 0.05 }),
  crimsonDeep: paint('feather', 0x852514, { variance: 0.05 }),
  crimsonMid: paint('feather', 0xc93f1a, { variance: 0.05 }),
  crimsonBright: paint('feather', 0xf06526, { variance: 0.04 }),
  emberGold: 0xffe066,
  emberCore: 0xfffbe0,
});

const RAPTOR_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.28], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.52], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.85 }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.44], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.64 }),
  wing_L: jointLimits('wing', false, { rx: [-0.6, 0.6], ry: [-0.45, 0.45], rz: [-0.92, 0.72], bend: 0.96 }),
  wing_R: jointLimits('wing', false, { rx: [-0.6, 0.6], ry: [-0.45, 0.45], rz: [-0.72, 0.92], bend: 0.96 }),
  leg_L: jointLimits('limb', false, { rx: [-0.75, 0.75], ry: [-0.3, 0.3], rz: [-0.25, 0.25], bend: 0.85 }),
  leg_R: jointLimits('limb', false, { rx: [-0.75, 0.75], ry: [-0.3, 0.3], rz: [-0.25, 0.25], bend: 0.85 }),
});

function drawEmberWing(point, s, pal) {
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
      const isCrimsonBar = dz >= 5 && dz <= 10;
      const isTrail = dz >= chord - 3.5;
      const x = Math.round(SYM_CX + s * u);
      const col = isTrail
        ? pal.crimsonDeep(x, y, z)
        : isCrimsonBar
          ? (dz <= 7 ? pal.crimsonBright(x, y, z) : pal.crimsonMid(x, y, z))
          : dz <= 4
            ? pal.charcoalLit(x, y, z)
            : pal.charcoalMid(x, y, z);
      point(x, y, z, col, 'feather');
      point(x, y - 1, z, col, 'feather');
      point(x, y - 2, z, isCrimsonBar ? pal.crimsonMid(x, y - 2, z) : pal.charcoalAbyss(x, y - 2, z), 'feather');
      if (dz <= 4 || ut < 0.5) point(x, y + 1, z, dz <= 3 ? pal.charcoalLit(x, y + 1, z) : pal.charcoalMid(x, y + 1, z), 'feather');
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
      const x = Math.round(SYM_CX + s * u);
      const isCrimson = dz >= 4 && dz <= 9;
      const isTipGlow = dz >= chord - 3.6;
      const mat = isTipGlow ? 'emissive_rune' : 'feather';
      const col = isTipGlow
        ? (dz >= chord - 1.5 ? pal.emberGold : pal.emberMid)
        : isCrimson
          ? (dz <= 6 ? pal.crimsonBright(x, y, z) : pal.crimsonMid(x, y, z))
          : dz <= 3
            ? pal.charcoalLit(x, y, z)
            : pal.charcoalAbyss(x, y, z);
      point(x, y, z, col, mat);
      point(x, y - 1, z, col, mat);
      if (dz <= 5) point(x, y + 1, z, pal.charcoalLit(x, y + 1, z), 'feather');
    }
  }

  // 7 bold radiating phoenix wing primaries tipped in BLAZING EMBER-GOLD (`emissive_rune`, 2-3 vox thick!)
  const primaries = [
    [40, 0.72, 52, 65, -6],
    [39, 0.78, 53, 60, -11],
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
      const cx = Math.round(SYM_CX + s * (u0 + (u1 - u0) * t));
      const cy = Math.round(y0 + (y1 - y0) * t);
      const cz = Math.round(z0 + (z1 - z0) * t);
      const mat = t >= 0.45 ? 'emissive_rune' : 'feather';
      const col = t >= 0.78
        ? pal.emberCore
        : t >= 0.58
          ? pal.emberGold
          : t >= 0.45
            ? pal.emberMid
            : t >= 0.24
              ? pal.crimsonBright(cx, cy, cz)
              : pal.charcoalAbyss(cx, cy, cz);
      const stamp = (px, py, pz) => {
        point(px, py, pz, col, mat);
        point(px, py - 1, pz, col, mat);
        point(px, py, pz + (pz >= 0 ? -1 : 1), col, mat);
        point(px + (s < 0 ? 1 : -1), py, pz, col, mat);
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

function attachPhoenixMotion(handle) {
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
          r.z = name === 'wing_L' ? 0.56 + 0.14 * groom : -0.18 - 0.04 * breath;
          r.x = name === 'wing_L' ? 0.12 : 0;
        } else {
          const wave = isFlap ? Math.sin(t * 7.0) * 0.48 : isFlight ? Math.sin(t * 2.1) * 0.1 : Math.sin(t * 1.5) * 0.06;
          const spread = clip === 'sleep' ? -0.35 : isFlight ? 0.16 : 0.02;
          r.z = -side * (spread + wave);
          r.x = isFlap ? 0.12 * Math.cos(t * 7.0) : 0;
        }
      } else if (name === 'tail') {
        r.x = isFlight ? -0.14 : 0.08 * Math.sin(t * 2.2);
        r.y = 0.14 * Math.sin(t * 2.5);
      } else if (name === 'head') {
        if (clip === 'preen') {
          r.y = -0.54 + 0.10 * Math.sin(t * 3.1);
          r.x = 0.36 + 0.12 * Math.sin(t * 7.6);
          r.z = -0.14;
        } else if (clip === 'fly_glide') r.x = -0.16;
        else if (clip === 'attack' || clip === 'special') r.x = 0.2 * Math.sin(actionT * 5.2);
        else { r.y = 0.16 * Math.sin(t * 1.4); r.x = -0.04 * breath; }
      } else if (name === 'torso') {
        if (isFlap) { p.y += VS * 2.2 * Math.sin(t * 7.0 - 0.6); r.x = -0.12; }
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

export function buildCinderEmberwingPhoenixRaptorVisual(ctx = {}) {
  const form = ctx.look?.form || 'crimson_gold';
  const pal = form === 'ash_vermilion' ? P_VERMILION : P_CRIMSON;

  return buildVolcanicBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'winged_drake',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: RAPTOR_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachPhoenixMotion,
    sculpt(part) {
      // 1. Torso: muscular charcoal-and-crimson layered plumage + ember-gold chest keel (`feather`, 1 draw!)
      part('torso', 'root', [0, 26, 0], [-14, 14, -22], [13, 48, 18], 'feather', ({ symEllipsoid }) => {
        symEllipsoid(0, 28, -2, 10.6, 11.2, 14.5, (x, y, z) => {
          if (z >= 2 && y <= 35) {
            const band = Math.floor((y + Math.abs(x - SYM_CX) * 0.3) / 2.5) % 2;
            if (Math.abs(x - SYM_CX) <= 4.5 && y >= 25) return band ? pal.breastGold(x, y, z) : pal.breastAmber(x, y, z);
            return band ? pal.crimsonBright(x, y, z) : pal.crimsonMid(x, y, z);
          }
          if (y >= 33) return Math.floor(z / 3.5) % 2 === 0 ? pal.charcoalLit(x, y, z) : pal.charcoalMid(x, y, z);
          return Math.abs(x - SYM_CX) >= 7.5 ? pal.crimsonDeep(x, y, z) : pal.charcoalAbyss(x, y, z);
        }, 'feather');
        // Broad proud layered keel chest (tapered V-shield ember heart framed by crimson feathers)
        symEllipsoid(0, 32, 8.5, 8.4, 8.6, 6.8, (x, y, z) => {
          const dx = Math.abs(x - SYM_CX);
          const inV = dx <= 1.2 + Math.max(0, y - 27) * 0.35 && y >= 27 && y <= 37;
          if (inV) return Math.floor(y / 2) % 2 === 0 ? pal.breastGold(x, y, z) : pal.breastAmber(x, y, z);
          return Math.floor(y / 2.5) % 2 === 0 ? pal.crimsonBright(x, y, z) : pal.crimsonDeep(x, y, z);
        }, 'feather');
        // Sturdy ruffed charcoal & crimson neck collar
        symEllipsoid(0, 39, 7.0, 6.8, 5.4, 6.4, (x, y, z) => (
          z >= 9 ? pal.crimsonMid(x, y, z) : pal.charcoalMid(x, y, z)
        ), 'feather');
      });

      // 2. Fierce raptor head + triple blazing flame crest + hooked blackened obsidian beak + symmetric eyes
      part('head', 'torso', [0, 39, 7], [-10, 35, -10], [9, 62, 26], 'feather', ({ symEllipsoid, sweep, rod, symEyes }) => {
        symEllipsoid(0, 42.5, 8.5, 5.8, 5.6, 5.8, pal.charcoalMid, 'feather');
        symEllipsoid(0, 47.0, 10.5, 6.2, 5.6, 6.8, (x, y, z) => (
          y >= 50 ? pal.charcoalAbyss(x, y, z) : z >= 12 ? pal.crimsonMid(x, y, z) : pal.charcoalMid(x, y, z)
        ), 'feather');
        // Crimson cheek hackles
        for (const s of [-1, 1]) {
          symEllipsoid(s * 5.2, 44.5, 9.5, 2.2, 3.0, 3.4, pal.crimsonBright, 'feather');
        }

        // Triple dramatic swept-back volcanic flame-crest plumes tipped in ember-gold (`feather` -> `emissive_rune`)
        rod(
          [[SYM_CX, 50.5, 11.2, 2.2], [SYM_CX, 54.0, 5.2, 2.0], [SYM_CX, 57.2, -1.8, 1.8], [SYM_CX, 57.5, -7.8, 1.45]],
          (_x, _y, _z, t) => (t >= 0.48 ? { color: t >= 0.78 ? pal.emberCore : pal.emberGold, mat: 'emissive_rune' } : t >= 0.25 ? pal.crimsonBright : pal.crimsonDeep),
          'feather',
        );
        for (const s of [-1, 1]) {
          rod(
            [[SYM_CX + s * 3.0, 49.8, 9.8, 1.85], [SYM_CX + s * 5.8, 53.5, 2.8, 1.65], [SYM_CX + s * 7.2, 54.5, -4.5, 1.35]],
            (_x, _y, _z, t) => (t >= 0.5 ? { color: t >= 0.8 ? pal.emberGold : pal.emberMid, mat: 'emissive_rune' } : pal.charcoalAbyss),
            'feather',
          );
        }

        // Symmetric even-aligned blazing ember-gold eyes (x in {-6,-5} and {4,5}, y in {46,47}, z in {12,13})
        symEyes(4, 46, 12, pal.eyeIris, pal.eyeGlint, 'eye_luminous', 1);

        // Sharp curved blackened obsidian hooked raptor beak with crimson cere (`glaze`)
        sweep(
          [
            { x: SYM_CX, y: 47.0, z: 14.5, rx: 3.1, ry: 3.0 },
            { x: SYM_CX, y: 46.2, z: 18.5, rx: 2.3, ry: 2.5 },
            { x: SYM_CX, y: 44.0, z: 21.8, rx: 1.6, ry: 1.9 },
            { x: SYM_CX, y: 40.6, z: 22.2, rx: 1.25, ry: 1.4 },
          ],
          (_x, y, z) => ({
            color: z <= 16 ? pal.cereCrimson(0, y, z) : y <= 43 || z >= 21 ? pal.beakEdge(0, y, z) : pal.beakObsidian(0, y, z),
            mat: 'glaze',
          }),
          { capStart: true, capEnd: true },
        );
      });

      // 3-4. Wide dramatic outstretched emberwing wings (`feather` + `emissive_rune`, 2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const xLo = s < 0 ? -56 : 2;
        const xHi = s < 0 ? -3 : 55;
        part(`wing_${side}`, 'torso', [s < 0 ? -9 : 8, 34, 6], [xLo, 26, -28], [xHi, 68, 12], 'feather', ({ point }) => {
          drawEmberWing(point, s, pal);
        });
      }

      // 5. Broad fanned tail + 3 sweeping curved fiery ember-gold tail plume streamers (`feather` + `emissive_rune`)
      part('tail', 'torso', [0, 26, -13], [-18, 12, -56], [17, 34, -10], 'feather', ({ symEllipsoid, rod }) => {
        symEllipsoid(0, 25, -18, 6.2, 3.8, 7.6, pal.charcoalAbyss, 'feather');
        for (const s of [-1, -0.5, 0, 0.5, 1]) {
          rod(
            [
              [SYM_CX + s * 4.2, 25.0, -16.0, 2.2],
              [SYM_CX + s * 8.4, 22.5, -26.5, 2.1],
              [SYM_CX + s * 10.6, 20.0, -34.0, 1.85],
            ],
            (_x, _y, _z, t) => (t >= 0.65 ? { color: t >= 0.85 ? pal.emberGold : pal.emberMid, mat: 'emissive_rune' } : t >= 0.35 ? pal.crimsonMid : pal.charcoalAbyss),
            'feather',
          );
        }
        // Central regal phoenix ribbon streamer with flared diamond ember-gold tip
        rod(
          [
            [SYM_CX, 22.8, -24.0, 2.0],
            [SYM_CX, 19.8, -37.0, 1.8],
            [SYM_CX, 18.8, -46.5, 2.0],
            [SYM_CX, 19.5, -52.5, 1.5],
          ],
          (_x, _y, _z, t) => (t >= 0.72 ? { color: pal.emberCore, mat: 'emissive_rune' } : t >= 0.42 ? { color: pal.emberGold, mat: 'emissive_rune' } : { color: pal.emberDeep, mat: 'emissive_rune' }),
          'emissive_rune',
        );
        // Sweeping outer curved fiery plume ribbons flaring gracefully outward
        for (const s of [-1, 1]) {
          rod(
            [
              [SYM_CX + s * 4.5, 22.5, -24.0, 1.9],
              [SYM_CX + s * 10.5, 19.2, -35.0, 1.8],
              [SYM_CX + s * 15.0, 16.5, -43.5, 1.55],
            ],
            (_x, _y, _z, t) => (t >= 0.72 ? { color: pal.emberCore, mat: 'emissive_rune' } : t >= 0.35 ? { color: pal.emberGold, mat: 'emissive_rune' } : { color: pal.emberDeep, mat: 'emissive_rune' }),
            'emissive_rune',
          );
        }
      });

      // 6-7. Blackened-scale raptor legs & splayed hooked talons (`scale`, y = 0..2 grounded!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const cx = SYM_CX + s * 5.5;
        const xPivot = s < 0 ? -6 : 5;
        const xLo = s < 0 ? -14 : 0;
        const xHi = s < 0 ? -1 : 13;
        part(`leg_${side}`, 'torso', [xPivot, 20, -1], [xLo, 0, -10], [xHi, 26, 12], 'scale', ({ rod, point }) => {
          rod(
            [
              [cx, 23.0, -0.5, 5.0],
              [cx, 15.5, -2.5, 3.8],
              [cx, 10.5, -1.5, 2.4],
              [cx, 3.5, 0.0, 2.3],
            ],
            (x, y, z) => (y >= 13 ? pal.legBlack(x, y, z) : pal.legAsh(x, y, z)),
            'scale',
          );
          const rx = Math.round(cx);
          // Solid inner hub + 4 bold splayed hooked talons (2x2 thick at y = 0..1)
          for (let y = 0; y <= 2; y += 1) {
            for (let dx = -2; dx <= 2; dx += 1) {
              for (let dz = -2; dz <= 2; dz += 1) {
                if (dx * dx + dz * dz <= 5) point(rx + dx, y, dz, pal.legBlack, 'scale');
              }
            }
          }
          const toes = [[0, 7.5], [-4.5, 5.5], [4.5, 5.5], [0, -5.5]];
          for (const [ex, ez] of toes) {
            for (let i = 1; i <= 10; i += 1) {
              const t = i / 10;
              const tx = Math.round(rx + ex * t);
              const tz = Math.round(ez * t);
              const col = t > 0.55 ? pal.clawDark : pal.legAsh;
              const stepX = ex < 0 ? 1 : -1;
              point(tx, 0, tz, col, 'scale');
              point(tx, 1, tz, col, 'scale');
              point(tx + stepX, 0, tz, col, 'scale');
              point(tx + stepX, 1, tz, col, 'scale');
            }
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildVolcanicBeastEntry({
  id: ASSET_ID,
  name: '烬翼凤隼',
  nameEn: 'Cinder Emberwing Phoenix Raptor',
  lore: '盘旋于焦烬枯林热气流之上的烈焰猛禽，炭黑与深绯层羽翼展逾三米，七枚炽金主飞羽锋尖与流焰长尾拖曳如燃星，黑曜钩喙与乌鳞利爪凌厉无匹。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'volcanic_cinder_badlands', 'caldera_rim'],
  tier: 4,
  rigCategory: 'winged_drake',
  sizeTier: 'large_volcanic_raptor',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.605, y: 0, z: -1.155 }),
    max: Object.freeze({ x: 1.605, y: 1.98, z: 1.155 }),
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
      tag: 'emberwing_raptor_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.84, y: 0, z: -1.11 }),
        max: Object.freeze({ x: 0.84, y: 1.92, z: 1.11 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'creature', 'monster', 'volcanic', 'phoenix', 'raptor', 'winged', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 11,
    maxHp: 225,
    ac: 18,
    speed: 20.0,
    abilities: { STR: 18, DEX: 22, CON: 17, INT: 9, WIS: 16, CHA: 16 },
    actions: ['emberwing_dive', 'cinder_plume_gale', 'obsidian_talon_rend'],
    xpReward: 2750,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.3, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_l', parentBoneId: 'wing_L', position: Object.freeze({ x: -0.96, y: 0.34, z: -0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'wing_r', parentBoneId: 'wing_R', position: Object.freeze({ x: 0.96, y: 0.34, z: -0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#17141a', eyelidHex: '#2b242c' },
    mouth: { bone: 'head', lipHex: '#3b3447', backingHex: '#17151f' },
    overlays: { eyeGlow01: 0.9, eyeGlowHex: '#ffc224' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 22, primary: 'feather', secondary: 'emissive_rune', fixed: 'glaze' },
  buildVisual: buildCinderEmberwingPhoenixRaptorVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
