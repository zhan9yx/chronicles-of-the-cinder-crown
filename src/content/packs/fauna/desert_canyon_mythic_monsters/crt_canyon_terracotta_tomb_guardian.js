/**
 * @file src/content/packs/fauna/desert_canyon_mythic_monsters/crt_canyon_terracotta_tomb_guardian.js
 * Canyon Terracotta Tomb Guardian (`crt_canyon_terracotta_tomb_guardian`).
 * Biome: `amber_canyon_badlands` (vs = 0.030m).
 *
 * Ancient sun-baked terracotta & turquoise-glazed desert temple sentinel
 * (`biped`, 6 bones, 13 drawCalls):
 * - Monumental carved terracotta torso & pleated temple kilt skirt (`tile`)
 *   accented with vivid turquoise-glazed waist belt/collar inlays (`glaze`),
 *   heavy gilded bronze pectoral armor (`brass`), and a glowing amber sun-seal
 *   core recessed cleanly in the chest cavity (`emissive_rune`).
 * - Sculpted gilded bronze guardian mask & turquoise-glazed stepped nemes
 *   headdress crowned by a bold gilded sun-disc halo helm (`brass`, `glaze`,
 *   `emissive_rune`) with symmetric even-aligned glowing amber eyes.
 * - Heavy sculpted ceremonial terracotta-and-bronze arms (`tile`, `brass`),
 *   the right wielding an integrated gilded bronze sun-khopesh scepter and
 *   the left carrying an armored bracer buckler.
 * - Pillar-strong carved terracotta greaves & plinth sandals grounded y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildDesertCreatureEntry,
  buildDesertCreatureRig,
  hash3,
} from './desertMonsterRigKit.js';

export const ASSET_ID = 'crt_canyon_terracotta_tomb_guardian';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_clockwork_relic_expedition';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['tile', 'glaze', 'brass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'construct_sentinel',
  archetype: 'humanoid_colossus',
  intelligenceTier: 'Medium',
  dignityTier: 'TempleTombGuardian',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.9,
  moodTint: Object.freeze([1.0, 0.72, 0.16]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.09, 0.15]),
      max: Object.freeze([-0.06, 0.18, 0.24]),
    }),
    center: Object.freeze([-0.105, 0.135, 0.195]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffbf2e',
    eyelidHex: '#7a4d1e',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.09, 0.15]),
      max: Object.freeze([0.15, 0.18, 0.24]),
    }),
    center: Object.freeze([0.105, 0.135, 0.195]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#ffbf2e',
    eyelidHex: '#7a4d1e',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.82,
  sway: 0.025,
  lateral: 0.012,
  counter: 0.04,
  breathHz: 0.3,
  breath: 0.008,
  curiosity: 0.16,
  windup: 0.48,
  strike: 0.2,
  recovery: 0.5,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'tomb_guardian_terracotta_turquoise',
    look: Object.freeze({ form: 'terracotta_turquoise', biome: BIOME_ID }),
    summaryZh: '赤陶松釉墓卫：日炙红陶刻纹躯干、松石绿釉礼领、鎏金日轮冠与琥珀封印核心',
  }),
  Object.freeze({
    id: 'tomb_guardian_sandstone_cobalt',
    look: Object.freeze({ form: 'sandstone_cobalt', biome: 'red_mesa' }),
    summaryZh: '砂岩青金墓卫：暖赭砂岩陶甲、深青金釉头饰、古铜日轮冠与炽黄圣印核心',
  }),
]);

const P_TERRACOTTA = Object.freeze({
  clayDark: paint('tile', 0x6b321d, { courseH: 4, blockW: 8, plane: 'xy', variance: 0.05 }),
  clayMid: paint('tile', 0xa85332, { courseH: 4, blockW: 8, plane: 'xy', variance: 0.05 }),
  clayLit: paint('tile', 0xc97349, { courseH: 4, blockW: 8, plane: 'xy', variance: 0.04 }),
  clayPlinth: paint('tile', 0x4f2a1d, { courseH: 3, blockW: 6, plane: 'xz', variance: 0.04 }),
  turqDark: paint('glaze', 0x135c63, { variance: 0.04 }),
  turqMid: paint('glaze', 0x1fa3a8, { variance: 0.05 }),
  turqBright: paint('glaze', 0x52dbd4, { variance: 0.04 }),
  ivoryGlaze: paint('glaze', 0xebe0c7, { variance: 0.03 }),
  bronzeDark: paint('metal', 0x6e4b1c, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xba882c, { variance: 0.05 }),
  bronzeGold: paint('metal', 0xebb94d, { variance: 0.04 }),
  sealCore: 0xfff8c7,
  sealAmber: 0xffb72b,
  sealDeep: 0xd96b14,
});

const P_COBALT = Object.freeze({
  ...P_TERRACOTTA,
  clayDark: paint('tile', 0x664c2e, { courseH: 4, blockW: 8, plane: 'xy', variance: 0.05 }),
  clayMid: paint('tile', 0xa68150, { courseH: 4, blockW: 8, plane: 'xy', variance: 0.05 }),
  clayLit: paint('tile', 0xcfa970, { courseH: 4, blockW: 8, plane: 'xy', variance: 0.04 }),
  turqDark: paint('glaze', 0x1b3066, { variance: 0.04 }),
  turqMid: paint('glaze', 0x2c56a8, { variance: 0.05 }),
  turqBright: paint('glaze', 0x6294e3, { variance: 0.04 }),
  bronzeGold: paint('metal', 0xe0c060, { variance: 0.04 }),
});

const GUARDIAN_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.14, 0.16], ry: [-0.22, 0.22], rz: [-0.1, 0.1], bend: 0.26 }),
  head: jointLimits('head', false, { rx: [-0.28, 0.3], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.56 }),
  arm_L: jointLimits('limb', false, { rx: [-1.1, 0.8], ry: [-0.5, 0.5], rz: [-0.65, 0.22], bend: 1.15 }),
  arm_R: jointLimits('limb', false, { rx: [-1.25, 0.9], ry: [-0.5, 0.5], rz: [-0.22, 0.65], bend: 1.25 }),
  leg_L: jointLimits('limb', false, { rx: [-0.52, 0.52], ry: [-0.2, 0.2], rz: [-0.15, 0.15], bend: 0.6 }),
  leg_R: jointLimits('limb', false, { rx: [-0.52, 0.52], ry: [-0.2, 0.2], rz: [-0.15, 0.15], bend: 0.6 }),
});

function attachGuardianMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const pulse = Math.sin(t * 1.6);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;

      if (clip === 'idle' || clip === 'guard') {
        if (name === 'torso') { r.x = 0.015 * pulse; r.y = 0.03 * Math.sin(t * 0.7); }
        else if (name === 'head') { r.y = 0.08 * Math.sin(t * 0.9); }
        else if (name === 'arm_L') { r.x = -0.14 + 0.03 * pulse; r.z = -0.06; }
        else if (name === 'arm_R') { r.x = -0.22 - 0.03 * pulse; r.z = 0.08; }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? 4.4 : 2.5;
        const amp = clip === 'run' ? 0.34 : 0.22;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') { p.y += VS * 0.4 * Math.abs(Math.sin(t * pace)); r.x = clip === 'run' ? 0.08 : 0.03; r.y = 0.05 * Math.sin(t * pace); }
        else if (name === 'head') { r.x = -0.03; r.y = -0.04 * Math.sin(t * pace); }
        else if (name === 'leg_L' || name === 'leg_R') r.x = amp * sw;
        else if (name === 'arm_L' || name === 'arm_R') r.x = -amp * 0.65 * sw;
      } else if (clip === 'attack') {
        const ph = ((actionT % 1.2) + 1.2) % 1.2 / 1.2;
        const swing = ph < 0.4 ? -Math.sin((ph / 0.4) * Math.PI * 0.5) : Math.sin(((ph - 0.4) / 0.6) * Math.PI);
        if (name === 'torso') { r.y = -0.16 * swing; r.x = 0.1 * Math.max(0, swing); }
        else if (name === 'arm_R') { r.x = -1.0 + 1.45 * Math.max(0, swing) + 0.25 * Math.min(0, swing); r.z = 0.15; }
        else if (name === 'arm_L') { r.x = -0.35 + 0.2 * swing; r.z = -0.16; }
      } else if (clip === 'special') {
        const surge = Math.sin(actionT * 3.8);
        if (name === 'torso') r.x = -0.06 + 0.04 * surge;
        else if (name === 'arm_R') { r.x = -0.95 - 0.18 * surge; r.z = 0.24; }
        else if (name === 'arm_L') { r.x = -0.65 - 0.1 * surge; r.z = -0.24; }
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 6.0);
        if (name === 'torso') { r.x = -0.1; r.z = 0.06 * wob; }
        else if (name === 'head') r.y = 0.12 * wob;
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 4.2));
        if (name === 'torso') p.z -= VS * 0.6 * hop;
      } else if (clip === 'sleep') {
        if (name === 'head') r.x = 0.22;
        else if (name === 'arm_L' || name === 'arm_R') r.x = 0.06;
      } else if (clip === 'death') {
        const e = Math.min(1, Math.max(0, actionT / 0.9));
        const s = e * e * (3 - 2 * e);
        if (name === 'torso') { r.x = -1.1 * s; p.y -= VS * 11 * s; }
        else if (name === 'arm_L' || name === 'arm_R') r.z = side * 0.42 * s;
      }

      joint.object3D?.rotation?.set?.(r.x, r.y, r.z);
      joint.object3D?.position?.set?.(p.x, p.y, p.z);
    }
    return true;
  };
}

export function buildCanyonTerracottaTombGuardianVisual(ctx = {}) {
  const form = ctx.look?.form || 'terracotta_turquoise';
  const pal = form === 'sandstone_cobalt' ? P_COBALT : P_TERRACOTTA;

  return buildDesertCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: GUARDIAN_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachGuardianMotion,
    sculpt(part) {
      // 1. Monumental terracotta sentinel torso + turquoise glaze collar/belt + bronze cuirass + glowing amber seal core (4 draws)
      part('torso', 'root', [0, 32, 0], [-14, 16, -12], [14, 54, 12], 'tile', ({ box, clearBox, ellipsoid, superellipsoid, rod }) => {
        // Broad athletic beveled terracotta ribcage tapering smoothly into cinched waist
        superellipsoid(0, 41.5, -0.5, 11.4, 9.0, 7.6, 3.0, (x, y, z) => {
          if (Math.abs(x) >= 10 && z >= -2 && y >= 41) return pal.clayDark(x, y, z);
          if (y >= 46 || z >= 4) return pal.clayLit(x, y, z);
          if (z <= -5) return pal.clayDark(x, y, z);
          return pal.clayMid(x, y, z);
        }, 'tile');
        // Tapered lower waist column & flared pleated temple kilt apron (y = 17..32)
        superellipsoid(0, 30.0, -0.5, 8.6, 4.8, 6.2, 2.8, (x, y, z) => (
          y % 3 === 0 ? pal.clayDark(x, y, z) : pal.clayMid(x, y, z)
        ), 'tile');
        for (let y = 17; y <= 26; y += 1) {
          const flare = (26 - y) * 0.25;
          superellipsoid(0, y, -0.5, 9.4 + flare, 1.4, 6.6 + flare * 0.7, 2.8, (x, py, z) => (
            Math.abs(x) % 3 === 0 ? pal.clayDark(x, py, z) : (py <= 19 ? pal.clayLit(x, py, z) : pal.clayMid(x, py, z))
          ), 'tile');
        }
        // Front vertical pleated temple tabard sash descending proudly to knee line
        box(-3, 17, 6, 3, 27, 8, (x, y, z) => {
          if (y <= 19 || Math.abs(x) === 3) return { color: pal.bronzeGold(x, y, z), mat: 'brass' };
          return { color: Math.floor(y / 2) % 2 === 0 ? pal.turqMid(x, y, z) : pal.turqDark(x, y, z), mat: 'glaze' };
        }, 'glaze');
        // Sculpted neck pedestal supporting head cleanly
        ellipsoid(0, 50.5, 0, 4.6, 3.8, 4.4, pal.clayDark, 'tile');

        // Broad curved turquoise-glazed usekh ceremonial collar draping across upper chest & back
        for (let x = -12; x <= 12; x += 1) {
          for (let z = -8; z <= 8; z += 1) {
            const d = Math.hypot(x * 0.85, z * 1.15);
            if (d >= 4.2 && d <= 9.6) {
              const ring = Math.floor(d) % 2 === 0;
              box(x, 47, z, x, 49, z, ring ? pal.turqBright(x, 48, z) : pal.turqMid(x, 48, z), 'glaze');
              if (d >= 8.2 && d <= 9.6) box(x, 46, z, x, 47, z, pal.bronzeGold(x, 46, z), 'brass');
            }
          }
        }
        // Turquoise-glazed waist belt flanked by gilded bronze buckles
        superellipsoid(0, 27.5, 0, 10.2, 2.2, 7.6, 3.2, (x, y, z) => {
          if (y === 26 || y === 29) return { color: pal.bronzeGold(x, y, z), mat: 'brass' };
          return { color: hash3(Math.floor(x / 2), y, z) > 0.65 ? pal.ivoryGlaze(x, y, z) : pal.turqMid(x, y, z), mat: 'glaze' };
        }, 'glaze');

        // Beveled gilded bronze pectoral cuirass encasing the glowing amber seal cavity
        superellipsoid(0, 39.2, 6.2, 9.2, 6.8, 2.6, 3.2, (x, y, z) => (
          Math.abs(x) >= 6.8 || y >= 44.5 || y <= 33.8 ? pal.bronzeGold(x, y, z) : pal.bronzeMid(x, y, z)
        ), 'brass');
        // Carved dorsal bronze sun-spine plate on back for strong rear silhouette
        superellipsoid(0, 39.5, -7.2, 6.4, 6.6, 2.2, 3.0, (x, y, z) => (
          Math.abs(x) <= 1.2 ? pal.bronzeGold(x, y, z) : pal.bronzeDark(x, y, z)
        ), 'brass');
        rod([[0, 35, -9.2, 2.0], [0, 44, -9.2, 2.0]], pal.bronzeGold, 'brass');

        // Carve recess inside bronze chest armor and seat glowing amber seal core (3 vox deep!)
        clearBox(-3, 35, 6, 3, 42, 9);
        ellipsoid(0, 38.5, 6.2, 3.2, 3.8, 2.2, (x, y) => {
          const r = Math.hypot(x * 0.9, (y - 38.5) * 0.72);
          if (r <= 1.2) return pal.sealCore;
          if (r <= 2.2) return pal.sealAmber;
          return pal.sealDeep;
        }, 'emissive_rune');
        box(-4, 34, 7, -4, 43, 8, pal.bronzeGold, 'brass');
        box(4, 34, 7, 4, 43, 8, pal.bronzeGold, 'brass');
      });

      // 2. Sculpted gilded bronze face mask + turquoise nemes headdress + sun-disc crown helm + glowing amber eyes (3 draws: brass, glaze, emissive_rune)
      part('head', 'torso', [0, 52, 0], [-12, 50, -10], [12, 76, 12], 'brass', ({ box, ellipsoid, superellipsoid, rod, stampEvenEye }) => {
        // Sculpted angular bronze guardian visage mask
        superellipsoid(0, 56.5, 1.0, 5.4, 5.2, 5.4, 3.0, (x, y, z) => {
          if (y <= 53 && Math.abs(x) <= 2) return pal.bronzeDark(x, y, z);
          if (z >= 4.5 && y >= 55 && y <= 58 && Math.abs(x) <= 1.2) return pal.bronzeGold(x, y, z);
          return pal.bronzeMid(x, y, z);
        }, 'brass');
        // Ceremonial gilded chin beard pillar typical of desert tomb kings
        box(-2, 48, 3, 2, 52, 5, pal.bronzeGold, 'brass');
        // Turquoise-glazed striped nemes temple headdress curving cleanly around cranium
        for (let y = 50; y <= 63; y += 1) {
          const yt = (y - 50) / 13;
          const flapX = 10.2 - yt * 2.8;
          const zRad = 6.2 - yt * 1.4;
          const isStripe = Math.floor(y / 2) % 2 === 0;
          superellipsoid(0, y, -2.0, flapX, 1.0, zRad, 2.8, isStripe ? pal.turqMid : pal.turqDark, 'glaze');
        }
        // Broad flared front headdress lappets descending smoothly over collar
        for (const s of [-1, 1]) {
          box(s < 0 ? -9 : 5, 50, 2, s < 0 ? -5 : 9, 58, 5, (x, y, z) => (
            Math.floor(y / 2) % 2 === 0 ? { color: pal.turqBright(x, y, z), mat: 'glaze' } : { color: pal.bronzeGold(x, y, z), mat: 'brass' }
          ), 'glaze');
        }
        // Gilded brow headband & sweeping solar crescent horns cradling the sun-disc crown
        superellipsoid(0, 60.0, 0.8, 7.6, 1.6, 6.2, 3.0, pal.bronzeGold, 'brass');
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.5, 62.5, 1.0, 1.8],
              [s * 9.2, 66.2, 0.5, 1.65],
              [s * 8.4, 72.8, 0.5, 1.35],
            ],
            pal.bronzeGold,
            'brass',
          );
        }
        // Iconic gilded SUN-DISC crown glowing cleanly on both front AND back (y = 63..74)
        ellipsoid(0, 68.2, 0.5, 5.2, 5.2, 2.4, (x, y, z) => {
          const d = Math.hypot(x, y - 68.2);
          if (d <= 2.2 && Math.abs(z - 0.5) >= 1.2) return { color: pal.sealAmber, mat: 'emissive_rune' };
          return { color: d >= 4.0 ? pal.bronzeDark(x, y, z) : pal.bronzeGold(x, y, z), mat: 'brass' };
        }, 'brass');
        box(-2, 61, -1, 2, 64, 2, pal.bronzeMid, 'brass');

        // Symmetric even-aligned glowing amber sentinel eyes (2x2x3 proud of mask, zero overhang!)
        for (const s of [-1, 1]) {
          stampEvenEye(s < 0 ? -4 : 2, 56, 7, 3, (ix, iy, _iz, isFront) => {
            if (isFront && iy === 1 && ix === (s < 0 ? 1 : 0)) return pal.sealCore;
            return isFront ? pal.sealAmber : pal.sealDeep;
          }, 'eye_luminous');
        }
      });

      // 3. Left heavy ceremonial sentinel arm with sculpted pauldron & bronze tower-bracer shield (`tile`, `brass`, 2 draws)
      part('arm_L', 'torso', [-13, 47, 0], [-22, 20, -8], [-9, 54, 10], 'tile', ({ ellipsoid, superellipsoid, rod }) => {
        ellipsoid(-13.5, 47.5, 0, 5.2, 4.6, 5.4, (x, y, z) => (
          y <= 44.5 || Math.abs(x) >= 17.5 ? pal.bronzeDark(x, y, z) : pal.bronzeGold(x, y, z)
        ), 'brass');
        rod([[-14.5, 44.5, 0, 3.0], [-14.8, 35.5, 0.5, 2.7]], (x, y, z) => (Math.floor(y) % 4 === 0 ? pal.clayDark(x, y, z) : pal.clayMid(x, y, z)), 'tile');
        superellipsoid(-14.6, 30.0, 0.6, 3.4, 5.2, 4.2, 2.8, (x, y, z) => (y >= 34 || y <= 26 ? pal.bronzeGold(x, y, z) : pal.bronzeMid(x, y, z)), 'brass');
        ellipsoid(-14.6, 23.0, 1.0, 2.6, 2.8, 3.0, pal.clayDark, 'tile');
        superellipsoid(-18.6, 30.5, 1.0, 1.6, 6.8, 4.6, 3.2, (x, y, z) => (x <= -19.2 ? pal.bronzeGold(x, y, z) : pal.bronzeDark(x, y, z)), 'brass');
      });

      // 4. Right heavy ceremonial sentinel arm wielding curved gilded bronze sun-khopesh scepter (`tile`, `brass`, 2 draws)
      part('arm_R', 'torso', [13, 47, 0], [9, 20, -8], [22, 62, 22], 'tile', ({ ellipsoid, superellipsoid, rod }) => {
        ellipsoid(13.5, 47.5, 0, 5.2, 4.6, 5.4, (x, y, z) => (
          y <= 44.5 || Math.abs(x) >= 17.5 ? pal.bronzeDark(x, y, z) : pal.bronzeGold(x, y, z)
        ), 'brass');
        rod([[14.5, 44.5, 0, 3.0], [14.8, 35.5, 0.5, 2.7]], (x, y, z) => (Math.floor(y) % 4 === 0 ? pal.clayDark(x, y, z) : pal.clayMid(x, y, z)), 'tile');
        superellipsoid(14.6, 30.0, 0.6, 3.4, 5.2, 4.2, 2.8, (x, y, z) => (y >= 34 || y <= 26 ? pal.bronzeGold(x, y, z) : pal.bronzeMid(x, y, z)), 'brass');
        ellipsoid(14.6, 23.0, 1.0, 2.6, 2.8, 3.0, pal.clayDark, 'tile');
        rod(
          [
            [15.0, 23.0, 3.5, 1.7],
            [15.0, 23.0, 11.5, 1.65],
            [15.0, 32.0, 15.0, 2.1],
            [15.0, 44.0, 19.0, 2.4],
            [15.0, 54.5, 15.2, 2.0],
            [15.0, 60.0, 11.5, 1.4],
          ],
          (x, y, z, t) => (t > 0.42 && z >= 15.5 ? pal.bronzeGold(x, y, z) : pal.bronzeMid(x, y, z)),
          'brass',
        );
      });

      // 5-6. Separated muscular terracotta pillar greaves & sculpted plinth sandals (`tile`, 1 draw each, y = 0..2 grounded!)
      for (const [lName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = s * 5.5;
        part(lName, 'torso', [cx, 22, 0], [cx - 5, 0, -8], [cx + 5, 25, 10], 'tile', ({ rod, ellipsoid, superellipsoid }) => {
          rod(
            [
              [cx, 22.0, -0.5, 3.4, 3.4, 3.8],
              [cx, 13.5, 0.2, 2.9, 2.9, 3.2],
              [cx, 4.5, -0.2, 2.8, 2.8, 3.0],
            ],
            (x, y, z) => (Math.floor(y) % 4 === 0 ? pal.clayDark(x, y, z) : pal.clayMid(x, y, z)),
            'tile',
          );
          // Sculpted flared knee guard cap
          ellipsoid(cx, 13.8, 2.8, 2.6, 2.6, 1.8, pal.clayLit, 'tile');
          // Grounded beveled tomb-sentinel plinth sandal (3 vox thick at y = 0..2!)
          superellipsoid(cx, 1.0, 1.5, 3.6, 1.4, 6.2, 3.4, (x, y, z) => (y <= 0 ? pal.clayPlinth(x, y, z) : pal.clayDark(x, y, z)), 'tile');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildDesertCreatureEntry({
  id: ASSET_ID,
  name: '峡谷赤陶墓卫',
  nameEn: 'Canyon Terracotta Tomb Guardian',
  lore: '守卫琥珀峡谷古神殿的千年赤陶巨像卫士。松石绿釉礼领与百褶陶裙映衬着鎏金青铜胸甲，胸膛中封存着炽烈琥珀日印核心，头戴日轮光冠，手持鎏金弯镰权杖巍然屹立。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  tier: 4,
  rigCategory: 'biped',
  sizeTier: 'large_construct_guardian',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.585, y: 0, z: -0.495 }),
    max: Object.freeze({ x: 0.585, y: 2.22, z: 0.495 }),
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
      tag: 'terracotta_tomb_guardian_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.58, y: 0, z: -0.35 }),
        max: Object.freeze({ x: 0.58, y: 2.22, z: 0.45 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5700,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'monster', 'construct', 'terracotta', 'guardian', 'tomb', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 7,
    maxHp: 175,
    ac: 17,
    speed: 7.5,
    abilities: { STR: 19, DEX: 10, CON: 18, INT: 10, WIS: 14, CHA: 12 },
    actions: ['khopesh_cleave', 'solar_seal_pulse'],
    xpReward: 1350,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.36, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'hand_r', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.08, y: -0.68, z: 0.12 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'seal_core', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.2, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#7a4d1e', eyelidHex: '#ba882c' },
    mouth: { bone: 'head', lipHex: '#6e4b1c', backingHex: '#2b1c0e' },
    overlays: { eyeGlow01: 0.9, eyeGlowHex: '#ffbf2e' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 30, elevationDeg: 18, primary: 'tile', secondary: 'brass', fixed: 'glaze' },
  buildVisual: buildCanyonTerracottaTombGuardianVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
