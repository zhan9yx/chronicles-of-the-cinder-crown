/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_donkey.js
 * Wave-CR-01 Tier-S Pastoral Pack Rig Rebuild (`0.026m/v`):
 * `c4_wildlife_donkey` (Village Donkey / 村镇毛驴).
 *
 * Craft highlights:
 * - Untamed meadow/desert silver-grey donkey with bold charcoal dorsal
 *   eel-stripe and iconic shoulder cross-stripe over withers, zero tack.
 * - Pale cream belly, mealy muzzle wrap, soft pale eye-rings, carved nostrils,
 *   stiff upright dark mane brush, forelock tuft, long alert cupped ears with
 *   dark tips, and slender tufted rope-like switch tail.
 * - Athletic articulated ungulate legs with knees, backward hocks, cannons,
 *   fetlocks, and solid dark keratin single hooves grounded flat at `y = 0..2`.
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

export const ASSET_ID = 'c4_wildlife_donkey';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'ashlar',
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
  moodTint: Object.freeze([0.84, 0.62, 0.27]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const IRIS_HEX = '#d69d46';
const EYELID_HEX = '#555550';

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(0.02, VOXEL_SIZE),
  eyeProfile: EYE_PROFILE,
  eyelidHex: EYELID_HEX,
  lashHex: '#201d1a',
  lipHex: '#35312c',
  backingHex: '#1a1714',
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

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);
export const RANKS = Object.freeze(['adult']);
export const FORMS = Object.freeze(['base', 'long_ears']);
export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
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
  strideHz: 1.7,
  sway: 0.028,
  lateral: 0.02,
  counter: 0.032,
  tailLag: 0.38,
  breathHz: 0.44,
  breath: 0.002,
  anatomicalPreset: 'ungulate',
  attackStyle: 'hoof_kick',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

const COMPUTED_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.195, y: 0, z: -0.767 }),
  max: Object.freeze({ x: 0.195, y: 1.352, z: 0.767 }),
});

// Wild desert/meadow silver-grey donkey palette (zero tack!)
const T = Object.freeze({
  coatLit: makeTone('fur', 0xa2a49e, 0.022),
  coatMain: makeTone('fur', 0x858781, 0.022),
  coatShade: makeTone('fur', 0x62645e, 0.022),
  legShade: makeTone('fur', 0x52544f, 0.02),
  legBar: makeTone('fur', 0x3b3a36, 0.018),
  belly: makeTone('fur', 0xe4dfd1, 0.02),
  muzzle: makeTone('fur', 0xeae5d7, 0.02),
  muzzleShade: makeTone('fur', 0xd0cac0, 0.02),
  eyeRing: makeTone('fur', 0xd8d2c4, 0.018),
  crossStripe: makeTone('fur', 0x2c2926, 0.018),
  maneDark: makeTone('fur', 0x22201d, 0.018),
  maneMid: makeTone('fur', 0x3e3a34, 0.02),
  earInner: makeTone('fur', 0xe2d8c8, 0.02),
  noseTip: makeTone('fur', 0x2d2825, 0.018),
  nostril: makeTone('fur', 0x161311, 0.012),
  hoofWall: makeTone('ashlar', 0x262422, 0.02),
  hoofRim: makeTone('ashlar', 0x413e3b, 0.02),
  hoofSole: makeTone('ashlar', 0x171514, 0.016),
});

const WILD_DONKEY_BODY_SHADE = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  // Bold continuous dorsal eel-stripe running from rump to withers
  if (ny > 0.42 && Math.abs(x) <= 1.2 && z >= -19 && z <= 16) {
    return { color: T.crossStripe(x, y, z), mat: 'fur' };
  }
  // Iconic charcoal shoulder cross-stripe cascading down both sides of withers
  if (z >= 8 && z <= 10.6 && Math.abs(x) >= 1.2 && y >= 23.0 && ny > -0.26) {
    return { color: T.crossStripe(x, y, z), mat: 'fur' };
  }
  if (ny < -0.48) {
    return { color: T.belly(x, y, z), mat: 'fur' };
  }
  const sunDot = ny * 0.78 + nz * 0.14 + Math.abs(nx) * 0.08;
  if (sunDot >= 0.42) return { color: T.coatLit(x, y, z), mat: 'fur' };
  if (ny <= -0.22) return { color: T.coatShade(x, y, z), mat: 'fur' };
  return { color: T.coatMain(x, y, z), mat: 'fur' };
};

const WILD_DONKEY_HEAD_SHADE = makeSegmentedShader({
  lit: T.coatLit,
  main: T.coatMain,
  shade: T.coatShade,
  belly: T.muzzleShade,
  dorsal: null,
  bellyThreshold: -0.58,
  litThreshold: 0.42,
  shadeThreshold: -0.26,
  mat: 'fur',
});

const WILD_DONKEY_LEG_SHADE = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  // Subtle primitive donkey leg barring near knee/hock and dark fetlock blend
  if ((y >= 11 && y <= 12) || (y >= 8 && y <= 8.6)) {
    return { color: T.legBar(x, y, z), mat: 'fur' };
  }
  const sunDot = ny * 0.7 + nz * 0.15 + Math.abs(nx) * 0.15;
  if (sunDot >= 0.35) return { color: T.coatMain(x, y, z), mat: 'fur' };
  if (y < 14) return { color: T.legShade(x, y, z), mat: 'fur' };
  return { color: T.coatShade(x, y, z), mat: 'fur' };
};

function sculptWildDonkeyTorso(h) {
  const { ellipsoid, superEllipsoid } = h;

  // Athletic rounded hindquarters, tucked flank, deep barrel ribcage, tapered breast
  ellipsoid(0, 25.0, -13.5, 7.2, 7.0, 6.2, WILD_DONKEY_BODY_SHADE, 'fur');
  superEllipsoid(0, 24.8, -6.0, 7.1, 6.9, 7.5, 2.1, WILD_DONKEY_BODY_SHADE, 'fur');
  superEllipsoid(0, 24.6, 2.8, 7.5, 7.3, 7.5, 2.15, WILD_DONKEY_BODY_SHADE, 'fur');
  // Broad muscular shoulder & tapered rounded front chest (zero flat end-cap)
  ellipsoid(0, 25.0, 10.6, 7.2, 7.4, 7.0, WILD_DONKEY_BODY_SHADE, 'fur');
  ellipsoid(0, 25.0, 14.8, 5.0, 5.4, 3.6, WILD_DONKEY_BODY_SHADE, 'fur');

  // Crisp elevated withers crest & smooth rounded croup tip
  ellipsoid(0, 30.8, 9.2, 4.4, 2.7, 5.0, WILD_DONKEY_BODY_SHADE, 'fur');
  ellipsoid(0, 25.5, -17.2, 5.4, 5.2, 3.2, WILD_DONKEY_BODY_SHADE, 'fur');
}

function sculptWildDonkeyHead(h) {
  const { clearBox, ellipsoid, point, sculptChain, placeRecessedEyePair } = h;

  // Full muscular neck extending 11v deep into torso chest (zero seam gap)
  sculptChain(
    [
      { x: 0, y: 24.2, z: 7.2, rx: 5.2, ry: 5.5, rz: 4.8, p: 2.15 },
      { x: 0, y: 28.4, z: 11.8, rx: 4.6, ry: 5.2, rz: 4.5, p: 2.15 },
      { x: 0, y: 33.2, z: 16.4, rx: 4.3, ry: 4.8, rz: 4.2, p: 2.15 },
      { x: 0, y: 37.2, z: 20.6, rx: 5.2, ry: 4.8, rz: 4.6, p: 2.1 },
    ],
    (x, y, z, nx, ny, nz) => {
      if (ny < -0.52) return { color: T.belly(x, y, z), mat: 'fur' };
      return WILD_DONKEY_HEAD_SHADE(x, y, z, nx, ny, nz);
    },
    'fur',
  );

  // Signature stiff upright charcoal mane brush standing cleanly along dorsal crest
  const maneStops = 14;
  for (let i = 0; i <= maneStops; i += 1) {
    const t = i / maneStops;
    const mz = Math.round(9 + t * 12.8);
    const my = Math.round(30.5 + t * 10.6);
    const hMane = 3 + (i % 2 === 0 ? 1 : 0);
    for (let dy = 0; dy <= hMane; dy += 1) {
      const col = dy === hMane ? T.maneMid : T.maneDark;
      point(0, my + dy, mz, col, 'fur');
      if (dy <= hMane - 1) {
        point(-1, my + dy, mz, T.maneDark, 'fur');
        point(1, my + dy, mz, T.maneDark, 'fur');
      }
    }
  }

  // Cranium with broad flat lateral orbital plane for crisp recessed eyes
  ellipsoid(0, 37.2, 22.4, 6.2, 4.7, 4.6, (x, y, z, nx, ny, nz) => {
    const dEye = Math.hypot(y - 37.0, z - 23.0);
    if (Math.abs(x) >= 4.5 && dEye >= 1.8 && dEye <= 3.1) {
      return { color: T.eyeRing(x, y, z), mat: 'fur' };
    }
    return WILD_DONKEY_HEAD_SHADE(x, y, z, nx, ny, nz);
  }, 'fur');

  // Expressive sculpted cheek/jowl muscle mass smoothing throatlatch
  for (const s of [-1, 1]) {
    ellipsoid(s * 3.1, 34.8, 22.4, 2.6, 2.7, 2.9, WILD_DONKEY_HEAD_SHADE, 'fur');
  }

  // Tapering wild asinine muzzle with pale cream wrap & dark velvety nose tip
  sculptChain(
    [
      { x: 0, y: 36.2, z: 24.4, rx: 4.5, ry: 3.9, rz: 3.5, p: 2.15 },
      { x: 0, y: 34.6, z: 28.0, rx: 3.2, ry: 3.0, rz: 3.0, p: 2.2 },
      { x: 0, y: 33.4, z: 31.4, rx: 2.6, ry: 2.5, rz: 2.6, p: 2.2 },
    ],
    (x, y, z, nx, ny, nz) => {
      if (z >= 32.6 && y >= 32.4) return { color: T.noseTip(x, y, z), mat: 'fur' };
      if (z >= 27.6) return { color: ny < -0.25 ? T.muzzleShade(x, y, z) : T.muzzle(x, y, z), mat: 'fur' };
      return WILD_DONKEY_HEAD_SHADE(x, y, z, nx, ny, nz);
    },
    'fur',
  );

  // Carved flared dark nostrils & defined lip line
  for (const s of [-1, 1]) {
    point(s * 2, 34, 32, T.nostril, 'fur');
    point(s * 2, 34, 33, T.nostril, 'fur');
  }
  for (let x = -2; x <= 2; x += 1) {
    point(x, 32, 31, T.noseTip, 'fur');
    point(x, 32, 32, T.noseTip, 'fur');
  }

  // Shaggy forelock tuft tied cleanly into dorsal mane
  point(0, 42, 22, T.maneDark, 'fur');
  point(0, 42, 23, T.maneMid, 'fur');
  point(0, 41, 24, T.maneDark, 'fur');
  point(-1, 41, 22, T.maneDark, 'fur');
  point(1, 41, 22, T.maneDark, 'fur');

  // Style A blinkable eyes with symmetric LOD1 depthX = 3 & flush brow trim
  placeRecessedEyePair({
    ...EYE_CFG,
    irisHex: 0xd69d46,
    pupilHex: 0x16110c,
    glintHex: 0xfff8e2,
    lidHex: 0x555550,
    browHex: 0x2c2926,
    horizontalPupil: true,
  });
  for (const s of [-1, 1]) {
    clearBox(s * 7, 36, 22, s * 7, 37, 24);
    clearBox(s * 6, 38, 21, s * 6, 38, 25);
  }

  // Iconic long alert untamed donkey ears with sleek tapered dark-rimmed tips
  for (const s of [-1, 1]) {
    sculptChain(
      [
        { x: s * 2.5, y: 40.4, z: 20.5, rx: 1.8, ry: 2.0, rz: 1.85, p: 2.1 },
        { x: s * 3.8, y: 44.4, z: 19.6, rx: 1.65, ry: 2.0, rz: 1.65, p: 2.1 },
        { x: s * 4.8, y: 47.8, z: 18.7, rx: 1.3, ry: 1.7, rz: 1.35, p: 2.1 },
        { x: s * 5.4, y: 50.0, z: 18.0, rx: 0.95, ry: 1.15, rz: 1.0, p: 2.05 },
      ],
      (x, y, z) => {
        if (y >= 48.8) return { color: T.maneDark(x, y, z), mat: 'fur' };
        if (z >= 19 && y >= 42 && y <= 47.5) return { color: T.earInner(x, y, z), mat: 'fur' };
        return { color: y <= 42 ? T.coatShade(x, y, z) : T.coatMain(x, y, z), mat: 'fur' };
      },
      'fur',
    );
  }
}

function sculptWildDonkeyTail(h) {
  const { sculptChain } = h;
  sculptChain(
    [
      { x: 0, y: 25.0, z: -16.8, rx: 1.8, ry: 1.8, rz: 2.0, p: 2.1 },
      { x: 0, y: 22.0, z: -21.5, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
      { x: 0, y: 17.5, z: -23.0, rx: 1.35, ry: 1.4, rz: 1.35, p: 2.1 },
      { x: 0, y: 13.0, z: -23.4, rx: 1.85, ry: 2.5, rz: 1.85, p: 2.15 },
    ],
    (x, y, z) => (
      y <= 15.8
        ? { color: T.maneDark(x, y, z), mat: 'fur' }
        : (y <= 18.5 ? { color: T.crossStripe(x, y, z), mat: 'fur' } : { color: T.coatShade(x, y, z), mat: 'fur' })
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
    sculpt(part) {
      part('torso', 'root', [0, 24, 0], [-12, 14, -24], [12, 38, 22], 'fur', sculptWildDonkeyTorso);
      part('head', 'torso', HEAD_PIVOT, [-10, 22, 6], [10, 52, 36], 'fur', sculptWildDonkeyHead);
      part('tail', 'torso', [0, 25, -18], [-4, 10, -28], [4, 30, -14], 'fur', sculptWildDonkeyTail);

      const legDefs = [
        { name: 'leg_FL', x: -4.4, z: 10.6, hipY: 20.5, kneeY: 9.8, kneeZOff: 0.8, fetlockZOff: -0.2, hoofZOff: 0.5, front: true },
        { name: 'leg_FR', x: 4.4, z: 10.6, hipY: 20.5, kneeY: 9.8, kneeZOff: 0.8, fetlockZOff: -0.2, hoofZOff: 0.5, front: true },
        { name: 'leg_BL', x: -4.4, z: -12.6, hipY: 21.0, kneeY: 10.8, kneeZOff: -1.9, fetlockZOff: -0.4, hoofZOff: 0.4, front: false },
        { name: 'leg_BR', x: 4.4, z: -12.6, hipY: 21.0, kneeY: 10.8, kneeZOff: -1.9, fetlockZOff: -0.4, hoofZOff: 0.4, front: false },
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
            rHip: l.front ? [2.45, 2.75] : [2.75, 3.15],
            rMidUpper: l.front ? [1.9, 2.1] : [2.1, 2.4],
            rKnee: [1.75, 1.9],
            rCannon: [1.35, 1.45],
            rFetlock: [1.55, 1.6],
            hoofH: 2,
            hoofRx: 1.85,
            hoofRz: 1.95,
            cloven: false,
            coatShade: WILD_DONKEY_LEG_SHADE,
            sockShade: T.legShade,
            sockTopY: 6,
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
  name: '村镇毛驴',
  nameEn: 'Village Donkey',
  lore: 'An untamed silver-grey donkey marked with a bold charcoal dorsal cross-stripe, pale muzzle, stiff upright mane, and alert long ears.',
  vs: VOXEL_SIZE,
  bounds: COMPUTED_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: ['fauna', 'wildlife', 'donkey', 'ungulate', 'quadruped'],
  buildVisual,
});

export const createInstance = ASSET_ENTRY.createInstance;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
