/**
 * @file src/content/packs/fauna/ancient_runic_constructs_and_automatons/crt_auto_silverwoods_mossstone_warden.js
 * Silverwoods Moss-Stone Warden (`crt_auto_silverwoods_mossstone_warden`).
 * Biome: `whispering_forest`, Polity: `concord_emerald_bough` (vs = 0.034m).
 *
 * Ancient mossy-granite forest temple construct bound together by gnarled
 * pale-birch roots (`biped`, 6 bones, 14 drawCalls):
 * - Massive stepped ancient granite temple monolith torso (`stone`) encircled
 *   by helical pale-birch root bindings (`timber`, smooth polar curves rather
 *   than checkerboards!), draped across the broad shoulders with terraced
 *   lush moss mantles (`foliage`, strictly 2-3 vox thick for crisp LOD1
 *   survival!), and split front & rear by a glowing emerald-jade leyline
 *   chest fracture (`emissive_rune`).
 * - Carved ancient keystone monolith head (`head`) crowned by a 2-vox-thick
 *   terraced moss crest (`foliage`, >= +2 vox above eyes so zero LOD1 eyelid
 *   occlusion!) and symmetric luminous jade rune eyes (`emissive_rune`, 4x2x4,
 *   even-aligned around x = 0.5).
 * - Heavy temple-pillar limbs: `arm_L` wrapped with diagonal pale-birch roots,
 *   `arm_R` bearing a colossal carved stone-and-birch root maul infused with a
 *   radiant emerald-jade leyline crystal core (`emissive_rune`).
 * - Broad lichen-weathered temple column legs grounded 3 vox thick at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  AUTOMATON_BIPED_ACTIONS,
  buildAutomatonEntry,
  buildAutomatonRig,
  hash3,
  makeSymEyeSockets,
} from './automatonRigKit.js';

export const ASSET_ID = 'crt_auto_silverwoods_mossstone_warden';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['stone', 'timber', 'foliage', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ancient_mossstone_warden',
  archetype: 'overgrown_temple_construct',
  intelligenceTier: 'Instinct',
  dignityTier: 'SilverwoodsMossstoneWarden',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.94,
  moodTint: Object.freeze([0.12, 0.91, 0.57]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  eyeY: 56,
  zFront: 9,
  depth: 4,
  width: 4,
  height: 2,
  innerGap: 2,
  headPivotY: 53,
  vs: VS,
  irisHex: '#1fe891',
  eyelidHex: '#5c665b',
  pupilShape: 'Round',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.66,
  sway: 0.036,
  lateral: 0.016,
  counter: 0.04,
  breathHz: 0.24,
  breath: 0.010,
  curiosity: 0.14,
  windup: 0.52,
  strike: 0.24,
  recovery: 0.54,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'mossstone_warden_jade_spring',
    look: Object.freeze({ form: 'jade_spring', biome: BIOME_ID }),
    summaryZh: '银林苔石守卫：古花岗岩神庙躯体、苍白桦根缠绕、叠层厚苔护肩与翡翠地脉裂隙',
  }),
  Object.freeze({
    id: 'mossstone_warden_amber_autumn',
    look: Object.freeze({ form: 'amber_autumn', biome: 'silverwoods' }),
    summaryZh: '金秋古石守卫：暖褐板岩神庙石体、赤金秋苔披肩、古铁木根须与琥珀地脉符辉',
  }),
]);

const P_JADE = Object.freeze({
  stoneDeep: paint('ashlar', 0x3f4742, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneMid: paint('ashlar', 0x677068, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  stoneLit: paint('ashlar', 0x949e93, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneCarve: paint('ashlar', 0x4e6152, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  birchDeep: paint('timber', 0x857f72, { variance: 0.05 }),
  birchMid: paint('timber', 0xc4bdb0, { variance: 0.05 }),
  birchLit: paint('timber', 0xe3dfd5, { variance: 0.03 }),
  mossDeep: paint('plaster', 0x204724, { variance: 0.06 }),
  mossMid: paint('plaster', 0x3d7a36, { variance: 0.06 }),
  mossLit: paint('plaster', 0x6db04d, { variance: 0.05 }),
  glowDeep: 0x0c7a4f,
  glowMid: 0x1fe891,
  glowCore: 0xd9ffec,
});

const P_AUTUMN = Object.freeze({
  ...P_JADE,
  stoneDeep: paint('ashlar', 0x453e38, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneMid: paint('ashlar', 0x6f665a, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  stoneLit: paint('ashlar', 0x9e9384, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneCarve: paint('ashlar', 0x61503b, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  birchDeep: paint('timber', 0x423127, { variance: 0.05 }),
  birchMid: paint('timber', 0x6e513e, { variance: 0.05 }),
  birchLit: paint('timber', 0x9c7658, { variance: 0.04 }),
  mossDeep: paint('plaster', 0x663013, { variance: 0.06 }),
  mossMid: paint('plaster', 0xb05a1c, { variance: 0.06 }),
  mossLit: paint('plaster', 0xe0962b, { variance: 0.05 }),
  glowDeep: 0xb06308,
  glowMid: 0xffb824,
  glowCore: 0xfff3bd,
});

function isLeylineFracture(x, y) {
  const dx = x - 0.5;
  const adx = Math.abs(dx);
  // Jagged central vertical emerald-jade fissure cutting across chest monolith
  const spineOff = Math.sin(y * 0.42) * 0.9;
  if (y >= 29 && y <= 49 && Math.abs(dx - spineOff) <= 1.15) return true;
  // Staggered temple leyline crack forks reaching obliquely across chest blocks
  if (y >= 41 && y <= 48 && Math.abs(dx - ((y - 40) * 0.85 + 0.5)) <= 1.05) return true;
  if (y >= 39 && y <= 45 && Math.abs(dx + ((y - 38) * 0.80 + 0.5)) <= 1.05) return true;
  if (y >= 31 && y <= 37 && adx >= 1.5 && Math.abs(dx + ((38 - y) * 0.95)) <= 1.0) return true;
  return false;
}

export function buildSilverwoodsMossstoneWardenVisual(ctx = {}) {
  const form = ctx.look?.form || 'jade_spring';
  const pal = form === 'amber_autumn' ? P_AUTUMN : P_JADE;

  return buildAutomatonRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AUTOMATON_BIPED_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    animCfg: { heaveMul: 0.26, speed: 1.95, swingMul: 0.88 },
    sculpt(part) {
      // 1. Torso: mossy-granite temple monolith, helical pale-birch roots, 2-vox terraced moss shoulders & jade leyline fracture (4 draws)
      part('torso', 'root', [0, 34, 0], [-24, 14, -18], [26, 66, 16], 'stone', ({ torsoLoft, box, ellipsoid, rod }) => {
        // Broad stepped ancient temple granite chest & waist
        torsoLoft(
          [
            { y: 22, z: 0.0, rx: 11.4, rz: 8.6 },
            { y: 31, z: 0.4, rx: 13.0, rz: 9.8 },
            { y: 41, z: 0.8, rx: 15.8, rz: 10.8 },
            { y: 49, z: 0.8, rx: 16.8, rz: 10.6 },
            { y: 54, z: 0.6, rx: 10.8, rz: 8.4 },
          ],
          (x, y, z) => {
            // Glowing emerald-jade leyline chest fracture embedded deeply front (`emissive_rune`, 2+ vox thick!)
            if (z >= 6 && isLeylineFracture(x, y)) {
              const hot = Math.abs(x - 0.5) <= 0.8 && y >= 34 && y <= 45;
              return { color: hot ? pal.glowCore : (z >= 8 ? pal.glowMid : pal.glowDeep), mat: 'emissive_rune' };
            }
            // Helical organic pale-birch root bands wrapping waist & ribs (continuous polar sine waves!)
            const ang = Math.atan2(z, x - 0.5);
            const helixA = Math.sin(y * 0.34 + ang * 2.0);
            const helixB = Math.sin(y * 0.28 - ang * 2.0 + 1.4);
            if (helixA > 0.84 && y >= 23 && y <= 44 && Math.abs(x - 0.5) >= 3.2) {
              return { color: helixA > 0.92 ? pal.birchLit(x, y, z) : pal.birchMid(x, y, z), mat: 'timber' };
            }
            if (helixB > 0.88 && y >= 24 && y <= 39 && z <= 2) {
              return { color: pal.birchMid(x, y, z), mat: 'timber' };
            }
            // Weathered temple stone courses with lichened step lines
            if (y % 6 === 0) return pal.stoneCarve(x, y, z);
            if (y >= 46 || hash3(x, y, z, 37) > 0.72) return pal.stoneLit(x, y, z);
            return y % 4 === 0 ? pal.stoneDeep(x, y, z) : pal.stoneMid(x, y, z);
          },
          'stone',
          2.6,
        );

        // Solid mossy-granite hip bridge & carved temple stone waist apron slabs
        box(-11, 18, -7, 12, 24, 7, pal.stoneDeep, 'stone');
        for (const tx of [-7, 0.5, 8]) {
          box(tx - 2.5, 15, 7, tx + 2.5, 23, 9, (x, y, z) => (
            y <= 16 ? pal.stoneCarve(x, y, z) : pal.stoneMid(x, y, z)
          ), 'stone');
          box(tx - 2.5, 16, -9, tx + 2.5, 23, -7, pal.stoneDeep, 'stone');
        }

        // Rear glowing emerald-jade temple rune spine fracture so rear views shine!
        box(-1, 31, -12, 2, 48, -9, (x, y, z) => (
          y >= 34 && y <= 44 && z <= -11 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');

        // Sculpted gnarly pale-birch root collar arches & curved antler-roots (`timber`)
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 10.5, 24.0, -7.5, 2.2],
              [0.5 + s * 13.5, 36.0, -9.5, 2.0],
              [0.5 + s * 9.5, 49.0, -8.5, 2.2],
              [0.5 + s * 7.2, 59.0, -4.5, 1.5],
              [0.5 + s * 10.8, 65.5, -2.5, 1.05],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.birchLit : pal.birchMid),
            'timber',
          );
          // Broad temple monolith shoulder blocks
          const scx = 0.5 + s * 16.0;
          ellipsoid(scx, 47.0, 0.5, 5.8, 4.6, 6.8, (x, y, z) => (
            y >= 49.5 ? pal.stoneLit(x, y, z) : pal.stoneMid(x, y, z)
          ), 'stone');
          // Organic terraced rounded moss cushions (2-3 vox thick so LOD1 stays lush green without boxy corners!)
          ellipsoid(scx, 51.0, 0.5, 6.2, 2.2, 6.8, (x, y, z) => (
            y >= 52.0 ? pal.mossLit(x, y, z) : (y <= 49.5 ? pal.mossDeep(x, y, z) : pal.mossMid(x, y, z))
          ), 'foliage');
          ellipsoid(scx - s * 1.4, 52.6, 0.0, 4.2, 2.0, 4.8, (x, y, z) => (
            y >= 53.6 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)
          ), 'foliage');
          // Uneven hanging mossy drapery tufts along outer shoulder & front edge (2 vox thick!)
          box(
            Math.round(0.5 + s * 20.6 - 1.5),
            45,
            -3,
            Math.round(0.5 + s * 20.6 + 1.5),
            50,
            4,
            (x, y, z) => (y <= 46 ? pal.mossDeep(x, y, z) : pal.mossMid(x, y, z)),
            'foliage',
          );
          box(
            Math.round(scx - 2.5),
            47,
            5,
            Math.round(scx + 2.5),
            51,
            7,
            (x, y, z) => (y <= 48 ? pal.mossDeep(x, y, z) : pal.mossMid(x, y, z)),
            'foliage',
          );
        }
        // Central dorsal terraced moss mantle draping behind neck collar
        box(-8, 48, -11, 9, 51, -5, (x, y, z) => (y >= 51 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)), 'foliage');
        box(-6, 44, -12, 7, 48, -10, pal.mossDeep, 'foliage');
      });

      // 2. Head: carved ancient granite keystone monolith + 2-vox mossy crown shelf + luminous jade rune eyes (3 draws)
      part('head', 'torso', [0, 53, 1], [-12, 49, -6], [14, 68, 12], 'stone', ({ box, ellipsoid, stampSymmetricGlowEyes }) => {
        // Trapezoidal ancient temple monolith head slab centered at x = 0.5
        box(-6, 51, -4, 7, 61, 8, (x, y, z) => {
          const isCarved = y === 53 || Math.abs(x - 0.5) === 5.5;
          if (isCarved) return pal.stoneCarve(x, y, z);
          return y >= 59 ? pal.stoneLit(x, y, z) : pal.stoneMid(x, y, z);
        }, 'stone');
        // Chamfered temple brow cornice strictly >= 2 vox above eye row (`eyeY = 56..57`)
        box(-7, 58, -3, 8, 60, 9, pal.stoneLit, 'stone');
        // Recessed stone nose/rune bridge dividing eyes (`x = 0..1`)
        box(0, 53, 7, 1, 59, 9, pal.stoneLit, 'stone');
        // Carved granite temple cheek-ear monolith tabs
        box(-8, 53, -1, -6, 59, 4, pal.stoneCarve, 'stone');
        box(7, 53, -1, 9, 59, 4, pal.stoneCarve, 'stone');
        // Rounded organic 2-tier terraced moss crown cap (`foliage`, y = 61..65, strictly flush behind eye face!)
        ellipsoid(0.5, 62.2, 1.2, 7.6, 2.3, 6.4, (x, y, z) => (
          y >= 63.4 ? pal.mossLit(x, y, z) : (y <= 60.8 ? pal.mossDeep(x, y, z) : pal.mossMid(x, y, z))
        ), 'foliage');
        ellipsoid(0.5, 64.0, 0.8, 5.2, 1.8, 4.4, pal.mossLit, 'foliage');
        // Subtle mossy side tuft flanking crown above brow (strictly y >= 60!)
        ellipsoid(-7.2, 61.2, 1.5, 2.4, 2.0, 2.6, pal.mossMid, 'foliage');
        ellipsoid(8.2, 61.2, 1.5, 2.4, 2.0, 2.6, pal.mossMid, 'foliage');

        // Symmetric luminous emerald-jade rune eyes (`emissive_rune`, 4x2x4, y=56..57, zFront=9 odd!)
        stampSymmetricGlowEyes(56, 9, 4, {
          width: 4,
          height: 2,
          innerGap: 2,
          mat: 'eye_luminous',
          coreHex: pal.glowCore,
          midHex: pal.glowMid,
          deepHex: pal.glowDeep,
        });
      });

      // 3. Left arm: mossy-granite temple pillar forearm wrapped with pale-birch root bindings (2 draws: stone, timber)
      part('arm_L', 'torso', [-17, 45, 0], [-29, 14, -10], [-10, 51, 16], 'stone', ({ rod, box }) => {
        rod(
          [
            [-16.0, 45.5, 0.5, 5.0],
            [-21.5, 36.5, 1.8, 4.4],
            [-23.0, 27.0, 4.8, 4.3],
            [-22.2, 19.5, 8.0, 4.4],
          ],
          (x, y, z) => (y % 5 === 0 ? pal.stoneCarve(x, y, z) : pal.stoneMid(x, y, z)),
          'stone',
        );
        // Chunky ancient monolith stone fist
        box(-26, 15, 4, -18, 22, 13, (x, y, z) => (
          z >= 11 ? pal.stoneLit(x, y, z) : pal.stoneMid(x, y, z)
        ), 'stone');
        // Helical pale-birch root strap coils wrapping forearm
        for (const [ry, rz] of [[37, 2], [29, 4.5], [22, 7.5]]) {
          rod(
            [
              [-26.0, ry, rz - 2.0, 1.4],
              [-22.0, ry + 1.5, rz + 4.5, 1.4],
              [-18.0, ry + 0.5, rz - 2.0, 1.4],
            ],
            pal.birchMid,
            'timber',
          );
        }
      });

      // 4. Right arm: granite monolith arm wielding ancient stone-and-birch leyline root maul (3 draws: stone, timber, emissive_rune)
      part('arm_R', 'torso', [18, 45, 0], [10, 8, -12], [32, 51, 42], 'stone', ({ rod, box, ellipsoid }) => {
        rod(
          [
            [17.0, 45.5, 0.5, 5.0],
            [22.5, 36.5, 2.0, 4.4],
            [23.5, 27.5, 5.8, 4.3],
            [23.5, 22.0, 10.0, 4.4],
          ],
          (x, y, z) => (y % 5 === 0 ? pal.stoneCarve(x, y, z) : pal.stoneMid(x, y, z)),
          'stone',
        );
        // Pale-birch helical binding ring on forearm
        rod([[19.5, 29.0, 4.0, 1.5], [23.5, 30.5, 10.0, 1.4], [27.5, 29.0, 4.0, 1.5]], pal.birchMid, 'timber');
        box(20, 18, 6, 27, 25, 14, pal.stoneLit, 'stone');

        // Gnarled pale-birch root club haft running straight through monolith grip
        rod([[23.5, 22.0, -5.0, 1.9], [23.5, 22.0, 34.0, 2.3]], (_x, _y, _z, t) => (
          t > 0.6 ? pal.birchDeep : pal.birchMid
        ), 'timber');

        // Colossal floating-bound mossy-granite temple head-stone bound tightly to birch root haft (`z = 22..38`)
        ellipsoid(23.5, 22.5, 30.0, 6.2, 8.2, 7.6, (x, y, z) => (
          y >= 27 ? pal.stoneLit(x, y, z) : (y % 4 === 0 ? pal.stoneCarve(x, y, z) : pal.stoneMid(x, y, z))
        ), 'stone');
        // Pale-birch root claws cradling the monolith club-head
        for (const s of [-1, 1]) {
          rod(
            [
              [23.5, 22.0, 20.0, 1.5],
              [23.5 + s * 6.0, 22.0 + s * 2.0, 29.0, 1.4],
              [23.5 + s * 4.5, 22.0 + s * 4.5, 36.5, 1.2],
            ],
            pal.birchLit,
            'timber',
          );
        }
        // Radiant emerald-jade leyline crystal shards piercing both flanks & tip of the maul (`emissive_rune`, 2+ vox thick!)
        box(16, 21, 27, 31, 24, 33, (x, y, z) => (
          y === 22 && z >= 29 && z <= 31 ? pal.glowCore : (Math.abs(x - 23.5) >= 6.5 ? pal.glowDeep : pal.glowMid)
        ), 'emissive_rune');
        box(21, 20, 36, 26, 25, 38, pal.glowDeep, 'emissive_rune');
        box(22, 21, 37, 25, 24, 40, (x, y, z) => (z >= 40 ? pal.glowMid : pal.glowCore), 'emissive_rune');
      });

      // 5-6. Broad mossy-granite temple column legs & wide plinth feet grounded 3 vox thick at y = 0..2 (1 draw each: stone)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 7.8;
        const xLo = Math.floor(cx - 6);
        const xHi = Math.ceil(cx + 6);
        part(legName, 'torso', [cx, 22, 0], [xLo, 0, -8], [xHi, 25, 11], 'stone', ({ rod, box }) => {
          rod(
            [
              [cx, 22.5, 0.0, 5.2, 4.8, 5.0],
              [cx + s * 0.5, 12.5, 0.9, 4.8, 4.5, 4.8],
              [cx + s * 0.5, 3.0, 0.4, 4.6, 3.0, 4.8],
            ],
            (x, y, z) => (y % 5 === 0 ? pal.stoneCarve(x, y, z) : (z >= 3 ? pal.stoneLit(x, y, z) : pal.stoneMid(x, y, z))),
            'stone',
          );
          // Carved temple keystone knee slab
          box(cx + s * 0.5 - 3.5, 10, 4, cx + s * 0.5 + 3.5, 16, 7, pal.stoneLit, 'stone');
          // Heavy splayed monolith temple-plinth foot grounded 3 vox thick at y = 0..2
          box(cx + s * 0.5 - 4.5, 0, -5, cx + s * 0.5 + 4.5, 2, 10, (x, y, z) => (
            y === 0 || z >= 8 ? pal.stoneCarve(x, y, z) : pal.stoneDeep(x, y, z)
          ), 'stone');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAutomatonEntry({
  id: ASSET_ID,
  name: '银林苔石守卫',
  nameEn: 'Silverwoods Moss-Stone Warden',
  lore: '盘踞于低语森林古神庙遗迹的苔岩巨构。风化花岗岩躯体由苍白银桦树根紧紧束缚，双肩覆着厚实叠层绿苔，胸膛与面甲裂隙间流动着翡翠色地脉微光。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['whispering_forest', 'silverwoods', 'ancient_temple_grove'],
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'huge_temple_warden',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.003, y: 0, z: -0.901 }),
    max: Object.freeze({ x: 1.003, y: 2.278, z: 0.901 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'silverwoods_mossstone_warden_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.98, y: 0, z: -0.60 }),
        max: Object.freeze({ x: 1.02, y: 2.25, z: 1.38 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'construct', 'automaton', 'ancient_ruin', 'forest', 'moss', 'golem', 'warden', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 3,
    rewardCategory: 'armor_relic',
    climateTags: ['temperate', 'ancient_forest'],
    sourceEventTags: ['forest_temple_guardian', 'leyline_monolith_encounter'],
  },
  combatStats: {
    level: 9,
    maxHp: 305,
    ac: 18,
    speed: 7.0,
    abilities: { STR: 23, DEX: 7, CON: 23, INT: 8, WIS: 15, CHA: 8 },
    actions: ['root_maul_smash', 'leyline_pulse', 'granite_fortify'],
    xpReward: 1950,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.24, y: -0.74, z: 0.96 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: AUTOMATON_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#3f4742', eyelidHex: '#677068' },
    mouth: { bone: 'head', lipHex: '#677068', backingHex: '#3f4742' },
    overlays: { eyeGlow01: 0.94, eyeGlowHex: '#1fe891' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'stone', secondary: 'foliage', fixed: 'emissive_rune' },
  buildVisual: buildSilverwoodsMossstoneWardenVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
