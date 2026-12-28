/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_greysail_twinsaddle_mule.js
 * Wave CR-01 rebuilt pastoral caravan mount:
 * `c9_pet_greysail_twinsaddle_mule` (Greysail Twinsaddle Mule / 灰帆双鞍骡).
 *
 * Micro-voxel craft (`vs = 0.026m`):
 * - Pale dove-grey coat with classic mule dorsal spine stripe & shoulder cross.
 * - Charcoal hogged mane crest, lower-leg stockings, dark-tipped long mule ears,
 *   and tufted switch tail.
 * - Twin-seat leather caravan saddle (`mode: 'twin_saddle'`) with slate-blue
 *   sailcloth saddlebags, brass buckles, rolled sailcloth tarp, continuous leather
 *   stirrup straps with iron stirrups, braided leather bridle & dangling brass bell.
 * - Single sculpted equine hooves (`cloven: false`) flush at `y = 0..2`.
 * - Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31) with
 *   recessed orbits and exact `computeEyeSockets` parity.
 */

import {
  buildPastoralEntry,
  buildPastoralRig,
  computeEyeSockets,
  createPastoralExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/pastoralPackRigKit.js';

export const ASSET_ID = 'c9_pet_greysail_twinsaddle_mule';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;

export const NAME_ZH = '灰帆双鞍骡';
export const NAME_EN = 'Greysail Twinsaddle Mule';
export const LORE_ZH = '海雾商队驯养的苍灰良骡，背脊与肩胛带深炭十字纹，配双座栗革商队鞍与石板蓝帆布驮囊，铜铃清脆稳健耐劳，善行崎岖山道。';

export const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'fabric',
  'brass',
  'iron',
  'eye_cornea',
  'eyelid_skin',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.85, 0.64, 0.28]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 32, 16]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 4,
  yEven: 44,
  zEven: 26,
  widthZ: 3,
  heightY: 2,
  depthX: 2,
  irisHex: 0xd9a448,
  pupilHex: 0x16110c,
  glintHex: 0xfff8e2,
  lidHex: 0x5c6670,
  browHex: 0x353c45,
  horizontalPupil: true,
});

export const EYE_SOCKETS = computeEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VOXEL_SIZE,
  xCorneaAbs: EYE_CFG.xCorneaAbs,
  yEven: EYE_CFG.yEven,
  zEven: EYE_CFG.zEven,
  widthZ: EYE_CFG.widthZ,
  heightY: EYE_CFG.heightY,
  depthX: EYE_CFG.depthX,
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'HorizontalRect',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(0.020, VOXEL_SIZE),
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#5c6670',
  lashHex: '#252a30',
  lipHex: '#3e4248',
  backingHex: '#1f1c1a',
  eyeGlowHex: '#d9a448',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  idle: 'forage',
  strideHz: 1.65,
  sway: 0.036,
  lateral: 0.025,
  counter: 0.038,
  tailLag: 0.35,
  breathHz: 0.42,
  breath: 0.002,
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;

const SADDLE_SEAT = Object.freeze({ y: 1.03, z: -0.05, parentBoneId: 'torso' });

const T = Object.freeze({
  coatLit: makeTone('fur', 0xbac3cc, 0.011),
  coatMain: makeTone('fur', 0x9aa4af, 0.012),
  coatShade: makeTone('fur', 0x737e8a, 0.012),
  coatBelly: makeTone('fur', 0xd6dde3, 0.010),
  stripe: makeTone('fur', 0x363d46, 0.012),
  charcoal: makeTone('fur', 0x2b3038, 0.012),
  charcoalLit: makeTone('fur', 0x424954, 0.012),
  muzzlePale: makeTone('fur', 0xd2d8de, 0.010),
  noseDark: makeTone('fur', 0x34383f, 0.012),
  earInner: makeTone('fur', 0xb9bfc6, 0.010),
  hoofWall: makeTone('ashlar', 0x2b2e33, 0.016),
  hoofRim: makeTone('ashlar', 0x474c54, 0.014),
  hoofSole: makeTone('ashlar', 0x1a1c20, 0.012),
  leatherMain: makeTone('fur', 0x6f462b, 0.014),
  leatherDark: makeTone('fur', 0x402616, 0.012),
  sailMain: makeTone('silk', 0x4b6880, 0.016),
  sailDark: makeTone('silk', 0x384f63, 0.014),
  sailTrim: makeTone('silk', 0xb1c0cc, 0.012),
  tarpLight: makeTone('silk', 0x8ea0b0, 0.014),
  rope: makeTone('silk', 0xa89268, 0.014),
  brassMain: makeTone('metal', 0xd1a442, 0.016),
  brassBright: makeTone('metal', 0xebc464, 0.014),
  ironMain: makeTone('metal', 0x525a64, 0.016),
  ironDark: makeTone('metal', 0x32373f, 0.014),
});

const shadeCoatBase = makeSegmentedShader({
  lit: T.coatLit,
  main: T.coatMain,
  shade: T.coatShade,
  belly: T.coatBelly,
  dorsal: T.stripe,
  dorsalHalfW: 1.25,
  bellyThreshold: -0.48,
  litThreshold: 0.42,
  shadeThreshold: -0.2,
  mat: 'fur',
});

const shadeMuleTorso = (x, y, z, nx, ny, nz) => {
  // Iconic pale-grey mule shoulder cross ("crux")
  if (z >= 10 && z <= 12 && Math.abs(x) >= 2 && y >= 24 && y <= 34 && ny > -0.25) {
    return { color: T.stripe(x, y, z), mat: 'fur' };
  }
  return shadeCoatBase(x, y, z, nx, ny, nz);
};

const shadeLegStocking = (x, y, z) => {
  if (y <= 10) return { color: T.charcoal(x, y, z), mat: 'fur' };
  return { color: T.charcoalLit(x, y, z), mat: 'fur' };
};

const shadeNeckCoat = makeSegmentedShader({
  lit: T.coatLit,
  main: T.coatMain,
  shade: T.coatShade,
  belly: T.coatBelly,
  dorsal: T.charcoal,
  dorsalHalfW: 1.35,
  bellyThreshold: -0.5,
  mat: 'fur',
});

const shadeMuleHead = (x, y, z, nx, ny, nz) => {
  if (z >= 35.5) return { color: T.noseDark(x, y, z), mat: 'fur' };
  if (z >= 32.5) return { color: T.muzzlePale(x, y, z), mat: 'fur' };
  if (z >= 29 && ny < -0.55) return { color: T.muzzlePale(x, y, z), mat: 'fur' };
  return shadeCoatBase(x, y, z, nx, ny, nz);
};

const shadeBrass = (x, y, z, nx = 0, ny = 0) => (ny > 0.35 || nx > 0.4 ? T.brassBright(x, y, z) : T.brassMain(x, y, z));
const shadeIron = (x, y, z, _nx = 0, ny = 0) => (ny > 0.25 ? T.ironMain(x, y, z) : T.ironDark(x, y, z));
const shadeSail = (x, y, z, _nx = 0, ny = 0) => {
  if (y === 21 || z === -11 || z === 3) return T.sailTrim(x, y, z);
  return ny < -0.2 ? T.sailDark(x, y, z) : T.sailMain(x, y, z);
};

function buildMuleRig(id = ASSET_ID, ctx = {}) {
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);

  return buildPastoralRig({
    id,
    voxelSizeMeters: vs,
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    saddleSeat: SADDLE_SEAT,
    sculpt(part) {
      // 1. TORSO + 4 LEGS + TWIN-SEAT CARAVAN SADDLE & SAILCLOTH PANNIERS
      part('torso', 'root', [0, 26, 0], [-16, 0, -28], [16, 46, 26], 'fur', (h) => {
        // Rounded muscular caravan mule barrel (tapered domes at both ends)
        h.sculptChain(
          [
            { x: 0, y: 26.2, z: -21.5, rx: 4.8, ry: 5.2, rz: 4.2, p: 2.0 },
            { x: 0, y: 27.0, z: -16.5, rx: 7.4, ry: 7.6, rz: 7.2, p: 2.25 },
            { x: 0, y: 26.8, z: -6.0, rx: 7.7, ry: 7.3, rz: 7.6, p: 2.3 },
            { x: 0, y: 27.4, z: 5.5, rx: 8.1, ry: 8.1, rz: 7.6, p: 2.25 },
            { x: 0, y: 26.8, z: 14.5, rx: 7.8, ry: 7.8, rz: 6.8, p: 2.2 },
            { x: 0, y: 26.0, z: 19.8, rx: 5.4, ry: 5.6, rz: 4.4, p: 2.0 },
          ],
          shadeMuleTorso,
          'fur',
        );
        // Sculpted withers rise bridging smoothly into the neck crest
        h.superEllipsoid(0, 32.0, 12.0, 5.4, 5.2, 6.2, 2.2, shadeMuleTorso, 'fur');

        // Four strong sure-footed mule legs ending in single hooves flush at y = 0..2
        const legSpecs = [
          { x: -5.2, z: 12.5, hipY: 22.8, kneeY: 11.8, kneeZOff: 0.6, rHip: [2.8, 3.0], rMid: [2.1, 2.3], rKnee: [1.9, 2.1] },
          { x: 5.2, z: 12.5, hipY: 22.8, kneeY: 11.8, kneeZOff: 0.6, rHip: [2.8, 3.0], rMid: [2.1, 2.3], rKnee: [1.9, 2.1] },
          { x: -5.2, z: -14.8, hipY: 23.6, kneeY: 12.2, kneeZOff: -2.0, rHip: [3.2, 3.5], rMid: [2.3, 2.6], rKnee: [2.0, 2.2] },
          { x: 5.2, z: -14.8, hipY: 23.6, kneeY: 12.2, kneeZOff: -2.0, rHip: [3.2, 3.5], rMid: [2.3, 2.6], rKnee: [2.0, 2.2] },
        ];
        for (const lg of legSpecs) {
          h.sculptUngulateLeg({
            xHip: lg.x,
            zHip: lg.z,
            hipY: lg.hipY,
            kneeY: lg.kneeY,
            fetlockY: 5.0,
            kneeZOff: lg.kneeZOff,
            fetlockZOff: -0.3,
            hoofZOff: 0.5,
            rHip: lg.rHip,
            rMidUpper: lg.rMid,
            rKnee: lg.rKnee,
            rCannon: [1.48, 1.55],
            rFetlock: [1.75, 1.82],
            hoofH: 2,
            hoofRx: 2.0,
            hoofRz: 2.1,
            cloven: false,
            coatShade: shadeCoatBase,
            sockShade: shadeLegStocking,
            sockTopY: 13.5,
            hoofWall: T.hoofWall,
            hoofRim: T.hoofRim,
            hoofSole: T.hoofSole,
            hoofMat: 'ashlar',
            coatMat: 'fur',
          });
          // Forged-iron horseshoe edge along sole perimeter
          const hz = Math.round(lg.z + 0.5);
          h.point(lg.x - 1, 0, hz + 2, T.ironMain, 'iron');
          h.point(lg.x + 1, 0, hz + 2, T.ironMain, 'iron');
        }

        // Twin-seat caravan saddle blanket, leather seats & girth cinch
        h.sculptPackGear({
          mode: 'twin_saddle',
          torsoTopY: 34,
          torsoBotY: 20,
          zCenter: -2,
          halfW: 8,
          blanketMain: T.sailMain,
          blanketTrim: T.sailTrim,
          leatherMain: T.leatherMain,
          leatherDark: T.leatherDark,
          metalMain: shadeIron,
          brassBell: shadeBrass,
          ropeMain: T.rope,
          blanketMat: 'fabric',
        });

        // Refined bulging slate-blue sailcloth caravan saddlebags with rope ties & brass clasps
        for (const s of [-1, 1]) {
          h.superEllipsoid(s * 11.2, 26.8, -4.0, 3.0, 5.4, 7.2, 2.5, shadeSail, 'fabric');
          // Leather flap straps + brass buckle on outer face
          for (const sz of [-7, 1]) {
            h.box(s * 9, 25, sz, s * 14, 32, sz, T.leatherDark, 'fur');
            h.point(s * 14, 27, sz, T.brassBright, 'brass');
            h.point(s * 14, 26, sz, T.brassMain, 'brass');
          }
          // Continuous leather stirrup strap connecting saddle down into forged-iron stirrup
          h.box(s * 9, 19, 3, s * 9, 35, 3, T.leatherDark, 'fur');
          h.box(s * 9, 18, 2, s * 10, 20, 4, shadeIron, 'iron');
          h.point(s * 10, 19, 3, T.ironMain, 'iron');
        }

        // Rolled pale greysail canvas tarp lashed across rear cantle
        h.sculptChain(
          [
            { x: -7.5, y: 38.0, z: -10.5, rx: 2.3, ry: 2.3, rz: 2.3, p: 2.1 },
            { x: 0, y: 38.5, z: -10.5, rx: 2.5, ry: 2.5, rz: 2.5, p: 2.1 },
            { x: 7.5, y: 38.0, z: -10.5, rx: 2.3, ry: 2.3, rz: 2.3, p: 2.1 },
          ],
          (x, y, z) => {
            if (Math.abs(x) === 4 || Math.abs(x) === 5) return { color: T.rope(x, y, z), mat: 'fabric' };
            return { color: Math.abs(x) >= 7 ? T.sailDark(x, y, z) : T.tarpLight(x, y, z), mat: 'fabric' };
          },
          'fabric',
        );
        // Rope straps anchoring tarp cleanly into rear cantle & blanket
        for (const s of [-1, 1]) {
          h.box(s * 4, 34, -10, s * 5, 39, -9, T.leatherDark, 'fur');
        }

        // Leather breast collar wrapping smoothly around chest + brass caravan bell
        for (let x = -7; x <= 7; x += 1) {
          const zArc = Math.round(21.5 - (x * x) * 0.14);
          h.point(x, 27, zArc, T.leatherMain, 'fur');
          h.point(x, 28, zArc, T.leatherDark, 'fur');
        }
        for (const s of [-1, 1]) {
          h.box(s * 7, 27, 14, s * 8, 28, 17, T.leatherMain, 'fur');
          h.box(s * 8, 27, 10, s * 9, 29, 14, T.leatherDark, 'fur');
          h.point(s * 9, 28, 15, T.brassBright, 'brass');
        }
        // Dangling brass caravan bell mounted flush onto breast collar
        h.box(0, 25, 21, 0, 27, 22, T.leatherDark, 'fur');
        h.cylinderY(0, 21, 24, 22, 1.5, 1.5, shadeBrass, 'brass');
        h.point(0, 20, 22, T.ironDark, 'iron');
      });

      // 2. HEAD (includes FULL sculpted neck overlapping > 14v into torso chest)
      part('head', 'torso', [...HEAD_PIVOT], [-12, 24, 8], [12, 58, 38], 'fur', (h) => {
        // Full muscular arched mule neck rooted deep inside torso chest
        h.sculptChain(
          [
            { x: 0, y: 29.5, z: 12.0, rx: 5.2, ry: 5.4, rz: 5.2, p: 2.1 },
            { x: 0, y: 34.8, z: 15.8, rx: 4.5, ry: 4.8, rz: 4.8, p: 2.15 },
            { x: 0, y: 40.5, z: 19.6, rx: 3.9, ry: 4.2, rz: 4.2, p: 2.15 },
            { x: 0, y: 44.8, z: 22.8, rx: 3.6, ry: 3.8, rz: 3.8, p: 2.1 },
          ],
          shadeNeckCoat,
          'fur',
        );

        // Upright hogged charcoal mane crest sweeping from withers to poll
        h.sculptChain(
          [
            { x: 0, y: 34.5, z: 12.0, rx: 1.3, ry: 1.8, rz: 1.8, p: 2.0 },
            { x: 0, y: 40.5, z: 15.5, rx: 1.25, ry: 1.8, rz: 1.7, p: 2.0 },
            { x: 0, y: 46.2, z: 19.4, rx: 1.2, ry: 1.8, rz: 1.7, p: 2.0 },
            { x: 0, y: 49.4, z: 22.6, rx: 1.15, ry: 1.5, rz: 1.6, p: 2.0 },
          ],
          (x, y, z) => (y > 46 ? T.charcoal(x, y, z) : T.charcoalLit(x, y, z)),
          'fur',
        );

        // Noble sculpted mule head: wide brow/cheeks tapering to soft rounded muzzle
        h.sculptChain(
          [
            { x: 0, y: 45.2, z: 23.6, rx: 4.4, ry: 4.5, rz: 4.2, p: 2.1 },
            { x: 0, y: 44.5, z: 26.8, rx: 4.9, ry: 4.3, rz: 4.1, p: 2.15 },
            { x: 0, y: 42.4, z: 30.8, rx: 3.1, ry: 3.0, rz: 3.4, p: 2.1 },
            { x: 0, y: 40.6, z: 34.4, rx: 2.7, ry: 2.5, rz: 2.5, p: 2.0 },
          ],
          shadeMuleHead,
          'fur',
        );

        // Sculpted nostrils & soft lower lip line
        for (const s of [-1, 1]) {
          h.point(s * 1, 41, 37, T.charcoal, 'fur');
        }
        h.box(-1, 39, 36, 1, 39, 37, T.charcoal, 'fur');

        // Iconic long upright mule ears with pale inner hollows & dark charcoal tips
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.0, y: 48.0, z: 23.2, rx: 1.6, ry: 1.8, rz: 1.5, p: 2.0 },
              { x: s * 4.4, y: 52.0, z: 22.8, rx: 1.45, ry: 2.0, rz: 1.35, p: 2.0 },
              { x: s * 5.2, y: 55.6, z: 22.4, rx: 1.0, ry: 1.4, rz: 1.0, p: 2.0 },
            ],
            (x, y, z) => {
              if (y >= 54) return { color: T.charcoal(x, y, z), mat: 'fur' };
              if (z >= 23 && Math.abs(x) >= 3 && Math.abs(x) <= 5 && y >= 50 && y <= 53) {
                return { color: T.earInner(x, y, z), mat: 'fur' };
              }
              return { color: T.coatMain(x, y, z), mat: 'fur' };
            },
            'fur',
          );
        }

        // Braided leather bridle: poll strap, browband, noseband, cheek straps, brass rings & chin rein
        for (let x = -4; x <= 4; x += 1) {
          h.point(x, 48, 25, T.leatherDark, 'fur'); // browband
          h.point(x, 47, 29, T.leatherDark, 'fur');
        }
        for (let x = -3; x <= 3; x += 1) {
          h.point(x, 43, 32, T.leatherMain, 'fur'); // noseband top
          h.point(x, 38, 32, T.leatherDark, 'fur'); // noseband under chin
        }
        for (const s of [-1, 1]) {
          h.box(s * 3, 38, 32, s * 3, 43, 32, T.leatherMain, 'fur');
          h.point(s * 4, 41, 32, T.brassBright, 'brass'); // bridle bit ring
          // Sleek 6-connected cheek strap below eye & slender angled rein to neck side
          h.box(s * 4, 41, 26, s * 4, 41, 31, T.leatherDark, 'fur');
          h.box(s * 4, 40, 25, s * 4, 41, 26, T.leatherDark, 'fur');
          h.box(s * 4, 39, 24, s * 4, 40, 25, T.leatherDark, 'fur');
          h.box(s * 4, 38, 23, s * 4, 39, 24, T.leatherDark, 'fur');
          h.box(s * 3, 37, 20, s * 4, 38, 23, T.leatherDark, 'fur');
        }
        // Central brass nose buckle & dainty brass throat charm anchored cleanly into lower jaw
        h.point(0, 43, 33, T.brassBright, 'brass');
        h.box(0, 38, 27, 0, 40, 28, T.leatherDark, 'fur');
        h.cylinderY(0, 36, 37, 28, 1.0, 1.0, shadeBrass, 'brass');

        // Style A recessed living amber horizontal-pupil eyes (placed LAST so unobstructed)
        h.placeRecessedEyePair(EYE_CFG);
      });

      // 3. TAIL (arched mule tail with tufted charcoal switch)
      part('tail', 'torso', [0, 27, -21], [-6, 10, -32], [6, 32, -16], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 27.6, z: -18.5, rx: 1.9, ry: 2.0, rz: 2.2, p: 2.0 },
            { x: 0, y: 26.8, z: -23.0, rx: 1.55, ry: 1.6, rz: 1.7, p: 2.0 },
            { x: 0, y: 22.0, z: -25.8, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.0 },
            { x: 0, y: 16.5, z: -26.8, rx: 1.7, ry: 2.1, rz: 1.7, p: 2.1 },
            { x: 0, y: 13.0, z: -26.5, rx: 1.45, ry: 1.9, rz: 1.45, p: 2.0 },
          ],
          (x, y, z) => (y <= 18 ? T.charcoal(x, y, z) : T.coatShade(x, y, z)),
          'fur',
        );
      });
    },
  });
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.37, y: 0.0, z: -0.78 }),
  max: Object.freeze({ x: 0.37, y: 1.49, z: 0.99 }),
});

export function buildVisual(ctx = {}) {
  return buildMuleRig(ASSET_ID, ctx);
}

export function build(ctx = {}) {
  return buildMuleRig(ASSET_ID, ctx);
}

const BASE_ENTRY = buildPastoralEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: NAME_ZH,
  nameEn: NAME_EN,
  lore: LORE_ZH,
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
  tags: ['pet', 'mount', 'rare_morph', 'greysail_mule', 'twinsaddle'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'pets',
  sizeTier: 'large_beast',
  createInstance: BASE_ENTRY.createInstance,
  build,
});

export function createInstance(ctx = {}) {
  return BASE_ENTRY.createInstance(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
