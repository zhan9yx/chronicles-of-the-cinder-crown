/**
 * @file src/content/packs/fauna/mistfen_bog_and_marsh_monsters/crt_mistfen_fen_witch_bog_hag.js
 * Mistfen Fen-Witch Bog Hag (`crt_mistfen_fen_witch_bog_hag`).
 * Biome: `mistfen_willow_mire` (vs = 0.028m).
 *
 * Stooped cloaked marshland bog hag (`biped`, 6 meshed bones, 14 drawCalls):
 * - Hunched weathered olive-burlap cloak & tattered skirt (`fabric`), draped in
 *   a woven marsh-reed shawl & frayed rush belt (`thatch`), drooping swamp moss
 *   mounds (`foliage`), and a glowing pale-chartreuse apothecary fetish vial on
 *   her hip belt (`emissive_rune`).
 * - Peaked crooked burlap cowl hood (`fabric`) crowned by wide twisted antler-twig
 *   branches (`timber`), gaunt hooked-nose olive crone face (`skin_living`), and
 *   blazing chartreuse `emissive_rune` eyes unobstructed inside the hood recess.
 * - Long stooped tattered-sleeve forearms (`fabric` + `skin_living`) ending in
 *   wicked splayed bog claws, and mud-stained feet grounded 3 vox thick at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMistfenCreatureEntry,
  buildMistfenCreatureRig,
  hash3,
} from './mistfenRigKit.js';

export const ASSET_ID = 'crt_mistfen_fen_witch_bog_hag';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fabric', 'thatch', 'foliage', 'timber', 'skin_living', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'fey_crone_hag',
  archetype: 'hunched_biped',
  intelligenceTier: 'High',
  dignityTier: 'SwampWitchCovenMatriarch',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.94,
  moodTint: Object.freeze([0.74, 1.0, 0.16]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.056, 0.14]),
      max: Object.freeze([-0.056, 0.112, 0.252]),
    }),
    center: Object.freeze([-0.098, 0.084, 0.196]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#b8ff29',
    eyelidHex: '#464d38',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.056, 0.056, 0.14]),
      max: Object.freeze([0.14, 0.112, 0.252]),
    }),
    center: Object.freeze([0.098, 0.084, 0.196]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#b8ff29',
    eyelidHex: '#464d38',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_claw_l',
  'attack_claw_r',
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
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.88,
  sway: 0.055,
  lateral: 0.02,
  counter: 0.08,
  crestLag: 0.18,
  breathHz: 0.36,
  breath: 0.014,
  curiosity: 0.28,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.5,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'bog_hag_reed_chartreuse',
    look: Object.freeze({ form: 'reed_chartreuse', biome: BIOME_ID }),
    summaryZh: '芦衣幽萤沼巫婆：破旧苔麻斗篷、干芦编肩披、枯枝鹿角兜帽与翠黄鬼火双目',
  }),
  Object.freeze({
    id: 'bog_hag_peat_verdigris',
    look: Object.freeze({ form: 'peat_verdigris', biome: BIOME_ID }),
    summaryZh: '泥炭铜青沼巫婆：深褐泥渍麻袍、青灰芦苇披肩、腐木枝冠与毒磷荧光双目',
  }),
]);

const P_REED = Object.freeze({
  burlapDark: paint('silk', 0x26241b, { variance: 0.06 }),
  burlapMid: paint('silk', 0x47422e, { variance: 0.06 }),
  burlapLight: paint('silk', 0x6b6144, { variance: 0.06 }),
  burlapHem: paint('silk', 0x1e2117, { variance: 0.06 }),
  hoodInner: 0x141610,
  reedDark: paint('timber', 0x5c5130, { plankW: 2, plankLen: 12, variance: 0.06 }),
  reedMid: paint('timber', 0x8a7948, { plankW: 2, plankLen: 12, variance: 0.06 }),
  reedBright: paint('timber', 0xb09d64, { plankW: 2, plankLen: 12, variance: 0.06 }),
  mossDeep: paint('plaster', 0x1e3b1f, { variance: 0.07 }),
  mossMid: paint('plaster', 0x35612c, { variance: 0.07 }),
  mossLit: paint('plaster', 0x64943e, { variance: 0.06 }),
  twigDark: paint('timber', 0x2e2319, { plankW: 2, plankLen: 10, variance: 0.07 }),
  twigMid: paint('timber', 0x4f3d2b, { plankW: 2, plankLen: 10, variance: 0.06 }),
  twigTip: paint('timber', 0x735e46, { plankW: 2, plankLen: 10, variance: 0.05 }),
  skinDark: paint('plaster', 0x474f3b, { variance: 0.05 }),
  skinMid: paint('plaster', 0x6b7556, { variance: 0.05 }),
  skinLight: paint('plaster', 0x8d9673, { variance: 0.05 }),
  mudFoot: paint('plaster', 0x2b261d, { variance: 0.06 }),
  clawBone: 0xc2b99b,
  clawDark: 0x211e18,
  chartreuseCore: 0xf4ffc2,
  chartreuseBright: 0xbaff29,
  chartreuseDeep: 0x5fa612,
});

const P_PEAT = Object.freeze({
  ...P_REED,
  burlapDark: paint('silk', 0x211d1c, { variance: 0.06 }),
  burlapMid: paint('silk', 0x3b3632, { variance: 0.06 }),
  burlapLight: paint('silk', 0x595247, { variance: 0.06 }),
  reedMid: paint('timber', 0x6e7356, { plankW: 2, plankLen: 12, variance: 0.06 }),
  skinMid: paint('plaster', 0x5d6e63, { variance: 0.05 }),
  chartreuseBright: 0x66ff99,
  chartreuseDeep: 0x1d8a55,
});

const HAG_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.26, 0.34], ry: [-0.3, 0.3], rz: [-0.16, 0.16], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.58, 0.58], rz: [-0.3, 0.3], bend: 0.8 }),
  arm_L: jointLimits('limb', false, { rx: [-1.35, 1.05], ry: [-0.75, 0.75], rz: [-0.85, 0.35], bend: 1.35 }),
  arm_R: jointLimits('limb', false, { rx: [-1.35, 1.05], ry: [-0.75, 0.75], rz: [-0.35, 0.85], bend: 1.35 }),
  leg_L: jointLimits('limb', false, { rx: [-0.65, 0.65], ry: [-0.25, 0.25], rz: [-0.2, 0.2], bend: 0.75 }),
  leg_R: jointLimits('limb', false, { rx: [-0.65, 0.65], ry: [-0.25, 0.25], rz: [-0.2, 0.2], bend: 0.75 }),
});

function attachHagMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const attackT = Number.isFinite(params?.attackElapsed) ? params.attackElapsed : actionT;
    const sway = Math.sin(t * 2.0);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;

      if (clip === 'idle' || clip === 'guard') {
        if (name === 'torso') { r.x = 0.08 + 0.03 * sway; r.y = 0.06 * Math.sin(t * 0.85); }
        else if (name === 'head') { r.x = -0.06 - 0.03 * sway; r.y = 0.16 * Math.sin(t * 1.1); r.z = 0.05 * Math.cos(t * 0.9); }
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -0.22 + 0.06 * sway; r.z = side * (0.12 + 0.04 * sway); }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? 5.6 : 3.2;
        const amp = clip === 'run' ? 0.45 : 0.28;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') {
          p.y += VS * (clip === 'run' ? 1.0 : 0.55) * Math.abs(Math.sin(t * pace));
          r.x = clip === 'run' ? 0.2 : 0.1;
          r.z = 0.06 * Math.sin(t * pace);
        } else if (name === 'head') { r.x = -0.14; r.y = -0.08 * Math.sin(t * pace); }
        else if (name === 'leg_L' || name === 'leg_R') { r.x = amp * sw; }
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -amp * 0.75 * sw - 0.2; }
      } else if (clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r') {
        const ph = (((attackT % 1.15) + 1.15) % 1.15) / 1.15;
        const slash = ph < 0.4 ? -Math.sin((ph / 0.4) * Math.PI * 0.5) : Math.sin(((ph - 0.4) / 0.6) * Math.PI);
        const useL = clip === 'attack' || clip === 'attack_claw_l';
        const useR = clip === 'attack' || clip === 'attack_claw_r';
        if (name === 'torso') r.x = 0.18 * slash;
        else if (name === 'arm_L' && useL) { r.x = -1.0 + 1.3 * Math.max(0, slash); r.z = -0.25; }
        else if (name === 'arm_R' && useR) { r.x = -1.0 + 1.3 * Math.max(0, slash); r.z = 0.25; }
      } else if (clip === 'special') {
        const pulse = Math.sin(actionT * 4.5);
        if (name === 'torso') r.x = -0.12 + 0.04 * pulse;
        else if (name === 'head') r.x = -0.22;
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -0.95 - 0.12 * pulse; r.z = side * (0.45 + 0.1 * pulse); }
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 4.8));
        if (name === 'torso') { p.y += VS * 0.9 * hop; p.z -= VS * 0.7 * hop; }
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 7.2);
        if (name === 'torso') { r.x = -0.18; r.z = 0.09 * wob; }
        else if (name === 'head') r.y = 0.18 * wob;
      } else if (clip === 'sleep') {
        if (name === 'torso') { p.y -= VS * 6.0; r.x = 0.28; }
        else if (name === 'head') r.x = 0.32;
      } else if (clip === 'death') {
        const fall = Math.min(1, Math.max(0, actionT / 0.85));
        const e = fall * fall * (3 - 2 * fall);
        if (name === 'torso') { r.x = 1.2 * e; p.y -= VS * 12.0 * e; }
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildMistfenFenWitchBogHagVisual(ctx = {}) {
  const form = ctx.look?.form || 'reed_chartreuse';
  const pal = form === 'peat_verdigris' ? P_PEAT : P_REED;

  return buildMistfenCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: HAG_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachHagMotion,
    sculpt(part) {
      // 1. Hunched tattered burlap cloak & skirt + woven reed shawl + moss mantle + glowing charm vial (4 draws)
      part('torso', 'root', [0, 26, -1], [-20, 4, -18], [20, 56, 16], 'fabric', ({ superellipsoid, ellipsoid, rod, box }) => {
        // Layered tattered flared burlap bog robe skirt (longer A-line sweep down to y = 5!)
        const clothCol = (x, y, z) => {
          const pleat = Math.sin(Math.atan2(z, x) * 8.0);
          if (y <= 11) return pal.burlapHem(x, y, z);
          if (y >= 40 && pleat > 0.25) return pal.burlapLight(x, y, z);
          return pleat < -0.2 ? pal.burlapDark(x, y, z) : pal.burlapMid(x, y, z);
        };
        // Flared A-line tattered robe skirt sweeping over legs
        superellipsoid(0, 17.5, -1.0, 13.0, 13.0, 10.6, 2.1, (x, y, z) => {
          const tat = Math.sin(Math.atan2(z, x) * 9.0) * 2.4;
          const openFront = z >= 5 && y < 13 && Math.abs(x) < 4.5;
          if (y < 5.5 + tat || openFront) return null;
          return clothCol(x, y, z);
        }, 'fabric');
        // Core solid inner skirt taper so ragged hem stays 100% 6-connected!
        ellipsoid(0, 19.5, -1.0, 8.8, 11.2, 7.6, pal.burlapDark, 'fabric');

        // Hunched crooked spine torso leaning visibly forward as y climbs!
        ellipsoid(0, 32.0, 0.0, 9.4, 10.0, 8.0, clothCol, 'fabric');
        ellipsoid(0, 42.5, 1.5, 10.8, 8.4, 9.2, clothCol, 'fabric');
        // Pronounced hag hunchback silhouette mound
        ellipsoid(0, 45.0, -6.5, 9.4, 7.6, 6.2, (x, y, z) => (
          y >= 48 ? pal.burlapLight(x, y, z) : pal.burlapDark(x, y, z)
        ), 'fabric');
        // Neck collar connecting smoothly into crouched head
        box(-4, 48, -1, 4, 53, 8, pal.burlapDark, 'fabric');

        // Thick woven marsh-reed shawl & frayed waist cord fringe (`thatch`)
        const reedCol = (x, y, z) => {
          const strand = Math.floor(Math.atan2(z, x) * 6.0) % 2;
          if (y >= 48) return pal.reedBright(x, y, z);
          return strand ? pal.reedMid(x, y, z) : pal.reedDark(x, y, z);
        };
        ellipsoid(0, 45.5, 0.5, 13.0, 4.6, 10.2, reedCol, 'thatch');
        for (const s of [-1, 1]) {
          // Layered drooping tattered shawl wings across arms/chest
          rod(
            [
              [s * 4.0, 47.0, 4.5, 2.5],
              [s * 10.5, 44.5, 2.5, 2.6],
              [s * 12.2, 36.5, -1.5, 2.4],
              [s * 10.0, 29.0, -5.5, 2.0],
            ],
            reedCol,
            'thatch',
          );
          // Front tattered reed apron strips over burlap
          rod(
            [
              [s * 4.5, 31.0, 7.0, 1.9],
              [s * 5.8, 23.0, 8.2, 1.7],
              [s * 6.2, 16.5, 8.6, 1.5],
            ],
            reedCol,
            'thatch',
          );
        }
        // Braided reed belt band encircling waist
        ellipsoid(0, 30.5, 0.5, 10.2, 2.1, 8.8, pal.reedDark, 'thatch');

        // Clinging bog-moss draped flat & organic across hunched back & shoulders (`foliage`)
        const backMossCol = (x, y, z) => (
          y >= 46 ? pal.mossLit(x, y, z) : hash3(x, y, z, 19) > 0.45 ? pal.mossMid(x, y, z) : pal.mossDeep(x, y, z)
        );
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 4.5, 49.0, -4.0, 2.4],
              [s * 9.5, 46.5, -5.0, 2.3],
              [s * 9.0, 36.0, -8.5, 2.0],
              [s * 7.5, 26.5, -9.5, 1.65],
            ],
            backMossCol,
            'foliage',
          );
          rod(
            [
              [s * 3.0, 48.5, -6.5, 2.2],
              [s * 4.0, 37.5, -9.5, 1.9],
              [s * 3.2, 29.0, -9.8, 1.5],
            ],
            backMossCol,
            'foliage',
          );
        }
        ellipsoid(0, 48.5, -5.8, 9.2, 2.6, 4.2, backMossCol, 'foliage');

        // Blazing pale-chartreuse apothecary fetish vial lantern strapped to front-left hip (`emissive_rune`, 3x4x3!)
        box(4, 24, 7, 7, 29, 10, (x, y, z) => (
          Math.abs(x - 5.5) <= 0.8 && y >= 26 && y <= 27 && z >= 8 ? pal.chartreuseCore : y <= 25 ? pal.chartreuseDeep : pal.chartreuseBright
        ), 'emissive_rune');
        // Solid reed cap/cord connecting vial firmly into waist belt
        box(4, 29, 6, 7, 31, 9, pal.reedDark, 'thatch');
      });

      // 2. Peaked crooked hood, twisted antler-twig crown, gaunt hooked-nose face & blazing chartreuse eyes (4 draws)
      part('head', 'torso', [0, 50, 4], [-18, 44, -14], [18, 76, 20], 'fabric', ({ ellipsoid, rod, box, clearBox, point }) => {
        // Solid weathered olive crone skull & sunken face cavity centered strictly at x = -0.5!
        ellipsoid(-0.5, 53.5, 4.0, 5.4, 6.2, 5.8, (x, y, z) => (
          z >= 7 ? (y >= 54 ? pal.skinLight(x, y, z) : pal.skinMid(x, y, z)) : pal.skinDark(x, y, z)
        ), 'skin_living');
        // Sharp hooked crooked witch nose (`x = -1..0` centered at `-0.5`!)
        rod(
          [
            [-0.5, 52.8, 8.8, 1.4],
            [-0.5, 50.8, 12.2, 1.2],
            [-0.5, 49.0, 12.6, 1.05],
          ],
          pal.skinLight,
          'skin_living',
        );
        // Pointed gaunt crone chin curving sharply under nose
        box(-2, 47, 7, 1, 49, 10, pal.skinDark, 'skin_living');

        // Deep peaked tattered burlap witch cowl hood (brim raised STRICTLY at y >= 56 so eyes are 100% clear!)
        ellipsoid(-0.5, 56.5, 1.0, 7.6, 7.0, 8.4, (x, y, z) => (
          y >= 60 ? pal.burlapLight(x, y, z) : z <= -2 ? pal.burlapDark(x, y, z) : pal.burlapMid(x, y, z)
        ), 'fabric');
        // Clear front lower face opening so hooded crone face & eyes read unmistakably!
        clearBox(-6, 48, 8, 5, 55, 15);
        // Re-stamp crone front face planes strictly clean inside opening (0 occlusion!)
        ellipsoid(-0.5, 53.0, 5.2, 4.6, 4.8, 4.2, (x, y, z) => (
          y <= 50 ? pal.skinDark(x, y, z) : z >= 8 ? pal.skinLight(x, y, z) : pal.skinMid(x, y, z)
        ), 'skin_living');
        rod(
          [
            [-0.5, 52.8, 8.8, 1.4],
            [-0.5, 50.8, 12.2, 1.2],
            [-0.5, 49.0, 12.6, 1.05],
          ],
          pal.skinLight,
          'skin_living',
        );
        // Crooked drooping peaked hood tail sweeping back behind skull
        rod(
          [
            [-0.5, 61.0, -1.5, 4.2],
            [-0.5, 65.0, -6.5, 3.0],
            [-0.5, 64.0, -11.0, 1.9],
          ],
          (x, y, z, t) => (t > 0.6 ? pal.burlapDark(x, y, z) : pal.burlapMid(x, y, z)),
          'fabric',
        );
        // Rounded peaked hood arch side lapels (soft organic cowl instead of boxy frame!)
        for (const s of [-1, 1]) {
          rod(
            [
              [-0.5 + s * 2.5, 59.0, 8.2, 2.2],
              [-0.5 + s * 5.8, 56.2, 7.6, 2.1],
              [-0.5 + s * 6.4, 51.0, 6.2, 2.0],
              [-0.5 + s * 5.2, 47.0, 4.8, 1.8],
            ],
            (x, y, z) => (y >= 57 ? pal.burlapLight(x, y, z) : pal.burlapDark(x, y, z)),
            'fabric',
          );
        }
        // Deep shadow brow cavity strictly above & behind eyes (raised cleanly so eyes stay blazing!)
        ellipsoid(-0.5, 56.2, 7.2, 5.2, 1.8, 2.6, pal.hoodInner, 'fabric');

        // Blazing chartreuse `emissive_rune` eyes (exact 1x1x2 LOD1 cell per eye, symmetric around x = -0.5!)
        // Left eye: x = -4..-3 (cell -2), Right eye: x = 2..3 (cell 1), y = 52..53 (cell 26), z = 8..10
        for (let y = 52; y <= 53; y += 1) {
          for (let z = 8; z <= 10; z += 1) {
            const col = z === 10 && y === 53 ? pal.chartreuseCore : z === 8 ? pal.chartreuseDeep : pal.chartreuseBright;
            point(-4, y, z, col, 'eye_luminous');
            point(-3, y, z, col, 'eye_luminous');
            point(2, y, z, col, 'eye_luminous');
            point(3, y, z, col, 'eye_luminous');
          }
        }

        // Twisted wide antler-twig hood crown sprouting out of both hood temples (`timber`, >= 1.5 rad!)
        for (const s of [-1, 1]) {
          const bx = -0.5 + s * 4.5;
          rod(
            [
              [bx, 58.0, 2.0, 1.9],
              [bx + s * 4.5, 62.5, 0.5, 1.7],
              [bx + s * 8.5, 67.5, -1.5, 1.55],
              [bx + s * 10.2, 72.8, -0.5, 1.35],
            ],
            (_x, _y, _z, t) => (t > 0.72 ? pal.twigTip(0, 0, 0) : t > 0.35 ? pal.twigMid(0, 0, 0) : pal.twigDark(0, 0, 0)),
            'timber',
          );
          // Secondary crooked inner tine curving upward
          rod(
            [
              [bx + s * 4.5, 62.5, 0.5, 1.45],
              [bx + s * 3.5, 68.5, 2.5, 1.35],
              [bx + s * 4.5, 72.5, 4.0, 1.2],
            ],
            pal.twigMid,
            'timber',
          );
          // Outer wild twig fork
          rod(
            [
              [bx + s * 7.8, 66.0, -1.0, 1.4],
              [bx + s * 11.2, 66.5, 2.2, 1.25],
            ],
            pal.twigTip,
            'timber',
          );
        }
      });

      // 3-4. Long hunched tattered-sleeve forearms ending in wicked curved bog claws (`fabric` + `skin_living`)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const ax0 = Math.min(s * 8, s * 22);
        const ax1 = Math.max(s * 8, s * 22);
        part(`arm_${side}`, 'torso', [s * 10, 44, 1], [ax0, 14, -6], [ax1, 49, 20], 'fabric', ({ rod, ellipsoid }) => {
          // Tattered flared burlap sleeve descending to bony elbow/forearm
          rod(
            [
              [s * 10.0, 44.0, 1.0, 3.8],
              [s * 14.0, 37.5, 3.0, 3.4],
              [s * 15.8, 31.5, 6.2, 3.6],
            ],
            (x, y, z) => (y <= 33 ? pal.burlapHem(x, y, z) : pal.burlapMid(x, y, z)),
            'fabric',
          );
          // Gaunt gnarled olive-grey forearm reaching forward & low
          rod(
            [
              [s * 15.5, 31.0, 6.2, 2.5],
              [s * 15.5, 24.5, 9.5, 2.3],
              [s * 14.5, 20.5, 13.0, 2.5],
            ],
            (x, y, z) => (z >= 10 ? pal.skinLight(x, y, z) : pal.skinMid(x, y, z)),
            'skin_living',
          );
          ellipsoid(s * 14.5, 20.0, 13.8, 2.9, 2.6, 2.6, pal.skinMid, 'skin_living');
          // 3 long curved wicked bone-tipped bog hag claws extending boldly forward (rad >= 1.25!)
          for (const ox of [-2.1, 0.0, 2.1]) {
            rod(
              [
                [s * 14.5 + ox, 20.0, 14.5, 1.3],
                [s * 14.5 + ox * 1.18, 18.0, 18.2, 1.18],
                [s * 14.5 + ox * 1.25, 15.8, 19.6, 1.0],
              ],
              (_x, _y, _z, t) => (t > 0.45 ? pal.clawBone : pal.clawDark),
              'skin_living',
            );
          }
        });
      }

      // 5-6. Muddy bog-wrapped legs & splayed gnarled feet grounded 3 vox thick (`skin_living`, y = 0..2)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx0 = Math.min(s * 1, s * 12);
        const lx1 = Math.max(s * 1, s * 12);
        part(`leg_${side}`, 'torso', [s * 5, 16, -1], [lx0, 0, -8], [lx1, 20, 10], 'skin_living', ({ rod, box }) => {
          rod(
            [
              [s * 5.0, 17.0, -1.0, 3.0],
              [s * 5.5, 9.5, -0.5, 2.7],
              [s * 6.0, 3.0, 0.5, 2.9],
            ],
            (x, y, z) => (y <= 6 ? pal.mudFoot(x, y, z) : pal.skinDark(x, y, z)),
            'skin_living',
          );
          // Mud-caked wide splayed crone bog feet flush on ground y = 0..2
          box(s < 0 ? -9 : 3, 0, -4, s < 0 ? -3 : 9, 2, 5, pal.mudFoot, 'skin_living');
          for (const tx of [s * 4, s * 7]) {
            box(tx - 1, 0, 5, tx + 1, 1, 8, (_x, _y, z) => (z >= 7 ? pal.clawBone : pal.skinDark(0, 0, z)), 'skin_living');
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildMistfenCreatureEntry({
  id: ASSET_ID,
  name: '雾沼芦衣巫婆',
  nameEn: 'Mistfen Fen-Witch Bog Hag',
  lore: '游荡在迷雾柳沼浓雾中的驼背巫婆，身披苔藓覆满的破烂麻布与干芦苇编织披肩，兜帽盘踞扭曲枯枝鹿角冠，深邃眼窝中燃着森然翠黄鬼火，双爪枯瘦如柴。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['mistfen_willow_mire'],
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'medium_marsh_witch',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.546, y: 0, z: -0.462 }),
    max: Object.freeze({ x: 0.546, y: 2.1, z: 0.462 }),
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
      tag: 'mistfen_bog_hag_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.54, y: 0, z: -0.44 }),
        max: Object.freeze({ x: 0.54, y: 2.04, z: 0.44 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5600,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'monster', 'hag', 'witch', 'swamp', 'biped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 6,
    maxHp: 112,
    ac: 14,
    speed: 9.0,
    abilities: { STR: 14, DEX: 12, CON: 14, INT: 16, WIS: 16, CHA: 13 },
    actions: ['mire_claw_rake', 'fen_wisp_hex', 'willow_mist_shroud'],
    xpReward: 780,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'lantern_vial', parentBoneId: 'torso', position: Object.freeze({ x: 0.16, y: 0.0, z: 0.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#141610', eyelidHex: '#464d38' },
    mouth: { bone: 'head', lipHex: '#474f3b', backingHex: '#141610' },
    overlays: { eyeGlow01: 0.94, eyeGlowHex: '#baff29' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 16, primary: 'fabric', secondary: 'thatch', fixed: 'emissive_rune' },
  buildVisual: buildMistfenFenWitchBogHagVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
