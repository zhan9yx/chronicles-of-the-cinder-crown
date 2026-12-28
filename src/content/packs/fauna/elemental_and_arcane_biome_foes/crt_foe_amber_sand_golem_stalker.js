/**
 * @file src/content/packs/fauna/elemental_and_arcane_biome_foes/crt_foe_amber_sand_golem_stalker.js
 * Amber Sand Golem Stalker (`crt_foe_amber_sand_golem_stalker`).
 * Biome: `amber_canyon_badlands`, Polity: `sunspire_sultanate`, Rarity: 3 (vs = 0.032m).
 *
 * Heavy carved red-sandstone and gilded-bronze desert sentinel construct:
 * - Stepped ziggurat pyramid shoulders (`ashlar` + `brass` trim) crowning a broad
 *   chiseled torso with fluted belt pteruges and a radiant notched golden
 *   solar-disc core (`emissive_rune`) front and back inside a bronze sun-ring bezel.
 * - Sentinel sandstone helm with flared nemes side-flanges, flush bronze brow
 *   diadem, and unoccluded luminous amber eye-visage (`eye_cornea`, 4x2x2 even-bin
 *   symmetric).
 * - Heavy articulated arms wielding oversized bronze knuckle bracers with spiked
 *   impact studs and bronze elbow cuffs, even-bin aligned (`X[-24..25]`) for
 *   exact 0.00% LOD0->LOD1 bounds drift.
 * - Stout carved sandstone pillar legs grounded on sculpted compacted desert-sand
 *   plinth feet (`sand`, 3 vox thick at `y = 0..2`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  FOE_BIPED_ACTIONS,
  buildElementalFoeEntry,
  buildElementalFoeRig,
  hash3,
  makeSymEyeSockets,
} from './elementalFoeRigKit.js';

export const ASSET_ID = 'crt_foe_amber_sand_golem_stalker';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'sunspire_sultanate';
export const BELT_ID = 'arid_frontier';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['ashlar', 'sand', 'brass', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'desert_solar_construct',
  archetype: 'stepped_sandstone_golem',
  intelligenceTier: 'Instinct',
  dignityTier: 'AmberSandGolemStalker',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.96,
  moodTint: Object.freeze([1.0, 0.76, 0.16]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xInnerEven: 2,
  yEven: 56,
  zEven: 6,
  width: 4,
  height: 2,
  depth: 2,
  headPivotX: 0,
  headPivotY: 51,
  headPivotZ: 0,
  vs: VS,
  irisHex: '#ffc826',
  eyelidHex: '#9d4c33',
  pupilShape: 'Slit',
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
  strideHz: 0.74,
  sway: 0.032,
  lateral: 0.014,
  counter: 0.05,
  breathHz: 0.25,
  breath: 0.008,
  curiosity: 0.12,
  windup: 0.48,
  strike: 0.22,
  recovery: 0.50,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'amber_sand_golem_sunspire',
    look: Object.freeze({ form: 'sunspire_solar', biome: BIOME_ID }),
    summaryZh: '琥珀赤砂日轮魔像：赤红砂岩阶梯护肩、鎏金青铜指虎护腕与煌金日轮核心',
  }),
  Object.freeze({
    id: 'amber_sand_golem_dusk_verdigris',
    look: Object.freeze({ form: 'dusk_sandstone', biome: 'sunspire_dunes' }),
    summaryZh: '暮沙青锈日轮魔像：玫瑰赭砂岩躯体、铜绿古青铜甲饰与赤橙烈阳核心',
  }),
]);

const P_SOLAR = Object.freeze({
  stoneDeep: paint('ashlar', 0x7c3926, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneMid: paint('ashlar', 0xb35c3a, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneLit: paint('ashlar', 0xd68553, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.03 }),
  stoneBand: paint('ashlar', 0x8f462d, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  bronzeDeep: paint('metal', 0x704a1e, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xbc8632, { variance: 0.04 }),
  bronzeLit: paint('metal', 0xe8c468, { variance: 0.03 }),
  sandDeep: paint('plaster', 0xb5864c, { variance: 0.05 }),
  sandMid: paint('plaster', 0xd4aa6b, { variance: 0.05 }),
  sandLit: paint('plaster', 0xe7c88d, { variance: 0.04 }),
  glowDeep: 0xc26508,
  glowMid: 0xffb31a,
  glowCore: 0xfff5c0,
  eyeIris: 0xffc826,
  eyeLight: 0xfff08a,
  eyeDark: 0xb05806,
  eyePupil: 0x3b1704,
  eyeGlint: 0xfffce8,
});

const P_DUSK = Object.freeze({
  ...P_SOLAR,
  stoneDeep: paint('ashlar', 0x5c3e3b, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneMid: paint('ashlar', 0x8c635c, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  stoneLit: paint('ashlar', 0xba9084, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.03 }),
  stoneBand: paint('ashlar', 0x6e4a44, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  bronzeDeep: paint('metal', 0x2f5e56, { variance: 0.04 }),
  bronzeMid: paint('metal', 0x538f82, { variance: 0.04 }),
  bronzeLit: paint('metal', 0x93c4b3, { variance: 0.03 }),
  sandDeep: paint('plaster', 0x94795d, { variance: 0.05 }),
  sandMid: paint('plaster', 0xbca180, { variance: 0.05 }),
  sandLit: paint('plaster', 0xd6bfa0, { variance: 0.04 }),
  glowDeep: 0xb8380a,
  glowMid: 0xff6f1c,
  glowCore: 0xffebc2,
  eyeIris: 0xff8424,
  eyeLight: 0xffd480,
  eyeDark: 0x8c2704,
});

export function buildAmberSandGolemStalkerVisual(ctx = {}) {
  const form = ctx.look?.form || 'sunspire_solar';
  const pal = form === 'dusk_sandstone' ? P_DUSK : P_SOLAR;

  return buildElementalFoeRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: FOE_BIPED_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    animCfg: { heaveMul: 0.28, speed: 2.1, swingMul: 0.92 },
    sculpt(part) {
      // 1. Torso: red-sandstone monolith cuirass, stepped pyramid shoulders, solar-disc core & flush rear disc (3 draws)
      part('torso', 'root', [0, 32, 0], [-24, 14, -14], [25, 57, 13], 'ashlar', ({ torsoLoft, box, runeRing }) => {
        torsoLoft(
          [
            { y: 21, z: 0.0, rx: 8.6, rz: 6.2 },
            { y: 29, z: 0.2, rx: 8.0, rz: 6.0 },
            { y: 37, z: 0.5, rx: 11.4, rz: 7.4 },
            { y: 46, z: 0.6, rx: 13.8, rz: 8.0 },
            { y: 51, z: 0.4, rx: 10.6, rz: 7.0 },
          ],
          (x, y, z) => {
            if (y === 27 || y === 34 || y === 47) {
              return { color: pal.bronzeMid(x, y, z), mat: 'brass' };
            }
            const dx = Math.abs(x - 0.5);
            if (z >= 4 && y >= 30 && y <= 49 && Math.abs(dx - Math.abs(y - 39) * 0.55) <= 0.7 && dx >= 4.2) {
              return { color: pal.bronzeLit(x, y, z), mat: 'brass' };
            }
            if (y % 5 === 0) return pal.stoneBand(x, y, z);
            if (z >= 5 || y >= 45) return pal.stoneLit(x, y, z);
            return hash3(x, y, z, 23) > 0.72 ? pal.stoneDeep(x, y, z) : pal.stoneMid(x, y, z);
          },
          'ashlar',
          2.6,
        );

        // Solid bronze-bound hip bridge and sandstone loin-slab pteruges
        box(-9, 18, -5, 10, 23, 5, pal.stoneDeep, 'ashlar');
        box(-10, 22, -6, 11, 25, 7, pal.bronzeMid, 'brass');
        for (const tx of [-7, 0.5, 8]) {
          box(tx - 2.5, 14, 5, tx + 2.5, 22, 7, (x, y, z) => (
            y <= 15 || Math.abs(x - tx) >= 2.2 ? { color: pal.bronzeLit(x, y, z), mat: 'brass' } : pal.stoneLit(x, y, z)
          ), 'ashlar');
          box(tx - 2.5, 15, -7, tx + 2.5, 22, -5, (x, y, z) => (
            y <= 16 ? { color: pal.bronzeMid(x, y, z), mat: 'brass' } : pal.stoneMid(x, y, z)
          ), 'ashlar');
        }
        box(-2, 22, 7, 3, 26, 9, pal.bronzeLit, 'brass');

        // Iconic Stepped Ziggurat Pyramid Shoulders (3 carved sandstone tiers rimmed in bronze!)
        for (const s of [-1, 1]) {
          const sx = Math.round(0.5 + s * 15.5);
          box(sx - 6, 42, -7, sx + 6, 46, 7, (x, y, z) => (
            y === 46 ? { color: pal.bronzeLit(x, y, z), mat: 'brass' } : pal.stoneMid(x, y, z)
          ), 'ashlar');
          box(sx - 4, 47, -5, sx + 4, 50, 5, (x, y, z) => (
            y === 50 ? { color: pal.bronzeMid(x, y, z), mat: 'brass' } : pal.stoneLit(x, y, z)
          ), 'ashlar');
          box(sx - 2, 51, -3, sx + 2, 53, 3, (x, y, z) => (
            y === 53 ? { color: pal.bronzeLit(x, y, z), mat: 'brass' } : pal.stoneLit(x, y, z)
          ), 'ashlar');
          box(sx - 1, 54, -1, sx + 1, 55, 1, pal.bronzeLit, 'brass');
        }

        // Notched bronze solar-disc bezel with recessed amber sun-engine & sculpted bronze aperture louvers (`y = 33..45`)
        runeRing(0.5, 39.0, 8.2, 6.2, 3.8, 1.0, 'xy', (_x, _y, _z, ang) => (
          Math.cos(ang * 8) > 0.3 ? pal.bronzeLit : pal.bronzeMid
        ), 'brass');
        for (const [rx, ry] of [[0.5, 45.5], [0.5, 32.5], [-6.5, 39.0], [7.5, 39.0]]) {
          box(rx - 0.5, ry - 0.5, 7, rx + 0.5, ry + 0.5, 9, pal.bronzeLit, 'brass');
        }
        // Deeply recessed glowing solar core (`z = 6..8`, behind bronze iris ribs at `z = 9`!)
        for (let dy = -3; dy <= 3; dy += 1) {
          for (let x = -3; x <= 4; x += 1) {
            const dist = Math.hypot(x - 0.5, dy);
            if (dist > 3.7) continue;
            box(x, 39 + dy, 6, x, 39 + dy, 8, (_px, _py, pz) => (
              dist <= 1.6 && pz >= 8 ? pal.glowCore : (pz >= 7 ? pal.glowMid : pal.glowDeep)
            ), 'emissive_rune');
          }
        }
        // Proud bronze aperture cross-louvers framing the recessed solar engine (`z = 9`)
        box(-4, 39, 9, -2, 39, 9, pal.bronzeLit, 'brass');
        box(3, 39, 9, 5, 39, 9, pal.bronzeLit, 'brass');
        box(0, 42, 9, 1, 44, 9, pal.bronzeLit, 'brass');
        box(0, 34, 9, 1, 36, 9, pal.bronzeLit, 'brass');
        // Recessed circular dorsal solar exhaust bezel with bronze louver ribs (`z = -10..-6`, even minZ = -10!)
        runeRing(0.5, 39.0, -9.0, 5.4, 3.2, 1.0, 'xy', pal.bronzeMid, 'brass');
        for (let dy = -3; dy <= 3; dy += 1) {
          for (let x = -3; x <= 4; x += 1) {
            const dist = Math.hypot(x - 0.5, dy);
            if (dist > 3.2) continue;
            box(x, 39 + dy, -9, x, 39 + dy, -6, (_px, _py, pz) => (
              dist <= 1.4 && pz <= -9 ? pal.glowCore : (pz <= -8 ? pal.glowMid : pal.glowDeep)
            ), 'emissive_rune');
          }
        }
        box(-3, 39, -10, 4, 39, -9, pal.bronzeMid, 'brass');
        box(0, 36, -10, 1, 42, -9, pal.bronzeLit, 'brass');
        box(-5, 50, -4, 6, 53, 5, pal.bronzeDeep, 'brass');
      });

      // 2. Head: carved sentinel sandstone helm, nemes hood, flush bronze brow & luminous amber eye_cornea (3 draws)
      part('head', 'torso', [0, 51, 0], [-10, 50, -8], [11, 63, 9], 'ashlar', ({ box, placeSymmetricCorneaEyes }) => {
        box(-5, 52, -5, 6, 61, 6, (x, y, z) => (
          y === 55 ? pal.stoneBand(x, y, z) : (z >= 4 || y >= 60 ? pal.stoneLit(x, y, z) : pal.stoneMid(x, y, z))
        ), 'ashlar');
        // Flared desert nemes-hood side flanges
        for (const s of [-1, 1]) {
          const fx = s < 0 ? -7 : 8;
          box(Math.min(fx, fx - s * 2), 51, -4, Math.max(fx, fx - s * 2), 60, 4, (x, y, z) => (
            y % 3 === 0 ? { color: pal.bronzeMid(x, y, z), mat: 'brass' } : pal.stoneMid(x, y, z)
          ), 'ashlar');
        }
        // Flush bronze brow diadem (`z <= 6` so eyes at `z = 6..7` gleam with zero top shadow!)
        box(-6, 59, -5, 7, 61, 6, pal.bronzeMid, 'brass');
        box(-2, 60, -2, 3, 63, 6, (x, y, z) => (
          y === 63 || z >= 5 ? pal.bronzeLit(x, y, z) : pal.bronzeMid(x, y, z)
        ), 'brass');
        // Carved nose-bridge divider & recessed visor cheek frame
        box(0, 54, 6, 1, 58, 7, pal.bronzeLit, 'brass');
        box(-5, 52, 6, 6, 55, 6, pal.stoneDeep, 'ashlar');
        box(-2, 51, 5, 3, 54, 8, pal.bronzeMid, 'brass');
        box(-5, 56, 5, 6, 57, 5, pal.stoneDeep, 'ashlar');
        // Symmetric luminous amber `eye_cornea` eyes (4x2x2 even-bin aligned: y=56..57, z=6..7!)
        placeSymmetricCorneaEyes({
          xInnerEven: 2,
          yEven: 56,
          zEven: 6,
          width: 4,
          height: 2,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_luminous',
        });
      });

      // 3-4. Heavy sandstone arms with symmetric bronze knuckle bracers (`X[-24..25]` -> 0.00% X drift!)
      for (const [armName, s] of [['arm_L', -1], ['arm_R', 1]]) {
        const px = s < 0 ? -16 : 17;
        const xLo = s < 0 ? -24 : 10;
        const xHi = s < 0 ? -9 : 25;
        const fistExtraZ = s > 0 ? 15 : 13;
        part(armName, 'torso', [px, 43, 0], [xLo, 14, -8], [xHi, 48, 17], 'ashlar', ({ rod, box }) => {
          rod(
            [
              [px - s * 1.5, 44.0, 0.5, 4.4],
              [px + s * 2.5, 35.0, 1.5, 4.0],
              [px + s * 3.0, 26.5, 4.8, 4.2],
              [px + s * 2.5, 20.5, 8.2, 4.4],
            ],
            (x, y, z, t) => (
              t > 0.36 && t < 0.48
                ? { color: pal.bronzeMid(x, y, z), mat: 'brass' }
                : (y % 5 === 0 ? pal.stoneBand(x, y, z) : pal.stoneMid(x, y, z))
            ),
            'ashlar',
          );
          // Even-aligned outer bracer reach (`-24` on L, `25` on R!)
          const bx0 = s < 0 ? -24 : 16;
          const bx1 = s < 0 ? -15 : 25;
          box(bx0, 18, 4, bx1, 29, fistExtraZ - 2, (x, y, z) => (
            y === 28 || y === 19 || z >= fistExtraZ - 3 ? pal.bronzeLit(x, y, z) : pal.bronzeMid(x, y, z)
          ), 'brass');
          for (const ky of [20, 24]) {
            box(bx0 + 1, ky, fistExtraZ - 2, bx1 - 1, ky + 1, fistExtraZ, pal.bronzeLit, 'brass');
          }
          box(px + s * 2 - 2, 31, -4, px + s * 2 + 2, 36, 0, pal.stoneLit, 'ashlar');
        });
      }

      // 5-6. Stout carved sandstone pillar legs & beveled compacted-sand plinth feet (`y = 0..2`, 3 vox thick!)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 6.5;
        const xLo = s < 0 ? -12 : 2;
        const xHi = s < 0 ? -1 : 13;
        part(legName, 'torso', [cx, 21, 0], [xLo, 0, -8], [xHi, 24, 11], 'ashlar', ({ rod, box }) => {
          rod(
            [
              [cx, 22.0, 0.0, 4.4, 4.4, 4.4],
              [cx, 12.5, 0.8, 4.2, 4.0, 4.2],
              [cx, 3.0, 0.4, 4.0, 3.0, 4.4],
            ],
            (x, y, z) => (y % 5 === 0 ? pal.stoneBand(x, y, z) : (z >= 3 ? pal.stoneLit(x, y, z) : pal.stoneMid(x, y, z))),
            'ashlar',
          );
          box(cx - 3, 10, 4, cx + 3, 15, 7, pal.stoneLit, 'ashlar');
          // Beveled stone plinth foot encrusted with canyon sand drifts (`y = 0..2`)
          box(cx - 4, 0, -6, cx + 4, 1, 9, (x, y, z) => {
            if (y === 0 && (x <= cx - 3.5 || x >= cx + 3.5) && z >= 8) {
              return { color: pal.sandDeep(x, y, z), mat: 'sand' };
            }
            return y === 0 || z >= 7 ? { color: (y === 0 ? pal.sandDeep(x, y, z) : pal.sandLit(x, y, z)), mat: 'sand' } : pal.stoneMid(x, y, z);
          }, 'ashlar');
          box(cx - 3.5, 2, -5, cx + 3.5, 2, 8, (x, y, z) => (
            z >= 6 ? { color: pal.sandLit(x, y, z), mat: 'sand' } : pal.stoneMid(x, y, z)
          ), 'ashlar');
          box(cx - 3.5, 3, -5, cx + 3.5, 4, 7, (x, y, z) => (
            hash3(x, y, z, 51) > 0.35 ? { color: pal.sandMid(x, y, z), mat: 'sand' } : pal.stoneBand(x, y, z)
          ), 'ashlar');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildElementalFoeEntry({
  id: ASSET_ID,
  name: '琥珀赤砂日轮魔像',
  nameEn: 'Amber Sand Golem Stalker',
  lore: '游荡于琥珀峡谷遗迹的赤砂岩与青铜日轮构装敌。阶梯金字塔般的双肩压住宽厚躯体，胸腹嵌着炽亮的黄金日轮核心，重型青铜指虎护腕可震碎岩层。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['amber_canyon_badlands', 'sunspire_dunes', 'red_mesa', 'desert_colonnade_ruins'],
  elementalAffinity: 'earth_solar',
  encounterTier: 'mid_elite',
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'large_desert_golem',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.800, y: 0, z: -0.416 }),
    max: Object.freeze({ x: 0.800, y: 2.048, z: 0.416 }),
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
      tag: 'amber_sand_golem_stalker_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.80, y: 0, z: -0.42 }),
        max: Object.freeze({ x: 0.80, y: 2.05, z: 0.42 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5900,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'combat_foe', 'elemental', 'golem', 'sandstone', 'solar', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 3,
    rewardCategory: 'armor_relic',
    climateTags: ['arid', 'desert_canyon'],
    sourceEventTags: ['canyon_patrol_encounter', 'solar_ruin_ambush'],
  },
  combatStats: {
    level: 7,
    maxHp: 210,
    ac: 16,
    speed: 7.5,
    abilities: { STR: 19, DEX: 9, CON: 18, INT: 6, WIS: 11, CHA: 7 },
    actions: ['bronze_knuckle_slam', 'solar_disc_pulse', 'dune_quake'],
    xpReward: 1180,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.22, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.14, y: -0.66, z: 0.36 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: FOE_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#704a1e', eyelidHex: '#b35c3a' },
    mouth: { bone: 'head', lipHex: '#bc8632', backingHex: '#7c3926' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#ffc826' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'ashlar', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildAmberSandGolemStalkerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
