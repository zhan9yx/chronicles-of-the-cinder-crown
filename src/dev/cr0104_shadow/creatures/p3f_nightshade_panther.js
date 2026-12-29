/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_nightshade_panther.js
 * Wave CR-02 P2 rebuild of shadow-prowler riding panther mount:
 * `c6_mnt_nightshade_panther` (Nightshade Saddled Shadow Panther).
 *
 * Micro-voxel craft (`vs = 0.024m`, ~1.12m tall x 2.15m long):
 * - Sleek velvety midnight-indigo / obsidian feline body (`fur`) with
 *   deterministic plum-violet ghost rosette clusters (zero `hash()` noise).
 * - Clean bare feline dorsal anatomy (zero baked saddlecloth, riding saddle,
 *   cinch, stirrups, harness, collar, or brow circlet — calibrated to
 *   `saddleSeat` (`y = 0.86m, z = -0.05m`) for decoupled swappable 3D saddles).
 * - Style A `eyeStyle: 'cornea'` (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
 *   bright emerald-gold vertical-slit feline eyes (`#7ee662`).
 * - Long sinuous balance tail, thick feline paws grounded at `y = 0..2`,
 *   `rawPruned === 0`, and 1 6-connected component per bone at LOD0 and LOD1.
 */

import {
  DEFAULT_MEGAFAUNA_LIMITS,
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../shared/megafaunaBeastRigKit.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'c6_mnt_nightshade_panther';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.024;

export const NAME_ZH = '夜影黑豹';
export const NAME_EN = 'Nightshade Saddled Shadow Panther';
export const LORE_ZH = '通体午夜靛黑泛暗紫幽纹的敏捷骑乘黑豹，裸背肌理流畅适配可切换独立坐垫，翠金竖瞳在夜幕中凌厉生辉，肉垫踏行悄无声息。';

export const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cat_felid',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'ApexRegal',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.56,
  moodTint: Object.freeze([0.49, 0.90, 0.38]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 30, 15]);
const EYE_CFG = Object.freeze({
  xStartAbs: 3,
  yEven: 36,
  zCornea: 34,
  widthX: 3,
  heightY: 2,
  depthZ: 3,
  eyeStyle: 'cornea',
  irisHex: 0x7ee662,
  pupilHex: 0x0f1a10,
  glintHex: 0xf4ffe8,
  lidHex: 0x1e2036,
  browHex: 0x343656,
  verticalSlit: true,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VOXEL_SIZE,
  xStartAbs: EYE_CFG.xStartAbs,
  yEven: EYE_CFG.yEven,
  zCornea: EYE_CFG.zCornea,
  widthX: EYE_CFG.widthX,
  heightY: EYE_CFG.heightY,
  depthZ: EYE_CFG.depthZ,
  eyeStyle: 'cornea',
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'VerticalSlit',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VOXEL_SIZE,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#161724',
  lashHex: '#0e0f18',
  lipHex: '#1c1824',
  backingHex: '#11101a',
  eyeGlow01: 0.52,
  eyeGlowHex: '#7ee662',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'canid',
  intelligenceTier: 'Medium',
  attackStyle: 'feline_pounce_rake',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'prowl',
  hearing: 'cat',
  strideHz: 1.58,
  breathHz: 0.40,
  breath: 0.002,
  sway: 0.056,
  lateral: 0.024,
  counter: 0.052,
  tailLag: 0.66,
  crestLag: 0.18,
  curiosity: 0.22,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.34,
});

export const MOTION_FIT = null;

const SADDLE_SEAT = Object.freeze({ y: 0.86, z: -0.05, parentBoneId: 'torso' });

const PANTHER_LIMITS = Object.freeze({
  ...DEFAULT_MEGAFAUNA_LIMITS,
  head: jointLimits('head', false, { rx: [-0.36, 0.42], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.58 }),
  tail: jointLimits('tail', false, { rx: [-0.42, 0.48], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.68 }),
});

// Deterministic bilateral flank rosette clusters for velvety shadow coat
const GHOST_ROSETTES = Object.freeze([
  [-15, 29],
  [-11, 25],
  [-6, 28],
  [2, 26],
  [8, 30],
  [13, 25],
  [16, 29],
]);

const T = Object.freeze({
  peltLit: makeTone('fur', 0x3b3d60, 0.02),
  peltMain: makeTone('fur', 0x22233b, 0.02),
  peltShade: makeTone('fur', 0x161726, 0.018),
  peltBelly: makeTone('fur', 0x2e3148, 0.018),
  peltDorsal: makeTone('fur', 0x1a1a2d, 0.018),
  rosetteViolet: makeTone('fur', 0x3e2d62, 0.02),
  whiskerSlate: makeTone('fur', 0x454a68, 0.018),
  earInner: makeTone('fur', 0x4c3658, 0.018),
  clawIvory: makeTone('ashlar', 0xe4dfd4, 0.016),
  fangIvory: makeTone('ashlar', 0xf0ebe0, 0.014),
  pawPad: makeTone('plaster', 0x1c1724, 0.014),
  nosePad: makeTone('plaster', 0x1e1826, 0.012),
});

const shadePantherBase = makeSegmentedShader({
  lit: T.peltLit,
  main: T.peltMain,
  shade: T.peltShade,
  belly: T.peltBelly,
  dorsal: T.peltDorsal,
  dorsalHalfW: 1.6,
  bellyThreshold: -0.46,
  litThreshold: 0.36,
  shadeThreshold: -0.22,
  mat: 'fur',
});

const shadePantherCoat = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  if (Math.abs(x) >= 4.2 && y >= 22 && y <= 33 && z >= -18 && z <= 18) {
    for (let i = 0; i < GHOST_ROSETTES.length; i += 1) {
      const [rz, ry] = GHOST_ROSETTES[i];
      const d = Math.hypot((z - rz) * 0.92, (y - ry) * 1.05);
      if (d >= 1.15 && d <= 2.25) {
        return { color: T.rosetteViolet(x, y, z), mat: 'fur' };
      }
    }
  }
  return shadePantherBase(x, y, z, nx, ny, nz);
};

export function buildNightshadePantherRig(id = ASSET_ID, ctx = {}) {
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);

  return buildMegafaunaRig({
    id,
    voxelSizeMeters: vs,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: PANTHER_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    saddleSeat: SADDLE_SEAT,
    sculpt(part) {
      // 1. TORSO: Sleek obsidian-indigo feline body & grounded paws (bare dorsal anatomy, zero baked saddle/tack)
      part('torso', 'root', [0, 27, 0], [-14, 0, -24], [14, 42, 24], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 26.8, z: -20.2, rx: 4.5, ry: 4.4, rz: 2.8, p: 2.0 },
            { x: 0, y: 27.6, z: -16.6, rx: 7.5, ry: 7.0, rz: 5.2, p: 2.2 },
            { x: 0, y: 26.8, z: -4.8, rx: 6.5, ry: 6.2, rz: 6.6, p: 2.25 },
            { x: 0, y: 28.2, z: 6.2, rx: 7.6, ry: 7.2, rz: 6.6, p: 2.25 },
            { x: 0, y: 29.0, z: 14.0, rx: 7.9, ry: 7.4, rz: 5.4, p: 2.2 },
            { x: 0, y: 28.6, z: 18.8, rx: 5.0, ry: 5.0, rz: 3.4, p: 2.0 },
          ],
          shadePantherCoat,
          'fur',
        );

        // Muscular sleek panther shoulder blades & crouching haunches
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 6.0, 27.8, 12.6, 3.0, 4.3, 4.4, shadePantherCoat, 'fur');
          h.ellipsoid(s * 5.8, 27.2, -14.8, 3.0, 4.5, 4.7, shadePantherCoat, 'fur');
        }

        // Four sleek muscular digitigrade feline legs grounded flush at y = 0..3
        const legs = [
          { x: -5.4, z: 12.6, hipY: 24.4, kneeY: 12.2, ankleY: 5.0, kneeZOff: 0.8, ankleZOff: -0.3, pawZOff: 1.5, rHip: [3.2, 3.6], rKnee: [2.4, 2.6], front: true },
          { x: 5.4, z: 12.6, hipY: 24.4, kneeY: 12.2, ankleY: 5.0, kneeZOff: 0.8, ankleZOff: -0.3, pawZOff: 1.5, rHip: [3.2, 3.6], rKnee: [2.4, 2.6], front: true },
          { x: -5.4, z: -14.2, hipY: 24.8, kneeY: 12.8, ankleY: 5.4, kneeZOff: -2.8, ankleZOff: -1.6, pawZOff: 0.0, rHip: [3.5, 4.0], rKnee: [2.4, 2.6], front: false },
          { x: 5.4, z: -14.2, hipY: 24.8, kneeY: 12.8, ankleY: 5.4, kneeZOff: -2.8, ankleZOff: -1.6, pawZOff: 0.0, rHip: [3.5, 4.0], rKnee: [2.4, 2.6], front: false },
        ];
        for (const lg of legs) {
          h.sculptBeastLeg({
            xHip: lg.x,
            zHip: lg.z,
            hipY: lg.hipY,
            kneeY: lg.kneeY,
            ankleY: lg.ankleY,
            kneeZOff: lg.kneeZOff,
            ankleZOff: lg.ankleZOff,
            pawZOff: lg.pawZOff,
            rHip: lg.rHip,
            rKnee: lg.rKnee,
            rLower: [2.0, 2.2],
            rAnkle: [1.9, 2.1],
            padH: 3,
            padRx: 2.5,
            padRz: 3.1,
            footStyle: 'paw',
            coatShade: shadePantherCoat,
            padShade: T.pawPad,
            clawShade: null,
            coatMat: 'fur',
            padMat: 'eyelid_skin',
            clawMat: 'ashlar',
          });
          // Three sleek 6-connected feline toe knuckles + ivory claws flush at y = 0..1
          const pz = Math.round(lg.z + lg.pawZOff);
          const lx = Math.round(lg.x);
          for (const dx of [-1, 0, 1]) {
            const cz = pz + (dx === 0 ? 3 : 2);
            h.point(lx + dx, 1, cz, T.peltMain, 'fur');
            h.point(lx + dx, 0, cz, T.pawPad, 'eyelid_skin');
            h.point(lx + dx, 0, cz + 1, T.clawIvory, 'ashlar');
            h.point(lx + dx, 1, cz + 1, T.clawIvory, 'ashlar');
          }
        }
      });

      // 2. HEAD: Sleek prowler neck (>= 10v torso overlap), broad skull & Style A bright emerald eyes (bare, zero baked collar)
      part('head', 'torso', [...HEAD_PIVOT], [-10, 20, 6], [10, 48, 42], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 29.8, z: 9.0, rx: 6.2, ry: 6.0, rz: 4.8, p: 2.2 },
            { x: 0, y: 32.8, z: 15.8, rx: 5.4, ry: 5.4, rz: 4.8, p: 2.2 },
            { x: 0, y: 35.6, z: 22.8, rx: 5.0, ry: 4.8, rz: 4.6, p: 2.2 },
          ],
          shadePantherCoat,
          'fur',
        );

        // Broad sleek panther cranium & prowler cheekbones
        h.superEllipsoid(0, 36.8, 28.6, 6.4, 5.1, 5.4, 2.2, shadePantherCoat, 'fur');
        h.superEllipsoid(0, 36.6, 31.2, 6.3, 4.5, 4.0, 2.2, shadePantherCoat, 'fur');

        // Broad rounded-tip alert feline panther ears (distinctly big-cat proportions)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.2, y: 40.2, z: 26.8, rx: 1.8, ry: 2.0, rz: 1.6, p: 2.0 },
              { x: s * 4.9, y: 43.0, z: 26.6, rx: 1.4, ry: 1.6, rz: 1.25, p: 2.0 },
            ],
            (x, y, z) => (
              z >= 27.2 && y <= 43.0 ? { color: T.earInner(x, y, z), mat: 'fur' }
                : { color: T.peltDorsal(x, y, z), mat: 'fur' }
            ),
            'fur',
          );
        }

        // Low sculpted feline muzzle, whisker pads, dark nose & ivory fangs
        h.superEllipsoid(0, 33.2, 35.4, 3.6, 2.5, 3.4, 2.25, (x, y, z, nx, ny, nz) => {
          if (z >= 35.6 && y <= 34 && Math.abs(x) >= 1.2) return { color: T.whiskerSlate(x, y, z), mat: 'fur' };
          return shadePantherCoat(x, y, z, nx, ny, nz);
        }, 'fur');
        h.box(-1, 33, 38, 1, 34, 39, T.nosePad, 'eyelid_skin');
        h.superEllipsoid(0, 30.8, 34.4, 2.5, 1.7, 3.2, 2.2, T.peltShade, 'fur');
        for (const s of [-1, 1]) {
          h.box(s * 2, 30, 36, s * 2, 32, 36, T.fangIvory, 'ashlar');
        }

        // Style A bright emerald-gold vertical-slit eyes (`eye_cornea` ID 30) placed last
        h.placeForwardEyePair(EYE_CFG);
        // Round protruding outer eyelid corners naturally back into the panther temples
        for (const s of [-1, 1]) {
          h.clearBox(s * 6, 35, 35, s * 7, 38, 35);
          h.point(s * 6, 37, 34, T.peltMain, 'fur');
          h.point(s * 6, 36, 34, T.peltMain, 'fur');
        }
      });

      // 3. TAIL: Long sinuous balancing panther tail curving gracefully low-to-high
      part('tail', 'torso', [0, 26, -16], [-6, 12, -52], [6, 32, -14], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 26.8, z: -15.2, rx: 2.5, ry: 2.4, rz: 2.6, p: 2.1 },
            { x: 0, y: 22.8, z: -23.6, rx: 2.2, ry: 2.2, rz: 2.4, p: 2.1 },
            { x: 0, y: 17.6, z: -32.8, rx: 2.0, ry: 2.0, rz: 2.2, p: 2.0 },
            { x: 0, y: 15.8, z: -41.4, rx: 1.9, ry: 1.9, rz: 2.1, p: 2.0 },
            { x: 0, y: 20.4, z: -47.4, rx: 1.85, ry: 1.85, rz: 2.0, p: 2.0 },
            { x: 0, y: 26.2, z: -49.2, rx: 1.65, ry: 1.75, rz: 1.75, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz, t) => {
            if (t > 0.84) return { color: T.peltDorsal(x, y, z), mat: 'fur' };
            if (Math.sin(z * 0.6) > 0.65 && t > 0.15) return { color: T.rosetteViolet(x, y, z), mat: 'fur' };
            return shadePantherBase(x, y, z, nx, ny, nz);
          },
          'fur',
        );
      });
    },
  });
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.26, y: 0.0, z: -1.24 }),
  max: Object.freeze({ x: 0.26, y: 1.13, z: 0.96 }),
});

export function buildVisual(ctx = {}) {
  return buildNightshadePantherRig(ASSET_ID, ctx);
}

export function build(ctx = {}) {
  return buildNightshadePantherRig(ASSET_ID, ctx);
}

const BASE_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: NAME_ZH,
  nameEn: NAME_EN,
  lore: LORE_ZH,
  category: 'creature',
  rigCategory: 'quadruped',
  vs: VOXEL_SIZE,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  saddleSeat: SADDLE_SEAT,
  tags: ['pets', 'mount', 'creature', 'shadow_panther', 'feline_mount', 'night_scout'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  sculptArchetype: 'shadow_panther',
  defaultPolityId: 'concord_emerald_bough',
  combatStats: Object.freeze({ level: 5, maxHp: 58, ac: 16, speed: 11.6 }),
  createInstance: BASE_ENTRY.createInstance,
  build,
});

export function createInstance(ctx = {}) {
  return BASE_ENTRY.createInstance(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
