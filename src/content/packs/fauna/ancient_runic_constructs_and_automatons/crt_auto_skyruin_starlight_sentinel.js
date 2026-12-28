/**
 * @file src/content/packs/fauna/ancient_runic_constructs_and_automatons/crt_auto_skyruin_starlight_sentinel.js
 * Sky-Ruin Starlight Sentinel (`crt_auto_skyruin_starlight_sentinel`).
 * Biome: `wildflower_meadow`, Polity: `neutral_astral_monastic_order` (vs = 0.032m).
 *
 * Sleek BotW/Zonai-inspired ancient white-marble and gilded-bronze sky-ruin
 * automaton sentinel (`biped`, 6 bones, 14 drawCalls):
 * - Sculpted fluted white-marble breastplate & layered waist tassets (`ashlar`),
 *   framed by gilded-bronze ribs & soaring arched halo-collar (`brass`), housing
 *   a glowing cerulean diamond starlight chest prism (`emissive_rune`) front & back.
 * - Sleek crest-visor marble helm (`head`) wrapped by a high gilded-bronze
 *   sun-arc collar framing symmetric cerulean rune-visor eyes (`emissive_rune`,
 *   4x2x4, even-aligned around x = 0.5).
 * - Articulated segmented marble gauntlets: `arm_L` carries a tall kite-shaped
 *   carved marble-and-bronze rune buckler with cerulean inlay prism; `arm_R`
 *   wields an ancient starlight halberd-spear with dark-iron shaft core and
 *   glowing cerulean energy blade edge.
 * - Fluted white-marble greaves and wide plinth sabatons grounded 3 vox thick
 *   at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  AUTOMATON_BIPED_ACTIONS,
  buildAutomatonEntry,
  buildAutomatonRig,
  hash3,
  makeSymEyeSockets,
} from './automatonRigKit.js';

export const ASSET_ID = 'crt_auto_skyruin_starlight_sentinel';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['ashlar', 'brass', 'iron', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ancient_skyruin_automaton',
  archetype: 'sleek_sentinel_construct',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkyRuinStarlightSentinel',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.21, 0.78, 1.0]),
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
  irisHex: '#36c8ff',
  eyelidHex: '#d9d4c7',
  pupilShape: 'Slit',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.024,
  lateral: 0.012,
  counter: 0.06,
  breathHz: 0.28,
  breath: 0.008,
  curiosity: 0.14,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.38,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'starlight_sentinel_cerulean_dawn',
    look: Object.freeze({ form: 'cerulean_dawn', biome: BIOME_ID }),
    summaryZh: '天穹星辉白理石哨卫：白理石雕甲、鎏金青铜弧领、蔚蓝棱镜核心与星辉长戟',
  }),
  Object.freeze({
    id: 'starlight_sentinel_eclipse_indigo',
    look: Object.freeze({ form: 'eclipse_indigo', biome: 'astral_megalith_ring' }),
    summaryZh: '星蚀月石哨卫：青灰月长石躯甲、古银青铜环领与紫晶星辉棱核',
  }),
]);

const P_DAWN = Object.freeze({
  marbleDeep: paint('ashlar', 0xa8a59b, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.03 }),
  marbleMid: paint('ashlar', 0xd6d2c7, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.03 }),
  marbleLit: paint('ashlar', 0xedeae1, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.02 }),
  marbleTrim: paint('ashlar', 0x6e7378, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  bronzeDeep: paint('metal', 0x705324, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xbd8e3a, { variance: 0.04 }),
  bronzeLit: paint('metal', 0xebd078, { variance: 0.03 }),
  ironDeep: paint('metal', 0x262c36, { variance: 0.04 }),
  ironEdge: paint('metal', 0x6d798c, { variance: 0.04 }),
  glowDeep: 0x0b6fb8,
  glowMid: 0x36c8ff,
  glowCore: 0xd9f7ff,
});

const P_ECLIPSE = Object.freeze({
  ...P_DAWN,
  marbleDeep: paint('ashlar', 0x6e7482, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.03 }),
  marbleMid: paint('ashlar', 0x9aa2b3, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.03 }),
  marbleLit: paint('ashlar', 0xc7cedb, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.02 }),
  marbleTrim: paint('ashlar', 0x3e4352, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  bronzeDeep: paint('metal', 0x5c5b63, { variance: 0.04 }),
  bronzeMid: paint('metal', 0x9c98a3, { variance: 0.04 }),
  bronzeLit: paint('metal', 0xdcd7e0, { variance: 0.03 }),
  glowDeep: 0x4b24a8,
  glowMid: 0x9b6bff,
  glowCore: 0xf0e0ff,
});

export function buildSkyruinStarlightSentinelVisual(ctx = {}) {
  const form = ctx.look?.form || 'cerulean_dawn';
  const pal = form === 'eclipse_indigo' ? P_ECLIPSE : P_DAWN;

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
    animCfg: { heaveMul: 0.24, speed: 2.55, swingMul: 1.0 },
    sculpt(part) {
      // 1. Torso: carved white-marble cuirass, waist tassets, arched gilded-bronze collar & cerulean chest prism (3 draws)
      part('torso', 'root', [0, 32, 0], [-20, 14, -14], [22, 68, 14], 'ashlar', ({ torsoLoft, box, ellipsoid, rod, runeRing }) => {
        // Sleek hourglass sculpted white-marble chest & waist
        torsoLoft(
          [
            { y: 21, z: 0.0, rx: 7.4, rz: 5.8 },
            { y: 28, z: 0.2, rx: 6.4, rz: 5.2 },
            { y: 36, z: 0.5, rx: 9.8, rz: 6.8 },
            { y: 45, z: 0.8, rx: 12.6, rz: 7.8 },
            { y: 51, z: 0.8, rx: 8.8, rz: 6.6 },
          ],
          (x, y, z) => {
            const dx = Math.abs(x - 0.5);
            // Fluted horizontal gilded-bronze inlaid waist & chest ribs
            if (y === 27 || y === 34 || y === 46) {
              return { color: pal.bronzeMid(x, y, z), mat: 'brass' };
            }
            // Central chevron gilded filigree framing chest prism
            if (z >= 4 && y >= 31 && y <= 49 && Math.abs(dx - Math.abs(y - 40) * 0.55) <= 0.7 && dx >= 2.2) {
              return { color: pal.bronzeLit(x, y, z), mat: 'brass' };
            }
            // Subtle carved ivory-marble veining
            const vein = Math.sin(x * 0.42 + y * 0.20 + hash3(x, y, z, 11) * 0.25);
            if (vein > 0.90) return pal.marbleTrim(x, y, z);
            if (z >= 5 || y >= 44) return pal.marbleLit(x, y, z);
            return y % 6 === 0 ? pal.marbleDeep(x, y, z) : pal.marbleMid(x, y, z);
          },
          'ashlar',
          2.35,
        );

        // Solid hip bridge connecting left/right legs cleanly
        box(-8, 19, -5, 9, 23, 5, pal.bronzeDeep, 'brass');
        // Gilded-bronze hip belt & layered marble-and-bronze waist tasset pteruges
        box(-9, 22, -6, 10, 25, 7, pal.bronzeMid, 'brass');
        for (const tx of [-6, 0.5, 7]) {
          box(tx - 2, 14, 5, tx + 2, 22, 7, (x, y, z) => (
            y <= 15 || Math.abs(x - tx) >= 2 ? { color: pal.bronzeLit(x, y, z), mat: 'brass' } : pal.marbleLit(x, y, z)
          ), 'ashlar');
          box(tx - 2, 15, -7, tx + 2, 22, -5, (x, y, z) => (
            y <= 16 ? { color: pal.bronzeMid(x, y, z), mat: 'brass' } : pal.marbleMid(x, y, z)
          ), 'ashlar');
        }

        // Blazing cerulean diamond starlight chest prism recessed inside bronze collar bezel (2+ vox thick!)
        for (let dy = -5; dy <= 5; dy += 1) {
          const w = Math.max(0, 4 - Math.floor(Math.abs(dy) * 0.78));
          if (w === 0) continue;
          box(0 - w + 1, 40 + dy, 6, 1 + w - 1, 40 + dy, 9, (x, y, z) => (
            Math.abs(x - 0.5) <= 1.2 && Math.abs(y - 40) <= 2 && z >= 8 ? pal.glowCore : (z >= 7 ? pal.glowMid : pal.glowDeep)
          ), 'emissive_rune');
        }
        // Ornate bronze diamond bezel framing chest prism
        for (let dy = -6; dy <= 6; dy += 1) {
          const w = 5 - Math.floor(Math.abs(dy) * 0.75);
          if (w >= 1) {
            box(0 - w + 1, 40 + dy, 7, 1 - w + 1, 40 + dy, 8, pal.bronzeLit, 'brass');
            box(1 + w - 1, 40 + dy, 7, 1 + w - 1, 40 + dy, 8, pal.bronzeLit, 'brass');
          }
        }

        // Sculpted gilded-bronze dorsal spine ribs framing recessed starlight conduit slits (zero protruding back bar!)
        box(-2, 31, -8, 3, 47, -6, (x, y, z) => (
          Math.abs(x - 0.5) >= 2.0 || y % 4 === 0 ? pal.bronzeLit(x, y, z) : pal.bronzeDeep(x, y, z)
        ), 'brass');
        box(0, 32, -8, 1, 46, -7, (_x, y, z) => (
          y >= 34 && y <= 44 && z <= -8 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');
        for (const ry of [31, 35, 39, 43, 47]) {
          box(-2, ry, -9, 3, ry, -7, pal.bronzeLit, 'brass');
        }
        for (const s of [-1, 1]) {
          // Sweeping gilded shoulder wing-fins rising outward from collar
          rod(
            [
              [0.5 + s * 10.5, 46.5, -2.5, 2.4, 2.6, 2.0],
              [0.5 + s * 15.5, 51.0, -4.0, 2.0, 2.2, 1.6],
              [0.5 + s * 17.5, 56.5, -5.0, 1.2, 1.8, 1.2],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.bronzeLit : pal.bronzeMid),
            'brass',
          );
          // Carved white-marble shoulder pauldrons with gilded rim
          ellipsoid(0.5 + s * 13.5, 46.0, 0.5, 4.6, 3.6, 5.2, (x, y, z) => (
            y >= 48.2 || Math.abs(x - (0.5 + s * 13.5)) >= 3.2
              ? { color: pal.bronzeLit(x, y, z), mat: 'brass' }
              : pal.marbleLit(x, y, z)
          ), 'ashlar');
        }

        // Iconic tall arched gilded-bronze sky-ruin collar-halo behind the head (`y = 49..67`, 6-connected!)
        runeRing(0.5, 55.5, -4.5, 11.2, 8.8, 1.5, 'xy', (_x, y) => (
          y >= 62 ? pal.bronzeLit : pal.bronzeMid
        ), 'brass');
        // Solid anchor struts bridging halo-collar cleanly into upper shoulders
        box(-8, 48, -6, -5, 53, -3, pal.bronzeMid, 'brass');
        box(6, 48, -6, 9, 53, -3, pal.bronzeMid, 'brass');
        // Radiant cerulean keystone node at halo apex (`y = 65..67`)
        box(-1, 64, -6, 2, 67, -3, (x, y) => (y >= 66 ? pal.glowCore : pal.glowMid), 'emissive_rune');
      });

      // 2. Head: sleek carved white-marble visor helm + gilded crest + symmetric cerulean rune-visor eyes (3 draws)
      part('head', 'torso', [0, 53, 1], [-10, 49, -6], [12, 66, 12], 'ashlar', ({ ellipsoid, box, rod, stampSymmetricGlowEyes }) => {
        // Tapered sleek ancient marble helm skull centered at x = 0.5
        ellipsoid(0.5, 56.5, 2.2, 6.2, 6.6, 6.8, (x, y, z) => (
          Math.abs(x - 0.5) <= 1.1 && y >= 59 ? { color: pal.bronzeLit(x, y, z), mat: 'brass' }
            : (z >= 4 ? pal.marbleLit(x, y, z) : pal.marbleMid(x, y, z))
        ), 'ashlar');
        // Sculpted chin guard & dark-marble cheek recesses framing glowing eyes
        box(-5, 51, 4, 6, 55, 8, pal.marbleDeep, 'ashlar');
        box(-2, 50, 7, 3, 54, 10, pal.marbleLit, 'ashlar');
        // Upper marble brow cornice strictly >= 2 vox above eye row (eyeY = 56..57)
        box(-6, 58, 5, 7, 60, 10, (x, y, z) => (
          y === 60 ? { color: pal.bronzeLit(x, y, z), mat: 'brass' } : pal.marbleLit(x, y, z)
        ), 'ashlar');
        // Gilded-bronze nasal divider between left and right rune-visor slits
        box(0, 54, 8, 1, 59, 10, pal.bronzeMid, 'brass');
        // Sweeping gilded crown-crest horn & lateral temple fins (robust for LOD1 6-connectivity)
        rod(
          [
            [0.5, 59.5, 6.0, 2.0],
            [0.5, 63.5, 3.8, 1.7],
            [0.5, 65.0, 1.0, 1.4],
          ],
          pal.bronzeLit,
          'brass',
        );
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 5.2, 57.5, 2.5, 1.9],
              [0.5 + s * 8.0, 61.2, 0.2, 1.6],
            ],
            pal.bronzeMid,
            'brass',
          );
        }
        // Symmetric cerulean glowing rune-visor eyes (4x2x4, even-aligned y=56..57, zFront=9 odd!)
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

      // 3. Left arm: segmented marble gauntlet + tall kite-shaped rune shield-buckler (3 draws: ashlar, brass, emissive_rune)
      part('arm_L', 'torso', [-14, 44, 0], [-26, 14, -8], [-8, 50, 16], 'ashlar', ({ rod, box }) => {
        rod(
          [
            [-13.0, 44.5, 0.5, 3.6],
            [-17.2, 36.0, 1.5, 3.2],
            [-18.8, 28.0, 4.5, 3.1],
            [-18.2, 22.0, 8.0, 2.9],
          ],
          (_x, y, _z, t) => (y % 6 === 0 || (t > 0.35 && t < 0.45) ? { color: pal.bronzeMid, mat: 'brass' } : pal.marbleMid),
          'ashlar',
        );
        // Segmented articulated gauntlet knuckles
        box(-21, 18, 5, -15, 23, 12, (x, y, z) => (
          y <= 19 ? { color: pal.bronzeLit(x, y, z), mat: 'brass' } : pal.marbleLit(x, y, z)
        ), 'ashlar');
        // Tall sculpted marble-and-bronze kite rune buckler mounted laterally on forearm
        box(-24, 17, -2, -21, 38, 12, (x, y, z) => {
          const edge = y === 17 || y === 38 || z === -2 || z === 12;
          if (edge) return { color: pal.bronzeLit(x, y, z), mat: 'brass' };
          return pal.marbleLit(x, y, z);
        }, 'ashlar');
        // Vertical glowing cerulean rune prism inlaid in shield outer face (even-aligned x=-26..-25)
        box(-26, 21, 3, -24, 34, 7, (x, y, z) => (
          y >= 24 && y <= 31 && z >= 4 && z <= 6 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');
      });

      // 4. Right arm: segmented marble gauntlet wielding ancient starlight halberd-glaive (3 draws: ashlar, iron, emissive_rune)
      part('arm_R', 'torso', [15, 44, 0], [8, 8, -12], [28, 50, 40], 'ashlar', ({ rod, box }) => {
        rod(
          [
            [14.0, 44.5, 0.5, 3.6],
            [18.2, 36.0, 2.0, 3.2],
            [19.5, 28.0, 5.8, 3.1],
            [19.5, 24.0, 10.5, 3.0],
          ],
          (x, y, z, t) => (t > 0.36 && t < 0.48 ? { color: pal.ironDeep(x, y, z), mat: 'iron' } : pal.marbleLit(x, y, z)),
          'ashlar',
        );
        // Articulated marble gauntlet fist gripping halberd haft (x=25 aligns 52-vox X span with -26 -> 0.00% LOD1 X drift!)
        box(16, 20, 7, 25, 27, 14, (x, y, z) => (
          z >= 12 || x >= 24 ? pal.marbleLit(x, y, z) : pal.marbleMid(x, y, z)
        ), 'ashlar');
        // Long forged-iron ancient halberd haft (even-aligned z=-12..39 -> 0.00% LOD1 Z drift!)
        rod([[19.5, 24.0, -9.0, 1.35], [19.5, 24.0, 23.0, 1.45]], pal.ironEdge, 'iron');
        box(17, 19, 20, 22, 29, 24, pal.ironDeep, 'iron');
        // Sweeping tapered starlight rune glaive blade with vivid cerulean outer edge framing white-cyan core
        box(18, 21, 24, 21, 31, 33, (x, y, z) => {
          if (y <= 24 && z <= 31) return { color: pal.ironEdge(x, y, z), mat: 'iron' };
          if (y >= 30 || z === 33) return pal.glowDeep;
          if (y >= 26 && y <= 28 && z >= 26 && z <= 31) return pal.glowCore;
          return pal.glowMid;
        }, 'emissive_rune');
        box(18, 22, 34, 21, 29, 36, (x, y, z) => (
          y >= 24 && y <= 27 && z <= 35 ? pal.glowCore : (y === 29 || y === 22 ? pal.glowDeep : pal.glowMid)
        ), 'emissive_rune');
        box(19, 24, 37, 20, 27, 39, (x, y, z) => (z >= 39 ? pal.glowDeep : pal.glowMid), 'emissive_rune');
        // Rear forged counterweight spike (even-aligned z=-12..-9)
        box(18, 22, -12, 21, 26, -9, pal.ironEdge, 'iron');
      });

      // 5-6. Fluted white-marble greaves & plinth sabatons grounded 3 vox thick at y = 0..2 (1 draw each: ashlar)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 5.8;
        const xLo = Math.floor(cx - 5);
        const xHi = Math.ceil(cx + 5);
        part(legName, 'torso', [cx, 21, 0], [xLo, 0, -7], [xHi, 24, 10], 'ashlar', ({ rod, box }) => {
          rod(
            [
              [cx, 22.0, 0.0, 3.8, 3.8, 3.8],
              [cx + s * 0.4, 12.5, 0.8, 3.3, 3.3, 3.6],
              [cx + s * 0.4, 3.0, 0.4, 3.2, 2.8, 3.6],
            ],
            (x, y, z) => (y % 5 === 0 ? pal.marbleTrim(x, y, z) : (z >= 2 ? pal.marbleLit(x, y, z) : pal.marbleMid(x, y, z))),
            'ashlar',
          );
          // Carved hexagonal marble knee-fin shield
          box(cx + s * 0.4 - 2.5, 11, 3, cx + s * 0.4 + 2.5, 16, 6, pal.marbleLit, 'ashlar');
          // Wide plinth sabaton foot grounded 3 vox thick at y = 0..2
          box(cx + s * 0.4 - 3.5, 0, -4, cx + s * 0.4 + 3.5, 2, 8, (x, y, z) => (
            y === 0 || z >= 6 ? pal.marbleTrim(x, y, z) : pal.marbleLit(x, y, z)
          ), 'ashlar');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAutomatonEntry({
  id: ASSET_ID,
  name: '天穹星辉白理石哨卫',
  nameEn: 'Sky-Ruin Starlight Sentinel',
  lore: '守卫天空遗迹与星辰巨石阵的远古构装哨卫。白理石雕琢的流线身躯由鎏金青铜环领拱卫，胸前与面甲间亮起蔚蓝星辉符文棱核，执持铭刻星纹的盾牌与古铁长戟。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['wildflower_meadow', 'sky_ruin_plateau', 'astral_megalith_ring'],
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'large_ruin_sentinel',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.832, y: 0, z: -0.832 }),
    max: Object.freeze({ x: 0.832, y: 2.176, z: 0.832 }),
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
      tag: 'skyruin_starlight_sentinel_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.82, y: 0, z: -0.45 }),
        max: Object.freeze({ x: 0.88, y: 2.18, z: 1.24 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5850,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'construct', 'automaton', 'ancient_ruin', 'sky_ruin', 'sentinel', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 3,
    rewardCategory: 'armor_relic',
    climateTags: ['temperate', 'highland_ruin'],
    sourceEventTags: ['sky_ruin_patrol', 'ancient_megalith_guardian'],
  },
  combatStats: {
    level: 8,
    maxHp: 245,
    ac: 18,
    speed: 9.5,
    abilities: { STR: 19, DEX: 14, CON: 18, INT: 12, WIS: 14, CHA: 10 },
    actions: ['starlight_halberd_sweep', 'aegis_rune_bash', 'prism_pulse'],
    xpReward: 1650,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.18, y: -0.62, z: 0.88 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: AUTOMATON_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#705324', eyelidHex: '#d6d2c7' },
    mouth: { bone: 'head', lipHex: '#bd8e3a', backingHex: '#262c36' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#36c8ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'ashlar', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildSkyruinStarlightSentinelVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
