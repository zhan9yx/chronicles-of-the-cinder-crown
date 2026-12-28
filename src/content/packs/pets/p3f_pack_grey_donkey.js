/**
 * @file src/content/packs/pets/p3f_pack_grey_donkey.js
 * Wave-CR-01 Tier-S Pastoral Pack Rig Rebuild (`0.024m/v`):
 * `c5_pet_pack_grey_donkey` (灰毛驮驴 / Pack Grey Donkey).
 *
 * Craft highlights:
 * - Sturdy slate-grey working pack donkey with pale cream belly & muzzle,
 *   subtle dorsal stripe, upright dark mane crest, forelock, alert long ears,
 *   and tufted switch tail.
 * - Saffron & terracotta woven saddle blanket, twin lashed timber/wicker cargo
 *   baskets (`mode: 'pack_panniers'`) brimming with tied grain/linen bundles,
 *   leather girth cinch & chest collar, bridle with iron bit rings, and a
 *   flared brass neck bell.
 * - Explicit ungulate legs with knees, backward hocks, cannons, fetlocks, and
 *   solid dark single hooves grounded flat at `y = 0..2`.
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
} from '../shared/pastoralPackRigKit.js';

export const ASSET_ID = 'c5_pet_pack_grey_donkey';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.024;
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
  moodTint: Object.freeze([0.85, 0.64, 0.29]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const IRIS_HEX = '#d8a24a';
const EYELID_HEX = '#4a4e56';

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(0.02, VOXEL_SIZE),
  eyeProfile: EYE_PROFILE,
  eyelidHex: EYELID_HEX,
  lashHex: '#1f2228',
  lipHex: '#353438',
  backingHex: '#16161a',
  eyeGlowHex: IRIS_HEX,
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = Object.freeze([0, 28, 12]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 5,
  yEven: 36,
  zEven: 22,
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
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 1.5,
  sway: 0.028,
  lateral: 0.02,
  counter: 0.03,
  tailLag: 0.44,
  breathHz: 0.36,
  breath: 0.002,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

const SADDLE_SEAT = Object.freeze({ y: 0.816, z: -0.024, parentBoneId: 'torso' });

const COMPUTED_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.3, y: 0, z: -0.708 }),
  max: Object.freeze({ x: 0.3, y: 1.272, z: 0.708 }),
});

// Cool slate-grey pack donkey + saffron/terracotta blanket + timber cargo baskets
const T = Object.freeze({
  coatLit: makeTone('fur', 0x9095a0, 0.022),
  coatMain: makeTone('fur', 0x707580, 0.022),
  coatShade: makeTone('fur', 0x515661, 0.022),
  legDark: makeTone('fur', 0x3e424b, 0.02),
  belly: makeTone('fur', 0xdcdad2, 0.02),
  muzzle: makeTone('fur', 0xe4e1d8, 0.02),
  muzzleShade: makeTone('fur', 0xc6c3b9, 0.02),
  eyeRing: makeTone('fur', 0xcbd0d4, 0.018),
  stripe: makeTone('fur', 0x282b32, 0.018),
  maneDark: makeTone('fur', 0x202228, 0.018),
  maneMid: makeTone('fur', 0x3c404a, 0.02),
  earInner: makeTone('fur', 0xdad7cf, 0.02),
  noseTip: makeTone('fur', 0x2d2c30, 0.018),
  nostril: makeTone('fur', 0x141418, 0.012),
  hoofWall: makeTone('ashlar', 0x25262a, 0.02),
  hoofRim: makeTone('ashlar', 0x45474e, 0.02),
  hoofSole: makeTone('ashlar', 0x17181b, 0.016),
  blanketSaffron: makeTone('silk', 0xd49630, 0.024),
  blanketSaffronLit: makeTone('silk', 0xe2aa44, 0.024),
  blanketTerracotta: makeTone('silk', 0xa8482c, 0.024),
  sackLinen: makeTone('silk', 0xd2c4a2, 0.024),
  leatherMain: makeTone('plaster', 0x623f26, 0.024),
  leatherDark: makeTone('plaster', 0x3f2716, 0.02),
  basketLit: makeTone('timber', 0x946a3e, 0.028),
  basketDark: makeTone('timber', 0x614222, 0.028),
  rope: makeTone('thatch', 0xbca678, 0.024),
  brass: makeTone('metal', 0xdba844, 0.02),
  brassDark: makeTone('metal', 0x9c7224, 0.02),
  iron: makeTone('metal', 0x484d55, 0.02),
});

const SLATE_BODY_SHADE = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  if (ny > 0.56 && Math.abs(x) <= 1.4 && z >= -18 && z <= 16) {
    return { color: T.stripe(x, y, z), mat: 'fur' };
  }
  // Charcoal shoulder cross peeking in front of saffron saddle blanket
  if (z >= 7.5 && z <= 9.6 && Math.abs(x) >= 1.5 && y >= 25 && ny > -0.22) {
    return { color: T.stripe(x, y, z), mat: 'fur' };
  }
  if (ny < -0.48) return { color: T.belly(x, y, z), mat: 'fur' };
  const sunDot = ny * 0.78 + nz * 0.14 + Math.abs(nx) * 0.08;
  if (sunDot >= 0.4) return { color: T.coatLit(x, y, z), mat: 'fur' };
  if (ny <= -0.22) return { color: T.coatShade(x, y, z), mat: 'fur' };
  return { color: T.coatMain(x, y, z), mat: 'fur' };
};

const SLATE_HEAD_SHADE = makeSegmentedShader({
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

const SLATE_LEG_SHADE = makeSegmentedShader({
  lit: T.coatMain,
  main: T.coatShade,
  shade: T.legDark,
  belly: null,
  dorsal: null,
  litThreshold: 0.35,
  shadeThreshold: -0.15,
  mat: 'fur',
});

function sculptSlateTorso(h) {
  const { box, ellipsoid, superEllipsoid, point, sculptPackGear } = h;

  // Sturdy working donkey barrel ribcage tapering cleanly at chest & croup
  ellipsoid(0, 24.8, -13.2, 7.8, 7.4, 6.2, SLATE_BODY_SHADE, 'fur');
  superEllipsoid(0, 24.6, -5.6, 7.8, 7.4, 7.6, 2.15, SLATE_BODY_SHADE, 'fur');
  superEllipsoid(0, 24.5, 3.0, 8.0, 7.6, 7.6, 2.15, SLATE_BODY_SHADE, 'fur');
  // Broad shoulder & smoothly rounded breast dome (zero flat chop)
  ellipsoid(0, 24.8, 10.6, 7.6, 7.6, 7.2, SLATE_BODY_SHADE, 'fur');
  ellipsoid(0, 24.6, 14.8, 5.4, 5.6, 3.6, SLATE_BODY_SHADE, 'fur');

  // Withers ridge & muscular rounded rump
  ellipsoid(0, 30.6, 9.2, 4.7, 2.7, 5.2, SLATE_BODY_SHADE, 'fur');
  ellipsoid(0, 25.4, -17.0, 5.9, 5.6, 3.2, SLATE_BODY_SHADE, 'fur');

  // Saffron & terracotta woven blanket + lashed timber cargo baskets + bedroll
  sculptPackGear({
    mode: 'pack_panniers',
    torsoTopY: 32,
    torsoBotY: 18,
    zCenter: -1,
    halfW: 7,
    blanketMain: (x, y, z) => (
      y === 28 || Math.abs(z + 1) === 4
        ? T.blanketTerracotta(x, y, z)
        : (Math.abs(x) <= 2 ? T.blanketSaffronLit(x, y, z) : T.blanketSaffron(x, y, z))
    ),
    blanketTrim: T.blanketTerracotta,
    leatherMain: T.leatherMain,
    leatherDark: T.leatherDark,
    woodMain: T.basketLit,
    woodDark: T.basketDark,
    metalMain: T.iron,
    brassBell: T.brass,
    ropeMain: T.rope,
    blanketMat: 'fabric',
  });

  // Prominent saffron & terracotta woven blanket skirt extending visibly around baskets
  for (let z = -8; z <= 6; z += 1) {
    const isEdgeZ = z === -8 || z === 6;
    for (const s of [-1, 1]) {
      for (let y = 25; y <= 32; y += 1) {
        const isTrim = isEdgeZ || y === 25;
        const isGoldBand = y === 26 && Math.abs(z + 1) <= 5;
        const col = isTrim ? T.blanketTerracotta : (isGoldBand ? T.blanketSaffronLit : T.blanketSaffron);
        point(s * 8, y, z, col, 'fabric');
      }
      if (isEdgeZ || z === -7 || z === 5) {
        for (let y = 30; y <= 33; y += 1) {
          point(s * 7, y, z, isEdgeZ ? T.blanketTerracotta : T.blanketSaffron, 'fabric');
        }
      }
    }
    for (let x = -6; x <= 6; x += 1) {
      if (isEdgeZ) point(x, 33, z, T.blanketTerracotta, 'fabric');
    }
  }
  // Cargo basket craft details: walnut corner posts, slatted rim & heaped linen oat sacks
  for (const s of [-1, 1]) {
    for (const fz of [-6, 4]) {
      box(s * 12, 26, fz, s * 12, 34, fz, T.basketDark, 'timber');
    }
    // Tied linen grain sack bundles overflowing warmly above timber baskets
    superEllipsoid(s * 10.0, 34.8, -1.0, 2.0, 2.2, 3.8, 2.2, (x, y, z) => (
      Math.abs(z + 1) === 1 ? T.rope(x, y, z) : T.sackLinen(x, y, z)
    ), 'fabric');
    point(s * 12, 30, -1, T.iron, 'iron');
    // Subtle woven band on saffron blanket & rope tie across terracotta bedroll
    point(s * 8, 26, -1, T.blanketTerracotta, 'fabric');
    box(s * 3, 35, -7, s * 3, 38, -3, T.rope, 'timber');
  }

  // Leather breast collar & central brass medallion across chest (6-connected)
  box(-4, 24, 16, 4, 25, 17, (x, y, z) => (y === 24 ? T.leatherMain(x, y, z) : T.leatherDark(x, y, z)), 'fur');
  for (const s of [-1, 1]) {
    box(s * 4, 24, 14, s * 6, 25, 16, T.leatherMain, 'fur');
    box(s * 6, 24, 6, s * 7, 26, 14, T.leatherDark, 'fur');
  }
  box(-1, 23, 18, 1, 25, 18, T.brass, 'brass');
  point(0, 24, 18, T.brassDark, 'brass');
}

function sculptSlateHead(h) {
  const { box, clearBox, cylinderY, ellipsoid, point, sculptChain, placeRecessedEyePair } = h;

  // Full sculpted neck extending 12v deep into torso chest (zero seam gap)
  sculptChain(
    [
      { x: 0, y: 24.2, z: 6.5, rx: 5.5, ry: 5.8, rz: 4.8, p: 2.15 },
      { x: 0, y: 28.4, z: 11.4, rx: 4.9, ry: 5.4, rz: 4.6, p: 2.15 },
      { x: 0, y: 33.4, z: 16.2, rx: 4.5, ry: 4.9, rz: 4.3, p: 2.15 },
      { x: 0, y: 37.4, z: 20.6, rx: 5.3, ry: 4.9, rz: 4.6, p: 2.1 },
    ],
    SLATE_HEAD_SHADE,
    'fur',
  );

  // Stiff upright dark slate-charcoal donkey mane brush
  const maneStops = 14;
  for (let i = 0; i <= maneStops; i += 1) {
    const t = i / maneStops;
    const mz = Math.round(9 + t * 12.6);
    const my = Math.round(30.5 + t * 11.0);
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

  // Cranium with soft slate-cream eye-rings around recessed orbits
  ellipsoid(0, 37.4, 22.4, 6.2, 4.8, 4.6, (x, y, z, nx, ny, nz) => {
    const dEye = Math.hypot(y - 37.0, z - 23.0);
    if (Math.abs(x) >= 4.5 && dEye >= 1.8 && dEye <= 3.1) {
      return { color: T.eyeRing(x, y, z), mat: 'fur' };
    }
    return SLATE_HEAD_SHADE(x, y, z, nx, ny, nz);
  }, 'fur');

  for (const s of [-1, 1]) {
    ellipsoid(s * 3.1, 34.8, 22.4, 2.7, 2.8, 3.0, SLATE_HEAD_SHADE, 'fur');
  }

  // Tapering working donkey muzzle with pale cream wrap & dark nose tip
  sculptChain(
    [
      { x: 0, y: 36.4, z: 24.4, rx: 4.6, ry: 3.9, rz: 3.5, p: 2.15 },
      { x: 0, y: 34.8, z: 28.2, rx: 3.4, ry: 3.1, rz: 3.0, p: 2.2 },
      { x: 0, y: 33.8, z: 31.6, rx: 2.7, ry: 2.6, rz: 2.6, p: 2.2 },
    ],
    (x, y, z, nx, ny, nz) => {
      if (z >= 32.8 && y >= 32.8) return { color: T.noseTip(x, y, z), mat: 'fur' };
      if (z >= 27.8) return { color: ny < -0.25 ? T.muzzleShade(x, y, z) : T.muzzle(x, y, z), mat: 'fur' };
      return SLATE_HEAD_SHADE(x, y, z, nx, ny, nz);
    },
    'fur',
  );

  // Carved nostrils & crisp dark mouth line
  for (const s of [-1, 1]) {
    point(s * 2, 34, 32, T.nostril, 'fur');
    point(s * 2, 34, 33, T.nostril, 'fur');
  }
  for (let x = -2; x <= 2; x += 1) {
    point(x, 32, 31, T.noseTip, 'fur');
    point(x, 32, 32, T.noseTip, 'fur');
  }

  // Forelock tuft tied continuously into dorsal mane
  box(-1, 41, 21, 1, 42, 24, T.maneDark, 'fur');
  point(0, 43, 22, T.maneMid, 'fur');
  point(0, 43, 23, T.maneDark, 'fur');

  // Style A blinkable eyes (symmetric LOD1 depthX = 3) with flush brow trim
  placeRecessedEyePair({
    ...EYE_CFG,
    irisHex: 0xd8a24a,
    pupilHex: 0x16110c,
    glintHex: 0xfff8e2,
    lidHex: 0x4a4e56,
    browHex: 0x282b32,
    horizontalPupil: true,
  });
  for (const s of [-1, 1]) {
    clearBox(s * 7, 36, 22, s * 7, 37, 24);
    clearBox(s * 6, 38, 21, s * 6, 38, 25);
  }

  // Iconic long sturdy donkey ears with sleek tapered dark-rimmed tips
  for (const s of [-1, 1]) {
    sculptChain(
      [
        { x: s * 2.5, y: 40.6, z: 20.5, rx: 1.85, ry: 2.0, rz: 1.85, p: 2.1 },
        { x: s * 3.8, y: 44.8, z: 19.6, rx: 1.7, ry: 2.1, rz: 1.7, p: 2.1 },
        { x: s * 4.8, y: 48.6, z: 18.7, rx: 1.35, ry: 1.8, rz: 1.35, p: 2.1 },
        { x: s * 5.3, y: 51.0, z: 18.0, rx: 0.95, ry: 1.2, rz: 1.0, p: 2.05 },
      ],
      (x, y, z) => {
        if (y >= 49.8) return { color: T.maneDark(x, y, z), mat: 'fur' };
        if (z >= 19 && y >= 42 && y <= 48.5) return { color: T.earInner(x, y, z), mat: 'fur' };
        return { color: y <= 42 ? T.coatShade(x, y, z) : T.coatMain(x, y, z), mat: 'fur' };
      },
      'fur',
    );
  }

  // Leather bridle: noseband, cheek straps, iron bit rings, browband, throatlatch & brass bell
  for (let x = -3; x <= 3; x += 1) {
    point(x, 37, 28, T.leatherMain, 'fur');
    point(x, 31, 28, T.leatherDark, 'fur');
  }
  for (const s of [-1, 1]) {
    box(s * 3, 31, 28, s * 3, 37, 28, T.leatherMain, 'fur');
    // Iron bit ring at corner of muzzle
    point(s * 4, 33, 28, T.iron, 'iron');
    point(s * 4, 34, 28, T.iron, 'iron');
    // Cheek strap running from bit back to poll strap
    box(s * 4, 33, 21, s * 4, 35, 27, T.leatherDark, 'fur');
    point(s * 4, 34, 26, T.brass, 'brass');
    // Throatlatch descending behind jowl
    box(s * 4, 31, 19, s * 4, 36, 20, T.leatherDark, 'fur');
  }
  // Browband, poll strap & throatlatch underside
  box(-4, 40, 22, 4, 41, 23, T.leatherMain, 'fur');
  box(-4, 40, 19, 4, 41, 20, T.leatherDark, 'fur');
  box(-4, 30, 19, 4, 31, 20, T.leatherMain, 'fur');

  // Flared brass neck bell suspended under throatlatch (2v thick strap for LOD1 integrity)
  box(-1, 27, 19, 0, 30, 20, T.leatherDark, 'fur');
  cylinderY(-0.5, 26, 27, 19.5, 1.3, 1.3, T.brass, 'brass');
  cylinderY(-0.5, 24, 25, 19.5, 1.95, 1.95, (x, y, z) => (
    y === 24 ? T.brassDark(x, y, z) : T.brass(x, y, z)
  ), 'brass');
}

function sculptSlateTail(h) {
  const { sculptChain } = h;
  sculptChain(
    [
      { x: 0, y: 24.8, z: -16.8, rx: 1.85, ry: 1.85, rz: 2.0, p: 2.1 },
      { x: 0, y: 22.0, z: -21.2, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
      { x: 0, y: 17.5, z: -22.6, rx: 1.35, ry: 1.4, rz: 1.35, p: 2.1 },
      { x: 0, y: 12.8, z: -23.0, rx: 1.9, ry: 2.5, rz: 1.9, p: 2.15 },
    ],
    (x, y, z) => (
      y <= 15.6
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
      part('torso', 'root', [0, 24, 0], [-14, 14, -22], [14, 42, 20], 'fur', sculptSlateTorso);
      part('head', 'torso', HEAD_PIVOT, [-10, 22, 4], [10, 54, 36], 'fur', sculptSlateHead);
      part('tail', 'torso', [0, 25, -18], [-4, 8, -26], [4, 30, -14], 'fur', sculptSlateTail);

      const legDefs = [
        { name: 'leg_FL', x: -4.6, z: 10.6, hipY: 20.5, kneeY: 9.8, kneeZOff: 0.8, fetlockZOff: -0.2, hoofZOff: 0.5, front: true },
        { name: 'leg_FR', x: 4.6, z: 10.6, hipY: 20.5, kneeY: 9.8, kneeZOff: 0.8, fetlockZOff: -0.2, hoofZOff: 0.5, front: true },
        { name: 'leg_BL', x: -4.6, z: -12.2, hipY: 21.0, kneeY: 10.6, kneeZOff: -1.9, fetlockZOff: -0.4, hoofZOff: 0.4, front: false },
        { name: 'leg_BR', x: 4.6, z: -12.2, hipY: 21.0, kneeY: 10.6, kneeZOff: -1.9, fetlockZOff: -0.4, hoofZOff: 0.4, front: false },
      ];

      for (const l of legDefs) {
        const loX = Math.floor(l.x - 4);
        const hiX = Math.ceil(l.x + 4);
        const loZ = Math.floor(l.z - 5);
        const hiZ = Math.ceil(l.z + 5);
        part(l.name, 'torso', [l.x, l.hipY, l.z], [loX, 0, loZ], [hiX, l.hipY + 5, hiZ], 'fur', (h) => {
          h.sculptUngulateLeg({
            xHip: l.x,
            zHip: l.z,
            hipY: l.hipY,
            kneeY: l.kneeY,
            fetlockY: 4.4,
            kneeZOff: l.kneeZOff,
            fetlockZOff: l.fetlockZOff,
            hoofZOff: l.hoofZOff,
            rHip: l.front ? [2.6, 2.9] : [2.9, 3.3],
            rMidUpper: l.front ? [2.05, 2.25] : [2.25, 2.55],
            rKnee: [1.85, 2.0],
            rCannon: [1.45, 1.55],
            rFetlock: [1.65, 1.7],
            hoofH: 2,
            hoofRx: 1.9,
            hoofRz: 2.0,
            cloven: false,
            coatShade: SLATE_LEG_SHADE,
            sockShade: T.legDark,
            sockTopY: 6.5,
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
  name: '灰毛驮驴',
  nameEn: 'Pack Grey Donkey',
  lore: 'A hardworking slate-grey pack donkey draped in a saffron-and-terracotta blanket, carrying twin lashed timber cargo baskets filled with tied grain sacks.',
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
  tags: ['pet', 'companion', 'pack_beast', 'donkey', 'quadruped'],
  buildVisual,
});

export const createInstance = ASSET_ENTRY.createInstance;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
