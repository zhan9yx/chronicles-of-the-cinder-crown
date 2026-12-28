/**
 * @file src/content/packs/fauna/elemental_and_arcane_biome_foes/crt_foe_silverwoods_thorn_spriggan_lurker.js
 * Silverwoods Thorn Spriggan Lurker (`crt_foe_silverwoods_thorn_spriggan_lurker`).
 * Biome: `whispering_forest`, Polity: `concord_emerald_bough`, Rarity: 2 (vs = 0.028m).
 *
 * Lithe twisted ancient-bark woodland spriggan lurker:
 * - Gnarled helical ancient-bark torso (`timber`) parted around a glowing jade
 *   sap-heart chest core (`emissive_rune`) ringed with pale heartwood (`endgrain`),
 *   draped with sloped organic emerald moss shoulder mantles (`foliage`) and
 *   asymmetrical hanging vine-fronds.
 * - Carved tapered bark spirit-mask face topped by a branching thorny twig-crown
 *   rising cleanly to `y = 63` (`timber` + moss tufts strictly above brow!) and
 *   unoccluded gleaming amber forest-spirit eyes (`eye_cornea`, 4x2x2 even-bin
 *   symmetric).
 * - Lithe vine-bark arms with moss cuffs ending in separated wicked thorn-claws;
 *   `arm_R` carries 3 distinct curved claws glowing with jade sap veins.
 * - Twisted root-tendril stalker legs flaring into grounded root-talon feet
 *   3 vox thick at `y = 0..2`, even-bin aligned (`X[-18..19]`) for 0.00% drift.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  FOE_BIPED_ACTIONS,
  buildElementalFoeEntry,
  buildElementalFoeRig,
  makeSymEyeSockets,
} from './elementalFoeRigKit.js';

export const ASSET_ID = 'crt_foe_silverwoods_thorn_spriggan_lurker';
export const BIOME_ID = 'whispering_forest';
export const POLITY_ID = 'concord_emerald_bough';
export const BELT_ID = 'temperate_frontier';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'endgrain', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'woodland_thorn_spriggan',
  archetype: 'gnarled_bark_lurker',
  intelligenceTier: 'Instinct',
  dignityTier: 'SilverwoodsThornSprigganLurker',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([1.0, 0.78, 0.14]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xInnerEven: 2,
  yEven: 50,
  zEven: 6,
  width: 4,
  height: 2,
  depth: 2,
  headPivotX: 0,
  headPivotY: 45,
  headPivotZ: 0,
  vs: VS,
  irisHex: '#ffc824',
  eyelidHex: '#4d382a',
  pupilShape: 'Slit',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.32,
  sway: 0.042,
  lateral: 0.020,
  counter: 0.09,
  breathHz: 0.34,
  breath: 0.010,
  curiosity: 0.20,
  windup: 0.28,
  strike: 0.16,
  recovery: 0.32,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'silverwoods_thorn_spriggan_emerald',
    look: Object.freeze({ form: 'emerald_spring', biome: BIOME_ID }),
    summaryZh: '银林棘木潜伏妖灵：古褐盘根躯干、翡翠苔藓肩披、棘枝树冠与翠玉树液核心',
  }),
  Object.freeze({
    id: 'silverwoods_thorn_spriggan_birch',
    look: Object.freeze({ form: 'pale_birch_autumn', biome: 'silverwoods' }),
    summaryZh: '银桦秋棘妖灵：苍白桦皮木骨、赤琥珀秋苔披肩与煌金琥珀髓心',
  }),
]);

const P_EMERALD = Object.freeze({
  barkDeep: paint('timber', 0x2b1f18, { variance: 0.05 }),
  barkMid: paint('timber', 0x4d382a, { variance: 0.05 }),
  barkLit: paint('timber', 0x735641, { variance: 0.04 }),
  heartwood: paint('timber', 0xc99c65, { variance: 0.04 }),
  mossDeep: paint('plaster', 0x1a4221, { variance: 0.06 }),
  mossMid: paint('plaster', 0x2f7d3a, { variance: 0.06 }),
  mossLit: paint('plaster', 0x5eb854, { variance: 0.05 }),
  glowDeep: 0x0b7d50,
  glowMid: 0x24ed96,
  glowCore: 0xdcffef,
  eyeIris: 0xffc824,
  eyeLight: 0xfff094,
  eyeDark: 0xb06608,
  eyePupil: 0x2b1604,
  eyeGlint: 0xffffff,
});

const P_BIRCH = Object.freeze({
  ...P_EMERALD,
  barkDeep: paint('timber', 0x6e6961, { variance: 0.05 }),
  barkMid: paint('timber', 0xa69f94, { variance: 0.05 }),
  barkLit: paint('timber', 0xd6d0c5, { variance: 0.04 }),
  heartwood: paint('timber', 0xd9c29c, { variance: 0.04 }),
  mossDeep: paint('plaster', 0x632814, { variance: 0.06 }),
  mossMid: paint('plaster', 0xb3521e, { variance: 0.06 }),
  mossLit: paint('plaster', 0xe38f29, { variance: 0.05 }),
  glowDeep: 0xb36408,
  glowMid: 0xffb824,
  glowCore: 0xfff2bd,
  eyeIris: 0x3ef0b5,
  eyeLight: 0xc2ffeb,
  eyeDark: 0x0d7d5f,
  eyePupil: 0x052b21,
});

export function buildSilverwoodsThornSprigganLurkerVisual(ctx = {}) {
  const form = ctx.look?.form || 'emerald_spring';
  const pal = form === 'pale_birch_autumn' ? P_BIRCH : P_EMERALD;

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
    animCfg: { heaveMul: 0.30, speed: 2.85, swingMul: 1.08 },
    sculpt(part) {
      // 1. Torso: twisted helical ancient-bark frame, organic sloped moss mantle, jagged vine fronds & jade sap-heart (4 draws)
      part('torso', 'root', [0, 28, 0], [-20, 14, -12], [21, 52, 12], 'timber', ({ torsoLoft, box, ellipsoid, rod }) => {
        torsoLoft(
          [
            { y: 19, z: -0.2, rx: 6.2, rz: 4.8 },
            { y: 27, z: 0.2, rx: 5.4, rz: 4.6 },
            { y: 35, z: 0.6, rx: 8.6, rz: 6.0 },
            { y: 43, z: 0.4, rx: 10.2, rz: 6.6 },
            { y: 47, z: 0.0, rx: 6.8, rz: 5.2 },
          ],
          (x, y, z) => {
            const ang = Math.atan2(z, x - 0.5);
            const twist = Math.sin(y * 0.38 + ang * 2.0);
            if (twist > 0.72) return pal.barkLit(x, y, z);
            if (twist < -0.58) return pal.barkDeep(x, y, z);
            return pal.barkMid(x, y, z);
          },
          'timber',
          2.2,
        );

        // Gnarled root girdle with staggered organic mossy vine-fronds (replaces flat green skirt bar!)
        box(-6, 17, -4, 7, 21, 4, pal.barkDeep, 'timber');
        for (const [tx, botY] of [[-5, 14], [0.5, 13], [6, 15]]) {
          box(tx - 1.5, botY, 4, tx + 1.5, 20, 6, (x, y, z) => (
            y <= botY + 1 ? pal.mossLit(x, y, z) : (y === 20 ? pal.mossDeep(x, y, z) : pal.mossMid(x, y, z))
          ), 'foliage');
          box(tx - 1.5, botY + 1, -6, tx + 1.5, 20, -4, pal.mossDeep, 'foliage');
        }
        // Tapered side hip vine tabs
        for (const s of [-1, 1]) {
          box(Math.round(0.5 + s * 6.5) - 1, 15, -2, Math.round(0.5 + s * 6.5) + 1, 20, 2, pal.mossMid, 'foliage');
        }

        // Parted pale heartwood rib ring cradling blazing jade sap-heart chest core
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.8, 29.0, 5.2, 1.4],
              [0.5 + s * 5.2, 35.5, 6.2, 1.4],
              [0.5 + s * 3.6, 42.0, 5.4, 1.4],
            ],
            pal.heartwood,
            'endgrain',
          );
        }
        for (let dy = -4; dy <= 4; dy += 1) {
          const w = Math.max(0, 3 - Math.floor(Math.abs(dy) * 0.62));
          if (w === 0) continue;
          box(0 - w + 1, 35 + dy, 4, 1 + w - 1, 35 + dy, 7, (_x, y, z) => (
            Math.abs(y - 35) <= 1 && z >= 6 ? pal.glowCore : (z >= 5 ? pal.glowMid : pal.glowDeep)
          ), 'emissive_rune');
        }
        box(-1, 29, -8, 2, 41, -4, (_x, y, z) => (
          y >= 32 && y <= 38 && z <= -7 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');

        // Sloped organic layered emerald moss shoulder mantles (`foliage`)
        for (const s of [-1, 1]) {
          const scx = 0.5 + s * 10.0;
          ellipsoid(scx, 44.2, 0.2, 5.2, 2.8, 5.4, (x, y, z) => (
            y >= 45.4 ? pal.mossLit(x, y, z) : (y <= 42.8 ? pal.mossDeep(x, y, z) : pal.mossMid(x, y, z))
          ), 'foliage');
          ellipsoid(scx + s * 2.5, 42.0, 0.0, 3.2, 2.4, 3.8, pal.mossDeep, 'foliage');
          rod(
            [
              [scx, 42.5, -2.5, 1.9],
              [scx + s * 3.5, 48.0, -4.5, 1.5],
              [scx + s * 5.0, 51.0, -5.5, 1.15],
            ],
            pal.barkLit,
            'timber',
          );
        }
        box(-6, 42, -7, 7, 46, -3, (x, y, z) => (y >= 45 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)), 'foliage');
      });

      // 2. Head: tapered carved bark spirit mask, branching twig-crown (`y = 63` odd!) & unoccluded glowing amber eyes (3 draws)
      part('head', 'torso', [0, 45, 0], [-14, 44, -8], [15, 63, 9], 'timber', ({ box, ellipsoid, rod, placeSymmetricCorneaEyes }) => {
        ellipsoid(0.5, 50.5, 1.5, 5.6, 5.8, 5.6, (x, y, z) => (
          z >= 4 || y >= 54 ? pal.barkLit(x, y, z) : pal.barkMid(x, y, z)
        ), 'timber');
        box(-3, 45, 4, 4, 49, 7, pal.barkMid, 'timber');
        box(-5, 49, 5, 6, 52, 5, pal.barkDeep, 'timber');
        // Tapered organic arched bark brow (STRICTLY `z <= 6` so ZERO shadow over amber eyes at LOD0/LOD1!)
        box(-5, 52, 4, 6, 54, 6, pal.barkLit, 'timber');
        box(0, 48, 6, 1, 53, 8, pal.barkLit, 'timber');

        // Sculpted mossy crown tufts perched high (`y >= 54.5`, zero eye overhang!)
        ellipsoid(-4.0, 54.8, 1.0, 2.5, 1.6, 2.6, pal.mossLit, 'foliage');
        ellipsoid(5.0, 54.8, 1.0, 2.5, 1.6, 2.6, pal.mossLit, 'foliage');
        box(-2, 54, -3, 3, 56, 3, pal.mossMid, 'foliage');

        // Branching thorny twig-crown antlers rising cleanly to y = 63
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.5, 54.0, 0.5, 1.9],
              [0.5 + s * 7.5, 58.0, -1.0, 1.5],
              [0.5 + s * 10.5, 62.5, -2.5, 1.15],
            ],
            (_x, _y, _z, t) => (t > 0.65 ? pal.barkLit : pal.barkMid),
            'timber',
          );
          rod(
            [
              [0.5 + s * 6.5, 57.5, -0.5, 1.4],
              [0.5 + s * 5.0, 62.5, 1.5, 1.1],
            ],
            pal.barkLit,
            'timber',
          );
          box(
            Math.round(0.5 + s * 9.0) - 1,
            57,
            -2,
            Math.round(0.5 + s * 9.0) + 1,
            59,
            1,
            pal.mossLit,
            'foliage',
          );
        }
        rod(
          [
            [0.5, 54.5, 1.0, 1.6],
            [0.5, 59.5, 0.0, 1.3],
            [0.5, 62.5, -1.0, 1.1],
          ],
          pal.barkLit,
          'timber',
        );

        // Gleaming amber forest-spirit `eye_cornea` eyes (4x2x2 even-bin aligned: y=50..51, z=6..7!)
        placeSymmetricCorneaEyes({
          xInnerEven: 2,
          yEven: 50,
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

      // 3. Left arm: gnarled vine-bark arm, moss forearm cuff & separated wicked thorn-claws (`minX = -18` even!)
      part('arm_L', 'torso', [-11, 41, 0], [-20, 16, -6], [-7, 45, 18], 'timber', ({ rod, box }) => {
        rod(
          [
            [-10.5, 41.5, 0.0, 2.8],
            [-15.0, 32.5, 2.2, 2.4],
            [-16.2, 24.5, 6.2, 2.3],
          ],
          pal.barkMid,
          'timber',
        );
        box(-18, 26, 2, -13, 30, 8, (x, y, z) => (
          y >= 29 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)
        ), 'foliage');
        box(-18, 20, 6, -14, 24, 10, pal.barkLit, 'timber');
        for (const ox of [-17.5, -15.5, -13.5]) {
          rod([[ox, 21.5, 9.5, 1.05], [ox - 0.5, 18.0, 15.0, 0.95]], pal.barkLit, 'timber');
        }
      });

      // 4. Right arm: gnarled bark arm with 2 separated sweeping jade-tipped scythe-claws (`maxX = 19` odd -> 0.00% X drift!)
      part('arm_R', 'torso', [12, 41, 0], [8, 14, -6], [21, 45, 19], 'timber', ({ rod, box }) => {
        rod(
          [
            [11.5, 41.5, 0.0, 2.8],
            [16.0, 32.5, 2.2, 2.4],
            [17.0, 24.5, 6.5, 2.3],
          ],
          pal.barkMid,
          'timber',
        );
        box(14, 26, 2, 19, 30, 8, (x, y, z) => (
          y >= 29 ? pal.mossLit(x, y, z) : pal.mossMid(x, y, z)
        ), 'foliage');
        box(14, 20, 6, 19, 24, 10, pal.barkLit, 'timber');
        // Two clearly separated sweeping jade-veined rake claws (eliminates solid rectangular paddle!)
        for (const [cx, tipY, tipZ] of [[14.5, 16.5, 15.0], [18.5, 17.5, 16.5]]) {
          rod([[cx, 21.5, 9.5, 1.05], [cx, 19.5, 12.5, 1.05]], pal.barkLit, 'timber');
          rod(
            [
              [cx, 19.5, 12.5, 1.05],
              [cx, tipY, tipZ, 0.95],
            ],
            (_x, _y, _z, t) => (t > 0.5 ? pal.glowCore : pal.glowMid),
            'emissive_rune',
          );
        }
      });

      // 5-6. Twisted root-tendril stalker legs flaring into grounded root-talon feet (`y = 0..2`, 3 vox thick!)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 4.8;
        const xLo = s < 0 ? -10 : 1;
        const xHi = s < 0 ? 0 : 11;
        part(legName, 'torso', [cx, 19, 0], [xLo, 0, -7], [xHi, 22, 10], 'timber', ({ rod, box }) => {
          rod(
            [
              [cx, 20.5, 0.0, 3.0],
              [cx + s * 0.6, 11.5, 1.8, 2.5],
              [cx + s * 0.4, 3.0, -0.5, 2.3],
            ],
            (_x, y) => (y % 5 === 0 ? pal.barkDeep : pal.barkMid),
            'timber',
          );
          box(cx + s * 0.4 - 3, 0, -4, cx + s * 0.4 + 3, 2, 7, (x, y, z) => (
            y === 0 ? pal.barkDeep(x, y, z) : (z >= 5 ? pal.barkLit(x, y, z) : pal.barkMid(x, y, z))
          ), 'timber');
          box(cx + s * 0.4 - 2, 0, -6, cx + s * 0.4 + 2, 2, -4, pal.barkDeep, 'timber');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildElementalFoeEntry({
  id: ASSET_ID,
  name: '银林棘木潜伏妖灵',
  nameEn: 'Silverwoods Thorn Spriggan Lurker',
  lore: '潜伏于低语森林古树阴影间的棘木妖灵。扭曲的古树盘根构成纤细躯干，双肩披覆厚实翠苔，胸前裂开的淡色心材间跃动翡翠树液灵核，枝桠棘冠之下闪烁琥珀灵瞳。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['whispering_forest', 'silverwoods', 'ancient_temple_grove', 'eastmere_woods'],
  elementalAffinity: 'nature_thorn',
  encounterTier: 'mid_skirmisher',
  tier: 2,
  rigCategory: 'biped',
  sizeTier: 'lithe_woodland_lurker',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.532, y: 0, z: -0.364 }),
    max: Object.freeze({ x: 0.532, y: 1.792, z: 0.364 }),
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
      tag: 'silverwoods_thorn_spriggan_lurker_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.54, y: 0, z: -0.37 }),
        max: Object.freeze({ x: 0.54, y: 1.80, z: 0.37 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 114,
  declaredVertices: 5700,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'combat_foe', 'elemental', 'spriggan', 'woodland', 'thorn', 'nature', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 2,
    rewardCategory: 'rare_affix',
    climateTags: ['temperate', 'ancient_forest'],
    sourceEventTags: ['forest_lurker_ambush', 'grove_patrol'],
  },
  combatStats: {
    level: 6,
    maxHp: 118,
    ac: 15,
    speed: 10.0,
    abilities: { STR: 13, DEX: 17, CON: 13, INT: 10, WIS: 14, CHA: 11 },
    actions: ['thorn_rake', 'sap_heart_flare', 'root_snare_pounce'],
    xpReward: 880,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.16, z: 0.18 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.14, y: -0.60, z: 0.44 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: FOE_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2b1f18', eyelidHex: '#4d382a' },
    mouth: { bone: 'head', lipHex: '#735641', backingHex: '#2b1f18' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#ffc824' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'timber', secondary: 'foliage', fixed: 'emissive_rune' },
  buildVisual: buildSilverwoodsThornSprigganLurkerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
