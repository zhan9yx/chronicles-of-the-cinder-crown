/**
 * @file src/content/packs/fauna/ancient_runic_constructs_and_automatons/crt_auto_copperanvil_clockwork_forge_golem.js
 * Copperanvil Clockwork Forge Golem (`crt_auto_copperanvil_clockwork_forge_golem`).
 * Biome: `terracotta_canyon`, Polity: `commonwealth_copperanvil` (vs = 0.033m).
 *
 * Broad-shouldered riveted dwarven brass-and-dark-iron deep-mine clockwork golem
 * (`biped`, 6 bones, 14 drawCalls):
 * - Massive barrel-chested dark-iron furnace torso (`iron`) belted with riveted
 *   gilded brass bands & twin towering vented shoulder chimneys (`brass`),
 *   housing a blazing amber furnace chest-grate behind vertical iron bars
 *   (`emissive_rune`, strictly zero static fluid placeholders!) and a rear
 *   riveted pressure-boiler drum with glowing gauge core.
 * - Squat armored dwarven domed rivet-helm (`head`) sunk between broad boiler
 *   shoulders with flanged brass brow cowl, ribbed exhaust jaw-plate, and
 *   symmetrical blazing amber optic lenses (`emissive_rune`, 4x2x4, even-aligned).
 * - Articulated hydraulic piston arms: `arm_L` mounts a carved runestone anvil
 *   slab buckler (`stone` + `iron` + `brass`), `arm_R` wields a colossal
 *   dwarven brass-and-iron steam forge-hammer with glowing rune heat-vents.
 * - Heavy piston-braced iron greaves and anvil-plated sabatons grounded 3 vox
 *   thick at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  AUTOMATON_BIPED_ACTIONS,
  buildAutomatonEntry,
  buildAutomatonRig,
  makeSymEyeSockets,
} from './automatonRigKit.js';

export const ASSET_ID = 'crt_auto_copperanvil_clockwork_forge_golem';
export const BIOME_ID = 'terracotta_canyon';
export const POLITY_ID = 'commonwealth_copperanvil';
export const VOXEL_SIZE_METERS = 0.033;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['iron', 'brass', 'stone', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'dwarven_clockwork_golem',
  archetype: 'broad_forge_automaton',
  intelligenceTier: 'Instinct',
  dignityTier: 'CopperanvilForgeGolem',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.96,
  moodTint: Object.freeze([1.0, 0.56, 0.12]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  eyeY: 56,
  zFront: 11,
  depth: 4,
  width: 4,
  height: 2,
  innerGap: 2,
  headPivotY: 54,
  vs: VS,
  irisHex: '#ff961c',
  eyelidHex: '#593b1a',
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
  strideHz: 0.72,
  sway: 0.032,
  lateral: 0.016,
  counter: 0.05,
  breathHz: 0.34,
  breath: 0.012,
  curiosity: 0.10,
  windup: 0.48,
  strike: 0.22,
  recovery: 0.50,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'forge_golem_copper_ember',
    look: Object.freeze({ form: 'copper_ember', biome: BIOME_ID }),
    summaryZh: '铜砧发条熔炉魔像：铆接黑铁锅炉身、黄铜双烟囱、烈珀炉栅与蒸汽重锤',
  }),
  Object.freeze({
    id: 'forge_golem_cobalt_quench',
    look: Object.freeze({ form: 'cobalt_quench', biome: 'copperanvil_deep_mines' }),
    summaryZh: '深矿淬火冷铁魔像：寒铁铆甲、古锡铜管囱与苍蓝奥术炉火',
  }),
]);

const P_EMBER = Object.freeze({
  ironDeep: paint('metal', 0x1d1e24, { variance: 0.04 }),
  ironMid: paint('metal', 0x353842, { variance: 0.05 }),
  ironEdge: paint('metal', 0x626875, { variance: 0.04 }),
  brassDeep: paint('metal', 0x6e471b, { variance: 0.05 }),
  brassMid: paint('metal', 0xb87e2e, { variance: 0.05 }),
  brassLit: paint('metal', 0xebbb5b, { variance: 0.04 }),
  copperTrim: paint('metal', 0xba6030, { variance: 0.05 }),
  stoneDeep: paint('ashlar', 0x302f36, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneMid: paint('ashlar', 0x52515c, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneEdge: paint('ashlar', 0x7b7987, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  glowDeep: 0xb84206,
  glowMid: 0xff8c1a,
  glowCore: 0xfff09c,
});

const P_COBALT = Object.freeze({
  ...P_EMBER,
  ironDeep: paint('metal', 0x171c24, { variance: 0.04 }),
  ironMid: paint('metal', 0x2c3645, { variance: 0.05 }),
  ironEdge: paint('metal', 0x5c6d85, { variance: 0.04 }),
  brassDeep: paint('metal', 0x4b535c, { variance: 0.05 }),
  brassMid: paint('metal', 0x87929c, { variance: 0.05 }),
  brassLit: paint('metal', 0xc8d2db, { variance: 0.04 }),
  copperTrim: paint('metal', 0x52718f, { variance: 0.05 }),
  glowDeep: 0x0e6fb8,
  glowMid: 0x3dbbff,
  glowCore: 0xdff8ff,
});

export function buildCopperanvilClockworkForgeGolemVisual(ctx = {}) {
  const form = ctx.look?.form || 'copper_ember';
  const pal = form === 'cobalt_quench' ? P_COBALT : P_EMBER;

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
    animCfg: { heaveMul: 0.28, speed: 2.05, swingMul: 0.90 },
    sculpt(part) {
      // 1. Torso: broad riveted dwarven furnace chassis, twin vented chimneys, amber chest-grate & rear boiler (3 draws)
      part('torso', 'root', [0, 34, 0], [-24, 14, -18], [26, 70, 16], 'iron', ({ torsoLoft, box, cylinder, ellipsoid, rod }) => {
        // Massive barrel-shouldered dwarven dark-iron furnace hull
        torsoLoft(
          [
            { y: 22, z: 0.0, rx: 12.2, rz: 9.0 },
            { y: 31, z: 0.4, rx: 14.2, rz: 10.6 },
            { y: 42, z: 0.8, rx: 16.4, rz: 11.4 },
            { y: 50, z: 0.8, rx: 17.6, rz: 10.8 },
            { y: 54, z: 0.6, rx: 11.4, rz: 8.6 },
          ],
          (x, y, z) => {
            const isRivetRow = y === 26 || y === 31 || y === 47 || y === 51;
            const isRivet = isRivetRow && Math.abs(x - 0.5) % 4 < 1;
            if (isRivet) return { color: pal.brassLit(x, y, z), mat: 'brass' };
            if (y === 25 || y === 26 || y === 49) return { color: pal.brassMid(x, y, z), mat: 'brass' };
            return y >= 44 ? pal.ironEdge(x, y, z) : (y % 5 === 0 ? pal.ironDeep(x, y, z) : pal.ironMid(x, y, z));
          },
          'iron',
          2.65,
        );

        // Solid dark-iron pelvis bridge connecting heavy legs cleanly
        box(-12, 18, -7, 13, 24, 7, pal.ironDeep, 'iron');
        // Riveted brass waist apron belt & central dwarf-cog buckle
        box(-13, 22, -9, 14, 26, 11, (x, y, z) => (
          y === 22 || y === 26 ? pal.brassLit(x, y, z) : pal.brassMid(x, y, z)
        ), 'brass');
        box(-4, 21, 10, 5, 27, 13, pal.brassLit, 'brass');
        // Front armored loin-tasset guard plate
        box(-6, 15, 8, 7, 22, 10, (x, y, z) => (
          Math.abs(x - 0.5) >= 5.5 || y === 15 ? { color: pal.brassMid(x, y, z), mat: 'brass' } : pal.ironMid(x, y, z)
        ), 'iron');

        // Glowing amber furnace chest-grate behind vertical dark-iron grill bars (`emissive_rune`, 2+ vox thick!)
        box(-7, 32, 8, 8, 45, 11, (x, y, z) => (
          Math.abs(x - 0.5) <= 4.5 && y >= 35 && y <= 42 && z >= 10 ? pal.glowCore : (z >= 9 ? pal.glowMid : pal.glowDeep)
        ), 'emissive_rune');
        // Beveled riveted brass furnace hatch frame
        box(-9, 30, 10, 10, 32, 13, pal.brassLit, 'brass');
        box(-9, 45, 10, 10, 47, 13, pal.brassLit, 'brass');
        box(-9, 30, 10, -7, 47, 13, pal.brassMid, 'brass');
        box(8, 30, 10, 10, 47, 13, pal.brassMid, 'brass');
        // Vertical dark-iron protective furnace grate bars across glowing hearth
        for (const gx of [-4, 0, 1, 5]) {
          box(gx, 32, 12, gx, 45, 13, pal.ironDeep, 'iron');
        }

        // Rear cylindrical riveted dwarven pressure boiler drum + pressure core glow
        cylinder('x', -11, 12, 41, -12.5, 6.2, (x, y, z) => (
          Math.abs(x - 0.5) % 6 <= 1 ? pal.brassLit(x, y, z) : pal.copperTrim(x, y, z)
        ), 'brass');
        // Glowing pressure sight-glass port on rear boiler center
        box(-3, 38, -18, 4, 44, -15, (x, y) => (
          Math.abs(x - 0.5) <= 1.2 && y >= 40 && y <= 42 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');

        // Broad flanged brass boiler pauldrons + twin towering vented shoulder chimneys!
        for (const s of [-1, 1]) {
          const px = 0.5 + s * 16.5;
          ellipsoid(px, 48.5, 0.5, 6.4, 5.4, 7.6, (x, y, z) => (
            y >= 51 || Math.abs(x - px) >= 4.5 ? pal.brassLit(x, y, z) : pal.brassMid(x, y, z)
          ), 'brass');
          // Twin towering vented smokestack chimneys rising steeply from upper rear shoulders
          const cx = Math.round(0.5 + s * 12.5);
          cylinder('y', 48, 65, cx, -5.5, 3.0, (x, y, z) => (
            y === 55 || y === 60 || y >= 64 ? pal.brassLit(x, y, z) : (y % 4 === 0 ? pal.ironDeep(x, y, z) : pal.copperTrim(x, y, z))
          ), 'brass');
          // Slotted dark-iron exhaust vent collar & spark crown atop chimney
          cylinder('y', 63, 66, cx, -5.5, 3.9, (x, y, z) => (
            y === 65 && (x + z) % 2 === 0 ? pal.glowMid : pal.ironDeep(x, y, z)
          ), 'iron');
          // Chimney exhaust ember glow core peeking inside flue throat
          cylinder('y', 66, 67, cx, -5.5, 2.2, pal.glowMid, 'emissive_rune');
          // Curved brass steam feed-pipe bridging rear boiler drum into chimney base
          rod(
            [
              [cx, 44.0, -12.5, 1.4],
              [cx, 48.0, -10.5, 1.3],
              [cx, 52.0, -7.0, 1.3],
            ],
            pal.brassLit,
            'brass',
          );
          // Angled brass rain-cap held by twin vertical iron struts
          box(cx - 2, 66, -7, cx - 2, 68, -4, pal.ironEdge, 'iron');
          box(cx + 2, 66, -7, cx + 2, 68, -4, pal.ironEdge, 'iron');
          box(cx - 4, 68, -9, cx + 4, 69, -2, pal.brassMid, 'brass');
        }
      });

      // 2. Head: squat armored dwarven domed rivet-helm + brass brow cowl + ribbed exhaust beard + symmetric amber optics (3 draws)
      part('head', 'torso', [0, 54, 2], [-12, 49, -6], [14, 66, 15], 'iron', ({ ellipsoid, box, stampSymmetricGlowEyes }) => {
        // Broad domed riveted dwarven iron helm centered at x = 0.5
        ellipsoid(0.5, 57.5, 3.6, 7.6, 6.8, 7.4, (x, y, z) => (
          y >= 62.5 ? pal.ironEdge(x, y, z) : pal.ironMid(x, y, z)
        ), 'iron');
        // Flanged gilded brass brow visor cowl strictly >= 2 vox above optic lenses (`eyeY = 56..57`)
        box(-7, 58, 5, 8, 61, 11, (x, y, z) => (
          y === 61 || Math.abs(x - 0.5) >= 6 ? pal.brassLit(x, y, z) : pal.brassMid(x, y, z)
        ), 'brass');
        // Central brass ridge crest & rivet cap along crown
        box(-1, 61, -2, 2, 65, 9, pal.brassLit, 'brass');
        // Heavy dwarven armored bronze exhaust-grill lower face / metallic "beard" baffle (`y = 50..55`)
        box(-6, 50, 7, 7, 55, 11, (x, y, z) => (
          Math.abs(x - 0.5) % 2 === 0 ? pal.brassLit(x, y, z) : pal.brassDeep(x, y, z)
        ), 'brass');
        // Nasal divider separating left and right optic lenses cleanly (x = 0..1)
        box(0, 55, 9, 1, 59, 12, pal.brassLit, 'brass');
        // Recessed dark-iron optic housing backing strictly behind zFront=11
        box(-6, 55, 6, 7, 58, 9, pal.ironDeep, 'iron');
        // Twin symmetrical blazing amber optic lenses (`eye_luminous` ID 33, 4x2x4, y=56..57, zFront=11 odd!)
        // Blinks cleanly via eye_blink_closed / eye_shutter_step while torso furnace & hammer keep steady emissive_rune (ID 18).
        stampSymmetricGlowEyes(56, 11, 4, {
          width: 4,
          height: 2,
          innerGap: 2,
          mat: 'eye_luminous',
          coreHex: pal.glowCore,
          midHex: pal.glowMid,
          deepHex: pal.glowDeep,
        });
      });

      // 3. Left arm: hydraulic piston arm + carved dwarven runestone anvil buckler shield (3 draws: iron, brass, stone)
      part('arm_L', 'torso', [-18, 46, 0], [-30, 15, -10], [-10, 52, 16], 'iron', ({ rod, box }) => {
        rod(
          [
            [-16.5, 46.5, 0.5, 4.8],
            [-22.0, 37.5, 1.5, 4.2],
            [-23.2, 28.0, 4.8, 4.0],
            [-22.5, 21.5, 8.2, 3.8],
          ],
          (x, y, z, t) => (t > 0.34 && t < 0.52 ? { color: pal.brassLit(x, y, z), mat: 'brass' } : pal.ironMid(x, y, z)),
          'iron',
        );
        // Heavy brass forearm piston collar & clawed vice gauntlet
        box(-26, 25, 1, -19, 32, 8, pal.brassMid, 'brass');
        box(-26, 17, 5, -18, 23, 13, pal.ironEdge, 'iron');
        // Carved granite dwarven forge-runestone buckler slab strapped to outer arm
        box(-29, 18, -2, -26, 37, 11, (x, y, z) => (
          y === 18 || y === 37 || z === -2 || z === 11
            ? { color: pal.brassMid(x, y, z), mat: 'brass' }
            : (Math.abs(y - 27.5) <= 1.2 || Math.abs(z - 4.5) <= 1.2 ? pal.stoneEdge(x, y, z) : pal.stoneMid(x, y, z))
        ), 'stone');
      });

      // 4. Right arm: hydraulic piston arm wielding colossal dwarven brass-and-iron steam forge-hammer (3 draws)
      part('arm_R', 'torso', [19, 46, 0], [10, 8, -12], [33, 52, 42], 'iron', ({ rod, box, cylinder }) => {
        rod(
          [
            [17.5, 46.5, 0.5, 4.8],
            [23.0, 37.5, 2.0, 4.2],
            [24.0, 28.0, 6.2, 4.0],
            [23.5, 23.0, 10.5, 3.8],
          ],
          (x, y, z, t) => (t > 0.34 && t < 0.52 ? { color: pal.brassLit(x, y, z), mat: 'brass' } : pal.ironMid(x, y, z)),
          'iron',
        );
        box(20, 19, 6, 27, 26, 14, pal.brassMid, 'brass');
        // Thick riveted iron forge-hammer shaft running cleanly forward-back
        rod([[23.5, 23.0, -6.0, 1.9], [23.5, 23.0, 31.0, 2.0]], pal.ironEdge, 'iron');
        box(21, 20, -9, 26, 26, -6, pal.brassLit, 'brass');
        // Colossal dwarven steam hammer-head (`z = 23..38, y = 13..33`)
        box(17, 13, 24, 30, 33, 36, (x, y, z) => {
          const isBand = y <= 15 || y >= 31 || x <= 18 || x >= 29;
          return isBand ? { color: pal.brassLit(x, y, z), mat: 'brass' } : pal.ironMid(x, y, z);
        }, 'iron');
        // Rear striking anvil face & forward beveled peen block with embossed brass rune cross
        box(18, 15, 36, 29, 31, 39, (x, y, z) => (
          z === 39 && (Math.abs(x - 23.5) <= 1.2 || Math.abs(y - 23) <= 1.2)
            ? { color: pal.brassLit(x, y, z), mat: 'brass' }
            : pal.ironEdge(x, y, z)
        ), 'iron');
        // Glowing amber rune heat-vents along both hammer flanks (`emissive_rune`, 2-vox wide!)
        cylinder('x', 16, 31, 23, 30, 2.6, (x, y, z) => (
          Math.abs(y - 23) <= 1 && Math.abs(z - 30) <= 1 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');
      });

      // 5-6. Heavy hydraulic dark-iron greaves & broad anvil-plated sabatons grounded 3 vox thick at y = 0..2 (1 draw each: iron)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 8.0;
        const xLo = Math.floor(cx - 6);
        const xHi = Math.ceil(cx + 6);
        part(legName, 'torso', [cx, 22, 0], [xLo, 0, -8], [xHi, 25, 11], 'iron', ({ rod, box }) => {
          rod(
            [
              [cx, 22.5, 0.0, 5.2, 4.8, 5.0],
              [cx + s * 0.6, 12.5, 1.0, 4.8, 4.4, 4.8],
              [cx + s * 0.6, 3.0, 0.4, 4.6, 3.0, 4.8],
            ],
            (x, y, z) => (y % 5 === 0 ? pal.ironEdge(x, y, z) : pal.ironMid(x, y, z)),
            'iron',
          );
          // Heavy riveted iron knee bumper guard
          box(cx + s * 0.6 - 3.5, 10, 4, cx + s * 0.6 + 3.5, 16, 7, pal.ironEdge, 'iron');
          // Broad dwarven anvil-boot grounded 3 vox thick at y = 0..2
          box(cx + s * 0.6 - 4.5, 0, -5, cx + s * 0.6 + 4.5, 2, 10, (x, y, z) => (
            y === 0 || z >= 8 ? pal.ironEdge(x, y, z) : pal.ironDeep(x, y, z)
          ), 'iron');
          box(cx + s * 0.6 - 3.5, 3, -3, cx + s * 0.6 + 3.5, 4, 8, pal.ironMid, 'iron');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAutomatonEntry({
  id: ASSET_ID,
  name: '铜砧发条熔炉魔像',
  nameEn: 'Copperanvil Clockwork Forge Golem',
  lore: '铜砧联邦深矿铸造所的矮人重型发条守护者。铆接黑铁身躯配以双座排烟铜囱与沸腾炉栅，手臂搭载活塞重锤与符文石盾，镇守地底古老矿道与秘宝库房。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['terracotta_canyon', 'copperanvil_deep_mines', 'red_mesa'],
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'huge_forge_golem',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.0065, y: 0, z: -0.957 }),
    max: Object.freeze({ x: 1.0065, y: 2.31, z: 0.957 }),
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
      tag: 'copperanvil_clockwork_forge_golem_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.96, y: 0, z: -0.60 }),
        max: Object.freeze({ x: 1.02, y: 2.31, z: 1.32 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'construct', 'automaton', 'clockwork', 'dwarven', 'forge', 'golem', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 3,
    rewardCategory: 'armor_relic',
    climateTags: ['arid', 'subterranean_mine'],
    sourceEventTags: ['deep_mine_guardian', 'forge_automaton_encounter'],
  },
  combatStats: {
    level: 9,
    maxHp: 325,
    ac: 19,
    speed: 7.5,
    abilities: { STR: 24, DEX: 8, CON: 23, INT: 8, WIS: 12, CHA: 6 },
    actions: ['steam_hammer_slam', 'furnace_vent_burst', 'anvil_bulwark'],
    xpReward: 2100,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.24, y: -0.72, z: 0.90 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: AUTOMATON_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1d1e24', eyelidHex: '#b87e2e' },
    mouth: { bone: 'head', lipHex: '#b87e2e', backingHex: '#1d1e24' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#ff961c' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'iron', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildCopperanvilClockworkForgeGolemVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
