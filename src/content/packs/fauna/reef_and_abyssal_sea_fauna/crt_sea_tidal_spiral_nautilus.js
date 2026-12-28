/**
 * @file src/content/packs/fauna/reef_and_abyssal_sea_fauna/crt_sea_tidal_spiral_nautilus.js
 * Tidal Spiral Nautilus-Crab (`crt_sea_tidal_spiral_nautilus`).
 * Biome: `coastal_saltmarsh_harbor` (vs = 0.028m).
 *
 * Ornate amber-and-ivory chambered spiral nautilus crustacean-crawler
 * (`arachnid` rig / `crustacean_arachnid` motionProfile, 9 solid bones + root,
 * 13 drawCalls):
 * - Armored amber-rust cephalothorax collar (`torso`: `scale`) emerging from
 *   the spiral shell aperture.
 * - Towering banded amber-and-ivory chambered logarithmic spiral nautilus
 *   shell (`shell`: `glaze`, `ashlar`, `emissive_rune`) decorated with carved
 *   septa tiger-stripes, subtle chalk reef barnacles (`ashlar`), and glowing
 *   pearl-cyan shell rim pips (`emissive_rune`).
 * - Hooded cephalopod face (`head`: `scale`, `glaze`, `emissive_rune`) with
 *   sculpted brow hood, waving anterior cirrus tentacles, ivory parrot beak,
 *   and bright hooded cephalopod eyes (`emissive_rune`).
 * - Six individually articulated armored reef-crawler legs
 *   (`leg_FL/FR/ML/MR/BL/BR`: `scale`) grounded flat 3 vox thick at y = 0..2
 *   (`minY === 0` at LOD0 & LOD1).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildSeaFaunaCreatureEntry,
  buildSeaFaunaCreatureRig,
} from './seaFaunaRigKit.js';

export const ASSET_ID = 'crt_sea_tidal_spiral_nautilus';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['glaze', 'scale', 'emissive_rune', 'ashlar', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'nautiloid_crustacean',
  archetype: 'arachnid',
  intelligenceTier: 'Instinct',
  dignityTier: 'CoastalReefCrawler',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Horizontal',
  nocturnalDilate: true,
  nightGlow: 0.76,
  moodTint: Object.freeze([0.62, 0.96, 1.0]),
});

// Relative to `head` pivot [0, 13, 9]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.224, 0.028, 0.168]),
      max: Object.freeze([-0.112, 0.084, 0.280]),
    }),
    center: Object.freeze([-0.168, 0.056, 0.224]),
    facing: Object.freeze([-0.42, 0.04, 0.90]),
    voxelSize: VS,
    pupilShape: 'Horizontal',
    irisHex: '#ffe9a3',
    eyelidHex: '#6b341b',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.112, 0.028, 0.168]),
      max: Object.freeze([0.224, 0.084, 0.280]),
    }),
    center: Object.freeze([0.168, 0.056, 0.224]),
    facing: Object.freeze([0.42, 0.04, 0.90]),
    voxelSize: VS,
    pupilShape: 'Horizontal',
    irisHex: '#ffe9a3',
    eyelidHex: '#6b341b',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.55,
  sway: 0.04,
  lateral: 0.036,
  counter: 0.052,
  breathHz: 0.46,
  breath: 0.012,
  curiosity: 0.28,
  windup: 0.30,
  strike: 0.15,
  recovery: 0.36,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'nautilus_amber_ivory',
    look: Object.freeze({ form: 'amber_ivory', biome: BIOME_ID }),
    summaryZh: '琥珀象牙螺蟹：金琥珀象牙虎纹腔壳、珍珠青壳缘光珠、六足赭甲与兜帽明瞳',
  }),
  Object.freeze({
    id: 'nautilus_coral_pearl',
    look: Object.freeze({ form: 'coral_pearl', biome: BIOME_ID }),
    summaryZh: '绯珠旋贝螺蟹：赤橙珍珠条纹螺旋壳、碧青光珠、深绯甲足与金芒兜眼',
  }),
]);

const P_AMBER = Object.freeze({
  shellIvory: paint('glaze', 0xf2e7cf, { variance: 0.03 }),
  shellCream: paint('glaze', 0xdfd0ae, { variance: 0.04 }),
  shellAmber: paint('glaze', 0xc97b28, { variance: 0.05 }),
  shellRust: paint('glaze', 0x8f4118, { variance: 0.05 }),
  shellDeep: paint('glaze', 0x5c2612, { variance: 0.05 }),
  beakIvory: paint('glaze', 0xede2cb, { variance: 0.03 }),
  chitinDeep: paint('scale', 0x4d2013, { variance: 0.05 }),
  chitinMid: paint('scale', 0x8c3f20, { variance: 0.06 }),
  chitinLit: paint('scale', 0xc46b37, { variance: 0.05 }),
  chitinUnder: paint('scale', 0xd6b084, { variance: 0.04 }),
  clawTip: paint('scale', 0xe0d2b8, { variance: 0.03 }),
  barnacle: paint('ashlar', 0xd6d0c4, { courseH: 2, blockW: 4, plane: 'xz', variance: 0.05 }),
  barnacleBase: paint('ashlar', 0x9c968a, { courseH: 2, blockW: 4, plane: 'xz', variance: 0.05 }),
  pearlCyan: 0x5cf7eb,
  pearlCore: 0xd9fffb,
  eyeCore: 0xfff8cf,
  eyeGold: 0xffd063,
  eyePupil: 0x291808,
});

const P_CORAL = Object.freeze({
  ...P_AMBER,
  shellAmber: paint('glaze', 0xd4603e, { variance: 0.05 }),
  shellRust: paint('glaze', 0x9c302b, { variance: 0.05 }),
  shellDeep: paint('glaze', 0x631922, { variance: 0.05 }),
  chitinDeep: paint('scale', 0x4a1922, { variance: 0.05 }),
  chitinMid: paint('scale', 0x873038, { variance: 0.06 }),
  chitinLit: paint('scale', 0xbd5452, { variance: 0.05 }),
  pearlCyan: 0x66e3ff,
});

const NAUTILUS_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.12, 0.12], ry: [-0.18, 0.18], rz: [-0.10, 0.10], bend: 0.22 }),
  shell: jointLimits('torso', false, { rx: [-0.14, 0.14], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.22, 0.24], ry: [-0.30, 0.30], rz: [-0.14, 0.14], bend: 0.38 }),
  leg_FL: jointLimits('limb', false, { rx: [-0.28, 0.28], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_FR: jointLimits('limb', false, { rx: [-0.28, 0.28], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_ML: jointLimits('limb', false, { rx: [-0.26, 0.26], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_MR: jointLimits('limb', false, { rx: [-0.26, 0.26], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_BL: jointLimits('limb', false, { rx: [-0.28, 0.28], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.36 }),
  leg_BR: jointLimits('limb', false, { rx: [-0.28, 0.28], ry: [-0.20, 0.20], rz: [-0.14, 0.14], bend: 0.36 }),
});

function attachNautilusMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const bob = Math.sin(t * 2.0);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      if (name === 'root') continue;

      const isLeft = name.endsWith('L');
      const side = isLeft ? -1 : 1;
      const isFront = name.includes('_F');
      const isMid = name.includes('_M');

      if (clip === 'walk' || clip === 'run' || clip === 'prowl') {
        const pace = clip === 'run' ? 5.2 : clip === 'prowl' ? 2.2 : 3.2;
        const tripod = (isMid ? !isLeft : isLeft) ? 0 : Math.PI;
        if (name === 'torso') { p.y = b.y + VS * 0.28 * Math.abs(Math.sin(t * pace)); r.z = 0.04 * Math.sin(t * pace); }
        else if (name === 'shell') { r.x = 0.06 * Math.sin(t * pace * 0.5); r.z = -0.05 * Math.sin(t * pace); }
        else if (name === 'head') r.y = 0.10 * Math.sin(t * pace * 0.7);
        else if (name.startsWith('leg_')) r.x = (clip === 'run' ? 0.26 : 0.18) * Math.sin(t * pace + tripod);
      } else if (clip === 'attack' || clip === 'special') {
        const thrust = Math.sin(actionT * 5.6);
        if (name === 'torso') p.z = b.z + VS * 1.1 * Math.max(0, thrust);
        else if (name === 'shell') r.x = -0.10 * thrust;
        else if (name === 'head') r.x = 0.12 * thrust;
        else if (name.startsWith('leg_') && isFront) r.x = -0.20 * Math.max(0, thrust);
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        if (name === 'shell') r.x = 0.12;
        else if (name === 'head') p.z = b.z - VS * 0.9;
      } else if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.85));
        if (name === 'torso') p.y = b.y - VS * 2.2 * e;
        else if (name === 'shell') r.z = 0.12 * e;
      } else {
        if (name === 'shell') r.x = 0.03 * bob;
        else if (name === 'head') r.y = 0.11 * Math.sin(t * 1.25);
        else if (name.startsWith('leg_')) r.y = side * 0.04 * Math.sin(t * 1.6 + (isMid ? 1.0 : 0));
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildTidalSpiralNautilusVisual(ctx = {}) {
  const form = ctx.look?.form || 'amber_ivory';
  const pal = form === 'coral_pearl' ? P_CORAL : P_AMBER;

  return buildSeaFaunaCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'arachnid',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: NAUTILUS_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachNautilusMotion,
    sculpt(part) {
      // 1. Armored amber-rust cephalothorax collar (`torso`: 1 draw: scale)
      part('torso', 'root', [0, 12, 4], [-14, 6, -7], [13, 22, 13], 'scale', ({ ellipsoid, box }) => {
        ellipsoid(-0.5, 12.6, 3.2, 10.6, 6.4, 8.2, (x, y, z) => {
          if (y <= 8.8) return pal.chitinUnder(x, y, z);
          if (y >= 16.0) return pal.chitinLit(x, y, z);
          return Math.floor(z / 3) % 2 === 0 ? pal.chitinMid(x, y, z) : pal.chitinDeep(x, y, z);
        }, 'scale');
        // Raised lateral collar plates uniting shell aperture & leg coxae
        for (const s of [-1, 1]) {
          ellipsoid(-0.5 + s * 9.5, 11.2, 2.2, 2.8, 4.0, 6.4, pal.chitinMid, 'scale');
        }
        // Solid anchor bridge rearward straight inside nautilus aperture
        box(-8, 9, -6, 7, 17, 2, pal.chitinDeep, 'scale');
      });

      // 2. Ornate amber-and-ivory chambered logarithmic spiral nautilus shell + pearl-cyan rim pips + barnacles (3 draws)
      part('shell', 'torso', [0, 17, -2], [-17, 9, -29], [16, 47, 15], 'glaze', ({ ellipsoid, box, clearBox }) => {
        // Parametric vertical logarithmic coil centered in YZ plane (iconic side profile!)
        const samples = 84;
        for (let i = 0; i <= samples; i += 1) {
          const t = i / samples; // 0 = flaring front aperture, 1 = tight inner spiral apex
          const theta = 0.65 + t * Math.PI * 2.9;
          const coilR = 13.8 * Math.pow(0.26, t);
          const cy = 24.8 + Math.sin(theta) * coilR;
          const cz = -7.0 + Math.cos(theta) * coilR;
          const tubeRX = Math.max(2.6, 11.6 * (1 - t * 0.72));
          const tubeRY = Math.max(2.6, 12.6 * (1 - t * 0.72));
          const tubeRZ = Math.max(2.4, 9.8 * (1 - t * 0.72));

          ellipsoid(-0.5, cy, cz, tubeRX, tubeRY, tubeRZ, (x, y, z) => {
            // Crisp amber-and-ivory flame bands radiating across the chambered coil!
            const ang = Math.atan2(y - 24.8, z + 7.0);
            const band = Math.sin(ang * 10.0 + Math.abs(x + 0.5) * 0.25);
            const rib = Math.sin(t * 56.0);
            if (Math.abs(x + 0.5) > tubeRX * 0.80 && Math.abs(rib) > 0.76) return pal.shellDeep(x, y, z);
            if (band > 0.36) return pal.shellRust(x, y, z);
            if (band > -0.14) return pal.shellAmber(x, y, z);
            if (rib > 0.38) return pal.shellCream(x, y, z);
            return pal.shellIvory(x, y, z);
          }, 'glaze');
        }

        // Solid inner spiral core recessed slightly on +/-X so the coiled whorl edge stands proud!
        ellipsoid(-0.5, 24.8, -7.0, 8.2, 8.6, 8.6, (x, y, z) => (
          Math.abs(x + 0.5) >= 6.4 ? pal.shellDeep(x, y, z) : pal.shellAmber(x, y, z)
        ), 'glaze');

        // Carve crisp dark umbilicus dimple recess on left/right sides for unmistakable nautilus spiral silhouette
        for (const s of [-1, 1]) {
          ellipsoid(-0.5 + s * 9.0, 24.8, -7.0, 1.8, 2.8, 2.8, pal.shellDeep, 'glaze');
        }

        // Flared ribbed aperture hood framing the head emergence
        ellipsoid(-0.5, 23.0, 5.6, 12.2, 7.2, 5.6, (x, y, z) => (
          Math.floor((x + 0.5) / 3) % 2 === 0 ? pal.shellAmber(x, y, z) : pal.shellIvory(x, y, z)
        ), 'glaze');
        // Keep anterior bottom aperture cavity clear for eye hood emergence
        clearBox(-9, 13, 8, 8, 17, 14);

        // Glowing pearl-cyan shell rim pips embedded prominently along outer keel & aperture flange (even-aligned!)
        const keelPips = [
          [-1, 40, -1],
          [-1, 41, -10],
          [-1, 35, -20],
          [-1, 25, -23],
          [-1, 15, -20],
        ];
        for (const [px, py, pz] of keelPips) {
          box(px - 1, py - 1, pz - 1, px, py, pz, (x, y) => (
            y >= py ? pal.pearlCore : pal.pearlCyan
          ), 'emissive_rune');
        }
        // Symmetrical lateral pearl-cyan aperture rim pips (2x2x2 jewel studs sitting cleanly on outer flange!)
        for (const s of [-1, 1]) {
          box(s < 0 ? -13 : 11, 24, 5, s < 0 ? -12 : 12, 25, 6, pal.pearlCyan, 'emissive_rune');
          box(s < 0 ? -11 : 9, 29, 1, s < 0 ? -10 : 10, 30, 2, pal.pearlCore, 'emissive_rune');
        }

        // Weathered coastal chalk barnacle clusters encrusting lower outer shell flanks
        for (const s of [-1, 1]) {
          ellipsoid(-0.5 + s * 10.6, 17.5, -12.0, 2.2, 2.0, 2.2, (_x, y) => (y >= 18.2 ? pal.barnacle : pal.barnacleBase), 'ashlar');
          ellipsoid(-0.5 + s * 9.8, 22.0, -16.5, 1.9, 1.8, 2.0, pal.barnacle, 'ashlar');
        }
      });

      // 3. Hooded cephalopod head + prominent bright hooded eyes + low waving cirrus tentacles + ivory beak (3 draws)
      part('head', 'torso', [0, 13, 9], [-12, 7, 6], [11, 23, 25], 'scale', ({ ellipsoid, rod, box, stampEvenEye }) => {
        // Core armored head cushion emerging beneath nautilus shell lip
        ellipsoid(-0.5, 14.2, 11.8, 8.6, 5.2, 5.8, (x, y, z) => (
          y >= 16.8 ? pal.chitinLit(x, y, z) : pal.chitinMid(x, y, z)
        ), 'scale');

        // Sculpted flared nautilus armored cephalopod hood raised cleanly >= 2 vox above eye row y=14..15!
        box(-9, 17, 10, 8, 19, 16, pal.chitinDeep, 'scale');
        ellipsoid(-0.5, 19.2, 13.0, 9.0, 2.4, 4.6, (x, y, z) => (
          Math.floor((x + 0.5) / 2) % 2 === 0 ? pal.chitinLit(x, y, z) : pal.chitinMid(x, y, z)
        ), 'scale');

        // Curved ivory parrot beak tucked cleanly between lowered cirrus tentacles
        rod(
          [
            [-0.5, 11.4, 14.4, 2.4, 2.0, 2.2],
            [-0.5, 10.2, 18.2, 1.8, 1.6, 1.8],
            [-0.5, 8.6, 20.2, 1.25, 1.3, 1.3],
          ],
          pal.beakIvory,
          'glaze',
        );

        // Six curling short nautilus cirrus feeler tentacles tucked cleanly BELOW eye line (y <= 11!)
        for (const s of [-1, 1]) {
          for (const [yOff, spread, reach] of [[0.0, 5.2, 22.0], [-1.4, 4.0, 23.0], [-2.4, 2.2, 21.5]]) {
            rod(
              [
                [-0.5 + s * 3.0, 10.8 + yOff, 14.2, 1.4, 1.3, 1.4],
                [-0.5 + s * (spread + 1.0), 10.0 + yOff * 0.7, 18.0, 1.2, 1.2, 1.2],
                [-0.5 + s * (spread + 0.2), 8.8 + yOff * 0.5, reach, 0.95, 0.95, 0.95],
              ],
              (_x, _y, _z, t) => (t > 0.65 ? pal.chitinUnder : pal.chitinLit),
              'scale',
            );
          }
        }

        // Stamp prominent bright hooded cephalopod eyes LAST (y=14..15, zFront=18, exact L/R parity!)
        for (const s of [-1, 1]) {
          ellipsoid(-0.5 + s * 5.8, 14.6, 13.8, 2.8, 2.4, 2.4, pal.chitinDeep, 'scale');
          stampEvenEye(
            s < 0 ? -8 : 4,
            14,
            18,
            4,
            (ix, iy, _iz, isFront) => {
              if (isFront && iy === 0 && (ix === (s < 0 ? 1 : 2))) return pal.eyePupil;
              if (isFront && iy === 1) return ix === (s < 0 ? 2 : 1) ? pal.eyeCore : pal.eyeGold;
              if (isFront) return pal.eyeGold;
              return pal.eyeGold;
            },
            'eye_luminous',
            4,
            2,
          );
        }
      });

      // 4-9. Six individually articulated splayed reef-crawler legs grounded flat 3 vox thick at y = 0..2 (1 draw each: scale)
      const legDefs = [
        ['leg_FL', -1, 7.5, 14.0, 21.5, 12.5],
        ['leg_FR', 1, 7.5, 14.0, 21.5, 12.5],
        ['leg_ML', -1, 2.5, 17.5, 25.5, 2.5],
        ['leg_MR', 1, 2.5, 17.5, 25.5, 2.5],
        ['leg_BL', -1, -2.5, 15.0, 22.0, -9.5],
        ['leg_BR', 1, -2.5, 15.0, 22.0, -9.5],
      ];
      for (const [legName, s, zRoot, xKneeMag, xFootMag, zFoot] of legDefs) {
        const xRoot = -0.5 + s * 8.5;
        const xKnee = -0.5 + s * xKneeMag;
        const xFoot = -0.5 + s * xFootMag;
        const zKnee = zRoot + (zFoot - zRoot) * 0.45;
        const xLo = Math.min(xRoot - 3, xFoot - 4);
        const xHi = Math.max(xRoot + 3, xFoot + 4);
        const zLo = Math.min(zRoot - 4, zFoot - 4);
        const zHi = Math.max(zRoot + 4, zFoot + 4);
        part(legName, 'torso', [s * 8, 10, zRoot], [xLo, 0, zLo], [xHi, 16, zHi], 'scale', ({ rod, ellipsoid }) => {
          rod(
            [
              [xRoot, 10.6, zRoot, 2.5, 2.3, 2.4],
              [xKnee, 12.0, zKnee, 2.2, 2.2, 2.2],
              [-0.5 + s * ((xKneeMag + xFootMag) * 0.5), 6.2, zKnee + (zFoot - zKnee) * 0.5, 1.9, 1.9, 1.9],
              [xFoot, 1.8, zFoot, 2.1, 1.8, 2.1],
            ],
            (_x, y, _z, t) => {
              if (t > 0.85 || y <= 1) return pal.clawTip;
              return t > 0.35 && t < 0.55 ? pal.chitinDeep : pal.chitinMid;
            },
            'scale',
          );
          // Rounded armored dactyl claw foot pad (3 vox thick y = 0..2 for LOD1!)
          ellipsoid(xFoot, 1.2, zFoot, 2.2, 1.5, 2.4, (_x, y) => (y === 0 ? pal.chitinDeep : pal.clawTip), 'scale');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildSeaFaunaCreatureEntry({
  id: ASSET_ID,
  name: '琥珀象牙螺蟹',
  nameEn: 'Tidal Spiral Nautilus-Crab',
  lore: '栖身于盐沼潮汐礁池的奇幻螺旋螺蟹。高耸的琥珀象牙腔壳环绕着珍珠青萤光缘珠与沧桑藤壶，兜帽护住明亮横瞳，六条赭红甲足稳健攀爬礁石。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['coastal_saltmarsh_harbor', 'coastal_littoral'],
  tier: 2,
  rigCategory: 'arachnid',
  sizeTier: 'medium_reef_crawler',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.784, y: 0, z: -0.672 }),
    max: Object.freeze({ x: 0.784, y: 1.344, z: 0.672 }),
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
      tag: 'tidal_spiral_nautilus_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.784, y: 0, z: -0.672 }),
        max: Object.freeze({ x: 0.784, y: 1.344, z: 0.672 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'coastal', 'aquatic', 'nautilus', 'crab', 'arachnid', BIOME_ID, POLITY_ID],
  discoveryMeta: Object.freeze({
    schemaVersion: 1,
    rarityTier: 2,
    provenanceEligible: true,
    familyId: 'fam_sea_tidal_nautilus',
    variantId: 'nautilus_amber_ivory',
    biomeTags: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_littoral']),
    climateTags: Object.freeze(['maritime', 'tidal_reef']),
    cultureTags: Object.freeze([POLITY_ID]),
    sourceEventTags: Object.freeze(['tidepool_shell_sighting']),
  }),
  combatStats: {
    level: 4,
    maxHp: 98,
    ac: 17,
    speed: 7.0,
    abilities: { STR: 14, DEX: 12, CON: 16, INT: 3, WIS: 12, CHA: 6 },
    actions: ['beak_jab', 'shell_tuck'],
    xpReward: 550,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.06, z: 0.28 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'shell_crest', parentBoneId: 'shell', position: Object.freeze({ x: 0, y: 0.65, z: -0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4d2013', eyelidHex: '#8c3f20' },
    mouth: { bone: 'head', lipHex: '#ede2cb', backingHex: '#4d2013' },
    overlays: { eyeGlow01: 0.76, eyeGlowHex: '#ffe9a3' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 40, elevationDeg: 20, primary: 'glaze', secondary: 'scale', fixed: 'emissive_rune' },
  buildVisual: buildTidalSpiralNautilusVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
