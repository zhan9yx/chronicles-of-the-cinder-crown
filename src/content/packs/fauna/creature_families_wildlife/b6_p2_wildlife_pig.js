/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_pig.js
 * Wave CR-01 Rebuild | Pastoral Pack Rig Kit (`vs = 0.022m`)
 * Asset: `c4_wildlife_pig` (荒野花猪 / Wildlife Pig)
 *
 * Stocky rustic meadow hog (~0.76m tall x 1.28m long): sturdy rounded barrel
 * torso, sandy-ochre & russet bristle dorsal ridge, heavy sculpted neck &
 * sloping brow, flat sculpted snout disk with twin recessed dark nostrils,
 * tiny ivory stub tusks, broad forward-folded floppy ears, distinct curled
 * spiral tail, and short muscular kneed/hocked legs ending in crisp dark
 * cloven trotters grounded flat at y = 0..2.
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

export const ASSET_ID = 'c4_wildlife_pig';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.022;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['root_forage', 'trot_cluster', 'startle_squeal']);

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'skin_living',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
]);

// Palette: clean segmented sandy-ochre & russet bristle hog with zero hash noise
const TONE = Object.freeze({
  coatLit: makeTone('fur', 0xd1a272, 0.02),
  coatMain: makeTone('fur', 0xb88456, 0.022),
  coatShade: makeTone('fur', 0x8a5d3a, 0.02),
  coatBelly: makeTone('fur', 0xd9bb94, 0.018),
  patchRusset: makeTone('fur', 0x7d4c2f, 0.022),
  patchDark: makeTone('fur', 0x663c26, 0.02),
  bristleLit: makeTone('fur', 0x6d4a32, 0.02),
  bristleDark: makeTone('fur', 0x4b3322, 0.018),
  snoutLit: makeTone('fur', 0xcf8e83, 0.014),
  snoutMain: makeTone('fur', 0xb6746b, 0.015),
  snoutRim: makeTone('fur', 0x91564f, 0.013),
  earInner: makeTone('fur', 0xc48279, 0.014),
  nostril: makeTone('fur', 0x2a1a18, 0.01),
  mouthCrease: makeTone('fur', 0x5c322e, 0.012),
  tuskIvory: makeTone('fur', 0xe8dcc4, 0.012),
  hoofWall: makeTone('fur', 0x352923, 0.014),
  hoofSole: makeTone('fur', 0x231b16, 0.012),
  hoofRim: makeTone('fur', 0x54443b, 0.013),
  cleftFur: makeTone('fur', 0x4b3322, 0.012),
});

const EYE_IRIS_HEX = 0xd9a052;
const EYE_PUPIL_HEX = 0x1a120d;
const EYE_GLINT_HEX = 0xfff8e2;
const EYE_LID_HEX = 0x6e4b32;
const EYE_BROW_HEX = 0x4b3322;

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
  nightGlow: 0.04,
  moodTint: 'warm_amber',
  nearLodMode: 'style_a_recessed',
  farLodMode: 'option1_micro_iris',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(VS, 0.02),
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#6e4b32',
  lashHex: '#35251a',
  lipHex: '#7d4a44',
  backingHex: '#2a1a18',
  eyeGlowHex: '#d9a052',
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = Object.freeze([0, 21, 14]);
const EYE_X_ABS = 7;
const EYE_Y_EVEN = 22;
const EYE_Z_EVEN = 20;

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
  'backstep',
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
  strideHz: 1.62,
  sway: 0.04,
  lateral: 0.026,
  counter: 0.022,
  tailLag: 0.72,
  breathHz: 0.4,
  breath: 0.002,
  anatomicalPreset: 'ungulate',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.12, 0.12], ry: [-0.16, 0.16], rz: [-0.08, 0.08], bend: 0.22 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.48], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.56 }),
  tail: jointLimits('tail', false, { rx: [-0.28, 0.32], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.5 }),
  leg_FL: jointLimits('leg_FL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.45 }),
  leg_FR: jointLimits('leg_FR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.45 }),
  leg_BL: jointLimits('leg_BL', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.45 }),
  leg_BR: jointLimits('leg_BR', false, { rx: [-0.42, 0.42], ry: [-0.1, 0.1], rz: [-0.1, 0.1], bend: 0.45 }),
});

// Organic meadow saddle & rump markings (smooth curved contours, zero noise)
function isHogRussetPatch(x, y, z) {
  const saddle = ((z - 2) / 9.0) ** 2 + ((y - 25.5) / 6.2) ** 2 + ((x + 1.5) / 8.5) ** 2;
  const hipR = ((z + 14.5) / 6.5) ** 2 + ((y - 22.0) / 5.2) ** 2 + ((x - 6.0) / 6.2) ** 2;
  return saddle < 1.0 || hipR < 1.0;
}

const baseHogShader = makeSegmentedShader({
  lit: TONE.coatLit,
  main: TONE.coatMain,
  shade: TONE.coatShade,
  belly: TONE.coatBelly,
  dorsal: TONE.bristleDark,
  dorsalHalfW: 1.5,
  bellyThreshold: -0.56,
  litThreshold: 0.42,
  shadeThreshold: -0.24,
  mat: 'fur',
});

function hogBodyShader(x, y, z, nx = 0, ny = 0, nz = 0) {
  if (ny > 0.6 && Math.abs(x) <= 1.6 && z >= -18 && z <= 16) {
    return { color: Math.abs(x) <= 0.7 ? TONE.bristleDark(x, y, z) : TONE.bristleLit(x, y, z), mat: 'fur' };
  }
  if (isHogRussetPatch(x, y, z) && ny > -0.35) {
    return { color: ny > 0.25 ? TONE.patchRusset(x, y, z) : TONE.patchDark(x, y, z), mat: 'fur' };
  }
  return baseHogShader(x, y, z, nx, ny, nz);
}

const hogLegShader = makeSegmentedShader({
  lit: TONE.coatMain,
  main: TONE.coatShade,
  shade: TONE.patchDark,
  litThreshold: 0.5,
  shadeThreshold: -0.3,
  mat: 'fur',
});

const hogHeadShader = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  // Keep dorsal bristle ridge ending cleanly at the forehead crown so the face bridge breathes warmly
  if (ny > 0.62 && Math.abs(x) <= 1.3 && z >= 10 && z <= 19.2) {
    return { color: TONE.bristleDark(x, y, z), mat: 'fur' };
  }
  if (z >= 26.2 && y <= 21.5 && ny < 0.42) {
    return { color: ny < -0.35 ? TONE.snoutRim(x, y, z) : TONE.snoutMain(x, y, z), mat: 'skin_living' };
  }
  if (z >= 10 && z <= 17.5 && y >= 24.5 && Math.abs(x) <= 4.4 && ny > 0.35) {
    return { color: TONE.patchRusset(x, y, z), mat: 'fur' };
  }
  return baseHogShader(x, y, z, nx, ny, nz);
};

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
      // 1. Sturdy rounded barrel torso with muscular shoulders, haunches & bristled spine crest
      part('torso', 'root', [0, 18, -2], [-14, 8, -26], [14, 36, 22], 'fur', ({
        ellipsoid,
        superEllipsoid,
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 18.8, z: -21.4, rx: 4.8, ry: 4.4, rz: 3.2, p: 2.0 },
            { x: 0, y: 19.6, z: -14.8, rx: 10.2, ry: 9.5, rz: 7.4, p: 2.15 },
            { x: 0, y: 19.4, z: -2.0, rx: 11.2, ry: 10.4, rz: 9.2, p: 2.15 },
            { x: 0, y: 20.6, z: 9.0, rx: 10.6, ry: 10.0, rz: 7.8, p: 2.15 },
            { x: 0, y: 19.8, z: 16.0, rx: 8.2, ry: 7.9, rz: 4.0, p: 2.05 },
          ],
          hogBodyShader,
          'fur',
        );

        // Sculpted muscular shoulder & ham caps hugging top of articulated legs
        for (const s of [-1, 1]) {
          superEllipsoid(s * 7.2, 16.4, 9.5, 4.2, 5.0, 4.8, 2.1, hogBodyShader, 'fur');
          superEllipsoid(s * 7.4, 17.0, -14.2, 4.4, 5.4, 5.2, 2.1, hogBodyShader, 'fur');
        }

        // Pronounced rustic dorsal bristle ridge peaking over heavy withers (~0.75-0.77m)
        sculptChain(
          [
            { x: 0, y: 28.0, z: -16.2, rx: 1.8, ry: 1.6, rz: 2.6, p: 2.0 },
            { x: 0, y: 29.6, z: -8.0, rx: 2.0, ry: 2.2, rz: 3.6, p: 2.05 },
            { x: 0, y: 30.6, z: 1.0, rx: 2.1, ry: 2.5, rz: 4.0, p: 2.1 },
            { x: 0, y: 31.2, z: 9.0, rx: 2.2, ry: 2.8, rz: 4.2, p: 2.1 },
            { x: 0, y: 29.6, z: 14.2, rx: 1.9, ry: 2.0, rz: 3.0, p: 2.05 },
          ],
          (x, y, z, _nx, ny) => ({
            color: ny > 0.35 || y >= 32 ? TONE.bristleDark(x, y, z) : TONE.bristleLit(x, y, z),
            mat: 'fur',
          }),
          'fur',
        );
        // Sculpted shoulder bristle crest humps (2v thick for LOD1 survival)
        ellipsoid(0, 32.2, 8.2, 1.5, 1.8, 3.0, TONE.bristleDark, 'fur');
        ellipsoid(0, 31.4, 2.2, 1.4, 1.6, 2.8, TONE.bristleDark, 'fur');
      });

      // 2. Heavy sculpted neck (tucked strictly inside torso chest to prevent coplanar LOD1 z-fight),
      //    sloping brow, rounded snout disk with twin recessed nostrils, stub tusks,
      //    broad forward-folded floppy ears, and Style A recessed amber eyes
      part('head', 'torso', [...HEAD_PIVOT], [-14, 10, 6], [14, 36, 34], 'fur', ({
        point,
        clearBox,
        ellipsoid,
        superEllipsoid,
        sculptChain,
        placeRecessedEyePair,
      }) => {
        // Thick pig neck inset cleanly inside torso chest (z=10..15) -> broad cranium -> sloping muzzle
        sculptChain(
          [
            { x: 0, y: 19.6, z: 10.5, rx: 7.4, ry: 6.9, rz: 4.0, p: 2.05 },
            { x: 0, y: 20.8, z: 15.2, rx: 7.6, ry: 7.1, rz: 4.6, p: 2.1 },
            { x: 0, y: 21.8, z: 19.6, rx: 8.1, ry: 7.3, rz: 5.0, p: 2.1 },
            { x: 0, y: 21.0, z: 23.4, rx: 5.8, ry: 4.9, rz: 3.4, p: 2.1 },
            { x: 0, y: 19.5, z: 26.5, rx: 4.5, ry: 3.7, rz: 2.8, p: 2.15 },
            { x: 0, y: 18.8, z: 28.4, rx: 4.0, ry: 3.2, rz: 2.0, p: 2.15 },
          ],
          hogHeadShader,
          'fur',
        );

        // Chubby rustic jowls & sloping brow pad over eye sockets
        for (const s of [-1, 1]) {
          ellipsoid(s * 5.0, 18.0, 18.5, 3.4, 3.4, 4.0, hogBodyShader, 'fur');
        }
        // Rounded crown crest ridge behind forehead (stops short of brow bridge)
        sculptChain(
          [
            { x: 0, y: 28.0, z: 11.2, rx: 1.7, ry: 1.6, rz: 2.2, p: 2.0 },
            { x: 0, y: 28.6, z: 15.5, rx: 1.7, ry: 1.8, rz: 2.6, p: 2.0 },
            { x: 0, y: 28.2, z: 18.6, rx: 1.4, ry: 1.4, rz: 1.8, p: 2.0 },
          ],
          TONE.bristleDark,
          'fur',
        );

        // Flat softly-rounded fleshy snout disk (`skin_living`) with beveled rim & twin recessed nostrils
        superEllipsoid(0, 18.8, 29.4, 3.9, 3.1, 1.35, 2.05, (x, y, z) => {
          const rNorm = Math.hypot(x / 3.8, (y - 18.8) / 3.0);
          if (rNorm > 0.72) return { color: TONE.snoutRim(x, y, z), mat: 'skin_living' };
          return { color: y >= 19.2 ? TONE.snoutLit(x, y, z) : TONE.snoutMain(x, y, z), mat: 'skin_living' };
        }, 'skin_living');

        // Crisp dark nostrils recessed 1 voxel into the front snout disk face
        for (const s of [-1, 1]) {
          clearBox(s * 1, 19, 31, s * 2, 19, 31);
          point(s * 1, 19, 30, TONE.nostril, 'skin_living');
          point(s * 2, 19, 30, TONE.snoutRim, 'skin_living');
          point(s * 1, 19, 29, TONE.nostril, 'skin_living');
        }
        // Subtle smiling dark mouth crease under the snout disk
        for (let x = -3; x <= 3; x += 1) {
          point(x, 16, 28, TONE.mouthCrease, 'skin_living');
          point(x, 16, 29, TONE.mouthCrease, 'skin_living');
        }
        for (const s of [-1, 1]) {
          point(s * 4, 16, 27, TONE.mouthCrease, 'skin_living');
          point(s * 4, 17, 26, TONE.mouthCrease, 'skin_living');
        }

        // Tiny rustic ivory stub tusks firmly seated into lower muzzle cheeks (2v wide base for LOD1)
        for (const s of [-1, 1]) {
          point(s * 4, 17, 26, TONE.tuskIvory, 'ashlar');
          point(s * 4, 17, 27, TONE.tuskIvory, 'ashlar');
          point(s * 5, 17, 26, TONE.tuskIvory, 'ashlar');
          point(s * 5, 18, 26, TONE.tuskIvory, 'ashlar');
        }

        // Broad softly-tapered forward-folded floppy meadow hog ears (solid >= 2v thick for LOD1)
        for (const s of [-1, 1]) {
          sculptChain(
            [
              { x: s * 5.8, y: 26.2, z: 16.5, rx: 1.9, ry: 2.1, rz: 2.1, p: 2.0 },
              { x: s * 8.4, y: 29.0, z: 17.6, rx: 2.0, ry: 2.1, rz: 2.2, p: 2.0 },
              { x: s * 9.8, y: 29.0, z: 20.0, rx: 1.8, ry: 1.6, rz: 2.0, p: 2.0 },
              { x: s * 9.4, y: 26.8, z: 22.4, rx: 1.4, ry: 1.3, rz: 1.6, p: 2.0 },
            ],
            (x, y, z, _nx, ny, nz) => {
              // Warm inner ear face facing forward-down, dusky russet-umber outer back
              if (nz > 0.25 && ny < 0.35 && z >= 18) {
                return { color: TONE.earInner(x, y, z), mat: 'skin_living' };
              }
              return { color: y >= 29 ? TONE.bristleDark(x, y, z) : TONE.bristleLit(x, y, z), mat: 'fur' };
            },
            'fur',
          );
        }

        // Style A recessed blinkable amber-honey eyes (`eye_cornea` + `eyelid_skin`)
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

      // 3. Distinct curled spiral hog tail rooted deeply into rump
      part('tail', 'torso', [0, 21, -20], [-6, 16, -32], [6, 30, -16], 'fur', ({
        sculptChain,
      }) => {
        sculptChain(
          [
            { x: 0, y: 20.6, z: -18.8, rx: 1.9, ry: 1.9, rz: 1.9, p: 2.0 },
            { x: 0.4, y: 21.8, z: -22.8, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.0 },
            { x: 2.2, y: 24.0, z: -25.4, rx: 1.45, ry: 1.45, rz: 1.45, p: 2.0 },
            { x: 1.0, y: 26.8, z: -26.0, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.0 },
            { x: -1.7, y: 26.5, z: -25.2, rx: 1.35, ry: 1.35, rz: 1.35, p: 2.0 },
            { x: -1.9, y: 23.6, z: -24.4, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.0 },
            { x: -0.2, y: 22.8, z: -26.2, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.0 },
          ],
          (x, y, z, _nx, _ny, _nz, t) => ({
            color: t > 0.72 ? TONE.bristleDark(x, y, z) : TONE.coatShade(x, y, z),
            mat: 'fur',
          }),
          'fur',
        );
      });

      // 4. Four short muscular kneed/hocked legs ending in crisp dark cloven trotters at y = 0..2
      const legs = [
        { name: 'leg_FL', x: -7, z: 10, hipY: 14, kneeY: 7, kneeZOff: 1.2, front: true },
        { name: 'leg_FR', x: 7, z: 10, hipY: 14, kneeY: 7, kneeZOff: 1.2, front: true },
        { name: 'leg_BL', x: -7, z: -14, hipY: 15, kneeY: 7.5, kneeZOff: -1.6, front: false },
        { name: 'leg_BR', x: 7, z: -14, hipY: 15, kneeY: 7.5, kneeZOff: -1.6, front: false },
      ];
      for (const leg of legs) {
        part(
          leg.name,
          'torso',
          [leg.x, leg.hipY, leg.z],
          [leg.x - 5, 0, leg.z - 6],
          [leg.x + 5, leg.hipY + 5, leg.z + 6],
          'fur',
          ({ sculptUngulateLeg }) => {
            sculptUngulateLeg({
              xHip: leg.x,
              zHip: leg.z,
              hipY: leg.hipY,
              kneeY: leg.kneeY,
              fetlockY: 4.0,
              kneeZOff: leg.kneeZOff,
              fetlockZOff: -0.3,
              hoofZOff: 0.4,
              rHip: leg.front ? [2.6, 2.9] : [2.9, 3.2],
              rMidUpper: leg.front ? [2.1, 2.3] : [2.3, 2.6],
              rKnee: [1.9, 2.1],
              rCannon: [1.45, 1.55],
              rFetlock: [1.65, 1.7],
              hoofH: 2,
              hoofRx: 1.85,
              hoofRz: 2.0,
              cloven: true,
              coatShade: hogLegShader,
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
  name: '荒野花猪',
  nameEn: 'Wildlife Pig',
  lore: 'A stocky rustic meadow hog with a bristled dorsal ridge, broad folded ears, and a keen rooting snout.',
  vs: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.253, y: 0.0, z: -0.638 }),
    max: Object.freeze({ x: 0.253, y: 0.748, z: 0.638 }),
  }),
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: ['fauna', 'wildlife', 'swine', 'pig', 'quadruped'],
  buildVisual,
});

export function createInstance() {
  return ASSET_ENTRY.createInstance();
}

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
