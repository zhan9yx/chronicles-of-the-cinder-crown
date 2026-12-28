/**
 * @file src/content/packs/fauna/elemental_and_arcane_biome_foes/crt_foe_alpine_rime_wraith_stalker.js
 * Alpine Rime Wraith Stalker (`crt_foe_alpine_rime_wraith_stalker`).
 * Biome: `alpine_frost_ridge`, Polity: `marches_ironthorn`, Rarity: 3 (vs = 0.030m).
 *
 * Hooded glacier-crystal and frost-shroud revenant combat foe:
 * - Sweeping deep frost-shroud robes (`fabric`) trimmed with alpine rime snow
 *   (`snow`) and grounded on a sculpted tattered crystalline ice-hem base (`ice`,
 *   3 vox thick at `y = 0..2`) with rising frost-fang clusters.
 * - Jagged translucent glacier-crystal pauldrons (`ice`) cradling a blazing cyan
 *   rime-heart chest core (`emissive_rune`) front and back.
 * - Deep pointed frost-shroud hood (`fabric`) with clean recessed spirit face
 *   framing piercing pale-blue spirit eyes (`eye_cornea`, 4x2x2 even-bin symmetric).
 * - Draped shroud sleeves with crystalline claws on `arm_L` and a tapered swept
 *   frost-glaive icicle blade veined with glowing cyan rime on `arm_R`, even-bin
 *   aligned (`X[-22..23]`, `Z[-12..37]`) for exact 0.00% LOD0->LOD1 drift.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  FOE_BIPED_ACTIONS,
  buildElementalFoeEntry,
  buildElementalFoeRig,
  hash3,
  makeSymEyeSockets,
} from './elementalFoeRigKit.js';

export const ASSET_ID = 'crt_foe_alpine_rime_wraith_stalker';
export const BIOME_ID = 'alpine_frost_ridge';
export const POLITY_ID = 'marches_ironthorn';
export const BELT_ID = 'alpine_highland';
export const VOXEL_SIZE_METERS = 0.030;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['ice', 'fabric', 'snow', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'alpine_frost_revenant',
  archetype: 'hooded_rime_wraith',
  intelligenceTier: 'Instinct',
  dignityTier: 'AlpineRimeWraithStalker',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.98,
  moodTint: Object.freeze([0.52, 0.94, 1.0]),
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
  headPivotY: 50,
  headPivotZ: 0,
  vs: VS,
  irisHex: '#86eeff',
  eyelidHex: '#25354f',
  pupilShape: 'Round',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.88,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.06,
  breathHz: 0.30,
  breath: 0.012,
  curiosity: 0.16,
  windup: 0.30,
  strike: 0.15,
  recovery: 0.34,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'alpine_rime_wraith_glacier',
    look: Object.freeze({ form: 'glacier_cyan', biome: BIOME_ID }),
    summaryZh: '极岭霜晶幽魂：深靛霜袍、锯齿冰晶护肩、冰晶裙摆基座与冰蓝魂心',
  }),
  Object.freeze({
    id: 'alpine_rime_wraith_aurora',
    look: Object.freeze({ form: 'boreal_aurora', biome: 'alpine_snowpeak' }),
    summaryZh: '极光寒晶幽魂：苍翠玄袍、海蓝冰棱肩棘与碧青极光霜心',
  }),
]);

const P_GLACIER = Object.freeze({
  shroudDeep: paint('silk', 0x162033, { variance: 0.04 }),
  shroudMid: paint('silk', 0x283a59, { variance: 0.05 }),
  shroudLit: paint('silk', 0x456087, { variance: 0.04 }),
  iceDeep: paint('ashlar', 0x3b86b8, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  iceMid: paint('ashlar', 0x6ec5f0, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  iceLit: paint('ashlar', 0xbdeeff, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  snowMid: paint('plaster', 0xd3e4f2, { variance: 0.04 }),
  snowLit: paint('plaster', 0xeaf4fb, { variance: 0.03 }),
  glowDeep: 0x0b79b8,
  glowMid: 0x36dcff,
  glowCore: 0xe3fbff,
  eyeIris: 0x86eeff,
  eyeLight: 0xe8fbff,
  eyeDark: 0x2496cc,
  eyePupil: 0x10385c,
  eyeGlint: 0xffffff,
});

const P_AURORA = Object.freeze({
  ...P_GLACIER,
  shroudDeep: paint('silk', 0x13262e, { variance: 0.04 }),
  shroudMid: paint('silk', 0x244750, { variance: 0.05 }),
  shroudLit: paint('silk', 0x3d7078, { variance: 0.04 }),
  iceDeep: paint('ashlar', 0x29877e, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  iceMid: paint('ashlar', 0x57d1be, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  iceLit: paint('ashlar', 0xb8f7ea, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.03 }),
  glowDeep: 0x0b8c74,
  glowMid: 0x30f0c6,
  glowCore: 0xe0fff7,
  eyeIris: 0x73fad8,
  eyeLight: 0xe0fff7,
  eyeDark: 0x19947b,
  eyePupil: 0x0a3830,
});

export function buildAlpineRimeWraithStalkerVisual(ctx = {}) {
  const form = ctx.look?.form || 'glacier_cyan';
  const pal = form === 'boreal_aurora' ? P_AURORA : P_GLACIER;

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
    animCfg: { heaveMul: 0.22, speed: 2.35, swingMul: 0.96, hoverAmp: 0.16 },
    sculpt(part) {
      // 1. Torso: frost-shroud robes, snow-dusted mantle, jagged glacier pauldrons & glowing cyan rime-heart (4 draws)
      part('torso', 'root', [0, 32, 0], [-24, 14, -14], [25, 62, 13], 'fabric', ({ torsoLoft, box, crystalSpire }) => {
        torsoLoft(
          [
            { y: 15, z: -0.2, rx: 10.2, rz: 7.4 },
            { y: 23, z: 0.0, rx: 8.6, rz: 6.4 },
            { y: 31, z: 0.2, rx: 7.6, rz: 6.0 },
            { y: 40, z: 0.4, rx: 10.4, rz: 6.8 },
            { y: 48, z: 0.2, rx: 12.6, rz: 7.4 },
            { y: 52, z: 0.0, rx: 8.4, rz: 6.0 },
          ],
          (x, y, z) => {
            const fold = Math.sin(x * 0.72 + Math.abs(z) * 0.22);
            if (y >= 46 && y <= 50 && Math.abs(x - 0.5) >= 4.0) {
              return { color: y >= 49 ? pal.snowLit(x, y, z) : pal.snowMid(x, y, z), mat: 'snow' };
            }
            if (y === 16 || y === 17) {
              return { color: pal.iceMid(x, y, z), mat: 'ice' };
            }
            if (y === 18 && hash3(x, y, z, 19) > 0.35) {
              return { color: pal.snowMid(x, y, z), mat: 'snow' };
            }
            if (fold > 0.65 || z >= 5) return pal.shroudLit(x, y, z);
            if (fold < -0.55) return pal.shroudDeep(x, y, z);
            return pal.shroudMid(x, y, z);
          },
          'fabric',
          2.25,
        );

        // Exposed crystalline rib-frame surrounding blazing cyan rime-heart core
        for (const s of [-1, 1]) {
          box(Math.round(0.5 + s * 4.5) - 1, 35, 5, Math.round(0.5 + s * 4.5) + 1, 46, 8, pal.iceLit, 'ice');
        }
        box(-4, 34, 5, 5, 35, 8, pal.iceMid, 'ice');
        box(-4, 45, 5, 5, 46, 8, pal.iceMid, 'ice');
        for (let dy = -4; dy <= 4; dy += 1) {
          const w = Math.max(0, 3 - Math.floor(Math.abs(dy) * 0.62));
          if (w === 0) continue;
          box(0 - w + 1, 40 + dy, 6, 1 + w - 1, 40 + dy, 9, (_x, y, z) => (
            Math.abs(y - 40) <= 1 && z >= 8 ? pal.glowCore : (z >= 7 ? pal.glowMid : pal.glowDeep)
          ), 'emissive_rune');
        }
        box(-2, 34, -9, 3, 46, -6, (_x, y, z) => (
          y >= 37 && y <= 43 && z <= -8 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');

        // Jagged translucent glacier-crystal shoulder pauldrons (`ice`)
        for (const s of [-1, 1]) {
          const sx = 0.5 + s * 13.0;
          box(Math.round(sx - 4), 44, -6, Math.round(sx + 4), 49, 6, (x, y, z) => (
            y >= 48 ? pal.iceLit(x, y, z) : pal.iceMid(x, y, z)
          ), 'ice');
          crystalSpire(sx, 48.0, 0.0, sx + s * 6.0, 57.5, -2.0, 2.8, 1.35, (_x, _y, _z, t) => (
            t > 0.55 ? pal.iceLit : pal.iceMid
          ), 'ice');
          crystalSpire(sx - s * 1.0, 47.0, -3.5, sx + s * 3.0, 54.0, -8.5, 2.2, 1.25, pal.iceDeep, 'ice');
          box(Math.round(sx - 3), 49, -3, Math.round(sx + 3), 50, 3, pal.snowLit, 'snow');
        }

        // Tapered frosted collar wrapping nape organically (no harsh horizontal bar!)
        box(-7, 48, -7, 8, 53, -3, (x, y, z) => (
          y === 53 && Math.abs(x - 0.5) <= 4.5 ? { color: pal.snowMid(x, y, z), mat: 'snow' } : pal.shroudDeep(x, y, z)
        ), 'fabric');
      });

      // 2. Head: deep pointed frost-shroud wraith hood, crystal crown & crisp unoccluded pale-blue eye_cornea (3 draws)
      part('head', 'torso', [0, 50, 0], [-10, 49, -10], [11, 67, 9], 'fabric', ({ box, crystalSpire, placeSymmetricCorneaEyes }) => {
        box(-6, 51, -6, 7, 61, 5, (x, y, z) => (
          y >= 60 ? pal.shroudLit(x, y, z) : pal.shroudMid(x, y, z)
        ), 'fabric');
        // Clean solid recessed spirit face backing (`z = 5`) preventing thin-plane aliasing
        box(-5, 51, 5, 6, 59, 6, (x, y, z) => (
          y <= 54 ? pal.shroudMid(x, y, z) : pal.shroudDeep(x, y, z)
        ), 'fabric');
        // Flush overhanging hood peak strictly at `y >= 59, z <= 7` (clean gap above eyes!)
        box(-6, 59, -4, 7, 62, 7, (x, y, z) => (
          z >= 6 ? pal.shroudLit(x, y, z) : pal.shroudMid(x, y, z)
        ), 'fabric');
        crystalSpire(0.5, 61.5, -2.5, 0.5, 64.5, -9.0, 3.6, 1.5, pal.shroudMid, 'fabric');
        // Sleek side cowl cheeks flanking eyes without stepping past z = 7
        box(-7, 51, 3, -5, 60, 7, pal.shroudMid, 'fabric');
        box(6, 51, 3, 8, 60, 7, pal.shroudMid, 'fabric');

        // Jagged glacier-crystal crown spikes rising to y = 67 (ODD -> 0.00% Y drift!)
        crystalSpire(0.5, 61.5, 2.5, 0.5, 67.0, 0.5, 1.9, 1.15, pal.iceLit, 'ice');
        for (const s of [-1, 1]) {
          crystalSpire(0.5 + s * 4.2, 60.5, 2.5, 0.5 + s * 6.5, 65.5, 0.0, 1.6, 1.1, pal.iceMid, 'ice');
        }

        // Crisp pale-blue spirit `eye_cornea` eyes (4x2x2 even-bin aligned: y=56..57, z=6..7!)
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

      // 3. Left arm: tattered frost-shroud sleeve ending in glacier claws (`minX = -22` even!)
      part('arm_L', 'torso', [-13, 43, 0], [-24, 18, -8], [-8, 48, 16], 'fabric', ({ rod, box, crystalSpire }) => {
        rod(
          [
            [-12.0, 44.0, 0.0, 3.6],
            [-16.5, 35.5, 1.8, 3.5],
            [-18.2, 27.5, 5.2, 3.4],
          ],
          (_x, y) => (y % 4 === 0 ? pal.shroudDeep : pal.shroudMid),
          'fabric',
        );
        box(-22, 21, 2, -15, 26, 9, pal.shroudLit, 'fabric');
        box(-21, 21, 8, -16, 26, 12, pal.iceMid, 'ice');
        crystalSpire(-20.0, 22.0, 11.5, -21.0, 19.5, 15.0, 1.3, 1.0, pal.iceLit, 'ice');
        crystalSpire(-17.0, 24.0, 11.5, -16.5, 22.0, 15.0, 1.3, 1.0, pal.iceLit, 'ice');
      });

      // 4. Right arm: shroud sleeve wielding tapered frost-glaive halberd (`maxX = 23` odd, `minZ = -12` even, `maxZ = 37` odd!)
      part('arm_R', 'torso', [14, 43, 0], [8, 14, -14], [25, 48, 38], 'fabric', ({ rod, box, crystalSpire }) => {
        rod(
          [
            [13.0, 44.0, 0.0, 3.6],
            [17.5, 35.5, 1.8, 3.5],
            [19.0, 28.0, 5.5, 3.4],
          ],
          (_x, y) => (y % 4 === 0 ? pal.shroudDeep : pal.shroudMid),
          'fabric',
        );
        box(16, 22, 2, 23, 27, 9, pal.shroudLit, 'fabric');
        box(16, 22, 8, 22, 27, 13, pal.iceMid, 'ice');
        // Long frost-crystal glaive shaft (`z = -12..24`, even-aligned!)
        crystalSpire(19.0, 24.5, -11.0, 19.0, 24.5, 24.0, 1.45, 1.65, pal.iceDeep, 'ice');
        // Sweeping tapered icicle spear-glaive head (`z = 22..37`, sharp stepped crescent silhouette!)
        box(18, 21, 22, 20, 29, 28, (_x, y, z) => (
          y >= 24 && y <= 26 && z >= 23 ? { color: pal.glowCore, mat: 'emissive_rune' } : pal.iceMid
        ), 'ice');
        // Upper swept crescent ice blade fin
        box(18, 26, 24, 20, 31, 30, (_x, y, z) => (
          y === 27 && z >= 25 && z <= 28 ? { color: pal.glowMid, mat: 'emissive_rune' } : pal.iceLit
        ), 'ice');
        // Lower counter-barb fin
        box(18, 19, 23, 20, 22, 27, pal.iceDeep, 'ice');
        // Tapered needle tip (`z = 29..37`)
        box(18, 23, 29, 20, 27, 33, (_x, y, z) => (
          y === 25 && z <= 32 ? { color: pal.glowCore, mat: 'emissive_rune' } : pal.iceLit
        ), 'ice');
        box(18, 24, 34, 20, 26, 37, pal.iceLit, 'ice');
      });

      // 5-6. Tapered jagged crystalline ice-hem base (chamfered gothic skirt with icicle blooms, minY === 0!)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 5.0;
        const xLo = s < 0 ? -12 : 1;
        const xHi = s < 0 ? 0 : 13;
        part(legName, 'torso', [cx, 18, 0], [xLo, 0, -10], [xHi, 20, 11], 'ice', ({ box, crystalSpire }) => {
          // Tapered upper glacial robe skirt overlapping torso cleanly (`y = 11..19`)
          box(cx - 4.0, 11, -5, cx + 4.0, 19, 5, (x, y, z) => (
            y >= 17 ? pal.iceDeep(x, y, z) : pal.iceMid(x, y, z)
          ), 'ice');
          // Rounded chamfered mid skirt (`y = 4..10`, no square mailbox corners!)
          for (let y = 4; y <= 10; y += 1) {
            const rad = 4.2 + (10 - y) * 0.28;
            for (let z = -7; z <= 7; z += 1) {
              for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x += 1) {
                const dx = (x - cx) / rad;
                const dz = z / (rad * 1.15);
                if (dx * dx + dz * dz > 1.05) continue;
                const col = hash3(x, y, z, 67) > 0.62 ? pal.iceLit : pal.iceMid;
                box(x, y, z, x, y, z, col, 'ice');
              }
            }
          }
          // Grounded splayed crystalline ice-hem plinth (`y = 0..3`, chamfered oval footprint, 3 vox thick!)
          for (let y = 0; y <= 3; y += 1) {
            const rad = y === 0 ? 5.6 : (y === 1 ? 5.4 : 5.0);
            for (let z = -8; z <= 8; z += 1) {
              for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x += 1) {
                const dx = (x - cx) / rad;
                const dz = z / (rad * 1.25);
                if (dx * dx + dz * dz > 1.0) continue;
                box(x, y, z, x, y, z, y === 0 ? pal.iceDeep : (y >= 2 ? pal.iceLit : pal.iceMid), 'ice');
              }
            }
          }
          // Swept asymmetric outer frost crystal spires rising dramatically from the hem
          crystalSpire(cx + s * 3.8, 1.5, 4.0, cx + s * 6.2, 10.5, 7.2, 2.0, 1.15, pal.iceLit, 'ice');
          crystalSpire(cx + s * 3.8, 1.5, -4.5, cx + s * 5.8, 12.0, -8.0, 2.1, 1.2, pal.iceMid, 'ice');
          crystalSpire(cx + s * 0.5, 1.5, 5.5, cx + s * 1.2, 8.5, 8.8, 1.8, 1.1, pal.iceLit, 'ice');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildElementalFoeEntry({
  id: ASSET_ID,
  name: '极岭霜晶幽魂',
  nameEn: 'Alpine Rime Wraith Stalker',
  lore: '游弋于霜脊冰谷的寒晶亡灵。深靛色霜袍垂落于嶙峋冰晶裙座之上，锯齿半透明冰棱肩甲映出胸前幽蓝霜心，兜帽深处凝视着冰冷苍蓝的魂瞳。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['alpine_frost_ridge', 'alpine_snowpeak', 'frozen_pass', 'glacier_crevasse'],
  elementalAffinity: 'frost_arcane',
  encounterTier: 'mid_elite',
  tier: 3,
  rigCategory: 'biped',
  sizeTier: 'tall_wraith_stalker',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.690, y: 0, z: -0.750 }),
    max: Object.freeze({ x: 0.690, y: 2.040, z: 0.750 }),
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
      tag: 'alpine_rime_wraith_stalker_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.69, y: 0, z: -0.75 }),
        max: Object.freeze({ x: 0.69, y: 2.04, z: 0.75 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5850,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'combat_foe', 'elemental', 'wraith', 'frost', 'ice', 'undead', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 3,
    rewardCategory: 'rare_affix',
    climateTags: ['alpine', 'glacial'],
    sourceEventTags: ['frost_ridge_haunting', 'glacier_ambush'],
  },
  combatStats: {
    level: 8,
    maxHp: 175,
    ac: 16,
    speed: 10.0,
    abilities: { STR: 12, DEX: 18, CON: 14, INT: 14, WIS: 15, CHA: 13 },
    actions: ['rime_glaive_thrust', 'frost_shroud_blink', 'glacial_heart_nova'],
    xpReward: 1320,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.18, z: 0.22 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.16, y: -0.58, z: 0.78 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: FOE_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#162033', eyelidHex: '#283a59' },
    mouth: { bone: 'head', lipHex: '#456087', backingHex: '#162033' },
    overlays: { eyeGlow01: 0.98, eyeGlowHex: '#86eeff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'ice', secondary: 'fabric', fixed: 'emissive_rune' },
  buildVisual: buildAlpineRimeWraithStalkerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
