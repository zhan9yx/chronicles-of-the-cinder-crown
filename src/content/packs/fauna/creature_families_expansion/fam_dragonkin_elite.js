/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_dragonkin_elite.js
 * Wave CR-04 P2 Rebuild using `hostileBipedRigKit.js` (`0.026m/v`).
 *
 * Asset: `cfam_dragonkin_elite` (龙人精英阶 / Dragonkin Drakelord Elite)
 * Colossal Dragonkin Drakelord / Pyroarch Elite (~2.44m tall):
 * - Heavy gilded obsidian-scale cuirass & flared pauldrons (all gilded/bronze/steel
 *   unified under `'forged_metal'` to stay comfortably <= 34 draws), ember-runed chest
 *   furnace crest (`emissive_rune`, strictly separate from Style A `eye_cornea`!).
 * - Elongated horned skull with crowned obsidian-and-gold double horns sculpted solid
 *   into `head` (no separate `jaw` bone; golden diadem on `crowned_horns`, solar ember
 *   halo arc on `pyroarch`), amber-ember vertical-slit Style A eyes (`eye_cornea` ID 30
 *   + `eyelid_skin` ID 31).
 * - Dramatic solid 2-3v-thick folded dragon wing-crests hugging upper back (`-Z`),
 *   2-segment armored spined dragon tail (`tail_0`, `tail_1`), mighty dragon-cleaver /
 *   pyro-halberd on right arm (`arm_R_lower`), armored greaves & clawed feet at `y = 0..2`.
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

export const ASSET_ID = 'cfam_dragonkin_elite';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;
export const VOXEL_SIZE_M = VOXEL_SIZE;
const VS = VOXEL_SIZE;

const MATERIAL_KEYS = Object.freeze([
  'scale',
  'forged_metal',
  'timber',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

const RANKS = Object.freeze(['elite', 'drakelord', 'pyroarch']);
const FORMS = Object.freeze(['base', 'crowned_horns']);
const COATS = Object.freeze([null, 'caldera_ash']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'dragonkin',
  rank: 'elite',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  for (const form of FORMS) {
    for (const regional of COATS) {
      const tuple = Object.freeze({
        familyId: 'dragonkin',
        rank,
        specialty: null,
        form,
        regional,
      });
      ALL_COVERED_LOOKS.push(tuple);
      if (!(rank === 'elite' && form === 'base' && regional === null)) {
        EXPLICIT_LOOKS.push(tuple);
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'dragonkin',
  speciesId: 'dragonkin',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'dragonkin',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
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
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'dragon',
  archetype: 'heavy_biped',
  intelligenceTier: 'High',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.78,
  moodTint: 'volcanic_ember',
});
export const eyeProfile = EYE_PROFILE;

export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['yawn', 'doze']);

const EYE_IRIS_HEX = 0xffa624;
const EYE_PUPIL_HEX = 0x140b0e;
const EYE_GLINT_HEX = 0xfff3b0;
const EYE_LID_HEX = 0x4b151a;
const EYE_BROW_HEX = 0x2f0d12;

const HEAD_PIVOT = [0, 75, 5];
const HEAD_LO = [-16, 67, -12];
const EYE_X_START = 2;
const EYE_Y_EVEN = 76;
// Odd relative to evenLo(HEAD_LO[2]) (-12) so [12, 13] pool cleanly at front brow plane!
const EYE_Z_CORNEA = 13;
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
  eyelidHex: '#221c20',
  lashHex: '#181216',
  lipHex: '#3b2c22',
  backingHex: '#1f1612',
  eyeGlow01: 0.72,
  eyeGlowHex: '#ffb02e',
});
export const expressionSpec = EXPRESSION_SPEC;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.46,
  sway: 0.056,
  lateral: 0.022,
  counter: 0.09,
  tailLag: 0.64,
  crestLag: 0.2,
  breathHz: 0.4,
  breath: 0.01,
  curiosity: 0.14,
  windup: 0.46,
  strike: 0.2,
  recovery: 0.5,
  anatomicalPreset: 'humanoid',
  speciesId: 'humanoid_standard',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: INTELLIGENCE_TIER,
  wingBind: 'folded',
  emergentActions: EMERGENT_PRIMITIVES,
  eyeProfile: EYE_PROFILE,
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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -2 * VS, 17 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'tail_tip', bone: 'tail_1', at: Object.freeze([0, -8 * VS, -17 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'hand_r', bone: 'arm_R_lower', at: Object.freeze([0.052, -16 * VS, 6 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'hand_l', bone: 'arm_L_lower', at: Object.freeze([-0.052, -16 * VS, 6 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, 1]) }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 14 * VS, -10 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, 0, -5 * VS]), up: Object.freeze([0, 1, 0]), forward: Object.freeze([0, 0, -1]) }),
  ]),
});
export const motionFit = MOTION_FIT;

export const SOCKET_SPECS = Object.freeze([
  Object.freeze({ socketId: 'hand.R', parentBoneId: 'arm_R_lower', position: Object.freeze([0.026, -0.416, 0.156]) }),
  Object.freeze({ socketId: 'hand.L', parentBoneId: 'arm_L_lower', position: Object.freeze([-0.026, -0.416, 0.156]) }),
  Object.freeze({ socketId: 'back.high', parentBoneId: 'torso', position: Object.freeze([0, 0.468, -0.286]) }),
  Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze([0, 0.364, -0.026]) }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.624, y: 0, z: -1.144 }),
  max: Object.freeze({ x: 0.676, y: 2.470, z: 0.624 }),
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
  crimsonLit: makeTone('scale', 0x7a2329, 0.022),
  crimsonMain: makeTone('scale', 0x56171d, 0.022),
  crimsonShade: makeTone('scale', 0x330d12, 0.02),
  obsidian: makeTone('scale', 0x22171b, 0.018),
  ashLit: makeTone('scale', 0x4a4248, 0.022),
  ashMain: makeTone('scale', 0x322b30, 0.022),
  ashShade: makeTone('scale', 0x1d181c, 0.02),
  wingMembrane: makeTone('scale', 0x6f1c24, 0.022),
  wingVein: makeTone('scale', 0xd64924, 0.018),
  goldLit: makeTone('metal', 0xe2ab43, 0.016),
  goldMain: makeTone('metal', 0xbd8128, 0.018),
  goldDark: makeTone('metal', 0x7b4f18, 0.018),
  steelEdge: makeTone('metal', 0x9aa4b2, 0.016),
  hornTip: makeTone('plaster', 0xf0e6d2, 0.014),
  mawDark: makeTone('scale', 0x621824, 0.014),
  haftLit: makeTone('timber', 0x523422, 0.018),
  haftDark: makeTone('timber', 0x2d1b12, 0.018),
  emberCore: 0xffd166,
  emberGlow: 0xff5a1f,
});

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'elite';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'caldera_ash' ? 'caldera_ash' : null;
  return { familyId: 'dragonkin', rank, specialty: null, form, regional };
}

function buildDragonkinEliteRig(id = ASSET_ID, ctx = {}) {
  const look = normalizeLook(ctx.look);
  const isDrakelord = look.rank === 'drakelord';
  const isPyroarch = look.rank === 'pyroarch';
  const isCrowned = look.form === 'crowned_horns';
  const isAsh = look.regional === 'caldera_ash';

  const scaleShade = makeSegmentedShader({
    lit: isAsh ? TONES.ashLit : TONES.crimsonLit,
    main: isAsh ? TONES.ashMain : TONES.crimsonMain,
    shade: isAsh ? TONES.ashShade : TONES.crimsonShade,
    accent: TONES.obsidian,
    litThreshold: 0.34,
    shadeThreshold: -0.26,
    mat: 'scale',
  });

  const goldShade = makeSegmentedShader({
    lit: TONES.goldLit,
    main: TONES.goldMain,
    shade: TONES.goldDark,
    mat: 'forged_metal',
  });

  const bladeShade = (x, y, z) => ({
    color: z >= 14 ? TONES.steelEdge(x, y, z) : (y % 4 === 0 ? TONES.goldLit(x, y, z) : TONES.goldDark(x, y, z)),
    mat: 'forged_metal',
  });

  const haftShade = makeSegmentedShader({
    lit: TONES.haftLit,
    main: TONES.haftLit,
    shade: TONES.haftDark,
    mat: 'timber',
  });

  const clawIvoryScale = (x, y, z) => ({
    color: y <= 1 || z >= 9 ? TONES.hornTip(x, y, z) : TONES.obsidian(x, y, z),
    mat: 'scale',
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
      const tail0 = rigHandle.joints.tail_0;
      const tail1 = rigHandle.joints.tail_1;
      const head = rigHandle.joints.head;
      const armR = rigHandle.joints.arm_R_upper;
      if (clip === 'attack_tail_sweep') {
        if (tail0) tail0.rotation.y += 0.32 * Math.sin(t * 5.4);
        if (tail1) tail1.rotation.y += 0.40 * Math.sin(t * 5.4 - 0.5);
      } else if (clip === 'roar' || clip === 'special') {
        const wave = 0.5 + 0.5 * Math.sin(t * 3.6);
        if (head) head.rotation.x -= 0.22 * wave;
        if (armR) armR.rotation.x -= 0.42 * wave;
      }
    },
    sculpt(part) {
      // 1. PELVIS ([0, 39, 0]) - Heavy armored waist, gilded battle belt & tassets
      part('pelvis', 'root', [0, 39, 0], [-14, 27, -12], [14, 48, 12], 'scale', (h) => {
        h.superEllipsoid(0, 39.5, 0, 9.8, 7.0, 7.8, 2.25, scaleShade, 'scale');
        h.superEllipsoid(0, 43.0, 0.2, 10.6, 2.4, 8.2, 2.35, goldShade, 'forged_metal');
        // Armored front & back tasset lappets
        h.box(-4, 29, 6, 4, 42, 9, (x, y, z) => (
          Math.abs(x) === 4 || y <= 30 ? goldShade(x, y, z) : TONES.obsidian(x, y, z)
        ), 'forged_metal');
        h.box(-5, 30, -9, 5, 42, -6, TONES.obsidian, 'scale');
        if (isDrakelord || isPyroarch) {
          h.box(-11, 36, -3, -9, 43, 3, goldShade, 'forged_metal');
          h.box(9, 36, -3, 11, 43, 3, goldShade, 'forged_metal');
        }
      });

      // 2. 2-SEGMENT ARMORED SPINED DRAGON TAIL (tail_0 -> tail_1, unified 'scale' material)
      part('tail_0', 'pelvis', [0, 37, -7], [-8, 27, -22], [8, 45, -5], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 38.0, z: -5.5, rx: 5.6, ry: 5.0, rz: 5.0, p: 2.15 },
            { x: 0, y: 34.0, z: -13.0, rx: 4.8, ry: 4.4, rz: 4.6, p: 2.15 },
            { x: 0, y: 30.5, z: -20.0, rx: 4.0, ry: 3.8, rz: 4.0, p: 2.15 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.38 ? TONES.goldMain(x, y, z) : scaleShade(x, y, z, nx, ny, nz)),
          'scale',
        );
        for (const z of [-10, -16]) {
          h.box(-1, 37, z, 1, 41, z + 2, TONES.obsidian, 'scale');
        }
      });

      part('tail_1', 'tail_0', [0, 30, -19], [-6, 15, -45], [6, 37, -17], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 30.5, z: -18.0, rx: 4.0, ry: 3.8, rz: 3.8, p: 2.15 },
            { x: 0, y: 24.8, z: -30.0, rx: 3.3, ry: 3.2, rz: 3.6, p: 2.1 },
            { x: 0, y: 20.5, z: -41.5, rx: 2.2, ry: 2.1, rz: 2.8, p: 2.0 },
          ],
          (x, y, z, nx, ny, nz) => (ny < -0.4 ? TONES.goldDark(x, y, z) : (z <= -37 ? TONES.hornTip(x, y, z) : scaleShade(x, y, z, nx, ny, nz))),
          'scale',
        );
        for (const [y, z] of [[31, -22], [27, -29], [24, -36], [22, -41]]) {
          h.box(0, y, z, 0, y + 3, z + 2, TONES.obsidian, 'scale');
        }
      });

      // 3. TORSO ([0, 47, 0]) - Gilded obsidian-scale cuirass, ember-runed chest crest & solid folded wings (-Z)
      part('torso', 'pelvis', [0, 47, 0], [-18, 42, -20], [18, 86, 14], 'scale', (h) => {
        h.sculptHumanoidTorso({
          pelvisY: 45.0,
          waistY: 51.5,
          chestY: 62.0,
          shoulderY: 67.5,
          zPelvis: 0.0,
          zWaist: 0.5,
          zChest: 2.0,
          zShoulder: 1.8,
          rPelvis: [8.8, 5.0, 6.6],
          rWaist: [8.0, 4.4, 6.0],
          rChest: [12.4, 7.6, 8.6],
          rShoulder: [13.8, 5.4, 7.4],
          shadeFn: (x, y, z, nx, ny, nz) => {
            if (z >= 6.0 && Math.abs(x) <= 5.6 && y >= 47 && y <= 67) {
              return { color: y % 4 === 0 ? TONES.goldDark(x, y, z) : TONES.goldMain(x, y, z), mat: 'forged_metal' };
            }
            if (z <= -5.5 && Math.abs(x) <= 2.0) return { color: TONES.obsidian(x, y, z), mat: 'scale' };
            return scaleShade(x, y, z, nx, ny, nz);
          },
          mat: 'scale',
        });

        // Heavy gilded collar gorget
        h.superEllipsoid(0, 67.5, 2.5, 10.5, 2.4, 6.5, 2.35, goldShade, 'forged_metal');

        // Ember-runed chest core (emissive_rune, strictly separate from Style A eye_cornea!)
        const runeR = isPyroarch ? 3.2 : 2.1;
        h.ellipsoid(0, 61.5, 10.6, runeR, runeR + 0.8, 1.4, (x, y) => (
          Math.abs(x) <= 1 && Math.abs(y - 61.5) <= 1.5 ? TONES.emberCore : TONES.emberGlow
        ), 'emissive_rune');

        // Drakelord elevated gilded nape-shield collar
        if (isDrakelord) {
          for (const s of [-1, 1]) {
            h.sculptChain([{ x: s * 6.5, y: 69.0, z: -4.5, rx: 1.8, ry: 2.0, rz: 1.8, p: 2.2 }, { x: s * 10.0, y: 74.5, z: -7.0, rx: 1.4, ry: 2.0, rz: 1.4, p: 2.1 }], goldShade, 'forged_metal');
          }
        }

        // Dramatic solid 2-3v-thick folded dragon wing-crests hugging upper back (-Z)
        for (const s of [-1, 1]) {
          // Thick sweeping upper wing-arm arch
          h.sculptChain(
            [
              { x: s * 4.0, y: 64.0, z: -5.5, rx: 2.6, ry: 2.6, rz: 2.6, p: 2.2 },
              { x: s * 9.5, y: 72.5, z: -11.0, rx: 2.5, ry: 2.8, rz: 2.6, p: 2.2 },
              { x: s * 13.5, y: 80.0, z: -15.5, rx: 2.0, ry: 2.6, rz: 2.2, p: 2.15 },
            ],
            TONES.obsidian,
            'scale',
          );
          // Folded lower wing-sail solidly filled & veined in ember-crimson along -Z (thick 2-3v, no hollow hole!)
          h.sculptChain(
            [
              { x: s * 12.0, y: 76.0, z: -14.5, rx: 2.2, ry: 4.2, rz: 2.4, p: 2.25 },
              { x: s * 13.5, y: 64.5, z: -16.0, rx: 2.1, ry: 5.5, rz: 2.6, p: 2.25 },
              { x: s * 10.6, y: 53.0, z: -13.8, rx: 2.0, ry: 4.2, rz: 2.2, p: 2.2 },
              { x: s * 6.8, y: 58.0, z: -9.8, rx: 2.4, ry: 6.5, rz: 2.6, p: 2.2 },
            ],
            (x, y, z) => ({
              color: (Math.abs(x) >= 12.5 || z <= -16.4)
                ? TONES.obsidian(x, y, z)
                : ((y % 7 === 0) ? TONES.wingVein(x, y, z) : TONES.wingMembrane(x, y, z)),
              mat: 'scale',
            }),
            'scale',
          );
          // Solid inner wing-membrane panel bridging upper arch down into torso back (eliminates gap!)
          for (let py = 56; py <= 72; py += 1) {
            const tx = Math.round(s * (7 + (py - 56) * 0.25));
            const tz = Math.round(-10 - (py - 56) * 0.25);
            h.box(s * 6, py, tz - 2, tx + s * 2, py, tz + 1, (x, y, z) => ({
              color: (y % 6 === 0) ? TONES.wingVein(x, y, z) : TONES.wingMembrane(x, y, z),
              mat: 'scale',
            }), 'scale');
          }
          if (isPyroarch) {
            // Blazing ember magma-vent apex jets on Pyroarch wing crests
            h.box(s * 12, 81, -17, s * 15, 84, -14, TONES.emberGlow, 'emissive_rune');
          }
        }
      });

      // 4. NECK ([0, 68, 2]) - Muscular armored draconic neck
      part('neck', 'torso', [0, 68, 2], [-8, 63, -6], [8, 78, 10], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 65.5, z: 1.5, rx: 5.8, ry: 4.8, rz: 5.6, p: 2.2 },
            { x: 0, y: 70.5, z: 2.8, rx: 5.2, ry: 4.5, rz: 5.0, p: 2.2 },
            { x: 0, y: 75.0, z: 4.2, rx: 4.8, ry: 4.2, rz: 4.8, p: 2.2 },
          ],
          (x, y, z, nx, ny, nz) => (z >= 5.2 ? TONES.goldMain(x, y, z) : scaleShade(x, y, z, nx, ny, nz)),
          'scale',
        );
        h.box(-1, 68, -4, 1, 75, -1, TONES.obsidian, 'scale');
      });

      // 5. HEAD ([0, 75, 5]) - Crowned obsidian-and-gold double horns, solid snout & Style A eyes
      part('head', 'neck', HEAD_PIVOT, HEAD_LO, [16, 95, 24], 'scale', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 72.5, z: 3.5, rx: 5.2, ry: 4.8, rz: 5.2, p: 2.2 },
            { x: 0, y: 76.5, z: 5.4, rx: 6.4, ry: 5.6, rz: 6.0, p: 2.25 },
            { x: 0, y: 77.6, z: 8.8, rx: 5.8, ry: 4.6, rz: 4.0, p: 2.25 },
          ],
          scaleShade,
          'scale',
        );
        // Elongated regal draconic snout sculpted solid into head (NO separate jaw bone!)
        h.sculptChain(
          [
            { x: 0, y: 73.2, z: 11.2, rx: 4.5, ry: 3.3, rz: 3.8, p: 2.25 },
            { x: 0, y: 72.4, z: 16.0, rx: 3.4, ry: 2.7, rz: 3.6, p: 2.25 },
            { x: 0, y: 72.0, z: 20.2, rx: 2.5, ry: 2.0, rz: 2.6, p: 2.2 },
          ],
          scaleShade,
          'scale',
        );
        h.box(-2, 70, 15, 2, 71, 19, TONES.mawDark, 'scale');
        for (const s of [-1, 1]) {
          // Ivory fangs on glossy 'scale' to keep head draw budget lean (0 P1!)
          h.box(s * 2, 68, 18, s * 2, 71, 19, TONES.hornTip, 'scale');
          h.point(s * 1, 73, 21, TONES.obsidian, 'scale');
        }

        // Crowned obsidian-and-gold double horns sweeping high up to y = 94 (~2.444m!)
        for (const s of [-1, 1]) {
          // Primary sweeping obsidian horn with ivory/gold tips
          h.sculptChain(
            [
              { x: s * 4.0, y: 79.0, z: 3.4, rx: 2.2, ry: 2.2, rz: 2.2, p: 2.15 },
              { x: s * 7.2, y: 83.8, z: -1.6, rx: 1.9, ry: 1.9, rz: 1.9, p: 2.1 },
              { x: s * 10.0, y: 89.0, z: -6.2, rx: 1.5, ry: 1.6, rz: 1.6, p: 2.05 },
              { x: s * 11.4, y: 92.8, z: -8.6, rx: 1.2, ry: 1.4, rz: 1.2, p: 2.0 },
            ],
            (x, y, z) => ({ color: y >= 90 ? TONES.goldLit(x, y, z) : TONES.obsidian(x, y, z), mat: y >= 87 ? 'forged_metal' : 'scale' }),
            'scale',
          );
          // Secondary gold-edged outer crown horn fork
          h.sculptChain(
            [
              { x: s * 6.5, y: 82.0, z: 0.0, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.1 },
              { x: s * 10.5, y: 86.2, z: 1.8, rx: 1.3, ry: 1.5, rz: 1.3, p: 2.05 },
              { x: s * (isDrakelord ? 13.0 : 11.8), y: isDrakelord ? 91.0 : 88.5, z: 2.4, rx: 1.1, ry: 1.3, rz: 1.1, p: 2.0 },
            ],
            goldShade,
            'forged_metal',
          );
          // Cheek crest horn
          h.sculptChain(
            [
              { x: s * 5.2, y: 74.5, z: 3.0, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.1 },
              { x: s * 8.6, y: 75.5, z: -2.0, rx: 1.2, ry: 1.3, rz: 1.3, p: 2.0 },
            ],
            TONES.obsidian,
            'scale',
          );
        }

        // Form: crowned_horns molten-gold forehead diadem & spikes
        if (isCrowned) {
          h.box(-5, 79, 8, 5, 81, 10, goldShade, 'forged_metal');
          h.box(-1, 81, 9, 1, 85, 11, goldShade, 'forged_metal');
          h.box(-5, 81, 8, -4, 84, 10, goldShade, 'forged_metal');
          h.box(4, 81, 8, 5, 84, 10, goldShade, 'forged_metal');
        }
        // Rank: pyroarch blazing solar halo arc welded solidly into crown horns
        if (isPyroarch) {
          h.sculptChain(
            [
              { x: -10.5, y: 88.0, z: 1.8, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
              { x: -5.5, y: 91.5, z: 1.2, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
              { x: 0.0, y: 92.5, z: 1.0, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
              { x: 5.5, y: 91.5, z: 1.2, rx: 1.3, ry: 1.3, rz: 1.3, p: 2.1 },
              { x: 10.5, y: 88.0, z: 1.8, rx: 1.4, ry: 1.4, rz: 1.4, p: 2.1 },
            ],
            (x, y) => (Math.abs(x) <= 4 || y >= 92 ? TONES.emberCore : TONES.emberGlow),
            'emissive_rune',
          );
        }

        // Style A recessed ember-amber vertical-slit eyes (`eye_cornea` ID 30 + `eyelid_skin` ID 31)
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
        for (const s of [-1, 1]) {
          h.box(s * 5, EYE_Y_EVEN - 1, EYE_Z_CORNEA - 3, s * 5, EYE_Y_EVEN + 2, EYE_Z_CORNEA - 1, scaleShade, 'scale');
        }
        h.box(-1, EYE_Y_EVEN, EYE_Z_CORNEA - 2, 1, EYE_Y_EVEN + 2, EYE_Z_CORNEA, scaleShade, 'scale');
      });

      // 6. HEAVY ARMS, FLARED GILDED PAULDRONS & MIGHTY DRAGON-CLEAVER / PYRO-HALBERD
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const isRight = side === 'R';
        const shX = s * 13;
        const elX = s * 15;

        part(`arm_${side}_upper`, 'torso', [shX, 66, 1], [s < 0 ? -24 : 8, 46, -7], [s < 0 ? -8 : 24, 78, 10], 'scale', (h) => {
          h.sculptChain(
            [
              { x: shX - s * 3.0, y: 66.0, z: 1.5, rx: 4.8, ry: 4.6, rz: 4.8, p: 2.2 },
              { x: shX + s * 1.2, y: 58.0, z: 1.8, rx: 4.2, ry: 4.2, rz: 4.2, p: 2.2 },
              { x: elX, y: 49.0, z: 2.2, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.2 },
            ],
            scaleShade,
            'scale',
          );
          // Heavy flared gilded obsidian-scale pauldron + upward ridge spike
          h.superEllipsoid(shX + s * 2.5, 67.5, 1.5, 5.8, 3.8, 5.6, 2.35, goldShade, 'forged_metal');
          h.sculptChain(
            [
              { x: shX + s * 5.0, y: 69.5, z: 1.0, rx: 1.8, ry: 1.8, rz: 1.8, p: 2.15 },
              { x: shX + s * 8.2, y: isDrakelord || isPyroarch ? 75.5 : 73.0, z: 0.0, rx: 1.2, ry: 1.6, rz: 1.3, p: 2.0 },
            ],
            goldShade,
            'forged_metal',
          );
        });

        part(`arm_${side}_lower`, `arm_${side}_upper`, [elX, 49, 2], [elX - 6, 23, -5], [elX + (isRight ? 12 : 6), 80, 24], 'scale', (h) => {
          h.sculptChain(
            [
              { x: elX, y: 50.0, z: 2.2, rx: 3.8, ry: 3.8, rz: 3.8, p: 2.2 },
              { x: elX + s * 0.8, y: 41.0, z: 4.8, rx: 3.5, ry: 3.5, rz: 3.5, p: 2.2 },
              { x: elX + s * 0.8, y: 33.5, z: 7.0, rx: 3.2, ry: 3.0, rz: 3.2, p: 2.25 },
            ],
            scaleShade,
            'scale',
          );
          // Gilded vambrace cuff
          h.superEllipsoid(elX + s * 0.8, 40.0, 5.2, 3.8, 2.8, 3.8, 2.35, goldShade, 'forged_metal');
          // Taloned hand (ivory-tipped claws on glossy 'scale' to preserve draw budget!)
          h.superEllipsoid(elX + s * 0.8, 32.0, 8.2, 3.0, 2.4, 2.8, 2.3, TONES.obsidian, 'scale');
          for (const dx of [-2, 0, 2]) {
            h.box(elX + dx, 29, 9, elX + dx, 31, 11, clawIvoryScale, 'scale');
          }

          // Mighty forged dragon-cleaver / pyro-halberd angled outward clear of face & snout!
          if (isRight) {
            const gx = elX + 2.0;
            h.sculptChain(
              [
                { x: gx - 0.8, y: 26.0, z: 4.2, rx: 1.5, ry: 1.5, rz: 1.5, p: 2.15 },
                { x: gx + 0.4, y: 33.5, z: 7.5, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.15 },
                { x: gx + 2.8, y: 47.0, z: 11.4, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.15 },
                { x: gx + 5.0, y: 60.0, z: 14.4, rx: 1.6, ry: 1.6, rz: 1.6, p: 2.15 },
              ],
              haftShade,
              'timber',
            );
            // Gilded pommel & heavy cross-collar
            h.box(gx - 2, 24, 2, gx + 1, 27, 6, goldShade, 'forged_metal');
            h.box(gx + 3, 57, 12, gx + 7, 62, 16, goldShade, 'forged_metal');
            // Broad curved dragon-cleaver / pyro-halberd axe-head blade
            h.sculptChain(
              [
                { x: gx + 5.2, y: 61.5, z: 15.2, rx: 1.6, ry: 3.0, rz: 3.4, p: 2.3 },
                { x: gx + 5.8, y: 67.5, z: 17.6, rx: 1.5, ry: 4.4, rz: isPyroarch ? 4.8 : 4.2, p: 2.25 },
                { x: gx + 5.8, y: 74.8, z: 18.8, rx: 1.2, ry: 3.2, rz: 2.4, p: 2.1 },
              ],
              bladeShade,
              'forged_metal',
            );
            // Rear crescent spike & glowing ember-rune crest embedded along blade
            h.box(gx + 4, 62, 10, gx + 6, 65, 13, bladeShade, 'forged_metal');
            h.box(gx + 5, 64, 15, gx + 6, 70, 18, TONES.emberGlow, 'emissive_rune');
          }
        });
      }

      // 7. ARMORED DRACONIC LEGS, GILDED GREAVES & 3-CLAWED FEET FLUSH AT y = 0..2
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const hipX = s * 7;

        part(`leg_${side}_upper`, 'pelvis', [hipX, 37, 0], [hipX - 6, 17, -11], [hipX + 6, 43, 10], 'scale', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 38.5, z: 0.2, rx: 5.0, ry: 4.8, rz: 5.0, p: 2.2 },
              { x: hipX, y: 29.8, z: 4.0, rx: 4.4, ry: 4.4, rz: 4.4, p: 2.2 },
              { x: hipX, y: 19.8, z: -4.2, rx: 3.6, ry: 3.6, rz: 3.6, p: 2.2 },
            ],
            (x, y, z, nx, ny, nz) => (Math.abs(x - hipX) >= 3.5 && y >= 26 && y <= 36 ? TONES.goldMain(x, y, z) : scaleShade(x, y, z, nx, ny, nz)),
            'scale',
          );
        });

        part(`leg_${side}_lower`, `leg_${side}_upper`, [hipX, 20, -4], [hipX - 6, 4, -10], [hipX + 6, 24, 7], 'scale', (h) => {
          h.sculptChain(
            [
              { x: hipX, y: 20.8, z: -4.2, rx: 3.5, ry: 3.4, rz: 3.5, p: 2.2 },
              { x: hipX, y: 12.6, z: -1.4, rx: 3.2, ry: 3.2, rz: 3.2, p: 2.2 },
              { x: hipX, y: 5.8, z: 1.5, rx: 3.3, ry: 2.8, rz: 3.3, p: 2.2 },
            ],
            scaleShade,
            'scale',
          );
          // Armored gilded front shin greave
          h.box(hipX - 3, 9, 2, hipX + 3, 18, 4, goldShade, 'forged_metal');
        });

        part(`foot_${side}`, `leg_${side}_lower`, [hipX, 6, 1], [hipX - 6, 0, -5], [hipX + 6, 9, 12], 'scale', (h) => {
          h.sculptGroundedFoot({
            xHip: hipX,
            ankleY: 6.5,
            zAnkle: 1.5,
            zFoot: 2.8,
            footH: 2,
            footRx: 3.6,
            footRz: 4.8,
            style: 'talon',
            footShade: TONES.obsidian,
            soleShade: TONES.obsidian,
            clawShade: clawIvoryScale,
            footMat: 'scale',
            clawMat: 'scale',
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
  return buildDragonkinEliteRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildDragonkinEliteRig(ASSET_ID, id);
  }
  return buildDragonkinEliteRig(id || ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildDragonkinEliteRig(ASSET_ID, ctx);
}

const BASE_ENTRY = buildHostileBipedEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '龙人精英阶',
  nameEn: 'Dragonkin Drakelord Elite',
  lore: '盘踞于高地崖窟与火山口的高阶鳞龙人统领，身披赤黑角鳞与熔金胸腹重鳞，冠顶高耸分叉王冠双龙角，背后折叠厚实双翼并曳带棘长尾，能将炽息凝于爪刃与咆哮之中。',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'large',
  speciesId: 'dragonkin',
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
  combatStats: Object.freeze({
    level: 11,
    maxHp: 148,
    ac: 18,
    speed: 9.5,
    abilities: Object.freeze({ STR: 20, DEX: 14, CON: 19, INT: 12, WIS: 14, CHA: 16 }),
    actions: Object.freeze(['attack_claw_r', 'attack_tail_sweep', 'roar', 'attack_charge']),
    xpReward: 780,
  }),
  tags: [
    'creature',
    'fauna',
    'dragonkin',
    'biped',
    'elite',
    'drakelord',
    'volcanic',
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
