/**
 * @file src/content/packs/fauna/delve_wardens_and_sanctum_bosses/crt_dlv_sunken_bell_drowned_reliquary_knight.js
 * Sunken Bell Drowned Reliquary Knight (`crt_dlv_sunken_bell_drowned_reliquary_knight`).
 * Biome: `coastal_saltmarsh_harbor`, Polity: `kingdom_greyharbor_south`, Rarity: 4 (vs = 0.034m).
 *
 * Towering deep-sea abbey relic knight sanctum warden:
 * - Verdigris-bronze diving-bell cuirass (`brass`) ribbed with dark sea-iron bands
 *   and framing a recessed glowing seafoam reliquary cross window (`emissive_rune`,
 *   even-bin aligned 2-3 vox thick for crisp LOD1 survival).
 * - Domed barred diving-bell helm with flared bronze collar rim, radial rivet ribs,
 *   crown belfry arch finial, bolted viewport ring, vertical/horizontal iron bars
 *   strictly framing (never occluding) glowing seafoam visor eyes (`eye_cornea`,
 *   4x4x2 even-bin symmetric around `x = 0.5`) and inner seafoam glow (`emissive_rune`).
 * - Asymmetric coral-and-barnacle shoulder plate (`scale`) rising off the left pauldron
 *   and flanking right rim ridge, paired with a calcified coral abbey tower-buckler
 *   on `arm_L` and a massive forged-iron anchor-bell halberd on `arm_R` (`iron`).
 * - Heavy deep-teal abbey cloak (`fabric`) sweeping smoothly from mantle shoulders
 *   to a neat 2-vox grounded bronze-embroidered hem (`y = 0..2`) alongside verdigris
 *   sabaton-shod legs (`brass`).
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

export const ASSET_ID = 'crt_dlv_sunken_bell_drowned_reliquary_knight';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const BELT_ID = 'coastal_frontier';
export const DELVE_THEME = 'sunken_bell_abbey_crypt';
export const BOSS_TIER = 'sanctum_warden';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['brass', 'iron', 'scale', 'fabric', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'drowned_reliquary_knight',
  archetype: 'sunken_bell_warden',
  intelligenceTier: 'Cunning',
  dignityTier: 'SanctumBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.98,
  moodTint: Object.freeze([0.36, 0.98, 0.88]),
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
  headPivotZ: 0,
  vs: VS,
  irisHex: '#48f5dc',
  eyelidHex: '#203d3a',
  pupilShape: 'Round',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.64,
  sway: 0.030,
  lateral: 0.014,
  counter: 0.05,
  breathHz: 0.22,
  breath: 0.010,
  curiosity: 0.10,
  windup: 0.52,
  strike: 0.20,
  recovery: 0.48,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'reliquary_verdigris_coral',
    look: Object.freeze({ form: 'verdigris_coral', biome: BIOME_ID }),
    summaryZh: '铜绿珊瑚圣匣骑士：锈绿青铜钟盔、赤粉珊瑚肩甲、深青落地修道披风与海沫幽瞳',
  }),
  Object.freeze({
    id: 'reliquary_abyssal_barnacle_gold',
    look: Object.freeze({ form: 'abyssal_gold', biome: 'greyharbor_quays' }),
    summaryZh: '深海古金藤壶骑士：沧海乌金钟盔、霜白骨珊瑚肩甲、墨蓝披风与苍碧灵光',
  }),
]);

const P_VERDIGRIS = Object.freeze({
  verdDeep: paint('metal', 0x264844, { variance: 0.04 }),
  verdMid: paint('metal', 0x457d72, { variance: 0.04 }),
  verdLit: paint('metal', 0x73b2a3, { variance: 0.04 }),
  bronzeDeep: paint('metal', 0x624c2d, { variance: 0.04 }),
  bronzeMid: paint('metal', 0x9c7b43, { variance: 0.03 }),
  bronzeLit: paint('metal', 0xd6b46f, { variance: 0.03 }),
  ironDeep: paint('metal', 0x232b33, { variance: 0.04 }),
  ironMid: paint('metal', 0x44515e, { variance: 0.04 }),
  ironLit: paint('metal', 0x7c8d9e, { variance: 0.03 }),
  coralDeep: paint('plaster', 0x8f3a38, { variance: 0.05 }),
  coralMid: paint('plaster', 0xcf6356, { variance: 0.04 }),
  coralLit: paint('plaster', 0xf0a18c, { variance: 0.03 }),
  barnacle: paint('plaster', 0xc8cbbd, { variance: 0.04 }),
  cloakDeep: paint('plaster', 0x0d2830, { variance: 0.04 }),
  cloakMid: paint('plaster', 0x164450, { variance: 0.04 }),
  cloakLit: paint('plaster', 0x256473, { variance: 0.04 }),
  cloakHemGold: paint('metal', 0xa88b4e, { variance: 0.03 }),
  glowDeep: 0x0e8c82,
  glowMid: 0x3ef0d8,
  glowCore: 0xd9fff8,
  eyeIris: 0x48f5dc,
  eyeLight: 0xb5fff3,
  eyeDark: 0x0c7870,
  eyePupil: 0x042b29,
  eyeGlint: 0xf4fffe,
});

const P_ABYSSAL_GOLD = Object.freeze({
  ...P_VERDIGRIS,
  verdDeep: paint('metal', 0x242938, { variance: 0.04 }),
  verdMid: paint('metal', 0x3c465c, { variance: 0.04 }),
  verdLit: paint('metal', 0x677594, { variance: 0.04 }),
  bronzeDeep: paint('metal', 0x70511d, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xb88930, { variance: 0.03 }),
  bronzeLit: paint('metal', 0xf2cb68, { variance: 0.03 }),
  coralDeep: paint('plaster', 0x6e6a64, { variance: 0.05 }),
  coralMid: paint('plaster', 0xa69f95, { variance: 0.04 }),
  coralLit: paint('plaster', 0xdcd6cb, { variance: 0.03 }),
  barnacle: paint('plaster', 0xb4b8ab, { variance: 0.04 }),
  cloakDeep: paint('plaster', 0x0c1426, { variance: 0.04 }),
  cloakMid: paint('plaster', 0x162442, { variance: 0.04 }),
  cloakLit: paint('plaster', 0x263b69, { variance: 0.04 }),
  glowDeep: 0x166ba6,
  glowMid: 0x52c8ff,
  glowCore: 0xdcf7ff,
  eyeIris: 0x59ccff,
  eyeLight: 0xbcebff,
  eyeDark: 0x0f5685,
  eyePupil: 0x051f33,
});

export function buildSunkenBellDrownedReliquaryKnightVisual(ctx = {}) {
  const form = ctx.look?.form || 'verdigris_coral';
  const pal = form === 'abyssal_gold' ? P_ABYSSAL_GOLD : P_VERDIGRIS;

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
    animCfg: { heaveMul: 0.20, speed: 1.85, swingMul: 0.85 },
    sculpt(part) {
      // 1. Torso: verdigris-bronze relic cuirass, coral shoulder plate, glowing seafoam chest reliquary & grounded deep-teal cloak (4 draws)
      part('torso', 'root', [0, 36, 0], [-26, 0, -18], [27, 63, 15], 'brass', ({ torsoLoft, box, ellipsoid, rod }) => {
        // Heavy barrel-shaped deep-sea abbey cuirass with verdigris panels & bronze ribs
        torsoLoft(
          [
            { y: 24, z: 0.0, rx: 9.8, rz: 7.0 },
            { y: 34, z: 0.4, rx: 11.4, rz: 7.8 },
            { y: 44, z: 0.8, rx: 14.8, rz: 9.2 },
            { y: 53, z: 0.6, rx: 16.0, rz: 9.4 },
            { y: 57, z: 0.2, rx: 12.2, rz: 8.4 },
          ],
          (x, y, z) => {
            const dx = Math.abs(x - 0.5);
            if (y === 24 || y === 25 || y === 55 || y === 56) return pal.bronzeLit(x, y, z);
            if (y === 34 || y === 45) return pal.bronzeMid(x, y, z);
            if (dx >= 9.2 && z >= 2) return pal.bronzeMid(x, y, z);
            if (dx <= 1.2 && z <= -7) return pal.bronzeMid(x, y, z);
            return hash3(x, y, z, 53) > 0.62 ? pal.verdLit(x, y, z) : (y <= 32 ? pal.verdDeep(x, y, z) : pal.verdMid(x, y, z));
          },
          'brass',
          2.3,
        );

        // Heavy bolted bronze bell-rim gorget anchoring the diving-bell helm cleanly
        box(-10, 54, -8, 11, 57, 8, (x, y, z) => (
          y >= 56 || ((Math.abs(x) + Math.abs(z)) % 4 === 0) ? pal.bronzeLit(x, y, z) : pal.bronzeDeep(x, y, z)
        ), 'brass');

        // Belt & segmented abbey fauld tassets hanging solidly below waist
        box(-11, 22, -8, 12, 26, 9, (x, y, z) => (
          Math.abs(x - 0.5) <= 2.5 && z >= 8 ? pal.bronzeLit(x, y, z) : pal.bronzeDeep(x, y, z)
        ), 'brass');
        for (const tx of [-7.5, 0.5, 8.5]) {
          box(tx - 3, 15, 6, tx + 3, 23, 8, (x, y, z) => (
            y <= 16 || Math.abs(x - tx) >= 2.5 ? pal.bronzeLit(x, y, z) : pal.verdMid(x, y, z)
          ), 'brass');
          box(tx - 3, 16, -8, tx + 3, 23, -6, pal.verdDeep, 'brass');
        }

        // Arched Gothic Diving-Bell Reliquary Grille framing a recessed seafoam shrine lantern (zero flat billboard!)
        for (let y = 35; y <= 52; y += 1) {
          const t = (y - 35) / 17;
          // Pointed abbey lancet silhouette tapering cleanly toward sternum collar & waist
          const halfW = Math.round(3.0 + Math.sin(Math.pow(t, 0.85) * Math.PI) * 3.8);
          for (let x = Math.round(0.5 - halfW); x <= Math.round(0.5 + halfW); x += 1) {
            const dx = Math.abs(x - 0.5);
            const isArchRim = dx >= halfW - 1.0 || y <= 36 || y >= 51;
            const isGrilleBar = (y === 41 || y === 46) || (dx >= 2.2 && dx <= 3.2);
            if (isArchRim) {
              box(x, y, 8, x, y, 11, (px, py, pz) => (
                pz >= 11 || ((Math.round(px) + py) % 3 === 0) ? pal.bronzeLit(px, py, pz) : pal.bronzeMid(px, py, pz)
              ), 'brass');
            } else if (isGrilleBar) {
              box(x, y, 10, x, y, 11, (px, py, pz) => (
                pz >= 11 ? pal.bronzeLit(px, py, pz) : pal.bronzeDeep(px, py, pz)
              ), 'brass');
            } else {
              box(x, y, 8, x, y, 8, pal.verdDeep, 'brass');
            }
          }
        }
        // Deeply recessed glowing seafoam reliquary shrine core peeking through the Gothic bronze grille bars (`z = 8..9`)
        box(-2, 38, 8, 3, 49, 9, (x, py, pz) => (
          Math.abs(x - 0.5) <= 1.2 && py >= 40 && py <= 47 && pz >= 9 ? pal.glowCore : (pz >= 9 ? pal.glowMid : pal.glowDeep)
        ), 'emissive_rune');
        box(-4, 42, 8, 5, 45, 9, (_x, _y, pz) => (pz >= 9 ? pal.glowMid : pal.glowDeep), 'emissive_rune');
        // Re-assert proud forged-bronze central cross-grille cage bars in front (`z = 10..11`) so light radiates from inside!
        box(-4, 41, 10, 5, 41, 11, pal.bronzeLit, 'brass');
        box(-4, 46, 10, 5, 46, 11, pal.bronzeLit, 'brass');
        box(-3, 38, 10, -2, 49, 11, pal.bronzeMid, 'brass');
        box(3, 38, 10, 4, 49, 11, pal.bronzeMid, 'brass');

        // Symmetrical bronze pauldron shells + bold asymmetric staghorn reef coral shoulder plate (`scale`)
        for (const s of [-1, 1]) {
          const cx = s < 0 ? -17.0 : 18.0;
          ellipsoid(cx, 52.0, 0.5, 6.8, 5.8, 8.2, (x, y, z, _nx, ny) => {
            if (ny < -0.35) return null;
            const rim = y >= 55 || Math.abs(z) >= 7.0;
            if (rim) return pal.bronzeLit(x, y, z);
            const rivet = Math.abs(x - cx) > 3 && Math.round(z) % 3 === 0 && ny > 0.25;
            return rivet ? pal.ironDeep(x, y, z) : pal.verdMid(x, y, z);
          }, 'brass');
          box(s < 0 ? -22 : 13, 47, -6, s < 0 ? -13 : 23, 50, 7, pal.bronzeDeep, 'brass');
        }

        // Bold Left-Shoulder Reef Coral Plate & Branching Staghorn Spires (`scale`, iconic silhouette!)
        ellipsoid(-18.5, 56.0, 0.5, 6.2, 3.6, 6.8, (x, y, z) => (
          hash3(x, y, z, 71) > 0.72 ? pal.barnacle(x, y, z) : (y >= 57 ? pal.coralLit(x, y, z) : pal.coralMid(x, y, z))
        ), 'scale');
        rod([[-20, 56, 2, 2.1], [-22, 59, 3, 1.8], [-24, 62, 3, 1.6]], pal.coralLit, 'scale');
        rod([[-17, 56, -2, 2.0], [-19, 59, -3, 1.8], [-21, 62, -4, 1.6]], pal.coralMid, 'scale');
        rod([[-16, 56, 3, 1.8], [-17, 59, 5, 1.6]], pal.coralLit, 'scale');
        // Smaller barnacle & coral accent plate crowning right pauldron rim (6-connected at LOD1!)
        ellipsoid(18.5, 55.5, -1.5, 4.8, 3.0, 5.4, (x, y, z) => (
          hash3(x, y, z, 83) > 0.56 ? pal.barnacle(x, y, z) : pal.coralDeep(x, y, z)
        ), 'scale');
        rod([[19, 55, -1, 2.0], [20, 58, -2, 1.8], [21, 60, -3, 1.6]], pal.coralMid, 'scale');

        // Heavy Deep-Teal Abbey Cloak (`fabric`), sweeping smoothly from mantle collar cleanly to grounded hem `y = 0..2`!
        // Tapered upper mantle collar across shoulders (rounded rear corners blend smoothly into pleated train)
        ellipsoid(0.5, 52.5, -5.5, 13.8, 4.2, 6.2, (x, y, z, _nx, ny) => {
          if (ny < -0.55) return null;
          if (Math.abs(x - 0.5) <= 9.2 && z >= -4.0) return null;
          return y >= 54 ? pal.cloakLit(x, y, z) : pal.cloakMid(x, y, z);
        }, 'fabric');
        // Solid cascading sculpted cloak panel behind torso and legs (`z = -15..-7`, flared gently toward floor!)
        for (let y = 0; y <= 53; y += 1) {
          const t = 1 - y / 53; // 0 at shoulders, 1 at floor hem
          const halfW = 10.5 + t * 4.5;
          const zBack = -10.5 - t * 4.5;
          const zThick = y <= 3 ? 3.5 : 2.6; // solid 3-4 vox thick hem survives downsample(2) grounded at y=0!
          const x0 = Math.round(0.5 - halfW);
          const x1 = Math.round(0.5 + halfW);
          for (let x = x0; x <= x1; x += 1) {
            const dx = x - 0.5;
            // Subtle abbey vertical pleat folds curving back and down
            const pleat = Math.sin(dx * 0.65) * 1.15;
            const pz = Math.round(zBack + pleat);
            const zFront = Math.round(pz + zThick);
            for (let z = pz; z <= zFront; z += 1) {
              const isHemBand = y <= 5 && y >= 2;
              const isHemTrim = y <= 1;
              const isSideTrim = Math.abs(dx) >= halfW - 1.5;
              const isAbbeyStripe = Math.abs(dx) <= 1.2 && y >= 8 && y <= 46;
              let col;
              if (isHemBand && ((Math.round(Math.abs(dx)) + y) % 3 === 0 || y === 4)) col = pal.cloakHemGold(x, y, z);
              else if (isAbbeyStripe && y % 4 !== 0) col = pal.cloakHemGold(x, y, z);
              else if (isSideTrim && y >= 4) col = pal.cloakHemGold(x, y, z);
              else if (isHemTrim) col = pal.cloakDeep(x, y, z);
              else col = pleat > 0.35 ? pal.cloakLit(x, y, z) : (pleat < -0.45 ? pal.cloakDeep(x, y, z) : pal.cloakMid(x, y, z));
              box(x, y, z, x, y, z, col, 'fabric');
            }
          }
        }
        // Solid rear waist-belt bridge uniting the cloak interior to the lower back plate (`6-connected` guaranteed)
        box(-8, 28, -12, 9, 48, -6, pal.cloakDeep, 'fabric');
      });

      // 2. Head: domed barred diving-bell helm, crown belfry ring, inner seafoam glow & symmetric seafoam eyes (3 draws)
      part('head', 'torso', [0, 56, 0], [-10, 54, -10], [11, 79, 13], 'brass', ({ ellipsoid, box, runeRing, placeSymmetricCorneaEyes }) => {
        // Solid neck/bell-collar skirt seating cleanly into torso gorget
        box(-8, 55, -8, 9, 59, 9, (x, y, z) => (
          y <= 56 ? pal.bronzeLit(x, y, z) : pal.bronzeDeep(x, y, z)
        ), 'brass');

        // Iconic domed deep-sea bell helm (`brass` verdigris dome with bronze meridian ribs!)
        ellipsoid(0.5, 64.5, 0.5, 8.2, 9.2, 8.6, (x, y, z, _nx, ny) => {
          const dx = Math.abs(x - 0.5);
          const dz = Math.abs(z - 0.5);
          if (ny < -0.58) return null;
          if (dx <= 1.2 || dz <= 1.2 || (y >= 68 && y <= 69)) return pal.bronzeLit(x, y, z);
          if (y >= 72) return pal.bronzeMid(x, y, z);
          return hash3(x, y, z, 97) > 0.65 ? pal.verdLit(x, y, z) : pal.verdMid(x, y, z);
        }, 'brass');

        // Crown belfry loop finial soaring cleanly to maxY = 77 odd (0.00% LOD1 drift!)
        box(-3, 72, -3, 4, 74, 4, pal.bronzeMid, 'brass');
        runeRing(0.5, 75.0, 0.5, 2.5, 1.1, 1.0, 'xy', (_x, y) => (
          y >= 75.5 ? pal.bronzeLit : pal.bronzeMid
        ), 'brass');

        // Thick bolted viewport collar ring around the front barred visor opening
        box(-7, 59, 7, 8, 69, 11, (x, y, z) => (
          Math.abs(x - 0.5) <= 5.2 && y >= 61 && y <= 67 && z >= 9
            ? null
            : ((Math.round(x) + Math.round(y)) % 3 === 0 ? pal.bronzeLit(x, y, z) : pal.bronzeMid(x, y, z))
        ), 'brass');

        // Barred Bell-Helm Grille framing (NEVER covering) the two eye_cornea eyes (`x=-4..-1`, `x=2..5`, `y=62..65`, `z=10..11`)!
        box(0, 59, 9, 1, 69, 11, pal.bronzeLit, 'brass'); // central vertical bar
        box(-6, 59, 9, -5, 69, 11, pal.bronzeMid, 'brass'); // left outer bar
        box(6, 59, 9, 7, 69, 11, pal.bronzeMid, 'brass'); // right outer bar
        box(-6, 66, 9, 7, 67, 11, pal.bronzeLit, 'brass'); // brow bar (strictly above eye y=62..65!)
        box(-6, 60, 9, 7, 61, 11, pal.bronzeLit, 'brass'); // chin bar (strictly below eye y=62..65!)

        // Recessed glowing seafoam inner helm radiance behind eyes (`emissive_rune`, z = 8..9)
        box(-5, 61, 8, 6, 66, 9, (_x, y, z) => (
          z >= 9 && y >= 62 && y <= 65 ? pal.glowMid : pal.glowDeep
        ), 'emissive_rune');

        // Crisp symmetric seafoam visor eyes (`eye_cornea`, 4x4x2 even-bin aligned around x = 0.5, z = 10..11!)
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

      // 3. Left Arm: verdigris armored arm + coral-encrusted abbey bell tower-buckler (2 draws)
      part('arm_L', 'torso', [-16, 50, 0], [-28, 16, -12], [-9, 54, 15], 'brass', ({ rod, box, ellipsoid }) => {
        rod(
          [
            [-16, 50, 0, 4.4],
            [-19, 39, 1, 4.0],
            [-21, 28, 4, 4.0],
            [-21, 22, 8, 3.8],
          ],
          (x, y, z) => (y % 5 === 0 ? pal.bronzeLit(x, y, z) : pal.verdMid(x, y, z)),
          'brass',
        );
        // Gauntlet cuff
        box(-25, 19, 4, -17, 29, 12, (x, y, z) => (
          y >= 27 || y <= 20 ? pal.bronzeLit(x, y, z) : pal.verdDeep(x, y, z)
        ), 'brass');
        // Coral-and-barnacle Abbey Bell Kite Shield tapering cleanly below waist (`scale`)
        for (let y = 16; y <= 44; y += 1) {
          const taper = y < 27 ? Math.max(0, (27 - y) * 0.45) : 0;
          const zLo = Math.round(-5 + taper);
          const zHi = Math.round(13 - taper);
          if (zLo > zHi) continue;
          box(-28, y, zLo, -25, y, zHi, (x, py, z) => {
            const edge = py <= 17 || py >= 43 || z <= zLo + 1 || z >= zHi - 1;
            if (edge) return hash3(x, py, z, 119) > 0.5 ? pal.barnacle(x, py, z) : pal.coralDeep(x, py, z);
            const bellRelief = Math.abs(z - 4) <= 3.0 && py >= 26 && py <= 35;
            if (bellRelief && x === -28) return pal.coralLit(x, py, z);
            return hash3(x, py, z, 113) > 0.65 ? pal.coralMid(x, py, z) : pal.coralDeep(x, py, z);
          }, 'scale');
        }
        // Raised outer abbey bell boss on shield face + coral crest ridge
        box(-28, 28, 2, -27, 34, 6, pal.barnacle, 'scale');
        ellipsoid(-26, 43, 4, 2.2, 2.2, 4.5, pal.coralLit, 'scale');
      });

      // 4. Right Arm: verdigris armored arm + forged-iron Anchor-Bell Halberd (2 draws)
      part('arm_R', 'torso', [17, 50, 0], [10, 10, -10], [29, 77, 23], 'brass', ({ rod, box }) => {
        rod(
          [
            [17, 50, 0, 4.4],
            [20, 39, 1, 4.0],
            [22, 28, 4, 4.0],
            [22, 22, 8, 3.8],
          ],
          (x, y, z) => (y % 5 === 0 ? pal.bronzeLit(x, y, z) : pal.verdMid(x, y, z)),
          'brass',
        );
        box(18, 19, 4, 27, 29, 12, (x, y, z) => (
          y >= 27 || y <= 20 ? pal.bronzeLit(x, y, z) : pal.verdDeep(x, y, z)
        ), 'brass');
        // Long forged-iron anchor-halberd haft running from bottom pommel to abbey spearhead (`y = 10..77`)
        box(22, 10, 7, 25, 71, 10, (x, y, z) => (
          y % 8 === 0 ? pal.bronzeMid(x, y, z) : pal.ironDeep(x, y, z)
        ), 'iron');
        box(21, 10, 6, 27, 13, 11, pal.bronzeLit, 'iron');
        // Heavy cross-fluke anchor arms curving forward & back
        box(22, 56, -2, 25, 61, 19, (x, y, z) => (
          z <= 0 || z >= 17 || y >= 60 ? pal.ironLit(x, y, z) : pal.ironMid(x, y, z)
        ), 'iron');
        // Curved anchor fluke tips rising cleanly on front and rear
        box(22, 59, -4, 25, 66, 0, pal.ironLit, 'iron');
        box(22, 59, 17, 25, 66, 21, pal.ironLit, 'iron');
        // Front miniature abbey bell censer welded solid under forward fluke
        box(21, 49, 14, 26, 56, 19, (x, y, z) => (
          y <= 50 || y >= 55 ? pal.bronzeLit(x, y, z) : pal.bronzeMid(x, y, z)
        ), 'iron');
        // Spearhead steeple finial reaching Y = 77 odd!
        box(22, 69, 6, 25, 73, 11, pal.ironLit, 'iron');
        box(22, 72, 7, 25, 77, 10, pal.ironLit, 'iron');
      });

      // 5-6. Heavy verdigris-bronze greaves, knee poleyns & dark-iron sabatons grounded at `y = 0..2` (1 draw each -> 13 total!)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 6.5;
        const xLo = s < 0 ? -12 : 2;
        const xHi = s < 0 ? -1 : 13;
        part(legName, 'torso', [cx, 24, 0], [xLo, 0, -8], [xHi, 27, 11], 'brass', ({ rod, box }) => {
          rod(
            [
              [cx, 25.0, 0.0, 4.3],
              [cx, 15.0, 0.5, 4.0],
              [cx, 7.0, 0.0, 3.8],
              [cx, 2.5, 0.5, 3.9],
            ],
            (x, y, z) => (
              y === 14 || y === 15 || y === 6 ? pal.bronzeLit(x, y, z) : (y <= 4 ? pal.ironDeep(x, y, z) : pal.verdMid(x, y, z))
            ),
            'brass',
          );
          // Bronze knee poleyn boss
          box(cx - 3, 13, 3, cx + 3, 18, 6, pal.bronzeLit, 'brass');
          // Ground-flush armored sabaton (`y = 0..2`, odd maxZ = 9!)
          box(cx - 4, 0, -5, cx + 4, 2, 9, (x, y, z) => (
            y === 2 || z >= 8 ? pal.bronzeMid(x, y, z) : pal.ironDeep(x, y, z)
          ), 'brass');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildDelveBossEntry({
  id: ASSET_ID,
  name: '沉钟溺渊圣匣骑士',
  nameEn: 'Sunken Bell Drowned Reliquary Knight',
  lore: '守卫灰港潮汐修道院水下圣匣的溺渊古骑士。圆顶铁栅钟盔之中海沫幽瞳寒芒不灭，左肩盘踞赤红礁珊瑚甲壳，身披深青修道长披风垂地不绝，手持巨型铁锚圣钟戟镇压一切盗墓者。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['coastal_saltmarsh_harbor', 'mist_marsh', 'greyharbor_quays', 'smuggler_coves'],
  delveTheme: DELVE_THEME,
  bossTier: BOSS_TIER,
  rigCategory: 'biped',
  sizeTier: 'sanctum_boss_knight',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.952, y: 0, z: -0.646 }),
    max: Object.freeze({ x: 0.952, y: 2.652, z: 0.646 }),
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
      tag: 'sunken_bell_drowned_reliquary_knight_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.95, y: 0, z: -0.65 }),
        max: Object.freeze({ x: 0.95, y: 2.65, z: 0.65 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 12,
  tags: ['fauna', 'boss', 'delve', 'sanctum', 'knight', 'drowned', 'bell', 'coral', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 4,
    rewardCategory: 'armor_relic',
    climateTags: ['coastal', 'wetland'],
    sourceEventTags: ['delve_sanctum_boss_encounter', 'sunken_bell_abbey_vault'],
  },
  combatStats: {
    level: 14,
    maxHp: 1260,
    ac: 19,
    speed: 7.5,
    abilities: { STR: 21, DEX: 10, CON: 21, INT: 11, WIS: 15, CHA: 13 },
    actions: ['anchor_halberd_toll', 'coral_bastion_slam', 'drowned_bell_requiem'],
    xpReward: 5800,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.24, z: 0.34 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.22, y: -0.78, z: 0.28 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'shield_L', parentBoneId: 'arm_L', position: Object.freeze({ x: -0.34, y: -0.58, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: BOSS_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 4, lashHex: '#264844', eyelidHex: '#457d72' },
    mouth: { bone: 'head', lipHex: '#9c7b43', backingHex: '#232b33' },
    overlays: { eyeGlow01: 0.98, eyeGlowHex: '#48f5dc' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'brass', secondary: 'fabric', fixed: 'emissive_rune' },
  buildVisual: buildSunkenBellDrownedReliquaryKnightVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
