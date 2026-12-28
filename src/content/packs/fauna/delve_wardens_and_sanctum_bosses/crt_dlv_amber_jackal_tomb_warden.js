/**
 * @file src/content/packs/fauna/delve_wardens_and_sanctum_bosses/crt_dlv_amber_jackal_tomb_warden.js
 * Amber Jackal Tomb Warden (`crt_dlv_amber_jackal_tomb_warden`).
 * Biome: `amber_canyon_badlands`, Polity: `sunspire_sultanate`, Rarity: 4 (vs = 0.034m).
 *
 * Towering obsidian-and-gold jackal-headed sandstone tomb guardian:
 * - Lithe regal obsidian-stone physique (`ashlar`) framed by a broad pleated
 *   turquoise-and-gold nemes collar (`glaze`) across the shoulders and upper back,
 *   sandstone-and-linen royal shendyt pleated kilt with golden central apron
 *   (`fabric`), and a glowing even-bin-aligned solar-gold chest ankh (`emissive_rune`)
 *   plus dorsal solar-disc rune.
 * - Sculpted Anubian jackal cranium with elongated forward snout, pleated turquoise
 *   nemes headcloth lappets (`glaze`), soaring gilt-edged pointed ears reaching
 *   `y = 85`, and piercing solar-gold eyes (`eye_cornea`, 4x2x2 even-bin symmetric
 *   around `x = 0.5`).
 * - Burnished golden royal armlets, cuffs, and towering solar-disc khopesh-halberd
 *   scepter on `arm_R` (`brass`), with gilt-banded obsidian legs grounded cleanly
 *   at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  BOSS_BIPED_ACTIONS,
  DEFAULT_BOSS_BIPED_LIMITS,
  buildDelveBossEntry,
  buildDelveBossRig,
  hash3,
  makeSymEyeSockets,
} from './delveBossRigKit.js';

export const ASSET_ID = 'crt_dlv_amber_jackal_tomb_warden';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'sunspire_sultanate';
export const BELT_ID = 'arid_frontier';
export const DELVE_THEME = 'sunspire_jackal_necropolis';
export const BOSS_TIER = 'sanctum_warden';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['ashlar', 'brass', 'fabric', 'glaze', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'canid_tomb_construct',
  archetype: 'amber_jackal_warden',
  intelligenceTier: 'Cunning',
  dignityTier: 'SanctumBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.98,
  moodTint: Object.freeze([1.0, 0.80, 0.16]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xInnerEven: 2,
  yEven: 64,
  zEven: 10,
  width: 4,
  height: 4,
  depth: 2,
  headPivotX: 0,
  headPivotY: 58,
  headPivotZ: 0,
  vs: VS,
  irisHex: '#ffcb2b',
  eyelidHex: '#1d1b26',
  pupilShape: 'Slit',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.84,
  sway: 0.028,
  lateral: 0.015,
  counter: 0.06,
  breathHz: 0.28,
  breath: 0.010,
  curiosity: 0.14,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.42,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'jackal_obsidian_turquoise_gold',
    look: Object.freeze({ form: 'obsidian_turquoise', biome: BIOME_ID }),
    summaryZh: '黑曜松石胡狼圣守：乌黑玄石躯壳、金边高耸胡狼耳、松石金纹宽领、王室褶裙与炽金安卡胸印',
  }),
  Object.freeze({
    id: 'jackal_sandstone_lapis_copper',
    look: Object.freeze({ form: 'sandstone_lapis', biome: 'sunspire_dunes' }),
    summaryZh: '砂岩青金胡狼圣守：琥珀砂岩雕躯、青金玫瑰金宽领、玄黑战裙与沧碧安卡圣徽',
  }),
]);

const P_OBSIDIAN = Object.freeze({
  obsDeep: paint('ashlar', 0x15141e, { courseH: 4, blockW: 5, plane: 'xy', variance: 0.04 }),
  obsMid: paint('ashlar', 0x262336, { courseH: 4, blockW: 5, plane: 'xy', variance: 0.04 }),
  obsLit: paint('ashlar', 0x423d59, { courseH: 4, blockW: 5, plane: 'xy', variance: 0.04 }),
  sandTrim: paint('ashlar', 0xb88b4e, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  goldDeep: paint('metal', 0x8f641c, { variance: 0.03 }),
  goldMid: paint('metal', 0xd69f34, { variance: 0.03 }),
  goldLit: paint('metal', 0xffdf7a, { variance: 0.02 }),
  turqDeep: paint('plaster', 0x115866, { variance: 0.04 }),
  turqMid: paint('plaster', 0x2299a8, { variance: 0.04 }),
  turqLit: paint('plaster', 0x62dfe0, { variance: 0.03 }),
  linenDeep: paint('plaster', 0x997f56, { variance: 0.04 }),
  linenMid: paint('plaster', 0xcbb07f, { variance: 0.04 }),
  linenLit: paint('plaster', 0xebe0c0, { variance: 0.03 }),
  kiltGold: paint('metal', 0xd49f35, { variance: 0.03 }),
  ankhDeep: 0xb86d04,
  ankhMid: 0xffb31c,
  ankhCore: 0xfff5b0,
  eyeIris: 0xffcb2b,
  eyeLight: 0xfff599,
  eyeDark: 0xa65c04,
  eyePupil: 0x261202,
  eyeGlint: 0xfffff0,
});

const P_SANDSTONE = Object.freeze({
  ...P_OBSIDIAN,
  obsDeep: paint('ashlar', 0x6b4728, { courseH: 4, blockW: 5, plane: 'xy', variance: 0.04 }),
  obsMid: paint('ashlar', 0x9e6e3e, { courseH: 4, blockW: 5, plane: 'xy', variance: 0.04 }),
  obsLit: paint('ashlar', 0xd4a46a, { courseH: 4, blockW: 5, plane: 'xy', variance: 0.04 }),
  sandTrim: paint('ashlar', 0x4f3524, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  turqDeep: paint('plaster', 0x1b2c66, { variance: 0.04 }),
  turqMid: paint('plaster', 0x2f51a8, { variance: 0.04 }),
  turqLit: paint('plaster', 0x7398eb, { variance: 0.03 }),
  goldDeep: paint('metal', 0x874e38, { variance: 0.03 }),
  goldMid: paint('metal', 0xc7805c, { variance: 0.03 }),
  goldLit: paint('metal', 0xf2c29d, { variance: 0.02 }),
  linenDeep: paint('plaster', 0x1f1e29, { variance: 0.04 }),
  linenMid: paint('plaster', 0x353345, { variance: 0.04 }),
  linenLit: paint('plaster', 0x57536e, { variance: 0.03 }),
  ankhDeep: 0x0b7d85,
  ankhMid: 0x38e8dc,
  ankhCore: 0xd9fffb,
  eyeIris: 0x3de8db,
  eyeLight: 0xbafff8,
  eyeDark: 0x0b6b73,
  eyePupil: 0x042629,
});

export function buildAmberJackalTombWardenVisual(ctx = {}) {
  const form = ctx.look?.form || 'obsidian_turquoise';
  const pal = form === 'sandstone_lapis' ? P_SANDSTONE : P_OBSIDIAN;

  return buildDelveBossRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: BOSS_BIPED_ACTIONS,
    limits: DEFAULT_BOSS_BIPED_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    animCfg: { heaveMul: 0.24, speed: 2.20, swingMul: 1.0 },
    sculpt(part) {
      // 1. Torso: tall obsidian torso, turquoise-and-gold pleated nemes collar, royal kilt & glowing solar-gold chest ankh (4 draws)
      part('torso', 'root', [0, 38, 0], [-20, 14, -12], [21, 63, 13], 'ashlar', ({ torsoLoft, box, ellipsoid }) => {
        // Regal broad-shouldered, narrow-waisted obsidian-stone tomb guardian torso
        torsoLoft(
          [
            { y: 26, z: 0.0, rx: 8.6, rz: 6.2 },
            { y: 36, z: 0.3, rx: 10.4, rz: 6.9 },
            { y: 46, z: 0.6, rx: 13.4, rz: 8.0 },
            { y: 55, z: 0.4, rx: 14.8, rz: 8.4 },
            { y: 59, z: 0.2, rx: 9.8, rz: 7.0 },
          ],
          (x, y, z) => {
            if (y <= 32 && Math.abs(x - 0.5) >= 6.8) return pal.sandTrim(x, y, z);
            if (z >= 6 && y >= 38 && y <= 50) return pal.obsDeep(x, y, z); // clean dark contrast field behind ankh
            return hash3(x, y, z, 37) > 0.66 ? pal.obsLit(x, y, z) : pal.obsMid(x, y, z);
          },
          'ashlar',
          2.35,
        );

        // Sandstone-and-obsidian waist corset band anchoring the royal kilt
        box(-10, 29, -7, 11, 33, 8, (x, y, z) => (
          y === 33 || y === 29 ? pal.goldLit(x, y, z) : (Math.abs(x - 0.5) <= 2.5 && z >= 7 ? pal.goldMid(x, y, z) : pal.obsDeep(x, y, z))
        ), 'ashlar');

        // Iconic Pleated Turquoise-and-Gold Nemes Broad Collar (`glaze`) sweeping over shoulders & upper chest/back!
        ellipsoid(0.5, 55.5, 0.4, 16.5, 4.6, 10.2, (x, y, z, _nx, ny) => {
          if (ny < -0.58) return null;
          if (z >= 6 && y <= 53 && Math.abs(x - 0.5) <= 6.2) return null; // carve clear chest frame above ankh!
          const r = Math.hypot((x - 0.5) * 0.72, z - 0.4);
          const ang = Math.atan2(z - 0.4, (x - 0.5) * 0.72);
          const pleatGold = Math.abs(Math.sin(ang * 10)) > 0.80;
          const rimRing = r > 10.8 || y >= 58 || y <= 52.2;
          if (rimRing || pleatGold) return pal.goldLit(x, y, z);
          return r > 7.8 ? pal.turqLit(x, y, z) : (r > 5.0 ? pal.turqMid(x, y, z) : pal.turqDeep(x, y, z));
        }, 'glaze');
        // Raised turquoise-and-gold falcon-wing shoulder flanges flanking upper arms
        for (const s of [-1, 1]) {
          box(s < 0 ? -19 : 12, 51, -6, s < 0 ? -11 : 20, 56, 7, (x, y, z) => (
            y >= 55 || Math.abs(z) >= 5.5 ? pal.goldLit(x, y, z) : (Math.round(z) % 3 === 0 ? pal.goldMid(x, y, z) : pal.turqMid(x, y, z))
          ), 'glaze');
        }

        // Royal Pleated Shendyt Kilt (`fabric`) + long central golden ceremonial apron tabard!
        for (let y = 16; y <= 29; y += 1) {
          const t = (29 - y) / 13;
          const halfW = 9.4 + t * 2.2;
          const x0 = Math.round(0.5 - halfW);
          const x1 = Math.round(0.5 + halfW);
          const z0 = Math.round(-7.0 - t * 1.4);
          const z1 = Math.round(7.0 + t * 1.4);
          for (let z = z0; z <= z1; z += 1) {
            for (let x = x0; x <= x1; x += 1) {
              const isEdge = x === x0 || x === x1 || z === z0 || z === z1;
              if (!isEdge && y <= 24) continue;
              const pleat = Math.abs(Math.round(x)) % 2 === 0;
              let col;
              if (y === 29 || y <= 17) col = pal.kiltGold(x, y, z);
              else if (pleat) col = pal.linenLit(x, y, z);
              else col = hash3(x, y, z, 67) > 0.5 ? pal.linenMid(x, y, z) : pal.linenDeep(x, y, z);
              box(x, y, z, x, y, z, col, 'fabric');
            }
          }
        }
        // Central pleated golden royal apron tabard hanging between knees (`y = 14..31`, even minY = 14!)
        box(-3, 14, 7, 4, 30, 10, (x, y, z) => {
          const dx = Math.abs(x - 0.5);
          if (y <= 15 || y >= 29 || dx >= 2.6) return pal.goldLit(x, y, z);
          if (dx <= 1.0 && y >= 18 && y <= 26) return pal.turqMid(x, y, z);
          return pal.kiltGold(x, y, z);
        }, 'fabric');
        // Matching rear pleated sash panel
        box(-3, 17, -10, 4, 29, -7, (x, y, z) => (
          y <= 18 || Math.abs(x - 0.5) >= 2.6 ? pal.goldLit(x, y, z) : pal.linenMid(x, y, z)
        ), 'fabric');

        // Contoured Obsidian Pectoral Relief & Recessed Solar-Gold Ankh Inlay (zero flat chest billboard!)
        // Sculpted golden pectoral chevron straps framing a recessed dark obsidian sternum channel
        for (let y = 34; y <= 50; y += 1) {
          const t = (y - 34) / 16;
          const halfW = Math.round(3.0 + Math.sin(t * Math.PI) * 3.8);
          for (let x = Math.round(0.5 - halfW); x <= Math.round(0.5 + halfW); x += 1) {
            const dx = Math.abs(x - 0.5);
            if (dx >= halfW - 1.0 || y === 34 || y === 50) {
              box(x, y, 7, x, y, 9, (px, py, pz) => (pz >= 9 ? pal.goldLit(px, py, pz) : pal.goldMid(px, py, pz)), 'ashlar');
            } else {
              box(x, y, 7, x, y, 8, pal.obsDeep, 'ashlar');
            }
          }
        }
        // Flush-recessed slender glowing solar-gold ankh inlay (`z = 8..9`, crisp at LOD0 & LOD1!)
        box(0, 36, 8, 1, 43, 9, (_x, _y, pz) => (pz >= 9 ? pal.ankhCore : pal.ankhMid), 'emissive_rune');
        box(-3, 42, 8, 4, 43, 9, (x, _y, pz) => (
          pz >= 9 && Math.abs(x - 0.5) <= 2.5 ? pal.ankhCore : pal.ankhMid
        ), 'emissive_rune');
        box(-2, 44, 8, 3, 45, 9, (_x, _y, pz) => (pz >= 9 ? pal.ankhCore : pal.ankhMid), 'emissive_rune');
        box(-2, 48, 8, 3, 49, 9, (_x, _y, pz) => (pz >= 9 ? pal.ankhCore : pal.ankhMid), 'emissive_rune');
        box(-2, 46, 8, -1, 47, 9, (_x, _y, pz) => (pz >= 9 ? pal.ankhCore : pal.ankhMid), 'emissive_rune');
        box(2, 46, 8, 3, 47, 9, (_x, _y, pz) => (pz >= 9 ? pal.ankhCore : pal.ankhMid), 'emissive_rune');

        // Sculpted Obsidian-and-Gold Dorsal Spine Ridge & Recessed Sun-Channel Slits (replaces protruding back cube!)
        for (let y = 35; y <= 50; y += 1) {
          const t = (y - 35) / 15;
          const halfW = Math.round(2.4 + Math.sin(t * Math.PI) * 3.0);
          box(Math.round(0.5 - halfW), y, -9, Math.round(0.5 + halfW), y, -7, (x, py, z) => (
            Math.abs(x - 0.5) >= halfW - 1.0 || py % 5 === 0 ? pal.goldMid(x, py, z) : pal.obsDeep(x, py, z)
          ), 'ashlar');
          // Raised golden dorsal spine vertebra crest (`z = -10`, preserving exact Z bounds!)
          if (y >= 39 && y <= 48 && y % 3 !== 0) {
            box(0, y, -10, 1, y, -9, pal.goldLit, 'ashlar');
          }
        }
        // Narrow recessed golden solar-spine inlay slits flanking the dorsal vertebra ridge (`z = -9..-8`)
        box(-2, 40, -9, -1, 47, -8, (_x, py, pz) => (py >= 42 && py <= 45 && pz <= -9 ? pal.ankhCore : pal.ankhMid), 'emissive_rune');
        box(2, 40, -9, 3, 47, -8, (_x, py, pz) => (py >= 42 && py <= 45 && pz <= -9 ? pal.ankhCore : pal.ankhMid), 'emissive_rune');
      });

      // 2. Head: sculpted obsidian jackal skull, elongated snout, tall gilt-edged ears, pleated turquoise nemes & golden eyes (3 draws)
      part('head', 'torso', [0, 58, 0], [-12, 56, -12], [13, 87, 21], 'ashlar', ({ box, rod, placeSymmetricCorneaEyes }) => {
        // Regal obsidian jackal neck rising smoothly into cranium
        box(-4, 57, -3, 5, 63, 5, (x, y, z) => (
          y <= 59 && z >= 4 ? pal.goldMid(x, y, z) : pal.obsMid(x, y, z)
        ), 'ashlar');
        // Sleek sculpted jackal cranium (`z = -5..10`, tall enough for 4x4x2 unobstructed eyes!)
        box(-6, 61, -5, 7, 72, 10, (x, y, z) => (
          y >= 70 || (Math.abs(x - 0.5) <= 1.5 && z >= 8) ? pal.goldLit(x, y, z) : (z >= 7 ? pal.obsLit(x, y, z) : pal.obsMid(x, y, z))
        ), 'ashlar');
        // Long sleek Anubian jackal snout projecting forward BELOW eyes (`y <= 63`, Z up to 19 odd!)
        box(-4, 59, 9, 5, 62, 19, (x, y, z) => (
          z >= 17 && y >= 60 ? pal.obsDeep(x, y, z) : (y === 59 ? pal.goldMid(x, y, z) : (z >= 13 ? pal.obsMid(x, y, z) : pal.obsLit(x, y, z)))
        ), 'ashlar');
        // Tapered lower mandible & golden chin band
        box(-3, 57, 8, 4, 59, 17, (x, y, z) => (
          y === 57 ? pal.goldLit(x, y, z) : pal.obsDeep(x, y, z)
        ), 'ashlar');
        // Royal golden uraeus cobra brow band (`y = 68..70`, recessed strictly behind eye plane `z <= 9`!)
        box(-6, 68, 4, 7, 70, 9, pal.goldLit, 'ashlar');
        box(-1, 68, 10, 2, 74, 12, pal.goldLit, 'ashlar'); // uraeus crest rising between ears

        // Tall Iconic Pointed Gilt-Edged Jackal Ears soaring to `Y = 85` odd (`maxY = 85` -> 0.00% drift!)
        for (const s of [-1, 1]) {
          const mx = (x) => (s < 0 ? x : 1 - x);
          for (let h = 0; h <= 16; h += 1) {
            const y = 69 + h;
            const halfW = Math.max(0.6, 2.5 - h * 0.12);
            const cx = mx(-4.8 - h * 0.05);
            const x0 = Math.round(cx - halfW);
            const x1 = Math.round(cx + halfW);
            const zFront = Math.round(2 - h * 0.04);
            const zBack = Math.round(-2 - h * 0.04);
            box(x0, y, zBack, x1, y, zFront, (x, _py, z) => {
              const isOuterEdge = x === x0 || x === x1 || h >= 14;
              if (isOuterEdge) return pal.goldLit(x, y, z);
              if (z === zFront && h >= 2 && h <= 11 && x !== x0 && x !== x1) return pal.sandTrim(x, y, z);
              return pal.obsDeep(x, y, z);
            }, 'ashlar');
          }
          // Solid ear root socket uniting ears cleanly onto skull
          box(mx(-6), 68, -2, mx(-3), 72, 2, (x, y, z) => (
            x === mx(-6) || x === mx(-3) ? pal.goldMid(x, y, z) : pal.obsMid(x, y, z)
          ), 'ashlar');
        }

        // Iconic Pleated Turquoise-and-Gold Nemes Headcloth flaring laterally & cascading down neck (`glaze`)
        box(-9, 64, -7, 10, 71, 2, (x, y, z) => {
          const stripe = (Math.round(y) + (z <= -5 ? 0 : 1)) % 3 === 0;
          if (Math.abs(x - 0.5) >= 8.2) return pal.goldLit(x, y, z);
          return stripe ? pal.goldLit(x, y, z) : pal.turqMid(x, y, z);
        }, 'glaze');
        // Sweeping front-side pleated nemes lappets framing jaw (`z = 0..5`, never near eyes!)
        for (const s of [-1, 1]) {
          const x0 = s < 0 ? -10 : 6;
          const x1 = s < 0 ? -5 : 11;
          box(x0, 56, -2, x1, 67, 4, (x, y, z) => (
            y % 3 === 0 ? pal.goldLit(x, y, z) : (y <= 57 ? pal.goldMid(x, y, z) : pal.turqLit(x, y, z))
          ), 'glaze');
        }
        // Rear trapezoidal nemes tail draping cleanly into collar (`z = -10..-6`)
        box(-6, 56, -10, 7, 68, -6, (x, y, z) => (
          y % 3 === 0 || Math.abs(x - 0.5) >= 5.2 ? pal.goldLit(x, y, z) : pal.turqDeep(x, y, z)
        ), 'glaze');

        // Piercing symmetric solar-gold jackal eyes (`eye_cornea`, 4x4x2 even-bin aligned around x = 0.5, z = 10..11!)
        placeSymmetricCorneaEyes({
          xInnerEven: 2,
          yEven: 64,
          zEven: 10,
          width: 4,
          height: 4,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_luminous',
        });
      });

      // 3. Left Arm: sleek obsidian arm + gleaming golden royal armlet & ceremonial wrist bracer (2 draws)
      part('arm_L', 'torso', [-14, 52, 0], [-24, 18, -8], [-9, 56, 13], 'ashlar', ({ rod, box }) => {
        rod(
          [
            [-14, 52, 0, 3.8],
            [-17, 41, 1, 3.3],
            [-19, 30, 4, 3.2],
            [-19, 23, 8, 3.0],
          ],
          (x, y, z) => (z >= 4 ? pal.obsLit(x, y, z) : pal.obsMid(x, y, z)),
          'ashlar',
        );
        // Sculpted golden royal bicep armlet, turquoise-inlaid royal bracer (`minX = -24` even!) & sleek obsidian fist
        box(-22, 40, -3, -13, 44, 5, pal.goldLit, 'brass');
        box(-24, 24, 4, -15, 32, 12, (x, y, z) => (
          y === 31 || y === 25 || z >= 11 ? pal.goldLit(x, y, z) : (y % 2 === 0 ? pal.turqMid(x, y, z) : pal.goldMid(x, y, z))
        ), 'brass');
        box(-21, 19, 6, -17, 24, 11, pal.obsMid, 'ashlar');
      });

      // 4. Right Arm: obsidian arm + golden bracer + towering Solar-Disc Khopesh-Halberd Staff (2 draws, `maxX = 25`, `maxZ = 21` odd!)
      part('arm_R', 'torso', [15, 52, 0], [10, 8, -10], [27, 81, 23], 'ashlar', ({ rod, box, runeRing }) => {
        rod(
          [
            [15, 52, 0, 3.8],
            [18, 41, 1, 3.3],
            [20, 30, 4, 3.2],
            [20, 23, 8, 3.0],
          ],
          (x, y, z) => (z >= 4 ? pal.obsLit(x, y, z) : pal.obsMid(x, y, z)),
          'ashlar',
        );
        box(14, 40, -3, 23, 44, 5, pal.goldLit, 'brass');
        box(16, 24, 4, 25, 32, 12, (x, y, z) => (
          y === 31 || y === 25 || z >= 11 ? pal.goldLit(x, y, z) : (y % 2 === 0 ? pal.turqMid(x, y, z) : pal.goldMid(x, y, z))
        ), 'brass');
        box(18, 19, 6, 22, 24, 11, pal.obsMid, 'ashlar');
        // Tall burnished golden royal Was-Scepter / Khopesh-Halberd (`y = 8..79` odd, `maxX = 25`, `maxZ = 21`!)
        box(20, 8, 7, 23, 69, 10, (x, y, z) => (
          y % 9 === 0 ? pal.goldLit(x, y, z) : pal.goldDeep(x, y, z)
        ), 'brass');
        box(19, 8, 6, 25, 12, 11, pal.goldLit, 'brass');
        // Sweeping curved golden khopesh sickle blade projecting forward (`z = 9..21` odd!)
        rod(
          [
            [21.5, 52, 9, 2.0],
            [21.5, 56, 15, 2.1],
            [21.5, 62, 19.5, 2.0],
            [21.5, 68, 17, 1.8],
            [21.5, 71, 12, 1.6],
          ],
          (_x, _y, _z, _nx, _ny, _nz, t) => (t > 0.55 ? pal.goldLit : pal.goldMid),
          'brass',
        );
        // Sculpted golden solar-disc & crescent halo atop the staff (`maxY = 79` odd!)
        runeRing(21.5, 72.5, 8.5, 5.2, 3.0, 1.2, 'yz', (_x, y) => (
          y >= 73 ? pal.goldLit : pal.goldMid
        ), 'brass');
        box(20, 69, 6, 23, 76, 11, pal.goldLit, 'brass');
      });

      // 5-6. Muscular obsidian statue legs with gilt knee bands & ground-flush royal sandals (`y = 0..2`, 1 draw each -> 13 total!)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 6.0;
        const xLo = s < 0 ? -12 : 2;
        const xHi = s < 0 ? -1 : 13;
        part(legName, 'torso', [cx, 26, 0], [xLo, 0, -8], [xHi, 29, 11], 'ashlar', ({ rod, box }) => {
          rod(
            [
              [cx, 27.0, 0.0, 4.1],
              [cx, 17.0, 0.5, 3.7],
              [cx, 8.0, 0.0, 3.3],
              [cx, 2.5, 0.5, 3.4],
            ],
            (x, y, z) => (
              y === 15 || y === 16 || y === 5 || y === 6
                ? pal.goldLit(x, y, z)
                : (y <= 14 && y >= 7 && z >= 1 ? pal.sandTrim(x, y, z) : pal.obsMid(x, y, z))
            ),
            'ashlar',
          );
          // Gilt knee boss & royal ankle strap
          box(cx - 3, 14, 3, cx + 3, 18, 6, pal.goldLit, 'ashlar');
          // Grounded obsidian-and-gold royal sandal (`y = 0..2`, maxZ = 9 odd!)
          box(cx - 3.5, 0, -4, cx + 3.5, 2, 9, (x, y, z) => (
            y === 0 || (y === 2 && z >= 6) ? pal.goldLit(x, y, z) : pal.obsDeep(x, y, z)
          ), 'ashlar');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildDelveBossEntry({
  id: ASSET_ID,
  name: '琥珀墓域胡狼圣守',
  nameEn: 'Amber Jackal Tomb Warden',
  lore: '伫立于阳尖苏丹国琥珀峡谷黄沙陵寝深处的黑曜胡狼圣卫。高耸金边胡狼双耳直指穹顶，松石金纹宽领与王室褶裙之下，胸前燃烧着永恒的炽金安卡圣徽，执掌太阳圆盘弯刃权杖审判侵入陵墓者。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['amber_canyon_badlands', 'sunspire_dunes', 'red_mesa', 'desert_colonnade_ruins'],
  delveTheme: DELVE_THEME,
  bossTier: BOSS_TIER,
  rigCategory: 'biped',
  sizeTier: 'sanctum_boss_jackal',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.85, y: 0, z: -0.544 }),
    max: Object.freeze({ x: 0.85, y: 2.924, z: 0.544 }),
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
      tag: 'amber_jackal_tomb_warden_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.85, y: 0, z: -0.54 }),
        max: Object.freeze({ x: 0.85, y: 2.92, z: 0.54 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'boss', 'delve', 'sanctum', 'jackal', 'tomb', 'obsidian', 'gold', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 4,
    rewardCategory: 'armor_relic',
    climateTags: ['arid', 'canyon'],
    sourceEventTags: ['delve_sanctum_boss_encounter', 'sunspire_jackal_necropolis'],
  },
  combatStats: {
    level: 15,
    maxHp: 1310,
    ac: 18,
    speed: 9.0,
    abilities: { STR: 20, DEX: 17, CON: 20, INT: 14, WIS: 17, CHA: 15 },
    actions: ['solar_khopesh_sweep', 'ankh_judgment_ray', 'amber_sands_verdict'],
    xpReward: 6000,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.34 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.20, y: -0.86, z: 0.30 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: BOSS_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#15141e', eyelidHex: '#262336' },
    mouth: { bone: 'head', lipHex: '#d69f34', backingHex: '#15141e' },
    overlays: { eyeGlow01: 0.98, eyeGlowHex: '#ffcb2b' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'ashlar', secondary: 'glaze', fixed: 'emissive_rune' },
  buildVisual: buildAmberJackalTombWardenVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
