/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_orc_base.js
 * Wave-CR-04 clean rebuild using `hostileBipedRigKit.js` (`0.024m/v`).
 *
 * Asset: `cfam_orc_camp_raider` (丘陵劫掠兽人 / Highland Orc Camp Raider)
 * Broad-shouldered highland olive-green/slate orc camp raider (~1.99m tall, draws <= 24):
 * - Prominent brow ridge (reinforced on `ridged_brow`), fierce jutting lower jaw with
 *   upturned ivory tusks (wider curving flares on `broad_tusks`) sculpted solid into
 *   `head` (no separate `jaw` bone, zero oral defects), pointed ears, braided crest,
 *   and Style A golden-amber `eye_cornea` (ID 30) eyes framed by `eyelid_skin` (ID 31).
 * - Scarred barrel chest, iron-studded leather war-harness and diagonal baldric,
 *   asymmetric spiked iron shoulder guard on left, belted war-kilt with side pouch,
 *   veteran boarhide shoulder mantle/drum/horn upgrades, and heavy strapped leather
 *   war-boots grounded flush at `y = 0..2`.
 * - Covers all 8 canonical looks: `common`/`veteran` x `base`/`broad_tusks` x
 *   `null`/`ridged_brow`.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  DEFAULT_HOSTILE_LIMITS,
  buildHostileBipedEntry,
  buildHostileBipedRig,
  computeForwardEyeSockets,
  createHostileExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
  sculptOrcGearBuffers,
} from '../../shared/hostileBipedRigKit.js';

export const ASSET_ID = 'cfam_orc_camp_raider';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_hostiles';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

// Strictly scoped material list keeping draws <= 24 across every look (18-21 draws).
const MATERIAL_KEYS = Object.freeze([
  'skin_living',
  'fur',
  'forged_metal',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'broad_tusks']);
const COATS = Object.freeze([null, 'ridged_brow']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'orc',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ogre_troll',
  archetype: 'agile_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.34,
  moodTint: Object.freeze([0.92, 0.36, 0.14]),
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const intelligenceTier = 'Medium';
export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'flee_panic',
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'attack_bite',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const HEAD_PIVOT = Object.freeze([0, 66, 3]);
const HEAD_LO = Object.freeze([-14, 60, -8]);
const HEAD_HI = Object.freeze([14, 85, 20]);

// zCornea = 11 is odd relative to evenLo(HEAD_LO[2]) = -8 so [10, 11] share one LOD1 bin.
const EYE_SPEC = Object.freeze({
  xStartAbs: 3,
  yEven: 72,
  zCornea: 11,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

const PAL = Object.freeze({
  irisHex: 0xefa52c,
  pupilHex: 0x160f0a,
  glintHex: 0xfff8df,
  lidHex: 0x354626,
  browHex: 0x25321a,
});

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  ...EYE_SPEC,
  eyeStyle: 'cornea',
  irisHex: PAL.irisHex,
  eyelidHex: PAL.lidHex,
  pupilShape: 'Round',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createHostileExpressionSpec({
  vs: VS,
  eyeProfile,
  eyelidHex: '#354626',
  lashHex: '#1b2216',
  lipHex: '#3a2d22',
  backingHex: '#1d1410',
  eyeGlow01: 0.35,
  eyeGlowHex: '#efa52c',
});
export const expressionSpec = EXPRESSION_SPEC;

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L', 'foot_L']),
      at: Object.freeze([0, Number((-5 * VS).toFixed(5)), Number((2.5 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R', 'foot_R']),
      at: Object.freeze([0, Number((-5 * VS).toFixed(5)), Number((2.5 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((4 * VS).toFixed(5)), Number((12 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, Number((15 * VS).toFixed(5)), Number((-10 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, Number((-4 * VS).toFixed(5)), Number((-2 * VS).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'forage',
  strideHz: 1.24,
  sway: 0.062,
  lateral: 0.022,
  counter: 0.1,
  crestLag: 0.22,
  breathHz: 0.48,
  breath: 0.008,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.2,
  recovery: 0.5,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'orc',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'base', regional: 'ridged_brow' }),
    Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'broad_tusks', regional: 'ridged_brow' }),
    Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'base', regional: 'ridged_brow' }),
    Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'broad_tusks', regional: 'ridged_brow' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'orc',
  speciesId: 'orc',
  assetId: ASSET_ID,
  voxelSizeMeters: VS,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 8,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Heavy hunched barrel-chested orc raider with upturned lower tusks, rawhide loin-wrap, leather chest baldric, asymmetric iron pauldron, and strapped hide war-boots.',
    }),
    Object.freeze({
      key: 'common_broad_tusks_plain',
      look: Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'broad_tusks', regional: null }),
      structuralSummary: 'Thick wide-flared curving lower ivory tusks and heavier flared mandible jawbone over the common orc raider harness.',
    }),
    Object.freeze({
      key: 'veteran_base_plain',
      look: Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Scarred boarhide shoulder mantle with bone-laced edge, slung war-horn, iron-studded war-belt, riveted hip plates, and battle scars.',
    }),
    Object.freeze({
      key: 'veteran_broad_tusks_plain',
      look: Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'broad_tusks', regional: null }),
      structuralSummary: 'Wide-flared heavy tusks and broadened mandible paired with veteran scarred shoulder hide, slung war-drum, iron-studded belt, and riveted hip plates.',
    }),
    Object.freeze({
      key: 'common_base_ridged_brow',
      look: Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'base', regional: 'ridged_brow' }),
      structuralSummary: 'High-plateau bony supraorbital brow ridge and weathered steppe war-scar cranial crest on the common raider frame.',
    }),
    Object.freeze({
      key: 'common_broad_tusks_ridged_brow',
      look: Object.freeze({ familyId: 'orc', rank: 'common', specialty: null, form: 'broad_tusks', regional: 'ridged_brow' }),
      structuralSummary: 'Wide-flared curving lower tusks and broad mandible paired with high-plateau bony brow ridge and steppe war-scar crest.',
    }),
    Object.freeze({
      key: 'veteran_base_ridged_brow',
      look: Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'base', regional: 'ridged_brow' }),
      structuralSummary: 'Veteran scarred shoulder hide, iron-studded war-belt, and war-horn combined with high-plateau bony brow ridge and steppe war-scar crest.',
    }),
    Object.freeze({
      key: 'veteran_broad_tusks_ridged_brow',
      look: Object.freeze({ familyId: 'orc', rank: 'veteran', specialty: null, form: 'broad_tusks', regional: 'ridged_brow' }),
      structuralSummary: 'Full broad-tusked high-plateau veteran silhouette with flared ivory tusks, bony supraorbital crest, scarred boarhide mantle, war-drum, and iron-studded belt.',
    }),
  ]),
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([Number((1 * VS).toFixed(5)), Number((-13 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([Number((-1 * VS).toFixed(5)), Number((-13 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, Number((15 * VS).toFixed(5)), Number((-10 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, Number((14 * VS).toFixed(5)), Number((-1 * VS).toFixed(5))]) }),
]);

// Target stature 1.995m (83 voxels * 0.024 = 1.992m base, up to 2.04m with ridge).
const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.528, y: 0, z: -0.36 }),
  max: Object.freeze({ x: 0.528, y: 1.992, z: 0.36 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'orc',
    rank: rawLook.rank === 'veteran' ? 'veteran' : 'common',
    specialty: null,
    form: rawLook.form === 'broad_tusks' ? 'broad_tusks' : 'base',
    regional: rawLook.regional === 'ridged_brow' ? 'ridged_brow' : null,
  };
}

function makePalettes(isRidgedBrow) {
  const skinLit = makeTone('plaster', isRidgedBrow ? 0x717d4d : 0x678349, 0.018);
  const skinMain = makeTone('scale', isRidgedBrow ? 0x58643a : 0x4b6836, 0.020);
  const skinShade = makeTone('scale', 0x334724, 0.018);
  const belly = makeTone('plaster', 0x718550, 0.016);
  const callus = makeTone('ashlar', 0x3f512c, 0.018);
  const scar = makeTone('plaster', 0x936659, 0.018);
  const pelt = makeTone('fur', 0x5f422b, 0.022);
  const leatherDark = makeTone('fur', 0x3b281a, 0.020);
  const leatherWarm = makeTone('fur', 0x664528, 0.020);
  const ironLit = makeTone('metal', 0x636b74, 0.016);
  const ironDark = makeTone('metal', 0x383e45, 0.016);
  const brass = makeTone('metal', 0xa67a38, 0.018);
  const tusk = makeTone('plaster', 0xe8dac0, 0.012);
  const bone = makeTone('plaster', 0xd6cab0, 0.014);
  const chalk = makeTone('plaster', 0xada088, 0.016);
  const braid = makeTone('fur', 0x241c16, 0.020);

  const skin = makeSegmentedShader({
    lit: skinLit,
    main: skinMain,
    shade: skinShade,
    accent: callus,
    litThreshold: 0.36,
    shadeThreshold: -0.26,
    mat: 'skin_living',
  });
  const body = (x, y, z, nx = 0, ny = 0, nz = 0) => {
    if (nz >= 0.45 && Math.abs(x) <= 6.2 && y <= 58) {
      return { color: belly(x, y, z), mat: 'skin_living' };
    }
    if (nz <= -0.45 || Math.floor(y + Math.abs(x)) % 9 === 0) {
      return { color: skinShade(x, y, z), mat: 'skin_living' };
    }
    return skin(x, y, z, nx, ny, nz);
  };
  const leather = (x, y, z, _nx = 0, ny = 0) => ({
    color: (ny > 0.28 ? leatherWarm : leatherDark)(x, y, z),
    mat: 'fur',
  });
  const metal = (x, y, z, _nx = 0, ny = 0) => ({
    color: (ny > 0.36 ? ironLit : ironDark)(x, y, z),
    mat: 'forged_metal',
  });

  return {
    skin,
    body,
    belly,
    callus,
    scar,
    pelt,
    leather,
    leatherDark,
    leatherWarm,
    metal,
    ironLit,
    ironDark,
    brass,
    tusk,
    bone,
    chalk,
    braid,
  };
}

function animateOrcRaider(handle, _t, clip, actionT) {
  const armLU = handle.joints.arm_L_upper;
  const armRU = handle.joints.arm_R_upper;
  const armLL = handle.joints.arm_L_lower;
  const armRL = handle.joints.arm_R_lower;
  const torso = handle.joints.torso;

  if (clip === 'attack' || clip === 'attack_charge') {
    const wave = Math.sin(actionT * 5.2);
    if (torso) torso.rotation.x = 0.16;
    if (armRU) armRU.rotation.x = -0.78 + 0.44 * wave;
    if (armRL) armRL.rotation.x = -0.42;
    if (armLU) armLU.rotation.x = -0.32;
    if (armLL) armLL.rotation.x = -0.28;
  } else if (clip === 'attack_stomp') {
    if (armRU) armRU.rotation.x = -0.52;
    if (armLU) armLU.rotation.x = -0.52;
  }
}

export function buildVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isBroadTusks = look.form === 'broad_tusks';
  const isRidgedBrow = look.regional === 'ridged_brow';
  const isDrummer = isVeteran && isBroadTusks;
  const isHornLookout = isVeteran && !isBroadTusks;

  const P = makePalettes(isRidgedBrow);
  const headLoZEven = evenLo(HEAD_LO[2]);
  const zCornea = (EYE_SPEC.zCornea - headLoZEven) % 2 === 1 ? EYE_SPEC.zCornea : EYE_SPEC.zCornea + 1;

  const handle = buildHostileBipedRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: DEFAULT_HOSTILE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate: animateOrcRaider,
    sculpt(part) {
      // 1. Pelvis: broad hip girdle, studded leather war-belt, tapered war-kilt flaps & pouch (<= 2 mats)
      part('pelvis', 'root', [0, 35, 0], [-16, 22, -11], [16, 44, 12], 'fur', (h) => {
        h.superEllipsoid(0, 35.5, 0, 10.6, 5.4, 7.2, 2.3, P.leatherDark, 'fur');
        h.superEllipsoid(0, 40.5, 0, 8.8, 3.8, 6.2, 2.25, P.leatherDark, 'fur');
        // Wide leather war-belt & forged iron buckle
        h.superEllipsoid(0, 38.2, 0.2, 11.4, 2.3, 8.0, 2.4, P.leather, 'fur');
        h.superEllipsoid(0, 38.2, 8.2, 2.8, 2.2, 1.3, 2.4, isVeteran ? P.brass : P.metal, 'forged_metal');
        // Curved tapered war-kilt panels (front & rear)
        for (let y = 25; y <= 37; y += 1) {
          const hw = 6.4 - Math.max(0, 30 - y) * 0.42;
          const bow = Math.cos(((y - 31) / 7) * 0.65) * 0.9;
          for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x += 1) {
            if (Math.abs(x) > hw) continue;
            const c = Math.abs(x) <= 2 ? P.pelt : P.leatherDark;
            h.point(x, y, 6.8 + bow, c, 'fur');
            h.point(x, y, 5.9 + bow, c, 'fur');
            if (y >= 27) {
              h.point(x, y, -6.8 - bow * 0.85, P.pelt, 'fur');
              h.point(x, y, -5.9 - bow * 0.85, P.pelt, 'fur');
            }
          }
        }
        // Left-hip raider leather pouch
        h.superEllipsoid(-11.8, 34.5, 0, 2.2, 3.2, 3.0, 2.4, P.leatherWarm, 'fur');
        h.box(-13, 36, -1, -11, 37, 2, P.ironLit, 'forged_metal');

        if (isVeteran) {
          // Iron-studded belt plates & riveted hip faulds
          for (const sx of [-7, 7]) {
            h.box(sx - 1, 37, 7, sx + 1, 40, 9, P.ironLit, 'forged_metal');
            h.box(sx - 1, 37, -9, sx + 1, 40, -7, P.ironDark, 'forged_metal');
          }
          for (const s of [-1, 1]) {
            h.superEllipsoid(s * 11.4, 33.0, 0, 2.0, 4.4, 4.8, 2.35, P.ironDark, 'forged_metal');
          }
        }
      });

      // 2. Torso: broad barrel chest, trapezius shelf, diagonal baldric, veteran pelt/drum/horn (<= 3 mats)
      part('torso', 'pelvis', [0, 41, 0], [-20, 36, -16], [20, 68, 15], 'skin_living', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 41.0,
          waistY: 46.0,
          chestY: 55.0,
          shoulderY: 60.5,
          zPelvis: 0,
          zWaist: 0.4,
          zChest: 1.4,
          zShoulder: 0.8,
          rPelvis: [8.4, 4.8, 6.0],
          rWaist: [7.6, 4.4, 5.4],
          rChest: [12.4, 6.8, 7.6],
          rShoulder: [14.2, 4.4, 6.4],
          shadeFn: P.body,
          mat: 'skin_living',
        });
        // Heavy hunched trapezius ridge & muscular pectorals
        h.sculptChain(
          [
            { x: -10.5, y: 61.0, z: -2.0, rx: 4.4, ry: 4.0, rz: 4.8 },
            { x: 0, y: 63.8, z: -4.2, rx: 6.4, ry: 4.2, rz: 5.4 },
            { x: 10.5, y: 61.0, z: -2.0, rx: 4.4, ry: 4.0, rz: 4.8 },
          ],
          P.skin,
          'skin_living',
        );
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 5.0, 55.0, 6.4, 4.8, 3.6, 3.2, P.belly, 'skin_living');
          h.ellipsoid(s * 14.0, 59.0, 1.0, 4.8, 4.8, 4.8, P.skin, 'skin_living');
        }
        // Subtle diagonal scar across right pectoral
        h.sculptChain(
          [
            { x: 4.0, y: 58.2, z: 9.0, rx: 0.65, ry: 0.65, rz: 0.65 },
            { x: 7.5, y: 54.0, z: 8.6, rx: 0.65, ry: 0.65, rz: 0.65 },
          ],
          P.scar,
          'skin_living',
        );
        // Iron-studded leather war-harness & diagonal baldric
        h.sculptChain(
          [
            { x: -11.0, y: 61.5, z: 4.8, rx: 1.5, ry: 1.4, rz: 1.3 },
            { x: -1.5, y: 53.0, z: 9.0, rx: 1.5, ry: 1.4, rz: 1.2 },
            { x: 8.2, y: 44.0, z: 6.8, rx: 1.4, ry: 1.3, rz: 1.2 },
          ],
          P.leather,
          'fur',
        );
        h.sculptChain(
          [
            { x: -11.0, y: 61.5, z: -4.2, rx: 1.4, ry: 1.4, rz: 1.2 },
            { x: 8.2, y: 44.0, z: -5.8, rx: 1.4, ry: 1.3, rz: 1.2 },
          ],
          P.leatherDark,
          'fur',
        );
        h.superEllipsoid(-1.5, 53.2, 9.6, 2.0, 2.0, 1.1, 2.4, P.metal, 'forged_metal');

        if (isRidgedBrow || isVeteran) {
          h.sculptChain(
            [
              { x: -9.5, y: 58.5, z: 7.8, rx: 0.75, ry: 0.75, rz: 0.75 },
              { x: -4.5, y: 57.0, z: 9.2, rx: 0.75, ry: 0.75, rz: 0.75 },
            ],
            P.chalk,
            'skin_living',
          );
          h.sculptChain(
            [
              { x: 9.5, y: 58.5, z: 7.8, rx: 0.75, ry: 0.75, rz: 0.75 },
              { x: 4.5, y: 57.0, z: 9.2, rx: 0.75, ry: 0.75, rz: 0.75 },
            ],
            P.chalk,
            'skin_living',
          );
        }

        if (isVeteran) {
          // Heavy scarred boarhide shoulder mantle & crossed baldric
          h.sculptChain(
            [
              { x: -15.5, y: 61.5, z: 0.0, rx: 4.4, ry: 3.4, rz: 6.2 },
              { x: -5.0, y: 64.0, z: -3.2, rx: 5.0, ry: 3.2, rz: 6.4 },
              { x: 9.5, y: 62.0, z: -4.0, rx: 4.2, ry: 2.8, rz: 5.0 },
            ],
            P.pelt,
            'fur',
          );
          h.sculptChain(
            [
              { x: 11.0, y: 61.5, z: 4.8, rx: 1.4, ry: 1.3, rz: 1.2 },
              { x: -7.5, y: 44.0, z: 6.8, rx: 1.4, ry: 1.3, rz: 1.2 },
            ],
            P.leatherDark,
            'fur',
          );
          h.superEllipsoid(0, 52.8, 9.8, 2.4, 2.2, 1.3, 2.3, P.brass, 'forged_metal');
        }
        if (isDrummer) {
          // Slung bronze-rimmed hide war-drum on back with crossed mallets
          h.ellipsoid(0, 51.0, -9.8, 6.8, 6.8, 3.0, P.bone, 'fur');
          h.ellipsoid(0, 51.0, -9.8, 7.2, 7.2, 1.4, P.brass, 'forged_metal');
          h.sculptChain(
            [
              { x: -5.0, y: 57.0, z: -12.2, rx: 0.85, ry: 0.85, rz: 0.85 },
              { x: 5.0, y: 45.0, z: -12.2, rx: 0.85, ry: 0.85, rz: 0.85 },
            ],
            P.leatherWarm,
            'fur',
          );
        }
        if (isHornLookout) {
          // Curved ivory war-horn slung across chest
          h.sculptChain(
            [
              { x: -10.0, y: 58.0, z: 7.2, rx: 1.2, ry: 1.2, rz: 1.2 },
              { x: 0, y: 51.5, z: 10.6, rx: 1.6, ry: 1.6, rz: 1.6 },
              { x: 7.5, y: 49.5, z: 9.2, rx: 2.2, ry: 2.2, rz: 2.0 },
            ],
            P.tusk,
            'fur',
          );
          h.box(7, 48, 8, 10, 52, 11, P.brass, 'forged_metal');
        }
      });

      // 3. Neck: thick muscular bull-neck (1 mat: skin_living)
      part('neck', 'torso', [0, 62, 2], [-9, 57, -6], [9, 71, 10], 'skin_living', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 61.5, z: 1.2, rx: 5.8, ry: 4.6, rz: 5.4, p: 2.15 },
            { x: 0, y: 65.5, z: 2.6, rx: 5.4, ry: 4.4, rz: 5.2, p: 2.15 },
            { x: 0, y: 68.5, z: 3.4, rx: 5.4, ry: 4.4, rz: 5.2, p: 2.15 },
          ],
          P.skin,
          'skin_living',
        );
      });

      // 4. Head: fierce prognathous orc skull, solid jaw + giant ivory tusks (NO jaw bone!), brow & Style A eyes
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'skin_living', (h) => {
        h.ellipsoid(0, 66.5, 3.4, 5.4, 4.6, 5.2, P.skin, 'skin_living');
        // Heavy cranium
        h.superEllipsoid(0, 73.0, 3.5, 8.0, 7.6, 7.8, 2.2, P.skin, 'skin_living');
        // Top crown cap (base height = 82 -> 83 * 0.024 = 1.992m exact!)
        h.superEllipsoid(0, 78.6, 2.6, 5.4, 3.6, 5.6, 2.2, P.skin, 'skin_living');
        // Broad warrior topknot/braid crest
        h.sculptChain(
          [
            { x: 0, y: 80.5, z: 2.0, rx: 2.2, ry: 1.8, rz: 2.8 },
            { x: 0, y: 80.8, z: -2.8, rx: 2.0, ry: 2.0, rz: 2.4 },
            { x: 0, y: 76.5, z: -6.2, rx: 1.6, ry: 2.0, rz: 1.8 },
          ],
          P.braid,
          'skin_living',
        );
        // Pointed thick orc ears
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 7.6, y: 72.5, z: 2.8, rx: 2.0, ry: 2.2, rz: 2.0 },
              { x: s * 11.4, y: 74.2, z: 0.4, rx: 1.5, ry: 1.5, rz: 1.4 },
              { x: s * 13.4, y: 75.8, z: -1.8, rx: 0.9, ry: 1.0, rz: 0.9 },
            ],
            P.skin,
            'skin_living',
          );
        }
        // Heavy prognathous lower jaw welded solid below eye plane (y = 63..69)
        const flare = isBroadTusks ? 1.4 : 0;
        h.superEllipsoid(0, 66.4, 8.2, 6.2 + flare, 3.4, 5.6, 2.35, P.skin, 'skin_living');
        h.superEllipsoid(0, 65.2, 11.4, 4.4 + flare * 0.6, 2.4, 2.8, 2.4, P.belly, 'skin_living');
        // Closed snarling mouth crease & upturned ivory tusks
        h.box(-4, 68, 12, 4, 68, 13, 0x261712, 'skin_living');
        for (const s of [-1, 1]) {
          h.box(s * 2, 68, 13, s * 2, 69, 13, P.bone, 'skin_living');
          if (isBroadTusks) {
            h.sculptChain(
              [
                { x: s * 4.5, y: 66.2, z: 12.0, rx: 1.4, ry: 1.4, rz: 1.4 },
                { x: s * 7.0, y: 68.5, z: 13.6, rx: 1.2, ry: 1.2, rz: 1.2 },
                { x: s * 8.4, y: 71.8, z: 14.2, rx: 0.85, ry: 0.95, rz: 0.85 },
              ],
              P.tusk,
              'skin_living',
            );
          } else {
            h.sculptChain(
              [
                { x: s * 3.8, y: 66.8, z: 12.4, rx: 1.0, ry: 1.0, rz: 1.0 },
                { x: s * 4.8, y: 70.2, z: 13.4, rx: 0.72, ry: 0.8, rz: 0.72 },
              ],
              P.tusk,
              'skin_living',
            );
          }
        }
        // Broad upturned orc snout & flaring nostrils (below y = 72 so eyes stay unobstructed!)
        h.superEllipsoid(0, 70.4, 12.2, 2.6, 1.8, 2.0, 2.3, P.belly, 'skin_living');
        for (const s of [-1, 1]) {
          h.point(s * 1.5, 70, 14, 0x241612, 'skin_living');
        }
        // Heavy supraorbital brow ridge (reinforced bony crest on ridged_brow)
        h.sculptChain(
          [
            { x: -5.8, y: 75.0, z: 8.6, rx: 1.5, ry: 1.3, rz: 1.6 },
            { x: 0, y: 74.8, z: 10.6, rx: 2.0, ry: 1.2, rz: 1.7 },
            { x: 5.8, y: 75.0, z: 8.6, rx: 1.5, ry: 1.3, rz: 1.6 },
          ],
          P.callus,
          'skin_living',
        );
        if (isRidgedBrow) {
          h.sculptChain(
            [
              { x: -6.4, y: 75.8, z: 9.0, rx: 1.8, ry: 1.6, rz: 1.8 },
              { x: 0, y: 75.6, z: 11.4, rx: 2.4, ry: 1.6, rz: 2.0 },
              { x: 6.4, y: 75.8, z: 9.0, rx: 1.8, ry: 1.6, rz: 1.8 },
            ],
            P.callus,
            'skin_living',
          );
          h.sculptChain(
            [
              { x: 0, y: 78.2, z: 9.5, rx: 1.7, ry: 1.5, rz: 1.9 },
              { x: 0, y: 83.0, z: 4.0, rx: 1.8, ry: 1.8, rz: 2.3 },
              { x: 0, y: 81.8, z: -2.0, rx: 1.6, ry: 1.6, rz: 2.0 },
            ],
            P.bone,
            'skin_living',
          );
        }
        if (isVeteran) {
          // Battle scar & forged iron brow warband
          h.sculptChain(
            [
              { x: -5.5, y: 76.8, z: 9.6, rx: 0.65, ry: 0.65, rz: 0.65 },
              { x: -3.2, y: 69.5, z: 11.4, rx: 0.65, ry: 0.65, rz: 0.65 },
            ],
            P.scar,
            'skin_living',
          );
          h.superEllipsoid(0, 77.2, 3.6, 8.2, 1.3, 8.0, 2.35, P.metal, 'forged_metal');
          h.box(-2, 76, 11, 2, 79, 12, P.brass, 'forged_metal');
        }

        // Style A golden-amber forward eyes (placed last!)
        h.placeForwardEyePair({
          xStartAbs: EYE_SPEC.xStartAbs,
          yEven: EYE_SPEC.yEven,
          zCornea,
          widthX: EYE_SPEC.widthX,
          heightY: EYE_SPEC.heightY,
          depthZ: EYE_SPEC.depthZ,
          eyeStyle: 'cornea',
          irisHex: PAL.irisHex,
          pupilHex: PAL.pupilHex,
          glintHex: PAL.glintHex,
          lidHex: PAL.lidHex,
          browHex: PAL.browHex,
          verticalSlit: false,
        });
      });

      // 5-12. Paired arms, bent legs & grounded heavy war-boots (total draws <= 21)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';

        part(
          `arm_${side}_upper`,
          'torso',
          [s * 14, 59, 1],
          [s < 0 ? -24 : 8, 41, -7],
          [s < 0 ? -8 : 24, 67, 9],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: s * 14.0, y: 59.0, z: 1.0, rx: 4.8, ry: 4.8, rz: 4.8, p: 2.1 },
                { x: s * 16.0, y: 52.0, z: 1.5, rx: 4.2, ry: 4.3, rz: 4.2, p: 2.1 },
                { x: s * 16.5, y: 46.0, z: 2.0, rx: 4.1, ry: 4.1, rz: 4.1, p: 2.1 },
              ],
              P.skin,
              'skin_living',
            );
            // Asymmetric spiked iron shoulder guard on left (both ranks); bicep ring on right
            if (s < 0) {
              h.superEllipsoid(-16.2, 60.0, 1.0, 5.8, 4.4, 6.0, 2.3, P.metal, 'forged_metal');
              h.sculptChain(
                [
                  { x: -17.5, y: 61.5, z: 1.0, rx: 1.2, ry: 1.2, rz: 1.2 },
                  { x: -21.2, y: 65.5, z: 1.0, rx: 0.7, ry: 0.75, rz: 0.7 },
                ],
                P.ironLit,
                'forged_metal',
              );
            } else {
              h.ellipsoid(16.0, 53.0, 1.5, 4.5, 1.8, 4.5, P.metal, 'forged_metal');
            }
          },
        );

        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [s * 16.5, 46, 2],
          [s < 0 ? -24 : 10, 27, -5],
          [s < 0 ? -10 : 24, 51, 11],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: s * 16.5, y: 46.0, z: 2.0, rx: 4.1, ry: 4.1, rz: 4.1, p: 2.1 },
                { x: s * 17.2, y: 38.5, z: 3.8, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.1 },
                { x: s * 17.5, y: 32.5, z: 5.5, rx: 3.7, ry: 3.3, rz: 3.6, p: 2.1 },
              ],
              P.skin,
              'skin_living',
            );
            // Forearm bracer toned within skin_living to stay strictly <= 24 draws
            h.superEllipsoid(s * 17.2, 38.5, 3.8, 4.2, 3.6, 4.2, 2.35, isVeteran ? P.ironDark : P.leatherDark, 'skin_living');
            // Heavy clenched orc fist
            h.superEllipsoid(s * 17.5, 31.2, 6.4, 3.6, 2.9, 3.6, 2.35, P.callus, 'skin_living');
            h.box(s * 15, 30, 8, s * 16, 32, 9, P.skin, 'skin_living');
          },
        );

        part(
          `leg_${side}`,
          'pelvis',
          [s * 7.2, 33, 0],
          [s < 0 ? -15 : 1, 3, -7],
          [s < 0 ? -1 : 15, 39, 9],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: s * 7.2, y: 33.5, z: 0.0, rx: 4.8, ry: 4.8, rz: 4.8, p: 2.15 },
                { x: s * 7.8, y: 24.5, z: 1.0, rx: 4.4, ry: 4.4, rz: 4.4, p: 2.15 },
                { x: s * 7.8, y: 18.0, z: 1.4, rx: 4.1, ry: 4.0, rz: 4.1, p: 2.15 },
                { x: s * 7.5, y: 11.0, z: -0.2, rx: 3.9, ry: 3.9, rz: 3.9, p: 2.15 },
                { x: s * 7.5, y: 5.2, z: -0.6, rx: 3.9, ry: 3.6, rz: 3.9, p: 2.15 },
              ],
              (x, y, z, nx, ny, nz) => {
                if (y >= 29) return { color: P.leatherDark(x, y, z), mat: 'skin_living' };
                if (y <= 15 && y >= 7) return { color: (isVeteran ? P.ironDark : P.leatherWarm)(x, y, z), mat: 'skin_living' };
                return P.skin(x, y, z, nx, ny, nz);
              },
              'skin_living',
            );
          },
        );

        // Heavy strapped leather war-boot grounded flush at y = 0..2 (1 mat: fur)
        part(
          `foot_${side}`,
          `leg_${side}`,
          [s * 7.5, 5, -0.6],
          [s < 0 ? -15 : 1, 0, -7],
          [s < 0 ? -1 : 15, 10, 11],
          'fur',
          (h) => {
            h.sculptGroundedFoot({
              xHip: s * 7.5,
              ankleY: 5.0,
              zAnkle: -0.6,
              zFoot: 2.4,
              footH: 2,
              footRx: 4.2,
              footRz: 5.4,
              style: 'boot',
              footShade: (x, y, z, _nx, ny) => {
                if (z >= 6.5) return isVeteran ? P.ironLit(x, y, z) : P.leatherDark(x, y, z);
                return P.leather(x, y, z, 0, ny);
              },
              soleShade: () => P.leatherDark(0, 0, 0),
              footMat: 'fur',
            });
            h.box(s * 7 - 4, 3, 2, s * 7 + 4, 4, 4, P.pelt, 'fur');
          },
        );
      }
    },
  });

  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelStats = handle.stats;
    handle.object3D.userData.familyLook = look;
  }
  return handle;
}

export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  return sculptOrcGearBuffers(itemId, lodLevel);
}

export const ASSET_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '丘陵劫掠兽人',
  nameEn: 'Highland Orc Camp Raider',
  lore: '盘踞于丘陵、峡谷与草原营寨的强壮兽人劫掠兵与老兵，肩阔颌厚、獠牙外翻，善以重斧、战盾结阵冲锋并在营寨集结巡哨。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'medium',
  speciesId: 'orc',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  colliders: COLLIDERS,
  combatStats: Object.freeze({
    level: 4,
    maxHp: 48,
    ac: 14,
    speed: 9.0,
    abilities: Object.freeze({ STR: 16, DEX: 12, CON: 16, INT: 9, WIS: 11, CHA: 10 }),
    actions: Object.freeze(['cleaver_axe_hew', 'war_cry_roar', 'brutal_charge']),
    xpReward: 180,
  }),
  bodyProfile: Object.freeze({
    raceId: ASSET_ID,
    stature: 1.995,
    shoulderWidth: 0.684,
    chestDepth: 0.433,
    waistWidth: 0.494,
    hipWidth: 0.524,
    armLength: 0.741,
    legLength: 0.779,
    headScale: 1.12,
    footPlaneY: 0,
  }),
  intelligenceTier,
  emergentActions,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'orc',
    'biped',
    'camp',
    'hills',
    'canyon',
    'grassland',
  ]),
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
