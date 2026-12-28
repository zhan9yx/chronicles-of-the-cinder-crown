/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_werewolf_base.js
 * Wave CR-04 P2 Rebuild using `hostileBipedRigKit.js` (`0.024m/v`).
 *
 * Asset: `cfam_werewolf_base` (狼人巡林猎手 / Werewolf Woodland Stalker)
 * Towering hunched lupine-humanoid woodland stalker (~1.88m tall):
 * - Plush grey-brown layered shoulder ruff/mane (expanded on `heavy_mane`, frost-silver
 *   on `frost_pelt` alpha), forward-leaning broad chest with tattered leather hunter strap
 *   and battle scars on `alpha`, waist rope-belt & shredded hide loin wraps.
 * - Elongated fanged wolf muzzle, wet black nose, tall pointed alert wolf ears sculpted
 *   solid into `head` (no separate `jaw` bone), and amber vertical-slit Style A eyes
 *   (`eye_cornea` ID 30 + `eyelid_skin` ID 31) with zero socket drift.
 * - Broad clawed forearms with hunter rope wraps (forged shackles on alpha frost-pelt),
 *   2-segment bushy wolf tail (`tail_0`, `tail_1`), and digitigrade clawed wolf hind legs
 *   grounded flush at `y = 0..2`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildHostileBipedEntry,
  buildHostileBipedRig,
  computeForwardEyeSockets,
  createHostileExpressionSpec,
  evenLo,
  makeSegmentedShader,
  makeTone,
} from '../../shared/hostileBipedRigKit.js';

export const ASSET_ID = 'cfam_werewolf_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'fur',
  'timber',
  'forged_metal',
  'ashlar',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['common', 'alpha']);
const FORMS = Object.freeze(['base', 'heavy_mane']);
const COATS = Object.freeze([null, 'frost_pelt']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'werewolf',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'werewolf',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'werewolf', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'werewolf', rank: 'common', specialty: null, form: 'heavy_mane', regional: null }),
    Object.freeze({ familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'base', regional: 'frost_pelt' }),
    Object.freeze({ familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'heavy_mane', regional: 'frost_pelt' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'werewolf',
  speciesId: 'werewolf',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 4,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'werewolf', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hunched grey-brown werewolf stalker with plush shoulder mane, snarling lupine muzzle and tall pointed ears, long curved claws, digitigrade wolf hind paws, bushy tail, and tattered hunter hide belt.',
    }),
    Object.freeze({
      key: 'common_heavy_mane_plain',
      look: Object.freeze({ familyId: 'werewolf', rank: 'common', specialty: null, form: 'heavy_mane', regional: null }),
      structuralSummary: 'Thicker cascading silver-grey ruff mane framing the hunched lupine neck and broad shoulders.',
    }),
    Object.freeze({
      key: 'alpha_base_frost_pelt',
      look: Object.freeze({ familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'base', regional: 'frost_pelt' }),
      structuralSummary: 'Snow-pass frost-silver pelt alpha stalker with heavier iron-buckled hunter straps and battle-scarred chest.',
    }),
    Object.freeze({
      key: 'alpha_heavy_mane_frost_pelt',
      look: Object.freeze({ familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'heavy_mane', regional: 'frost_pelt' }),
      structuralSummary: 'Full alpha frost-pelt lycanthrope with dense silver-frosted mane ruff, prominent fangs, and tattered hunting leather.',
    }),
  ]),
});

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
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'wolf_canid',
  archetype: 'heavy_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.9,
  nightGlow: 0.52,
  moodTint: 'lunar_gold',
});
export const eyeProfile = EYE_PROFILE;

export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'prowl', 'flee_panic']);

const EYE_IRIS_HEX = 0xfbbf24;
const EYE_PUPIL_HEX = 0x161210;
const EYE_GLINT_HEX = 0xfff8e2;
const EYE_LID_HEX = 0x453d35;
const EYE_BROW_HEX = 0x352e29;

const HEAD_PIVOT = [0, 64, 5];
const HEAD_LO = [-10, 58, -4];
const EYE_X_START = 2;
const EYE_Y_EVEN = 66;
// Odd relative to evenLo(HEAD_LO[2]) (-4) so [10, 11] pool cleanly at front brow plane!
const EYE_Z_CORNEA = 11;
const _HEAD_LO_Z = evenLo(HEAD_LO[2]);
void _HEAD_LO_Z;

export const EYE_SOCKETS = computeForwardEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VS,
  xStartAbs: EYE_X_START,
  yEven: EYE_Y_EVEN,
  zCornea: EYE_Z_CORNEA,
  widthX: 3,
  heightY: 2,
  eyeStyle: 'cornea',
  irisHex: EYE_IRIS_HEX,
  eyelidHex: EYE_LID_HEX,
  pupilShape: 'VerticalSlit',
  nocturnal: true,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createHostileExpressionSpec({
  vs: VS,
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#2a2522',
  lashHex: '#1b1715',
  lipHex: '#3b2c22',
  backingHex: '#1f1612',
  eyeGlow01: 0.62,
  eyeGlowHex: '#fbbf24',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  speciesId: 'humanoid_standard',
  bendSign: 1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'prowl',
  strideHz: 1.56,
  sway: 0.062,
  lateral: 0.028,
  counter: 0.098,
  crestLag: 0.26,
  tailLag: 0.42,
  breathHz: 0.54,
  breath: 0,
  curiosity: 0.24,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.38,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -6 * VS, 2.0 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -6 * VS, 2.0 * VS]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0.04, -14 * VS, 5 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([-0.04, -14 * VS, 5 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'back_high', bone: 'torso', at: Object.freeze([0, 18 * VS, -8 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 10 * VS, -6 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, 0, -4 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'snout', bone: 'head', at: Object.freeze([0, 0, 12 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'head_top', bone: 'head', at: Object.freeze([0, 12 * VS, 0]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
  ]),
});
export const motionFit = MOTION_FIT;

export const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.024, -0.360, 0.120]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.024, -0.360, 0.120]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.432, -0.192]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.240, 0.024]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.456, y: 0, z: -0.648 }),
  max: Object.freeze({ x: 0.456, y: 1.920, z: 0.504 }),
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

const TONES = Object.freeze({
  peltLit: makeTone('fur', 0x766a5e, 0.02),
  peltMain: makeTone('fur', 0x5b5147, 0.022),
  peltShade: makeTone('fur', 0x352e29, 0.02),
  peltDark: makeTone('fur', 0x26211d, 0.018),
  maneLit: makeTone('fur', 0x998e80, 0.022),
  maneMain: makeTone('fur', 0x7c7165, 0.022),
  maneShade: makeTone('fur', 0x4d453d, 0.02),
  bellyLit: makeTone('fur', 0xb3a89a, 0.018),
  bellyMain: makeTone('fur', 0x958a7c, 0.018),
  frostLit: makeTone('fur', 0xc8d2db, 0.02),
  frostMain: makeTone('fur', 0x929da8, 0.02),
  frostShade: makeTone('fur', 0x535d68, 0.02),
  frostBelly: makeTone('fur', 0xdbe3ea, 0.016),
  earInner: makeTone('fur', 0x6b5650, 0.018),
  noseBlack: makeTone('fur', 0x191716, 0.01),
  mawDark: makeTone('fur', 0x481a1f, 0.012),
  scarPink: makeTone('fur', 0x9b5450, 0.015),
  leatherLit: makeTone('timber', 0x68452c, 0.02),
  leatherMain: makeTone('timber', 0x4a301f, 0.02),
  leatherDark: makeTone('timber', 0x2f1d13, 0.018),
  ropeLit: makeTone('timber', 0xb99f72, 0.018),
  ropeShade: makeTone('timber', 0x8d744d, 0.018),
  ironLit: makeTone('metal', 0x9aa4b0, 0.016),
  ironMain: makeTone('metal', 0x646d78, 0.018),
  ironDark: makeTone('metal', 0x3b4149, 0.016),
  fangIvory: makeTone('plaster', 0xf2ebd9, 0.012),
  clawDark: makeTone('ashlar', 0x2a2523, 0.015),
  clawTip: makeTone('ashlar', 0x524943, 0.015),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'werewolf',
    rank: rawLook.rank === 'alpha' ? 'alpha' : 'common',
    specialty: null,
    form: rawLook.form === 'heavy_mane' ? 'heavy_mane' : 'base',
    regional: rawLook.regional === 'frost_pelt' ? 'frost_pelt' : null,
  };
}

function buildWerewolfBaseRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isAlpha = look.rank === 'alpha';
  const isHeavyMane = look.form === 'heavy_mane';
  const isFrostPelt = look.regional === 'frost_pelt';
  const isFullAlpha = isAlpha && isHeavyMane && isFrostPelt;

  const peltShade = makeSegmentedShader({
    lit: isFrostPelt ? TONES.frostLit : TONES.peltLit,
    main: isFrostPelt ? TONES.frostMain : TONES.peltMain,
    shade: isFrostPelt ? TONES.frostShade : TONES.peltShade,
    accent: isFrostPelt ? TONES.frostBelly : TONES.peltDark,
    litThreshold: 0.36,
    shadeThreshold: -0.26,
    mat: 'fur',
  });

  const maneShade = makeSegmentedShader({
    lit: isFrostPelt ? TONES.frostBelly : TONES.maneLit,
    main: isFrostPelt ? TONES.frostLit : TONES.maneMain,
    shade: isFrostPelt ? TONES.frostShade : TONES.maneShade,
    litThreshold: 0.30,
    shadeThreshold: -0.28,
    mat: 'fur',
  });

  const bellyShade = (x, y, z) => ({
    color: isFrostPelt ? TONES.frostBelly(x, y, z) : (y > 46 ? TONES.bellyLit(x, y, z) : TONES.bellyMain(x, y, z)),
    mat: 'fur',
  });

  const darkFur = (x, y, z) => ({
    color: isFrostPelt ? TONES.frostShade(x, y, z) : TONES.peltDark(x, y, z),
    mat: 'fur',
  });

  const leatherShade = makeSegmentedShader({
    lit: TONES.leatherLit,
    main: TONES.leatherMain,
    shade: TONES.leatherDark,
    mat: 'timber',
  });

  const ropeShade = (x, y, z) => ({
    color: (Math.abs(x) + y) % 2 === 0 ? TONES.ropeLit(x, y, z) : TONES.ropeShade(x, y, z),
    mat: 'timber',
  });

  const ironShade = makeSegmentedShader({
    lit: TONES.ironLit,
    main: TONES.ironMain,
    shade: TONES.ironDark,
    mat: 'forged_metal',
  });

  const clawShade = (x, y, z) => ({
    color: z >= 6 ? TONES.clawTip(x, y, z) : TONES.clawDark(x, y, z),
    mat: 'ashlar',
  });

  const handle = buildHostileBipedRig({
    id,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    socketSpecs: SOCKET_SPECS,
    extraAnimate(rigHandle, t, clip) {
      const head = rigHandle.joints.head;
      const neck = rigHandle.joints.neck;
      const torso = rigHandle.joints.torso;
      const tail0 = rigHandle.joints.tail_0;
      const tail1 = rigHandle.joints.tail_1;
      const tailFreq = (clip === 'run' || clip === 'attack_charge') ? 6.4 : 2.5;
      if (tail0) tail0.rotation.y += 0.16 * Math.sin(t * tailFreq);
      if (tail1) tail1.rotation.y += 0.22 * Math.sin(t * tailFreq - 0.7);
      if (clip === 'prowl') {
        if (torso) torso.rotation.x += 0.20;
        if (neck) neck.rotation.x += 0.14;
      } else if (clip === 'roar' || clip === 'special') {
        const howl = 0.5 + 0.5 * Math.sin(t * 3.6);
        if (neck) neck.rotation.x -= 0.22 * howl;
        if (head) head.rotation.x -= 0.26 * howl;
      }
    },
    sculpt(part) {
      // 1. PELVIS ([0, 34, 0]) - Muscular lupine hips, hunter rope-belt, iron buckle & tattered loin wraps
      part('pelvis', 'root', [0, 34, 0], [-12, 24, -9], [12, 42, 10], 'fur', (h) => {
        h.superEllipsoid(0, 34.5, 0, 8.2, 6.2, 6.4, 2.25, peltShade, 'fur');
        // Hunter leather belt & frayed hemp rope waist wrap
        h.superEllipsoid(0, 37.5, 0.2, 8.8, 2.2, 7.0, 2.35, (x, y, z) => (
          y === 38 ? ropeShade(x, y, z) : leatherShade(x, y, z)
        ), 'timber');
        // Forged iron hunter buckle at front center
        h.box(-2, 36, 6, 2, 39, 8, ironShade, 'forged_metal');
        // Tattered irregular hunter hide loin strips (front & back, above knees)
        for (const [lx, drop] of [[-5, 29], [-2, 26], [1, 28], [4, 27]]) {
          h.box(lx, drop, 5, lx + 1, 36, 7, leatherShade, 'timber');
          h.box(lx, drop + 1, -7, lx + 1, 36, -5, leatherShade, 'timber');
        }
        if (isAlpha) {
          // Alpha forged hip belt studs
          h.box(-9, 36, -2, -7, 39, 2, ironShade, 'forged_metal');
          h.box(7, 36, -2, 9, 39, 2, ironShade, 'forged_metal');
        }
      });

      // 2. BUSHY 2-SEGMENT WOLF TAIL (tail_0 -> tail_1)
      part('tail_0', 'pelvis', [0, 34, -5], [-6, 28, -16], [6, 40, -3], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 34.5, z: -4.0, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.1 },
            { x: 0, y: 33.2, z: -9.5, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.1 },
            { x: 0, y: 32.0, z: -14.0, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.35 ? bellyShade(x, y, z) : peltShade(x, y, z, nx, ny, nz)),
          'fur',
        );
      });

      part('tail_1', 'tail_0', [0, 32, -13], [-6, 24, -27], [6, 38, -11], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 32.0, z: -12.0, rx: 3.8, ry: 3.6, rz: 3.6, p: 2.1 },
            { x: 0, y: 30.2, z: -19.0, rx: 3.5, ry: 3.5, rz: 3.6, p: 2.1 },
            { x: 0, y: 29.0, z: -24.5, rx: 2.0, ry: 2.0, rz: 2.4, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz) => (z <= -21 ? bellyShade(x, y, z) : (ny > 0.25 ? darkFur(x, y, z) : peltShade(x, y, z, nx, ny, nz))),
          'fur',
        );
      });

      // 3. TORSO ([0, 40, 0]) - Forward-leaning lupine chest & plush layered shoulder ruff/mane
      part('torso', 'pelvis', [0, 40, 0], [-16, 36, -12], [16, 65, 13], 'fur', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 39.0,
          waistY: 44.5,
          chestY: 53.5,
          shoulderY: 58.0,
          zPelvis: 0.0,
          zWaist: 0.5,
          zChest: 2.2,
          zShoulder: 2.5,
          rPelvis: [7.6, 4.4, 5.8],
          rWaist: [6.8, 4.0, 5.2],
          rChest: [10.4, 6.4, 7.6],
          rShoulder: [11.6, 4.6, 6.6],
          shadeFn: (x, y, z, nx, ny, nz) => {
            if (isAlpha && z >= 6 && y >= 48 && y <= 58) {
              const diag = Math.abs((y - 53) - (x - 2) * 0.9);
              if (diag <= 0.95 && x >= -1 && x <= 7) return { color: TONES.scarPink(x, y, z), mat: 'fur' };
              if (isFullAlpha) {
                const diag2 = Math.abs((y - 54) + (x + 2) * 0.8);
                if (diag2 <= 0.9 && x <= -1 && x >= -7) return { color: TONES.scarPink(x, y, z), mat: 'fur' };
              }
            }
            if (z >= 5.5 && Math.abs(x) <= 5.2 && y >= 42 && y <= 57) return bellyShade(x, y, z);
            if (z <= -4.5 && Math.abs(x) <= 3.0) return darkFur(x, y, z);
            return peltShade(x, y, z, nx, ny, nz);
          },
          mat: 'fur',
        });

        // Plush layered grey-brown / frost-silver shoulder ruff & neck mane
        const maneW = isHeavyMane ? 14.2 : 12.0;
        const maneR = isHeavyMane ? 4.8 : 3.8;
        h.sculptChain(
          [
            { x: -maneW, y: 55.5, z: 0.5, rx: maneR, ry: maneR, rz: maneR, p: 2.1 },
            { x: -maneW * 0.55, y: 60.0 + (isHeavyMane ? 1.2 : 0), z: -1.5, rx: maneR + 0.8, ry: maneR + 0.6, rz: maneR + 0.4, p: 2.1 },
            { x: 0, y: 61.5 + (isHeavyMane ? 1.5 : 0), z: -2.4, rx: maneR + 1.4, ry: maneR + 0.8, rz: maneR + 0.8, p: 2.1 },
            { x: maneW * 0.55, y: 60.0 + (isHeavyMane ? 1.2 : 0), z: -1.5, rx: maneR + 0.8, ry: maneR + 0.6, rz: maneR + 0.4, p: 2.1 },
            { x: maneW, y: 55.5, z: 0.5, rx: maneR, ry: maneR, rz: maneR, p: 2.1 },
          ],
          maneShade,
          'fur',
        );
        // Layered jagged dorsal hackles down upper spine (dark core + fur tips, no boxy hump)
        for (const [hx, hy, hz, rx, ry] of [
          [0, 59.5, -4.6, isHeavyMane ? 4.6 : 3.6, 2.8],
          [-4, 57.5, -5.0, 2.6, 3.0],
          [4, 57.5, -5.0, 2.6, 3.0],
          [0, 53.5, -5.8, isHeavyMane ? 3.4 : 2.6, 3.0],
          [0, 47.5, -5.2, 2.4, 2.8],
        ]) {
          h.ellipsoid(hx, hy, hz, rx, ry, 2.4, (x, y, z, nx, ny, nz) => (
            Math.abs(x) <= 1.2 && y <= 55 ? darkFur(x, y, z) : maneShade(x, y, z, nx, ny, nz)
          ), 'fur');
        }
        // Tattered hunter leather cross-chest strap
        h.sculptChain(
          [
            { x: -8.0, y: 58.0, z: 5.5, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.2 },
            { x: -1.5, y: 50.5, z: 9.2, rx: 1.5, ry: 1.5, rz: 1.6, p: 2.2 },
            { x: 6.0, y: 42.5, z: 7.4, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.2 },
          ],
          leatherShade,
          'timber',
        );
      });

      // 4. NECK ([0, 58, 2]) - Forward-thrusting lupine neck wrapped in ruff
      part('neck', 'torso', [0, 58, 2], [-9, 53, -4], [9, 66, 10], 'fur', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 56.0, z: 1.5, rx: 5.6, ry: 4.5, rz: 5.4, p: 2.2 },
            { x: 0, y: 60.5, z: 3.2, rx: 5.0, ry: 4.2, rz: 4.8, p: 2.2 },
            { x: 0, y: 64.5, z: 4.8, rx: 4.6, ry: 3.8, rz: 4.6, p: 2.2 },
          ],
          peltShade,
          'fur',
        );
        h.ellipsoid(0, 60.0, -0.8, isHeavyMane ? 6.6 : 5.4, 4.2, 3.6, maneShade, 'fur');
      });

      // 5. HEAD ([0, 64, 5]) - Solid lupine skull, fanged muzzle, tall pointed ears & Style A eyes
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, [10, 80, 20], 'fur', (h) => {
        // Cranium overlapping deeply down onto neck pivot
        h.sculptChain(
          [
            { x: 0, y: 61.5, z: 3.5, rx: 4.8, ry: 4.4, rz: 4.8, p: 2.2 },
            { x: 0, y: 65.8, z: 4.6, rx: 6.2, ry: 5.4, rz: 5.8, p: 2.25 },
            { x: 0, y: 67.2, z: 7.4, rx: 5.6, ry: 4.6, rz: 4.0, p: 2.25 },
          ],
          peltShade,
          'fur',
        );

        // Shaggy cheek ruff flares
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 4.8, y: 64.0, z: 4.5, rx: 2.6, ry: 2.5, rz: 2.8, p: 2.1 },
              { x: s * (isHeavyMane ? 8.4 : 7.2), y: 63.2, z: 2.5, rx: 2.0, ry: 2.2, rz: 2.0, p: 2.05 },
            ],
            maneShade,
            'fur',
          );
        }

        // Elongated snarling lupine muzzle sculpted solid into head (NO separate jaw bone!)
        h.sculptChain(
          [
            { x: 0, y: 63.0, z: 9.2, rx: 4.3, ry: 3.3, rz: 3.6, p: 2.25 },
            { x: 0, y: 62.5, z: 13.4, rx: 3.4, ry: 2.7, rz: 3.4, p: 2.25 },
            { x: 0, y: 62.2, z: 16.8, rx: 2.5, ry: 2.1, rz: 2.6, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (y <= 61 ? bellyShade(x, y, z) : peltShade(x, y, z, nx, ny, nz)),
          'fur',
        );
        // Dark wet canine nose pad
        h.box(-1, 62, 17, 1, 64, 19, TONES.noseBlack, 'fur');
        // Dark snarling lip/mouth recess line + prominent solid ivory wolf fangs
        h.box(-3, 60, 12, 3, 61, 16, TONES.mawDark, 'fur');
        const fangDrop = isFullAlpha ? 58 : 59;
        for (const s of [-1, 1]) {
          h.box(s * 2, fangDrop, 15, s * 2, 61, 16, TONES.fangIvory, 'ashlar');
          h.box(s * 2, 60, 12, s * 2, 61, 13, TONES.fangIvory, 'ashlar');
        }

        // Tall pointed wolf ears sculpted solid into upper cranium (reaching y = 79 -> ~1.896m!)
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.8, y: 69.0, z: 3.5, rx: 2.1, ry: 2.2, rz: 2.0, p: 2.15 },
              { x: s * 5.2, y: 74.0, z: 2.8, rx: 1.6, ry: 2.0, rz: 1.6, p: 2.1 },
              { x: s * 6.0, y: 78.2, z: 2.2, rx: 1.1, ry: 1.4, rz: 1.2, p: 2.0 },
            ],
            (x, y, z) => ({
              color: z >= 3.5 && y <= 75 && Math.abs(x) <= 5.5 ? TONES.earInner(x, y, z) : darkFur(x, y, z).color,
              mat: 'fur',
            }),
            'fur',
          );
        }

        // Style A recessed amber vertical-slit eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
        h.placeForwardEyePair({
          xStartAbs: EYE_X_START,
          yEven: EYE_Y_EVEN,
          zCornea: EYE_Z_CORNEA,
          widthX: 3,
          heightY: 2,
          depthZ: 2,
          eyeStyle: 'cornea',
          irisHex: EYE_IRIS_HEX,
          pupilHex: EYE_PUPIL_HEX,
          glintHex: EYE_GLINT_HEX,
          lidHex: EYE_LID_HEX,
          browHex: EYE_BROW_HEX,
          verticalSlit: true,
        });
        // Blend brow/temple cheeks cleanly into skull behind zCornea + 1 (eliminates goggle rim)
        for (const s of [-1, 1]) {
          h.box(s * 5, EYE_Y_EVEN - 1, EYE_Z_CORNEA - 3, s * 5, EYE_Y_EVEN + 2, EYE_Z_CORNEA - 1, peltShade, 'fur');
        }
        h.box(-1, EYE_Y_EVEN, EYE_Z_CORNEA - 2, 1, EYE_Y_EVEN + 2, EYE_Z_CORNEA, peltShade, 'fur');
      });

      // 6. BROAD CLAWED PREDATOR ARMS (arm_{L,R}_upper -> arm_{L,R}_lower)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const shX = s * 11;
        const elX = s * 13;

        part(`arm_${side}_upper`, 'torso', [shX, 55, 2], [s < 0 ? -18 : 6, 40, -5], [s < 0 ? -6 : 18, 62, 8], 'fur', (h) => {
          h.sculptChain(
            [
              { x: shX - s * 2.5, y: 56.0, z: 2.0, rx: 4.2, ry: 4.0, rz: 4.2, p: 2.2 },
              { x: shX + s * 1.2, y: 50.0, z: 2.0, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.2 },
              { x: elX, y: 42.5, z: 2.5, rx: 3.4, ry: 3.4, rz: 3.4, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (y >= 54 ? maneShade(x, y, z, nx, ny, nz) : peltShade(x, y, z, nx, ny, nz)),
            'fur',
          );
        });

        part(`arm_${side}_lower`, `arm_${side}_upper`, [elX, 43, 2], [elX - 6, 20, -4], [elX + 6, 46, 12], 'fur', (h) => {
          h.sculptChain(
            [
              { x: elX, y: 43.5, z: 2.5, rx: 3.4, ry: 3.4, rz: 3.4, p: 2.2 },
              { x: elX + s * 0.5, y: 35.5, z: 4.5, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.2 },
              { x: elX + s * 0.4, y: 28.5, z: 6.2, rx: 3.1, ry: 2.8, rz: 3.2, p: 2.25 },
            ],
            peltShade,
            'fur',
          );
          // Wrist wrap: hunter leather & hemp rope OR forged iron shackles on frost-pelt alpha
          h.superEllipsoid(
            elX + s * 0.5,
            33.0,
            5.0,
            3.6,
            2.4,
            3.6,
            2.35,
            isAlpha ? ironShade : (x, y, z) => (y % 2 === 0 ? ropeShade(x, y, z) : leatherShade(x, y, z)),
            isAlpha ? 'forged_metal' : 'timber',
          );
          // Broad clawed wolf paw-hand + 3 long curved rending claws
          h.superEllipsoid(elX + s * 0.4, 26.8, 7.2, 3.0, 2.2, 2.8, 2.3, darkFur, 'fur');
          for (const dx of [-2, 0, 2]) {
            h.box(elX + dx, 23, 8, elX + dx, 26, 10, clawShade, 'ashlar');
            h.box(elX + dx, 21, 9, elX + dx, 23, 11, clawShade, 'ashlar');
          }
        });
      }

      // 7. DIGITIGRADE CLAWED WOLF HIND LEGS (flush at y = 0..2)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hipX = s * 6;

        part(`leg_${side}_upper`, 'pelvis', [hipX, 33, 0], [hipX - 6, 16, -10], [hipX + 6, 39, 9], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 34.5, z: 0.2, rx: 4.5, ry: 4.2, rz: 4.5, p: 2.2 },
              { x: hipX, y: 26.8, z: 3.8, rx: 4.0, ry: 4.0, rz: 4.0, p: 2.2 },
              { x: hipX, y: 18.2, z: -4.2, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.2 },
            ],
            peltShade,
            'fur',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 18, -4], [hipX - 5, 4, -9], [hipX + 5, 22, 6], 'fur', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 19.0, z: -4.2, rx: 3.1, ry: 3.1, rz: 3.1, p: 2.2 },
              { x: hipX, y: 11.8, z: -1.4, rx: 2.8, ry: 2.8, rz: 2.8, p: 2.2 },
              { x: hipX, y: 5.5, z: 1.4, rx: 2.8, ry: 2.6, rz: 2.8, p: 2.2 },
            ],
            darkFur,
            'fur',
          );
        });

        part(`foot_${side}`, `leg_${side}_lower`, [hipX, 6, 1], [hipX - 5, 0, -4], [hipX + 5, 9, 10], 'fur', (h) => {
          h.sculptGroundedFoot({
            xHip: hipX,
            ankleY: 6.2,
            zAnkle: 1.4,
            zFoot: 2.5,
            footH: 2,
            footRx: 3.2,
            footRz: 4.2,
            style: 'claw',
            footShade: darkFur,
            soleShade: darkFur,
            clawShade: (x, y, z) => ({ color: TONES.clawTip(x, y, z), mat: 'ashlar' }),
            footMat: 'fur',
            clawMat: 'ashlar',
          });
        });
      }
    },
  });

  if (ctx.scope?.onDispose) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

export function buildVisual(ctx = {}) {
  return buildWerewolfBaseRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildWerewolfBaseRig(ASSET_ID, id);
  }
  return buildWerewolfBaseRig(id || ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildWerewolfBaseRig(ASSET_ID, ctx);
}

const BASE_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '狼人巡林猎手',
  nameEn: 'Werewolf Woodland Stalker',
  lore: '游荡于深林、丘陵与雪隘的兽化人形巨狼猎手，灰褐蓬松颈鬃衬托宽阔前倾肩背，狼吻獠牙与金琥珀锐目摄人心魄，反曲狼爪双足与蓬松长尾迅捷如风。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'medium',
  speciesId: 'werewolf',
  vs: VS,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  socketSpecs: SOCKET_SPECS,
  colliders: COLLIDERS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  bodyProfile: Object.freeze({
    raceId: ASSET_ID,
    stature: 1.88,
    shoulderWidth: 0.72,
    chestDepth: 0.48,
    waistWidth: 0.40,
    hipWidth: 0.44,
    armLength: 0.84,
    legLength: 0.80,
    headScale: 1.12,
    footPlaneY: 0,
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 56,
    ac: 14,
    speed: 11.0,
    abilities: Object.freeze({ STR: 17, DEX: 15, CON: 15, INT: 10, WIS: 13, CHA: 10 }),
    actions: Object.freeze(['rending_claws', 'lupine_pounce', 'moon_howl']),
    xpReward: 210,
  }),
  tags: [
    'fauna',
    'creature',
    'creature_family',
    'werewolf',
    'biped',
    'deep_forest',
    'hills',
    'snow_pass',
    'grove',
  ],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
