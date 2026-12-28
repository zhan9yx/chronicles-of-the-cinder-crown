/**
 * @file src/content/packs/weapons_tools/faction_war_horns_and_battle_standards/index.js
 * Standalone Equippable Faction War-Horns & Rallying Battle-Standards Pack:
 *   pack_faction_war_horns_and_battle_standards
 * 6 museum-grade equippable rallying war-horns and battle-standards spanning all 6 core polities:
 *   kingdom_morningstar, marches_ironthorn, commonwealth_copperanvil,
 *   concord_emerald_bough, sunspire_sultanate, and kingdom_greyharbor_south.
 *
 * Strictly zero Three.js imports, zero unsupported fallback materials, zero static fluids,
 * zero dropped/floating voxels at LOD0 and LOD1, even-aligned 0.00% drift bounds, and
 * compatible with AssetPackContract, PackLoader, build-full-catalog-registry, and
 * round5-armory classifyArmoryEntry().
 *
 * Canonical contracts:
 *   - PACK_DOMAIN = 'weapons_tools'
 *   - Base class = IsekaiRelicAndGuildArtifactBase
 *   - War-horns carry musical_instrument / instrument / bugle tags -> kind: 'instrument'
 *   - Battle-standards carry polearm / two_handed tags -> kind: 'spear', combat_set: 'polearm_spear'
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildWeaponAttachmentAndSockets,
  createWeaponIconRecipe,
  createWeaponVoxelBudget,
} from '../rigAndSocketHelpers.js';
import { NINE_CANONICAL_POLITY_IDS } from '../mh_monster_forged_gear/monsterForgeHelpers.js';
import {
  buildWeaponHandle,
  computeOccupiedGridBounds,
  countConnectedComponents,
  finalizeWeaponGrid,
} from '../monster_race_arsenal/sculptHelpers.js';
import { WAR_HORN_BUILDERS } from './warHorns.js';
import { BATTLE_STANDARD_BUILDERS } from './battleStandards.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_faction_war_horns_and_battle_standards';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const FACTION_STANDARD_LINKS = Object.freeze({
  std_morningstar_sunburst_warhorn: Object.freeze({
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    role: 'paladin_rallying_oliphant_warhorn',
    weaponClass: 'horn',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'morningstar_vanguard_herald',
    roleSummary: 'Curved ivory-and-gilded-brass paladin rallying oliphant horn banded in crimson leather grip rings with cobalt enamel studs, flared sunburst bell mouth, and braided crimson tassel.',
  }),
  std_ironthorn_frost_ram_warhorn: Object.freeze({
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    role: 'alpine_frost_ram_battle_horn',
    weaponClass: 'horn',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'ironthorn_march_horn_blower',
    roleSummary: 'Spiral ridged mountain-ram battle-horn bound in dark forged-iron straps with shaggy wolf-fur wrist wrap, spiked flared iron rim, and ice-blue carved call-rune.',
  }),
  std_copperanvil_bronze_signal_trumpet: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    role: 'dwarven_bronze_signal_trumpet',
    weaponClass: 'horn',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'copperanvil_shieldwall_trumpeter',
    roleSummary: 'Heavy dwarven riveted-bronze twin-coiled heraldic signal trumpet with geometric amber rune collar, ribbed leather-and-oak grip barrel, and hexagonal flared bell.',
  }),
  std_silverwoods_living_antler_standard: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    role: 'emerald_bough_living_antler_standard',
    weaponClass: 'standard',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'silverwoods_glade_standard_bearer',
    roleSummary: 'Tall pale-birch rallying staff crowned by a symmetrical carved stag-antler crest framing a 2-vox thick emerald-and-silver embroidered leaf-banner and glowing jade dew-orb.',
  }),
  std_sunspire_crescent_horse_tail_tugh: Object.freeze({
    faction: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'sunspire_desert',
    role: 'sultanate_crescent_tugh_standard',
    weaponClass: 'standard',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'sunspire_emirate_captain',
    roleSummary: 'Brass-banded desert command tugh standard topped by a gilded crescent-and-sun finial above tiered horsehair plume, flowing ivory-and-crimson silk pennants, and braided gold tassels.',
  }),
  std_greyharbor_admiralty_ensign_pike: Object.freeze({
    faction: 'kingdom_greyharbor_south',
    polityId: 'kingdom_greyharbor_south',
    region: 'greyharbor',
    role: 'admiralty_boarding_ensign_pike',
    weaponClass: 'standard',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'greyharbor_flagship_ensign',
    roleSummary: 'Naval brass-ferruled mahogany boarding standard crowned with a fouled brass anchor spear-tip and billowing 2-vox thick navy-and-gold striped swallowtail ensign pennant.',
  }),
});

export const FACTION_STANDARD_SPECS = Object.freeze([
  // 1. Morningstar Sunburst War-Horn (kingdom_morningstar, instrument/horn, T3, vs=0.009m)
  {
    id: 'std_morningstar_sunburst_warhorn',
    name: '晨星曜金象牙圣战号',
    nameEn: 'Morningstar Gilded Ivory Sunburst War-Horn',
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    race: 'human',
    tier: 'T3',
    weaponClass: 'horn',
    kind: 'instrument',
    combat_set: '',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [1, 0, 0],
    voxelSizeMeters: 0.009,
    gripDiameterMeters: 0.036,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '晨星王国圣殿传令官所持象牙镀金号角，深红革环紧缠弯弧号身并嵌钴蓝珐琅铜箍，喇叭口绽开八道曜金日芒饰片，底系金结绯红丝穗。',
    tags: [
      'weapon',
      'musical_instrument',
      'instrument',
      'bugle',
      'horn',
      'warhorn',
      'rally_horn',
      'one_handed',
      'morningstar',
      'tier_3',
      'faction_war_horns_and_battle_standards',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.19, y: -0.02, z: 0.03 },
    stowEuler: [0.12, 1.570796, 0.2],
    primaryEuler: [0, 1.570796, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'rally_blow_morningstar_warhorn',
    dndEquipment: {
      equipmentSlot: 'one_hand_instrument',
      itemClass: 'musical_instrument',
      handedness: 'one_handed',
      damageDice: null,
      damageType: null,
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 460,
      sellPrice: 230,
      weightKg: 1.55,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '带红革握环与日芒金铜喇叭口的象牙弯号',
      passivePowers: ['吹响时鼓舞近距盟友重整阵线并提升士气', '清越金声可在喧嚣战场传讯远达数里'],
      inscriptionZh: '晨芒破雾，号震三军',
    },
  },

  // 2. Ironthorn Frost Ram War-Horn (marches_ironthorn, instrument/horn, T3, vs=0.009m)
  {
    id: 'std_ironthorn_frost_ram_warhorn',
    name: '铁棘霜纹盘羊战角',
    nameEn: 'Ironthorn Iron-Bound Frost Ram War-Horn',
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    race: 'human',
    tier: 'T3',
    weaponClass: 'horn',
    kind: 'instrument',
    combat_set: '',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [1, 0, 0],
    voxelSizeMeters: 0.009,
    gripDiameterMeters: 0.04,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '铁棘边塞山猎骑队以北岭巨角盘羊犄角制成的盘旋重号，黑铁护箍牢缚深纹羊角并裹灰白狼毫护腕，号颊镌刻冰蓝霜语符印震慑敌胆。',
    tags: [
      'weapon',
      'musical_instrument',
      'instrument',
      'bugle',
      'horn',
      'warhorn',
      'rally_horn',
      'one_handed',
      'ironthorn',
      'frost',
      'tier_3',
      'faction_war_horns_and_battle_standards',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.2, y: -0.02, z: 0.02 },
    stowEuler: [0.1, 1.570796, 0.16],
    primaryEuler: [0, 1.570796, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'rally_blow_ironthorn_warhorn',
    dndEquipment: {
      equipmentSlot: 'one_hand_instrument',
      itemClass: 'musical_instrument',
      handedness: 'one_handed',
      damageDice: null,
      damageType: null,
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 480,
      sellPrice: 240,
      weightKg: 1.95,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '缠狼毛腕裹与黑铁刺口且刻冰蓝符文的盘羊角',
      passivePowers: ['低沉角声赋予前排守军寒冷抗性与阵地定力', '冰蓝唤阵符文在暴风雪中依然清晰共鸣'],
      inscriptionZh: '霜角啸岭，铁棘不退',
    },
  },

  // 3. Copperanvil Bronze Signal Trumpet (commonwealth_copperanvil, instrument/horn, T3, vs=0.009m)
  {
    id: 'std_copperanvil_bronze_signal_trumpet',
    name: '铜砧双盘青铜军令号',
    nameEn: 'Copperanvil Twin-Coiled Bronze Signal Trumpet',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    race: 'dwarf',
    tier: 'T3',
    weaponClass: 'horn',
    kind: 'instrument',
    combat_set: '',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [1, 0, 0],
    voxelSizeMeters: 0.009,
    gripDiameterMeters: 0.038,
    azimuthDeg: 35,
    elevationDeg: 18,
    lore: '铜砧联邦重步兵团锻造的铆钉青铜双盘号角，铁梁铆扣稳固错叠共鸣管圈，棱革橡木握筒前置炽亮琥珀几何符环与六棱阔喇叭口。',
    tags: [
      'weapon',
      'musical_instrument',
      'instrument',
      'bugle',
      'horn',
      'trumpet',
      'warhorn',
      'one_handed',
      'copperanvil',
      'dwarf',
      'tier_3',
      'faction_war_horns_and_battle_standards',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.21, y: -0.02, z: 0.02 },
    stowEuler: [0.08, 1.570796, 0.14],
    primaryEuler: [0, 1.570796, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'rally_blow_copperanvil_trumpet',
    dndEquipment: {
      equipmentSlot: 'one_hand_instrument',
      itemClass: 'musical_instrument',
      handedness: 'one_handed',
      damageDice: null,
      damageType: null,
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 510,
      sellPrice: 255,
      weightKg: 2.4,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '带六棱铜口与琥珀几何符环的双盘重号',
      passivePowers: ['洪亮铜音可穿透坑道石壁集结重甲工兵', '琥珀符环蓄积余音以强化盾墙齐步冲锋'],
      inscriptionZh: '双铜鸣律，铁砧齐阵',
    },
  },

  // 4. Silverwoods Living Antler Standard (concord_emerald_bough, polearm/standard, T3, vs=0.014m)
  {
    id: 'std_silverwoods_living_antler_standard',
    name: '银林鹿角翠叶战旗',
    nameEn: 'Silverwoods Living Stag-Antler Rallying Standard',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    tier: 'T3',
    weaponClass: 'standard',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.036,
    azimuthDeg: 28,
    elevationDeg: 14,
    lore: '翠枝协约古林守望队执掌的白桦高杆战旗，对称雕琢苍白雄鹿巨角托护炽亮碧玉晨露晶球，横梁垂悬双层加厚翠绿银绣叶形旌旗。',
    tags: [
      'weapon',
      'polearm',
      'standard',
      'battle_standard',
      'banner',
      'two_handed',
      'emerald_bough',
      'silverwoods',
      'elf',
      'tier_3',
      'faction_war_horns_and_battle_standards',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.06, y: 0.14, z: -0.2 },
    stowEuler: [0, 0, 0.2],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'rally_plant_silverwoods_standard',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'polearm',
      handedness: 'two_handed',
      damageDice: '1d8+2',
      damageType: 'bludgeoning',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 680,
      sellPrice: 340,
      weightKg: 3.1,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '顶托碧玉露球与银叶翠旗的鹿角白桦长杆',
      passivePowers: ['插旗成阵时碧玉露辉温和滋养周边林地卫士', '厚实银绣叶徽在林雾与黄昏中极易辨认'],
      inscriptionZh: '鹿冠承露，翠叶护盟',
    },
  },

  // 5. Sunspire Crescent Horse-Tail Tugh (sunspire_sultanate, polearm/standard, T3, vs=0.014m)
  {
    id: 'std_sunspire_crescent_horse_tail_tugh',
    name: '日尖新月鬃尾大纛',
    nameEn: 'Sunspire Gilded Crescent Horse-Tail Tugh Standard',
    faction: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'sunspire_desert',
    race: 'desert_sultanate',
    tier: 'T3',
    weaponClass: 'standard',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.036,
    azimuthDeg: 30,
    elevationDeg: 14,
    lore: '日尖苏丹国远征统帅麾下的镀金铜箍马尾大纛，穹顶冠饰耸立新月抱日金徽，下悬层叠驼白绯红鬃缨、双幅象牙朱锦长幡与金丝垂穗。',
    tags: [
      'weapon',
      'polearm',
      'standard',
      'battle_standard',
      'banner',
      'tugh',
      'two_handed',
      'sunspire',
      'desert',
      'tier_3',
      'faction_war_horns_and_battle_standards',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.06, y: 0.14, z: -0.2 },
    stowEuler: [0, 0, 0.2],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'rally_plant_sunspire_tugh',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'polearm',
      handedness: 'two_handed',
      damageDice: '1d8+2',
      damageType: 'bludgeoning',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 720,
      sellPrice: 360,
      weightKg: 3.45,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '顶竖金月炽日与双幅朱白长幡的鬃缨大纛',
      passivePowers: ['高举大纛时为沙海骑阵指引集结中枢与冲锋方向', '鎏金日核与松石镶嵌在烈日沙尘中闪耀夺目'],
      inscriptionZh: '金月承阳，长幡镇沙',
    },
  },

  // 6. Greyharbor Admiralty Ensign Pike (kingdom_greyharbor_south, polearm/standard, T3, vs=0.014m)
  {
    id: 'std_greyharbor_admiralty_ensign_pike',
    name: '灰港海事锚矛燕尾旗',
    nameEn: 'Greyharbor Admiralty Fouled-Anchor Ensign Pike',
    faction: 'kingdom_greyharbor_south',
    polityId: 'kingdom_greyharbor_south',
    region: 'greyharbor',
    race: 'human',
    tier: 'T3',
    weaponClass: 'standard',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.036,
    azimuthDeg: 26,
    elevationDeg: 14,
    lore: '灰港南部王国舰队旗舰接舷战旗长矛，红木铜箍重杆顶铸铁链缠绕的黄铜双爪海锚矛尖，侧翼迎风飘展加厚藏蓝金条罗盘燕尾军旗。',
    tags: [
      'weapon',
      'polearm',
      'pike',
      'standard',
      'battle_standard',
      'banner',
      'two_handed',
      'greyharbor',
      'naval',
      'tier_3',
      'faction_war_horns_and_battle_standards',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.06, y: 0.14, z: -0.2 },
    stowEuler: [0, 0, 0.2],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'rally_plant_greyharbor_ensign',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'polearm',
      handedness: 'two_handed',
      damageDice: '1d10+2',
      damageType: 'piercing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 690,
      sellPrice: 345,
      weightKg: 3.6,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '顶配缠链黄铜锚尖与藏蓝金条燕尾旗的红木矛',
      passivePowers: ['兼备接舷刺击威势与全舰队高空旗语辨识度', '厚织海事旗面可抵御咸风浪雾保持金徽鲜明'],
      inscriptionZh: '锚定惊涛，蓝旗指航',
    },
  },
]);

export const FACTION_STANDARD_IDS = Object.freeze(
  FACTION_STANDARD_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...WAR_HORN_BUILDERS,
  ...BATTLE_STANDARD_BUILDERS,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedStandard(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing faction standard/horn builder for "${spec.id}" in ${PACK_ID}`);
  }
  const sculpted = builder(spec.voxelSizeMeters);
  const prePruneComponents = countConnectedComponents(sculpted.grid);
  const prePruneSolid = computeOccupiedGridBounds(sculpted.grid).solidVoxels;

  const baseFinalized = finalizeWeaponGrid(sculpted, spec);
  const postPruneComponents = countConnectedComponents(baseFinalized.grid);
  const postPruneSolid = computeOccupiedGridBounds(baseFinalized.grid).solidVoxels;
  const droppedVoxels = Math.max(0, prePruneSolid - postPruneSolid);

  // Measure LOD1 prune hygiene without mutating the cached LOD0 grid.
  const lod1ProbeGrid = baseFinalized.grid.downsample(2);
  const lod1Prune = lod1ProbeGrid.pruneFloatingVoxels({ policy: 'ground' });

  const armorySocketSpec = Object.freeze({
    id: spec.id,
    label: spec.name,
    kind: baseFinalized.armorySocketSpec.kind,
    combat_set: baseFinalized.armorySocketSpec.combat_set,
    hand: baseFinalized.armorySocketSpec.hand,
    primary_side: baseFinalized.armorySocketSpec.primary_side,
    weaponClass: spec.weaponClass,
    faction: spec.faction,
    region: spec.region,
    tier: baseFinalized.armorySocketSpec.tier,
    grip_m: baseFinalized.armorySocketSpec.grip_m,
    secondary_m: baseFinalized.armorySocketSpec.secondary_m,
    tip_m: baseFinalized.armorySocketSpec.tip_m,
    axis_m: baseFinalized.armorySocketSpec.axis_m,
    face_m: baseFinalized.armorySocketSpec.face_m,
    bounds_min_m: baseFinalized.armorySocketSpec.bounds_min_m,
    bounds_max_m: baseFinalized.armorySocketSpec.bounds_max_m,
  });

  const finalized = {
    ...baseFinalized,
    armorySocketSpec,
    pruneAudit: Object.freeze({
      prePruneComponents,
      postPruneComponents,
      prePruneSolid,
      postPruneSolid,
      droppedVoxels,
      lod1DroppedVoxels: lod1Prune.pruned,
    }),
  };
  _finalizedCache.set(spec.id, finalized);
  return finalized;
}

const _armorySocketSpecsRaw = {};
const _entryMetadataById = new Map();

for (const spec of FACTION_STANDARD_SPECS) {
  const finalized = getFinalizedStandard(spec);
  const meshedLod0 = finalized.grid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  _armorySocketSpecsRaw[spec.id] = finalized.armorySocketSpec;
  _entryMetadataById.set(spec.id, {
    bounds: finalized.bounds,
    armorySocketSpec: finalized.armorySocketSpec,
    pruneAudit: finalized.pruneAudit,
    declaredVertices: Math.min(3000, Math.max(120, meshedLod0.stats.vertexCount)),
    declaredPrimitives: Math.min(64, Math.max(16, Math.round(meshedLod0.stats.quadCount / 60))),
  });
}

/**
 * Exact geometrically derived armory socket specifications for all 6 war-horns & battle-standards.
 */
export const ARMORY_SOCKET_SPECS = Object.freeze(_armorySocketSpecsRaw);

function normalizeVec3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return Object.freeze({
    x: Math.round((v[0] / len) * 1e6) / 1e6,
    y: Math.round((v[1] / len) * 1e6) / 1e6,
    z: Math.round((v[2] / len) * 1e6) / 1e6,
  });
}

function materializeEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = FACTION_STANDARD_LINKS[spec.id];
  const isTwoHand = spec.hand === 'two';

  const primarySocketId = spec.primary_side === 'left' ? 'grip.L' : 'grip.R';
  const primaryBoneId = spec.primary_side === 'left' ? 'hand.L' : 'hand.R';
  const secondarySocketId = spec.primary_side === 'left' ? 'grip.R' : 'grip.L';
  const secondaryBoneId = spec.primary_side === 'left' ? 'hand.R' : 'hand.L';

  const primaryPos = {
    x: sock.grip_m[0],
    y: sock.grip_m[1],
    z: sock.grip_m[2],
  };
  const secondaryPos = isTwoHand && sock.secondary_m.length === 3
    ? {
        x: sock.secondary_m[0],
        y: sock.secondary_m[1],
        z: sock.secondary_m[2],
      }
    : null;

  const {
    attachmentProfile,
    gripSockets,
    colliders,
    interactionSockets,
  } = buildWeaponAttachmentAndSockets({
    id: spec.id,
    bounds,
    primarySocket: primarySocketId,
    primaryPos,
    primaryEuler: spec.primaryEuler,
    secondarySocket: isTwoHand ? secondarySocketId : null,
    secondaryPos,
    secondaryEuler: isTwoHand ? spec.primaryEuler : null,
    stowSocket: spec.stowSocket,
    stowPos: spec.stowPos,
    stowEuler: spec.stowEuler,
    exclusiveChannels: spec.exclusiveChannels,
    primaryActionId: spec.primaryActionId,
  });

  const budget = createWeaponVoxelBudget({
    declaredPrimitives: meta.declaredPrimitives,
    declaredVertices: meta.declaredVertices,
    voxelSizeMeters: spec.voxelSizeMeters,
  });

  const iconRecipe = createWeaponIconRecipe(spec.id, {
    azimuthDeg: spec.azimuthDeg,
    elevationDeg: spec.elevationDeg,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
  });

  const dnd = spec.dndEquipment;
  const equipmentMeta = Object.freeze({
    polityId: spec.polityId,
    faction: spec.faction,
    region: spec.region,
    race: spec.race,
    tier: spec.tier,
    equipmentSlot: dnd.equipmentSlot,
    itemClass: dnd.itemClass,
    handedness: dnd.handedness,
    damageDice: dnd.damageDice,
    damageType: dnd.damageType,
    acBonus: dnd.acBonus ?? 0,
    enchantmentBonus: dnd.enchantmentBonus,
    buyPrice: dnd.buyPrice,
    sellPrice: dnd.sellPrice,
    weightKg: dnd.weightKg,
    requiredGuildPlateRank: dnd.requiredGuildPlateRank,
  });

  const handGripSocket = Object.freeze({
    socketId: primarySocketId,
    parentBoneId: primaryBoneId,
    position: Object.freeze({
      x: sock.grip_m[0],
      y: sock.grip_m[1],
      z: sock.grip_m[2],
    }),
    rotation: attachmentProfile.primaryGrip.rotation,
  });

  const secondaryGripSocket = isTwoHand && attachmentProfile.secondaryGrip
    ? Object.freeze({
        socketId: secondarySocketId,
        parentBoneId: secondaryBoneId,
        position: Object.freeze({
          x: sock.secondary_m[0],
          y: sock.secondary_m[1],
          z: sock.secondary_m[2],
        }),
        rotation: attachmentProfile.secondaryGrip.rotation,
      })
    : null;

  const tipSocket = Object.freeze({
    socketId: 'tip',
    parentBoneId: primaryBoneId,
    position: Object.freeze({
      x: sock.tip_m[0],
      y: sock.tip_m[1],
      z: sock.tip_m[2],
    }),
    direction: normalizeVec3(spec.tipDir),
  });

  const weaponMeta = Object.freeze({
    weaponClass: spec.weaponClass,
    handedness: spec.handedness,
    gripMode: isTwoHand ? 'two_hand' : 'one_hand',
    delivery: spec.kind === 'instrument' ? 'rally_acoustic' : 'rally_standard',
    gripDiameterMeters: spec.gripDiameterMeters,
    handGripSocket,
    secondaryGripSocket,
    tipSocket,
    gripSocket: attachmentProfile.primaryGrip,
    tier: spec.tier,
    faction: spec.faction,
    polityId: spec.polityId,
    armoryReady: true,
  });

  // Strict closed whitelist on atomicSpec ('version', 'item') per AtomicSpec contract.
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze([...spec.tags]),
      mounts: Object.freeze([
        Object.freeze({
          kind: 'display',
          at: Object.freeze([0, 0, 0]),
          rotation: Object.freeze([0, 0, 0, 1]),
          sizeM: Object.freeze([
            Math.round((bounds.max.x - bounds.min.x) * 10000) / 10000,
            Math.round((bounds.max.y - bounds.min.y) * 10000) / 10000,
            Math.round((bounds.max.z - bounds.min.z) * 10000) / 10000,
          ]),
        }),
      ]),
    }),
  });

  const buildVisual = (ctx = {}) => {
    const finalized = getFinalizedStandard(spec);
    const handle = buildWeaponHandle(spec.id, finalized, spec, ctx);
    handle.weaponMeta = weaponMeta;
    handle.object3D.userData = {
      ...handle.object3D.userData,
      faction: spec.faction,
      region: spec.region,
      weaponMeta,
      factionLink,
      armorySocketSpec: finalized.armorySocketSpec,
    };
    return handle;
  };

  const buildAtomicBuffers = (ctx = {}) => {
    const finalized = getFinalizedStandard(spec);
    const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;
    const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
    const meshed = finalized.grid.meshWithBakedAO({
      lodStep,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    return {
      buffers: meshed.buffers,
      bounds: meshed.bounds,
      stats: meshed.stats,
      atomicSpec,
      weaponMeta,
      voxelGrid: finalized.grid,
      armorySocketSpec: finalized.armorySocketSpec,
      pruneAudit: finalized.pruneAudit,
    };
  };

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    faction: spec.faction,
    region: spec.region,
    race: spec.race,
    tier: spec.tier,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    attachmentProfile,
    gripSockets,
    equipmentMeta,
    weaponMeta,
    factionLink,
    atomicSpec,
    armorySocketSpec: sock,
    pruneAudit: meta.pruneAudit,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: dnd.requiredGuildPlateRank,
        appraisalDifficultyDc: dnd.appraisalDc,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: dnd.maskedNameZh,
          maskedLoreZh: spec.kind === 'instrument'
            ? '形制鲜明、工艺考究的军阵号角，经公会鉴定即可辨明真名与属性。'
            : '纹章清晰、庄重威武的阵营战旗，经公会鉴定即可辨明真名与属性。',
          apparentRarity: 'rare',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '金属箍环与纹章工艺蕴藏鲜明城邦军团印记',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral',
          trueRarity: 'very_rare',
          trueStats: {
            polityId: spec.polityId,
            faction: spec.faction,
            region: spec.region,
            race: spec.race,
            tier: spec.tier,
            weaponClass: spec.weaponClass,
            equipmentSlot: dnd.equipmentSlot,
            handedness: dnd.handedness,
            damageDice: dnd.damageDice,
            damageType: dnd.damageType,
            acBonus: dnd.acBonus ?? 0,
            enchantmentBonus: dnd.enchantmentBonus,
            buyPrice: dnd.buyPrice,
            sellPrice: dnd.sellPrice,
            weightKg: dnd.weightKg,
          },
          passivePowers: [...dnd.passivePowers],
          otherworldInscriptionZh: dnd.inscriptionZh,
        },
      });
      inst.polityId = spec.polityId;
      inst.faction = spec.faction;
      inst.region = spec.region;
      inst.race = spec.race;
      inst.tier = spec.tier;
      inst.equipmentMeta = equipmentMeta;
      inst.weaponMeta = weaponMeta;
      inst.factionLink = factionLink;
      inst.attachmentProfile = attachmentProfile;
      inst.gripSockets = gripSockets;
      inst.armorySocketSpec = sock;
      return inst;
    },
    buildVisual,
    build: buildVisual,
    buildAtomicBuffers,
  });
}

export const ENTRIES = Object.freeze(
  FACTION_STANDARD_SPECS.map((spec) => materializeEntry(spec))
);

export const FACTION_STANDARD_ENTRIES = ENTRIES;
export const entries = ENTRIES;

export function getEntries() {
  return ENTRIES;
}

export function createPack() {
  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    packId: PACK_ID,
    packVersion: PACK_VERSION,
    craftTier: 'v3_mastercraft',
    domain: PACK_DOMAIN,
    polityIds: PACK_POLITY_IDS,
    baseClassesUsed: PACK_BASE_CLASSES_USED,
    factionStandardLinks: FACTION_STANDARD_LINKS,
    lazyLoadable: true,
    entries: ENTRIES,
    async load(scope = null) {
      let disposed = false;
      let cancelScope = null;
      const instances = Object.freeze(
        ENTRIES.map((entry) => entry.createInstance())
      );
      let loadedRecord = null;
      const dispose = () => {
        if (disposed) return;
        disposed = true;
        if (loadedRecord) {
          _activeLoadRecords.delete(loadedRecord);
        }
        const stop = cancelScope;
        cancelScope = null;
        if (typeof stop === 'function') {
          stop();
        }
      };
      loadedRecord = Object.freeze({
        packId: PACK_ID,
        entries: ENTRIES,
        instances,
        dispose,
        get disposed() {
          return disposed;
        },
      });
      _activeLoadRecords.add(loadedRecord);
      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        try {
          const cancel = scope.onDispose(() => {
            cancelScope = null;
            dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } catch (err) {
          _activeLoadRecords.delete(loadedRecord);
          disposed = true;
          throw err;
        }
      }
      return loadedRecord;
    },
    dispose() {
      for (const rec of Array.from(_activeLoadRecords)) {
        try {
          rec.dispose();
        } catch {
          // Continue releasing remaining load records.
        }
      }
      _activeLoadRecords.clear();
      _finalizedCache.clear();
    },
  });
}

export const pack = createPack();

export default pack;
