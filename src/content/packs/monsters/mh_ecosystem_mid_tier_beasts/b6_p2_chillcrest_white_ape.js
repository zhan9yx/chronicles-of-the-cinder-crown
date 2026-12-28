/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_chillcrest_white_ape.js
 * Wave-CR-02 clean rebuild using `megafaunaBeastRigKit.js` (`0.026m/v`).
 *
 * Asset: `c11_mhb_mon_chillcrest_white_ape` (寒冠白猿 / Chill-Crest Snowpeak White Ape)
 * Massive knuckle-walking glacier silverback (~1.52m tall x 1.24m wide x 1.48m long)
 * featuring a broad hunched silver-white & glacier-slate coat crowned by towering
 * jagged blue-white ice dorsal fins (`ice`), weathered blue-slate ape face with
 * roaring fanged jaw, bright amber Style A blinkable eyes (`eye_cornea` ID 30 +
 * `eyelid_skin` ID 31), oversized knuckle-walking forelimbs with crystal elbow spurs,
 * and stout plantigrade hind feet grounded solidly at `y = 0..2`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildMegafaunaEntry,
  buildMegafaunaRig,
  computeForwardEyeSockets,
  createMegafaunaExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/megafaunaBeastRigKit.js';

export const ASSET_ID = 'c11_mhb_mon_chillcrest_white_ape';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ice',
  'snow',
  'ashlar',
  'skin_living',
  'eye_cornea',
  'eyelid_skin',
]);

const PAL = Object.freeze({
  furLit: 0xf0f6fc,
  furMain: 0xcddde9,
  furMid: 0x9cb8cf,
  furShade: 0x6a849d,
  snowLit: 0xf7fbff,
  snowShade: 0xd9e8f5,
  iceBright: 0xdff8ff,
  iceMain: 0x5cd2f5,
  iceDeep: 0x1e83b5,
  faceLit: 0x4b5c6e,
  faceMain: 0x354352,
  faceDark: 0x222c38,
  palmDark: 0x1f2630,
  palmEdge: 0x37414f,
  fangIvory: 0xf7f2e4,
  fangBase: 0xd8d0be,
  mouthDark: 0x2a1a22,
  tongueMuted: 0xb25464,
  irisHex: 0xffa826,
  pupilHex: 0x160f08,
  glintHex: 0xfff8dc,
  lidHex: 0x2b3644,
  browHex: 0x1d2530,
});

const TONES = Object.freeze({
  furLit: makeTone('fur', PAL.furLit, 0.015),
  furMain: makeTone('fur', PAL.furMain, 0.016),
  furMid: makeTone('fur', PAL.furMid, 0.016),
  furShade: makeTone('fur', PAL.furShade, 0.014),
  snowLit: makeTone('plaster', PAL.snowLit, 0.012),
  snowShade: makeTone('plaster', PAL.snowShade, 0.014),
  iceBright: makeTone('ashlar', PAL.iceBright, 0.012),
  iceMain: makeTone('ashlar', PAL.iceMain, 0.016),
  iceDeep: makeTone('ashlar', PAL.iceDeep, 0.015),
  faceLit: makeTone('plaster', PAL.faceLit, 0.012),
  faceMain: makeTone('plaster', PAL.faceMain, 0.012),
  faceDark: makeTone('plaster', PAL.faceDark, 0.010),
  palmDark: makeTone('plaster', PAL.palmDark, 0.012),
  palmEdge: makeTone('plaster', PAL.palmEdge, 0.012),
  fangIvory: makeTone('ashlar', PAL.fangIvory, 0.010),
  fangBase: makeTone('ashlar', PAL.fangBase, 0.010),
  mouthDark: makeTone('plaster', PAL.mouthDark, 0.008),
  tongueMuted: makeTone('plaster', PAL.tongueMuted, 0.010),
});

const silverbackCoat = makeSegmentedShader({
  lit: () => TONES.furLit,
  main: () => TONES.furMain,
  shade: () => TONES.furShade,
  belly: () => TONES.furShade,
  dorsal: () => TONES.furLit,
  dorsalHalfW: 5.5,
  litThreshold: 0.28,
  shadeThreshold: -0.25,
  bellyThreshold: -0.45,
  mat: 'fur',
});

const limbCoat = makeSegmentedShader({
  lit: () => TONES.furLit,
  main: () => TONES.furMid,
  shade: () => TONES.furShade,
  litThreshold: 0.36,
  shadeThreshold: -0.28,
  mat: 'fur',
});

const faceShader = makeSegmentedShader({
  lit: () => TONES.faceLit,
  main: () => TONES.faceMain,
  shade: () => TONES.faceDark,
  litThreshold: 0.38,
  shadeThreshold: -0.22,
  mat: 'skin_living',
});

const snowCapShader = makeSegmentedShader({
  lit: () => TONES.snowLit,
  main: () => TONES.snowLit,
  shade: () => TONES.snowShade,
  litThreshold: 0.2,
  shadeThreshold: -0.3,
  mat: 'snow',
});

const iceFinShader = (x, y, z, nx = 0, ny = 0, nz = 0, t = 0) => {
  if (t > 0.68 || ny > 0.55) return { color: TONES.iceBright(x, y, z), mat: 'ice' };
  if (t < 0.24 || ny < -0.35) return { color: TONES.iceDeep(x, y, z), mat: 'ice' };
  return { color: TONES.iceMain(x, y, z), mat: 'ice' };
};

const padShader = (x, y, z) => ({
  color: y <= 0 ? TONES.palmDark(x, y, z) : TONES.palmEdge(x, y, z),
  mat: 'skin_living',
});

const clawShader = (x, y, z) => ({
  color: z >= 16 || y >= 1 ? TONES.fangIvory(x, y, z) : TONES.fangBase(x, y, z),
  mat: 'ashlar',
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ogre_troll',
  archetype: 'heavy_biped',
  intelligenceTier: 'Low',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});

const HEAD_PIVOT = [0, 41, 16];
const EYE_SPEC = Object.freeze({
  xStartAbs: 2,
  yEven: 42,
  zCornea: 27,
  widthX: 3,
  heightY: 2,
  depthZ: 2,
});

const _RAW_EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'Round',
  nocturnal: false,
});

// Exact VoxelCraftKernel vertex coordinates: voxel [i] spans [i, i+1] and exposed +Z cornea sits at zCornea+1
export const EYE_SOCKETS = Object.freeze(_RAW_EYE_SOCKETS.map((s) => {
  const isL = s.side === 'L';
  const minX = (isL ? -(EYE_SPEC.xStartAbs + EYE_SPEC.widthX - 1) : EYE_SPEC.xStartAbs) - HEAD_PIVOT[0];
  const maxX = (isL ? -EYE_SPEC.xStartAbs + 1 : EYE_SPEC.xStartAbs + EYE_SPEC.widthX) - HEAD_PIVOT[0];
  const minY = EYE_SPEC.yEven - HEAD_PIVOT[1];
  const maxY = EYE_SPEC.yEven + EYE_SPEC.heightY - HEAD_PIVOT[1];
  const minZ = EYE_SPEC.zCornea - HEAD_PIVOT[2];
  const maxZ = EYE_SPEC.zCornea + 1 - HEAD_PIVOT[2];
  const r = (v) => Number((v * VS).toFixed(5));
  return Object.freeze({
    ...s,
    bounds: Object.freeze({
      min: Object.freeze([r(minX), r(minY), r(minZ)]),
      max: Object.freeze([r(maxX), r(maxY), r(maxZ)]),
    }),
    center: Object.freeze([r((minX + maxX) * 0.5), r((minY + maxY) * 0.5), r((minZ + maxZ) * 0.5)]),
  });
}));
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createMegafaunaExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2b3644',
  lashHex: '#181f28',
  lipHex: '#2a1e24',
  backingHex: '#1c1218',
  eyeGlow01: 0.25,
  eyeGlowHex: '#ffa826',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: 'Medium',
  attackStyle: 'club_overhead',
  emergentActions: Object.freeze(['chest_beat_roar', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  eyeSockets: EYE_SOCKETS,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.66,
  sway: 0.06,
  lateral: 0.022,
  counter: 0.052,
  tailLag: 0.34,
  crestLag: 0.2,
  curiosity: 0.2,
  breathHz: 0.5,
  breath: 0.002,
  jawOpen: 0.48,
  windup: 0.34,
  strike: 0.15,
  recovery: 0.4,
  availableActions: AVAILABLE_ACTIONS,
});

const CHILLCREST_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.08, 0.04], ry: [-0.16, 0.16], rz: [-0.22, 0.22], bend: 0.24 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.34, 0.4], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.44], ry: [-0.5, 0.5], rz: [-0.22, 0.22], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.52], ry: [0, 0], rz: [0, 0] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.65, 0.65], ry: [-0.12, 0.12], rz: [-0.16, 0.16] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.35], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.35], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.65, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.65, 0], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  paw_FL: jointLimits('paw_FL', false, { rx: [-0.4, 0.4], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  paw_FR: jointLimits('paw_FR', false, { rx: [-0.4, 0.4], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  paw_BL: jointLimits('paw_BL', false, { rx: [-0.4, 0.4], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  paw_BR: jointLimits('paw_BR', false, { rx: [-0.4, 0.4], ry: [-0.08, 0.08], rz: [-0.12, 0.12] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.32], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.32 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -5 * VS, 1 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -5 * VS, 1 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VS, 1.5 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VS, 1.5 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -2 * VS, 11 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.611, y: 0.0, z: -0.754 }),
  max: Object.freeze({ x: 0.611, y: 1.56, z: 0.754 }),
});

function sculptIceFin(h, base, mid, tip, rBase, rMid, rTip = 1.25) {
  h.sculptChain(
    [
      { x: base[0], y: base[1], z: base[2], rx: rBase * 0.72, ry: rBase * 1.1, rz: rBase * 1.2, p: 2.35 },
      { x: mid[0], y: mid[1], z: mid[2], rx: rMid * 0.62, ry: rMid * 1.05, rz: rMid * 1.05, p: 2.3 },
      { x: tip[0], y: tip[1], z: tip[2], rx: rTip * 0.78, ry: rTip * 0.95, rz: rTip * 0.95, p: 2.15 },
    ],
    iceFinShader,
    'ice',
  );
}

export function buildChillcrestWhiteApeRig(assetId = ASSET_ID, ctx = {}) {
  const vs = ctx.voxelSizeMeters ?? VS;
  const handle = buildMegafaunaRig({
    id: assetId,
    voxelSizeMeters: vs,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: CHILLCREST_JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Pelvis: muscular silverback hindquarters with lower dorsal ice fins
      part('pelvis', 'root', [0, 19, -11], [-12, 10, -22], [12, 36, -1], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 18, z: -18, rx: 6.2, ry: 5.8, rz: 4.0, p: 2.15 },
            { x: 0, y: 20, z: -12, rx: 9.8, ry: 8.6, rz: 6.2, p: 2.25 },
            { x: 0, y: 24, z: -5, rx: 10.6, ry: 9.2, rz: 4.5, p: 2.25 },
          ],
          silverbackCoat,
          'fur',
        );
        // Sculpted flank muscle swells & smooth back-haunch bridge
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 7.4, 21.0, -11.0, 4.8, 5.8, 6.2, silverbackCoat, 'fur');
        }
        h.ellipsoid(0, 22.8, -12.8, 8.8, 5.2, 6.4, silverbackCoat, 'fur');
        // Lower glacier dorsal ridge fins
        sculptIceFin(h, [0, 26, -10], [0, 30.5, -12.5], [0, 34, -15.5], 2.2, 1.8, 1.25);
        sculptIceFin(h, [0, 23, -15], [0, 27, -17.5], [0, 29.8, -19.5], 1.9, 1.6, 1.25);
      });

      // 2. Tail_0: compact frosted silverback tail tipped in glacier ice
      part('tail_0', 'pelvis', [0, 19, -18], [-5, 13, -29], [5, 27, -15], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 19, z: -17.5, rx: 2.6, ry: 2.4, rz: 2.6, p: 2.1 },
            { x: 0, y: 21, z: -22.5, rx: 2.1, ry: 2.0, rz: 2.2, p: 2.1 },
            { x: 0, y: 23.2, z: -26, rx: 1.6, ry: 1.6, rz: 1.8, p: 2.0 },
          ],
          silverbackCoat,
          'fur',
        );
        sculptIceFin(h, [0, 23, -25.2], [0, 24.5, -26.8], [0, 25.4, -27.8], 1.4, 1.25, 1.15);
      });

      // 3. Torso: broad hunched silverback barrel chest, snow shoulder saddle & towering dorsal ice fins
      part('torso', 'pelvis', [0, 26, -5], [-18, 16, -14], [18, 58, 18], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 24, z: -9, rx: 9.2, ry: 8.2, rz: 4.5, p: 2.2 },
            { x: 0, y: 27, z: -3, rx: 11.4, ry: 10.6, rz: 6.8, p: 2.25 },
            { x: 0, y: 33, z: 4, rx: 13.8, ry: 12.2, rz: 7.4, p: 2.35 },
            { x: 0, y: 38.5, z: 11, rx: 12.4, ry: 10.6, rz: 6.2, p: 2.3 },
            { x: 0, y: 40, z: 14.5, rx: 8.8, ry: 8.0, rz: 3.4, p: 2.2 },
          ],
          silverbackCoat,
          'fur',
        );
        // Sculpted deep barrel chest pectorals
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 5.6, 31.8, 10.2, 6.2, 5.4, 5.2, 2.35, limbCoat, 'fur');
          // Massive silverback deltoid shoulder humps
          h.superEllipsoid(s * 11.4, 39.2, 6.8, 6.0, 6.8, 6.4, 2.3, silverbackCoat, 'fur');
          // Snow-capped shoulder drift mantle
          h.ellipsoid(s * 9.5, 44.6, 4.8, 4.8, 2.6, 6.2, snowCapShader, 'snow');
          // Flanking swept crystalline shoulder fins
          sculptIceFin(h, [s * 8.4, 44.2, 6.2], [s * 11.5, 49.8, 2.5], [s * 13.2, 53.8, -1.2], 2.5, 2.0, 1.3);
          sculptIceFin(h, [s * 9.8, 40.8, -0.5], [s * 12.2, 45.2, -4.2], [s * 13.0, 48.2, -6.8], 2.0, 1.65, 1.25);
        }
        // Broad layered silverback shoulder ruff
        h.ellipsoid(0, 44.8, 5.2, 11.2, 4.6, 8.2, snowCapShader, 'snow');
        // Signature towering saw-toothed glacier dorsal crest spine
        sculptIceFin(h, [0, 45.5, 9.8], [0, 51.6, 6.4], [0, 56.4, 2.6], 3.0, 2.3, 1.35);
        sculptIceFin(h, [0, 43.2, 2.6], [0, 49.0, -1.0], [0, 53.4, -4.8], 2.8, 2.1, 1.3);
        sculptIceFin(h, [0, 38.2, -4.0], [0, 43.2, -7.2], [0, 46.8, -10.2], 2.4, 1.85, 1.25);
      });

      // 4. Neck_0: thick muscular collar overlapping deeply into torso and head
      part('neck_0', 'torso', [0, 39, 13], [-12, 29, 8], [12, 55, 22], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 38.5, z: 11.2, rx: 9.2, ry: 7.8, rz: 3.4, p: 2.25 },
            { x: 0, y: 40.5, z: 15.2, rx: 8.6, ry: 7.4, rz: 4.4, p: 2.25 },
            { x: 0, y: 41.8, z: 18.8, rx: 7.0, ry: 6.4, rz: 3.2, p: 2.2 },
          ],
          silverbackCoat,
          'fur',
        );
        h.sculptChunkyMane({
          cx: 0,
          cy: 41.0,
          cz: 13.8,
          rx: 9.2,
          ry: 6.4,
          rz: 3.2,
          tuftCount: 8,
          tuftR: 2.3,
          shadeFn: silverbackCoat,
          mat: 'fur',
        });
        sculptIceFin(h, [0, 45.2, 14.5], [0, 50.0, 11.5], [0, 53.6, 8.8], 2.4, 1.9, 1.3);
      });

      // 5. Head: silverback skull crowned with towering ice crest, slate face, amber eyes, roaring fangs
      part('head', 'neck_0', HEAD_PIVOT, [-12, 34, 6], [12, 60, 31], 'fur', (h) => {
        // Deep cranial overlap into neck_0 & torso
        h.sculptChain(
          [
            { x: 0, y: 41.5, z: 13.5, rx: 7.2, ry: 6.6, rz: 3.8, p: 2.25 },
            { x: 0, y: 42.8, z: 18.8, rx: 7.8, ry: 7.2, rz: 5.4, p: 2.3 },
            { x: 0, y: 42.4, z: 23.4, rx: 6.8, ry: 6.2, rz: 4.2, p: 2.3 },
            { x: 0, y: 41.0, z: 27.0, rx: 5.6, ry: 4.2, rz: 2.6, p: 2.25 },
          ],
          silverbackCoat,
          'fur',
        );
        // Thick shaggy silverback cheek ruffs & rounded slate primate ears
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 7.2, 41.2, 19.6, 3.2, 4.8, 4.0, silverbackCoat, 'fur');
          h.ellipsoid(s * 8.4, 43.8, 17.8, 1.5, 2.1, 1.6, faceShader, 'skin_living');
        }
        // Sculpted weathered blue-slate ape face mask & broad primate muzzle
        h.superEllipsoid(0, 42.0, 24.4, 5.4, 4.8, 4.0, 2.35, faceShader, 'skin_living');
        h.superEllipsoid(0, 40.4, 27.2, 4.4, 2.8, 2.8, 2.3, faceShader, 'skin_living');
        // Heavy overhanging silverback brow ridge with glacial frost crest highlight
        h.superEllipsoid(0, 45.2, 26.2, 5.6, 1.4, 2.4, 2.4, faceShader, 'skin_living');
        h.box(-3, 46, 24, 3, 46, 26, () => TONES.iceMain, 'ice');
        // Sculpted flat primate nose bridge + recessed dark nostrils
        h.box(-1, 41, 28, 1, 43, 29, () => TONES.faceLit, 'skin_living');
        h.point(-1, 41, 29, TONES.faceDark, 'skin_living');
        h.point(1, 41, 29, TONES.faceDark, 'skin_living');
        // Snarling upper lip rim + recessed dark mouth corner
        h.box(-3, 38, 26, 3, 38, 28, () => TONES.mouthDark, 'eyelid_skin');
        // Long curved upper ivory canine fangs
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.5, y: 39.2, z: 27.8, rx: 1.0, ry: 1.0, rz: 1.0, p: 2.0 },
              { x: s * 2.7, y: 36.6, z: 28.6, rx: 0.75, ry: 0.85, rz: 0.75, p: 2.0 },
            ],
            () => TONES.fangIvory,
            'ashlar',
          );
          h.point(s * 1, 38, 28, TONES.fangBase, 'ashlar');
        }
        // Bright amber Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        h.placeForwardEyePair({
          ...EYE_SPEC,
          eyeStyle: 'cornea',
          irisHex: PAL.irisHex,
          pupilHex: PAL.pupilHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
          verticalSlit: false,
        });
        // Keep rear eye slice pure irisHex so LOD1 2x2x2 pooling stays bright amber instead of dark pupil
        for (const s of [-1, 1]) {
          for (let dy = 0; dy < EYE_SPEC.heightY; dy += 1) {
            for (let dx = 0; dx < EYE_SPEC.widthX; dx += 1) {
              h.point(s * (EYE_SPEC.xStartAbs + dx), EYE_SPEC.yEven + dy, EYE_SPEC.zCornea - 1, PAL.irisHex, 'eye_cornea');
            }
          }
        }
        // Iconic towering crystal-blue chillcrest crown sweeping back over skull
        sculptIceFin(h, [0, 48.0, 21.8], [0, 54.0, 16.5], [0, 58.2, 11.4], 2.8, 2.2, 1.35);
        sculptIceFin(h, [0, 47.0, 15.8], [0, 52.2, 11.2], [0, 55.2, 7.6], 2.2, 1.8, 1.25);
        for (const s of [-1, 1]) {
          sculptIceFin(h, [s * 3.4, 46.8, 20.6], [s * 5.8, 51.6, 15.4], [s * 7.6, 54.6, 10.6], 2.0, 1.65, 1.25);
        }
      });

      // 6. Jaw: articulated heavy roaring lower mandible with ivory lower tusks & shaggy beard
      part('jaw', 'head', [0, 38, 20], [-6, 33, 18], [6, 41, 30], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 37.6, z: 20.4, rx: 4.4, ry: 2.2, rz: 2.4, p: 2.2 },
            { x: 0, y: 36.8, z: 24.4, rx: 4.0, ry: 2.0, rz: 2.6, p: 2.25 },
            { x: 0, y: 36.6, z: 27.4, rx: 3.3, ry: 1.7, rz: 1.8, p: 2.25 },
          ],
          faceShader,
          'skin_living',
        );
        // Shaggy silver chin beard beneath mandible
        h.ellipsoid(0, 34.8, 24.2, 3.8, 1.9, 3.6, silverbackCoat, 'fur');
        // Recessed tongue tucked inside closed jaw
        h.box(-1, 37, 23, 1, 37, 25, () => TONES.tongueMuted, 'skin_living');
        // Lower canine fangs
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.1, y: 37.4, z: 26.8, rx: 0.85, ry: 0.85, rz: 0.85, p: 2.0 },
              { x: s * 2.2, y: 39.2, z: 27.6, rx: 0.7, ry: 0.75, rz: 0.7, p: 2.0 },
            ],
            () => TONES.fangIvory,
            'ashlar',
          );
        }
      });

      // 7. Massive Knuckle-Walking Forelimbs with Crystal Ice Elbow Spurs (flush y = 0)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'FL' : 'FR';
        const sx = evenLo(s * 14);
        const ex = evenLo(s * 17);
        const fx = evenLo(s * 16);

        part(
          `leg_${side}_upper`,
          'torso',
          [sx, 36, 7],
          [Math.min(sx, ex) - 7, 16, -1],
          [Math.max(sx, ex) + 7, 44, 17],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: sx, y: 37.5, z: 7.0, rx: 5.2, ry: 5.6, rz: 5.4, p: 2.25 },
                { x: (sx + ex) * 0.5, y: 28.8, z: 8.2, rx: 4.8, ry: 4.8, rz: 5.0, p: 2.25 },
                { x: ex, y: 20.0, z: 9.6, rx: 4.4, ry: 4.6, rz: 4.6, p: 2.25 },
              ],
              limbCoat,
              'fur',
            );
          },
        );

        part(
          `leg_${side}_lower`,
          `leg_${side}_upper`,
          [ex, 20, 10],
          [Math.min(ex, fx) - 8, 3, -1],
          [Math.max(ex, fx) + 8, 26, 19],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: ex, y: 20.4, z: 9.6, rx: 4.5, ry: 4.6, rz: 4.5, p: 2.25 },
                { x: (ex + fx) * 0.5, y: 12.6, z: 11.4, rx: 4.3, ry: 4.3, rz: 4.4, p: 2.25 },
                { x: fx, y: 5.4, z: 12.6, rx: 4.0, ry: 3.8, rz: 4.0, p: 2.25 },
              ],
              limbCoat,
              'fur',
            );
            // Armored crystal-cyan elbow guard & swept rear ice spurs
            h.ellipsoid(ex + s * 1.4, 19.6, 8.2, 3.8, 4.0, 3.6, iceFinShader, 'ice');
            sculptIceFin(h, [ex + s * 2.2, 20.6, 7.6], [ex + s * 4.4, 22.8, 4.0], [ex + s * 6.0, 24.4, 0.8], 2.2, 1.8, 1.25);
            sculptIceFin(h, [ex + s * 2.4, 17.4, 8.4], [ex + s * 4.4, 18.4, 5.2], [ex + s * 5.8, 19.2, 2.8], 1.85, 1.55, 1.25);
          },
        );

        part(
          `paw_${side}`,
          `leg_${side}_lower`,
          [fx, 5, 13],
          [fx - 6, 0, 7],
          [fx + 6, 8, 20],
          'skin_living',
          (h) => {
            h.cylinderY(fx, 0, 5, 12.6, 4.4, 4.2, padShader, 'skin_living');
            h.superEllipsoid(fx, 4.4, 12.4, 4.4, 2.8, 4.0, 2.35, padShader, 'skin_living');
            // Frosted ice knuckle ridge guard across forward edge
            h.box(fx - 3, 2, 15, fx + 3, 4, 16, () => TONES.iceMain, 'ice');
            for (const kdx of [-2, 0, 2]) {
              h.box(fx + kdx, 0, 16, fx + kdx, 1, 17, clawShader, 'ashlar');
            }
          },
        );
      }

      // 8. Stout Plantigrade Hind Legs & Soles (flush y = 0)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'BL' : 'BR';
        const px = evenLo(s * 9);
        const fx = evenLo(s * 10);

        part(
          `leg_${side}_upper`,
          'pelvis',
          [px, 17, -12],
          [px - 6, 7, -19],
          [px + 6, 25, -4],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: px, y: 18.4, z: -12.0, rx: 4.8, ry: 5.0, rz: 4.8, p: 2.25 },
                { x: fx, y: 9.6, z: -9.4, rx: 3.8, ry: 3.9, rz: 3.8, p: 2.25 },
              ],
              limbCoat,
              'fur',
            );
          },
        );

        part(
          `leg_${side}_lower`,
          `leg_${side}_upper`,
          [fx, 10, -9],
          [fx - 5, 1, -17],
          [fx + 5, 13, -4],
          'fur',
          (h) => {
            h.sculptChain(
              [
                { x: fx, y: 9.8, z: -9.4, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.25 },
                { x: fx, y: 3.2, z: -12.0, rx: 3.0, ry: 3.0, rz: 3.1, p: 2.25 },
              ],
              limbCoat,
              'fur',
            );
          },
        );

        part(
          `paw_${side}`,
          `leg_${side}_lower`,
          [fx, 3, -12],
          [fx - 6, 0, -17],
          [fx + 6, 5, -5],
          'skin_living',
          (h) => {
            h.cylinderY(fx, 0, 2, -11.0, 3.6, 4.4, padShader, 'skin_living');
            h.ellipsoid(fx, 2.2, -11.5, 3.4, 1.8, 3.8, padShader, 'skin_living');
            // Opposable inner ape hallux toe flush at y = 0..1
            const hx = fx - s * 4;
            h.box(hx, 0, -10, hx, 1, -8, padShader, 'skin_living');
            // 3 grounded keratin nails at front edge
            for (const dx of [-2, 0, 2]) {
              h.box(fx + dx, 0, -7, fx + dx, 1, -6, () => TONES.fangBase, 'ashlar');
            }
          },
        );
      }
    },
    extraAnimate(h, t, clip, actionT) {
      const jaw = h.joints.jaw;
      const tail = h.joints.tail_0;
      const isRoar = clip === 'roar' || clip === 'special' || clip === 'attack_bite';
      if (jaw) {
        jaw.rotation.x = isRoar ? 0.36 * (0.5 + 0.5 * Math.sin(actionT * 6.0)) : 0;
        jaw.object3D?.rotation?.set?.(jaw.rotation.x, jaw.rotation.y, jaw.rotation.z);
      }
      if (tail && (clip === 'idle' || clip === 'guard' || clip === 'prowl')) {
        tail.rotation.y = 0.2 * Math.sin(t * 2.1);
        tail.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
      }
    },
  });
  return Object.assign(handle, {
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  });
}

export function buildVisual(ctx = {}) {
  return buildChillcrestWhiteApeRig(ASSET_ID, ctx);
}

export function build(ctx = {}) {
  return buildChillcrestWhiteApeRig(ASSET_ID, ctx);
}

const CHILLCREST_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '寒冠白猿',
  nameEn: 'Chill-Crest Snowpeak White Ape',
  lore: '盘踞极寒雪峰冰洞的暴躁巨猿兽，头顶至脊背耸立冰晶青寒冠与锯齿冰脊，银白与浅霜蓝厚毛配冰刺护肘重臂及暗岩掌垫，獠牙巨口威慑力十足。',
  tags: ['monsters', 'c11_mid_tier_beast', 'alpine_snowline', 'white_ape', 'chillcrest', 'quadruped'],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'alpine_snowline',
  breakableParts: ['crystal_chillcrest', 'ice_spike_elbows'],
  weaknessDamageType: 'fire_slashing',
  voxelSize: VS,
  buildRigFn(opts = {}) {
    return buildChillcrestWhiteApeRig(ASSET_ID, { lodLevel: 0, ...opts });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    rigHandle?.animate?.(elapsed, animState);
  },
});

export function createInstance() {
  return CHILLCREST_ARCHETYPE_INSTANCE;
}

const BASE_ENTRY = buildMegafaunaEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '寒冠白猿',
  nameEn: 'Chill-Crest Snowpeak White Ape',
  lore: '盘踞极寒雪峰冰洞的暴躁巨猿兽，头顶至脊背耸立冰晶青寒冠与锯齿冰脊，银白与浅霜蓝厚毛配冰刺护肘重臂及暗岩掌垫，獠牙巨口威慑力十足。',
  category: 'creature',
  rigCategory: 'quadruped',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: ['monsters', 'c11_mid_tier_beast', 'alpine_snowline', 'white_ape', 'chillcrest', 'quadruped'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 1.24, h: 1.52, d: 1.48 }),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 150,
    maxPrimitives: 214,
    sharedMaterialKeys: MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: VS,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    ...BASE_ENTRY.creatureMeta,
    sizeTier: 'large_beast',
    threatRank: 'B',
    habitatBiome: 'alpine_snowline',
    breakableParts: Object.freeze(['crystal_chillcrest', 'ice_spike_elbows']),
    weaknessDamageType: 'fire_slashing',
    plainNamingVerified: true,
    speciesId: 'chillcrest_white_ape',
  }),
  polymorphicInstance: CHILLCREST_ARCHETYPE_INSTANCE,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
