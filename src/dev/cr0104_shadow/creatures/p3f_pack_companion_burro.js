/**
 * @file src/content/packs/pets/p3f_pack_companion_burro.js
 * Wave-CR-01 Tier-S Pastoral Pack Rig Rebuild (`0.024m/v`):
 * `c2_pet_pack_companion_burro` (Pack Companion Burro / 驮包伙伴驴).
 *
 * Craft highlights:
 * - Warm dusty-grey burro coat with cream belly, pale muzzle, dark dorsal
 *   eel-stripe, upright charcoal mane, forelock tuft, and tufted rope tail.
 * - Bare natural dorsal anatomy (decoupled from swappable 3D saddles via
 *   `saddleSeat` metadata — zero baked blanket, panniers, halter, or bell).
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

export const ASSET_ID = 'c2_pet_pack_companion_burro';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.024;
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
  intelligenceTier: 'Medium',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.87, 0.65, 0.28]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const IRIS_HEX = '#dfa548';
const EYELID_HEX = '#5c5249';

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(0.02, VOXEL_SIZE),
  eyeProfile: EYE_PROFILE,
  eyelidHex: EYELID_HEX,
  lashHex: '#231b16',
  lipHex: '#3c2e26',
  backingHex: '#1b1411',
  eyeGlowHex: IRIS_HEX,
});
export const expressionSpec = EXPRESSION_SPEC;

const HEAD_PIVOT = Object.freeze([0, 26, 12]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 5,
  yEven: 34,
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
  strideHz: 1.65,
  sway: 0.028,
  lateral: 0.02,
  counter: 0.032,
  tailLag: 0.36,
  breathHz: 0.42,
  breath: 0.002,
  anatomicalPreset: 'ungulate',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

const SADDLE_SEAT = Object.freeze({ y: 0.768, z: -0.024, parentBoneId: 'torso' });

const COMPUTED_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.3, y: 0, z: -0.696 }),
  max: Object.freeze({ x: 0.3, y: 1.176, z: 0.696 }),
});

// Warm dusty-grey bare burro coat (zero baked tack; swappable saddle mounts via saddleSeat)
const T = Object.freeze({
  coatLit: makeTone('fur', 0xa69b8d, 0.022),
  coatMain: makeTone('fur', 0x8d8174, 0.022),
  coatShade: makeTone('fur', 0x6b6055, 0.022),
  legDark: makeTone('fur', 0x564c43, 0.02),
  belly: makeTone('fur', 0xdfd6c6, 0.02),
  muzzle: makeTone('fur', 0xe5ddce, 0.02),
  muzzleShade: makeTone('fur', 0xc9c0b0, 0.02),
  stripe: makeTone('fur', 0x3b332c, 0.018),
  maneDark: makeTone('fur', 0x2c2520, 0.018),
  maneMid: makeTone('fur', 0x4a3f36, 0.02),
  earInner: makeTone('fur', 0xdfd4c2, 0.02),
  noseTip: makeTone('fur', 0x352d28, 0.018),
  nostril: makeTone('fur', 0x1a1512, 0.012),
  hoofWall: makeTone('ashlar', 0x2d2a28, 0.02),
  hoofRim: makeTone('ashlar', 0x44403c, 0.02),
  hoofSole: makeTone('ashlar', 0x1c1a18, 0.016),
});

const BURRO_BODY_SHADE = (x, y, z, nx = 0, ny = 0, nz = 0) => {
  if (ny > 0.56 && Math.abs(x) <= 1.4 && z >= -18 && z <= 16) {
    return { color: T.stripe(x, y, z), mat: 'fur' };
  }
  // Subtle dusty-brown shoulder bar over withers
  if (z >= 7.5 && z <= 9.6 && Math.abs(x) >= 1.5 && y >= 23 && ny > -0.22) {
    return { color: T.stripe(x, y, z), mat: 'fur' };
  }
  if (ny < -0.48) return { color: T.belly(x, y, z), mat: 'fur' };
  const sunDot = ny * 0.78 + nz * 0.14 + Math.abs(nx) * 0.08;
  if (sunDot >= 0.4) return { color: T.coatLit(x, y, z), mat: 'fur' };
  if (ny <= -0.22) return { color: T.coatShade(x, y, z), mat: 'fur' };
  return { color: T.coatMain(x, y, z), mat: 'fur' };
};

const BURRO_HEAD_SHADE = makeSegmentedShader({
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

const BURRO_LEG_SHADE = makeSegmentedShader({
  lit: T.coatMain,
  main: T.coatShade,
  shade: T.legDark,
  belly: null,
  dorsal: null,
  litThreshold: 0.35,
  shadeThreshold: -0.15,
  mat: 'fur',
});

function sculptBurroTorso(h) {
  const { ellipsoid, superEllipsoid } = h;

  // Sculpted barrel ribcage tapering naturally at chest and croup (zero flat chop)
  ellipsoid(0, 23.0, -13.0, 7.6, 7.3, 6.2, BURRO_BODY_SHADE, 'fur');
  superEllipsoid(0, 22.8, -5.5, 7.7, 7.3, 7.6, 2.15, BURRO_BODY_SHADE, 'fur');
  superEllipsoid(0, 22.6, 3.0, 7.8, 7.6, 7.6, 2.15, BURRO_BODY_SHADE, 'fur');
  // Muscular shoulder/breast dome projecting cleanly forward
  ellipsoid(0, 22.9, 10.6, 7.4, 7.4, 7.2, BURRO_BODY_SHADE, 'fur');
  ellipsoid(0, 22.8, 14.5, 5.2, 5.6, 3.6, BURRO_BODY_SHADE, 'fur');

  // Subtle dorsal withers crest and rounded hindquarters rump (clean bare dorsal anatomy)
  ellipsoid(0, 28.6, 9.0, 4.6, 2.6, 5.2, BURRO_BODY_SHADE, 'fur');
  ellipsoid(0, 23.5, -16.8, 5.8, 5.5, 3.2, BURRO_BODY_SHADE, 'fur');
}

function sculptBurroHead(h) {
  const { box, ellipsoid, point, sculptChain, placeRecessedEyePair, clearBox } = h;

  // Full sculpted neck extending 12v deep into torso chest (zero seam gap)
  sculptChain(
    [
      { x: 0, y: 22.0, z: 6.5, rx: 5.4, ry: 5.6, rz: 4.8, p: 2.15 },
      { x: 0, y: 26.2, z: 11.2, rx: 4.8, ry: 5.2, rz: 4.5, p: 2.15 },
      { x: 0, y: 31.0, z: 16.0, rx: 4.4, ry: 4.8, rz: 4.2, p: 2.15 },
      { x: 0, y: 35.0, z: 20.4, rx: 5.2, ry: 4.8, rz: 4.6, p: 2.1 },
    ],
    BURRO_HEAD_SHADE,
    'fur',
  );

  // Stiff upright dark charcoal donkey mane crest running withers -> poll
  const maneStops = 13;
  for (let i = 0; i <= maneStops; i += 1) {
    const t = i / maneStops;
    const mz = Math.round(9 + t * 12.5);
    const my = Math.round(28 + t * 11.2);
    const hMane = 2 + (i % 3 === 0 ? 1 : 0);
    for (let dy = 0; dy <= hMane; dy += 1) {
      const col = dy === hMane ? T.maneMid : T.maneDark;
      point(0, my + dy, mz, col, 'fur');
      if (dy < hMane) {
        point(-1, my + dy, mz, T.maneDark, 'fur');
        point(1, my + dy, mz, T.maneDark, 'fur');
      }
    }
  }

  // Broad cranium accommodating crisp 1v recessed eyes on both flanks
  ellipsoid(0, 35.2, 22.4, 6.2, 4.7, 4.6, BURRO_HEAD_SHADE, 'fur');
  for (const s of [-1, 1]) {
    // Soft cheek/jowl muscle mass below orbit
    ellipsoid(s * 3.1, 32.8, 22.4, 2.7, 2.8, 3.0, BURRO_HEAD_SHADE, 'fur');
  }

  // Tapering equine/asinine nasal bridge & pale cream muzzle
  sculptChain(
    [
      { x: 0, y: 34.4, z: 24.4, rx: 4.6, ry: 3.9, rz: 3.4, p: 2.15 },
      { x: 0, y: 32.8, z: 28.0, rx: 3.3, ry: 3.0, rz: 2.9, p: 2.2 },
      { x: 0, y: 31.8, z: 31.2, rx: 2.7, ry: 2.6, rz: 2.6, p: 2.2 },
    ],
    (x, y, z, nx, ny, nz) => {
      if (z >= 32.4 && y >= 30.8) return { color: T.noseTip(x, y, z), mat: 'fur' };
      if (z >= 27.5) return { color: ny < -0.25 ? T.muzzleShade(x, y, z) : T.muzzle(x, y, z), mat: 'fur' };
      return BURRO_HEAD_SHADE(x, y, z, nx, ny, nz);
    },
    'fur',
  );

  // Carved nostrils & crisp dark mouth groove
  for (const s of [-1, 1]) {
    point(s * 2, 32, 32, T.nostril, 'fur');
    point(s * 2, 32, 33, T.nostril, 'fur');
  }
  for (let x = -2; x <= 2; x += 1) {
    point(x, 30, 31, T.noseTip, 'fur');
    point(x, 30, 32, T.noseTip, 'fur');
  }

  // Forelock tuft tied continuously into dorsal mane
  box(-1, 39, 21, 1, 40, 24, T.maneDark, 'fur');
  point(0, 41, 22, T.maneMid, 'fur');
  point(0, 41, 23, T.maneDark, 'fur');

  // Style A blinkable eyes (symmetric LOD1 depthX=3) with flush outer brow trim
  placeRecessedEyePair({
    ...EYE_CFG,
    irisHex: 0xdfa548,
    pupilHex: 0x16110c,
    glintHex: 0xfff8e2,
    lidHex: 0x5c5249,
    browHex: 0x3b332c,
    horizontalPupil: true,
  });
  for (const s of [-1, 1]) {
    clearBox(s * 7, 34, 22, s * 7, 35, 24);
    clearBox(s * 6, 36, 21, s * 6, 36, 25);
  }

  // Long iconic alert donkey ears with sleek tapered dark-rimmed tips
  for (const s of [-1, 1]) {
    sculptChain(
      [
        { x: s * 2.5, y: 38.4, z: 20.5, rx: 1.8, ry: 2.0, rz: 1.85, p: 2.1 },
        { x: s * 3.7, y: 42.2, z: 19.6, rx: 1.65, ry: 2.0, rz: 1.65, p: 2.1 },
        { x: s * 4.7, y: 45.6, z: 18.7, rx: 1.3, ry: 1.7, rz: 1.35, p: 2.1 },
        { x: s * 5.2, y: 47.8, z: 18.0, rx: 0.95, ry: 1.15, rz: 1.0, p: 2.05 },
      ],
      (x, y, z) => {
        if (y >= 46.6) return { color: T.maneDark(x, y, z), mat: 'fur' };
        if (z >= 19 && y >= 40 && y <= 45.5) return { color: T.earInner(x, y, z), mat: 'fur' };
        return { color: y <= 40 ? T.coatShade(x, y, z) : T.coatMain(x, y, z), mat: 'fur' };
      },
      'fur',
    );
  }
}

function sculptBurroTail(h) {
  const { sculptChain } = h;
  sculptChain(
    [
      { x: 0, y: 23.0, z: -16.5, rx: 1.8, ry: 1.8, rz: 2.0, p: 2.1 },
      { x: 0, y: 20.5, z: -21.0, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
      { x: 0, y: 16.5, z: -22.5, rx: 1.35, ry: 1.4, rz: 1.35, p: 2.1 },
      { x: 0, y: 12.2, z: -23.0, rx: 1.85, ry: 2.4, rz: 1.85, p: 2.15 },
    ],
    (x, y, z) => (
      y <= 14.5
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
      part('torso', 'root', [0, 22, 0], [-14, 12, -22], [14, 40, 20], 'fur', sculptBurroTorso);
      part('head', 'torso', HEAD_PIVOT, [-10, 20, 4], [10, 50, 36], 'fur', sculptBurroHead);
      part('tail', 'torso', [0, 23, -18], [-4, 8, -26], [4, 28, -14], 'fur', sculptBurroTail);

      const legDefs = [
        { name: 'leg_FL', x: -4.5, z: 10.5, hipY: 19.0, kneeY: 9.0, kneeZOff: 0.8, fetlockZOff: -0.2, hoofZOff: 0.5, front: true },
        { name: 'leg_FR', x: 4.5, z: 10.5, hipY: 19.0, kneeY: 9.0, kneeZOff: 0.8, fetlockZOff: -0.2, hoofZOff: 0.5, front: true },
        { name: 'leg_BL', x: -4.5, z: -12.0, hipY: 19.5, kneeY: 10.0, kneeZOff: -1.8, fetlockZOff: -0.4, hoofZOff: 0.4, front: false },
        { name: 'leg_BR', x: 4.5, z: -12.0, hipY: 19.5, kneeY: 10.0, kneeZOff: -1.8, fetlockZOff: -0.4, hoofZOff: 0.4, front: false },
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
            fetlockY: 4.2,
            kneeZOff: l.kneeZOff,
            fetlockZOff: l.fetlockZOff,
            hoofZOff: l.hoofZOff,
            rHip: l.front ? [2.5, 2.8] : [2.8, 3.2],
            rMidUpper: l.front ? [1.95, 2.15] : [2.15, 2.45],
            rKnee: [1.8, 1.95],
            rCannon: [1.4, 1.5],
            rFetlock: [1.6, 1.65],
            hoofH: 2,
            hoofRx: 1.85,
            hoofRz: 1.95,
            cloven: false,
            coatShade: BURRO_LEG_SHADE,
            sockShade: T.legDark,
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
  name: '驮包伙伴驴',
  nameEn: 'Pack Companion Burro',
  lore: 'A sturdy dusty-grey companion burro with clean bare dorsal anatomy ready for decoupled swappable saddles.',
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
  tags: ['pet', 'companion', 'pack_beast', 'burro', 'donkey', 'quadruped'],
  buildVisual,
});

export const createInstance = ASSET_ENTRY.createInstance;
export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
