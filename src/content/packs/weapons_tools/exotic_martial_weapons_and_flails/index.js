/**
 * @file src/content/packs/weapons_tools/exotic_martial_weapons_and_flails/index.js
 * Standalone Exotic Martial Weapons & Flails Armory Pack:
 *   pack_exotic_martial_weapons_and_flails
 * 6 museum-grade micro-voxel exotic melee weapons spanning:
 *   kingdom_morningstar, commonwealth_copperanvil, marches_ironthorn,
 *   concord_emerald_bough, sunspire_sultanate, and deepwell_underdark_cavern.
 *
 * Strictly zero Three.js imports, zero unsupported fallback materials, zero static fluids,
 * zero dropped/floating voxels at LOD0 and LOD1, and compatible with AssetPackContract,
 * PackLoader, build-full-catalog-registry, and round5-armory classifyArmoryEntry().
 *
 * Note on canonical contracts:
 *   - Uses PACK_DOMAIN = 'weapons_tools' (the exact canonical entry in ASSET_PACK_DOMAINS)
 *   - Uses IsekaiRelicAndGuildArtifactBase (the canonical POLYMORPHIC_BASE_CLASSES class
 *     used across all sibling weapons_tools packs; EquippableWeaponOrToolBase does not exist)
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
import { EXOTIC_BUILDERS_A } from './exoticA.js';
import { EXOTIC_BUILDERS_B } from './exoticB.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_exotic_martial_weapons_and_flails';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const EXOTIC_WEAPON_FACTION_LINKS = Object.freeze({
  wpn_morningstar_sunburst_flail: Object.freeze({
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    role: 'royal_sunburst_war_flail',
    weaponClass: 'flail',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'morningstar_crusader_paladin',
    roleSummary: 'Gilded oak-and-steel flanged haft connected via taut 6-connected forged-iron chain links to a radial brass-and-steel spiked sunburst flail head with warm amber rune core.',
  }),
  wpn_copperanvil_runed_war_pick: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    role: 'dwarven_runed_armor_piercing_war_pick',
    weaponClass: 'hammer',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'copperanvil_ironbreaker_captain',
    roleSummary: 'Heavy dwarven riveted-bronze and dark-steel armor-piercing war-pick with curved beak spike, flat counter-hammer face, geometric amber rune inlay, and leather-wrapped iron haft.',
  }),
  wpn_ironthorn_spiked_morningstar: Object.freeze({
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    role: 'frontier_spiked_morningstar_mace',
    weaponClass: 'mace',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'ironthorn_trench_vanguard',
    roleSummary: 'Brutal frontier ironwood haft banded in dark iron, topped with a heavy black-iron spherical flanged-and-spiked mace head and pierced leather wrist-loop pommel.',
  }),
  wpn_emerald_moonleaf_war_chakram: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    role: 'elven_moonleaf_war_chakram',
    weaponClass: 'chakram',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'emerald_bough_gale_dancer',
    roleSummary: 'Sculpted elven crescent-ring war-chakram forged from pale silver-steel with leaf-engraved bevels, wrapped emerald-leather inner grip arc, and jade emissive_rune balance gems.',
  }),
  wpn_sunspire_gilded_katar_blade: Object.freeze({
    faction: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'sunspire_desert',
    role: 'sultanate_gilded_katar_push_dagger',
    weaponClass: 'dagger',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'sunspire_citadel_duelist',
    roleSummary: 'Ornate desert sultanate push-dagger katar featuring twin H-frame gilded-brass wrist guards, dual cross-bar leather grip, and a broad damascene triangular fuller blade inlaid with turquoise and gold scrollwork.',
  }),
  wpn_deepwell_amethyst_runeblade: Object.freeze({
    faction: 'deepwell_underdark_cavern',
    polityId: 'neutral_astral_monastic_order',
    region: 'deepwell_underdark',
    role: 'underdark_amethyst_runeblade_longsword',
    weaponClass: 'sword',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'deepwell_rift_warden',
    roleSummary: 'Subterranean obsidian-iron faceted straight longsword with swept silver-basalt crossguard cradling a glowing violet-amethyst rune core along an unbroken even-aligned fuller.',
  }),
});

export const EXOTIC_WEAPON_SPECS = Object.freeze([
  // 1. Morningstar Sunburst Flail (kingdom_morningstar, 1H flail/mace, T3, vs=0.012m)
  {
    id: 'wpn_morningstar_sunburst_flail',
    name: '晨星耀日链锤',
    nameEn: 'Morningstar Gilded Sunburst War Flail',
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    race: 'human',
    tier: 'T3',
    weaponClass: 'flail',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0.35, 0.94, 0],
    voxelSizeMeters: 0.012,
    gripDiameterMeters: 0.036,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '晨星王国圣殿骑士用以破开塔盾阵线的曜石金芒连枷，镀金橡木铁条长柄末端连以六道紧凑锻铁环链，凌空悬垂的黄铜钢刺日芒锤球中央镶嵌炽暖琥珀符核。',
    tags: [
      'weapon',
      'flail',
      'mace',
      'one_handed',
      'morningstar',
      'sunburst',
      'royal',
      'tier_3',
      'exotic_martial_weapons_and_flails',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.02, z: -0.06 },
    stowEuler: [0.22, -1.570796, -0.34],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'exotic_flail_sunburst_arc',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'flail',
      handedness: 'one_handed',
      damageDice: '1d8+2',
      damageType: 'bludgeoning',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 520,
      sellPrice: 260,
      weightKg: 2.35,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '带紧扣锻铁弧链与琥珀芯日芒铜刺球的重柄连枷',
      passivePowers: ['越盾弧击绕开敌方正面盾牌格挡角度', '炽暖琥珀符核在挥砸瞬间释放耀目微光震慑'],
      inscriptionZh: '金芒垂弧，破盾惊雷',
    },
  },

  // 2. Copperanvil Runed War-Pick (commonwealth_copperanvil, 2H hammer/pick, T3, vs=0.012m)
  {
    id: 'wpn_copperanvil_runed_war_pick',
    name: '铜砧符纹破甲战镐',
    nameEn: 'Copperanvil Riveted-Bronze Runed War-Pick',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    race: 'dwarf',
    tier: 'T3',
    weaponClass: 'hammer',
    kind: 'hammer',
    combat_set: '2h_hammer',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.012,
    gripDiameterMeters: 0.042,
    azimuthDeg: 36,
    elevationDeg: 18,
    lore: '铜砧联邦重甲工兵队长配发的双手破甲战镐，厚重铆钉青铜锤头一侧伸出凌厉弯喙破甲尖啄，另一侧配以淬硬凸格反锤打击面，双颊刻满炽亮几何琥珀符文。',
    tags: [
      'weapon',
      'warhammer',
      'hammer',
      'war_pick',
      'pick',
      'two_handed',
      'copperanvil',
      'dwarf',
      'tier_3',
      'exotic_martial_weapons_and_flails',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.04, y: 0.08, z: -0.19 },
    stowEuler: [0, 0, 0.36],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'exotic_war_pick_armor_rend',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'warhammer',
      handedness: 'two_handed',
      damageDice: '2d6+2',
      damageType: 'piercing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 640,
      sellPrice: 320,
      weightKg: 4.8,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '一端弯喙尖啄一端凸格重锤且嵌琥珀符纹的青铜铁镐',
      passivePowers: ['弯喙破甲尖啄可强力凿穿重板甲与岩石甲壳', '反面凸格锤头兼具震荡破盾重击效能'],
      inscriptionZh: '喙裂重铠，砧镇矿魂',
    },
  },

  // 3. Ironthorn Spiked Morningstar (marches_ironthorn, 1H mace, T3, vs=0.012m)
  {
    id: 'wpn_ironthorn_spiked_morningstar',
    name: '铁棘黑铁狼牙晨星锤',
    nameEn: 'Ironthorn Banded-Ironwood Spiked Morningstar',
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    race: 'human',
    tier: 'T3',
    weaponClass: 'mace',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.012,
    gripDiameterMeters: 0.036,
    azimuthDeg: 36,
    elevationDeg: 20,
    lore: '铁棘边塞壕沟猛士偏爱的狰狞单手晨星重锤，乌沉铁木柄外箍三道铆钉黑铁护带，顶铸带钢翼子午脊的重型黑铁尖刺球首，柄尾穿设熟革防脱腕环。',
    tags: [
      'weapon',
      'mace',
      'morningstar',
      'spiked_mace',
      'one_handed',
      'ironthorn',
      'frontier',
      'tier_3',
      'exotic_martial_weapons_and_flails',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.02, z: -0.05 },
    stowEuler: [0.20, -1.570796, -0.32],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'exotic_morningstar_crush',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'mace',
      handedness: 'one_handed',
      damageDice: '1d8+2',
      damageType: 'bludgeoning',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 460,
      sellPrice: 230,
      weightKg: 2.6,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '带黑铁翼脊球刺锤首与皮腕环的乌木重锤',
      passivePowers: ['多向精钢长刺在顿击同时撕裂锁甲与厚皮', '镂空熟革腕环保障激战泥泞中稳固不脱手'],
      inscriptionZh: '铁棘镇北，百刺裂钢',
    },
  },

  // 4. Emerald Moonleaf War-Chakram (concord_emerald_bough, 1H chakram, T3, vs=0.011m)
  {
    id: 'wpn_emerald_moonleaf_war_chakram',
    name: '翠枝银叶翡翠战轮',
    nameEn: 'Emerald Bough Silver-Leaf War Chakram',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    tier: 'T3',
    weaponClass: 'chakram',
    kind: 'whip',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.032,
    azimuthDeg: 28,
    elevationDeg: 18,
    lore: '翠枝协约银林旋风舞者执掌的新月银钢战轮，大跨度镂空轮环外缘锻出锐利新月双叶锋弧，内弧包覆翠绿熟革金丝握把，三方平衡尖角嵌有莹润碧玉符石。',
    tags: [
      'weapon',
      'chakram',
      'war_chakram',
      'blade',
      'one_handed',
      'emerald_bough',
      'silverwoods',
      'elf',
      'tier_3',
      'exotic_martial_weapons_and_flails',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.19, y: 0.03, z: -0.04 },
    stowEuler: [0.16, 1.570796, 0.28],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'exotic_chakram_gale_arc',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'chakram',
      handedness: 'one_handed',
      damageDice: '1d8+2',
      damageType: 'slashing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 540,
      sellPrice: 270,
      weightKg: 1.05,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '嵌三枚碧玉辉石与翠革内握的银钢新月战轮',
      passivePowers: ['三点碧玉符石配重赋予极佳旋风挥斩平衡性', '镂空环体兼具近战回旋割裂与护手偏转之利'],
      inscriptionZh: '银月回环，碧玉流风',
    },
  },

  // 5. Sunspire Gilded Katar Blade (sunspire_sultanate, 1H dagger/katar, T3, vs=0.010m)
  {
    id: 'wpn_sunspire_gilded_katar_blade',
    name: '日尖鎏金松石拳刃',
    nameEn: 'Sunspire Gilded-Brass Damascene Katar Punch-Blade',
    faction: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'sunspire_desert',
    race: 'desert_sultanate',
    tier: 'T3',
    weaponClass: 'dagger',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.032,
    azimuthDeg: 30,
    elevationDeg: 18,
    lore: '日尖苏丹国宫廷近卫惯用的礼制鎏金拳刃，双柱H形黄铜护腕镶嵌松石釉窗并衔接双道横握熟革柄杆，前伸阔三角大马士革双血槽刃身流淌着鎏金卷草纹饰。',
    tags: [
      'weapon',
      'dagger',
      'katar',
      'punch_dagger',
      'push_dagger',
      'one_handed',
      'sunspire',
      'desert',
      'tier_3',
      'exotic_martial_weapons_and_flails',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.16, y: 0.01, z: 0.02 },
    stowEuler: [0.14, 1.570796, 0.32],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'exotic_katar_solar_thrust',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'dagger',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'piercing',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 490,
      sellPrice: 245,
      weightKg: 0.94,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '双柱H形鎏金护腕与松石卷草双槽阔三角拳刃',
      passivePowers: ['直拳推刺传力极稳可顺势洞穿轻锁甲片', '双柱黄铜护腕提供出色的前臂格挡偏转'],
      inscriptionZh: '双柱护腕，金曜穿沙',
    },
  },

  // 6. Deepwell Amethyst Runeblade (deepwell_underdark_cavern, 1H sword, T3, vs=0.012m)
  {
    id: 'wpn_deepwell_amethyst_runeblade',
    name: '深井紫晶黑曜符剑',
    nameEn: 'Deepwell Obsidian-Iron Amethyst Runeblade Longsword',
    faction: 'deepwell_underdark_cavern',
    polityId: 'neutral_astral_monastic_order',
    region: 'deepwell_underdark',
    race: 'underdark',
    tier: 'T3',
    weaponClass: 'sword',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.012,
    gripDiameterMeters: 0.034,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '深井地窟裂隙守望者锻造的黑曜铁直身长剑，银灰玄武岩飞翼护手中央嵌合硕大炽亮紫水晶符核，锐利银刃边框挟持火山黑曜剑身，紫晶符光沿双格宽槽贯穿剑脊。',
    tags: [
      'weapon',
      'sword',
      'longsword',
      'runeblade',
      'one_handed',
      'one_handed_sword',
      'deepwell',
      'underdark',
      'amethyst',
      'tier_3',
      'exotic_martial_weapons_and_flails',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.04, z: -0.09 },
    stowEuler: [0.22, -1.570796, -0.35],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'exotic_runeblade_amethyst_slash',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'longsword',
      handedness: 'one_handed',
      damageDice: '1d8+3',
      damageType: 'slashing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 620,
      sellPrice: 310,
      weightKg: 1.48,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '银翼玄武岩护格托持紫晶符核的黑曜直剑',
      passivePowers: ['贯通剑脊的紫晶符槽在幽暗地窟稳定散发奥术辉光', '淬银边刃与火山黑曜剑芯兼备锋锐与刚韧'],
      inscriptionZh: '曜影沉井，紫晶照锋',
    },
  },
]);

export const EXOTIC_WEAPON_IDS = Object.freeze(
  EXOTIC_WEAPON_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...EXOTIC_BUILDERS_A,
  ...EXOTIC_BUILDERS_B,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedWeapon(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing exotic weapon builder for "${spec.id}" in ${PACK_ID}`);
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

for (const spec of EXOTIC_WEAPON_SPECS) {
  const finalized = getFinalizedWeapon(spec);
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
 * Exact geometrically derived armory socket specifications for all 6 exotic martial weapons.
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

function materializeWeaponEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = EXOTIC_WEAPON_FACTION_LINKS[spec.id];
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
    delivery: isTwoHand ? 'melee_heavy' : 'melee_physical',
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
    const finalized = getFinalizedWeapon(spec);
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
    const finalized = getFinalizedWeapon(spec);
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
          maskedLoreZh: '形制奇崛、匠艺精湛的异域奇兵利器，经公会鉴定即可辨明真名与属性。',
          apparentRarity: 'rare',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '刃脊与护件之间蕴藏着独具地域特色的重心锻造巧思',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: spec.region === 'deepwell_underdark' ? 'cursed' : 'neutral',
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
  EXOTIC_WEAPON_SPECS.map((spec) => materializeWeaponEntry(spec))
);

export const EXOTIC_WEAPON_ENTRIES = ENTRIES;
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
    exoticWeaponFactionLinks: EXOTIC_WEAPON_FACTION_LINKS,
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
