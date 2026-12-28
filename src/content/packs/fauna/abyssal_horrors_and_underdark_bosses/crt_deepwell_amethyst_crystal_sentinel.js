/**
 * @file src/content/packs/fauna/abyssal_horrors_and_underdark_bosses/crt_deepwell_amethyst_crystal_sentinel.js
 * Deepwell Amethyst Crystal Sentinel (`crt_deepwell_amethyst_crystal_sentinel`).
 * Biome: `underdark_mycelium_cavern` (vs = 0.034m).
 *
 * Monolithic subterranean golem-sentinel boss (`biped`, 6 bones, 14 drawCalls):
 * - Chamfered dark-basalt rune-slab chassis (`ashlar`) riveted with heavy
 *   antiqued-bronze shoulder collars, harness straps, and octagonal reactor
 *   bezels (`brass`).
 * - Sprouting jagged violet-amethyst crystal pauldrons, dorsal spine fins, and
 *   pulsing chest reactor core (`emissive_rune`).
 * - Angular monolith helm with bronze crest-diadem, temple crystal horns, and
 *   fierce symmetric glowing violet visor-eyes (`emissive_rune`, 4x2x4).
 * - Left forearm carries a faceted amethyst crystal buckler-shard (`glass`);
 *   right forearm wields a crystal-studded prism-maul gauntlet (`emissive_rune`).
 * - Bronze-collared basalt pillar legs grounded cleanly at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  BOSS_BIPED_ACTIONS,
  DEFAULT_BOSS_BIPED_LIMITS,
  attachBipedBossMotion,
  buildAbyssalBossEntry,
  buildAbyssalBossRig,
  makeSymEyeSockets,
} from './abyssalBossRigKit.js';

export const ASSET_ID = 'crt_deepwell_amethyst_crystal_sentinel';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.034;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['ashlar', 'brass', 'glass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'runic_crystal_construct',
  archetype: 'monolithic_golem_biped',
  intelligenceTier: 'Instinct',
  dignityTier: 'DeepwellDelveBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.98,
  moodTint: Object.freeze([0.78, 0.36, 1.0]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xEven: 2,
  yEven: 60,
  zEven: 8,
  width: 4,
  height: 2,
  depth: 4,
  headPivotY: 56,
  headPivotZ: 2,
  vs: VS,
  irisHex: '#cb66ff',
  eyelidHex: '#252130',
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
  strideHz: 0.68,
  sway: 0.028,
  lateral: 0.014,
  counter: 0.044,
  breathHz: 0.26,
  breath: 0.010,
  curiosity: 0.10,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.46,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'sentinel_amethyst_basalt',
    look: Object.freeze({ form: 'amethyst_basalt', biome: BIOME_ID }),
    summaryZh: '紫晶玄武岩哨兵：暗玄武岩符文板甲、铆接古铜箍环、尖锐紫晶肩簇与炽紫反应核',
  }),
  Object.freeze({
    id: 'sentinel_rose_quartz_awakened',
    look: Object.freeze({ form: 'rose_quartz_awakened', biome: 'deepwell_underdark_cavern' }),
    summaryZh: '绯晶觉醒地井守卫：深青石板铠、赤金铜铆带、玫红石英晶簇与白粉星核',
  }),
]);

const P_AMETHYST = Object.freeze({
  basaltDeep: paint('ashlar', 0x161421, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  basaltMid: paint('ashlar', 0x2b283d, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  basaltLit: paint('ashlar', 0x4b4663, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  basaltEdge: paint('ashlar', 0x6b6587, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  brassDeep: paint('metal', 0x5c3e1c, { variance: 0.04 }),
  brassMid: paint('metal', 0x9c6b2d, { variance: 0.05 }),
  brassLit: paint('metal', 0xd69f49, { variance: 0.04 }),
  glassDeep: paint('glaze', 0x4e1878, { variance: 0.04 }),
  glassMid: paint('glaze', 0x923ad6, { variance: 0.05 }),
  glassTip: paint('glaze', 0xd999ff, { variance: 0.04 }),
  crysDeep: 0x4b1280,
  crysMid: 0x9b36f2,
  crysLit: 0xc973ff,
  crysCore: 0xecd1ff,
  eyePupil: 0x240540,
});

const P_ROSE = Object.freeze({
  ...P_AMETHYST,
  basaltDeep: paint('ashlar', 0x151a24, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  basaltMid: paint('ashlar', 0x273040, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  basaltLit: paint('ashlar', 0x445169, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  brassMid: paint('metal', 0xb57b2a, { variance: 0.05 }),
  brassLit: paint('metal', 0xe8b95a, { variance: 0.04 }),
  glassDeep: paint('glaze', 0x78144a, { variance: 0.04 }),
  glassMid: paint('glaze', 0xd63686, { variance: 0.05 }),
  glassTip: paint('glaze', 0xff9cd0, { variance: 0.04 }),
  crysDeep: 0x961458,
  crysMid: 0xf7489e,
  crysLit: 0xff9ed1,
  crysCore: 0xffeaf5,
  eyePupil: 0x4a062b,
});

function buildCrystalSentinelVisual(ctx = {}) {
  const form = ctx.look?.form || 'amethyst_basalt';
  const pal = form === 'rose_quartz_awakened' ? P_ROSE : P_AMETHYST;
  const HC = -0.5;

  return buildAbyssalBossRig({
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
    postComplete: (handle) => attachBipedBossMotion(handle, VS, { heaveMul: 0.24, speed: 1.65, swingMul: 0.96 }),
    sculpt(part) {
      // 1. Torso: dark-basalt rune-slab monolith + riveted bronze collars + chest reactor core + amethyst crystal pauldrons (3 draws)
      part('torso', 'root', [0, 34, 0], [-28, 14, -20], [28, 76, 18], 'ashlar', ({ torsoLoft, box, crystalShard, ellipsoid, rod }) => {
        torsoLoft(
          [
            { y: 18, cx: HC, cz: 0, rx: 10.6, rzF: 8.2, rzB: 8.2, p: 3.0 },
            { y: 28, cx: HC, cz: 0, rx: 11.2, rzF: 8.4, rzB: 8.4, p: 3.2 },
            { y: 40, cx: HC, cz: 0.5, rx: 14.8, rzF: 10.6, rzB: 10.2, p: 3.3 },
            { y: 52, cx: HC, cz: 0.5, rx: 16.5, rzF: 11.4, rzB: 10.8, p: 3.4 },
            { y: 57, cx: HC, cz: 0.5, rx: 11.2, rzF: 8.8, rzB: 8.8, p: 3.0 },
          ],
          (x, y, z, nx, nz) => {
            if (Math.abs(nx) > 0.88 && Math.abs(nz) > 0.72) return { color: pal.basaltEdge(x, y, z), mat: 'ashlar' };
            // Carved geometric diamond rune lattice across back slab
            if (nz < -0.82) {
              const dx = Math.abs(x - HC);
              const manh = dx + Math.abs(y - 40);
              if ((manh >= 4.2 && manh <= 5.8) || (dx <= 1.1 && y >= 31 && y <= 49) || (Math.abs(dx - 5.5) < 1.0 && y >= 32 && y <= 48)) {
                return { color: manh >= 4.2 && manh <= 5.8 ? pal.crysLit : pal.crysMid, mat: 'emissive_rune' };
              }
            }
            if (y >= 49 || y <= 23) return { color: pal.basaltLit(x, y, z), mat: 'ashlar' };
            return { color: (Math.abs(x) + Math.floor(y / 4)) % 2 === 0 ? pal.basaltMid(x, y, z) : pal.basaltDeep(x, y, z), mat: 'ashlar' };
          },
          'ashlar',
        );

        // Armored slab waist tassets hanging cleanly over upper thighs (`ashlar` + `brass` trim)
        for (const s of [-1, 1]) {
          box(s < 0 ? -12 : 3, 17, 6, s < 0 ? -3 : 11, 27, 9, (x, y, z) => (
            y <= 19 ? pal.brassLit(x, y, z) : pal.basaltMid(x, y, z)
          ), 'ashlar');
          box(s < 0 ? -12 : 3, 18, 9, s < 0 ? -3 : 11, 20, 9, pal.brassMid, 'brass');
        }
        // Central belt tabard slab with rune diamond
        box(-3, 16, 7, 2, 27, 10, (x, y, z) => (y <= 18 ? pal.basaltEdge(x, y, z) : pal.basaltDeep(x, y, z)), 'ashlar');
        box(-1, 20, 10, 0, 24, 10, pal.crysMid, 'emissive_rune');

        // Heavy riveted bronze waist belt, shoulder collars & chest X-harness (`brass`)
        box(-12, 27, -9, 11, 30, 9, (x, y, z) => (
          y === 28 && (Math.abs(x) % 4 === 0 || Math.abs(z) % 4 === 0) ? pal.brassLit(x, y, z) : pal.brassMid(x, y, z)
        ), 'brass');
        for (const s of [-1, 1]) {
          // Bronze shoulder socket collar clamping crystal pauldrons
          ellipsoid(HC + s * 14.5, 51.0, 0.5, 5.4, 4.2, 8.8, (x, y, z) => (
            y >= 53 ? pal.brassLit(x, y, z) : y <= 49 ? pal.brassDeep(x, y, z) : pal.brassMid(x, y, z)
          ), 'brass');
          // Harness straps framing chest reactor bezel
          rod(
            [
              [HC + s * 11.5, 52.0, 8.8, 1.5],
              [HC + s * 6.5, 42.0, 10.6, 1.4],
              [HC + s * 9.5, 30.0, 8.8, 1.4],
            ],
            (_x, y, z) => (Math.floor(y) % 4 === 0 ? pal.brassLit(0, y, z) : pal.brassMid(0, y, z)),
            'brass',
          );
        }

        // Recessed octagonal bronze reactor bezel framing glowing violet-amethyst core (`emissive_rune`)
        ellipsoid(HC, 42.0, 10.6, 5.4, 5.6, 1.8, (x, y, z) => (
          Math.hypot(x - HC, y - 42) > 4.2 ? pal.brassLit(x, y, z) : pal.brassDeep(x, y, z)
        ), 'brass');
        ellipsoid(HC, 42.0, 11.2, 3.8, 4.0, 1.8, (_x, _y, _z, nx, ny) => {
          const r = Math.hypot(nx, ny);
          return r < 0.40 ? pal.crysCore : r < 0.72 ? pal.crysLit : pal.crysMid;
        }, 'emissive_rune');
        // Central faceted crystal shard protruding slightly forward from reactor core
        crystalShard(HC, 42.0, 11.2, HC, 42.0, 14.2, 2.0, 0.7, (_x, _y, _z, t) => (
          t > 0.65 ? pal.crysCore : pal.crysLit
        ), 'emissive_rune');

        // Jagged violet-amethyst crystal pauldrons erupting from both bronze shoulder sockets (`emissive_rune`)
        for (const s of [-1, 1]) {
          crystalShard(HC + s * 13.5, 51.0, 0.5, HC + s * 24.5, 69.5, -1.5, 3.6, 0.9, (_x, _y, _z, t) => (
            t > 0.72 ? pal.crysCore : t > 0.42 ? pal.crysLit : t > 0.18 ? pal.crysMid : pal.crysDeep
          ), 'emissive_rune');
          crystalShard(HC + s * 15.5, 50.0, 3.5, HC + s * 25.0, 62.5, 6.5, 2.8, 0.8, (_x, _y, _z, t) => (
            t > 0.65 ? pal.crysCore : t > 0.30 ? pal.crysMid : pal.crysDeep
          ), 'emissive_rune');
          crystalShard(HC + s * 14.5, 50.5, -4.5, HC + s * 22.8, 64.5, -10.5, 2.8, 0.8, (_x, _y, _z, t) => (
            t > 0.65 ? pal.crysCore : t > 0.30 ? pal.crysMid : pal.crysDeep
          ), 'emissive_rune');

          // Tall dorsal crystal spine fins behind shoulder blades
          crystalShard(HC + s * 6.5, 49.0, -9.0, HC + s * 9.5, 68.5, -15.0, 3.0, 0.85, (_x, _y, _z, t) => (
            t > 0.76 ? pal.crysCore : t > 0.42 ? pal.crysLit : t > 0.16 ? pal.crysMid : pal.crysDeep
          ), 'emissive_rune');
        }
        // Central dorsal spire
        crystalShard(HC, 50.0, -9.6, HC, 72.0, -14.8, 2.8, 0.8, (_x, _y, _z, t) => (
          t > 0.74 ? pal.crysCore : t > 0.35 ? pal.crysLit : pal.crysMid
        ), 'emissive_rune');
      });

      // 2. Head: angular chamfered monolith helm + bronze diadem + nape crest + crystal crown-horns + violet visor-eyes (3 draws)
      part('head', 'torso', [0, 56, 2], [-14, 52, -10], [14, 80, 16], 'ashlar', ({ box, crystalShard, placeSymmetricEyePair }) => {
        // Monolith basalt neck + chamfered octagonal head slab + rear occipital armor
        box(-5, 52, -4, 4, 57, 6, pal.basaltDeep, 'ashlar');
        box(-7, 56, -6, 6, 70, 9, (x, y, z) => (
          y >= 69 || Math.abs(x - HC) > 6 ? pal.basaltEdge(x, y, z) : (y <= 58 ? pal.basaltDeep(x, y, z) : pal.basaltMid(x, y, z))
        ), 'ashlar');
        box(-6, 56, -7, 5, 68, -6, pal.basaltLit, 'ashlar');
        box(-4, 56, -7, 3, 60, -7, pal.brassMid, 'brass');
        // Chamfered brow crest & jawline chin plate (keeps eye strip y=60..61 clear at front z=11!)
        box(-6, 63, 9, 5, 68, 11, pal.basaltLit, 'ashlar');
        box(-6, 56, 9, 5, 58, 11, pal.basaltDeep, 'ashlar');
        box(-7, 58, 9, -7, 63, 11, pal.basaltEdge, 'ashlar');
        box(6, 58, 9, 6, 63, 11, pal.basaltEdge, 'ashlar');

        // Riveted bronze diadem crown band & cheek clasps (`brass`)
        box(-8, 65, -4, 7, 67, 11, (x, y, z) => (x === -1 || x === 0 ? pal.brassLit(x, y, z) : pal.brassMid(x, y, z)), 'brass');
        box(-2, 65, 11, 1, 71, 12, pal.brassLit, 'brass');
        for (const s of [-1, 1]) {
          box(s < 0 ? -8 : 7, 57, 2, s < 0 ? -7 : 8, 65, 8, pal.brassMid, 'brass');
        }

        // Fierce symmetric glowing violet visor-eyes (`emissive_rune`, 4x2x4, flush-proud in recessed visor!)
        placeSymmetricEyePair({
          xEven: 2,
          yEven: 60,
          zEven: 8,
          width: 4,
          height: 2,
          depth: 4,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.crysMid,
          pupilHex: pal.eyePupil,
          glintHex: pal.crysCore,
          mat: 'eye_luminous',
        });

        // Twin amethyst crystal crown horns rising sharply from temples + central crest shard (`emissive_rune`)
        for (const s of [-1, 1]) {
          crystalShard(HC + s * 5.8, 67.0, 2.0, HC + s * 10.2, 77.5, -3.5, 2.1, 0.7, (_x, _y, _z, t) => (
            t > 0.65 ? pal.crysCore : t > 0.30 ? pal.crysLit : pal.crysDeep
          ), 'emissive_rune');
        }
        crystalShard(HC, 69.0, 2.0, HC, 78.2, -1.0, 2.2, 0.75, (_x, _y, _z, t) => (
          t > 0.65 ? pal.crysCore : pal.crysMid
        ), 'emissive_rune');
      });

      // 3. Left arm: basalt siege-gauntlet carrying faceted translucent-violet crystal buckler-shard (2 draws: ashlar, glass)
      part('arm_L', 'torso', [-15, 48, 0], [-30, 14, -12], [-10, 56, 16], 'ashlar', ({ rod, box, crystalShard }) => {
        rod(
          [
            [-14.5, 48.0, 0.0, 4.6, 4.6, 4.6],
            [-20.5, 37.5, 1.5, 4.2, 4.2, 4.2],
            [-22.0, 27.0, 4.5, 5.2, 4.8, 5.0],
            [-21.0, 19.5, 6.2, 4.8, 4.2, 4.8],
          ],
          (x, y, z) => (y >= 34 ? pal.basaltMid(x, y, z) : pal.basaltLit(x, y, z)),
          'ashlar',
        );
        box(-26, 16, 2, -16, 21, 10, pal.basaltEdge, 'ashlar');
        // Towering faceted amethyst crystal shield-blade (`glass`) bolted to outer forearm
        crystalShard(-25.0, 32.0, 5.0, -26.5, 51.0, 7.5, 3.8, 0.9, (_x, _y, _z, t) => (
          t > 0.70 ? pal.glassTip : t > 0.35 ? pal.glassMid : pal.glassDeep
        ), 'glass');
        crystalShard(-25.0, 31.0, 5.0, -26.2, 16.5, 10.5, 3.5, 0.85, (_x, _y, _z, t) => (
          t > 0.65 ? pal.glassTip : t > 0.30 ? pal.glassMid : pal.glassDeep
        ), 'glass');
        crystalShard(-24.5, 30.0, 2.0, -28.0, 38.0, -6.5, 2.8, 0.8, (_x, _y, _z, t) => (
          t > 0.65 ? pal.glassTip : pal.glassDeep
        ), 'glass');
      });

      // 4. Right arm: colossal prism-maul gauntlet bristling with glowing amethyst crystal spikes (2 draws: ashlar, emissive_rune)
      part('arm_R', 'torso', [15, 48, 0], [10, 10, -12], [32, 58, 22], 'ashlar', ({ rod, box, crystalShard }) => {
        rod(
          [
            [14.5, 48.0, 0.0, 4.6, 4.6, 4.6],
            [20.5, 37.5, 2.0, 4.4, 4.2, 4.4],
            [22.5, 26.5, 6.0, 5.6, 5.0, 5.4],
            [21.5, 18.5, 8.0, 5.4, 4.8, 5.6],
          ],
          (x, y, z) => (y >= 34 ? pal.basaltMid(x, y, z) : pal.basaltLit(x, y, z)),
          'ashlar',
        );
        box(16, 15, 3, 27, 22, 13, pal.basaltDeep, 'ashlar');
        // Bristling luminous amethyst prism-maul spikes around fist
        crystalShard(23.5, 22.0, 10.0, 26.0, 12.5, 17.8, 2.6, 0.75, (_x, _y, _z, t) => (
          t > 0.74 ? pal.crysCore : t > 0.38 ? pal.crysLit : t > 0.14 ? pal.crysMid : pal.crysDeep
        ), 'emissive_rune');
        crystalShard(25.5, 24.5, 6.5, 29.5, 34.5, 11.5, 2.5, 0.75, (_x, _y, _z, t) => (
          t > 0.68 ? pal.crysCore : pal.crysMid
        ), 'emissive_rune');
        crystalShard(25.0, 21.0, 4.5, 29.0, 14.0, -3.5, 2.2, 0.75, (_x, _y, _z, t) => (
          t > 0.68 ? pal.crysCore : pal.crysDeep
        ), 'emissive_rune');
      });

      // 5 & 6. Bronze-collared basalt pillar legs grounded solidly at y = 0..2 (2 draws each: ashlar, brass)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const lx0 = s < 0 ? -18 : 2;
        const lx1 = s < 0 ? -2 : 18;
        const px = s * 8;
        part(`leg_${side}`, 'torso', [px, 22, 0], [lx0, 0, -10], [lx1, 28, 12], 'ashlar', ({ box, rod }) => {
          rod(
            [
              [px, 25.5, 0.0, 5.2, 4.4, 5.0],
              [px + s * 0.6, 14.0, 0.2, 4.8, 4.2, 4.8],
              [px + s * 0.8, 5.0, 0.6, 5.4, 3.8, 5.2],
            ],
            (x, y, z) => (y >= 16 ? pal.basaltMid(x, y, z) : pal.basaltLit(x, y, z)),
            'ashlar',
          );
          // Stepped flat armored monolith footpad grounded solidly at y = 0..3
          box(Math.round(px - 5), 0, -6, Math.round(px + 5), 3, 8, (x, y, z) => (
            y >= 3 ? pal.basaltEdge(x, y, z) : pal.basaltDeep(x, y, z)
          ), 'ashlar');
          // Riveted bronze knee collar & ankle toe-band (`brass`)
          box(Math.round(px - 5), 13, 3, Math.round(px + 5), 17, 6, (x, y, z) => (
            y === 15 ? pal.brassLit(x, y, z) : pal.brassMid(x, y, z)
          ), 'brass');
          box(Math.round(px - 5), 2, 6, Math.round(px + 5), 4, 9, pal.brassMid, 'brass');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAbyssalBossEntry({
  id: ASSET_ID,
  name: '深井紫晶符文哨兵',
  nameEn: 'Deepwell Amethyst Crystal Sentinel',
  lore: '守卫地井深处古老矿殿的巨石晶核魔像。暗色玄武岩符文板甲以古铜铆环紧扣，双肩与脊背破岩生出尖锐紫晶巨簇，胸膛八角反应核与紫色面甲双眸灼灼生辉。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['underdark_mycelium_cavern', 'deepwell_underdark_cavern'],
  tier: 5,
  rigCategory: 'biped',
  sizeTier: 'colossal_construct_boss',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.037, y: 0, z: -0.612 }),
    max: Object.freeze({ x: 1.037, y: 2.72, z: 0.612 }),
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
      tag: 'amethyst_crystal_sentinel_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.037, y: 0, z: -0.612 }),
        max: Object.freeze({ x: 1.037, y: 2.72, z: 0.612 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 120,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'boss', 'delve_boss', 'underdark', 'deepwell', 'golem', 'crystal', 'biped', BIOME_ID],
  combatStats: {
    level: 14,
    maxHp: 720,
    ac: 20,
    speed: 8.5,
    abilities: { STR: 24, DEX: 8, CON: 24, INT: 6, WIS: 12, CHA: 8 },
    actions: ['prism_maul_crush', 'amethyst_aegis_bash', 'resonance_beam_pulse'],
    xpReward: 5100,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.56, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'shield_L', parentBoneId: 'arm_L', position: Object.freeze({ x: -0.34, y: -0.45, z: 0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: BOSS_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#161421', eyelidHex: '#4b4663' },
    mouth: { bone: 'head', lipHex: '#2b283d', backingHex: '#161421' },
    overlays: { eyeGlow01: 0.98, eyeGlowHex: '#cb66ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: { rewardCategory: 'armor_relic' },
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'ashlar', secondary: 'emissive_rune', fixed: 'brass' },
  buildVisual: buildCrystalSentinelVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
