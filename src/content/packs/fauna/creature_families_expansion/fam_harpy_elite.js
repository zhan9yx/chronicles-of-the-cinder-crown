/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_harpy_elite.js
 * Wave CR-03 clean micro-voxel rebuild (`0.024m/v`) using `mythicHumanoidRigKit.js`.
 *
 * Asset: `cfam_harpy_elite` (风暴羽后鹰身女妖 / Stormplume Harpy Queen)
 * Regal stormplume harpy sovereign (~1.92m tall):
 * - Athletic tapered siren torso (`sculptHumanoidTorso`) armored in sculpted gilded-bronze
 *   breastplate and collarbone plundered jewel necklace (`brass`/`forged_metal`/`emissive_rune`).
 * - Fierce crowned siren-raptor visage (`skin_living`/`feather`) with **Style A `eye_cornea`
 *   (ID 30) + `eyelid_skin` (ID 31)** golden raptor eyes (`#f2b830`), sculpted aquiline beak,
 *   swept dark-plumed crest hair, and tall ornate bronze feather-crown.
 * - Thick 2-4 voxel layered storm-black & gilded raptor wings (`wing_L`/`wing_R`) folded
 *   majestically back along `-Z` (zero 1v sheets!) driving `preen` and `fly_flap` animations,
 *   plus sweeping layered tail plumes (`tail`).
 * - Steel-armored raptor greaves and grounded 3-talon feet (`footStyle: 'talon'`) flush at `y = 0..2`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildMythicEntry,
  buildMythicHumanoidRig,
  computeForwardEyeSockets,
  createMythicExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/mythicHumanoidRigKit.js';

export const ASSET_ID = 'cfam_harpy_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'feather',
  'skin_living',
  'scale',
  'brass',
  'iron',
  'forged_metal',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bird_raptor',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'storm_crest']);
const SPECIALTIES = Object.freeze(['gale_matriarch', 'cliff_reaver', 'thunder_siren']);
const REGIONAL_COATS = Object.freeze([null, 'canyon_amber']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'harpy',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  const roles = rank === 'specialist' ? SPECIALTIES : [null];
  for (const specialty of roles) {
    for (const form of FORMS) {
      for (const regional of REGIONAL_COATS) {
        const tuple = Object.freeze({
          familyId: 'harpy',
          rank,
          specialty,
          form,
          regional,
        });
        ALL_COVERED_LOOKS.push(tuple);
        if (!(specialty === null && regional === null)) {
          EXPLICIT_LOOKS.push(tuple);
        }
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'harpy',
  speciesId: 'harpy',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: REGIONAL_COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'harpy',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack_wing_gust',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.38,
  nightGlow: 0.22,
  moodTint: 'amber_raptor',
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = [0, 62, 1];
const EYE_SPEC = Object.freeze({
  xStartAbs: 2,
  yEven: 64,
  zCornea: 7,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'cornea',
  irisHex: 0xf2b830,
  eyelidHex: 0x62483c,
  pupilShape: 'Round',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMythicExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#62483c',
  lashHex: '#181a28',
  lipHex: '#4a352c',
  backingHex: '#1c1412',
  eyeGlow01: 0.25,
  eyeGlowHex: '#f2b830',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'avian',
  bendSign: -1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['preen', 'doze', 'flee_panic']),
  wingBind: 'folded',
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.5,
  sway: 0.052,
  lateral: 0.032,
  counter: 0.072,
  wingAsymmetry: 0.06,
  glideRatio: 0.34,
  tailLag: 0.44,
  crestLag: 0.24,
  breathHz: 0.44,
  breath: 0.002,
  curiosity: 0.18,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.4,
  availableActions: AVAILABLE_ACTIONS,
});

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.26, 0.28], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.34 }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.2, 0.2], bend: 0.38 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.44], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.62 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.48], ry: [-0.78, 0.78], rz: [-0.28, 0.28], bend: 0.92 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.42, 0.88], ry: [-0.48, 0.48], rz: [-0.58, 0.32], bend: 1.48 }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.25, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2], bend: 1.28 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.42, 0.88], ry: [-0.48, 0.48], rz: [-0.32, 0.58], bend: 1.48 }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.25, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2], bend: 1.28 }),
  wing_L: jointLimits('wing_L', false, { rx: [-0.52, 0.52], ry: [-0.58, 0.58], rz: [-0.95, 0.62], bend: 0.96 }),
  wing_R: jointLimits('wing_R', false, { rx: [-0.52, 0.52], ry: [-0.58, 0.58], rz: [-0.62, 0.95], bend: 0.96 }),
  tail: jointLimits('tail', false, { rx: [-0.32, 0.38], ry: [-0.36, 0.36], rz: [-0.24, 0.24], bend: 0.42 }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.76, 0.68], ry: [-0.2, 0.2], rz: [-0.16, 0.16], bend: 0.8 }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.18, 0.88], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.9 }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.76, 0.68], ry: [-0.2, 0.2], rz: [-0.16, 0.16], bend: 0.8 }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.18, 0.88], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.9 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  bendSign: Object.freeze({ L: -1, R: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower']),
      at: Object.freeze([0, -18 * VS, 2.0 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower']),
      at: Object.freeze([0, -18 * VS, 2.0 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  plumeDark: 0x1a1e2c,
  plumeMid: 0x2f3a52,
  plumeLit: 0x485878,
  plumeGold: 0xd09b38,
  plumeGoldLit: 0xecc464,
  plumeAmber: 0xb8682c,
  plumeAmberLit: 0xdc9448,
  plumeCream: 0xdccaa8,
  canyonDark: 0x3b261c,
  canyonMid: 0x6e4328,
  canyonLit: 0x9c6238,
  skinLit: 0xcba892,
  skinMain: 0xb48f78,
  skinShade: 0x866552,
  hairDark: 0x161824,
  hairHighlight: 0x2a3146,
  bronzeShade: 0x7e5528,
  bronzeMain: 0xaa783a,
  bronzeLit: 0xdfba58,
  steelDark: 0x384252,
  steelMid: 0x5c6b80,
  steelLit: 0x8d9eb4,
  scaleDark: 0x473d34,
  scaleMain: 0x645648,
  scaleLit: 0x847260,
  beakGold: 0xd6a03e,
  beakTip: 0x4a3826,
  gemSapphire: 0x3ec6ff,
  gemRuby: 0xf43f5e,
  gemEmerald: 0x34d399,
  gemAmber: 0xf8c03c,
  irisHex: 0xf2b830,
  pupilHex: 0x140e0a,
  glintHex: 0xfff8dc,
  lidHex: 0x62483c,
  browHex: 0x181a28,
});

const TONES = Object.freeze({
  plumeDark: makeTone('fur', PAL.plumeDark, 0.016),
  plumeMid: makeTone('fur', PAL.plumeMid, 0.018),
  plumeLit: makeTone('fur', PAL.plumeLit, 0.018),
  plumeGold: makeTone('fur', PAL.plumeGold, 0.016),
  plumeGoldLit: makeTone('fur', PAL.plumeGoldLit, 0.014),
  plumeAmber: makeTone('fur', PAL.plumeAmber, 0.016),
  plumeAmberLit: makeTone('fur', PAL.plumeAmberLit, 0.014),
  plumeCream: makeTone('fur', PAL.plumeCream, 0.014),
  canyonDark: makeTone('fur', PAL.canyonDark, 0.016),
  canyonMid: makeTone('fur', PAL.canyonMid, 0.018),
  canyonLit: makeTone('fur', PAL.canyonLit, 0.018),
  skinLit: makeTone('plaster', PAL.skinLit, 0.012),
  skinMain: makeTone('plaster', PAL.skinMain, 0.012),
  skinShade: makeTone('plaster', PAL.skinShade, 0.012),
  hairDark: makeTone('fur', PAL.hairDark, 0.014),
  hairHighlight: makeTone('fur', PAL.hairHighlight, 0.014),
  bronzeShade: makeTone('metal', PAL.bronzeShade, 0.014),
  bronzeMain: makeTone('metal', PAL.bronzeMain, 0.016),
  bronzeLit: makeTone('metal', PAL.bronzeLit, 0.014),
  steelDark: makeTone('metal', PAL.steelDark, 0.014),
  steelMid: makeTone('metal', PAL.steelMid, 0.014),
  steelLit: makeTone('metal', PAL.steelLit, 0.014),
  scaleDark: makeTone('ashlar', PAL.scaleDark, 0.015),
  scaleMain: makeTone('ashlar', PAL.scaleMain, 0.015),
  scaleLit: makeTone('ashlar', PAL.scaleLit, 0.014),
  beakGold: makeTone('metal', PAL.beakGold, 0.012),
  beakTip: makeTone('ashlar', PAL.beakTip, 0.010),
  gemSapphire: makeTone('ashlar', PAL.gemSapphire, 0.010),
  gemRuby: makeTone('ashlar', PAL.gemRuby, 0.010),
  gemEmerald: makeTone('ashlar', PAL.gemEmerald, 0.010),
  gemAmber: makeTone('ashlar', PAL.gemAmber, 0.010),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.048, -0.312, 0.144]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.048, -0.312, 0.144]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.384, -0.192]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.336, 0.048]) }),
]);

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty) ? raw.specialty : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'canyon_amber' ? 'canyon_amber' : null;
  return { familyId: 'harpy', rank, specialty, form, regional };
}

function buildHarpyEliteRig(id = ASSET_ID, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const isCanyon = look.regional === 'canyon_amber';
  const isLord = look.rank === 'lord';
  const isStormCrest = look.form === 'storm_crest';
  const isGaleMatriarch = look.rank === 'specialist' && look.specialty === 'gale_matriarch';
  const isCliffReaver = look.rank === 'specialist' && look.specialty === 'cliff_reaver';
  const isThunderSiren = look.rank === 'specialist' && look.specialty === 'thunder_siren';
  const isHighCrest = isStormCrest || isLord || isGaleMatriarch;
  const armorMat = isCliffReaver ? 'iron' : 'brass';
  const gemTone = isThunderSiren ? TONES.gemAmber : isLord ? TONES.gemRuby : TONES.gemSapphire;

  const skinShader = makeSegmentedShader({
    lit: () => TONES.skinLit,
    main: () => TONES.skinMain,
    shade: () => TONES.skinShade,
    litThreshold: 0.34,
    shadeThreshold: -0.28,
    mat: 'skin_living',
  });

  const plumeShader = makeSegmentedShader({
    lit: () => (isCanyon ? TONES.canyonLit : TONES.plumeLit),
    main: () => (isCanyon ? TONES.canyonMid : TONES.plumeMid),
    shade: () => (isCanyon ? TONES.canyonDark : TONES.plumeDark),
    litThreshold: 0.32,
    shadeThreshold: -0.22,
    mat: 'feather',
  });

  const tipGoldShader = makeSegmentedShader({
    lit: () => (isCanyon ? TONES.plumeAmberLit : TONES.plumeGoldLit),
    main: () => (isCanyon ? TONES.plumeAmber : TONES.plumeGold),
    shade: () => (isCanyon ? TONES.canyonMid : TONES.bronzeShade),
    litThreshold: 0.28,
    shadeThreshold: -0.32,
    mat: 'feather',
  });

  const armorShader = makeSegmentedShader({
    lit: () => (isCliffReaver ? TONES.steelLit : TONES.bronzeLit),
    main: () => (isCliffReaver ? TONES.steelMid : TONES.bronzeMain),
    shade: () => (isCliffReaver ? TONES.steelDark : TONES.bronzeShade),
    litThreshold: 0.32,
    shadeThreshold: -0.28,
    mat: armorMat,
  });

  const greaveShader = makeSegmentedShader({
    lit: () => TONES.steelLit,
    main: () => TONES.steelMid,
    shade: () => TONES.steelDark,
    litThreshold: 0.34,
    shadeThreshold: -0.28,
    mat: armorMat,
  });

  const scaleShader = makeSegmentedShader({
    lit: () => TONES.scaleLit,
    main: () => TONES.scaleMain,
    shade: () => TONES.scaleDark,
    litThreshold: 0.36,
    shadeThreshold: -0.28,
    mat: 'skin_living',
  });

  const hairShader = makeSegmentedShader({
    lit: () => (isCanyon ? TONES.canyonLit : TONES.hairHighlight),
    main: () => (isCanyon ? TONES.canyonDark : TONES.hairDark),
    shade: () => TONES.hairDark,
    litThreshold: 0.36,
    shadeThreshold: -0.25,
    mat: 'feather',
  });

  const handle = buildMythicHumanoidRig({
    id,
    voxelSizeMeters: VS,
    archetype: 'avian',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    sculpt(part) {
      // 1. PELVIS: Tapered athletic hips, overlapping gold-edged feather hip skirt & jeweled bronze belt
      part('pelvis', 'root', [0, 34, 0], [-11, 22, -9], [11, 41, 9], 'feather', (h) => {
        h.superEllipsoid(0, 34, 0, 5.8, 4.4, 4.4, 2.3, plumeShader, 'feather');
        // Overlapping scalloped storm-feather skirt tassets fanning gracefully around thighs
        for (let y = 24; y <= 34; y += 1) {
          const t = (34 - y) / 10;
          const rx = 6.2 + t * 2.4;
          const rz = 4.6 + t * 1.8;
          for (let deg = 0; deg < 360; deg += 7) {
            const rad = (deg * Math.PI) / 180;
            const scallop = Math.cos(rad * 6) * 1.4;
            if (y < 25.4 + scallop) continue;
            const x = Math.round(Math.cos(rad) * rx);
            const z = Math.round(Math.sin(rad) * rz);
            const isTip = y <= 26.8 + scallop;
            const shade = isTip ? tipGoldShader : plumeShader;
            h.point(x, y, z, shade, 'feather', Math.cos(rad), 0.1, Math.sin(rad));
            const ix = Math.round(Math.cos(rad) * (rx - 1.1));
            const iz = Math.round(Math.sin(rad) * (rz - 1.1));
            h.point(ix, y, iz, plumeShader, 'feather', Math.cos(rad), 0, Math.sin(rad));
          }
        }
        // Sculpted gilded bronze hip-belt & central storm jewel buckle
        for (let y = 34; y <= 36; y += 1) {
          for (let deg = 0; deg < 360; deg += 6) {
            const rad = (deg * Math.PI) / 180;
            const x = Math.round(Math.cos(rad) * 6.3);
            const z = Math.round(Math.sin(rad) * 4.8);
            h.point(x, y, z, armorShader, armorMat, Math.cos(rad), y === 36 ? 0.5 : 0, Math.sin(rad));
          }
        }
        h.superEllipsoid(0, 35, 5.2, 1.8, 1.7, 1.0, 2.2, armorShader, armorMat);
        h.point(0, 35, 6, gemTone, 'emissive_rune');
        h.point(0, 36, 6, gemTone, 'emissive_rune');
      });

      // 2. TAIL: Sweeping 7-feather layered raptor tail fan along -Z (thick overlapping web, zero 1v gaps)
      part('tail', 'pelvis', [0, 32, -4], [-13, 8, -32], [13, 37, -1], 'feather', (h) => {
        h.ellipsoid(0, 32, -4, 4.4, 2.8, 3.6, plumeShader, 'feather');
        const fan = [
          { x: -8.5, y: 15, z: -26, r: 1.5, gold: true },
          { x: -5.5, y: 13, z: -28, r: 1.6, gold: false },
          { x: -2.8, y: 12, z: -29, r: 1.6, gold: true },
          { x: 0, y: 11, z: -30, r: 1.7, gold: true },
          { x: 2.8, y: 12, z: -29, r: 1.6, gold: true },
          { x: 5.5, y: 13, z: -28, r: 1.6, gold: false },
          { x: 8.5, y: 15, z: -26, r: 1.5, gold: true },
        ];
        for (const f of fan) {
          h.sculptChain(
            [
              { x: f.x * 0.28, y: 32, z: -4, rx: 2.2, ry: 1.8, rz: 2.2, p: 2.1 },
              { x: f.x * 0.65, y: 22.5, z: -16, rx: 2.1, ry: 1.6, rz: 2.2, p: 2.15 },
              { x: f.x, y: f.y, z: f.z, rx: f.r, ry: 1.3, rz: 1.9, p: 2.1 },
            ],
            (x, y, z, nx, ny, nz, t) => {
              if (t >= 0.78) return tipGoldShader(x, y, z, nx, ny, nz);
              return plumeShader(x, y, z, nx, ny, nz);
            },
            'feather',
          );
        }
        // Solid central covert bridge uniting all 7 tail plumes smoothly
        h.sculptChain(
          [
            { x: 0, y: 31, z: -7, rx: 5.2, ry: 1.9, rz: 3.4, p: 2.2 },
            { x: 0, y: 25, z: -14, rx: 6.4, ry: 1.7, rz: 3.0, p: 2.2 },
          ],
          plumeShader,
          'feather',
        );
        if (isGaleMatriarch || isLord) {
          for (const sx of [-1, 1]) {
            h.sculptChain(
              [
                { x: sx * 3.5, y: 15, z: -26, rx: 1.3, ry: 1.1, rz: 1.4, p: 2.0 },
                { x: sx * 6.5, y: 11, z: -30, rx: 1.1, ry: 1.0, rz: 1.2, p: 2.0 },
              ],
              () => gemTone,
              'emissive_rune',
            );
          }
        }
      });

      // 3. TORSO: Athletic V-taper siren torso, contoured gilded bronze breastplate, jewel necklace & shoulder mantles
      part('torso', 'pelvis', [0, 36, 0], [-17, 33, -10], [17, 62, 10], 'skin_living', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 37,
          waistY: 42,
          chestY: 50,
          shoulderY: 54,
          zPelvis: 0,
          zWaist: 0.2,
          zChest: 1.0,
          zShoulder: 0.2,
          rPelvis: [5.4, 3.6, 4.0],
          rWaist: [4.2, 3.4, 3.3],
          rChest: [6.8, 4.8, 4.6],
          rShoulder: [8.0, 3.6, 4.0],
          shadeFn: (x, y, z, nx, ny, nz) => {
            if (z >= 1.2 && y >= 39 && y <= 55 && Math.abs(x) <= 5.8) {
              return skinShader(x, y, z, nx, ny, nz);
            }
            if (y >= 46 && z <= 0.4) return plumeShader(x, y, z, nx, ny, nz);
            return skinShader(x, y, z, nx, ny, nz);
          },
          beltShade: (x, y, z, nx, ny, nz) => armorShader(x, y, z, nx, ny, nz),
          beltMat: armorMat,
          mat: 'skin_living',
        });

        // Contoured gilded bronze cuirass / pectoral breastplate across anterior chest (+Z)
        for (const sx of [-1, 1]) {
          h.superEllipsoid(sx * 2.8, 49.5, 4.4, 3.2, 3.4, 2.0, 2.35, armorShader, armorMat);
        }
        h.superEllipsoid(0, 48.0, 4.8, 2.4, 4.2, 1.5, 2.3, armorShader, armorMat);
        // Sculpted bronze gorget collar plate cradling plundered jewel necklace
        h.sculptChain(
          [
            { x: -6.2, y: 54.0, z: 2.0, rx: 1.8, ry: 1.4, rz: 1.8, p: 2.1 },
            { x: -3.2, y: 52.8, z: 4.8, rx: 1.6, ry: 1.4, rz: 1.6, p: 2.1 },
            { x: 0, y: 51.8, z: 5.8, rx: 1.8, ry: 1.5, rz: 1.6, p: 2.1 },
            { x: 3.2, y: 52.8, z: 4.8, rx: 1.6, ry: 1.4, rz: 1.6, p: 2.1 },
            { x: 6.2, y: 54.0, z: 2.0, rx: 1.8, ry: 1.4, rz: 1.8, p: 2.1 },
          ],
          armorShader,
          armorMat,
        );
        // Plundered emerald / ruby / sapphire jewels gleaming across chest collar
        h.point(-3, 52.6, 6.2, TONES.gemEmerald, 'emissive_rune');
        h.point(0, 51.8, 7.0, gemTone, 'emissive_rune');
        h.point(0, 52.8, 7.0, gemTone, 'emissive_rune');
        h.point(3, 52.6, 6.2, TONES.gemRuby, 'emissive_rune');

        // Broad dark-plumed shoulder mantles & bronze pauldrons + rank/specialty accents
        for (const sx of [-1, 1]) {
          h.superEllipsoid(sx * 7.8, 53.5, 0.0, 3.6, 2.8, 4.2, 2.25, plumeShader, 'feather');
          h.superEllipsoid(sx * 8.2, 55.2, 0.5, 3.2, 1.5, 3.4, 2.35, armorShader, armorMat);
          // Feathered dorsal scapular crest uniting wing roots cleanly into torso
          h.superEllipsoid(sx * 5.0, 51.5, -3.5, 4.2, 4.4, 2.8, 2.2, plumeShader, 'feather');

          if (isGaleMatriarch) {
            h.sculptChain(
              [
                { x: sx * 7.8, y: 53.8, z: -0.5, rx: 1.9, ry: 1.8, rz: 1.9, p: 2.1 },
                { x: sx * 10.6, y: 57.2, z: -2.4, rx: 1.7, ry: 1.6, rz: 1.7, p: 2.1 },
                { x: sx * 12.8, y: 60.0, z: -4.0, rx: 1.5, ry: 1.4, rz: 1.5, p: 2.05 },
              ],
              () => TONES.gemSapphire,
              'emissive_rune',
            );
          } else if (isCliffReaver) {
            h.sculptChain(
              [
                { x: sx * 8.0, y: 54.0, z: 0.4, rx: 1.9, ry: 1.8, rz: 1.9, p: 2.1 },
                { x: sx * 10.8, y: 57.0, z: 1.0, rx: 1.65, ry: 1.6, rz: 1.65, p: 2.1 },
                { x: sx * 13.0, y: 59.5, z: 1.6, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.05 },
              ],
              greaveShader,
              'forged_metal',
            );
          } else if (isThunderSiren) {
            h.sculptChain(
              [
                { x: sx * 8.2, y: 54.5, z: -0.8, rx: 1.8, ry: 1.7, rz: 1.8, p: 2.1 },
                { x: sx * 11.2, y: 59.2, z: -2.0, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.05 },
              ],
              armorShader,
              armorMat,
            );
            h.ellipsoid(sx * 11.5, 60.0, -2.0, 1.45, 1.45, 1.45, () => TONES.gemSapphire, 'emissive_rune');
          } else if (isLord) {
            h.sculptChain(
              [
                { x: sx * 8.2, y: 54.5, z: -0.8, rx: 1.8, ry: 1.7, rz: 1.8, p: 2.1 },
                { x: sx * 13.0, y: 59.8, z: -3.2, rx: 1.5, ry: 1.4, rz: 1.5, p: 2.05 },
              ],
              armorShader,
              armorMat,
            );
            h.point(sx * 13.0, 60.0, -3.5, TONES.gemRuby, 'emissive_rune');
          }
        }
      });

      // 4. WING_L & WING_R: Broad sweeping 2-4 voxel thick layered raptor wings (NEVER 1v sheets!)
      for (const side of ['L', 'R']) {
        const sx = side === 'L' ? -1 : 1;
        const xLo = sx < 0 ? -24 : 3;
        const xHi = sx < 0 ? -3 : 24;
        part(`wing_${side}`, 'torso', [sx * 7, 51, -4], [xLo, 18, -32], [xHi, 66, 0], 'feather', (h) => {
          // Muscular root shoulder socket overlapping solidly into dorsal torso
          h.ellipsoid(sx * 6.5, 51.5, -3.5, 3.0, 3.4, 3.0, plumeShader, 'feather');
          // Thick sweeping leading-edge raptor wing arm arching up, out, and back along -Z
          h.sculptChain(
            [
              { x: sx * 7.2, y: 52.0, z: -4.0, rx: 2.8, ry: 3.0, rz: 2.8, p: 2.2 },
              { x: sx * 12.2, y: 58.5, z: -10.5, rx: 2.8, ry: 2.9, rz: 2.8, p: 2.2 },
              { x: sx * 16.0, y: 60.0, z: -18.5, rx: 2.5, ry: 2.6, rz: 2.6, p: 2.2 },
              { x: sx * 17.6, y: 54.5, z: -25.0, rx: 2.1, ry: 2.2, rz: 2.2, p: 2.15 },
            ],
            (x, y, z, nx, ny, nz, t) => {
              if (ny > 0.35 && t > 0.15 && t < 0.72) return isCliffReaver ? TONES.steelLit : TONES.bronzeLit;
              return plumeShader(x, y, z, nx, ny, nz);
            },
            'feather',
          );
          // Bronze wrist-joint clasp crest on arched leading elbow
          h.superEllipsoid(sx * 15.8, 60.8, -18.2, 2.0, 2.0, 2.2, 2.25, () => (isCliffReaver ? TONES.steelMid : TONES.bronzeMain), 'feather');

          // Layered secondary & covert feather curtain filling span solidly (2-4 voxels thick!)
          const feathers = [
            { zTop: -8.5, yTop: 54.5, xTop: 10.2, zBot: -13.5, yBot: 34.5, xBot: 11.4, gold: false },
            { zTop: -12.0, yTop: 57.5, xTop: 12.8, zBot: -17.5, yBot: 32.0, xBot: 13.8, gold: true },
            { zTop: -16.0, yTop: 59.0, xTop: 14.8, zBot: -22.0, yBot: 29.0, xBot: 15.8, gold: false },
            { zTop: -20.0, yTop: 57.5, xTop: 16.2, zBot: -26.5, yBot: 26.5, xBot: 17.0, gold: true },
            { zTop: -23.5, yTop: 54.0, xTop: 17.0, zBot: -29.5, yBot: 25.0, xBot: 17.8, gold: true },
          ];
          for (const f of feathers) {
            h.sculptChain(
              [
                { x: sx * f.xTop, y: f.yTop, z: f.zTop, rx: 1.9, ry: 2.2, rz: 2.5, p: 2.2 },
                { x: sx * ((f.xTop + f.xBot) * 0.52), y: (f.yTop + f.yBot) * 0.52, z: (f.zTop + f.zBot) * 0.5, rx: 1.65, ry: 2.0, rz: 2.3, p: 2.2 },
                { x: sx * f.xBot, y: f.yBot, z: f.zBot, rx: 1.35, ry: 1.8, rz: 1.9, p: 2.1 },
              ],
              (x, y, z, nx, ny, nz, t) => {
                if (t >= 0.74 && f.gold) return tipGoldShader(x, y, z, nx, ny, nz);
                if (t >= 0.84) return tipGoldShader(x, y, z, nx, ny, nz);
                if (t >= 0.36 && t <= 0.46) return tipGoldShader(x, y, z, nx, ny, nz);
                return plumeShader(x, y, z, nx, ny, nz);
              },
              'feather',
            );
          }
          // Inner gilded covert band bridging back edge of wing cleanly
          h.sculptChain(
            [
              { x: sx * 9.0, y: 49.0, z: -7.5, rx: 2.1, ry: 3.4, rz: 2.6, p: 2.2 },
              { x: sx * 13.5, y: 47.0, z: -15.5, rx: 1.9, ry: 3.6, rz: 2.8, p: 2.2 },
              { x: sx * 16.4, y: 43.0, z: -23.0, rx: 1.7, ry: 3.2, rz: 2.5, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz, t) => (t > 0.3 && t < 0.75 && ny < -0.15 ? tipGoldShader(x, y, z, nx, ny, nz) : plumeShader(x, y, z, nx, ny, nz)),
            'feather',
          );
          if (isCliffReaver) {
            // Forged-steel razor spur mounted on wing wrist arch
            h.sculptChain(
              [
                { x: sx * 16.0, y: 60.5, z: -18.5, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
                { x: sx * 18.8, y: 63.5, z: -22.0, rx: 0.9, ry: 0.9, rz: 0.9, p: 2.0 },
              ],
              greaveShader,
              'forged_metal',
            );
          } else if (isThunderSiren) {
            h.point(sx * 16, 62, -18, TONES.gemSapphire, 'emissive_rune');
            h.point(sx * 17, 61, -18, TONES.gemSapphire, 'emissive_rune');
          }
        });
      }

      // 5. NECK_0: Graceful siren neck framed by feathered storm ruff collar
      part('neck_0', 'torso', [0, 56, 1], [-8, 53, -6], [8, 65, 7], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 54.5, z: 0.8, rx: 3.4, ry: 2.4, rz: 3.2, p: 2.1 },
            { x: 0, y: 59.5, z: 1.0, rx: 2.8, ry: 2.6, rz: 2.8, p: 2.1 },
            { x: 0, y: 63.0, z: 1.2, rx: 2.9, ry: 2.2, rz: 2.9, p: 2.1 },
          ],
          skinShader,
          'skin_living',
        );
        // Sculpted layered feathered collar ruff circling neck base
        for (let deg = 0; deg < 360; deg += 12) {
          const rad = (deg * Math.PI) / 180;
          const x = Math.round(Math.cos(rad) * 4.5);
          const z = Math.round(1.0 + Math.sin(rad) * 3.8);
          h.ellipsoid(x, 56.5, z, 1.5, 1.8, 1.5, Math.sin(rad) < 0 ? plumeShader : tipGoldShader, 'feather');
        }
      });

      // 6. HEAD: Fierce crowned harpy queen visage, Style A golden `eye_cornea`, sculpted beak & tall feather-crown
      part('head', 'neck_0', HEAD_PIVOT, [-14, 56, -12], [14, 83, 14], 'skin_living', (h) => {
        // Clean ovoid siren cranium (generous forehead & smooth sculpted cheeks — zero boxy speckle!)
        h.ellipsoid(0, 65.8, 1.8, 5.2, 5.8, 6.2, skinShader, 'skin_living');
        // Tapered chin / jawline
        h.sculptChain(
          [
            { x: 0, y: 63.0, z: 2.4, rx: 4.0, ry: 2.4, rz: 4.2, p: 2.1 },
            { x: 0, y: 60.8, z: 3.6, rx: 2.6, ry: 1.8, rz: 3.0, p: 2.1 },
          ],
          skinShader,
          'skin_living',
        );
        // Swept dark-plumed siren hair hood curving smoothly behind cranium & down nape
        h.ellipsoid(0, 67.2, -0.4, 5.8, 5.5, 6.2, hairShader, 'feather');
        for (const sx of [-1, 1]) {
          h.sculptChain(
            [
              { x: sx * 4.8, y: 65.2, z: 1.0, rx: 2.2, ry: 2.6, rz: 2.8, p: 2.15 },
              { x: sx * 5.2, y: 61.5, z: -2.8, rx: 2.0, ry: 2.4, rz: 2.6, p: 2.15 },
              { x: sx * 4.0, y: 58.2, z: -5.6, rx: 1.6, ry: 2.0, rz: 2.2, p: 2.1 },
            ],
            plumeShader,
            'feather',
          );
        }
        // Sculpted aquiline golden-bronze raptor nose/beak ridge protruding cleanly forward
        h.sculptChain(
          [
            { x: 0, y: 64.2, z: 7.2, rx: 1.5, ry: 1.4, rz: 1.6, p: 2.2 },
            { x: 0, y: 63.2, z: 9.2, rx: 1.2, ry: 1.2, rz: 1.4, p: 2.15 },
            { x: 0, y: 62.0, z: 10.6, rx: 0.9, ry: 1.0, rz: 1.0, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz, t) => (t > 0.72 ? TONES.beakTip : TONES.beakGold),
          armorMat,
        );
        // Softly sculpted cheekbones framing recessed Style A golden raptor eyes (no boxy visor plate!)
        h.ellipsoid(0, 65.0, 2.8, 4.9, 3.6, 5.1, skinShader, 'skin_living');
        // Style A blinkable golden raptor eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        h.placeForwardEyePair({
          ...EYE_SPEC,
          eyeStyle: 'cornea',
          irisHex: PAL.irisHex,
          pupilHex: PAL.pupilHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
        });
        // Keep dark brow flush at zCornea so zOuter never occludes eyes asymmetrically at LOD1
        h.clearBox(-4, EYE_SPEC.yEven + 2, EYE_SPEC.zCornea + 1, 4, EYE_SPEC.yEven + 2, EYE_SPEC.zCornea + 1);
        // Seal under-eye and lateral cheek edges behind cornea backing slice for exact zero-drift eyes
        for (const sx of [-1, 1]) {
          h.box(sx * 4, EYE_SPEC.yEven, EYE_SPEC.zCornea - 2, sx * 4, EYE_SPEC.yEven + 1, EYE_SPEC.zCornea - 1, skinShader, 'skin_living');
          h.box(sx * 2, EYE_SPEC.yEven - 1, EYE_SPEC.zCornea - 2, sx * 3, EYE_SPEC.yEven - 1, EYE_SPEC.zCornea - 1, skinShader, 'skin_living');
        }

        // Tall ornate bronze feather-crown circlet encircling upper brow
        const crownY = 70;
        for (let deg = 0; deg < 360; deg += 10) {
          const rad = (deg * Math.PI) / 180;
          const x = Math.round(Math.cos(rad) * 5.8);
          const z = Math.round(1.6 + Math.sin(rad) * 5.8);
          h.box(x, crownY, z, x, crownY + 1, z, armorShader, armorMat);
        }
        // Central peaked royal crest spire + glowing storm gem (`emissive_rune`)
        const spireTop = isLord ? 79 : isHighCrest ? 78 : 76;
        h.sculptChain(
          [
            { x: 0, y: crownY + 1, z: 6.8, rx: 2.1, ry: 1.6, rz: 1.3, p: 2.25 },
            { x: 0, y: spireTop - 1, z: 6.6, rx: 1.1, ry: 1.6, rz: 1.0, p: 2.1 },
          ],
          armorShader,
          armorMat,
        );
        h.point(0, crownY + 2, 7.6, gemTone, 'emissive_rune');
        h.point(0, crownY + 3, 7.6, gemTone, 'emissive_rune');

        // Sweeping gilded crest plumes arching upward & backward from crown sides
        const plumeTop = isHighCrest ? 80 : 77;
        for (const sx of [-1, 1]) {
          h.sculptChain(
            [
              { x: sx * 4.2, y: crownY + 1.5, z: 4.5, rx: 1.5, ry: 1.4, rz: 1.5, p: 2.15 },
              { x: sx * 6.8, y: crownY + 5.0, z: 0.8, rx: 1.35, ry: 1.35, rz: 1.5, p: 2.15 },
              { x: sx * 8.4, y: plumeTop, z: -4.2, rx: 1.1, ry: 1.15, rz: 1.25, p: 2.1 },
            ],
            (x, y, z, nx, ny, nz, t) => (t > 0.5 ? tipGoldShader(x, y, z, nx, ny, nz) : plumeShader(x, y, z, nx, ny, nz)),
            'feather',
          );
          if (isStormCrest || isGaleMatriarch || isLord) {
            h.sculptChain(
              [
                { x: sx * 5.6, y: crownY + 1.0, z: 1.2, rx: 1.3, ry: 1.3, rz: 1.4, p: 2.1 },
                { x: sx * 9.6, y: crownY + 4.8, z: -3.2, rx: 1.15, ry: 1.15, rz: 1.3, p: 2.1 },
                { x: sx * 11.4, y: crownY + 7.2, z: -7.2, rx: 0.95, ry: 1.0, rz: 1.1, p: 2.0 },
              ],
              (x, y, z, nx, ny, nz, t) => (t > 0.6 && isGaleMatriarch ? TONES.gemSapphire : (t > 0.45 ? TONES.plumeCream : plumeShader(x, y, z, nx, ny, nz))),
              isGaleMatriarch ? 'emissive_rune' : 'feather',
            );
          } else if (isCliffReaver) {
            h.sculptChain(
              [
                { x: sx * 5.4, y: crownY + 1.0, z: 4.0, rx: 1.2, ry: 1.1, rz: 1.2, p: 2.1 },
                { x: sx * 7.8, y: crownY + 4.2, z: 7.4, rx: 0.9, ry: 0.9, rz: 0.9, p: 2.0 },
              ],
              greaveShader,
              'forged_metal',
            );
          } else if (isThunderSiren) {
            h.sculptChain(
              [
                { x: sx * 5.2, y: crownY + 1.0, z: 3.6, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.1 },
                { x: sx * 6.5, y: crownY + 7.2, z: 2.5, rx: 1.05, ry: 1.05, rz: 1.05, p: 2.05 },
              ],
              armorShader,
              armorMat,
            );
            h.ellipsoid(sx * 6.5, crownY + 8.0, 2.5, 1.35, 1.35, 1.35, () => TONES.gemSapphire, 'emissive_rune');
          }
        }
      });

      // 7. ARMS: Sleek dusky siren arms, gilded bronze bracers, feathered elbow cuffs & raptor-clawed hands
      for (const side of ['L', 'R']) {
        const sx = side === 'L' ? -1 : 1;
        const shX = sx * 9;
        const elX = sx * 11;
        part(
          `arm_${side}_upper`,
          'torso',
          [shX, 52, 0],
          [sx < 0 ? -16 : 5, 38, -5],
          [sx < 0 ? -5 : 16, 57, 6],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: shX, y: 53.0, z: 0.0, rx: 2.5, ry: 2.5, rz: 2.5, p: 2.15 },
                { x: shX + sx * 0.8, y: 47.0, z: 0.8, rx: 2.0, ry: 2.2, rz: 2.1, p: 2.15 },
                { x: elX, y: 41.0, z: 1.5, rx: 1.9, ry: 2.0, rz: 2.0, p: 2.15 },
              ],
              (x, y, z, nx, ny, nz) => (y >= 51 ? plumeShader(x, y, z, nx, ny, nz) : skinShader(x, y, z, nx, ny, nz)),
              'skin_living',
            );
            // Bronze bicep armlet
            h.superEllipsoid(shX + sx * 0.6, 48.0, 0.7, 2.4, 1.1, 2.4, 2.3, armorShader, armorMat);
          },
        );

        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [elX, 41, 2],
          [sx < 0 ? -18 : 6, 22, -5],
          [sx < 0 ? -6 : 18, 44, 12],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: elX, y: 41.2, z: 1.6, rx: 2.0, ry: 2.0, rz: 2.0, p: 2.2 },
                { x: elX + sx * 0.5, y: 34.5, z: 3.4, rx: 1.85, ry: 1.9, rz: 1.9, p: 2.2 },
                { x: elX + sx * 0.6, y: 29.0, z: 5.0, rx: 1.65, ry: 1.65, rz: 1.75, p: 2.2 },
              ],
              (x, y, z, nx, ny, nz) => (y <= 31 ? scaleShader(x, y, z, nx, ny, nz) : skinShader(x, y, z, nx, ny, nz)),
              'skin_living',
            );
            // Sculpted gilded forearm bracer + trailing elbow plumage
            h.superEllipsoid(elX + sx * 0.4, 35.5, 3.1, 2.25, 3.4, 2.25, 2.3, armorShader, armorMat);
            h.sculptChain(
              [
                { x: elX, y: 39.0, z: -0.2, rx: 1.4, ry: 2.4, rz: 1.6, p: 2.1 },
                { x: elX, y: 34.0, z: -2.2, rx: 1.1, ry: 2.2, rz: 1.4, p: 2.1 },
              ],
              plumeShader,
              'feather',
            );
            // 3 fierce raptor hand talons
            const clawReach = isCliffReaver ? 9.6 : 8.4;
            for (const dx of [-1.4, 0, 1.4]) {
              h.sculptChain(
                [
                  { x: elX + sx * 0.6 + dx, y: 28.5, z: 5.6, rx: 0.9, ry: 0.95, rz: 1.0, p: 2.1 },
                  { x: elX + sx * 0.6 + dx, y: isCliffReaver ? 24.5 : 25.5, z: clawReach, rx: 0.72, ry: 0.78, rz: 0.85, p: 2.0 },
                ],
                greaveShader,
                'forged_metal',
              );
            }
          },
        );
      }

      // 8. LEGS: Muscular feathered raptor thighs, steel-armored bronze-rimmed greaves & grounded 3-talon feet (y=0..2)
      for (const side of ['L', 'R']) {
        const sx = side === 'L' ? -1 : 1;
        const hipX = sx * 5;
        const kneeX = sx * 5;
        const xLo = sx < 0 ? -11 : 0;
        const xHi = sx < 0 ? 0 : 11;

        part(`leg_${side}_upper`, 'pelvis', [hipX, 31, 0], [xLo, 16, -6], [xHi, 35, 6], 'feather', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 32.5, z: 0.0, rx: 3.3, ry: 3.2, rz: 3.4, p: 2.2 },
              { x: kneeX, y: 25.0, z: 0.8, rx: 3.0, ry: 2.9, rz: 3.1, p: 2.2 },
              { x: kneeX, y: 18.0, z: 1.2, rx: 2.4, ry: 2.4, rz: 2.5, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz, t) => (t > 0.72 ? tipGoldShader(x, y, z, nx, ny, nz) : plumeShader(x, y, z, nx, ny, nz)),
            'feather',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [kneeX, 18, 1], [xLo, 0, -6], [xHi, 21, 9], 'scale', (h) => {
          h.sculptBipedLeg({
            xHip: kneeX,
            hipY: 18.5,
            kneeY: 11.5,
            ankleY: 5.5,
            zHip: 1.2,
            kneeZOff: 0.2,
            ankleZOff: -0.6,
            footZOff: 1.8,
            rThigh: [2.4, 2.5],
            rKnee: [2.2, 2.4],
            rShin: [2.0, 2.1],
            rAnkle: [1.8, 1.9],
            footH: 2,
            footRx: 2.4,
            footRz: 3.4,
            footStyle: 'talon',
            legShade: (x, y, z, nx, ny, nz) => (y >= 8 ? greaveShader(x, y, z, nx, ny, nz) : scaleShader(x, y, z, nx, ny, nz)),
            footShade: scaleShader,
            clawShade: greaveShader,
            legMat: 'forged_metal',
            footMat: 'scale',
            clawMat: 'forged_metal',
          });
          // Gilded bronze knee-cap crest crowning steel greave
          h.superEllipsoid(kneeX, 17.5, 2.8, 2.2, 1.8, 1.5, 2.3, armorShader, armorMat);
        });
      }
    },
  });

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.468, y: 0, z: -0.516 }),
  max: Object.freeze({ x: 0.468, y: 1.896, z: 0.516 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export function buildVisual(ctx = {}) {
  return buildHarpyEliteRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildHarpyEliteRig(ASSET_ID, id);
  }
  return buildHarpyEliteRig(id || ASSET_ID, ctx);
}

const TAGS = Object.freeze(['creature', 'fauna', 'harpy', 'elite', 'avian_winged', 'cliff', 'coast', 'canyon']);

const BASE_ENTRY = buildMythicEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '风暴羽后鹰身女妖',
  nameEn: 'Stormplume Harpy Queen',
  lore: '盘踞于险峻海崖与风暴峡谷之巅的鹰身女妖羽后，头戴高耸青铜羽冠与雷羽头饰，颈悬掠夺珠宝与鎏金胸饰，宽厚黑金猛禽折翼收拢于背，钢爪护胫寒光凛冽。',
  category: 'creature',
  rigCategory: 'avian_winged',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  intelligenceTier: 'Medium',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  tags: TAGS,
  buildVisual,
});

const CREATURE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: BASE_ENTRY.name,
  nameEn: BASE_ENTRY.nameEn,
  lore: BASE_ENTRY.lore,
  tags: [...TAGS],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'avian_winged',
  voxelSize: VS,
  combatStats: {
    level: 9,
    maxHp: 118,
    ac: 16,
    speed: 10.4,
    abilities: { STR: 14, DEX: 20, CON: 15, INT: 13, WIS: 15, CHA: 17 },
    actions: ['attack_claw_l', 'attack_charge', 'roar'],
    xpReward: 570,
  },
  buildRigFn(materials, voxelSize = VS, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildHarpyEliteRig(ASSET_ID, {
      lodLevel: 0,
      look: ALL_COVERED_LOOKS[idx],
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    rigHandle?.animate?.(elapsed, animState);
  },
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ASSET_ID,
  tags: TAGS,
  sizeTier: 'medium_humanoid',
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  groundOffsetY: 0,
  colliders: COLLIDERS,
  motionFit: MOTION_FIT,
  polymorphicInstance: CREATURE_ARCHETYPE_INSTANCE,
  creatureMeta: Object.freeze({
    ...BASE_ENTRY.creatureMeta,
    sizeTier: 'medium',
    plainNamingVerified: true,
    speciesId: 'harpy',
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'fly_flap', 'attack', 'roar']),
  }),
  build,
  buildVisual,
  createInstance,
});

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
