/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_truffle_black_snout_piglet.js
 * Wave CR-01 Rebuild | Pastoral Pack Rig Kit (`vs = 0.022m`)
 * Asset: `c8_rnch_truffle_black_snout_piglet` (黑鼻松露小猪 / Truffle Black-Snout Piglet)
 *
 * Adorable plump truffle-foraging piglet (~0.48m tall x 0.76m long): warm
 * cream-sand coat, rich charcoal-black snout disk & head cap plus dark flank
 * patch, perky half-flopped ears, woven crimson truffle-forager collar with a
 * tiny hanging brass bell, tight curled tail, and dainty dark cloven trotters
 * grounded flat at y = 0..2.
 */

import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  buildPastoralEntry,
  buildPastoralRig,
  computeEyeSockets,
  createPastoralExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/pastoralPackRigKit.js';

export const ASSET_ID = 'c8_rnch_truffle_black_snout_piglet';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.022;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'skin_living',
  'fabric',
  'brass',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
]);

// Palette: warm cream-sand piglet, rich charcoal-black cap/snout/patch, crimson collar & brass bell
const TONE = Object.freeze({
  coatLit: makeTone('fur', 0xf3e4cc, 0.018),
  coatMain: makeTone('fur', 0xe1c8a9, 0.02),
  coatShade: makeTone('fur', 0xc0a07f, 0.018),
  coatBelly: makeTone('fur', 0xf6ecda, 0.016),
  darkLit: makeTone('fur', 0x454046, 0.018),
  darkMain: makeTone('fur', 0x2f2b30, 0.018),
  darkShade: makeTone('fur', 0x201d21, 0.016),
  snoutRim: makeTone('fur', 0x645960, 0.014),
  snoutMain: makeTone('fur', 0x2b262a, 0.013),
  nostril: makeTone('fur', 0x120f12, 0.01),
  earInner: makeTone('fur', 0xd69f99, 0.014),
  mouthCrease: makeTone('fur', 0x1a1518, 0.01),
  collarLit: makeTone('silk', 0xc44140, 0.016),
  collarMain: makeTone('silk', 0x992a2c, 0.016),
  collarTrim: makeTone('silk', 0xdda84e, 0.014),
  bellLit: makeTone('metal', 0xe8c05f, 0.016),
  bellMain: makeTone('metal', 0xc99638, 0.016),
  bellShade: makeTone('metal', 0x916722, 0.014),
  hoofWall: makeTone('fur', 0x30292d, 0.014),
  hoofSole: makeTone('fur', 0x1d181b, 0.012),
  hoofRim: makeTone('fur', 0x534a50, 0.013),
  cleftFur: makeTone('fur', 0x2f2b30, 0.012),
});

const EYE_IRIS_HEX = 0xdfa24c;
const EYE_PUPIL_HEX = 0x140f0c;
const EYE_GLINT_HEX = 0xfffaf0;
const EYE_LID_HEX = 0x7c6352;
const EYE_BROW_HEX = 0x2f2b30;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.16,
  nightGlow: 0.05,
  moodTint: 'bright_amber',
  nearLodMode: 'style_a_recessed',
  farLodMode: 'option1_micro_iris',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(VS, 0.02),
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#7c6352',
  lashHex: '#242024',
  lipHex: '#3b3337',
  backingHex: '#181316',
  eyeGlowHex: '#dfa24c',
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = Object.freeze([0, 13, 8]);
const EYE_X_ABS = 6;
const EYE_Y_EVEN = 14;
const EYE_Z_EVEN = 10;

export const EYE_SOCKETS = computeEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xCorneaAbs: EYE_X_ABS,
  yEven: EYE_Y_EVEN,
  zEven: EYE_Z_EVEN,
  widthZ: 3,
  heightY: 2,
  depthX: 2,
  irisHex: EYE_IRIS_HEX,
  eyelidHex: EYE_LID_HEX,
  pupilShape: 'Round',
  facingX: 1,
  facingZ: 0,
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);
export const availableActions = AVAILABLE_ACTIONS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 2.05,
  sway: 0.04,
  lateral: 0.026,
  counter: 0.02,
  tailLag: 0.78,
  breathHz: 0.5,
  breath: 0.002,
  anatomicalPreset: 'ungulate',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.1, 0.1], ry: [-0.14, 0.14], rz: [-0.07, 0.07], bend: 0.2 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.44], ry: [-0.36, 0.36], rz: [-0.14, 0.14], bend: 0.5 }),
  tail: jointLimits('tail', false, { rx: [-0.3, 0.36], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.54 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.38, 0.4], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.42 }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.38, 0.4], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.42 }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.38, 0.4], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.42 }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.38, 0.4], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.42 }),
});

function isPigletDarkPatch(x, y, z) {
  const flankL = ((z + 2.5) / 5.2) ** 2 + ((y - 15.8) / 4.2) ** 2 + ((x + 4.4) / 4.8) ** 2;
  const rumpDot = ((z + 9.2) / 3.2) ** 2 + ((y - 15.8) / 3.0) ** 2 + ((x - 3.6) / 3.2) ** 2;
  return flankL < 1.0 || rumpDot < 1.0;
}

const creamShader = makeSegmentedShader({
  lit: TONE.coatLit,
  main: TONE.coatMain,
  shade: TONE.coatShade,
  belly: TONE.coatBelly,
  bellyThreshold: -0.5,
  litThreshold: 0.38,
  shadeThreshold: -0.22,
  mat: 'fur',
});

const charcoalShader = makeSegmentedShader({
  lit: TONE.darkLit,
  main: TONE.darkMain,
  shade: TONE.darkShade,
  litThreshold: 0.42,
  shadeThreshold: -0.24,
  mat: 'fur',
});

function pigletBodyShader(x, y, z, nx = 0, ny = 0, nz = 0) {
  if (isPigletDarkPatch(x, y, z)) {
    return charcoalShader(x, y, z, nx, ny, nz);
  }
  return creamShader(x, y, z, nx, ny, nz);
}

function pigletHeadShader(x, y, z, nx = 0, ny = 0, nz = 0) {
  // Cute charcoal-black cap over crown/forehead, stopping above bright cream cheeks
  const capDome = ((x) / 5.6) ** 2 + ((y - 18.8) / 3.6) ** 2 + ((z - 10.6) / 4.6) ** 2;
  if (capDome < 1.0 && y >= 16.5) {
    return charcoalShader(x, y, z, nx, ny, nz);
  }
  // Charcoal blaze extending neatly down the nasal bridge into the black snout
  if (z >= 13.8 && y <= 16.2 && Math.abs(x) <= 3.6) {
    return { color: ny > 0.35 ? TONE.darkLit(x, y, z) : TONE.snoutMain(x, y, z), mat: 'skin_living' };
  }
  return creamShader(x, y, z, nx, ny, nz);
}

const pigletLegShader = makeSegmentedShader({
  lit: TONE.coatMain,
  main: TONE.coatShade,
  shade: TONE.coatShade,
  litThreshold: 0.45,
  shadeThreshold: -0.3,
  mat: 'fur',
});

export function buildVisual(ctx = {}) {
  return buildPastoralRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    sculpt(part) {
      // 1. Plump compact piglet barrel + charcoal flank patch + woven crimson truffle-forager collar + brass bell
      part('torso', 'root', [0, 12, -1], [-10, 4, -16], [10, 22, 12], 'fur', ({
        point,
        box,
        ellipsoid,
        superEllipsoid,
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 12.2, z: -11.8, rx: 3.8, ry: 3.6, rz: 2.5, p: 2.0 },
            { x: 0, y: 12.7, z: -6.8, rx: 7.2, ry: 6.5, rz: 5.2, p: 2.0 },
            { x: 0, y: 12.8, z: -0.4, rx: 7.8, ry: 6.8, rz: 5.8, p: 2.0 },
            { x: 0, y: 12.8, z: 5.0, rx: 7.2, ry: 6.5, rz: 4.8, p: 2.0 },
            { x: 0, y: 12.8, z: 7.8, rx: 7.0, ry: 6.5, rz: 3.6, p: 2.0 },
          ],
          pigletBodyShader,
          'fur',
        );

        // Soft rounded shoulder & rump pads overlapping articulated leg tops
        for (const s of [-1, 1]) {
          superEllipsoid(s * 4.5, 10.6, 5.5, 2.8, 3.2, 3.2, 2.05, pigletBodyShader, 'fur');
          superEllipsoid(s * 4.6, 10.8, -7.0, 3.0, 3.5, 3.4, 2.05, pigletBodyShader, 'fur');
        }

        // Proud woven crimson truffle-forager collar on phase-aligned bin z = 6..7 (zero LOD1 z-fight)
        for (let z = 6; z <= 7; z += 1) {
          const isTrim = z === 7;
          const ryCol = 7.4;
          const rxCol = 7.8;
          for (let y = 6; y <= 20; y += 1) {
            for (let x = -8; x <= 8; x += 1) {
              const d = Math.hypot(x / rxCol, (y - 12.8) / ryCol);
              if (d >= 0.80 && d <= 1.04) {
                const goldStitch = isTrim && ((Math.abs(x) + y) % 3 === 0);
                const col = goldStitch
                  ? TONE.collarTrim(x, y, z)
                  : (y >= 15 ? TONE.collarLit(x, y, z) : TONE.collarMain(x, y, z));
                point(x, y, z, col, 'fabric');
              }
            }
          }
        }
        // Solid front collar tab & brass attachment clasp
        box(-1, 6, 7, 1, 8, 9, TONE.collarMain, 'fabric');
        point(0, 7, 9, TONE.collarTrim, 'fabric');

        // Cute rounded hanging brass jingle-bell seated directly beneath front collar
        ellipsoid(0, 5.6, 9.6, 1.35, 1.35, 1.25, (x, y, z, _nx, ny) => {
          if (y <= 5 && x === 0 && z >= 10) return { color: TONE.bellShade(x, y, z), mat: 'brass' };
          return { color: ny > 0.15 ? TONE.bellLit(x, y, z) : TONE.bellMain(x, y, z), mat: 'brass' };
        }, 'brass');
      });

      // 2. Cute oversized baby head (neck tucked cleanly INSIDE proud collar to eliminate LOD1 z-fight),
      //    charcoal-black head cap & rounded snout disk with slate rim & recessed nostrils,
      //    perky half-flopped ears, and bright Style A amber-honey eyes
      part('head', 'torso', [...HEAD_PIVOT], [-10, 6, 0], [10, 24, 18], 'fur', ({
        point,
        clearBox,
        ellipsoid,
        superEllipsoid,
        sculptChain,
        placeRecessedEyePair,
      }) => {
        // Inner neck deeply seated inside torso shoulder collar (z=2.8..7.8) for LOD0/LOD1 limit contact,
        // then blossoming cleanly into round baby cranium ahead of collar (z=11.0)
        sculptChain(
          [
            { x: 0, y: 12.4, z: 2.8, rx: 4.9, ry: 4.8, rz: 3.0, p: 2.0 },
            { x: 0, y: 12.8, z: 5.2, rx: 4.8, ry: 4.6, rz: 2.8, p: 2.0 },
            { x: 0, y: 13.2, z: 7.8, rx: 4.8, ry: 4.6, rz: 2.6, p: 2.0 },
            { x: 0, y: 14.4, z: 11.0, rx: 6.8, ry: 6.0, rz: 4.2, p: 2.05 },
            { x: 0, y: 13.4, z: 13.8, rx: 4.1, ry: 3.3, rz: 2.4, p: 2.05 },
            { x: 0, y: 12.8, z: 15.5, rx: 3.2, ry: 2.6, rz: 1.8, p: 2.1 },
          ],
          pigletHeadShader,
          'fur',
        );

        // Soft cream cheeks framing the dark snout & sparkling amber eyes
        for (const s of [-1, 1]) {
          ellipsoid(s * 4.0, 12.0, 10.8, 2.7, 2.5, 2.9, creamShader, 'fur');
        }

        // Rich charcoal-black softly-rounded snout disk (`skin_living`) with readable slate rim & nostrils
        superEllipsoid(0, 12.8, 16.2, 3.2, 2.5, 1.15, 2.05, (x, y, z) => {
          const rNorm = Math.hypot(x / 3.1, (y - 12.8) / 2.4);
          if (rNorm > 0.68) return { color: TONE.snoutRim(x, y, z), mat: 'skin_living' };
          return { color: TONE.snoutMain(x, y, z), mat: 'skin_living' };
        }, 'skin_living');

        for (const s of [-1, 1]) {
          clearBox(s * 1, 13, 17, s * 1, 13, 17);
          point(s * 1, 13, 16, TONE.nostril, 'skin_living');
          point(s * 2, 13, 16, TONE.snoutRim, 'skin_living');
        }
        for (let x = -2; x <= 2; x += 1) {
          point(x, 10, 15, TONE.mouthCrease, 'skin_living');
        }

        // Perky half-flopped charcoal-tipped ears (rise to y=21 -> ~0.484m total height!)
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 4.2, y: 17.6, z: 9.0, rx: 1.5, ry: 1.7, rz: 1.7, p: 2.15 },
              { x: s * 6.4, y: 19.6, z: 9.6, rx: 1.6, ry: 1.7, rz: 1.8, p: 2.15 },
              { x: s * 7.6, y: 20.0, z: 11.4, rx: 1.35, ry: 1.3, rz: 1.5, p: 2.1 },
            ],
            (x, y, z, _nx, ny, nz) => {
              if (y >= 19.2 || z >= 10.6) {
                return { color: ny > 0.3 ? TONE.darkLit(x, y, z) : TONE.darkMain(x, y, z), mat: 'fur' };
              }
              if (nz > 0.25 && z >= 9.6) {
                return { color: TONE.earInner(x, y, z), mat: 'skin_living' };
              }
              return { color: TONE.coatMain(x, y, z), mat: 'fur' };
            },
            'fur',
          );
        }

        // Style A recessed warm bright amber eyes (`eye_cornea` + `eyelid_skin`)
        placeRecessedEyePair({
          xCorneaAbs: EYE_X_ABS,
          yEven: EYE_Y_EVEN,
          zEven: EYE_Z_EVEN,
          widthZ: 3,
          heightY: 2,
          depthX: 2,
          irisHex: EYE_IRIS_HEX,
          pupilHex: EYE_PUPIL_HEX,
          glintHex: EYE_GLINT_HEX,
          lidHex: EYE_LID_HEX,
          browHex: EYE_BROW_HEX,
          horizontalPupil: false,
        });
      });

      // 3. Cute tight curled spiral piglet tail with charcoal tip
      part('tail', 'torso', [0, 13, -12], [-5, 9, -19], [5, 20, -9], 'fur', ({
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 12.6, z: -10.6, rx: 1.55, ry: 1.55, rz: 1.55, p: 2.0 },
            { x: 0.2, y: 13.8, z: -13.6, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.0 },
            { x: 1.6, y: 15.2, z: -15.2, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.0 },
            { x: 0.6, y: 17.0, z: -15.6, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.0 },
            { x: -1.3, y: 16.8, z: -15.0, rx: 1.25, ry: 1.25, rz: 1.25, p: 2.0 },
            { x: -1.2, y: 15.0, z: -14.8, rx: 1.2, ry: 1.2, rz: 1.2, p: 2.0 },
          ],
          (x, y, z, _nx, _ny, _nz, t) => ({
            color: t > 0.66 ? TONE.darkMain(x, y, z) : TONE.coatShade(x, y, z),
            mat: 'fur',
          }),
          'fur',
        );
      });

      // 4. Dainty short legs ending in dark cloven trotters grounded flat at y = 0..2
      const legs = [
        { name: 'leg_FL', x: -4, z: 6, hipY: 9, kneeY: 5, kneeZOff: 0.7, front: true },
        { name: 'leg_FR', x: 4, z: 6, hipY: 9, kneeY: 5, kneeZOff: 0.7, front: true },
        { name: 'leg_BL', x: -4, z: -7, hipY: 9.5, kneeY: 5, kneeZOff: -1.0, front: false },
        { name: 'leg_BR', x: 4, z: -7, hipY: 9.5, kneeY: 5, kneeZOff: -1.0, front: false },
      ];
      for (const leg of legs) {
        part(
          leg.name,
          'torso',
          [leg.x, leg.hipY, leg.z],
          [leg.x - 4, 0, leg.z - 4],
          [leg.x + 4, leg.hipY + 4, leg.z + 4],
          'fur',
          ({ sculptUngulateLeg }) => {
            sculptUngulateLeg({
              xHip: leg.x,
              zHip: leg.z,
              hipY: leg.hipY,
              kneeY: leg.kneeY,
              fetlockY: 3.0,
              kneeZOff: leg.kneeZOff,
              fetlockZOff: -0.1,
              hoofZOff: 0.3,
              rHip: leg.front ? [1.85, 2.0] : [2.05, 2.25],
              rMidUpper: leg.front ? [1.5, 1.65] : [1.6, 1.8],
              rKnee: [1.35, 1.45],
              rCannon: [1.15, 1.25],
              rFetlock: [1.25, 1.35],
              hoofH: 2,
              hoofRx: 1.4,
              hoofRz: 1.55,
              cloven: true,
              coatShade: pigletLegShader,
              hoofWall: TONE.hoofWall,
              hoofSole: TONE.hoofSole,
              hoofRim: TONE.hoofRim,
              cleftColor: TONE.cleftFur,
              hoofMat: 'ashlar',
              coatMat: 'fur',
            });
          },
        );
      }
    },
  });
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
}

export const ASSET_ENTRY = buildPastoralEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '黑鼻松露小猪',
  nameEn: 'Truffle Black-Snout Piglet',
  lore: 'A plump cream-coated truffle piglet wearing a crimson forager collar and brass bell, eager to root beneath oak roots.',
  vs: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.187, y: 0.0, z: -0.374 }),
    max: Object.freeze({ x: 0.187, y: 0.484, z: 0.374 }),
  }),
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: ['fauna', 'livestock', 'pet', 'ranch', 'swine', 'piglet', 'quadruped'],
  buildVisual,
});

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
