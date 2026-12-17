/**
 * @file src/domain/professions/ProfessionCatalog.js
 * Pure-data canonical profession catalog reconciling the six repository tables
 * by exact `(source, id)` pair (Turn 21 section 4.1).
 *
 * Architectural invariants:
 * - Zero imports of higher-layer systems, registries, or runtime modules.
 *   Tests load the real six tables and `worldRegistry` to audit drift.
 * - Never guesses mappings from Chinese display labels, substrings, casing,
 *   or trimmed whitespace.
 * - Distinguishes five explicit entry kinds: `exact`, `role_only`, `seniority`,
 *   `legacy_only`, and `pending_review`.
 * - Separates staff posts, seniority, disposition baselines, process domains,
 *   and reward mastery unlocks from canonical craft qualifications.
 * - Exports only `professionCatalog` (deeply frozen) to honor section 9.1.
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ALLOWED_QUERY_KEYS = new Set(['source', 'id', 'operation', 'stationId']);
const VALID_KINDS = Object.freeze([
  'exact',
  'legacy_only',
  'pending_review',
  'role_only',
  'seniority',
]);
const VALID_KIND_SET = new Set(VALID_KINDS);
const VALID_SENIORITIES = new Set(['apprentice', 'elder', 'retired']);
const VALID_PROGRESS_SOURCES = new Set([
  'none',
  'production_receipt',
  'reward_or_resident_identity',
]);
const SOURCES = Object.freeze([
  'actor_disposition',
  'household',
  'npc_life_occupation',
  'premises_staff_role',
  'production_domain',
  'reward_catalog',
]);
const SOURCE_SET = new Set(SOURCES);

const EXPECTED_ACTIVATABLE_IDS = Object.freeze([
  'cooking',
  'farming',
  'fishing',
  'tailoring',
]);
const EXPECTED_LIVE_PROGRESS_IDS = Object.freeze([
  'cooking',
  'farming',
  'fishing',
]);

const SOURCE_META = Object.freeze({
  household: Object.freeze({
    file: 'src/domain/population/HouseholdGraphGenerator.js',
    symbol: 'CRAFT_PROFESSIONS_CATALOG',
    planCount: 18,
    authority: 'settlement_household_craft',
  }),
  actor_disposition: Object.freeze({
    file: 'src/ai/ActorDisposition.js',
    symbol: 'PROFESSION_PROFILES',
    planCount: 20,
    authority: 'disposition_baseline_only',
  }),
  npc_life_occupation: Object.freeze({
    file: 'src/systems/HiddenAffinityAndNpcLifeAI.js',
    symbol: 'NPC_LIFE_OCCUPATION_CATALOG',
    planCount: 16,
    authority: 'legacy_npc_life_occupation',
  }),
  premises_staff_role: Object.freeze({
    file: 'src/systems/LeasablePremisesAndShopkeeping3D.js',
    symbol: 'PREMISES_STAFF_ROLES_LIST',
    planCount: 6,
    authority: 'premises_staff_post',
  }),
  production_domain: Object.freeze({
    file: 'src/domain/economy/ProductionService.js',
    symbol: 'PRODUCTION_DOMAINS',
    planCount: 6,
    authority: 'authoritative_process_domain',
  }),
  reward_catalog: Object.freeze({
    file: 'src/core/RewardCatalog.js',
    symbol: 'DEFAULT_REWARD_DEFINITIONS[skill_art].skillSpec.professionId',
    planCount: 5,
    authority: 'reward_skill_art_unlock',
  }),
});

/**
 * Canonical profession definitions.
 * Only `cooking`, `farming`, `fishing`, and `tailoring` are activatable in Wave 1.
 * Only the first three accept live production XP receipts; `tailoring` is gated
 * by existing reward unlocks or verified NPC identity.
 * Unwired professions remain `activatable: false` with `hasLiveProgress: false`.
 */
const RAW_PROFESSIONS = [
  {
    id: 'cooking',
    labelZh: '庖厨',
    activatable: true,
    hasLiveProgress: true,
    acceptsProductionXp: true,
    progressSource: 'production_receipt',
    roleRef: null,
    summaryZh: '按已确认的灶台与炉火出品记录烹制熟练度，不以旅店掌柜替代。',
  },
  {
    id: 'farming',
    labelZh: '农艺',
    activatable: true,
    hasLiveProgress: true,
    acceptsProductionXp: true,
    progressSource: 'production_receipt',
    roleRef: 'farmer',
    summaryZh: '涵盖耕作、果蔬蕈菇与畜产收获，按已确认产出记录熟练度。',
  },
  {
    id: 'fishing',
    labelZh: '垂钓',
    activatable: true,
    hasLiveProgress: true,
    acceptsProductionXp: true,
    progressSource: 'production_receipt',
    roleRef: 'fisher',
    summaryZh: '按已确认的水畔真实钓获记录熟练度，与借用的农艺工序域分开。',
  },
  {
    id: 'tailoring',
    labelZh: '裁织',
    activatable: true,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'reward_or_resident_identity',
    roleRef: 'tailor',
    summaryZh: '首批仅凭既有技能奖励或确认的居民身份取得资格，不伪造工序升级。',
  },
  {
    id: 'alchemy',
    labelZh: '炼金',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: 'alchemist',
    summaryZh: '药剂与试剂配制工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'baking',
    labelZh: '烘焙',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '石窑面食烘烤工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'brewing',
    labelZh: '陈酿',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '酒窖麦酒与果酒酿造工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'butchery',
    labelZh: '屠宰',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '鲜肉分切与腌熏处理工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'carpentry',
    labelZh: '木工',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: 'carpenter',
    summaryZh: '木器修造与箍桶工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'dyeing',
    labelZh: '印染',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '草木染膏与布匹染色工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'herbalism',
    labelZh: '草药',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: 'herbalist',
    summaryZh: '草药辨识、晾晒与炮制工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'hunting',
    labelZh: '狩猎',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: 'hunter',
    summaryZh: '山林循迹、设陷与猎获处理，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'masonry',
    labelZh: '石工',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '采石打磨与砌筑修缮工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'metallurgy',
    labelZh: '冶炼',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '炉窑熔矿与提纯金属锭工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'milling',
    labelZh: '磨面',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '水磨碾谷与筛粉工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'mining',
    labelZh: '采矿',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: 'miner',
    summaryZh: '矿脉开采与岩层辨识，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'music',
    labelZh: '乐艺',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: 'bard',
    summaryZh: '乐器弹唱与曲目传习，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'salt_making',
    labelZh: '晒盐',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '盐田晒制与粗盐收储工艺，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'smithing',
    labelZh: '锻冶',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: 'smith',
    summaryZh: '铁砧锻打、修补与器具成型，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'tinkering',
    labelZh: '制表',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '齿轮精密装配与仪表校准，暂未接入可激活槽位与实时升级来源。',
  },
  {
    id: 'veterinary',
    labelZh: '兽医',
    activatable: false,
    hasLiveProgress: false,
    acceptsProductionXp: false,
    progressSource: 'none',
    roleRef: null,
    summaryZh: '牲畜诊治与驮兽药膏调配，暂未接入可激活槽位与实时升级来源。',
  },
];

function householdCraft(id, professionId, roleRef, extra = {}) {
  return {
    id,
    kind: 'exact',
    professionId,
    roleRef,
    ambiguous: false,
    reason: `household_exact_${professionId}`,
    qualification: {
      grantsCraftSkill: true,
      grantsHiringRight: false,
      canOccupyWorkplace: true,
      canAdviseCraft: true,
      preservesSourceRecord: true,
      seniority: null,
      specialty: extra.specialty ?? null,
    },
  };
}

function householdSeniority(id, professionId, roleRef, seniority, canOccupyWorkplace, reason) {
  return {
    id,
    kind: 'seniority',
    professionId,
    roleRef,
    ambiguous: false,
    reason,
    qualification: {
      grantsCraftSkill: true,
      grantsHiringRight: false,
      canOccupyWorkplace,
      canAdviseCraft: true,
      preservesSourceRecord: true,
      seniority,
      specialty: null,
    },
  };
}

function householdRoleOnly(id, roleRef, postKind, reason) {
  return {
    id,
    kind: 'role_only',
    professionId: null,
    roleRef,
    ambiguous: false,
    reason,
    qualification: {
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: true,
      canAdviseCraft: false,
      preservesSourceRecord: true,
      seniority: null,
      postKind,
    },
  };
}

const RAW_HOUSEHOLD_ENTRIES = [
  householdCraft('miller', 'milling', null),
  householdCraft('stone_oven_baker', 'baking', null),
  householdCraft('vegetable_grower', 'farming', 'farmer', { specialty: 'vegetable_growing' }),
  householdCraft('orchard_grower', 'farming', 'farmer', { specialty: 'orchard_growing' }),
  householdCraft('plant_dyer', 'dyeing', null),
  householdSeniority(
    'retired_tailor',
    'tailoring',
    'tailor',
    'retired',
    false,
    'household_retired_tailor_retains_craft_without_workplace_slot'
  ),
  householdSeniority(
    'apprentice_tailor',
    'tailoring',
    'tailor',
    'apprentice',
    true,
    'household_apprentice_tailor_retains_craft_and_seniority'
  ),
  householdCraft('salt_worker', 'salt_making', null),
  householdRoleOnly(
    'ferry_boatman',
    null,
    'ferry_service',
    'household_ferry_post_does_not_grant_fishing'
  ),
  householdRoleOnly(
    'caravan_drover',
    null,
    'caravan_transport',
    'household_transport_post_no_craft_grant'
  ),
  householdCraft('blacksmith', 'smithing', 'smith'),
  householdCraft('beast_healer', 'veterinary', null),
  householdCraft('herbalist', 'herbalism', 'herbalist'),
  householdRoleOnly(
    'tavern_keeper',
    'innkeeper',
    'tavern_management',
    'household_tavern_post_does_not_grant_cooking'
  ),
  householdCraft('brewer', 'brewing', null),
  householdCraft('forest_hunter', 'hunting', 'hunter'),
  householdCraft('stonemason', 'masonry', null),
  householdCraft('clock_tinker', 'tinkering', null),
];

const ACTOR_DISPOSITION_IDS = [
  'miller',
  'stone_oven_baker',
  'vegetable_grower',
  'orchard_grower',
  'plant_dyer',
  'retired_tailor',
  'apprentice_tailor',
  'salt_worker',
  'ferry_boatman',
  'caravan_drover',
  'blacksmith',
  'beast_healer',
  'herbalist',
  'tavern_keeper',
  'brewer',
  'forest_hunter',
  'stonemason',
  'clock_tinker',
  'guard',
  'merchant',
];

const RAW_ACTOR_DISPOSITION_ENTRIES = ACTOR_DISPOSITION_IDS.map((id) => ({
  id,
  kind: 'legacy_only',
  professionId: null,
  roleRef: null,
  ambiguous: false,
  reason: 'disposition_baseline_legacy_only',
  qualification: {
    grantsCraftSkill: false,
    grantsHiringRight: false,
    canOccupyWorkplace: false,
    canAdviseCraft: false,
    preservesDispositionBaseline: true,
    preservesSourceRecord: true,
  },
}));

function npcExact(id, professionId, roleRef, specialty = null) {
  return {
    id,
    kind: 'exact',
    professionId,
    roleRef,
    ambiguous: false,
    reason: `npc_occupation_exact_${professionId}`,
    qualification: {
      grantsCraftSkill: true,
      grantsHiringRight: false,
      canOccupyWorkplace: true,
      canAdviseCraft: true,
      preservesOccupationId: true,
      preservesSourceRecord: true,
      seniority: null,
      specialty,
    },
  };
}

function npcSeniority(id, professionId, roleRef, seniority, canOccupyWorkplace, reason) {
  return {
    id,
    kind: 'seniority',
    professionId,
    roleRef,
    ambiguous: false,
    reason,
    qualification: {
      grantsCraftSkill: true,
      grantsHiringRight: false,
      canOccupyWorkplace,
      canAdviseCraft: true,
      preservesOccupationId: true,
      preservesSourceRecord: true,
      seniority,
      specialty: null,
    },
  };
}

function npcRoleOnly(id, roleRef, postKind, reason, extra = {}) {
  return {
    id,
    kind: 'role_only',
    professionId: null,
    roleRef,
    ambiguous: false,
    reason,
    qualification: {
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: true,
      canAdviseCraft: false,
      preservesOccupationId: true,
      preservesSourceRecord: true,
      seniority: extra.seniority ?? null,
      postKind,
      candidateProfessions: extra.candidateProfessions ? [...extra.candidateProfessions] : [],
    },
  };
}

function npcPending(id, candidateProfessions, reason, extra = {}) {
  return {
    id,
    kind: 'pending_review',
    professionId: null,
    roleRef: null,
    ambiguous: true,
    reason,
    qualification: {
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      preservesOccupationId: true,
      preservesSourceRecord: true,
      seniority: extra.seniority ?? null,
      candidateProfessions: [...candidateProfessions],
    },
  };
}

function npcLegacyOnly(id, reason) {
  return {
    id,
    kind: 'legacy_only',
    professionId: null,
    roleRef: null,
    ambiguous: false,
    reason,
    qualification: {
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      preservesOccupationId: true,
      preservesSourceRecord: true,
      seniority: null,
    },
  };
}

// All 30 actual keys of NPC_LIFE_OCCUPATION_CATALOG (plan text cited 16).
const RAW_NPC_LIFE_OCCUPATION_ENTRIES = [
  npcExact('farmer', 'farming', 'farmer'),
  npcExact('blacksmith', 'smithing', 'smith'),
  npcExact('baker', 'baking', null),
  npcExact('fisher', 'fishing', 'fisher'),
  npcRoleOnly('city_patrol_guard', null, 'civic_guard', 'npc_guard_post_no_craft_grant'),
  npcRoleOnly('wandering_peddler', 'peddler', 'itinerant_trade', 'npc_peddler_post_no_craft_grant'),
  npcPending(
    'old_net_mender',
    ['fishing', 'tailoring'],
    'npc_ambiguous_net_mending_and_seniority',
    { seniority: 'elder' }
  ),
  npcRoleOnly(
    'tavern_landlady',
    'innkeeper',
    'tavern_management',
    'npc_tavern_post_does_not_grant_cooking'
  ),
  npcRoleOnly(
    'errand_apprentice',
    null,
    'errand_service',
    'npc_service_apprentice_no_craft_grant',
    { seniority: 'apprentice' }
  ),
  npcLegacyOnly('street_urchin_child', 'npc_ambient_non_occupation_legacy_only'),
  npcSeniority(
    'herbalist_granny',
    'herbalism',
    'herbalist',
    'elder',
    true,
    'npc_elder_herbalist_retains_craft_and_seniority'
  ),
  npcExact('subterranean_mushroom_farmer', 'farming', 'farmer', 'mushroom_farming'),
  npcRoleOnly('night_watchman', null, 'night_watch', 'npc_watch_post_no_craft_grant'),
  npcExact('carpenter_cooper', 'carpentry', 'carpenter', 'cooperage'),
  npcExact('weaver_seamstress', 'tailoring', 'tailor', 'weaving_and_sewing'),
  npcExact('miller_grainkeeper', 'milling', null),
  npcRoleOnly('harbor_stevedore', null, 'dock_labor', 'npc_dock_labor_post_no_craft_grant'),
  npcRoleOnly('ferry_boatman', null, 'ferry_service', 'npc_ferry_post_does_not_grant_fishing'),
  npcExact('butcher_charcutier', 'butchery', null),
  npcExact('wandering_lute_minstrel', 'music', 'bard'),
  npcRoleOnly(
    'tea_stall_keeper',
    null,
    'tea_stall_service',
    'npc_stall_post_does_not_grant_cooking'
  ),
  npcRoleOnly(
    'apothecary_alchemist_clerk',
    null,
    'apothecary_clerk',
    'npc_clerk_post_does_not_grant_alchemy'
  ),
  npcRoleOnly(
    'stable_groom',
    null,
    'stable_care',
    'npc_stable_post_does_not_grant_farming',
    { candidateProfessions: ['farming'] }
  ),
  npcExact('subterranean_geothermal_cook', 'cooking', null, 'geothermal_cooking'),
  npcPending(
    'florist_dyer',
    ['dyeing', 'farming'],
    'npc_ambiguous_compound_florist_and_dyer'
  ),
  npcPending(
    'luthier_apprentice',
    ['carpentry', 'music'],
    'npc_ambiguous_instrument_craft_apprentice',
    { seniority: 'apprentice' }
  ),
  npcRoleOnly('pet_shop_keeper', null, 'pet_shop_management', 'npc_shop_post_no_craft_grant'),
  npcLegacyOnly('auction_connoisseur_noble', 'npc_social_status_persona_legacy_only'),
  npcRoleOnly('prison_warder_guard', null, 'prison_guard', 'npc_guard_post_no_craft_grant'),
  npcPending(
    'stone_mason_yardman',
    ['masonry', 'carpentry'],
    'npc_ambiguous_compound_mason_carpenter_yardman'
  ),
];

function staffRole(id, postKind, requiredProfessions, candidateProfessions, ambiguous, reason) {
  return {
    id,
    kind: 'role_only',
    professionId: null,
    roleRef: null,
    ambiguous,
    reason,
    qualification: {
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: true,
      canAdviseCraft: false,
      requiresOnDuty: true,
      preservesSourceRecord: true,
      postKind,
      requiredProfessions: [...requiredProfessions],
      candidateProfessions: [...candidateProfessions],
    },
  };
}

// Six core staff roles from PREMISES_STAFF_ROLES_LIST.
const RAW_PREMISES_STAFF_ROLE_ENTRIES = [
  staffRole('shopkeeper', 'shop_counter', [], [], false, 'staff_role_no_craft_grant'),
  staffRole(
    'cook',
    'shop_kitchen',
    ['cooking'],
    ['cooking', 'brewing'],
    false,
    'staff_role_requires_cooking_qualification'
  ),
  staffRole(
    'artisan',
    'shop_artisan',
    [],
    ['smithing', 'alchemy'],
    true,
    'staff_role_ambiguous_artisan_requires_qualification'
  ),
  staffRole('clerk', 'shop_clerk', [], [], false, 'staff_role_no_craft_grant'),
  staffRole('buyer', 'shop_procurement', [], [], false, 'staff_role_no_craft_grant'),
  staffRole('guard', 'shop_guard', [], [], false, 'staff_role_no_craft_grant'),
];

const RAW_PRODUCTION_DOMAIN_ENTRIES = [
  {
    id: 'mining',
    kind: 'exact',
    professionId: 'mining',
    roleRef: 'miner',
    ambiguous: false,
    reason: 'production_domain_exact_unwired',
    qualification: {
      isProcessDomain: true,
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      acceptsProductionXp: false,
      requiresSubdivision: false,
      candidateProfessions: ['mining'],
    },
  },
  {
    id: 'metallurgy',
    kind: 'exact',
    professionId: 'metallurgy',
    roleRef: null,
    ambiguous: false,
    reason: 'production_domain_exact_unwired',
    qualification: {
      isProcessDomain: true,
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      acceptsProductionXp: false,
      requiresSubdivision: false,
      candidateProfessions: ['metallurgy'],
    },
  },
  {
    id: 'alchemy',
    kind: 'exact',
    professionId: 'alchemy',
    roleRef: 'alchemist',
    ambiguous: false,
    reason: 'production_domain_exact_unwired',
    qualification: {
      isProcessDomain: true,
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      acceptsProductionXp: false,
      requiresSubdivision: false,
      candidateProfessions: ['alchemy'],
    },
  },
  {
    id: 'cooking',
    kind: 'exact',
    professionId: 'cooking',
    roleRef: null,
    ambiguous: false,
    reason: 'production_domain_exact_cooking',
    qualification: {
      isProcessDomain: true,
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      acceptsProductionXp: true,
      requiresSubdivision: false,
      candidateProfessions: ['cooking'],
    },
  },
  {
    id: 'farming',
    kind: 'pending_review',
    professionId: null,
    roleRef: null,
    ambiguous: true,
    reason: 'production_domain_requires_operation_or_station',
    qualification: {
      isProcessDomain: true,
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      acceptsProductionXp: false,
      requiresSubdivision: true,
      candidateProfessions: ['farming', 'fishing'],
    },
  },
  {
    id: 'crafting',
    kind: 'pending_review',
    professionId: null,
    roleRef: null,
    ambiguous: true,
    reason: 'production_domain_requires_operation_or_station',
    qualification: {
      isProcessDomain: true,
      grantsCraftSkill: false,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      acceptsProductionXp: false,
      requiresSubdivision: true,
      candidateProfessions: ['carpentry', 'smithing', 'tailoring', 'tinkering'],
    },
  },
];

const RAW_PRODUCTION_OPERATIONS = {
  mining: {
    mining: { professionId: 'mining', roleRef: 'miner', reason: 'operation_exact_mining' },
    mine_ore: { professionId: 'mining', roleRef: 'miner', reason: 'operation_exact_mining' },
    mine_vein: { professionId: 'mining', roleRef: 'miner', reason: 'operation_exact_mining' },
    strike_vein: { professionId: 'mining', roleRef: 'miner', reason: 'operation_exact_mining' },
  },
  metallurgy: {
    metallurgy: { professionId: 'metallurgy', roleRef: null, reason: 'operation_exact_metallurgy' },
    smelt: { professionId: 'metallurgy', roleRef: null, reason: 'operation_exact_metallurgy' },
    smelt_ore: { professionId: 'metallurgy', roleRef: null, reason: 'operation_exact_metallurgy' },
    refine_ingot: {
      professionId: 'metallurgy',
      roleRef: null,
      reason: 'operation_exact_metallurgy',
    },
  },
  alchemy: {
    alchemy: { professionId: 'alchemy', roleRef: 'alchemist', reason: 'operation_exact_alchemy' },
    brew_potion: {
      professionId: 'alchemy',
      roleRef: 'alchemist',
      reason: 'operation_exact_alchemy',
    },
    distill: { professionId: 'alchemy', roleRef: 'alchemist', reason: 'operation_exact_alchemy' },
    process_powder: {
      professionId: 'alchemy',
      roleRef: 'alchemist',
      reason: 'operation_exact_alchemy',
    },
    craft_dye: { professionId: 'alchemy', roleRef: 'alchemist', reason: 'operation_exact_alchemy' },
    craft_oil: { professionId: 'alchemy', roleRef: 'alchemist', reason: 'operation_exact_alchemy' },
  },
  cooking: {
    cooking: { professionId: 'cooking', roleRef: null, reason: 'operation_exact_cooking' },
    cook_dish: { professionId: 'cooking', roleRef: null, reason: 'operation_exact_cooking' },
    prepare_meal: { professionId: 'cooking', roleRef: null, reason: 'operation_exact_cooking' },
  },
  farming: {
    farming: { professionId: 'farming', roleRef: 'farmer', reason: 'operation_exact_farming' },
    crop_harvest: { professionId: 'farming', roleRef: 'farmer', reason: 'operation_exact_farming' },
    harvest_crop: { professionId: 'farming', roleRef: 'farmer', reason: 'operation_exact_farming' },
    farm_produce: { professionId: 'farming', roleRef: 'farmer', reason: 'operation_exact_farming' },
    farm_byproduct: {
      professionId: 'farming',
      roleRef: 'farmer',
      reason: 'operation_exact_farming',
    },
    husbandry: {
      professionId: 'farming',
      roleRef: 'farmer',
      reason: 'operation_husbandry_mapped_to_farming',
    },
    husbandry_harvest: {
      professionId: 'farming',
      roleRef: 'farmer',
      reason: 'operation_husbandry_mapped_to_farming',
    },
    livestock_harvest: {
      professionId: 'farming',
      roleRef: 'farmer',
      reason: 'operation_husbandry_mapped_to_farming',
    },
    fishing: {
      professionId: 'fishing',
      roleRef: 'fisher',
      reason: 'operation_fishing_on_shared_farming_domain',
    },
    fish_catch: {
      professionId: 'fishing',
      roleRef: 'fisher',
      reason: 'operation_fishing_on_shared_farming_domain',
    },
    catch_fish: {
      professionId: 'fishing',
      roleRef: 'fisher',
      reason: 'operation_fishing_on_shared_farming_domain',
    },
  },
  crafting: {
    smithing: { professionId: 'smithing', roleRef: 'smith', reason: 'operation_exact_smithing' },
    forge: { professionId: 'smithing', roleRef: 'smith', reason: 'operation_exact_smithing' },
    anvil_forge: { professionId: 'smithing', roleRef: 'smith', reason: 'operation_exact_smithing' },
    repair_equipment: {
      professionId: 'smithing',
      roleRef: 'smith',
      reason: 'operation_exact_smithing',
    },
    reinforce_equipment: {
      professionId: 'smithing',
      roleRef: 'smith',
      reason: 'operation_exact_smithing',
    },
    socket_core: { professionId: 'smithing', roleRef: 'smith', reason: 'operation_exact_smithing' },
    inscribe: { professionId: 'smithing', roleRef: 'smith', reason: 'operation_exact_smithing' },
    tailoring: {
      professionId: 'tailoring',
      roleRef: 'tailor',
      reason: 'operation_exact_tailoring_no_live_xp',
    },
    sew_garment: {
      professionId: 'tailoring',
      roleRef: 'tailor',
      reason: 'operation_exact_tailoring_no_live_xp',
    },
    mend_garment: {
      professionId: 'tailoring',
      roleRef: 'tailor',
      reason: 'operation_exact_tailoring_no_live_xp',
    },
    carpentry: {
      professionId: 'carpentry',
      roleRef: 'carpenter',
      reason: 'operation_exact_carpentry',
    },
    woodwork: {
      professionId: 'carpentry',
      roleRef: 'carpenter',
      reason: 'operation_exact_carpentry',
    },
    cooper: {
      professionId: 'carpentry',
      roleRef: 'carpenter',
      reason: 'operation_exact_carpentry',
    },
    tinkering: { professionId: 'tinkering', roleRef: null, reason: 'operation_exact_tinkering' },
    clockwork: { professionId: 'tinkering', roleRef: null, reason: 'operation_exact_tinkering' },
  },
};

const RAW_PRODUCTION_STATIONS = {
  station_campfire_hearth: {
    domain: 'cooking',
    professionId: 'cooking',
    roleRef: null,
    reason: 'station_exact_cooking',
  },
  station_fishing_waterside: {
    domain: 'farming',
    professionId: 'fishing',
    roleRef: 'fisher',
    reason: 'station_fishing_on_shared_farming_domain',
  },
  station_homestead_farm: {
    domain: 'farming',
    professionId: 'farming',
    roleRef: 'farmer',
    reason: 'station_exact_farming',
  },
};

function rewardExact(id, professionId, roleRef) {
  return {
    id,
    kind: 'exact',
    professionId,
    roleRef,
    ambiguous: false,
    reason: 'reward_exact_profession',
    qualification: {
      grantsCraftSkill: false,
      grantsMasteryOnly: true,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      autoActivate: false,
      splitIntoMultiple: false,
      unlocksQualification: true,
      isCompoundKey: false,
      isNonLifeKey: false,
      preservedKey: id,
    },
  };
}

function rewardLegacy(id, { ambiguous, isCompoundKey, isNonLifeKey, reason }) {
  return {
    id,
    kind: 'legacy_only',
    professionId: null,
    roleRef: null,
    ambiguous,
    reason,
    qualification: {
      grantsCraftSkill: false,
      grantsMasteryOnly: true,
      grantsHiringRight: false,
      canOccupyWorkplace: false,
      canAdviseCraft: false,
      autoActivate: false,
      splitIntoMultiple: false,
      unlocksQualification: false,
      isCompoundKey,
      isNonLifeKey,
      preservedKey: id,
    },
  };
}

const RAW_REWARD_CATALOG_ENTRIES = [
  rewardExact('cooking', 'cooking', null),
  rewardExact('farming', 'farming', 'farmer'),
  rewardExact('tailoring', 'tailoring', 'tailor'),
  rewardLegacy('masonry_farming', {
    ambiguous: true,
    isCompoundKey: true,
    isNonLifeKey: false,
    reason: 'reward_compound_key_preserved',
  }),
  rewardLegacy('martial', {
    ambiguous: false,
    isCompoundKey: false,
    isNonLifeKey: true,
    reason: 'reward_non_life_key_preserved',
  }),
];

const RAW_ENTRIES_BY_SOURCE = {
  household: RAW_HOUSEHOLD_ENTRIES,
  actor_disposition: RAW_ACTOR_DISPOSITION_ENTRIES,
  npc_life_occupation: RAW_NPC_LIFE_OCCUPATION_ENTRIES,
  premises_staff_role: RAW_PREMISES_STAFF_ROLE_ENTRIES,
  production_domain: RAW_PRODUCTION_DOMAIN_ENTRIES,
  reward_catalog: RAW_REWARD_CATALOG_ENTRIES,
};

function isExactString(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value === value.trim() &&
    !DANGEROUS_KEYS.has(value)
  );
}

function isPlainSafeObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return false;
  }
  for (const key of Object.getOwnPropertyNames(value)) {
    if (DANGEROUS_KEYS.has(key)) return false;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || desc.get || desc.set) return false;
  }
  return Object.getOwnPropertySymbols(value).length === 0;
}

function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Object.isFrozen(value)) return value;
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return Object.freeze(value);
}

function assertInvariant(condition, message) {
  if (!condition) {
    throw new Error(`ProfessionCatalog invariant violation: ${message}`);
  }
}

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function failResolve(source, id, reason, extra = {}) {
  return Object.freeze({
    ok: false,
    source: typeof source === 'string' ? source : null,
    id: typeof id === 'string' ? id : null,
    operation: typeof extra.operation === 'string' ? extra.operation : null,
    stationId: typeof extra.stationId === 'string' ? extra.stationId : null,
    professionId: null,
    kind: null,
    roleRef: null,
    qualification: null,
    ambiguous: Boolean(extra.ambiguous),
    activatable: false,
    legacyId: typeof id === 'string' ? id : null,
    reason,
  });
}

function compileProfessionCatalog() {
  const professions = {};
  const sortedRawProfessions = [...RAW_PROFESSIONS].sort((a, b) => compareStrings(a.id, b.id));
  for (const raw of sortedRawProfessions) {
    assertInvariant(isExactString(raw.id), `invalid profession id: ${String(raw.id)}`);
    assertInvariant(!Object.hasOwn(professions, raw.id), `duplicate profession id: ${raw.id}`);
    assertInvariant(
      typeof raw.labelZh === 'string' && raw.labelZh.length > 0 && raw.labelZh.length < 18,
      `invalid labelZh for ${raw.id}`
    );
    assertInvariant(typeof raw.activatable === 'boolean', `invalid activatable for ${raw.id}`);
    assertInvariant(
      typeof raw.hasLiveProgress === 'boolean',
      `invalid hasLiveProgress for ${raw.id}`
    );
    assertInvariant(
      typeof raw.acceptsProductionXp === 'boolean',
      `invalid acceptsProductionXp for ${raw.id}`
    );
    assertInvariant(
      VALID_PROGRESS_SOURCES.has(raw.progressSource),
      `invalid progressSource for ${raw.id}`
    );
    assertInvariant(
      raw.roleRef === null || isExactString(raw.roleRef),
      `invalid roleRef for ${raw.id}`
    );
    if (raw.id === 'cooking') {
      assertInvariant(raw.roleRef !== 'innkeeper', 'cooking must not reference innkeeper');
    }
    if (!raw.activatable) {
      assertInvariant(!raw.hasLiveProgress, `non-activatable ${raw.id} cannot have live progress`);
      assertInvariant(!raw.acceptsProductionXp, `non-activatable ${raw.id} cannot accept XP`);
    }
    professions[raw.id] = deepFreeze({
      id: raw.id,
      labelZh: raw.labelZh,
      activatable: raw.activatable,
      hasLiveProgress: raw.hasLiveProgress,
      acceptsProductionXp: raw.acceptsProductionXp,
      progressSource: raw.progressSource,
      roleRef: raw.roleRef,
      summaryZh: raw.summaryZh,
    });
  }

  const activatableIds = Object.keys(professions)
    .filter((id) => professions[id].activatable)
    .sort(compareStrings);
  const liveProgressIds = Object.keys(professions)
    .filter((id) => professions[id].hasLiveProgress)
    .sort(compareStrings);
  assertInvariant(
    JSON.stringify(activatableIds) === JSON.stringify(EXPECTED_ACTIVATABLE_IDS),
    `unexpected activatableIds: ${activatableIds.join(',')}`
  );
  assertInvariant(
    JSON.stringify(liveProgressIds) === JSON.stringify(EXPECTED_LIVE_PROGRESS_IDS),
    `unexpected liveProgressIds: ${liveProgressIds.join(',')}`
  );

  const checkProfessionList = (list, context) => {
    if (list === undefined) return;
    assertInvariant(Array.isArray(list), `${context} must be an array`);
    const seen = new Set();
    for (const pid of list) {
      assertInvariant(Object.hasOwn(professions, pid), `${context} references unknown ${pid}`);
      assertInvariant(!seen.has(pid), `${context} has duplicate ${pid}`);
      seen.add(pid);
    }
  };

  const entries = {};
  const sourceMeta = {};
  const roleRefUsages = [];

  for (const prof of Object.values(professions)) {
    if (prof.roleRef !== null) {
      roleRefUsages.push({
        path: `professions.${prof.id}.roleRef`,
        roleRef: prof.roleRef,
        professionId: prof.id,
      });
    }
  }

  for (const source of SOURCES) {
    assertInvariant(Object.hasOwn(RAW_ENTRIES_BY_SOURCE, source), `missing source ${source}`);
    const list = RAW_ENTRIES_BY_SOURCE[source];
    const table = {};
    const sorted = [...list].sort((a, b) => compareStrings(a.id, b.id));
    for (const raw of sorted) {
      assertInvariant(isExactString(raw.id), `${source}: invalid id ${String(raw.id)}`);
      assertInvariant(!Object.hasOwn(table, raw.id), `${source}: duplicate id ${raw.id}`);
      assertInvariant(VALID_KIND_SET.has(raw.kind), `${source}.${raw.id}: invalid kind`);
      assertInvariant(isExactString(raw.reason), `${source}.${raw.id}: invalid reason`);
      assertInvariant(typeof raw.ambiguous === 'boolean', `${source}.${raw.id}: invalid ambiguous`);
      assertInvariant(
        raw.roleRef === null || isExactString(raw.roleRef),
        `${source}.${raw.id}: invalid roleRef`
      );
      assertInvariant(
        isPlainSafeObject(raw.qualification),
        `${source}.${raw.id}: invalid qualification`
      );

      if (raw.kind === 'exact' || raw.kind === 'seniority') {
        assertInvariant(
          isExactString(raw.professionId) && Object.hasOwn(professions, raw.professionId),
          `${source}.${raw.id}: ${raw.kind} must reference known professionId`
        );
        const prof = professions[raw.professionId];
        assertInvariant(
          raw.roleRef === prof.roleRef,
          `${source}.${raw.id}: roleRef must match profession ${prof.id}`
        );
      } else {
        assertInvariant(
          raw.professionId === null,
          `${source}.${raw.id}: ${raw.kind} must have null professionId`
        );
      }

      if (raw.kind === 'seniority') {
        assertInvariant(
          VALID_SENIORITIES.has(raw.qualification.seniority),
          `${source}.${raw.id}: seniority entry requires valid qualification.seniority`
        );
      }

      if (source === 'actor_disposition') {
        assertInvariant(raw.kind === 'legacy_only', `actor_disposition.${raw.id} must be legacy_only`);
        assertInvariant(
          raw.qualification.grantsCraftSkill === false &&
            raw.qualification.grantsHiringRight === false,
          `actor_disposition.${raw.id} cannot grant craft or hiring right`
        );
      }

      if (source === 'premises_staff_role') {
        assertInvariant(raw.kind === 'role_only', `premises_staff_role.${raw.id} must be role_only`);
        assertInvariant(
          raw.qualification.grantsCraftSkill === false &&
            raw.qualification.grantsHiringRight === false,
          `premises_staff_role.${raw.id} cannot grant craft or hiring right`
        );
      }

      if (raw.professionId === 'cooking') {
        assertInvariant(raw.roleRef !== 'innkeeper', `${source}.${raw.id} cannot use innkeeper`);
      }

      checkProfessionList(
        raw.qualification.requiredProfessions,
        `${source}.${raw.id}.qualification.requiredProfessions`
      );
      checkProfessionList(
        raw.qualification.candidateProfessions,
        `${source}.${raw.id}.qualification.candidateProfessions`
      );

      if (raw.roleRef !== null) {
        roleRefUsages.push({
          path: `entries.${source}.${raw.id}.roleRef`,
          roleRef: raw.roleRef,
          professionId: raw.professionId,
        });
      }

      const qualification = deepFreeze({ ...raw.qualification });
      table[raw.id] = Object.freeze({
        ok: true,
        source,
        id: raw.id,
        operation: null,
        stationId: null,
        professionId: raw.professionId,
        kind: raw.kind,
        roleRef: raw.roleRef,
        qualification,
        ambiguous: raw.ambiguous,
        activatable:
          raw.professionId !== null ? professions[raw.professionId].activatable : false,
        legacyId: raw.id,
        reason: raw.reason,
      });
    }
    entries[source] = Object.freeze(table);
    sourceMeta[source] = Object.freeze({
      ...SOURCE_META[source],
      catalogCount: sorted.length,
    });
  }

  const productionOperations = {};
  const operationToDomain = new Map();
  for (const domain of Object.keys(entries.production_domain).sort(compareStrings)) {
    assertInvariant(
      Object.hasOwn(RAW_PRODUCTION_OPERATIONS, domain),
      `missing productionOperations for ${domain}`
    );
    const domainOps = {};
    for (const op of Object.keys(RAW_PRODUCTION_OPERATIONS[domain]).sort(compareStrings)) {
      assertInvariant(isExactString(op), `invalid operation ${op}`);
      const spec = RAW_PRODUCTION_OPERATIONS[domain][op];
      assertInvariant(
        Object.hasOwn(professions, spec.professionId),
        `operation ${domain}.${op} references unknown profession ${spec.professionId}`
      );
      const prof = professions[spec.professionId];
      assertInvariant(
        spec.roleRef === prof.roleRef,
        `operation ${domain}.${op} roleRef must match profession ${prof.id}`
      );
      assertInvariant(
        !operationToDomain.has(op),
        `duplicate production operation ${op} across domains`
      );
      operationToDomain.set(op, domain);
      domainOps[op] = Object.freeze({
        domain,
        operation: op,
        professionId: spec.professionId,
        roleRef: spec.roleRef,
        acceptsProductionXp: prof.acceptsProductionXp,
        reason: spec.reason,
      });
      if (spec.roleRef !== null) {
        roleRefUsages.push({
          path: `productionOperations.${domain}.${op}.roleRef`,
          roleRef: spec.roleRef,
          professionId: spec.professionId,
        });
      }
    }
    productionOperations[domain] = Object.freeze(domainOps);
  }

  const productionStations = {};
  for (const stationId of Object.keys(RAW_PRODUCTION_STATIONS).sort(compareStrings)) {
    assertInvariant(isExactString(stationId), `invalid stationId ${stationId}`);
    const spec = RAW_PRODUCTION_STATIONS[stationId];
    assertInvariant(
      Object.hasOwn(entries.production_domain, spec.domain),
      `station ${stationId} references unknown domain ${spec.domain}`
    );
    assertInvariant(
      Object.hasOwn(professions, spec.professionId),
      `station ${stationId} references unknown profession ${spec.professionId}`
    );
    const prof = professions[spec.professionId];
    assertInvariant(
      spec.roleRef === prof.roleRef,
      `station ${stationId} roleRef must match profession ${prof.id}`
    );
    productionStations[stationId] = Object.freeze({
      stationId,
      domain: spec.domain,
      professionId: spec.professionId,
      roleRef: spec.roleRef,
      acceptsProductionXp: prof.acceptsProductionXp,
      reason: spec.reason,
    });
    if (spec.roleRef !== null) {
      roleRefUsages.push({
        path: `productionStations.${stationId}.roleRef`,
        roleRef: spec.roleRef,
        professionId: spec.professionId,
      });
    }
  }

  const frozenProfessions = Object.freeze(professions);
  const frozenEntries = Object.freeze(entries);
  const frozenSourceMeta = Object.freeze(sourceMeta);
  const frozenOps = Object.freeze(productionOperations);
  const frozenStations = Object.freeze(productionStations);
  const frozenAllProfessions = Object.freeze(Object.values(frozenProfessions));
  const frozenActivatableProfessions = Object.freeze(
    activatableIds.map((id) => frozenProfessions[id])
  );
  const frozenEntriesListBySource = Object.freeze(
    Object.fromEntries(SOURCES.map((source) => [source, Object.freeze(Object.values(entries[source]))]))
  );

  function buildProductionMatch(domain, operation, stationId, spec) {
    const prof = frozenProfessions[spec.professionId];
    return Object.freeze({
      ok: true,
      source: 'production_domain',
      id: domain,
      operation,
      stationId,
      professionId: prof.id,
      kind: 'exact',
      roleRef: prof.roleRef,
      qualification: Object.freeze({
        isProcessDomain: true,
        grantsCraftSkill: false,
        grantsHiringRight: false,
        canOccupyWorkplace: false,
        canAdviseCraft: false,
        acceptsProductionXp: prof.acceptsProductionXp,
        requiresSubdivision: false,
        candidateProfessions: Object.freeze([prof.id]),
      }),
      ambiguous: false,
      activatable: prof.activatable,
      legacyId: domain,
      reason: spec.reason,
    });
  }

  function resolve(query) {
    if (!isPlainSafeObject(query)) {
      return failResolve(null, null, 'invalid_query');
    }
    for (const key of Object.keys(query)) {
      if (!ALLOWED_QUERY_KEYS.has(key)) {
        return failResolve(query.source, query.id, 'unknown_query_key');
      }
    }
    const { source, id } = query;
    if (!isExactString(source) || !SOURCE_SET.has(source)) {
      return failResolve(source, id, 'unknown_source');
    }
    if (!isExactString(id)) {
      return failResolve(source, id, 'invalid_id');
    }

    const hasOperation = query.operation !== undefined && query.operation !== null;
    const hasStation = query.stationId !== undefined && query.stationId !== null;
    if (hasOperation && !isExactString(query.operation)) {
      return failResolve(source, id, 'invalid_operation');
    }
    if (hasStation && !isExactString(query.stationId)) {
      return failResolve(source, id, 'invalid_station_id');
    }
    const operation = hasOperation ? query.operation : null;
    const stationId = hasStation ? query.stationId : null;

    if (source !== 'production_domain') {
      if (hasOperation) {
        return failResolve(source, id, 'operation_not_supported_for_source', {
          operation,
          stationId,
        });
      }
      if (hasStation) {
        return failResolve(source, id, 'station_not_supported_for_source', {
          operation,
          stationId,
        });
      }
      const table = frozenEntries[source];
      if (!Object.hasOwn(table, id)) {
        return failResolve(source, id, 'unmapped_id');
      }
      return table[id];
    }

    if (!Object.hasOwn(frozenEntries.production_domain, id)) {
      return failResolve(source, id, 'unmapped_id', { operation, stationId });
    }
    const baseEntry = frozenEntries.production_domain[id];
    if (!hasOperation && !hasStation) {
      return baseEntry;
    }

    let opSpec = null;
    if (hasOperation) {
      const domainOps = frozenOps[id];
      if (Object.hasOwn(domainOps, operation)) {
        opSpec = domainOps[operation];
      } else if (operationToDomain.has(operation)) {
        return failResolve(source, id, 'operation_domain_mismatch', { operation, stationId });
      } else {
        return failResolve(source, id, 'unknown_operation', { operation, stationId });
      }
    }

    let stationSpec = null;
    if (hasStation && Object.hasOwn(frozenStations, stationId)) {
      const registered = frozenStations[stationId];
      if (registered.domain !== id) {
        return failResolve(source, id, 'station_domain_mismatch', { operation, stationId });
      }
      stationSpec = registered;
    }

    if (opSpec && stationSpec) {
      if (opSpec.professionId !== stationSpec.professionId) {
        return failResolve(source, id, 'operation_station_conflict', { operation, stationId });
      }
      return buildProductionMatch(id, operation, stationId, opSpec);
    }
    if (opSpec) {
      return buildProductionMatch(id, operation, stationId, opSpec);
    }
    if (stationSpec) {
      return buildProductionMatch(id, operation, stationId, stationSpec);
    }

    if (baseEntry.qualification.requiresSubdivision) {
      return Object.freeze({
        ...baseEntry,
        operation,
        stationId,
        reason: 'unregistered_station_requires_operation',
      });
    }
    return Object.freeze({
      ...baseEntry,
      operation,
      stationId,
    });
  }

  function getProfession(id) {
    if (!isExactString(id) || !Object.hasOwn(frozenProfessions, id)) {
      return null;
    }
    return frozenProfessions[id];
  }

  function isActivatable(id) {
    return getProfession(id)?.activatable === true;
  }

  function listProfessions(options) {
    if (options === undefined || options === null) {
      return frozenAllProfessions;
    }
    if (!isPlainSafeObject(options)) {
      return null;
    }
    const keys = Object.keys(options);
    for (const key of keys) {
      if (key !== 'activatableOnly') return null;
    }
    if (keys.length === 1 && typeof options.activatableOnly !== 'boolean') {
      return null;
    }
    return options.activatableOnly === true
      ? frozenActivatableProfessions
      : frozenAllProfessions;
  }

  function listEntries(source) {
    if (!isExactString(source) || !SOURCE_SET.has(source)) {
      return null;
    }
    return frozenEntriesListBySource[source];
  }

  function validateRegistry(registry) {
    const errors = [];
    let lookup = null;
    if (Array.isArray(registry)) {
      const byId = new Map();
      for (let i = 0; i < registry.length; i += 1) {
        const card = registry[i];
        if (!card || typeof card !== 'object' || !isExactString(card.id)) {
          errors.push(
            Object.freeze({ path: `registry[${i}]`, reason: 'invalid_registry_card' })
          );
          continue;
        }
        if (byId.has(card.id)) {
          errors.push(
            Object.freeze({
              path: `registry[${i}]`,
              roleRef: card.id,
              reason: 'duplicate_registry_card_id',
            })
          );
          continue;
        }
        byId.set(card.id, card);
      }
      lookup = (id) => byId.get(id) ?? null;
    } else if (registry && typeof registry === 'object' && typeof registry.get === 'function') {
      lookup = (id) => registry.get(id) ?? null;
    } else {
      return Object.freeze({
        ok: false,
        checkedRefs: 0,
        uniqueRoleRefs: Object.freeze([]),
        errors: Object.freeze([
          Object.freeze({ path: 'registry', reason: 'invalid_registry' }),
        ]),
      });
    }

    const uniqueRefs = new Set();
    for (const usage of roleRefUsages) {
      uniqueRefs.add(usage.roleRef);
      if (usage.professionId === 'cooking' && usage.roleRef === 'innkeeper') {
        errors.push(
          Object.freeze({
            path: usage.path,
            roleRef: usage.roleRef,
            reason: 'innkeeper_cannot_substitute_cooking',
          })
        );
        continue;
      }
      const card = lookup(usage.roleRef);
      if (!card) {
        errors.push(
          Object.freeze({
            path: usage.path,
            roleRef: usage.roleRef,
            reason: 'missing_role_card',
          })
        );
        continue;
      }
      if (card.id !== usage.roleRef) {
        errors.push(
          Object.freeze({
            path: usage.path,
            roleRef: usage.roleRef,
            actualId: card.id ?? null,
            reason: 'role_card_id_mismatch',
          })
        );
        continue;
      }
      if (card.kind !== 'role') {
        errors.push(
          Object.freeze({
            path: usage.path,
            roleRef: usage.roleRef,
            actualKind: card.kind ?? null,
            reason: 'invalid_role_card_kind',
          })
        );
      }
    }

    return Object.freeze({
      ok: errors.length === 0,
      checkedRefs: roleRefUsages.length,
      uniqueRoleRefs: Object.freeze([...uniqueRefs].sort(compareStrings)),
      errors: Object.freeze(errors),
    });
  }

  function auditSources(actualBySource) {
    const errors = [];
    if (!isPlainSafeObject(actualBySource)) {
      return Object.freeze({
        ok: false,
        totalUnmapped: 0,
        totalStale: 0,
        unmappedIds: Object.freeze([]),
        staleIds: Object.freeze([]),
        bySource: Object.freeze({}),
        errors: Object.freeze([
          Object.freeze({ path: 'actualBySource', reason: 'invalid_source_snapshot' }),
        ]),
      });
    }

    for (const key of Object.keys(actualBySource)) {
      if (!SOURCE_SET.has(key)) {
        errors.push(
          Object.freeze({ path: `actualBySource.${key}`, reason: 'unknown_source' })
        );
      }
    }

    const bySource = {};
    const unmappedIds = [];
    const staleIds = [];

    for (const source of SOURCES) {
      if (!Object.hasOwn(actualBySource, source)) {
        errors.push(
          Object.freeze({ path: `actualBySource.${source}`, reason: 'missing_source' })
        );
        continue;
      }
      const rawIds = actualBySource[source];
      if (!Array.isArray(rawIds)) {
        errors.push(
          Object.freeze({ path: `actualBySource.${source}`, reason: 'source_ids_not_array' })
        );
        continue;
      }
      const actualSet = new Set();
      for (let i = 0; i < rawIds.length; i += 1) {
        const id = rawIds[i];
        if (!isExactString(id)) {
          errors.push(
            Object.freeze({
              path: `actualBySource.${source}[${i}]`,
              id: typeof id === 'string' ? id : null,
              reason: 'invalid_source_id',
            })
          );
          continue;
        }
        if (actualSet.has(id)) {
          errors.push(
            Object.freeze({
              path: `actualBySource.${source}[${i}]`,
              id,
              reason: 'duplicate_source_id',
            })
          );
          continue;
        }
        actualSet.add(id);
      }

      const catalogTable = frozenEntries[source];
      const catalogKeys = Object.keys(catalogTable);
      const unmapped = [];
      const ambiguous = [];
      const pendingReview = [];
      let mappedCount = 0;

      for (const id of [...actualSet].sort(compareStrings)) {
        const res = resolve({ source, id });
        if (!res.ok) {
          unmapped.push(id);
          unmappedIds.push(Object.freeze({ source, id, reason: res.reason }));
          continue;
        }
        mappedCount += 1;
        if (res.ambiguous) ambiguous.push(id);
        if (res.kind === 'pending_review') pendingReview.push(id);
      }

      const stale = catalogKeys.filter((id) => !actualSet.has(id)).sort(compareStrings);
      for (const id of stale) {
        staleIds.push(Object.freeze({ source, id }));
      }

      bySource[source] = Object.freeze({
        actualCount: actualSet.size,
        catalogCount: catalogKeys.length,
        mappedCount,
        unmapped: Object.freeze(unmapped),
        stale: Object.freeze(stale),
        ambiguous: Object.freeze(ambiguous),
        pendingReview: Object.freeze(pendingReview),
      });
    }

    return Object.freeze({
      ok: errors.length === 0 && unmappedIds.length === 0 && staleIds.length === 0,
      totalUnmapped: unmappedIds.length,
      totalStale: staleIds.length,
      unmappedIds: Object.freeze(unmappedIds),
      staleIds: Object.freeze(staleIds),
      bySource: Object.freeze(bySource),
      errors: Object.freeze(errors),
    });
  }

  return Object.freeze({
    version: 1,
    sources: SOURCES,
    kinds: VALID_KINDS,
    activatableIds: Object.freeze(activatableIds),
    liveProgressIds: Object.freeze(liveProgressIds),
    professions: frozenProfessions,
    sourceMeta: frozenSourceMeta,
    entries: frozenEntries,
    productionOperations: frozenOps,
    productionStations: frozenStations,
    resolve,
    getProfession,
    isActivatable,
    listProfessions,
    listEntries,
    validateRegistry,
    auditSources,
  });
}

export const professionCatalog = compileProfessionCatalog();
