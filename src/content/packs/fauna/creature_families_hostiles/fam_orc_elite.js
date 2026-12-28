/**
 * @file src/content/packs/fauna/creature_families_hostiles/fam_orc_elite.js
 * Wave-CR-04 clean rebuild using `hostileBipedRigKit.js` (`0.026m/v`).
 *
 * Asset: `cfam_orc_warband_hierarchy` (兽人战帮精锐与酋长 / Orc Warband Specialist and Warlord)
 * Towering Orc Warband Specialist (`heavy`, `archer`, `shaman`), Chief, and Warlord (~2.18m tall, draws <= 24):
 * - Heavy dark forged-iron and brass war-plate cuirass, spiked skull/iron pauldrons,
 *   crimson clan war-tabard and dorsal war-banner/pelt mantle by rank.
 * - Massive prognathous lower jaw and giant upturned ivory tusks sculpted solid into
 *   `head` (no separate `jaw` bone, zero oral defects), rank headgear (kettle-helm,
 *   archer cap, wolf-pelt shaman cowl, bronze circlet, horned warlord crown), and
 *   fierce Style A golden-amber `eye_cornea` (ID 30) framed by `eyelid_skin` (ID 31).
 * - Armored greaves and iron-shod war-boots grounded flush at `y = 0..2`, canonical
 *   detachable gear delegation. Covers all 20 looks in `VARIANT_MATRIX`.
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

export const ASSET_ID = 'cfam_orc_warband_hierarchy';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_hostiles';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_M = VOXEL_SIZE;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
const VS = VOXEL_SIZE;

// Strictly scoped material set guaranteeing draws <= 24 across all 20 looks (19-23 draws).
const MATERIAL_KEYS = Object.freeze([
  'skin_living',
  'fur',
  'fabric',
  'forged_metal',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'broad_tusks']);
const SPECIALTIES = Object.freeze(['heavy', 'archer', 'shaman']);
const COATS = Object.freeze([null, 'ridged_brow']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'orc',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const EXPLICIT_LOOKS = [];
const ALL_COVERED_LOOKS = [];

for (const rank of RANKS) {
  const roles = rank === 'specialist' ? SPECIALTIES : [null];
  for (const specialty of roles) {
    for (const form of FORMS) {
      for (const regional of COATS) {
        const tuple = Object.freeze({
          familyId: 'orc',
          rank,
          specialty,
          form,
          regional,
        });
        ALL_COVERED_LOOKS.push(tuple);
        if (!(specialty === null && regional === null)) {
          EXPLICIT_LOOKS.push(tuple);
        }
      }
    }
  }
}

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'orc',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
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
  specialistRoles: SPECIALTIES,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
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
  nightGlow: 0.40,
  moodTint: Object.freeze([0.96, 0.28, 0.14]),
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const intelligenceTier = 'High';
export const emergentActions = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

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
const HEAD_LO = Object.freeze([-14, 60, -10]);
const HEAD_HI = Object.freeze([14, 86, 20]);

// zCornea = 11 is odd relative to evenLo(HEAD_LO[2]) = -10 so [10, 11] share one LOD1 bin.
const EYE_SPEC = Object.freeze({
  xStartAbs: 3,
  yEven: 72,
  zCornea: 11,
  widthX: 2,
  heightY: 2,
  depthZ: 2,
});

const PAL = Object.freeze({
  irisHex: 0xffb12a,
  pupilHex: 0x160e08,
  glintHex: 0xfffce8,
  lidHex: 0x2f3e22,
  browHex: 0x1f2a15,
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
  eyelidHex: '#2f3e22',
  lashHex: '#181e12',
  lipHex: '#35271d',
  backingHex: '#1a120e',
  eyeGlow01: 0.40,
  eyeGlowHex: '#ffb12a',
});
export const expressionSpec = EXPRESSION_SPEC;

const ORC_FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const ORC_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L', 'foot_L']),
      at: Object.freeze([0, Number((-5 * VS).toFixed(5)), Number((2.5 * VS).toFixed(5))]),
      ...ORC_FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R', 'foot_R']),
      at: Object.freeze([0, Number((-5 * VS).toFixed(5)), Number((2.5 * VS).toFixed(5))]),
      ...ORC_FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, Number((-4 * VS).toFixed(5)), 0]),
      ...ORC_FIT_FRAME,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, Number((14 * VS).toFixed(5)), Number((-10 * VS).toFixed(5))]),
      ...ORC_FIT_FRAME,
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
  idle: 'guard',
  strideHz: 1.18,
  sway: 0.058,
  lateral: 0.02,
  counter: 0.095,
  crestLag: 0.2,
  breathHz: 0.44,
  breath: 0.009,
  curiosity: 0.12,
  windup: 0.48,
  strike: 0.21,
  recovery: 0.52,
});

const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([Number((1 * VS).toFixed(5)), Number((-13 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([Number((-1 * VS).toFixed(5)), Number((-13 * VS).toFixed(5)), Number((4 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, Number((15 * VS).toFixed(5)), Number((-10 * VS).toFixed(5))]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, Number((14 * VS).toFixed(5)), Number((-1 * VS).toFixed(5))]) }),
]);

// Target stature 2.18m (84 voxels * 0.026 = 2.184m base, <= 2.24m with warlord banner).
const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.572, y: 0, z: -0.442 }),
  max: Object.freeze({ x: 0.572, y: 2.184, z: 0.39 }),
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

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rawSpec = typeof raw.specialty === 'string' ? raw.specialty.trim().toLowerCase() : '';
  const rank = RANKS.includes(raw.rank) ? raw.rank : DEFAULT_LOOK.rank;
  const specialty = rank === 'specialist' && SPECIALTIES.includes(rawSpec) ? rawSpec : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'ridged_brow' ? 'ridged_brow' : null;
  return { familyId: 'orc', rank, specialty, form, regional };
}

function makePalettes(isRidgedBrow, isLord) {
  const skinLit = makeTone('plaster', isRidgedBrow ? 0x6f7b4b : isLord ? 0x52693a : 0x637e46, 0.018);
  const skinMain = makeTone('scale', isRidgedBrow ? 0x566239 : isLord ? 0x3b5029 : 0x496334, 0.020);
  const skinShade = makeTone('scale', 0x2f4221, 0.018);
  const belly = makeTone('plaster', 0x6a7e4a, 0.016);
  const scar = makeTone('plaster', 0x916355, 0.018);
  const pelt = makeTone('fur', 0x5b3e28, 0.022);
  const wolfPelt = makeTone('fur', 0x6f685d, 0.022);
  const leatherDark = makeTone('fur', 0x382618, 0.020);
  const leatherWarm = makeTone('fur', 0x644327, 0.020);
  const crimson = makeTone('silk', 0x842620, 0.020);
  const crimsonDark = makeTone('silk', 0x561714, 0.018);
  const ironLit = makeTone('metal', 0x626a73, 0.016);
  const ironDark = makeTone('metal', 0x31363d, 0.016);
  const brass = makeTone('metal', 0xad7f38, 0.018);
  const tusk = makeTone('plaster', 0xe8dbc0, 0.012);
  const bone = makeTone('plaster', 0xd8cbb0, 0.014);
  const chalk = makeTone('plaster', 0xaca088, 0.016);
  const braid = makeTone('fur', 0x201914, 0.020);
  const wood = makeTone('timber', 0x543822, 0.020);
  const feather = makeTone('feather', 0x8e3a28, 0.020);

  const skin = makeSegmentedShader({
    lit: skinLit,
    main: skinMain,
    shade: skinShade,
    accent: skinShade,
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
  const leather = (x, y, z, _nx = 0, ny = 0) => (ny > 0.28 ? leatherWarm : leatherDark)(x, y, z);
  const metal = (x, y, z, _nx = 0, ny = 0) => (ny > 0.36 ? ironLit : ironDark)(x, y, z);

  return {
    skin,
    body,
    belly,
    scar,
    pelt,
    wolfPelt,
    leather,
    leatherDark,
    leatherWarm,
    crimson,
    crimsonDark,
    metal,
    ironLit,
    ironDark,
    brass,
    tusk,
    bone,
    chalk,
    braid,
    wood,
    feather,
  };
}

function animateOrcElite(handle, _t, clip, actionT) {
  const armLU = handle.joints.arm_L_upper;
  const armRU = handle.joints.arm_R_upper;
  const armLL = handle.joints.arm_L_lower;
  const armRL = handle.joints.arm_R_lower;
  const torso = handle.joints.torso;

  if (clip === 'attack' || clip === 'attack_charge') {
    const wave = Math.sin(actionT * 5.0);
    if (torso) torso.rotation.x = 0.14;
    if (armRU) armRU.rotation.x = -0.84 + 0.46 * wave;
    if (armRL) armRL.rotation.x = -0.44;
    if (armLU) armLU.rotation.x = -0.34;
    if (armLL) armLL.rotation.x = -0.28;
  } else if (clip === 'attack_stomp') {
    if (armRU) armRU.rotation.x = -0.56;
    if (armLU) armLU.rotation.x = -0.56;
  }
}

export function buildVisual(ctx = {}) {
  const look = normalizeLook(ctx.look);
  const { rank, specialty, form, regional } = look;
  const isBroadTusks = form === 'broad_tusks';
  const isRidgedBrow = regional === 'ridged_brow';
  const isHeavy = specialty === 'heavy';
  const isArcher = specialty === 'archer';
  const isShaman = specialty === 'shaman';
  const isChief = rank === 'chief';
  const isLord = rank === 'lord';
  const isDrummer = isChief && isBroadTusks;
  const isHornLookout = rank === 'specialist' && isArcher;
  const scale = isArcher ? 0.93 : isLord ? 1.07 : isChief ? 1.04 : 1.0;

  const P = makePalettes(isRidgedBrow, isLord);
  const headLoZEven = evenLo(HEAD_LO[2]);
  const zCornea = (EYE_SPEC.zCornea - headLoZEven) % 2 === 1 ? EYE_SPEC.zCornea : EYE_SPEC.zCornea + 1;

  const handle = buildHostileBipedRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? ORC_MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: DEFAULT_HOSTILE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate: animateOrcElite,
    sculpt(part) {
      // 1. Pelvis: heavy hip girdle, crimson war-tabard / rank tassets (<= 2 mats)
      part('pelvis', 'root', [0, 35, 0], [-16, 22, -12], [16, 44, 13], 'fur', (h) => {
        h.superEllipsoid(0, 35.5, 0, 10.6 * scale, 5.4, 7.2 * scale, 2.3, P.leatherDark, 'fur');
        h.superEllipsoid(0, 40.5, 0, 9.0 * scale, 3.8, 6.2 * scale, 2.25, P.leatherDark, 'fur');
        h.superEllipsoid(0, 38.2, 0.2, 11.4 * scale, 2.3, 8.0 * scale, 2.4, P.leather, 'fur');
        h.superEllipsoid(0, 38.2, 8.4 * scale, 3.0, 2.2, 1.4, 2.4, isLord || isChief ? P.brass : P.metal, 'forged_metal');

        // Tapered front & rear war-tabard flaps
        const tabCol = isLord || isChief ? P.crimson : isShaman ? P.pelt : P.leatherDark;
        for (let y = 24; y <= 37; y += 1) {
          const hw = 5.6 - Math.max(0, 29 - y) * 0.44;
          const bow = Math.cos(((y - 30) / 7) * 0.65) * 0.9;
          for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x += 1) {
            if (Math.abs(x) > hw) continue;
            const c = y <= 26 && (isLord || isChief) ? P.crimsonDark : tabCol;
            h.point(x, y, 7.0 * scale + bow, c, 'fur');
            h.point(x, y, 6.0 * scale + bow, c, 'fur');
            if (y >= 27) {
              h.point(x, y, -6.8 * scale - bow * 0.85, P.leatherDark, 'fur');
            }
          }
        }
        if (isHeavy) {
          for (const s of [-1, 1]) {
            h.superEllipsoid(s * 11.4, 33.0, 0, 2.2, 4.6, 5.2, 2.35, P.metal, 'forged_metal');
          }
        } else if (isArcher) {
          h.superEllipsoid(11.4, 34.5, -0.5, 2.2, 3.6, 3.4, 2.4, P.leatherWarm, 'fur');
          h.box(10, 38, -2, 12, 39, 1, P.bone, 'fur');
        } else if (isShaman) {
          for (const sx of [-9, -6, 6, 9]) {
            h.sculptChain(
              [
                { x: sx, y: 36.5, z: 5.8, rx: 0.9, ry: 0.9, rz: 0.9 },
                { x: sx, y: 27.5, z: 6.8, rx: 0.7, ry: 0.7, rz: 0.7 },
              ],
              P.bone,
              'fur',
            );
          }
        } else if (isChief) {
          h.superEllipsoid(0, 38.2, 9.6, 2.6, 2.4, 1.8, 2.2, P.bone, 'fur');
          for (const s of [-1, 1]) {
            h.superEllipsoid(s * 11.6, 33.0, 0, 2.0, 4.4, 5.0, 2.35, P.brass, 'forged_metal');
          }
        } else if (isLord) {
          for (const s of [-1, 1]) {
            h.superEllipsoid(s * 12.2, 33.0, 0, 2.4, 5.2, 5.8, 2.35, P.ironDark, 'forged_metal');
            h.box(s < 0 ? -14 : 12, 28, -4, s < 0 ? -11 : 14, 30, 4, P.brass, 'forged_metal');
          }
          h.superEllipsoid(0, 34.0, -8.8, 6.2, 4.8, 1.8, 2.4, P.metal, 'forged_metal');
        }
      });

      // 2. Torso: forged-iron/brass cuirass, crimson war-banner, drum, totem rack & pelt mantle (<= 4 mats)
      part('torso', 'pelvis', [0, 41, 0], [-22, 36, -18], [22, 86, 17], 'skin_living', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 41.0,
          waistY: 46.0,
          chestY: 55.0,
          shoulderY: 60.8,
          zPelvis: 0,
          zWaist: 0.4,
          zChest: 1.4,
          zShoulder: 0.8,
          rPelvis: [8.4 * scale, 4.8, 6.0 * scale],
          rWaist: [7.6 * scale, 4.4, 5.4 * scale],
          rChest: [12.4 * scale, 6.8, 7.6 * scale],
          rShoulder: [14.2 * scale, 4.4, 6.4 * scale],
          shadeFn: P.body,
          mat: 'skin_living',
        });
        h.sculptChain(
          [
            { x: -10.5 * scale, y: 61.0, z: -2.0, rx: 4.4, ry: 4.0, rz: 4.8 },
            { x: 0, y: 64.0, z: -4.2, rx: 6.4 * scale, ry: 4.2, rz: 5.4 },
            { x: 10.5 * scale, y: 61.0, z: -2.0, rx: 4.4, ry: 4.0, rz: 4.8 },
          ],
          P.skin,
          'skin_living',
        );
        for (const s of [-1, 1]) {
          h.ellipsoid(s * 14.2 * scale, 59.0, 1.0, 4.8, 4.8, 4.8, P.skin, 'skin_living');
        }

        if (isHeavy) {
          // Heavy riveted forged-iron & brass war-plate cuirass
          h.superEllipsoid(0, 54.5, 1.8, 13.6, 8.2, 9.2, 2.3, P.metal, 'forged_metal');
          h.superEllipsoid(0, 54.0, 10.2, 8.4, 5.8, 1.8, 2.4, P.ironDark, 'forged_metal');
          for (const sx of [-6, 0, 6]) {
            h.box(sx - 1, 50, 11, sx + 1, 52, 12, P.brass, 'forged_metal');
            h.box(sx - 1, 57, 11, sx + 1, 59, 12, P.brass, 'forged_metal');
          }
          h.sculptChain(
            [
              { x: -16.0, y: 62.0, z: 0.0, rx: 4.2, ry: 3.4, rz: 5.8 },
              { x: 0, y: 64.6, z: -3.6, rx: 5.6, ry: 3.6, rz: 6.2 },
              { x: 16.0, y: 62.0, z: 0.0, rx: 4.2, ry: 3.4, rz: 5.8 },
            ],
            P.pelt,
            'fur',
          );
        } else if (isArcher) {
          h.superEllipsoid(0, 53.5, 0.8, 11.4, 7.0, 7.6, 2.3, P.leather, 'fur');
          h.sculptChain(
            [
              { x: -2.5, y: 43, z: -8.6, rx: 2.8, ry: 2.4, rz: 2.4 },
              { x: 7.0, y: 62, z: -11.2, rx: 3.2, ry: 2.6, rz: 2.6 },
            ],
            P.leatherDark,
            'fur',
          );
          for (const [dx, dy] of [[6, 66], [9, 65]]) {
            h.sculptChain(
              [
                { x: dx, y: dy - 4, z: -11, rx: 0.75, ry: 0.75, rz: 0.75 },
                { x: dx + 1.5, y: dy + 4, z: -12.5, rx: 0.75, ry: 0.75, rz: 0.75 },
              ],
              dx === 6 ? P.wood : P.feather,
              'fur',
            );
          }
          if (isHornLookout) {
            h.sculptChain(
              [
                { x: -9.5, y: 58.0, z: 7.2, rx: 1.2, ry: 1.2, rz: 1.2 },
                { x: 0, y: 51.5, z: 10.2, rx: 1.6, ry: 1.6, rz: 1.6 },
                { x: 7.0, y: 49.5, z: 9.0, rx: 2.0, ry: 2.0, rz: 2.0 },
              ],
              P.tusk,
              'fur',
            );
            h.box(6, 48, 8, 9, 51, 11, P.brass, 'forged_metal');
          }
        } else if (isShaman) {
          // Wolf-pelt mantle & towering shaman bone-totem rack (top <= 80 -> 2.11m!)
          h.sculptChain(
            [
              { x: -16.0, y: 61.5, z: -1.5, rx: 4.4, ry: 3.6, rz: 6.2 },
              { x: 0, y: 64.5, z: -3.2, rx: 6.4, ry: 4.2, rz: 6.8 },
              { x: 16.0, y: 61.5, z: -1.5, rx: 4.4, ry: 3.6, rz: 6.2 },
            ],
            P.wolfPelt,
            'fur',
          );
          h.sculptChain(
            [
              { x: 0, y: 50, z: -6.2, rx: 1.8, ry: 1.8, rz: 2.2 },
              { x: 0, y: 62, z: -8.8, rx: 1.5, ry: 1.5, rz: 1.6 },
              { x: 0, y: 78, z: -11.5, rx: 1.3, ry: 1.3, rz: 1.3 },
            ],
            P.wood,
            'fur',
          );
          h.sculptChain(
            [
              { x: -9.5, y: 72, z: -11.2, rx: 1.2, ry: 1.2, rz: 1.2 },
              { x: 9.5, y: 72, z: -11.2, rx: 1.2, ry: 1.2, rz: 1.2 },
            ],
            P.bone,
            'fur',
          );
          h.ellipsoid(0, 74.5, -10.8, 3.0, 3.0, 2.8, P.bone, 'fur');
          h.box(-10, 62, -12, -8, 72, -10, P.feather, 'fabric');
          h.box(8, 62, -12, 10, 72, -10, P.feather, 'fabric');
        } else if (isChief) {
          // Bronze-iron chest cuirass, horned boarhide mantle, slung war-drum & swallowtail pennant
          h.superEllipsoid(0, 54.0, 1.8, 13.0, 7.6, 8.6, 2.3, P.leatherDark, 'fur');
          h.superEllipsoid(0, 54.2, 8.8, 7.8, 5.2, 1.8, 2.35, P.brass, 'forged_metal');
          h.superEllipsoid(0, 54.2, 9.6, 7.0, 2.0, 1.4, 2.35, P.ironDark, 'forged_metal');
          h.sculptChain(
            [
              { x: -16.8, y: 62.5, z: -0.5, rx: 4.6, ry: 3.6, rz: 6.4 },
              { x: 0, y: 65.0, z: -3.2, rx: 6.4, ry: 3.8, rz: 6.8 },
              { x: 16.8, y: 62.5, z: -0.5, rx: 4.6, ry: 3.6, rz: 6.4 },
            ],
            P.pelt,
            'fur',
          );
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 14.5, y: 64.0, z: -0.5, rx: 1.9, ry: 1.9, rz: 1.9 },
                { x: s * 19.5, y: 70.0, z: 0.0, rx: 1.05, ry: 1.1, rz: 1.05 },
              ],
              P.tusk,
              'fur',
            );
          }
          // Slung bronze-rimmed hide war-drum welded solidly onto back (larger on drummer)
          h.ellipsoid(0, 52.0, -7.8, isDrummer ? 7.8 : 6.4, isDrummer ? 7.8 : 6.4, 3.6, P.bone, 'fur');
          h.ellipsoid(0, 52.0, -8.2, isDrummer ? 8.3 : 6.9, isDrummer ? 8.3 : 6.9, 1.5, P.brass, 'forged_metal');
          // Compact crimson swallowtail shoulder war-pennant rooted solidly into pelt mantle (<= 80)
          h.sculptChain(
            [
              { x: -10.5, y: 60, z: -4.5, rx: 1.35, ry: 1.35, rz: 1.35 },
              { x: -12.0, y: 78, z: -9.5, rx: 1.1, ry: 1.1, rz: 1.1 },
            ],
            P.ironDark,
            'forged_metal',
          );
          for (let y = 62; y <= 76; y += 1) {
            const zPole = Math.round(-4.5 + ((y - 60) / 18) * -5.0);
            const hw = y >= 72 ? 3 : y >= 66 ? 5 : 4;
            const c = (y >= 75 || y <= 63) ? P.crimsonDark : P.crimson;
            for (let dx = 0; dx <= hw; dx += 1) {
              if (y <= 64 && dx >= 2 && dx <= 3) continue; // crisp swallowtail notch
              h.point(-12 - dx, y, zPole, c, 'fabric');
            }
          }
        } else if (isLord) {
          // Towering warlord layered iron & brass cuirass, skull medallion, twin billowing crimson war-banners (<= 85 -> 2.236m!)
          h.superEllipsoid(0, 55.0, 2.0, 14.2, 8.6, 9.6, 2.3, P.ironDark, 'forged_metal');
          h.superEllipsoid(0, 54.5, 10.6, 8.8, 6.2, 1.8, 2.4, P.metal, 'forged_metal');
          for (const ry of [50, 55, 60]) {
            h.box(-8, ry, 11, 8, ry + 1, 13, P.brass, 'forged_metal');
          }
          h.ellipsoid(0, 55.0, 12.8, 2.8, 2.6, 1.8, P.bone, 'fur');
          h.sculptChain(
            [
              { x: -17.5, y: 62.5, z: -1.0, rx: 4.8, ry: 3.8, rz: 6.8 },
              { x: 0, y: 65.5, z: -3.2, rx: 7.0, ry: 4.2, rz: 7.2 },
              { x: 17.5, y: 62.5, z: -1.0, rx: 4.8, ry: 3.8, rz: 6.8 },
            ],
            P.pelt,
            'fur',
          );
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 15.0, y: 64.5, z: -1.0, rx: 1.9, ry: 1.9, rz: 1.9 },
                { x: s * 20.5, y: 71.0, z: -1.5, rx: 1.05, ry: 1.1, rz: 1.05 },
              ],
              P.ironLit,
              'forged_metal',
            );
            h.sculptChain(
              [
                { x: s * 9.5, y: 56, z: -6.5, rx: 1.5, ry: 1.5, rz: 1.6 },
                { x: s * 11.5, y: 84, z: -12.0, rx: 1.2, ry: 1.2, rz: 1.2 },
              ],
              P.ironDark,
              'forged_metal',
            );
          }
          // Billowing forked crimson clan war-banner solidly spanning between twin poles
          for (let x = -11; x <= 11; x += 1) {
            const billow = Math.round(Math.sin((x + 11) * 0.38) * 0.8);
            const drop = 44 + Math.abs(x % 3) + (Math.abs(x) <= 2 ? 5 : 0);
            for (let y = drop; y <= 81; y += 1) {
              const zPole = y <= 56 ? -7 : Math.round(-6.5 + ((y - 56) / 28) * -5.5);
              const zW = y < 56 ? -10 + billow : zPole;
              const c = (Math.abs(x) >= 9 || y <= drop + 1) ? P.crimsonDark
                : (Math.abs(x) <= 2 && y >= 64 && y <= 72 && (x === 0 || y === 68)) ? P.chalk
                : P.crimson;
              h.box(x, y, zW - 1, x, y, zW + (y === 81 ? 1 : 0), c, 'fabric');
            }
          }
          h.box(-11, 55, -11, 11, 58, -5, P.crimsonDark, 'fabric');
        }

        if (isRidgedBrow && !isLord && !isChief) {
          const zW = 7.2 * scale + 0.4;
          h.sculptChain(
            [
              { x: -7.6 * scale, y: 58.2, z: zW - 1.2, rx: 0.9, ry: 0.9, rz: 1.2 },
              { x: -3.8 * scale, y: 56.8, z: zW, rx: 0.9, ry: 0.9, rz: 1.2 },
            ],
            P.chalk,
            'skin_living',
          );
          h.sculptChain(
            [
              { x: 7.6 * scale, y: 58.2, z: zW - 1.2, rx: 0.9, ry: 0.9, rz: 1.2 },
              { x: 3.8 * scale, y: 56.8, z: zW, rx: 0.9, ry: 0.9, rz: 1.2 },
            ],
            P.chalk,
            'skin_living',
          );
        }
      });

      // 3. Neck: thick bull-neck (1 mat: skin_living)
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
        const torc = isLord || isChief ? P.brass : isShaman ? P.bone : P.leatherDark;
        h.ellipsoid(0, 63.0, 2.0, 6.2, 1.5, 5.8, torc, 'skin_living');
      });

      // 4. Head: solid prognathous jaw + giant tusks (NO jaw bone!), rank headgear & Style A golden-amber eyes
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, HEAD_HI, 'skin_living', (h) => {
        h.ellipsoid(0, 66.5, 3.4, 5.4, 4.6, 5.2, P.skin, 'skin_living');
        h.superEllipsoid(0, 73.0, 3.5, 8.2, 7.6, 8.0, 2.2, P.skin, 'skin_living');
        h.superEllipsoid(0, 78.8, 2.6, 5.6, 3.6, 5.8, 2.2, P.skin, 'skin_living');

        // Pointed thick orc ears
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 7.8, y: 72.5, z: 2.8, rx: 2.0, ry: 2.2, rz: 2.0 },
              { x: s * 11.6, y: 74.2, z: 0.4, rx: 1.5, ry: 1.5, rz: 1.4 },
              { x: s * 13.6, y: 75.8, z: -1.8, rx: 0.9, ry: 1.0, rz: 0.9 },
            ],
            P.skin,
            'skin_living',
          );
        }

        // Massive prognathous lower jaw welded solid below eye plane (y = 63..69)
        const flare = isBroadTusks ? 1.5 : 0;
        h.superEllipsoid(0, 66.4, 8.2, 6.4 + flare, 3.5, 5.7, 2.35, P.skin, 'skin_living');
        h.superEllipsoid(0, 65.2, 11.4, 4.6 + flare * 0.6, 2.5, 2.8, 2.4, P.belly, 'skin_living');
        h.box(-4, 68, 12, 4, 68, 13, 0x261712, 'skin_living');
        for (const s of [-1, 1]) {
          h.box(s * 2, 68, 13, s * 2, 69, 13, P.bone, 'skin_living');
          if (isBroadTusks || isLord) {
            h.sculptChain(
              [
                { x: s * 4.6, y: 66.2, z: 12.0, rx: 1.5, ry: 1.5, rz: 1.5 },
                { x: s * 7.4, y: 68.8, z: 13.6, rx: 1.25, ry: 1.25, rz: 1.25 },
                { x: s * 8.8, y: 72.4, z: 14.4, rx: 0.9, ry: 1.0, rz: 0.9 },
              ],
              P.tusk,
              'skin_living',
            );
          } else {
            h.sculptChain(
              [
                { x: s * 3.8, y: 66.8, z: 12.4, rx: 1.1, ry: 1.1, rz: 1.1 },
                { x: s * 5.0, y: 70.6, z: 13.5, rx: 0.78, ry: 0.85, rz: 0.78 },
              ],
              P.tusk,
              'skin_living',
            );
          }
        }
        // Broad upturned orc snout
        h.superEllipsoid(0, 70.4, 12.2, 2.6, 1.8, 2.0, 2.3, P.belly, 'skin_living');
        for (const s of [-1, 1]) {
          h.point(s * 1.5, 70, 14, 0x241612, 'skin_living');
        }
        // Heavy brow ridge hugged snugly to cranium
        h.sculptChain(
          [
            { x: -5.8, y: 75.0, z: 8.6, rx: 1.5, ry: 1.3, rz: 1.6 },
            { x: 0, y: 74.8, z: 10.6, rx: 2.0, ry: 1.2, rz: 1.7 },
            { x: 5.8, y: 75.0, z: 8.6, rx: 1.5, ry: 1.3, rz: 1.6 },
          ],
          P.skin,
          'skin_living',
        );

        if (isRidgedBrow) {
          h.sculptChain(
            [
              { x: -6.4, y: 75.8, z: 9.0, rx: 1.8, ry: 1.6, rz: 1.8 },
              { x: 0, y: 75.6, z: 11.4, rx: 2.4, ry: 1.6, rz: 2.0 },
              { x: 6.4, y: 75.8, z: 9.0, rx: 1.8, ry: 1.6, rz: 1.8 },
            ],
            P.scar,
            'skin_living',
          );
          h.sculptChain(
            [
              { x: 0, y: 78.2, z: 10.0, rx: 1.8, ry: 1.6, rz: 2.0 },
              { x: 0, y: 83.2, z: 4.0, rx: 1.8, ry: 1.8, rz: 2.4 },
              { x: 0, y: 82.0, z: -2.0, rx: 1.6, ry: 1.6, rz: 2.0 },
            ],
            P.bone,
            'skin_living',
          );
        }

        // Distinct Rank & Specialty 3D Headgear (<= 1 extra mat beyond skin/eye/eyelid!)
        if (isHeavy) {
          // Riveted iron kettle-helm with brass crest
          h.superEllipsoid(0, 78.6, 3.0, 9.0, 4.6, 9.0, 2.25, P.metal, 'forged_metal');
          h.superEllipsoid(0, 76.5, 3.4, 9.8, 1.3, 9.8, 2.35, P.ironDark, 'forged_metal');
          h.sculptChain(
            [
              { x: 0, y: 82.0, z: -3.0, rx: 1.2, ry: 1.2, rz: 1.2 },
              { x: 0, y: 83.2, z: 6.5, rx: 1.1, ry: 1.1, rz: 1.1 },
            ],
            P.brass,
            'forged_metal',
          );
        } else if (isArcher) {
          // Stitched scout leather cap & swept visor
          h.superEllipsoid(0, 78.4, 2.6, 8.6, 4.2, 8.8, 2.2, P.leather, 'fur');
          h.sculptChain(
            [
              { x: -6.5, y: 76.5, z: 8.8, rx: 1.6, ry: 1.2, rz: 1.6 },
              { x: 0, y: 77.2, z: 12.2, rx: 2.2, ry: 1.2, rz: 2.0 },
              { x: 6.5, y: 76.5, z: 8.8, rx: 1.6, ry: 1.2, rz: 1.6 },
            ],
            P.leatherDark,
            'fur',
          );
        } else if (isShaman) {
          // Wolf-pelt cowl hood + bone trophy horns & feather plume (welded for LOD1!)
          h.superEllipsoid(0, 78.4, 2.2, 9.2, 4.8, 9.2, 2.2, P.wolfPelt, 'fur');
          h.superEllipsoid(0, 73.0, -3.5, 8.6, 5.6, 4.8, 2.3, P.wolfPelt, 'fur');
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 5.2, y: 78.0, z: 4.0, rx: 2.0, ry: 2.0, rz: 2.0 },
                { x: s * 9.8, y: 81.2, z: 2.6, rx: 1.5, ry: 1.5, rz: 1.5 },
                { x: s * 11.4, y: 83.6, z: 4.2, rx: 1.25, ry: 1.25, rz: 1.25 },
              ],
              P.tusk,
              'fur',
            );
          }
          h.sculptChain(
            [
              { x: 0, y: 79.0, z: 0.0, rx: 1.65, ry: 1.65, rz: 1.65 },
              { x: 0, y: 83.6, z: -4.8, rx: 1.3, ry: 1.35, rz: 1.3 },
            ],
            P.feather,
            'fur',
          );
        } else if (isChief) {
          // Bronze-iron war-leader brow circlet & swept top-braid (exact ~2.184m!)
          h.superEllipsoid(0, 77.4, 3.6, 8.6, 1.8, 8.6, 2.35, P.brass, 'forged_metal');
          h.box(-3, 76, 11, 3, 79, 13, P.ironDark, 'forged_metal');
          h.sculptChain(
            [
              { x: 0, y: 80.6, z: 3.0, rx: 2.6, ry: 2.2, rz: 2.8 },
              { x: 0, y: 83.0, z: -1.0, rx: 2.2, ry: 2.2, rz: 2.2 },
              { x: 0, y: 79.0, z: -6.5, rx: 1.8, ry: 2.2, rz: 1.8 },
            ],
            P.braid,
            'skin_living',
          );
          h.ellipsoid(0, 81.8, 1.5, 2.5, 1.0, 2.5, P.brass, 'forged_metal');
        } else if (isLord) {
          // Warlord horned iron-and-brass crown & topknot (welded for LOD1!)
          h.superEllipsoid(0, 77.6, 3.6, 9.0, 2.2, 8.8, 2.35, P.ironDark, 'forged_metal');
          h.superEllipsoid(0, 79.2, 3.6, 8.4, 1.4, 8.2, 2.35, P.brass, 'forged_metal');
          h.sculptChain(
            [
              { x: 0, y: 78.2, z: 9.8, rx: 1.5, ry: 1.5, rz: 1.5 },
              { x: 0, y: 83.6, z: 11.4, rx: 1.2, ry: 1.2, rz: 1.2 },
            ],
            P.ironDark,
            'forged_metal',
          );
          for (const s of [-1, 1]) {
            h.sculptChain(
              [
                { x: s * 5.8, y: 78.2, z: 4.0, rx: 1.9, ry: 1.9, rz: 1.9 },
                { x: s * 10.4, y: 81.4, z: 6.0, rx: 1.45, ry: 1.45, rz: 1.45 },
                { x: s * 11.8, y: 84.2, z: 7.8, rx: 1.2, ry: 1.2, rz: 1.2 },
              ],
              P.tusk,
              'skin_living',
            );
          }
          h.sculptChain(
            [
              { x: 0, y: 80.2, z: 2.5, rx: 2.9, ry: 2.5, rz: 2.9 },
              { x: 0, y: 84.0, z: -1.5, rx: 2.3, ry: 2.2, rz: 2.3 },
              { x: 0, y: 78.5, z: -6.8, rx: 1.9, ry: 2.0, rz: 1.9 },
            ],
            P.braid,
            'skin_living',
          );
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

      // 5-12. Paired arms, legs & boots (strictly <= 23 draws worst-case!)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';

        part(
          `arm_${side}_upper`,
          'torso',
          [s * 14.2, 59, 1],
          [s < 0 ? -26 : 8, 41, -8],
          [s < 0 ? -8 : 26, 68, 10],
          'skin_living',
          (h) => {
            const armS = isArcher ? 0.92 : 1.0;
            h.sculptChain(
              [
                { x: s * 14.2, y: 59.0, z: 1.0, rx: 4.8 * armS, ry: 4.8 * armS, rz: 4.8 * armS, p: 2.1 },
                { x: s * 16.0, y: 52.0, z: 1.5, rx: 4.2 * armS, ry: 4.3 * armS, rz: 4.2 * armS, p: 2.1 },
                { x: s * 16.8, y: 46.0, z: 2.0, rx: 4.1 * armS, ry: 4.1 * armS, rz: 4.1 * armS, p: 2.1 },
              ],
              P.skin,
              'skin_living',
            );
            if (isHeavy) {
              h.superEllipsoid(s * 16.8, 60.0, 1.0, 6.2, 4.8, 6.6, 2.3, P.metal, 'forged_metal');
              h.sculptChain(
                [
                  { x: s * 18.0, y: 61.5, z: 1.0, rx: 1.2, ry: 1.2, rz: 1.2 },
                  { x: s * 22.0, y: 66.0, z: 1.0, rx: 0.7, ry: 0.75, rz: 0.7 },
                ],
                P.ironLit,
                'forged_metal',
              );
            } else if (isLord) {
              h.superEllipsoid(s * 17.0, 60.5, 1.0, 6.6, 5.2, 7.0, 2.3, P.ironDark, 'forged_metal');
              h.superEllipsoid(s * 17.8, 56.5, 1.0, 5.8, 1.8, 6.0, 2.35, P.brass, 'forged_metal');
              h.sculptChain(
                [
                  { x: s * 18.5, y: 62.5, z: 1.0, rx: 1.3, ry: 1.3, rz: 1.3 },
                  { x: s * 23.0, y: 67.2, z: 1.0, rx: 0.75, ry: 0.75, rz: 0.75 },
                ],
                P.brass,
                'forged_metal',
              );
            } else if (isChief) {
              h.superEllipsoid(s * 16.6, 60.0, 1.0, 6.0, 4.6, 6.2, 2.3, P.pelt, 'fur');
              h.superEllipsoid(s * 17.2, 58.2, 1.0, 5.2, 2.2, 5.4, 2.35, P.brass, 'forged_metal');
            } else if (isShaman) {
              h.ellipsoid(s * 16.2, 53.0, 1.5, 4.8, 1.8, 4.8, P.bone, 'fur');
            } else {
              h.ellipsoid(s * 16.2, 53.0, 1.5, 4.4, 1.8, 4.4, P.leatherDark, 'fur');
            }
          },
        );

        part(
          `arm_${side}_lower`,
          `arm_${side}_upper`,
          [s * 16.8, 46, 2],
          [s < 0 ? -26 : 10, 27, -5],
          [s < 0 ? -10 : 26, 51, 11],
          'skin_living',
          (h) => {
            h.sculptChain(
              [
                { x: s * 16.8, y: 46.0, z: 2.0, rx: 4.1, ry: 4.1, rz: 4.1, p: 2.1 },
                { x: s * 17.4, y: 38.5, z: 3.8, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.1 },
                { x: s * 17.6, y: 32.5, z: 5.5, rx: 3.7, ry: 3.3, rz: 3.6, p: 2.1 },
              ],
              P.skin,
              'skin_living',
            );
            const bracerCol = isHeavy || isLord ? P.metal : isChief ? P.brass : P.leatherDark;
            h.superEllipsoid(s * 17.4, 38.5, 3.8, 4.3, 3.8, 4.3, 2.35, bracerCol, 'skin_living');
            h.superEllipsoid(s * 17.6, 31.2, 6.4, 3.6, 2.9, 3.6, 2.35, P.skin, 'skin_living');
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
                if (y <= 16 && y >= 6 && (isShaman)) return { color: P.wolfPelt(x, y, z), mat: 'skin_living' };
                if (y <= 16 && y >= 6 && !(isHeavy || isLord)) return { color: P.leatherWarm(x, y, z), mat: 'skin_living' };
                return P.skin(x, y, z, nx, ny, nz);
              },
              'skin_living',
            );
            if (isHeavy || isLord) {
              // Armored greaves on heavy/lord (real forged_metal PBR!)
              h.superEllipsoid(s * 7.6, 12.0, 0.8, 4.3, 5.2, 4.3, 2.35, P.metal, 'forged_metal');
            }
          },
        );

        // Grounded war-boots / iron-shod sabatons strictly flush at y = 0..2 (1 mat each!)
        const bootMat = isHeavy || isLord ? 'forged_metal' : 'fur';
        part(
          `foot_${side}`,
          `leg_${side}`,
          [s * 7.5, 5, -0.6],
          [s < 0 ? -15 : 1, 0, -7],
          [s < 0 ? -1 : 15, 10, 11],
          bootMat,
          (h) => {
            h.sculptGroundedFoot({
              xHip: s * 7.5,
              ankleY: 5.0,
              zAnkle: -0.6,
              zFoot: 2.4,
              footH: 2,
              footRx: 4.3,
              footRz: 5.4,
              style: 'boot',
              footShade: (x, y, z, _nx, ny) => {
                if (isHeavy || isLord) {
                  return z >= 6.5 ? P.brass(x, y, z) : P.metal(x, y, z, 0, ny);
                }
                if (z >= 6.5 && isChief) return P.ironLit(x, y, z);
                return P.leather(x, y, z, 0, ny);
              },
              soleShade: () => (isHeavy || isLord ? P.ironDark(0, 0, 0) : P.leatherDark(0, 0, 0)),
              footMat: bootMat,
            });
            h.box(s * 7 - 4, 3, 2, s * 7 + 4, 4, 4, isHeavy || isLord ? P.brass : P.pelt, bootMat);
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
  name: '兽人战帮精锐与酋长',
  nameEn: 'Orc Warband Specialist and Warlord',
  lore: '兽人战帮的精锐职阶与统领阶层，涵盖铁甲重卫、斥候弓手、骨饰萨满以及双角战酋与铁冠战帮大领主，肩背兽皮铁甲并统率丘陵高原营寨。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'medium',
  speciesId: 'orc',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: ORC_MOTION_FIT,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  colliders: COLLIDERS,
  combatStats: Object.freeze({
    level: 7,
    maxHp: 92,
    ac: 16,
    speed: 9.0,
    abilities: Object.freeze({ STR: 18, DEX: 13, CON: 18, INT: 10, WIS: 12, CHA: 13 }),
    actions: Object.freeze(['attack_charge', 'roar', 'attack_stomp']),
    xpReward: 420,
  }),
  bodyProfile: Object.freeze({
    raceId: ASSET_ID,
    stature: 2.18,
    shoulderWidth: 0.78,
    chestDepth: 0.46,
    waistWidth: 0.52,
    hipWidth: 0.56,
    armLength: 0.806,
    legLength: 0.858,
    headScale: 1.14,
    footPlaneY: 0,
  }),
  intelligenceTier,
  emergentActions,
  tags: Object.freeze([
    'creature',
    'fauna',
    'orc',
    'camp',
    'biped',
    'elite',
    'specialist',
    'chief',
    'lord',
  ]),
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
