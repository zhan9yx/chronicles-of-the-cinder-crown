/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/b6_p2_emerald_glade_fawn.js
 * Wave CR-01 rebuilt spotted woodland fawn companion:
 * `c4_eb_pet_emerald_glade_fawn` (Spotted Woodland Fawn / 梅花幼鹿).
 *
 * Micro-voxel craft (`vs = 0.022m`, ~0.80m tall):
 * - Warm golden-tawny coat with crisp symmetric cream-ivory dorsal fawn spots,
 *   cinnamon dorsal spine stripe, snowy cream throat, belly & rump patch.
 * - Slender graceful cervid legs with distinct knees/hocks and dainty cloven
 *   hooves (`cloven: true`) grounded strictly at `y = 0..2`.
 * - Large delicate cupped leaf-shaped ears with pale inner hollows, emerald-leaf
 *   woodland wreath collar (`foliage`) with miniature golden bell (`brass`).
 * - Short pert fawn tail with snowy-white underside.
 * - Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31) with
 *   warm bright amber iris (`#e0a846`) and exact `computeEyeSockets` parity.
 */

import {
  buildPastoralEntry,
  buildPastoralRig,
  computeEyeSockets,
  createPastoralExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/pastoralPackRigKit.js';

export const ASSET_ID = 'c4_eb_pet_emerald_glade_fawn';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_emerald_bough_starlight_sanctum';
export const VOXEL_SIZE = 0.022;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;

export const NAME_ZH = '梅花幼鹿';
export const NAME_EN = 'Spotted Woodland Fawn';
export const LORE_ZH = '常在翠环林间草甸与茶轩廊下徘徊的温顺梅花幼鹿，金栗细毛点缀乳白梅斑，颈绕翠叶花环与小金铃，偏爱蜜渍三叶草，熟悉后会贴身轻快随行。';

export const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'foliage',
  'brass',
  'eye_cornea',
  'eyelid_skin',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'deer_cervid',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.88, 0.66, 0.27]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 21, 7]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 3,
  yEven: 28,
  zEven: 12,
  widthZ: 2,
  heightY: 2,
  depthX: 2,
  irisHex: 0xecb84f,
  pupilHex: 0x2a1c10,
  glintHex: 0xfff8e2,
  lidHex: 0x8f562b,
  browHex: 0x7c4824,
  horizontalPupil: false,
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
  eyelidHex: '#7a4722',
  lashHex: '#221b18',
  lipHex: '#3b2c22',
  backingHex: '#1f1612',
  eyeGlowHex: '#e0a846',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  idle: 'prowl',
  hearing: 'deer',
  strideHz: 1.95,
  sway: 0.052,
  lateral: 0.022,
  counter: 0.048,
  tailLag: 0.42,
  crestLag: 0.14,
  breathHz: 0.62,
  breath: 0.002,
  curiosity: 0.58,
  windup: 0.2,
  strike: 0.1,
  recovery: 0.24,
  intelligenceTier: 'Low',
  attackStyle: 'hoof_kick',
  emergentActions: Object.freeze([
    'antler_display',
    'ruminate_cud',
    'hoof_paw_ground',
    'tail_swish',
    'doze',
    'sleep',
    'flee_panic',
  ]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;

const T = Object.freeze({
  tawnyLit: makeTone('fur', 0xd69652, 0.02),
  tawnyMain: makeTone('fur', 0xbe7b3d, 0.022),
  tawnyShade: makeTone('fur', 0x935828, 0.022),
  dorsal: makeTone('fur', 0x6f3d1d, 0.02),
  spotCream: makeTone('fur', 0xfaf2df, 0.014),
  bellyCream: makeTone('fur', 0xf2e7cf, 0.018),
  tailWhite: makeTone('fur', 0xf8f6ef, 0.014),
  earInner: makeTone('fur', 0xf0cfbc, 0.016),
  noseDark: makeTone('fur', 0x281e18, 0.016),
  hoofWall: makeTone('ashlar', 0x2b231d, 0.02),
  hoofRim: makeTone('ashlar', 0x4b3d33, 0.018),
  hoofSole: makeTone('ashlar', 0x1a1511, 0.015),
  leafLit: makeTone('feather', 0x56b262, 0.022),
  leafMain: makeTone('feather', 0x338646, 0.022),
  leafDark: makeTone('feather', 0x1e5c31, 0.02),
  goldMain: makeTone('metal', 0xe5b846, 0.02),
  goldBright: makeTone('metal', 0xffe07d, 0.016),
});

// Symmetric crisp dorsal fawn spots along upper flanks
const FAWN_SPOT_CENTERS = Object.freeze([
  [3.4, 18.2, -8.5],
  [4.0, 16.8, -5.5],
  [3.4, 18.0, -2.5],
  [4.2, 16.6, 0.5],
  [3.4, 18.2, 3.0],
  [4.0, 16.8, 5.8],
  [3.0, 17.6, -10.5],
]);

function isFawnSpot(x, y, z) {
  const ax = Math.abs(x);
  if (ax < 2.2 || y < 15.8 || z < -11.5 || z > 7.2) return false;
  for (const [sx, sy, sz] of FAWN_SPOT_CENTERS) {
    const d2 = (ax - sx) * (ax - sx) + (y - sy) * (y - sy) + (z - sz) * (z - sz);
    if (d2 <= 1.2) return true;
  }
  return false;
}

const shadeCoatBase = makeSegmentedShader({
  lit: T.tawnyLit,
  main: T.tawnyMain,
  shade: T.tawnyShade,
  belly: T.bellyCream,
  dorsal: T.dorsal,
  dorsalHalfW: 1.0,
  bellyThreshold: -0.45,
  litThreshold: 0.4,
  shadeThreshold: -0.22,
  mat: 'fur',
});

const shadeFawnTorso = (x, y, z, nx, ny, nz) => {
  if (z <= -11.5 && ny < 0.25 && Math.abs(x) <= 2.6) {
    return { color: T.tailWhite(x, y, z), mat: 'fur' };
  }
  if (isFawnSpot(x, y, z)) {
    return { color: T.spotCream(x, y, z), mat: 'fur' };
  }
  return shadeCoatBase(x, y, z, nx, ny, nz);
};

const shadeFawnNeck = (x, y, z, nx, ny, nz) => {
  if (nz > 0.3 && ny < 0.2 && Math.abs(x) <= 1.8) {
    return { color: T.bellyCream(x, y, z), mat: 'fur' };
  }
  return shadeCoatBase(x, y, z, nx, ny, nz);
};

const shadeFawnHead = (x, y, z, nx, ny, nz) => {
  if (z >= 17.8) return { color: T.noseDark(x, y, z), mat: 'fur' };
  if (z >= 15.6 && ny < -0.2) return { color: T.bellyCream(x, y, z), mat: 'fur' };
  return shadeCoatBase(x, y, z, nx, ny, nz);
};

const shadeFawnLegLower = (x, y, z, _nx = 0, ny = 0) => (
  y <= 4
    ? { color: T.bellyCream(x, y, z), mat: 'fur' }
    : { color: (ny > 0.2 ? T.tawnyMain : T.tawnyShade)(x, y, z), mat: 'fur' }
);

const shadeGold = (x, y, z, nx = 0, ny = 0) => (ny > 0.25 || nx > 0.3 ? T.goldBright(x, y, z) : T.goldMain(x, y, z));

function buildFawnRig(id = ASSET_ID, ctx = {}) {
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
    sculpt(part) {
      // 1. TORSO: Slender spotted golden-tawny woodland fawn + dainty cloven hooves at y = 0..2
      part('torso', 'root', [0, 16, 0], [-10, 0, -18], [10, 26, 16], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 16.3, z: -12.8, rx: 3.1, ry: 3.3, rz: 2.5, p: 2.0 },
            { x: 0, y: 16.6, z: -9.5, rx: 4.6, ry: 4.6, rz: 4.4, p: 2.1 },
            { x: 0, y: 16.1, z: -2.2, rx: 4.4, ry: 4.1, rz: 4.6, p: 2.15 },
            { x: 0, y: 16.8, z: 4.8, rx: 4.8, ry: 4.8, rz: 4.6, p: 2.1 },
            { x: 0, y: 16.2, z: 8.8, rx: 3.5, ry: 3.7, rz: 3.0, p: 2.0 },
          ],
          shadeFawnTorso,
          'fur',
        );

        // Four slender graceful cervid legs (rCannon >= 1.25 guarantees 6-connected LOD1!)
        const legSpecs = [
          { x: -3.1, z: 5.8, hipY: 14.2, kneeY: 7.5, kneeZOff: 0.4, rHip: [2.1, 2.2], rMid: [1.65, 1.75], rKnee: [1.45, 1.55] },
          { x: 3.1, z: 5.8, hipY: 14.2, kneeY: 7.5, kneeZOff: 0.4, rHip: [2.1, 2.2], rMid: [1.65, 1.75], rKnee: [1.45, 1.55] },
          { x: -3.1, z: -8.6, hipY: 14.8, kneeY: 8.0, kneeZOff: -1.6, rHip: [2.4, 2.6], rMid: [1.8, 1.95], rKnee: [1.5, 1.6] },
          { x: 3.1, z: -8.6, hipY: 14.8, kneeY: 8.0, kneeZOff: -1.6, rHip: [2.4, 2.6], rMid: [1.8, 1.95], rKnee: [1.5, 1.6] },
        ];
        for (const lg of legSpecs) {
          h.sculptUngulateLeg({
            xHip: lg.x,
            zHip: lg.z,
            hipY: lg.hipY,
            kneeY: lg.kneeY,
            fetlockY: 3.3,
            kneeZOff: lg.kneeZOff,
            fetlockZOff: -0.2,
            hoofZOff: 0.4,
            rHip: lg.rHip,
            rMidUpper: lg.rMid,
            rKnee: lg.rKnee,
            rCannon: [1.28, 1.32],
            rFetlock: [1.38, 1.44],
            hoofH: 2,
            hoofRx: 1.62,
            hoofRz: 1.78,
            cloven: true,
            coatShade: shadeCoatBase,
            sockShade: shadeFawnLegLower,
            sockTopY: 8.5,
            hoofWall: T.hoofWall,
            hoofRim: T.hoofRim,
            hoofSole: T.hoofSole,
            cleftColor: T.hoofSole,
            hoofMat: 'ashlar',
            coatMat: 'fur',
          });
        }
      });

      // 2. HEAD: Slender upright fawn neck (> 9v torso overlap) + emerald leaf wreath & gold bell + leaf ears + Style A amber eyes
      part('head', 'torso', [...HEAD_PIVOT], [-10, 14, 0], [10, 38, 22], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 17.5, z: 5.0, rx: 3.4, ry: 3.6, rz: 3.6, p: 2.05 },
            { x: 0, y: 21.8, z: 7.4, rx: 2.9, ry: 3.0, rz: 3.0, p: 2.1 },
            { x: 0, y: 25.8, z: 9.4, rx: 2.7, ry: 2.8, rz: 2.7, p: 2.05 },
            { x: 0, y: 28.4, z: 10.6, rx: 2.7, ry: 2.8, rz: 2.6, p: 2.05 },
          ],
          shadeFawnNeck,
          'fur',
        );

        // Emerald-leaf forest wreath collar hugging neck + fluttering leaf blades + miniature golden bell
        for (let a = 0; a < 24; a += 1) {
          const ang = (a / 24) * Math.PI * 2;
          const px = Math.round(Math.cos(ang) * 3.15);
          const pz = Math.round(7.4 + Math.sin(ang) * 3.15);
          const isLeafTip = (a & 1) === 0;
          h.point(px, 21, pz, isLeafTip ? T.leafLit : T.leafMain, 'foliage');
          h.point(px, 22, pz, T.leafDark, 'foliage');
          if (isLeafTip && a % 4 === 0) {
            const ox = Math.round(Math.cos(ang) * 3.9);
            const oz = Math.round(7.4 + Math.sin(ang) * 3.9);
            h.point(ox, 21, oz, T.leafLit, 'foliage');
          }
        }
        // Small golden woodland bell hanging flush at front throat
        h.point(0, 20, 10, T.leafDark, 'foliage');
        h.point(0, 20, 11, T.leafDark, 'foliage');
        h.cylinderY(0, 18, 19, 11, 1.05, 1.05, shadeGold, 'brass');

        // Delicate sculpted fawn cranium & dainty tapering muzzle
        h.sculptChain(
          [
            { x: 0, y: 29.0, z: 11.2, rx: 3.4, ry: 3.3, rz: 3.2, p: 2.1 },
            { x: 0, y: 28.8, z: 13.0, rx: 3.9, ry: 3.3, rz: 3.0, p: 2.1 },
            { x: 0, y: 27.6, z: 15.6, rx: 2.0, ry: 1.9, rz: 2.0, p: 2.0 },
            { x: 0, y: 27.2, z: 17.4, rx: 1.5, ry: 1.45, rz: 1.45, p: 2.0 },
          ],
          shadeFawnHead,
          'fur',
        );
        // Dark cute button nose
        h.point(0, 27, 18, T.noseDark, 'fur');
        h.point(0, 28, 18, T.noseDark, 'fur');

        // Large delicate cupped leaf-shaped fawn ears curving gracefully upward & out
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 2.5, y: 31.2, z: 10.6, rx: 1.3, ry: 1.3, rz: 1.2, p: 2.0 },
              { x: s * 4.8, y: 33.4, z: 10.0, rx: 1.4, ry: 1.6, rz: 1.1, p: 2.0 },
              { x: s * 6.5, y: 35.0, z: 9.6, rx: 0.9, ry: 1.0, rz: 0.85, p: 2.0 },
            ],
            (x, y, z) => {
              if (z >= 10 && Math.abs(x) >= 3 && Math.abs(x) <= 6 && y >= 32 && y <= 34) {
                return { color: T.earInner(x, y, z), mat: 'fur' };
              }
              return { color: (y >= 34 ? T.dorsal : T.tawnyMain)(x, y, z), mat: 'fur' };
            },
            'fur',
          );
        }

        // Style A recessed warm bright-amber eyes (`#e0a846`) placed last so unobstructed
        h.placeRecessedEyePair(EYE_CFG);
      });

      // 3. TAIL: Short pert fawn tail with tawny top & crisp snowy-white underside
      part('tail', 'torso', [0, 17, -12], [-4, 13, -18], [4, 23, -8], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 17.0, z: -10.5, rx: 1.5, ry: 1.5, rz: 1.6, p: 2.0 },
            { x: 0, y: 18.0, z: -13.6, rx: 1.6, ry: 1.6, rz: 1.5, p: 2.0 },
            { x: 0, y: 19.2, z: -15.2, rx: 1.1, ry: 1.2, rz: 1.1, p: 2.0 },
          ],
          (x, y, z, _nx, ny) => ({
            color: ny < 0.05 ? T.tailWhite(x, y, z) : T.tawnyMain(x, y, z),
            mat: 'fur',
          }),
          'fur',
        );
      });
    },
  });
}

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.34,
  height: 0.79,
  depth: 0.84,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 0.32, y: 0.78, z: 0.82 }),
    offset: Object.freeze({ x: 0, y: 0.39, z: 0.04 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 95000,
  maxTriangles: 65000,
  maxDrawCalls: 26,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([0.78, 0.56, 0.88]),
  targetOffset: Object.freeze([0, 0.39, 0.05]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'emerald_glade_woodland_fauna',
  polityId: 'concord_emerald_bough',
  sizeTier: 'small_fauna',
  bodySizeM: 0.79,
  rigCategory: 'quadruped',
  habitatMedium: 'terrestrial',
  dietType: 'herbivore',
  plainNamingVerified: true,
  animateStates: Object.freeze(['idle', 'loyal_trot', 'curious_tilt', 'nibble_clover', 'nap']),
  sculptMode: 'spotted_woodland_fawn',
});

export function buildVisual(ctx = {}) {
  return buildFawnRig(ASSET_ID, ctx);
}

export function build(ctx = {}) {
  return buildFawnRig(ASSET_ID, ctx);
}

const BASE_ENTRY = buildPastoralEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: NAME_ZH,
  nameEn: NAME_EN,
  lore: LORE_ZH,
  vs: VOXEL_SIZE,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.17, y: 0.0, z: -0.40 }),
    max: Object.freeze({ x: 0.17, y: 0.79, z: 0.44 }),
  }),
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: ['cultures', 'concord_emerald_bough', 'pet', 'small_fauna', 'fawn', 'truffle_sniff'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  category: 'pet',
  subCategory: 'woodland_fawn_companion',
  domain: 'cultures',
  colliders: COLLIDERS,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  createInstance: BASE_ENTRY.createInstance,
  build,
});

export function createInstance(ctx = {}) {
  return BASE_ENTRY.createInstance(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
