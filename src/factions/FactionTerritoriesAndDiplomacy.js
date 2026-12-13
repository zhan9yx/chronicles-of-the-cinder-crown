/**
 * src/factions/FactionTerritoriesAndDiplomacy.js
 * 《烬冠之门》(Chronicles of the Cinder Crown)
 * 10-Faction Territory Control, 14-Squad 3D Road Caravan Simulation & Diplomatic Ripple Matrix
 *
 * Strict Rules Compliance:
 * - ZERO Unicode emojis anywhere. Exclusively uses vector icon keys:
 *   'icon_crown', 'icon_shield', 'icon_sword', 'icon_scroll', 'icon_eye',
 *   'icon_anvil', 'icon_heal', 'icon_fireball', 'icon_misty', 'icon_pack'.
 * - Built via FactionTerritoryBase and registered into GLOBAL_CONTENT_REGISTRY.
 */

import {
  FactionTerritoryBase,
  GLOBAL_CONTENT_REGISTRY
} from '../registry/PolymorphicBaseClasses.js';

/* ============================================================================
 * 0. VECTOR ICON KEYS, RANK TIER THRESHOLDS & 18-SETTLEMENT SPATIAL ATLAS
 * ========================================================================== */

export const FACTION_ICON_KEYS = Object.freeze({
  CROWN: 'icon_crown',
  SHIELD: 'icon_shield',
  SWORD: 'icon_sword',
  SCROLL: 'icon_scroll',
  EYE: 'icon_eye',
  ANVIL: 'icon_anvil',
  HEAL: 'icon_heal',
  FIREBALL: 'icon_fireball',
  MISTY: 'icon_misty',
  PACK: 'icon_pack'
});

export const DIPLOMATIC_SPILLOVER_RATES = Object.freeze({
  ALLY_BONUS_RATIO: 0.25,
  RIVAL_PENALTY_RATIO: -0.35,
  MIN_STANDING: -100,
  MAX_STANDING: 100
});

export const FACTION_RANK_TIERS = Object.freeze([
  {
    tier: 1,
    threshold: 20,
    code: 'ally_discount_and_pass',
    titleZh: '盟友折扣与通行令',
    summaryZh: '商队与驻地交易享八五折优惠，获授阵营通行令免检通过关卡哨卡。'
  },
  {
    tier: 2,
    threshold: 45,
    code: 'signature_relic_and_patrol_aid',
    titleZh: '专属圣物/法术与巡逻队支援',
    summaryZh: '解锁阵营秘传圣物或奥术卷轴，野外遭遇战可呼唤附近道路巡逻队协同作战。'
  },
  {
    tier: 3,
    threshold: 70,
    code: 'endgame_sanctum_siege_oath',
    titleZh: '终局圣堂攻城盟军誓约',
    summaryZh: '缔结生死盟约，终局进攻裂冠深渊圣堂时派遣精锐攻城先锋破除圣堂外环防线。'
  }
]);

/**
 * Canonical 18-Settlement & Stronghold Coordinate Atlas across the 1024m x 1024m Sword-Coast Map.
 * Dynamically resolves live coordinates if architectural complexes are registered in GLOBAL_CONTENT_REGISTRY.
 */
export const SWORD_COAST_SETTLEMENT_ATLAS = Object.freeze({
  anchor_mill_gorge: {
    id: 'anchor_mill_gorge',
    nameZh: '碎石水车峡谷驿',
    nameEn: 'Stone-Mill Waterfall Gorge',
    x: 0,
    y: 6.0,
    z: 0,
    radius: 58,
    defaultOwnerId: 'wayfarer_guild',
    contestedBy: []
  },
  anchor_high_town: {
    id: 'anchor_high_town',
    nameZh: '鸦冠设防边城',
    nameEn: 'Crowncrag Walled Town',
    x: 168,
    y: 7.0,
    z: -96,
    radius: 64,
    defaultOwnerId: 'wayfarer_guild',
    contestedBy: ['wayfarer_guild', 'silver_dawn_inquisition']
  },
  anchor_sunken_abbey: {
    id: 'anchor_sunken_abbey',
    nameZh: '沉钟修道院遗迹',
    nameEn: 'Sunken Bell Abbey',
    x: -152,
    y: 5.5,
    z: 128,
    radius: 56,
    defaultOwnerId: 'sunken_bell_abbey',
    contestedBy: []
  },
  anchor_goblin_watch: {
    id: 'anchor_goblin_watch',
    nameZh: '断桥地精哨卡',
    nameEn: 'Broken-Span Outpost',
    x: -116,
    y: 6.0,
    z: -92,
    radius: 48,
    defaultOwnerId: 'border_wardens',
    contestedBy: ['border_wardens', 'copperanvil_dwarves']
  },
  anchor_faction_keep: {
    id: 'anchor_faction_keep',
    nameZh: '白银守望军塞',
    nameEn: 'Silverwatch Keep',
    x: 152,
    y: 8.0,
    z: 144,
    radius: 56,
    defaultOwnerId: 'silver_dawn_inquisition',
    contestedBy: []
  },
  anchor_abyss_cathedral: {
    id: 'anchor_abyss_cathedral',
    nameZh: '裂冠深渊圣堂外环',
    nameEn: 'Cinder-Crown Abyssal Sanctum',
    x: -24,
    y: 11.5,
    z: -316,
    radius: 60,
    defaultOwnerId: 'cinder_crown_cabal',
    contestedBy: ['cinder_crown_cabal', 'silver_dawn_inquisition', 'border_wardens']
  },
  settlement_emerald_grove: {
    id: 'settlement_emerald_grove',
    nameZh: '翠环古橡圣林',
    nameEn: 'Emerald Circle Sacred Grove',
    x: -268,
    y: 6.5,
    z: 36,
    radius: 62,
    defaultOwnerId: 'emerald_circle_druids',
    contestedBy: []
  },
  settlement_copperanvil_hold: {
    id: 'settlement_copperanvil_hold',
    nameZh: '铜砧矮人山堡',
    nameEn: 'Copperanvil Dwarf Hold',
    x: -284,
    y: 9.5,
    z: -188,
    radius: 64,
    defaultOwnerId: 'copperanvil_dwarves',
    contestedBy: []
  },
  settlement_greyhaven_port: {
    id: 'settlement_greyhaven_port',
    nameZh: '灰港暗河渡口',
    nameEn: 'Greyhaven River Port',
    x: -64,
    y: 3.5,
    z: 268,
    radius: 58,
    defaultOwnerId: 'blackwake_syndicate',
    contestedBy: ['blackwake_syndicate', 'wayfarer_guild', 'silver_dawn_inquisition']
  },
  settlement_starfall_observatory: {
    id: 'settlement_starfall_observatory',
    nameZh: '星陨断崖观星台',
    nameEn: 'Starfall Cliff Observatory',
    x: 276,
    y: 12.0,
    z: -244,
    radius: 58,
    defaultOwnerId: 'starfall_arcanists',
    contestedBy: []
  },
  settlement_myconid_grotto: {
    id: 'settlement_myconid_grotto',
    nameZh: '幽暗天坑蕈人窟',
    nameEn: 'Myconid Resonance Sinkhole',
    x: -188,
    y: 3.0,
    z: -276,
    radius: 56,
    defaultOwnerId: 'myconid_spore_choir',
    contestedBy: []
  },
  settlement_frostpine_outpost: {
    id: 'settlement_frostpine_outpost',
    nameZh: '霜松北峡烽火台',
    nameEn: 'Frostpine Crag Watchpost',
    x: 54,
    y: 10.0,
    z: -184,
    radius: 52,
    defaultOwnerId: 'border_wardens',
    contestedBy: ['border_wardens', 'cinder_crown_cabal']
  },
  settlement_cinder_safehouse: {
    id: 'settlement_cinder_safehouse',
    nameZh: '灰指废矿密窖',
    nameEn: 'Ashfinger Mint Safehouse',
    x: 82,
    y: 7.5,
    z: -288,
    radius: 46,
    defaultOwnerId: 'cinder_crown_cabal',
    contestedBy: []
  },
  dungeon_inquisitor_gaol: {
    id: 'dungeon_inquisitor_gaol',
    nameZh: '白银秘审黑牢',
    nameEn: 'Silver Dawn Inquisitor Gaol',
    x: 244,
    y: 7.5,
    z: 196,
    radius: 50,
    defaultOwnerId: 'silver_dawn_inquisition',
    contestedBy: []
  },
  dungeon_blackwake_cove: {
    id: 'dungeon_blackwake_cove',
    nameZh: '黑帆溶洞私港',
    nameEn: 'Blackwake Smuggler Cove',
    x: -176,
    y: 2.8,
    z: 292,
    radius: 52,
    defaultOwnerId: 'blackwake_syndicate',
    contestedBy: []
  },
  dungeon_ironthorn_tollgate: {
    id: 'dungeon_ironthorn_tollgate',
    nameZh: '铁棘峡道税卡',
    nameEn: 'Ironthorn Gorge Tollgate',
    x: 96,
    y: 6.8,
    z: 24,
    radius: 46,
    defaultOwnerId: 'silver_dawn_inquisition',
    contestedBy: ['silver_dawn_inquisition', 'wayfarer_guild', 'border_wardens']
  },
  dungeon_coldiron_delve: {
    id: 'dungeon_coldiron_delve',
    nameZh: '寒铁深渊矿坑',
    nameEn: 'Cold-Iron Deep Delve',
    x: -224,
    y: 8.0,
    z: -112,
    radius: 48,
    defaultOwnerId: 'copperanvil_dwarves',
    contestedBy: ['copperanvil_dwarves', 'myconid_spore_choir', 'cinder_crown_cabal']
  },
  dungeon_quicksilver_sluice: {
    id: 'dungeon_quicksilver_sluice',
    nameZh: '银汞排污暗渠',
    nameEn: 'Quicksilver Runoff Sluice',
    x: -216,
    y: 4.5,
    z: 184,
    radius: 48,
    defaultOwnerId: 'cinder_crown_cabal',
    contestedBy: ['cinder_crown_cabal', 'emerald_circle_druids', 'sunken_bell_abbey']
  }
});

function clamp(val, min, max) {
  return val < min ? min : val > max ? max : val;
}

function roundStanding(val) {
  return Number(clamp(val, DIPLOMATIC_SPILLOVER_RATES.MIN_STANDING, DIPLOMATIC_SPILLOVER_RATES.MAX_STANDING).toFixed(2));
}

function hexToCss(hexInt) {
  return `#${Number(hexInt >>> 0).toString(16).padStart(6, '0')}`;
}

function hexToRgba(hexInt, alpha = 0.24) {
  const r = (hexInt >> 16) & 0xff;
  const g = (hexInt >> 8) & 0xff;
  const b = hexInt & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* ============================================================================
 * 0B. V13 FOUR-POLITY CULTURAL ATTIRE PALETTES & SETTLEMENT SCALE PROFILES
 * ========================================================================== */

export const FOUR_POLITY_CULTURAL_PALETTES = Object.freeze({
  kingdom_morningstar: Object.freeze({
    polityId: 'kingdom_morningstar',
    polityNameZh: '晨星王冠领',
    polityNameEn: 'Crownlands of Morningstar',
    themeZh: '皇家蓝白金',
    linkedFactionIds: Object.freeze(['wayfarer_guild', 'sunken_bell_abbey', 'starfall_arcanists']),
    primaryHex: 0x1d4ed8,
    secondaryHex: 0xf8fafc,
    trimHex: 0xfbbf24,
    capeHex: 0x1e3a8a,
    pantsHex: 0x1e293b,
    bootsHex: 0x3b2314,
    plumeHex: 0xfbbf24,
    glowHex: 0x38bdf8,
    guardPlateHex: 0xf1f5f9,
    guardTabardHex: 0x1d4ed8,
    guardTrimHex: 0xfbbf24,
    civilianPrimarySwatches: Object.freeze([0x1d4ed8, 0x2563eb, 0xf1f5f9, 0x1e40af]),
    civilianSecondarySwatches: Object.freeze([0xf8fafc, 0xe2e8f0, 0xfef3c7]),
    noblePrimarySwatches: Object.freeze([0x1e3a8a, 0x1d4ed8, 0xf8fafc]),
    magePrimarySwatches: Object.freeze([0x1e40af, 0x1d4ed8, 0x312e81]),
    caravanCanopyHex: 0x1d4ed8,
    caravanTrimHex: 0xfbbf24
  }),
  commonwealth_copperanvil: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    polityNameZh: '铜砧矮人山岳联邦',
    polityNameEn: 'Copperanvil Dwarf Commonwealth',
    themeZh: '赤铜深铁',
    linkedFactionIds: Object.freeze(['copperanvil_dwarves', 'border_wardens']),
    primaryHex: 0xb86b35,
    secondaryHex: 0x334155,
    trimHex: 0xd97706,
    capeHex: 0x7c2d12,
    pantsHex: 0x1e293b,
    bootsHex: 0x1c1917,
    plumeHex: 0xd97706,
    glowHex: 0xf59e0b,
    guardPlateHex: 0x334155,
    guardTabardHex: 0xb86b35,
    guardTrimHex: 0xd97706,
    civilianPrimarySwatches: Object.freeze([0xb86b35, 0x9a3412, 0x334155, 0x78350f]),
    civilianSecondarySwatches: Object.freeze([0x475569, 0x334155, 0xd6cbb2]),
    noblePrimarySwatches: Object.freeze([0x9a3412, 0xb86b35, 0x1e293b]),
    magePrimarySwatches: Object.freeze([0x7c2d12, 0x334155, 0x92400e]),
    caravanCanopyHex: 0xb86b35,
    caravanTrimHex: 0x334155
  }),
  concord_emerald_bough: Object.freeze({
    polityId: 'concord_emerald_bough',
    polityNameZh: '翠环精灵林间古盟',
    polityNameEn: 'Emerald-Bough Elven Concord',
    themeZh: '翠绿银白',
    linkedFactionIds: Object.freeze(['emerald_circle_druids', 'myconid_spore_choir']),
    primaryHex: 0x15803d,
    secondaryHex: 0xe2e8f0,
    trimHex: 0xa7f3d0,
    capeHex: 0x166534,
    pantsHex: 0x1e293b,
    bootsHex: 0x365314,
    plumeHex: 0xe2e8f0,
    glowHex: 0x34d399,
    guardPlateHex: 0xf1f5f9,
    guardTabardHex: 0x15803d,
    guardTrimHex: 0xa7f3d0,
    civilianPrimarySwatches: Object.freeze([0x15803d, 0x059669, 0xe2e8f0, 0x166534]),
    civilianSecondarySwatches: Object.freeze([0xf1f5f9, 0xe2e8f0, 0xd1fae5]),
    noblePrimarySwatches: Object.freeze([0x065f46, 0x15803d, 0xf1f5f9]),
    magePrimarySwatches: Object.freeze([0x047857, 0x15803d, 0x0f766e]),
    caravanCanopyHex: 0x15803d,
    caravanTrimHex: 0xe2e8f0
  }),
  marches_ironthorn: Object.freeze({
    polityId: 'marches_ironthorn',
    polityNameZh: '铁荆边疆军政领',
    polityNameEn: 'Ironthorn Frontier Marches',
    themeZh: '暗红玄黑',
    linkedFactionIds: Object.freeze(['silver_dawn_inquisition', 'cinder_crown_cabal', 'blackwake_syndicate']),
    primaryHex: 0x991b1b,
    secondaryHex: 0x18181b,
    trimHex: 0x71717a,
    capeHex: 0x27272a,
    pantsHex: 0x09090b,
    bootsHex: 0x18181b,
    plumeHex: 0xb91c1c,
    glowHex: 0xef4444,
    guardPlateHex: 0x18181b,
    guardTabardHex: 0x991b1b,
    guardTrimHex: 0xa1a1aa,
    civilianPrimarySwatches: Object.freeze([0x991b1b, 0x18181b, 0x7f1d1d, 0x27272a]),
    civilianSecondarySwatches: Object.freeze([0x27272a, 0x3f3f46, 0x7f1d1d]),
    noblePrimarySwatches: Object.freeze([0x7f1d1d, 0x18181b, 0x991b1b]),
    magePrimarySwatches: Object.freeze([0x450a0a, 0x18181b, 0x7f1d1d]),
    caravanCanopyHex: 0x7f1d1d,
    caravanTrimHex: 0x18181b
  })
});

export const CANONICAL_SETTLEMENT_POLITY_SCALE_MAP = Object.freeze({
  anchor_mill_gorge: Object.freeze({ polityId: 'kingdom_morningstar', settlementScale: 'village', settlementType: 'village' }),
  anchor_high_town: Object.freeze({ polityId: 'kingdom_morningstar', settlementScale: 'grand_city', settlementType: 'grand_city' }),
  anchor_sunken_abbey: Object.freeze({ polityId: 'kingdom_morningstar', settlementScale: 'village', settlementType: 'village' }),
  anchor_goblin_watch: Object.freeze({ polityId: 'commonwealth_copperanvil', settlementScale: 'village', settlementType: 'outpost_camp' }),
  anchor_faction_keep: Object.freeze({ polityId: 'marches_ironthorn', settlementScale: 'grand_city', settlementType: 'border_citadel' }),
  anchor_abyss_cathedral: Object.freeze({ polityId: 'marches_ironthorn', settlementScale: 'grand_city', settlementType: 'border_citadel' }),
  settlement_emerald_grove: Object.freeze({ polityId: 'concord_emerald_bough', settlementScale: 'village', settlementType: 'village' }),
  settlement_copperanvil_hold: Object.freeze({ polityId: 'commonwealth_copperanvil', settlementScale: 'grand_city', settlementType: 'grand_city' }),
  settlement_greyhaven_port: Object.freeze({ polityId: 'marches_ironthorn', settlementScale: 'market_town', settlementType: 'market_town' }),
  settlement_starfall_observatory: Object.freeze({ polityId: 'kingdom_morningstar', settlementScale: 'market_town', settlementType: 'market_town' }),
  settlement_myconid_grotto: Object.freeze({ polityId: 'concord_emerald_bough', settlementScale: 'village', settlementType: 'village' }),
  settlement_frostpine_outpost: Object.freeze({ polityId: 'marches_ironthorn', settlementScale: 'market_town', settlementType: 'military_barracks' }),
  settlement_cinder_safehouse: Object.freeze({ polityId: 'marches_ironthorn', settlementScale: 'village', settlementType: 'outpost_camp' }),
  dungeon_inquisitor_gaol: Object.freeze({ polityId: 'marches_ironthorn', settlementScale: 'market_town', settlementType: 'military_barracks' }),
  dungeon_blackwake_cove: Object.freeze({ polityId: 'marches_ironthorn', settlementScale: 'village', settlementType: 'outpost_camp' }),
  dungeon_ironthorn_tollgate: Object.freeze({ polityId: 'marches_ironthorn', settlementScale: 'market_town', settlementType: 'market_town' }),
  dungeon_coldiron_delve: Object.freeze({ polityId: 'commonwealth_copperanvil', settlementScale: 'village', settlementType: 'village' }),
  dungeon_quicksilver_sluice: Object.freeze({ polityId: 'concord_emerald_bough', settlementScale: 'village', settlementType: 'village' })
});

const FACTION_TO_POLITY_ID = Object.freeze({
  wayfarer_guild: 'kingdom_morningstar',
  sunken_bell_abbey: 'kingdom_morningstar',
  starfall_arcanists: 'kingdom_morningstar',
  copperanvil_dwarves: 'commonwealth_copperanvil',
  border_wardens: 'commonwealth_copperanvil',
  emerald_circle_druids: 'concord_emerald_bough',
  myconid_spore_choir: 'concord_emerald_bough',
  silver_dawn_inquisition: 'marches_ironthorn',
  cinder_crown_cabal: 'marches_ironthorn',
  blackwake_syndicate: 'marches_ironthorn',
  goblin_raiders: 'marches_ironthorn'
});

export function normalizeSettlementScaleTier(rawTypeOrScale = '') {
  const s = String(rawTypeOrScale || '').trim().toLowerCase();
  if (s === 'grand_city' || s === 'border_citadel' || s === 'capital' || s === 'royal_capital' || s === 'metropolis') {
    return 'grand_city';
  }
  if (s === 'market_town' || s === 'military_barracks' || s === 'town' || s === 'trade_town') {
    return 'market_town';
  }
  return 'village';
}

export function resolvePolityCulturalPalette(polityOrFactionOrSettlementId = 'kingdom_morningstar') {
  const key = String(polityOrFactionOrSettlementId || '').trim().toLowerCase();
  if (FOUR_POLITY_CULTURAL_PALETTES[key]) {
    return FOUR_POLITY_CULTURAL_PALETTES[key];
  }
  if (FACTION_TO_POLITY_ID[key]) {
    return FOUR_POLITY_CULTURAL_PALETTES[FACTION_TO_POLITY_ID[key]];
  }
  if (CANONICAL_SETTLEMENT_POLITY_SCALE_MAP[key]) {
    return FOUR_POLITY_CULTURAL_PALETTES[CANONICAL_SETTLEMENT_POLITY_SCALE_MAP[key].polityId];
  }
  const procSpec = GLOBAL_CONTENT_REGISTRY.proceduralSettlements?.get?.(polityOrFactionOrSettlementId);
  if (procSpec && FOUR_POLITY_CULTURAL_PALETTES[procSpec.polityId]) {
    return FOUR_POLITY_CULTURAL_PALETTES[procSpec.polityId];
  }
  if (key.includes('copperanvil') || key.includes('dwarf')) {
    return FOUR_POLITY_CULTURAL_PALETTES.commonwealth_copperanvil;
  }
  if (key.includes('emerald') || key.includes('druid') || key.includes('elf')) {
    return FOUR_POLITY_CULTURAL_PALETTES.concord_emerald_bough;
  }
  if (key.includes('ironthorn') || key.includes('obsidian') || key.includes('inquisit') || key.includes('cinder')) {
    return FOUR_POLITY_CULTURAL_PALETTES.marches_ironthorn;
  }
  return FOUR_POLITY_CULTURAL_PALETTES.kingdom_morningstar;
}

export function resolveSettlementPolityAndScale(settlementIdOrSpec = null, fallbackContext = {}) {
  if (settlementIdOrSpec && typeof settlementIdOrSpec === 'object') {
    const spec = settlementIdOrSpec;
    const palette = resolvePolityCulturalPalette(spec.polityId || spec.factionId || spec.id);
    const settlementType = String(spec.settlementType || spec.category || 'village');
    const settlementScale = normalizeSettlementScaleTier(spec.settlementScale || settlementType);
    return {
      settlementId: spec.id || 'procedural_settlement',
      polityId: palette.polityId,
      polityNameZh: palette.polityNameZh,
      culturalThemeZh: palette.themeZh,
      palette,
      settlementType,
      settlementScale,
      proceduralSpec: spec.layout ? spec : (GLOBAL_CONTENT_REGISTRY.proceduralSettlements?.get?.(spec.id) || null)
    };
  }

  const sid = String(settlementIdOrSpec || fallbackContext.settlementId || '').trim();
  const procSpec = sid ? GLOBAL_CONTENT_REGISTRY.proceduralSettlements?.get?.(sid) : null;
  if (procSpec) {
    const palette = resolvePolityCulturalPalette(procSpec.polityId);
    return {
      settlementId: procSpec.id,
      polityId: palette.polityId,
      polityNameZh: palette.polityNameZh,
      culturalThemeZh: palette.themeZh,
      palette,
      settlementType: procSpec.settlementType,
      settlementScale: normalizeSettlementScaleTier(procSpec.settlementType),
      proceduralSpec: procSpec
    };
  }

  const canon = CANONICAL_SETTLEMENT_POLITY_SCALE_MAP[sid];
  if (canon) {
    const palette = resolvePolityCulturalPalette(fallbackContext.polityId || canon.polityId);
    const scale = fallbackContext.settlementScale
      ? normalizeSettlementScaleTier(fallbackContext.settlementScale)
      : canon.settlementScale;
    return {
      settlementId: sid,
      polityId: palette.polityId,
      polityNameZh: palette.polityNameZh,
      culturalThemeZh: palette.themeZh,
      palette,
      settlementType: fallbackContext.settlementType || canon.settlementType,
      settlementScale: scale,
      proceduralSpec: null
    };
  }

  // Fallback by explicit polityId, factionId, settlementId substring, or world quadrant
  let inferredPolityKey = fallbackContext.polityId || fallbackContext.factionId || sid;
  if (!inferredPolityKey && Number.isFinite(Number(fallbackContext.x)) && Number.isFinite(Number(fallbackContext.z))) {
    const wx = Number(fallbackContext.x);
    const wz = Number(fallbackContext.z);
    if (wx < -80 && wz < 0) inferredPolityKey = 'commonwealth_copperanvil';
    else if (wx < -80 && wz >= 0) inferredPolityKey = 'concord_emerald_bough';
    else if (wz < -140 || (wx > 80 && wz > 90)) inferredPolityKey = 'marches_ironthorn';
    else inferredPolityKey = 'kingdom_morningstar';
  }
  const palette = resolvePolityCulturalPalette(inferredPolityKey);
  let inferredType = fallbackContext.settlementType || fallbackContext.settlementScale || '';
  if (!inferredType && sid) {
    if (sid.includes('grand_city') || sid.includes('border_citadel') || sid.includes('capital')) inferredType = 'grand_city';
    else if (sid.includes('market_town') || sid.includes('military_barracks') || sid.includes('town')) inferredType = 'market_town';
    else inferredType = 'village';
  }
  return {
    settlementId: sid || 'anchor_mill_gorge',
    polityId: palette.polityId,
    polityNameZh: palette.polityNameZh,
    culturalThemeZh: palette.themeZh,
    palette,
    settlementType: inferredType || 'village',
    settlementScale: normalizeSettlementScaleTier(inferredType || 'village'),
    proceduralSpec: null
  };
}

export function resolveSettlementWorldPos(settlementId) {
  const procSpec = GLOBAL_CONTENT_REGISTRY.proceduralSettlements?.get?.(settlementId);
  if (procSpec && procSpec.worldPos) {
    return {
      x: Number(procSpec.worldPos.x ?? 0),
      y: Number(procSpec.worldPos.y ?? 6.0),
      z: Number(procSpec.worldPos.z ?? 0),
      radius: Number(procSpec.footprintRadius ?? 50),
      nameZh: procSpec.name || settlementId,
      polityId: procSpec.polityId,
      settlementType: procSpec.settlementType,
      settlementScale: normalizeSettlementScaleTier(procSpec.settlementType)
    };
  }
  const regComplex = GLOBAL_CONTENT_REGISTRY.architecturalComplexes.get(settlementId);
  if (regComplex && regComplex.worldPos) {
    return {
      x: Number(regComplex.worldPos.x ?? 0),
      y: Number(regComplex.worldPos.y ?? 6.0),
      z: Number(regComplex.worldPos.z ?? 0),
      radius: Number(regComplex.footprintRadius ?? 50),
      nameZh: regComplex.name || SWORD_COAST_SETTLEMENT_ATLAS[settlementId]?.nameZh || settlementId
    };
  }
  const entry = SWORD_COAST_SETTLEMENT_ATLAS[settlementId];
  if (entry) {
    return {
      x: entry.x,
      y: entry.y,
      z: entry.z,
      radius: entry.radius,
      nameZh: entry.nameZh
    };
  }
  return { x: 0, y: 6.0, z: 0, radius: 48, nameZh: settlementId };
}

/* ============================================================================
 * 1. SWORD_COAST_FACTIONS (10 Interlocking FactionTerritoryBase Definitions)
 * ========================================================================== */

export class SwordCoastFaction extends FactionTerritoryBase {
  constructor(config = {}) {
    super(config);
    this.leaderName = String(config.leaderName || '');
    this.leaderTitle = String(config.leaderTitle || '');
    this.tradeSpecialty = String(config.tradeSpecialty || '');
    this.safeConductPassId = String(config.safeConductPassId || `pass_${this.id}`);
    this.contestedSettlementIds = Array.isArray(config.contestedSettlementIds)
      ? [...config.contestedSettlementIds]
      : [];
  }

  getUnlockedRewardsForStanding(standing = this.initialStanding) {
    return this.rankRewards.filter((rw) => standing >= rw.threshold);
  }
}

const RAW_FACTION_CONFIGS = [
  // 1. 灰铁行商同盟 (Wayfarer Guild)
  {
    id: 'wayfarer_guild',
    name: '灰铁行商同盟',
    nameEn: 'Grey-Iron Wayfarer Guild',
    icon: FACTION_ICON_KEYS.PACK,
    bannerColorHex: 0xc89b3c,
    capitalSettlementId: 'anchor_mill_gorge',
    controlledSettlementIds: ['anchor_mill_gorge', 'anchor_high_town'],
    contestedSettlementIds: ['dungeon_ironthorn_tollgate', 'settlement_greyhaven_port'],
    territoryCenters: [
      { x: 0, z: 0, radius: 105, settlementId: 'anchor_mill_gorge' },
      { x: 168, z: -96, radius: 95, settlementId: 'anchor_high_town' },
      { x: 76, z: -34, radius: 74, settlementId: 'anchor_mill_gorge' }
    ],
    initialStanding: 15,
    leaderName: '霍尔顿·铁秤',
    leaderTitle: '碎石峡谷驻守总账房',
    tradeSpecialty: '冷铁锭、重弩火油、行军口粮与边城货运契约',
    safeConductPassId: 'itm_pass_wayfarer_charter',
    tags: ['mercantile', 'logistics', 'roads', 'sword_coast_council'],
    allies: ['copperanvil_dwarves', 'border_wardens'],
    rivals: ['blackwake_syndicate', 'cinder_crown_cabal'],
    lore: '执掌剑湾内陆干道货运契约与骡马驿站的商贾同盟，以铁秤与复式账本维系碎石峡谷至鸦冠边城的命脉。',
    philosophy: '商路与账本高于王旗。谁敢用掺铅假银掏空同盟货栈、截断冷铁货运，谁就是行商同盟不死不休的死敌。',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_wayfarer_tier1',
        name: '铁秤商路特许状',
        icon: FACTION_ICON_KEYS.PACK,
        discountPct: 15,
        effect: '全境行商货栈与巡路马车交易享 85 折优惠，获发《灰铁免税路引》通行各商路驿卡。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_wayfarer_tier2',
        name: '金库密匙与重弩押运支援',
        icon: FACTION_ICON_KEYS.SHIELD,
        relicId: 'itm_ironscale_ledger_seal',
        patrolSupport: true,
        effect: '获授圣物《铁秤商督金印》（察觉与游说检定 +2），道路交战时灰铁重弩护卫队将主动驰援。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_wayfarer_tier3',
        name: '百车火油重弩攻城誓约',
        icon: FACTION_ICON_KEYS.FIREBALL,
        siegeUnit: '灰铁重甲弩炮营',
        effect: '终局围攻裂冠深渊圣堂时，同盟调集十二架攻城重弩与炼金火油车轰塌圣堂外环黑曜石门。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_wayfarer_highroad',
        label: '碎石驿—铁棘税卡—鸦冠边城干道',
        archetype: 'merchant_heavy_caravan',
        unitCount: 5,
        waypoints: [
          { x: -11.6, z: 12.6 },
          { x: 38, z: 14 },
          { x: 96, z: 24 },
          { x: 132, z: -38 },
          { x: 168, z: -60 }
        ]
      },
      {
        id: 'route_wayfarer_south_salt',
        label: '灰港渡口—南道驿路—碎石峡谷',
        archetype: 'mule_freight_train',
        unitCount: 4,
        waypoints: [
          { x: -60, z: 242 },
          { x: -46, z: 168 },
          { x: -32, z: 96 },
          { x: -24.5, z: 26.2 },
          { x: -11.6, z: 24.8 }
        ]
      }
    ]
  },

  // 2. 沉钟修道院守夜派 (Sunken Bell Abbey)
  {
    id: 'sunken_bell_abbey',
    name: '沉钟修道院守夜派',
    nameEn: 'Vigils of the Sunken Bell Abbey',
    icon: FACTION_ICON_KEYS.SCROLL,
    bannerColorHex: 0x5b8fb9,
    capitalSettlementId: 'anchor_sunken_abbey',
    controlledSettlementIds: ['anchor_sunken_abbey'],
    contestedSettlementIds: ['dungeon_quicksilver_sluice'],
    territoryCenters: [
      { x: -152, z: 128, radius: 102, settlementId: 'anchor_sunken_abbey' },
      { x: -102, z: 82, radius: 68, settlementId: 'anchor_sunken_abbey' }
    ],
    initialStanding: 12,
    leaderName: '苦艾修女玛格达',
    leaderTitle: '沉钟藏经阁执事修女',
    tradeSpecialty: '古封印编年抄本、驱邪祷文卷轴与苦艾净汞药剂',
    safeConductPassId: 'itm_pass_sunken_bell_rosary',
    tags: ['sacred', 'chronicles', 'seal_keepers', 'anti_abyss'],
    allies: ['emerald_circle_druids', 'starfall_arcanists'],
    rivals: ['silver_dawn_inquisition', 'cinder_crown_cabal'],
    lore: '驻守在半淹河湾哥特残垣中的守夜苦修僧侣，世代誊写并守护六百年前镇压裂冠深渊的古钟封印编年史。',
    philosophy: '钟声沉入河湾，誓言未曾生锈。绝不容许深渊秘铸司篡改圣印，亦不向审判庭的焚书令低头。',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_abbey_tier1',
        name: '守夜人青铜念珠与抄本优待',
        icon: FACTION_ICON_KEYS.SCROLL,
        discountPct: 15,
        effect: '修道院圣物与卷轴补给享 85 折，持《沉钟青铜念珠》可自由出入藏经地宫与沼泽警戒线。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_abbey_tier2',
        name: '第七响净火圣印与提灯巡卫',
        icon: FACTION_ICON_KEYS.HEAL,
        spellId: 'spell_sunken_bell_sanctuary',
        patrolSupport: true,
        effect: '习得秘传祷文《沉钟净除圣印》（解除深渊魅惑并赋予黯蚀抗性），守夜提灯苦修队将在沼道助战。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_abbey_tier3',
        name: '古钟共鸣破障圣咏团',
        icon: FACTION_ICON_KEYS.SCROLL,
        siegeUnit: '沉钟守夜圣咏唱诗班',
        effect: '终局决战敲响复原的镇渊古钟，全程压制维萨里奥与深渊司祭的专注豁免并净化银汞毒雾。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_abbey_vigil_walk',
        label: '沉钟修道院—银汞暗渠—碎石西桥巡礼线',
        archetype: 'lantern_vigil_monks',
        unitCount: 3,
        waypoints: [
          { x: -144, z: 118 },
          { x: -188, z: 158 },
          { x: -120, z: 96 },
          { x: -48, z: 42 }
        ]
      }
    ]
  },

  // 3. 霜松断崖巡林卫 (Border Wardens)
  {
    id: 'border_wardens',
    name: '霜松断崖巡林卫',
    nameEn: 'Frostpine Crag Border Wardens',
    icon: FACTION_ICON_KEYS.SWORD,
    bannerColorHex: 0x4f7942,
    capitalSettlementId: 'anchor_mill_gorge',
    controlledSettlementIds: ['settlement_frostpine_outpost', 'anchor_goblin_watch'],
    contestedSettlementIds: ['anchor_goblin_watch', 'dungeon_ironthorn_tollgate', 'settlement_frostpine_outpost'],
    territoryCenters: [
      { x: 54, z: -184, radius: 98, settlementId: 'settlement_frostpine_outpost' },
      { x: -116, z: -92, radius: 78, settlementId: 'anchor_goblin_watch' },
      { x: -24, z: -48, radius: 68, settlementId: 'anchor_mill_gorge' }
    ],
    initialStanding: 14,
    leaderName: '独眼队长伊格纳茨',
    leaderTitle: '北峡断崖巡林统领',
    tradeSpecialty: '冷锻破甲箭匣、山地索道钩爪与北峡地形密图',
    safeConductPassId: 'itm_pass_frostpine_wolf_token',
    tags: ['rangers', 'northern_crags', 'pass_wardens', 'martial'],
    allies: ['wayfarer_guild', 'copperanvil_dwarves', 'emerald_circle_druids'],
    rivals: ['silver_dawn_inquisition', 'blackwake_syndicate'],
    lore: '扼守碎石峡谷北侧群峰与霜松隘口的精锐山地游侠，曾遭伪造军令暗算，如今誓要肃清所有渗透北峡的阴谋者。',
    philosophy: '风雪会掩埋脚印，但巡林卫记得每一支射向袍泽背后的冷箭。北境山口只向守信之人敞开。',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_wardens_tier1',
        name: '苍狼铜牌与山道补给折扣',
        icon: FACTION_ICON_KEYS.SWORD,
        discountPct: 15,
        effect: '巡林卫箭矢与山地装备享 85 折，持《霜松苍狼铜牌》可使用北峡悬崖捷径索道。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_wardens_tier2',
        name: '霜松裂风长弓与雪枭狙击援护',
        icon: FACTION_ICON_KEYS.EYE,
        relicId: 'itm_frostpine_windsplitter_bow',
        patrolSupport: true,
        effect: '获授专属武器《霜松裂风复合弓》（远程命中与先攻 +2），山地斥候小队将在野外伏击战中提供高地齐射。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_wardens_tier3',
        name: '断崖飞索奇袭神射营',
        icon: FACTION_ICON_KEYS.SWORD,
        siegeUnit: '霜松高地狙击游侠团',
        effect: '终局攻城时于裂冠深渊断崖架设钢索滑降阵地，开战首轮对圣堂高台施法者倾泻破魔箭雨。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_warden_northern_pass',
        label: '碎石峡谷北崖—断桥哨卡—霜松烽火台巡线',
        archetype: 'crag_ranger_scouts',
        unitCount: 4,
        waypoints: [
          { x: -18, z: -16 },
          { x: -72, z: -56 },
          { x: -102, z: -84 },
          { x: -24, z: -138 },
          { x: 54, z: -184 }
        ]
      }
    ]
  },

  // 4. 裂冠秘铸司离叛派 (Cinder Crown Cabal Defectors)
  {
    id: 'cinder_crown_cabal',
    name: '裂冠秘铸司离叛派',
    nameEn: 'Cinder-Crown Mint Defectors',
    icon: FACTION_ICON_KEYS.CROWN,
    bannerColorHex: 0x9e3b33,
    capitalSettlementId: 'settlement_cinder_safehouse',
    controlledSettlementIds: ['settlement_cinder_safehouse', 'dungeon_quicksilver_sluice'],
    contestedSettlementIds: ['dungeon_quicksilver_sluice', 'anchor_abyss_cathedral', 'settlement_frostpine_outpost'],
    territoryCenters: [
      { x: 82, z: -288, radius: 84, settlementId: 'settlement_cinder_safehouse' },
      { x: -24, z: -278, radius: 66, settlementId: 'anchor_abyss_cathedral' }
    ],
    initialStanding: 0,
    leaderName: '维克多·灰指',
    leaderTitle: '秘铸司离叛副铸币官',
    tradeSpecialty: '逆铭冷铁模具、秘铸银汞溶剂与圣堂内环暗道图纸',
    safeConductPassId: 'itm_pass_inverted_crown_coin',
    tags: ['defectors', 'abyssal_mint', 'sabotage', 'clandestine'],
    allies: ['blackwake_syndicate'],
    rivals: ['silver_dawn_inquisition', 'wayfarer_guild', 'sunken_bell_abbey'],
    lore: '从裂冠深渊地下铸币厂逃出的炼金匠师与监炉官，深知大告解官维萨里奥正以魂铸银币献祭整座剑湾，企图暗中炸毁主熔炉自救。',
    philosophy: '我们铸造了喂养深渊的假银，如今唯有亲手将冷铁楔入维萨里奥的炉心，才能在灰烬降临前赎回残命。',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_cabal_tier1',
        name: '逆铭残币暗语与黑市炼金折价',
        icon: FACTION_ICON_KEYS.CROWN,
        discountPct: 15,
        effect: '密窖禁断炼金溶剂与爆破器材享 85 折，持《逆铭灰指银币》免遭外环离叛暗哨伏击。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_cabal_tier2',
        name: '噬魂冷铁淬毒刃与密使接应',
        icon: FACTION_ICON_KEYS.FIREBALL,
        relicId: 'itm_ashfinger_slag_dagger',
        patrolSupport: true,
        effect: '获授秘器《灰指熄炉短剑》（对构装体与圣堂魔像额外造成 2d6 伤害），灰指密使将在北境荒原提供接应。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_cabal_tier3',
        name: '深渊主铸炉内应爆破行动',
        icon: FACTION_ICON_KEYS.CROWN,
        siegeUnit: '离叛司熔炉爆破工兵组',
        effect: '终局攻入圣堂时从内部引爆银汞输导管道，直接瘫痪裂冠护殿魔像半数护甲与能量核心。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_cabal_ash_couriers',
        label: '灰指废矿密窖—霜松外坡—圣堂焦岩暗径',
        archetype: 'cabal_defector_couriers',
        unitCount: 3,
        waypoints: [
          { x: 82, z: -288 },
          { x: 42, z: -242 },
          { x: -8, z: -264 },
          { x: 28, z: -298 }
        ]
      }
    ]
  },

  // 5. 白银黎明审判庭 (Silver Dawn Inquisition)
  {
    id: 'silver_dawn_inquisition',
    name: '白银黎明审判庭',
    nameEn: 'Silver Dawn Inquisition',
    icon: FACTION_ICON_KEYS.SHIELD,
    bannerColorHex: 0xd4dce6,
    capitalSettlementId: 'anchor_faction_keep',
    controlledSettlementIds: ['anchor_faction_keep', 'dungeon_inquisitor_gaol', 'dungeon_ironthorn_tollgate'],
    contestedSettlementIds: ['dungeon_ironthorn_tollgate', 'anchor_high_town', 'settlement_greyhaven_port'],
    territoryCenters: [
      { x: 152, z: 144, radius: 108, settlementId: 'anchor_faction_keep' },
      { x: 244, z: 196, radius: 88, settlementId: 'dungeon_inquisitor_gaol' },
      { x: 96, z: 24, radius: 72, settlementId: 'dungeon_ironthorn_tollgate' }
    ],
    initialStanding: 8,
    leaderName: '洛伦佐·白焰',
    leaderTitle: '白银黎明高阶审讯官',
    tradeSpecialty: '封魔冷铁镣铐、审判官祝圣重甲与钦定封锁通行令',
    safeConductPassId: 'itm_pass_silver_dawn_writ',
    tags: ['inquisition', 'witch_hunters', 'lawful_zealot', 'relic_lockdown'],
    allies: ['copperanvil_dwarves'],
    rivals: ['starfall_arcanists', 'myconid_spore_choir', 'cinder_crown_cabal', 'blackwake_syndicate'],
    lore: '盘踞白银守望军塞与秘审黑牢的狂热猎巫骑士团，以防范深渊污染为名封锁道路、收缴一切奥术遗物并排斥异类群落。',
    philosophy: '异端源于失控的求知与地底的异种低语。唯有白银锁链与净世烈焰，方能替凡人守住摇摇欲坠的秩序。',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_inquisition_tier1',
        name: '白焰封魔手令与军需官优待',
        icon: FACTION_ICON_KEYS.SHIELD,
        discountPct: 15,
        effect: '军塞军械库购置重甲与圣水享 85 折，持《白银黎明钦差手令》免受铁棘税卡与执律骑兵盘查。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_inquisition_tier2',
        name: '断法白银圣契与执律铁骑驰援',
        icon: FACTION_ICON_KEYS.SWORD,
        relicId: 'itm_inquisitor_spellbreaker_tome',
        patrolSupport: true,
        effect: '获授圣物《断法白银圣契》（对施法者借机攻击具优势并附带光耀伤害），道路交战可召执律巡骑参战。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_inquisition_tier3',
        name: '白银黎明重装圣武士破门团',
        icon: FACTION_ICON_KEYS.SHIELD,
        siegeUnit: '白银黎明惩戒重骑团',
        effect: '终局决战率重甲圣武士方阵正面强攻裂冠圣堂中殿，以反魔法光环压制深渊裂隙召唤阵。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_inquisitor_toll_march',
        label: '白银军塞—铁棘税卡—鸦冠南门执律线',
        archetype: 'inquisitor_justiciar_patrol',
        unitCount: 5,
        waypoints: [
          { x: 152, z: 120 },
          { x: 128, z: 72 },
          { x: 96, z: 24 },
          { x: 144, z: -28 },
          { x: 168, z: -58 }
        ]
      },
      {
        id: 'route_inquisitor_gaol_convoy',
        label: '秘审黑牢—白银守望军塞囚车押运线',
        archetype: 'inquisitor_relic_escort',
        unitCount: 4,
        waypoints: [
          { x: 244, z: 196 },
          { x: 208, z: 174 },
          { x: 176, z: 156 },
          { x: 154, z: 144 }
        ]
      }
    ]
  },

  // 6. 翠环荒野德鲁伊结社 (Emerald Circle Druids)
  {
    id: 'emerald_circle_druids',
    name: '翠环荒野德鲁伊结社',
    nameEn: 'Emerald Circle Druids',
    icon: FACTION_ICON_KEYS.HEAL,
    bannerColorHex: 0x2e9e5b,
    capitalSettlementId: 'settlement_emerald_grove',
    controlledSettlementIds: ['settlement_emerald_grove'],
    contestedSettlementIds: ['dungeon_quicksilver_sluice'],
    territoryCenters: [
      { x: -268, z: 36, radius: 112, settlementId: 'settlement_emerald_grove' },
      { x: -216, z: 142, radius: 76, settlementId: 'dungeon_quicksilver_sluice' }
    ],
    initialStanding: 12,
    leaderName: '瑟兰妮·苔冠',
    leaderTitle: '翠环古橡首席大德鲁伊',
    tradeSpecialty: '祛汞灵草膏、荒野变形图腾与地脉净化种子',
    safeConductPassId: 'itm_pass_emerald_mistletoe',
    tags: ['druids', 'leylines', 'nature_wardens', 'anti_quicksilver'],
    allies: ['sunken_bell_abbey', 'myconid_spore_choir', 'border_wardens'],
    rivals: ['cinder_crown_cabal', 'blackwake_syndicate'],
    lore: '守护西境古橡森林与河源地脉的荒野德鲁伊结社，因深渊铸币厂排出的剧毒银汞废液侵蚀树根而奋起反击。',
    philosophy: '银汞毒死溪流之时，大地便已在流血。凡毒害地脉根须者，必被苏醒的荆棘与雷霆吞没。',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_druids_tier1',
        name: '槲寄生圣枝与草药酿造优待',
        icon: FACTION_ICON_KEYS.HEAL,
        discountPct: 15,
        effect: '古橡圣林草药与解毒灵膏享 85 折，佩《翠环槲寄生圣枝》穿过林间荆棘带不受减速与猛兽袭扰。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_druids_tier2',
        name: '古橡再生法杖与牡鹿游侠驰援',
        icon: FACTION_ICON_KEYS.HEAL,
        relicId: 'itm_emerald_leyline_staff',
        patrolSupport: true,
        effect: '获授《翠环地脉苏生杖》（治疗法术额外恢复 +1d6 并清除银汞中毒），牡鹿游侠巡逻队将随召护卫。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_druids_tier3',
        name: '怒藤树人与风暴德鲁伊攻城阵',
        icon: FACTION_ICON_KEYS.HEAL,
        siegeUnit: '翠环唤醒古树先锋群',
        effect: '终局攻城时唤醒焦岩地底残存古根缠绕圣堂巨柱，并以呼唤闪电撕裂深渊天空阴霾。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_druid_leyline_patrol',
        label: '翠环圣林—沉钟河湾—银汞暗渠净源线',
        archetype: 'druid_stag_rangers',
        unitCount: 4,
        waypoints: [
          { x: -268, z: 36 },
          { x: -234, z: 108 },
          { x: -216, z: 184 },
          { x: -168, z: 136 }
        ]
      }
    ]
  },

  // 7. 铜砧盾矮人矿业公会 (Copperanvil Dwarves)
  {
    id: 'copperanvil_dwarves',
    name: '铜砧盾矮人矿业公会',
    nameEn: 'Copperanvil Shield-Dwarf Mining Guild',
    icon: FACTION_ICON_KEYS.ANVIL,
    bannerColorHex: 0xb86b35,
    capitalSettlementId: 'settlement_copperanvil_hold',
    controlledSettlementIds: ['settlement_copperanvil_hold', 'dungeon_coldiron_delve'],
    contestedSettlementIds: ['dungeon_coldiron_delve', 'anchor_goblin_watch'],
    territoryCenters: [
      { x: -284, z: -188, radius: 110, settlementId: 'settlement_copperanvil_hold' },
      { x: -224, z: -112, radius: 82, settlementId: 'dungeon_coldiron_delve' }
    ],
    initialStanding: 14,
    leaderName: '索尔加·铜砧',
    leaderTitle: '铜砧山堡宗师锻炉领主',
    tradeSpecialty: '高纯度冷铁兵甲、矮人符文战锤与坑道爆破火药',
    safeConductPassId: 'itm_pass_copperanvil_ingot_seal',
    tags: ['dwarves', 'cold_iron_smiths', 'mining_guild', 'anti_duergar_goblin'],
    allies: ['wayfarer_guild', 'border_wardens'],
    rivals: ['blackwake_syndicate', 'cinder_crown_cabal'],
    lore: '世代开采剑湾西北部深层冷铁矿脉的盾矮人工匠公会，正与灰矮人窃矿团伙及断桥地精劫掠者展开激烈血战。',
    philosophy: '好铁不入邪炉！每一块被偷运去铸造深渊假币的铜砧冷铁，都得用窃贼的骨头在砧台上敲回来！',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_dwarves_tier1',
        name: '铜砧矿脉印牌与重锻折扣',
        icon: FACTION_ICON_KEYS.ANVIL,
        discountPct: 15,
        effect: '矮人锻炉重铸升级与冷铁武器购置享 85 折，持《铜砧赤铜印牌》可自由通行矿道升降梯。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_dwarves_tier2',
        name: '宗师镇渊冷铁锤与重甲矿卫队',
        icon: FACTION_ICON_KEYS.ANVIL,
        relicId: 'itm_copperanvil_runehammer',
        patrolSupport: true,
        effect: '获授《铜砧破魔符文战锤》（重击额外击倒并破除护盾），矮人冷铁押运重盾卫将在山道并肩迎敌。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_dwarves_tier3',
        name: '铜砧铁卫破城锤与矮人火炮连',
        icon: FACTION_ICON_KEYS.ANVIL,
        siegeUnit: '铜砧盾矮人重装工兵营',
        effect: '终局决战架设矮人蒸汽攻城槌与冷铁破魔炮，一举轰碎圣堂内殿黑曜石封印壁垒。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_dwarf_ore_convoy',
        label: '铜砧山堡—寒铁矿坑—断桥外道—碎石铁坊押运线',
        archetype: 'dwarf_ore_convoy',
        unitCount: 5,
        waypoints: [
          { x: -284, z: -188 },
          { x: -224, z: -112 },
          { x: -148, z: -76 },
          { x: -72, z: -32 },
          { x: -20, z: -4 }
        ]
      }
    ]
  },

  // 8. 黑帆暗河走私兄弟会 (Blackwake Syndicate)
  {
    id: 'blackwake_syndicate',
    name: '黑帆暗河走私兄弟会',
    nameEn: 'Blackwake Under-River Syndicate',
    icon: FACTION_ICON_KEYS.MISTY,
    bannerColorHex: 0x3b4d5e,
    capitalSettlementId: 'settlement_greyhaven_port',
    controlledSettlementIds: ['settlement_greyhaven_port', 'dungeon_blackwake_cove'],
    contestedSettlementIds: ['settlement_greyhaven_port'],
    territoryCenters: [
      { x: -64, z: 268, radius: 98, settlementId: 'settlement_greyhaven_port' },
      { x: -176, z: 292, radius: 88, settlementId: 'dungeon_blackwake_cove' }
    ],
    initialStanding: 5,
    leaderName: '盲眼船长科尔·黑潮',
    leaderTitle: '灰港暗河掌舵人',
    tradeSpecialty: '免税违禁炼金品、暗河平底快船渡运与黑市开锁工具',
    safeConductPassId: 'itm_pass_blackwake_shark_tooth',
    tags: ['smugglers', 'river_syndicate', 'underworld', 'greyhaven'],
    allies: ['cinder_crown_cabal'],
    rivals: ['wayfarer_guild', 'silver_dawn_inquisition', 'copperanvil_dwarves'],
    lore: '控制灰港渡口与地下暗河水道的走私船帮，曾贪图高额运费替神秘雇主暗运整箱密封银币，直到船工接连被银汞毒雾蚀瞎双眼才惊觉卷入灭顶灾厄。',
    philosophy: '王室税官刮骨，行商同盟吃肉，兄弟会只赚暗河夜雾里的买命钱——但谁拿蚀魂毒银坑害弟兄，我们就掀翻谁的船！',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_blackwake_tier1',
        name: '黑潮鲨齿哨与黑市销赃折扣',
        icon: FACTION_ICON_KEYS.MISTY,
        discountPct: 15,
        effect: '灰港黑市与溶洞私港违禁品享 85 折，吹响《黑潮鲨齿骨哨》可免检搭乘暗河走私快船。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_blackwake_tier2',
        name: '夜雾迷踪斗篷与私枭伏击队',
        icon: FACTION_ICON_KEYS.MISTY,
        relicId: 'itm_blackwake_fogwalker_cloak',
        patrolSupport: true,
        effect: '获授《黑帆夜雾斗篷》（隐匿检定 +3 且每场战斗可免费施展一次迷踪步），水陆私枭将在沿河遭遇战助拳。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_blackwake_tier3',
        name: '暗河火船奇袭与后勤截断行动',
        icon: FACTION_ICON_KEYS.FIREBALL,
        siegeUnit: '黑帆暗河敢死水鬼队',
        effect: '终局决战驾驶满载黑火药的走私轻舸沿地下暗河直插圣堂底层的排水涵洞，炸毁敌军退路与增援传送门。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_blackwake_river_skiff',
        label: '黑帆溶洞私港—灰港渡口—银汞暗渠水道线',
        archetype: 'blackwake_smuggler_skiff',
        unitCount: 4,
        waypoints: [
          { x: -176, z: 292 },
          { x: -118, z: 280 },
          { x: -64, z: 268 },
          { x: -142, z: 224 },
          { x: -216, z: 184 }
        ]
      },
      {
        id: 'route_blackwake_night_runners',
        label: '灰港渡口—东岸暗林—铁棘税卡绕行私道',
        archetype: 'blackwake_night_runners',
        unitCount: 3,
        waypoints: [
          { x: -52, z: 252 },
          { x: 24, z: 168 },
          { x: 68, z: 86 },
          { x: 112, z: -12 }
        ]
      }
    ]
  },

  // 9. 星陨奥术观星议会 (Starfall Arcanists)
  {
    id: 'starfall_arcanists',
    name: '星陨奥术观星议会',
    nameEn: 'Starfall Arcane Observatory Council',
    icon: FACTION_ICON_KEYS.FIREBALL,
    bannerColorHex: 0x7b52ab,
    capitalSettlementId: 'settlement_starfall_observatory',
    controlledSettlementIds: ['settlement_starfall_observatory'],
    contestedSettlementIds: [],
    territoryCenters: [
      { x: 276, z: -244, radius: 108, settlementId: 'settlement_starfall_observatory' },
      { x: 218, z: -168, radius: 74, settlementId: 'settlement_starfall_observatory' }
    ],
    initialStanding: 10,
    leaderName: '艾洛温·星轨',
    leaderTitle: '星陨浑天仪首席占星导师',
    tradeSpecialty: '高环奥术卷轴、位面裂隙谐振水晶与法术反制护符',
    safeConductPassId: 'itm_pass_starfall_astrolabe_lens',
    tags: ['arcanists', 'planar_scholars', 'winter_solstice_rift', 'wizards'],
    allies: ['sunken_bell_abbey', 'myconid_spore_choir'],
    rivals: ['silver_dawn_inquisition'],
    lore: '隐居在东北高崖观星台研究位面潮汐的奥术学者议会，率先测算出冬至日食之夜裂冠圣堂上空将撕开九狱与深渊交汇裂隙，却遭白银黎明审判庭通缉封杀。',
    philosophy: '蒙住双眼并不会令坠落的星辰停步。唯有精准测算冬至裂隙的奥术频率，方能以理性之火缝合破碎天穹。',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_starfall_tier1',
        name: '星轨棱镜徽记与奥术抄写折扣',
        icon: FACTION_ICON_KEYS.FIREBALL,
        discountPct: 15,
        effect: '观星台法术卷轴与奥术法器享 85 折，持《星陨折光棱镜》可开启观星台传送阵节点的快速通行权限。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_starfall_tier2',
        name: '星陨裂隙锚定球与测绘法师援护',
        icon: FACTION_ICON_KEYS.FIREBALL,
        relicId: 'itm_starfall_planar_astrolabe',
        patrolSupport: true,
        effect: '获授《星陨位面定锚星盘》（法术攻击与豁免 DC +1，附赠三环法术反制一次），观星测绘奥术师将在途中施法支援。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_starfall_tier3',
        name: '群星坠落天象封锁大法阵',
        icon: FACTION_ICON_KEYS.FIREBALL,
        siegeUnit: '星陨议会高阶塑能法师团',
        effect: '终局决战于圣堂高空展开逆向浑天法阵，封锁冬至深渊魔军增援裂隙并降下流星爆轰击祭坛卫队。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_starfall_rift_survey',
        label: '星陨观星台—鸦冠北坡—霜松烽火台裂隙测绘线',
        archetype: 'starfall_rift_surveyors',
        unitCount: 3,
        waypoints: [
          { x: 276, z: -244 },
          { x: 212, z: -158 },
          { x: 168, z: -112 },
          { x: 108, z: -154 },
          { x: 54, z: -184 }
        ]
      }
    ]
  },

  // 10. 幽暗天坑蕈人共鸣群落 (Myconid Spore Choir)
  {
    id: 'myconid_spore_choir',
    name: '幽暗天坑蕈人共鸣群落',
    nameEn: 'Underdark Sinkhole Myconid Spore Choir',
    icon: FACTION_ICON_KEYS.EYE,
    bannerColorHex: 0x3ba39c,
    capitalSettlementId: 'settlement_myconid_grotto',
    controlledSettlementIds: ['settlement_myconid_grotto'],
    contestedSettlementIds: ['dungeon_coldiron_delve'],
    territoryCenters: [
      { x: -188, z: -276, radius: 104, settlementId: 'settlement_myconid_grotto' },
      { x: -206, z: -196, radius: 74, settlementId: 'dungeon_coldiron_delve' }
    ],
    initialStanding: 8,
    leaderName: '主权孢母奥玛·静脉',
    leaderTitle: '幽暗菌毯共鸣核心',
    tradeSpecialty: '心灵感应孢子囊、幽暗荧光治愈菌与地底震波预警图',
    safeConductPassId: 'itm_pass_myconid_lumenspore',
    tags: ['myconids', 'telepathic_choir', 'underdark_sinkhole', 'seismic_sense'],
    allies: ['emerald_circle_druids', 'starfall_arcanists'],
    rivals: ['silver_dawn_inquisition', 'cinder_crown_cabal'],
    lore: '栖息在西北幽暗天坑荧光菌林中的心灵感应蕈人群落，其绵延数里的地下菌丝网清晰感知到裂冠深渊圣堂地底正苏醒的远古震颤，却屡遭审判庭净火队清剿。',
    philosophy: '岩层之下万物同频。裂冠地底的心跳正在灼烧菌丝之歌，唯有与地表仁心者合鸣，方能抚平深渊躁动。',
    rankRewards: [
      {
        tier: 1,
        threshold: 20,
        category: '盟友折扣与通行令',
        id: 'boon_myconid_tier1',
        name: '荧光共鸣孢囊与菌窟免障通行',
        icon: FACTION_ICON_KEYS.EYE,
        discountPct: 15,
        effect: '天坑菌窟灵药与孢子道具交换享 85 折，携带《静脉荧光孢囊》免疫天坑迷幻孢子雾并获心灵感应指引。'
      },
      {
        tier: 2,
        threshold: 45,
        category: '专属圣物/法术与巡逻队支援',
        id: 'boon_myconid_tier2',
        name: '心灵合鸣菌冠与护巢孢卫支援',
        icon: FACTION_ICON_KEYS.EYE,
        relicId: 'itm_myconid_telepathy_circlet',
        patrolSupport: true,
        effect: '获授《共鸣孢母菌丝冠》（获得 18m 心灵感应与震动感知，豁免精神控制具优势），蕈人巡行群将施放宁静孢子助战。'
      },
      {
        tier: 3,
        threshold: 70,
        category: '终局圣堂攻城盟军誓约',
        id: 'boon_myconid_tier3',
        name: '地底菌丝震波与幻梦孢雾奇袭',
        icon: FACTION_ICON_KEYS.EYE,
        siegeUnit: '幽暗天坑巨型蕈人王卫群',
        effect: '终局决战自圣堂地底裂隙涌入致幻镇静孢雾，令外环狂信徒群体陷入昏睡并揭示全部隐形伏兵。'
      }
    ],
    patrolRoutes: [
      {
        id: 'route_myconid_sinkhole_rim',
        label: '幽暗天坑蕈人窟—寒铁深坑边缘—铜砧北坡共鸣线',
        archetype: 'myconid_spore_shepherds',
        unitCount: 4,
        waypoints: [
          { x: -188, z: -276 },
          { x: -206, z: -196 },
          { x: -224, z: -124 },
          { x: -256, z: -168 }
        ]
      }
    ]
  }
];

/**
 * Instantiate all 10 Factions via SwordCoastFaction (extends FactionTerritoryBase)
 * and register each into GLOBAL_CONTENT_REGISTRY.
 */
const builtFactions = RAW_FACTION_CONFIGS.map((cfg) => {
  const instance = new SwordCoastFaction(cfg);
  GLOBAL_CONTENT_REGISTRY.registerFaction(instance);
  return instance;
});

// Attach non-enumerable direct ID accessors on the exported 10-element array so both
// array iteration (`SWORD_COAST_FACTIONS.length === 10`) and keyed lookup (`SWORD_COAST_FACTIONS.wayfarer_guild`) work seamlessly.
for (const fac of builtFactions) {
  Object.defineProperty(builtFactions, fac.id, {
    value: fac,
    writable: false,
    enumerable: false,
    configurable: false
  });
}

export const SWORD_COAST_FACTIONS = Object.freeze(builtFactions);

export const SWORD_COAST_FACTION_MAP = new Map(
  SWORD_COAST_FACTIONS.map((f) => [f.id, f])
);

export function registerSwordCoastFactions(registry = GLOBAL_CONTENT_REGISTRY) {
  for (const faction of SWORD_COAST_FACTIONS) {
    registry.registerFaction(faction);
  }
  return SWORD_COAST_FACTIONS;
}

/* ============================================================================
 * 2. 14 LIVE 3D OPEN-WORLD ROAD PATROL & MERCHANT CARAVAN DEFINITIONS
 * ========================================================================== */

const INITIAL_PATROL_BLUEPRINTS = Object.freeze([
  // 1. Wayfarer Guild — Heavy Iron & Freight Caravan
  {
    id: 'patrol_wayfarer_iron_caravan',
    nameZh: '灰铁同盟重装货运商队',
    factionId: 'wayfarer_guild',
    archetype: 'merchant_heavy_caravan',
    icon: FACTION_ICON_KEYS.PACK,
    unitCount: 5,
    speedMps: 2.35,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: false,
    cargoLootId: 'itm_coldiron_freight_crate',
    waypoints: [
      { x: -11.6, z: 12.6, settlementId: 'anchor_mill_gorge' },
      { x: 36, z: 14 },
      { x: 96, z: 24, settlementId: 'dungeon_ironthorn_tollgate' },
      { x: 134, z: -36 },
      { x: 168, z: -64, settlementId: 'anchor_high_town' }
    ]
  },
  // 2. Wayfarer Guild — South Caravan Trail Mule Train
  {
    id: 'patrol_wayfarer_south_freight',
    nameZh: '南道盐铁骡马商帮',
    factionId: 'wayfarer_guild',
    archetype: 'mule_freight_train',
    icon: FACTION_ICON_KEYS.PACK,
    unitCount: 4,
    speedMps: 2.2,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: false,
    cargoLootId: 'itm_wayfarer_ration_bale',
    waypoints: [
      { x: -58, z: 248, settlementId: 'settlement_greyhaven_port' },
      { x: -44, z: 168 },
      { x: -30, z: 92 },
      { x: -24.5, z: 26.2 },
      { x: -11.6, z: 24.8, settlementId: 'anchor_mill_gorge' }
    ]
  },
  // 3. Copperanvil Dwarves — Armored Cold-Iron Ore Convoy
  {
    id: 'patrol_dwarven_ore_convoy',
    nameZh: '铜砧矮人冷铁矿石押运队',
    factionId: 'copperanvil_dwarves',
    archetype: 'dwarf_ore_convoy',
    icon: FACTION_ICON_KEYS.ANVIL,
    unitCount: 5,
    speedMps: 1.95,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: true,
    cargoLootId: 'itm_refined_coldiron_ingots',
    waypoints: [
      { x: -284, z: -188, settlementId: 'settlement_copperanvil_hold' },
      { x: -224, z: -112, settlementId: 'dungeon_coldiron_delve' },
      { x: -134, z: -78, settlementId: 'anchor_goblin_watch' },
      { x: -64, z: -30 },
      { x: -18, z: -4, settlementId: 'anchor_mill_gorge' }
    ]
  },
  // 4. Silver Dawn Inquisition — Justiciar Road Patrol
  {
    id: 'patrol_inquisitor_justiciars',
    nameZh: '白银黎明执律铁骑巡逻队',
    factionId: 'silver_dawn_inquisition',
    archetype: 'inquisitor_justiciar_patrol',
    icon: FACTION_ICON_KEYS.SHIELD,
    unitCount: 5,
    speedMps: 2.85,
    loopMode: 'pingpong',
    canTrade: false,
    demandsPass: true,
    cargoLootId: 'itm_inquisitor_confiscated_relic_box',
    waypoints: [
      { x: 152, z: 124, settlementId: 'anchor_faction_keep' },
      { x: 126, z: 74 },
      { x: 96, z: 24, settlementId: 'dungeon_ironthorn_tollgate' },
      { x: 142, z: -26 },
      { x: 168, z: -60, settlementId: 'anchor_high_town' }
    ]
  },
  // 5. Silver Dawn Inquisition — Gaol Relic & Prisoner Escort
  {
    id: 'patrol_inquisitor_relic_escort',
    nameZh: '秘审黑牢圣物押送卫队',
    factionId: 'silver_dawn_inquisition',
    archetype: 'inquisitor_relic_escort',
    icon: FACTION_ICON_KEYS.SHIELD,
    unitCount: 4,
    speedMps: 2.15,
    loopMode: 'pingpong',
    canTrade: false,
    demandsPass: true,
    cargoLootId: 'itm_inquisitor_shackle_key',
    waypoints: [
      { x: 244, z: 196, settlementId: 'dungeon_inquisitor_gaol' },
      { x: 204, z: 172 },
      { x: 152, z: 144, settlementId: 'anchor_faction_keep' },
      { x: 84, z: 188 },
      { x: -42, z: 252, settlementId: 'settlement_greyhaven_port' }
    ]
  },
  // 6. Blackwake Syndicate — Under-River Smuggler Skiff
  {
    id: 'patrol_blackwake_smuggler_skiff',
    nameZh: '黑帆暗河走私轻舸船队',
    factionId: 'blackwake_syndicate',
    archetype: 'blackwake_smuggler_skiff',
    icon: FACTION_ICON_KEYS.MISTY,
    unitCount: 4,
    speedMps: 2.75,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: false,
    cargoLootId: 'itm_smuggled_mint_chest',
    waypoints: [
      { x: -176, z: 292, settlementId: 'dungeon_blackwake_cove' },
      { x: -116, z: 280 },
      { x: -64, z: 268, settlementId: 'settlement_greyhaven_port' },
      { x: -144, z: 226 },
      { x: -216, z: 184, settlementId: 'dungeon_quicksilver_sluice' }
    ]
  },
  // 7. Blackwake Syndicate — Night-Fog Land Runners
  {
    id: 'patrol_blackwake_night_runners',
    nameZh: '黑帆夜雾陆路私枭帮',
    factionId: 'blackwake_syndicate',
    archetype: 'blackwake_night_runners',
    icon: FACTION_ICON_KEYS.MISTY,
    unitCount: 3,
    speedMps: 2.95,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: false,
    cargoLootId: 'itm_contraband_alchemical_vials',
    waypoints: [
      { x: -54, z: 254, settlementId: 'settlement_greyhaven_port' },
      { x: 28, z: 156 },
      { x: 82, z: 42, settlementId: 'dungeon_ironthorn_tollgate' },
      { x: 96, z: -128 },
      { x: 82, z: -272, settlementId: 'settlement_cinder_safehouse' }
    ]
  },
  // 8. Emerald Circle Druids — Stag-Ranger Leyline Patrol
  {
    id: 'patrol_druid_stag_rangers',
    nameZh: '翠环牡鹿荒野游侠巡卫',
    factionId: 'emerald_circle_druids',
    archetype: 'druid_stag_rangers',
    icon: FACTION_ICON_KEYS.HEAL,
    unitCount: 4,
    speedMps: 2.9,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: false,
    cargoLootId: 'itm_quicksilver_ward_salve',
    waypoints: [
      { x: -268, z: 36, settlementId: 'settlement_emerald_grove' },
      { x: -236, z: 112 },
      { x: -216, z: 184, settlementId: 'dungeon_quicksilver_sluice' },
      { x: -162, z: 134, settlementId: 'anchor_sunken_abbey' }
    ]
  },
  // 9. Border Wardens — Frostpine Crag Scouts
  {
    id: 'patrol_warden_crag_scouts',
    nameZh: '霜松断崖雪枭巡林队',
    factionId: 'border_wardens',
    archetype: 'crag_ranger_scouts',
    icon: FACTION_ICON_KEYS.SWORD,
    unitCount: 4,
    speedMps: 2.8,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: true,
    cargoLootId: 'itm_warden_horn_of_frostpine',
    waypoints: [
      { x: 54, z: -184, settlementId: 'settlement_frostpine_outpost' },
      { x: -18, z: -132 },
      { x: -98, z: -86, settlementId: 'anchor_goblin_watch' },
      { x: -52, z: -36 },
      { x: -16, z: -6, settlementId: 'anchor_mill_gorge' }
    ]
  },
  // 10. Sunken Bell Abbey — Lantern Vigil Procession
  {
    id: 'patrol_abbey_lantern_vigil',
    nameZh: '沉钟提灯守夜苦修巡礼队',
    factionId: 'sunken_bell_abbey',
    archetype: 'lantern_vigil_monks',
    icon: FACTION_ICON_KEYS.SCROLL,
    unitCount: 3,
    speedMps: 2.05,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: false,
    cargoLootId: 'itm_abbey_vigil_censer',
    waypoints: [
      { x: -146, z: 122, settlementId: 'anchor_sunken_abbey' },
      { x: -104, z: 88 },
      { x: -58, z: 48 },
      { x: -36.8, z: 26.0 },
      { x: -11.8, z: 25.2, settlementId: 'anchor_mill_gorge' }
    ]
  },
  // 11. Starfall Arcanists — Planar Rift Surveyors
  {
    id: 'patrol_starfall_rift_surveyors',
    nameZh: '星陨议会裂隙测绘奥术队',
    factionId: 'starfall_arcanists',
    archetype: 'starfall_rift_surveyors',
    icon: FACTION_ICON_KEYS.FIREBALL,
    unitCount: 3,
    speedMps: 2.4,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: false,
    cargoLootId: 'itm_scroll_misty_step',
    waypoints: [
      { x: 276, z: -244, settlementId: 'settlement_starfall_observatory' },
      { x: 214, z: -162 },
      { x: 168, z: -102, settlementId: 'anchor_high_town' },
      { x: 108, z: -148 },
      { x: 54, z: -184, settlementId: 'settlement_frostpine_outpost' }
    ]
  },
  // 12. Myconid Spore Choir — Subterranean Rim Resonance Shepherds
  {
    id: 'patrol_myconid_spore_shepherds',
    nameZh: '幽暗天坑孢子共鸣巡行群',
    factionId: 'myconid_spore_choir',
    archetype: 'myconid_spore_shepherds',
    icon: FACTION_ICON_KEYS.EYE,
    unitCount: 4,
    speedMps: 1.85,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: false,
    cargoLootId: 'itm_luminescent_healing_spores',
    waypoints: [
      { x: -188, z: -276, settlementId: 'settlement_myconid_grotto' },
      { x: -208, z: -194 },
      { x: -224, z: -112, settlementId: 'dungeon_coldiron_delve' },
      { x: -262, z: -12 },
      { x: -268, z: 36, settlementId: 'settlement_emerald_grove' }
    ]
  },
  // 13. Cinder Crown Cabal — Defector Quicksilver Saboteurs
  {
    id: 'patrol_cabal_quicksilver_couriers',
    nameZh: '裂冠离叛司灰指密使队',
    factionId: 'cinder_crown_cabal',
    archetype: 'cabal_defector_couriers',
    icon: FACTION_ICON_KEYS.CROWN,
    unitCount: 3,
    speedMps: 2.7,
    loopMode: 'pingpong',
    canTrade: true,
    demandsPass: true,
    cargoLootId: 'itm_coldiron_tuning_fork',
    waypoints: [
      { x: 82, z: -288, settlementId: 'settlement_cinder_safehouse' },
      { x: 54, z: -192, settlementId: 'settlement_frostpine_outpost' },
      { x: -14, z: -248 },
      { x: -24, z: -292, settlementId: 'anchor_abyss_cathedral' }
    ]
  },
  // 14. Broken-Span Goblin Raiding Party (Hostile Road Marauders clashing with Convoys)
  {
    id: 'patrol_goblin_raiding_party',
    nameZh: '断桥地精劫道掠夺团',
    factionId: 'goblin_raiders',
    hostileToAllConvoys: true,
    archetype: 'goblin_raiding_party',
    icon: FACTION_ICON_KEYS.SWORD,
    unitCount: 5,
    speedMps: 2.65,
    loopMode: 'loop',
    canTrade: false,
    demandsPass: true,
    cargoLootId: 'itm_sapper_blast_satchel',
    waypoints: [
      { x: -116, z: -92, settlementId: 'anchor_goblin_watch' },
      { x: -168, z: -98, settlementId: 'dungeon_coldiron_delve' },
      { x: -84, z: -48 },
      { x: -46, z: -18 },
      { x: -78, z: -72 }
    ]
  }
]);

/* ============================================================================
 * 2B. FIFTEEN-POWER MACRO DIPLOMACY, TREATY CHARTERS & HEIRLOOM TREASURES
 *     (4 Major Kingdoms + 6 Neutral Confederations + 5 Hostile Dark Domains)
 * ========================================================================== */

export const DIPLOMATIC_TREATY_TYPES = Object.freeze({
  TRADE_RECIPROCITY_PACT: 'trade_reciprocity_pact',
  BORDER_JOINT_DEFENSE_PACT: 'border_joint_defense_pact',
  ARCANE_LEYLINE_RESEARCH_ACCORD: 'arcane_leyline_research_accord'
});

export const DIPLOMATIC_TREATY_CATALOG = Object.freeze({
  [DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT]: {
    id: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT,
    nameZh: '通商互惠盟契',
    minStandingRequired: 15,
    camelTariffDiscountRatio: 0.35,
    merchantDiscountBonus: 0.06,
    prosperityBoost: 14,
    corruptionReduction: 4,
    bilateralRelationBoost: 16,
    summaryZh: '大幅减免双峰重驼商帮与城际货队过境关税，开放本势力镇邦传世秘宝认购权，并提升领地繁荣度。'
  },
  [DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT]: {
    id: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT,
    nameZh: '边防联防军约',
    minStandingRequired: 22,
    camelTariffDiscountRatio: 0.12,
    merchantDiscountBonus: 0.03,
    prosperityBoost: 10,
    corruptionReduction: 16,
    adjacentDarkDomainSuppression: 18,
    bilateralRelationBoost: 22,
    summaryZh: '向边境官道增派跨势力联防巡逻队，强力压制毗邻五大暗域的腐化扩张，守护商路畅通。'
  },
  [DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD]: {
    id: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD,
    nameZh: '学术与灵脉共研协定',
    minStandingRequired: 18,
    camelTariffDiscountRatio: 0.08,
    merchantDiscountBonus: 0.04,
    prosperityBoost: 12,
    corruptionReduction: 15,
    adjacentDarkDomainSuppression: 12,
    researchSkillDcDelta: -1,
    bilateralRelationBoost: 18,
    summaryZh: '共享浑天星轨、发条蒸汽、百草冷凝与母树灵脉研究成果，降低奥术、调查、自然、医术与宗教检定难度并净化地脉腐化。'
  }
});

export const FACTION_HEIRLOOM_TREASURES = Object.freeze({
  heirloom_morningstar_sun_charter: {
    id: 'heirloom_morningstar_sun_charter',
    factionId: 'kingdom_crowncrag_east',
    name: '鸦冠晨曦金玺王庭圣徽',
    slot: 'relic',
    rarity: 'legendary',
    basePriceGold: 620,
    treatyPriceGold: 420,
    stat: '游说与威吓检定 +2，全队光耀豁免 +2，商路驿站补给减半',
    lore: '镌刻晨星双翼狮鹫王印的赤金圣徽，唯有缔结通商互惠盟契的盟友方可自王领司库请领。'
  },
  heirloom_copperanvil_meteor_hammer: {
    id: 'heirloom_copperanvil_meteor_hammer',
    factionId: 'kingdom_copperanvil_west',
    name: '铜砧天外冷铁宗师锻锤',
    slot: 'weapon',
    rarity: 'legendary',
    basePriceGold: 680,
    treatyPriceGold: 455,
    stat: '1d10+3 钝击与火焰伤害；对构装体与重甲目标破甲 +2',
    lore: '铜砧赤岩山国以地脉火母与天外陨铁千锤百炼的镇国重锤，落锤如群山轰鸣。'
  },
  heirloom_greyharbor_astrolabe_sextant: {
    id: 'heirloom_greyharbor_astrolabe_sextant',
    factionId: 'kingdom_greyharbor_south',
    name: '灰港潮汐秘银六分仪',
    slot: 'relic',
    rarity: 'rare',
    basePriceGold: 520,
    treatyPriceGold: 350,
    stat: '先攻检定 +2，求生与察觉检定 +2，水域与雾天行军无视迟缓',
    lore: '灰港海湾自由邦历代领航总长传承的秘银测海仪，浓雾黑潮之中亦不迷失航向。'
  },
  heirloom_frostspine_coldiron_aegis: {
    id: 'heirloom_frostspine_coldiron_aegis',
    factionId: 'kingdom_frostspine_north',
    name: '霜脊铁荆镇北冷铁塔盾',
    slot: 'offhand',
    rarity: 'legendary',
    basePriceGold: 640,
    treatyPriceGold: 430,
    stat: '护甲等级 +3，获得寒冷伤害抗性且免疫巨魔重击击倒',
    lore: '铁荆边疆军政领戍守极北雪线的重铸冷铁巨盾，盾面密布抗霜符文。'
  },
  heirloom_steppe_golden_camel_bridle: {
    id: 'heirloom_steppe_golden_camel_bridle',
    factionId: 'neutral_steppe_nomad_khanate',
    name: '苍风金铃双峰汗王驼辔',
    slot: 'relic',
    rarity: 'rare',
    basePriceGold: 480,
    treatyPriceGold: 315,
    stat: '队伍负重上限额外 +45kg，驯兽检定 +3，荒原坐骑冲锋命中 +1',
    lore: '苍风敕勒游牧帐邦大汗亲赐的青金石铜铃驼辔，佩之可驱驰双峰重驼横越戈壁风暴。'
  },
  heirloom_druidic_skyroot_heartseed: {
    id: 'heirloom_druidic_skyroot_heartseed',
    factionId: 'neutral_druidic_grove_circle',
    name: '古橡翡翠浮空母树灵种',
    slot: 'relic',
    rarity: 'legendary',
    basePriceGold: 590,
    treatyPriceGold: 395,
    stat: '自然检定 +3，每回合初恢复 2 点生命并净化一层毒素或腐化',
    lore: '结自翠冠母树与上古浮空根脉交汇处的温润琥珀灵种，蕴藏生生不息的林海生机。'
  },
  heirloom_astral_orrery_chronometer: {
    id: 'heirloom_astral_orrery_chronometer',
    factionId: 'neutral_astral_monastic_order',
    name: '云顶星穹黄铜浑天怀表',
    slot: 'relic',
    rarity: 'legendary',
    basePriceGold: 610,
    treatyPriceGold: 410,
    stat: '奥术检定 +3，法术豁免难度 +1，每场战斗可重掷一次豁免骰',
    lore: '云顶星穹苦修隐修院依千年星轨缩微精制的发条浑天仪，可短暂拨正紊乱魔网。'
  },
  heirloom_greysail_winch_ledger_seal: {
    id: 'heirloom_greysail_winch_ledger_seal',
    factionId: 'neutral_free_caravan_harbor_league',
    name: '灰帆自由港万商金算盘',
    slot: 'relic',
    rarity: 'rare',
    basePriceGold: 490,
    treatyPriceGold: 325,
    stat: '全大陆行商交易额外九折，洞悉与欺瞒检定 +2',
    lore: '灰帆自由行商驿盟七位大掌柜联署铸造的赤铜算盘信物，见此物如见自由港盟主亲临。'
  },
  heirloom_mistfen_steam_alembic_censer: {
    id: 'heirloom_mistfen_steam_alembic_censer',
    factionId: 'neutral_mistfen_apothecary_coven',
    name: '迷雾百草蒸汽辟瘴铜鼎',
    slot: 'relic',
    rarity: 'rare',
    basePriceGold: 530,
    treatyPriceGold: 355,
    stat: '医术检定 +3，获得毒素与黯蚀双重抗性，药剂治疗量 +4',
    lore: '迷雾草泽炼金药师泽寨以冷凝塔精萃百草封入的恒温铜香鼎，白雾所及尸瘴尽散。'
  },
  heirloom_clockwork_mithril_mainspring: {
    id: 'heirloom_clockwork_mithril_mainspring',
    factionId: 'neutral_clockwork_relic_expedition',
    name: '秘银发条泰坦恒动主簧',
    slot: 'relic',
    rarity: 'legendary',
    basePriceGold: 630,
    treatyPriceGold: 425,
    stat: '调查与巧手检定 +3，机关陷阱解除必获优势，护甲等级 +1',
    lore: '秘银发条考古勘探团自远古浮空机械深坑起获的不朽发条芯，历经千年依旧精准跳动。'
  }
});

/* ============================================================================
 * 2B. V18 Isekai Crisis & Labyrinth Ecology Diplomatic Response Matrix
 *     (Eclipse Crimson Miasma, Slime Aqueduct Purification, Mimic Tax-Silver Case,
 *      Dullahan Seventh General Unarmored Rite, Golden Country Banquet & Quicksilver Mirror)
 * ========================================================================== */

export const ALLIED_DIPLOMATIC_RETURN_GIFTS_V18 = Object.freeze({
  gift_royal_slime_aqueduct_charter_filter: Object.freeze({
    id: 'gift_royal_slime_aqueduct_charter_filter',
    name: '晨曦王都水务金章与活水翠玉滤壶',
    nameEn: 'Morningstar Royal Waterworks Gold Seal & Slime Filter Flask',
    sponsorPowerId: 'kingdom_crowncrag_east',
    partnerPowerId: 'neutral_mistfen_apothecary_coven',
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    slot: 'relic',
    rarity: 'rare',
    tariffDiscountRatio: 0.10,
    affectedPowers: Object.freeze(['kingdom_crowncrag_east', 'neutral_mistfen_apothecary_coven', 'neutral_druidic_grove_circle']),
    stat: '全队水疫与腐沼毒瘴豁免优势，鸦冠王领与迷雾草泽过境关税额外减免 10%',
    lore: '王都水务司与草泽百草司药长联署颁授的紫铜嵌玉滤水官章，铭记引翠玉史莱姆净通全城暗渠之功。'
  }),
  gift_greysail_mimic_ward_spatial_coffer: Object.freeze({
    id: 'gift_greysail_mimic_ward_spatial_coffer',
    name: '灰帆万商识伪金秤与秘银次元税匣',
    nameEn: 'Greysail True-Scale Balance & Mithril Spatial Tax Coffer',
    sponsorPowerId: 'neutral_free_caravan_harbor_league',
    partnerPowerId: 'kingdom_greyharbor_south',
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    slot: 'relic',
    rarity: 'rare',
    tariffDiscountRatio: 0.12,
    carryWeightBonusKg: 35,
    affectedPowers: Object.freeze(['kingdom_greyharbor_south', 'neutral_free_caravan_harbor_league', 'kingdom_crowncrag_east']),
    stat: '识破宝箱怪拟态检定 +3，商队额外扩容 +35kg，灰港与自由驿盟过境关税额外减免 12%',
    lore: '侦破海湾拟态宝箱怪吞噬官银奇案后，由灰港潮汐议会与自由驿盟联合赠予的折叠空间验银秘匣。'
  }),
  gift_seventh_general_nether_vigil_medallion: Object.freeze({
    id: 'gift_seventh_general_nether_vigil_medallion',
    name: '第七将军卸甲忠魂银徽与镇魂披风扣',
    nameEn: 'Seventh General Unarmored Oath Medallion & Soulward Clasp',
    sponsorPowerId: 'kingdom_frostspine_north',
    partnerPowerId: 'neutral_astral_monastic_order',
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    slot: 'relic',
    rarity: 'legendary',
    tariffDiscountRatio: 0.10,
    raidRiskExtraReductionPct: 25,
    affectedPowers: Object.freeze(['kingdom_frostspine_north', 'neutral_astral_monastic_order', 'kingdom_copperanvil_west']),
    stat: '黯蚀与恐慌豁免 +2，北境与星穹山道劫掠风险额外降低 25%，过境关税减免 10%',
    lore: '以礼安葬恪守旧誓百年的无头骑士第七将军后，霜脊铁荆统领与星穹隐修院共同铸造的镇北忠魂银章。'
  }),
  gift_golden_country_saffron_spice_seal: Object.freeze({
    id: 'gift_golden_country_saffron_spice_seal',
    name: '黄金乡日耀食神金印与半兽人盟酪契',
    nameEn: 'Golden-Country Sunfruit Culinary Seal & Orc Cheese Compact',
    sponsorPowerId: 'kingdom_greyharbor_south',
    partnerPowerId: 'neutral_steppe_nomad_khanate',
    sagaThreadId: 'saga_01_golden_country_chef',
    slot: 'relic',
    rarity: 'rare',
    tariffDiscountRatio: 0.08,
    affectedPowers: Object.freeze(['kingdom_greyharbor_south', 'neutral_steppe_nomad_khanate', 'kingdom_crowncrag_east']),
    stat: '营地铁锅料理增益持续时间翻倍，御膳珍馐商贸售价 +10%，过境关税减免 8%',
    lore: '促成迷宫黄金乡日耀金果与半兽人洞穴熟成蓝纹奶酪走上银月与海港贵胄宴席的跨族食礼金印。'
  }),
  gift_tobias_quicksilver_aegis_lens: Object.freeze({
    id: 'gift_tobias_quicksilver_aegis_lens',
    name: '盲眼匠师托比亚斯水银破石护镜',
    nameEn: 'Master Tobias Quicksilver Anti-Petrification Aegis Lens',
    sponsorPowerId: 'kingdom_copperanvil_west',
    partnerPowerId: 'kingdom_frostspine_north',
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    slot: 'relic',
    rarity: 'legendary',
    tariffDiscountRatio: 0.10,
    affectedPowers: Object.freeze(['kingdom_copperanvil_west', 'kingdom_frostspine_north', 'neutral_clockwork_relic_expedition']),
    stat: '石化豁免检定获得优势，边塞军械贸易关税减免 10%，锻坊精炼良品率提升',
    lore: '盲眼铁匠托比亚斯以高纯水银砂与鸡蛇兽瞳晶研磨镶嵌的凹面护镜，彻底解除铁荆霜关边军石化之患。'
  }),
  gift_eclipse_breaker_orichalcum_crest: Object.freeze({
    id: 'gift_eclipse_breaker_orichalcum_crest',
    name: '破蚀黎明十邦山铜联军勋章',
    nameEn: 'Eclipse-Breaker Ten-Realms Orichalcum Coalition Crest',
    sponsorPowerId: 'kingdom_crowncrag_east',
    partnerPowerId: 'neutral_astral_monastic_order',
    sagaThreadId: 'eclipse_crimson_miasma',
    slot: 'relic',
    rarity: 'legendary',
    tariffDiscountRatio: 0.10,
    globalCivilTariffDiscount: true,
    affectedPowers: Object.freeze([
      'kingdom_crowncrag_east',
      'kingdom_copperanvil_west',
      'kingdom_greyharbor_south',
      'kingdom_frostspine_north',
      'neutral_steppe_nomad_khanate',
      'neutral_druidic_grove_circle',
      'neutral_astral_monastic_order',
      'neutral_free_caravan_harbor_league',
      'neutral_mistfen_apothecary_coven',
      'neutral_clockwork_relic_expedition'
    ]),
    stat: '四大王国与六大中立盟邦全境过境关税额外减免 10%，镇邦秘宝认购额外九折，对暗域魔军伤害 +1d4 光耀',
    lore: '在魔王蚀日绯红瘴雾笼罩大陆之际力挽狂澜、协同十邦联军击退五大暗域魔潮后获授的最高山铜联军勋章。'
  })
});

export const ISEKAI_CRISIS_AND_ECOLOGY_DIPLOMATIC_EVENTS_V18 = Object.freeze({
  slime_aqueduct_purified: Object.freeze({
    id: 'slime_aqueduct_purified',
    aliases: Object.freeze(['saga_09', 'saga_09_slime_aqueduct_purification_project', 'slime_waterworks']),
    titleZh: '迷雾史莱姆活水净水渠贯通与王都水疫根除',
    macroStandingDeltas: Object.freeze({
      kingdom_crowncrag_east: 24,
      neutral_mistfen_apothecary_coven: 22,
      neutral_druidic_grove_circle: 12
    }),
    bilateralTrustShifts: Object.freeze([
      { factionA: 'kingdom_crowncrag_east', factionB: 'neutral_mistfen_apothecary_coven', delta: 24 },
      { factionA: 'kingdom_crowncrag_east', factionB: 'neutral_druidic_grove_circle', delta: 14 },
      { factionA: 'neutral_mistfen_apothecary_coven', factionB: 'neutral_druidic_grove_circle', delta: 16 }
    ]),
    prosperityDeltas: Object.freeze({
      kingdom_crowncrag_east: 14,
      neutral_mistfen_apothecary_coven: 16,
      neutral_druidic_grove_circle: 8
    }),
    darkDomainCorruptionSuppression: Object.freeze({
      faction_sunken_bell_scourge: 20,
      faction_cinder_abyss_cult: 10
    }),
    rewardGiftId: 'gift_royal_slime_aqueduct_charter_filter'
  }),
  mimic_tax_silver_case_resolved: Object.freeze({
    id: 'mimic_tax_silver_case_resolved',
    aliases: Object.freeze(['saga_04', 'saga_04_greysail_mimic_smuggling_case', 'mimic_tax_case']),
    titleZh: '灰帆海港宝箱怪税银失踪奇案侦破与商路肃清',
    macroStandingDeltas: Object.freeze({
      neutral_free_caravan_harbor_league: 26,
      kingdom_greyharbor_south: 24,
      kingdom_crowncrag_east: 12
    }),
    bilateralTrustShifts: Object.freeze([
      { factionA: 'kingdom_greyharbor_south', factionB: 'neutral_free_caravan_harbor_league', delta: 26 },
      { factionA: 'kingdom_crowncrag_east', factionB: 'neutral_free_caravan_harbor_league', delta: 16 }
    ]),
    prosperityDeltas: Object.freeze({
      kingdom_greyharbor_south: 16,
      neutral_free_caravan_harbor_league: 18
    }),
    darkDomainCorruptionSuppression: Object.freeze({
      faction_blacksail_pirate_fleet: 22,
      faction_redfang_orc_legion: 8
    }),
    rewardGiftId: 'gift_greysail_mimic_ward_spatial_coffer'
  }),
  dullahan_unarmored_rite_honored: Object.freeze({
    id: 'dullahan_unarmored_rite_honored',
    aliases: Object.freeze(['saga_06', 'saga_06_dullahan_seventh_general_oath', 'dullahan_rite']),
    titleZh: '无头骑士第七将军卸甲归葬礼与北境忠魂安息',
    macroStandingDeltas: Object.freeze({
      kingdom_frostspine_north: 26,
      neutral_astral_monastic_order: 20,
      kingdom_copperanvil_west: 14
    }),
    bilateralTrustShifts: Object.freeze([
      { factionA: 'kingdom_frostspine_north', factionB: 'neutral_astral_monastic_order', delta: 22 },
      { factionA: 'kingdom_frostspine_north', factionB: 'kingdom_copperanvil_west', delta: 16 }
    ]),
    prosperityDeltas: Object.freeze({
      kingdom_frostspine_north: 14,
      neutral_astral_monastic_order: 12
    }),
    darkDomainCorruptionSuppression: Object.freeze({
      faction_sunken_bell_scourge: 26,
      faction_frostbone_troll_clan: 16
    }),
    rewardGiftId: 'gift_seventh_general_nether_vigil_medallion'
  }),
  golden_country_banquet_concord: Object.freeze({
    id: 'golden_country_banquet_concord',
    aliases: Object.freeze(['saga_01', 'saga_01_golden_country_chef', 'golden_country_feast']),
    titleZh: '地下黄金乡金果酱与半兽人蓝纹酪跨族御膳和解宴',
    macroStandingDeltas: Object.freeze({
      kingdom_greyharbor_south: 20,
      neutral_steppe_nomad_khanate: 20,
      kingdom_crowncrag_east: 14
    }),
    bilateralTrustShifts: Object.freeze([
      { factionA: 'kingdom_greyharbor_south', factionB: 'neutral_steppe_nomad_khanate', delta: 20 },
      { factionA: 'kingdom_crowncrag_east', factionB: 'neutral_steppe_nomad_khanate', delta: 14 }
    ]),
    prosperityDeltas: Object.freeze({
      kingdom_greyharbor_south: 12,
      neutral_steppe_nomad_khanate: 14
    }),
    darkDomainCorruptionSuppression: Object.freeze({
      faction_redfang_orc_legion: 18
    }),
    rewardGiftId: 'gift_golden_country_saffron_spice_seal'
  }),
  cockatrice_mirror_gorge_relieved: Object.freeze({
    id: 'cockatrice_mirror_gorge_relieved',
    aliases: Object.freeze(['saga_05', 'saga_05_petrified_gorge_cockatrice_mirror', 'tobias_mirror_shield']),
    titleZh: '盲眼匠师水银凹面镜盾列装与石化峡谷解围',
    macroStandingDeltas: Object.freeze({
      kingdom_copperanvil_west: 24,
      kingdom_frostspine_north: 22,
      neutral_clockwork_relic_expedition: 16
    }),
    bilateralTrustShifts: Object.freeze([
      { factionA: 'kingdom_copperanvil_west', factionB: 'kingdom_frostspine_north', delta: 24 },
      { factionA: 'kingdom_copperanvil_west', factionB: 'neutral_clockwork_relic_expedition', delta: 18 }
    ]),
    prosperityDeltas: Object.freeze({
      kingdom_copperanvil_west: 14,
      kingdom_frostspine_north: 15
    }),
    darkDomainCorruptionSuppression: Object.freeze({
      faction_redfang_orc_legion: 18,
      faction_frostbone_troll_clan: 18
    }),
    rewardGiftId: 'gift_tobias_quicksilver_aegis_lens'
  }),
  eclipse_crimson_miasma_repelled: Object.freeze({
    id: 'eclipse_crimson_miasma_repelled',
    aliases: Object.freeze(['eclipse_crimson_miasma', 'crimson_eclipse', 'eclipse_repelled']),
    titleZh: '十邦联军共御魔王蚀日绯红瘴雾并净化五大暗域裂隙',
    macroStandingDeltas: Object.freeze({
      kingdom_crowncrag_east: 18,
      kingdom_copperanvil_west: 18,
      kingdom_greyharbor_south: 18,
      kingdom_frostspine_north: 18,
      neutral_steppe_nomad_khanate: 16,
      neutral_druidic_grove_circle: 16,
      neutral_astral_monastic_order: 20,
      neutral_free_caravan_harbor_league: 16,
      neutral_mistfen_apothecary_coven: 16,
      neutral_clockwork_relic_expedition: 16
    }),
    bilateralTrustShifts: Object.freeze([
      { factionA: 'kingdom_crowncrag_east', factionB: 'kingdom_frostspine_north', delta: 18 },
      { factionA: 'kingdom_copperanvil_west', factionB: 'neutral_clockwork_relic_expedition', delta: 16 },
      { factionA: 'neutral_astral_monastic_order', factionB: 'neutral_druidic_grove_circle', delta: 18 }
    ]),
    prosperityDeltas: Object.freeze({
      kingdom_crowncrag_east: 10,
      kingdom_copperanvil_west: 10,
      kingdom_greyharbor_south: 10,
      kingdom_frostspine_north: 12,
      neutral_astral_monastic_order: 12
    }),
    darkDomainCorruptionSuppression: Object.freeze({
      faction_cinder_abyss_cult: 18,
      faction_redfang_orc_legion: 16,
      faction_sunken_bell_scourge: 18,
      faction_frostbone_troll_clan: 16,
      faction_blacksail_pirate_fleet: 14
    }),
    rewardGiftId: 'gift_eclipse_breaker_orichalcum_crest'
  })
});

function resolveIsekaiDiplomaticEventSpec(rawEventKey) {
  const key = String(rawEventKey || '').trim().toLowerCase();
  if (!key) return null;
  if (ISEKAI_CRISIS_AND_ECOLOGY_DIPLOMATIC_EVENTS_V18[key]) {
    return ISEKAI_CRISIS_AND_ECOLOGY_DIPLOMATIC_EVENTS_V18[key];
  }
  for (const spec of Object.values(ISEKAI_CRISIS_AND_ECOLOGY_DIPLOMATIC_EVENTS_V18)) {
    if (spec.aliases.some((a) => a.toLowerCase() === key)) {
      return spec;
    }
  }
  return null;
}

export const FIFTEEN_POWER_DIPLOMACY_CATALOG = Object.freeze([
  // --- A. Four Major Kingdoms (四国王权政体) ---
  {
    id: 'kingdom_crowncrag_east',
    bloc: 'kingdom',
    blocLabelZh: '四大王国',
    name: '鸦冠晨曦王领',
    nameEn: 'Kingdom of Crowncrag Morningstar',
    leaderName: '摄政辅政公奥尔德里奇与霍尔顿总账房',
    capitalSettlementId: 'anchor_high_town',
    linkedSwordCoastFactionId: 'wayfarer_guild',
    aliases: ['kingdom_morningstar', 'crowncrag_royal_domain'],
    bannerColorHex: 0xd4a84f,
    initialStanding: 12,
    initialProsperity: 64,
    initialCorruption: 18,
    baseCamelTariffRate: 0.18,
    heirloomRelicId: 'heirloom_morningstar_sun_charter',
    borderDarkDomainId: 'faction_cinder_abyss_cult',
    naturalAllies: ['kingdom_copperanvil_west', 'neutral_free_caravan_harbor_league', 'neutral_astral_monastic_order'],
    naturalRivals: ['faction_cinder_abyss_cult', 'faction_redfang_orc_legion', 'faction_sunken_bell_scourge'],
    frontierWaypoints: [
      { x: 246, z: 164, settlementId: 'anchor_high_town' },
      { x: 154, z: 96 },
      { x: 68, z: 46 }
    ]
  },
  {
    id: 'kingdom_copperanvil_west',
    bloc: 'kingdom',
    blocLabelZh: '四大王国',
    name: '铜砧赤岩山国',
    nameEn: 'Commonwealth of Copperanvil Peaks',
    leaderName: '大铸炉王巴林与索尔金铁盾',
    capitalSettlementId: 'settlement_copperanvil_hold',
    linkedSwordCoastFactionId: 'copperanvil_dwarves',
    aliases: ['commonwealth_copperanvil', 'copperanvil_mountain_kingdom'],
    bannerColorHex: 0xc87538,
    initialStanding: 8,
    initialProsperity: 68,
    initialCorruption: 16,
    baseCamelTariffRate: 0.16,
    heirloomRelicId: 'heirloom_copperanvil_meteor_hammer',
    borderDarkDomainId: 'faction_redfang_orc_legion',
    naturalAllies: ['kingdom_crowncrag_east', 'neutral_clockwork_relic_expedition', 'neutral_steppe_nomad_khanate'],
    naturalRivals: ['faction_redfang_orc_legion', 'faction_cinder_abyss_cult', 'faction_frostbone_troll_clan'],
    frontierWaypoints: [
      { x: -242, z: -148, settlementId: 'settlement_copperanvil_hold' },
      { x: -172, z: -104 },
      { x: -96, z: -58 }
    ]
  },
  {
    id: 'kingdom_greyharbor_south',
    bloc: 'kingdom',
    blocLabelZh: '四大王国',
    name: '灰港海湾自由邦',
    nameEn: 'Free Maritime Principality of Greyharbor',
    leaderName: '海事执政官科林与潮汐议会',
    capitalSettlementId: 'settlement_greyhaven_port',
    linkedSwordCoastFactionId: 'wayfarer_guild',
    aliases: ['concord_emerald_bough', 'greyharbor_principality'],
    bannerColorHex: 0x4b87a8,
    initialStanding: 10,
    initialProsperity: 62,
    initialCorruption: 22,
    baseCamelTariffRate: 0.15,
    heirloomRelicId: 'heirloom_greyharbor_astrolabe_sextant',
    borderDarkDomainId: 'faction_blacksail_pirate_fleet',
    naturalAllies: ['neutral_free_caravan_harbor_league', 'neutral_druidic_grove_circle', 'kingdom_crowncrag_east'],
    naturalRivals: ['faction_blacksail_pirate_fleet', 'faction_sunken_bell_scourge'],
    frontierWaypoints: [
      { x: -254, z: 76, settlementId: 'settlement_greyhaven_port' },
      { x: -148, z: 118 },
      { x: -54, z: 92 }
    ]
  },
  {
    id: 'kingdom_frostspine_north',
    bloc: 'kingdom',
    blocLabelZh: '四大王国',
    name: '霜脊铁荆军政领',
    nameEn: 'Northern Marches of Frostspine',
    leaderName: '罗兰白银统领与伊格纳茨总巡防',
    capitalSettlementId: 'anchor_faction_keep',
    linkedSwordCoastFactionId: 'border_wardens',
    aliases: ['marches_ironthorn', 'silverwatch_order'],
    bannerColorHex: 0x7d95ad,
    initialStanding: 8,
    initialProsperity: 56,
    initialCorruption: 28,
    baseCamelTariffRate: 0.20,
    heirloomRelicId: 'heirloom_frostspine_coldiron_aegis',
    borderDarkDomainId: 'faction_frostbone_troll_clan',
    naturalAllies: ['kingdom_crowncrag_east', 'neutral_astral_monastic_order', 'neutral_steppe_nomad_khanate'],
    naturalRivals: ['faction_frostbone_troll_clan', 'faction_cinder_abyss_cult', 'faction_redfang_orc_legion'],
    frontierWaypoints: [
      { x: 162, z: 146, settlementId: 'anchor_faction_keep' },
      { x: 96, z: -64 },
      { x: 54, z: -192, settlementId: 'settlement_frostpine_outpost' }
    ]
  },

  // --- B. Six Neutral Confederations (六大中立盟邦) ---
  {
    id: 'neutral_steppe_nomad_khanate',
    bloc: 'neutral_confederation',
    blocLabelZh: '六大中立盟邦',
    name: '苍风敕勒游牧帐邦',
    nameEn: 'Azure-Wind Steppe Nomad Khanate',
    leaderName: '金铃驼首巴图尔汗与司风萨满乌兰',
    capitalSettlementId: 'anchor_high_town',
    linkedSwordCoastFactionId: 'wayfarer_guild',
    aliases: ['steppe_nomad_khanate'],
    bannerColorHex: 0xc9964c,
    initialStanding: 6,
    initialProsperity: 58,
    initialCorruption: 20,
    baseCamelTariffRate: 0.14,
    heirloomRelicId: 'heirloom_steppe_golden_camel_bridle',
    borderDarkDomainId: 'faction_redfang_orc_legion',
    naturalAllies: ['neutral_free_caravan_harbor_league', 'kingdom_copperanvil_west', 'kingdom_frostspine_north'],
    naturalRivals: ['faction_redfang_orc_legion', 'faction_frostbone_troll_clan'],
    frontierWaypoints: [
      { x: -124, z: -42 },
      { x: -64, z: 48 },
      { x: 62, z: 88 }
    ]
  },
  {
    id: 'neutral_druidic_grove_circle',
    bloc: 'neutral_confederation',
    blocLabelZh: '六大中立盟邦',
    name: '古橡翡翠德鲁伊环盟',
    nameEn: 'Elder-Oak Emerald Druidic Circle',
    leaderName: '大德鲁伊法尔科苍皮',
    capitalSettlementId: 'settlement_emerald_grove',
    linkedSwordCoastFactionId: 'emerald_circle_druids',
    aliases: ['druidic_grove_circle'],
    bannerColorHex: 0x4f8a5b,
    initialStanding: 8,
    initialProsperity: 65,
    initialCorruption: 19,
    baseCamelTariffRate: 0.15,
    heirloomRelicId: 'heirloom_druidic_skyroot_heartseed',
    borderDarkDomainId: 'faction_cinder_abyss_cult',
    naturalAllies: ['neutral_mistfen_apothecary_coven', 'kingdom_greyharbor_south', 'neutral_astral_monastic_order'],
    naturalRivals: ['faction_cinder_abyss_cult', 'faction_sunken_bell_scourge'],
    frontierWaypoints: [
      { x: 202, z: -24, settlementId: 'settlement_emerald_grove' },
      { x: 128, z: -66 },
      { x: 66, z: -38 }
    ]
  },
  {
    id: 'neutral_astral_monastic_order',
    bloc: 'neutral_confederation',
    blocLabelZh: '六大中立盟邦',
    name: '云顶星穹苦修隐修院',
    nameEn: 'Cloudpeak Astral Monastic Order',
    leaderName: '首席司辰官奥萝拉星轨与静默院主玄穹',
    capitalSettlementId: 'settlement_starfall_observatory',
    linkedSwordCoastFactionId: 'starfall_arcanists',
    aliases: ['astral_monastic_order', 'githyanki_astral_vanguard'],
    bannerColorHex: 0x6b7eb8,
    initialStanding: 5,
    initialProsperity: 63,
    initialCorruption: 17,
    baseCamelTariffRate: 0.16,
    heirloomRelicId: 'heirloom_astral_orrery_chronometer',
    borderDarkDomainId: 'faction_frostbone_troll_clan',
    naturalAllies: ['kingdom_frostspine_north', 'neutral_clockwork_relic_expedition', 'neutral_druidic_grove_circle'],
    naturalRivals: ['faction_cinder_abyss_cult', 'faction_frostbone_troll_clan'],
    frontierWaypoints: [
      { x: 278, z: -182, settlementId: 'settlement_starfall_observatory' },
      { x: 184, z: -214 },
      { x: 94, z: -186 }
    ]
  },
  {
    id: 'neutral_free_caravan_harbor_league',
    bloc: 'neutral_confederation',
    blocLabelZh: '六大中立盟邦',
    name: '灰帆自由行商驿盟',
    nameEn: 'Greysail Free Caravan & Harbor League',
    leaderName: '灰帆大掌柜洛伦佐与莎拉断锚',
    capitalSettlementId: 'settlement_greyhaven_port',
    linkedSwordCoastFactionId: 'wayfarer_guild',
    aliases: ['free_caravan_harbor_league'],
    bannerColorHex: 0xb88b4a,
    initialStanding: 10,
    initialProsperity: 66,
    initialCorruption: 21,
    baseCamelTariffRate: 0.12,
    heirloomRelicId: 'heirloom_greysail_winch_ledger_seal',
    borderDarkDomainId: 'faction_blacksail_pirate_fleet',
    naturalAllies: ['kingdom_greyharbor_south', 'neutral_steppe_nomad_khanate', 'kingdom_crowncrag_east'],
    naturalRivals: ['faction_blacksail_pirate_fleet', 'faction_redfang_orc_legion'],
    frontierWaypoints: [
      { x: -246, z: 82, settlementId: 'settlement_greyhaven_port' },
      { x: -112, z: 144 },
      { x: 118, z: 146, settlementId: 'settlement_goldensheaf_hamlet' }
    ]
  },
  {
    id: 'neutral_mistfen_apothecary_coven',
    bloc: 'neutral_confederation',
    blocLabelZh: '六大中立盟邦',
    name: '迷雾草泽炼金药师泽寨',
    nameEn: 'Mistfen Apothecary & Herbalist Coven',
    leaderName: '百草司药长薇拉与苦艾修女玛格达',
    capitalSettlementId: 'anchor_sunken_abbey',
    linkedSwordCoastFactionId: 'sunken_bell_abbey',
    aliases: ['mistfen_apothecary_coven', 'myconid_spore_circle'],
    bannerColorHex: 0x5d9482,
    initialStanding: 4,
    initialProsperity: 54,
    initialCorruption: 30,
    baseCamelTariffRate: 0.16,
    heirloomRelicId: 'heirloom_mistfen_steam_alembic_censer',
    borderDarkDomainId: 'faction_sunken_bell_scourge',
    naturalAllies: ['neutral_druidic_grove_circle', 'kingdom_greyharbor_south', 'neutral_clockwork_relic_expedition'],
    naturalRivals: ['faction_sunken_bell_scourge', 'faction_cinder_abyss_cult'],
    frontierWaypoints: [
      { x: -158, z: 132, settlementId: 'anchor_sunken_abbey' },
      { x: -132, z: 176 },
      { x: -96, z: 204, settlementId: 'settlement_myconid_grotto' }
    ]
  },
  {
    id: 'neutral_clockwork_relic_expedition',
    bloc: 'neutral_confederation',
    blocLabelZh: '六大中立盟邦',
    name: '秘银发条考古勘探团',
    nameEn: 'Mithril Clockwork Relic Expedition',
    leaderName: '首席机关师赫尔加黑铆与莫尔格长老',
    capitalSettlementId: 'settlement_duergar_foundry',
    linkedSwordCoastFactionId: 'copperanvil_dwarves',
    aliases: ['clockwork_relic_expedition'],
    bannerColorHex: 0x9b8a5e,
    initialStanding: 6,
    initialProsperity: 60,
    initialCorruption: 22,
    baseCamelTariffRate: 0.15,
    heirloomRelicId: 'heirloom_clockwork_mithril_mainspring',
    borderDarkDomainId: 'faction_cinder_abyss_cult',
    naturalAllies: ['kingdom_copperanvil_west', 'neutral_astral_monastic_order', 'neutral_mistfen_apothecary_coven'],
    naturalRivals: ['faction_cinder_abyss_cult', 'faction_redfang_orc_legion'],
    frontierWaypoints: [
      { x: -232, z: -252, settlementId: 'settlement_duergar_foundry' },
      { x: -154, z: -184 },
      { x: -72, z: -128 }
    ]
  },

  // --- C. Five Hostile Dark-Domain Legions (五大敌对暗域军团) ---
  {
    id: 'faction_cinder_abyss_cult',
    bloc: 'hostile_dark_domain',
    blocLabelZh: '五大敌对暗域',
    name: '烬冠深渊火山教团',
    nameEn: 'Cinder-Crown Abyssal Volcano Cult',
    leaderName: '黑曜铁冠大审判长玛尔泽斯',
    capitalSettlementId: 'anchor_abyss_cathedral',
    linkedSwordCoastFactionId: 'cinder_crown_cabal',
    aliases: ['cinder_abyss_cult'],
    bannerColorHex: 0xa83228,
    initialStanding: -45,
    initialProsperity: 18,
    initialCorruption: 82,
    baseCamelTariffRate: 0.45,
    heirloomRelicId: null,
    borderDarkDomainId: 'faction_cinder_abyss_cult',
    naturalAllies: ['faction_sunken_bell_scourge'],
    naturalRivals: [
      'kingdom_crowncrag_east',
      'kingdom_frostspine_north',
      'neutral_druidic_grove_circle',
      'neutral_astral_monastic_order',
      'neutral_clockwork_relic_expedition'
    ],
    frontierWaypoints: []
  },
  {
    id: 'faction_redfang_orc_legion',
    bloc: 'hostile_dark_domain',
    blocLabelZh: '五大敌对暗域',
    name: '赤牙兽人劫掠军团',
    nameEn: 'Redfang Ironjaw Orc Raider Legion',
    leaderName: '铁颚重甲大督军格罗姆什',
    capitalSettlementId: 'anchor_goblin_watch',
    linkedSwordCoastFactionId: 'goblin_raiders',
    aliases: ['ironjaw_orc_raiders', 'redfang_orc_legion'],
    bannerColorHex: 0x9e432e,
    initialStanding: -60,
    initialProsperity: 15,
    initialCorruption: 76,
    baseCamelTariffRate: 0.50,
    heirloomRelicId: null,
    borderDarkDomainId: 'faction_redfang_orc_legion',
    naturalAllies: ['faction_frostbone_troll_clan'],
    naturalRivals: [
      'kingdom_copperanvil_west',
      'neutral_steppe_nomad_khanate',
      'neutral_free_caravan_harbor_league',
      'kingdom_crowncrag_east'
    ],
    frontierWaypoints: []
  },
  {
    id: 'faction_sunken_bell_scourge',
    bloc: 'hostile_dark_domain',
    blocLabelZh: '五大敌对暗域',
    name: '沉钟亡灵天灾骸骨军',
    nameEn: 'Sunken-Bell Undead Scourge Phalanx',
    leaderName: '断头台死骑统帅莫德雷德与丧钟巫妖',
    capitalSettlementId: 'anchor_sunken_abbey',
    linkedSwordCoastFactionId: null,
    aliases: ['undead_sunken_bell_legion', 'sunken_bell_scourge'],
    bannerColorHex: 0x546e6a,
    initialStanding: -70,
    initialProsperity: 10,
    initialCorruption: 85,
    baseCamelTariffRate: 0.55,
    heirloomRelicId: null,
    borderDarkDomainId: 'faction_sunken_bell_scourge',
    naturalAllies: ['faction_cinder_abyss_cult'],
    naturalRivals: [
      'neutral_mistfen_apothecary_coven',
      'neutral_druidic_grove_circle',
      'kingdom_greyharbor_south',
      'kingdom_crowncrag_east'
    ],
    frontierWaypoints: []
  },
  {
    id: 'faction_frostbone_troll_clan',
    bloc: 'hostile_dark_domain',
    blocLabelZh: '五大敌对暗域',
    name: '霜骸雪巨魔与凛冬蛮族',
    nameEn: 'Frostbone Glacial Troll & Wendigo Clan',
    leaderName: '碎骨冰王斯卡尔格与寒霜女巫赫尔薇',
    capitalSettlementId: 'settlement_frostpine_outpost',
    linkedSwordCoastFactionId: null,
    aliases: ['frostbone_titan_cult', 'frostbone_troll_clan'],
    bannerColorHex: 0x5c829e,
    initialStanding: -55,
    initialProsperity: 14,
    initialCorruption: 74,
    baseCamelTariffRate: 0.48,
    heirloomRelicId: null,
    borderDarkDomainId: 'faction_frostbone_troll_clan',
    naturalAllies: ['faction_redfang_orc_legion'],
    naturalRivals: [
      'kingdom_frostspine_north',
      'neutral_astral_monastic_order',
      'kingdom_copperanvil_west',
      'neutral_steppe_nomad_khanate'
    ],
    frontierWaypoints: []
  },
  {
    id: 'faction_blacksail_pirate_fleet',
    bloc: 'hostile_dark_domain',
    blocLabelZh: '五大敌对暗域',
    name: '黑帆海盗火铳私掠舰团',
    nameEn: 'Blacksail Flintlock Privateer Armada',
    leaderName: '黑礁燧发枪大船长范德尔与海妖祭司瑟拉',
    capitalSettlementId: 'dungeon_blackwake_cove',
    linkedSwordCoastFactionId: 'blackwake_syndicate',
    aliases: ['blacksail_pirate_fleet', 'blackwake_freebooters'],
    bannerColorHex: 0x3b5366,
    initialStanding: -35,
    initialProsperity: 24,
    initialCorruption: 68,
    baseCamelTariffRate: 0.40,
    heirloomRelicId: null,
    borderDarkDomainId: 'faction_blacksail_pirate_fleet',
    naturalAllies: [],
    naturalRivals: [
      'kingdom_greyharbor_south',
      'neutral_free_caravan_harbor_league'
    ],
    frontierWaypoints: []
  }
]);

export const FIFTEEN_POWER_DIPLOMACY_MAP = new Map(
  FIFTEEN_POWER_DIPLOMACY_CATALOG.map((p) => [p.id, p])
);

const SWORD_COAST_TO_MACRO_POWER_MAP = Object.freeze({
  wayfarer_guild: 'neutral_free_caravan_harbor_league',
  sunken_bell_abbey: 'neutral_mistfen_apothecary_coven',
  border_wardens: 'kingdom_frostspine_north',
  silver_dawn_inquisition: 'kingdom_crowncrag_east',
  silverwatch_order: 'kingdom_frostspine_north',
  emerald_circle_druids: 'neutral_druidic_grove_circle',
  copperanvil_dwarves: 'kingdom_copperanvil_west',
  starfall_arcanists: 'neutral_astral_monastic_order',
  githyanki_astral_vanguard: 'neutral_astral_monastic_order',
  blackwake_syndicate: 'faction_blacksail_pirate_fleet',
  blackwake_freebooters: 'faction_blacksail_pirate_fleet',
  myconid_spore_choir: 'neutral_mistfen_apothecary_coven',
  myconid_spore_circle: 'neutral_mistfen_apothecary_coven',
  cinder_crown_cabal: 'faction_cinder_abyss_cult',
  goblin_raiders: 'faction_redfang_orc_legion'
});

export function resolveMacroPowerId(rawId) {
  if (!rawId) return null;
  const key = String(rawId).trim();
  if (FIFTEEN_POWER_DIPLOMACY_MAP.has(key)) return key;
  if (SWORD_COAST_TO_MACRO_POWER_MAP[key]) return SWORD_COAST_TO_MACRO_POWER_MAP[key];
  for (const p of FIFTEEN_POWER_DIPLOMACY_CATALOG) {
    if (Array.isArray(p.aliases) && p.aliases.includes(key)) {
      return p.id;
    }
  }
  return null;
}

/* ============================================================================
 * 3. FactionWorldSimulator — Live Patrols, Diplomatic Ripple & Territory Engine
 * ========================================================================== */

export class FactionWorldSimulator {
  constructor(options = {}) {
    this.factions = SWORD_COAST_FACTIONS;
    this.factionMap = SWORD_COAST_FACTION_MAP;
    this.standings = new Map();
    this.unlockedPerkIds = new Map(); // factionId -> Set<rewardId>
    this.settlementOwnership = new Map(); // settlementId -> factionId
    this.diplomaticHistory = [];
    this.elapsedWorldTime = 0;

    // Initialize faction standings & initial rank perks
    for (const fac of this.factions) {
      const initial = Number(options.initialStandings?.[fac.id] ?? fac.initialStanding);
      this.standings.set(fac.id, roundStanding(initial));
      this.unlockedPerkIds.set(fac.id, new Set());
      this._refreshUnlockedPerksForFaction(fac.id);
    }

    // Initialize 18-settlement ownership table
    for (const [settlementId, meta] of Object.entries(SWORD_COAST_SETTLEMENT_ATLAS)) {
      this.settlementOwnership.set(settlementId, meta.defaultOwnerId);
    }

    this._syncedIntercityPolityKeys = new Set();
    this._autoSyncIntercityCaravans = options.autoSyncIntercityCaravans !== false;

    // Initialize 15-Power Diplomatic Standings, Bilateral Matrix, Active Treaties & Prosperity/Corruption Ledger
    this.macroStandings = new Map();
    this.interFactionRelations = new Map();
    this.activeTreaties = new Map(); // powerId -> Set<treatyType>
    this.domainHealthLedger = new Map(); // powerId -> { prosperityIndex, corruptionIndex }
    this._initializeFifteenPowerDiplomacy(options);
    this.implicitRapportEngine = new ImplicitPolityRapportAndPrivilegeEngine();
    this.justiceAndPrisonDirector = new PolityJusticeAndPrisonDirector({
      rapportEngine: this.implicitRapportEngine,
      diplomacySimulator: this
    });

    // Build 14 live 3D road patrol & caravan state objects (with Four-Polity cultural livery & Homestead-safe routing)
    this.patrolSquads = INITIAL_PATROL_BLUEPRINTS.map((bp, index) => {
      const rawWaypoints = bp.waypoints.map((wp) => {
        if (wp.settlementId) {
          const livePos = resolveSettlementWorldPos(wp.settlementId);
          return {
            x: Number(wp.x ?? livePos.x),
            z: Number(wp.z ?? livePos.z),
            y: Number(livePos.y ?? 6.0),
            settlementId: wp.settlementId
          };
        }
        return { x: Number(wp.x), z: Number(wp.z), y: 6.0, settlementId: null };
      });
      const resolvedWaypoints = this._sanitizeWaypointsAroundHomestead(rawWaypoints);
      const polityPalette = resolvePolityCulturalPalette(bp.polityId || bp.factionId);

      // Stagger starting waypoint indices so squads begin distributed across the road network
      const startIdx = index % Math.max(1, resolvedWaypoints.length - 1);
      const p0 = resolvedWaypoints[startIdx];
      const p1 = resolvedWaypoints[Math.min(startIdx + 1, resolvedWaypoints.length - 1)];
      const initYaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);

      return {
        id: bp.id,
        nameZh: bp.nameZh,
        factionId: bp.factionId,
        polityId: polityPalette.polityId,
        polityNameZh: polityPalette.polityNameZh,
        culturalThemeZh: polityPalette.themeZh,
        liveryColors: {
          primaryHex: polityPalette.caravanCanopyHex,
          trimHex: polityPalette.caravanTrimHex,
          guardTabardHex: polityPalette.guardTabardHex
        },
        convoyMode: bp.canTrade ? 'intercity_trade_caravan' : 'faction_garrison_patrol',
        archetype: bp.archetype,
        icon: bp.icon,
        unitCount: bp.unitCount,
        speedMps: bp.speedMps,
        loopMode: bp.loopMode,
        canTrade: bp.canTrade,
        demandsPass: bp.demandsPass,
        hostileToAllConvoys: Boolean(bp.hostileToAllConvoys),
        cargoLootId: bp.cargoLootId,
        waypoints: resolvedWaypoints,
        waypointIndex: startIdx,
        direction: 1,
        segmentProgress: (index * 0.19) % 0.72,
        x: p0.x,
        y: p0.y,
        z: p0.z,
        yaw: initYaw,
        state: 'patrolling', // 'patrolling' | 'halted_at_post' | 'skirmishing' | 'trading' | 'ambushed'
        haltTimer: 0,
        skirmishTimer: 0,
        skirmishOpponentId: null,
        active: true
      };
    });

    if (options.syncIntercityCaravansOnInit && GLOBAL_CONTENT_REGISTRY.proceduralSettlements?.size > 0) {
      this.syncProceduralIntercityCaravans();
    }
  }

  _sanitizeWaypointsAroundHomestead(waypoints = []) {
    if (!Array.isArray(waypoints) || waypoints.length === 0) return [];
    const minX = -35.8;
    const maxX = -13.0;
    const minZ = 4.6;
    const maxZ = 24.4;
    const southDetourZ = 25.8;

    const cleanPts = waypoints.map((wp) => {
      if (!wp) return wp;
      if (wp.x >= minX && wp.x <= maxX && wp.z >= minZ && wp.z <= maxZ) {
        return { ...wp, z: southDetourZ };
      }
      return { ...wp };
    });

    if (cleanPts.length < 2) return cleanPts;
    const out = [cleanPts[0]];
    for (let i = 0; i < cleanPts.length - 1; i++) {
      const a = out[out.length - 1];
      const b = cleanPts[i + 1];
      if (this._segmentHitsBox2D(a.x, a.z, b.x, b.z, minX, maxX, minZ, maxZ)) {
        const eastbound = b.x >= a.x;
        const cornerA = { x: eastbound ? -36.6 : -12.0, z: southDetourZ, y: a.y ?? 6.0, settlementId: null };
        const cornerB = { x: eastbound ? -12.0 : -36.6, z: southDetourZ, y: b.y ?? 6.0, settlementId: null };
        if (Math.hypot(cornerA.x - a.x, cornerA.z - a.z) > 0.6) out.push(cornerA);
        if (Math.hypot(cornerB.x - b.x, cornerB.z - b.z) > 0.6) out.push(cornerB);
      }
      out.push(b);
    }
    return out;
  }

  _segmentHitsBox2D(ax, az, bx, bz, minX, maxX, minZ, maxZ) {
    let t0 = 0.0;
    let t1 = 1.0;
    const dx = bx - ax;
    const dz = bz - az;
    const p = [-dx, dx, -dz, dz];
    const q = [ax - minX, maxX - ax, az - minZ, maxZ - az];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-8) {
        if (q[i] < 0) return false;
      } else {
        const r = q[i] / p[i];
        if (p[i] < 0) {
          if (r > t1) return false;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return false;
          if (r < t1) t1 = r;
        }
      }
    }
    return t0 <= t1;
  }

  _ejectSquadFromHomesteadAndBuildings(squad) {
    if (!squad || !Number.isFinite(squad.x) || !Number.isFinite(squad.z)) return;
    // 1. Strict Sunbend Riverbend Homestead exclusion [-34.5..-14.5] x [5.5..23.5] + caravan margin
    if (squad.x >= -35.8 && squad.x <= -13.2 && squad.z >= 4.4 && squad.z <= 24.6) {
      squad.z = 25.6;
    }
    // 2. Eject outside any dynamically registered concrete building / wall AABBs
    const dynObs = globalThis.__CINDER_V13_DYNAMIC_COLLISION_OBSTACLES__;
    if (Array.isArray(dynObs) && dynObs.length > 0) {
      const pad = 1.15;
      for (let i = 0; i < dynObs.length; i++) {
        const ob = dynObs[i];
        if (!ob) continue;
        if (ob.shape === 'circle') {
          const r = (Number(ob.radius) || 0) + pad;
          const dx = squad.x - ob.x;
          const dz = squad.z - ob.z;
          const dSq = dx * dx + dz * dz;
          if (dSq < r * r) {
            const d = Math.sqrt(dSq) || 0.001;
            squad.x = ob.x + (dx / d) * (r + 0.05);
            squad.z = ob.z + (dz / d) * (r + 0.05);
          }
        } else if (
          squad.x > ob.minX - pad &&
          squad.x < ob.maxX + pad &&
          squad.z > ob.minZ - pad &&
          squad.z < ob.maxZ + pad
        ) {
          const dL = squad.x - (ob.minX - pad);
          const dR = (ob.maxX + pad) - squad.x;
          const dN = squad.z - (ob.minZ - pad);
          const dS = (ob.maxZ + pad) - squad.z;
          const m = Math.min(dL, dR, dN, dS);
          if (m === dL) squad.x = ob.minX - pad - 0.05;
          else if (m === dR) squad.x = ob.maxX + pad + 0.05;
          else if (m === dN) squad.z = ob.minZ - pad - 0.05;
          else squad.z = ob.maxZ + pad + 0.05;
        }
      }
    }
  }

  /**
   * Generates & registers Four-Polity Inter-City Camel & Carriage Trade Caravans
   * connecting each Polity's Grand City capital with its Market Towns via safe gate staging plazas.
   */
  syncProceduralIntercityCaravans(customSettlements = null) {
    const sourceList = Array.isArray(customSettlements)
      ? customSettlements
      : Array.from(GLOBAL_CONTENT_REGISTRY.proceduralSettlements?.values?.() || []);
    if (sourceList.length === 0) return [];

    const polityArchetypeMap = {
      kingdom_morningstar: {
        factionId: 'wayfarer_guild',
        archetype: 'merchant_heavy_caravan',
        nameSuffixZh: '皇家蓝金城际商驼马车队',
        convoyAnimals: 'pack_camels_and_royal_carriage',
        cargoLootId: 'comm_ravencrown_velvet_brocade'
      },
      commonwealth_copperanvil: {
        factionId: 'copperanvil_dwarves',
        archetype: 'dwarf_ore_convoy',
        nameSuffixZh: '赤铜深铁重装矿脉驼车队',
        convoyAnimals: 'armored_pack_mules_and_ore_wagon',
        cargoLootId: 'comm_raw_mithral_ore'
      },
      concord_emerald_bough: {
        factionId: 'emerald_circle_druids',
        archetype: 'druid_stag_rangers',
        nameSuffixZh: '翠绿银白林间灵蜜行商队',
        convoyAnimals: 'sylvan_pack_stags_and_caravan',
        cargoLootId: 'comm_millennial_oak_honey'
      },
      marches_ironthorn: {
        factionId: 'silver_dawn_inquisition',
        archetype: 'inquisitor_justiciar_patrol',
        nameSuffixZh: '暗红玄黑军政补给商驼队',
        convoyAnimals: 'ironclad_pack_camels_and_supply_wagon',
        cargoLootId: 'comm_refined_cold_iron_ingot'
      }
    };

    const newlyAdded = [];
    for (const polityId of Object.keys(FOUR_POLITY_CULTURAL_PALETTES)) {
      const owned = sourceList.filter((s) => s && s.polityId === polityId && s.worldPos);
      if (owned.length < 2) continue;
      const capital =
        owned.find((s) => s.settlementType === 'grand_city') ||
        owned.find((s) => s.settlementType === 'border_citadel') ||
        owned[0];
      const partner =
        owned.find((s) => s.id !== capital.id && s.settlementType === 'market_town') ||
        owned.find((s) => s.id !== capital.id);
      if (!capital || !partner) continue;

      const routeId = `patrol_intercity_${polityId}_${capital.id}_to_${partner.id}`;
      if (this._syncedIntercityPolityKeys.has(routeId) || this.patrolSquads.some((sq) => sq.id === routeId)) {
        continue;
      }
      this._syncedIntercityPolityKeys.add(routeId);

      const palette = FOUR_POLITY_CULTURAL_PALETTES[polityId];
      const meta = polityArchetypeMap[polityId];
      // Stage caravan terminals strictly outside the South Gate (+Z) open apron of both settlements!
      const capStagingZ = Number(capital.worldPos.z) + Number(capital.footprintRadius || 52) + 5.5;
      const partStagingZ = Number(partner.worldPos.z) + Number(partner.footprintRadius || 36) + 5.5;
      const midX = Number(((capital.worldPos.x + partner.worldPos.x) * 0.5).toFixed(1));
      const midZ = Number(((capStagingZ + partStagingZ) * 0.5).toFixed(1));

      const waypoints = this._sanitizeWaypointsAroundHomestead([
        { x: Number(capital.worldPos.x), y: Number(capital.worldPos.y ?? 6.5), z: capStagingZ, settlementId: capital.id },
        { x: midX, y: Number(((capital.worldPos.y + partner.worldPos.y) * 0.5).toFixed(2)), z: midZ, settlementId: null },
        { x: Number(partner.worldPos.x), y: Number(partner.worldPos.y ?? 6.5), z: partStagingZ, settlementId: partner.id }
      ]);

      const p0 = waypoints[0];
      const p1 = waypoints[1] || waypoints[0];
      const squad = {
        id: routeId,
        nameZh: `${palette.polityNameZh}${meta.nameSuffixZh}`,
        factionId: meta.factionId,
        polityId,
        polityNameZh: palette.polityNameZh,
        culturalThemeZh: palette.themeZh,
        liveryColors: {
          primaryHex: palette.caravanCanopyHex,
          trimHex: palette.caravanTrimHex,
          guardTabardHex: palette.guardTabardHex
        },
        convoyMode: 'intercity_camel_and_wagon_caravan',
        convoyAnimals: meta.convoyAnimals,
        originSettlementId: capital.id,
        destinationSettlementId: partner.id,
        archetype: meta.archetype,
        icon: FACTION_ICON_KEYS.PACK,
        unitCount: 5,
        speedMps: 2.3,
        loopMode: 'pingpong',
        canTrade: true,
        demandsPass: false,
        hostileToAllConvoys: false,
        cargoLootId: meta.cargoLootId,
        waypoints,
        waypointIndex: 0,
        direction: 1,
        segmentProgress: 0.15,
        x: p0.x,
        y: p0.y,
        z: p0.z,
        yaw: Math.atan2(p1.x - p0.x, p1.z - p0.z),
        state: 'patrolling',
        haltTimer: 0,
        skirmishTimer: 0,
        skirmishOpponentId: null,
        active: true
      };
      this._ejectSquadFromHomesteadAndBuildings(squad);
      this.patrolSquads.push(squad);
      newlyAdded.push(squad);
    }
    return newlyAdded;
  }

  /* ------------------------------------------------------------------------
   * Standing, Rank Tier Perks & Diplomatic Ripple Matrix
   * ---------------------------------------------------------------------- */

  getStanding(factionId) {
    return this.standings.get(factionId) ?? 0;
  }

  getStandingLabel(standing) {
    if (standing >= 70) return '生死盟誓';
    if (standing >= 45) return '崇敬盟友';
    if (standing >= 20) return '友善互信';
    if (standing >= -10) return '中立审视';
    if (standing >= -40) return '戒备排斥';
    return '死敌追剿';
  }

  getUnlockedPerks(factionId) {
    const fac = this.factionMap.get(factionId);
    if (!fac) return [];
    const cur = this.getStanding(factionId);
    return fac.rankRewards.filter((rw) => cur >= rw.threshold);
  }

  hasSafeConductWith(factionId, inventoryItemIds = []) {
    if (factionId === 'goblin_raiders') return false;
    const fac = this.factionMap.get(factionId);
    if (!fac) return true;
    if (this.getStanding(factionId) >= FACTION_RANK_TIERS[0].threshold) {
      return true;
    }
    if (Array.isArray(inventoryItemIds) && inventoryItemIds.includes(fac.safeConductPassId)) {
      return true;
    }
    return false;
  }

  getMerchantPriceMultiplier(factionId) {
    const macroId = resolveMacroPowerId(factionId);
    const standing = this.factionMap.has(factionId)
      ? this.getStanding(factionId)
      : (macroId ? this.getMacroStanding(macroId) : 0);
    let mult = 1.0;
    if (standing >= 70) mult = 0.78;
    else if (standing >= 45) mult = 0.82;
    else if (standing >= 20) mult = 0.85;
    else if (standing <= -20) mult = 1.25;

    if (macroId && this.activeTreaties?.has(macroId)) {
      const signed = this.activeTreaties.get(macroId);
      if (signed.has(DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT)) {
        mult -= DIPLOMATIC_TREATY_CATALOG[DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT].merchantDiscountBonus;
      }
      if (signed.has(DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD)) {
        mult -= DIPLOMATIC_TREATY_CATALOG[DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD].merchantDiscountBonus;
      }
    }
    return Number(clamp(mult, 0.65, 1.35).toFixed(2));
  }

  _refreshUnlockedPerksForFaction(factionId) {
    const fac = this.factionMap.get(factionId);
    if (!fac) return { newlyUnlocked: [], revoked: [] };
    const standing = this.getStanding(factionId);
    const prevSet = this.unlockedPerkIds.get(factionId) || new Set();
    const nextSet = new Set();
    const newlyUnlocked = [];
    const revoked = [];

    for (const rw of fac.rankRewards) {
      if (standing >= rw.threshold) {
        nextSet.add(rw.id);
        if (!prevSet.has(rw.id)) {
          newlyUnlocked.push({ factionId, ...rw });
        }
      } else if (prevSet.has(rw.id)) {
        revoked.push({ factionId, ...rw });
      }
    }

    this.unlockedPerkIds.set(factionId, nextSet);
    return { newlyUnlocked, revoked };
  }

  /**
   * Adjusts standing with `factionId` by `delta`, automatically applying diplomatic ripple:
   *   +25% spillover to `allies`
   *   -35% spillover to `rivals`
   * Unlocks/updates 3 tiers of rank perks (>= 20, >= 45, >= 70) and evaluates contested territory flips.
   */
  adjustStanding(factionId, delta, reason = 'world_action') {
    const fac = this.factionMap.get(factionId);
    if (!fac) {
      throw new Error(`[FactionWorldSimulator] Unknown factionId: ${factionId}`);
    }

    const numericDelta = Number(delta || 0);
    const previousStanding = this.getStanding(factionId);
    const newStanding = roundStanding(previousStanding + numericDelta);
    this.standings.set(factionId, newStanding);

    const newlyUnlockedPerks = [];
    const revokedPerks = [];
    const primaryPerks = this._refreshUnlockedPerksForFaction(factionId);
    newlyUnlockedPerks.push(...primaryPerks.newlyUnlocked);
    revokedPerks.push(...primaryPerks.revoked);

    const spilloverChanges = [];

    // +25% Diplomatic Spillover to Allies
    for (const allyId of fac.allies) {
      if (!this.factionMap.has(allyId)) continue;
      const allyDelta = Number((numericDelta * DIPLOMATIC_SPILLOVER_RATES.ALLY_BONUS_RATIO).toFixed(2));
      if (allyDelta === 0) continue;
      const prevAlly = this.getStanding(allyId);
      const nextAlly = roundStanding(prevAlly + allyDelta);
      this.standings.set(allyId, nextAlly);
      const perkDiff = this._refreshUnlockedPerksForFaction(allyId);
      newlyUnlockedPerks.push(...perkDiff.newlyUnlocked);
      revokedPerks.push(...perkDiff.revoked);
      spilloverChanges.push({
        factionId: allyId,
        factionName: this.factionMap.get(allyId).name,
        relation: 'ally',
        delta: allyDelta,
        previousStanding: prevAlly,
        newStanding: nextAlly
      });
    }

    // -35% Diplomatic Spillover to Rivals
    for (const rivalId of fac.rivals) {
      if (!this.factionMap.has(rivalId)) continue;
      const rivalDelta = Number((numericDelta * DIPLOMATIC_SPILLOVER_RATES.RIVAL_PENALTY_RATIO).toFixed(2));
      if (rivalDelta === 0) continue;
      const prevRival = this.getStanding(rivalId);
      const nextRival = roundStanding(prevRival + rivalDelta);
      this.standings.set(rivalId, nextRival);
      const perkDiff = this._refreshUnlockedPerksForFaction(rivalId);
      newlyUnlockedPerks.push(...perkDiff.newlyUnlocked);
      revokedPerks.push(...perkDiff.revoked);
      spilloverChanges.push({
        factionId: rivalId,
        factionName: this.factionMap.get(rivalId).name,
        relation: 'rival',
        delta: rivalDelta,
        previousStanding: prevRival,
        newStanding: nextRival
      });
    }

    // Evaluate contested territory ownership flips
    const flippedTerritories = this._evaluateContestedTerritoryFlips(reason);

    // Synchronize 10-faction ripple into the 15-Power Macro Diplomacy & Prosperity/Corruption Ledger
    const linkedMacroId = resolveMacroPowerId(factionId);
    if (linkedMacroId && this.macroStandings) {
      this._syncMacroStandingFromLegacyDelta(linkedMacroId, numericDelta, reason);
    }

    const record = {
      factionId,
      factionName: fac.name,
      linkedMacroPowerId: linkedMacroId,
      previousStanding,
      newStanding,
      appliedDelta: Number((newStanding - previousStanding).toFixed(2)),
      reason,
      spilloverChanges,
      newlyUnlockedPerks,
      revokedPerks,
      flippedTerritories,
      worldTime: this.elapsedWorldTime
    };

    this.diplomaticHistory.push(record);
    return record;
  }

  /**
   * Flips contested territory ownership when a contending faction gains decisive standing superiority
   * (standing >= 35 and leads current owner by >= 18 points).
   */
  _evaluateContestedTerritoryFlips(reason = 'diplomatic_shift') {
    const flips = [];

    for (const [settlementId, meta] of Object.entries(SWORD_COAST_SETTLEMENT_ATLAS)) {
      if (!Array.isArray(meta.contestedBy) || meta.contestedBy.length < 2) continue;

      const currentOwnerId = this.settlementOwnership.get(settlementId) || meta.defaultOwnerId;
      const currentOwnerStanding = this.getStanding(currentOwnerId);

      let bestCandidateId = currentOwnerId;
      let bestStanding = currentOwnerStanding;

      for (const contenderId of meta.contestedBy) {
        const s = this.getStanding(contenderId);
        if (s > bestStanding) {
          bestStanding = s;
          bestCandidateId = contenderId;
        }
      }

      if (
        bestCandidateId !== currentOwnerId &&
        bestStanding >= 35 &&
        bestStanding - currentOwnerStanding >= 18
      ) {
        this.settlementOwnership.set(settlementId, bestCandidateId);

        // Sync controlledSettlementIds on both FactionTerritoryBase instances
        const prevFac = this.factionMap.get(currentOwnerId);
        const nextFac = this.factionMap.get(bestCandidateId);
        if (prevFac) {
          prevFac.controlledSettlementIds = prevFac.controlledSettlementIds.filter((id) => id !== settlementId);
        }
        if (nextFac && !nextFac.controlledSettlementIds.includes(settlementId)) {
          nextFac.controlledSettlementIds.push(settlementId);
        }

        flips.push({
          settlementId,
          settlementName: meta.nameZh,
          previousOwnerId: currentOwnerId,
          previousOwnerName: prevFac?.name || currentOwnerId,
          newOwnerId: bestCandidateId,
          newOwnerName: nextFac?.name || bestCandidateId,
          triggerReason: reason
        });
      }
    }

    return flips;
  }

  /* ------------------------------------------------------------------------
   * Live 3D Road Patrols & Merchant Caravan Simulation
   * ---------------------------------------------------------------------- */

  /**
   * Advances all 14 road patrols and merchant caravans in 3D space along multi-point road splines.
   * Updates each squad's `{ x, y, z, yaw, state }` and triggers organic road skirmishes when rival squads cross paths.
   */
  updatePatrols(dt, getWalkableY = null) {
    const stepDt = clamp(Number(dt ?? 0.016), 0.0, 2.0);
    if (
      this._autoSyncIntercityCaravans &&
      this._syncedIntercityPolityKeys.size === 0 &&
      GLOBAL_CONTENT_REGISTRY.proceduralSettlements?.size > 0
    ) {
      this.syncProceduralIntercityCaravans();
    }
    if (stepDt <= 0) return this.patrolSquads;

    this.elapsedWorldTime += stepDt;

    for (const squad of this.patrolSquads) {
      if (!squad.active || squad.state === 'ambushed' || squad.state === 'trading') {
        if (typeof getWalkableY === 'function') {
          const sampledY = Number(getWalkableY(squad.x, squad.z));
          if (Number.isFinite(sampledY)) squad.y = sampledY;
        }
        continue;
      }

      // Resolve ongoing road skirmish countdown
      if (squad.state === 'skirmishing') {
        squad.skirmishTimer -= stepDt;
        if (squad.skirmishTimer <= 0) {
          squad.state = 'patrolling';
          squad.skirmishTimer = 0;
          squad.skirmishOpponentId = null;
        }
        continue;
      }

      // Resolve brief waypoint inspection/rest halt at settlements
      if (squad.state === 'halted_at_post') {
        squad.haltTimer -= stepDt;
        if (squad.haltTimer <= 0) {
          squad.state = 'patrolling';
          squad.haltTimer = 0;
        }
        continue;
      }

      // Advance along current waypoint segment
      const wps = squad.waypoints;
      if (!wps || wps.length < 2) continue;

      let nextIdx = squad.waypointIndex + squad.direction;
      if (nextIdx >= wps.length || nextIdx < 0) {
        if (squad.loopMode === 'loop') {
          nextIdx = (squad.waypointIndex + 1) % wps.length;
          squad.direction = 1;
        } else {
          squad.direction *= -1;
          nextIdx = clamp(squad.waypointIndex + squad.direction, 0, wps.length - 1);
        }
      }

      const a = wps[squad.waypointIndex];
      const b = wps[nextIdx];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const segLen = Math.max(0.5, Math.hypot(dx, dz));

      squad.yaw = Math.atan2(dx, dz);
      squad.segmentProgress += (squad.speedMps * stepDt) / segLen;

      while (squad.segmentProgress >= 1.0) {
        squad.segmentProgress -= 1.0;
        squad.waypointIndex = nextIdx;

        // Brief halt if arriving at a named settlement post
        const arrivedWp = wps[squad.waypointIndex];
        if (arrivedWp.settlementId) {
          squad.x = arrivedWp.x;
          squad.z = arrivedWp.z;
          squad.state = 'halted_at_post';
          squad.haltTimer = 2.5;
          squad.segmentProgress = 0;
          break;
        }

        nextIdx = squad.waypointIndex + squad.direction;
        if (nextIdx >= wps.length || nextIdx < 0) {
          if (squad.loopMode === 'loop') {
            nextIdx = (squad.waypointIndex + 1) % wps.length;
            squad.direction = 1;
          } else {
            squad.direction *= -1;
            nextIdx = clamp(squad.waypointIndex + squad.direction, 0, wps.length - 1);
          }
        }
      }

      if (squad.state === 'patrolling') {
        const curA = wps[squad.waypointIndex];
        let curNextIdx = squad.waypointIndex + squad.direction;
        if (curNextIdx >= wps.length || curNextIdx < 0) {
          curNextIdx = squad.loopMode === 'loop' ? 0 : clamp(squad.waypointIndex - squad.direction, 0, wps.length - 1);
        }
        const curB = wps[curNextIdx];
        const t = clamp(squad.segmentProgress, 0, 1);
        squad.x = curA.x + (curB.x - curA.x) * t;
        squad.z = curA.z + (curB.z - curA.z) * t;
        squad.yaw = Math.atan2(curB.x - curA.x, curB.z - curA.z);

        const interpY = (curA.y ?? 6.0) + ((curB.y ?? 6.0) - (curA.y ?? 6.0)) * t;
        if (typeof getWalkableY === 'function') {
          const sampledY = Number(getWalkableY(squad.x, squad.z));
          squad.y = Number.isFinite(sampledY) ? sampledY : interpY;
        } else {
          squad.y = interpY;
        }
      } else if (typeof getWalkableY === 'function') {
        const sampledY = Number(getWalkableY(squad.x, squad.z));
        if (Number.isFinite(sampledY)) squad.y = sampledY;
      }
      this._ejectSquadFromHomesteadAndBuildings(squad);
      if (typeof getWalkableY === 'function') {
        const safeY = Number(getWalkableY(squad.x, squad.z));
        if (Number.isFinite(safeY)) squad.y = safeY;
      }
    }

    // Detect dynamic road skirmishes between rival or raider squads within 16m
    this._detectRoadSkirmishes();

    return this.patrolSquads;
  }

  _areSquadsHostile(squadA, squadB) {
    if (squadA.factionId === squadB.factionId) return false;
    if (squadA.hostileToAllConvoys || squadB.hostileToAllConvoys) return true;
    const facA = this.factionMap.get(squadA.factionId);
    if (facA && facA.rivals.includes(squadB.factionId)) return true;
    const facB = this.factionMap.get(squadB.factionId);
    if (facB && facB.rivals.includes(squadA.factionId)) return true;
    return false;
  }

  _detectRoadSkirmishes() {
    const count = this.patrolSquads.length;
    for (let i = 0; i < count; i++) {
      const a = this.patrolSquads[i];
      if (!a.active || a.state !== 'patrolling') continue;
      for (let j = i + 1; j < count; j++) {
        const b = this.patrolSquads[j];
        if (!b.active || b.state !== 'patrolling') continue;
        if (!this._areSquadsHostile(a, b)) continue;

        const dist = Math.hypot(a.x - b.x, a.z - b.z);
        if (dist <= 16.0) {
          a.state = 'skirmishing';
          b.state = 'skirmishing';
          a.skirmishTimer = 14.0;
          b.skirmishTimer = 14.0;
          a.skirmishOpponentId = b.id;
          b.skirmishOpponentId = a.id;
          a.yaw = Math.atan2(b.x - a.x, b.z - a.z);
          b.yaw = Math.atan2(a.x - b.x, a.z - b.z);
          break;
        }
      }
    }
  }

  getNearbyPatrols(wx, wz, radius = 28.0) {
    return this.patrolSquads
      .filter((sq) => sq.active && Math.hypot(sq.x - wx, sq.z - wz) <= radius)
      .map((sq) => ({
        ...sq,
        distance: Number(Math.hypot(sq.x - wx, sq.z - wz).toFixed(2)),
        factionStanding: this.getStanding(sq.factionId),
        alliedReinforcementReady: this.getStanding(sq.factionId) >= FACTION_RANK_TIERS[1].threshold
      }))
      .sort((a, b) => a.distance - b.distance);
  }

  /**
   * Player Road Encounter Interaction Handler:
   * Supports 'trade', 'demand_pass', 'assist_skirmish', and 'ambush'.
   */
  interactWithPatrol(squadId, actionType, playerContext = {}) {
    const squad = this.patrolSquads.find((s) => s.id === squadId);
    if (!squad) {
      return { ok: false, reason: 'unknown_patrol_squad' };
    }

    const fac = this.factionMap.get(squad.factionId) || null;
    const inventoryItems = playerContext.inventoryItemIds || [];

    if (actionType === 'trade') {
      if (!squad.canTrade || squad.hostileToAllConvoys) {
        return {
          ok: false,
          squadId,
          messageZh: `${squad.nameZh}拒绝与陌生旅人交易，手按兵刃保持戒备。`
        };
      }
      const priceMultiplier = this.getMerchantPriceMultiplier(squad.factionId);
      return {
        ok: true,
        squadId,
        actionType: 'trade',
        factionId: squad.factionId,
        priceMultiplier,
        specialtyZh: fac?.tradeSpecialty || '行军补给',
        featuredItemId: squad.cargoLootId,
        messageZh:
          priceMultiplier < 1.0
            ? `${squad.nameZh}认出了盟友徽记，向你敞开随车货箱并给予折扣优待。`
            : `${squad.nameZh}停下骡车，同意在路边清点随车物资与你交易。`
      };
    }

    if (actionType === 'demand_pass') {
      const granted = this.hasSafeConductWith(squad.factionId, inventoryItems);
      return {
        ok: granted,
        squadId,
        actionType: 'demand_pass',
        factionId: squad.factionId,
        safeConductPassId: fac?.safeConductPassId || null,
        messageZh: granted
          ? `${squad.nameZh}核验了你的阵营声望与通行信物，侧身让开道路并告知前方路况。`
          : `${squad.nameZh}横戟拦路：需声望达到 20 或出示阵营通行令方可免检放行。`
      };
    }

    if (actionType === 'assist_skirmish') {
      squad.state = 'patrolling';
      squad.skirmishTimer = 0;
      const opp = this.patrolSquads.find((s) => s.id === squad.skirmishOpponentId);
      if (opp) {
        opp.state = 'patrolling';
        opp.skirmishTimer = 0;
        opp.skirmishOpponentId = null;
      }
      squad.skirmishOpponentId = null;

      let diplomaticOutcome = null;
      if (fac) {
        diplomaticOutcome = this.adjustStanding(
          squad.factionId,
          15,
          `协助${squad.nameZh}击退道路伏兵`
        );
      }
      return {
        ok: true,
        squadId,
        actionType: 'assist_skirmish',
        rewardItemId: squad.cargoLootId,
        diplomaticOutcome,
        messageZh: `你协助${squad.nameZh}肃清了道路截杀，队长向你致谢并奉上随车酬礼。`
      };
    }

    if (actionType === 'ambush') {
      squad.state = 'ambushed';
      let diplomaticOutcome = null;
      if (fac) {
        diplomaticOutcome = this.adjustStanding(
          squad.factionId,
          -25,
          `在野外官道伏击${squad.nameZh}`
        );
      }
      return {
        ok: true,
        squadId,
        actionType: 'ambush',
        lootedItemId: squad.cargoLootId,
        diplomaticOutcome,
        messageZh: `你突袭了${squad.nameZh}并夺取押运货匣，该阵营及其盟友已将你的恶名传遍驿路！`
      };
    }

    return { ok: false, squadId, reason: `unsupported_action:${actionType}` };
  }

  /* ------------------------------------------------------------------------
   * Spatial Sphere-of-Influence Lookup & World Map Polygon Overlays
   * ---------------------------------------------------------------------- */

  /**
   * Computes the dominant faction sphere-of-influence at world coordinate `(wx, wz)`.
   * Incorporates both base `territoryCenters` and live `settlementOwnership` flips.
   */
  getDominantFactionAt(wx, wz) {
    let bestFaction = null;
    let secondBestScore = 0;
    let bestScore = 0;
    let nearestSettlementId = null;
    let nearestSettlementDist = Infinity;

    // 1. Evaluate all 18 settlements using live dynamic ownership
    const factionScores = new Map();
    for (const [settlementId, meta] of Object.entries(SWORD_COAST_SETTLEMENT_ATLAS)) {
      const pos = resolveSettlementWorldPos(settlementId);
      const ownerId = this.settlementOwnership.get(settlementId) || meta.defaultOwnerId;
      const dist = Math.hypot(wx - pos.x, wz - pos.z);
      const effectiveRadius = (pos.radius || 54) * 1.85;

      if (dist < nearestSettlementDist) {
        nearestSettlementDist = dist;
        nearestSettlementId = settlementId;
      }

      if (dist <= effectiveRadius) {
        const normalized = 1.0 - dist / effectiveRadius;
        const standingWeight = 1.0 + clamp(this.getStanding(ownerId), -50, 80) * 0.0025;
        const score = normalized * standingWeight;
        factionScores.set(ownerId, Math.max(factionScores.get(ownerId) || 0, score));
      }
    }

    // 2. Evaluate explicit FactionTerritoryBase territoryCenters
    for (const fac of this.factions) {
      for (const tc of fac.territoryCenters) {
        const activeOwner = tc.settlementId
          ? this.settlementOwnership.get(tc.settlementId) || fac.id
          : fac.id;
        const radius = Number(tc.radius || 90);
        const dist = Math.hypot(wx - tc.x, wz - tc.z);
        if (dist <= radius) {
          const normalized = 1.0 - dist / radius;
          const standingWeight = 1.0 + clamp(this.getStanding(activeOwner), -50, 80) * 0.0025;
          const score = normalized * standingWeight;
          factionScores.set(activeOwner, Math.max(factionScores.get(activeOwner) || 0, score));
        }
      }
    }

    for (const [facId, score] of factionScores.entries()) {
      const fac = this.factionMap.get(facId);
      if (!fac) continue;
      if (score > bestScore) {
        secondBestScore = bestScore;
        bestScore = score;
        bestFaction = fac;
      } else if (score > secondBestScore) {
        secondBestScore = score;
      }
    }

    if (!bestFaction || bestScore <= 0.001) {
      return null;
    }

    const standing = this.getStanding(bestFaction.id);
    const settlementMeta = nearestSettlementId ? SWORD_COAST_SETTLEMENT_ATLAS[nearestSettlementId] : null;
    const isContested =
      Boolean(secondBestScore > 0.25 && bestScore - secondBestScore < 0.22) ||
      Boolean(settlementMeta && settlementMeta.contestedBy.length >= 2 && nearestSettlementDist <= 85);

    return {
      factionId: bestFaction.id,
      factionName: bestFaction.name,
      factionNameEn: bestFaction.nameEn,
      icon: bestFaction.icon,
      bannerColorHex: bestFaction.bannerColorHex,
      bannerColorCss: hexToCss(bestFaction.bannerColorHex),
      standing,
      standingLabel: this.getStandingLabel(standing),
      influenceScore: Number(bestScore.toFixed(3)),
      isContested,
      safeConductGranted: this.hasSafeConductWith(bestFaction.id),
      nearestSettlementId,
      nearestSettlementName: settlementMeta?.nameZh || nearestSettlementId,
      unlockedPerks: this.getUnlockedPerks(bestFaction.id)
    };
  }

  /**
   * Generates Voronoi-clipped 2D world-space territory polygons (`points: [{ x, z }]`),
   * color palettes, contested border indicators, and diplomatic summaries for the World Map & HUD banners.
   */
  getTerritoryPolygonsForMap(vertexCount = 18) {
    const activeCenters = [];

    // Gather primary territorial anchors reflecting live settlement flips
    for (const fac of this.factions) {
      const ownedSettlements = [];
      for (const [sId, ownerId] of this.settlementOwnership.entries()) {
        if (ownerId === fac.id) ownedSettlements.push(sId);
      }

      // Compute primary hull center from capital + active territoryCenters
      for (const tc of fac.territoryCenters) {
        const effectiveOwnerId = tc.settlementId
          ? this.settlementOwnership.get(tc.settlementId) || fac.id
          : fac.id;
        if (effectiveOwnerId !== fac.id) continue;
        activeCenters.push({
          factionId: fac.id,
          x: tc.x,
          z: tc.z,
          radius: Number(tc.radius || 92),
          settlementId: tc.settlementId || fac.capitalSettlementId
        });
      }

      // Include any newly flipped contested settlements not in original territoryCenters
      for (const sId of ownedSettlements) {
        const alreadyCovered = activeCenters.some(
          (c) => c.factionId === fac.id && c.settlementId === sId
        );
        if (!alreadyCovered) {
          const pos = resolveSettlementWorldPos(sId);
          activeCenters.push({
            factionId: fac.id,
            x: pos.x,
            z: pos.z,
            radius: Math.max(72, (pos.radius || 50) * 1.45),
            settlementId: sId
          });
        }
      }
    }

    const polygons = [];
    const samples = Math.max(8, vertexCount | 0);

    for (const center of activeCenters) {
      const fac = this.factionMap.get(center.factionId);
      if (!fac) continue;

      const points = [];
      for (let k = 0; k < samples; k++) {
        const angle = (k / samples) * Math.PI * 2;
        const dirX = Math.cos(angle);
        const dirZ = Math.sin(angle);
        let maxR = center.radius;

        // Clip against neighboring rival/other faction centers along ray (half-plane Voronoi bisector)
        for (const other of activeCenters) {
          if (other.factionId === center.factionId) continue;
          const vx = other.x - center.x;
          const vz = other.z - center.z;
          const distCenters = Math.hypot(vx, vz);
          if (distCenters < 1e-3 || distCenters > center.radius + other.radius) continue;

          const proj = vx * dirX + vz * dirZ;
          if (proj > 0) {
            // Weighted bisector plane distance along (vx, vz)
            const midDist =
              (distCenters * distCenters + center.radius * center.radius - other.radius * other.radius) /
              (2 * distCenters);
            const cosTheta = proj / distCenters;
            if (cosTheta > 0.12) {
              const clippedR = clamp(midDist / cosTheta, 24, center.radius);
              if (clippedR < maxR) maxR = clippedR;
            }
          }
        }

        points.push({
          x: Number((center.x + dirX * maxR).toFixed(2)),
          z: Number((center.z + dirZ * maxR).toFixed(2))
        });
      }

      const standing = this.getStanding(fac.id);
      const controlledIds = [];
      for (const [sId, ownerId] of this.settlementOwnership.entries()) {
        if (ownerId === fac.id) controlledIds.push(sId);
      }

      const settlementMeta = center.settlementId ? SWORD_COAST_SETTLEMENT_ATLAS[center.settlementId] : null;
      const isContestedZone = Boolean(
        settlementMeta && Array.isArray(settlementMeta.contestedBy) && settlementMeta.contestedBy.length >= 2
      );

      polygons.push({
        polygonId: `poly_${fac.id}_${center.settlementId || polygons.length}`,
        factionId: fac.id,
        factionName: fac.name,
        factionNameEn: fac.nameEn,
        icon: fac.icon,
        bannerColorHex: fac.bannerColorHex,
        strokeColorCss: hexToCss(fac.bannerColorHex),
        fillColorRgba: hexToRgba(fac.bannerColorHex, isContestedZone ? 0.30 : 0.22),
        centroid: { x: center.x, z: center.z },
        settlementId: center.settlementId,
        settlementName: settlementMeta?.nameZh || center.settlementId,
        isContested: isContestedZone,
        controlledSettlementIds: controlledIds,
        standing,
        standingLabel: this.getStandingLabel(standing),
        unlockedTierCount: this.getUnlockedPerks(fac.id).length,
        allies: [...fac.allies],
        rivals: [...fac.rivals],
        points
      });
    }

    return polygons;
  }

  /**
   * Returns a full diplomatic matrix overview for UI Diplomacy Ledgers & Endgame Alliance Tallies.
   */
  getDiplomaticSummaryMatrix() {
    return this.factions.map((fac) => {
      const standing = this.getStanding(fac.id);
      const unlocked = this.getUnlockedPerks(fac.id);
      const controlled = [];
      for (const [sId, ownerId] of this.settlementOwnership.entries()) {
        if (ownerId === fac.id) controlled.push(sId);
      }
      return {
        factionId: fac.id,
        name: fac.name,
        nameEn: fac.nameEn,
        icon: fac.icon,
        bannerColorHex: fac.bannerColorHex,
        bannerColorCss: hexToCss(fac.bannerColorHex),
        leaderName: fac.leaderName,
        leaderTitle: fac.leaderTitle,
        capitalSettlementId: fac.capitalSettlementId,
        controlledSettlementIds: controlled,
        standing,
        standingLabel: this.getStandingLabel(standing),
        discountMultiplier: this.getMerchantPriceMultiplier(fac.id),
        safeConductActive: standing >= FACTION_RANK_TIERS[0].threshold,
        patrolSupportActive: standing >= FACTION_RANK_TIERS[1].threshold,
        siegeOathPledged: standing >= FACTION_RANK_TIERS[2].threshold,
        unlockedPerks: unlocked,
        allies: [...fac.allies],
        rivals: [...fac.rivals]
      };
    });
  }

  /* ------------------------------------------------------------------------
   * 15-Power Dynamic Diplomacy, Treaties, Prosperity & Corruption Engine
   * (4 Major Kingdoms + 6 Neutral Confederations + 5 Hostile Dark Domains)
   * ---------------------------------------------------------------------- */

  _makePairKey(idA, idB) {
    return idA < idB ? `${idA}::${idB}` : `${idB}::${idA}`;
  }

  _initializeFifteenPowerDiplomacy(options = {}) {
    this.resolvedIsekaiDiplomaticEvents = new Set();
    this.unlockedAlliedGiftIds = new Set();
    this.eclipseCrimsonMiasmaActive = false;
    this.eclipseSolidarityStandingDiscount = 0;
    for (const power of FIFTEEN_POWER_DIPLOMACY_CATALOG) {
      const initStanding = Number(
        options.initialMacroStandings?.[power.id] ??
        options.initialStandings?.[power.id] ??
        power.initialStanding
      );
      this.macroStandings.set(power.id, roundStanding(initStanding));
      this.activeTreaties.set(power.id, new Set());
      this.domainHealthLedger.set(power.id, {
        prosperityIndex: clamp(Number(power.initialProsperity ?? 55), 0, 100),
        corruptionIndex: clamp(Number(power.initialCorruption ?? 20), 0, 100)
      });
    }

    // Seed bilateral 15x15 relation matrix (-100 .. +100)
    for (let i = 0; i < FIFTEEN_POWER_DIPLOMACY_CATALOG.length; i++) {
      const a = FIFTEEN_POWER_DIPLOMACY_CATALOG[i];
      for (let j = i + 1; j < FIFTEEN_POWER_DIPLOMACY_CATALOG.length; j++) {
        const b = FIFTEEN_POWER_DIPLOMACY_CATALOG[j];
        let baseRel = 0;
        if (a.naturalAllies.includes(b.id) || b.naturalAllies.includes(a.id)) {
          baseRel = 35;
        } else if (a.naturalRivals.includes(b.id) || b.naturalRivals.includes(a.id)) {
          baseRel = -65;
        } else if (a.bloc === 'hostile_dark_domain' && b.bloc !== 'hostile_dark_domain') {
          baseRel = -50;
        } else if (b.bloc === 'hostile_dark_domain' && a.bloc !== 'hostile_dark_domain') {
          baseRel = -50;
        } else if (a.bloc !== 'hostile_dark_domain' && b.bloc !== 'hostile_dark_domain') {
          baseRel = 12;
        } else {
          baseRel = -10;
        }
        this.interFactionRelations.set(this._makePairKey(a.id, b.id), baseRel);
      }
    }
  }

  _syncMacroStandingFromLegacyDelta(macroId, numericDelta, reason = 'legacy_ripple') {
    const power = FIFTEEN_POWER_DIPLOMACY_MAP.get(macroId);
    if (!power || !numericDelta) return;
    const prev = this.getMacroStanding(macroId);
    const next = roundStanding(prev + numericDelta);
    this.macroStandings.set(macroId, next);

    const health = this.domainHealthLedger.get(macroId);
    if (health) {
      if (power.bloc !== 'hostile_dark_domain') {
        health.prosperityIndex = Number(clamp(health.prosperityIndex + numericDelta * 0.25, 0, 100).toFixed(1));
        health.corruptionIndex = Number(clamp(health.corruptionIndex - numericDelta * 0.2, 0, 100).toFixed(1));
      } else {
        // Raising standing with dark cultists increases corruption; fighting them (-delta) purifies dark corruption
        health.corruptionIndex = Number(clamp(health.corruptionIndex + numericDelta * 0.3, 0, 100).toFixed(1));
      }
    }
  }

  resolveMacroPowerId(rawId) {
    return resolveMacroPowerId(rawId);
  }

  getMacroStanding(powerId) {
    const resolved = resolveMacroPowerId(powerId);
    if (!resolved) return this.getStanding(powerId);
    return this.macroStandings.get(resolved) ?? 0;
  }

  getInterFactionRelation(powerIdA, powerIdB) {
    const a = resolveMacroPowerId(powerIdA);
    const b = resolveMacroPowerId(powerIdB);
    if (!a || !b) return 0;
    if (a === b) return 100;
    return this.interFactionRelations.get(this._makePairKey(a, b)) ?? 0;
  }

  adjustInterFactionRelation(powerIdA, powerIdB, delta, reason = 'diplomatic_shift') {
    const a = resolveMacroPowerId(powerIdA);
    const b = resolveMacroPowerId(powerIdB);
    if (!a || !b || a === b) return { ok: false, reason: 'invalid_macro_power_pair' };
    const key = this._makePairKey(a, b);
    const prev = this.interFactionRelations.get(key) ?? 0;
    const next = roundStanding(prev + Number(delta || 0));
    this.interFactionRelations.set(key, next);
    return {
      ok: true,
      powerIdA: a,
      powerIdB: b,
      previousRelation: prev,
      newRelation: next,
      reason
    };
  }

  getDomainProsperityAndCorruption(powerId) {
    const resolved = resolveMacroPowerId(powerId);
    if (!resolved) return { prosperityIndex: 50, corruptionIndex: 25 };
    const entry = this.domainHealthLedger.get(resolved) || { prosperityIndex: 50, corruptionIndex: 25 };
    return {
      powerId: resolved,
      prosperityIndex: entry.prosperityIndex,
      corruptionIndex: entry.corruptionIndex,
      netStabilityScore: Number((entry.prosperityIndex - entry.corruptionIndex).toFixed(1))
    };
  }

  adjustDomainProsperityAndCorruption(powerId, { prosperityDelta = 0, corruptionDelta = 0 } = {}, reason = 'world_event') {
    const resolved = resolveMacroPowerId(powerId);
    if (!resolved || !this.domainHealthLedger.has(resolved)) {
      return { ok: false, reason: `unknown_macro_power:${powerId}` };
    }
    const entry = this.domainHealthLedger.get(resolved);
    const prevProsperity = entry.prosperityIndex;
    const prevCorruption = entry.corruptionIndex;
    entry.prosperityIndex = Number(clamp(prevProsperity + Number(prosperityDelta || 0), 0, 100).toFixed(1));
    entry.corruptionIndex = Number(clamp(prevCorruption + Number(corruptionDelta || 0), 0, 100).toFixed(1));
    return {
      ok: true,
      powerId: resolved,
      previousProsperity: prevProsperity,
      prosperityIndex: entry.prosperityIndex,
      previousCorruption: prevCorruption,
      corruptionIndex: entry.corruptionIndex,
      reason
    };
  }

  /**
   * Adjusts player standing with any of the 15 Macro Powers, rippling across natural allies/rivals,
   * updating linked Sword-Coast settlement standings, and shifting prosperity/corruption indices.
   */
  adjustMacroStanding(powerId, delta, reason = 'macro_diplomacy') {
    const resolved = resolveMacroPowerId(powerId);
    if (!resolved) {
      if (this.factionMap.has(powerId)) {
        return this.adjustStanding(powerId, delta, reason);
      }
      return { ok: false, reason: `unknown_power:${powerId}` };
    }

    const power = FIFTEEN_POWER_DIPLOMACY_MAP.get(resolved);
    const numDelta = Number(delta || 0);
    const prevStanding = this.getMacroStanding(resolved);
    const nextStanding = roundStanding(prevStanding + numDelta);
    this.macroStandings.set(resolved, nextStanding);

    // Sync linked Sword-Coast faction if present (without infinite recursion)
    if (power.linkedSwordCoastFactionId && this.factionMap.has(power.linkedSwordCoastFactionId)) {
      const curLegacy = this.getStanding(power.linkedSwordCoastFactionId);
      this.standings.set(power.linkedSwordCoastFactionId, roundStanding(curLegacy + numDelta * 0.75));
      this._refreshUnlockedPerksForFaction(power.linkedSwordCoastFactionId);
    }

    // Ripple to macro allies (+25%) and macro rivals (-30%)
    const macroRipples = [];
    for (const allyId of power.naturalAllies) {
      if (!FIFTEEN_POWER_DIPLOMACY_MAP.has(allyId)) continue;
      const allyDelta = Number((numDelta * 0.25).toFixed(2));
      if (allyDelta === 0) continue;
      const pA = this.getMacroStanding(allyId);
      const nA = roundStanding(pA + allyDelta);
      this.macroStandings.set(allyId, nA);
      macroRipples.push({ powerId: allyId, relation: 'ally', delta: allyDelta, newStanding: nA });
    }
    for (const rivalId of power.naturalRivals) {
      if (!FIFTEEN_POWER_DIPLOMACY_MAP.has(rivalId)) continue;
      const rivalDelta = Number((-numDelta * 0.3).toFixed(2));
      if (rivalDelta === 0) continue;
      const pR = this.getMacroStanding(rivalId);
      const nR = roundStanding(pR + rivalDelta);
      this.macroStandings.set(rivalId, nR);
      macroRipples.push({ powerId: rivalId, relation: 'rival', delta: rivalDelta, newStanding: nR });
    }

    // Mutate regional prosperity & corruption
    if (power.bloc !== 'hostile_dark_domain') {
      this.adjustDomainProsperityAndCorruption(
        resolved,
        { prosperityDelta: numDelta * 0.35, corruptionDelta: -numDelta * 0.25 },
        reason
      );
      if (numDelta > 0 && power.borderDarkDomainId) {
        this.adjustDomainProsperityAndCorruption(
          power.borderDarkDomainId,
          { prosperityDelta: 0, corruptionDelta: -numDelta * 0.22 },
          reason
        );
      }
    } else {
      // Negative delta against dark domain = defeating/thwarting dark legion -> reduces its corruption!
      this.adjustDomainProsperityAndCorruption(
        resolved,
        { prosperityDelta: numDelta * 0.15, corruptionDelta: numDelta * 0.45 },
        reason
      );
    }

    this._evaluateContestedTerritoryFlips(reason);

    return {
      ok: true,
      powerId: resolved,
      powerName: power.name,
      bloc: power.bloc,
      previousStanding: prevStanding,
      newStanding: nextStanding,
      appliedDelta: Number((nextStanding - prevStanding).toFixed(2)),
      macroRipples,
      domainHealth: this.getDomainProsperityAndCorruption(resolved),
      reason
    };
  }

  hasTreaty(powerId, treatyType) {
    const resolved = resolveMacroPowerId(powerId);
    if (!resolved || !this.activeTreaties.has(resolved)) return false;
    return this.activeTreaties.get(resolved).has(treatyType);
  }

  getActiveTreaties(powerId = null) {
    if (powerId) {
      const resolved = resolveMacroPowerId(powerId);
      if (!resolved || !this.activeTreaties.has(resolved)) return [];
      return Array.from(this.activeTreaties.get(resolved)).map((tId) => ({
        powerId: resolved,
        powerName: FIFTEEN_POWER_DIPLOMACY_MAP.get(resolved)?.name || resolved,
        ...DIPLOMATIC_TREATY_CATALOG[tId]
      }));
    }
    const list = [];
    for (const [pId, set] of this.activeTreaties.entries()) {
      for (const tId of set) {
        list.push({
          powerId: pId,
          powerName: FIFTEEN_POWER_DIPLOMACY_MAP.get(pId)?.name || pId,
          ...DIPLOMATIC_TREATY_CATALOG[tId]
        });
      }
    }
    return list;
  }

  /**
   * Computes the effective Bactrian pack-camel & intercity caravan tariff rate for a given Kingdom/Confederation.
   * Lowered substantially by `trade_reciprocity_pact`, standing tiers, and allied treaties.
   */
  getCamelCaravanTariffRate(powerId) {
    const resolved = resolveMacroPowerId(powerId) || 'neutral_free_caravan_harbor_league';
    const power = FIFTEEN_POWER_DIPLOMACY_MAP.get(resolved);
    const baseRate = Number(power?.baseCamelTariffRate ?? 0.16);
    const standing = this.getMacroStanding(resolved);
    let multiplier = 1.0;

    if (standing >= 60) multiplier -= 0.22;
    else if (standing >= 30) multiplier -= 0.14;
    else if (standing >= 15) multiplier -= 0.08;
    else if (standing <= -20) multiplier += 0.45;

    const treaties = this.activeTreaties.get(resolved);
    if (treaties) {
      for (const tId of treaties) {
        const tMeta = DIPLOMATIC_TREATY_CATALOG[tId];
        if (tMeta?.camelTariffDiscountRatio) {
          multiplier -= tMeta.camelTariffDiscountRatio;
        }
      }
    }

    // Global network bonus if Steppe Nomad Khanate or Greysail Harbor League signed Trade Reciprocity Pact
    if (
      resolved !== 'neutral_steppe_nomad_khanate' &&
      this.hasTreaty('neutral_steppe_nomad_khanate', DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT)
    ) {
      multiplier -= 0.06;
    }
    if (
      resolved !== 'neutral_free_caravan_harbor_league' &&
      this.hasTreaty('neutral_free_caravan_harbor_league', DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT)
    ) {
      multiplier -= 0.06;
    }

    let alliedGiftDiscountRatio = 0;
    if (this.unlockedAlliedGiftIds && this.unlockedAlliedGiftIds.size > 0) {
      for (const gId of this.unlockedAlliedGiftIds) {
        const gift = ALLIED_DIPLOMATIC_RETURN_GIFTS_V18[gId];
        if (
          gift &&
          gift.tariffDiscountRatio &&
          (gift.globalCivilTariffDiscount || (Array.isArray(gift.affectedPowers) && gift.affectedPowers.includes(resolved)))
        ) {
          alliedGiftDiscountRatio += gift.tariffDiscountRatio;
        }
      }
      multiplier -= Math.min(0.28, alliedGiftDiscountRatio);
    }

    const effectiveRate = Number(clamp(baseRate * clamp(multiplier, 0.18, 1.85), 0.02, 0.65).toFixed(3));
    return {
      powerId: resolved,
      powerName: power?.name || resolved,
      baseTariffRate: baseRate,
      effectiveTariffRate: effectiveRate,
      discountPct: Number(Math.max(0, (1 - effectiveRate / baseRate) * 100).toFixed(1)),
      alliedGiftDiscountRatio: Number(alliedGiftDiscountRatio.toFixed(3)),
      tradeTreatyActive: Boolean(treaties?.has(DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT))
    };
  }

  getUnlockedHeirloomTreasures() {
    const unlocked = [];
    for (const relic of Object.values(FACTION_HEIRLOOM_TREASURES)) {
      if (
        this.hasTreaty(relic.factionId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT) ||
        this.getMacroStanding(relic.factionId) >= 65
      ) {
        unlocked.push({
          ...relic,
          factionName: FIFTEEN_POWER_DIPLOMACY_MAP.get(relic.factionId)?.name || relic.factionId,
          effectivePriceGold: this.hasTreaty(relic.factionId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT)
            ? relic.treatyPriceGold
            : relic.basePriceGold
        });
      }
    }
    return unlocked;
  }

  canPurchaseHeirloomTreasure(powerOrRelicId) {
    const byRelic = FACTION_HEIRLOOM_TREASURES[powerOrRelicId];
    const relic = byRelic || Object.values(FACTION_HEIRLOOM_TREASURES).find(
      (r) => r.factionId === resolveMacroPowerId(powerOrRelicId)
    );
    if (!relic) return { unlocked: false, relic: null };
    const unlocked =
      this.hasTreaty(relic.factionId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT) ||
      this.getMacroStanding(relic.factionId) >= 65;
    return {
      unlocked,
      relic,
      effectivePriceGold: this.hasTreaty(relic.factionId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT)
        ? relic.treatyPriceGold
        : relic.basePriceGold
    };
  }

  /**
   * Computes total D20 DC reduction granted by signed `arcane_leyline_research_accord` treaties
   * for scholarly, mechanism, herbal, and leyline checks.
   */
  getArcaneResearchDcModifier(skillName = null) {
    const researchSkills = new Set(['奥术', '调查', '自然', '医术', '宗教', '历史']);
    if (skillName && !researchSkills.has(skillName)) return 0;
    let count = 0;
    for (const set of this.activeTreaties.values()) {
      if (set.has(DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD)) {
        count += 1;
      }
    }
    return -Math.min(3, count);
  }

  _spawnCoalitionFrontierPatrol(power) {
    const squadId = `patrol_treaty_coalition_${power.id}`;
    const existing = this.patrolSquads.find((s) => s.id === squadId);
    if (existing) {
      existing.active = true;
      return existing;
    }

    const rawWps = Array.isArray(power.frontierWaypoints) && power.frontierWaypoints.length >= 2
      ? power.frontierWaypoints.map((wp) => {
          if (wp.settlementId) {
            const livePos = resolveSettlementWorldPos(wp.settlementId);
            return {
              x: Number(wp.x ?? livePos.x),
              z: Number(wp.z ?? livePos.z),
              y: Number(livePos.y ?? 6.2),
              settlementId: wp.settlementId
            };
          }
          return { x: Number(wp.x), y: 6.2, z: Number(wp.z), settlementId: null };
        })
      : [
          { x: 148, y: 6.2, z: 136, settlementId: 'anchor_faction_keep' },
          { x: 86, y: 6.2, z: 42, settlementId: null },
          { x: 54, y: 6.2, z: -64, settlementId: null }
        ];

    const waypoints = this._sanitizeWaypointsAroundHomestead(rawWps);
    const p0 = waypoints[0];
    const p1 = waypoints[1] || waypoints[0];
    const palette = resolvePolityCulturalPalette(power.linkedSwordCoastFactionId || power.id);

    const squad = {
      id: squadId,
      nameZh: `${power.name}联防靖边巡骑队`,
      factionId: power.linkedSwordCoastFactionId || 'border_wardens',
      macroPowerId: power.id,
      treatySpawned: true,
      polityId: palette.polityId,
      polityNameZh: power.name,
      culturalThemeZh: `${power.blocLabelZh}边防联防盟军`,
      liveryColors: {
        primaryHex: power.bannerColorHex,
        trimHex: palette.caravanTrimHex,
        guardTabardHex: power.bannerColorHex
      },
      convoyMode: 'treaty_coalition_defense_patrol',
      convoyAnimals: 'armored_warhorses_and_pack_camels',
      originSettlementId: power.capitalSettlementId,
      destinationSettlementId: waypoints[waypoints.length - 1]?.settlementId || power.capitalSettlementId,
      archetype: 'coalition_treaty_vanguard',
      icon: FACTION_ICON_KEYS.SHIELD,
      unitCount: 6,
      speedMps: 2.55,
      loopMode: 'pingpong',
      canTrade: true,
      demandsPass: false,
      hostileToAllConvoys: false,
      cargoLootId: power.heirloomRelicId || 'itm_silverwatch_signet_cloak',
      waypoints,
      waypointIndex: 0,
      direction: 1,
      segmentProgress: 0.1,
      x: p0.x,
      y: p0.y,
      z: p0.z,
      yaw: Math.atan2(p1.x - p0.x, p1.z - p0.z),
      state: 'patrolling',
      haltTimer: 0,
      skirmishTimer: 0,
      skirmishOpponentId: null,
      active: true
    };
    this._ejectSquadFromHomesteadAndBuildings(squad);
    this.patrolSquads.push(squad);
    return squad;
  }

  /**
   * Signs one of the 3 Diplomatic Treaties (`trade_reciprocity_pact`, `border_joint_defense_pact`,
   * `arcane_leyline_research_accord`) with a Major Kingdom or Neutral Confederation.
   */
  signDiplomaticTreaty(powerId, treatyType, { force = false, partnerPowerId = null, reason = 'treaty_charter' } = {}) {
    const resolved = resolveMacroPowerId(powerId);
    const power = resolved ? FIFTEEN_POWER_DIPLOMACY_MAP.get(resolved) : null;
    if (!power) {
      return { ok: false, reason: `未知的签约政体或盟邦：${powerId}` };
    }
    if (power.bloc === 'hostile_dark_domain' && !force) {
      return { ok: false, reason: `${power.name}属于五大敌对暗域军团，无法缔结正式和平盟契。` };
    }
    const treatyMeta = DIPLOMATIC_TREATY_CATALOG[treatyType];
    if (!treatyMeta) {
      return { ok: false, reason: `未知的外交盟契类型：${treatyType}` };
    }

    const curStanding = this.getMacroStanding(resolved);
    const effectiveMinStanding = Math.max(
      0,
      treatyMeta.minStandingRequired - (this.eclipseCrimsonMiasmaActive ? (this.eclipseSolidarityStandingDiscount || 8) : 0)
    );
    if (!force && curStanding < effectiveMinStanding) {
      return {
        ok: false,
        reason: `与${power.name}声望不足（当前 ${curStanding}，需达到 ${effectiveMinStanding}）方可签署《${treatyMeta.nameZh}》。`,
        currentStanding: curStanding,
        requiredStanding: effectiveMinStanding
      };
    }

    const set = this.activeTreaties.get(resolved);
    const alreadySigned = set.has(treatyType);
    set.add(treatyType);

    let spawnedPatrol = null;
    let suppressedDarkDomain = null;

    if (!alreadySigned) {
      this.adjustDomainProsperityAndCorruption(
        resolved,
        {
          prosperityDelta: treatyMeta.prosperityBoost,
          corruptionDelta: -treatyMeta.corruptionReduction
        },
        `签署${treatyMeta.nameZh}`
      );

      // Boost bilateral relations with partner power and natural allies
      const targetAllies = [...power.naturalAllies];
      const resolvedPartner = partnerPowerId ? resolveMacroPowerId(partnerPowerId) : null;
      if (resolvedPartner && !targetAllies.includes(resolvedPartner)) {
        targetAllies.push(resolvedPartner);
      }
      for (const allyId of targetAllies) {
        this.adjustInterFactionRelation(resolved, allyId, treatyMeta.bilateralRelationBoost, reason);
      }

      if (treatyType === DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT) {
        spawnedPatrol = this._spawnCoalitionFrontierPatrol(power);
      }

      if (treatyMeta.adjacentDarkDomainSuppression && power.borderDarkDomainId) {
        suppressedDarkDomain = this.adjustDomainProsperityAndCorruption(
          power.borderDarkDomainId,
          {
            prosperityDelta: -6,
            corruptionDelta: -treatyMeta.adjacentDarkDomainSuppression
          },
          `${power.name}履行《${treatyMeta.nameZh}》压制暗域`
        );
      }
    }

    const heirloomCheck = this.canPurchaseHeirloomTreasure(resolved);
    const tariffInfo = this.getCamelCaravanTariffRate(resolved);

    const record = {
      type: 'treaty_signed',
      powerId: resolved,
      powerName: power.name,
      treatyType,
      treatyNameZh: treatyMeta.nameZh,
      alreadySigned,
      camelTariffInfo: tariffInfo,
      unlockedHeirloom: heirloomCheck.unlocked ? heirloomCheck.relic : null,
      spawnedPatrolId: spawnedPatrol?.id || null,
      suppressedDarkDomain,
      domainHealth: this.getDomainProsperityAndCorruption(resolved),
      worldTime: this.elapsedWorldTime
    };
    this.diplomaticHistory.push(record);

    return {
      ok: true,
      ...record
    };
  }

  /**
   * Unified mutation entrypoint for QuestChainExecutionEngine & NarrativeDirector:
   * Applies player quest branch consequences across 10 Sword-Coast factions + 15 Macro Powers,
   * shifts bilateral inter-faction relations, signs treaties, and mutates regional prosperity/corruption!
   */
  applyQuestDiplomaticConsequence({
    factionDeltas = {},
    macroFactionDeltas = {},
    interFactionShifts = [],
    treatiesToSign = [],
    prosperityDeltas = {},
    corruptionDeltas = {},
    reason = 'quest_choice_consequence'
  } = {}) {
    const standingChanges = [];
    const macroChanges = [];
    const relationChanges = [];
    const signedTreaties = [];
    const domainHealthChanges = [];

    // 1. Legacy & mixed factionDeltas
    if (factionDeltas && typeof factionDeltas === 'object') {
      for (const [fId, rawDelta] of Object.entries(factionDeltas)) {
        const delta = Number(rawDelta || 0);
        if (!delta) continue;
        if (this.factionMap.has(fId)) {
          standingChanges.push(this.adjustStanding(fId, delta, reason));
        } else if (resolveMacroPowerId(fId)) {
          macroChanges.push(this.adjustMacroStanding(fId, delta, reason));
        }
      }
    }

    // 2. Explicit 15-Power macroFactionDeltas
    if (macroFactionDeltas && typeof macroFactionDeltas === 'object') {
      for (const [mId, rawDelta] of Object.entries(macroFactionDeltas)) {
        const delta = Number(rawDelta || 0);
        if (!delta) continue;
        macroChanges.push(this.adjustMacroStanding(mId, delta, reason));
      }
    }

    // 3. Inter-faction bilateral relation shifts
    if (Array.isArray(interFactionShifts)) {
      for (const shift of interFactionShifts) {
        if (!shift || !shift.factionA || !shift.factionB) continue;
        relationChanges.push(
          this.adjustInterFactionRelation(shift.factionA, shift.factionB, Number(shift.delta || 0), reason)
        );
      }
    }

    // 4. Explicit domain prosperity / corruption shifts
    const touchedDomains = new Set([
      ...Object.keys(prosperityDeltas || {}),
      ...Object.keys(corruptionDeltas || {})
    ]);
    for (const domId of touchedDomains) {
      const pDelta = Number(prosperityDeltas?.[domId] || 0);
      const cDelta = Number(corruptionDeltas?.[domId] || 0);
      if (pDelta !== 0 || cDelta !== 0) {
        domainHealthChanges.push(
          this.adjustDomainProsperityAndCorruption(
            domId,
            { prosperityDelta: pDelta, corruptionDelta: cDelta },
            reason
          )
        );
      }
    }

    // 5. Diplomatic treaties unlocked or ratified by quest resolution
    if (Array.isArray(treatiesToSign)) {
      for (const item of treatiesToSign) {
        if (!item) continue;
        const pId = item.factionId || item.powerId;
        const tType = item.treatyType || item.type;
        if (pId && tType) {
          signedTreaties.push(
            this.signDiplomaticTreaty(pId, tType, {
              force: item.force !== false,
              partnerPowerId: item.partnerPowerId || null,
              reason
            })
          );
        }
      }
    }

    return {
      ok: true,
      reason,
      standingChanges,
      macroChanges,
      relationChanges,
      domainHealthChanges,
      signedTreaties
    };
  }

  /**
   * Returns the complete 15-Power Diplomatic Matrix (4 Kingdoms + 6 Neutral Confederations + 5 Dark Domains)
   * for Diplomacy UI, World Map overlays, and EndingChronicleBuilder epilogue slides.
   */
  /**
   * V18: Activates or clears the Demon-Lord Eclipse Crimson Miasma (`eclipse_crimson_miasma`) crisis state.
   * During an active outbreak, the 5 Dark-Domain legions surge in corruption pressure while the 10 civilized
   * Kingdoms & Neutral Confederations rally under Emergency Solidarity (+10 bilateral unity, -8 treaty standing requirement).
   */
  setEclipseCrimsonMiasmaState(active = true, { phase = null, reason = 'eclipse_crimson_miasma_weather' } = {}) {
    const resolvedPhase = phase || (active ? 'outbreak' : 'repelled');
    if (resolvedPhase === 'repelled' || resolvedPhase === 'purified' || active === false) {
      this.eclipseCrimsonMiasmaActive = false;
      this.eclipseSolidarityStandingDiscount = 0;
      return this.resolveIsekaiCrisisOrEcologyDiplomaticEvent('eclipse_crimson_miasma_repelled', {
        phase: 'repelled',
        reason
      });
    }

    const firstActivation = !this.eclipseCrimsonMiasmaActive;
    this.eclipseCrimsonMiasmaActive = true;
    this.eclipseSolidarityStandingDiscount = 8;

    const darkSurges = [];
    const solidarityShifts = [];
    if (firstActivation) {
      for (const p of FIFTEEN_POWER_DIPLOMACY_CATALOG) {
        if (p.bloc === 'hostile_dark_domain') {
          darkSurges.push(
            this.adjustDomainProsperityAndCorruption(
              p.id,
              { prosperityDelta: -4, corruptionDelta: 10 },
              '魔王蚀日绯红瘴雾爆发'
            )
          );
        }
      }
      const civilIds = FIFTEEN_POWER_DIPLOMACY_CATALOG
        .filter((p) => p.bloc !== 'hostile_dark_domain')
        .map((p) => p.id);
      for (let i = 0; i < civilIds.length; i++) {
        const nextIdx = (i + 1) % civilIds.length;
        solidarityShifts.push(
          this.adjustInterFactionRelation(civilIds[i], civilIds[nextIdx], 10, '蚀日同仇共御令')
        );
      }
    }

    const record = {
      type: 'eclipse_crimson_miasma_outbreak',
      eclipseActive: true,
      treatyStandingThresholdDiscount: this.eclipseSolidarityStandingDiscount,
      darkSurges,
      solidarityShifts,
      worldTime: this.elapsedWorldTime
    };
    this.diplomaticHistory.push(record);
    return {
      ok: true,
      phase: 'outbreak',
      ...record,
      messageZh: '魔王蚀日绯红瘴雾笼罩天穹：五大暗域魔潮躁动，四大王国与六大中立盟邦颁布《蚀日同仇共御令》，同盟互信提升且签约声望门槛降低 8 点！'
    };
  }

  /**
   * V18: Resolves an Isekai Crisis or Labyrinth Ecology Diplomatic Event
   * (`eclipse_crimson_miasma`, `slime_aqueduct_purified`, `mimic_tax_silver_case_resolved`,
   *  `dullahan_unarmored_rite_honored`, `golden_country_banquet_concord`, `cockatrice_mirror_gorge_relieved`).
   * Dynamically boosts allied Kingdoms & Neutral Confederations mutual trust, suppresses the 5 Hostile
   * Dark-Domain Legions' corruption, and unlocks exclusive Allied Diplomatic Return Gifts!
   */
  resolveIsekaiCrisisOrEcologyDiplomaticEvent(eventKey, options = {}) {
    const rawKey = String(eventKey || '').trim().toLowerCase();
    if (
      (rawKey === 'eclipse_crimson_miasma' || rawKey === 'crimson_eclipse') &&
      options.phase === 'outbreak'
    ) {
      return this.setEclipseCrimsonMiasmaState(true, options);
    }

    const spec = resolveIsekaiDiplomaticEventSpec(rawKey);
    if (!spec) {
      return { ok: false, reason: `unknown_isekai_diplomatic_event:${eventKey}` };
    }

    if (spec.id === 'eclipse_crimson_miasma_repelled') {
      this.eclipseCrimsonMiasmaActive = false;
      this.eclipseSolidarityStandingDiscount = 0;
    }

    const alreadyResolved = this.resolvedIsekaiDiplomaticEvents.has(spec.id);
    this.resolvedIsekaiDiplomaticEvents.add(spec.id);

    const scale = alreadyResolved && !options.allowRepeatFullEffect ? 0.35 : 1.0;
    const reason = options.reason || spec.titleZh;

    const macroStandingResults = [];
    for (const [pId, delta] of Object.entries(spec.macroStandingDeltas)) {
      const effDelta = Number((delta * scale).toFixed(2));
      if (effDelta !== 0) {
        macroStandingResults.push(this.adjustMacroStanding(pId, effDelta, reason));
      }
    }

    const bilateralTrustResults = [];
    for (const shift of spec.bilateralTrustShifts) {
      const effShift = Number((shift.delta * scale).toFixed(2));
      if (effShift !== 0) {
        bilateralTrustResults.push(
          this.adjustInterFactionRelation(shift.factionA, shift.factionB, effShift, reason)
        );
      }
    }

    const prosperityResults = [];
    for (const [pId, pDelta] of Object.entries(spec.prosperityDeltas)) {
      const effPros = Number((pDelta * scale).toFixed(2));
      if (effPros !== 0) {
        prosperityResults.push(
          this.adjustDomainProsperityAndCorruption(pId, { prosperityDelta: effPros, corruptionDelta: -Math.round(effPros * 0.4) }, reason)
        );
      }
    }

    const suppressedDarkDomains = [];
    for (const [darkId, suppressAmt] of Object.entries(spec.darkDomainCorruptionSuppression)) {
      const effSup = Number((suppressAmt * scale).toFixed(2));
      if (effSup > 0) {
        suppressedDarkDomains.push(
          this.adjustDomainProsperityAndCorruption(
            darkId,
            { prosperityDelta: -Math.max(2, Math.round(effSup * 0.25)), corruptionDelta: -effSup },
            `${spec.titleZh}压制暗域魔瘴`
          )
        );
      }
    }

    let unlockedGift = null;
    if (spec.rewardGiftId && ALLIED_DIPLOMATIC_RETURN_GIFTS_V18[spec.rewardGiftId]) {
      this.unlockedAlliedGiftIds.add(spec.rewardGiftId);
      unlockedGift = { ...ALLIED_DIPLOMATIC_RETURN_GIFTS_V18[spec.rewardGiftId] };
    }

    if (options.autoSignTreatyType && unlockedGift?.sponsorPowerId) {
      this.signDiplomaticTreaty(unlockedGift.sponsorPowerId, options.autoSignTreatyType, {
        force: true,
        partnerPowerId: unlockedGift.partnerPowerId || null,
        reason
      });
    }

    const record = {
      type: 'isekai_ecology_diplomatic_resolution',
      eventId: spec.id,
      titleZh: spec.titleZh,
      alreadyResolved,
      macroStandingResults,
      bilateralTrustResults,
      prosperityResults,
      suppressedDarkDomains,
      unlockedGift,
      worldTime: this.elapsedWorldTime
    };
    this.diplomaticHistory.push(record);

    return {
      ok: true,
      ...record,
      messageZh: `【异界生态外交合流】${spec.titleZh}：关联王国与中立盟邦互信跃升，敌对魔王军暗域腐化受挫压制${unlockedGift ? `，获授专属盟邦回礼《${unlockedGift.name}》` : ''}！`
    };
  }

  triggerIsekaiDiplomaticEvent(eventKey, options = {}) {
    return this.resolveIsekaiCrisisOrEcologyDiplomaticEvent(eventKey, options);
  }

  getUnlockedAlliedDiplomaticGifts() {
    if (!this.unlockedAlliedGiftIds) return [];
    return Array.from(this.unlockedAlliedGiftIds)
      .map((id) => ALLIED_DIPLOMATIC_RETURN_GIFTS_V18[id])
      .filter(Boolean)
      .map((g) => ({
        ...g,
        sponsorPowerName: FIFTEEN_POWER_DIPLOMACY_MAP.get(g.sponsorPowerId)?.name || g.sponsorPowerId,
        partnerPowerName: FIFTEEN_POWER_DIPLOMACY_MAP.get(g.partnerPowerId)?.name || g.partnerPowerId
      }));
  }

  getFifteenPowerDiplomacyMatrix() {
    const powers = FIFTEEN_POWER_DIPLOMACY_CATALOG.map((power) => {
      const standing = this.getMacroStanding(power.id);
      const health = this.getDomainProsperityAndCorruption(power.id);
      const signedSet = this.activeTreaties.get(power.id) || new Set();
      const signedTreaties = Array.from(signedSet);
      const tariff = this.getCamelCaravanTariffRate(power.id);
      const heirloom = power.heirloomRelicId ? this.canPurchaseHeirloomTreasure(power.id) : { unlocked: false, relic: null };

      const relations = {};
      for (const other of FIFTEEN_POWER_DIPLOMACY_CATALOG) {
        if (other.id === power.id) continue;
        relations[other.id] = this.getInterFactionRelation(power.id, other.id);
      }

      return {
        powerId: power.id,
        name: power.name,
        nameEn: power.nameEn,
        bloc: power.bloc,
        blocLabelZh: power.blocLabelZh,
        leaderName: power.leaderName,
        capitalSettlementId: power.capitalSettlementId,
        bannerColorHex: power.bannerColorHex,
        bannerColorCss: hexToCss(power.bannerColorHex),
        standing,
        standingLabel: this.getStandingLabel(standing),
        prosperityIndex: health.prosperityIndex,
        corruptionIndex: health.corruptionIndex,
        netStabilityScore: health.netStabilityScore,
        signedTreaties,
        camelTariffRate: tariff.effectiveTariffRate,
        camelTariffDiscountPct: tariff.discountPct,
        heirloomUnlocked: heirloom.unlocked,
        heirloomRelicId: power.heirloomRelicId,
        heirloomEffectivePrice: heirloom.effectivePriceGold || null,
        relations
      };
    });

    const civilPowers = powers.filter((p) => p.bloc !== 'hostile_dark_domain');
    const darkDomains = powers.filter((p) => p.bloc === 'hostile_dark_domain');
    const avgCivilProsperity = Number(
      (civilPowers.reduce((acc, p) => acc + p.prosperityIndex, 0) / Math.max(1, civilPowers.length)).toFixed(1)
    );
    const avgDarkCorruption = Number(
      (darkDomains.reduce((acc, p) => acc + p.corruptionIndex, 0) / Math.max(1, darkDomains.length)).toFixed(1)
    );

    return {
      powers,
      kingdoms: powers.filter((p) => p.bloc === 'kingdom'),
      neutralConfederations: powers.filter((p) => p.bloc === 'neutral_confederation'),
      hostileDarkDomains: darkDomains,
      activeTreaties: this.getActiveTreaties(),
      unlockedHeirlooms: this.getUnlockedHeirloomTreasures(),
      arcaneResearchDcModifier: this.getArcaneResearchDcModifier(),
      coalitionPatrolCount: this.patrolSquads.filter((s) => s.treatySpawned && s.active).length,
      averageCivilProsperity: avgCivilProsperity,
      averageDarkDomainCorruption: avgDarkCorruption,
      darkDomainsPurifiedCount: darkDomains.filter((d) => d.corruptionIndex <= 45).length,
      eclipseCrimsonMiasmaActive: Boolean(this.eclipseCrimsonMiasmaActive),
      resolvedIsekaiDiplomaticEvents: Array.from(this.resolvedIsekaiDiplomaticEvents || []),
      unlockedAlliedGifts: this.getUnlockedAlliedDiplomaticGifts()
    };
  }

  /* ------------------------------------------------------------------------
   * V19 R6-06: 9 Surface Polities + 4 Subterranean Factions Customs,
   * Royal Bastion Prison Justice, Harbor Charters & Implicit Qualitative Rapport
   * ---------------------------------------------------------------------- */

  registerCharacterStartingAllegiance(allegianceOrSeed, playerContext = {}) {
    return this.implicitRapportEngine.applyStartingAllegianceSeed(allegianceOrSeed, playerContext);
  }

  evaluateRealmEtiquetteAndAttire(realmOrFactionId, playerContext = {}) {
    return evaluatePolityEtiquetteAndAttireRecognition(realmOrFactionId, playerContext, this.implicitRapportEngine);
  }

  recordOrganicCivicDeed(polityOrFactionId, deedKey, context = {}) {
    return this.implicitRapportEngine.recordOrganicPolityDeed(polityOrFactionId, deedKey, context);
  }

  getQualitativePolityPrivilegesForUI(polityOrFactionId, playerContext = {}) {
    const activeSummons = this.justiceAndPrisonDirector.getActiveSummonsForPolity(polityOrFactionId);
    return this.implicitRapportEngine.evaluateQualitativePolityPrivilegesForUI(polityOrFactionId, {
      ...playerContext,
      hasActiveJudicialSummons: activeSummons.length > 0
    });
  }

  issueHarborBerthingAndClearanceCharter(polityOrHarborId, playerContext = {}) {
    const activeSummons = this.justiceAndPrisonDirector.getActiveSummonsForPolity(polityOrHarborId);
    return this.implicitRapportEngine.issueHarborNavigationCharterForUI(polityOrHarborId, {
      ...playerContext,
      hasActiveJudicialSummons: activeSummons.length > 0
    });
  }

  verifySubterraneanMyconidBarterEtiquette(offerContext = {}) {
    return verifyMyconidSporeBarterAdmission(offerContext);
  }

  buildRoyalPrisonWardenUiPayload(polityId = 'kingdom_morningstar', actorContext = {}) {
    return this.justiceAndPrisonDirector.buildRoyalPrisonWardenUiPayload(polityId, actorContext);
  }

  /* ------------------------------------------------------------------------
   * Save / Load State Serialization
   * ---------------------------------------------------------------------- */

  serializeState() {
    const serializedTreaties = {};
    for (const [pId, set] of this.activeTreaties.entries()) {
      serializedTreaties[pId] = Array.from(set);
    }
    const serializedHealth = {};
    for (const [pId, h] of this.domainHealthLedger.entries()) {
      serializedHealth[pId] = { ...h };
    }

    return {
      elapsedWorldTime: this.elapsedWorldTime,
      standings: Object.fromEntries(this.standings.entries()),
      settlementOwnership: Object.fromEntries(this.settlementOwnership.entries()),
      macroStandings: Object.fromEntries(this.macroStandings.entries()),
      interFactionRelations: Object.fromEntries(this.interFactionRelations.entries()),
      activeTreaties: serializedTreaties,
      domainHealthLedger: serializedHealth,
      eclipseCrimsonMiasmaActive: Boolean(this.eclipseCrimsonMiasmaActive),
      resolvedIsekaiDiplomaticEvents: Array.from(this.resolvedIsekaiDiplomaticEvents || []),
      unlockedAlliedGiftIds: Array.from(this.unlockedAlliedGiftIds || []),
      patrolSquads: this.patrolSquads.map((sq) => ({
        id: sq.id,
        macroPowerId: sq.macroPowerId || null,
        treatySpawned: Boolean(sq.treatySpawned),
        waypointIndex: sq.waypointIndex,
        direction: sq.direction,
        segmentProgress: sq.segmentProgress,
        x: sq.x,
        y: sq.y,
        z: sq.z,
        yaw: sq.yaw,
        state: sq.state,
        haltTimer: sq.haltTimer,
        skirmishTimer: sq.skirmishTimer,
        skirmishOpponentId: sq.skirmishOpponentId,
        active: sq.active
      }))
    };
  }

  hydrateState(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object') return this;
    if (typeof snapshot.elapsedWorldTime === 'number') {
      this.elapsedWorldTime = snapshot.elapsedWorldTime;
    }
    if (snapshot.standings && typeof snapshot.standings === 'object') {
      for (const [facId, val] of Object.entries(snapshot.standings)) {
        if (this.factionMap.has(facId)) {
          this.standings.set(facId, roundStanding(Number(val)));
          this._refreshUnlockedPerksForFaction(facId);
        }
      }
    }
    if (snapshot.settlementOwnership && typeof snapshot.settlementOwnership === 'object') {
      for (const [sId, ownerId] of Object.entries(snapshot.settlementOwnership)) {
        if (SWORD_COAST_SETTLEMENT_ATLAS[sId]) {
          this.settlementOwnership.set(sId, String(ownerId));
        }
      }
    }
    if (snapshot.macroStandings && typeof snapshot.macroStandings === 'object') {
      for (const [pId, val] of Object.entries(snapshot.macroStandings)) {
        if (FIFTEEN_POWER_DIPLOMACY_MAP.has(pId)) {
          this.macroStandings.set(pId, roundStanding(Number(val)));
        }
      }
    }
    if (snapshot.interFactionRelations && typeof snapshot.interFactionRelations === 'object') {
      for (const [pairKey, val] of Object.entries(snapshot.interFactionRelations)) {
        this.interFactionRelations.set(pairKey, roundStanding(Number(val)));
      }
    }
    if (snapshot.domainHealthLedger && typeof snapshot.domainHealthLedger === 'object') {
      for (const [pId, h] of Object.entries(snapshot.domainHealthLedger)) {
        if (FIFTEEN_POWER_DIPLOMACY_MAP.has(pId) && h && typeof h === 'object') {
          this.domainHealthLedger.set(pId, {
            prosperityIndex: clamp(Number(h.prosperityIndex ?? 55), 0, 100),
            corruptionIndex: clamp(Number(h.corruptionIndex ?? 20), 0, 100)
          });
        }
      }
    }
    if (snapshot.activeTreaties && typeof snapshot.activeTreaties === 'object') {
      for (const [pId, arr] of Object.entries(snapshot.activeTreaties)) {
        if (FIFTEEN_POWER_DIPLOMACY_MAP.has(pId) && Array.isArray(arr)) {
          const set = new Set(arr.filter((t) => DIPLOMATIC_TREATY_CATALOG[t]));
          this.activeTreaties.set(pId, set);
          if (set.has(DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT)) {
            this._spawnCoalitionFrontierPatrol(FIFTEEN_POWER_DIPLOMACY_MAP.get(pId));
          }
        }
      }
    }
    if (typeof snapshot.eclipseCrimsonMiasmaActive === 'boolean') {
      this.eclipseCrimsonMiasmaActive = snapshot.eclipseCrimsonMiasmaActive;
      this.eclipseSolidarityStandingDiscount = this.eclipseCrimsonMiasmaActive ? 8 : 0;
    }
    if (Array.isArray(snapshot.resolvedIsekaiDiplomaticEvents)) {
      this.resolvedIsekaiDiplomaticEvents = new Set(snapshot.resolvedIsekaiDiplomaticEvents);
    }
    if (Array.isArray(snapshot.unlockedAlliedGiftIds)) {
      this.unlockedAlliedGiftIds = new Set(
        snapshot.unlockedAlliedGiftIds.filter((g) => ALLIED_DIPLOMATIC_RETURN_GIFTS_V18[g])
      );
    }
    if (Array.isArray(snapshot.patrolSquads)) {
      for (const savedSq of snapshot.patrolSquads) {
        if (savedSq.treatySpawned && savedSq.macroPowerId && FIFTEEN_POWER_DIPLOMACY_MAP.has(savedSq.macroPowerId)) {
          this._spawnCoalitionFrontierPatrol(FIFTEEN_POWER_DIPLOMACY_MAP.get(savedSq.macroPowerId));
        }
        const liveSq = this.patrolSquads.find((s) => s.id === savedSq.id);
        if (liveSq) {
          Object.assign(liveSq, savedSq);
        }
      }
    }
    return this;
  }
}

/* ============================================================================
 * 5. V19 R6-06: NINE SURFACE POLITIES + FOUR SUBTERRANEAN FACTIONS CUSTOMS,
 *    ROYAL BASTION PRISON JUSTICE & ZERO-NUMERIC-LEAK IMPLICIT RAPPORT ENGINE
 * ========================================================================== */

export const QUALITATIVE_RAPPORT_TIERS_4 = Object.freeze([
  Object.freeze({
    tierKey: 'newcomer',
    evaluationZh: '初来乍到',
    townsfolkToneZh: '街坊与守卫打量着你的行装，按城邦常例公事公办。'
  }),
  Object.freeze({
    tierKey: 'neighborhood_familiar',
    evaluationZh: '街坊熟识',
    townsfolkToneZh: '巷口摊贩与巡街卫兵认得你的面孔，寒暄熟络且可定制本地礼装。'
  }),
  Object.freeze({
    tierKey: 'city_honored_guest',
    evaluationZh: '城邦贵宾',
    townsfolkToneZh: '城门卫兵抚胸致意，拍卖行红绒贵宾席、黄金旺铺承租与海港免泊费特权皆已敞开。'
  }),
  Object.freeze({
    tierKey: 'generational_ally',
    evaluationZh: '世代盟友',
    townsfolkToneZh: '全境军民视你为休戚与共的柱石挚友，尊享王室最高通关铁券与护航礼遇。'
  })
]);

export const NINE_SURFACE_POLITIES_CATALOG = Object.freeze({
  kingdom_morningstar: Object.freeze({
    polityId: 'kingdom_morningstar',
    nameZh: '晨辉王冠领',
    capitalNameZh: '圣冠王都',
    realmLayer: 'surface',
    linkedMacroPowerId: 'kingdom_crowncrag_east',
    matchingAllegianceIds: Object.freeze(['faction_dawncrown_realm', 'dawncrown_realm']),
    matchingFashionCollections: Object.freeze(['sunspire_royal_court']),
    matchingGarmentKeywords: Object.freeze(['sunspire', 'cavalier', '晨辉', '骑士礼服', '王冠']),
    attireSaluteLineZh: '城门卫兵认出晨辉骑士礼服，按剑抚胸行礼：「恭迎王冠礼装贵客归城。」',
    allegianceWelcomeZh: '王畿守卫核验你的晨辉出身路引，温和颔首放行。',
    currencyEtiquette: 'standard_gold_coin',
    hasRoyalPrison: true,
    hasGrandAuctionHouse: true,
    harborIds: Object.freeze(['harbor_01_seagull_estuary_port'])
  }),
  commonwealth_copperanvil: Object.freeze({
    polityId: 'commonwealth_copperanvil',
    nameZh: '铜砧矮人山岳联邦',
    capitalNameZh: '铜砧山脉炉堡',
    realmLayer: 'surface',
    linkedMacroPowerId: 'kingdom_copperanvil_west',
    matchingAllegianceIds: Object.freeze(['faction_bronze_anvil_court', 'bronze_anvil_court']),
    matchingFashionCollections: Object.freeze(['copperanvil_dwarven']),
    matchingGarmentKeywords: Object.freeze(['copperanvil', 'dwarven', 'apron', '矮人', '锻工', '皮围裙', '铆钉']),
    attireSaluteLineZh: '山城铁卫捶击胸甲致意：「穿铆钉锻工围裙的都是自家炉火兄弟！」',
    allegianceWelcomeZh: '炉堡税吏认出铜砧山廷徽记，爽快推开重铁闸门。',
    currencyEtiquette: 'standard_gold_coin',
    hasRoyalPrison: true,
    hasGrandAuctionHouse: true,
    harborIds: Object.freeze(['harbor_05_ironcliff_fjord_anchorage'])
  }),
  concord_emerald_bough: Object.freeze({
    polityId: 'concord_emerald_bough',
    nameZh: '翠环精灵林间古盟',
    capitalNameZh: '翠枝古树王庭',
    realmLayer: 'surface',
    linkedMacroPowerId: 'neutral_druidic_grove_circle',
    matchingAllegianceIds: Object.freeze(['faction_verdant_bough_pact', 'verdant_bough_pact']),
    matchingFashionCollections: Object.freeze(['emerald_bough_elven']),
    matchingGarmentKeywords: Object.freeze(['emerald_bough', 'elven', '翠枝', '叶脉', '精灵']),
    attireSaluteLineZh: '林间哨卫轻抚弓弦致礼：「叶脉林衣染着晨露清香，愿古橡庇佑你的旅途。」',
    allegianceWelcomeZh: '树冠守望者辨出翠枝盟约印记，引你踏上藤蔓吊桥。',
    currencyEtiquette: 'standard_gold_coin',
    hasRoyalPrison: true,
    hasGrandAuctionHouse: false,
    harborIds: Object.freeze(['harbor_03_emerald_reed_haven'])
  }),
  marches_ironthorn: Object.freeze({
    polityId: 'marches_ironthorn',
    nameZh: '铁荆边疆军政领',
    capitalNameZh: '白银守望军塞',
    realmLayer: 'surface',
    linkedMacroPowerId: 'kingdom_frostspine_north',
    matchingAllegianceIds: Object.freeze(['marches_ironthorn']),
    matchingFashionCollections: Object.freeze(['sunspire_royal_court']),
    matchingGarmentKeywords: Object.freeze(['ironthorn', 'inquisitor', '铁荆', '白银守望', '军塞']),
    attireSaluteLineZh: '军塞重甲哨兵立戟敬礼：「披风整肃，准予通行内城军械街。」',
    allegianceWelcomeZh: '边疆军法官核对军籍火漆无误，抬杆放行。',
    currencyEtiquette: 'standard_gold_coin',
    hasRoyalPrison: true,
    hasGrandAuctionHouse: false,
    harborIds: Object.freeze(['harbor_06_mistcape_northwest_wharf'])
  }),
  neutral_steppe_nomad_khanate: Object.freeze({
    polityId: 'neutral_steppe_nomad_khanate',
    nameZh: '苍风敕勒草原汗国',
    capitalNameZh: '敕勒金帐王庭',
    realmLayer: 'surface',
    linkedMacroPowerId: 'neutral_steppe_nomad_khanate',
    matchingAllegianceIds: Object.freeze(['faction_chile_steppe_khanate', 'chile_steppe_khanate']),
    matchingFashionCollections: Object.freeze(['chile_steppe_nomad']),
    matchingGarmentKeywords: Object.freeze(['chile', 'steppe', 'nomad', '敕勒', '骑袍', '翻毛皮领']),
    attireSaluteLineZh: '金帐怯薛骑兵策马抚胸：「束着敕勒翻毛骑袍的旅人，毡帐里永远有你的热马奶酒！」',
    allegianceWelcomeZh: '牧场长老认出汗庭苍狼皮牌，热情邀你入席。',
    currencyEtiquette: 'standard_gold_coin',
    hasRoyalPrison: false,
    hasGrandAuctionHouse: false,
    harborIds: Object.freeze([])
  }),
  kingdom_greyharbor_south: Object.freeze({
    polityId: 'kingdom_greyharbor_south',
    nameZh: '南洋白鸥海港同盟',
    capitalNameZh: '白鸥自由海港',
    realmLayer: 'surface',
    linkedMacroPowerId: 'kingdom_greyharbor_south',
    matchingAllegianceIds: Object.freeze(['faction_whitegull_free_port', 'whitegull_free_port']),
    matchingFashionCollections: Object.freeze(['whitegull_maritime']),
    matchingGarmentKeywords: Object.freeze(['whitegull', 'maritime', 'captain', '白鸥', '海褂', '船长']),
    attireSaluteLineZh: '港务领航员吹响铜哨致意：「一身地道白鸥防风海褂，顺风顺水，船长！」',
    allegianceWelcomeZh: '栈桥港务官认出自家人潮汐船牌，优先指派避风内泊位。',
    currencyEtiquette: 'standard_gold_coin',
    hasRoyalPrison: true,
    hasGrandAuctionHouse: true,
    harborIds: Object.freeze([
      'harbor_01_seagull_estuary_port',
      'harbor_02_southsea_spice_quays',
      'harbor_04_coral_lantern_cove'
    ])
  }),
  neutral_astral_monastic_order: Object.freeze({
    polityId: 'neutral_astral_monastic_order',
    nameZh: '云顶星陨观星修会',
    capitalNameZh: '星陨断崖观星台',
    realmLayer: 'surface',
    linkedMacroPowerId: 'neutral_astral_monastic_order',
    matchingAllegianceIds: Object.freeze(['starfall_arcanists']),
    matchingFashionCollections: Object.freeze(['starfall_academy']),
    matchingGarmentKeywords: Object.freeze(['starfall', 'astral', 'scholar', '星陨', '观星', '学者袍']),
    attireSaluteLineZh: '执灯修士合十低首：「身披星陨学园长袍，浑天仪石台为您敞开。」',
    allegianceWelcomeZh: '钟楼司星官微笑引路，许你查阅古星轨残卷。',
    currencyEtiquette: 'standard_gold_coin',
    hasRoyalPrison: false,
    hasGrandAuctionHouse: false,
    harborIds: Object.freeze([])
  }),
  neutral_mistfen_apothecary_coven: Object.freeze({
    polityId: 'neutral_mistfen_apothecary_coven',
    nameZh: '迷雾草泽药巫盟',
    capitalNameZh: '草泽高脚百草庐',
    realmLayer: 'surface',
    linkedMacroPowerId: 'neutral_mistfen_apothecary_coven',
    matchingAllegianceIds: Object.freeze(['neutral_mistfen_apothecary_coven']),
    matchingFashionCollections: Object.freeze(['emerald_bough_elven', 'commoner_artisan_wayfarer']),
    matchingGarmentKeywords: Object.freeze(['apothecary', 'herbal', '药师', '百草', '防瘴']),
    attireSaluteLineZh: '泽寨药师嗅到衣襟草木香：「同道药师远来不易，栈桥晒药坪请随意歇脚。」',
    allegianceWelcomeZh: '渡口采药人递来驱蚊艾草束，引你避开泥沼暗坑。',
    currencyEtiquette: 'standard_gold_coin',
    hasRoyalPrison: false,
    hasGrandAuctionHouse: false,
    harborIds: Object.freeze(['harbor_03_emerald_reed_haven'])
  }),
  neutral_clockwork_relic_expedition: Object.freeze({
    polityId: 'neutral_clockwork_relic_expedition',
    nameZh: '秘银发条考工学会',
    capitalNameZh: '黄铜齿轮探方营',
    realmLayer: 'surface',
    linkedMacroPowerId: 'neutral_clockwork_relic_expedition',
    matchingAllegianceIds: Object.freeze(['faction_bronze_anvil_court']),
    matchingFashionCollections: Object.freeze(['commoner_artisan_wayfarer', 'copperanvil_dwarven', 'starfall_academy']),
    matchingGarmentKeywords: Object.freeze(['clockwork', 'artisan', 'goggles', '考工', '发条', '工装']),
    attireSaluteLineZh: '探方技师推起黄铜护目镜：「穿考工实干工装的行家，来瞧瞧新出土的星盘齿轮！」',
    allegianceWelcomeZh: '勘探团记录官核对学会铭牌，准许借用蒸汽卷扬机。',
    currencyEtiquette: 'standard_gold_coin',
    hasRoyalPrison: false,
    hasGrandAuctionHouse: false,
    harborIds: Object.freeze([])
  })
});

export const FOUR_SUBTERRANEAN_FACTIONS_DIPLOMACY_CATALOG = Object.freeze({
  deepwell_dwarven_miners_guild: Object.freeze({
    factionId: 'deepwell_dwarven_miners_guild',
    nameZh: '灰须深井矮人矿业行会',
    realmLayer: 'subterranean',
    stratumFloors: Object.freeze([1, 2, 3, 4]),
    matchingAllegianceIds: Object.freeze(['faction_bronze_anvil_court', 'bronze_anvil_court']),
    matchingFashionCollections: Object.freeze(['copperanvil_dwarven', 'commoner_artisan_wayfarer']),
    matchingGarmentKeywords: Object.freeze(['apron', 'dwarven', 'smith', '矮人', '锻工皮围裙', '皮围裙', '矿工']),
    attireSaluteLineZh: '灰须矿长拍了拍你的矮人锻工皮围裙：「懂炉火与矿脉的实在匠人！地热熔炉和矿井升降梯尽管用。」',
    allegianceWelcomeZh: '深井护矿队认出铜砧山廷同宗信物，奉上热麦酒驱散井底寒潮。',
    currencyEtiquette: 'standard_gold_or_ore_barter',
    acceptsGoldCoins: true
  }),
  myconid_spore_grove_commune: Object.freeze({
    factionId: 'myconid_spore_grove_commune',
    nameZh: '荧光蕈人孢子林公社',
    realmLayer: 'subterranean',
    stratumFloors: Object.freeze([2, 3]),
    matchingAllegianceIds: Object.freeze(['faction_verdant_bough_pact']),
    matchingFashionCollections: Object.freeze(['emerald_bough_elven']),
    matchingGarmentKeywords: Object.freeze(['emerald', 'spore', 'moss', '菌', '翠枝']),
    attireSaluteLineZh: '蕈人长老轻晃伞盖洒下柔和青光，认可你身上不带烟火铁腥的自然气息。',
    allegianceWelcomeZh: '林盟自然亲和令孢子哨卫放下戒备，为你让出荧光苔径。',
    currencyEtiquette: 'non_gold_spore_barter_only',
    acceptsGoldCoins: false,
    acceptedBarterItems: Object.freeze([
      'glowing_spore_cluster',
      'good_underdark_glowspore_lantern_cap',
      'barter_pure_spring_water_cask',
      'solvent_mountain_spring_water',
      'barter_fertile_forest_humus_sack',
      'mineral_halite_rock_salt'
    ]),
    goldRejectionLineZh: '蕈人长老轻掩菌褶退后半步：金属钱币在潮湿菌林毫无用处，公社唯以发光孢子晶簇、山泉净水或腐殖菌肥互通有无。',
    barterSuccessLineZh: '蕈人长老欣然收下发光孢子晶簇与清泉，回赠静谧孢林通行权与夜光菌药。'
  }),
  lantern_drifter_outcast_bazaar: Object.freeze({
    factionId: 'lantern_drifter_outcast_bazaar',
    nameZh: '提灯流亡者暗河集市',
    realmLayer: 'subterranean',
    stratumFloors: Object.freeze([2, 3, 4]),
    matchingAllegianceIds: Object.freeze(['faction_unbound_free_wanderer', 'unbound_wanderers']),
    matchingFashionCollections: Object.freeze(['troubadour_troupe', 'commoner_artisan_wayfarer', 'whitegull_maritime']),
    matchingGarmentKeywords: Object.freeze(['wanderer', 'cloak', 'hood', '浪人', '斗篷', '兜帽']),
    attireSaluteLineZh: '暗河摆渡人瞥见你的风尘斗篷，压低帽檐轻声道：「不挂王旗的自由人，上船看货吧。」',
    allegianceWelcomeZh: '流亡集市掌灯人认出无羁浪人行路结，免去盘查引你入暗集。',
    currencyEtiquette: 'gold_or_underworld_cipher',
    acceptsGoldCoins: true
  }),
  sunken_dynasty_wardens: Object.freeze({
    factionId: 'sunken_dynasty_wardens',
    nameZh: '沉没古朝守墓断剑卫',
    realmLayer: 'subterranean',
    stratumFloors: Object.freeze([5, 6]),
    matchingAllegianceIds: Object.freeze(['faction_dawncrown_realm', 'starfall_arcanists']),
    matchingFashionCollections: Object.freeze(['starfall_academy', 'sunspire_royal_court']),
    matchingGarmentKeywords: Object.freeze(['starfall', 'sunspire', 'scholar', '星陨', '古朝', '礼服']),
    attireSaluteLineZh: '守墓断剑卫横剑胸前默然致意：「知晓旧朝星轨礼制者，可入观星石廊而不惊扰先王安眠。」',
    allegianceWelcomeZh: '石殿守卫感应到古王畿正统誓约余韵，收起青铜断戟放行。',
    currencyEtiquette: 'solemn_oath_and_relic_tribute',
    acceptsGoldCoins: false
  })
});

export const THIRTEEN_REALMS_CUSTOMS_AND_ETIQUETTE_MAP = Object.freeze({
  ...NINE_SURFACE_POLITIES_CATALOG,
  ...FOUR_SUBTERRANEAN_FACTIONS_DIPLOMACY_CATALOG
});

const REALM_ALIAS_LOOKUP = Object.freeze({
  sunspire_royal_capital: 'kingdom_morningstar',
  kingdom_crowncrag_east: 'kingdom_morningstar',
  faction_dawncrown_realm: 'kingdom_morningstar',
  dawncrown_realm: 'kingdom_morningstar',
  wayfarer_guild: 'kingdom_morningstar',
  kingdom_copperanvil_west: 'commonwealth_copperanvil',
  faction_bronze_anvil_court: 'commonwealth_copperanvil',
  bronze_anvil_court: 'commonwealth_copperanvil',
  copperanvil_dwarves: 'commonwealth_copperanvil',
  neutral_druidic_grove_circle: 'concord_emerald_bough',
  faction_verdant_bough_pact: 'concord_emerald_bough',
  verdant_bough_pact: 'concord_emerald_bough',
  emerald_circle_druids: 'concord_emerald_bough',
  kingdom_frostspine_north: 'marches_ironthorn',
  silver_dawn_inquisition: 'marches_ironthorn',
  faction_chile_steppe_khanate: 'neutral_steppe_nomad_khanate',
  chile_steppe_khanate: 'neutral_steppe_nomad_khanate',
  neutral_free_caravan_harbor_league: 'kingdom_greyharbor_south',
  faction_whitegull_free_port: 'kingdom_greyharbor_south',
  whitegull_free_port: 'kingdom_greyharbor_south',
  starfall_arcanists: 'neutral_astral_monastic_order',
  myconid_spore_choir: 'myconid_spore_grove_commune',
  faction_unbound_free_wanderer: 'lantern_drifter_outcast_bazaar'
});

export function normalizeRealmOrSubterraneanFactionId(rawId = 'kingdom_morningstar') {
  const key = String(rawId || '').trim();
  if (!key) return 'kingdom_morningstar';
  const low = key.toLowerCase();
  if (THIRTEEN_REALMS_CUSTOMS_AND_ETIQUETTE_MAP[low]) return low;
  if (REALM_ALIAS_LOOKUP[low]) return REALM_ALIAS_LOOKUP[low];
  if (low.includes('myconid') || low.includes('蕈')) return 'myconid_spore_grove_commune';
  if (low.includes('deepwell') || low.includes('深井')) return 'deepwell_dwarven_miners_guild';
  if (low.includes('lantern') || low.includes('drifter') || low.includes('暗河')) return 'lantern_drifter_outcast_bazaar';
  if (low.includes('sunken_dynasty') || low.includes('守墓')) return 'sunken_dynasty_wardens';
  if (low.includes('copperanvil') || low.includes('dwarf') || low.includes('铜砧')) return 'commonwealth_copperanvil';
  if (low.includes('emerald') || low.includes('verdant') || low.includes('翠')) return 'concord_emerald_bough';
  if (low.includes('steppe') || low.includes('chile') || low.includes('敕勒')) return 'neutral_steppe_nomad_khanate';
  if (low.includes('whitegull') || low.includes('greyharbor') || low.includes('harbor') || low.includes('白鸥') || low.includes('灰港')) {
    return 'kingdom_greyharbor_south';
  }
  if (low.includes('astral') || low.includes('starfall') || low.includes('星陨')) return 'neutral_astral_monastic_order';
  if (low.includes('mistfen') || low.includes('草泽')) return 'neutral_mistfen_apothecary_coven';
  if (low.includes('clockwork') || low.includes('发条')) return 'neutral_clockwork_relic_expedition';
  if (low.includes('ironthorn') || low.includes('铁荆')) return 'marches_ironthorn';
  return 'kingdom_morningstar';
}

const NUMERIC_AFFINITY_KEY_RE = /(?:affinity|standing|reputation|rapport|discountPct|score|points|percent|pct|level|tierIndex)/i;
const PERCENT_OR_SCORE_TEXT_RE = /(?:\d+(?:\.\d+)?\s*%)|(?:好感(?:度)?\s*[:：]?\s*[+\-]?\d+)|(?:声望(?:值)?\s*[:：]?\s*[+\-]?\d+)|(?:Lv\.?\s*\d+)/i;

export function assertZeroHiddenStandingLeakInUiPayload(payload, label = 'PolityUiPayload') {
  const walk = (node, path) => {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      if (PERCENT_OR_SCORE_TEXT_RE.test(node)) {
        throw new Error(`Forbidden numeric/percentage affinity leak in ${label} at ${path}: "${node}"`);
      }
      return;
    }
    if (typeof node === 'number') {
      if (NUMERIC_AFFINITY_KEY_RE.test(path)) {
        throw new Error(`Forbidden numeric affinity key in ${label} at ${path}=${node}`);
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item, idx) => walk(item, `${path}[${idx}]`));
      return;
    }
    if (typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        if (NUMERIC_AFFINITY_KEY_RE.test(k) && typeof v === 'number') {
          throw new Error(`Forbidden numeric affinity field "${k}" in ${label}`);
        }
        walk(v, `${path}.${k}`);
      }
    }
  };
  walk(payload, 'root');
  return true;
}

export function verifyMyconidSporeBarterAdmission(offerContext = {}) {
  const realm = FOUR_SUBTERRANEAN_FACTIONS_DIPLOMACY_CATALOG.myconid_spore_grove_commune;
  const offersGoldOnly =
    Boolean(offerContext.offerGoldCoins) &&
    !offerContext.barterItemId &&
    (!Array.isArray(offerContext.offeredItems) || offerContext.offeredItems.length === 0);

  if (offersGoldOnly || offerContext.paymentMode === 'gold_coins') {
    return {
      ok: false,
      admitted: false,
      factionId: realm.factionId,
      factionNameZh: realm.nameZh,
      reasonCode: 'MYCONID_NON_GOLD_ETIQUETTE_REQUIRED',
      currencyEtiquette: realm.currencyEtiquette,
      acceptedBarterItems: [...realm.acceptedBarterItems],
      responseLineZh: realm.goldRejectionLineZh
    };
  }

  const candidateIds = [
    offerContext.barterItemId,
    ...(Array.isArray(offerContext.offeredItems) ? offerContext.offeredItems : []),
    ...Object.keys(offerContext.inventory || {}).filter((k) => Number(offerContext.inventory[k]) > 0)
  ].filter(Boolean);

  const matchedItem = candidateIds.find(
    (id) => realm.acceptedBarterItems.includes(id) || String(id).includes('spore') || String(id).includes('spring_water')
  );

  if (!matchedItem) {
    return {
      ok: false,
      admitted: false,
      factionId: realm.factionId,
      factionNameZh: realm.nameZh,
      reasonCode: 'MISSING_SPORE_OR_SPRINGWATER_BARTER_GIFT',
      currencyEtiquette: realm.currencyEtiquette,
      acceptedBarterItems: [...realm.acceptedBarterItems],
      responseLineZh: '蕈人哨卫静静垂下菌伞：请奉上发光孢子晶簇、山泉净水或森林腐殖菌肥以示友善。'
    };
  }

  if (offerContext.inventory && typeof offerContext.inventory === 'object' && offerContext.consumeBarterItem !== false) {
    if (Number(offerContext.inventory[matchedItem]) > 0) {
      offerContext.inventory[matchedItem] -= 1;
    }
  }

  return {
    ok: true,
    admitted: true,
    factionId: realm.factionId,
    factionNameZh: realm.nameZh,
    acceptedItemId: matchedItem,
    currencyEtiquette: realm.currencyEtiquette,
    unlockedSporeSanctuaryTrade: true,
    responseLineZh: realm.barterSuccessLineZh
  };
}

export function evaluatePolityEtiquetteAndAttireRecognition(realmOrFactionId, playerContext = {}, rapportEngine = null) {
  const normId = normalizeRealmOrSubterraneanFactionId(realmOrFactionId);
  const spec = THIRTEEN_REALMS_CUSTOMS_AND_ETIQUETTE_MAP[normId];

  const allegianceId = String(
    playerContext.startingAllegianceId ||
      playerContext.allegianceFactionId ||
      playerContext.characterCreation?.allegianceFactionId ||
      ''
  ).trim();

  const wornCollections = [
    playerContext.wornCollectionId,
    playerContext.outfitCollectionId,
    ...(Array.isArray(playerContext.wornCollections) ? playerContext.wornCollections : [])
  ]
    .filter(Boolean)
    .map((s) => String(s).toLowerCase());

  const garmentHay = [
    playerContext.wornOutfitId,
    playerContext.wornOutfitNameZh,
    ...(Array.isArray(playerContext.wornGarmentIds) ? playerContext.wornGarmentIds : [])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const allegianceMatched = Boolean(
    allegianceId && spec.matchingAllegianceIds.some((a) => a.toLowerCase() === allegianceId.toLowerCase())
  );

  const attireMatched = Boolean(
    spec.matchingFashionCollections.some((c) => wornCollections.includes(c.toLowerCase())) ||
      spec.matchingGarmentKeywords.some((kw) => garmentHay.includes(kw.toLowerCase()))
  );

  if (rapportEngine && (allegianceMatched || attireMatched)) {
    if (allegianceMatched) {
      rapportEngine.applyStartingAllegianceSeed(allegianceId, playerContext);
    }
    if (attireMatched) {
      rapportEngine.recordOrganicPolityDeed(normId, 'wear_matching_cultural_attire', { oncePerOutfit: true });
    }
  }

  const qualEval = rapportEngine
    ? rapportEngine.getQualitativeEvaluationLabelZh(normId, { allegianceMatched, attireMatched })
    : allegianceMatched || attireMatched
      ? '街坊熟识'
      : '初来乍到';

  let guardReactionCode = 'standard_civic_inspection';
  let guardGesturePose = 'guard_attention_idle';
  let greetingZh = `${spec.nameZh}守卫例行打量来客，叮嘱遵守当地礼法。`;

  if (attireMatched && allegianceMatched) {
    guardReactionCode = 'homeland_regalia_salute';
    guardGesturePose = 'salute_chest_fist';
    greetingZh = `${spec.attireSaluteLineZh}（故土归人，倍感亲切）`;
  } else if (attireMatched) {
    guardReactionCode = normId === 'deepwell_dwarven_miners_guild' ? 'foreman_craftsman_kinship' : 'cultural_attire_salute';
    guardGesturePose = 'salute_chest_fist';
    greetingZh = spec.attireSaluteLineZh;
  } else if (allegianceMatched) {
    guardReactionCode = 'sworn_allegiance_kinship';
    guardGesturePose = 'nod_warm_greeting';
    greetingZh = spec.allegianceWelcomeZh;
  }

  return {
    realmId: normId,
    realmNameZh: spec.nameZh,
    realmLayer: spec.realmLayer,
    allegianceRecognized: allegianceMatched,
    culturalAttireRecognized: attireMatched,
    acceleratesLocalTrust: Boolean(allegianceMatched || attireMatched),
    currencyEtiquette: spec.currencyEtiquette,
    acceptsGoldCoins: spec.acceptsGoldCoins !== false,
    reputationEvaluationZh: qualEval,
    guardReactionCode,
    guardGesturePose,
    greetingZh
  };
}

/* ----------------------------------------------------------------------------
 * ImplicitPolityRapportAndPrivilegeEngine (WeakMap-backed, 0 Numeric UI Leak)
 * -------------------------------------------------------------------------- */

const _PRIVATE_POLITY_RAPPORT_MAP = new WeakMap();

const ORGANIC_CIVIC_DEED_WEIGHTS = Object.freeze({
  starting_allegiance_homeland: 28,
  starting_allegiance_cordial_neighbor: 14,
  wear_matching_cultural_attire: 12,
  help_neighbor_repair_house: 18,
  help_neighbor_repair_roof: 18,
  dine_at_local_restaurant: 10,
  dine_at_local_tavern_restaurant: 10,
  pay_leased_shop_rent_on_time: 18,
  pay_shop_lease_rent_on_time: 18,
  busk_folk_ballad_on_street: 12,
  busk_folk_ballad_in_square: 12,
  turn_in_wanted_outlaw: 22,
  escort_wanted_outlaw_to_prison: 22,
  escort_harbor_ship_or_caravan: 16,
  complete_local_guild_commission: 15
});

const ALLEGIANCE_SEED_BONUSES = Object.freeze({
  faction_dawncrown_realm: Object.freeze({
    kingdom_morningstar: 28,
    kingdom_greyharbor_south: 14,
    sunken_dynasty_wardens: 12
  }),
  faction_verdant_bough_pact: Object.freeze({
    concord_emerald_bough: 28,
    neutral_steppe_nomad_khanate: 12,
    myconid_spore_grove_commune: 16
  }),
  faction_bronze_anvil_court: Object.freeze({
    commonwealth_copperanvil: 28,
    deepwell_dwarven_miners_guild: 24,
    neutral_clockwork_relic_expedition: 14
  }),
  faction_chile_steppe_khanate: Object.freeze({
    neutral_steppe_nomad_khanate: 28,
    kingdom_greyharbor_south: 12
  }),
  faction_whitegull_free_port: Object.freeze({
    kingdom_greyharbor_south: 28,
    kingdom_morningstar: 12,
    lantern_drifter_outcast_bazaar: 12
  }),
  faction_unbound_free_wanderer: Object.freeze({
    lantern_drifter_outcast_bazaar: 26,
    kingdom_greyharbor_south: 14
  })
});

export class ImplicitPolityRapportAndPrivilegeEngine {
  constructor() {
    _PRIVATE_POLITY_RAPPORT_MAP.set(this, {
      ledger: new Map(),
      seededAllegiances: new Set(),
      attireBonusedRealms: new Set(),
      issuedHarborCharters: new Map()
    });
  }

  _getHiddenPoints(realmId) {
    const store = _PRIVATE_POLITY_RAPPORT_MAP.get(this);
    const norm = normalizeRealmOrSubterraneanFactionId(realmId);
    return store.ledger.get(norm) || 0;
  }

  _addHiddenPoints(realmId, delta) {
    const store = _PRIVATE_POLITY_RAPPORT_MAP.get(this);
    const norm = normalizeRealmOrSubterraneanFactionId(realmId);
    const next = clamp((store.ledger.get(norm) || 0) + Number(delta || 0), 0, 120);
    store.ledger.set(norm, next);
    return next;
  }

  applyStartingAllegianceSeed(allegianceOrCharacterState, _playerContext = {}) {
    const store = _PRIVATE_POLITY_RAPPORT_MAP.get(this);
    const allegianceId = String(
      typeof allegianceOrCharacterState === 'string'
        ? allegianceOrCharacterState
        : allegianceOrCharacterState?.allegianceFactionId ||
            allegianceOrCharacterState?.startingAllegianceId ||
            ''
    ).trim();

    if (!allegianceId) {
      return { ok: false, reasonCode: 'MISSING_ALLEGIANCE_ID' };
    }
    if (!store.seededAllegiances.has(allegianceId)) {
      store.seededAllegiances.add(allegianceId);
      const map = ALLEGIANCE_SEED_BONUSES[allegianceId] || {
        [normalizeRealmOrSubterraneanFactionId(allegianceId)]: 26
      };
      for (const [rId, pts] of Object.entries(map)) {
        this._addHiddenPoints(rId, pts);
      }
    }
    const homeRealmId = normalizeRealmOrSubterraneanFactionId(allegianceId);
    return {
      ok: true,
      startingAllegianceId: allegianceId,
      homelandRealmId: homeRealmId,
      homelandRealmNameZh: THIRTEEN_REALMS_CUSTOMS_AND_ETIQUETTE_MAP[homeRealmId]?.nameZh || homeRealmId,
      reputationEvaluationZh: this.getQualitativeEvaluationLabelZh(homeRealmId)
    };
  }

  recordOrganicPolityDeed(polityOrFactionId, deedKey, context = {}) {
    const store = _PRIVATE_POLITY_RAPPORT_MAP.get(this);
    const normId = normalizeRealmOrSubterraneanFactionId(polityOrFactionId);
    if (deedKey === 'wear_matching_cultural_attire' && context.oncePerOutfit) {
      const key = `${normId}::attire`;
      if (store.attireBonusedRealms.has(key)) {
        return this.evaluateQualitativePolityPrivilegesForUI(normId, context);
      }
      store.attireBonusedRealms.add(key);
    }
    const weight = ORGANIC_CIVIC_DEED_WEIGHTS[deedKey] ?? 12;
    this._addHiddenPoints(normId, weight);
    return this.evaluateQualitativePolityPrivilegesForUI(normId, context);
  }

  _resolveTierObject(realmId, bonusFlags = {}) {
    let pts = this._getHiddenPoints(realmId);
    if (bonusFlags.allegianceMatched && pts < 22) pts += 22;
    if (bonusFlags.attireMatched) pts += 10;

    if (pts >= 82) return QUALITATIVE_RAPPORT_TIERS_4[3]; // 世代盟友
    if (pts >= 50) return QUALITATIVE_RAPPORT_TIERS_4[2]; // 城邦贵宾
    if (pts >= 22) return QUALITATIVE_RAPPORT_TIERS_4[1]; // 街坊熟识
    return QUALITATIVE_RAPPORT_TIERS_4[0]; // 初来乍到
  }

  getQualitativeEvaluationLabelZh(realmId, bonusFlags = {}) {
    return this._resolveTierObject(realmId, bonusFlags).evaluationZh;
  }

  evaluateQualitativePolityPrivilegesForUI(polityOrFactionId, playerContext = {}) {
    const normId = normalizeRealmOrSubterraneanFactionId(polityOrFactionId);
    const spec = THIRTEEN_REALMS_CUSTOMS_AND_ETIQUETTE_MAP[normId];
    const etiquette = evaluatePolityEtiquetteAndAttireRecognition(normId, playerContext, null);
    const tier = this._resolveTierObject(normId, {
      allegianceMatched: etiquette.allegianceRecognized,
      attireMatched: etiquette.culturalAttireRecognized
    });

    const hasSummons = Boolean(playerContext.hasActiveJudicialSummons);
    const isFamiliarOrAbove = tier.tierKey !== 'newcomer';
    const isVipOrAbove = tier.tierKey === 'city_honored_guest' || tier.tierKey === 'generational_ally';
    const isGenerational = tier.tierKey === 'generational_ally';

    const uiPayload = {
      polityId: normId,
      polityNameZh: spec.nameZh,
      realmLayer: spec.realmLayer,
      reputationEvaluationZh: tier.evaluationZh,
      demeanorTierKey: tier.tierKey,
      townsfolkAttitudeZh: hasSummons
        ? '巡街卫兵正核查你名下的治安传票，须先赴王城治安牢狱销案方可恢复贵宾礼遇。'
        : tier.townsfolkToneZh,
      attireGreetingZh: etiquette.greetingZh,
      privileges: {
        polityCeremonialTailoringUnlocked: !hasSummons && isFamiliarOrAbove,
        royalAuctionVipSeatUnlocked: !hasSummons && isVipOrAbove,
        primeShopLeasePriorityUnlocked: !hasSummons && isVipOrAbove,
        harborBerthingFeeWaived: !hasSummons && isVipOrAbove,
        sovereignSafeConductCharterUnlocked: !hasSummons && isGenerational,
        auctionSeatNoticeZh: !hasSummons && isVipOrAbove
          ? '已获王都八角穹顶大拍卖行红绒贵宾席举牌资格'
          : '在城内行善助邻、守信经营或押匪靖安，受邀成为城邦贵宾后开启贵宾席',
        leasePriorityNoticeZh: !hasSummons && isVipOrAbove
          ? '已获黄金街口旺铺与临港大栈房优先承租权'
          : '目前可承租普通街巷铺面，口碑升至城邦贵宾后开放黄金地段',
        harborBerthingNoticeZh: !hasSummons && isVipOrAbove
          ? '已获授港务通关旌旗契书，进出辖区海港免收停泊规费'
          : '进港按常例办理停泊登记'
      }
    };

    assertZeroHiddenStandingLeakInUiPayload(uiPayload, 'QualitativePolityPrivilegesUI');
    return uiPayload;
  }

  issueHarborNavigationCharterForUI(polityOrHarborId, playerContext = {}) {
    const store = _PRIVATE_POLITY_RAPPORT_MAP.get(this);
    const normId = normalizeRealmOrSubterraneanFactionId(polityOrHarborId);
    const priv = this.evaluateQualitativePolityPrivilegesForUI(normId, playerContext);

    if (playerContext.isRemote === true || playerContext.onSite === false) {
      return {
        ok: false,
        reasonCode: 'MUST_VISIT_HARBORMASTER_DESK',
        noticeZh: '请亲临海港栈桥港务官案前办理航海通关契书。'
      };
    }
    if (playerContext.hasActiveJudicialSummons) {
      return {
        ok: false,
        reasonCode: 'ACTIVE_JUDICIAL_SUMMONS_BLOCKS_CHARTER',
        noticeZh: '名下尚有未结治安传票，港务司暂缓签发远洋通关契书。'
      };
    }

    const charter = {
      charterId: `harbor_charter_${normId}`,
      itemId: 'charter_pelagic_harbor_berthing_seal',
      nameZh: `${priv.polityNameZh}港务通航停泊契书`,
      polityId: normId,
      polityNameZh: priv.polityNameZh,
      reputationEvaluationZh: priv.reputationEvaluationZh,
      berthingFeeWaived: priv.privileges.harborBerthingFeeWaived,
      berthPrivilegeZh: priv.privileges.harborBerthingFeeWaived
        ? '贵宾免征停泊规费，直泊内港避风栈桥'
        : '常规外港泊位核验放行'
    };
    store.issuedHarborCharters.set(normId, charter);
    assertZeroHiddenStandingLeakInUiPayload(charter, 'HarborNavigationCharterUI');
    return {
      ok: true,
      charter
    };
  }
}

/* ----------------------------------------------------------------------------
 * PolityJusticeAndPrisonDirector — Royal Bastion Prison Justice Closed Loop
 *   1. Field capture & on-site escort handover of wanted outlaws/pirates (35~280 GP)
 *   2. Night-trespass / pilfering summons -> bail redemption OR mine-beetle penal labor
 *   3. Iron-barred cell visitation -> dark-river drifter black-market & shipwreck leads
 * -------------------------------------------------------------------------- */

export const WANTED_OUTLAW_WARRANTS_CATALOG = Object.freeze({
  outlaw_alley_pickpocket_rat: Object.freeze({
    id: 'outlaw_alley_pickpocket_rat',
    nameZh: '暗巷惯偷「灰鼠」巴克',
    crimeZh: '夜市连环割袋窃银',
    jurisdictionPolityId: 'kingdom_morningstar',
    bountyGp: 45,
    threatRankZh: '轻犯'
  }),
  outlaw_dockside_smuggler_jack: Object.freeze({
    id: 'outlaw_dockside_smuggler_jack',
    nameZh: '私盐恶霸「铁钩」杰克',
    crimeZh: '霸占渔渡敲诈渔船',
    jurisdictionPolityId: 'kingdom_greyharbor_south',
    bountyGp: 75,
    threatRankZh: '惯犯'
  }),
  outlaw_steppe_horse_rustler: Object.freeze({
    id: 'outlaw_steppe_horse_rustler',
    nameZh: '边驿盗马贼「黑鬃」胡克',
    crimeZh: '夜袭驿站盗掠官马',
    jurisdictionPolityId: 'marches_ironthorn',
    bountyGp: 115,
    threatRankZh: '悍匪'
  }),
  outlaw_highroad_brigand_chief: Object.freeze({
    id: 'outlaw_highroad_brigand_chief',
    nameZh: '官道劫匪头目「断刀」疤克',
    crimeZh: '设障劫掠城际商驼马车',
    jurisdictionPolityId: 'kingdom_morningstar',
    bountyGp: 145,
    threatRankZh: '匪首'
  }),
  outlaw_deepmine_ore_raider: Object.freeze({
    id: 'outlaw_deepmine_ore_raider',
    nameZh: '矿道劫矿头目「黑锤」格鲁',
    crimeZh: '炸毁矿轨抢夺秘银原矿',
    jurisdictionPolityId: 'commonwealth_copperanvil',
    bountyGp: 195,
    threatRankZh: '重犯'
  }),
  outlaw_coastal_corsair_captain: Object.freeze({
    id: 'outlaw_coastal_corsair_captain',
    nameZh: '近海海盗船长「独眼鲨」摩根',
    crimeZh: '焚掠外海灯塔商船',
    jurisdictionPolityId: 'kingdom_greyharbor_south',
    bountyGp: 245,
    threatRankZh: '海寇首领'
  }),
  outlaw_counterfeit_seal_ringmaster: Object.freeze({
    id: 'outlaw_counterfeit_seal_ringmaster',
    nameZh: '伪印走私首脑「银狐」维克',
    crimeZh: '伪造王室通关火漆倒卖军械',
    jurisdictionPolityId: 'kingdom_morningstar',
    bountyGp: 280,
    threatRankZh: '钦命要犯'
  })
});

export const CIVIC_INFRACTION_RULES_CATALOG = Object.freeze({
  night_trespass_restricted_ward: Object.freeze({
    id: 'night_trespass_restricted_ward',
    titleZh: '夜闯内城禁苑戒严区',
    witnessZh: '巡夜提灯卫兵当场撞破',
    bailGp: 65,
    laborTaskTitleZh: '清剿王室矿道噬铁虫巢（0金抵罪）'
  }),
  petty_pilfering_caught: Object.freeze({
    id: 'petty_pilfering_caught',
    titleZh: '顺手牵羊窃取铺面货品',
    witnessZh: '商铺掌柜与巡街治安官人赃并获',
    bailGp: 85,
    laborTaskTitleZh: '清剿深井支脉噬铁虫群（0金抵罪）'
  }),
  harbor_unlicensed_contraband: Object.freeze({
    id: 'harbor_unlicensed_contraband',
    titleZh: '夹带未报关违禁火药入港',
    witnessZh: '港务缉私巡卫开箱查获',
    bailGp: 140,
    laborTaskTitleZh: '疏浚旧港暗渠并清剿噬铁虫（0金抵罪）'
  })
});

const PRISON_CELL_UNDERWORLD_LEADS = Object.freeze([
  Object.freeze({
    leadId: 'intel_dark_river_drifter_bazaar_cipher',
    cellLabelZh: '东侧一号铁栅牢房（老走私客）',
    cipherPhraseZh: '夜潮提灯三叩石',
    unlockedTargetId: 'lantern_drifter_outcast_bazaar',
    intelSummaryZh: '地下二层暗河渡口持油灯轻叩青石三声，流亡集市摆渡人便会现身交易稀罕黑市旧物。'
  }),
  Object.freeze({
    leadId: 'intel_pelagic_sunken_galleon_reef',
    cellLabelZh: '西侧三号铁栅牢房（独腿老舵手）',
    cipherPhraseZh: '白崖东南双礁沉船',
    unlockedTargetId: 'island_06_sunken_galleon_atoll',
    intelSummaryZh: '外海白崖灯塔东南偏南航线双暗礁浅滩下，沉着一艘满载古银盘与海图的旧朝商船。'
  })
]);

export class PolityJusticeAndPrisonDirector {
  constructor(options = {}) {
    this.rapportEngine = options.rapportEngine || new ImplicitPolityRapportAndPrivilegeEngine();
    this.diplomacySimulator = options.diplomacySimulator || null;
    this.capturedOutlaws = new Map(); // outlawId -> captureRecord
    this.redeemedBounties = new Set();
    this.activeSummonsByPolity = new Map(); // polityId -> summonsRecord[]
    this.activeLaborPenanceByPolity = new Map(); // polityId -> laborRecord
    this.discoveredUnderworldLeads = new Set();
    this.publicSecurityShiftByPolity = new Map(); // internal qualitative counter
    this._summonsSeq = 1;
  }

  _verifyAtRoyalPrisonWardenDesk(polityId, actorContext = {}) {
    const normPolity = normalizeRealmOrSubterraneanFactionId(polityId);
    if (actorContext.isRemote === true || actorContext.onSite === false || actorContext.awayFromCounter === true) {
      return {
        ok: false,
        reasonCode: 'NOT_AT_WARDEN_DESK',
        messageZh: '须亲自押解或前往王城铁栅治安牢狱典狱官木案前（4.5米内）当面办理。'
      };
    }
    if (actorContext.isRoyalCapital === false || actorContext.urbanScale === 'village' || actorContext.settlementScale === 'village') {
      return {
        ok: false,
        reasonCode: 'PRISON_ONLY_IN_ROYAL_CAPITAL',
        messageZh: '王城铁栅治安牢狱仅设于王都与重镇巨城，乡野村镇无权审理核销。'
      };
    }
    if (Number.isFinite(Number(actorContext.distanceM)) && Number(actorContext.distanceM) > 4.5) {
      return {
        ok: false,
        reasonCode: 'TOO_FAR_FROM_WARDEN_DESK',
        messageZh: '距离典狱官值班木案过远，请走近至铁刺吊闸门厅案前交接。'
      };
    }
    return { ok: true, polityId: normPolity };
  }

  getQualitativeSecurityStatusZh(polityId) {
    const norm = normalizeRealmOrSubterraneanFactionId(polityId);
    const shift = this.publicSecurityShiftByPolity.get(norm) || 0;
    if (shift >= 2) return '路不拾遗，商旅安宁';
    if (shift === 1) return '哨骑勤勉，官道靖平';
    if (shift < 0) return '宵小出没，夜巡戒严';
    return '城防井然，按律巡查';
  }

  captureWantedOutlawInField(outlawId, captureContext = {}) {
    const spec = WANTED_OUTLAW_WARRANTS_CATALOG[outlawId];
    if (!spec) {
      return { ok: false, reasonCode: 'UNKNOWN_WANTED_OUTLAW', messageZh: `未登记的通缉犯：${outlawId}` };
    }
    if (this.redeemedBounties.has(spec.id)) {
      return { ok: false, reasonCode: 'OUTLAW_ALREADY_IMPRISONED', messageZh: `${spec.nameZh}已被收押入狱。` };
    }
    const clampedBounty = clamp(Math.round(Number(spec.bountyGp)), 35, 280);
    const rec = {
      outlawId: spec.id,
      nameZh: spec.nameZh,
      crimeZh: spec.crimeZh,
      jurisdictionPolityId: spec.jurisdictionPolityId,
      bountyGp: clampedBounty,
      capturedLocationZh: captureContext.locationZh || '野外官道隘口',
      escortStatus: 'in_custody_awaiting_warden_handover',
      mustEscortToRoyalPrison: true
    };
    this.capturedOutlaws.set(spec.id, rec);
    return {
      ok: true,
      captureRecord: rec,
      messageZh: `已用精铁手铐生擒${spec.nameZh}！须亲自押赴王城铁栅治安牢狱典狱官案前验明正身方可领赏。`
    };
  }

  turnInCapturedOutlawAtWardenDesk(outlawId, actorContext = {}) {
    const spec = WANTED_OUTLAW_WARRANTS_CATALOG[outlawId];
    const targetPolity = actorContext.polityId || spec?.jurisdictionPolityId || 'kingdom_morningstar';
    const gate = this._verifyAtRoyalPrisonWardenDesk(targetPolity, actorContext);
    if (!gate.ok) return gate;

    const captured = this.capturedOutlaws.get(outlawId);
    if (!captured) {
      return {
        ok: false,
        reasonCode: 'OUTLAW_NOT_IN_CUSTODY',
        messageZh: '尚未在野外擒获并押解该名通缉犯，无法空手领赏。'
      };
    }

    const rewardGp = clamp(captured.bountyGp, 35, 280);
    this.capturedOutlaws.delete(outlawId);
    this.redeemedBounties.add(outlawId);

    if (actorContext.wallet && typeof actorContext.wallet === 'object') {
      actorContext.wallet.gold = Math.max(0, Number(actorContext.wallet.gold || 0)) + rewardGp;
    }
    if (typeof actorContext.gold === 'number') {
      actorContext.gold = Math.max(0, actorContext.gold) + rewardGp;
    }

    const prevSec = this.publicSecurityShiftByPolity.get(gate.polityId) || 0;
    this.publicSecurityShiftByPolity.set(gate.polityId, prevSec + 1);
    const priv = this.rapportEngine.recordOrganicPolityDeed(gate.polityId, 'turn_in_wanted_outlaw', actorContext);

    return {
      ok: true,
      buildingId: 'royal_bastion_prison_dungeon',
      serviceId: 'turn_in_wanted_outlaw_bounty',
      outlawId: captured.outlawId,
      outlawNameZh: captured.nameZh,
      bountyAwardedGp: rewardGp,
      updatedGold: actorContext.wallet?.gold ?? actorContext.gold ?? null,
      publicSecurityStatusZh: this.getQualitativeSecurityStatusZh(gate.polityId),
      reputationEvaluationZh: priv.reputationEvaluationZh,
      messageZh: `典狱官核验火漆海捕文书无误，将${captured.nameZh}押入锻铁栅栏重牢，当场兑付王室缉捕赏金 ${rewardGp} GP！`
    };
  }

  issueCivicInfractionSummons(polityId = 'kingdom_morningstar', infractionType = 'night_trespass_restricted_ward', _details = {}) {
    const normPolity = normalizeRealmOrSubterraneanFactionId(polityId);
    const rule = CIVIC_INFRACTION_RULES_CATALOG[infractionType] || CIVIC_INFRACTION_RULES_CATALOG.night_trespass_restricted_ward;
    const summons = {
      summonsId: `summons_${normPolity}_${this._summonsSeq++}`,
      polityId: normPolity,
      polityNameZh: THIRTEEN_REALMS_CUSTOMS_AND_ETIQUETTE_MAP[normPolity]?.nameZh || normPolity,
      infractionType: rule.id,
      titleZh: rule.titleZh,
      witnessZh: rule.witnessZh,
      bailCostGp: clamp(rule.bailGp, 30, 180),
      laborAlternativeZh: rule.laborTaskTitleZh,
      statusZh: '传票待销案'
    };
    const list = this.activeSummonsByPolity.get(normPolity) || [];
    list.push(summons);
    this.activeSummonsByPolity.set(normPolity, list);
    return {
      ok: true,
      summons,
      messageZh: `${rule.witnessZh}：已签发${summons.polityNameZh}治安传票（${rule.titleZh}），请赴王城治安牢狱缴纳保释金或领劳役抵罪。`
    };
  }

  getActiveSummonsForPolity(polityId) {
    const norm = normalizeRealmOrSubterraneanFactionId(polityId);
    return [...(this.activeSummonsByPolity.get(norm) || [])];
  }

  payBailAtWardenDesk(polityId = 'kingdom_morningstar', actorContext = {}) {
    const gate = this._verifyAtRoyalPrisonWardenDesk(polityId, actorContext);
    if (!gate.ok) return gate;

    const active = this.activeSummonsByPolity.get(gate.polityId) || [];
    if (active.length === 0) {
      return { ok: false, reasonCode: 'NO_ACTIVE_SUMMONS', messageZh: '你在本辖区并无未结治安传票，身家清白。' };
    }

    const totalBailGp = active.reduce((sum, s) => sum + Number(s.bailCostGp || 65), 0);
    const currentGold = Number(actorContext.wallet?.gold ?? actorContext.gold ?? 500);
    if (currentGold < totalBailGp) {
      return {
        ok: false,
        reasonCode: 'INSUFFICIENT_GOLD_FOR_BAIL',
        requiredBailGp: totalBailGp,
        messageZh: `随身金币不足缴纳保释罚金（需 ${totalBailGp} GP），可改选清剿矿道噬铁虫劳役抵罪。`
      };
    }

    if (actorContext.wallet && typeof actorContext.wallet === 'object') {
      actorContext.wallet.gold = currentGold - totalBailGp;
    }
    if (typeof actorContext.gold === 'number') {
      actorContext.gold = currentGold - totalBailGp;
    }

    const clearedCount = active.length;
    this.activeSummonsByPolity.set(gate.polityId, []);
    this.activeLaborPenanceByPolity.delete(gate.polityId);

    return {
      ok: true,
      buildingId: 'royal_bastion_prison_dungeon',
      serviceId: 'pay_bail_release_prisoner',
      polityId: gate.polityId,
      clearedSummonsCount: clearedCount,
      bailPaidGp: totalBailGp,
      updatedGold: actorContext.wallet?.gold ?? actorContext.gold ?? currentGold - totalBailGp,
      recordStatusZh: '案底已清',
      messageZh: `已在典狱官木案缴清保释罚金 ${totalBailGp} GP，加盖枢密特赦火漆印，辖区治安传票全部销除！`
    };
  }

  acceptMineBeetlePenalLaborAtPrison(polityId = 'kingdom_morningstar', actorContext = {}) {
    const gate = this._verifyAtRoyalPrisonWardenDesk(polityId, actorContext);
    if (!gate.ok) return gate;
    const active = this.activeSummonsByPolity.get(gate.polityId) || [];
    if (active.length === 0) {
      return { ok: false, reasonCode: 'NO_ACTIVE_SUMMONS', messageZh: '名下无待销案传票，无需服劳役。' };
    }
    const laborTask = {
      taskId: `penal_labor_iron_beetles_${gate.polityId}`,
      polityId: gate.polityId,
      titleZh: '清剿官矿支道噬铁虫群',
      completed: false
    };
    this.activeLaborPenanceByPolity.set(gate.polityId, laborTask);
    return {
      ok: true,
      laborTask,
      messageZh: '已领受抵罪劳役令：前往官矿支道清剿啃食矿轨的噬铁虫群即可免罚金销案。'
    };
  }

  completeMineBeetlePenalLaborAtPrison(polityId = 'kingdom_morningstar', actorContext = {}) {
    const gate = this._verifyAtRoyalPrisonWardenDesk(polityId, actorContext);
    if (!gate.ok) return gate;
    const labor = this.activeLaborPenanceByPolity.get(gate.polityId);
    if (!labor) {
      return { ok: false, reasonCode: 'NO_ACTIVE_LABOR_ORDER', messageZh: '请先在典狱官案前申领噬铁虫清剿劳役令。' };
    }
    labor.completed = true;
    this.activeLaborPenanceByPolity.delete(gate.polityId);
    const clearedCount = (this.activeSummonsByPolity.get(gate.polityId) || []).length;
    this.activeSummonsByPolity.set(gate.polityId, []);
    return {
      ok: true,
      polityId: gate.polityId,
      clearedSummonsCount: clearedCount,
      bailPaidGp: 0,
      recordStatusZh: '劳役抵罪已销案',
      messageZh: '典狱官查验噬铁虫甲壳无误，当场勾销治安传票，免除全部保释罚金！'
    };
  }

  visitPrisonCellForUnderworldIntel(polityId = 'kingdom_morningstar', actorContext = {}) {
    const gate = this._verifyAtRoyalPrisonWardenDesk(polityId, actorContext);
    if (!gate.ok) return gate;

    const feeGp = 15;
    const hasPassItem = Boolean(actorContext.inventory?.gaol_visitation_pass > 0);
    if (hasPassItem) {
      actorContext.inventory.gaol_visitation_pass -= 1;
    } else {
      const curGold = Number(actorContext.wallet?.gold ?? actorContext.gold ?? 500);
      if (curGold < feeGp) {
        return { ok: false, reasonCode: 'INSUFFICIENT_GOLD_FOR_VISITATION', messageZh: '需地牢探监通行木牌或 15 GP 茶水规费。' };
      }
      if (actorContext.wallet && typeof actorContext.wallet === 'object') actorContext.wallet.gold = curGold - feeGp;
      if (typeof actorContext.gold === 'number') actorContext.gold = curGold - feeGp;
    }

    const leadIdx = this.discoveredUnderworldLeads.size % PRISON_CELL_UNDERWORLD_LEADS.length;
    const lead = PRISON_CELL_UNDERWORLD_LEADS[leadIdx];
    this.discoveredUnderworldLeads.add(lead.leadId);

    return {
      ok: true,
      buildingId: 'royal_bastion_prison_dungeon',
      serviceId: 'visit_cell_underworld_intel',
      lead,
      unlockedDarkRiverCipher: '夜潮提灯三叩石',
      unlockedShipwreckClueId: 'island_06_sunken_galleon_atoll',
      messageZh: `隔着锻铁牢栅低语，${lead.cellLabelZh}透露密闻：${lead.intelSummaryZh}`
    };
  }

  buildRoyalPrisonWardenUiPayload(polityId = 'kingdom_morningstar', actorContext = {}) {
    const normPolity = normalizeRealmOrSubterraneanFactionId(polityId);
    const activeSummons = this.getActiveSummonsForPolity(normPolity);
    const captive = Array.from(this.capturedOutlaws.values())[0] || null;
    const priv = this.rapportEngine.evaluateQualitativePolityPrivilegesForUI(normPolity, {
      ...actorContext,
      hasActiveJudicialSummons: activeSummons.length > 0
    });

    const uiViewData = {
      polityId: normPolity,
      polityNameZh: priv.polityNameZh,
      buildingId: 'royal_bastion_prison_dungeon',
      buildingNameZh: '王城铁栅治安牢狱',
      wardenNameZh: '铁面典狱官雷恩',
      urbanScale: actorContext.urbanScale || 'royal_capital',
      isRoyalCapital: actorContext.isRoyalCapital !== false,
      isOnSite: actorContext.isRemote !== true && actorContext.onSite !== false,
      gold: Math.max(0, Math.round(Number(actorContext.wallet?.gold ?? actorContext.gold ?? 520))),
      wantedBountyGp: captive ? captive.bountyGp : 145,
      captiveOutlawNameZh: captive ? captive.nameZh : '尚无押解在途囚犯',
      bailCostGp: activeSummons.length > 0 ? activeSummons.reduce((s, x) => s + x.bailCostGp, 0) : 65,
      judicialRecordStatusZh: activeSummons.length > 0 ? `待销案（${activeSummons[0].titleZh}）` : '身家清白',
      visitationFeeGp: 15,
      publicSecurityStatusZh: this.getQualitativeSecurityStatusZh(normPolity),
      reputationEvaluationZh: priv.reputationEvaluationZh
    };

    assertZeroHiddenStandingLeakInUiPayload(uiViewData, 'RoyalPrisonWardenUiPayload');
    return uiViewData;
  }
}

export const GLOBAL_FACTION_WORLD_SIMULATOR = new FactionWorldSimulator();
export default FactionWorldSimulator;
