/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p3f_hardy_grey_pack_mule.js
 * Wave-CR-01 Tier-S Pastoral Pack Rig Rebuild (`0.026m/v`):
 * `c8_rnch_hardy_grey_pack_mule` (Hardy Grey Pack Mule / 耐力灰驮骡).
 *
 * Craft highlights:
 * - Tall, muscular iron-grey ranch pack mule (~1.5m tall to ear tips), clearly
 *   larger, deeper-chested, and stronger-limbed than donkeys.
 * - Hunter-green woven blanket with gold-ochre trim, heavy leather pack saddle,
 *   twin wooden cargo crates (`mode: 'pack_panniers'`) with iron corner brackets,
 *   cross-bracing, leather lashings, and rolled bedroll on cantle.
 * - Heavy leather breast collar, headstall bridle, iron cheek bits, reins
 *   running back to the pommel, and a flared brass neck bell.
 * - Long muscular ungulate legs with knees, backward hocks, cannons, fetlocks,
 *   and heavy 3v dark single equine hooves grounded flat at `y = 0..3`.
 * - Style A blinkable eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31) with
 *   recessed 1v orbits and exact `EYE_SOCKETS` parity.
 */

import {
  buildPastoralEntry,
  buildPastoralRig,
  computeEyeSockets,
  createPastoralExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/pastoralPackRigKit.js';

export const ASSET_ID = 'c8_rnch_hardy_grey_pack_mule';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
  'timber',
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
  nightGlow: 0.06,
  moodTint: Object.freeze([0.89, 0.67, 0.31]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const IRIS_HEX = '#e2ab50';
const EYELID_HEX = '#43484e';

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(0.02, VOXEL_SIZE),
  eyeProfile: EYE_PROFILE,
  eyelidHex: EYELID_HEX,
  lashHex: '#1b1d20',
  lipHex: '#2f3236',
  backingHex: '#141618',
  eyeGlowHex: IRIS_HEX,
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = Object.freeze([0, 34, 14]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 5,
  yEven: 44,
  zEven: 26,
  widthZ: 3,
  heightY: 2,
  depthX: 3,
});

export const EYE_SOCKETS = computeEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VOXEL_SIZE,
  ...EYE_CFG,
  irisHex: IRIS_HEX,
  eyelidHex: EYELID_HEX,
  pupilShape: 'HorizontalRect',
  facingX: 1,
  facingZ: 0,
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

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
  idle: 'forage',
  strideHz: 1.6,
  sway: 0.026,
  lateral: 0.02,
  counter: 0.03,
  tailLag: 0.34,
  breathHz: 0.4,
  breath: 0.002,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

const SADDLE_SEAT = Object.freeze({ y: 1.079, z: -0.026, parentBoneId: 'torso' });

const COMPUTED_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.351, y: 0, z: -0.897 }),
  max: Object.freeze({ x: 0.351, y: 1.534, z: 0.897 }),
});

// Iron-grey muscular ranch pack mule + hunter-green blanket + oak cargo crates
const T = Object.freeze({
  coatLit: makeTone('fur', 0x838a92, 0.022),
  coatMain: makeTone('fur', 0x646b73, 0.022),
  coatShade: makeTone('fur', 0x474e55, 0.022),
  legDark: makeTone('fur', 0x353a40, 0.02),
  belly: makeTone('fur', 0xc7cccf, 0.02),
  muzzle: makeTone('fur', 0xd4d7d8, 0.02),
  muzzleShade: makeTone('fur', 0xb3b8bc, 0.02),
  stripe: makeTone('fur', 0x22262a, 0.018),
  maneDark: makeTone('fur', 0x1b1e22, 0.018),
  maneMid: makeTone('fur', 0x343940, 0.02),
  earInner: makeTone('fur', 0xcfd2d0, 0.02),
  noseTip: makeTone('fur', 0x25272b, 0.018),
  nostril: makeTone('fur', 0x121316, 0.012),
  hoofWall: makeTone('ashlar', 0x1f2124, 0.02),
  hoofRim: makeTone('ashlar', 0x3b3f44, 0.02),
  hoofSole: makeTone('ashlar', 0x141518, 0.016),
  blanketGreen: makeTone('silk', 0x2f6944, 0.024),
  blanketGreenLit: makeTone('silk', 0x428458, 0.024),
  blanketGold: makeTone('silk', 0xcfa94e, 0.024),
  leatherMain: makeTone('plaster', 0x5c3a22, 0.024),
  leatherDark: makeTone('plaster', 0x3a2313, 0.02),
  crateWood: makeTone('timber', 0x8f6239, 0.028),
  crateDark: makeTone('timber', 0x613f22, 0.028),
  rope: makeTone('thatch', 0xb39d6e, 0.024),
  brass: makeTone('metal', 0xd9a844, 0.02),
  brassDark: makeTone('metal', 0x997024, 0.02),
  iron: makeTone('metal', 0x3e444b, 0.02),
});

const MULE_BODY_SHADE = makeSegmentedShader({
  lit: T.coatLit,
  main: T.coatMain,
  shade: T.coatShade,
  belly: T.belly,
  dorsal: T.stripe,
  dorsalHalfW: 1.5,
  bellyThreshold: -0.48,
  litThreshold: 0.4,
  shadeThreshold: -0.22,
  mat: 'fur',
});

const MULE_HEAD_SHADE = makeSegmentedShader({
  lit: T.coatLit,
  main: T.coatMain,
  shade: T.coatShade,
  belly: T.muzzleShade,
  dorsal: null,
  bellyThreshold: -0.56,
  litThreshold: 0.42,
  shadeThreshold: -0.28,
  mat: 'fur',
});

const MULE_LEG_SHADE = makeSegmentedShader({
  lit: T.coatMain,
  main: T.coatShade,
  shade: T.legDark,
  belly: null,
  dorsal: null,
  litThreshold: 0.35,
  shadeThreshold: -0.15,
  mat: 'fur',
});

function sculptMuleTorso(h) {
  const { box, ellipsoid, superEllipsoid, point, sculptPackGear } = h;

  // Muscular horse-meets-donkey barrel ribcage & broad hindquarters (~1.5m mule scale)
  ellipsoid(0, 30.8, -15.5, 8.8, 8.4, 7.2, MULE_BODY_SHADE, 'fur');
  superEllipsoid(0, 30.4, -6.5, 8.7, 8.4, 8.6, 2.15, MULE_BODY_SHADE, 'fur');
  superEllipsoid(0, 30.2, 3.5, 9.0, 8.6, 8.8, 2.15, MULE_BODY_SHADE, 'fur');
  // Broad muscular shoulder & rounded tapered chest dome (zero flat end-cap)
  ellipsoid(0, 30.8, 12.6, 8.6, 8.6, 8.0, MULE_BODY_SHADE, 'fur');
  ellipsoid(0, 30.6, 17.6, 6.2, 6.4, 4.2, MULE_BODY_SHADE, 'fur');

  // Prominent muscular withers & solid rounded croup rump
  ellipsoid(0, 37.8, 11.4, 5.2, 3.2, 5.8, MULE_BODY_SHADE, 'fur');
  ellipsoid(0, 31.4, -20.2, 6.4, 6.2, 3.6, MULE_BODY_SHADE, 'fur');

  // Hunter-green woven blanket + heavy leather pack saddle + twin oak cargo crates
  sculptPackGear({
    mode: 'pack_panniers',
    torsoTopY: 39,
    torsoBotY: 23,
    zCenter: -1,
    halfW: 8,
    blanketMain: (x, y, z) => (
      y === 35 || Math.abs(z + 1) === 4
        ? T.blanketGold(x, y, z)
        : (Math.abs(x) <= 2 ? T.blanketGreenLit(x, y, z) : T.blanketGreen(x, y, z))
    ),
    blanketTrim: T.blanketGold,
    leatherMain: T.leatherMain,
    leatherDark: T.leatherDark,
    woodMain: T.crateWood,
    woodDark: T.crateDark,
    metalMain: T.iron,
    brassBell: T.brass,
    ropeMain: T.rope,
    blanketMat: 'fabric',
  });

  // Prominent hunter-green & gold-ochre woven saddle blanket skirt framing oak crates
  for (let z = -9; z <= 7; z += 1) {
    const isEdgeZ = z === -9 || z === 7;
    for (const s of [-1, 1]) {
      for (let y = 31; y <= 39; y += 1) {
        const isTrim = isEdgeZ || y === 31;
        const isGoldStripe = y === 32 && Math.abs(z + 1) <= 6;
        const col = isTrim ? T.blanketGold : (isGoldStripe ? T.blanketGreenLit : T.blanketGreen);
        point(s * 9, y, z, col, 'fabric');
      }
      if (isEdgeZ || z === -8 || z === 6) {
        for (let y = 36; y <= 40; y += 1) {
          point(s * 8, y, z, isEdgeZ ? T.blanketGold : T.blanketGreenLit, 'fabric');
        }
      }
    }
    for (let x = -7; x <= 7; x += 1) {
      if (isEdgeZ) point(x, 40, z, T.blanketGold, 'fabric');
    }
  }

  // Heavy ranch cargo crate iron corner brackets, plank battens & bedroll rope bands
  for (const s of [-1, 1]) {
    for (const fz of [-6, 4]) {
      box(s * 13, 33, fz, s * 13, 41, fz, T.crateDark, 'timber');
      point(s * 13, 33, fz, T.iron, 'iron');
      point(s * 13, 41, fz, T.iron, 'iron');
    }
    box(s * 9, 41, -6, s * 13, 41, 4, (x, y, z) => (
      z === -6 || z === 4 || Math.abs(x) === 13 ? T.crateDark(x, y, z) : T.crateWood(x, y, z)
    ), 'timber');
    point(s * 13, 37, -1, T.brass, 'brass');
    point(s * 13, 39, -3, T.crateDark, 'timber');
    point(s * 13, 35, 1, T.crateDark, 'timber');
    box(s * 4, 42, -7, s * 4, 45, -3, T.leatherDark, 'fur');
  }

  // Heavy leather breast collar with brass chest ring & sleeker reins running to pommel
  for (let x = -8; x <= 8; x += 1) {
    const zCol = x === 0 ? 21 : (Math.abs(x) <= 3 ? 20 : (Math.abs(x) <= 6 ? 19 : 16));
    point(x, 30, zCol, T.leatherMain, 'fur');
    point(x, 31, zCol, T.leatherDark, 'fur');
    if (Math.abs(x) === 8) {
      box(x, 31, 6, x, 32, 16, T.leatherMain, 'fur');
    }
  }
  box(-1, 29, 21, 1, 31, 21, T.brass, 'brass');
  point(0, 30, 21, T.brassDark, 'brass');

  // Supple leather reins anchored over shoulders straight into saddle pommel
  for (const s of [-1, 1]) {
    box(s * 6, 37, 4, s * 7, 37, 17, T.leatherDark, 'fur');
    box(s * 6, 37, 4, s * 6, 40, 5, T.leatherDark, 'fur');
  }
}

function sculptMuleHead(h) {
  const { box, clearBox, cylinderY, ellipsoid, point, sculptChain, placeRecessedEyePair } = h;

  // Strong arched horse-like neck extending 14v deep into torso chest (zero seam gap)
  sculptChain(
    [
      { x: 0, y: 30.2, z: 8.2, rx: 6.2, ry: 6.8, rz: 5.4, p: 2.15 },
      { x: 0, y: 35.4, z: 13.6, rx: 5.6, ry: 6.3, rz: 5.0, p: 2.15 },
      { x: 0, y: 40.6, z: 19.0, rx: 5.1, ry: 5.8, rz: 4.8, p: 2.15 },
      { x: 0, y: 45.2, z: 24.4, rx: 5.8, ry: 5.2, rz: 5.0, p: 2.1 },
    ],
    MULE_HEAD_SHADE,
    'fur',
  );

  // Heavy upright dark mule mane crest running from withers to poll
  const maneStops = 16;
  for (let i = 0; i <= maneStops; i += 1) {
    const t = i / maneStops;
    const mz = Math.round(10 + t * 15.6);
    const my = Math.round(37.5 + t * 12.2);
    const hMane = 3 + (i % 3 === 0 ? 1 : 0);
    for (let dy = 0; dy <= hMane; dy += 1) {
      const col = dy === hMane ? T.maneMid : T.maneDark;
      point(0, my + dy, mz, col, 'fur');
      if (dy < hMane) {
        point(-1, my + dy, mz, T.maneDark, 'fur');
        point(1, my + dy, mz, T.maneDark, 'fur');
      }
    }
  }

  // Broad cranium with flat orbital walls for crisp Style A recessed eyes
  ellipsoid(0, 45.4, 26.4, 6.4, 5.1, 5.0, MULE_HEAD_SHADE, 'fur');
  for (const s of [-1, 1]) {
    ellipsoid(s * 3.3, 42.6, 26.2, 2.9, 3.1, 3.2, MULE_HEAD_SHADE, 'fur');
  }

  // Strong longer mule nasal bridge & pale steel-ash muzzle
  sculptChain(
    [
      { x: 0, y: 44.0, z: 28.8, rx: 4.8, ry: 4.2, rz: 3.8, p: 2.15 },
      { x: 0, y: 42.2, z: 33.0, rx: 3.7, ry: 3.4, rz: 3.4, p: 2.2 },
      { x: 0, y: 40.8, z: 36.8, rx: 3.0, ry: 2.9, rz: 2.9, p: 2.2 },
    ],
    (x, y, z, nx, ny, nz) => {
      if (z >= 38.2 && y >= 39.6) return { color: T.noseTip(x, y, z), mat: 'fur' };
      if (z >= 32.8) return { color: ny < -0.25 ? T.muzzleShade(x, y, z) : T.muzzle(x, y, z), mat: 'fur' };
      return MULE_HEAD_SHADE(x, y, z, nx, ny, nz);
    },
    'fur',
  );

  // Carved flared nostrils & mouth line
  for (const s of [-1, 1]) {
    point(s * 2, 41, 38, T.nostril, 'fur');
    point(s * 2, 41, 39, T.nostril, 'fur');
  }
  for (let x = -2; x <= 2; x += 1) {
    point(x, 39, 37, T.noseTip, 'fur');
    point(x, 39, 38, T.noseTip, 'fur');
  }

  // Forelock tuft tied continuously into dorsal mane
  box(-1, 49, 25, 1, 50, 28, T.maneDark, 'fur');
  point(0, 51, 26, T.maneMid, 'fur');
  point(0, 51, 27, T.maneDark, 'fur');

  // Style A blinkable eyes (symmetric LOD1 depthX = 3) with flush brow trim
  placeRecessedEyePair({
    ...EYE_CFG,
    irisHex: 0xe2ab50,
    pupilHex: 0x16110c,
    glintHex: 0xfff8e2,
    lidHex: 0x43484e,
    browHex: 0x22262a,
    horizontalPupil: true,
  });
  for (const s of [-1, 1]) {
    clearBox(s * 7, 44, 26, s * 7, 45, 28);
    clearBox(s * 6, 46, 25, s * 6, 46, 29);
  }

  // Long alert sturdy mule ears with sleek tapered dark-rimmed tips (~1.56m height)
  for (const s of [-1, 1]) {
    sculptChain(
      [
        { x: s * 2.8, y: 48.8, z: 24.5, rx: 1.9, ry: 2.1, rz: 1.9, p: 2.1 },
        { x: s * 4.1, y: 52.8, z: 23.5, rx: 1.7, ry: 2.1, rz: 1.7, p: 2.1 },
        { x: s * 5.0, y: 55.8, z: 22.6, rx: 1.3, ry: 1.75, rz: 1.35, p: 2.1 },
        { x: s * 5.5, y: 57.8, z: 22.0, rx: 0.95, ry: 1.2, rz: 1.0, p: 2.05 },
      ],
      (x, y, z) => {
        if (y >= 56.6) return { color: T.maneDark(x, y, z), mat: 'fur' };
        if (z >= 23 && y >= 50 && y <= 55.5) return { color: T.earInner(x, y, z), mat: 'fur' };
        return { color: y <= 50 ? T.coatShade(x, y, z) : T.coatMain(x, y, z), mat: 'fur' };
      },
      'fur',
    );
  }

  // Heavy ranch leather bridle, noseband, cheek straps, iron bits, reins stub & brass bell
  for (let x = -4; x <= 4; x += 1) {
    point(x, 45, 33, T.leatherMain, 'fur');
    point(x, 38, 33, T.leatherDark, 'fur');
  }
  for (const s of [-1, 1]) {
    box(s * 4, 38, 33, s * 4, 45, 33, T.leatherMain, 'fur');
    // Iron cheek bit rings
    box(s * 4, 40, 32, s * 4, 41, 33, T.iron, 'iron');
    // Cheek strap connecting bit back to throatlatch & poll
    box(s * 5, 41, 24, s * 5, 43, 32, T.leatherDark, 'fur');
    point(s * 5, 42, 31, T.brass, 'brass');
    // Lower rein loop descending neatly along lower neck toward breast collar
    box(s * 5, 37, 17, s * 5, 40, 26, T.leatherDark, 'fur');
    box(s * 5, 39, 25, s * 5, 41, 32, T.leatherDark, 'fur');
    // Throatlatch descending behind jowl
    box(s * 5, 38, 22, s * 5, 44, 24, T.leatherDark, 'fur');
  }
  // Browband, poll strap & underside throatlatch
  box(-5, 48, 26, 5, 49, 27, T.leatherMain, 'fur');
  box(-5, 48, 22, 5, 49, 24, T.leatherDark, 'fur');
  box(-5, 37, 22, 5, 38, 24, T.leatherMain, 'fur');

  // Heavy flared brass neck bell on sturdy 2v drop strap
  box(-1, 34, 22, 0, 37, 23, T.leatherDark, 'fur');
  cylinderY(-0.5, 33, 34, 22.5, 1.4, 1.4, T.brass, 'brass');
  cylinderY(-0.5, 30, 32, 22.5, 2.1, 2.1, (x, y, z) => (
    y === 30 ? T.brassDark(x, y, z) : T.brass(x, y, z)
  ), 'brass');
}

function sculptMuleTail(h) {
  const { sculptChain } = h;
  // Fuller horse-influenced mule tail with thick dark switch
  sculptChain(
    [
      { x: 0, y: 31.2, z: -19.8, rx: 2.2, ry: 2.2, rz: 2.4, p: 2.1 },
      { x: 0, y: 27.6, z: -25.2, rx: 1.85, ry: 1.85, rz: 1.85, p: 2.1 },
      { x: 0, y: 22.4, z: -27.2, rx: 2.0, ry: 2.1, rz: 2.0, p: 2.15 },
      { x: 0, y: 16.8, z: -27.6, rx: 2.25, ry: 3.1, rz: 2.25, p: 2.15 },
    ],
    (x, y, z) => (
      y <= 21.5
        ? { color: T.maneDark(x, y, z), mat: 'fur' }
        : { color: T.coatShade(x, y, z), mat: 'fur' }
    ),
    'fur',
  );
}

export function buildVisual(ctx = {}) {
  return buildPastoralRig({
    id: ASSET_ID,
    voxelSizeMeters: VOXEL_SIZE,
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    saddleSeat: SADDLE_SEAT,
    sculpt(part) {
      part('torso', 'root', [0, 30, 0], [-16, 18, -26], [16, 50, 24], 'fur', sculptMuleTorso);
      part('head', 'torso', HEAD_PIVOT, [-12, 24, 6], [12, 60, 42], 'fur', sculptMuleHead);
      part('tail', 'torso', [0, 31, -21], [-4, 12, -32], [4, 36, -16], 'fur', sculptMuleTail);

      const legDefs = [
        { name: 'leg_FL', x: -5.4, z: 12.6, hipY: 26.0, kneeY: 12.5, kneeZOff: 1.0, fetlockZOff: -0.2, hoofZOff: 0.6, front: true },
        { name: 'leg_FR', x: 5.4, z: 12.6, hipY: 26.0, kneeY: 12.5, kneeZOff: 1.0, fetlockZOff: -0.2, hoofZOff: 0.6, front: true },
        { name: 'leg_BL', x: -5.4, z: -14.8, hipY: 26.8, kneeY: 13.5, kneeZOff: -2.2, fetlockZOff: -0.4, hoofZOff: 0.5, front: false },
        { name: 'leg_BR', x: 5.4, z: -14.8, hipY: 26.8, kneeY: 13.5, kneeZOff: -2.2, fetlockZOff: -0.4, hoofZOff: 0.5, front: false },
      ];

      for (const l of legDefs) {
        const loX = Math.floor(l.x - 5);
        const hiX = Math.ceil(l.x + 5);
        const loZ = Math.floor(l.z - 6);
        const hiZ = Math.ceil(l.z + 6);
        part(l.name, 'torso', [l.x, l.hipY, l.z], [loX, 0, loZ], [hiX, l.hipY + 6, hiZ], 'fur', (h) => {
          h.sculptUngulateLeg({
            xHip: l.x,
            zHip: l.z,
            hipY: l.hipY,
            kneeY: l.kneeY,
            fetlockY: 5.2,
            kneeZOff: l.kneeZOff,
            fetlockZOff: l.fetlockZOff,
            hoofZOff: l.hoofZOff,
            rHip: l.front ? [3.1, 3.5] : [3.5, 3.9],
            rMidUpper: l.front ? [2.35, 2.6] : [2.6, 2.95],
            rKnee: [2.15, 2.35],
            rCannon: [1.75, 1.85],
            rFetlock: [1.95, 2.0],
            hoofH: 3,
            hoofRx: 2.15,
            hoofRz: 2.25,
            cloven: false,
            coatShade: MULE_LEG_SHADE,
            sockShade: T.legDark,
            sockTopY: 8.5,
            hoofWall: T.hoofWall,
            hoofSole: T.hoofSole,
            hoofRim: T.hoofRim,
            hoofMat: 'ashlar',
            coatMat: 'fur',
          });
        });
      }
    },
  });
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = buildPastoralEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '耐力灰驮骡',
  nameEn: 'Hardy Grey Pack Mule',
  lore: 'A tall, broad-chested iron-grey ranch mule carrying twin iron-bracketed oak cargo crates over a hunter-green woven blanket.',
  vs: VOXEL_SIZE,
  bounds: COMPUTED_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  saddleSeat: SADDLE_SEAT,
  tags: ['fauna', 'livestock', 'ranch', 'pack_beast', 'mule', 'quadruped'],
  buildVisual,
});

export const createInstance = ASSET_ENTRY.createInstance;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
