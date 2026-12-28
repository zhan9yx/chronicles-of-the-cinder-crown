/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_gentle_fleece_alpaca.js
 * Wave CR-01 rebuilt pastoral ranch companion:
 * `c8_rnch_gentle_fleece_alpaca` (Gentle Fleece Alpaca / 温顺绵绒羊驼).
 *
 * Micro-voxel craft (`vs = 0.024m`, ~1.48m tall):
 * - Rounded billowing cream-ivory wool fleece volumes along torso & tall upright
 *   swan-like alpaca neck (pure sculpted wool lobes, zero noise speckle).
 * - Fluffy wool forehead topknot, delicate upright alert alpaca ears, soft tan
 *   muzzle with dark velvet nose.
 * - Woven crimson-gold ranch neckband wrapping completely around the neck with a
 *   hanging flared brass meadow bell (`mode: 'collar_bell'`).
 * - Bushy curved fleece tail & slender camelid legs ending in padded two-toed
 *   camelid feet (`paddedFoot: true`) grounded strictly at `y = 0..2`.
 * - Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31) with
 *   warm dark-amber iris (`#d49b44`) and exact `computeEyeSockets` parity.
 */

import {
  buildPastoralEntry,
  buildPastoralRig,
  computeEyeSockets,
  createPastoralExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/pastoralPackRigKit.js';

export const ASSET_ID = 'c8_rnch_gentle_fleece_alpaca';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;

export const NAME_ZH = '温顺绵绒羊驼';
export const NAME_EN = 'Gentle Fleece Alpaca';
export const LORE_ZH = '牧场驯养的温顺绵绒羊驼，通体覆满蓬松奶白绒毛，颈系绯红金线牧场织带与黄铜草甸铃铛，额前绒球卷翘耳尖灵巧，踏软垫双趾行于青草坡间。';

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['graze', 'hum_alert', 'herd_cluster']);

export const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'fabric',
  'brass',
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
  nightGlow: 0.08,
  moodTint: Object.freeze([0.83, 0.61, 0.27]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 34, 11]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 4,
  yEven: 50,
  zEven: 16,
  widthZ: 3,
  heightY: 2,
  depthX: 2,
  irisHex: 0xd49b44,
  pupilHex: 0x18120c,
  glintHex: 0xfff8e2,
  lidHex: 0x7a5e44,
  browHex: 0xb89e7e,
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
  eyelidHex: '#7a5e44',
  lashHex: '#261e18',
  lipHex: '#3b3430',
  backingHex: '#181414',
  eyeGlowHex: '#d49b44',
});
export const expressionSpec = EXPRESSION_SPEC;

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
  anatomicalPreset: 'ungulate',
  idle: 'forage',
  strideHz: 1.48,
  sway: 0.032,
  lateral: 0.022,
  counter: 0.026,
  tailLag: 0.45,
  breathHz: 0.36,
  breath: 0.002,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;

const SADDLE_SEAT = Object.freeze({ y: 0.95, z: -0.05, parentBoneId: 'torso' });

export function createArchetypeMeta() {
  return Object.freeze({ clade: 'camelid', archetype: 'alpaca', voxelSizeMeters: VOXEL_SIZE, intelligenceTier });
}

const T = Object.freeze({
  fleeceLit: makeTone('fur', 0xfbf5e8, 0.010),
  fleeceMain: makeTone('fur', 0xede2ce, 0.011),
  fleeceShade: makeTone('fur', 0xd5c2a4, 0.012),
  fleeceBelly: makeTone('fur', 0xdfd0b6, 0.010),
  muzzleTan: makeTone('fur', 0xc8b194, 0.012),
  noseDark: makeTone('fur', 0x3b332f, 0.012),
  earInner: makeTone('fur', 0xdcb9a4, 0.012),
  padWall: makeTone('ashlar', 0x3b342e, 0.016),
  padRim: makeTone('ashlar', 0x574c43, 0.014),
  padSole: makeTone('ashlar', 0x221d19, 0.012),
  crimson: makeTone('silk', 0x9e2f36, 0.015),
  crimsonDark: makeTone('silk', 0x701e24, 0.014),
  goldWeave: makeTone('silk', 0xdca846, 0.014),
  brassMain: makeTone('metal', 0xd4a442, 0.015),
  brassBright: makeTone('metal', 0xefc968, 0.014),
});

const shadeFleece = makeSegmentedShader({
  lit: T.fleeceLit,
  main: T.fleeceMain,
  shade: T.fleeceShade,
  belly: T.fleeceBelly,
  bellyThreshold: -0.52,
  litThreshold: 0.30,
  shadeThreshold: -0.26,
  mat: 'fur',
});

const shadeHeadFace = (x, y, z, nx, ny, nz) => {
  if (z >= 22.8) return { color: T.noseDark(x, y, z), mat: 'fur' };
  if (z >= 19.6) return { color: T.muzzleTan(x, y, z), mat: 'fur' };
  return shadeFleece(x, y, z, nx, ny, nz);
};

const shadeLegLower = (x, y, z, nx = 0, ny = 0) => {
  if (y <= 5) return { color: T.muzzleTan(x, y, z), mat: 'fur' };
  return ny > 0.25 || nx > 0.35
    ? { color: T.fleeceMain(x, y, z), mat: 'fur' }
    : { color: T.fleeceShade(x, y, z), mat: 'fur' };
};

const shadeBrass = (x, y, z, nx = 0, ny = 0) => (ny > 0.3 || nx > 0.35 ? T.brassBright(x, y, z) : T.brassMain(x, y, z));

function buildAlpacaRig(id = ASSET_ID, ctx = {}) {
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
      // 1. TORSO: Billowing plush cream-ivory wool fleece clouds + slender padded camelid legs
      part('torso', 'root', [0, 26, 0], [-14, 0, -24], [14, 42, 22], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 27.0, z: -15.5, rx: 5.8, ry: 6.2, rz: 4.8, p: 2.0 },
            { x: 0, y: 27.5, z: -11.0, rx: 8.2, ry: 8.0, rz: 7.4, p: 2.15 },
            { x: 0, y: 26.8, z: -1.5, rx: 9.2, ry: 8.6, rz: 8.2, p: 2.2 },
            { x: 0, y: 27.5, z: 7.8, rx: 8.8, ry: 8.4, rz: 7.4, p: 2.15 },
            { x: 0, y: 26.8, z: 12.8, rx: 6.2, ry: 6.5, rz: 4.8, p: 2.0 },
          ],
          shadeFleece,
          'fur',
        );

        // Smooth billowing fleece mantle clouds (rounded plush silhouette, zero blocky side medallions)
        h.superEllipsoid(0, 27.6, -1.5, 9.6, 8.2, 11.4, 2.25, shadeFleece, 'fur');
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 4.8, 28.6, 5.5, 4.6, 5.6, 6.2, shadeFleece, 'fur');
          h.ellipsoid(s * 4.6, 28.6, -8.5, 4.6, 5.4, 6.2, shadeFleece, 'fur');
        }
        h.ellipsoid(0, 33.4, -1.5, 6.8, 3.6, 10.2, shadeFleece, 'fur');
        h.ellipsoid(0, 32.4, 8.2, 6.0, 3.8, 5.8, shadeFleece, 'fur');
        h.ellipsoid(0, 23.0, 11.8, 4.8, 4.0, 4.2, shadeFleece, 'fur'); // fluffy brisket chest cloud

        // Four slender camelid legs with woolly upper pantaloons & padded two-toed feet at y = 0..2
        const legSpecs = [
          { x: -4.8, z: 8.8, hipY: 22.0, kneeY: 11.2, kneeZOff: 0.4, rHip: [3.2, 3.4], rMid: [2.4, 2.5], rKnee: [1.85, 1.95] },
          { x: 4.8, z: 8.8, hipY: 22.0, kneeY: 11.2, kneeZOff: 0.4, rHip: [3.2, 3.4], rMid: [2.4, 2.5], rKnee: [1.85, 1.95] },
          { x: -4.8, z: -10.8, hipY: 22.6, kneeY: 11.6, kneeZOff: -1.8, rHip: [3.4, 3.6], rMid: [2.45, 2.6], rKnee: [1.9, 2.0] },
          { x: 4.8, z: -10.8, hipY: 22.6, kneeY: 11.6, kneeZOff: -1.8, rHip: [3.4, 3.6], rMid: [2.45, 2.6], rKnee: [1.9, 2.0] },
        ];
        for (const lg of legSpecs) {
          h.sculptUngulateLeg({
            xHip: lg.x,
            zHip: lg.z,
            hipY: lg.hipY,
            kneeY: lg.kneeY,
            fetlockY: 4.6,
            kneeZOff: lg.kneeZOff,
            fetlockZOff: -0.2,
            hoofZOff: 0.5,
            rHip: lg.rHip,
            rMidUpper: lg.rMid,
            rKnee: lg.rKnee,
            rCannon: [1.4, 1.48],
            rFetlock: [1.62, 1.68],
            hoofH: 2,
            hoofRx: 1.95,
            hoofRz: 2.15,
            cloven: false,
            paddedFoot: true,
            coatShade: shadeFleece,
            sockShade: shadeLegLower,
            sockTopY: 12.5,
            hoofWall: T.padWall,
            hoofRim: T.padRim,
            hoofSole: T.padSole,
            hoofMat: 'ashlar',
            coatMat: 'fur',
          });
        }
      });

      // 2. HEAD: Tall swan-like woolly neck (> 14v torso overlap) + crimson-gold collar & brass bell + topknot + Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-10, 22, 2], [10, 64, 28], 'fur', (h) => {
        // Tall fluffy upright swan-like alpaca neck rooted deep inside torso chest
        h.sculptChain(
          [
            { x: 0, y: 28.5, z: 8.5, rx: 5.8, ry: 5.8, rz: 5.6, p: 2.1 },
            { x: 0, y: 34.0, z: 11.2, rx: 4.8, ry: 5.0, rz: 4.9, p: 2.1 },
            { x: 0, y: 40.5, z: 12.6, rx: 4.4, ry: 4.6, rz: 4.5, p: 2.15 },
            { x: 0, y: 46.8, z: 13.8, rx: 4.1, ry: 4.2, rz: 4.2, p: 2.1 },
            { x: 0, y: 50.8, z: 14.8, rx: 3.9, ry: 4.0, rz: 4.0, p: 2.1 },
          ],
          shadeFleece,
          'fur',
        );

        // Soft layered wool ruff cushions along upright neck silhouette
        h.ellipsoid(0, 32.5, 13.0, 5.2, 3.8, 4.2, shadeFleece, 'fur');
        h.ellipsoid(0, 42.5, 12.5, 4.9, 3.6, 4.7, shadeFleece, 'fur');
        h.ellipsoid(0, 47.0, 11.5, 4.6, 3.2, 3.6, shadeFleece, 'fur');

        // Woven crimson-gold ranch neckband hugging full 360 around neck + hanging brass meadow bell
        h.sculptPackGear({
          mode: 'collar_bell',
          torsoTopY: 38,
          torsoBotY: 36,
          zCenter: 15.2,
          halfW: 3,
          blanketMain: T.crimson,
          blanketTrim: T.goldWeave,
          leatherMain: T.crimsonDark,
          leatherDark: T.crimsonDark,
          metalMain: shadeBrass,
          brassBell: null,
          blanketMat: 'fabric',
        });
        // Complete wraparound crimson-gold woven ranch neckband (32 dense steps, 6-connected into neck)
        for (let a = 0; a < 32; a += 1) {
          const ang = (a / 32) * Math.PI * 2;
          const px = Math.round(Math.cos(ang) * 4.5);
          const pz = Math.round(12.2 + Math.sin(ang) * 4.5);
          const isGold = a % 4 === 0;
          h.point(px, 38, pz, isGold ? T.goldWeave : T.crimson, 'fabric');
          h.point(px, 37, pz, T.crimsonDark, 'fabric');
          h.point(px, 36, pz, isGold ? T.goldWeave : T.crimson, 'fabric');
        }
        // Hanging flared brass meadow bell anchored securely to front center of woven neckband
        h.box(0, 34, 15, 0, 37, 17, T.crimsonDark, 'fabric');
        h.cylinderY(0, 31, 34, 17, 1.55, 1.55, shadeBrass, 'brass');
        h.point(0, 30, 17, T.padWall, 'ashlar');

        // Adorable compact rounded alpaca head & tapered tan muzzle
        h.sculptChain(
          [
            { x: 0, y: 51.5, z: 15.2, rx: 4.5, ry: 4.4, rz: 4.2, p: 2.1 },
            { x: 0, y: 51.2, z: 17.6, rx: 4.9, ry: 4.3, rz: 3.9, p: 2.15 },
            { x: 0, y: 49.8, z: 20.6, rx: 2.6, ry: 2.3, rz: 2.4, p: 2.05 },
            { x: 0, y: 49.2, z: 22.8, rx: 2.1, ry: 1.9, rz: 1.9, p: 2.0 },
          ],
          shadeHeadFace,
          'fur',
        );
        // Cute sculpted alpaca dark velvet nose & smile cleft
        h.box(-1, 49, 24, 1, 50, 24, T.noseDark, 'fur');
        h.point(0, 48, 24, T.noseDark, 'fur');

        // Fluffy sculpted cream-ivory wool forehead topknot puff (kept >= 1v above brows)
        h.ellipsoid(0, 56.2, 16.4, 4.5, 2.9, 4.0, shadeFleece, 'fur');
        h.ellipsoid(-2.3, 55.5, 17.6, 2.6, 2.1, 2.4, shadeFleece, 'fur');
        h.ellipsoid(2.3, 55.5, 17.6, 2.6, 2.1, 2.4, shadeFleece, 'fur');

        // Delicate upright alert llama/alpaca ears gently curving at tips
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.1, y: 54.8, z: 14.2, rx: 1.5, ry: 1.6, rz: 1.4, p: 2.0 },
              { x: s * 3.8, y: 58.6, z: 13.8, rx: 1.35, ry: 1.8, rz: 1.2, p: 2.0 },
              { x: s * 3.5, y: 61.4, z: 13.6, rx: 0.9, ry: 1.2, rz: 0.85, p: 2.0 },
            ],
            (x, y, z) => {
              if (z >= 14 && Math.abs(x) >= 3 && y >= 57 && y <= 60) {
                return { color: T.earInner(x, y, z), mat: 'fur' };
              }
              return shadeFleece(x, y, z, s * 0.4, 0.5, 0.2);
            },
            'fur',
          );
        }

        // Style A recessed warm dark-amber eyes (`#d49b44`) placed last so unobstructed
        h.placeRecessedEyePair(EYE_CFG);
      });

      // 3. TAIL: Bushy curved fluffy cream fleece tail
      part('tail', 'torso', [0, 28, -16], [-6, 16, -26], [6, 34, -10], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 28.5, z: -13.5, rx: 2.6, ry: 2.6, rz: 2.8, p: 2.0 },
            { x: 0, y: 26.8, z: -18.5, rx: 2.9, ry: 2.9, rz: 2.9, p: 2.1 },
            { x: 0, y: 22.8, z: -21.2, rx: 2.6, ry: 2.8, rz: 2.5, p: 2.1 },
            { x: 0, y: 19.6, z: -20.8, rx: 1.9, ry: 2.1, rz: 1.9, p: 2.0 },
          ],
          shadeFleece,
          'fur',
        );
      });
    },
  });
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.29, y: 0.0, z: -0.62 }),
  max: Object.freeze({ x: 0.29, y: 1.51, z: 0.62 }),
});

export function buildVisual(ctx = {}) {
  return buildAlpacaRig(ASSET_ID, ctx);
}

export function build(idOrCtx, maybeCtx) {
  return buildVisual(typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {}));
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
  tags: ['ranch', 'livestock', 'pet', 'camelid', 'alpaca', 'fleece'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  intelligenceTier,
  emergentActions,
  createArchetypeMeta,
  createInstance: BASE_ENTRY.createInstance,
  build,
});

export function createInstance(ctx = {}) {
  return BASE_ENTRY.createInstance(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
