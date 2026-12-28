/**
 * @file src/content/packs/fauna/delve_wardens_and_sanctum_bosses/crt_dlv_cinder_ironhorn_minotaur_warden.js
 * Cinder Ironhorn Minotaur Warden (`crt_dlv_cinder_ironhorn_minotaur_warden`).
 * Biome: `volcanic_ashfall`, Polity: `cinder_abyss`, Rarity: 4 (vs = 0.036m).
 *
 * Towering volcanic labyrinth minotaur sanctum warden:
 * - Massive hunched bull torso (`fur`) clad in riveted bronze pauldrons (`brass`
 *   with iron-dark stud accents), brass-buckled war-belt, bronze-trimmed loin
 *   tassets, and a blazing ember horned-sigil chest brand + dorsal furnace rune
 *   (`emissive_rune`, 2-3 vox thick for crisp LOD1 survival).
 * - Sculpted fierce bull head with sweeping forged-iron horns curving outward
 *   and skyward (`iron`), heavy brass nose-ring, furrowed brow ridge flush with
 *   eyes, and fierce luminous golden eyes (`eye_cornea`, 4x2x2 even-bin symmetric).
 * - Heavy forged-iron bracers/gauntlets on both arms, massive double-headed
 *   forged-iron labyrinth labrys axe on `arm_R`, and muscular cloven bull legs
 *   shod in riveted iron greaves and ground-flush hooves (`y = 0..2`).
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

export const ASSET_ID = 'crt_dlv_cinder_ironhorn_minotaur_warden';
export const BIOME_ID = 'volcanic_ashfall';
export const POLITY_ID = 'cinder_abyss';
export const BELT_ID = 'volcanic_frontier';
export const DELVE_THEME = 'cinder_labyrinth_foundry';
export const BOSS_TIER = 'sanctum_warden';
export const VOXEL_SIZE_METERS = 0.036;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'iron', 'brass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bovid_labyrinth_warden',
  archetype: 'ironhorn_minotaur_boss',
  intelligenceTier: 'Cunning',
  dignityTier: 'SanctumBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.96,
  moodTint: Object.freeze([1.0, 0.72, 0.14]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xInnerEven: 2,
  yEven: 62,
  zEven: 10,
  width: 4,
  height: 4,
  depth: 2,
  headPivotX: 0,
  headPivotY: 56,
  headPivotZ: 2,
  vs: VS,
  irisHex: '#ffbe1f',
  eyelidHex: '#3c251c',
  pupilShape: 'Slit',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.72,
  sway: 0.038,
  lateral: 0.016,
  counter: 0.06,
  breathHz: 0.24,
  breath: 0.012,
  curiosity: 0.12,
  windup: 0.50,
  strike: 0.22,
  recovery: 0.50,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'minotaur_ashfall_iron_bronze',
    look: Object.freeze({ form: 'ashfall_bronze', biome: BIOME_ID }),
    summaryZh: '灰烬铁角牛头狱守：焦褐巨牛体魄、锻铁弯曲巨角、铆钉青铜肩甲、黄铜鼻环与烈焰胸印',
  }),
  Object.freeze({
    id: 'minotaur_cinder_obsidian_verdigris',
    look: Object.freeze({ form: 'obsidian_verdigris', biome: 'caldera_rim' }),
    summaryZh: '熔渊玄铁牛头狱守：黑灰玄武兽躯、寒银战角、铜绿古铜肩甲与绯红炽焰胸印',
  }),
]);

const P_BRONZE = Object.freeze({
  hideDeep: paint('plaster', 0x261a16, { variance: 0.05 }),
  hideMid: paint('plaster', 0x452d25, { variance: 0.05 }),
  hideLit: paint('plaster', 0x6a473a, { variance: 0.04 }),
  maneDark: paint('plaster', 0x1b1514, { variance: 0.05 }),
  bronzeDeep: paint('metal', 0x6e481e, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xb67d2e, { variance: 0.04 }),
  bronzeLit: paint('metal', 0xebb95e, { variance: 0.03 }),
  ironDeep: paint('metal', 0x252a33, { variance: 0.04 }),
  ironMid: paint('metal', 0x4a5361, { variance: 0.04 }),
  ironLit: paint('metal', 0x8d99ad, { variance: 0.03 }),
  noseBrassDeep: paint('metal', 0x8f6218, { variance: 0.03 }),
  noseBrassLit: paint('metal', 0xffd65e, { variance: 0.02 }),
  emberDeep: 0xb83104,
  emberMid: 0xff6b12,
  emberCore: 0xfff0a3,
  eyeIris: 0xffbe1f,
  eyeLight: 0xfff28a,
  eyeDark: 0xa34d04,
  eyePupil: 0x2e1203,
  eyeGlint: 0xfffce8,
});

const P_VERDIGRIS = Object.freeze({
  ...P_BRONZE,
  hideDeep: paint('plaster', 0x18181f, { variance: 0.05 }),
  hideMid: paint('plaster', 0x2d2e38, { variance: 0.05 }),
  hideLit: paint('plaster', 0x4b4e5c, { variance: 0.04 }),
  maneDark: paint('plaster', 0x101014, { variance: 0.04 }),
  bronzeDeep: paint('metal', 0x275049, { variance: 0.04 }),
  bronzeMid: paint('metal', 0x498578, { variance: 0.04 }),
  bronzeLit: paint('metal', 0x88c4b4, { variance: 0.03 }),
  ironDeep: paint('metal', 0x3b3e47, { variance: 0.04 }),
  ironMid: paint('metal', 0x737987, { variance: 0.04 }),
  ironLit: paint('metal', 0xbcc4d6, { variance: 0.03 }),
  emberDeep: 0x9c0e2a,
  emberMid: 0xff2b4f,
  emberCore: 0xffd9de,
  eyeIris: 0xff6229,
  eyeLight: 0xffcf94,
  eyeDark: 0x8f1a06,
  eyePupil: 0x260803,
});

export function buildCinderIronhornMinotaurWardenVisual(ctx = {}) {
  const form = ctx.look?.form || 'ashfall_bronze';
  const pal = form === 'obsidian_verdigris' ? P_VERDIGRIS : P_BRONZE;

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
    animCfg: { heaveMul: 0.30, speed: 2.05, swingMul: 0.94 },
    sculpt(part) {
      // 1. Torso: towering bull cuirass, riveted bronze pauldrons, war-belt & molten-ember chest brand (3 draws)
      part('torso', 'root', [0, 36, 0], [-26, 16, -16], [27, 63, 15], 'fur', ({ torsoLoft, box, ellipsoid }) => {
        torsoLoft(
          [
            { y: 24, z: 0.0, rx: 9.2, rz: 6.4 },
            { y: 33, z: 0.6, rx: 10.6, rz: 7.4 },
            { y: 43, z: 1.2, rx: 15.8, rz: 9.6 },
            { y: 53, z: 0.9, rx: 17.8, rz: 10.0 },
            { y: 60, z: 0.2, rx: 12.6, rz: 8.2 },
          ],
          (x, y, z) => {
            if (y >= 56 && z <= 0) return pal.maneDark(x, y, z);
            if (y <= 29) return pal.hideDeep(x, y, z);
            if (z >= 6 && y >= 40) return pal.hideLit(x, y, z);
            return hash3(x, y, z, 31) > 0.62 ? pal.hideDeep(x, y, z) : pal.hideMid(x, y, z);
          },
          'fur',
          2.2,
        );

        // Sculpted muscular bull pectorals & ribcage contour flanking recessed sternum
        for (const s of [-1, 1]) {
          const px = s < 0 ? -6.5 : 7.5;
          ellipsoid(px, 46.5, 6.2, 6.8, 5.4, 4.4, (x, y, z) => (
            y >= 49 || z >= 9 ? pal.hideLit(x, y, z) : (y <= 43 ? pal.hideDeep(x, y, z) : pal.hideMid(x, y, z))
          ), 'fur');
        }

        // Heavy hunched dorsal bull trapezius mane hump
        ellipsoid(0.5, 57.5, -2.5, 10.5, 6.2, 8.2, (x, y, z) => (
          y >= 61 ? pal.maneDark(x, y, z) : pal.hideDeep(x, y, z)
        ), 'fur');

        // Heavy leather-and-bronze war-belt + hanging front/rear bronze-edged loin tassets
        box(-11, 20, -7, 12, 26, 7, pal.hideDeep, 'fur');
        box(-12, 25, -8, 13, 29, 9, (x, y, z) => (
          y === 25 || y === 29 || (Math.abs(x - 0.5) <= 3.5 && z >= 8)
            ? pal.bronzeLit(x, y, z)
            : pal.bronzeMid(x, y, z)
        ), 'brass');
        // Central belt labyrinth buckle boss
        box(-3, 24, 9, 4, 30, 11, (x, y, z) => (
          Math.abs(x - 0.5) <= 1.2 && y >= 26 && y <= 28 ? pal.ironDeep(x, y, z) : pal.bronzeLit(x, y, z)
        ), 'brass');
        for (const tx of [-7.5, 0.5, 8.5]) {
          box(tx - 3, 16, 6, tx + 3, 24, 8, (x, y, z) => (
            y <= 17 || Math.abs(x - tx) >= 2.5 ? pal.bronzeLit(x, y, z) : pal.bronzeMid(x, y, z)
          ), 'brass');
          box(tx - 3, 17, -8, tx + 3, 24, -6, (x, y, z) => (
            y <= 18 ? pal.bronzeMid(x, y, z) : pal.bronzeDeep(x, y, z)
          ), 'brass');
        }

        // Riveted Layered Bronze Pauldrons (bold boss shoulders with dark iron-tinted rivets!)
        for (const s of [-1, 1]) {
          const cx = s < 0 ? -18.0 : 19.0;
          ellipsoid(cx, 53.0, 0.5, 7.6, 6.2, 8.8, (x, y, z, _nx, ny) => {
            if (ny < -0.35) return null;
            const rivet = ((Math.round(Math.abs(x - cx)) % 3 === 0) && (Math.round(Math.abs(z)) % 4 === 0) && ny > 0.35);
            if (rivet) return pal.ironDeep(x, y, z);
            if (y >= 56 || Math.abs(z) >= 7.5) return pal.bronzeLit(x, y, z);
            return pal.bronzeMid(x, y, z);
          }, 'brass');
          // Rim collar plates & spiked pauldron crest
          box(s < 0 ? -24 : 15, 48, -6, s < 0 ? -14 : 25, 51, 7, pal.bronzeDeep, 'brass');
          box(s < 0 ? -21 : 18, 59, -1, s < 0 ? -17 : 22, 62, 2, pal.ironLit, 'brass');
        }

        // Sculpted Forged-Bronze Crossed War-Harness, V-Gorget & Recessed Molten-Ember Chest Fissures
        // (Zero protruding billboard/cube hack: narrow glowing forge veins recessed cleanly inside contoured bronze ribs!)
        // Crossed diagonal riveted bronze chest baldric straps anchoring pauldrons to war-belt
        for (let y = 29; y <= 55; y += 1) {
          const t = (y - 29) / 26;
          const sx = 2.0 + t * 11.2;
          const zSurf = Math.round(7.8 + Math.sin(t * Math.PI) * 2.2);
          for (const s of [-1, 1]) {
            const cx = Math.round(0.5 + s * sx);
            box(cx - 1, y, zSurf - 1, cx + 1, y, zSurf, (x, py, z) => (
              py % 4 === 0 && x === cx ? pal.ironDeep(x, py, z) : (z === zSurf ? pal.bronzeLit(x, py, z) : pal.bronzeMid(x, py, z))
            ), 'brass');
            // Matching rear shoulder-harness straps
            const zBack = Math.round(-7.6 - Math.sin(t * Math.PI) * 2.0);
            box(cx - 1, y, zBack, cx + 1, y, zBack + 1, (x, py, z) => (
              py % 4 === 0 && x === cx ? pal.ironDeep(x, py, z) : pal.bronzeDeep(x, py, z)
            ), 'brass');
          }
        }
        // Sculpted contoured bronze furnace-collar gorget & arched bull-sternum crest framing recessed ember veins
        for (let y = 34; y <= 53; y += 1) {
          const t = (y - 34) / 19;
          const halfW = Math.round(3.5 + Math.sin(t * Math.PI) * 4.8);
          const zRidge = y >= 48 || y <= 36 ? 10 : 9;
          for (let x = Math.round(0.5 - halfW); x <= Math.round(0.5 + halfW); x += 1) {
            const dx = Math.abs(x - 0.5);
            const isRim = dx >= halfW - 1.2 || y <= 35 || y >= 52;
            const isCenterRib = dx <= 1.2 && (y === 42 || y === 43 || y === 48 || y === 49);
            if (isRim || isCenterRib) {
              box(x, y, 8, x, y, zRidge + 1, (px, py, pz) => (
                pz >= zRidge + 1 ? pal.bronzeLit(px, py, pz) : pal.bronzeMid(px, py, pz)
              ), 'brass');
            } else {
              box(x, y, 8, x, y, 9, pal.ironDeep, 'brass');
            }
          }
        }
        // Crisp recessed molten-ember horned-sigil crevices (`emissive_rune` strictly flush/recessed at z = 8..9!)
        // Vertical central furnace cleft (`x = 0..1`, `y = 36..47`, bridged by bronze rib bars at y=42..43!)
        box(0, 36, 8, 1, 41, 9, (_x, py, pz) => (pz >= 9 && py >= 37 && py <= 40 ? pal.emberCore : pal.emberMid), 'emissive_rune');
        box(0, 44, 8, 1, 47, 9, (_x, py, pz) => (pz >= 9 ? pal.emberCore : pal.emberMid), 'emissive_rune');
        // Sweeping recessed horned-bull ember arch veins beneath pectoral bronze collar
        box(-4, 44, 8, -2, 45, 9, (_x, _y, pz) => (pz >= 9 ? pal.emberMid : pal.emberDeep), 'emissive_rune');
        box(3, 44, 8, 5, 45, 9, (_x, _y, pz) => (pz >= 9 ? pal.emberMid : pal.emberDeep), 'emissive_rune');
        box(-6, 46, 8, -4, 49, 9, (_x, py, pz) => (pz >= 9 && py >= 47 ? pal.emberCore : pal.emberMid), 'emissive_rune');
        box(5, 46, 8, 7, 49, 9, (_x, py, pz) => (pz >= 9 && py >= 47 ? pal.emberCore : pal.emberMid), 'emissive_rune');

        // Sculpted Dorsal Spine Plate Ridge & Recessed Vertical Furnace Vent Slits (zero protruding orange back brick!)
        for (let y = 34; y <= 54; y += 1) {
          const t = (y - 34) / 20;
          const halfW = Math.round(2.5 + Math.sin(t * Math.PI) * 3.5);
          const isSpinePlate = y % 4 === 0 || y % 4 === 1;
          box(Math.round(0.5 - halfW), y, -10, Math.round(0.5 + halfW), y, -8, (x, py, z) => (
            Math.abs(x - 0.5) <= 1.2 && isSpinePlate && z <= -10
              ? pal.bronzeLit(x, py, z)
              : (Math.abs(x - 0.5) >= halfW - 1 ? pal.bronzeMid(x, py, z) : pal.ironDeep(x, py, z))
          ), 'brass');
          // Raised forged-bronze spine vertebra boss reaching z = -11..-12 cleanly
          if (isSpinePlate && y >= 38 && y <= 50) {
            box(-1, y, -12, 2, y, -10, (x, py, z) => (z <= -12 ? pal.bronzeLit(x, py, z) : pal.bronzeMid(x, py, z)), 'brass');
          }
        }
        // Narrow recessed molten-ember vent slits glowing cleanly between dorsal spine plates (`z = -10..-9`)
        for (const vy of [38, 42, 46]) {
          box(-2, vy, -10, 3, vy + 1, -9, (x, _y, z) => (
            Math.abs(x - 0.5) <= 1.2 && z <= -10 ? pal.emberCore : pal.emberMid
          ), 'emissive_rune');
        }
      });

      // 2. Head: fierce bull skull, sweeping forged-iron horns, heavy brass nose-ring & golden eyes (3 draws)
      part('head', 'torso', [0, 56, 2], [-24, 54, -8], [25, 79, 19], 'fur', ({ box, rod, runeRing, placeSymmetricCorneaEyes }) => {
        // Broad muscular bull cranium & snout projecting forward cleanly BELOW eyes (`y <= 60`)
        box(-6, 56, -4, 7, 68, 10, (x, y, z) => (
          y >= 66 ? pal.maneDark(x, y, z) : (z >= 8 ? pal.hideLit(x, y, z) : pal.hideMid(x, y, z))
        ), 'fur');
        // Heavy protruding bull muzzle (nostrils + clenched jaw, stepped below eye plane)
        box(-5, 55, 10, 6, 60, 16, (x, y, z) => (
          z >= 15 && y >= 57 && y <= 59 && Math.abs(x - 0.5) >= 2.0 ? pal.maneDark(x, y, z) : (y >= 59 ? pal.hideLit(x, y, z) : pal.hideDeep(x, y, z))
        ), 'fur');
        // Bold jaw plate & mane beard tuft
        box(-4, 54, 6, 5, 56, 14, pal.maneDark, 'fur');
        // Heavy brow ridge recessed strictly behind front eye plane (`z <= 9`) so golden eyes shine cleanly at LOD0 & LOD1!
        box(-7, 66, 4, 8, 68, 9, pal.hideDeep, 'fur');
        box(-1, 61, 10, 2, 66, 11, pal.hideLit, 'fur');
        // Flanking bull ears tucked below horn bases
        for (const s of [-1, 1]) {
          box(s < 0 ? -10 : 7, 61, 1, s < 0 ? -6 : 11, 64, 5, pal.hideDeep, 'fur');
        }

        // Heavy Forged-Iron Sweeping Bull Horns (`iron`, arching wide to X[-22..23] and soaring to Y=79 odd!)
        for (const s of [-1, 1]) {
          const mx = (x) => (s < 0 ? x : 1 - x);
          rod(
            [
              [mx(-7), 65, 4, 3.0],
              [mx(-13), 65, 5, 2.7],
              [mx(-19), 69, 6, 2.3],
              [mx(-20), 75, 7, 1.9],
              [mx(-17), 78, 8, 1.5],
            ],
            (_x, _y, _z, _nx, _ny, _nz, t) => (
              t < 0.22 ? pal.bronzeMid : (t > 0.72 ? pal.ironLit : (t > 0.4 ? pal.ironMid : pal.ironDeep))
            ),
            'iron',
          );
          // Even-aligned soaring horn-tip cap (`maxY = 79` odd!)
          box(mx(-18), 76, 7, mx(-16), 79, 9, pal.ironLit, 'iron');
          // Bronze war-band collar near horn root
          box(mx(-10), 63, 3, mx(-7), 67, 7, pal.bronzeMid, 'iron');
        }

        // Heavy Dangling Brass Nose-Ring (`iron` PBR metalness tinted rich hammered brass to preserve 14 draws!)
        runeRing(0.5, 55.5, 16.5, 3.5, 1.9, 0.8, 'xy', (_x, y) => (
          y <= 53.5 ? pal.noseBrassLit : pal.noseBrassDeep
        ), 'iron');

        // Fierce symmetric golden `eye_cornea` eyes (4x4x2 even-bin aligned: y=62..65, z=10..11!)
        placeSymmetricCorneaEyes({
          xInnerEven: 2,
          yEven: 62,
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

      // 3. Left Arm: hulking bull bicep & riveted forged-iron siege gauntlet (2 draws)
      part('arm_L', 'torso', [-17, 50, 0], [-28, 16, -10], [-9, 54, 15], 'fur', ({ rod, box }) => {
        rod(
          [
            [-17, 50, 0, 5.0],
            [-21, 39, 1, 4.6],
            [-22, 28, 5, 4.6],
            [-22, 21, 9, 4.6],
          ],
          (x, y, z) => (z >= 4 ? pal.hideLit(x, y, z) : pal.hideMid(x, y, z)),
          'fur',
        );
        // Sculpted tapered riveted iron war-bracer, chamfered elbow flange (`minX = -28` even!) & articulated fist
        box(-26, 23, 4, -18, 32, 13, (x, y, z) => (
          y === 31 || y === 24 || z >= 12 ? pal.ironLit(x, y, z) : (y % 4 === 0 ? pal.bronzeMid(x, y, z) : pal.ironMid(x, y, z))
        ), 'iron');
        // Flared outer bronze-edged bracer vambrace fin (`minX = -28` exact)
        box(-28, 25, 6, -25, 31, 11, (x, y, z) => (x === -28 || y === 31 ? pal.bronzeLit(x, y, z) : pal.ironMid(x, y, z)), 'iron');
        // Sculpted curled siege gauntlet fist + knuckle plate ridge (`y = 18..23`)
        box(-26, 18, 5, -18, 23, 13, (x, y, z) => (
          y === 18 || z <= 6 ? pal.ironDeep(x, y, z) : (z >= 12 ? pal.ironLit(x, y, z) : pal.ironMid(x, y, z))
        ), 'iron');
        box(-25, 20, 13, -19, 23, 15, (x, y, z) => (x % 2 === 0 ? pal.ironLit(x, y, z) : pal.ironMid(x, y, z)), 'iron');
      });

      // 4. Right Arm: hulking arm + massive forged-iron labyrinth double-headed labrys axe (2 draws)
      part('arm_R', 'torso', [18, 50, 0], [10, 12, -12], [29, 69, 21], 'fur', ({ rod, box }) => {
        rod(
          [
            [18, 50, 0, 5.0],
            [22, 39, 1, 4.6],
            [23, 28, 5, 4.6],
            [23, 21, 9, 4.6],
          ],
          (x, y, z) => (z >= 4 ? pal.hideLit(x, y, z) : pal.hideMid(x, y, z)),
          'fur',
        );
        // Sculpted tapered forged-iron war-bracer, flared outer vambrace fin (`maxX = 29` odd!) & grip gauntlet
        box(19, 23, 4, 27, 32, 13, (x, y, z) => (
          y === 31 || y === 24 || z >= 12 ? pal.ironLit(x, y, z) : (y % 4 === 0 ? pal.bronzeMid(x, y, z) : pal.ironMid(x, y, z))
        ), 'iron');
        box(26, 25, 6, 29, 31, 11, (x, y, z) => (x === 29 || y === 31 ? pal.bronzeLit(x, y, z) : pal.ironMid(x, y, z)), 'iron');
        box(19, 18, 5, 27, 23, 13, (x, y, z) => (
          y === 18 || z <= 6 ? pal.ironDeep(x, y, z) : (z >= 12 ? pal.ironLit(x, y, z) : pal.ironMid(x, y, z))
        ), 'iron');
        // Towering forged-iron battle-axe haft running through fist up to axe head
        box(22, 12, 8, 25, 65, 11, (x, y, z) => (
          y % 7 === 0 ? pal.bronzeMid(x, y, z) : pal.ironDeep(x, y, z)
        ), 'iron');
        // Pommel cap
        box(21, 12, 7, 26, 15, 12, pal.bronzeLit, 'iron');
        // Dramatic Double-Headed Labyrinth Labrys Blade (`Z = 0..21`, odd maxZ = 21!)
        box(22, 48, 4, 25, 62, 15, pal.ironMid, 'iron');
        for (const dz of [-1, 1]) {
          const zEdge = dz > 0 ? 19 : 0;
          const zInner = dz > 0 ? 14 : 5;
          box(22, 46, Math.min(zEdge, zInner), 25, 64, Math.max(zEdge, zInner), (x, y, z) => (
            (dz > 0 ? z >= 18 : z <= 1) ? pal.ironLit(x, y, z) : pal.ironMid(x, y, z)
          ), 'iron');
          // Flared axe beard tips
          box(22, 44, dz > 0 ? 17 : 0, 25, 47, dz > 0 ? 21 : 3, pal.ironLit, 'iron');
          box(22, 63, dz > 0 ? 17 : 0, 25, 67, dz > 0 ? 21 : 3, pal.ironLit, 'iron');
        }
        // Axe spike finial
        box(22, 64, 8, 25, 69, 11, pal.bronzeLit, 'iron');
      });

      // 5-6. Muscular bull pillar legs, forged-iron greaves & iron-shod cloven hooves (`y = 0..2`)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 7.5;
        const xLo = s < 0 ? -14 : 2;
        const xHi = s < 0 ? -1 : 15;
        part(legName, 'torso', [cx, 24, 0], [xLo, 0, -10], [xHi, 27, 13], 'fur', ({ rod, box }) => {
          rod(
            [
              [cx, 25.0, 0.0, 4.8],
              [cx, 15.0, 1.5, 4.3],
              [cx, 7.0, -0.5, 3.9],
              [cx, 2.5, 1.0, 4.0],
            ],
            (x, y, z) => (y >= 16 ? pal.hideMid(x, y, z) : pal.hideDeep(x, y, z)),
            'fur',
          );
          // Riveted iron shin greaves & knee boss
          box(cx - 4, 6, 1, cx + 4, 16, 6, (x, y, z) => (
            y >= 14 || Math.abs(x - cx) >= 3.2 ? pal.ironLit(x, y, z) : pal.ironMid(x, y, z)
          ), 'iron');
          box(cx - 3, 13, 5, cx + 3, 18, 7, pal.bronzeMid, 'iron');
          // Cloven iron-shod bull hooves (2 solid toes at `y = 0..2` with cleft notch!)
          for (const ts of [-1, 1]) {
            const tx0 = Math.round(cx + (ts < 0 ? -4 : 0.8));
            const tx1 = Math.round(cx + (ts < 0 ? -0.8 : 4));
            box(tx0, 0, -4, tx1, 2, 9, (x, y, z) => (
              y === 0 ? pal.ironLit(x, y, z) : (z >= 7 ? pal.ironMid(x, y, z) : pal.ironDeep(x, y, z))
            ), 'iron');
          }
          // Solid rear heel dewclaw bridge linking both toes cleanly at `y = 0..3`
          box(cx - 4, 0, -5, cx + 4, 3, 2, pal.ironDeep, 'iron');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildDelveBossEntry({
  id: ASSET_ID,
  name: '烬渊铁角牛头狱守',
  nameEn: 'Cinder Ironhorn Minotaur Warden',
  lore: '镇守熔岩迷宫深处的庞然牛头圣卫。双枚弯如新月的锻铁巨角与沉重黄铜鼻环威压逼人，铆钉青铜肩甲之下烙印着炽烈熔烬圣徽，挥舞双刃迷宫巨斧劈裂来犯者。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['volcanic_ashfall', 'caldera_rim', 'cinder_charred_thicket'],
  delveTheme: DELVE_THEME,
  bossTier: BOSS_TIER,
  rigCategory: 'biped',
  sizeTier: 'sanctum_boss_minotaur',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.044, y: 0, z: -0.612 }),
    max: Object.freeze({ x: 1.044, y: 2.880, z: 0.612 }),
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
      tag: 'cinder_ironhorn_minotaur_warden_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.04, y: 0, z: -0.61 }),
        max: Object.freeze({ x: 1.04, y: 2.88, z: 0.61 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'boss', 'delve', 'sanctum', 'minotaur', 'volcanic', 'ironhorn', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 4,
    rewardCategory: 'weapon',
    climateTags: ['volcanic', 'ashfall'],
    sourceEventTags: ['delve_sanctum_boss_encounter', 'cinder_labyrinth_vault'],
  },
  combatStats: {
    level: 15,
    maxHp: 1380,
    ac: 18,
    speed: 8.5,
    abilities: { STR: 23, DEX: 12, CON: 22, INT: 9, WIS: 13, CHA: 11 },
    actions: ['ironhorn_goring_charge', 'labyrinth_labrys_cleave', 'ember_brand_quake'],
    xpReward: 6200,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.20, y: -0.78, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: BOSS_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#261a16', eyelidHex: '#452d25' },
    mouth: { bone: 'head', lipHex: '#b67d2e', backingHex: '#1b1514' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#ffbe1f' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fur', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildCinderIronhornMinotaurWardenVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
