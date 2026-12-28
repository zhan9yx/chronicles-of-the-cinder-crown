/**
 * @file src/content/packs/fauna/primordial_biome_titans_and_beasts/crt_emerald_antler_forest_warden.js
 * Emerald Antler Forest Warden (`crt_emerald_antler_forest_warden`).
 * Biome: `whispering_forest` (vs = 0.034m).
 *
 * Colossal ancient forest guardian stag-beast (`quadruped`, 7 bones, 14 drawCalls):
 * - Deep muscular mossy ironwood-bark torso (`timber`) wrapped with helical
 *   emerald moss vines and crowned by a thick silver-sage foliage mane cascading
 *   over the proud chest, neck base, and high withers (`foliage`).
 * - Noble ancient-stag head centered on `HC = -0.5` with sculpted ironwood
 *   muzzle, luminous symmetric jade eyes (`emissive_rune`), sweeping multi-tined
 *   living antlers tipped in burnished sun-gold (`brass`), and a radiant emerald
 *   forest-heart rune diamond cradled symmetrically inside the antler crown via
 *   twin golden root-bridges (`rawPruned === 0`).
 * - Lush fern-plume tail (`foliage`) sweeping behind sculpted haunches.
 * - Four powerful ungulate ironwood limbs (`timber`) ending in flared fetlocks
 *   and cloven stone-keratin hooves (`ashlar`) grounded flat at `y = 0..2`.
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

export const ASSET_ID = 'crt_emerald_antler_forest_warden';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'brass', 'ashlar', 'emissive_rune', 'eye_cornea', 'eyelid_skin']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cervidae_primordial_warden',
  archetype: 'ancient_forest_guardian_stag',
  intelligenceTier: 'Sapient',
  dignityTier: 'WhisperingForestApexWarden',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.92,
  moodTint: Object.freeze([0.28, 0.98, 0.68]),
});

// head pivot [0, 44, 22]; recessed Option-B lateral emerald eyes R x=4, L x=-5, y=58..59, z=32..33
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-5 * VS, 14 * VS, 10 * VS]),
      max: Object.freeze([-4 * VS, 16 * VS, 12 * VS]),
    }),
    center: Object.freeze([-4.5 * VS, 15 * VS, 11 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#3bf09c',
    eyelidHex: '#25382a',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([4 * VS, 14 * VS, 10 * VS]),
      max: Object.freeze([5 * VS, 16 * VS, 12 * VS]),
    }),
    center: Object.freeze([4.5 * VS, 15 * VS, 11 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#3bf09c',
    eyelidHex: '#25382a',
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
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'antler_gore',
  intelligenceTier: 'Sapient',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.08,
  sway: 0.03,
  lateral: 0.016,
  counter: 0.048,
  tailLag: 0.44,
  crestLag: 0.25,
  breathHz: 0.28,
  breath: 0.014,
  curiosity: 0.28,
  windup: 0.42,
  strike: 0.22,
  recovery: 0.44,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'emerald_warden_vernal_bloom',
    look: Object.freeze({ form: 'vernal_bloom', biome: BIOME_ID }),
    summaryZh: '翠春森卫古鹿：青苔铁木躯干、银绿叶髯披肩、金尖巨角与翡翠林心符核',
  }),
  Object.freeze({
    id: 'emerald_warden_autumn_elder',
    look: Object.freeze({ form: 'autumn_elder', biome: 'silverwoods' }),
    summaryZh: '金秋古林守卫：深胡桃古木身躯、霜金秋叶鬃毛、赤铜枝角与琥珀翠核',
  }),
]);

const P_VERNAL = Object.freeze({
  barkDark: paint('timber', 0x261f1a, { variance: 0.05, mortar: false, grainAxis: 'z' }),
  barkMain: paint('timber', 0x453629, { variance: 0.05, mortar: false, grainAxis: 'z' }),
  barkLit: paint('timber', 0x66513c, { variance: 0.05, mortar: false, grainAxis: 'z' }),
  barkMoss: paint('timber', 0x3b4d32, { variance: 0.05, mortar: false, grainAxis: 'z' }),
  maneSilver: paint('fur', 0xb8cbbd, { variance: 0.04 }),
  maneSage: paint('fur', 0x7aa086, { variance: 0.05 }),
  mossBright: paint('fur', 0x3d8254, { variance: 0.05 }),
  mossDeep: paint('fur', 0x1e4a31, { variance: 0.05 }),
  antlerBase: paint('timber', 0x57402d, { variance: 0.04, mortar: false }),
  antlerGold: paint('metal', 0xd6ae4a, { variance: 0.04 }),
  antlerTip: paint('metal', 0xf2d57c, { variance: 0.03 }),
  hoofDark: paint('ashlar', 0x232624, { variance: 0.04, mortar: false }),
  hoofRim: paint('ashlar', 0x4a5248, { variance: 0.04, mortar: false }),
  noseDark: 0x171b18,
  eyeIris: 0x38f29e,
  eyeCore: 0xd8ffed,
  pupilDark: 0x062116,
  runeCore: 0xc2ffdf,
  runeHalo: 0x24d982,
});

const P_AUTUMN = Object.freeze({
  ...P_VERNAL,
  barkDark: paint('timber', 0x241914, { variance: 0.05, mortar: false, grainAxis: 'z' }),
  barkMain: paint('timber', 0x4d3123, { variance: 0.05, mortar: false, grainAxis: 'z' }),
  barkLit: paint('timber', 0x754f38, { variance: 0.05, mortar: false, grainAxis: 'z' }),
  barkMoss: paint('timber', 0x5e4a2b, { variance: 0.05, mortar: false, grainAxis: 'z' }),
  maneSilver: paint('fur', 0xd9ccb2, { variance: 0.04 }),
  maneSage: paint('fur', 0xb88b4a, { variance: 0.05 }),
  mossBright: paint('fur', 0xb85e2a, { variance: 0.05 }),
  mossDeep: paint('fur', 0x6b321c, { variance: 0.05 }),
  antlerGold: paint('metal', 0xc98042, { variance: 0.04 }),
  antlerTip: paint('metal', 0xe8b572, { variance: 0.03 }),
  eyeIris: 0xffd24d,
  eyeCore: 0xfff6cf,
  pupilDark: 0x241605,
  runeCore: 0xfff0b3,
  runeHalo: 0x6ad968,
});

const WARDEN_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.2], ry: [-0.2, 0.2], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.68 }),
  tail: jointLimits('tail', false, { rx: [-0.34, 0.34], ry: [-0.4, 0.4], rz: [-0.18, 0.18], bend: 0.52 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.56, 0.56], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.56, 0.56], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.56, 0.56], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.56, 0.56], ry: [-0.08, 0.08], rz: [-0.1, 0.1] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.85, 0.0], ry: [-0.04, 0.04], rz: [-0.06, 0.06] }),
});

function buildWardenProfile() {
  // Regal towering stag profile: deep heroic chest & high withers sloping to lean powerful haunches.
  return anatomicalProfile([
    { z: -26, cy: 38.0, rx: 5.8, ryTop: 6.8, ryBot: 5.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -16, cy: 39.2, rx: 9.2, ryTop: 9.0, ryBot: 8.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -3, cy: 37.8, rx: 8.2, ryTop: 8.4, ryBot: 7.4, station: ANATOMY_STATIONS.tucked_flank },
    { z: 10, cy: 39.0, rx: 10.2, ryTop: 10.4, ryBot: 9.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 20, cy: 42.0, rx: 10.4, ryTop: 11.4, ryBot: 9.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 27, cy: 42.5, rx: 7.2, ryTop: 7.6, ryBot: 7.0, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function attachWardenMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const isMove = clip === 'walk' || clip === 'run' || clip === 'attack_charge';
    const spd = clip === 'run' || clip === 'attack_charge' ? 5.6 : 2.9;
    const breath = Math.sin(t * 1.75);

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
          r.x = clip === 'run' ? 0.06 : 0.025;
        } else if (clip === 'attack' || clip === 'special') {
          r.x = -0.14 * Math.sin(actionT * 4.8);
          p.y += VS * 0.6 * Math.sin(actionT * 4.8);
        } else if (clip === 'death') {
          const e = Math.min(1, Math.max(0, actionT / 1.0));
          r.z = 0.56 * e;
          p.y -= VS * 14 * e;
        } else {
          r.x = 0.012 * breath;
        }
      } else if (name === 'head') {
        if (clip === 'attack' || clip === 'attack_charge') {
          r.x = 0.28 * Math.sin(actionT * 5.0);
        } else if (clip === 'special') {
          r.x = -0.22 * Math.sin(actionT * 3.8);
          r.y = 0.16 * Math.sin(actionT * 2.4);
        } else {
          r.y = 0.12 * Math.sin(t * 0.95);
          r.x = -0.025 * breath;
        }
      } else if (name === 'tail') {
        r.x = 0.1 * Math.sin(t * 2.1);
        r.y = 0.2 * Math.sin(t * 1.7);
      } else if (name.startsWith('leg_')) {
        const isLower = name.endsWith('_lower');
        const isDiagA = name.startsWith('leg_FL') || name.startsWith('leg_BR');
        const phase = isDiagA ? 0 : Math.PI;
        if (isMove) {
          const swing = Math.sin(t * spd + phase);
          if (isLower) {
            r.x = -(clip === 'run' || clip === 'attack_charge' ? 0.52 : 0.30) * Math.max(0, -swing);
          } else {
            r.x = (clip === 'run' || clip === 'attack_charge' ? 0.42 : 0.24) * swing;
          }
        } else if (clip === 'attack') {
          if (name.startsWith('leg_F')) {
            r.x = isLower ? -0.30 * Math.max(0, Math.sin(actionT * 4.8)) : -0.24 * Math.sin(actionT * 4.8);
          }
        } else if (clip === 'sleep') {
          r.x = isLower ? -0.42 : (name.startsWith('leg_F') ? 0.28 : -0.24);
        }
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildEmeraldAntlerForestWardenVisual(ctx = {}) {
  const form = ctx.look?.form || 'vernal_bloom';
  const pal = form === 'autumn_elder' ? P_AUTUMN : P_VERNAL;
  const profile = buildWardenProfile();
  const HC = -0.5;

  return buildPrimordialRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: WARDEN_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachWardenMotion,
    sculpt(part) {
      // 1. Ironwood bark torso with helical moss bands & lush silver-sage foliage mane (2 draws: timber, foliage)
      part('torso', 'root', [0, 38, 0], [-18, 22, -30], [18, 58, 32], 'timber', ({ loft, ellipsoid, rod }) => {
        loft(
          profile,
          -25,
          26,
          (x, y, z, v) => {
            const angle = Math.atan2(y - 39, x);
            const vine = Math.sin(z * 0.28 + angle * 2.2);
            const isMossMantle = v > 0.42 || (v > 0.1 && vine > 0.62);
            if (isMossMantle) {
              const mossCol = v > 0.68 ? pal.mossBright(x, y, z) : pal.mossDeep(x, y, z);
              return { color: mossCol, mat: 'foliage' };
            }
            if (vine > 0.48 && v > -0.25) return { color: pal.barkMoss(x, y, z), mat: 'timber' };
            if (v < -0.45) return { color: pal.barkDark(x, y, z), mat: 'timber' };
            if (Math.sin(z * 0.52 + x * 0.3) > 0.45) return { color: pal.barkLit(x, y, z), mat: 'timber' };
            return { color: pal.barkMain(x, y, z), mat: 'timber' };
          },
          { capStart: true, capEnd: true },
        );

        // Sweeping silver-sage & emerald shoulder foliage mane cascading down the chest, nape and flanks!
        ellipsoid(0, 44.8, 21.8, 11.6, 9.5, 8.6, (x, y, z) => {
          const rib = Math.sin(Math.atan2(y - 44.8, x) * 7 + z * 0.4);
          return y < 38.5 || rib > 0.15 ? pal.maneSilver(x, y, z) : pal.maneSage(x, y, z);
        }, 'foliage');
        // High nape silver-sage collar closing the back-neck transition seamlessly from all 360 deg
        ellipsoid(0, 50.2, 21.2, 8.6, 5.2, 6.2, (x, y, z) => (
          y > 51.5 || Math.abs(x) < 4.5 ? pal.maneSilver(x, y, z) : pal.maneSage(x, y, z)
        ), 'foliage');
        for (const s of [-1, 1]) {
          // Layered leaf-mantle shoulder drapery sweeps framing forequarters
          rod(
            [
              [s * 4.2, 50.8, 17.5, 4.4],
              [s * 9.8, 46.0, 18.2, 4.0],
              [s * 11.6, 38.2, 16.0, 3.2],
              [s * 10.2, 31.8, 12.2, 2.3],
            ],
            (_x, y, _z, t) => (y < 36 || t < 0.35 ? pal.maneSilver : t < 0.72 ? pal.maneSage : pal.mossBright),
            'foliage',
          );
          // Secondary mid-back moss ridge fronds flowing backward
          rod(
            [
              [s * 5.0, 48.2, 7.0, 3.2],
              [s * 6.8, 46.0, -4.0, 2.8],
              [s * 5.2, 45.2, -16.0, 2.2],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.mossDeep : pal.mossBright),
            'foliage',
          );
        }
        // Regal chest beard cascade (`foliage`)
        rod(
          [
            [0, 39.0, 25.0, 5.4, 4.6, 4.4],
            [0, 32.5, 25.5, 4.2, 3.6, 3.4],
            [0, 27.5, 24.0, 2.6, 2.8, 2.6],
          ],
          (_x, _y, _z, t) => (t > 0.35 ? pal.maneSilver : pal.maneSage),
          'foliage',
        );
      });

      // 2. Proud ancient stag head centered on HC = -0.5 + towering golden-tipped antlers cradling emerald forest-heart rune
      part('head', 'torso', [0, 44, 22], [-34, 34, 10], [34, 98, 46], 'timber', ({ sweep, ellipsoid, rod, box, recessedEyePair }) => {
        // Tall noble arched ironwood neck sweeping cleanly out of the silver foliage mane
        sweep(
          [
            { x: HC, y: 42.5, z: 21.0, rx: 7.4, ry: 7.6 },
            { x: HC, y: 49.0, z: 24.0, rx: 6.2, ry: 6.4 },
            { x: HC, y: 55.0, z: 27.0, rx: 5.6, ry: 5.6 },
            { x: HC, y: 58.0, z: 29.2, rx: 5.6, ry: 5.0 },
          ],
          (x, y, z) => (
            z < 24.5 && y > 45 ? pal.barkMoss(x, y, z) : Math.abs(x - HC) < 2.2 ? pal.barkLit(x, y, z) : pal.barkMain(x, y, z)
          ),
          { capStart: true, capEnd: true },
        );

        // Sculpted elongated ancient stag skull & brow shield (z <= 34.5 so z = 34..37 eyes shine cleanly!)
        ellipsoid(HC, 58.2, 30.2, 6.2, 5.4, 5.6, (x, y, z) => (
          y >= 61.5 ? pal.barkMoss(x, y, z) : y <= 54.5 ? pal.barkDark(x, y, z) : pal.barkMain(x, y, z)
        ), 'timber');

        // Noble tapering muzzle + dark forest nose pad + chin bark crest
        rod(
          [
            [HC, 57.2, 32.0, 4.4, 3.8, 3.2],
            [HC, 56.0, 38.5, 3.2, 2.8, 2.6],
            [HC, 55.2, 42.4, 2.6, 2.2, 2.2],
          ],
          (_x, y, z) => (z >= 42 ? pal.noseDark : y < 55 ? pal.barkDark : pal.barkLit),
          'timber',
        );
        // Sculpted leaf-like ironwood ears swept back beside antler pedicles
        for (const s of [-1, 1]) {
          rod(
            [
              [HC + s * 4.8, 60.5, 27.6, 2.0, 2.1, 1.5],
              [HC + s * 9.2, 63.0, 25.2, 1.5, 1.8, 1.2],
              [HC + s * 12.2, 64.2, 23.8, 1.05, 1.2, 0.95],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.barkMoss : pal.barkMain),
            'timber',
          );
          // Subtle golden forehead circlet ridges above brows
          rod(
            [
              [HC + s * 1.4, 62.6, 33.4, 1.15],
              [HC + s * 4.2, 63.2, 31.2, 1.15],
            ],
            pal.antlerGold,
            'brass',
          );
        }

        // Towering sweeping multi-tined living antlers: dark ironwood beams with gleaming burnished gold-brass tips!
        for (const s of [-1, 1]) {
          // Primary soaring lyre-shaped antler main beam fanning wide to |x| = 29, peak y = 94!
          rod(
            [
              [HC + s * 4.0, 61.5, 28.4, 2.8],
              [HC + s * 10.5, 68.5, 26.8, 2.5],
              [HC + s * 19.5, 75.5, 24.5, 2.3],
              [HC + s * 26.2, 83.2, 23.0, 2.1],
              [HC + s * 28.0, 91.5, 22.8, 1.85],
            ],
            (_x, _y, _z, t) => (t > 0.72 ? pal.antlerTip : t > 0.52 ? pal.antlerGold : pal.antlerBase),
            'timber',
          );
          // Golden cap sheath on main beam tip
          rod(
            [
              [HC + s * 27.6, 89.2, 22.8, 1.9],
              [HC + s * 28.2, 94.8, 22.8, 1.65],
            ],
            (_x, _y, _z, t) => (t > 0.4 ? pal.antlerTip : pal.antlerGold),
            'brass',
          );

          // Tine 1: sweeping forward brow tine
          rod(
            [
              [HC + s * 9.8, 67.8, 27.0, 2.0],
              [HC + s * 13.5, 71.5, 32.8, 1.8],
              [HC + s * 13.8, 76.2, 36.2, 1.6],
            ],
            (_x, _y, _z, t) => (t > 0.45 ? pal.antlerTip : pal.antlerGold),
            'brass',
          );

          // Tine 2: proud outer mid tine (aligned cleanly within |x| <= 29 -> LOD1 0% drift)
          rod(
            [
              [HC + s * 18.2, 74.6, 24.8, 2.0],
              [HC + s * 23.6, 75.8, 29.0, 1.8],
              [HC + s * 26.8, 79.4, 31.2, 1.6],
            ],
            (_x, _y, _z, t) => (t > 0.45 ? pal.antlerTip : pal.antlerGold),
            'brass',
          );

          // Tine 3: soaring inner crown tine arching toward center cradle!
          rod(
            [
              [HC + s * 15.8, 72.5, 25.6, 2.1],
              [HC + s * 14.0, 81.2, 26.8, 1.9],
              [HC + s * 8.4, 87.2, 27.8, 1.75],
            ],
            (_x, _y, _z, t) => (t > 0.38 ? pal.antlerGold : pal.antlerBase),
            'brass',
          );

          // Tine 4: rear high royal tine
          rod(
            [
              [HC + s * 23.8, 80.6, 23.6, 1.95],
              [HC + s * 22.8, 87.0, 18.0, 1.75],
              [HC + s * 19.6, 92.2, 15.0, 1.6],
            ],
            (_x, _y, _z, t) => (t > 0.5 ? pal.antlerTip : pal.antlerGold),
            'brass',
          );

          // Tine 5: upper inward golden crescent cradle framing the forest-heart rune!
          rod(
            [
              [HC + s * 10.6, 70.0, 27.2, 1.9],
              [HC + s * 6.8, 74.8, 28.0, 1.75],
              [HC + s * 3.5, 78.2, 28.0, 1.65],
            ],
            pal.antlerGold,
            'brass',
          );
          // Upper closing cradle bridge joining the glowing emerald heart rune into 1 single 6-connected component
          rod(
            [
              [HC + s * 8.4, 87.2, 27.8, 1.75],
              [HC + s * 3.5, 84.4, 28.0, 1.65],
            ],
            pal.antlerTip,
            'brass',
          );
        }

        // Radiant emerald forest-heart rune diamond strictly symmetric around x = -0.5 with sculpted compact golden clasps!
        for (let dy = -6; dy <= 6; dy += 1) {
          const halfW = Math.max(2, Math.round(3.8 - Math.abs(dy) * 0.42));
          const halfZ = Math.max(1, Math.round(2.1 - Math.abs(dy) * 0.18));
          for (let ax = 0; ax < halfW; ax += 1) {
            const col = Math.abs(dy) <= 2 && ax <= 1 ? pal.runeCore : pal.runeHalo;
            box(-1 - ax, 81 + dy, 28 - halfZ, -1 - ax, 81 + dy, 28 + halfZ - 1, col, 'emissive_rune');
            box(ax, 81 + dy, 28 - halfZ, ax, 81 + dy, 28 + halfZ - 1, col, 'emissive_rune');
          }
        }
        // Sculpted compact lotus clasps locking heart rune firmly across LOD0 and LOD1
        box(-4, 77, 27, 3, 78, 29, pal.antlerGold, 'brass');
        box(-3, 76, 27, 2, 76, 29, pal.antlerTip, 'brass');
        box(-4, 84, 27, 3, 85, 29, pal.antlerTip, 'brass');
        box(-3, 86, 27, 2, 86, 29, pal.antlerGold, 'brass');

        // Recessed brow-guarded Option-B lateral jade stag eyes (R x=4, L x=-5, y=58..59, z=32..33)
        // Framed beneath dark mossy ironwood brow ridges so overhang == 0 vox and nocturnal blink is clean!
        recessedEyePair({
          xCorneaPos: 4,
          yEven: 58,
          zEven: 32,
          face: 'x',
          irisHex: pal.eyeIris,
          pupilHex: pal.pupilDark,
          glintHex: pal.eyeCore,
          eyelidHex: 0x25382a,
          browHex: pal.barkMoss,
          browMat: 'timber',
          mat: 'eye_cornea',
        });
      });

      // 3. Lush gracefully arched emerald-silver fern-plume tail (1 draw: foliage)
      part('tail', 'torso', [0, 41, -24], [-8, 24, -44], [8, 50, -20], 'foliage', ({ rod }) => {
        rod(
          [
            [0, 41.2, -24.5, 3.8],
            [0, 38.8, -30.5, 4.4, 3.6, 3.4],
            [0, 33.4, -36.2, 3.8, 3.2, 3.0],
            [0, 28.0, -40.4, 2.4, 2.4, 2.2],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? pal.maneSilver : t > 0.3 ? pal.mossBright : pal.mossDeep),
          'foliage',
        );
        for (const s of [-1, 1]) {
          rod(
            [
              [0, 37.8, -30.2, 2.0],
              [s * 4.4, 34.0, -35.2, 1.8],
              [s * 5.6, 29.8, -38.8, 1.4],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.maneSage : pal.mossBright),
            'foliage',
          );
        }
      });

      // 4-11. True 2-segment articulated ironwood stag legs (`upper -> lower`) socketed deep INSIDE torso!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 16], [false, -16]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 6.0;
          const pivotX = s * 6;
          const pivotY = front ? 38 : 37;
          const kneeY = front ? 19 : 20;
          const kneeZ = zBase + (front ? 0.6 : -3.4);
          const xLo = Math.floor(xHip - 5);
          const xHi = Math.ceil(xHip + 5);

          part(`leg_${tag}_upper`, 'torso', [pivotX, pivotY, zBase], [xLo, kneeY - 3, zBase - 9], [xHi, pivotY + 5, zBase + 8], 'timber', ({ limb, ellipsoid }) => {
            ellipsoid(xHip, pivotY, zBase, 3.6, 3.8, 4.2, (x, y, z) => pal.barkMoss(x, y, z), 'timber');
            limb(
              [
                { x: xHip, y: pivotY + 1, z: zBase, rxLat: 3.6, rxMed: 3.3, rFront: 4.4, rBack: 4.8 },
                { x: xHip, y: 28, z: zBase + (front ? 0.8 : -2.8), rxLat: 3.0, rxMed: 2.7, rFront: 3.4, rBack: 3.8 },
                { x: xHip, y: kneeY, z: kneeZ, rxLat: 2.5, rxMed: 2.3, rFront: 2.7, rBack: 3.0 },
              ],
              (x, y, z) => ({
                color: y >= 32 ? pal.barkMoss(x, y, z) : pal.barkMain(x, y, z),
                mat: 'timber',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pivotX, kneeY, Math.round(kneeZ)], [xLo, 0, zBase - 9], [xHi, kneeY + 4, zBase + 9], 'timber', ({ limb, ellipsoid, box }) => {
            limb(
              [
                { x: xHip, y: kneeY + 2, z: kneeZ, rxLat: 2.5, rxMed: 2.3, rFront: 2.7, rBack: 2.9 },
                { x: xHip, y: 12, z: zBase + (front ? 0.5 : -2.2), rxLat: 2.4, rxMed: 2.2, rFront: 2.6, rBack: 2.8 },
                { x: xHip, y: 5.5, z: zBase + (front ? 0.6 : -0.6), rxLat: 2.6, rxMed: 2.4, rFront: 2.8, rBack: 3.0 },
              ],
              (x, y, z) => ({
                color: y >= 16 ? pal.barkMain(x, y, z) : lerpHex(0x261f1a, 0x66513c, y / 16),
                mat: 'timber',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            ellipsoid(xHip, 4.4, zBase + 0.6, 3.2, 1.9, 3.4, pal.barkMoss, 'timber');
            box(xHip - 3, 0, zBase - 2, xHip + 3, 2, zBase + 4, (x, y, z) => (
              y === 2 || z >= zBase + 3 ? pal.hoofRim(x, y, z) : pal.hoofDark(x, y, z)
            ), 'ashlar');
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildPrimordialEntry({
  id: ASSET_ID,
  name: '翠角森卫古鹿',
  nameEn: 'Emerald Antler Forest Warden',
  lore: '栖行于低语之森深处的古老林灵巨兽。苍翠苔藓缠绕着铁木般的雄壮躯干，银绿叶髯随风垂落双肩，双枝金尖活木巨角之间托举着一枚常年辉映的翡翠林心符核。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'silverwoods', 'eastmere_woods'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'colossal_biome_warden',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.02, y: 0, z: -1.479 }),
    max: Object.freeze({ x: 1.02, y: 3.298, z: 1.479 }),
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
      tag: 'emerald_antler_warden_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.02, y: 0, z: -1.479 }),
        max: Object.freeze({ x: 1.02, y: 3.298, z: 1.479 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 18,
  tags: ['fauna', 'monster', 'mini_boss', 'primordial', 'forest', 'stag', 'quadruped', BIOME_ID],
  discoveryMeta: Object.freeze({
    schemaVersion: 1,
    rarityTier: 4,
    provenanceEligible: true,
    familyId: 'fam_primordial_forest_warden',
    variantId: 'emerald_warden_vernal_bloom',
    biomeTags: Object.freeze(['whispering_forest', 'silverwoods']),
    climateTags: Object.freeze(['temperate', 'mossy_oldgrowth']),
    cultureTags: Object.freeze(['concord_emerald_bough']),
    sourceEventTags: Object.freeze(['overworld_apex_encounter']),
  }),
  combatStats: {
    level: 14,
    maxHp: 620,
    ac: 18,
    speed: 14.0,
    abilities: { STR: 22, DEX: 14, CON: 20, INT: 14, WIS: 22, CHA: 18 },
    actions: ['antler_gore', 'forest_heart_pulse', 'root_stomp'],
    xpReward: 4200,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.92, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'tail', parentBoneId: 'tail', position: Object.freeze({ x: 0, y: 0.08, z: -0.45 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#171b18', eyelidHex: '#3b4d32' },
    mouth: { bone: 'head', lipHex: '#453629', backingHex: '#171b18' },
    overlays: { eyeGlow01: 0.92, eyeGlowHex: '#38f29e' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'timber', secondary: 'foliage', fixed: 'brass' },
  buildVisual: buildEmeraldAntlerForestWardenVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
