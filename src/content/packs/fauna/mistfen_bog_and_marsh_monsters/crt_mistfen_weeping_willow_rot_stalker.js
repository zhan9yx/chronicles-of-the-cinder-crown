/**
 * @file src/content/packs/fauna/mistfen_bog_and_marsh_monsters/crt_mistfen_weeping_willow_rot_stalker.js
 * Mistfen Weeping Willow Rot Stalker (`crt_mistfen_weeping_willow_rot_stalker`).
 * Biome: `mistfen_willow_mire` (vs = 0.032m).
 *
 * Towering bog-wood & drooping-moss swamp treant stalker (`biped`, 6 meshed bones, 14 drawCalls):
 * - Massive twisted bog-oak bark torso (`timber`) with hollowed glowing pale-jade
 *   heartwood chest cavity (`emissive_rune`) and thick 2-3 vox cascading weeping-
 *   willow moss drapes (`foliage`) sweeping over hunched shoulders and back.
 * - Ancient split-stump head (`head`) crowned with sweeping crooked dead-wood
 *   boughs (`timber`), flanking willow-moss curtains (`foliage`), and a deeply
 *   carved hollowed knotwood face blazing pale-jade `emissive_rune` eyes & maw.
 * - Huge sweeping clawed gnarled arms (`timber` + `foliage` moss fringes) and
 *   colossal peat-soil encrusted buttress root legs (`timber` + `soil`) grounded
 *   3 vox thick at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildMistfenCreatureEntry,
  buildMistfenCreatureRig,
  hash3,
} from './mistfenRigKit.js';

export const ASSET_ID = 'crt_mistfen_weeping_willow_rot_stalker';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'emissive_rune', 'soil', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'treant_rot_stalker',
  archetype: 'towering_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'AncientMireGuardian',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.9,
  moodTint: Object.freeze([0.42, 0.98, 0.78]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.192, 0.256, 0.256]),
      max: Object.freeze([-0.064, 0.352, 0.384]),
    }),
    center: Object.freeze([-0.128, 0.304, 0.32]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#63f5c4',
    eyelidHex: '#261e17',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.064, 0.256, 0.256]),
      max: Object.freeze([0.192, 0.352, 0.384]),
    }),
    center: Object.freeze([0.128, 0.304, 0.32]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#63f5c4',
    eyelidHex: '#261e17',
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
  'roar',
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
  strideHz: 0.68,
  sway: 0.048,
  lateral: 0.022,
  counter: 0.08,
  crestLag: 0.22,
  breathHz: 0.26,
  breath: 0.012,
  curiosity: 0.18,
  windup: 0.5,
  strike: 0.2,
  recovery: 0.58,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'willow_stalker_jade_moss',
    look: Object.freeze({ form: 'jade_moss', biome: BIOME_ID }),
    summaryZh: '幽玉垂柳腐行者：水浸黑橡腐木、厚垂青柳苔帘、泥炭巨根足与苍翠鬼眼',
  }),
  Object.freeze({
    id: 'willow_stalker_pale_lichen',
    look: Object.freeze({ form: 'pale_lichen', biome: BIOME_ID }),
    summaryZh: '苍苔枯柳腐行者：霜灰枯柳木、苍青地衣长蔓、湿淤盘根与冰玉心核',
  }),
]);

const P_JADE = Object.freeze({
  barkDeep: paint('timber', 0x211a14, { plankW: 3, plankLen: 16, variance: 0.07 }),
  barkMid: paint('timber', 0x3d3124, { plankW: 3, plankLen: 16, variance: 0.07 }),
  barkRidge: paint('timber', 0x635847, { plankW: 3, plankLen: 14, variance: 0.06 }),
  rotTip: paint('timber', 0x8c826b, { plankW: 2, plankLen: 10, variance: 0.05 }),
  hollowDark: 0x12100d,
  willowDeep: paint('plaster', 0x1b3820, { variance: 0.07 }),
  willowMid: paint('plaster', 0x366334, { variance: 0.07 }),
  willowLit: paint('plaster', 0x6c9c51, { variance: 0.06 }),
  willowTip: paint('plaster', 0x99b86c, { variance: 0.05 }),
  peatDeep: paint('plaster', 0x211b14, { variance: 0.07 }),
  peatMid: paint('plaster', 0x3b3023, { variance: 0.07 }),
  peatLit: paint('plaster', 0x544432, { variance: 0.06 }),
  jadeDeep: 0x14705d,
  jadeMid: 0x45e8b2,
  jadeCore: 0xd4fff0,
});

const P_LICHEN = Object.freeze({
  ...P_JADE,
  barkDeep: paint('timber', 0x292622, { plankW: 3, plankLen: 16, variance: 0.06 }),
  barkMid: paint('timber', 0x4d4942, { plankW: 3, plankLen: 16, variance: 0.06 }),
  barkRidge: paint('timber', 0x7d7a6f, { plankW: 3, plankLen: 14, variance: 0.06 }),
  willowMid: paint('plaster', 0x4d7362, { variance: 0.07 }),
  willowLit: paint('plaster', 0x84ab96, { variance: 0.06 }),
  willowTip: paint('plaster', 0xb3c9b7, { variance: 0.05 }),
  jadeMid: 0x69f0d7,
});

const STALKER_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.24, 0.28], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.72 }),
  arm_L: jointLimits('limb', false, { rx: [-1.35, 1.05], ry: [-0.7, 0.7], rz: [-0.8, 0.32], bend: 1.35 }),
  arm_R: jointLimits('limb', false, { rx: [-1.35, 1.05], ry: [-0.7, 0.7], rz: [-0.32, 0.8], bend: 1.35 }),
  leg_L: jointLimits('limb', false, { rx: [-0.62, 0.62], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.72 }),
  leg_R: jointLimits('limb', false, { rx: [-0.62, 0.62], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.72 }),
});

function attachStalkerMotion(handle) {
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const attackT = Number.isFinite(params?.attackElapsed) ? params.attackElapsed : actionT;
    const creak = Math.sin(t * 1.4);

    for (const [name, joint] of Object.entries(handle.joints)) {
      const p = joint.position;
      const r = joint.rotation;
      const b = joint.pivotLocal;
      p.x = b.x; p.y = b.y; p.z = b.z;
      r.x = 0; r.y = 0; r.z = 0;
      const side = name.endsWith('_L') ? -1 : 1;

      if (name === 'root') continue;

      if (clip === 'idle' || clip === 'guard') {
        if (name === 'torso') { r.x = 0.08 + 0.025 * creak; r.y = 0.05 * Math.sin(t * 0.7); }
        else if (name === 'head') { r.x = -0.05 - 0.02 * creak; r.y = 0.14 * Math.sin(t * 0.9); }
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -0.14 + 0.04 * creak; r.z = side * (0.08 + 0.03 * creak); }
      } else if (clip === 'walk' || clip === 'run') {
        const pace = clip === 'run' ? 4.2 : 2.3;
        const amp = clip === 'run' ? 0.42 : 0.28;
        const sw = Math.sin(t * pace + (side < 0 ? Math.PI : 0));
        if (name === 'torso') {
          p.y += VS * (clip === 'run' ? 1.0 : 0.5) * Math.abs(Math.sin(t * pace));
          r.x = clip === 'run' ? 0.18 : 0.1;
          r.z = 0.06 * Math.sin(t * pace);
        } else if (name === 'head') { r.x = -0.12; r.y = -0.08 * Math.sin(t * pace); }
        else if (name === 'leg_L' || name === 'leg_R') { r.x = amp * sw; }
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -amp * 0.85 * sw - 0.1; }
      } else if (clip === 'attack' || clip === 'attack_claw_l' || clip === 'attack_claw_r') {
        const ph = (((attackT % 1.3) + 1.3) % 1.3) / 1.3;
        const slam = ph < 0.42 ? -Math.sin((ph / 0.42) * Math.PI * 0.5) : Math.sin(((ph - 0.42) / 0.58) * Math.PI);
        const useL = clip === 'attack' || clip === 'attack_claw_l';
        const useR = clip === 'attack' || clip === 'attack_claw_r';
        if (name === 'torso') r.x = 0.22 * slam;
        else if (name === 'arm_L' && useL) { r.x = -1.1 + 1.4 * Math.max(0, slam); r.z = -0.22; }
        else if (name === 'arm_R' && useR) { r.x = -1.1 + 1.4 * Math.max(0, slam); r.z = 0.22; }
      } else if (clip === 'roar' || clip === 'special') {
        const pulse = Math.sin(actionT * 3.8);
        if (name === 'torso') r.x = -0.16;
        else if (name === 'head') r.x = -0.26;
        else if (name === 'arm_L' || name === 'arm_R') { r.x = -0.9 - 0.12 * pulse; r.z = side * (0.48 + 0.1 * pulse); }
      } else if (clip === 'backstep') {
        const hop = Math.abs(Math.sin(actionT * 4.0));
        if (name === 'torso') { p.y += VS * 0.8 * hop; p.z -= VS * 0.7 * hop; }
      } else if (clip === 'hit_flinch' || clip === 'stagger') {
        const wob = Math.sin(actionT * 6.0);
        if (name === 'torso') { r.x = -0.16; r.z = 0.08 * wob; }
        else if (name === 'head') r.y = 0.16 * wob;
      } else if (clip === 'sleep') {
        if (name === 'torso') { p.y -= VS * 5.0; r.x = 0.22; }
        else if (name === 'head') r.x = 0.28;
      } else if (clip === 'death') {
        const fall = Math.min(1, Math.max(0, actionT / 0.95));
        const e = fall * fall * (3 - 2 * fall);
        if (name === 'torso') { r.x = 1.18 * e; p.y -= VS * 14.0 * e; }
      }

      if (joint.object3D) {
        joint.object3D.rotation.set(r.x, r.y, r.z);
        joint.object3D.position.set(p.x, p.y, p.z);
      }
    }
    return true;
  };
}

export function buildMistfenWeepingWillowRotStalkerVisual(ctx = {}) {
  const form = ctx.look?.form || 'jade_moss';
  const pal = form === 'pale_lichen' ? P_LICHEN : P_JADE;

  return buildMistfenCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: STALKER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachStalkerMotion,
    sculpt(part) {
      // 1. Massive twisted bog-wood bark trunk + glowing jade heartwood core + thick weeping moss drapes (3 draws)
      part('torso', 'root', [0, 30, 0], [-26, 16, -20], [26, 66, 20], 'timber', ({ superellipsoid, ellipsoid, rod, box }) => {
        const barkCol = (x, y, z) => {
          const grain = Math.sin(Math.atan2(z, x) * 9.0 + Math.sin(y * 0.14) * 1.1) + hash3(x, Math.floor(y / 3), z, 13) * 0.35;
          if (grain > 0.65) return pal.barkRidge(x, y, z);
          return grain < -0.45 ? pal.barkDeep(x, y, z) : pal.barkMid(x, y, z);
        };
        // Twisted wide ancient waist & stooped broad upper trunk
        superellipsoid(0, 30.0, -1.0, 11.2, 11.8, 9.4, 2.15, barkCol, 'timber');
        superellipsoid(0, 48.0, 1.5, 16.0, 13.0, 11.4, 2.2, barkCol, 'timber');
        // Massive gnarled bog-oak shoulder ridge humps
        for (const s of [-1, 1]) {
          ellipsoid(s * 14.0, 56.5, 1.0, 7.6, 5.8, 8.2, barkCol, 'timber');
        }
        // Thick twisted neck stump collar
        box(-6, 56, -2, 6, 64, 9, pal.barkMid, 'timber');

        // Hollowed chest knotwood recess glowing eerie pale-jade heartwood (`emissive_rune`, 2+ vox thick!)
        ellipsoid(0, 45.0, 10.6, 4.6, 6.2, 2.4, pal.hollowDark, 'timber');
        ellipsoid(0, 45.0, 11.6, 3.0, 4.8, 1.8, (x, y) => {
          const d = Math.hypot(x * 1.1, (y - 45.0) * 0.65);
          if (d < 1.2) return pal.jadeCore;
          return d < 2.2 ? pal.jadeMid : pal.jadeDeep;
        }, 'emissive_rune');
        // Jagged rib-bark framing bars across heartwood glow
        for (const ry of [43, 47]) {
          box(-4, ry, 13, -2, ry, 13, pal.barkDeep, 'timber');
          box(2, ry, 13, 4, ry, 13, pal.barkDeep, 'timber');
        }

        // Lush mossy upper back crown & thick 2-3 vox cascading weeping-willow moss curtains (`foliage`)
        const mossCol = (x, y, z) => {
          const strand = Math.sin(x * 0.9 + z * 0.5);
          if (y <= 28) return pal.willowTip(x, y, z);
          if (y >= 56 || strand > 0.4) return pal.willowLit(x, y, z);
          return hash3(x, y, z, 43) > 0.5 ? pal.willowMid(x, y, z) : pal.willowDeep(x, y, z);
        };
        ellipsoid(0, 58.0, -3.5, 16.5, 4.4, 9.6, mossCol, 'foliage');
        // Cascading staggered weeping willow curtains (radius 1.7-2.2 -> 3-4 vox thick, indestructible at LOD1!)
        const backDrapes = [
          [-15.0, 56.0, -2.0, 26.0],
          [-10.0, 57.5, -8.5, 22.0],
          [-4.0, 58.5, -10.0, 25.0],
          [3.5, 58.5, -10.0, 23.0],
          [10.0, 57.5, -8.5, 27.0],
          [15.0, 56.0, -2.0, 25.0],
        ];
        for (const [dx, yTop, dz, yBot] of backDrapes) {
          rod(
            [
              [dx, yTop, dz, 2.2],
              [dx * 1.04, (yTop + yBot) * 0.5, dz - 1.6, 1.9],
              [dx * 0.98, yBot, dz - 1.0, 1.5],
            ],
            mossCol,
            'foliage',
          );
        }
      });

      // 2. Towering split willow-stump head, sweeping dead-wood antler boughs, blazing pale-jade hollowed face (3 draws)
      part('head', 'torso', [0, 62, 4], [-22, 56, -16], [22, 90, 20], 'timber', ({ ellipsoid, rod, clearBox, point, box }) => {
        // Tall hollowed twisted ancient willow stump skull centered strictly at x = -0.5!
        ellipsoid(-0.5, 69.0, 4.5, 7.6, 10.0, 7.6, (x, y, z) => {
          const grain = Math.sin(Math.atan2(z, x) * 8.0 + Math.sin(y * 0.16) * 0.9);
          return grain > 0.45 ? pal.barkRidge(x, y, z) : grain < -0.35 ? pal.barkDeep(x, y, z) : pal.barkMid(x, y, z);
        }, 'timber');
        // Recessed hollowed dark face cavity carved cleanly facing +Z
        clearBox(-6, 61, 10, 5, 73, 15);
        ellipsoid(-0.5, 67.5, 7.0, 5.2, 6.2, 3.0, pal.hollowDark, 'timber');

        // Blazing pale-jade `emissive_rune` hollowed eyes (exact 1x1x2 LOD1 cells, symmetric around x = -0.5!)
        for (let y = 68; y <= 69; y += 1) {
          for (let z = 9; z <= 11; z += 1) {
            const col = z === 11 && y === 69 ? pal.jadeCore : z === 9 ? pal.jadeDeep : pal.jadeMid;
            point(-4, y, z, col, 'eye_luminous');
            point(-3, y, z, col, 'eye_luminous');
            point(2, y, z, col, 'eye_luminous');
            point(3, y, z, col, 'eye_luminous');
          }
        }
        // Fierce gnarled knotwood brow notch overhanging center slightly without blocking eye cells
        box(-2, 70, 9, 1, 71, 11, pal.hollowDark, 'timber');

        // Jagged blazing pale-jade hollowed spirit maw carved with dark bark fang ridges!
        for (let x = -4; x <= 3; x += 1) {
          const dip = (x === -4 || x === 3) ? 1 : 0;
          for (let y = 61 + dip; y <= 64 - dip; y += 1) {
            const toothMask = (y === 64 && (x === -2 || x === 1)) || (y === 61 && (x === -1 || x === 0));
            if (toothMask) {
              point(x, y, 10, pal.hollowDark, 'timber');
              continue;
            }
            point(x, y, 9, y === 62 || y === 63 ? pal.jadeCore : pal.jadeMid, 'emissive_rune');
            point(x, y, 10, y === 62 || y === 63 ? pal.jadeCore : pal.jadeMid, 'emissive_rune');
          }
        }

        // Sweeping gnarled dead-wood antler boughs rising dramatically out of crown!
        for (const s of [-1, 1]) {
          const bx = -0.5 + s * 4.5;
          rod(
            [
              [bx, 76.0, 2.5, 2.4],
              [bx + s * 6.0, 81.0, 0.5, 2.1],
              [bx + s * 11.5, 85.0, -2.5, 1.85],
              [bx + s * 15.0, 88.5, -1.5, 1.5],
            ],
            (_x, _y, _z, t) => (t > 0.72 ? pal.rotTip(0, 0, 0) : t > 0.35 ? pal.barkRidge(0, 0, 0) : pal.barkDeep(0, 0, 0)),
            'timber',
          );
          // Secondary tall crooked crown spire
          rod(
            [
              [bx + s * 4.5, 79.5, 1.0, 1.8],
              [bx + s * 6.5, 86.0, 3.0, 1.55],
            ],
            pal.barkRidge,
            'timber',
          );
        }

        // Full cascading weeping willow moss veil across crown, sides & continuous back (zero helmet slot!)
        const headMoss = (x, y, z) => (y <= 60 ? pal.willowTip(x, y, z) : y >= 76 ? pal.willowLit(x, y, z) : pal.willowMid(x, y, z));
        ellipsoid(-0.5, 78.0, 0.0, 9.4, 3.6, 8.2, headMoss, 'foliage');
        // Solid continuous mossy back cascade draping seamlessly into upper back willow cloak
        ellipsoid(-0.5, 68.5, -5.0, 7.2, 8.8, 3.0, headMoss, 'foliage');
        for (const s of [-1, 1]) {
          rod(
            [
              [-0.5 + s * 8.2, 76.5, 2.0, 2.1],
              [-0.5 + s * 9.8, 66.5, 1.5, 1.85],
              [-0.5 + s * 10.2, 57.0, 0.5, 1.55],
            ],
            headMoss,
            'foliage',
          );
          rod(
            [
              [-0.5 + s * 5.2, 77.5, -5.5, 2.3],
              [-0.5 + s * 5.8, 67.0, -7.2, 2.1],
              [-0.5 + s * 5.6, 57.5, -8.2, 1.85],
            ],
            headMoss,
            'foliage',
          );
        }
        // Central thick back moss curtain tying left & right head veils seamlessly
        rod(
          [
            [-0.5, 77.5, -6.5, 2.4],
            [-0.5, 67.0, -8.0, 2.2],
            [-0.5, 57.0, -8.8, 1.9],
          ],
          headMoss,
          'foliage',
        );
      });

      // 3-4. Massive gnarled bog-wood arms draped in willow moss curtains + huge root claws (`timber` + `foliage`)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const ax0 = Math.min(s * 12, s * 36);
        const ax1 = Math.max(s * 12, s * 36);
        part(`arm_${side}`, 'torso', [s * 16, 54, 0], [ax0, 12, -10], [ax1, 62, 22], 'timber', ({ rod, ellipsoid }) => {
          rod(
            [
              [s * 15.5, 54.0, 0.0, 5.6],
              [s * 24.0, 45.0, 0.5, 5.0],
              [s * 26.5, 32.0, 5.0, 4.8],
              [s * 25.5, 21.0, 10.5, 5.2],
            ],
            (x, y, z) => (Math.sin(y * 0.35 + x * 0.25) > 0.3 ? pal.barkRidge(x, y, z) : pal.barkMid(x, y, z)),
            'timber',
          );
          // Broad knotted root-hand palm
          ellipsoid(s * 25.5, 19.5, 12.0, 5.2, 4.2, 4.8, pal.barkDeep, 'timber');
          // 4 massive curved twisted root-claw fingers
          for (const ox of [-3.6, -1.2, 1.2, 3.6]) {
            rod(
              [
                [s * 25.5 + ox, 19.0, 14.0, 1.45],
                [s * 25.5 + ox * 1.15, 15.5, 18.2, 1.25],
              ],
              (_x, _y, _z, t) => (t > 0.55 ? pal.rotTip(0, 0, 0) : pal.barkDeep(0, 0, 0)),
              'timber',
            );
          }

          // Thick cascading weeping-willow moss curtains hanging beneath shoulder & forearm (`foliage`)
          for (const [mx, my, mz, yEnd] of [
            [s * 18.5, 56.0, 1.0, 34.0],
            [s * 22.0, 48.0, 1.5, 26.0],
            [s * 26.8, 43.0, 2.5, 22.0],
            [s * 27.8, 35.0, 6.0, 20.0],
          ]) {
            rod(
              [
                [mx, my, mz, 2.2],
                [mx + s * 1.1, (my + yEnd) * 0.5, mz - 0.8, 1.9],
                [mx + s * 0.6, yEnd, mz - 1.2, 1.55],
              ],
              (x, y, z) => (y <= yEnd + 5 ? pal.willowTip(x, y, z) : y >= my - 5 ? pal.willowLit(x, y, z) : pal.willowMid(x, y, z)),
              'foliage',
            );
          }
        });
      }

      // 5-6. Colossal twisted bog-wood root legs encrusted with dark peat-bog soil (`timber` + `soil`, y = 0..2!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx0 = Math.min(s * 2, s * 22);
        const lx1 = Math.max(s * 2, s * 22);
        part(`leg_${side}`, 'torso', [s * 9, 26, -1], [lx0, 0, -14], [lx1, 30, 16], 'timber', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [s * 9.0, 26.5, -1.0, 5.6],
              [s * 10.5, 15.0, -0.5, 5.0],
              [s * 11.0, 5.0, 0.5, 5.6],
            ],
            (x, y, z) => (y >= 16 ? pal.barkRidge(x, y, z) : pal.barkMid(x, y, z)),
            'timber',
          );
          // Heavy dark peat-bog soil clumps clinging around ankles & knees (`soil`)
          ellipsoid(s * 11.0, 6.5, 0.5, 6.4, 4.4, 6.4, (x, y, z) => (
            y >= 8 ? pal.peatLit(x, y, z) : hash3(x, y, z, 59) > 0.5 ? pal.peatMid(x, y, z) : pal.peatDeep(x, y, z)
          ), 'soil');
          // Wide splayed gripping buttress roots planted rock-solid y = 0..2!
          box(s < 0 ? -16 : 5, 0, -8, s < 0 ? -5 : 16, 2, 7, pal.barkDeep, 'timber');
          for (const [rx, rz] of [[s * 6, 11], [s * 11, 13], [s * 16, 10], [s * 14, -10]]) {
            rod(
              [
                [s * 10.5, 4.0, 0.0, 2.0],
                [rx, 1.0, rz, 1.6],
              ],
              (x, y, z) => (y <= 1 && Math.abs(z) >= 8 ? pal.peatDeep(x, y, z) : pal.barkDeep(x, y, z)),
              'soil',
            );
            box(Math.round(rx) - 1, 0, Math.round(rz) - 1, Math.round(rx) + 1, 1, Math.round(rz) + 1, pal.peatMid, 'soil');
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildMistfenCreatureEntry({
  id: ASSET_ID,
  name: '雾沼垂柳腐行者',
  nameEn: 'Mistfen Weeping Willow Rot Stalker',
  lore: '高耸于迷雾柳沼深处的古柳树妖腐行者，扭曲黑橡木躯干披垂厚重苍翠柳苔长帘，空洞树瘤面孔燃着幽玉磷火，盘根巨爪沾满深褐泥炭。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['mistfen_willow_mire'],
  tier: 4,
  rigCategory: 'biped',
  sizeTier: 'towering_treant_stalker',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.008, y: 0, z: -0.528 }),
    max: Object.freeze({ x: 1.008, y: 2.88, z: 0.528 }),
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
      tag: 'mistfen_willow_stalker_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.96, y: 0, z: -0.52 }),
        max: Object.freeze({ x: 0.96, y: 2.86, z: 0.64 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 120,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'monster', 'treant', 'willow', 'swamp', 'biped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 8,
    maxHp: 186,
    ac: 15,
    speed: 8.0,
    abilities: { STR: 22, DEX: 8, CON: 20, INT: 9, WIS: 14, CHA: 8 },
    actions: ['root_cleave', 'weeping_mire_snare', 'jade_hollow_wail'],
    xpReward: 1320,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.29, z: 0.35 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'heartwood', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.48, z: 0.38 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#12100d', eyelidHex: '#261e17' },
    mouth: { bone: 'head', lipHex: '#3d3124', backingHex: '#12100d' },
    overlays: { eyeGlow01: 0.9, eyeGlowHex: '#63f5c4' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'timber', secondary: 'foliage', fixed: 'emissive_rune' },
  buildVisual: buildMistfenWeepingWillowRotStalkerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
