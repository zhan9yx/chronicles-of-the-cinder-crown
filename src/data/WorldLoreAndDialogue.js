/**
 * src/data/WorldLoreAndDialogue.js
 * Chronicles of the Cinder Crown (《烬冠之门》) - V16 World Lore, Six Neutral Enclaves Gazetteer,
 * Leader Dialogue Trees, 32 Practical Field/Camp/Faction Utility Artifact Inscriptions,
 * and 25 Subdivided Hostile Faction Unit Ecological & Tactical Dossiers.
 *
 * Style & Formatting Invariants:
 *   - Classical, grounded Sword-and-Sorcery gazetteer prose with concrete tactical & ecological detail.
 *   - Strictly 0 Unicode Emojis and 0 spaced middle-dots anywhere in file.
 */

import { resolveTerm, LEXICON_LEGACY_ALIASES } from '../i18n/index.js';

function _fnv1a32ResidentKey(raw) {
  let h = 0x811c9dc5;
  const s = String(raw || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

const _LEGACY_RESIDENT_ASCII_ALIASES = Object.freeze({
  otto: 'npc_otto_renn',
  otto_renn: 'npc_otto_renn',
  'npc.otto_renn': 'npc_otto_renn',
  npc_otto_renn: 'npc_otto_renn',
  resident_dialogue_otto_renn: 'npc_otto_renn',
  laio: 'npc_otto_renn',
  laios: 'npc_otto_renn',
  laio_ironcauldron: 'npc_otto_renn',
  npc_laio_ironcauldron: 'npc_otto_renn',
  npc_laios_touden: 'npc_otto_renn',
  isekai_dialogue_laio_ironcauldron: 'npc_otto_renn',

  fran: 'npc_fran_maret',
  fran_maret: 'npc_fran_maret',
  'npc.fran_maret': 'npc_fran_maret',
  npc_fran_maret: 'npc_fran_maret',
  resident_dialogue_fran_maret: 'npc_fran_maret',
  senshi: 'npc_fran_maret',
  senshi_rockstove: 'npc_fran_maret',
  npc_senshi_rockstove: 'npc_fran_maret',
  isekai_dialogue_senshi_rockstove: 'npc_fran_maret',

  ruda: 'npc_ruda_pell',
  ruda_pell: 'npc_ruda_pell',
  'npc.ruda_pell': 'npc_ruda_pell',
  npc_ruda_pell: 'npc_ruda_pell',
  resident_dialogue_ruda_pell: 'npc_ruda_pell',
  maru: 'npc_ruda_pell',
  marcille: 'npc_ruda_pell',
  maru_starleaf: 'npc_ruda_pell',
  npc_maru_starleaf: 'npc_ruda_pell',
  isekai_dialogue_maru_starleaf: 'npc_ruda_pell',

  penn: 'npc_penn_alder',
  penn_alder: 'npc_penn_alder',
  'npc.penn_alder': 'npc_penn_alder',
  npc_penn_alder: 'npc_penn_alder',
  resident_dialogue_penn_alder: 'npc_penn_alder',
  chil: 'npc_penn_alder',
  chilchuck: 'npc_penn_alder',
  chil_copperlock: 'npc_penn_alder',
  npc_chil_copperlock: 'npc_penn_alder',
  isekai_dialogue_chil_copperlock: 'npc_penn_alder',

  betta: 'npc_betta_elm',
  betta_elm: 'npc_betta_elm',
  'npc.betta_elm': 'npc_betta_elm',
  npc_betta_elm: 'npc_betta_elm',
  resident_dialogue_betta_elm: 'npc_betta_elm',
  nyanta: 'npc_betta_elm',
  npc_nyanta: 'npc_betta_elm',
  chief_nyanta: 'npc_betta_elm',

  oren: 'npc_oren_hale',
  oren_hale: 'npc_oren_hale',
  'npc.oren_hale': 'npc_oren_hale',
  npc_oren_hale: 'npc_oren_hale',
  resident_dialogue_oren_hale: 'npc_oren_hale',
  van_richten: 'npc_oren_hale',
  npc_van_richten: 'npc_oren_hale',
  rudolph_van_richten: 'npc_oren_hale',

  kesso: 'npc_kesso_vale',
  kesso_vale: 'npc_kesso_vale',
  'npc.kesso_vale': 'npc_kesso_vale',
  npc_kesso_vale: 'npc_kesso_vale',
  resident_dialogue_kesso_vale: 'npc_kesso_vale',
  caius: 'npc_kesso_vale',
  dullahan: 'npc_kesso_vale',
  dullahan_general: 'npc_kesso_vale',
  dullahan_caius: 'npc_kesso_vale',
  npc_dullahan_caius: 'npc_kesso_vale',
  isekai_dialogue_dullahan_caius: 'npc_kesso_vale',
  boss_md_headless_dullahan: 'npc_kesso_vale',
  demon_general_dullahan: 'npc_kesso_vale',

  south_quay: 'guild_south_quay',
  'guild.south_quay': 'guild_south_quay',
  guild_south_quay: 'guild_south_quay',
  crescent_alliance: 'guild_south_quay',
  guild_crescent_alliance: 'guild_south_quay',
});

const _LEGACY_RESIDENT_HASH_MAP = new Map([
  [0x2c8492fb, 'npc_otto_renn'],
  [0x25932a4a, 'npc_otto_renn'],
  [0xba6caf19, 'npc_otto_renn'],
  [0x29c0ea1f, 'npc_otto_renn'],
  [0x2a51e54a, 'npc_fran_maret'],
  [0xc738ee18, 'npc_fran_maret'],
  [0x7d8ce219, 'npc_fran_maret'],
  [0x6e389e17, 'npc_fran_maret'],
  [0x238654ae, 'npc_fran_maret'],
  [0x5dddd8d8, 'npc_ruda_pell'],
  [0x1beaedd0, 'npc_ruda_pell'],
  [0xd919fd12, 'npc_ruda_pell'],
  [0x7e4eaca1, 'npc_ruda_pell'],
  [0x8af26436, 'npc_penn_alder'],
  [0xe638d646, 'npc_penn_alder'],
  [0xaebe6b54, 'npc_penn_alder'],
  [0xe24b7792, 'npc_penn_alder'],
  [0xfa5fbed7, 'npc_penn_alder'],
  [0x07a6c30e, 'npc_betta_elm'],
  [0x7518dbd2, 'npc_betta_elm'],
  [0x98859614, 'npc_oren_hale'],
  [0x9dc921d3, 'npc_oren_hale'],
  [0x48a304cd, 'npc_kesso_vale'],
  [0x5137373b, 'npc_kesso_vale'],
  [0x790cec1d, 'npc_kesso_vale'],
  [0x78746fc9, 'npc_kesso_vale'],
  [0xa09e8c3c, 'npc_kesso_vale'],
  [0xbf4483d4, 'npc_kesso_vale'],
  [0xd823cbfc, 'guild_south_quay']
]);

export const INDEPENDENT_RESIDENTS_REGISTRY = Object.freeze({
  npc_otto_renn: Object.freeze({
    id: 'npc_otto_renn',
    lexiconKey: 'npc.otto_renn',
    get nameZh() { return resolveTerm('npc.otto_renn'); },
    get nameEn() { return resolveTerm('npc.otto_renn', { locale: 'en-US' }); },
    titleZh: '铁脉城货站管事',
    polityId: 'polity.commonwealth_copperanvil',
    get polityZh() { return resolveTerm('polity.commonwealth_copperanvil'); },
    homeCityId: 'city.ironvein',
    get homeCityZh() { return resolveTerm('city.ironvein'); },
    workplaceZh: '铁脉城地下货运站',
    occupationZh: '地下货运站管事',
    personalityZh: '务实干脆，整日操心矿车轴油、升降梯配重与夜班货单，从不猎奇吃魔物',
    isIndependentResident: true,
    partyId: null,
    teammates: Object.freeze([]),
  }),
  npc_fran_maret: Object.freeze({
    id: 'npc_fran_maret',
    lexiconKey: 'npc.fran_maret',
    get nameZh() { return resolveTerm('npc.fran_maret'); },
    get nameEn() { return resolveTerm('npc.fran_maret', { locale: 'en-US' }); },
    titleZh: '盐灯城面包师',
    regionId: 'region.seven_river_vales',
    get regionZh() { return resolveTerm('region.seven_river_vales'); },
    homeCityId: 'city.saltlamp',
    get homeCityZh() { return resolveTerm('city.saltlamp'); },
    workplaceZh: '盐灯城麦香石窑坊',
    occupationZh: '石窑面包师',
    personalityZh: '讲究老酵酸面团发酵火候、河谷黑麦与耐储行军干粮，与地下矿站毫无牵连',
    isIndependentResident: true,
    partyId: null,
    teammates: Object.freeze([]),
  }),
  npc_ruda_pell: Object.freeze({
    id: 'npc_ruda_pell',
    lexiconKey: 'npc.ruda_pell',
    get nameZh() { return resolveTerm('npc.ruda_pell'); },
    get nameEn() { return resolveTerm('npc.ruda_pell', { locale: 'en-US' }); },
    titleZh: '晨星巡回兽医',
    polityId: 'polity.kingdom_morningstar',
    get polityZh() { return resolveTerm('polity.kingdom_morningstar'); },
    homeCityId: 'city.dawncrest',
    get homeCityZh() { return resolveTerm('city.dawncrest'); },
    workplaceZh: '晨星王国牧场与北道驿站',
    occupationZh: '地表巡回兽医',
    personalityZh: '温和严谨，背药箱往返牧场与驿道专治挽马蹄裂、绵羊春瘟与苇角鹿擦伤',
    isIndependentResident: true,
    partyId: null,
    teammates: Object.freeze([]),
  }),
  npc_penn_alder: Object.freeze({
    id: 'npc_penn_alder',
    lexiconKey: 'npc.penn_alder',
    get nameZh() { return resolveTerm('npc.penn_alder'); },
    get nameEn() { return resolveTerm('npc.penn_alder', { locale: 'en-US' }); },
    titleZh: '南湾秤房老板',
    regionId: 'region.longbay_coast',
    get regionZh() { return resolveTerm('region.longbay_coast'); },
    homeCityId: 'region.southbay_ports',
    get homeCityZh() { return resolveTerm('region.southbay_ports'); },
    workplaceZh: '南湾旧港区大铜秤房',
    occupationZh: '旧港区秤房老板',
    personalityZh: '精明老道，掌管码头大铜秤与关税封铅账本，一眼看穿盐袋掺沙与货箱夹层',
    isIndependentResident: true,
    partyId: null,
    teammates: Object.freeze([]),
  }),
  npc_betta_elm: Object.freeze({
    id: 'npc_betta_elm',
    lexiconKey: 'npc.betta_elm',
    get nameZh() { return resolveTerm('npc.betta_elm'); },
    get nameEn() { return resolveTerm('npc.betta_elm', { locale: 'en-US' }); },
    titleZh: '榆木街早点掌柜',
    polityId: 'polity.kingdom_morningstar',
    get polityZh() { return resolveTerm('polity.kingdom_morningstar'); },
    homeCityId: 'city.dawncrest',
    get homeCityZh() { return resolveTerm('city.dawncrest'); },
    workplaceZh: '晨辉城榆木街早点铺',
    occupationZh: '早点铺老板娘',
    personalityZh: '爽利热心，擅长骨汤细面与葱油烙饼，熟知早市车夫与街坊消息',
    isIndependentResident: true,
    partyId: null,
    teammates: Object.freeze([]),
  }),
  npc_oren_hale: Object.freeze({
    id: 'npc_oren_hale',
    lexiconKey: 'npc.oren_hale',
    get nameZh() { return resolveTerm('npc.oren_hale'); },
    get nameEn() { return resolveTerm('npc.oren_hale', { locale: 'en-US' }); },
    titleZh: '边境博物老兽医',
    polityId: 'polity.marches_ironthorn',
    get polityZh() { return resolveTerm('polity.marches_ironthorn'); },
    homeCityId: 'city.frostgate',
    get homeCityZh() { return resolveTerm('city.frostgate'); },
    workplaceZh: '霜关城外驿马场与标本室',
    occupationZh: '边境老兽医与博物学者',
    personalityZh: '沉稳博学，常年记录北境苔背熊、冬狼迁徙与边军役畜防疫手札',
    isIndependentResident: true,
    partyId: null,
    teammates: Object.freeze([]),
  }),
  npc_kesso_vale: Object.freeze({
    id: 'npc_kesso_vale',
    lexiconKey: 'npc.kesso_vale',
    get nameZh() { return resolveTerm('npc.kesso_vale'); },
    get nameEn() { return resolveTerm('npc.kesso_vale', { locale: 'en-US' }); },
    titleZh: '铁棘旧关税官',
    polityId: 'polity.marches_ironthorn',
    get polityZh() { return resolveTerm('polity.marches_ironthorn'); },
    homeCityId: 'city.frostgate',
    get homeCityZh() { return resolveTerm('city.frostgate'); },
    workplaceZh: '铁棘边疆断桥旧税卡',
    occupationZh: '边疆旧关税官',
    personalityZh: '刚直守诺，独守断桥旧税卡与阵亡戍卒抚恤名册，只为洗清边军昔年冤屈',
    isIndependentResident: true,
    partyId: null,
    teammates: Object.freeze([]),
  }),
  guild_south_quay: Object.freeze({
    id: 'guild_south_quay',
    lexiconKey: 'guild.south_quay',
    get nameZh() { return resolveTerm('guild.south_quay'); },
    get nameEn() { return resolveTerm('guild.south_quay', { locale: 'en-US' }); },
    titleZh: '南码头船货商会',
    regionId: 'region.longbay_coast',
    get regionZh() { return resolveTerm('region.longbay_coast'); },
    homeCityId: 'region.southbay_ports',
    get homeCityZh() { return resolveTerm('region.southbay_ports'); },
    workplaceZh: '南湾诸港三号码头会馆',
    occupationZh: '海陆货运与过磅公议商会',
    personalityZh: '按秤论价、封铅守信，主持南湾船货过磅与水手互助抚恤',
    isIndependentResident: false,
    isMerchantGuild: true,
    partyId: null,
    teammates: Object.freeze([]),
  }),
});

/**
 * Read-only legacy & canonical resident/guild ID resolver.
 * Maps old V1-V19 save keys onto reshaped independent residents without embedding forbidden IP strings.
 */
export function resolveCanonicalResidentId(legacyOrCanonicalId) {
  if (!legacyOrCanonicalId) return null;
  const trimmed = String(legacyOrCanonicalId).trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();

  if (Object.prototype.hasOwnProperty.call(_LEGACY_RESIDENT_ASCII_ALIASES, lower)) {
    return _LEGACY_RESIDENT_ASCII_ALIASES[lower];
  }
  if (Object.prototype.hasOwnProperty.call(LEXICON_LEGACY_ALIASES, lower)) {
    const lexTarget = LEXICON_LEGACY_ALIASES[lower];
    if (Object.prototype.hasOwnProperty.call(_LEGACY_RESIDENT_ASCII_ALIASES, lexTarget)) {
      return _LEGACY_RESIDENT_ASCII_ALIASES[lexTarget];
    }
  }
  for (const profile of Object.values(INDEPENDENT_RESIDENTS_REGISTRY)) {
    if (trimmed === profile.nameZh || lower === profile.nameEn.toLowerCase()) {
      return profile.id;
    }
  }
  const hExact = _fnv1a32ResidentKey(trimmed);
  if (_LEGACY_RESIDENT_HASH_MAP.has(hExact)) {
    return _LEGACY_RESIDENT_HASH_MAP.get(hExact);
  }
  const hLower = _fnv1a32ResidentKey(lower);
  if (_LEGACY_RESIDENT_HASH_MAP.has(hLower)) {
    return _LEGACY_RESIDENT_HASH_MAP.get(hLower);
  }
  return trimmed;
}

export function getIndependentResidentProfile(idOrAlias) {
  const canonical = resolveCanonicalResidentId(idOrAlias);
  if (!canonical) return null;
  return INDEPENDENT_RESIDENTS_REGISTRY[canonical] || null;
}

/* ============================================================================
 * 1. Six Neutral Factions Gazetteer & Diplomatic Enclave Profiles
 * ========================================================================== */

export const SIX_NEUTRAL_FACTION_IDS = Object.freeze([
  'neutral_chile_nomad_horde',
  'neutral_emerald_druid_circle',
  'neutral_astral_cloud_monastery',
  'neutral_fen_alchemist_apothecaries',
  'neutral_mithril_clockwork_expedition',
  'neutral_free_caravanserai_league',
]);

export const SIX_NEUTRAL_ENCLAVES_LORE_CATALOG = Object.freeze({
  neutral_chile_nomad_horde: Object.freeze({
    id: 'neutral_chile_nomad_horde',
    code: 'ENC-NOMAD',
    nameZh: '敕勒苍狼游牧帐邦',
    nameEn: 'Chile Steppe Nomad Khaganate',
    shortNameZh: '敕勒游牧帐邦',
    bannerColorHex: '#c2410c',
    waxSealColorHex: '#b45309',
    habitatLandform: 'high_plateau',
    settlementArchetypeZh: '断层高原圆顶白毡斡耳朵大帐营盘与双峰驼圈栏',
    worldRegionZh: '西境断层风蚀草甸与敕勒饮马河谷',
    worldAnchorHint: Object.freeze({ x: -690.0, y: 22.4, z: -310.0 }),
    mottoZh: '长风所及皆牧场，驼铃不断即盟邦。',
    leaderNpc: Object.freeze({
      npcId: 'npc_leader_ashina_cangyu',
      nameZh: '阿史那苍羽',
      titleZh: '敕勒金帐唤隼大萨满',
      secondaryNpcNameZh: '老驼把式巴图鲁',
      secondaryNpcTitleZh: '瀚海双峰驼帮总领队',
    }),
    ethosGazetteerZh:
      '逐水草而居的高原游牧部族，世代驯养耐寒双峰重驼与追风草原骏马。帐邦不筑砖石城垣，以三十六座防风白羊毛毡帐围成车轮营盘，中央竖立挂满苍狼尾羽与金铜风马铃的苏鲁锭长矛。敕勒牧人敬畏长天与山灵，凡不污损水源、不惊扰母驼产羔之行旅，皆可入帐共饮发酵马奶酒，换购波斯重装驮鞍与猎隼骨哨。',
    specialtyCommodityIds: Object.freeze([
      'comm_neutral_nomad_camel_wool_carpet',
      'comm_neutral_nomad_pressed_milk_curd',
    ]),
    utilityArtifactIds: Object.freeze([
      'prop_nomad_fermented_kumis_skin',
      'prop_nomad_falcon_bone_whistle',
      'prop_bactrian_persian_heavy_saddle',
      'prop_nomad_windhorse_prayer_charm',
      'prop_nomad_felt_windbreak_screen',
    ]),
    diplomaticPerksByTier: Object.freeze([
      Object.freeze({ minStanding: 0, tierNameZh: '过境行客', benefitZh: '准许在营盘饮马槽补水歇脚，平价购置马奶酒囊' }),
      Object.freeze({ minStanding: 35, tierNameZh: '共饮安达', benefitZh: '雇买荒原双峰驮驼与敕勒草原骏马享九折礼遇' }),
      Object.freeze({ minStanding: 75, tierNameZh: '金帐盟友', benefitZh: '解锁波斯重装驮鞍秘传改装，高原商路遇袭可获游骑驰援' }),
    ]),
  }),

  neutral_emerald_druid_circle: Object.freeze({
    id: 'neutral_emerald_druid_circle',
    code: 'ENC-DRUID',
    nameZh: '翡翠古橡德鲁伊环盟',
    nameEn: 'Emerald Ancient-Oak Druid Circle',
    shortNameZh: '德鲁伊环盟',
    bannerColorHex: '#15803d',
    waxSealColorHex: '#166534',
    habitatLandform: 'rolling_hills',
    settlementArchetypeZh: '千年古橡树冠藤桥聚落与青苔月泉石环',
    worldRegionZh: '东境十六树种混交古林腹地与萤火溪谷',
    worldAnchorHint: Object.freeze({ x: 595.0, y: 14.8, z: 128.0 }),
    mottoZh: '枯荣有度，万物同根；林不拒客，唯拒斧斤。',
    leaderNpc: Object.freeze({
      npcId: 'npc_leader_archdruid_seraphine',
      nameZh: '塞拉芬林语',
      titleZh: '翡翠古橡守林大德鲁伊',
      secondaryNpcNameZh: '驯鹿行者艾尔文',
      secondaryNpcTitleZh: '百兽灵契抚育师',
    }),
    ethosGazetteerZh:
      '由精灵守林人、人类草木学者与林间半人马共同维系的古老自然结社。其居所并非砍伐林木所建，而是以吟唱催生千年古橡气根交织成悬空树屋与藤索吊桥。环盟掌管荒野兽群迁徙与林海枯荣，所制松果百兽香囊可令暴躁野马与高崖狮鹫卸下戒心，活木药膏更能愈合邪火与铁刃留下的深创。',
    specialtyCommodityIds: Object.freeze([
      'comm_neutral_druid_moonwell_amber',
      'comm_neutral_druid_heartwood_resin',
    ]),
    utilityArtifactIds: Object.freeze([
      'prop_druid_livingwood_healing_salve',
      'prop_druid_beast_affinity_pinecone_sachet',
      'prop_druid_ancient_oakbark_talisman',
      'prop_druid_firefly_biolum_lantern',
      'prop_druid_dewdrop_revival_nectar',
    ]),
    diplomaticPerksByTier: Object.freeze([
      Object.freeze({ minStanding: 0, tierNameZh: '踏林旅人', benefitZh: '准许通过古林猎径并换购基础活木药膏' }),
      Object.freeze({ minStanding: 35, tierNameZh: '青枝之友', benefitZh: '百兽亲和驯养成功率额外提升，林间灵狐主动引路' }),
      Object.freeze({ minStanding: 75, tierNameZh: '古橡守望', benefitZh: '获授晨露苏生秘饮与树皮护符，林海宿营零野兽侵扰' }),
    ]),
  }),

  neutral_astral_cloud_monastery: Object.freeze({
    id: 'neutral_astral_cloud_monastery',
    code: 'ENC-ASTRAL',
    nameZh: '云顶星穹隐修院',
    nameEn: 'Cloudpeak Astral Monastery',
    shortNameZh: '云顶星穹隐修院',
    bannerColorHex: '#1d4ed8',
    waxSealColorHex: '#1e40af',
    habitatLandform: 'alpine_mountain',
    settlementArchetypeZh: '绝壁悬空石拱禅院、青铜浑天仪台与云海石阶',
    worldRegionZh: '北境雪线之下云雾山脊与观星断崖',
    worldAnchorHint: Object.freeze({ x: -118.0, y: 34.5, z: -565.0 }),
    mottoZh: '观星轨以测灾变，鸣清钟以涤妄念。',
    leaderNpc: Object.freeze({
      npcId: 'npc_leader_abbot_xuanji',
      nameZh: '玄寂长老',
      titleZh: '云顶浑天观星首座',
      secondaryNpcNameZh: '司钟苦行僧明澈',
      secondaryNpcTitleZh: '镇魂梵钟执事',
    }),
    ethosGazetteerZh:
      '矗立于高山云海之巅的苦修学派，兼具东方禅院飞檐与古典星象铜仪。院中僧侣不涉王权更迭，唯以巨型水运黄铜浑天仪观测天穹浮空遗迹轨迹与深渊裂隙潮汐。隐修院焙制的云雾禅茶能澄明心神，所铸青铜静心梵铃更是克制沉钟死灵哀嚎与火山邪神低语的护心圣器。',
    specialtyCommodityIds: Object.freeze([
      'comm_neutral_monastery_astral_star_ink',
      'comm_neutral_monastery_cliff_cloud_tea_brick',
    ]),
    utilityArtifactIds: Object.freeze([
      'prop_monastery_cloudmist_zen_tea',
      'prop_monastery_bronze_calming_bell',
      'prop_monastery_brass_astrolabe_compass',
      'prop_monastery_handcopied_sutra_scroll',
      'prop_monastery_incense_ward_censer',
    ]),
    diplomaticPerksByTier: Object.freeze([
      Object.freeze({ minStanding: 0, tierNameZh: '叩山问路者', benefitZh: '可在山门茶亭饮茶驱寒，请教天象与浮空岛方位' }),
      Object.freeze({ minStanding: 35, tierNameZh: '听钟居士', benefitZh: '开放观星罗盘与青铜静心梵铃请领，心智豁免提升' }),
      Object.freeze({ minStanding: 75, tierNameZh: '星穹护法', benefitZh: '查阅秘藏古经卷宗，进入五大黑暗领地时暗域侵蚀大幅衰减' }),
    ]),
  }),

  neutral_fen_alchemist_apothecaries: Object.freeze({
    id: 'neutral_fen_alchemist_apothecaries',
    code: 'ENC-ALCH',
    nameZh: '草泽炼金药师行社',
    nameEn: 'Mistfen Alchemist Apothecaries',
    shortNameZh: '草泽炼金药师',
    bannerColorHex: '#0f766e',
    waxSealColorHex: '#115e59',
    habitatLandform: 'inland_lake',
    settlementArchetypeZh: '浅滩吊脚木栈药庐、玻璃曲颈蒸馏塔与晾药回廊',
    worldRegionZh: '内陆大湖芦苇浅滩与南泽暖泉湿地外缘',
    worldAnchorHint: Object.freeze({ x: -245.0, y: 7.2, z: 315.0 }),
    mottoZh: '剧毒与良药同源，瘴气亦能化甘霖。',
    leaderNpc: Object.freeze({
      npcId: 'npc_leader_apothecary_liu_qingwu',
      nameZh: '柳青芜',
      titleZh: '草泽百草蒸馏大药师',
      secondaryNpcNameZh: '试药学徒格伦',
      secondaryNpcTitleZh: '曲颈瓶火候掌炉官',
    }),
    ethosGazetteerZh:
      '隐居于湖泽水畔的炼金术士与本草医者行社，紧邻沉钟黑沼却凭高超药理偏安一隅。木栈回廊下悬挂千百束风干芦根、夜光菌伞与火山硫磺晶，铜制蒸馏釜昼夜吐出清冽樟脑白雾。凡欲深入亡灵腐沼或火山毒烟之冒险者，必先赴药庐备齐迷雾大鲵抗毒灵药与幽光孢子驱雾瓶。',
    specialtyCommodityIds: Object.freeze([
      'comm_neutral_alchemist_refined_brimstone',
      'comm_neutral_alchemist_luminous_lotus_oil',
    ]),
    utilityArtifactIds: Object.freeze([
      'prop_alchemist_salamander_antivenom_elixir',
      'prop_alchemist_copper_portable_alembic',
      'prop_alchemist_glowspore_mist_disperser',
      'prop_alchemist_camphor_insect_oil',
      'prop_alchemist_frostfire_tempering_vial',
    ]),
    diplomaticPerksByTier: Object.freeze([
      Object.freeze({ minStanding: 0, tierNameZh: '求药行旅', benefitZh: '平价购置驱虫樟脑油与基础解毒药剂' }),
      Object.freeze({ minStanding: 35, tierNameZh: '采药契友', benefitZh: '开放便携铜蒸馏器与霜火淬刃涂剂配给，药材收购溢价 +15%' }),
      Object.freeze({ minStanding: 75, tierNameZh: '丹鼎客卿', benefitZh: '获赠大鲵秘传抗毒灵药配方，沼泽与毒雾地形全免疫' }),
    ]),
  }),

  neutral_mithril_clockwork_expedition: Object.freeze({
    id: 'neutral_mithril_clockwork_expedition',
    code: 'ENC-CLOCK',
    nameZh: '青纹银发条考古团',
    nameEn: 'Veinsilver Clockwork Archaeological Society',
    shortNameZh: '青纹银发条考古团',
    bannerColorHex: '#6d28d9',
    waxSealColorHex: '#5b21b6',
    habitatLandform: 'rolling_hills',
    settlementArchetypeZh: '古矮人阶梯采石坑测绘营、齿轮起重木架与黄铜帐幕',
    worldRegionZh: '中北山丘古矿脉遗址与平原断拱引水渠勘探点',
    worldAnchorHint: Object.freeze({ x: 310.0, y: 16.5, z: -165.0 }),
    mottoZh: '齿轮咬合旧纪元之谜，测锤敲响沉睡之真知。',
    leaderNpc: Object.freeze({
      npcId: 'npc_leader_scholar_corbin',
      nameZh: '科尔宾铜须',
      titleZh: '首席发条铭文学士',
      secondaryNpcNameZh: '测绘师薇薇安',
      secondaryNpcTitleZh: '远古机关拓片主管',
    }),
    ethosGazetteerZh:
      '由铜砧矮人工匠、星陨奥术测绘师与人类历史学者组建的独立田野考古团。他们常年驻扎于荒废矮人采石深坑、古精灵半沉神庙与帝国断拱引水渠旁，操作精密发条绞盘与折光望远镜测绘前纪元遗物。考古团不蓄私兵，故常在冒险者公会悬赏护卫，并以精妙发条勘探锤与魔像护盾残片作为厚报。',
    specialtyCommodityIds: Object.freeze([
      'comm_neutral_clockwork_calibrated_mainspring',
      'comm_neutral_clockwork_ancient_rubbing_folio',
    ]),
    utilityArtifactIds: Object.freeze([
      'prop_clockwork_geologist_pickhammer',
      'prop_clockwork_brass_folding_spyglass',
      'prop_clockwork_mithril_gear_repair_kit',
      'prop_clockwork_golem_core_shard',
      'prop_clockwork_spring_grappling_winch',
    ]),
    diplomaticPerksByTier: Object.freeze([
      Object.freeze({ minStanding: 0, tierNameZh: '遗迹拾遗者', benefitZh: '可鉴定古代残片并换购黄铜折叠望远镜' }),
      Object.freeze({ minStanding: 35, tierNameZh: '特聘勘探员', benefitZh: '解锁发条飞爪绞盘与青纹银齿轮工具箱，迷宫机关拆解率大增' }),
      Object.freeze({ minStanding: 75, tierNameZh: '铭文名誉学士', benefitZh: '共享全大陆古遗迹秘宝坐标，古代魔像核心护盾效能倍增' }),
    ]),
  }),

  neutral_free_caravanserai_league: Object.freeze({
    id: 'neutral_free_caravanserai_league',
    code: 'ENC-LEAGUE',
    nameZh: '自由行商驿盟',
    nameEn: 'Free Wayfarer Caravanserai League',
    shortNameZh: '自由行商驿盟',
    bannerColorHex: '#a16207',
    waxSealColorHex: '#854d0e',
    habitatLandform: 'alluvial_plain',
    settlementArchetypeZh: '官道四方天井车马大店、辘轳饮马井与烽火望楼',
    worldRegionZh: '四级官道交汇咽喉、三孔石拱桥驿口与南北商路茶棚',
    worldAnchorHint: Object.freeze({ x: -215.0, y: 12.6, z: -28.0 }),
    mottoZh: '货通四海无问旗号，路平千山唯凭信义。',
    leaderNpc: Object.freeze({
      npcId: 'npc_leader_postmaster_shen_wanjun',
      nameZh: '沈万钧',
      titleZh: '自由驿盟总驿丞',
      secondaryNpcNameZh: '铁算盘罗莎',
      secondaryNpcTitleZh: '六国通关文书掌印司账',
    }),
    ethosGazetteerZh:
      '独立于四大王国税吏之外的民间车马行商互助同盟，在全大陆官道渡口、山隘咽喉经营天井车马商栈，统筹皇家篷车、灰耳驮驴队与荒原双峰驼帮的食宿换乘。驿盟签发的六国免税火漆文书在各城商会皆具信用，其匠人锻造的精钢马蹄铁、三脚野炊吊锅与防风帆布行军帐更是万里远征之根基。',
    specialtyCommodityIds: Object.freeze([
      'comm_neutral_league_spiced_travel_hardtack',
      'comm_neutral_league_silk_spice_bale',
    ]),
    utilityArtifactIds: Object.freeze([
      'prop_league_six_realms_taxfree_writ',
      'prop_camp_folding_canvas_pavilion',
      'prop_camp_castiron_tripod_cauldron',
      'prop_tack_forged_steel_horseshoes',
      'prop_league_waterproof_oilcloth_tarpaulin',
      'prop_camp_flint_stormproof_tinderbox',
      'prop_league_caravan_signal_flare_tube',
    ]),
    diplomaticPerksByTier: Object.freeze([
      Object.freeze({ minStanding: 0, tierNameZh: '挂单脚夫', benefitZh: '准许在所有驿盟商栈换乘马驴并购置行军宿营器具' }),
      Object.freeze({ minStanding: 35, tierNameZh: '信义行商', benefitZh: '可申领六国免税通关火漆文书，跨城贸易利润额外 +12%' }),
      Object.freeze({ minStanding: 75, tierNameZh: '天下通镖', benefitZh: '全线雇买双峰驮驼与骏马享八五折，鸣放求援响箭必获驿骑助战' }),
    ]),
  }),
});

export const SIX_NEUTRAL_ENCLAVES_LIST = Object.freeze(
  Object.values(SIX_NEUTRAL_ENCLAVES_LORE_CATALOG)
);

/* ============================================================================
 * 2. Neutral Faction Leader Branching Dialogue Trees
 * ========================================================================== */

export const NEUTRAL_LEADER_DIALOGUE_TREES = Object.freeze({
  neutral_chile_nomad_horde: Object.freeze({
    factionId: 'neutral_chile_nomad_horde',
    npcId: 'npc_leader_ashina_cangyu',
    speakerNameZh: '阿史那苍羽',
    speakerTitleZh: '敕勒金帐唤隼大萨满',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '帐外高原长风正劲，远客既然卸下兵刃踏入白毡金帐，便是苍天送来的朋友。火塘上的铜壶刚煮沸陈年马奶酒，不知你是为换购瀚海双峰重驼而来，还是愿替帐邦寻回暴风雪夜走失的幼驼？',
        choices: Object.freeze([
          Object.freeze({ id: 'ask_customs', labelZh: '请教敕勒驼帮风俗', nextNodeId: 'lore_customs' }),
          Object.freeze({ id: 'ask_gear', labelZh: '查看酒囊骨哨与重驮鞍', nextNodeId: 'trade_specialties' }),
          Object.freeze({ id: 'ask_pact', labelZh: '接下敕勒帐邦委托', nextNodeId: 'commission_pact' }),
          Object.freeze({ id: 'leave', labelZh: '愿长风护佑金帐，告辞', nextNodeId: 'farewell' }),
        ]),
      }),
      lore_customs: Object.freeze({
        id: 'lore_customs',
        textZh:
          '马快，却畏无水戈壁；驴巧，却难负百钧盐毯。唯有双峰重驼能驮百三十五公斤重货横穿断层荒原与火山灰坡而不乱蹄步。巴图鲁领队的驼帮如今也走四级车路，与低地驿盟互通茶盐。',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '原来如此，再问别事', nextNodeId: 'root' }),
        ]),
      }),
      trade_specialties: Object.freeze({
        id: 'trade_specialties',
        textZh:
          '皮囊里的发酵马奶酒能驱散雪山口的彻骨寒意；这支雕花鹫骨哨只要迎风一吹，苍穹猎隼便会为你标出百步外的青纹银矿脉与赤牙伏兵；若你麾下已有驮驴或双峰驼，套上西域重装驮鞍还能多驮三成行囊。',
        actionTag: 'OPEN_NEUTRAL_ENCLAVE_MARKET',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '返回金帐交谈', nextNodeId: 'root' }),
        ]),
      }),
      commission_pact: Object.freeze({
        id: 'commission_pact',
        textZh:
          '前夜霜骸巨魔的号角震惊了东牧场，一头雪绒小驼驹受惊逃往断崖风口；此外赤牙座狼骑兵近来屡屡窥伺我们的盐驮车路。你若肯出手相助，金帐必以风马护符与上等驼绒厚谢。',
        actionTag: 'FILTER_GUILD_NEUTRAL_COMMISSIONS',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '我这就记下协约详情', nextNodeId: 'root' }),
        ]),
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '愿苍狼星照亮你的马镫，旅人，莫在黑沼与火山裂谷久留。',
        isTerminal: true,
        choices: Object.freeze([]),
      }),
    }),
  }),

  neutral_emerald_druid_circle: Object.freeze({
    factionId: 'neutral_emerald_druid_circle',
    npcId: 'npc_leader_archdruid_seraphine',
    speakerNameZh: '塞拉芬林语',
    speakerTitleZh: '翡翠古橡守林大德鲁伊',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '古橡树根已先一步听见你的脚步，旅人。你的靴底未沾滥伐之血，月泉石环欢迎你驻足歇息。你是在寻觅亲近荒原骏马与高崖狮鹫的法门，还是察觉了南泽吹来的死灵枯萎瘴气？',
        choices: Object.freeze([
          Object.freeze({ id: 'ask_customs', labelZh: '请教林盟荒野共生之道', nextNodeId: 'lore_customs' }),
          Object.freeze({ id: 'ask_gear', labelZh: '请领香囊与活木药膏', nextNodeId: 'trade_specialties' }),
          Object.freeze({ id: 'ask_pact', labelZh: '接下林盟护林委托', nextNodeId: 'commission_pact' }),
          Object.freeze({ id: 'leave', labelZh: '愿林海常青，先行别过', nextNodeId: 'farewell' }),
        ]),
      }),
      lore_customs: Object.freeze({
        id: 'lore_customs',
        textZh:
          '荒野并无孤立之兽：领头骏马昂首守望，母马护佑幼驹；高原牦牛结阵御寒。凡以暴力绳套强缚者终遭反噬，唯有借松脂甜香与清脆胡萝卜诚心投喂，方能得良驹甘心相随。',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '谨记教诲，继续交谈', nextNodeId: 'root' }),
        ]),
      }),
      trade_specialties: Object.freeze({
        id: 'trade_specialties',
        textZh:
          '佩上这枚浸过月泉露水的百兽松果香囊，连最警觉的领头野马与崖顶狮鹫也会温顺亲近；夜光萤火提灯可在暗夜照路而不惊飞林鹿；翡翠活木药膏则能迅速收拢深可见骨的伤口。',
        actionTag: 'OPEN_NEUTRAL_ENCLAVE_MARKET',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '返回石环交谈', nextNodeId: 'root' }),
        ]),
      }),
      commission_pact: Object.freeze({
        id: 'commission_pact',
        textZh:
          '沉钟黑沼的腐尸疫犬近日越过溪界，噬咬外围幼鹿并污染了三株百年白桦气根。若你能驱逐疫犬并以月泉净水抚平腐根，环盟愿奉上古橡树皮护身符。',
        actionTag: 'FILTER_GUILD_NEUTRAL_COMMISSIONS',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '此事交由我处置', nextNodeId: 'root' }),
        ]),
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '风穿过橡叶之声会为你指引干爽坦途，一路平安。',
        isTerminal: true,
        choices: Object.freeze([]),
      }),
    }),
  }),

  neutral_astral_cloud_monastery: Object.freeze({
    factionId: 'neutral_astral_cloud_monastery',
    npcId: 'npc_leader_abbot_xuanji',
    speakerNameZh: '玄寂长老',
    speakerTitleZh: '云顶浑天观星首座',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '登临三百六十级云梯而气息不乱，施主定非寻常游人。近夜东北火山赤星摇颤，西南黑沼丧钟暗鸣，浑天铜仪所示劫数渐显。施主来此，欲求观星指路之器，抑或清心镇魂之法？',
        choices: Object.freeze([
          Object.freeze({ id: 'ask_customs', labelZh: '请教星轨与浮空岛之秘', nextNodeId: 'lore_customs' }),
          Object.freeze({ id: 'ask_gear', labelZh: '求取静心铃与高山茶', nextNodeId: 'trade_specialties' }),
          Object.freeze({ id: 'ask_pact', labelZh: '接下护送古经修碑委托', nextNodeId: 'commission_pact' }),
          Object.freeze({ id: 'leave', labelZh: '多谢长老指点，告辞', nextNodeId: 'farewell' }),
        ]),
      }),
      lore_customs: Object.freeze({
        id: 'lore_customs',
        textZh:
          '天穹之上的浮空古岛并非无迹可循，其磁脉投影皆与地面古碑呼应。至于五大暗域，邪火乱神、死雾夺志，未经静心梵音护持而贸然踏入者，往往未见敌影便已心神失守。',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '受教良多，再请教长老', nextNodeId: 'root' }),
        ]),
      }),
      trade_specialties: Object.freeze({
        id: 'trade_specialties',
        textZh:
          '青铜静心梵铃一振，可涤除亡灵哀嚎与邪教血咒的心智侵蚀；黄铜观星罗盘能直指最近古遗迹与空岛投影；再饮一盏云雾高山禅茶，施法凝神自可事半功倍。',
        actionTag: 'OPEN_NEUTRAL_ENCLAVE_MARKET',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '返回禅堂交谈', nextNodeId: 'root' }),
        ]),
      }),
      commission_pact: Object.freeze({
        id: 'commission_pact',
        textZh:
          '院中一套手抄《周天裂冠星录》需送往星陨观测高塔校勘，奈何北隘常有霜骸冰矛猎手出没。若施主肯护经同行，老衲当以雪松破障香炉与抄经古卷相赠。',
        actionTag: 'FILTER_GUILD_NEUTRAL_COMMISSIONS',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '必保古经分毫无损', nextNodeId: 'root' }),
        ]),
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '云开自有星辉在，施主下山留步。',
        isTerminal: true,
        choices: Object.freeze([]),
      }),
    }),
  }),

  neutral_fen_alchemist_apothecaries: Object.freeze({
    factionId: 'neutral_fen_alchemist_apothecaries',
    npcId: 'npc_leader_apothecary_liu_qingwu',
    speakerNameZh: '柳青芜',
    speakerTitleZh: '草泽百草蒸馏大药师',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '小心脚下木栈湿滑，别碰翻了廊边晾晒的夜光孢子瓶！看你披风上沾着官道尘土，莫非正准备往沉钟腐沼或裂冠火山走一遭？不备齐抗毒灵药与驱雾瓶便敢闯禁区的人，多半连尸骨都捞不回来。',
        choices: Object.freeze([
          Object.freeze({ id: 'ask_customs', labelZh: '询问草泽药庐炼药之道', nextNodeId: 'lore_customs' }),
          Object.freeze({ id: 'ask_gear', labelZh: '选购抗毒药与驱雾瓶', nextNodeId: 'trade_specialties' }),
          Object.freeze({ id: 'ask_pact', labelZh: '承接草泽采药委托', nextNodeId: 'commission_pact' }),
          Object.freeze({ id: 'leave', labelZh: '药香清冽，改日再来拜访', nextNodeId: 'farewell' }),
        ]),
      }),
      lore_customs: Object.freeze({
        id: 'lore_customs',
        textZh:
          '沉钟墓园外围弥漫的惨绿尸瘴畏惧强光与碱性樟脑蒸馏雾。我们在浅滩架起十二座紫铜曲颈塔，引暖泉蒸汽提纯大鲵粘液与幽光菌粉——这世上没有化不开的毒瘴，只有火候不到家的庸医。',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '药理精妙，继续请教', nextNodeId: 'root' }),
        ]),
      }),
      trade_specialties: Object.freeze({
        id: 'trade_specialties',
        textZh:
          '迷雾大鲵抗毒灵药一口饮尽，百毒与尸疫皆不能侵；幽光孢子驱雾瓶摔碎即可吹散毒瘴与海盗黑烟，令暗处火枪手无所遁形；带上一套铜制便携蒸馏器，你在野外营火旁也能自己提纯高阶药剂。',
        actionTag: 'OPEN_NEUTRAL_ENCLAVE_MARKET',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '返回药庐交谈', nextNodeId: 'root' }),
        ]),
      }),
      commission_pact: Object.freeze({
        id: 'commission_pact',
        textZh:
          '炼制下一批破邪霜火涂剂急需东北活火山坡麓的原生明黄硫磺晶，偏偏烬冠教徒封锁了采硫小径。你若能替药社带回足量硫磺晶，酬金与秘制灵药绝不含糊。',
        actionTag: 'FILTER_GUILD_NEUTRAL_COMMISSIONS',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '包在我身上', nextNodeId: 'root' }),
        ]),
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '记住，涉水前先往靴筒抹一层樟脑驱虫油，保你少受罪。',
        isTerminal: true,
        choices: Object.freeze([]),
      }),
    }),
  }),

  neutral_mithril_clockwork_expedition: Object.freeze({
    factionId: 'neutral_mithril_clockwork_expedition',
    npcId: 'npc_leader_scholar_corbin',
    speakerNameZh: '科尔宾铜须',
    speakerTitleZh: '首席发条铭文学士',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '太好了，总算来了一位看着能打硬仗的冒险者！瞧见采石坑底那具半埋的前纪元青铜滑轮组了吗？只要校准好双簧擒纵轮，我们就能揭开古帝国断拱引水渠地宫的封门，前提是别让外头的兽人劫匪砸了我们的测绘仪！',
        choices: Object.freeze([
          Object.freeze({ id: 'ask_customs', labelZh: '探讨古遗迹发条勘探术', nextNodeId: 'lore_customs' }),
          Object.freeze({ id: 'ask_gear', labelZh: '查看发条勘探器物', nextNodeId: 'trade_specialties' }),
          Object.freeze({ id: 'ask_pact', labelZh: '承接护送测绘队委托', nextNodeId: 'commission_pact' }),
          Object.freeze({ id: 'leave', labelZh: '祝勘探顺利，先行一步', nextNodeId: 'farewell' }),
        ]),
      }),
      lore_customs: Object.freeze({
        id: 'lore_customs',
        textZh:
          '大陆各处的螺旋深渊地牢与湖畔沉没神庙皆留有严密的配重机关。蛮力劈砍只会震断石梁，唯有借助青纹银齿轮工具箱与高频共振地质锤，方能顺着榫卯纹路无损开启秘藏。',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '真乃巧夺天工，继续交谈', nextNodeId: 'root' }),
        ]),
      }),
      trade_specialties: Object.freeze({
        id: 'trade_specialties',
        textZh:
          '发条勘探地质锤内置蓄力簧片，既能敲出富矿青纹银，又能震裂熔岩石像鬼与重盾兽人的硬壳；黄铜折叠望远镜可远距看破敌营头目破绽；古代石魔像核心残片在危急关头更能撑开一道坚不可摧的岩晶护盾。',
        actionTag: 'OPEN_NEUTRAL_ENCLAVE_MARKET',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '返回勘探营交谈', nextNodeId: 'root' }),
        ]),
      }),
      commission_pact: Object.freeze({
        id: 'commission_pact',
        textZh:
          '薇薇安的测绘队正准备前往断拱引水渠拓印第三块星象碑文，但附近游荡着赤牙攻城工兵与野生石魔像。护送测绘队平安拓碑归来，青纹银修补工具箱与考古学会勋章双手奉上！',
        actionTag: 'FILTER_GUILD_NEUTRAL_COMMISSIONS',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '护卫之事义不容辞', nextNodeId: 'root' }),
        ]),
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '倘若在地下迷宫遇见刻有双锤咬合齿轮徽记的石匣，千万记得带回来让我掌掌眼！',
        isTerminal: true,
        choices: Object.freeze([]),
      }),
    }),
  }),

  neutral_free_caravanserai_league: Object.freeze({
    factionId: 'neutral_free_caravanserai_league',
    npcId: 'npc_leader_postmaster_shen_wanjun',
    speakerNameZh: '沈万钧',
    speakerTitleZh: '自由驿盟总驿丞',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '客官一路风尘，快请进天井茶棚歇歇脚，伙计已替您的坐骑添好了井水草料！咱们自由驿盟不管四国朝堂争端，只管天下商路畅通——无论您是要办六国免税通关火漆文书、添置行军帐篷铁锅，还是雇一队灰耳驮驴与双峰重驼跑商，本店一应俱全。',
        choices: Object.freeze([
          Object.freeze({ id: 'ask_customs', labelZh: '打听官道行情与驼队', nextNodeId: 'lore_customs' }),
          Object.freeze({ id: 'ask_gear', labelZh: '选购通关文书与营具', nextNodeId: 'trade_specialties' }),
          Object.freeze({ id: 'ask_pact', labelZh: '接下驿盟清障护镖委托', nextNodeId: 'commission_pact' }),
          Object.freeze({ id: 'leave', labelZh: '茶足马饱，即刻启程', nextNodeId: 'farewell' }),
        ]),
      }),
      lore_customs: Object.freeze({
        id: 'lore_customs',
        textZh:
          '跑商讲究因地制兽：平整条石御道用双马大篷车或轻捷骏马一日千里；泥泞乡道与陡峭山径靠灰耳行商驮驴稳步生金；若是横跨西境断层高原与荒原长途贩运大宗矿盐毯货，还得仰仗敕勒驼帮的双峰行商重驼！',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '行家之言，再问其他', nextNodeId: 'root' }),
        ]),
      }),
      trade_specialties: Object.freeze({
        id: 'trade_specialties',
        textZh:
          '怀揣六国免税火漆文书，各城货栈结算利润立涨一成二；钉上精锻钢马蹄铁，坐骑脚力再快八分；至于折叠帆布帐篷、铸铁三脚吊锅与防风燧石匣，更是老江湖露宿荒野的保命三件套。',
        actionTag: 'OPEN_NEUTRAL_ENCLAVE_MARKET',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '返回驿站账房交谈', nextNodeId: 'root' }),
        ]),
      }),
      commission_pact: Object.freeze({
        id: 'commission_pact',
        textZh:
          '近日黑帆私掠贼封堵了南湾海盐上岸车路，赤牙重盾斧手又在西岭税关横木架设伏。您若肯替驿盟扫平路障、护送双峰驼盐帮过关，驿盟愿奉上最高席位的天下通镖礼遇！',
        actionTag: 'FILTER_GUILD_NEUTRAL_COMMISSIONS',
        choices: Object.freeze([
          Object.freeze({ id: 'back_root', labelZh: '这趟镖我接下了', nextNodeId: 'root' }),
        ]),
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '关山路远，带上几支求援响箭铜筒，顺风顺水、财源广进！',
        isTerminal: true,
        choices: Object.freeze([]),
      }),
    }),
  }),
});

export function getNeutralLeaderDialogueNode(factionOrNpcId, nodeId = 'root', context = {}) {
  const key = String(factionOrNpcId || '').trim();
  let tree = NEUTRAL_LEADER_DIALOGUE_TREES[key] || null;
  if (!tree) {
    tree = Object.values(NEUTRAL_LEADER_DIALOGUE_TREES).find(
      (t) => t.npcId === key || t.speakerNameZh === key
    ) || null;
  }
  if (!tree) return null;
  const node = tree.nodes[nodeId] || tree.nodes.root;
  const standing = Number(context.standing ?? 0);
  const enclaveMeta = SIX_NEUTRAL_ENCLAVES_LORE_CATALOG[tree.factionId];
  let currentTierZh = '过境行客';
  if (enclaveMeta) {
    for (const tier of enclaveMeta.diplomaticPerksByTier) {
      if (standing >= tier.minStanding) currentTierZh = tier.tierNameZh;
    }
  }
  return {
    factionId: tree.factionId,
    factionNameZh: enclaveMeta?.nameZh || tree.factionId,
    npcId: tree.npcId,
    speakerNameZh: tree.speakerNameZh,
    speakerTitleZh: tree.speakerTitleZh,
    standing,
    standingTierZh: currentTierZh,
    nodeId: node.id,
    textZh: node.textZh,
    actionTag: node.actionTag || null,
    isTerminal: Boolean(node.isTerminal),
    choices: node.choices.map((c) => ({ ...c })),
  };
}

export function selectNeutralLeaderDialogueChoice(factionOrNpcId, nodeId, choiceId, context = {}) {
  const current = getNeutralLeaderDialogueNode(factionOrNpcId, nodeId, context);
  if (!current) return { ok: false, reason: 'DIALOGUE_TREE_NOT_FOUND' };
  const picked = current.choices.find((c) => c.id === choiceId) || current.choices[0];
  if (!picked) {
    return { ok: true, finished: true, node: current };
  }
  const next = getNeutralLeaderDialogueNode(current.factionId, picked.nextNodeId, context);
  return {
    ok: true,
    finished: Boolean(next?.isTerminal),
    selectedChoiceId: picked.id,
    triggeredAction: next?.actionTag || null,
    node: next,
  };
}

/* ============================================================================
 * 3. 32 Practical Field / Camp / Neutral-Faction Artifacts Codex Inscriptions
 * ========================================================================== */

export const FIELD_UTILITY_PROPS_INSCRIPTIONS_CODEX = Object.freeze({
  // A. 敕勒苍狼游牧帐邦 (5)
  prop_nomad_fermented_kumis_skin: Object.freeze({
    itemId: 'prop_nomad_fermented_kumis_skin',
    nameZh: '敕勒发酵马奶酒囊',
    factionId: 'neutral_chile_nomad_horde',
    provenanceZh: '敕勒饮马河谷白毡金帐酿造',
    inscriptionZh: '以熟牛皮缝制并涂抹蜂蜡密封的鞍边酒囊，内盛三度搅打发酵的微酸马奶酒。',
    tacticalNoteZh: '饮用后暖流直达四肢百骸，迅速恢复行军耐力并在暴风雪山口维持体温不坠。',
  }),
  prop_nomad_falcon_bone_whistle: Object.freeze({
    itemId: 'prop_nomad_falcon_bone_whistle',
    nameZh: '游牧唤隼骨哨',
    factionId: 'neutral_chile_nomad_horde',
    provenanceZh: '敕勒金帐驯鹰萨满亲手钻刻',
    inscriptionZh: '取高原老金雕中空尺骨打磨而成，吹奏时发出的清越颤音可穿透十里云层。',
    tacticalNoteZh: '引来巡天猎隼盘旋啼鸣，自高空俯瞰标示方圆百八十米内的富矿秘宝与劫道伏兵。',
  }),
  prop_bactrian_persian_heavy_saddle: Object.freeze({
    itemId: 'prop_bactrian_persian_heavy_saddle',
    nameZh: '双峰驼重装驮鞍',
    factionId: 'neutral_chile_nomad_horde',
    provenanceZh: '瀚海双峰驼帮与西域织毯匠合制',
    inscriptionZh: '白蜡木曲拱鞍桥贴合双峰驼脊背弧度，外覆茜草红几何纹羊毛厚毯与铜扣横梁。',
    tacticalNoteZh: '均匀分散重货压强，使随行驮畜负重上限稳增十五公斤且在碎石陡坡如履平地。',
  }),
  prop_nomad_windhorse_prayer_charm: Object.freeze({
    itemId: 'prop_nomad_windhorse_prayer_charm',
    nameZh: '风马祈福护符',
    factionId: 'neutral_chile_nomad_horde',
    provenanceZh: '敕勒苏鲁锭祭坛春猎祝圣',
    inscriptionZh: '青金石珠串缀着镌刻骏马踏云纹的鎏金小铜牌，随风轻撞声如远野清铃。',
    tacticalNoteZh: '佩于鞍头或腰间可顺应荒原气流，提升旷野行进脚力并稳固临战豁免心神。',
  }),
  prop_nomad_felt_windbreak_screen: Object.freeze({
    itemId: 'prop_nomad_felt_windbreak_screen',
    nameZh: '敕勒羊毛防风毡屏',
    factionId: 'neutral_chile_nomad_horde',
    provenanceZh: '敕勒冬牧场擀毡巧匠压制',
    inscriptionZh: '双层粗纺绵羊毛浸羊脂压实，配四根桦木折叠立桩，顷刻可在风口围出避风暖隅。',
    tacticalNoteZh: '高原雪山短休扎营时展开，阻绝寒风侵袭，显著提升篝火休整的生命恢复效率。',
  }),

  // B. 翡翠古橡德鲁伊环盟 (5)
  prop_druid_livingwood_healing_salve: Object.freeze({
    itemId: 'prop_druid_livingwood_healing_salve',
    nameZh: '翡翠活木愈合药膏',
    factionId: 'neutral_emerald_druid_circle',
    provenanceZh: '翡翠古橡月泉石环调配',
    inscriptionZh: '盛于胡桃木扁盒中的碧绿凝膏，融汇千年古橡春芽树脂、白桦汁与止血金丝草。',
    tacticalNoteZh: '敷于创口清凉生肌，顷刻止住撕裂流血并抚平焦灼创伤。',
  }),
  prop_druid_beast_affinity_pinecone_sachet: Object.freeze({
    itemId: 'prop_druid_beast_affinity_pinecone_sachet',
    nameZh: '百兽亲和松果香囊',
    factionId: 'neutral_emerald_druid_circle',
    provenanceZh: '驯鹿行者艾尔文秘传草木香方',
    inscriptionZh: '亚麻绣袋内裹烘烤红松果鳞、野蜜苹果干与甘草碎末，散发出令草食兽与猛禽安心的林间甜香。',
    tacticalNoteZh: '大幅降低野生生灵戒备，显著提升野外投喂驯服野马、毛驴、双峰驼、牦牛与狮鹫之成算。',
  }),
  prop_druid_ancient_oakbark_talisman: Object.freeze({
    itemId: 'prop_druid_ancient_oakbark_talisman',
    nameZh: '古橡树皮护身符',
    factionId: 'neutral_emerald_druid_circle',
    provenanceZh: '古橡母树自然脱落之雷击树皮雕成',
    inscriptionZh: '不借刀斧，唯以月泉水磨去棱角，表面天然木纹宛如层叠坚盾。',
    tacticalNoteZh: '赋予佩戴者宛若古树表皮的韧性护甲，并抵御腐沼毒液与暗域秽气侵体。',
  }),
  prop_druid_firefly_biolum_lantern: Object.freeze({
    itemId: 'prop_druid_firefly_biolum_lantern',
    nameZh: '夜光萤火提灯',
    factionId: 'neutral_emerald_druid_circle',
    provenanceZh: '萤火溪谷藤编匠与守林人共制',
    inscriptionZh: '通透水晶球罩外缠柔韧青藤，内养与发光苔藓共生的温顺翠萤，无需添油亦无烟火焦味。',
    tacticalNoteZh: '夜间铺开十六米柔和碧光，既能照亮林间猎径，又绝不惊走附近野马与灵鹿。',
  }),
  prop_druid_dewdrop_revival_nectar: Object.freeze({
    itemId: 'prop_druid_dewdrop_revival_nectar',
    nameZh: '晨露苏生花蜜饮',
    factionId: 'neutral_emerald_druid_circle',
    provenanceZh: '春分黎明采撷古林百花初露酿成',
    inscriptionZh: '翡翠色细颈琉璃瓶封存的澄澈花露，摇晃时泛起细碎银光。',
    tacticalNoteZh: '一饮洗尽长途跋涉之沉重疲乏，驱散力竭并充盈奥术与自然灵力。',
  }),

  // C. 云顶星穹隐修院 (5)
  prop_monastery_cloudmist_zen_tea: Object.freeze({
    itemId: 'prop_monastery_cloudmist_zen_tea',
    nameZh: '云雾高山禅茶',
    factionId: 'neutral_astral_cloud_monastery',
    provenanceZh: '云顶悬崖茶圃雪水炒制',
    inscriptionZh: '竹箨包裹的紧压茶饼，冲泡后汤色清碧透亮，兰香幽远持久。',
    tacticalNoteZh: '饮后灵台清明，施法专注稳如磐石，加快吐纳调息与技能周转。',
  }),
  prop_monastery_bronze_calming_bell: Object.freeze({
    itemId: 'prop_monastery_bronze_calming_bell',
    nameZh: '青铜静心梵铃',
    factionId: 'neutral_astral_cloud_monastery',
    provenanceZh: '云顶镇魂司钟炉掺星铁浇铸',
    inscriptionZh: '六棱青铜手铃内悬陨铁铃舌，外壁阳刻二十八宿镇魂铭文，余音清越绵长。',
    tacticalNoteZh: '振铃清音可立破精神诅咒、亡灵悲啸与恐惧幻象，大幅削减五大暗域的压抑侵蚀。',
  }),
  prop_monastery_brass_astrolabe_compass: Object.freeze({
    itemId: 'prop_monastery_brass_astrolabe_compass',
    nameZh: '黄铜观星罗盘',
    factionId: 'neutral_astral_cloud_monastery',
    provenanceZh: '玄寂长老依浑天母仪缩制',
    inscriptionZh: '三层同心旋转黄铜星盘嵌磁针与水准泡，可同时测算地脉磁偏与高空以太投影。',
    tacticalNoteZh: '迅速锁定最近前纪元遗迹、地牢入口及六十米高空浮空古岛的地面投影方位。',
  }),
  prop_monastery_handcopied_sutra_scroll: Object.freeze({
    itemId: 'prop_monastery_handcopied_sutra_scroll',
    nameZh: '抄经古卷',
    factionId: 'neutral_astral_cloud_monastery',
    provenanceZh: '云顶藏经石窟星墨手录',
    inscriptionZh: '桑皮古纸以松烟混星辰矿粉工楷书写，记述上古裂冠之战前后的山川星变与护心法要。',
    tacticalNoteZh: '灯下展卷研读可增广学识阅历，面对巫妖死灵与邪神祭司的邪术威压时守心不乱。',
  }),
  prop_monastery_incense_ward_censer: Object.freeze({
    itemId: 'prop_monastery_incense_ward_censer',
    nameZh: '雪松破障香炉',
    factionId: 'neutral_astral_cloud_monastery',
    provenanceZh: '高山千年雪松脂与白檀合香',
    inscriptionZh: '镂空云纹紫铜卧炉，内置常平陀螺支架，即便挂于鞍侧颠簸亦不倾洒香灰。',
    tacticalNoteZh: '点燃后清烟护营，令低阶腐尸游魂不敢近帐，并在黑沼浓雾中拓宽目视清朗界域。',
  }),

  // D. 草泽炼金药师行社 (5)
  prop_alchemist_salamander_antivenom_elixir: Object.freeze({
    itemId: 'prop_alchemist_salamander_antivenom_elixir',
    nameZh: '迷雾大鲵抗毒灵药',
    factionId: 'neutral_fen_alchemist_apothecaries',
    provenanceZh: '柳青芜以暖泉大鲵腺液复蒸提纯',
    inscriptionZh: '蜡封琥珀扁瓶中盛着微泛金芒的澄明药液，入口微苦而后回甘生津。',
    tacticalNoteZh: '立解蛇蝎剧毒、腐尸疫病与硫磺毒烟，并在良久之内令百毒瘴气莫能近身。',
  }),
  prop_alchemist_copper_portable_alembic: Object.freeze({
    itemId: 'prop_alchemist_copper_portable_alembic',
    nameZh: '炼金铜制便携蒸馏器',
    factionId: 'neutral_fen_alchemist_apothecaries',
    provenanceZh: '草泽药庐紫铜铆焊工坊精制',
    inscriptionZh: '可拆叠收纳于皮匣内的微型鹅颈紫铜蒸馏釜、冷凝盘管与酒精火盏。',
    tacticalNoteZh: '野外扎营即可就地提纯采得的草药菌菇与魔物腺体，显著提升灵药成丹率与药效。',
  }),
  prop_alchemist_glowspore_mist_disperser: Object.freeze({
    itemId: 'prop_alchemist_glowspore_mist_disperser',
    nameZh: '幽光孢子驱雾瓶',
    factionId: 'neutral_fen_alchemist_apothecaries',
    provenanceZh: '幽暗菌窟荧光孢粉加压封存',
    inscriptionZh: '薄壁吹制玻璃球瓶内翻涌着蔚蓝微光孢雾，拔栓或掷碎即化作旋风清流。',
    tacticalNoteZh: '瞬间荡平二十二米内沼泽死瘴与海盗火药烟幕，令藏身雾中的刺客与狙击手尽数显形。',
  }),
  prop_alchemist_camphor_insect_oil: Object.freeze({
    itemId: 'prop_alchemist_camphor_insect_oil',
    nameZh: '草泽樟脑驱虫油',
    factionId: 'neutral_fen_alchemist_apothecaries',
    provenanceZh: '老樟树根油与薄荷脑熬制',
    inscriptionZh: '青瓷油壶装盛的浓烈清凉药油，涂抹靴裤鞍具后水滴不沾、蚊蛭退避。',
    tacticalNoteZh: '彻底免受沼泽毒虫水蛭叮咬耗血，并大幅减轻浅滩泥沼涉水时的滞重减速。',
  }),
  prop_alchemist_frostfire_tempering_vial: Object.freeze({
    itemId: 'prop_alchemist_frostfire_tempering_vial',
    nameZh: '霜火淬刃炼金涂剂',
    factionId: 'neutral_fen_alchemist_apothecaries',
    provenanceZh: '火山硫晶与冰川寒盐双腔封存',
    inscriptionZh: '双管并列水晶瓶，旋开阀扣即可按敌情调出炽烈硫火油或刺骨寒霜膏涂抹兵刃。',
    tacticalNoteZh: '炽火断绝霜骸巨魔断肢再生，寒霜脆化黑曜石像鬼与重甲兽人盾牌，乃越级讨伐利器。',
  }),

  // E. 青纹银发条考古团 (5)
  prop_clockwork_geologist_pickhammer: Object.freeze({
    itemId: 'prop_clockwork_geologist_pickhammer',
    nameZh: '发条勘探地质锤',
    factionId: 'neutral_mithril_clockwork_expedition',
    provenanceZh: '科尔宾学士改良铜砧矿师测锤',
    inscriptionZh: '钨钢鹤嘴锤头内嵌上弦冲击簧与测音铜簧片，敲击岩层即可由回音辨明内藏矿脉或空腔。',
    tacticalNoteZh: '大幅提升青纹银富矿与晶石伴生采出率，实战重击更能震碎魔像岩壳与重装铁甲。',
  }),
  prop_clockwork_brass_folding_spyglass: Object.freeze({
    itemId: 'prop_clockwork_brass_folding_spyglass',
    nameZh: '黄铜折叠望远镜',
    factionId: 'neutral_mithril_clockwork_expedition',
    provenanceZh: '星陨光学磨镜匠四节套筒精制',
    inscriptionZh: '雕花黄铜四节伸缩镜筒配白水晶消色差镜片，镜内刻有密位测距十字分划。',
    tacticalNoteZh: '于二百六十米外清晰洞察敌营兵种排布、巡逻间隙与头目护甲缝隙，先发夺人。',
  }),
  prop_clockwork_mithril_gear_repair_kit: Object.freeze({
    itemId: 'prop_clockwork_mithril_gear_repair_kit',
    nameZh: '青纹银齿轮修补工具箱',
    factionId: 'neutral_mithril_clockwork_expedition',
    provenanceZh: '青纹银发条考古团随队技师标配',
    inscriptionZh: '胡桃木折叠工具匣内整齐排布青纹银游丝、棘轮扳手、扭力起子与精密润滑钟表油。',
    tacticalNoteZh: '现场修复破损甲胄耐久、拆解敌军攻城弩车陷阱，并可重启卡死的古遗迹升降吊桥。',
  }),
  prop_clockwork_golem_core_shard: Object.freeze({
    itemId: 'prop_clockwork_golem_core_shard',
    nameZh: '古代石魔像核心残片',
    factionId: 'neutral_mithril_clockwork_expedition',
    provenanceZh: '古矮人采石深坑出土前纪元遗物',
    inscriptionZh: '拳头大小的八面体符文花岗晶核，断面仍循着古老节律搏动微弱琥珀色大地灵光。',
    tacticalNoteZh: '激发后环绕周身凝成厚重岩晶障壁，抵御巨魔重锤与黑帆火炮轰击，亦可嵌入遗迹基座供能。',
  }),
  prop_clockwork_spring_grappling_winch: Object.freeze({
    itemId: 'prop_clockwork_spring_grappling_winch',
    nameZh: '发条飞爪攀岩绞盘',
    factionId: 'neutral_mithril_clockwork_expedition',
    provenanceZh: '考古团悬崖拓碑队特制',
    inscriptionZh: '精钢四爪折叠钩连缀二十五米蚕丝钢芯细索，借高张力发条盒一键收放自如。',
    tacticalNoteZh: '轻松翻越断崖沟壑、沉船桅杆与古堡残垣，大幅节省攀援涉险的体力消耗。',
  }),

  // F. 自由行商驿盟与野外宿营器物 (7)
  prop_league_six_realms_taxfree_writ: Object.freeze({
    itemId: 'prop_league_six_realms_taxfree_writ',
    nameZh: '六国免税通关火漆文书',
    factionId: 'neutral_free_caravanserai_league',
    provenanceZh: '自由驿盟总账房联署加盖六方铜印',
    inscriptionZh: '厚实羊皮公凭下端并排钤印四大城邦与两大商港商会火漆印鉴，内置防伪金丝暗纹。',
    tacticalNoteZh: '凭此文书过官道税关横木免缴厘金，跨城倾销特产货品结算利润额外上浮一成二。',
  }),
  prop_camp_folding_canvas_pavilion: Object.freeze({
    itemId: 'prop_camp_folding_canvas_pavilion',
    nameZh: '折叠行军帆布帐篷',
    factionId: 'neutral_free_caravanserai_league',
    provenanceZh: '灰港帆缆工坊与驿盟联制',
    inscriptionZh: '双层浸蜡厚帆布配白蜡木插接脊杆与防风地钉，卷收后仅重一捆行囊，可绑于驴鞍驼背。',
    tacticalNoteZh: '荒野随处辟出干燥温暖营帐，长休整补效率倍增，并大幅降低夜间遭遇游荡野兽偷袭之虞。',
  }),
  prop_camp_castiron_tripod_cauldron: Object.freeze({
    itemId: 'prop_camp_castiron_tripod_cauldron',
    nameZh: '铸铁三脚野炊吊锅',
    factionId: 'neutral_free_caravanserai_league',
    provenanceZh: '铜砧生铁翻砂炉厚壁浇铸',
    inscriptionZh: '乌亮厚底铸铁圆腹锅配折叠锻铁三脚架与升降挂链，蓄热均匀，久煮肉汤浓白醇厚。',
    tacticalNoteZh: '野外篝火亦可慢炖酒馆级行军热汤，令全队饱腹与属性增益持续时间显著延长。',
  }),
  prop_tack_forged_steel_horseshoes: Object.freeze({
    itemId: 'prop_tack_forged_steel_horseshoes',
    nameZh: '精锻马蹄铁',
    factionId: 'neutral_free_caravanserai_league',
    provenanceZh: '自由驿盟车马行首席钉掌铁匠精锻',
    inscriptionZh: '四枚掺锰高韧精钢U形蹄掌配防滑棱钉，敲击声清脆如磬，不伤马驴蹄匣。',
    tacticalNoteZh: '为麾下骏马、毛驴或商骡换装后，官道与荒原奔行移速稳步提升，碎石路永不崴蹄。',
  }),
  prop_league_waterproof_oilcloth_tarpaulin: Object.freeze({
    itemId: 'prop_league_waterproof_oilcloth_tarpaulin',
    nameZh: '行商桐油防水苫布',
    factionId: 'neutral_free_caravanserai_league',
    provenanceZh: '南境桐油熟炼坊三涂三晒制成',
    inscriptionZh: '金褐柔韧桐油麻布四角铆有黄铜索环，雨水海浪泼洒其上皆滚珠滑落，滴水不透。',
    tacticalNoteZh: '严密遮护驮驴货篓与双峰驼香料木箱，暴雨海雾天气跨区跑商彻底杜绝货物受潮折价。',
  }),
  prop_camp_flint_stormproof_tinderbox: Object.freeze({
    itemId: 'prop_camp_flint_stormproof_tinderbox',
    nameZh: '防风燧石火绒匣',
    factionId: 'neutral_free_caravanserai_league',
    provenanceZh: '远行镖师人手一具之随身铜匣',
    inscriptionZh: '密封黄铜圆盒内藏高碳火镰、棱角黑燧石与硝石浸渍炭麻绒，推盖擦火一击即燃。',
    tacticalNoteZh: '即便身处北境暴风雪或黑帆海湾湿冷海雾之中，亦能百发百中点燃营火与驱暗火把。',
  }),
  prop_league_caravan_signal_flare_tube: Object.freeze({
    itemId: 'prop_league_caravan_signal_flare_tube',
    nameZh: '驿盟求援响箭铜筒',
    factionId: 'neutral_free_caravanserai_league',
    provenanceZh: '自由驿盟联防镖局特供火器',
    inscriptionZh: '一尺长黄铜发射筒内填赤磷镁粉响哨弹，拉环击发直冲百米高空，啸音亮赤数里可见。',
    tacticalNoteZh: '商道遇袭时鸣放可震慑低阶豺狼劫匪士气，并召来附近巡弋的驿盟护镖骑兵协同夹击。',
  }),
});

/* ============================================================================
 * 4. 25 Subdivided Hostile Faction Units & Commanders Tactical/Ecology Codex
 *    (5 Hostile Factions x 5 Subdivided Unit & Leader Archetypes = 25 Entries)
 * ========================================================================== */

export const HOSTILE_TWENTY_FIVE_UNIT_ECOLOGY_AND_TACTICS_CODEX = Object.freeze({
  // ---------------- I. 烬冠火山邪教 (cinder_crown_cult - 5 Units) ----------------
  cinder_ashblade_zealot: Object.freeze({
    unitId: 'cinder_ashblade_zealot',
    nameZh: '灰烬烙刃狂信徒',
    nameEn: 'Cinder Ashblade Zealot',
    factionId: 'cinder_crown_cult',
    territoryId: 'territory_cinder_crown_cult',
    roleClass: '狂热突击步兵',
    isCommander: false,
    threatTier: 'D',
    recommendedLevel: 5,
    armorAndWeaponryZh: '披火山灰染黑麻袍与残破黑曜胸甲，双手挥舞烧红锯齿烙铁长刀。',
    battlefieldBehaviorZh: '成群结队自玄武岩裂隙冲锋，生命垂危时会引燃胸前火油瓶企图与近战者同归于尽。',
    tacticalWeaknessZh: '缺乏远程防护且胸前火油囊极易被冰霜或精准射击提前引爆；静心梵铃可压制其狂热冲动。',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_frostfire_tempering_vial',
      'prop_monastery_bronze_calming_bell',
    ]),
    ecologyAndOriginNoteZh: '多为被火山邪神幻象蛊惑的流亡矿工与破产流民，手臂烙有暗红裂冠焦痕。',
    tags: Object.freeze(['cinder_ashblade_zealot', 'cinder_cult_zealot', 'cinder_crown_cult_territory']),
  }),

  cinder_sulfur_censer_acolyte: Object.freeze({
    unitId: 'cinder_sulfur_censer_acolyte',
    nameZh: '硫火香炉祝祷师',
    nameEn: 'Sulfur Censer Acolyte',
    factionId: 'cinder_crown_cult',
    territoryId: 'territory_cinder_crown_cult',
    roleClass: '毒烟咒术辅祭',
    isCommander: false,
    threatTier: 'C',
    recommendedLevel: 6,
    armorAndWeaponryZh: '头戴黑铁尖顶覆面兜帽，手抡长链悬挂的刺鼻硫磺火炭铜香炉。',
    battlefieldBehaviorZh: '居于后排摇动香炉铺开窒息黄黑硫烟，为前排狂信徒加持火焰狂怒并腐蚀冒险者护甲。',
    tacticalWeaknessZh: '身板脆弱且施法吟唱时移动迟缓；服用迷雾大鲵抗毒灵药或投掷幽光驱雾瓶可令其硫烟彻底失效。',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_salamander_antivenom_elixir',
      'prop_alchemist_glowspore_mist_disperser',
    ]),
    ecologyAndOriginNoteZh: '专司采集火山喷气孔硫晶以调配致幻毒烟的邪教中层祭司。',
    tags: Object.freeze(['cinder_sulfur_censer_acolyte', 'cinder_cult_zealot', 'cinder_crown_cult_territory']),
  }),

  cinder_obsidian_hellhound_handler: Object.freeze({
    unitId: 'cinder_obsidian_hellhound_handler',
    nameZh: '黑曜冥犬驯兽卫',
    nameEn: 'Obsidian Hellhound Handler',
    factionId: 'cinder_crown_cult',
    territoryId: 'territory_cinder_crown_cult',
    roleClass: '携犬追猎哨兵',
    isCommander: false,
    threatTier: 'C',
    recommendedLevel: 6,
    armorAndWeaponryZh: '左手裹厚重耐火蜥皮护臂牵引精钢锁链，右手执倒刺铁鞭驱策双头熔火冥犬。',
    battlefieldBehaviorZh: '放开锁链令深渊冥犬高速绕后扑咬布甲施法者，自身在侧翼投掷燃烧黑曜飞斧封路。',
    tacticalWeaknessZh: '一旦驯兽卫率先倒地，受缚冥犬便会失去协同陷入混乱；冰霜武器可封堵冥犬喷火咽喉。',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_frostfire_tempering_vial',
      'prop_clockwork_brass_folding_spyglass',
    ]),
    ecologyAndOriginNoteZh: '在火山熔岩洞窟边缘以焦肉饲育变异冥犬的冷酷巡山卫。',
    tags: Object.freeze(['cinder_obsidian_hellhound_handler', 'abyssal_hellhound', 'cinder_crown_cult_territory']),
  }),

  cinder_magma_gargoyle_sentinel: Object.freeze({
    unitId: 'cinder_magma_gargoyle_sentinel',
    nameZh: '熔脉石像鬼哨卫',
    nameEn: 'Magma-Vein Gargoyle Sentinel',
    factionId: 'cinder_crown_cult',
    territoryId: 'territory_cinder_crown_cult',
    roleClass: '重甲空袭构装魔物',
    isCommander: false,
    threatTier: 'B',
    recommendedLevel: 7,
    armorAndWeaponryZh: '通体由布满赤金熔岩裂纹的黑曜玄武岩雕琢而成，双翼展开逾三米，利爪如铁钩。',
    battlefieldBehaviorZh: '伪装成祭坛石柱静立不动，待猎物踏入祭坛阶梯即凌空俯冲抓扑并震落火雨碎石。',
    tacticalWeaknessZh: '黑曜岩壳虽免疫普通箭矢，却畏惧寒霜骤冷脆化与发条勘探地质锤等钝击破甲重器。',
    recommendedCounterProps: Object.freeze([
      'prop_clockwork_geologist_pickhammer',
      'prop_alchemist_frostfire_tempering_vial',
    ]),
    ecologyAndOriginNoteZh: '由烬冠大司祭将深渊火灵灌注进黑曜石雕躯壳炼成的守坛魔像。',
    tags: Object.freeze(['cinder_magma_gargoyle_sentinel', 'cinder_obsidian_gargoyle', 'cinder_crown_cult_territory']),
  }),

  cinder_cult_archpriest: Object.freeze({
    unitId: 'cinder_cult_archpriest',
    nameZh: '血祭司玛尔加斯',
    nameEn: 'Archpriest Malgath of the Split Crown',
    factionId: 'cinder_crown_cult',
    territoryId: 'territory_cinder_crown_cult',
    roleClass: '火山邪教统帅头目',
    isCommander: true,
    threatTier: 'A',
    recommendedLevel: 9,
    armorAndWeaponryZh: '头戴熔金荆棘裂冠，身披镶黑曜鳞片的绯红祭袍，手持镶嵌熔核巨晶的龙首权杖。',
    battlefieldBehaviorZh: '立于黑曜血祭台中央召唤地脉岩浆喷涌与双冥犬护驾，每逢半血便汲取祭坛火渠恢复护盾。',
    tacticalWeaknessZh: '汲取熔岩护盾期间需原地高举权杖三秒，以青铜静心梵铃打断邪咒并以寒霜重击可令其反噬重创。',
    recommendedCounterProps: Object.freeze([
      'prop_monastery_bronze_calming_bell',
      'prop_alchemist_frostfire_tempering_vial',
      'prop_clockwork_golem_core_shard',
    ]),
    ecologyAndOriginNoteZh: '昔日背叛星陨学派投身火山深渊的狂悖大法师，妄图以活火山地脉重铸灾厄王冠。',
    tags: Object.freeze(['cinder_cult_archpriest', 'cinder_crown_cult_territory']),
  }),

  // ---------------- II. 赤牙兽人军团 (redfang_orc_horde - 5 Units) ----------------
  goblin_warg_raider: Object.freeze({
    unitId: 'goblin_warg_raider',
    nameZh: '赤牙座狼劫道骑兵',
    nameEn: 'Redfang Warg Highway Raider',
    factionId: 'redfang_orc_horde',
    territoryId: 'territory_crimson_fang_orcs',
    roleClass: '高速游骑劫匪',
    isCommander: false,
    threatTier: 'E',
    recommendedLevel: 3,
    armorAndWeaponryZh: '披狼皮肩甲跨骑凶悍灰鬃座狼，手持倒钩弯矛与掷马绊索。',
    battlefieldBehaviorZh: '三五成群沿西岭车路游弋，专挑落单灰耳驮驴队与商车侧翼迂回撕咬。',
    tacticalWeaknessZh: '座狼畏惧刺眼强光与尖锐爆鸣，鸣放驿盟求援响箭或长柄枪阵迎击即可令其人仰狼翻。',
    recommendedCounterProps: Object.freeze([
      'prop_league_caravan_signal_flare_tube',
      'prop_nomad_falcon_bone_whistle',
    ]),
    ecologyAndOriginNoteZh: '赤牙军团放出的外围斥候狼骑，靠劫掠过往行商盐铁粮袋邀功。',
    tags: Object.freeze(['goblin_warg_raider', 'orc_marauder', 'crimson_fang_territory']),
  }),

  redfang_ironshield_cleaver: Object.freeze({
    unitId: 'redfang_ironshield_cleaver',
    nameZh: '赤牙重盾破车斧手',
    nameEn: 'Redfang Ironshield Wagon-Cleaver',
    factionId: 'redfang_orc_horde',
    territoryId: 'territory_crimson_fang_orcs',
    roleClass: '重甲破阵步兵',
    isCommander: false,
    threatTier: 'D',
    recommendedLevel: 4,
    armorAndWeaponryZh: '左手架设铆满铁钉的掳获商车橡木包铁巨盾，右手提厚背开山斩轴重斧。',
    battlefieldBehaviorZh: '排成铁壁横堵官道咽喉拦截马车冲锋，近身后蓄力猛劈车轮与前排盾卫。',
    tacticalWeaknessZh: '正面巨盾极难射穿，但转身笨重且脚踝无甲；使用破甲地质锤或绕背夹击可迅速瓦解。',
    recommendedCounterProps: Object.freeze([
      'prop_clockwork_geologist_pickhammer',
      'prop_alchemist_frostfire_tempering_vial',
    ]),
    ecologyAndOriginNoteZh: '由军团中膂力最强的成年灰皮兽人编成，专司正面砸毁护镖车队。',
    tags: Object.freeze(['redfang_ironshield_cleaver', 'orc_marauder', 'crimson_fang_territory']),
  }),

  redfang_bonehorn_shaman: Object.freeze({
    unitId: 'redfang_bonehorn_shaman',
    nameZh: '赤牙血骨战鼓萨满',
    nameEn: 'Redfang Bonehorn War-Shaman',
    factionId: 'redfang_orc_horde',
    territoryId: 'territory_crimson_fang_orcs',
    roleClass: '嗜血战吼祭司',
    isCommander: false,
    threatTier: 'C',
    recommendedLevel: 5,
    armorAndWeaponryZh: '头顶巨型野牛头骨冠，腰悬双面蛮牛皮战鼓，手持缠满红布条的狼牙图腾杖。',
    battlefieldBehaviorZh: '擂响战鼓令周围兽人攻速与嗜血暴击激增，并插下图腾木桩持续震击地面。',
    tacticalWeaknessZh: '优先远程点杀或摧毁其地面战鼓图腾即可令整支兽人小队士气骤跌。',
    recommendedCounterProps: Object.freeze([
      'prop_clockwork_brass_folding_spyglass',
      'prop_monastery_bronze_calming_bell',
    ]),
    ecologyAndOriginNoteZh: '掌管氏族血祭与战前狂化草药涂抹的部族巫医。',
    tags: Object.freeze(['redfang_bonehorn_shaman', 'orc_marauder', 'crimson_fang_territory']),
  }),

  redfang_ballista_sapper: Object.freeze({
    unitId: 'redfang_ballista_sapper',
    nameZh: '赤牙攻城弩车工兵',
    nameEn: 'Redfang Siege-Ballista Sapper',
    factionId: 'redfang_orc_horde',
    territoryId: 'territory_crimson_fang_orcs',
    roleClass: '路障器械工兵',
    isCommander: false,
    threatTier: 'C',
    recommendedLevel: 5,
    armorAndWeaponryZh: '背负粗制绞盘齿轮箱与铁蒺藜袋，操纵架设于巨木路障上的重型穿甲床弩。',
    battlefieldBehaviorZh: '在车路路面撒布铁蒺藜迟滞马匹，并在高处木台装填巨矢远距贯穿重甲目标。',
    tacticalWeaknessZh: '床弩绞盘上弦间隙长达五秒；携青纹银齿轮修补工具箱可迅速拆毁其弩机与路障锁扣。',
    recommendedCounterProps: Object.freeze([
      'prop_clockwork_mithril_gear_repair_kit',
      'prop_clockwork_spring_grappling_winch',
    ]),
    ecologyAndOriginNoteZh: '曾掳掠矮人边矿学徒偷学滑轮绞盘之术的兽人巧工队。',
    tags: Object.freeze(['redfang_ballista_sapper', 'orc_marauder', 'crimson_fang_territory']),
  }),

  crimson_fang_warchief: Object.freeze({
    unitId: 'crimson_fang_warchief',
    nameZh: '赤牙碎颅大督军格鲁什',
    nameEn: 'Warchief Grush Skullcrusher of the Redfang',
    factionId: 'redfang_orc_horde',
    territoryId: 'territory_crimson_fang_orcs',
    roleClass: '赤牙兽人统帅头目',
    isCommander: true,
    threatTier: 'B',
    recommendedLevel: 6,
    armorAndWeaponryZh: '身披熔接多块王国骑士胸甲的黑铁重铠，肩扛两米长的包铁双刃战锤斧，胯下披甲巨型黑鬃座狼王。',
    battlefieldBehaviorZh: '吹响赤牙号角召唤狼骑齐射冲锋，大跳劈砍能震裂岩地击倒一片近战护卫。',
    tacticalWeaknessZh: '重劈落地后战斧嵌地有一瞬硬直；利用石魔像核心护盾硬接跳劈后集火其座狼王可破其机动。',
    recommendedCounterProps: Object.freeze([
      'prop_clockwork_golem_core_shard',
      'prop_druid_livingwood_healing_salve',
    ]),
    ecologyAndOriginNoteZh: '吞并西岭七个散落绿皮部落的凶悍督军，以截断东西商路勒索四城赎金为业。',
    tags: Object.freeze(['crimson_fang_warchief', 'orc_warchief', 'crimson_fang_territory']),
  }),

  // ---------------- III. 沉钟亡灵天灾 (sunken_bell_scourge - 5 Units) ----------------
  sunken_mire_drowned_pikeman: Object.freeze({
    unitId: 'sunken_mire_drowned_pikeman',
    nameZh: '沉钟腐沼溺亡长枪兵',
    nameEn: 'Sunken-Mire Drowned Pikeman',
    factionId: 'sunken_bell_scourge',
    territoryId: 'territory_sunken_undead_scourge',
    roleClass: '腐沼方阵骸骨步兵',
    isCommander: false,
    threatTier: 'E',
    recommendedLevel: 4,
    armorAndWeaponryZh: '缠满水草淤泥的锈蚀旧帝国锁子甲，紧握布满绿锈的断折三米芦叶长矛。',
    battlefieldBehaviorZh: '潜伏于黑沼浅水芦苇丛下，待生者靠近便成排浮起结成密集拒马枪墙推进。',
    tacticalWeaknessZh: '动作僵直且关节畏惧钝击与圣光烈焰；涂抹草泽樟脑驱虫油可在泥沼中轻松拉开身位风筝。',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_camphor_insect_oil',
      'prop_alchemist_frostfire_tempering_vial',
    ]),
    ecologyAndOriginNoteZh: '百年前随沉钟修道院一同陷落水泽的旧卫戍军团遗骸。',
    tags: Object.freeze(['sunken_mire_drowned_pikeman', 'undead_scourge_territory']),
  }),

  carrion_plague_hound: Object.freeze({
    unitId: 'carrion_plague_hound',
    nameZh: '腐尸疫瘴猎犬',
    nameEn: 'Carrion Plague-Miasma Hound',
    factionId: 'sunken_bell_scourge',
    territoryId: 'territory_sunken_undead_scourge',
    roleClass: '染疫撕咬快攻兽',
    isCommander: false,
    threatTier: 'D',
    recommendedLevel: 5,
    armorAndWeaponryZh: '肋骨外露、眼窝跳动惨绿鬼火的骸骨恶犬，齿缝滴落剧毒尸水。',
    battlefieldBehaviorZh: '借惨绿沼雾掩护悄无声息扑咬后排，每次撕咬皆附带叠加腐尸疫病减疗效果。',
    tacticalWeaknessZh: '迷雾大鲵抗毒灵药可完全免疫其尸疫，雪松破障香炉与驱雾瓶可令其不敢近前。',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_salamander_antivenom_elixir',
      'prop_monastery_incense_ward_censer',
    ]),
    ecologyAndOriginNoteZh: '游荡于沉钟古冢外围吞食腐肉受死灵瘴气异化的凶兽。',
    tags: Object.freeze(['carrion_plague_hound', 'undead_scourge_territory']),
  }),

  skeletal_dreadsteed: Object.freeze({
    unitId: 'skeletal_dreadsteed',
    nameZh: '冥火骸骨怖骑',
    nameEn: 'Soulfire Skeletal Dread-Cavalier',
    factionId: 'sunken_bell_scourge',
    territoryId: 'territory_sunken_undead_scourge',
    roleClass: '亡灵重装冲锋骑兵',
    isCommander: false,
    threatTier: 'C',
    recommendedLevel: 6,
    armorAndWeaponryZh: '跨骑四蹄燃着幽青冥火的披甲骨马，手持缠绕怨魂寒气的破败骑枪。',
    battlefieldBehaviorZh: '沿古墓神道直线高速冲锋贯穿阵型，铁蹄踏过之处留下令生者减速冻伤的冥火印记。',
    tacticalWeaknessZh: '直线冲锋转向极慢，诱其撞上石亭掩体后以发条地质锤猛击骨马膝关节即可拆解。',
    recommendedCounterProps: Object.freeze([
      'prop_clockwork_geologist_pickhammer',
      'prop_monastery_handcopied_sutra_scroll',
    ]),
    ecologyAndOriginNoteZh: '昔日守卫修道院的圣殿骑士堕入死灵咒缚后的悲哀遗影。',
    tags: Object.freeze(['skeletal_dreadsteed', 'undead_scourge_territory']),
  }),

  sunken_bell_toller_wraith: Object.freeze({
    unitId: 'sunken_bell_toller_wraith',
    nameZh: '丧钟鸣魂缚灵巫',
    nameEn: 'Funeral-Bell Toller Wraith',
    factionId: 'sunken_bell_scourge',
    territoryId: 'territory_sunken_undead_scourge',
    roleClass: '精神震慑灵体巫师',
    isCommander: false,
    threatTier: 'B',
    recommendedLevel: 7,
    armorAndWeaponryZh: '半透明破烂修道黑袍悬浮离地，双手托举一口不断渗出黑雾的残缺青铜小丧钟。',
    battlefieldBehaviorZh: '敲响丧钟释放范围震魂音波令冒险者陷入恐惧僵直，并不断复活周围倒下的溺亡枪兵。',
    tacticalWeaknessZh: '实体兵刃伤害减半，但极度畏惧云顶青铜静心梵铃的破邪清音与元素附魔打击。',
    recommendedCounterProps: Object.freeze([
      'prop_monastery_bronze_calming_bell',
      'prop_alchemist_frostfire_tempering_vial',
    ]),
    ecologyAndOriginNoteZh: '执念束缚于沉没钟楼之上的狂乱司钟怨灵。',
    tags: Object.freeze(['sunken_bell_toller_wraith', 'undead_scourge_territory']),
  }),

  barrow_lich_warden: Object.freeze({
    unitId: 'barrow_lich_warden',
    nameZh: '古冢巫妖莫尔德伦',
    nameEn: 'Barrow-Lich Warden Mordren of Sunken Bell',
    factionId: 'sunken_bell_scourge',
    territoryId: 'territory_sunken_undead_scourge',
    roleClass: '沉钟亡灵统帅头目',
    isCommander: true,
    threatTier: 'A',
    recommendedLevel: 8,
    armorAndWeaponryZh: '枯槁金冠颅骨嵌幽绿魂玉，披锈金主教残袍，执悬吊青铜冥火提灯的骸骨法杖。',
    battlefieldBehaviorZh: '盘踞哥特陵寝主墓室引动大丧钟共鸣，召唤死雾结界持续抽吸生者生命并唤醒怖骑卫队。',
    tacticalWeaknessZh: '需先以幽光孢子驱雾瓶吹散死雾暴露其命匣灯台，再以青铜静心梵铃破除丧钟共鸣方可将其彻底净化。',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_glowspore_mist_disperser',
      'prop_monastery_bronze_calming_bell',
      'prop_monastery_handcopied_sutra_scroll',
    ]),
    ecologyAndOriginNoteZh: '妄图借万年死沼阴脉逆转生死的堕落古修道院大院长，亦是沉钟黑沼一切尸疫之源。',
    tags: Object.freeze(['barrow_lich_warden', 'lich_warden', 'undead_scourge_territory']),
  }),

  // ---------------- IV. 霜骸雪山巨魔氏族 (frostbone_giant_clan - 5 Units) ----------------
  frostbone_javelin_skirmisher: Object.freeze({
    unitId: 'frostbone_javelin_skirmisher',
    nameZh: '霜骸冰矛猎手',
    nameEn: 'Frostbone Ice-Javelin Skirmisher',
    factionId: 'frostbone_giant_clan',
    territoryId: 'territory_frostbone_ice_trolls',
    roleClass: '雪岭高台投矛兵',
    isCommander: false,
    threatTier: 'D',
    recommendedLevel: 5,
    armorAndWeaponryZh: '披雪熊白毛皮坎肩，背插六支磨尖千年寒冰与猛犸骨绑扎的破甲重标枪。',
    battlefieldBehaviorZh: '占据雪山垭口冰岩高处居高临下投掷冰矛，命中后附带寒霜迟缓令旅人寸步难行。',
    tacticalWeaknessZh: '饮用敕勒发酵马奶酒囊可无视寒霜减速，借发条飞爪攀岩绞盘突上冰台近身即可轻易击溃。',
    recommendedCounterProps: Object.freeze([
      'prop_nomad_fermented_kumis_skin',
      'prop_clockwork_spring_grappling_winch',
    ]),
    ecologyAndOriginNoteZh: '常年在极北雪线巡猎牦牛与过山商队的年轻蓝皮冰巨魔。',
    tags: Object.freeze(['frostbone_javelin_skirmisher', 'frostbone_raider', 'ice_troll', 'giant']),
  }),

  frostbone_winter_wolf_packmaster: Object.freeze({
    unitId: 'frostbone_winter_wolf_packmaster',
    nameZh: '霜骸冬狼驱猎者',
    nameEn: 'Frostbone Winter-Wolf Packmaster',
    factionId: 'frostbone_giant_clan',
    territoryId: 'territory_frostbone_ice_trolls',
    roleClass: '吐息冰狼驯猎师',
    isCommander: false,
    threatTier: 'C',
    recommendedLevel: 6,
    armorAndWeaponryZh: '头戴白狼首皮帽，手持骨哨与捕兽夹链，身旁伴随两头能喷吐冰霜白雾的巨型北境冬狼。',
    battlefieldBehaviorZh: '在积雪下埋设冻铁捕兽夹限制走位，指挥冬狼交叉喷吐扇形霜息冻结冒险者。',
    tacticalWeaknessZh: '防风燧石火绒匣与火焰涂剂能迅速惊退冬狼并融解冰封状态。',
    recommendedCounterProps: Object.freeze([
      'prop_camp_flint_stormproof_tinderbox',
      'prop_alchemist_frostfire_tempering_vial',
    ]),
    ecologyAndOriginNoteZh: '与极北雪原狼群结下血契的霜骸氏族老猎手。',
    tags: Object.freeze(['frostbone_winter_wolf_packmaster', 'snowfield_dire_wolf', 'frostbone_raider', 'ice_troll']),
  }),

  frostbone_glacier_crusher_troll: Object.freeze({
    unitId: 'frostbone_glacier_crusher_troll',
    nameZh: '霜骸冰岩碎骨巨魔',
    nameEn: 'Frostbone Glacier-Crusher Troll',
    factionId: 'frostbone_giant_clan',
    territoryId: 'territory_frostbone_ice_trolls',
    roleClass: '再生重锤巨兽步兵',
    isCommander: false,
    threatTier: 'B',
    recommendedLevel: 7,
    armorAndWeaponryZh: '身高逾三米五的魁梧霜肤巨魔，双肩覆天然厚冰甲，手拎整块冻岩捆绑的碎骨巨槌。',
    battlefieldBehaviorZh: '仰仗强悍巨魔血脉每秒自动愈合伤口，挥舞冻岩巨槌横扫山道掀起雪崩冲击波。',
    tacticalWeaknessZh: '唯烈火与强酸能彻底灼封其巨魔再生血脉；霜火淬刃涂剂切至炽火档位可令其再生瞬间停摆！',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_frostfire_tempering_vial',
      'prop_clockwork_golem_core_shard',
    ]),
    ecologyAndOriginNoteZh: '栖息于冰瀑深窟的成年重装冰巨魔，皮下脂肪与寒冰共生。',
    tags: Object.freeze(['frostbone_glacier_crusher_troll', 'ice_troll', 'giant']),
  }),

  frostbone_tuskhorn_cryomancer: Object.freeze({
    unitId: 'frostbone_tuskhorn_cryomancer',
    nameZh: '猛犸号角霜语祭司',
    nameEn: 'Mammoth-Tuskhorn Cryomancer',
    factionId: 'frostbone_giant_clan',
    territoryId: 'territory_frostbone_ice_trolls',
    roleClass: '暴风雪天象巫师',
    isCommander: false,
    threatTier: 'B',
    recommendedLevel: 7,
    armorAndWeaponryZh: '身披刻满古巨人霜纹的长毛猛犸皮袍，肩扛整根弯曲猛犸巨牙掏空的震波号角。',
    battlefieldBehaviorZh: '吹响猛犸巨角召唤局部白毛暴风雪遮蔽视线，并自天穹降下尖锐冰锥刺杀后排。',
    tacticalWeaknessZh: '吹角蓄气时双足立定无法闪避，以望远镜锁定方位后远程打断即可令暴风雪骤歇。',
    recommendedCounterProps: Object.freeze([
      'prop_nomad_fermented_kumis_skin',
      'prop_clockwork_brass_folding_spyglass',
    ]),
    ecologyAndOriginNoteZh: '供奉远古冰河猛犸巨灵的霜骸氏族祭司，掌控冰原寒潮之力。',
    tags: Object.freeze(['frostbone_tuskhorn_cryomancer', 'ice_troll', 'giant']),
  }),

  frostbone_troll_king: Object.freeze({
    unitId: 'frostbone_troll_king',
    nameZh: '巨魔王赫尔格林',
    nameEn: 'Frostbone Troll-King Helgrim Icecrown',
    factionId: 'frostbone_giant_clan',
    territoryId: 'territory_frostbone_ice_trolls',
    roleClass: '霜骸巨魔统帅头目',
    isCommander: true,
    threatTier: 'A',
    recommendedLevel: 8,
    armorAndWeaponryZh: '头顶万年玄冰棱冠，披挂古矮人破城重铁甲残片与白熊王披风，双手执猛犸象牙镶铁巨型霜刃棒。',
    battlefieldBehaviorZh: '咆哮震塌冰柱封锁退路，兼具极速寒血再生与冰环震地绝技，濒死时更会狂暴连砸三次冰裂冲击。',
    tacticalWeaknessZh: '行前必饮敕勒马奶酒防寒，以炽火淬刃压制其再生，并在其三连重砸时激发石魔像核心护盾正面化解。',
    recommendedCounterProps: Object.freeze([
      'prop_nomad_fermented_kumis_skin',
      'prop_alchemist_frostfire_tempering_vial',
      'prop_clockwork_golem_core_shard',
    ]),
    ecologyAndOriginNoteZh: '统御北境冰瀑十八洞巨魔的独眼暴君，曾单枪匹马掀翻整支铜砧运矿铁甲车队。',
    tags: Object.freeze(['frostbone_troll_king', 'ice_troll', 'giant']),
  }),

  // ---------------- V. 黑帆海盗私掠舰队 (blacksail_corsair_syndicate - 5 Units) ----------------
  blacksail_cutthroat: Object.freeze({
    unitId: 'blacksail_cutthroat',
    nameZh: '黑帆弯刀跳帮水手',
    nameEn: 'Blacksail Cutlass Boarder',
    factionId: 'blacksail_corsair_syndicate',
    territoryId: 'territory_blacksail_pirate_cove',
    roleClass: '敏捷近战私掠贼',
    isCommander: false,
    threatTier: 'E',
    recommendedLevel: 4,
    armorAndWeaponryZh: '缠红黑海盗头巾、穿鲨鱼皮短坎肩，右手执精钢护手海盗弯刀，左手藏淬毒短匕。',
    battlefieldBehaviorZh: '借沉船断桅索具滑荡突袭侧后，擅长闪避反击并专挑负重商旅割破货袋。',
    tacticalWeaknessZh: '护甲单薄且匕首涂有海蛇麻痹毒；提前备好大鲵抗毒灵药并以重盾格挡反制即可速胜。',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_salamander_antivenom_elixir',
      'prop_druid_ancient_oakbark_talisman',
    ]),
    ecologyAndOriginNoteZh: '混迹南境暗礁群岛的亡命水手与逃役船工。',
    tags: Object.freeze(['blacksail_cutthroat', 'blackwake_corsair', 'pirate']),
  }),

  blacksail_flintlock_sharpshooter: Object.freeze({
    unitId: 'blacksail_flintlock_sharpshooter',
    nameZh: '黑帆燧发火枪狙击手',
    nameEn: 'Blacksail Flintlock Sharpshooter',
    factionId: 'blacksail_corsair_syndicate',
    territoryId: 'territory_blacksail_pirate_cove',
    roleClass: '远距火器狙击兵',
    isCommander: false,
    threatTier: 'D',
    recommendedLevel: 5,
    armorAndWeaponryZh: '戴宽檐海狸皮三角帽，斜挎牛角火药壶，端着灰港走私的长管线膛燧发火枪。',
    battlefieldBehaviorZh: '蹲踞于搁浅大帆船艉楼或海蚀礁岩高处，借海雾与硝烟掩护瞄准施法者眉心齐射。',
    tacticalWeaknessZh: '火药受潮或烟幕被幽光孢子驱雾瓶吹散后无所遁形，且每次击发后需耗时通条装弹。',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_glowspore_mist_disperser',
      'prop_clockwork_brass_folding_spyglass',
    ]),
    ecologyAndOriginNoteZh: '原为海军炮舰神射手，叛逃后成为黑帆海堡最致命的冷枪暗哨。',
    tags: Object.freeze(['blacksail_flintlock_sharpshooter', 'blackwake_corsair', 'pirate']),
  }),

  blacksail_harpoon_netter: Object.freeze({
    unitId: 'blacksail_harpoon_netter',
    nameZh: '黑帆倒钩捕鲸网手',
    nameEn: 'Blacksail Harpoon & Net Trapper',
    factionId: 'blacksail_corsair_syndicate',
    territoryId: 'territory_blacksail_pirate_cove',
    roleClass: '定身擒拿控制兵',
    isCommander: false,
    threatTier: 'C',
    recommendedLevel: 5,
    armorAndWeaponryZh: '腰盘浸海水麻绳与铅坠渔网，手提带倒刺钢索的深海捕鲸鱼叉。',
    battlefieldBehaviorZh: '投掷铅坠大网困住冲锋前排，再以倒钩鱼叉猛拽将目标拖入礁滩包围圈或岸防炮火射界。',
    tacticalWeaknessZh: '铅网飞行较慢易被利刃挑开，佩戴古橡树皮护符与发条飞爪可迅速挣脱束缚反扑。',
    recommendedCounterProps: Object.freeze([
      'prop_clockwork_spring_grappling_winch',
      'prop_druid_livingwood_healing_salve',
    ]),
    ecologyAndOriginNoteZh: '昔日外海凶悍捕鲸船叉手，如今专司活捉商船富贾勒索赎金。',
    tags: Object.freeze(['blacksail_harpoon_netter', 'blackwake_corsair', 'pirate']),
  }),

  blacksail_powder_keg_bombardier: Object.freeze({
    unitId: 'blacksail_powder_keg_bombardier',
    nameZh: '黑帆火药桶爆破手',
    nameEn: 'Blacksail Powder-Keg Bombardier',
    factionId: 'blacksail_corsair_syndicate',
    territoryId: 'territory_blacksail_pirate_cove',
    roleClass: '范围火药爆破兵',
    isCommander: false,
    threatTier: 'C',
    recommendedLevel: 6,
    armorAndWeaponryZh: '穿厚牛皮防爆围裙，肩扛插着滋滋冒火引信的铁箍黑火药木桶与铸铁手掷霰弹球。',
    battlefieldBehaviorZh: '向密集人群滚动延时爆炸火药桶，或操纵岸防古铜短管臼炮轰击海滩登陆点。',
    tacticalWeaknessZh: '肩扛火药桶时一旦被火焰箭矢或远程暴击命中火药桶，即会在敌阵中央原地殉爆重创群贼！',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_frostfire_tempering_vial',
      'prop_clockwork_golem_core_shard',
    ]),
    ecologyAndOriginNoteZh: '嗜好硝烟巨响的疯狂海盗火器匠，耳朵早已被炮声震聋。',
    tags: Object.freeze(['blacksail_powder_keg_bombardier', 'blackwake_corsair', 'pirate']),
  }),

  blacksail_corsair_captain: Object.freeze({
    unitId: 'blacksail_corsair_captain',
    nameZh: '独眼舰长范德萨',
    nameEn: 'One-Eyed Corsair Captain Vandersar',
    factionId: 'blacksail_corsair_syndicate',
    territoryId: 'territory_blacksail_pirate_cove',
    roleClass: '黑帆海盗统帅头目',
    isCommander: true,
    threatTier: 'B',
    recommendedLevel: 7,
    armorAndWeaponryZh: '戴黑羽金边舰长帽与黄铜独眼瞄准镜，披深海鲛皮长风衣，左手双管霰弹燧发铳，右手青纹银护手刺剑。',
    battlefieldBehaviorZh: '吹响船长银哨呼唤岸防古铜排炮齐射覆盖海滩，近战刺剑连击后接零距离双管火铳轰击击退。',
    tacticalWeaknessZh: '呼唤岸防排炮时地面会亮起红烟信标，以驱雾瓶清散烟幕并以石魔像核心护盾顶住双管铳即可近身压制。',
    recommendedCounterProps: Object.freeze([
      'prop_alchemist_glowspore_mist_disperser',
      'prop_clockwork_golem_core_shard',
      'prop_druid_livingwood_healing_salve',
    ]),
    ecologyAndOriginNoteZh: '统领南境十二艘黑帆私掠船的枭雄，据搁浅巨舰残骸与海蚀骷髅岩窟筑起海上独立黑市王国。',
    tags: Object.freeze(['blacksail_corsair_captain', 'blackwake_corsair', 'pirate']),
  }),
});

export const HOSTILE_TWENTY_FIVE_UNITS_LIST = Object.freeze(
  Object.values(HOSTILE_TWENTY_FIVE_UNIT_ECOLOGY_AND_TACTICS_CODEX)
);

export function getHostileUnitTacticalDossier(unitIdOrTag) {
  const key = String(unitIdOrTag || '').trim().toLowerCase();
  if (!key) return null;
  if (HOSTILE_TWENTY_FIVE_UNIT_ECOLOGY_AND_TACTICS_CODEX[key]) {
    return HOSTILE_TWENTY_FIVE_UNIT_ECOLOGY_AND_TACTICS_CODEX[key];
  }
  return (
    HOSTILE_TWENTY_FIVE_UNITS_LIST.find(
      (u) =>
        u.unitId.toLowerCase() === key ||
        u.tags.some((t) => t.toLowerCase() === key || key.includes(t.toLowerCase()))
    ) || null
  );
}

export function listHostileUnitsByFaction(factionOrTerritoryId = null) {
  if (!factionOrTerritoryId) return [...HOSTILE_TWENTY_FIVE_UNITS_LIST];
  const q = String(factionOrTerritoryId).trim().toLowerCase();
  return HOSTILE_TWENTY_FIVE_UNITS_LIST.filter(
    (u) =>
      u.factionId.toLowerCase() === q ||
      u.territoryId.toLowerCase() === q ||
      u.factionId.toLowerCase().includes(q) ||
      u.territoryId.toLowerCase().includes(q)
  );
}

/* ============================================================================
 * 5. V17 Ten Diplomatic Treaty Envoys (4 Kingdoms + 6 Neutral Confederations)
 *    Supports D20 Skill Checks, 3 Treaty Ratifications, Trade -35% Tariff /
 *    Heirloom Relic Unlocks, and Faction Legendary Set Honorific Branches!
 * ========================================================================== */

export const FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES = Object.freeze({
  kingdom_crowncrag_east: Object.freeze({
    treeId: 'envoy_kingdom_crowncrag_east',
    category: 'diplomatic_envoy',
    powerId: 'kingdom_crowncrag_east',
    resonantSetId: 'set_morningstar_royal_paladin',
    heirloomRelicId: 'heirloom_morningstar_sun_charter',
    npcId: 'npc_envoy_samuel_goldseal',
    speakerNameZh: '塞缪尔金玺',
    speakerTitleZh: '晨星王庭典仪官',
    honorificGreetingZh:
      '【晨辉禁卫礼赞】典仪官望见你身上流转曜日狮鹫辉光的《晨辉圣冠皇家禁卫套》（或王庭通商金印），当即肃立抚胸行最高王庭骑士礼：“圣冠荣光与阁下同在！王领司库已为您敞开《鸦冠晨曦金玺王庭圣徽》请领特权！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '鸦冠城十米雉堞之上，晨曦王旗迎风招展。王庭正筹措与诸盟邦合围东北烬冠火山暗域之策——阁下此来，欲议双峰驼路通商减税、东境联防巡骑，抑或星轨灵脉共研？',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '商议《通商互惠盟契》',
            skill: '游说',
            dc: 13,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '商议《边防联防军约》',
            skill: '洞悉',
            dc: 14,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '商议《典籍互通协定》',
            skill: '历史',
            dc: 13,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '出示信物请启秘宝库',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '容后再议国事，告辞', nextNodeId: 'farewell' })
        ])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh:
          '塞缪尔郑重钤盖双翼狮鹫赤金印：“《通商互惠盟契》即刻生效！往来鸦冠王领的双峰重驼与商车厘金立减三成五，司库镇国秘宝《鸦冠晨曦金玺王庭圣徽》已向阁下开放认购！”',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '继续商议其他盟务', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh:
          '号角长鸣，王领重骑联防巡逻队已披挂出城！东境官道烽燧连成一线，毗邻烬冠火山暗域的邪火腐化势头遭到迎头痛击。',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回礼宾厅', nextNodeId: 'root' })])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh:
          '王室典籍馆与星象司自今日起向贵队敞开秘藏书库！往后诸位勘验古机关、考据铭文与旧史卷宗皆有王庭学者襄助。',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回礼宾厅', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh:
          '侍卫奉上丝绒金匣，内盛镌刻晨星狮鹫王印的《鸦冠晨曦金玺王庭圣徽》。凭盟友或禁卫套装共鸣尊享礼遇，阁下可直接以盟契特惠价请领此宝！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '收妥礼遇凭单，返回', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '愿晨曦圣辉照彻阁下前路。',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  kingdom_copperanvil_west: Object.freeze({
    treeId: 'envoy_kingdom_copperanvil_west',
    category: 'diplomatic_envoy',
    powerId: 'kingdom_copperanvil_west',
    resonantSetId: 'set_ironvein_redanvil_plate',
    heirloomRelicId: 'heirloom_copperanvil_meteor_hammer',
    npcId: 'npc_envoy_durgin_redanvil',
    speakerNameZh: '杜尔金赤砧',
    speakerTitleZh: '铜砧山国铸印官',
    honorificGreetingZh:
      '【赤砧宗师敬礼】杜尔金一眼认出你甲胄与兵刃上澎湃的《铁脉赤砧符文重铠》母岩火核共鸣，重重以铁拳击胸：“好一身千锤百炼的深脉神甲！山国视你为自家锻宗，《铜砧天外冷铁宗师锻锤》随时听候认领！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '铜砧山城巨炉轰鸣不绝。赤牙兽人近来频频袭扰西山运矿车路——你若愿与山国共立铁契，矮人说一不二，冷铁重锤与免税矿道皆可倾力相授！',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '缔结山国通商盟契',
            skill: '游说',
            dc: 13,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '缔结山国联防军约',
            skill: '威吓',
            dc: 13,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '商议共修地脉冶金学',
            skill: '调查',
            dc: 13,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '凭信物查验锻锤秘库',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '愿深炉之火长燃，告辞', nextNodeId: 'farewell' })
        ])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh:
          '钢印砸上赤铜盟牌！西山冷铁驼道关税削减三成五，《铜砧天外冷铁宗师锻锤》已对小队正式解锁！',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回议事石台', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh:
          '铜砧铁盾卫与重弩手整队出关巡弋西道，赤牙劫掠军团的气焰与荒原暗域腐化度应声回落！',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回议事石台', nextNodeId: 'root' })])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh:
          '矮人地热测绘与母岩铭文学并入共研网络，全队拆解古矮人水压桥与迷宫机关更加得心应手！',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回议事石台', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh:
          '大铸炉王亲批手令，镇国神兵《铜砧天外冷铁宗师锻锤》已陈列于内库供阁下优惠请领！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '多谢锻宗厚礼', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '愿你的脚跟像花岗岩一样稳固！',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  kingdom_greyharbor_south: Object.freeze({
    treeId: 'envoy_kingdom_greyharbor_south',
    category: 'diplomatic_envoy',
    powerId: 'kingdom_greyharbor_south',
    resonantSetId: 'set_greyhaven_stormwake_corsair',
    heirloomRelicId: 'heirloom_greyharbor_astrolabe_sextant',
    npcId: 'npc_envoy_isabella_tidesong',
    speakerNameZh: '伊莎贝拉潮歌',
    speakerTitleZh: '南湾海事总领事',
    honorificGreetingZh:
      '【猎潮提督敬礼】伊莎贝拉认出你披挂的《灰港远洋私掠猎潮套》，脱帽优雅致意：“能驾驭怒涛罗盘与雷鸣双铳的海上豪杰！灰港领航司愿直接为您开启《灰港潮汐青纹银六分仪》秘匣！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '海风裹挟南洋丁香与咸味吹入领事厅。黑帆私掠舰团在外海蠢蠢欲动，自由邦急需可靠的陆海盟伴共定通商、护航与潮汐灵脉大计。',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '缔结海陆免税盟契',
            skill: '游说',
            dc: 13,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '合组沿海护航船队',
            skill: '察觉',
            dc: 13,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '互通灯塔与潮汐海图',
            skill: '奥术',
            dc: 13,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '出示信物请领六分仪',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '愿顺风满帆，告辞', nextNodeId: 'farewell' })
        ])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh: '潮汐银印落下！灰港海陆联运关税立减三成五，《灰港潮汐青纹银六分仪》已向贵队解锁！',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '继续商讨海事盟约', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh: '灰港沿岸巡防队与快船立即升帆出航，黑帆私掠舰团盘踞的恶礁暗域腐化大幅收敛！',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回领事厅', nextNodeId: 'root' })])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh: '海湾洋流、灯塔折光与气象星历尽数汇入共研协定，全队学术与秘仪检定如虎添翼！',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回领事厅', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh: '领航总长奉上青纹银精工《灰港潮汐青纹银六分仪》，浓雾暗礁自此皆成坦途！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '致谢返回', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '潮平海阔，祝君航程顺遂。',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  kingdom_frostspine_north: Object.freeze({
    treeId: 'envoy_kingdom_frostspine_north',
    category: 'diplomatic_envoy',
    powerId: 'kingdom_frostspine_north',
    resonantSetId: 'set_ironthorn_frostgate_legion',
    heirloomRelicId: 'heirloom_frostspine_coldiron_aegis',
    npcId: 'npc_envoy_valen_coldiron',
    speakerNameZh: '瓦伦寒铁',
    speakerTitleZh: '铁棘边疆参军',
    honorificGreetingZh:
      '【霜关破阵军礼】瓦伦参军凝视你披挂的《铁荆霜关破阵军团套》，啪地立正敬礼：“北境熊罴重铠在身，阁下便是铁荆生死弟兄！军械内库《霜脊铁荆镇北冷铁塔盾》随时供阁下调拨！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '军塞暖炉烧着耐燃松炭，墙上北境舆图插满防备霜骸巨魔的红旗。铁荆军政领崇尚实干——无论通商补给、边防合击还是抗寒灵脉共研，皆可立字成约！',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '豁免北境军需驼税',
            skill: '游说',
            dc: 13,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '增派铁荆重骑护雪线',
            skill: '求生',
            dc: 13,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '互通北境破魔铭文',
            skill: '宗教',
            dc: 13,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '凭信物请领冷铁塔盾',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '北风凛冽，先行巡边', nextNodeId: 'farewell' })
        ])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh: '铁荆虎符印就！北上粮秣驼商关税直降三成五，《霜脊铁荆镇北冷铁塔盾》认购令同步签发！',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回军务厅', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh: '白银重骑与巡林弩手开赴霜松雪线，极北霜骸巨魔暗域的寒潮腐化被牢牢压回冰原！',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回军务厅', nextNodeId: 'root' })])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh: '铁荆镇魔档案与破邪冷铁铭文全面共享，全队在宗教、奥术与古墓解谜中获显著助益！',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回军务厅', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh: '军需官抬出重铸冷铁《霜脊铁荆镇北冷铁塔盾》，盾面抗霜铭文熠熠生辉！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '收下虎符凭据', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '铁荆不折，北境长存！',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  neutral_steppe_nomad_khanate: Object.freeze({
    treeId: 'envoy_neutral_steppe_nomad_khanate',
    category: 'diplomatic_envoy',
    powerId: 'neutral_steppe_nomad_khanate',
    resonantSetId: 'set_chile_skywolf_nomad',
    heirloomRelicId: 'heirloom_steppe_golden_camel_bridle',
    npcId: 'npc_envoy_aguda_goldenbell',
    speakerNameZh: '阿古达金铃',
    speakerTitleZh: '敕勒帐邦断事官',
    honorificGreetingZh:
      '【苍狼金帐安达礼】阿古达望见你肩头白狼毛领与《敕勒苍狼游牧猎套》的天风扳指，抚胸朗笑：“长生天作证，披着苍狼猎套的勇士就是金帐亲安达！大汗的《苍风金铃双峰汗王驼辔》理当配你的良驹重驼！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '金铃白毡帐内酥油茶香袅袅。阿古达展开青金石盟卷：与敕勒帐邦结盟，全境双峰重驼商帮皆为你减税开道，草原狼骑亦愿并肩驱逐赤牙绿皮！',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '缔结草原双峰驼商约',
            skill: '游说',
            dc: 12,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '合遣敕勒弓骑巡荒原',
            skill: '驯兽',
            dc: 12,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '研习草原星风秘录',
            skill: '自然',
            dc: 12,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '凭金印请领金铃驼辔',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '愿长风护佑牧群，告辞', nextNodeId: 'farewell' })
        ])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh: '金铃齐响！双峰重驼商帮过境税大减，《苍风金铃双峰汗王驼辔》已向阁下敞开！',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回金帐', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh: '敕勒游骑吹响雕骨哨驰上荒原官道，赤牙兽人劫掠军团腐化领地被步步压缩！',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回金帐', nextNodeId: 'root' })])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh: '八座风动铜转经筒接入大陆灵脉网，全队自然与荒野勘测检定更添天风助力！',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回金帐', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh: '巴图尔汗亲赐青金石《苍风金铃双峰汗王驼辔》，队伍负重与荒原骑战威势暴涨！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '饮尽马奶酒致谢', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '好风常伴马蹄，安达慢走！',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  neutral_druidic_grove_circle: Object.freeze({
    treeId: 'envoy_neutral_druidic_grove_circle',
    category: 'diplomatic_envoy',
    powerId: 'neutral_druidic_grove_circle',
    resonantSetId: 'set_ancient_oak_symbiosis',
    heirloomRelicId: 'heirloom_druidic_skyroot_heartseed',
    npcId: 'npc_envoy_elwyn_greenbough',
    speakerNameZh: '艾尔文青枝',
    speakerTitleZh: '翡翠林盟司祭',
    honorificGreetingZh:
      '【古橡共生眷属礼】艾尔文感知到你身上《古橡翡翠共生灵套》与母树同频的春芽脉动，双手合抱青枝深深俯首：“母树早已记住你的呼吸，林海眷属！镇盟圣物《古橡翡翠浮空母树灵种》愿随你净化四方！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '月华灵泉倒映着高空浮空根脉岛的绿影。翡翠环盟愿与守信者结下林海盟契，以千年橡蜜互通有无、以浮空母树净化火山焦毒。',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '开通古橡蜜露商路',
            skill: '游说',
            dc: 12,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '合遣守林鹿骑护林道',
            skill: '驯兽',
            dc: 12,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '互通林盟草木典籍',
            skill: '自然',
            dc: 12,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '凭信物请领母树灵种',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '愿母树常青，告辞', nextNodeId: 'farewell' })
        ])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh: '琥珀叶印凝成！林间草药商队关税减免三成五，《古橡翡翠浮空母树灵种》正式开放请领！',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回月泉石环', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh: '翠环巨鹿游侠与皇家狮鹫腾空巡境，烬冠火山暗域蔓延向森林的焦土腐化迅速消退！',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回月泉石环', nextNodeId: 'root' })])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh: '浮空母树气根与大陆魔网谐振共鸣，全队自然、医术与秘仪检定门槛显著降低！',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回月泉石环', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh: '树冠石龛缓缓开启，温润生辉的《古橡翡翠浮空母树灵种》落入你掌中！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '感念母树恩泽', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '清风与绿荫常伴君侧。',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  neutral_astral_monastic_order: Object.freeze({
    treeId: 'envoy_neutral_astral_monastic_order',
    category: 'diplomatic_envoy',
    powerId: 'neutral_astral_monastic_order',
    resonantSetId: 'set_cloudpeak_astral_ascetic',
    heirloomRelicId: 'heirloom_astral_orrery_chronometer',
    npcId: 'npc_envoy_mingche_bellkeeper',
    speakerNameZh: '明澈执事',
    speakerTitleZh: '云顶隐修院首座',
    honorificGreetingZh:
      '【星穹护法梵礼】明澈听见你身披《云顶星穹苦修禅衣》（或《白桦银月咏剑游侠套》）发出的清越九环星音，合十深礼：“施主已证天枢清净境！本院秘宝《云顶星穹黄铜浑天怀表》当奉予施主定正魔网！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '云顶黄铜浑天转仪在云海日光下缓缓旋动。明澈执事捧出星墨盟册：凡立盟者，皆可借星轨推演之术勘破古窟迷局，共拒极北霜骸寒潮。',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '共参云顶浑天星卷',
            skill: '奥术',
            dc: 12,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '开通禅茶与星墨商道',
            skill: '游说',
            dc: 13,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '请护法武僧协守北隘',
            skill: '洞悉',
            dc: 13,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '凭信物请领浑天怀表',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '星轨无恙，先行下山', nextNodeId: 'farewell' })
        ])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh: '绝壁悬钟清鸣一响，《学术与灵脉共研协定》落成！全队奥术、调查与宗教检定难度直降！',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回浑天仪台', nextNodeId: 'root' })])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh: '高山茶墨商路关税立减三成五，镇院奇器《云顶星穹黄铜浑天怀表》向阁下敞开！',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回浑天仪台', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh: '云顶护法僧团携镇魂梵铃下山巡弋北道，霜骸雪巨魔暗域腐化气焰显著消退！',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回浑天仪台', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh: '明澈双手奉上滴答流转星辉的《云顶星穹黄铜浑天怀表》，乱流魔网在你面前纤毫毕现！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '合十谢礼', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '愿天枢清光护施主心神不乱。',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  neutral_free_caravan_harbor_league: Object.freeze({
    treeId: 'envoy_neutral_free_caravan_harbor_league',
    category: 'diplomatic_envoy',
    powerId: 'neutral_free_caravan_harbor_league',
    resonantSetId: 'set_caravanserai_wayfarer_escort',
    heirloomRelicId: 'heirloom_greysail_winch_ledger_seal',
    npcId: 'npc_envoy_rosa_ironabacus',
    speakerNameZh: '铁算盘罗莎',
    speakerTitleZh: '自由驿盟总司账',
    honorificGreetingZh:
      '【天下总镖头敬礼】罗莎拨弄算盘的手骤停，看清你一身《自由驿盟万里通镖套》的双驼金徽，满面春风起身迎客：“原来是披挂万里通镖套的当世总镖头！驿盟镇库之宝《灰帆自由港万商金算盘》今日非您莫属！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '天井商栈账房算珠脆响如雨。罗莎推过烫金盟册：“与咱们灰帆自由驿盟签下互惠契，全大陆双峰重驼、驮驴与海港货吊统统给您按最低盟友税率结算！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '缔结诸邦驿道减税约',
            skill: '游说',
            dc: 12,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '加派护镖精骑巡官道',
            skill: '威吓',
            dc: 13,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '互通四方驿报舆图',
            skill: '调查',
            dc: 12,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '凭驿盟金印领金算盘',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '账目清楚，改日再叙', nextNodeId: 'farewell' })
        ])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh: '六国商会联珠火漆盖妥！双峰驼帮与跨城商税直降三成五，《灰帆自由港万商金算盘》已备好！',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回总账房', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh: '驿盟通镖铁骑携求援响箭上路联防，沿线暗域私掠气焰大减，商旅络绎不绝！',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回总账房', nextNodeId: 'root' })])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh: '十八处商栈密报网与账册鉴伪秘术向小队共享，全队调查与历史检定更加敏锐！',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回总账房', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh: '罗莎捧出赤铜镶金《灰帆自由港万商金算盘》，天下行商见此信物无不折价礼让！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '收妥金算盘凭单', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '祝总镖头路路通达，日进斗金！',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  neutral_mistfen_apothecary_coven: Object.freeze({
    treeId: 'envoy_neutral_mistfen_apothecary_coven',
    category: 'diplomatic_envoy',
    powerId: 'neutral_mistfen_apothecary_coven',
    resonantSetId: 'set_mistfen_venom_apothecary',
    heirloomRelicId: 'heirloom_mistfen_steam_alembic_censer',
    npcId: 'npc_envoy_liu_qingwu_alembic',
    speakerNameZh: '柳青芜',
    speakerTitleZh: '草泽药社司药',
    honorificGreetingZh:
      '【丹鼎毒师同道礼】柳青芜嗅到你《草泽百草炼金毒师套》铜炉散发的精纯百草樟脑香，眸光大亮：“行家一出手便知火候！既有本寨高阶毒师套共鸣，《迷雾百草蒸汽辟瘴铜鼎》便交由阁下济世诛邪！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '三层蒸汽炼金冷凝塔白雾升腾，压住了南面吹来的沉钟尸臭。柳青芜擦拭着紫铜曲颈瓶：“无论是灵药通商、联防驱瘴还是医理毒学共研，泽寨皆愿与明理之人立约。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '互通草泽分馏药典',
            skill: '医术',
            dc: 12,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '缔结草药硫晶商约',
            skill: '游说',
            dc: 13,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '派随军药师协防河湾',
            skill: '自然',
            dc: 13,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '凭信物请领辟瘴铜鼎',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '炉火正旺，先行告退', nextNodeId: 'farewell' })
        ])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh: '草泽三阶百草丹方已录入互通药典，全队辨识草木、调理伤病与勘验古阵皆得药师指点！',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回药庐', nextNodeId: 'root' })])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh: '百草蜡印封妥！药材商帮关税减免三成五，《迷雾百草蒸汽辟瘴铜鼎》正式开放认购！',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回药庐', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh: '泽寨辟瘴巡卫沿芦苇河道铺开净化香阵，沉钟亡灵天灾的尸瘴腐化度大幅跌落！',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回药庐', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh: '柳青芜揭开恒温铜匣，奉上白雾缭绕的《迷雾百草蒸汽辟瘴铜鼎》！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '多谢大药师', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '百毒不侵，一路保重。',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  neutral_clockwork_relic_expedition: Object.freeze({
    treeId: 'envoy_neutral_clockwork_relic_expedition',
    category: 'diplomatic_envoy',
    powerId: 'neutral_clockwork_relic_expedition',
    resonantSetId: 'set_mithril_clockwork_artificer',
    heirloomRelicId: 'heirloom_clockwork_mithril_mainspring',
    npcId: 'npc_envoy_vivian_mainspring',
    speakerNameZh: '测绘师薇薇安',
    speakerTitleZh: '发条学会盟契官',
    honorificGreetingZh:
      '【机巧宗师礼赞】薇薇安听见你《青纹银发条机巧师套》差分枢戒与棘轮护甲严丝合缝的擒纵滴答声，惊喜抚掌：“天哪，这套机巧师神装竟在您身上完全共鸣！镇团核心《青纹银发条泰坦恒动主簧》理当交由您掌管！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '巨型木骨蒸汽绞盘在采石深坑旁喷吐白汽。薇薇安扶正单边测距镜：“与勘探团缔结盟约，前纪元十类迷宫古机关图谱与免税青纹银器材尽归盟友共享！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'propose_research_accord',
            labelZh: '互通前纪元机关图谱',
            skill: '调查',
            dc: 12,
            treatyToSign: 'arcane_leyline_research_accord',
            nextNodeId: 'node_research_signed'
          }),
          Object.freeze({
            id: 'propose_trade_pact',
            labelZh: '缔结青纹银减税盟契',
            skill: '游说',
            dc: 13,
            treatyToSign: 'trade_reciprocity_pact',
            nextNodeId: 'node_trade_signed'
          }),
          Object.freeze({
            id: 'propose_defense_pact',
            labelZh: '派发条重弩队护矿道',
            skill: '巧手',
            dc: 13,
            treatyToSign: 'border_joint_defense_pact',
            nextNodeId: 'node_defense_signed'
          }),
          Object.freeze({
            id: 'claim_faction_set_honor',
            labelZh: '凭信物请领恒动主簧',
            requiresHonorificOrTradePact: true,
            nextNodeId: 'node_heirloom_vault'
          }),
          Object.freeze({ id: 'leave', labelZh: '齿轮常转，稍后再会', nextNodeId: 'farewell' })
        ])
      }),
      node_research_signed: Object.freeze({
        id: 'node_research_signed',
        textZh: '双锤齿轮铜印盖下！前纪元机关拓扑库全面接入，全队调查、奥术与迷宫拆解检定门槛大降！',
        actionTag: 'SIGN_TREATY_LEYLINE_RESEARCH',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回测绘帐幕', nextNodeId: 'root' })])
      }),
      node_trade_signed: Object.freeze({
        id: 'node_trade_signed',
        textZh: '勘探器材与青纹银货运关税立减三成五，《青纹银发条泰坦恒动主簧》已向阁下解锁！',
        actionTag: 'SIGN_TREATY_TRADE_RECIPROCITY',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回测绘帐幕', nextNodeId: 'root' })])
      }),
      node_defense_signed: Object.freeze({
        id: 'node_defense_signed',
        textZh: '发条重弩护卫队进驻北山矿道，烬冠炼狱魔像的外扩腐化被强力遏制！',
        actionTag: 'SIGN_TREATY_BORDER_DEFENSE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回测绘帐幕', nextNodeId: 'root' })])
      }),
      node_heirloom_vault: Object.freeze({
        id: 'node_heirloom_vault',
        textZh: '科尔宾与薇薇安打开防震水晶盒，奉上千年不停的《青纹银发条泰坦恒动主簧》！',
        actionTag: 'UNLOCK_FACTION_HEIRLOOM_VAULT',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '珍重收妥', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '愿每一次齿轮咬合都为您揭示真知！',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  })
});

/* ============================================================================
 * 6. Four Core Companions Multi-Stage Destiny Choice Dialogue Trees
 *    (Kallen Oathbreaker, Thorin Copperbeard, Serina Starash, Lyra Cindercandle)
 * ========================================================================== */

export const COMPANION_DESTINY_DIALOGUE_TREES = Object.freeze({
  kallen_oathbreaker: Object.freeze({
    treeId: 'companion_dialogue_kallen_oathbreaker',
    category: 'companion_destiny',
    companionId: 'kallen_oathbreaker',
    personalQuestChainId: 'chain_companion_kallen_ashbanner_oath',
    resonantSetId: 'set_ironthorn_frostgate_legion',
    speakerNameZh: '凯伦断誓',
    speakerTitleZh: '前王室灰旗营百夫长',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '凯伦坐在营火边用油石慢磨重剑中段那道刺眼的崩口，火光映着他领口割断的灰旗残线：“暮望封井那夜的惨叫声我听了五年。如今伪令监军克劳斯与赤牙督军的勾结已浮出水面——你说，这把断誓之剑最终该指向何方？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_duskwatch_past',
            labelZh: '追问暮望矿坑割旗实情',
            skill: '洞悉',
            dc: 11,
            nextNodeId: 'node_duskwatch_memory'
          }),
          Object.freeze({
            id: 'counsel_public_vindication',
            labelZh: '劝他凭铁证公审昭雪',
            skill: '游说',
            dc: 13,
            companionOutcomeBranch: 'ashbanner_public_vindication',
            nextNodeId: 'node_destiny_vindication'
          }),
          Object.freeze({
            id: 'counsel_nomad_shield',
            labelZh: '劝他放下虚名护边民',
            skill: '求生',
            dc: 12,
            companionOutcomeBranch: 'ashbanner_frontier_shield',
            nextNodeId: 'node_destiny_shield'
          }),
          Object.freeze({
            id: 'counsel_blood_judgment',
            labelZh: '支持他亲斩贪官敌酋',
            skill: '威吓',
            dc: 12,
            companionOutcomeBranch: 'ashbanner_blood_judgment',
            nextNodeId: 'node_destiny_blood'
          }),
          Object.freeze({ id: 'leave', labelZh: '夜深露重，先歇息养神', nextNodeId: 'farewell' })
        ])
      }),
      node_duskwatch_memory: Object.freeze({
        id: 'node_duskwatch_memory',
        textZh:
          '“井下三百石匠只是撞见了枢密院偷运水银铅箱，监军便传令封井放箭。我一剑劈断了传令旗杆放走半数妇孺，自己成了通缉榜上的断誓叛将……但我从未后悔那一剑。”',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '拍拍他的铁肩，共议前路', nextNodeId: 'root' })])
      }),
      node_destiny_vindication: Object.freeze({
        id: 'node_destiny_vindication',
        textZh:
          '凯伦摩挲着崩口剑脊，重重点头：“你说得对，死去的弟兄需要堂堂正正的清白，新兵更需要有人教会他们何为真正的军魂。待此役终了，我愿执掌霜脊联防教鞭！”',
        actionTag: 'SET_COMPANION_DESTINY_KALLEN_VINDICATION',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '与凯伦碰杯定誓', nextNodeId: 'farewell' })])
      }),
      node_destiny_shield: Object.freeze({
        id: 'node_destiny_shield',
        textZh:
          '凯伦眼底冷霜化开一丝暖意：“不伺候任何王座，只护送拉麦子与驼盐的苦哈哈平安回家……这差事合我脾气！”',
        actionTag: 'SET_COMPANION_DESTINY_KALLEN_SHIELD',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '与凯伦击掌为盟', nextNodeId: 'farewell' })])
      }),
      node_destiny_blood: Object.freeze({
        id: 'node_destiny_blood',
        textZh:
          '重剑归鞘发出凛冽寒鸣，凯伦眸如冷电：“贪官与绿皮督军听不懂法典，只认得剑锋。我会替所有发不出声的冤魂讨清血债！”',
        actionTag: 'SET_COMPANION_DESTINY_KALLEN_BLOOD',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '并肩磨剑备战', nextNodeId: 'farewell' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '“有我在前排顶着，后背尽管放心交给我。”',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  thorin_copperbeard: Object.freeze({
    treeId: 'companion_dialogue_thorin_copperbeard',
    category: 'companion_destiny',
    companionId: 'thorin_copperbeard',
    personalQuestChainId: 'chain_companion_thorin_clockwork_titan_vein',
    resonantSetId: 'set_mithril_clockwork_artificer',
    speakerNameZh: '索林铜须',
    speakerTitleZh: '铜须氏族盾矮人游侠',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '索林把祖父遗留的半卷焦边青纹银勘脉图摊在啤酒桶上，铜环胡辫一翘：“三十年了！长老会那帮老顽固一直骂我祖父贪功挖塌了西坑，如今青纹银发条考古团的巨型绞盘吊架就在坑口——老伙计，帮我拿个主意！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_grandfather_map',
            labelZh: '细看勘脉图背面的暗记',
            skill: '调查',
            dc: 12,
            nextNodeId: 'node_map_secret'
          }),
          Object.freeze({
            id: 'counsel_joint_charter',
            labelZh: '主张合营矿脉振家声',
            skill: '游说',
            dc: 13,
            companionOutcomeBranch: 'clockwork_joint_charter',
            nextNodeId: 'node_destiny_charter'
          }),
          Object.freeze({
            id: 'counsel_awaken_titan',
            labelZh: '装回主簧永镇西山脉',
            skill: '奥术',
            dc: 13,
            companionOutcomeBranch: 'clockwork_titan_guardian',
            nextNodeId: 'node_destiny_titan'
          }),
          Object.freeze({
            id: 'counsel_crush_redfang',
            labelZh: '先炸火药车斩杀敌酋',
            skill: '运动',
            dc: 12,
            companionOutcomeBranch: 'clockwork_ironjaw_vengeance',
            nextNodeId: 'node_destiny_vengeance'
          }),
          Object.freeze({ id: 'leave', labelZh: '满上一杯麦酒，容后细议', nextNodeId: 'farewell' })
        ])
      }),
      node_map_secret: Object.freeze({
        id: 'node_map_secret',
        textZh:
          '“好眼力！祖父当年根本不是挖塌了矿，他是为了不让深渊炼狱魔像爬上地表，亲手卸了蒸汽总阀把魔像连同自己锁在了巨神坑底！”',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '誓为老矿师讨回荣耀', nextNodeId: 'root' })])
      }),
      node_destiny_charter: Object.freeze({
        id: 'node_destiny_charter',
        textZh:
          '索林一拳砸响木桶：“痛快！矿归山国、机巧归学会，让铜须家的旗号重新挂回铜砧第一议席！”',
        actionTag: 'SET_COMPANION_DESTINY_THORIN_CHARTER',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '干杯定计', nextNodeId: 'farewell' })])
      }),
      node_destiny_titan: Object.freeze({
        id: 'node_destiny_titan',
        textZh:
          '索林两眼放光：“唤醒两丈高的青纹银发条巨像替咱们看守山口？哈哈，看哪个深渊杂碎还敢往西山钻！”',
        actionTag: 'SET_COMPANION_DESTINY_THORIN_TITAN',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '备齐齿轮工具箱出发', nextNodeId: 'farewell' })])
      }),
      node_destiny_vengeance: Object.freeze({
        id: 'node_destiny_vengeance',
        textZh:
          '索林拍响重弩弦槽：“正合老子心意！先叫赤牙火药工兵尝尝自家炸药桶的滋味！”',
        actionTag: 'SET_COMPANION_DESTINY_THORIN_VENGEANCE',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '擦亮破甲箭簇', nextNodeId: 'farewell' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '“记住峡谷铁律：永远站得比敌人高两米！”',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  serina_starash: Object.freeze({
    treeId: 'companion_dialogue_serina_starash',
    category: 'companion_destiny',
    companionId: 'serina_starash',
    personalQuestChainId: 'chain_companion_serina_floating_astrolabe',
    resonantSetId: 'set_silvermoon_bladesinger',
    speakerNameZh: '瑟琳娜星灰',
    speakerTitleZh: '白桦学宫奥术师',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '瑟琳娜指尖托着一缕旋转的星界微光，仰望北岭云海之上隐现的古老浮空星环残岛：“云顶隐修院的黄铜浑天转仪一旦与浮空星核重联，足以改写整片长湾海岸的魔网走向。依你之见，这桩前纪元遗产当归于何处？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_skyring_origin',
            labelZh: '探讨浮空岛魔网渊源',
            skill: '奥术',
            dc: 12,
            nextNodeId: 'node_skyring_lore'
          }),
          Object.freeze({
            id: 'counsel_leyline_harmony',
            labelZh: '将星核并入浑天转仪',
            skill: '奥术',
            dc: 13,
            companionOutcomeBranch: 'skyring_leyline_harmonized',
            nextNodeId: 'node_destiny_harmony'
          }),
          Object.freeze({
            id: 'counsel_open_codex',
            labelZh: '公开古铭化北境天眼',
            skill: '游说',
            dc: 13,
            companionOutcomeBranch: 'skyring_arcane_codex_published',
            nextNodeId: 'node_destiny_codex'
          }),
          Object.freeze({
            id: 'counsel_supreme_tower',
            labelZh: '引天火荡寇独掌秘钥',
            skill: '洞悉',
            dc: 13,
            companionOutcomeBranch: 'skyring_runewitch_annihilator',
            nextNodeId: 'node_destiny_annihilator'
          }),
          Object.freeze({ id: 'leave', labelZh: '待星轨归位再行定夺', nextNodeId: 'farewell' })
        ])
      }),
      node_skyring_lore: Object.freeze({
        id: 'node_skyring_lore',
        textZh:
          '“千年前浮空城坠落时，唯有这座观测外环借云顶地磁幸存。裂冠主祭妄图抽干它的以太撑开深渊门，而霜骸女巫则想将它冻坠砸毁北塞——两边都是暴殄天物的蠢货。”',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '继续推演星核归宿', nextNodeId: 'root' })])
      }),
      node_destiny_harmony: Object.freeze({
        id: 'node_destiny_harmony',
        textZh:
          '瑟琳娜唇角微扬：“与玄穹院主共织清澈魔网，总好过回白桦城听老学究吵架。这桩共研大业，我接下了。”',
        actionTag: 'SET_COMPANION_DESTINY_SERINA_HARMONY',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '共勉前行', nextNodeId: 'farewell' })])
      }),
      node_destiny_codex: Object.freeze({
        id: 'node_destiny_codex',
        textZh:
          '瑟琳娜颔首赞许：“把知识锁进黑窖只会滋生安瑟伦那样的伪君子。就让浮空星镜照亮每一寸北境雪线吧！”',
        actionTag: 'SET_COMPANION_DESTINY_SERINA_CODEX',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '记下星轨抄本规划', nextNodeId: 'farewell' })])
      }),
      node_destiny_annihilator: Object.freeze({
        id: 'node_destiny_annihilator',
        textZh:
          '银发在奥术微风中扬起，瑟琳娜眼神凛然：“凡俗王庭确实不配染指高空禁咒。便由我坐镇星环之巅，替这片边疆看紧天门！”',
        actionTag: 'SET_COMPANION_DESTINY_SERINA_ANNIHILATOR',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '校准法杖共赴云顶', nextNodeId: 'farewell' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '“法术位已备妥，随时可以启程。”',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  lyra_cindercandle: Object.freeze({
    treeId: 'companion_dialogue_lyra_cindercandle',
    category: 'companion_destiny',
    companionId: 'lyra_cindercandle',
    personalQuestChainId: 'chain_companion_lyra_mistfen_bell_requiem',
    resonantSetId: 'set_cindercrown_abyss_inquisitor',
    speakerNameZh: '莱拉烬烛',
    speakerTitleZh: '执无舌铜铃的守夜牧者',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '莱拉掌心轻托那枚没有铃舌的旧铜铃，望着南面黑沼方向轻叹：“当年导师为揭穿银汞毒砂被沉入古河湾前，亲手拔去铃舌嘱我莫做盲从鸣钟人。如今迷雾泽寨的蒸汽炼金冷凝塔已近在眼前，我们该如何安顿这片苦难水泽？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_tongueless_bell',
            labelZh: '端详铜铃内壁旧守夜铭',
            skill: '宗教',
            dc: 11,
            nextNodeId: 'node_bell_origin'
          }),
          Object.freeze({
            id: 'counsel_mistfen_hospice',
            labelZh: '促成两派和解建医馆',
            skill: '医术',
            dc: 12,
            companionOutcomeBranch: 'mistfen_sanctuary_abbess',
            nextNodeId: 'node_destiny_hospice'
          }),
          Object.freeze({
            id: 'counsel_silent_requiem',
            labelZh: '以心音超度河湾亡魂',
            skill: '宗教',
            dc: 13,
            companionOutcomeBranch: 'mistfen_silent_bell_requiem',
            nextNodeId: 'node_destiny_requiem'
          }),
          Object.freeze({
            id: 'counsel_radiant_purge',
            labelZh: '引圣火焚毁巫妖命匣',
            skill: '洞悉',
            dc: 12,
            companionOutcomeBranch: 'mistfen_radiant_purge',
            nextNodeId: 'node_destiny_purge'
          }),
          Object.freeze({ id: 'leave', labelZh: '愿微光常明，稍后再叙', nextNodeId: 'farewell' })
        ])
      }),
      node_bell_origin: Object.freeze({
        id: 'node_bell_origin',
        textZh:
          '“内壁刻着：钟有声易为权贵所夺，心无声方听苍生悲苦。唯有真正守住誓言之人叩击铃身，同袍英灵方能听见归乡之音。”',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '铭记守夜本义，续议去向', nextNodeId: 'root' })])
      }),
      node_destiny_hospice: Object.freeze({
        id: 'node_destiny_hospice',
        textZh:
          '莱拉眼中泛起温润光彩：“药师治身，守夜抚心。若能在冷凝塔畔建起不拒贫苦的百草余烬医馆，导师泉下有知定会欣慰微笑。”',
        actionTag: 'SET_COMPANION_DESTINY_LYRA_HOSPICE',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '备齐苦艾药囊同行', nextNodeId: 'farewell' })])
      }),
      node_destiny_requiem: Object.freeze({
        id: 'node_destiny_requiem',
        textZh:
          '莱拉将无舌铜铃贴于心口：“那些披着死骑重甲的亡魂本也是守边将士。愿我这无声一叩，能解开捆绑他们百年的怨锁。”',
        actionTag: 'SET_COMPANION_DESTINY_LYRA_REQUIEM',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '护送她前往古河湾', nextNodeId: 'farewell' })])
      }),
      node_destiny_purge: Object.freeze({
        id: 'node_destiny_purge',
        textZh:
          '圣徽燃起凛然白金净焰，莱拉神色坚定：“对玩弄逝者骸骨的丧钟尸巫，唯有彻底焚尽命匣方是慈悲！”',
        actionTag: 'SET_COMPANION_DESTINY_LYRA_PURGE',
        choices: Object.freeze([Object.freeze({ id: 'done', labelZh: '整备圣水与钉头锤', nextNodeId: 'farewell' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '“只要你尚在视线之内，我的治愈祷言便不会迟到。”',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  })
});

/* ============================================================================
 * 7. Royal Highway Patrol Commander & Semi-Open Workshop Master Artisans
 *    (Battlefield Commendations, 3-Tier Bedrock Bladesmith, Centennial Kiln Baker, Tavern Bard)
 * ========================================================================== */

export const PATROL_AND_ARTISAN_DIALOGUE_TREES = Object.freeze({
  royal_highway_patrol_commander: Object.freeze({
    treeId: 'npc_royal_highway_patrol_commander',
    category: 'road_patrol_commander',
    powerId: 'kingdom_crowncrag_east',
    resonantSetId: 'set_morningstar_royal_paladin',
    speakerNameZh: '雷诺金狮鹫',
    speakerTitleZh: '御道巡骑统领',
    honorificGreetingZh:
      '【皇家联防统帅礼】雷诺统领勒住披甲战马，向你身上的皇家禁卫（或铁荆/通镖）传奇套装行举剑军礼：“联防盟友当面！沿线所有巡逻骑队随时听候阁下调遣协同夹击！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '披挂晨曦金蓝马衣的巡逻骑队在条石御道旁列阵歇马。雷诺统领摘下铁面罩向你抱拳：“多亏诸位屡次在官道拔除赤牙狼骑与失控魔像！本统领奉命巡查四级商路与边防联防态势，阁下有何军情赐教？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'claim_field_commendation',
            labelZh: '呈报剿匪战绩领军需',
            skill: '游说',
            dc: 11,
            nextNodeId: 'node_field_commendation'
          }),
          Object.freeze({
            id: 'inspect_joint_defense_routes',
            labelZh: '核对边防巡骑与敌情',
            skill: '洞悉',
            dc: 12,
            nextNodeId: 'node_patrol_briefing'
          }),
          Object.freeze({
            id: 'share_mount_tactics',
            labelZh: '切磋战马与驼队战法',
            skill: '驯兽',
            dc: 11,
            nextNodeId: 'node_mount_tactics'
          }),
          Object.freeze({ id: 'leave', labelZh: '祝统领巡境顺遂，告辞', nextNodeId: 'farewell' })
        ])
      }),
      node_field_commendation: Object.freeze({
        id: 'node_field_commendation',
        textZh:
          '雷诺核验战功火漆后朗声赞叹：“干净利落！这是王室军需署特批的战地嘉奖赏金与精制行军干粮，凡见此金狮鹫通行徽，四境关卡一律免检放行！”',
        actionTag: 'GRANT_PATROL_FIELD_COMMENDATION',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '收下嘉奖，继续询问军情', nextNodeId: 'root' })])
      }),
      node_patrol_briefing: Object.freeze({
        id: 'node_patrol_briefing',
        textZh:
          '“每多签下一份《边防联防军约》，官道便增派一支六骑精锐联防队，毗邻暗域的腐化指数直降十八点！尤其东北火山口与西南黑沼交界处，联防烽火已救下不下二十支双峰驼商帮。”',
        actionTag: 'QUERY_FIFTEEN_POWER_DEFENSE_STATUS',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '了然于胸，返回', nextNodeId: 'root' })])
      }),
      node_mount_tactics: Object.freeze({
        id: 'node_mount_tactics',
        textZh:
          '“战马首轮直线冲锋可撞碎散兵架势；随行灰耳驮驴与百零五公斤级双峰重驼则能在战前提供弹药药剂整备；若得皇家狮鹫凌空俯冲，更是高台重弩手的克星！”',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '多谢统领指点骑术', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '“号角若响，王道巡骑必在三十息内驰援！”',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  master_bedrock_bladesmith: Object.freeze({
    treeId: 'npc_master_bedrock_bladesmith',
    category: 'semi_open_workshop_artisan',
    powerId: 'kingdom_copperanvil_west',
    resonantSetId: 'set_ironvein_redanvil_plate',
    speakerNameZh: '巴尔德赤砧',
    speakerTitleZh: '母岩锻坊大匠',
    honorificGreetingZh:
      '【母岩锻宗共鸣礼】巴尔德听见你兵刃上三阶母岩觉醒的低沉龙吟与赤砧重铠火光，激动得放下铁钳：“三阶母岩真名觉醒！3+1 圆满激活四件套神威——你这身家伙简直是老夫毕生梦寐以求的杰作！”',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '半开放石砌锻坊内赤红炉火映亮旋转展示铁砧，水轮风箱呼呼鼓荡。巴尔德抹去额头汗水：“十二系百兵皆有自家脾气！想要一阶母岩刻铭、二阶星晶深脉淬火，还是拿暗域首领徽核冲刺三阶母岩觉醒凑成传奇四件套共鸣？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'inspect_bedrock_tiers',
            labelZh: '请教百兵母岩淬炼法',
            skill: '调查',
            dc: 11,
            nextNodeId: 'node_bedrock_lore'
          }),
          Object.freeze({
            id: 'request_weapon_quenching',
            labelZh: '将主手兵刃刻铭淬火',
            actionTag: 'OPEN_BEDROCK_SMITHING_TURNTABLE',
            nextNodeId: 'node_open_forge'
          }),
          Object.freeze({
            id: 'craft_mount_barding',
            labelZh: '定制战马甲具与蹄铁',
            skill: '运动',
            dc: 11,
            nextNodeId: 'node_mount_barding'
          }),
          Object.freeze({ id: 'leave', labelZh: '不耽误大匠挥锤，告辞', nextNodeId: 'farewell' })
        ])
      }),
      node_bedrock_lore: Object.freeze({
        id: 'node_bedrock_lore',
        textZh:
          '“听好了！长剑配晨辉圣誓、巨剑野太刀配铁荆裂冰、反曲长弓配敕勒天风、重弩配青纹银磁轨、法杖配古橡银月！一阶刻铭加攻削韧；二阶淬火唤醒 1d6 元素附伤；一旦淬至三阶母岩觉醒，单把神兵就能顶替任意一件阵营套装，让你只穿三件防具饰品便圆满触发四件套史诗法则！”',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '醍醐灌顶，再看锻台', nextNodeId: 'root' })])
      }),
      node_open_forge: Object.freeze({
        id: 'node_open_forge',
        textZh:
          '巴尔德拉动风箱铁链，炉膛腾起金白地脉烈焰：“把兵刃和青纹银星晶放上来吧，老夫亲自替你掌头锤！”',
        actionTag: 'OPEN_BEDROCK_SMITHING_TURNTABLE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '完成淬火检视，返回交谈', nextNodeId: 'root' })])
      }),
      node_mount_barding: Object.freeze({
        id: 'node_mount_barding',
        textZh:
          '“好骑手从不亏待坐骑！嵌上轻量化冷铁护胸板与锰钢防滑蹄掌，管叫你的战马和双峰重驼在火山碎石坡也稳如泰山！”',
        actionTag: 'OPEN_MOUNT_BARDING_WORKSHOP',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回锻坊前廊', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '“好铁配好汉，砍翻深渊杂碎别忘了回来喝庆功酒！”',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  centennial_kiln_master_baker: Object.freeze({
    treeId: 'npc_centennial_kiln_master_baker',
    category: 'semi_open_workshop_artisan',
    powerId: 'neutral_free_caravan_harbor_league',
    resonantSetId: 'set_caravanserai_wayfarer_escort',
    speakerNameZh: '玛格丽特麦香',
    speakerTitleZh: '果木砖窑主厨',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '半开放红砖拱顶窑炉飘出诱人的苹果木烟熏麦香，长木铲刚铲出一排金黄酥脆的圆顶黑麦面包。玛格丽特系着白亚麻围裙笑道：“空着肚子可没法在断崖上推撞巨魔！来尝尝刚出窑的敕勒驼奶酪酥和金穗麦芽肉派？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'order_expedition_feast',
            labelZh: '订购窑烤黑麦肉派餐',
            actionTag: 'APPLY_KILN_BAKERY_MEAL_BUFF',
            nextNodeId: 'node_feast_served'
          }),
          Object.freeze({
            id: 'exchange_cooking_secrets',
            labelZh: '讨教松露清汤野炊方',
            skill: '求生',
            dc: 11,
            nextNodeId: 'node_recipe_shared'
          }),
          Object.freeze({
            id: 'ask_grain_trade_news',
            labelZh: '打听磨坊收成与粮价',
            skill: '洞悉',
            dc: 10,
            nextNodeId: 'node_grain_rumor'
          }),
          Object.freeze({ id: 'leave', labelZh: '麦香扑鼻，打包干粮启程', nextNodeId: 'farewell' })
        ])
      }),
      node_feast_served: Object.freeze({
        id: 'node_feast_served',
        textZh:
          '滚烫酥皮切开肉汁四溢，配上一碗撒满黑胡椒的驼奶浓汤，全队四肢百骸暖意融融，生命上限与体质豁免斗志昂扬！',
        actionTag: 'APPLY_KILN_BAKERY_MEAL_BUFF',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '擦净嘴角继续闲聊', nextNodeId: 'root' })])
      }),
      node_recipe_shared: Object.freeze({
        id: 'node_recipe_shared',
        textZh:
          '玛格丽特欣喜地塞给你一小罐百年老酵头：“行家呀！野外支起铸铁三脚吊锅时先拿牦牛酥油煸香紫纹黑松露，保准全队短休回血翻倍！”',
        actionTag: 'UNLOCK_MASTER_CAMP_RECIPE',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '收好老酵头秘方', nextNodeId: 'root' })])
      }),
      node_grain_rumor: Object.freeze({
        id: 'node_grain_rumor',
        textZh:
          '“打从《通商互惠盟契》减了驼税，西域岩盐与南洋香料便宜了三成多，连带着咱们窑坊的香料硬饼干成了各路护镖队抢手的硬通货！”',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '返回窑炉柜台', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '“袋里常备两块窑烤硬麦饼，走到雪山顶也不怕饿肚子！”',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  }),

  tavern_wandering_chronicler_bard: Object.freeze({
    treeId: 'npc_tavern_wandering_chronicler_bard',
    category: 'semi_open_workshop_artisan',
    powerId: 'neutral_astral_monastic_order',
    resonantSetId: 'set_silvermoon_bladesinger',
    speakerNameZh: '斐迪南银弦',
    speakerTitleZh: '橡木酒馆诗人',
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '炉火噼啪的酒馆木台旁，斐迪南拨动鲁特琴青纹银琴弦，向满堂脚夫与佣兵眨了眨眼：“诸位请听——这位刚踏进门槛的英雄，身上既有深渊硝烟味，又有十邦盟书的火漆香！来，点一曲助兴，还是想听老夫压箱底的古迷宫机关口诀？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'duet_inspiring_ballad',
            labelZh: '登台合奏《十邦驼铃》',
            skill: '表演',
            dc: 12,
            nextNodeId: 'node_ballad_triumph'
          }),
          Object.freeze({
            id: 'ask_labyrinth_mechanisms_lore',
            labelZh: '请他传唱古机关歌诀',
            skill: '历史',
            dc: 11,
            nextNodeId: 'node_labyrinth_song'
          }),
          Object.freeze({
            id: 'ask_legendary_sets_ballad',
            labelZh: '打听十二套名甲的下落',
            skill: '游说',
            dc: 11,
            nextNodeId: 'node_sets_ballad'
          }),
          Object.freeze({ id: 'leave', labelZh: '投下一枚银币，回座饮酒', nextNodeId: 'farewell' })
        ])
      }),
      node_ballad_triumph: Object.freeze({
        id: 'node_ballad_triumph',
        textZh:
          '琴音激昂如铁骑踏冰，满堂酒客拍案齐唱，纷纷将银币抛入琴匣！全队沐浴在英雄史诗的昂扬士气中，获得诗人激励骰加持！',
        actionTag: 'GRANT_BARDIC_TAVERN_INSPIRATION',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '向酒客致意，续听秘闻', nextNodeId: 'root' })])
      }),
      node_labyrinth_song: Object.freeze({
        id: 'node_labyrinth_song',
        textZh:
          '斐迪南压低琴音吟道：“铜镜折星光，双盘配重梁；四火顺风燃，水桥齿轮扬；钟摆贴侧过，浮雕莫踏行；虚砖敲空响，死柱先碎芒；熔阀逆三圈，裂墙雷火轰——记牢这十句，深井十层古窟任你闯！”',
        actionTag: 'REVEAL_TEN_LABYRINTH_MECHANISM_HINTS',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '好一首破阵真言！返回', nextNodeId: 'root' })])
      }),
      node_sets_ballad: Object.freeze({
        id: 'node_sets_ballad',
        textZh:
          '“四国铸四铠，六盟藏六珍，银月留剑咏，裂渊封猎魔！集齐两件初显威，四件圆满改天命——倘若差一件也无妨，找巴尔德大师把兵刃淬上三阶母岩觉醒，一刃可抵半壁神装！”',
        choices: Object.freeze([Object.freeze({ id: 'back', labelZh: '记下神装线索', nextNodeId: 'root' })])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        textZh: '“待诸位讨平裂冠归来，老夫定为你们写一部传唱三百年的大赋！”',
        isTerminal: true,
        choices: Object.freeze([])
      })
    })
  })
});

/* ============================================================================
 * 8. V17 World Encyclopedia: Hydrology Wonders, 10 Labyrinth Ancient Mechanisms,
 *    and 12 Faction Legendary Equipment Sets Lore Codices
 * ========================================================================== */

export const V17_HYDROLOGY_WONDERS_ENCYCLOPEDIA = Object.freeze({
  wonder_stonemill_twin_bridge_cataract: Object.freeze({
    id: 'wonder_stonemill_twin_bridge_cataract',
    nameZh: '碎石飞瀑双桥水轮峡',
    biome: 'river_gorge',
    elevationDropM: 28.5,
    hydrologyNoteZh: '北山融雪溪流在此跌落二十八米花岗断崖，冲动巨型橡木水轮驱动冷铁风箱，上下双层青石拱桥横跨飞沫彩虹，乃四国商路交汇原点。',
    tacticalTerrainEffectZh: '桥面天然形成九米高低差优势，水雾区可中和火焰地表并增强闪电传导。'
  }),
  wonder_cinder_caldera_magma_river: Object.freeze({
    id: 'wonder_cinder_caldera_magma_river',
    nameZh: '焦曜熔岩硫火河',
    biome: 'active_volcano',
    elevationDropM: 58.6,
    hydrologyNoteZh: '海拔五十八米以上的活火山口内蓄满赤金岩浆湖，三条熔岩支流切穿玄武岩坡，沿岸分布火蜥气孔巢与明黄硫磺晶簇。',
    tacticalTerrainEffectZh: '灼热岩浆边缘可借推撞重创无火抗目标，冰霜法术冲击气孔可激起致盲蒸汽云。'
  }),
  wonder_fault_plateau_sky_waterfall: Object.freeze({
    id: 'wonder_fault_plateau_sky_waterfall',
    nameZh: '断层天池悬瀑',
    biome: 'high_plateau',
    elevationDropM: 46.0,
    hydrologyNoteZh: '高山冰川融水汇聚于断层台地边缘化作百尺银练直坠草原饮马河，崖底水潭清冽甘甜，常有高原雪牦牛与敕勒双峰驼群驻足饮水。',
    tacticalTerrainEffectZh: '断层崖顶视野开阔，远程弓弩享高台射程与命中加值。'
  }),
  wonder_mirror_lake_black_swan_springs: Object.freeze({
    id: 'wonder_mirror_lake_black_swan_springs',
    nameZh: '镜湖黑天鹅恒温灵泉湾',
    biome: 'inland_lake',
    elevationDropM: 4.2,
    hydrologyNoteZh: '内陆大湖西湾受地底微温灵脉滋养，严冬亦不结冰，水面澄澈如镜倒映雪峰，栖息着成群警觉的黑天鹅与水獭。',
    tacticalTerrainEffectZh: '浅滩涉水区免疫火焰灼烧，施展闪电或冰霜法术将触发大面积导电冻结连锁。'
  }),
  wonder_mistfen_thermal_reed_labyrinth: Object.freeze({
    id: 'wonder_mistfen_thermal_reed_labyrinth',
    nameZh: '草泽暖泉芦苇荡',
    biome: 'marsh_wetland',
    elevationDropM: 2.4,
    hydrologyNoteZh: '数十眼弱碱性暖泉与纵横河汊交织成天然芦苇迷宫，草泽药师在此架设紫铜蒸汽蒸馏塔，阻隔南面沉钟腐沼毒水北侵。',
    tacticalTerrainEffectZh: '浓雾提供天然远程遮蔽，投掷幽光驱雾瓶或烈风法术可瞬间廓清射界。'
  }),
  wonder_greyhaven_tidal_sea_arches: Object.freeze({
    id: 'wonder_greyhaven_tidal_sea_arches',
    nameZh: '灰港潮汐双石拱',
    biome: 'coastal_ocean',
    elevationDropM: 16.0,
    hydrologyNoteZh: '外海巨浪千年淘蚀玄武海崖形成可容帆船穿行的天然双石拱，东接平缓金沙海龟产卵滩，潮落时露出通往私掠暗澳的礁石栈道。',
    tacticalTerrainEffectZh: '涨潮海雾会令未加防潮护持的燧发火器哑火，雷电法术在潮湿礁盘威力倍增。'
  }),
  wonder_frostspine_subglacial_warm_vent: Object.freeze({
    id: 'wonder_frostspine_subglacial_warm_vent',
    nameZh: '北境浮冰暖泉峡',
    biome: 'glacier_snowpeak',
    elevationDropM: 32.0,
    hydrologyNoteZh: '万里冰封的极北冰川裂谷底部涌动深海暖眼，浮冰如白玉莲台漂浮碧蓝海湾，孕育出抗寒蓝冰髓与白熊栖息窟。',
    tacticalTerrainEffectZh: '浮冰表面湿滑易触发失衡俯卧，火焰法术可融冰制造天然隔离水障。'
  }),
  wonder_underdark_karst_subterranean_canal: Object.freeze({
    id: 'wonder_underdark_karst_subterranean_canal',
    nameZh: '下界钟乳暗河道',
    biome: 'subterranean_karst',
    elevationDropM: 38.0,
    hydrologyNoteZh: '潜入北山腹地的地下暗河穿行于巨型荧光蕈林与倒悬钟乳石廊之间，旧时走私纤夫沿岩壁凿出悬空栈道直抵裂冠地宫水门。',
    tacticalTerrainEffectZh: '狭窄纤道极利重盾卡位与推撞落水，荧光孢子区可破除卓尔与刺客隐匿。'
  })
});

export const TEN_ANCIENT_LABYRINTH_MECHANISMS_CODEX = Object.freeze({
  astral_refraction_bronze_mirror_array: Object.freeze({
    mechanismId: 'astral_refraction_bronze_mirror_array',
    nameZh: '星轨折光铜镜阵',
    kind: 'arcane_optics_puzzle',
    recommendedCheckSkill: '奥术',
    baseDc: 14,
    leylineAccordApplies: true,
    loreAndCountermeasureZh:
      '前纪元观星师置于迷宫穹顶下的青铜凹面镜组。需依星图夹角旋转镜座将天窗星辉折射至门楣棱晶；签署《学术与灵脉共研协定》后可凭浑天星历直降检定难度。'
  }),
  counterweight_dual_plate_portcullis: Object.freeze({
    mechanismId: 'counterweight_dual_plate_portcullis',
    nameZh: '配重双盘压板吊闸',
    kind: 'mechanical_counterweight_puzzle',
    recommendedCheckSkill: '调查',
    baseDc: 13,
    leylineAccordApplies: true,
    loreAndCountermeasureZh:
      '双链滑轮组连接的千斤冷铁吊闸。单侧承重过猛会触发断链死锁，须分置同伴或石魔像残核配平左右压盘，或以青纹银齿轮工具箱楔死棘轮。'
  }),
  four_element_rune_brazier_sequence: Object.freeze({
    mechanismId: 'four_element_rune_brazier_sequence',
    nameZh: '四象符文火盆阵',
    kind: 'elemental_sequence_puzzle',
    recommendedCheckSkill: '宗教',
    baseDc: 13,
    leylineAccordApplies: true,
    loreAndCountermeasureZh:
      '刻有风、霜、雷、烬四象古篆的青铜火盆阵。按碑文生克次序注入对应元素戏法或炼金涂剂即可和平启门，乱序点燃将招致元素电弧反击。'
  }),
  dwarven_gear_hydraulic_lift_bridge: Object.freeze({
    mechanismId: 'dwarven_gear_hydraulic_lift_bridge',
    nameZh: '古矮人齿轮水压升降桥',
    kind: 'hydraulic_engineering_puzzle',
    recommendedCheckSkill: '调查',
    baseDc: 14,
    leylineAccordApplies: true,
    loreAndCountermeasureZh:
      '横跨地下暗河深涧的铸铁蜗杆水压栈桥。需先开启引水涵闸蓄满配重水箱，再扳动三档止逆铜阀；拥有《古代遗迹机械师》专长或共研协定可从容一步到位。'
  }),
  pendulum_guillotine_blade_corridor: Object.freeze({
    mechanismId: 'pendulum_guillotine_blade_corridor',
    nameZh: '钟摆断头巨刃廊道',
    kind: 'kinetic_gauntlet_trap',
    recommendedCheckSkill: '巧手',
    baseDc: 14,
    leylineAccordApplies: false,
    loreAndCountermeasureZh:
      '借重力钟摆往复横扫窄廊的三重月牙钢刃。观察墙砖血痕间隙趁摆至最高死点疾奔穿过，或攀至拱顶卸下摆轴钢销即可永久停摆。'
  }),
  poison_dart_relief_trap_wall: Object.freeze({
    mechanismId: 'poison_dart_relief_trap_wall',
    nameZh: '毒矢浮雕机关墙',
    kind: 'pressure_dart_trap',
    recommendedCheckSkill: '察觉',
    baseDc: 13,
    leylineAccordApplies: true,
    loreAndCountermeasureZh:
      '兽首石壁眼孔内藏连发吹箭簧管，踩中松动浮雕地砖即射出见血封喉的乌头毒针。提前饮用迷雾大鲵抗毒灵药或以蜡块封死兽口可完美化解。'
  }),
  collapsing_false_brick_pitfall: Object.freeze({
    mechanismId: 'collapsing_false_brick_pitfall',
    nameZh: '坍塌虚砖暗坑',
    kind: 'structural_pitfall_trap',
    recommendedCheckSkill: '调查',
    baseDc: 12,
    leylineAccordApplies: true,
    loreAndCountermeasureZh:
      '表面铺设薄石板的伪装陷坑，坑底密布淬毒倒刺铁桩。以发条勘探地质锤轻敲地面听辨空腔回音，或用发条飞爪绞盘荡越最为稳妥。'
  }),
  necrotic_soul_siphon_totem_pillar: Object.freeze({
    mechanismId: 'necrotic_soul_siphon_totem_pillar',
    nameZh: '死灵摄魂图腾柱',
    kind: 'necrotic_aura_trap',
    recommendedCheckSkill: '奥术',
    baseDc: 14,
    leylineAccordApplies: true,
    loreAndCountermeasureZh:
      '沉钟古墓常见的嵌骨黑石柱，踏入十米内持续抽吸生者血气转化为亡灵护盾。振响云顶青铜静心梵铃或以光耀圣焰击碎柱顶魂晶即可立破。'
  }),
  magma_geyser_pressure_valve: Object.freeze({
    mechanismId: 'magma_geyser_pressure_valve',
    nameZh: '熔岩间歇喷泉阀',
    kind: 'thermal_hazard_mechanism',
    recommendedCheckSkill: '自然',
    baseDc: 13,
    leylineAccordApplies: true,
    loreAndCountermeasureZh:
      '火山地牢连通地火脉的黄铜泄压栅口，每隔数息喷涌灼热火柱。顺地热嗡鸣节律逆旋泄压手轮三圈，甚至可将喷火方向导引向敌群！'
  }),
  breakable_cracked_secret_vault_wall: Object.freeze({
    mechanismId: 'breakable_cracked_secret_vault_wall',
    nameZh: '裂纹隐藏宝库封墙',
    kind: 'destructible_secret_wall',
    recommendedCheckSkill: '调查',
    baseDc: 12,
    leylineAccordApplies: true,
    loreAndCountermeasureZh:
      '灰浆成色异于四周且透出微弱冷风的砌石暗墙。使用发条勘探地质锤重击、工兵火药囊爆破或施展《粉碎音波》《雷鸣波》即可轰开隐藏秘宝室！'
  })
});

export const TWELVE_LEGENDARY_FACTION_SETS_LORE_CODEX = Object.freeze({
  set_chile_skywolf_nomad: Object.freeze({
    setId: 'set_chile_skywolf_nomad',
    nameZh: '敕勒苍狼游牧猎套',
    linkedPowerId: 'neutral_steppe_nomad_khanate',
    resonantWeaponFamilyId: 'bows',
    piecesZh: Object.freeze(['敕勒苍狼反曲角弓', '敕勒鹰羽雕花箭囊', '敕勒白狼毛领猎甲', '敕勒金雕天风扳指']),
    loreOriginZh: '敕勒金帐历代神射安达传世猎装，取高原狼王白毛与百年角木合制，满套共鸣时箭挟苍风雷鸣，备受游牧帐邦尊崇。',
    diplomaticPrivilegeZh: '穿戴两件及以上谒见敕勒帐邦使节即享金帐安达敬语，四件套（含三阶母岩弓 3+1 共鸣）直接解锁汗王金铃驼辔认购权。'
  }),
  set_ancient_oak_symbiosis: Object.freeze({
    setId: 'set_ancient_oak_symbiosis',
    nameZh: '古橡翡翠共生灵套',
    linkedPowerId: 'neutral_druidic_grove_circle',
    resonantWeaponFamilyId: 'staves',
    piecesZh: Object.freeze(['古橡万木苏生活杖', '古橡翠叶灵鹿图腾', '古橡铁树荆棘共生甲', '古橡琥珀心源圣戒']),
    loreOriginZh: '由翡翠母树自然赐予护林大德鲁伊的活木共生圣衣，荆棘随呼吸舒展，伤敌同时反哺全队盎然生机。',
    diplomaticPrivilegeZh: '穿戴谒见古橡德鲁伊环盟触发林海眷属敬语，免试开启浮空母树灵种秘龛。'
  }),
  set_ironvein_redanvil_plate: Object.freeze({
    setId: 'set_ironvein_redanvil_plate',
    nameZh: '铁脉赤砧符文重铠',
    linkedPowerId: 'kingdom_copperanvil_west',
    resonantWeaponFamilyId: 'warhammers_maces',
    piecesZh: Object.freeze(['铁脉赤砧碎甲重锤', '铁脉玄铁熔炉塔盾', '铁脉赤金铭文重板铠', '铁脉母岩火核印戒']),
    loreOriginZh: '铜砧赤岩山国以地脉头火与天外冷铁锻就的不动重铠，受击时母岩火纹反震烈焰，坚若群山壁垒。',
    diplomaticPrivilegeZh: '穿戴谒见铜砧山国与半开放锻坊宗师触发锻宗敬礼，直接解锁天外冷铁宗师锻锤。'
  }),
  set_cloudpeak_astral_ascetic: Object.freeze({
    setId: 'set_cloudpeak_astral_ascetic',
    nameZh: '云顶星穹苦修禅衣',
    linkedPowerId: 'neutral_astral_monastic_order',
    resonantWeaponFamilyId: 'polearms',
    piecesZh: Object.freeze(['云顶星穹九环锡杖', '云顶梵音镇魂法轮', '云顶玄素御风禅衣', '云顶天枢舍利指环']),
    loreOriginZh: '云顶隐修院高僧坐观千年星轨织就的星丝禅衣，九环锡杖一振即可涤荡方圆死灵怨毒与心智迷障。',
    diplomaticPrivilegeZh: '穿戴谒见云顶星穹隐修院获星穹护法梵礼，直启黄铜浑天怀表请领特权。'
  }),
  set_mithril_clockwork_artificer: Object.freeze({
    setId: 'set_mithril_clockwork_artificer',
    nameZh: '青纹银发条机巧师套',
    linkedPowerId: 'neutral_clockwork_relic_expedition',
    resonantWeaponFamilyId: 'crossbows',
    piecesZh: Object.freeze(['青纹银磁轨棘轮重弩', '青纹银发条导雷蓄能匣', '青纹银齿轮精密护胸甲', '青纹银差分机巧枢戒']),
    loreOriginZh: '青纹银发条考古团融合前纪元差分机与磁轨重弩打造的工程神装，蓄能电弧可瞬间瘫痪构装巨像。',
    diplomaticPrivilegeZh: '穿戴谒见发条考古团触发机巧宗师礼赞，解锁泰坦恒动主簧且拆解迷宫机关获额外加成。'
  }),
  set_mistfen_venom_apothecary: Object.freeze({
    setId: 'set_mistfen_venom_apothecary',
    nameZh: '草泽百草炼金毒师套',
    linkedPowerId: 'neutral_mistfen_apothecary_coven',
    resonantWeaponFamilyId: 'wands_censers',
    piecesZh: Object.freeze(['草泽蝮牙放血刺剑', '草泽百草瘴雾铜炉', '草泽防蚀鳄皮药师袍', '草泽碧玉蛇瞳毒戒']),
    loreOriginZh: '迷雾草泽历代大药师入沼采毒的防蚀盛装，既能化剧毒瘴气为疗伤甘露，亦能以复合毒爆瓦解强敌。',
    diplomaticPrivilegeZh: '穿戴谒见迷雾草泽药师泽寨获丹鼎同道敬礼，直接解锁蒸汽辟瘴铜鼎。'
  }),
  set_caravanserai_wayfarer_escort: Object.freeze({
    setId: 'set_caravanserai_wayfarer_escort',
    nameZh: '自由驿盟万里通镖套',
    linkedPowerId: 'neutral_free_caravan_harbor_league',
    resonantWeaponFamilyId: 'battleaxes_greataxes',
    piecesZh: Object.freeze(['驿盟万里镇关阔剑', '驿盟双驼金徽护卫盾', '驿盟风砂防劫锁子甲', '驿盟四海通行金印戒']),
    loreOriginZh: '灰帆自由行商驿盟授予护送百趟双峰重驼无一失镖之传奇总镖头的金徽戎装，威震四级官道。',
    diplomaticPrivilegeZh: '穿戴谒见灰帆自由驿盟与窑炉工坊享天下总镖头礼遇，解锁万商金算盘与商栈贵宾折扣。'
  }),
  set_morningstar_royal_paladin: Object.freeze({
    setId: 'set_morningstar_royal_paladin',
    nameZh: '晨辉圣冠皇家禁卫套',
    linkedPowerId: 'kingdom_crowncrag_east',
    resonantWeaponFamilyId: 'longswords',
    piecesZh: Object.freeze(['晨辉圣冠裁决圣剑', '晨辉曜日狮鹫大鸢盾', '晨辉皇家鎏金全身铠', '晨辉誓约圣印指环']),
    loreOriginZh: '鸦冠晨曦王领拱卫圣冠厅的首席圣武士礼铠，鎏金板甲折射破晓烈阳，至高斩击所向邪祟披靡。',
    diplomaticPrivilegeZh: '穿戴谒见鸦冠王领礼宾官与道路皇家巡逻统领获最高骑士军礼，解锁晨曦金玺王庭圣徽。'
  }),
  set_silvermoon_bladesinger: Object.freeze({
    setId: 'set_silvermoon_bladesinger',
    nameZh: '白桦银月咏剑游侠套',
    linkedPowerId: 'neutral_astral_monastic_order',
    resonantWeaponFamilyId: 'rapiers',
    piecesZh: Object.freeze(['白桦银月星弦咏唱剑', '白桦新月折光格挡刃', '白桦织星青纹银剑咏衣', '白桦月露精灵王戒']),
    loreOriginZh: '高等精灵剑咏者以青纹银丝与星辉织就的轻灵战衣，剑步如月光流转，施法与剑舞浑然一体。',
    diplomaticPrivilegeZh: '穿戴与瑟琳娜、云顶星使及酒馆游吟诗人交谈触发银月剑咏雅礼，奥术与表演检定更具风采。'
  }),
  set_ironthorn_frostgate_legion: Object.freeze({
    setId: 'set_ironthorn_frostgate_legion',
    nameZh: '铁荆霜关破阵军团套',
    linkedPowerId: 'kingdom_frostspine_north',
    resonantWeaponFamilyId: 'greatswords_nodachi',
    piecesZh: Object.freeze(['铁荆霜关断冰斩巨剑', '铁荆寒铁破城重盾', '铁荆北境熊罴重铠', '铁荆凛冬帅印铁戒']),
    loreOriginZh: '霜脊铁荆军政领死守极北雪崩山口的破阵重装，寒铁巨刃专斩冰岩巨魔硬甲，凛冬寒潮莫能撼动分毫。',
    diplomaticPrivilegeZh: '穿戴谒见霜脊军务参军与凯伦获铁血同袍军礼，直接开放镇北冷铁塔盾调拨。'
  }),
  set_greyhaven_stormwake_corsair: Object.freeze({
    setId: 'set_greyhaven_stormwake_corsair',
    nameZh: '灰港远洋私掠猎潮套',
    linkedPowerId: 'kingdom_greyharbor_south',
    resonantWeaponFamilyId: 'twin_daggers',
    piecesZh: Object.freeze(['灰港猎潮决斗护手剑', '灰港双管雷鸣燧发铳', '灰港鲨皮风衣胸甲', '灰港怒涛罗盘金戒']),
    loreOriginZh: '灰港海湾自由邦传奇猎潮提督纵横风暴外海的鲛皮战服，剑铳齐发如怒涛惊雷。',
    diplomaticPrivilegeZh: '穿戴谒见灰港海事总领事获猎潮提督敬礼，直接解锁潮汐青纹银六分仪。'
  }),
  set_cindercrown_abyss_inquisitor: Object.freeze({
    setId: 'set_cindercrown_abyss_inquisitor',
    nameZh: '烬冠裂渊猎魔审判套',
    linkedPowerId: 'faction_cinder_abyss_cult',
    resonantWeaponFamilyId: 'shields',
    piecesZh: Object.freeze(['烬冠裂渊涤罪审判巨剑', '烬冠封魔黑曜圣印盾', '烬冠猎魔银纹半身铠', '烬冠余烬镇魔徽戒']),
    loreOriginZh: '以退魔圣银重铸深渊黑曜碎片而成的禁断猎魔战甲，专司反制五大暗域邪神低语与逆铭火焰。',
    diplomaticPrivilegeZh: '穿戴后对五大敌对暗域头目天然散发破邪威压，威吓与宗教驱魔检定获凌厉加成。'
  })
});


/* ============================================================================
 * 10. V18 R2-10: 24 NAMED ISEKAI ENSEMBLE NPC INTERTEXTUAL DIALOGUE TREES
 *     + resolveDynamicEchoDialogue + 36 HEARTH & CAMPFIRE COMPANION BANTERS
 * ========================================================================== */

const _RAW_ISEKAI_NPC_DIALOGUE_TREES = {
  npc_otto_renn: Object.freeze({
    treeId: 'resident_dialogue_otto_renn',
    npcId: 'npc_otto_renn',
    lexiconKey: 'npc.otto_renn',
    aliases: Object.freeze(['otto', 'otto_renn', 'npc_otto_renn', '奥托']),
    category: 'independent_town_resident',
    linkedSagaId: 'saga_03_living_armor_old_veteran',
    homeCityId: 'city.ironvein',
    locationHintZh: '铜砧山国铁脉城地下货运站升降井台',
    speakerNameZh: resolveTerm('npc.otto_renn'),
    speakerTitleZh: '铁脉城货站管事',
    honorificGreetingZh: '奥托瞥见你肩甲齐整的搭扣与行商火漆签，把夹在腋下的货单板往桌上一搁：“路引齐全就好。三号升降井刚换过配重钢缆，讲正事吧，别耽误亥时矿车发班。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_otto_shaft_garrison_armor_return',
        triggerFlags: Object.freeze([
          'lore_saga03_living_armor_garrison_letter_read',
          'saga_03_wedding_ring_recovered',
          'saga_03_living_armor_old_veteran_completed'
        ]),
        triggerDishes: Object.freeze([]),
        triggerRelics: Object.freeze(['relic_senshi_labyrinth_gourmet_codex']),
        echoBannerZh: '旧矿道罗兰老兵遗戒归还一事传至铁脉城地下货运站，管事奥托特开检修档册致谢',
        dynamicOpeningZh:
          '奥托核对完井下捎上来的铜牌编号，难得放下了紧绷的公事脸，郑重朝你点点头：“听下井矿工说，你们在旧哨廊替罗兰老伍长找回了婚戒，还没拆毁那副守门旧甲。当年三号井塌方时罗兰替货运站顶过闸门，铁脉城欠他一份情。”',
        hiddenChoice: Object.freeze({
          id: 'echo_discuss_roland_armor_ethics',
          labelZh: '核对旧哨廊铁甲图纸',
          skill: '调查',
          dc: 11,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_laio_mollusk_kinship'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '铁脉城地下货运站的滑轮组发出沉稳的咔哒声，管事奥托正拎着长嘴油壶给重矿车轮轴点牛脂油，手指上沾着黑亮煤灰。“外客止步黄线外！这儿是铜砧山国深井货运总站，不是酒馆茶棚。下井运青纹银矿渣走东侧配重梯，查验过境货箱去西头签字——要是谁敢在升降吊篮里生火煮东西熏坏钢缆，我当场扣他三个月通行牌！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'debate_living_armor_seafood',
            labelZh: '请教升降配重规矩',
            skill: '调查',
            dc: 12,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_party_troubles',
            labelZh: '打听近期夜班矿道异动',
            skill: '洞悉',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '不耽误发车，先行告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '奥托用棉纱擦净扳手，干脆利落地敲了敲铸铁配重箱：“铁脉城吃的是井下百丈深脉的饭，半点马虎都要出人命。重车上行前必须双人复核棘轮止退销，轮轴每跑十二趟补一次熟牛脂；至于有些外行胡吹在旧矿廊支锅炒虫子吃，纯属拿性命开玩笑——井下风道最忌油烟潮气，老老实实带干饼清水下井才是正经。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_party_troubles_from_a',
            labelZh: '顺便问问夜班矿车险情',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下升降规矩，抱拳告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '奥托翻开牛皮封面的夜间调度簿，指着第四页红圈皱眉道：“前两宿旧矿道支线总有弃置古甲在铁轨旁走动，把年轻押车员吓得拉断了刹杆。我派老矿工下去瞧过，那些旧甲只沿着四十年前的巡逻桩绕圈，从不掀翻矿车。只要别贪心去撬人家护肩铜徽，鸣两声短哨就能平安错车。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_seafood',
            labelZh: '再问问钢缆检修门道',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下错车哨号，起身道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_laio_living_armor_anatomy_notes',
        textZh:
          '奥托从铁皮档柜底层抽出一卷加盖铁脉货站钢印的《旧制重甲合页与铆钉受力图》递到你手里：“罗兰老前辈当年穿的就是铁脉官造三型卫戍甲。以后在深处撞见真正失控的构装重甲，照着锁骨第三颗承重销下锤就能卸掉关节，不必硬拼损毁兵刃。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收妥铁甲图纸，向他道谢',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '奥托吹响黄铜发车哨，朝绞盘房挥了挥手：“三号矿车松闸！行人退后半步，留神脚下轨缝！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_fran_maret: Object.freeze({
    treeId: 'resident_dialogue_fran_maret',
    npcId: 'npc_fran_maret',
    lexiconKey: 'npc.fran_maret',
    aliases: Object.freeze(['fran', 'fran_maret', 'npc_fran_maret', '芙兰']),
    category: 'independent_town_resident',
    linkedSagaId: 'saga_01_golden_country_chef',
    homeCityId: 'city.saltlamp',
    locationHintZh: '七河谷盐灯城老字号麦香石窑坊',
    speakerNameZh: resolveTerm('npc.fran_maret'),
    speakerTitleZh: '盐灯城面包师',
    honorificGreetingZh: '芙兰掸去围裙上的黑麦麸粉，闻见你行囊里干爽的麦香与草药味，眉眼温和地笑了笑：“赶了半宿河谷夜路吧？头一炉粗盐胡桃圆面包刚起窑，先坐下暖暖手。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_fran_saltlamp_sourdough_and_raymond',
        triggerFlags: Object.freeze([
          'lore_saga01_mushroom_broth_treatise_read',
          'lore_saga01_golden_country_almanac_read',
          'saga_01_senshi_broth_tasted',
          'saga_01_golden_country_chef_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_01_scorpion_walking_mushroom_slime_hotpot',
          'dm_recipe_02_boiled_mimic_crab_legs_garlic_butter',
          'dm_recipe_27_walking_mushroom_stuffed_mimic_crab_roe_bake',
          'dm_recipe_28_abyssal_labyrinth_full_monster_roundtable_hotpot'
        ]),
        triggerRelics: Object.freeze([
          'relic_senshi_labyrinth_gourmet_codex',
          'relic_golden_kingdom_everfull_spoon'
        ]),
        echoBannerZh: '下界金穗冬麦良种传回七河谷盐灯城，石窑面包师芙兰试烤出久违的甘润麦香',
        dynamicOpeningZh:
          '芙兰小心捻起你捎来的几粒饱满金穗麦种，凑在石窑暖光下细看，眼底满是匠人的欢喜：“这麦仁皮薄筋足，正是早年雷蒙老先生信里提过的耐阴金穗良种！用咱们盐灯城三十年的酸面老酵头醒发两宿，烤出来的面包放上半月都依旧松软回甘！”',
        hiddenChoice: Object.freeze({
          id: 'echo_senshi_master_broth_secret',
          labelZh: '探讨金穗麦与老酵配比',
          skill: '求生',
          dc: 11,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_senshi_ironpot_blessing'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '七河谷盐灯城的清晨雾气微咸，麦香石窑坊的白桦柴火烧得正旺。面包师芙兰握着长柄榆木铲，将一排外壳焦脆开裂的黑麦酸面包稳稳托出窑口。“做行军干粮可急不得——酸面团得在陶缸里慢醒足六个时辰，再用河谷岩盐水刷面，这样旅人背在包里淋了秋雨也不发霉。你们远道出城，是要买耐储硬麦饼，还是替河船捎口粮？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_walking_mushroom_prep',
            labelZh: '请教酸面与石窑火候',
            skill: '求生',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_raymond_friendship',
            labelZh: '打听河谷黑麦与粮价',
            skill: '洞悉',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '买两袋硬麦饼道谢起行',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '芙兰拿铁钩拨匀窑底白灰，指了指发白的拱顶耐火砖：“瞧见窑顶砖色由乌转白没有？这时候撤去明火、封上半扇铸铁风门，光凭红砖蓄住的绵长余温就能把三斤重的黑麦面坯烘透。年轻学徒贪快猛烧松枝，外皮糊成炭、里头还是湿面芯，带上半路准坏肚子。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_raymond_from_a',
            labelZh: '再问问河谷黑麦的挑法',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下观砖控温法，告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '芙兰把烤好的核桃咸面饼码进柳条筐，语气平和踏实：“我打小没离开过七河谷，守着祖传石窑喂饱来往船工和挑夫就够忙活了。今年北坡雨水匀，黑麦麦麸厚实，掺两成燕麦仁和盐灯城细井盐烤成圆饼，哪怕在荒郊露宿只就一口热茶，也能顶半天脚力。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_mushroom',
            labelZh: '请教酸面老酵头养法',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '谢过芙兰掌柜，背粮上路',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_senshi_seasoned_ironpot_secret',
        textZh:
          '芙兰从石窑旁恒温陶瓮里盛出一小罐金黄澄亮的《盐灯焦麦香草酥油》，用蜂蜡麻布细细封紧交给你：“这是拿头茬河谷黑麦芽与鼠尾草慢熬的酥油。野外扎营时挖半勺拌进热粥或抹在硬饼上，脾胃暖透了，风寒便近不了身。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收好焦麦酥油道谢作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '芙兰重新系紧亚麻围裙：“刚出窑的热面包先敞口散散水汽再扎袋，路上慢走！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_ruda_pell: Object.freeze({
    treeId: 'resident_dialogue_ruda_pell',
    npcId: 'npc_ruda_pell',
    lexiconKey: 'npc.ruda_pell',
    aliases: Object.freeze(['ruda', 'ruda_pell', 'npc_ruda_pell', '露妲']),
    category: 'independent_town_resident',
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    homeCityId: 'city.dawncrest',
    locationHintZh: '晨星王国牧场草甸与北道车马驿站',
    speakerNameZh: resolveTerm('npc.ruda_pell'),
    speakerTitleZh: '晨星巡回兽医',
    honorificGreetingZh: '露妲合上分格桐油药箱，见你坐骑鞍辔松紧合度、毛色顺亮，赞许地点了点头：“懂得歇脚时先松肚带擦汗的旅人不多见，你的牲口跟对主人了。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_ruda_roadside_stone_ring_and_pulse_watch',
        triggerFlags: Object.freeze([
          'lore_saga02_roadside_hexagram_read',
          'lore_saga02_hoshino_observatory_notes_read',
          'saga_02_hexagram_solved'
        ]),
        triggerDishes: Object.freeze([]),
        triggerRelics: Object.freeze([
          'relic_isekai_traveler_star_pocketwatch',
          'relic_elf_archmage_grimoire_bell'
        ]),
        echoBannerZh: '北道古石环碑刻与走时精准的银壳怀表，令巡回兽医露妲忆起牧场测脉旧闻',
        dynamicOpeningZh:
          '露妲听见你怀中银壳怀表匀称清脆的滴答声，温和的眸子微微一亮：“这走时节拍真稳！早年我在北道坠星台牧场出诊时，守碑老人曾借我听过同款发条表——给发烧小马驹和受惊苇角鹿数脉搏时，没有比它更准的器物了。”',
        hiddenChoice: Object.freeze({
          id: 'echo_maru_calculus_and_secret_recipe',
          labelZh: '打听石环旁牧场旧闻',
          skill: '医术',
          dc: 12,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_maru_hexagram_decoded'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '驿道榆树荫下，巡回兽医露妲正半蹲在一匹拉车挽马前，用刮蹄刀利落地剔净蹄叉里的碎石，再敷上一层松馏油蜂蜡膏；不远处的木栏边还拴着两头乖巧反刍的苇角鹿。“慢些牵绳，这匹老挽马左前蹄刚封好裂口。开春雨水多，牧场绵羊易染春瘟，驿道上的苇角鹿也常被湿鞍磨破肩皮——你们队伍里的坐骑可要顺手瞧瞧？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'tease_recipe_margin',
            labelZh: '请教护马与养鹿要领',
            skill: '医术',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_hexagram_calculus',
            labelZh: '询问开春绵羊春瘟防治',
            skill: '自然',
            dc: 12,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '不扰医师出诊，轻声告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '露妲取出清水洗净双手，认真叮嘱道：“挽马重在护蹄，过碎石滩后务必挑净蹄缝泥砾，夜里拿温盐水擦洗系部；苇角鹿性子温顺却怕闷热，鞍垫底下得衬两层透气干毡，一旦肩胛起红疹，涂半钱紫草松脂膏歇一宿便消，切不可硬催赶路。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'switch_to_hexagram',
            labelZh: '询问防绵羊春瘟草药',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下护蹄要领，拱手致谢',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '露妲将晒干的苦艾与贯众分包扎紧：“我一年倒有九个月背着药箱在晨星王国的草场与驿站间转悠。其实牲畜生病大半出在饮水不洁——只要劝牧人把死水洼围起来，改引上游活泉，再在盐砖里拌些苍术粉，整群母羊和鹿羔都能平平安安熬过倒春寒。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_slime_notes',
            labelZh: '请教防马蹄开裂涂膏',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '感佩医师仁心，挥手道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_maru_hexagram_phase_formula',
        textZh:
          '露妲翻开随身行医手札，取出一枚浸过清心草油的《牧道安神护符》与一盒松脂护蹄膏递给你：“北道六座古石环底下埋着旧纪元稳固地脉的铜锚，连草场老羊倌都知道雷雨天牲口躲在石环旁最安稳。这枚草药护符带在身上，任凭荒野瘴雾嘈杂也能稳住心神。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收下草药护符，欣然作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '露妲背起药箱拍了拍苇角鹿的脖颈：“我还要赶去东坡牧场给新产的羊羔剪耳标，一路顺风。”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_penn_alder: Object.freeze({
    treeId: 'resident_dialogue_penn_alder',
    npcId: 'npc_penn_alder',
    lexiconKey: 'npc.penn_alder',
    aliases: Object.freeze(['penn', 'penn_alder', 'npc_penn_alder', '佩恩']),
    category: 'independent_town_resident',
    linkedSagaId: 'saga_04_greysail_mimic_smuggling_case',
    homeCityId: 'region.southbay_ports',
    locationHintZh: '长湾海岸南湾旧港区大铜秤房',
    speakerNameZh: resolveTerm('npc.penn_alder'),
    speakerTitleZh: '南湾秤房老板',
    honorificGreetingZh: '佩恩拨了拨大铜秤横梁上的游砣，瞄了一眼你腰间规整的通关火漆牌，嘴角露出一丝老练笑意：“南码头商会认秤不认人，分量足、铅封正，在我这儿半刻钟就能放行。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_penn_harbor_tax_chest_discrepancy',
        triggerFlags: Object.freeze([
          'lore_saga04_mimic_smuggling_ledger_read',
          'lore_saga04_mimic_molting_guide_read',
          'saga_04_greysail_mimic_smuggling_case_completed'
        ]),
        triggerDishes: Object.freeze([]),
        triggerRelics: Object.freeze(['relic_abyss_seeker_relic_compass']),
        echoBannerZh: '南湾税箱掉包案水落石出，旧港秤房老板佩恩核销封铅底账以谢相助',
        dynamicOpeningZh:
          '佩恩啪地合上厚重的麻布关税底账，朝你竖起大拇指：“干得漂亮！我就说贾尔斯巡检那批过磅官银箱怎么入库三天就轻了四斤二两——原来是水贼拿空樟木伪箱混进栈房掉包！你们替南码头商会洗清了监守自盗的嫌疑，全港脚夫都念你们的好。”',
        hiddenChoice: Object.freeze({
          id: 'echo_chil_master_locksmith_union_tips',
          labelZh: '请教南湾验箱过磅秘诀',
          skill: '调查',
          dc: 11,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_chil_three_iron_laws_mastered'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '长湾海岸潮声拍岸，南湾旧港秤房里悬着一架能称千斤货包的大铜梁秤。老板佩恩指间夹着鹅毛笔，不用抬头便伸手敲了敲刚卸船的麻袋：“第三袋海盐回潮掺了至少三斤河口湿沙，扣两成脚钱！各位客官，我这间秤房替南码头商会守了二十年公道账，从没下过什么地下迷宫，光看麻袋吃水线和铅封压痕就能断真假——你们是来查船货底单，还是核验通关铅封？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_three_mimic_laws',
            labelZh: '请教码头验箱辨沙术',
            skill: '调查',
            dc: 12,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_union_and_cleaner_traps',
            labelZh: '打听南码头商会规矩',
            skill: '洞悉',
            dc: 12,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '不耽误过磅，拱手告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '佩恩拈起一枚刚剪下的关税铅封，眯眼笑道：“码头验货就讲三招：一掂四角重心，夹层暗格箱抬起来头重脚轻，逃不过老脚夫肩膀；二看包角铜钉，新撬过又回钉的樟木箱必定露一圈白木茬；三查火漆铅印，南湾官铅掺了三分锡，私铸铅封颜色发乌。凭这三招，走私客休想从我秤杆底下蒙混过关。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_traps_from_a',
            labelZh: '继续询问船期与税情',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '佩服老行家眼力，道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '佩恩拨响紫檀算盘珠子，账目清清楚楚：“南湾诸港靠海吃海，北边的咸鱼海盐、西山的生铁锭全在咱这儿换船转运。南码头商会的规矩是明码实秤、童叟无欺，谁敢在秤砣底下塞磁铁或者虚报吃水吨位，一经查实永久革出港区。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_mimic_laws',
            labelZh: '讨教分辨伪造铅封法',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '谢过佩恩老板，离开秤房',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_chil_master_lockpick_calibration',
        textZh:
          '佩恩从账桌暗屉取出一枚黄铜打制的《南湾验箱听音铜套》与商会免排号签牌推到你面前：“戴上这枚薄铜指套轻叩箱板，实心货、空夹层还是藏了活物一听便知。往后你们的船货进南湾旧港，一律走商会头等快秤通道！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收下验箱铜套笑着道谢',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '佩恩高声朝栈桥喊道：“下一批白桦城木材上秤——吊钩扶稳，别磕坏了秤盘！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_betta_elm: Object.freeze({
    treeId: 'resident_dialogue_betta_elm',
    npcId: 'npc_betta_elm',
    lexiconKey: 'npc.betta_elm',
    aliases: Object.freeze(['betta', 'betta_elm', 'npc_betta_elm', '贝妲']),
    category: 'independent_town_resident',
    homeCityId: 'city.dawncrest',
    locationHintZh: '晨辉城榆木街早点铺热汤灶前',
    speakerNameZh: resolveTerm('npc.betta_elm'),
    speakerTitleZh: '榆木街早点掌柜',
    honorificGreetingZh: '贝妲麻利地捞起一碗清亮骨汤细面，撒上青葱碎朝你爽朗招呼：“贵客赶早啊！刚烙好的椒盐葱油饼还烫手，快找条长凳坐下趁热吃！”',
    echoRules: Object.freeze([]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '天刚蒙蒙亮，晨辉城榆木街早点铺的杉木蒸笼已冒起团团白汽。老板娘贝妲系着干净蓝布围裙，一手执长竹箸挑面，一手翻动鏊子上的葱油脆饼。“咱们榆木街靠着南门车马市，天不亮就有赶集的菜农、卸货的脚夫和换岗巡卫来喝头锅牛骨清汤。客官想来碗细面垫垫肚子，还是打听城里今早的新鲜消息？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_elm_noodles',
            labelZh: '点碗细面请教吊汤法',
            skill: '求生',
            dc: 10,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_morning_market_news',
            labelZh: '打听南门早市各路见闻',
            skill: '洞悉',
            dc: 10,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '喝尽热汤付钱，神清上路',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '贝妲笑着往面碗里添了半勺熬化了的猪板油葱酥：“早点铺做的是街坊熟客买卖，花巧不得。半夜子时就把敲裂的牛筒骨和老母鸡架下冷水微火慢吊，不许大滚翻花，天亮撇净浮油才算一锅清亮见底的好汤。面条下锅三滚即捞，筋道暖胃！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'to_news_from_noodles',
            labelZh: '聊聊早市车夫的消息',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '夸赞汤鲜面好，起身告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '贝妲擦净长条木桌，压低嗓门笑道：“早点摊就是半个驿报站。今早南湾拉咸鱼上来的车夫说，南码头商会刚整顿了过磅铅封，海路盐价稳当得很；北道巡诊的兽医前日路过，还夸咱们街口马槽刷得干净，一匹染春瘟的驮马都没有。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_noodles',
            labelZh: '再添张葱油饼配热汤',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '谢过老板娘提点，出城',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '贝妲热情地挥了挥布巾：“明早赶早集还来啊，给你们留刚出锅的芝麻烧饼！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_oren_hale: Object.freeze({
    treeId: 'resident_dialogue_oren_hale',
    npcId: 'npc_oren_hale',
    lexiconKey: 'npc.oren_hale',
    aliases: Object.freeze(['oren', 'oren_hale', 'npc_oren_hale', '奥伦']),
    category: 'independent_town_resident',
    homeCityId: 'city.frostgate',
    locationHintZh: '铁棘边疆霜关城外驿马草场与博物标本庐',
    speakerNameZh: resolveTerm('npc.oren_hale'),
    speakerTitleZh: '边境博物老兽医',
    honorificGreetingZh: '鬓发斑白的奥伦放下放大铜镜，见你靴边沾着北境林地松针却未惊扰兽道，温和颔首：“懂规矩的行路人，连林子里的苔背熊都会让你三分道。”',
    echoRules: Object.freeze([]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '霜关城外的木石标本庐里摆满风干草药、鹿角切片与手绘北境兽类图谱。老兽医兼博物学者奥伦正给一头受寒的边军驮驴灌喂温姜药汤。“在铁棘边疆讨生活，光靠刀剑可不够。摸清苔背熊冬眠换毛的节气、看懂冬狼群绕开驿道的爪印深浅，比盲目拔剑能少流一半冤枉血。年轻人，想查北境荒野兽志，还是讨教严寒护畜之法？”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_northern_ecology',
            labelZh: '请教苔背熊与冬狼习性',
            skill: '自然',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_pack_animal_winter_care',
            labelZh: '讨教雪线护畜防冻法',
            skill: '医术',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '不扰整理手札，行礼告退',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '奥伦翻开亲手绘制的炭笔博物册，指着页边批注道：“世人常把荒野巨兽妖魔化，其实万物皆有边界。苔背熊脊背共生着厚实青苔，只要不闯进它挂满爪痕的红松领地采蜜，它绝不主动伤人；反倒是春荒缺粮的孤狼群最凶险，夜宿时在营火下风口撒一圈硫磺樟脑粉便可安枕。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'to_winter_care',
            labelZh: '继续请教雪地护畜经验',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下荒野避兽之道，道谢',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '奥伦拍了拍老驮驴暖和起来的耳朵：“雪线行军最忌让出汗的牲口迎风急停。卸鞍后先拿干草束把背毛搓干、披上厚毛毡，饮水里兑半勺炒熟的黑豆盐粉。南北水土虽异，爱惜生灵的道理却是一般无二。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_ecology',
            labelZh: '再翻几页北境博物册',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '感佩老学者仁厚，告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '奥伦在标本架旁点亮防风油灯：“北山口风硬，路过冰河浅滩先看苇角鹿踩出的蹄印再过河。”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_hoshino_stargazer: Object.freeze({
    treeId: 'isekai_dialogue_hoshino_stargazer',
    npcId: 'npc_hoshino_stargazer',
    aliases: Object.freeze([
      'hoshino',
      '星野',
      '星野·观星司',
      'npc_echo_of_hoshino',
      '星野守碑司辰'
    ]),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    locationHintZh: '坠星观星台浑天转仪外廊与迷宫六层沉没皇家炼金塔前庭',
    speakerNameZh: '星野司辰',
    speakerTitleZh: '坠星台司辰守碑人',
    honorificGreetingZh: '黑发清癯的年轻司辰停下手中黄铜游标卡尺，望见你身上萦绕的深层星辉与六芒阻尼余韵，郑重按异乡古礼微鞠三十度躬：“阁下踏过路畔六芒基准石环而来，步幅暗合二十三度半偏角，想必已触及先祖留下的真言。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_hoshino_pocketwatch_appraised',
        triggerFlags: Object.freeze([
          'lore_saga02_pocketwatch_appraisal_read',
          'lore_saga02_hoshino_observatory_notes_read',
          'saga_02_watch_key_unlocked',
          'saga_02_otherworlder_hoshino_pocketwatch_completed'
        ]),
        triggerDishes: Object.freeze([]),
        triggerRelics: Object.freeze([
          'relic_isekai_traveler_star_pocketwatch',
          'unappraised_relic_mossy_pocketwatch',
          '机械星辰怀表',
          '异界怀表'
        ]),
        echoBannerZh: '已鉴定的《异界穿越者的机械星辰怀表》与星野后人手中的调谐音叉发生清越共鸣',
        dynamicOpeningZh:
          '当你走近三步之内，你行囊中那枚已洗净青苔、镌刻旧纪元星纹的纯机械银壳怀表突然发出清脆悦耳的“滴答、滴答”走时声！星野司辰浑身剧震，眼眶瞬间泛红，颤声注视着表盖内侧那幅褪色春樱小像：“这十九石红宝擒纵轮的清音……整整三百年了！先祖星野在东海彼岸雨夜停在亥时末刻的故乡怀表，竟然在阁下手中重新走动起来了！”',
        hiddenChoice: Object.freeze({
          id: 'echo_hoshino_homeland_and_summoning_fate',
          labelZh: '出示怀表共商封阵策',
          skill: '历史',
          dc: 11,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_hoshino_watch_reunited'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '夜风拂过观星台斑驳的青铜星盘，身穿深蓝窄袖观测袍的黑发青年正借着星光校对一卷写满阿拉伯数字与汉字批注的羊皮长卷。他指着南方没有双月遮蔽的低空星野轻声道：“世人皆传三百年前先王开启六芒大召唤阵，唤来了一位能呼风唤雨的异界救世勇者；唯有我们守碑一脉清楚，先祖星野诚一被卷入裂隙那晚，手里只有一把黑布雨伞、一盒白粉笔，还有一块不靠半点魔力、全凭发条齿轮与红宝石轴承走时的银壳机械怀表。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_pocketwatch_and_homeland',
            labelZh: '询问银壳怀表停摆谜',
            skill: '历史',
            dc: 12,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_why_stayed',
            labelZh: '追问星野留下的缘由',
            skill: '洞悉',
            dc: 12,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '静听铜铃，行礼告退',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '星野司辰仰望星河，语调温和而悠远：“先祖手札里写，他来自一片没有魔网与巨龙、唯凭算学与巧器格物致知的远海故土。那里的人不借半点咒文，单凭精密齿轮与透镜便能测算星辰岁差。三百年前旧王室强行开启裂界大阵将他卷来此地，狂暴灵流震停了怀表游丝；朝臣见他不通战阵法术便将其冷落观星台，殊不知正是他凭算筹与白粉笔，推演出强行裂界在四国地脉深处撕开的塌陷危局。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_sacrifice_from_a',
            labelZh: '追问先祖镇脉护民史',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '向古算学者致敬作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '青年司辰指尖轻抚碑石上的算学刻痕：“先祖耗费四十年，在四国官道沿线布下三十六座六芒石环镇脉网，终于在深井六层古塔聚齐了足以开启归乡星门的力量。可就在启阵前夜，裂冠深渊突发地裂——若抽走那股灵力返乡，上方旧王畿十万百姓与百里村舍便会坠入地底火脉。先祖在手札末页只留下一行墨迹：『读书人岂可见死不救，故园春樱，梦中再看罢。』随后反手将全部力量打入镇脉铜锚，才托住地面街巷缓缓沉入地底岩腔，保住了今日各层的田庄与生机。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_watch',
            labelZh: '详询机械怀表内构造',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '肃然长揖，铭记先贤志',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'unlock_hoshino_stargate_harmonic_choice',
        textZh:
          '星野·观星司取出一枚祖传消磁黄铜音叉，轻触怀表表冠——嗡然清鸣间，停滞三百年的秒针稳稳走出了第一圈完整圆弧！他热泪盈眶地将音叉并入你的表链：“先祖遗愿有二：其一，永禁后世王侯为私欲强启活人召唤阵；其二，若此世终归和平，可将六层阻尼阵改建为无害的『星界天文共鸣灯塔』，只向群星彼端发送一束报平安的光脉冲。无论终局你在裂冠祭坛作何抉择，这枚校准完毕的星辰怀表都将替你守住半秒致命杀机！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'seal_summoning_pledge',
            labelZh: '永禁裂界秘仪并勒石',
            actionTag: 'hoshino_choice_seal_summoning_forever',
            nextNodeId: 'farewell'
          }),
          Object.freeze({
            id: 'beacon_harmony_pledge',
            labelZh: '改建观星灯塔寄平安',
            actionTag: 'hoshino_choice_harmonic_observatory_beacon',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '星野·观星司合上观测卷宗：“怀表贴心听三响，东偏北二十三度半——愿理性的微光常伴诸位左右。”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_margaret_old_wife: Object.freeze({
    treeId: 'isekai_dialogue_margaret_old_wife',
    npcId: 'npc_margaret_old_wife',
    aliases: Object.freeze(['margaret', '玛格丽特', '玛格丽特婆婆', '麦风村老妇玛格丽特']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_03_living_armor_old_veteran',
    locationHintZh: '白银守望军塞侧门冬麦田径与麦风村东篱风灯屋',
    speakerNameZh: '玛格丽特婆婆',
    speakerTitleZh: '麦风村守灯老妇',
    honorificGreetingZh: '满头银发的玛格丽特婆婆眯起笑眼，瞧见你们风尘仆仆的披风，赶紧从竹篮热布巾下摸出两块刚烤好的燕麦姜饼塞进你手心：“跑远路的孩子们最费鞋袜，快吃口热乎的暖暖身子！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_margaret_roland_ring_and_letter',
        triggerFlags: Object.freeze([
          'lore_saga03_living_armor_garrison_letter_read',
          'saga_03_wedding_ring_recovered',
          'saga_03_living_armor_old_veteran_completed'
        ]),
        triggerDishes: Object.freeze(['recipe_18_oak_barrel_roast_chicken_herbs']),
        triggerRelics: Object.freeze(['roland_silver_wedding_ring', '罗兰银婚戒']),
        echoBannerZh: '迷宫四层东廊《泛黄绝笔家书》与独臂活动铠甲内衬银婚戒跨越四十年归家',
        dynamicOpeningZh:
          '玛格丽特婆婆一眼瞧见你掌心那枚系着褪色红绳、内圈刻有小字“致吾爱玛格丽特”的旧银婚戒，竹篮轻轻滑落草地。老人布满皱纹的双手微微颤抖，却没有号啕痛哭，只是温柔地把银戒贴在心口，眼泪顺着笑纹滑落：“我就跟村里人说嘛……我家罗兰最守规矩了，没听见换防银号响，他就算变成空甲也会替村子把四层的铁门看牢的……”',
        hiddenChoice: Object.freeze({
          id: 'echo_margaret_deliver_farewell_vigil',
          labelZh: '告知婚戒寻回与追勋',
          skill: '游说',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_margaret_peaceful_hearth'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '凛冽北风吹过白银守望军塞外金黄的冬麦茬地，八十高龄的玛格丽特婆婆围着厚实的灰羊毛披肩，竹篮里整整齐齐码着两双加厚双股羊毛长袜。年轻卫兵满脸为难却又不忍驳回，婆婆转头看见你们，眼睛一亮：“外乡来的俊杰，你们常下峡谷底下的古迷宫吧？劳驾替老婆子跑一趟第四层东廊——四十年前三号哨所塌下去那会儿，我家罗兰才二十六岁，右肩甲上扣着一枚缺了一角的橡叶铜章，最好认啦！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'accept_wool_socks',
            labelZh: '接过冬袜问哨所旧事',
            skill: '洞悉',
            dc: 10,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_woodcutter_story',
            labelZh: '打听独臂旧甲护樵夫',
            skill: '调查',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '叮嘱婆婆添柴，告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '玛格丽特婆婆摸了摸袜口细密的针脚，眼神像回到了四十年前的春晨：“那年我们才成亲三个月，他临上哨前说夜里山风硬，靴子磨脚后跟。谁承想半夜地脉轰隆一沉，整座三号石哨所直直陷进了迷宫第四层。抚恤司第二年端来阵亡铁牌和二十枚金币，我连门都没让他们进——要是罗兰没守住底下那扇铁门，四层那些凶魔早就顺着塌陷井爬上来糟蹋麦田了。四十年来麦风村没丢过一只羊，他准是在底下替大伙儿站岗呢。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_woodcutter_from_a',
            labelZh: '追问那具独臂甲特征',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '应允温和查访旧肩章',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '婆婆骄傲地扬起下巴：“上个月村东头小汉斯采药踩空滑进四层东廊，摔断了腿动弹不得，眼瞅着两头食尸鬼扑过来——斜刺里突然冲出一具缺了右臂的旧板甲，左手反握制式宽剑，三剑一套标准的边防军『橡盾迎风式』就把食尸鬼劈翻了！那具铠甲不言不语守在小汉斯身边直到搜救队下来，右肩铜章正好缺了左上角！你看，外头冒险者总把活动铠甲当死物砍，可千万别拿火烧他呀，他最怕烟熏着眼睛了。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_socks',
            labelZh: '聊聊罗兰爱吃的家常',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下不伤旧甲之托',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_margaret_hearth_wool_charm',
        textZh:
          '玛格丽特婆婆把银婚戒稳稳戴回无名指，转身从篮底取出一双织入苦艾绒与金穗麦秸的特制护腿厚袜塞给你：“罗兰守了四十年夜哨，如今换防号角吹响，总算能回麦风村屋檐下歇歇脚喽。这双暖脚袜和老婆子攒的平安风灯油归你们——不管底下迷宫有多黑多冷，记得地上永远有一盏风灯替你们这些好孩子留着门！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '向婆婆鞠躬踏上新途',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '玛格丽特婆婆挎起竹篮朝你们挥手：“下迷宫别贪凉水喝，袜子湿了要立刻在篝火边烤干呀！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_blind_artisan_tobias: Object.freeze({
    treeId: 'isekai_dialogue_blind_artisan_tobias',
    npcId: 'npc_blind_artisan_tobias',
    aliases: Object.freeze(['tobias', '托比亚斯', '盲眼银镜匠托比亚斯', '托比亚斯·微光']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_05_petrified_gorge_cockatrice_mirror',
    locationHintZh: '迷宫三层半沉玻璃吹制工坊与古橡翡翠林环镜坊',
    speakerNameZh: '盲眼银镜匠托比亚斯',
    speakerTitleZh: '盲眼水银磨镜匠',
    honorificGreetingZh: '双目覆着素白亚麻绫带的老匠人侧耳倾听你的脚步轻重与甲叶清音，微笑着放下手中麂皮抛光轮：“步履沉稳而不带嗜血戾气，定是替受困生灵寻解救之法而来的良善旅人。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_tobias_mandrake_tea_or_unpetrified_knights',
        triggerFlags: Object.freeze([
          'saga_05_grove_petrification_known',
          'lore_saga07_mandrake_earmuff_notes_read',
          'saga_07_mandrake_midnight_choir_earmuffs_completed',
          'saga_05_petrified_gorge_cockatrice_mirror_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_04_mandrake_cockatrice_thick_stew',
          'recipe_34_basilisk_spicy_iron_pot_stew',
          '鸡蛇兽'
        ]),
        triggerRelics: Object.freeze(['cockatrice_polarized_crest_feather']),
        echoBannerZh: '与薇薇安蜂蜜红茶采收的曼德拉解石原浆及翠环西谷石化骑士团遥相呼应',
        dynamicOpeningZh:
          '托比亚斯鼻翼微动，立刻辨出了你行囊中温润甘甜的蜂蜜红茶曼德拉草露与热醋草药气息，双手激动地按住水银镜框：“这股清甜饱满、绝无半点受惊苦涩的百年曼德拉根浆……你们去过三层薇薇安女巫的玻璃花房了？！太好了！有这味极品软化原液配合老朽刚镀好的右旋水银凹面镜，哪怕是被灰冠鸡蛇兽母体石化的重甲骑士，也能毫发无损地褪去石壳！”',
        hiddenChoice: Object.freeze({
          id: 'echo_tobias_combine_optics_and_mandrake',
          labelZh: '奉上草浆合配解石镜',
          skill: '医术',
          dc: 11,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_tobias_polarization_mastery'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '迷宫第三层地热余温烘暖了这间百年前整栋沉降的吹制玻璃坊，退火砖炉旁挂满曲率各异的镀银凹面圆镜。盲眼老匠人托比亚斯仅凭指腹摩挲镜面百万分之一寸的弧度误差，温和开口：“外头教会总把鸡蛇兽与蛇鸡的石化吐息说成不可逆的死亡诅咒，动辄把变成石像的同伴含泪砸碎埋葬……真是冤枉了多少还活着的性命！在老朽指尖看来，那不过是一场完全可以用光学和热醋解开的物理硅化反应罢了。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_polarization_science',
            labelZh: '请教水银凹镜解石理',
            skill: '奥术',
            dc: 12,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_blindness_past',
            labelZh: '询问失明与磨镜往事',
            skill: '洞悉',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '不扰老匠磨镜，告退',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '托比亚斯指尖轻叩三寸厚的水晶透镜，条理分明地剖析道：“鸡蛇兽喉囊喷出的灰雾只是引子，真正令活人瞬时化作石躯的，是它头顶紫晶冠羽激出的『逆旋紫芒』！石壳看似死硬，实则留有细密气孔，里头的人心脉未绝，只是气息微弱百倍。只要先敷上温热果醋调和的曼德拉草膏润透石肤，再用高纯水银打磨的凹面铜镜将紫芒倒折回去照射三息，石壳便如春雪消融；若迎面折回鸡蛇兽眼中，它自家羽翼反倒当场僵成顽石！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_wife_story_from_a',
            labelZh: '询问老先生早年经历',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '牢记凹镜反折要诀',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '老匠人抚过工作台角一只小巧的吹制玻璃知更鸟，嘴角泛起释然的苦笑：“四十年前，我和亡妻艾达在盘山猎径采石英砂，撞见受惊的鸡蛇兽。她一把将我推入溪涧，自己却化作了石像；那时没人晓得折光解石之理，鲁莽佣兵趁我进城求医时嫌石像挡道，竟推下山崖摔碎了……为摸准冠羽折光角度，老朽直视紫芒灼伤了双目，却也在这三层旧玻璃坊磨出了能救人命的凹面银镜。我的艾达回不来了，但只要世上少碎一尊活人石像，我这双瞎眼便比以前看得更亮堂。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_mirror_tech',
            labelZh: '确认迎敌时镜盾仰角',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '向磨镜老匠深鞠一躬',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_tobias_polarized_mirror_coating',
        textZh:
          '托比亚斯亲手将一层澄亮水银镜膜镀在你的副手护盾与护心镜上，又配好三瓶调入薇薇安蜂蜜曼德拉草浆的解石露：“百年前花房留下的温和草药，今日终与老朽的凹面银镜合璧。带着这面折光银镜去吧——任凭深处蛇尾鸡还是石瞳凶兽，再休想伤你们分毫！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收妥银镜与解石草露',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '托比亚斯重新转动抛光木轮：“若在野外看见姿态鲜活的石像，千万提醒过路人莫碰碎它半根指头！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_elena_silverfeather: Object.freeze({
    treeId: 'isekai_dialogue_elena_silverfeather',
    npcId: 'npc_elena_silverfeather',
    aliases: Object.freeze(['elena', '艾琳娜', '艾琳娜·银羽', '翠环博物行者艾琳娜']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    locationHintZh: '云顶浮空遗迹升降锚台、皇家马厩天台与迷宫三层星象膳房',
    speakerNameZh: '艾琳娜·银羽',
    speakerTitleZh: '巡天翼骑联络官',
    honorificGreetingZh: '身披银青羽饰轻甲的飒爽女游侠拍了拍身旁白羽狮鹫的脖颈，望见你披风上的高空霜晶与深层孢粉，英气一笑：“上至两千尺浮空云岛，下至地底五层暗河，看来长湾海岸已经没有能拦住你们脚步的高差了！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_elena_sky_roast_or_sylph_mantle',
        triggerFlags: Object.freeze([
          'lore_saga11_draconic_recipe_tablet_read',
          'saga_11_recipe_translated',
          'saga_11_sky_island_dragon_recipe_griffon_knight_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_18_griffon_marbled_sirloin_berry_reduction',
          'dm_recipe_06_abyssal_red_dragon_roast_feast_dwarven_ale',
          'recipe_57_fruitwood_honey_oat_carrot_mount_ration',
          '蜜炙'
        ]),
        triggerRelics: Object.freeze([
          'relic_sylph_windwalker_feather_mantle',
          'unappraised_relic_petrified_feather_cloak'
        ]),
        echoBannerZh: '与已鉴定的《风精灵踏云羽衣》及浮空岛古银龙高空低沸点封泥蜜炙食谱遥相呼应',
        dynamicOpeningZh:
          '艾琳娜的目光落在你肩头流转清风纹路的《风精灵踏云羽衣》与行囊中散发雷击松针焦蜜香的古龙食谱拓片上，惊喜得吹了一声清亮的牧鹰哨：“天哪，你们不仅破译了金麦穗酒馆那半块从浮空岛掉下来的古龙语菜谱碑，还找回了失传的风精灵踏云羽衣！快告诉我——用三层星象膳房记载的湿陶泥加压焖烤法，在两千尺高空真的能把肉焖得入口即化吗？皇家马厩的老科林和白雪可盼这口热肉盼了四十年啦！”',
        hiddenChoice: Object.freeze({
          id: 'echo_elena_cloud_airstream_chart',
          labelZh: '校对浮空岛上升风图',
          skill: '求生',
          dc: 11,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_elena_vertical_skyway_unlocked'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '高空罡风吹起艾琳娜银灰色的长马尾，她正拿羽毛笔在羊皮测风图上标注一道从峡谷深渊直冲浮空星环的暖湿气流线：“大多数人把浮空遗迹和地下迷宫当成毫不相干的两极，可我骑狮鹫测绘了三年才发现——迷宫五层火山暗河蒸腾而上的地热暖流，顺着北坡冰渊竖井直冲云霄，恰恰是托起高空翼骑兵与迁徙雷羽飞龙的天然热气柱！就连前阵子砸进王都酒馆、把神官吓得念了三天末日祷词的那块古龙石碑，也是从云端古灶台掉下来的烤肉菜谱呢！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_high_altitude_cooking',
            labelZh: '询问高空封泥炙肉法',
            skill: '自然',
            dc: 12,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_griffon_ecology',
            labelZh: '请教驯养白羽狮鹫法',
            skill: '求生',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '祝她巡天顺风，挥手作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '艾琳娜忍不住笑出声来：“新兵蛋子第一次上浮空哨所最常闹这笑话！两千尺高空空气稀薄，水烧到八十来度就咕嘟沸腾了，看着水花翻滚，其实温度根本炖不烂筋膜粗厚的双足飞龙肉。三百年前栖居云端的那头古银龙是个出了名的老饕，它发明了『雷击松针刷蜜、三寸湿陶泥裹严实再埋入炭火加压慢焖』的绝招——相当于自己造了一口天然高压陶釜！只可惜那块刻满火候口诀的石板一半在三层沉没星象膳房，一半被蠢飞龙撞落到了王都酒馆。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_griffon_from_a',
            labelZh: '打听老科林与白雪事',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下封泥炙肉法，致谢',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '艾琳娜神色柔和下来，轻轻梳理鞍囊里的燕麦果木蜜饼：“狮鹫是极重情义的生灵，一辈子只认一位并肩穿过雷暴的骑士。皇家马厩里那头二十八岁的老白羽狮鹫『白雪』，年轻时替科林前辈挡过霜骸巨魔的投矛，落下了左翼寒症，如今连普通生肉都嚼不动，唯独怀念四十年前一人一骑在浮空岛古龙残灶吃过的那口酥烂热蜜肉。你们若有机会复原那道云端蜜炙宴，一定要带科林前辈和白雪最后飞一趟云海。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_sky_oven',
            labelZh: '确认浮空岛石炉方位',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '应允留意古龙语译稿',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_elena_skystream_whistle_privilege',
        textZh:
          '艾琳娜在你的舆图边角补绘出三条隐秘的高空顺风捷径，并将一枚镌刻银羽纹章的骨哨交到你手中：“从地底黄金乡的地热烟囱到云端古龙灶台，原来天地间的烟火气本就是连成一体的！有这枚银羽风哨在手，无论你在大陆何处召唤飞行坐骑，皆可借顺风热气柱节省两成耐力消耗！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '接过银羽风哨，作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '艾琳娜翻身跃上鞍座：“遇上雷暴怒潮天气记得压低飞行高度，顺着河谷背风面滑翔最稳当！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_night_owl_cid: Object.freeze({
    treeId: 'isekai_dialogue_night_owl_cid',
    npcId: 'npc_night_owl_cid',
    aliases: Object.freeze([
      'cid',
      '席德',
      '夜枭席德',
      '迷宫地下游商「夜枭」席德',
      'merchant_dungeon_peddler_cid'
    ]),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    locationHintZh: '迷宫各层沉没民居壁炉暗道与灰港午夜钟楼阴影下',
    speakerNameZh: '夜枭席德',
    speakerTitleZh: '暗道古物游商',
    honorificGreetingZh: '斗篷下摆不沾半点尘泥的黑衣游商在阴影里轻叩三下响指，紫金异瞳扫过你饱满却轻若无物的空间行囊，低笑一声：“呵，能在深层全身而退还带着未开封的旧纪元遗物，看来今晚这桩买卖注定不会无聊。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_cid_blackmarket_writ_or_crimson_artifacts',
        triggerFlags: Object.freeze([
          'lore_saga10_unmovable_brick_blueprint_read',
          'saga_10_golem_recalibrated',
          'lore_saga02_pocketwatch_appraisal_read'
        ]),
        triggerDishes: Object.freeze(['dm_recipe_12_treasure_bug_coin_roe_blini_platter']),
        triggerRelics: Object.freeze([
          'scroll_isekai_black_market_vip_writ',
          'relic_demon_general_seventh_hellfire_ring',
          'relic_crimson_demon_explosion_eyepatch',
          'relic_mad_archmage_dungeon_core_orrery'
        ]),
        echoBannerZh: '暗影贵宾手令与深层异界遗物唤醒了「夜枭」席德背后的跨界守秘人暗语',
        dynamicOpeningZh:
          '席德原本懒散倚在壁炉石柱上的身形蓦然一顿，目光锁定你指间那枚镌刻异界假名暗铭的黑铁戒与暗金火漆手令。他压低兜帽，嗓音褪去了平日的市侩调笑，换上深沉如渊的冷冽共鸣：“『吾等潜行于暗影，狩猎暗影，亦替失控的异界余烬收尸』……没想到除了我之外，还有人能集齐散落在沉没民居夹层里的旧纪元禁忌遗物，甚至没被上面的狂乱执念吞噬。”',
        hiddenChoice: Object.freeze({
          id: 'echo_cid_shadow_broker_truth',
          labelZh: '对上暗号问收古物由',
          skill: '洞悉',
          dc: 12,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_cid_shadow_vault_opened'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '壁炉后方一块看似严丝合缝的烟道青砖无声滑开，披着夜枭暗羽斗篷的青年提着一盏幽蓝冷火风灯踏出，大衣内衬挂满缝有次元折叠阵的鹿皮小袋、粉笔盒与覆满泥苔的未鉴定古物。“嘘——别大惊小怪，哪怕是在地下五层，只要懂得初代营造司留下的烟囱检修暗道，照样能比地面驿马更快送货上门。瞧瞧吧，空间扩容缝纫卷轴、安全屋驱魔粉笔，还是刚从塌陷书斋摸出来的封泥古匣，只要金币管够，夜枭从不问买主姓名。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_chimney_network',
            labelZh: '探问借烟道穿行窍门',
            skill: '调查',
            dc: 12,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_unappraised_curios',
            labelZh: '请教辨识古物与伪币',
            skill: '奥术',
            dc: 12,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '收好钱袋，转身离开',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '席德把玩着一枚刻有燕尾榫纹路的青铜小扳手，得意地扬起嘴角：“蠢货佣兵才会带黑火药炸迷宫的承重墙——炸完不到半宿，清道夫硅虫和石偶维护队就能把他们连人带铺盖砌进墙里！三百年前地壳分三次缓降时，地面上的水车磨坊、玻璃花房、白百合礼拜堂和黄金乡农舍是连着整块地基完整落下来的，原来的排烟竖井正好错位搭接成了贯通一至六层的隐秘滑道。当然啦，偶尔滑到二层水车磨坊还会撞见烘蘑菇的老磨工麦肯，被他塞两把香脆干菇片才准走。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_curios_from_a',
            labelZh: '追问古物与财宝虫事',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下烟道线索，告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '席德压低嗓门晃了晃一只装满金灿灿圆币的玻璃瓶——仔细看去，那些“金币”竟长着细小的触须：“在迷宫里发横财的头号大忌，就是不看纹章直接把金币塞进怀里！这是专吃寄居宝箱怪幼体的『拟态财宝虫』，塞进钱袋一夜就能把你真金币的魔银芯啃空；不过要是交给懂行的厨子拿黄油煎成鱼子薄饼，倒比真金币还值钱。至于那些裹着万年泥苔的怀表、裂纹眼罩和旧八音盒……千万别拿铁刷硬刮，找铜砧的霍勒斯或带着我的《真视鉴定宝典》开封，说不定就能唤醒几百年前异界来客留下的逆天奇物！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_chimney',
            labelZh: '打听下层石庐壁炉方位',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '谢过鉴宝忠告，道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_cid_shadow_appraisal_discount',
        textZh:
          '席德轻叹一声，从斗篷最内层取出一枚镌刻夜枭衔星纹的青纹银折牌递予你：“三百年前不止星野一人被异界裂隙波及，历代零星坠入此世的异乡客留下的器物若落入烬冠教团之手，都会变成撕裂界壁的凶器。我假借黑市游商之名在迷宫底层收购封泥旧匣，其实是在替这些无家可归的遗物寻找心智坚定的托付者。凭这枚『夜枭暗柜折牌』，往后你在任何游商与鉴定司交易，皆享最高暗盟优待！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收下暗柜折牌，作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '席德退回壁炉阴影中，青砖悄然合拢：“当心脚下发光的金币，祝各位在深渊里做个好梦。”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_groom_orc_chef: Object.freeze({
    treeId: 'isekai_dialogue_groom_orc_chef',
    npcId: 'npc_groom_orc_chef',
    aliases: Object.freeze(['groom', '格鲁姆', '友善半兽人厨师格鲁姆', '半兽人面包师格鲁姆']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_01_golden_country_chef',
    locationHintZh: '迷宫三层沉没石窑面包房与苍风商道交界茶棚',
    speakerNameZh: '友善半兽人厨师格鲁姆',
    speakerTitleZh: '岩洞石窑乳酪匠',
    honorificGreetingZh: '身高八尺、系着雪白亚麻围裙的魁梧半兽人见你们没有拔剑相向，欢喜得放下两米长的木制披萨铲，用蒲扇般的大手擦净面粉向你们抱拳：“贵客莫怕！格鲁姆这里没有狼骑弯刀，只有刚出石窑的热麦饼和拉丝老奶酪！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_groom_hearth_pizza_or_golden_wheat',
        triggerFlags: Object.freeze([
          'lore_saga01_golden_country_almanac_read',
          'saga_01_golden_country_chef_completed',
          'saga_12_hearth_fire_lit'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_23_orc_aged_cheese_monster_meat_hearth_pizza',
          'dm_recipe_13_dryad_flower_bud_orc_cheese_gratin',
          'recipe_62_nomad_mare_cheese_truffle_flatbread',
          '奶酪'
        ]),
        triggerRelics: Object.freeze(['relic_golden_kingdom_everfull_spoon']),
        echoBannerZh: '与五层黄金乡金穗冬麦种及半兽人洞穴陈年奶酪石窑烘焙技艺遥相呼应',
        dynamicOpeningZh:
          '格鲁姆鼻头一耸，硕大的绿耳朵惊喜地抖了抖，盯着你行囊里的五层黄金乡金穗麦粉与洞穴蓝纹乳酪香双眼放光：“天老爷！这股晒足了辉光苔藓暖意、还带着火山矿泉甜味的金穗原麦粉……你们到过第五层雷蒙老爷子的黄金乡田庄了？！雷蒙老总厨上回托人捎来半块百年老酵头，就差这把高筋金穗麦粉来烤真正的『岩洞陈酪石窑大圆饼』啦！”',
        hiddenChoice: Object.freeze({
          id: 'echo_groom_exchange_starter_yeast',
          labelZh: '赠金穗麦请教熟酪法',
          skill: '求生',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_groom_peace_bakery_founded'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '三层拱廊拐角飘来令人食指大动的焦香麦味与浓郁乳酪香。断了一截左獠牙的高大半兽人正小心翼翼地往红砖穹顶石窑里推送一张铺满火蜥蜴腊肠、走路菇薄片与厚厚金黄奶酪的圆麦饼。瞧见冒险者靠近，他连忙退后半步摊开空无寸铁的双手：“别砍我的窑！我早就脱离西北赤牙铁颚督军的劫掠营了！铁颚督军说抢别人的粮仓最快，可我娘临终前教过我——抢来的冷麦子噎嗓子，自己养酵母、烤得鼓起金泡的热面饼，才能让仇人坐下来一块儿喝汤！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'taste_cave_cheese_pizza',
            labelZh: '入座尝块陈酪熏肉饼',
            skill: '游说',
            dc: 10,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_redfang_defection',
            labelZh: '询问他脱离战团之由',
            skill: '洞悉',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '祝石窑火旺，点头告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '咔嚓一声脆响，烤得微焦酥脆的饼边裹着滚烫绵长的咸香拉丝奶酪入口，火蜥蜴尾脂的辛香与大蒜番茄酱在舌尖炸开！格鲁姆乐得憨厚直搓手：“好吃吧！你们人类总以为半兽人只会生啃焦肉，其实荒原岩洞恒温潮湿，最适合拿野生牦牛与牛头人牧场的鲜乳窖藏三年，让迷宫特有的青绿孢子自然长进奶酪纹路里！再按雷蒙老总厨指点的法子，把紧实的野兽熏肉剁碎用果酒香料煨软铺在饼面上，连最挑嘴的白桦城学者吃过都赞不绝口呢！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_redfang_from_a',
            labelZh: '边吃饼边听离团经过',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '付足饼钱夸赞手艺好',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '格鲁姆摸了摸左嘴角那截断牙，神色黯然了一瞬：“三年前铁颚督军听信烬冠黑袍祭司的蛊惑，把部落酿酪的铜锅全砸了熔成狼骑箭簇，逼大伙儿去抢苍风牧民的过冬粮。我护着奶奶留下的百年老酵头不肯交，被督军一拳打断獠牙赶出营地，一路逃进迷宫三层这间沉没旧磨坊。幸好流亡至此的雷蒙老爷子和过路矮人石匠没嫌弃我是半兽人，帮我修好了这座塌了一半的红砖石窑。现在不管是矮人矿工、人类斥候还是蕈人信使，路过这儿只要闻见麦香，都会放下刀盾歇上一会儿。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_cheese',
            labelZh: '请教岩洞奶酪焗烤法',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '勉励他守好石窑，道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_groom_aged_cheese_ration_pack',
        textZh:
          '格鲁姆捧着那袋沉甸甸的五层金穗冬麦种，眼角泛起泪花，转身从地窖最深处抱出一整轮封着红蜡的三年陈酿洞穴黄金乳酪切下一大块塞进你包里：“雷蒙老爷子说过，刀剑只能劈开城门，热麦饼和好奶酪才能缝合世仇！等地上打完了仗，我想去苍风驿道和鸦冠城交界处开一家谁都能进门喝热汤的石窑面包驿，到时候你们全队来吃一辈子都免单！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收下陈年乳酪约捧场',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '格鲁姆挥着大木铲憨笑叮嘱：“烤饼冷了别硬啃，架在盾牌背面往篝火上烘十息就又拉丝啦！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_mist_witch_vivian: Object.freeze({
    treeId: 'isekai_dialogue_mist_witch_vivian',
    npcId: 'npc_mist_witch_vivian',
    aliases: Object.freeze(['vivian', '薇薇安', '迷雾女巫薇薇安', '草药女巫薇薇安', 'npc_herbalist_vivian_echo']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_07_mandrake_midnight_choir_earmuffs',
    locationHintZh: '迷雾草泽蒸汽冷凝药庐与迷宫三层铸铁玻璃花房',
    speakerNameZh: '迷雾女巫薇薇安',
    speakerTitleZh: '草泽花房草药师',
    honorificGreetingZh: '头戴缀有干枯薰衣草与蜂蜡绒球尖顶帽的草药女巫抬起眸子，嗅见你身上清雅的苦艾与锡兰红茶香，唇角弯起一抹狡黠笑意：“难得见着不拿拴狗绳、而是带着茶香进花房的聪明旅人。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_vivian_earmuffs_pip_or_mandrake_dish',
        triggerFlags: Object.freeze([
          'lore_saga07_mandrake_earmuff_notes_read',
          'saga_07_pip_helped',
          'saga_07_earmuffs_and_tea_ready',
          'saga_07_mandrake_midnight_choir_earmuffs_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_04_mandrake_cockatrice_thick_stew',
          'dm_recipe_10_mandrake_giant_bat_crispy_tempura',
          '曼德拉'
        ]),
        triggerRelics: Object.freeze(['relic_saintess_morning_dew_chalice']),
        echoBannerZh: '与三层玻璃花房《根茎共鸣声学札记》、冒失药徒皮普与温柔红茶采收法遥相呼应',
        dynamicOpeningZh:
          '薇薇安一眼瞥见你腰间挂着的双层蜂蜡绵羊绒隔音耳罩与竹篮里酣睡未醒的饱满曼德拉须根，拍手轻笑出声：“哎呀，看来你们不仅救了路口那个照旧药典拿大黄狗硬拔草、把自己震成斗鸡眼的傻小子皮普，还真照我的三层花房手札煮了蜂蜜锡兰奶茶！瞧这根须晶莹饱满的成色，没有半点惊恐抽干的木柴味，连托比亚斯老先生的解石药汤都够配十副啦！”',
        hiddenChoice: Object.freeze({
          id: 'echo_vivian_acoustic_botany_secret',
          labelZh: '请教子夜曼德拉草理',
          skill: '自然',
          dc: 11,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_vivian_choir_tea_blessing'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '温润的草药水雾在铸铁玻璃穹顶下缓缓流转，薇薇安正用银剪修剪苗床边缘的薄荷叶，桌上并排摆着两副夹着金黄蜂蜡片的厚羊毛耳罩和一壶冒热气的蜂蜜奶茶。“外头那些半吊子炼金术士写了三百年的黑心药典，非说拔曼德拉草得拿绳子拴在饿狗脖子上硬拽——也不想想，换作你半夜睡得好好的被人揪着头发拔出被窝，你能不扯开嗓子惨叫吗？一受惊吓，曼德拉草九成的安神药汁都会瞬间回缩变成苦木头，纯粹是害狗又毁药！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_milk_tea_harvest',
            labelZh: '请教耳罩配红茶采药',
            skill: '自然',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_mistfen_and_abbey',
            labelZh: '询问药社与修院近况',
            skill: '医术',
            dc: 12,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '轻声道谢莫惊扰苗床',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '薇薇安拎起银茶壶示范了一个优雅的环浇手势：“曼德拉草每逢子夜合唱，其实是在借三千赫兹的高频声波互相测定土壤湿度与地脉魔素。我的双层蜂蜡夹心绵羊绒耳罩正好能滤掉这段震伤耳膜的谐波，却不耽误听见同伴说话；再顺着叶心缓缓浇下半杯四十度的野蜂蜜锡兰奶茶，单宁酸与糖分会令它们舒舒服服地醉倒酣睡，自己松开须根滑出泥床——这样只剪取外圈自然分蘖的副根，主株放回温床还能再唱一百年摇篮曲呢！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_abbey_from_a',
            labelZh: '追问草浆救治石伤理',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '赞叹草药巧思，告退',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '薇薇安轻轻叹息，眼神添了几分敬意：“早年沉钟修道院被那群敛财秘仪派把持时，竟污蔑我们草泽女巫是异端；直到莱拉·烬烛那姑娘带着苦艾修女玛格达亲自蹚过泥沼求药救矿工，百年隔阂才算化开。温柔采收的曼德拉金浆既有极强的神经镇静力，能压住深渊噬梦夜魔的精神魅惑，又是托比亚斯老先生调配鸡蛇兽解石膏的核心引子。至于雷蒙老御厨拿嫩茎裹薄面浆下油锅酥炸……虽然去尽了苦涩只剩清甜脆嫩，也切记不可贪嘴多食！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_earmuffs',
            labelZh: '讨教蜂蜡耳罩夹层法',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下酥炸嫩茎莫贪嘴',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_vivian_mandrake_tranquility_sachet',
        textZh:
          '薇薇安亲手将一袋封有蜜浸曼德拉金丝与锡兰茶芽的随身清心香囊系在你的腰带上：“能听懂根茎夜曲、又不忍伤及生灵的旅人，理当受整片草泽与花房的庇佑。佩着这枚『安神清心茶囊』，无论下到四层面对拨弦噬梦夜魔，还是直面裂冠深渊的狂乱低语，你们的心神都将澄澈如镜！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '佩好清心茶囊，辞行',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '薇薇安朝你们眨了眨眼：“路上再碰见皮普和他那条大黄狗，记得提醒他别把狗耳罩戴反喽！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_chef_raymond_goldenspoon: Object.freeze({
    treeId: 'isekai_dialogue_chef_raymond_goldenspoon',
    npcId: 'npc_chef_raymond_goldenspoon',
    aliases: Object.freeze([
      'raymond',
      '雷蒙',
      '流亡御厨雷蒙',
      '雷蒙·金勺',
      '前首席御厨长雷蒙·金勺'
    ]),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_01_golden_country_chef',
    locationHintZh: '鸦冠官道驿站暗哨茶棚与迷宫五层沉没黄金乡大烤炉前',
    speakerNameZh: '流亡御厨雷蒙',
    speakerTitleZh: '前王都御厨总管',
    honorificGreetingZh: '鬓发如霜却腰背笔挺的老御厨停下手中剔骨小刀，打量着你们行囊上沾染的深层地热麦香，浑浊却明亮的眼眸里闪过一丝久违的暖意：“诸位行路辛苦，灶上刚煨好一盅不掺半点官场杂味的清汤，请入座润润喉吧。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_raymond_hundred_flavors_herbal_recognition',
        triggerFlags: Object.freeze([
          'lore_saga01_golden_country_almanac_read',
          'lore_saga01_mushroom_broth_treatise_read',
          'lore_saga01_mill_spice_diary_read',
          'lore_saga01_royal_spice_ledger_read',
          'saga_01_node_5_golden_country_banquet',
          'saga_01_golden_country_chef_completed',
          'read_hundred_flavors_herbal'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_28_abyssal_labyrinth_full_monster_roundtable_hotpot',
          'dm_recipe_05_barometz_roast_chop_golden_apple_jam',
          'dm_recipe_19_minotaur_milk_golden_apple_bread_pudding',
          '百味魔物本草'
        ]),
        triggerRelics: Object.freeze([
          'relic_golden_kingdom_everfull_spoon',
          'relic_senshi_labyrinth_gourmet_codex'
        ]),
        echoBannerZh: '先于地下五层黄金乡农舍研读《百味魔物本草》，在驿站与流亡御厨雷蒙触发破镜相认',
        dynamicOpeningZh:
          '当你随口念出地下五层黄金乡农舍案头那卷《百味魔物本草》终章的批注——“甘露麦芽佐火蜥蜴尾脂文火慢熬，万物皆在大地循环之中”，正在官道驿站后厨低头切菜的白发老者浑身剧震，手中那柄磨去皇家徽记的剔骨刀当啷一声轻响停在砧板上！雷蒙猛地抬头望向你，眼眶瞬间通红，声音微颤却难掩狂喜：“这句手批乃是老夫亲笔留在五层田庄石案上的孤本，地上绝无外人知晓！你们……你们已经到过地下五层那片辉光金穗麦田了？！快进屋说话，老夫找了半辈子的知音终于从地底走回人间了！”',
        hiddenChoice: Object.freeze({
          id: 'echo_raymond_golden_country_reunion',
          labelZh: '出示食单密账与他相认',
          skill: '历史',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_raymond_herbal_reunion_unlocked'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '官道驿站僻静的石砌小灶房里（或五层地热田庄的临时联络点旁），一位披着洗得发白灰麻厨衣的白发老者正用隔水慢焙法烘烤几片赤金菌盖。松茸与甘露麦芽交织的奇香盈满斗室，刀起刀落间尽是四十年宫廷千锤百炼的宗师气度。“外头官府通缉榜上写老夫偷卖西域贡品藏红花，诸位若是为了那三十枚赏金而来，还容老夫把这锅给过路饥民熬的抗寒麦粥撤下猛火；若是循着香味来讨一碗热汤的，老夫这把老骨头随时奉陪。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_royal_poison_refusal',
            labelZh: '询问秋分夜宴拒毒事',
            skill: '洞悉',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_golden_country_gastronomy',
            labelZh: '请教他转修救荒食单',
            skill: '求生',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '饮尽热麦粥，抱拳告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '雷蒙抚摸着右手虎口厚厚的老茧，目光坦荡如铁：“厨师的汤勺是用来救命养人的，一旦沾了权贵的鸩毒，这辈子端起碗都会手抖。那晚内廷黑衣执事逼我往镇守北境四十年的老元帅熊掌羹里滴入无色苦杏蛇露，我当着他的面把毒瓶砸进灶膛，三尺青烟把试菜银针熏得漆黑！次日我便戴枷出城，唯独挂念御膳房里替我藏起柠檬汁进货密账的小徒弟克拉拉……只要那孩子平安，老夫这顶宫廷金冠不要也罢！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_golden_country_from_a',
            labelZh: '听他讲五层田庄见闻',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '应允照看徒弟克拉拉',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '谈及地下风物，老御厨苍老的脸上焕发出少年般的光彩：“起初我抱着必死之心走入深井古窟，谁知在二层水车磨坊喝到了一碗老磨工手撕鲜蕈熬的滚烫浓汤，不问贵贱官身，暖透了老夫半生寒凉！再往下走到第五层，更见识了三百年前沉降却靠辉光苔藓与火山温泉世代耕作的黄金乡田庄。边地百姓每逢霜灾便挨饿，若能把这套无毒化处理的地下魔物与耐阴金穗麦食谱编成《百味魔物本草》传遍四国，胜过做一万桌王宫寿宴！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_court_case',
            labelZh: '详询当年内廷毒瓶事',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '敬佩救荒宏愿，道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_raymond_golden_country_royal_feast_recipe',
        textZh:
          '雷蒙双手捧着你带回的黄金乡本草手批与洗清冤屈的柠檬汁密账，向你深深一揖到底，随即从贴身锦囊中取出一柄温润生辉的黄金小汤勺与《地脉晨曦盅》秘传火候卷递予你：“地底五层的麦浪与地上的炊烟，今日终于在诸位手中连成一线！老夫已在五层金穗田庄备下丰年石炉家宴，这页『御膳隔水锁鲜火候谱』便传授于你——往后诸位无论在何处支锅野炊，汤鲜味醇皆胜往昔！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '接过火候谱相约同庆',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '雷蒙微笑着替你添满行军水囊的热麦茶：“好汤不怕晚，但愿天下掌勺人皆无需再试银针之毒。”',
        choices: Object.freeze([])
      })
    })
  }),


  npc_lorelei_wandering_diva: Object.freeze({
    treeId: 'isekai_dialogue_lorelei_wandering_diva',
    npcId: 'npc_lorelei_wandering_diva',
    aliases: Object.freeze(['lorelei', '罗蕾莱', '游吟歌姬罗蕾莱', '歌姬罗蕾莱']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    locationHintZh: '灰帆白鸥港栈桥酒馆与迷宫四层半沉旅舍星辉露台',
    speakerNameZh: '游吟歌姬罗蕾莱',
    speakerTitleZh: '海港巡游歌姬',
    honorificGreetingZh: '怀抱珍珠母贝竖琴的蓝发歌姬轻轻拨出一串清泉般的泛音，望向你们历经风霜却默契十足的队伍，眼波流转：“我在四方驿站听过不少佣兵团的脚步声，唯有你们走近时，像一首四声部早已合拍的叙事长诗。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_lorelei_hometown_musicbox_or_hotpot_vigil',
        triggerFlags: Object.freeze([
          'saga_12_nightmare_banished',
          'saga_12_four_companions_campfire_hotpot_memories_completed',
          'saga_02_photo_epigraph_read'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_24_undine_mana_spring_kraken_sucker_stew',
          'recipe_16_emerald_moonlight_koi_clear_soup'
        ]),
        triggerRelics: Object.freeze([
          'relic_isekai_hometown_lullaby_musicbox',
          'unappraised_relic_crystal_music_box',
          '八音盒'
        ]),
        echoBannerZh: '已鉴定的《异界故乡摇篮曲八音盒》与罗蕾莱的珍珠竖琴合奏出三百年前的樱花雨旋律',
        dynamicOpeningZh:
          '当你打开行囊中那只已鉴定的《异界故乡摇篮曲八音盒》，水晶音梳拨动出清澈空灵的五声音阶时，罗蕾莱猛地按住琴弦，湛蓝眼眸中泛起晶莹水光！她几乎不假思索地拨动竖琴精准和弦，柔声哼唱出一段连她自己都只在祖母遗谱残页见过的无词副歌：“就是这段旋律！三百年前那位黑发学者星野在观星台思念故乡时哼唱的『樱花摇篮曲』……原来那只失落在地底书斋的水晶八音盒，真的被你们平安带回月光下了！”',
        hiddenChoice: Object.freeze({
          id: 'echo_lorelei_compose_cinder_and_cauldron_epic',
          labelZh: '邀她以八音盒谱长歌',
          skill: '游说',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_lorelei_hundred_year_ballad'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '四层半沉旅舍的露台外流淌着荧光瀑布的微蓝星芒，半海妖血统的游吟歌姬罗蕾莱正用银调音扳手校准竖琴，替刚吃饱热汤的探险队驱散噬梦夜魔残留的阴霾。“南海的黑帆海妖拿歌声引船撞礁，我外祖母却教我拿歌声替迷路的水手与地下行者记路。你们知道吗？这片大陆最好听的曲子从来不在王宫歌剧院，而在断剑冢雨夜无声的擦碑风里、在三层玻璃花房午夜的四声部草叶轻哼里，也在四层厨房那口咕嘟冒泡的鸳鸯铁锅旁。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_siren_counter_melody',
            labelZh: '请教清心转调破幻音',
            skill: '奥术',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_collected_ballads',
            labelZh: '倾听她采风所得轶事',
            skill: '历史',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '往琴盒放枚银币离去',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '罗蕾莱指尖滑过琴弦，奏出一道令人眉心顿觉清凉的泛音和弦：“盘踞四层的噬梦夜魔梅菲斯其实胆小得很，它最擅长挑饥肠辘辘、彼此猜忌的疲惫小队下手，把每个人心里最痛的旧伤放大成刺耳杂音。可只要队伍围着一口滚烫铁锅分吃过同一勺热汤、把后背踏踏实实交给过彼此，心律就会像大三和弦一样稳固——夜魔弹得断琴弦也撬不开半点缝隙！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_ballads_from_a',
            labelZh: '打听各地奇闻与鲁特',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下清音破障理，道谢',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '罗蕾莱掩唇轻笑：“碎石驿的鲁特小哥总爱把英雄唱得身高九尺、不食人间烟火；我倒更爱记那些带着烟火气的真事儿——比如为十二名石化骑士磨了四十年镜子的盲眼托比亚斯，比如用八斤青铜母铃在白毛风里跟着一只金角小兔子救人的巴图驼首，还有把下水道翠玉史莱姆宠成王都净水功臣的青衫小官莱纳斯。等你们把北山深渊那桩大案子了结了，可得让我把你们偷吃锅底蟹腿的趣事也写进副歌里！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_melody',
            labelZh: '再听一曲静心竖琴音',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '笑请她落笔留情，作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_lorelei_starlight_ballad_inspiration',
        textZh:
          '水晶八音盒与珍珠竖琴尾音交融如星河落瀑，罗蕾莱将一页亲手誊写并附有海妖祝福音符的《灰星与铁锅交响初稿》赠予你：“三百年前异乡游子的思念，今日化作了守护这片大陆的勇气。愿这曲星光激励常伴你们左右——百年之后，无论四国酒馆还是地下黄金乡的麦田，孩子们都会唱起你们的名字！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收好曲谱初稿，致礼',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '罗蕾莱轻拨琴弦送行：“愿风替你们传讯，愿篝火永远暖着下一段诗行。”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_clara_sous_chef: Object.freeze({
    treeId: 'isekai_dialogue_clara_sous_chef',
    npcId: 'npc_clara_sous_chef',
    aliases: Object.freeze(['clara', '克拉拉', '副司膳克拉拉']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_01_golden_country_chef',
    locationHintZh: '鸦冠官道驿站阁楼暗室',
    speakerNameZh: '副司膳克拉拉',
    speakerTitleZh: '前御膳房司膳',
    honorificGreetingZh: '年轻女厨师警惕地透过门缝看清你们并无内廷黑衣卫徽记，才轻轻松开握着擀面杖的手：“嘘，快进来掩上门，外头巡街税吏还在查御膳房旧人。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_clara_raymond_safe_in_golden_country',
        triggerFlags: Object.freeze([
          'lore_saga01_mill_spice_diary_read',
          'lore_saga01_golden_country_almanac_read',
          'saga_01_heard_tavern_ballad',
          'isekai_echo_raymond_herbal_reunion_unlocked'
        ]),
        triggerDishes: Object.freeze(['dm_recipe_01_scorpion_walking_mushroom_slime_hotpot']),
        triggerRelics: Object.freeze(['relic_golden_kingdom_everfull_spoon']),
        echoBannerZh: '碎石驿《金勺流放曲》暗号与迷宫水车屋/黄金乡平安喜讯令克拉拉破涕为笑',
        dynamicOpeningZh:
          '一听你哼出碎石驿鲁特所唱的《金勺流放曲》暗号，并告知雷蒙师父不仅在深井五层金穗田庄平安落脚、更亲手编纂出济世救荒的《地下食材手册》，克拉拉双手捂住嘴，滚烫泪珠夺眶而出：“师父真的还活着，而且还在开开心心地掌勺钻研新菜！谢天谢地……我藏在阁楼梁上的这本柠檬汁密写《拒毒贬谪密账》，总算等到能替师父堂堂正正洗刷冤屈这一天了！”',
        hiddenChoice: Object.freeze({
          id: 'echo_clara_handover_lemon_ledger',
          labelZh: '烘显密账替雷蒙正名',
          skill: '调查',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_clara_ledger_authenticated'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '官道驿站堆满干草捆的逼仄阁楼里，身穿素布围裙的年轻女司膳正借着小铜灯烘烤一页看似空白的羊皮纸，微黄字迹随热力隐隐浮现。“两个月前秋分夜宴，雷蒙师父宁可被削去金勺枷号流放，也绝不肯按内廷黑衣执事的密令往老元帅汤里下毒。他临出城门前悄悄塞给我半瓶西域柠檬汁写的进货底账，只叮嘱我活下去，自己却背着旧香料匣走进了碎石峡谷底下的大迷宫……不知他老人家在底下有没有热汤喝。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_lemon_cipher',
            labelZh: '稳住烛火查密账毒源',
            skill: '调查',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_raymond_teaching',
            labelZh: '请教银针验毒与刀工',
            skill: '医术',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '嘱她锁好暗门，告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '焦褐字迹在羊皮纸上清晰显现，克拉拉指着一行批号咬牙道：“看！『灰斑苦杏蛇露三钱，提调自裂冠秘铸司暗库』——逼师父下毒的内廷执事根本与北山那伙邪教穿一条裤子！他们怕北境老元帅察觉边防冷铁走私亏空，才想借御膳杀人灭口，反过来拿盗卖藏红花的脏水泼在师父头上！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_knife_from_a',
            labelZh: '继续请教验毒提鲜法',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下内廷旁证退下楼',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '克拉拉取出一双擦得雪亮的纯银试菜长箸：“师父常教导我们，凡是魔物或深山奇蕈，毒腺必聚于苦胆与冠脉交汇处。下锅前先以温盐水加一撮鼠尾草浸一刻钟，银箸探入不变灰黑，便可放心烹调。你们若真在迷宫深层遇见师父，请一定告诉他——御膳房十二名徒弟没一个投靠黑衣执事，大家都在等他回来！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_ledger',
            labelZh: '再核对密账执事印鉴',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '应允替她带平安口信',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_clara_royal_silver_chopsticks_and_sage',
        textZh:
          '克拉拉郑重将烘显完整的密账副本封入油布信筒，又把珍藏的御膳辟毒银箸与整包顶级岩盐鼠尾草双手奉上：“有诸位居中串联地上地底，师父的清白与《百味魔物本草》定能同耀天下！这双辟毒银箸赠予你们，今后解剖处理任何高危魔物食材皆可稳操胜券！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收妥密账护送克拉拉',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '克拉拉在门后轻声叮嘱：“见到雷蒙师父，千万提醒他天凉别忘了护住老寒腿！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_kesso_vale: Object.freeze({
    treeId: 'resident_dialogue_kesso_vale',
    npcId: 'npc_kesso_vale',
    lexiconKey: 'npc.kesso_vale',
    aliases: Object.freeze(['kesso', 'kesso_vale', 'npc_kesso_vale', '凯索']),
    category: 'independent_town_resident',
    linkedSagaId: 'saga_06_dullahan_seventh_general_oath',
    homeCityId: 'city.frostgate',
    locationHintZh: '铁棘边疆古驿断桥旧税卡石亭',
    speakerNameZh: resolveTerm('npc.kesso_vale'),
    speakerTitleZh: '铁棘旧关税官',
    honorificGreetingZh: '冷雨顺着旧税卡石檐滴落，披着洗白边军旧大氅的老关税官凯索按亮风灯，看清你胸前的公会徽记后微微颔首：“夜路湿滑，过桥请出示关防路引……能平安见到关内旅人，甚好。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_caius_silver_lily_spur_and_vestry_vow',
        triggerFlags: Object.freeze([
          'lore_saga06_barrow_keeper_note_read',
          'lore_saga06_dullahan_vestry_vow_read',
          'saga_06_lily_spur_verified',
          'saga_06_liturgy_learned',
          'saga_06_insignia_recovered'
        ]),
        triggerDishes: Object.freeze(['dm_recipe_09_exorcism_holy_spice_wraith_ward_veggie_soup']),
        triggerRelics: Object.freeze([
          'relic_saintess_morning_dew_chalice',
          'relic_sealed_hero_holy_sword_dawn_fragment',
          'silver_lily_spur',
          '白百合银马刺',
          '白百合圣骑士团长遗誓银徽'
        ]),
        echoBannerZh: '《白百合银马刺》与旧哨所《封闸军令》呈交断桥税卡，助旧关税官凯索洗清戍卫营百年冤名',
        dynamicOpeningZh:
          '当你取出擦拭雪亮的《白百合银马刺》与沉没哨所暗龛里的封闸军令原件时，鬓如霜雪的旧关税官凯索双手微颤，小心接过铜印核对齿痕，眼眶骤然通红：“双叶白百合钢印与三十一名戍卒画押分毫不差！当年后方贪墨军饷的军需官诬陷第三十一戍卫营弃关叛逃，我祖孙三代守在这座废税卡查档缉证，今天终于能替地底忠魂把抚恤清册堂堂正正呈上霜关城头了！”',
        hiddenChoice: Object.freeze({
          id: 'echo_caius_century_relief_liturgy',
          labelZh: '奉还马刺核销清册',
          skill: '历史',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_caius_century_vigil_fulfilled'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '铁棘边疆断桥风冷雨急，废弃多年的旧税卡石亭里却点着一盏不灭的防风铜灯。旧关税官凯索正用油布细心擦拭石碑上模糊的戍军阵亡名录，身旁铁匣里锁着泛黄的边关过境税册。“这道断桥税卡早在裁撤旧驿道时就停了俸禄，是我自个儿留下来看守税档碑刻的。外头野匪编造鬼话吓唬商旅别走旧桥，无非是怕有人翻出当年第三十一戍卫营断后封闸的真账本。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'observe_wiping_pedestal',
            labelZh: '询问戍卫营封闸旧案',
            skill: '历史',
            dc: 12,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'tell_villages_are_safe',
            labelZh: '告知关内麦田皆安稳',
            skill: '游说',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '向老税官致意，退入雨幕',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '凯索翻开包裹油纸的旧关防册，沉声道：“昔年深渊裂口暴涨，第三十一戍卫营三十一名弟兄为掩护边民撤过断桥，从旧礼拜堂内侧熔死了青铜巨闸。谁知克扣冬衣军粮的军需官为掩盖亏空，竟将整营阵亡将士谎报为临阵叛逃，连遗属抚恤都一笔勾销。不找回当年的银马刺印信，我凯索没脸闭眼。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'comfort_from_a',
            labelZh: '聊聊边地村镇的近况',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '应允留心旧印，肃然告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '听闻关内村落春麦丰收、古冢守墓老人仍在替无名戍卒添土，凯索紧锁的眉宇舒展开几分：“百姓有麦吃、边道不断炊，当年焊死闸门的弟兄们就没白流血。旧礼拜堂更衣室暗龛里应当还锁着他们联名签下的封闸军令，你们若往深井五层去，替老夫多留个神。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_vow',
            labelZh: '再核对银马刺徽记',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下旧堂线索，道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_caius_white_lily_eternal_aegis',
        textZh:
          '凯索提笔在百年悬案卷宗末端端正盖下铁棘边关骑缝红印，东方雨云恰裂开一线金光。老税官双手奉上一枚祖传《白百合守关铁印》：“冤册既清，三十一忠魂今日正式归列铁棘英烈祠！凭此守关铁印通行边疆各卡，边军袍泽皆视诸位为上宾！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收好守关铁印，拱手辞行',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '雨夜断桥石碑洁净无尘，旧税卡的黄铜风灯在边塞晨风中稳稳亮着。',
        choices: Object.freeze([])
      })
    })
  }),

  npc_caravan_master_batu: Object.freeze({
    treeId: 'isekai_dialogue_caravan_master_batu',
    npcId: 'npc_caravan_master_batu',
    aliases: Object.freeze(['batu', '巴图', '双峰驼商首巴图', '驼首巴图']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    locationHintZh: '苍风敕勒驼驿山口与迷宫三层北坡雪线升降井畔',
    speakerNameZh: '双峰驼商首巴图',
    speakerTitleZh: '苍风重驼大掌驼',
    honorificGreetingZh: '披着厚狼皮大氅的魁梧草原汉子拍了拍头驼脖颈下八斤重的青铜大母铃，洪亮笑道：“能在白毛风里走得这么稳当，诸位必是见过大风雪的硬骨头朋友，快来火盆边喝碗咸酥油茶！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_batu_almiraj_snowball_rescue',
        triggerFlags: Object.freeze([
          'lore_saga08_almiraj_cabin_diary_read',
          'lore_saga08_camel_snowstorm_code_read',
          'saga_08_snowball_message_received',
          'saga_08_almiraj_courier_camel_blizzard_rescue_completed'
        ]),
        triggerDishes: Object.freeze([
          'recipe_58_highland_yak_ghee_anti_frost_miasma_soup',
          'dm_recipe_16_almiraj_herb_cutlet_golden_curry'
        ]),
        triggerRelics: Object.freeze(['relic_fenrir_familiar_oath_collar']),
        echoBannerZh: '三层冰封猎人木屋炭笔日记与金角一角兔信使“雪团”的雪山奇迹救援遥相呼应',
        dynamicOpeningZh:
          '巴图头驼双峰毛毯间突然探出一颗毛茸茸的雪白小脑袋，额顶螺旋金角闪闪发亮的一角兔“雪团”认出你的气息，欢快地蹦到你肩头蹭了蹭！巴图眼眶微热，哈哈大笑着用宽厚手掌拍响胸膛：“雪团这小家伙可从不随便亲近外人！你们在三层冰封木屋找到卢卡斯那帮受困测绘员的炭笔日记了吧？要不是你们帮忙护住北坡竖井绞盘，光靠老子这五峰重驼和八斤青铜母铃，哪能把六个活人全须全尾从冰渊里拽上来！”',
        hiddenChoice: Object.freeze({
          id: 'echo_batu_transcontinental_camel_bell_pact',
          labelZh: '商定雪线避难补给道',
          skill: '求生',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_batu_golden_carrot_post'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '风雪呼啸的山口石驿内，五峰体格雄健的苍风双峰重驼正卧在背风草垫上反刍，领头老驼颈下挂着一口厚重扁圆的青铜大铃，鞍袋旁还蹲着一只左耳包着干净纱布、额生寸许金角的雪白一角兔。巴图往铜壶里撒了一把砖茶与岩盐：“外行商队遇上凛冬暴风雪只晓得摇清脆小银铃，风一刮十步外就听不见影儿！唯有咱们敕勒祖传的八斤低音青铜母铃，『咚——咚——』一响能穿透三丈厚积雪直传进地下三层竖井！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_almiraj_messenger',
            labelZh: '询问金角信使兔来历',
            skill: '自然',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_camel_logistics',
            labelZh: '请教双峰重驼编队法',
            skill: '求生',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '饮尽热酥油茶，辞行',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '巴图粗糙的大手温柔摸了摸小兔子的金角，满脸自豪：“别看一角兔在低阶魔物图鉴里被写成只会顶人脚踝的小野兽，雪山猎人谁敢伤它们半根毫毛，全驼帮都跟谁急！上回北坡大雪崩封死了迷宫三层通风竖井，测绘队六个人困在底下冰封木屋断了粮，正是『雪团』顺着兔子洞来回钻了三趟送干酪块，最后顶着白毛风跑到山口咬住我的皮靴报信！但凡有它在头驼脑门上拿金角破雾引路，再凶的雪暴也迷不了道！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_camels_from_a',
            labelZh: '请教低音母铃行军规',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '喂雪团半根萝卜道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '巴图拍了拍头驼厚实的双峰：“骏马跑官道虽快，进了戈壁流沙和齐膝深雪就寸步难行；咱们苍风双峰重驼蹄掌宽如圆盘，单驼稳驮两百斤冷铁锭外加三捆救生炭火，爬三十度碎石陡坡连气都不喘！只要头驼母铃定准六十息一响的步频，后头二十峰副铃骆驼闭着眼都能踩进同一个脚印里。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_snowball',
            labelZh: '听听修缮避难屋打算',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下低音母铃号，出发',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_batu_bronze_camel_pass_and_ghee',
        textZh:
          '巴图郑重解下腰间一枚微缩低音青铜副铃通行牌递到你手中，雪团也欢快地用金角顶了顶你的手背：“从今往后，你们就是苍风百峰驼帮与金角兔驿的生死兄弟！凭这枚青铜副铃牌，全大陆各驿站调遣驮兽与重驼皆享盟友特权，三层冰封木屋的炭火干酪永远为你们满仓备齐！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '佩妥副铃通行牌启程',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '沉稳浑厚的“咚——咚——”青铜母铃声在雪谷回荡，巴图高声送别：“风雪大时贴着驼铃低音走，绝不会踏空！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_water_officer_linus: Object.freeze({
    treeId: 'isekai_dialogue_water_officer_linus',
    npcId: 'npc_water_officer_linus',
    aliases: Object.freeze(['linus', '莱纳斯', '水务司青衫官莱纳斯', '水务官莱纳斯']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_09_slime_aqueduct_purification_project',
    locationHintZh: '晨辉王都下城引水渠井台与迷宫一层半沉古染坊滤水池',
    speakerNameZh: '水务司青衫官莱纳斯',
    speakerTitleZh: '王都水务司主理',
    honorificGreetingZh: '挽着青衫袖口、怀里抱着一只装着薄荷绿小史莱姆玻璃水缸的年轻技术官推了推眼镜，热情招呼道：“来得正好！瞧这缸经翠玉史莱姆滤过三遍的暗渠泉水，清甜度连上城贵族庄园的深井都比不上！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_linus_dyeworks_report_and_slime_cuisine',
        triggerFlags: Object.freeze([
          'lore_saga09_slime_purification_report_read',
          'saga_09_acid_pipe_sealed',
          'saga_09_black_sludge_purged',
          'saga_09_slime_aqueduct_purification_project_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_07_chilled_slime_jelly_honey_nectar',
          'recipe_43_thunder_spicy_mapo_slime_tofu'
        ]),
        triggerRelics: Object.freeze(['scroll_isekai_familiar_slime_pact']),
        echoBannerZh: '迷宫一层半沉染坊《四十缸胶质消化酶实验录》与王都翠玉史莱姆净水保护令遥相呼应',
        dynamicOpeningZh:
          '莱纳斯一见你取出一层半沉染坊那四十组分解重金属铅毒的原始化验手稿、且已封死偷排强酸废液的私铸铅管，激动得差点把玻璃缸里咕噜吐泡泡的薄荷绿小史莱姆举过头顶：“铁证齐了！我就知道腐蚀下水道铁栅栏的罪魁祸首是私设炼金坊排出的黑泥怪，绝不是咱们温顺爱干净的翠玉史莱姆！上城那些闹着要雇佣兵烧光史莱姆的老爷们，这回看了四十缸实测数据全傻眼啦！”',
        hiddenChoice: Object.freeze({
          id: 'echo_linus_emerald_filter_core_gift',
          labelZh: '敲定暗渠麦麸饲槽策',
          skill: '自然',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_linus_aqueduct_harmony'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '下城石砌水井旁围了不少提桶主妇，青衫书生模样的水务小官莱纳斯正把一勺浑浊油污水倒进玻璃大缸——缸底那团晶莹剔透如祖母绿果冻的小史莱姆慢吞吞滚了一圈，不消十息，缸中水竟变得清澈见底！莱纳斯仰脖子咕咚喝下一大口，擦擦嘴角慷慨陈词：“诸位街坊亲眼瞧见了！翠玉史莱姆不咬人、不蚀铁，专吃水里的油脂腐叶与重金属毒垢；把它们当害兽剿灭，才是自毁王都百年水脉！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_slime_vs_black_sludge',
            labelZh: '请教净水软泥分辨法',
            skill: '自然',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_sunken_dyeworks_history',
            labelZh: '打听一层古染坊来历',
            skill: '调查',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '夸赞水务官实干，离开',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '莱纳斯轻轻戳了戳玻璃壁，小史莱姆欢快地晃成一颗爱心形状：“区别可太大了！天然翠玉净水软泥能将污渠里的矿渣浊泥裹成细砂沉底，滤出甘冽清泉，每逢春季还会蜕下一层澄澈柔韧的薄胶衣——城里大酒楼常将它晒干切丝拌入凉菜，爽滑得紧！反观腐蚀铁栅的黑泥怪，根本是非法炼金作坊偷排强酸铅汞催生出的毒物，害得小史莱姆替它们背了半辈子黑锅。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_dyeworks_from_a',
            labelZh: '追问古染坊手记下落',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下投喂炒麦麸窍门',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '莱纳斯推了推滑落的眼镜叹道：“百年前王都老染坊主本爷最先发现翠玉史莱姆能吃净茜草与明矾染液，特意砌了四十口对照陶缸记录数据。后来地壳微沉，整座染坊落入迷宫第一层北侧，与王都总暗渠刚好连通。我昨日在市政议会当堂连喝两罐滤净水，把卫队长都看呆了，可保守派议员非要看百年前那四十缸书面化验原稿才肯签发《翠玉史莱姆市政保护令》。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_slime_care',
            labelZh: '询问净水软泥谷物饵',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '应允留意古染坊手记',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_linus_emerald_slime_filter_nucleus',
        textZh:
          '玻璃缸里的翠玉史莱姆群落轻轻一颤，凝结出一枚澄澈如翡翠的天然滤水珠核滚入莱纳斯掌心。年轻水务官郑重将它镶入黄铜滤水壶嘴赠予你：“如今王都、灰港与铜砧山城都已立牌保护净水史莱姆，主妇们每天端着烤麦麸去渠口喂食！带着这枚纯化滤水珠核，你们在迷宫任何暗河取水饮用或熬汤，皆能化浊为甘、百毒不侵！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收妥滤水珠核，辞行',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '莱纳斯朝玻璃缸里撒了一撮香麦麸：“在迷宫里遇见薄荷绿的透明小家伙，劳驾绕一步别踩着它们呀！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_master_mason_ragna: Object.freeze({
    treeId: 'isekai_dialogue_master_mason_ragna',
    npcId: 'npc_master_mason_ragna',
    aliases: Object.freeze(['ragna', '拉格娜', '营造大匠拉格娜', '铜砧老石匠拉格娜']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    locationHintZh: '铜砧赤岩山城营造圣殿前廊与迷宫五层半沉石匠行会厅',
    speakerNameZh: '营造大匠拉格娜',
    speakerTitleZh: '铜砧首席女石匠',
    honorificGreetingZh: '额戴黄铜折光护目镜、双臂肌肉虬结的矮人女宗师用校准铜矩尺敲了敲石栏，爽朗笑道：“能不炸半块承重砖就走到这儿，总算不是杜林那种只会点黑火药的莽汉！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_ragna_unmovable_brick_blueprint_and_thorin',
        triggerFlags: Object.freeze([
          'lore_saga10_unmovable_brick_blueprint_read',
          'lore_v18_subterranean_houses_origin_read',
          'saga_10_golem_recalibrated',
          'saga_10_dungeon_cleaner_unmovable_brick_cipher_completed'
        ]),
        triggerDishes: Object.freeze(['dm_recipe_11_golem_garden_cabbage_stir_fried_mushroom_feet']),
        triggerRelics: Object.freeze(['relic_mad_archmage_dungeon_core_orrery']),
        echoBannerZh: '五层石匠行会厅《活体迷宫自愈砌体总图》与“清道夫不可移动石砖定律”完美闭合',
        dynamicOpeningZh:
          '拉格娜一把接过你从五层半沉石匠行会厅拓回的巴尔萨泽原版榫卯蓝图，激动得推高黄铜护目镜，对着光亮连声叫绝：“祖师爷在上！第七列燕尾榫拱心石『三轻两重』的检修密码居然真还管用！听说你们不仅没砸毁那尊因地震错位发狂的五号营造魔像，还用校准铜尺让它单膝跪地自己敞开了升降捷径？连昨天违规炸墙被没收折尺的杜林，都在三号失物招领龛领回工具改邪归正啦！”',
        hiddenChoice: Object.freeze({
          id: 'echo_ragna_architect_sunken_houses_secret',
          labelZh: '探讨拱托网护街之功',
          skill: '历史',
          dc: 11,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_ragna_master_builder_seal'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '矮人女大匠拉格娜正拿一把刻满微缩角度线的黄铜矩尺测量一块玄武岩燕尾砖，听见有人抱怨迷宫走廊“昨晚明明炸开一条近道，睡一觉起来石墙又严丝合缝长回原样”，她忍不住拍着石桌哈哈大笑：“闹鬼？闹什么鬼！那是三百年前初代总营造司巴尔萨泽定下的『迷宫一级承重砖不可移动铁律』！谁敢乱动剪力墙半块基石，藏在灰缝里的清道夫硅虫与营造魔像维护队半夜就得出动抢修，顺便把你们丢在现场的铁锹折尺擦干净归置到失物招领壁龛里！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_cleaner_golem_cipher',
            labelZh: '请教叩石开启拱门诀',
            skill: '调查',
            dc: 12,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_why_houses_intact',
            labelZh: '追问深井街巷完好由',
            skill: '历史',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '应允不毁承重墙，作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '拉格娜用铜尺柄在桌角叩出“哒、哒、哒——咚、咚”的清脆节拍：“听清了？三轻两重，敲在拱廊左起第七列刻有双燕尾暗纹的拱心石上！营造魔像听见这套监理口令，就会把你识别为持证入场的检修大匠，不仅不会举石锤砸你，还会乖乖侧移隔断墙露出一至五层的垂直施工捷径；对了，魔像背脊菜畦里种来吸湿固土的卷心菜长得水灵极了，只要替它清掉甲缝碎石，摘两颗炒走路菇脚掌也不算违章！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_houses_from_a',
            labelZh: '请教街巷缓降营造理',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '牢记拱心石叩门节拍',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '拉格娜神色肃穆，语气满含对先贤的崇敬：“这正是长湾海岸工程史上最了不起的跨界联手！三百年前旧王畿下方地壳因召唤裂隙濒临坍塌，异界学者星野算出了三十六处相位阻尼锚，而巴尔萨泽大师则指挥十万营造魔像在地底织出蜂巢状的弹性拱托网。三次大沉降发生时，地面的水车磨坊、玻璃花房、白百合礼拜堂乃至整片黄金乡麦田，就像放在升降托盘上的茶杯一样被一层层稳稳接住，连屋顶瓦片都没碎几块！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_keystone',
            labelZh: '确认校准石偶卡槽位',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '感佩先贤护民，告辞',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_ragna_deputy_architect_brass_square',
        textZh:
          '拉格娜将一把镌刻铜砧山城与巴尔萨泽双徽记的《副总营造师黄铜矩尺》郑重拍进你掌心：“连石偶七号都认你当了临时副总营造师，老娘自然也不能小气！带着这把铜矩尺，迷宫各层所有的清道夫升降回廊、歇脚茶龛与隐藏暗门皆向你小队绿灯敞开！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收妥黄铜矩尺，道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '拉格娜拉下护目镜继续雕凿拱石：“替我跟索林·铜须带个话，回山城时来营造殿喝两盅烈麦酒！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_retired_knight_colin: Object.freeze({
    treeId: 'isekai_dialogue_retired_knight_colin',
    npcId: 'npc_retired_knight_colin',
    aliases: Object.freeze(['colin', '科林', '退伍狮鹫骑士科林', '老骑士科林']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    locationHintZh: '晨辉王都皇家马厩向阳草坪与浮空岛古银龙遗灶台',
    speakerNameZh: '退伍狮鹫骑士科林',
    speakerTitleZh: '退伍翼骑百夫长',
    honorificGreetingZh: '空着左袖的老骑士正用单手温热毛刷梳理老狮鹫的雪白翎羽，见你靠近时步态端重、不惊扰坐骑，温和颔首致礼：“懂马厩规矩的旅人，白雪一向愿与你们亲近。”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_colin_cloud_roast_and_snowwhite',
        triggerFlags: Object.freeze([
          'lore_saga11_draconic_recipe_tablet_read',
          'saga_11_fallen_tablet_inspected',
          'saga_11_cloud_roast_cooked',
          'saga_11_sky_island_dragon_recipe_griffon_knight_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_17_hippogriff_keel_dumpling_clear_broth',
          'dm_recipe_18_griffon_marbled_sirloin_berry_reduction',
          'recipe_57_fruitwood_honey_oat_carrot_mount_ration'
        ]),
        triggerRelics: Object.freeze(['relic_sylph_windwalker_feather_mantle']),
        echoBannerZh: '金麦穗酒馆坠落菜谱碑、三层星象膳房古龙语译稿与老狮鹫“白雪”四十年的云端记忆重逢',
        dynamicOpeningZh:
          '你刚走近草坪，原本趴在软草垫上昏昏欲睡的二十八岁老白羽狮鹫“白雪”突然耸动鹰喙，金瞳骤然亮如晨星，扑扇着带伤的左翼欢快地拿大脑袋蹭你的行囊——那里头正装着按三层古龙语译稿在浮空岛封泥焖烤出的雷击松针蜜炙肉！独臂老骑士科林呆立当场，眼泪瞬间涌出眼眶：“这股雷击松针混着岩盐野蜜的焦香……四十年了！白雪，咱们四十年前在浮空岛古银龙残灶避风吃过的那口热肉，真的有人替咱们找回来啦！”',
        hiddenChoice: Object.freeze({
          id: 'echo_colin_feed_snowwhite_cloud_feast',
          labelZh: '喂老狮鹫听科林忆旧',
          skill: '求生',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_colin_skyknight_wing_crest'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '向阳草坪上洒满暖融融的日光，年迈的白羽狮鹫“白雪”安静地卧在干草垫上，左翼关节覆着御寒羊毛护垫。独臂老骑士科林将切得极细的嫩牛肉糜递到老搭档嘴边，白雪却只是恹恹地抿了一小口。科林轻叹一声摩挲着它的羽冠：“兽医说白雪年纪大了，旧伤寒气入骨，胃口一日不如一日……可我夜里总梦见四十年前北征霜骸雪岭归途，我俩被暴风雪困在两千尺浮空残岛上，循着一座古银龙留下的石烤炉余温吃到过的那块松针蜜炙肉。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_forty_years_ago_flight',
            labelZh: '轻抚白雪听云海旧事',
            skill: '洞悉',
            dc: 10,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_meteor_recipe_rumor',
            labelZh: '提起酒馆坠落焦石板',
            skill: '历史',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '祝老狮鹫早日康健',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '科林眼神温柔得像看自家老兄弟：“那场雪暴里霜骸巨魔的冰矛擦断了我的左臂，白雪硬是拿左翼替我挡下第二矛，驮着失血昏迷的我撞上那座浮空孤岛。岛中央有座古银龙留下的石砌穹炉，炉壁刻满我不认识的龙语，炉膛里却还焖着半块裹在湿陶泥里的松针蜜肉——敲开泥壳那瞬间，滚烫肉汁入口即化，驱散了我们满身寒毒。打那以后我试遍王都名厨也没能复刻出那种高空酥烂口感。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_fallen_tablet_from_a',
            labelZh: '印证焦石板龙语线索',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '应允寻回封泥炙肉方',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '科林眼睛猛地一亮：“你说掉进金麦穗酒馆、被神官当成末日天罚碑的那半块石头，边缘有雷击松针与焦蜜香？！错不了，定是盘踞浮空岛的双足飞龙撞塌了古龙石烤炉一角！我听坠星台的老学士提过，古银龙当年与旧王朝星术师交好，完整的《古龙语烹饪词根对照表》很可能随着当年的星象膳房一起沉进了迷宫第三层！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_snowwhite',
            labelZh: '查看白雪旧伤所需药材',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下两处线索，出发',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_colin_royal_griffon_wind_medallion',
        textZh:
          '白雪大口吞下温热酥烂的蜜炙肉，喉咙里发出久违的欢快呼噜声，左翼旧伤寒气随热力散尽，竟精神抖擞地振翅跃起三尺高！科林激动地擦去热泪，摘下胸前佩戴半生的《皇家第一翼骑兵金羽风向章》别在你披风上：“你们救活了白雪最后十年的云海岁月！今后皇家马厩所有陆空良驹与巡天狮鹫，皆视诸位为翼骑团最高荣誉同袍！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '佩好风向徽目送展翼',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '白雪亲昵地用羽翼轻拍你的肩头，科林单手抚胸行礼：“愿长空清风永远托举诸位的羽翼！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_customs_warden_giles: Object.freeze({
    treeId: 'isekai_dialogue_customs_warden_giles',
    npcId: 'npc_customs_warden_giles',
    aliases: Object.freeze(['giles', '贾尔斯', '灰港老巡检贾尔斯', '海关巡检贾尔斯']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_04_greysail_mimic_smuggling_case',
    locationHintZh: '灰帆白鸥港三号海关税库门廊与码头咸鱼市集',
    speakerNameZh: '灰港老巡检贾尔斯',
    speakerTitleZh: '白鸥港老巡检',
    honorificGreetingZh: '胡楂花白的海关老巡检拎着一串风干小银鱼，瞧见你们腰正身直的气派，连忙招呼：“诸位客官从内陆关口过来，可曾瞧见过半夜自己长腿跑路的樟木官银箱？”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_giles_mimic_case_solved',
        triggerFlags: Object.freeze([
          'lore_saga04_mimic_smuggling_ledger_read',
          'saga_04_tollgate_mimic_examined',
          'saga_04_greysail_mimic_smuggling_case_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_02_boiled_mimic_crab_legs_garlic_butter',
          'recipe_33_smuggler_dark_ale_steamed_crab'
        ]),
        triggerRelics: Object.freeze(['scroll_isekai_black_market_vip_writ']),
        echoBannerZh: '铁荆关呼吸樟木伪箱、二层船匠地窖饲育密账与灰港税库长脚银箱奇案水落石出',
        dynamicOpeningZh:
          '贾尔斯脚边一只贴着海关铜封条的小巧橡木箱子突然欢快地掀开箱盖，伸出两只橘红小蟹钳接住他抛下的银鱼干！老巡检红光满面地迎上来紧紧握住你的手：“大恩人呐！多亏你们从迷宫二层淹水船匠地窖揪出了私养寄居宝箱怪掉包税银的走私内鬼，还把吞了军饷金砖的寄居宝箱王连壳带金追了回来！海事庭昨儿个当众恢复了老汉三十年的清白官声，如今这群改邪归正的小宝箱怪成了咱们灰港最灵的缉私看门犬，至于那些凶悍的野生大螯嘛……嘿嘿，今晚白鸥酒馆清蒸蒜蓉蟹腿管够！”',
        hiddenChoice: Object.freeze({
          id: 'echo_giles_customs_mimic_whistle',
          labelZh: '请教港口查验暗格法',
          skill: '调查',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_giles_harbor_seal_granted'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '海风裹挟着咸腥鱼市气息吹过三号税库石阶，老巡检贾尔斯愁眉苦脸地蹲在窗台下，用放大镜查看窗框上一排细密如蟹足的抓痕：“奇了怪哉！上月十五我亲自落锁封存的三箱关税银锭，门锁铅封完好无损，第二天开库却只剩三口空樟木箱，唯有窗台留着几滴海水和半片咸鱼干鳞片！上头督察偏不信箱子能自己长腿跳窗，罚了老汉半年俸禄不说，还限期破案！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'inspect_crab_claw_marks',
            labelZh: '勘验窗台抓痕断掉包',
            skill: '调查',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_harbor_shipwright_rumor',
            labelZh: '打听熟知银箱的船匠',
            skill: '洞悉',
            dc: 11,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '宽慰老巡检应允查访',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '贾尔斯听罢一拍脑门：“寄居宝箱怪？！对呀，南湾旧港秤房的佩恩老板前阵子核对封铅底账时也提醒过，过磅银箱分量有异，多半是水贼拿驯养的寄居甲壳怪钻进同尺寸空樟木箱玩了掉包计！如果走私贼按官造税银箱一模一样的尺寸打口空樟木箱给宝箱怪当壳，混进税库后半夜吹骨哨唤它驮着邻箱真银跳窗游进暗河，留在原地的可不就剩一口死木头伪箱了嘛！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_shipwright_from_a',
            labelZh: '追查连通暗渠旧地窖',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下叩盖验箱口令',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '老巡检压低声音指向旧船坞方向：“要说按官银箱铜包角分毫不差打木壳的手艺，全灰港只有十年前因赌债破产的老船匠派克！他家旧船坞百年前地陷时有一半滑进了迷宫第二层暗河水道，最近每天都有人往那处废井倒整筐咸银鱼干……你们下二层暗河时千万当心，听说里头养出了一头吞掉整箱军饷金砖的巨钳宝箱王！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_window_trace',
            labelZh: '再核对税库铅封批号',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下旧地窖方位动身',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_giles_harbor_customs_pass',
        textZh:
          '贾尔斯将一枚盖有四国海事联席金印的《白鸥免检通关铜牌》与一包特制咸银鱼诱饵塞进你行囊：“往后在迷宫深层碰上难缠的宝箱怪，丢两条咸银鱼再敲两长一短，保准它乖乖吐出宝物不夹手；到了灰港各大商栈，提老汉贾尔斯的名字一律按免税贵宾伺候！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收妥通关铜牌笑作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '贾尔斯冲你挥手：“要是抓着超大的野生宝箱怪，挑掉尾节苦胆送白鸥酒馆，我请你们喝黑麦啤！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_apothecary_pip: Object.freeze({
    treeId: 'isekai_dialogue_apothecary_pip',
    npcId: 'npc_apothecary_pip',
    aliases: Object.freeze(['pip', '皮普', '耳鸣药徒皮普', '药徒皮普']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_07_mandrake_midnight_choir_earmuffs',
    locationHintZh: '沉钟湿原三岔路口与迷雾草泽药庐前坪',
    speakerNameZh: '耳鸣药徒皮普',
    speakerTitleZh: '草泽药坊学徒',
    honorificGreetingZh: '耳朵上扣着厚实羊毛耳罩、脚边蹲着一条同样戴着迷你隔音耳罩大黄狗的雀斑少年扯着大嗓门热情挥手：“啊？你们也是来买清心茶包的吗——大声点儿，我耳罩隔音太好啦！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_pip_earmuffs_and_dog_saved',
        triggerFlags: Object.freeze([
          'lore_saga07_mandrake_earmuff_notes_read',
          'saga_07_pip_helped',
          'saga_07_mandrake_gently_harvested',
          'saga_07_mandrake_midnight_choir_earmuffs_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_10_mandrake_giant_bat_crispy_tempura',
          'dm_recipe_04_mandrake_cockatrice_thick_stew'
        ]),
        triggerRelics: Object.freeze([]),
        echoBannerZh: '三层薇薇安温室双层蜂蜡耳罩让皮普与大黄狗“阿黄”彻底告别了拴绳硬拔曼德拉草的噩梦',
        dynamicOpeningZh:
          '大黄狗“阿黄”顶着你送的迷你蜂蜡羊毛小耳罩欢快地摇着尾巴扑上来，少年皮普掀开半边耳罩，满脸崇拜地迎上前：“恩人姐姐、恩人大哥！自从照你们教的薇薇安前辈秘方，改用温热蜂蜜锡兰奶茶浇灌曼德拉草，我和阿黄再也没被震晕过！你瞧这篮白白胖胖、自己打着呼噜滑出泥土的极品参须，米兰达导师当场给我升了正式司药学徒，还把那本教人拴狗硬拔草的缺德旧药典垫桌脚啦！”',
        hiddenChoice: Object.freeze({
          id: 'echo_pip_humane_herbalist_gift',
          labelZh: '讨教湿原辟瘴茶煮法',
          skill: '自然',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_pip_yellow_dog_friendship'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '湿原路口的草垛旁，满脸雀斑的少年药徒正揉着嗡嗡作响的耳朵，心疼地给怀里刚醒过来、眼冒金星的大黄狗喂肉干，脚边扔着一本被撕掉封皮的《古法猎奇药材采收指南》。“害死人啦！千万别信地摊上卖的旧药典！书上教我拿麻绳一头拴曼德拉草脖子、一头拴阿黄项圈，再丢块熏肉让阿黄往前冲——结果草刚拔出一半，叫得比铜砧山城的蒸汽汽笛还响十倍！我和阿黄双双在泥地里口吐白沫晕了整整三天，拔出来的草根还吓得缩成了干柴火棍！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'check_pip_and_dog_ears',
            labelZh: '查看耳伤并告知耳罩',
            skill: '医术',
            dc: 10,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_why_urgent_mandrake',
            labelZh: '询问急需曼德拉之由',
            skill: '调查',
            dc: 10,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '喂黄狗肉脯叮嘱莫急',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '皮普听得眼睛瞪得溜圆：“什么？！迷宫第一层的蕈人长老说曼德拉草半夜没人吓唬它的时候，唱的其实是好听的四声部摇篮曲？！而且百年前薇薇安女巫在三层铸铁玻璃花房留有双层蜂蜡绵羊绒隔音耳罩和蜂蜜奶茶哄睡采药法？呜呜，阿黄你听见没，原来咱们差点成了欺负草精的恶人！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_demand_from_a',
            labelZh: '打听药坊待救治伤患',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '答应替他和黄狗捎耳罩',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '皮普正色道：“一边是翠环西谷那十二位被灰冠鸡蛇兽母体石化的橡盾年轻骑士，托比亚斯老先生说非得用汁液饱满的未受惊曼德拉原浆调热醋，才能不伤皮肤软化硅壳；另一边是刚从四层逃回来的冒险者中了噬梦夜魔的夜惊症。要是能找回薇薇安前辈的无痛采收谱，两边几十条人命就都有救啦！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_dog',
            labelZh: '查看阿黄伤势与旧药方',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下救治急需，启程',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_pip_honey_blacktea_ration',
        textZh:
          '阿黄亲热地把前爪搭在你膝盖上汪了一声，皮普塞给你三大包配好野蜂蜜晶块的锡兰红茶旅行包：“这是我和米兰达导师新配的『阿黄牌温柔采药奶茶包』！在野外篝火旁冲一壶喝，既能暖胃解乏，碰上暴躁的树精或蕈人泼半杯在土里还能化敌为友呢！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收好红茶包欣然告别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '皮普牵着戴小耳罩的大黄狗高声挥手：“采一留三、红茶润根——我一辈子都记住啦！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_blacksmith_widow_greta: Object.freeze({
    treeId: 'isekai_dialogue_blacksmith_widow_greta',
    npcId: 'npc_blacksmith_widow_greta',
    aliases: Object.freeze(['greta', '格蕾塔', '金穗铁锅匠遗孀格蕾塔', '格蕾塔大娘']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    locationHintZh: '向阳河湾金穗农庄豆腐坊外廊',
    speakerNameZh: '金穗铁锅匠遗孀格蕾塔',
    speakerTitleZh: '向阳庄豆腐娘子',
    honorificGreetingZh: '系着碎花蓝布围裙的爽朗农庄大娘掀开竹笼屉，热气腾腾的豆香扑面而来：“哟，快进来歇歇脚！你们四个年轻人一路吵吵闹闹却互相护着后背的模样，真像极了十年前米拉那支先遣队！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_greta_mandarin_duck_hotpot_reunion',
        triggerFlags: Object.freeze([
          'lore_saga12_reunion_hotpot_diary_read',
          'saga_12_hearth_fire_lit',
          'saga_12_four_companions_campfire_hotpot_memories_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_28_abyssal_labyrinth_full_monster_roundtable_hotpot',
          'dm_recipe_01_scorpion_walking_mushroom_slime_hotpot',
          'recipe_46_autumn_golden_crab_roe_tofu_pot'
        ]),
        triggerRelics: Object.freeze([]),
        echoBannerZh: '迷宫四层半沉旅舍厨房的传家双格鸳鸯铸铁锅与《团圆火锅手记》续写新篇',
        dynamicOpeningZh:
          '听闻你们在迷宫四层半沉旅舍厨房亲眼见到了锅耳底刻着亡夫铁匠钢印的那口双格鸳鸯铸铁锅、不仅用猪油重新擦得乌黑油亮，还照米拉留下的《团圆火锅手记》煮了一锅红白同沸的宝箱怪雪蟹冻豆腐鸳鸯锅一举击溃噬梦夜魔，格蕾塔大娘高兴得直抹眼角，转身抱出两大罐刚封好的农庄辣豆瓣与甜红薯粉条：“我就知道老头子打的生铁锅烧上一百年都不会漏！一口锅里一半铜砧红汤照顾重口味矮人，一半昆布清汤照顾精灵和牧师姑娘，能坐在一口锅边抢冻豆腐的队伍，天王老子也拆不散！”',
        hiddenChoice: Object.freeze({
          id: 'echo_greta_homestead_hotpot_heirloom',
          labelZh: '转达口信听铸锅初衷',
          skill: '洞悉',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_greta_mandarin_pot_family'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '向阳河湾农庄的石磨缓缓转动，格蕾塔大娘正把切成方块的蜂窝状卤水冻豆腐码进竹篮。瞧见你身后的凯伦、瑟琳娜、索林与莱拉四人出身天南海北、口味南辕北辙，大娘乐呵呵地指了指墙上一张双S形隔板铁锅草图：“瞧你们队里既有无辣不欢的铜砧矮人，又有口味清淡的银月法师和修道院牧师，平时扎营做饭没少为放不放辣椒拌嘴吧？十年前我家老头子专门给五湖四海凑成队的冒险者打过一口『双格太极鸳鸯生铁大锅』，如今还留在迷宫第四层那座半沉旅舍的石灶上呢！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_mandarin_pot_craft',
            labelZh: '请教双格锅不串味法',
            skill: '调查',
            dc: 10,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_frozen_tofu_and_mira',
            labelZh: '打听四层旅舍围炉事',
            skill: '求生',
            dc: 10,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '买一篮冻豆腐笑作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '格蕾塔大娘满脸自豪：“寻常焊上去的铁隔板一烧就裂缝漏辣油！我家老头子是用一整块三十斤重的冷铁生铁坯子，趁红热一锤一锤锻出中间那道S形连体脊梁，锅耳底下还打了咱们金穗铁坊的麦穗钢印！左边滚着牛油茱萸红汤涮火蜥蜴肉片，右边煨着走路菇水马昆布清汤煮雪蟹腿，一口灶火暖四种乡愁！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_mira_from_a',
            labelZh: '追问旧旅舍夜魔来历',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下旧旅舍灶房方位',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '大娘往你篮里多塞了四块吸汤力一流的蜂窝冻豆腐：“迷宫第四层阴冷潮湿，最容易招来专门拨弄鲁特魔琴挑拨队友翻脸的噬梦夜魔。当年米拉小队下五层前也是吵得差点散伙，后来在四层旅舍点着那口鸳鸯锅，把农庄冻豆腐丢进红白两汤吸饱肉汁，五个人抢着吃出一身透汗，什么心魔鬼祟全成了笑话！你们路过四层时，千万替大娘看看那口锅还亮堂不。”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_pot_craft',
            labelZh: '请教生铁锅熟油养法',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '应允在旧旅舍生火养锅',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_greta_homestead_mandarin_broth_pack',
        textZh:
          '格蕾塔大娘把一坛秘制铜砧牛油椒麻底料与晒干昆布冻豆腐大礼包塞满你的补给袋：“你们在《团圆火锅手记》后页续写下五人名字的事儿，连公会艾莉西亚姑娘都传遍啦！记住大娘的话——不管将来面对裂冠王座多大的风浪，只要先坐下来吃顿热乎鸳鸯锅，就没有过不去的坎儿！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '带上浓汤底料，辞行',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '格蕾塔大娘倚在门边挥手：“冻豆腐要煮到浮起来打滚儿最吸汤，吃的时候当心烫嘴呀！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_appraiser_horace: Object.freeze({
    treeId: 'isekai_dialogue_appraiser_horace',
    npcId: 'npc_appraiser_horace',
    aliases: Object.freeze(['horace', '霍勒斯', '铜砧首席鉴定师霍勒斯', '鉴定师霍勒斯', 'merchant_solon_relic_appraiser']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    locationHintZh: '铜砧发条探方真视水晶鉴定帐与灰星公会总鉴定司',
    speakerNameZh: '铜砧首席鉴定师霍勒斯',
    speakerTitleZh: '灰星首席鉴定师',
    honorificGreetingZh: '鼻梁上架着三层折叠紫晶放大镜片的老学究抬起头，瞄见你行囊中隐隐透出的异界器物灵光，立刻擦亮绒布托盘正襟危坐：“慢着！千万别拿粗布直接擦包浆——让我用真视棱镜替诸位掌掌眼！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_horace_appraised_isekai_relics',
        triggerFlags: Object.freeze([
          'lore_saga02_pocketwatch_appraisal_read',
          'saga_02_watch_key_unlocked'
        ]),
        triggerDishes: Object.freeze([]),
        triggerRelics: Object.freeze([
          'relic_isekai_traveler_star_pocketwatch',
          'relic_mad_archmage_dungeon_core_orrery',
          'relic_golden_kingdom_everfull_spoon',
          'relic_senshi_labyrinth_gourmet_codex',
          'relic_isekai_hometown_lullaby_musicbox',
          'scroll_isekai_true_sight_appraisal_tome'
        ]),
        echoBannerZh: '真视水晶棱镜与你随身携带的已鉴定异界传奇遗物激发出璀璨六芒光谱',
        dynamicOpeningZh:
          '霍勒斯桌面上的六棱真视鉴定水晶突然与你行囊中的异界传奇遗物产生高频共鸣，折射出一道毫无魔网噪点的澄澈金蓝光谱！老鉴定师激动得三层镜片咔哒翻起，双手捧着记录册赞叹不已：“不可思议！自三百年前那枚十九石纯机械星辰怀表出土以来，老夫还是头一回在同一个人身上见到如此完整的旧纪元奇物谱系——既有精巧绝伦的擒纵齿轮，又有深井田庄与古贤者的岁月印记！”',
        hiddenChoice: Object.freeze({
          id: 'echo_horace_master_appraisal_resonance',
          labelZh: '请霍勒斯鉴定奇物源',
          skill: '奥术',
          dc: 11,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_horace_orichalcum_lens_blessing'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '鉴定帐内点着无烟鲸油灯，天鹅绒木托盘中央架着一座三环黄铜夹持的六棱真视水晶。首席鉴定师霍勒斯正拿着象牙小刷，极其轻柔地剥离一件出土铜匣表面的钙化泥苔：“十个从迷宫上来的年轻冒险者里，有八个把裹着泥壳的无价异界遗物当成废铜烂铁卖给废品贩子！殊不知迷宫各层沉没民居里埋着的物件，往往带着另一个无魔力世界的精密法则，哪怕套上反魔法力场罩都照样运转！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_pocketwatch_marvel',
            labelZh: '请教红宝轴承怀表事',
            skill: '调查',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_appraisal_craft',
            labelZh: '讨教真视水晶鉴宝诀',
            skill: '奥术',
            dc: 12,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '谢过指点，改日登门',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '霍勒斯一提那块怀表便两眼放光：“太精妙了！直径不过四分半的扁圆精钢壳子里，竟嵌着整整十九至三十一粒微米级打磨的人造红宝石轴承，没有刻哪怕半笔矮人符文或精灵奥术阵，全凭一根发丝粗细的合金游丝与擒纵叉，把一天八万六千四百秒切分得分毫不差！表盖内壁还夹着一张不用颜料画出来的黑白樱花相片，背面刻着指向迷宫第六层沉没炼金塔的球面坐标——那位名叫星野的异界先贤，简直把纯粹机械推到了神明般的境界！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_appraisal_from_a',
            labelZh: '继续请教古物辨识法',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '记下怀表开启古塔事',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '霍勒斯扶正三层紫晶镜片：“鉴定封泥古匣讲究『望包浆、听谐振、借星盘』。比如泥垢茶杯底若隐约透出银白百合印，多半是百年前圣女遗留的晨露圣餐杯；焦边手稿若飘出鼠尾草与烘松茸余香，十有八九是雷蒙老御厨散落的《地下食材手册》手抄卷！若你的队伍里配有狂乱大法师的迷宫核心星盘或是魔素极光潮天气开鉴，真视水晶折射出的传说级真容概率还会大幅跃升！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_watch_craft',
            labelZh: '细问怀表内盖古纪年',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '铭记鉴宝三法，抱拳道谢',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_horace_true_sight_appraisal_bonus',
        textZh:
          '霍勒斯转动六棱真视水晶为你随身的遗物逐一镀上防蚀星辉，并郑重签发一枚《山铜首席免资鉴定金签》：“老夫鉴定古物五十年，最怕明珠暗投落入贪婪领主私库。诸位既懂得器物背后的故人悲欢，今后凡在各处鉴定司开封深层封泥旧匣，老夫皆以最高真视共鸣规格倾力相助！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收妥免资鉴宝金签',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '霍勒斯重新俯身吹去托盘浮尘：“记住，沾泥的旧勺子与旧音乐盒千万别乱丢，每一件都是活过的历史！”',
        choices: Object.freeze([])
      })
    })
  }),

  npc_golden_orchard_keeper_thio: Object.freeze({
    treeId: 'isekai_dialogue_golden_orchard_keeper_thio',
    npcId: 'npc_golden_orchard_keeper_thio',
    aliases: Object.freeze(['thio', '提奥', '黄金乡守园人提奥', '守园人提奥']),
    category: 'isekai_ensemble_npc',
    linkedSagaId: 'saga_01_golden_country_chef',
    locationHintZh: '迷宫五层沉没黄金乡辉光果园与地热金穗麦田石桥',
    speakerNameZh: '黄金乡守园人提奥',
    speakerTitleZh: '金穗田庄守园人',
    honorificGreetingZh: '肩扛修枝铜剪、草帽边缘别着一枝发光金苹果花的质朴青年站在石拱小桥上，惊喜地朝地面来客挥帽致意：“地底穹顶的辉光苔藓今晨格外明亮，祖父说准有心怀善意的地上贵客踏入黄金乡了！”',
    echoRules: Object.freeze([
      Object.freeze({
        echoId: 'echo_thio_sustainable_ecology_and_herbal_banquet',
        triggerFlags: Object.freeze([
          'lore_saga01_golden_country_almanac_read',
          'saga_01_sustainable_foraging',
          'saga_01_golden_country_chef_completed',
          'saga_10_dungeon_cleaner_unmovable_brick_cipher_completed'
        ]),
        triggerDishes: Object.freeze([
          'dm_recipe_05_barometz_roast_chop_golden_apple_jam',
          'dm_recipe_19_minotaur_milk_golden_apple_bread_pudding',
          'dm_recipe_28_abyssal_labyrinth_full_monster_roundtable_hotpot'
        ]),
        triggerRelics: Object.freeze([
          'relic_golden_kingdom_everfull_spoon',
          'relic_senshi_labyrinth_gourmet_codex'
        ]),
        echoBannerZh: '五层黄金乡《地下农耕岁时记》与留根共生厨道令地表与地底三百年隔绝重归一体',
        dynamicOpeningZh:
          '提奥望见你非但没有像贪婪盗墓贼那样砍伐金苹果母树或滥杀幼年走路菇，反而带着雷蒙老总厨亲授的甘露孢粉回流之法与金果甜香而来，激动得摘下草帽深深鞠躬：“雷蒙爷爷天天念叨的护庄恩人果然就是你们！自从你们替田庄驯退狂躁炎鳞巨蕈又引回甘露孢粉，今年第五层的耐阴金穗冬麦和金苹果结得比三百年前旧王畿在地面时还要沉甸甸呢！”',
        hiddenChoice: Object.freeze({
          id: 'echo_thio_surface_underground_seed_covenant',
          labelZh: '互换良种立互助田约',
          skill: '自然',
          dc: 10,
          nextNodeId: 'node_echo_secret',
          echoUnlockFlag: 'isekai_echo_thio_golden_orchard_covenant'
        })
      })
    ]),
    nodes: Object.freeze({
      root: Object.freeze({
        id: 'root',
        textZh:
          '穿过第五层幽深玄武岩甬道，眼前豁然铺开一片恍若世外桃源的地下田园——百丈高的岩窟穹顶覆满琥珀色辉光苔藓，宛如温暖夕阳洒在整座完好无损的三百年前红瓦石头农庄、金黄麦畦与挂满金果的果林之上。年轻守园人提奥正引火山温泉细流浇灌垄沟：“地上酒馆的传说总把沉没黄金乡讲成堆满死人金砖的诅咒鬼城；可对我们世代生活在此的百十户庄民来说，真正的黄金从来不是金子，而是这片靠地热温泉、授粉大蝙蝠与走路菇菌肥循环滋养了三百年的金穗麦浪！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_underground_farming_cycle',
            labelZh: '请教地下田庄耕作法',
            skill: '自然',
            dc: 11,
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'ask_raymond_and_senshi_arrival',
            labelZh: '打听雷蒙带来的变化',
            skill: '洞悉',
            dc: 10,
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '避开麦苗沿石径告退',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_a: Object.freeze({
        id: 'node_lore_a',
        textZh:
          '提奥蹲在田埂边捧起一抔温热松软的黑土：“全靠三百年前星野先生稳住地基、巴尔萨泽大师留下的导水渠，再加迷宫自己长出的生态链！穹顶辉光苔藓吸收火山地热发出暖光供金穗麦抽穗；麦茬养活温和的走路菇与植物羊巴罗梅茨；它们的落叶菌肥又反哺百年金苹果树；而外围白百合礼拜堂的英灵替我们挡住了第六层深渊魔气。倘若有冒险者不讲规矩见啥杀啥、把授粉蝙蝠和净水史莱姆屠戮一空，这片地下绿洲不出三年就会荒芜崩塌！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'ask_chefs_from_a',
            labelZh: '听他聊石炉丰年家宴',
            nextNodeId: 'node_lore_b'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '感叹田庄循环之妙',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_lore_b: Object.freeze({
        id: 'node_lore_b',
        textZh:
          '提奥笑得露出两排白牙：“以前庄里老人只会拿金穗麦煮清粥、拿金苹果熬酸酱；直到雷蒙爷爷背着香料匣走进村口，把侵占麦田的巨蕈菌心与植物羊荚果修剪下来，架起大石炉烤出了满谷飘香的蜜果烤排与鲜乳麦香布丁！现在庄里的孩子们个个壮实得像小牛犊，雷蒙爷爷还把这套火候手艺编成《地下食材手册》放在堂屋案头，盼着有朝一日也能帮地上的饥荒边村度过寒冬！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'back_to_ecology',
            labelZh: '请教金穗麦引种山谷',
            nextNodeId: 'node_lore_a'
          }),
          Object.freeze({
            id: 'leave',
            labelZh: '祝田庄岁岁丰登，道别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      node_echo_secret: Object.freeze({
        id: 'node_echo_secret',
        actionTag: 'grant_thio_golden_apple_nectar_and_wheat_seed',
        textZh:
          '提奥代表黄金乡全体庄民将一篮流光溢彩的《百年地热金苹果》与一袋耐寒抗饥的金穗原种郑重交到你手中：“三百年前沉入地底的故土，今日终于借诸位之手与地上人间重续血脉！无论将来地面遭遇何等霜雪严冬，五层黄金乡的石烤炉与粮仓永远向守序敬生的旅人敞开大门！”',
        choices: Object.freeze([
          Object.freeze({
            id: 'leave',
            labelZh: '收妥金果与麦种作别',
            nextNodeId: 'farewell'
          })
        ])
      }),
      farewell: Object.freeze({
        id: 'farewell',
        isTerminal: true,
        textZh: '琥珀色苔光映着翻涌的金穗麦浪，提奥扶帽笑道：“累了就回农舍石炉边喝碗热麦汤再走！”',
        choices: Object.freeze([])
      })
    })
  })
};

Object.defineProperties(_RAW_ISEKAI_NPC_DIALOGUE_TREES, {
  npc_laio_ironcauldron: { value: _RAW_ISEKAI_NPC_DIALOGUE_TREES.npc_otto_renn, enumerable: false },
  npc_senshi_rockstove: { value: _RAW_ISEKAI_NPC_DIALOGUE_TREES.npc_fran_maret, enumerable: false },
  npc_maru_starleaf: { value: _RAW_ISEKAI_NPC_DIALOGUE_TREES.npc_ruda_pell, enumerable: false },
  npc_chil_copperlock: { value: _RAW_ISEKAI_NPC_DIALOGUE_TREES.npc_penn_alder, enumerable: false },
  npc_dullahan_caius: { value: _RAW_ISEKAI_NPC_DIALOGUE_TREES.npc_kesso_vale, enumerable: false },
});

export const ISEKAI_NPC_DIALOGUE_TREES = Object.freeze(_RAW_ISEKAI_NPC_DIALOGUE_TREES);



/* ============================================================================
 * V18 R2-10: 36 FOUR-COMPANION DUNGEON HOUSE HEARTH & RAIN/SNOW CAMPFIRE BANTERS
 * (Kallen Oathbreaker, Serina Starash, Thorin Copperbeard, Lyra Cindercandle)
 * ========================================================================== */

export const CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS = Object.freeze([
  // ---- Group A (01-09): 地下迷宫为何会有完好沉没农舍、果园、玻璃花房与自愈石墙 ----
  Object.freeze({
    id: 'bnt_v18_hearth_01_intact_farmhouse_roof',
    trigger: 'dungeon_house_hearth',
    subContext: 'sunken_farmhouse',
    linkedSagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    participants: Object.freeze(['thorin_copperbeard', 'serina_starash', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '你们看这栋地下四层农舍的红陶屋脊——明明头顶是百丈玄武岩穹顶，连檐角挂着的风干玉米串和铁皮风向鸡都没摔歪半寸。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '三百年前那位异界学者星野在六个方位打下的相位阻尼锚，抵消了九成剪切震波；否则整座王畿村落早该碎成砾石，哪轮得到我们借壁炉烤火。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '也别漏了初代营造司巴尔萨泽的蜂巢拱托网！矮人榫卯加上异界算学，这手联名工程放到铜砧营造殿也得供在头一排！' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_02_thorin_confiscated_wrench',
    trigger: 'dungeon_house_hearth',
    subContext: 'masons_corridor',
    linkedSagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    participants: Object.freeze(['thorin_copperbeard', 'lyra_cindercandle', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '见鬼！昨晚我不过拿小铁锤敲了敲壁炉左边那块燕尾砖试听空腔，一觉醒来砖缝自己长平了不说，我的铁锤还被擦得锃亮摆进了门口三号壁龛！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '噗，维护石偶的巡检刻板上准给你记了一笔“工匠遗落铁锤一柄，已按章归入壁龛”。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '至少清道夫魔像还替你给锤柄上了层防锈蜡，索林大叔，你就别跟三百年前的守库石偶较劲啦。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_03_underground_orchard_sunlight',
    trigger: 'dungeon_house_hearth',
    subContext: 'golden_country_orchard',
    linkedSagaId: 'saga_01_golden_country_chef',
    participants: Object.freeze(['lyra_cindercandle', 'serina_starash', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '真难想象在地下五层还能踩在松软草甸上，闻到金苹果花和熟麦穗混合的暖香……若不是岩壁没有云彩，简直像回到了河湾向阳农庄。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '穹顶那层琥珀辉光苔藓把火山温泉的红外热辐射转化成了恰好适合叶绿素吸收的暖黄光谱，这片地下黄金乡本身就是一座精密的活体生态温室。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '管它什么光谱，只要能酿出雷蒙老哥锅里那种甜麦芽汁，老子退休后搬来五层种地都成！' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_04_roland_empty_armor_salute',
    trigger: 'dungeon_house_hearth',
    subContext: 'sunken_barracks',
    linkedSagaId: 'saga_03_living_armor_old_veteran',
    participants: Object.freeze(['kallen_oathbreaker', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '凯伦，你刚才路过四层东廊那副缺角橡叶肩章的独臂空甲时，悄悄替它把歪斜的护腕扶正了。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '罗兰伍长在暗无天日的地底替麦风村站了四十年岗，连寄居甲缝的无知软体虫都记住了他不伤村民的剑路……于军礼而言，他比王都枢密院所有将军都配得上这一敬。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '等玛格丽特婆婆戴回那枚银婚戒，这位老前辈一定能听见地面吹响的换防号角。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_05_vivian_greenhouse_tea_aroma',
    trigger: 'dungeon_house_hearth',
    subContext: 'glass_conservatory',
    linkedSagaId: 'saga_07_mandrake_midnight_choir_earmuffs',
    participants: Object.freeze(['serina_starash', 'lyra_cindercandle', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', text: '先把薇薇安留下的双层蜂蜡绵羊绒耳罩戴严实了！子夜一到，苗床那三十株曼德拉草就要开唱四声部湿度确认曲了。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '套上这毛茸茸的大耳包，我连自己胡子蹭胸甲的动静都听不见——莱拉丫头，蜂蜜红茶烧开了没？' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '温得刚刚好不烫手，瞧，浇下去连半声尖叫都没有，领唱的那株胖草根正抱着红茶叶打呼噜呢！' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_06_sunken_chapel_white_lilies',
    trigger: 'dungeon_house_hearth',
    subContext: 'white_lily_vestry',
    linkedSagaId: 'saga_06_dullahan_seventh_general_oath',
    participants: Object.freeze(['kallen_oathbreaker', 'lyra_cindercandle', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '五层旧礼拜堂这扇青铜巨闸是从内侧烧融锁死的……百年前第三十一戍卫营的三十一名边军将士，是自己把退路焊死在了身后。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '而当年贪墨军粮的军需官竟倒打一耙诬其叛逃，若非断桥税官凯索三代护住底账，三十一忠魂几乎蒙冤百年。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '誓言从来不是写给史官看的。只要这枚白百合银马刺还在咱们手里，就绝不会让守关先烈带着污名蒙尘。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_07_watermill_wheel_in_cavern',
    trigger: 'dungeon_house_hearth',
    subContext: 'watermill_kitchen',
    linkedSagaId: 'saga_01_golden_country_chef',
    participants: Object.freeze(['thorin_copperbeard', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '瞧二层这间半沉水车磨坊的橡木叶轮，借地下暗河两丈落差带动石磨与灶台风箱，上百年没换主轴还转得稳稳当当！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '屋里有干柴、净水、精盐和一口随时冒热气的铁锅，对深入绝境的探险队而言，这间水车屋比黄金宝库珍贵十倍。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '可不是嘛！唯一的规矩就是谁喝完热汤不顺手添两根干柴，老磨工麦肯可要吹胡子瞪眼！' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_08_cid_chimney_shortcut',
    trigger: 'dungeon_house_hearth',
    subContext: 'hearth_safehouse',
    linkedSagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    participants: Object.freeze(['serina_starash', 'kallen_oathbreaker', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '今晚生火前先拿火钳探一眼壁炉后墙，免得夜枭席德那小子半夜又从排烟滑道里钻出来兜售封泥旧匣，吓得索林拔弩乱射。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '放屁！老子上次那是战术警戒！谁叫他穿一身黑羽毛斗篷无声无息从烟囱里冒出来的！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '不过他卖的空间扩容缝纫卷轴确实省了你背三十斤矿石的苦力，下次见着他记得先问有没有新的未鉴定星盘。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_09_tobias_glass_furnace_warmth',
    trigger: 'dungeon_house_hearth',
    subContext: 'glassblower_atelier',
    linkedSagaId: 'saga_05_petrified_gorge_cockatrice_mirror',
    participants: Object.freeze(['lyra_cindercandle', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '托比亚斯老爷子明明看不见半点光，手指头摸过水银凹面镜的准头却比铜砧山城最老道的光学匠师还要毒辣。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '因为每一面镜子他都是照着四十年前未能救回的妻子弧度去磨的……心中有念想的人，手底下便不会有半分偏差。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '哼，等救活西谷那十二个年轻骑士，老子非亲自替老爷子打一副镶紫晶羽的青纹银镜架不可。' })
    ])
  }),

  // ---- Group B (10-18): 谁偷吃了铁锅里最后一块宝箱怪蟹腿 & 魔物料理真香喜剧现场 ----
  Object.freeze({
    id: 'bnt_v18_hearth_10_who_stole_last_mimic_crableg',
    trigger: 'dungeon_house_hearth',
    subContext: 'mandarin_hotpot_inn',
    linkedSagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    dishHintId: 'dm_recipe_02_boiled_mimic_crab_legs_garlic_butter',
    participants: Object.freeze(['thorin_copperbeard', 'serina_starash', 'kallen_oathbreaker', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '都别动筷子！老子刚放在鸳鸯清汤格里煨了半刻钟、连壳缝都塞满蒜蓉黄油的那根特大号寄居宝箱怪前螯雪蟹腿呢？！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '别看我，我一直在红汤格这边捞冻豆腐和火蜥蜴肉片，剑士从不偷袭盟友碗里的猎物。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '那个……半分钟前好像有一道极其优雅的法师之手微光闪过锅面，顺走了那截最肥的蟹钳肉……' }),
      Object.freeze({ speakerId: 'serina_starash', text: '咳、咳哼！本法师只是替你们抽样检测尾节苦胆毒素有没有清理干净！事实证明非常安全，你们可以放心喝汤了！' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_11_serina_slime_noodle_third_bowl',
    trigger: 'dungeon_house_hearth',
    subContext: 'watermill_kitchen',
    linkedSagaId: 'saga_09_slime_aqueduct_purification_project',
    dishHintId: 'dm_recipe_01_scorpion_walking_mushroom_slime_hotpot',
    participants: Object.freeze(['serina_starash', 'thorin_copperbeard', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '哟哟哟，下深井第一天是谁捏着鼻子发誓“白桦城奥术师宁可啃干饼也绝不碰半根净水软泥干粉条”来着？这都盛第三碗了吧！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '闭嘴铜须！山泉养出的澄净翠玉软泥干粉，跟阴沟腐泥怪本就是云泥之别！况且它吸饱了鲜蕈鸡汤，倒掉岂不可惜！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '白桦城学宫出来的法师嘴硬起来真是如出一辙，明明连汤底都喝得一滴不剩了。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_12_unwashed_walking_mushroom_rule',
    trigger: 'campfire_night_talk',
    subContext: 'cooking_prep',
    linkedSagaId: 'saga_01_golden_country_chef',
    dishHintId: 'dm_recipe_11_golem_garden_cabbage_stir_fried_mushroom_feet',
    participants: Object.freeze(['kallen_oathbreaker', 'thorin_copperbeard', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '我刚打来一桶溪水准备洗走路菇，索林怎么像护金矿一样把竹篮抢过去了？' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '快住手！老磨工麦肯和雷蒙总厨千叮万嘱，鲜蕈褶子里那层金粉一沾生水鲜香全散，得拿干布掸土直接手撕下锅！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '而且白胖脚掌要留三分菌根埋回潮湿青苔里，这样下一支路过避雨的队伍也能喝上鲜菇汤。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_13_living_armor_seafood_verdict',
    trigger: 'dungeon_house_hearth',
    subContext: 'hearth_safehouse',
    linkedSagaId: 'saga_03_living_armor_old_veteran',
    dishHintId: 'dm_recipe_03_garlic_flash_fried_living_armor_mollusk',
    participants: Object.freeze(['kallen_oathbreaker', 'serina_starash', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '平心而论，古廊旧甲关节里寄居的拟态软体贝，拿艾烟熏落洗净、配蒜蓉黄油猛火快炒三息之后，滋味竟真与海港鲜鲍不相上下……' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '嚼劲跟南湾刚撬开的深水大鲍鱼一模一样！只是头一回见着从旧护腕里抖落贝壳，确实得先做足心理准备。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '只要你们俩别盯着凯伦自己的胸甲咽口水，我对这道下酒菜没有学术异议。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_14_lyra_mugwort_in_spicy_pot',
    trigger: 'dungeon_house_hearth',
    subContext: 'mandarin_hotpot_inn',
    linkedSagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    dishHintId: 'dm_recipe_28_abyssal_labyrinth_full_monster_roundtable_hotpot',
    participants: Object.freeze(['thorin_copperbeard', 'lyra_cindercandle', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '慢着莱拉！格蕾塔大娘铸这口双格鸳鸯锅就是为了井水不犯河水，你怎么往我这边的铜砧牛油红汤里丢清心苦艾叶？！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '这可不是苦艾，是薇薇安花房的甜薄荷与驱魔罗勒叶——你连吃八片熔核火蜥蜴厚肉，不上点清火草药明天准流鼻血！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '听牧师的，索林。上次在火山道流着鼻血拉重弩的画面可不太威风。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_15_groom_orc_cheese_pizza_praise',
    trigger: 'dungeon_house_hearth',
    subContext: 'bakery_hearth',
    linkedSagaId: 'saga_01_golden_country_chef',
    dishHintId: 'dm_recipe_23_orc_aged_cheese_monster_meat_hearth_pizza',
    participants: Object.freeze(['thorin_copperbeard', 'kallen_oathbreaker', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '活了百十岁，老子头一回承认绿皮半兽人里也有真匠人——格鲁姆烤的这张三年洞穴蓝纹奶酪魔物肉圆饼，拉丝能扯出半张盾牌长！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '他宁可被打断獠牙也不肯把酿酪铜锅熔成劫掠箭簇，这份骨气值得我们替他在官道驿站谋一张合法商牌。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '同意。顺便请他把那套低温岩洞青霉菌发酵乳酪的配比写进四国通商互惠名录。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_16_treasure_bug_roe_pancake',
    trigger: 'campfire_night_talk',
    subContext: 'campfire_feast',
    linkedSagaId: 'saga_04_greysail_mimic_smuggling_case',
    dishHintId: 'dm_recipe_12_treasure_bug_coin_roe_blini_platter',
    participants: Object.freeze(['thorin_copperbeard', 'serina_starash', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '心疼死我了……满满一小袋金灿灿的圆币，结果全是席德说的拟态财宝虫！一怒之下拿黄油煎成鱼子酱薄饼吃进肚里，总算解了点气！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '噗嗤，咬破时像鲑鱼籽一样咸鲜爆浆，索林大叔明明吃得胡子都翘起来了。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '照此算来，既然财宝虫专吃伪箱甲壳幼体，它们反倒替南湾税库省下了大笔巡防花销呢。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_17_barometz_plant_lamb_debate',
    trigger: 'dungeon_house_hearth',
    subContext: 'golden_country_orchard',
    linkedSagaId: 'saga_01_golden_country_chef',
    dishHintId: 'dm_recipe_05_barometz_roast_chop_golden_apple_jam',
    participants: Object.freeze(['lyra_cindercandle', 'serina_starash', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '从藤蔓荚果里长出来的植物羊巴罗梅茨，烤熟之后既有小羊排的脂香、又带着甜瓜般的清甜，素食苦修士吃了究竟算不算破戒呢？' }),
      Object.freeze({ speakerId: 'serina_starash', text: '植物分类上它结自瓜蒂、靠光合作用与地热生长，严格来说跟烤南瓜是一个性质。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '那沉钟修道院的清规戒律怕是要被黄金乡这道金苹果酱烤排彻底改写了。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_18_sky_dragon_pressure_clay_roast',
    trigger: 'campfire_night_talk',
    subContext: 'highland_camp',
    linkedSagaId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    dishHintId: 'dm_recipe_18_griffon_marbled_sirloin_berry_reduction',
    participants: Object.freeze(['kallen_oathbreaker', 'serina_starash', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', text: '真亏王都神官们能把古银龙的《高空湿陶泥封炉蜜炙肋排方》误译成“天火焚城末日预言”，害得全城囤了三天干粮。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '哈哈哈哈！“出锅记得撒粗海盐”译成“沧海化盐之灾”，那帮老神官平时准没自己下过厨！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '看着老骑士科林和二十八岁的老狮鹫白雪吃完热蜜肉重新振翅冲上云海的那一幕，这趟浮空岛没白跑。' })
    ])
  }),

  // ---- Group C (19-27): 异乡穿越传说、19石无魔力机械怀表与故乡星空 ----
  Object.freeze({
    id: 'bnt_v18_hearth_19_hoshino_non_magic_hero',
    trigger: 'campfire_night_talk',
    subContext: 'starry_campfire',
    weather: 'starfall_meteor',
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    participants: Object.freeze(['serina_starash', 'kallen_oathbreaker', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', text: '听着这枚十九石银壳怀表的滴答声，我常在想——三百年前那位不通剑术与咒文的远海青年，独自站在满朝冷眼的王廷里时该有多孤单。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '可当王侯权贵在裂隙震颤面前束手无策时，救下十万苍生的偏偏是他手里的白粉笔与算纸。勇者之名不在神力，而在担当。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '他把开启归途的最后一束星力留给了这片大地，愿今夜的流星也能照见他梦里的故园春樱。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_20_iron_train_without_mana',
    trigger: 'campfire_night_talk',
    subContext: 'starry_campfire',
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    participants: Object.freeze(['thorin_copperbeard', 'serina_starash', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '星野手札里写他故乡有一种不烧半颗魔晶、单凭水汽活塞与铁轨便能牵引百车日行千里的“蒸汽铁骑”！老子做梦都想瞧瞧那连杆齿轮是怎么咬合的！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '还有不借传讯法印、顺着铜丝便能隔山传音的鸣簧机巧……真难想象没有魔网的天地竟能凭格物匠艺走到那一步。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '若真有日行千里的铁车，苍风草原到灰帆港的过冬救灾粮便再也不会因大雪断道了。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_21_if_we_crossed_to_tokyo',
    trigger: 'dungeon_house_hearth',
    subContext: 'sunken_study',
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    participants: Object.freeze(['thorin_copperbeard', 'serina_starash', 'kallen_oathbreaker', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '假如哪天我们四个不小心踩进召唤阵，掉进了星野先生那个没有魔物也没有魔法的故乡城市，大家靠什么谋生呀？' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '那还用问！老子支一口双格生铁大锅开间“铜须炭火炙肉麦酒肆”，保准整条长街的工匠脚夫下了工都排队排到巷子口！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '我去他们不修法术、专研算筹星象的格物学宫旁听星历学，至于凯伦……你背着五尺宽刃巨剑上街，怕是一进城门就得被巡城卫拦下问话。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '……那我便去托林的酒肆看门护院兼掌案切肉，刀工我总归不会丢手。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_22_schrodinger_cat_chalkboard',
    trigger: 'dungeon_house_hearth',
    subContext: 'sunken_study',
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    participants: Object.freeze(['thorin_copperbeard', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '官道六芒石环黑板上画的那只“关在黑箱子里既死又活的猫”到底是啥暗语？星野先生家里养的猫也是宝箱怪变的？' }),
      Object.freeze({ speakerId: 'serina_starash', text: '那是星野先生留下的算学设问，讲未启封前推演万事的虚实两态！不过……拿佩恩老板未敲铜指套前的封铅货箱来打比方，倒也意外地贴切。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '我就说嘛！拿长铁钎蘸热醋往缝里一试，是死木箱还是活甲壳怪立时见分晓！' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_23_musicbox_pentatonic_lullaby',
    trigger: 'campfire_night_talk',
    subContext: 'aurora_campfire',
    weather: 'mana_aurora_tide',
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    participants: Object.freeze(['lyra_cindercandle', 'serina_starash', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '极光潮升起来了……再拧半圈那只水晶八音盒吧，听着罗蕾莱和过弦的这段异乡摇篮曲，守夜时眼皮都不觉得酸涩了。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '音梳齿距循的是清雅古朴的五声宫商韵律，与东海彼岸流传的旧谣颇有几分神似。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '无论隔着多少重晶壁系，母亲哄孩子入睡的曲调总归是相通的。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_24_ban_forced_hero_summoning',
    trigger: 'campfire_night_talk',
    subContext: 'starry_campfire',
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    participants: Object.freeze(['kallen_oathbreaker', 'serina_starash', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '自己国度捅出的深渊篓子，却想靠强行撕裂界壁抓一个无辜异乡少年来填命——旧王朝那些星术权贵与暮望封井的贪官并无二致。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '所以我完全赞成星野后人的提议：把召唤母本彻底锁死，只保留观测星海的天文阻尼灯塔。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '我们自己的家园，理应由我们自己握紧剑盾与药钵去守护。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_25_guild_six_metal_plaques',
    trigger: 'campfire_night_talk',
    subContext: 'campfire_rest',
    participants: Object.freeze(['thorin_copperbeard', 'kallen_oathbreaker', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '摸摸咱们如今升级后的灰星公会金属铭牌——从刚进碎石驿时的灰铁、青铜、精银一路锻到耀金、青纹银乃至山铜光泽，这分量才配得上咱们踩烂的靴底！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '山铜铭牌边缘掺了星界陨铁与火山赤铜，抗魔腐蚀度确实是一等一的工艺品。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '铭牌是什么金属不打紧，紧要的是接下的每一桩百姓委托都没砸在咱们手里。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_26_almiraj_snowball_and_camels',
    trigger: 'campfire_night_talk',
    subContext: 'blizzard_campfire',
    weather: 'blizzard',
    linkedSagaId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    participants: Object.freeze(['lyra_cindercandle', 'thorin_copperbeard', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '外头暴风雪刮得紧，听——远处山口传来巴图商帮那口八斤低音青铜母铃“咚、咚”的回响，听着心里真踏实。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '那只戴青纹银传信筒的金角小雪兔“雪团”比十个斥候还机灵！谁以后再敢拿一角兔炖咖喱，老子第一个跟他急！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '放心，锅里炖的是高原牦牛酥油驱寒汤，给雪团单留了两根甜胡萝卜。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_27_spatial_pouch_sorting',
    trigger: 'dungeon_house_hearth',
    subContext: 'hearth_safehouse',
    participants: Object.freeze(['serina_starash', 'thorin_copperbeard', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', text: '谁把半扇腌火蜥蜴肋排和我的《高阶星界折光卷轴》塞进同一个次元扩容格里的？卷轴边角都腌入味了！' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '次元袋里恒温干燥，挂腊肉最不容易长霉嘛！再说带点孜然香放火球术不是更有威慑力？' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '我已经用油纸帮你们分好生鲜格、遗物封泥旧匣格和卷轴格啦，两位快趁热喝汤吧。' })
    ])
  }),

  // ---- Group D (28-36): 野外雨雪篝火思乡、半生伤痕和解与王冠终局五路抉择 ----
  Object.freeze({
    id: 'bnt_v18_hearth_28_rainy_night_margaret_socks',
    trigger: 'campfire_night_talk',
    subContext: 'rainy_campfire',
    weather: 'passing_shower',
    linkedSagaId: 'saga_03_living_armor_old_veteran',
    participants: Object.freeze(['kallen_oathbreaker', 'lyra_cindercandle', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '秋雨钻靴筒最要命，还得是麦风村玛格丽特婆婆织的这双双股加厚苦艾羊毛袜，往篝火边一烘，脚底板暖到天灵盖！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '婆婆守了四十年风灯才盼回一封绝笔家书，却还把补发的抚恤金全捐出来给下迷宫的年轻人买救生绳……' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '每当觉得这世道烂透了的时候，总有像婆婆和托比亚斯这样的普通人替人间把底线撑住。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_29_thunderstorm_dullahan_oath_reflection',
    trigger: 'campfire_night_talk',
    subContext: 'rainy_campfire',
    weather: 'thunderstorm',
    linkedSagaId: 'saga_06_dullahan_seventh_general_oath',
    participants: Object.freeze(['kallen_oathbreaker', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', text: '雷雨夜你又在用油石细磨剑刃中段那道崩口了，凯伦。还在想铁棘断桥旧税卡里独守阵亡名册的老凯索？' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '以前我总觉得割去灰旗营徽记的自己是个无处容身的弃卒；可看见第三十一戍卫营蒙冤百年仍护住边民、老凯索三代守卡不弃寸心，我忽然释怀了——官印会脏，护民之剑不会。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '你能想通这一层，那道崩口便不再是伤疤，而是你的勋章了。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_30_homesickness_four_homelands',
    trigger: 'campfire_night_talk',
    subContext: 'rainy_campfire',
    participants: Object.freeze(['serina_starash', 'thorin_copperbeard', 'lyra_cindercandle', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '雨打篷布的声音，真像沉钟河湾春分涨潮时拍在药庐木桩上的水声……打完北山这一仗，你们最想念老家的什么？' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '铜砧赤岩西门老炉头刚出窖的烟熏黑麦啤，配一整盘滋滋冒油的烤野猪肋排！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '白桦城高塔藏书阁雨后带着松针冷露与旧羊皮卷清香的顶层露台……虽然清静，却不及跟你们几个围炉拌嘴这般有人气。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '我本无故乡可回；不过橡木桶旅店二楼靠窗那张能听见水车响的木桌，倒真有了几分家的模样。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_31_blizzard_shared_cloak_and_broth',
    trigger: 'campfire_night_talk',
    subContext: 'blizzard_campfire',
    weather: 'blizzard',
    participants: Object.freeze(['thorin_copperbeard', 'lyra_cindercandle', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '把挡风石墙再垒高两块！星灰妹子、莱拉丫头，坐往火堆上风口挪挪，我这身矮人重甲挡白毛风正好当屏风使！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '哼，本法师给自己加了恒温结界……好吧，结界边缘分你半尺，省得你胡子结冰珠子叮当乱响。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '姜片红枣炖走路菇滚开啦，一人一大碗，喝完连指尖都是暖的！' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_32_crown_choice_debate_shatter_vs_seal',
    trigger: 'campfire_night_talk',
    subContext: 'crown_eve_vigil',
    participants: Object.freeze(['serina_starash', 'kallen_oathbreaker', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', text: '离裂冠深渊圣堂越近，逆铭回路的魔网躁动就越刺耳。若让我选，真想用猛火硝石把那顶祸乱六百年的古王冠连同祭坛炸个粉碎，永绝野心家念想！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '可一旦强行引爆，北峡地脉震荡只怕会波及下方的黄金乡与河谷村镇；重铸七道冷铁正铭封印，或是由修道院、商会与巡林卫三钥共守，或许更稳妥些。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '无论封存还是彻底销毁，关键在执锤之人的心术。到祭坛前那一刻，我们信领队的决断。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_33_crown_choice_debate_throne_vs_concord',
    trigger: 'campfire_night_talk',
    subContext: 'crown_eve_vigil',
    participants: Object.freeze(['kallen_oathbreaker', 'thorin_copperbeard', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '说句实在话，王都枢密院那帮只会喝红酒扯皮的老爷连条石桥都护不住！倘若咱们领队真戴上裂冠执掌边疆铁律，也比贪官当道强百倍！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '王冠最擅长的就是把屠龙者熬成新的恶龙。比起一人独断，我更愿看到四国六盟在金印合纵契约下彼此制衡、共护苍生。' }),
      Object.freeze({ speakerId: 'serina_starash', text: '十邦合纵共治虽难，却也是唯一能让浑天星轨、矮人深炉与百草泽寨不再兵戎相见的大道。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_34_first_rainy_day_retrospective',
    trigger: 'campfire_night_talk',
    subContext: 'rainy_campfire',
    participants: Object.freeze(['kallen_oathbreaker', 'serina_starash', 'thorin_copperbeard', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '想当初咱们在碎石水车峡谷刚碰头那场冷雨，谁能想到一张普普通通的生铁矿催货单，竟一路查出了十邦秘谋、地下黄金乡和三百年前的异界怀表！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '那时我还嫌你重弩上油味太冲，凯伦冷着张脸半天不吭一声，莱拉连跟酒保讨碗热水都要脸红。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '现在可好啦，四个人围着一口铁锅连宝箱怪蟹黄和史莱姆宽粉都能抢得热火朝天。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '敬那张催货单，也敬橡木桶旅店那场让我们同路的冷雨。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_35_sunken_inn_guestbook_signatures',
    trigger: 'dungeon_house_hearth',
    subContext: 'mandarin_hotpot_inn',
    linkedSagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    participants: Object.freeze(['lyra_cindercandle', 'thorin_copperbeard', 'serina_starash', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '我在米拉前辈留下的《团圆火锅手记》空白页签好名啦，还把新熬的牛油茱萸底料封进青瓷坛留给下一支推门进来的冒险队！' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '把老子的名字写大点！旁边注明“铜须亲手给双格生铁锅刮锈养油一次，后人用完不擦锅底者诅咒他喝麦酒没沫儿”！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '幼稚。我在页脚补了一道恒温保鲜微印，确保三年内打开瓷坛香料依旧醇厚。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '薪火相传，莫过于此。走吧，吃饱了热饭，该去会会深渊最底层的正主了。' })
    ])
  }),
  Object.freeze({
    id: 'bnt_v18_hearth_36_promise_of_reunion_banquet',
    trigger: 'campfire_night_talk',
    subContext: 'crown_eve_vigil',
    linkedSagaId: 'saga_01_golden_country_chef',
    participants: Object.freeze(['thorin_copperbeard', 'serina_starash', 'lyra_cindercandle', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', text: '立个字据！等明天把裂冠祭坛这档子破事摆平了，谁也不准一声不吭拍屁股走人——先回五层金穗田庄找雷蒙老总厨和提奥吃满三天丰年流水席！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', text: '还要叫上格鲁姆烤奶酪大圆饼、请罗蕾莱弹竖琴、给玛格丽特婆婆和托比亚斯老先生留主桌！' }),
      Object.freeze({ speakerId: 'serina_starash', text: '行，看在古银龙蜜炙肋排和冰镇蜂蜜史莱姆冻的份上，白桦城的返程马车我可以推迟半个月。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', text: '一言为定。刀剑入鞘之日，同席举杯之时。' })
    ])
  })
]);

/* ============================================================================
 * V18 R5-06: 24 Ambient 12-Weather x 6-Stratum Subterranean Village Ensemble
 * Real-Time Party Banters & Intertextual World-Flag Echoes
 * ========================================================================== */

export const AMBIENT_WEATHER_AND_STRATUM_PARTY_DIALOGUES_V18 = Object.freeze([
  Object.freeze({
    id: 'amb_v18_01_spring_blossom_petal_gust',
    titleZh: '春花暖风',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['spring_blossom_petal_gust', 'spring_blossoms']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_01_golden_country_chef', 'saga_12_four_companions_campfire_hotpot_memories']),
    participants: Object.freeze(['serina_starash', 'kallen_oathbreaker', 'thorin_copperbeard', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '风里卷起满天粉白山樱与青绿新叶，连药囊带子上都落了三片花瓣，总算不用整天闻地底潮湿的青苔味了。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '山里行猎的老猎户常趁春花初开摘半兜厚花萼，拿粗岩盐和青梅醋腌上一宿，明早裹进热大麦团子里格外提神。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '春风平顺，游离灵气也比冬月温润许多，连校准路标法印都省了不少心力。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '前方溪亭背风向阳，歇脚饮口热茶再赶下午的驿路。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_01_sakura_dryad_teaparty',
        triggerFlags: Object.freeze(['v18_event_10', 'sakura_dryad', 'dryad_tea', 'saga_01']),
        speakerId: 'lyra_cindercandle',
        speakerNameZh: '莱拉',
        choiceMemoryNoteZh: '回响：东林古樱树下与花灵共饮春蜜茶席的旧缘',
        text: '上次在古樱树下与林间花灵共饮春蜜露之后，每回路过林道都有顺风花瓣相送，像是老朋友在枝头打招呼。'
      }),
      Object.freeze({
        echoId: 'echo_amb_01_golden_fruit_preserve',
        triggerFlags: Object.freeze(['v18_enc_35', 'barometz', 'golden_fruit']),
        speakerId: 'thorin_copperbeard',
        speakerNameZh: '托林',
        choiceMemoryNoteZh: '回响：在地下五层田庄丰收祭获赠的金果干脯',
        text: '再切两片五层田庄提奥送的金果脯配花茶，地上地下的好年景就都在这只茶碗里了。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_02_monsoon_downpour_storm',
    titleZh: '骤雨行军',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['monsoon_downpour_storm', 'rain']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_09_slime_aqueduct_purification_project', 'saga_12_four_companions_campfire_hotpot_memories']),
    participants: Object.freeze(['kallen_oathbreaker', 'thorin_copperbeard', 'serina_starash', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '雨点斜着往领口灌，湿泥地最容易掩盖暗桩绊索，大家放轻脚步踩稳石基走。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '放心，弩弦和防风燧石匣我都裹了三层桐油布，等找到岩檐歇脚，先给每人烘干靴筒再煮一锅热姜汤。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '雨水虽凉，却也冲淡了队伍留下的足迹气味，前面古渡石亭已有避雨处。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '把干毛毡留给背药箱的莱拉，我撑一道折风微障护住卷轴匣便是。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_02_aqueduct_slime_drainage',
        triggerFlags: Object.freeze(['saga_09', 'v18_enc_33', 'slime_aqueduct', 'emerald_slime']),
        speakerId: 'kallen_oathbreaker',
        speakerNameZh: '凯伦',
        choiceMemoryNoteZh: '回响：协助水务司莱纳斯疏通高架引水渠的抉择',
        text: '多亏先前帮水务官莱纳斯修通了高架暗渠排水闸，瞧官道两侧水沟清亮畅通，这场急雨也没淹没低洼驿路。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_03_summer_sunshower_rainbow_mist',
    titleZh: '雨后双虹',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['summer_sunshower_rainbow_mist']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_02_otherworlder_hoshino_pocketwatch']),
    participants: Object.freeze(['npc_hoshino_stargazer', 'serina_starash', 'lyra_cindercandle', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '日头还亮晃晃挂在半空，银丝雨雾对面竟同时架起了主副两道七彩长虹！' }),
      Object.freeze({ speakerId: 'npc_hoshino_stargazer', speakerNameZh: '星野司辰', text: '主虹与副虹交映的折光度数分毫不差，先祖留下的观星手札里曾画过一模一样的夏雨晴虹。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '将天象化作严谨的折光刻度，正是坠星台最难得的学问。虹雾之中水光清澈，远眺视野极佳。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '老渔夫常讲太阳雨落进溪湾时金斑鳟鱼最爱浮上水面，今晚宿营怕是有鲜鱼汤喝喽！' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_03_pocketwatch_repaired',
        triggerFlags: Object.freeze(['saga_02', 'v18_enc_36', '19jewel', 'pocketwatch', 'v18_event_11']),
        speakerId: 'npc_hoshino_stargazer',
        speakerNameZh: '星野司辰',
        choiceMemoryNoteZh: '回响：寻回星辰怀表擒纵轮芯并校准古观星碑',
        text: '自从找回十九石擒纵轮芯，怀表走时的滴答节拍与草叶落雨声应和如一，三百年的守望总算有了回音。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_04_eclipse_crimson_miasma',
    titleZh: '蚀日残阳',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['eclipse_crimson_miasma', 'necro_graveyard_mist']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_06_dullahan_seventh_general_oath']),
    participants: Object.freeze(['kallen_oathbreaker', 'npc_elena_silverfeather', 'thorin_copperbeard', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '黑曜阴翳把正午日轮遮成了暗金血环，荒野瘴气骤增，潜伏凶兽随时可能躁动扑袭。' }),
      Object.freeze({ speakerId: 'npc_elena_silverfeather', speakerNameZh: '艾琳娜', text: '收拢盾阵莫乱心神！越是天光晦暗之时，巡卫与游侠的剑锋越该替近处村镇守住退路。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '天象再凶也不过外物，只要手里的剑还记得为何而挥，便没有劈不开的暗夜。我走最前排。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '辟瘴苦艾香囊我都给大伙儿系在领口了，尽管放开手脚迎战！' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_04_dullahan_caius_honor',
        triggerFlags: Object.freeze(['saga_06', 'v18_event_04', 'dullahan', 'silver_lily_spur']),
        speakerId: 'kallen_oathbreaker',
        speakerNameZh: '凯伦',
        choiceMemoryNoteZh: '回响：在铁棘断桥旧税卡协助凯索洗清第三十一戍卫营百年冤屈',
        text: '每逢晦暗天色，我总会想起断桥旧税卡擦拭阵亡碑刻的老税官凯索——替那三十一名守关忠魂洗净污名，此行无憾。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_05_isekai_mana_aurora_spore_tide',
    titleZh: '极光夜话',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['isekai_mana_aurora_spore_tide', 'summer_fireflies']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_02_otherworlder_hoshino_pocketwatch', 'saga_10_dungeon_cleaner_unmovable_brick_cipher']),
    participants: Object.freeze(['npc_hoshino_stargazer', 'serina_starash', 'lyra_cindercandle', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '苍青与金绿极光像绸带一样铺满夜空，连云海高处那道古老的六芒星轨暗纹都映出来了！' }),
      Object.freeze({ speakerId: 'npc_hoshino_stargazer', speakerNameZh: '星野司辰', text: '那道高天星轨正是三百年前先祖为平抑地脉潮汐布下的天穹镇石阵，每逢灵脉满溢便化作极光缓缓释压。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '在澄明极光下辨认古物暗铭格外清晰，积存的蒙尘器物正好趁今夜细加考据。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '夜色澄净，百步外风吹草动一目了然，今夜守夜倒省心不少。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_05_aurora_telemetry_pact',
        triggerFlags: Object.freeze(['v18_event_11', 'aurora_station', 'time_capsule', 'saga_02']),
        speakerId: 'serina_starash',
        speakerNameZh: '瑟琳娜',
        choiceMemoryNoteZh: '回响：在断层高原古石环重建极光观测桩并拓印古星图',
        text: '看西北高原亮起的那四盏星蓝导光灯，正是先前与坠星台共建的观测桩在平稳疏导夜潮。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_06_thunder_tempest_lightning',
    titleZh: '雷云急雨',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['thunder_tempest_lightning', 'thunderstorm']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_11_sky_island_dragon_recipe_griffon_knight']),
    participants: Object.freeze(['thorin_copperbeard', 'kallen_oathbreaker', 'serina_starash', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '闷雷把翻滚乌云照得雪亮！长枪和铁戟先收低些，莫在山脊高处引来落雷。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '铜砧锻甲内衬都缝了厚实的浸油鞣革，稳当得很！倒是这雷鸣天气正适合淬炼导雷弩矢。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '雷云压顶时风向多变，远程射击须多留半寸风偏。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '顺着山坳背坡快步过岭，赶在暴雨倾盆前抵达前站石铺。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_06_sky_dragon_tablet',
        triggerFlags: Object.freeze(['saga_11', 'v18_event_12', 'draconic_bbq']),
        speakerId: 'thorin_copperbeard',
        speakerNameZh: '托林',
        choiceMemoryNoteZh: '回响：破译浮空岛坠落的古龙封泥石炉铭碑并助老骑士重返云海',
        text: '这雷云翻涌的气势真像浮空岛那座古龙石窑，老骑士科林与白雪此刻怕是已在云层上方乘风巡飞了。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_07_autumn_amber_leaf_gale',
    titleZh: '秋风驼铃',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['autumn_amber_leaf_gale', 'falling_leaves']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_08_almiraj_courier_camel_blizzard_rescue']),
    participants: Object.freeze(['npc_caravan_master_batu', 'thorin_copperbeard', 'kallen_oathbreaker', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'npc_caravan_master_batu', speakerNameZh: '驼商首巴图', text: '爽快的好秋风！金黄银杏与红枫顺着官道往南飘，双峰重驼最爱这种干爽凉风，脚程比伏天快出一成半！' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '连重甲缝里都透着清爽劲儿！巴图老哥，驼鞍袋里那坛草原马奶酒还在不在？到前头驿亭咱们抿两口！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '趁秋高气爽挑几片脉络完整的红枫叶夹进草药志当书签，看着就叫人欢喜。' }),
      Object.freeze({ speakerId: 'npc_caravan_master_batu', speakerNameZh: '驼商首巴图', text: '哈哈，好酒好风好同伴，这趟四国金秋商路走得值当！' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_07_camel_post_pact',
        triggerFlags: Object.freeze(['saga_08', 'v18_event_05', 'almiraj', 'camel_post']),
        speakerId: 'npc_caravan_master_batu',
        speakerNameZh: '驼商首巴图',
        choiceMemoryNoteZh: '回响：雪山垭口营救金角信使兔与驼队并打通跨邦驼铃邮路',
        text: '自从在暴雪垭口救下金角信使兔、打通跨邦驼铃邮路，沿途哨卡一听咱这低音铜驼铃便痛快验放，这份情驿盟永记在心！'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_08_dense_valley_spirit_fog',
    titleZh: '幽谷浓雾',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['dense_valley_spirit_fog', 'fog', 'mist']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_05_petrified_gorge_cockatrice_mirror', 'saga_04_greysail_mimic_smuggling_case']),
    participants: Object.freeze(['npc_blind_artisan_tobias', 'kallen_oathbreaker', 'lyra_cindercandle', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '谷中白雾浓得十步外便不见路碑，只有林冠漏下几束斜阳，大家莫乱碰路边可疑木箱。' }),
      Object.freeze({ speakerId: 'npc_blind_artisan_tobias', speakerNameZh: '盲眼银镜匠托比亚斯', text: '呵呵，明眼人入浓雾易慌，老朽这双盲眼反倒自在。左前三十步溪水撞卵石是清音，跟着老朽手杖笃笃声走便是。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '托比亚斯先生耳力过人。借白雾掩护保持紧凑队形，反倒便于我方隐蔽前行。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '我在每人披风扣上系了一小截微光萤草绳，前后三步看得真切，外人却难察觉。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_08_cockatrice_mirror_victory',
        triggerFlags: Object.freeze(['saga_05', 'v18_event_07', 'cockatrice', 'tobias', 'mirror']),
        speakerId: 'npc_blind_artisan_tobias',
        speakerNameZh: '盲眼银镜匠托比亚斯',
        choiceMemoryNoteZh: '回响：执托比亚斯水银凹面银镜反制蛇尾鸡并解救石化骑士',
        text: '自从在西谷拿这面水银凹面镜盾反折凶光、救醒被石封的年轻骑士，老朽摸着镜框总算了却了半生心愿。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_09_winter_snowfall_flurry',
    titleZh: '初雪寒途',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['winter_snowfall_flurry', 'snow']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_03_living_armor_old_veteran']),
    participants: Object.freeze(['lyra_cindercandle', 'kallen_oathbreaker', 'thorin_copperbeard', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '细雪落在羊毛手套上半天不化，松针和石桥栏杆像撒了一层白霜般安静。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '初雪湿寒，霜系术式凝结虽快，石阶薄冰却最易滑脚。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '把披风领扣系紧，过桥时踩我踏实过的脚印走。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '我怀里温着加了干姜粉和胡桃仁的蜂蜜肉脯，每人先嚼一块暖身子！' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_09_widow_winter_socks',
        triggerFlags: Object.freeze(['saga_03', 'v18_enc_35', 'winter_socks', 'margaret', 'barometz']),
        speakerId: 'lyra_cindercandle',
        speakerNameZh: '莱拉',
        choiceMemoryNoteZh: '回响：协助玛格丽特婆婆转交冬袜家书并获赠金绒厚冬袜',
        text: '穿上玛格丽特婆婆亲手织的厚绒冬袜，踩在雪地里脚心像揣着暖炉一般踏实。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_10_howling_alpine_blizzard',
    titleZh: '风雪热汤',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['howling_alpine_blizzard', 'blizzard']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_08_almiraj_courier_camel_blizzard_rescue', 'saga_12_four_companions_campfire_hotpot_memories']),
    participants: Object.freeze(['thorin_copperbeard', 'kallen_oathbreaker', 'serina_starash', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '横切白毛风刮在铁甲上直冒火星！都往老子身后靠紧，矮人下盘稳，狂风休想吹退半步！' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '折风障壁已撑开，但极寒风口夺人体温极快，须尽快饮一口热汤驱寒。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '双层铜壶里灌满了红茱萸与老姜熬的辛香骨汤，大家各饮两口暖透手脚！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '一口热汤下肚寒意顿消，跟紧我冲过前头避风崖口！' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_10_mandarin_hotpot_vigil',
        triggerFlags: Object.freeze(['saga_12', 'v18_event_03', 'hotpot', 'almiraj']),
        speakerId: 'lyra_cindercandle',
        speakerNameZh: '莱拉',
        choiceMemoryNoteZh: '回响：以双格生铁锅红汤在风雪山口救援受冻新人冒险队',
        text: '这壶救命辣汤正是按向阳农庄双格铁锅的红汤方子熬的，当初救活晨雀新手队靠它，今日闯冰山口也靠它。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_11_volcanic_cinder_ashfall',
    titleZh: '焦灰余烬',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['volcanic_cinder_ashfall', 'volcanic_ash_embers', 'ash_embers']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_11_sky_island_dragon_recipe_griffon_knight']),
    participants: Object.freeze(['thorin_copperbeard', 'serina_starash', 'kallen_oathbreaker', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '漫天焦灰夹着上升赤红火星，大家都把湿亚麻巾蒙好口鼻，莫吸入滚烫硫烟。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '外行嫌火山细灰脏，咱铜砧铁匠瞧着却是宝贝！这种玄武细灰兑上白石英砂，正是折叠锻钢最好的保温覆土！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '背风石窝里的温热细灰还能把湿泥裹好的甘薯慢慢焖熟，歇脚时正好充饥。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '落脚前先拿铁钎探准灰层底下没有暗火裂口，稳妥为先。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_11_wyvern_oven_hunt',
        triggerFlags: Object.freeze(['saga_11', 'v18_event_12', 'wyvern', 'dragon_steak']),
        speakerId: 'thorin_copperbeard',
        speakerNameZh: '托林',
        choiceMemoryNoteZh: '回响：浮空岛古龙石窑蜜炙秘谱与老狮鹫骑士历险',
        text: '一闻见这股滚烫玄武岩火气，就想起浮空岛上那座古龙恒温石炉烤出的蜜炙厚肉排！'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_12_clear_radiant_breeze',
    titleZh: '晴空整备',
    category: 'celestial_weather',
    weatherIds: Object.freeze(['clear_radiant_breeze', 'clear']),
    stratumFloor: null,
    nearbyHouseIds: Object.freeze([]),
    linkedSagaIds: Object.freeze(['saga_01_golden_country_chef', 'saga_12_four_companions_campfire_hotpot_memories']),
    participants: Object.freeze(['npc_lorelei_wandering_diva', 'thorin_copperbeard', 'lyra_cindercandle', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '碧空万里，百丈外山脊哨塔的旗号都瞧得真真切切！趁日头干爽赶紧晒透行囊潮气，清点钩索和火绒。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '行军铁锅也拿沸水刷净晒干、薄擦一层熟油，这样再进潮湿深穴也不怕生红锈。' }),
      Object.freeze({ speakerId: 'npc_lorelei_wandering_diva', speakerNameZh: '游吟歌姬罗蕾莱', text: '暖阳清风落在诸位擦剑晒囊的肩头，比王城戏台上的排场动人多了，正合拨弦谱进新曲。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '视野开阔则远近戒备皆占上风。养足精神，一鼓作气赶赴前路。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_12_lorelei_ballad_echo',
        triggerFlags: Object.freeze(['saga_01', 'saga_06', 'saga_09', 'v18_enc_34', 'v18_enc_36']),
        speakerId: 'npc_lorelei_wandering_diva',
        speakerNameZh: '游吟歌姬罗蕾莱',
        choiceMemoryNoteZh: '回响：罗蕾莱将旅途义举谱入四国酒馆传唱的叙事长歌',
        text: '如今我在白鸥港与橡木桶旅店弹唱诸位排难解纷的诗篇时，满堂旅人都会拍案合唱副歌呢！'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_13_f1_sunken_royal_cottage',
    titleZh: '天窗旧街',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 1,
    stratumId: 'stratum_1_skylight_moss_ruin_graveyard',
    nearbyHouseIds: Object.freeze(['sunken_royal_stone_cottage']),
    linkedSagaIds: Object.freeze(['saga_03_living_armor_old_veteran']),
    participants: Object.freeze(['serina_starash', 'kallen_oathbreaker', 'thorin_copperbeard', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '深井一层并非死寂墓道——塌陷天窗漏下束束日光，古树须根缠着青苔石街，连双层半木石屋的雕花窗棂都完好如初。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '看屋檐烟道与门前旧菜畦，昔年古镇缓降入地脉空腔后，街坊们曾借天窗雨水在此生息过数代人。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '进门先慢半步！老石屋橡木门槛底下最爱藏旧式翻板机关，等我拿铁钎探实门栓再推门。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '二楼木露台视野开阔、壁炉尚稳，清扫一番便是稳妥的浅层据点。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_13_veteran_letter_memory',
        triggerFlags: Object.freeze(['saga_03', 'v18_enc_35', 'sunken_barracks', 'margaret']),
        speakerId: 'kallen_oathbreaker',
        speakerNameZh: '凯伦',
        choiceMemoryNoteZh: '回响：在旧兵营寻获老兵未寄家书并送还地表遗孀玛格丽特婆婆',
        text: '街角那块近卫路牌正是老兵家书里提过的北街口，迟到四十年的平安信既已归家，旧街忠魂也该安息了。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_14_f1_guild_relay_outpost',
    titleZh: '深井哨屋',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 1,
    stratumId: 'stratum_1_skylight_moss_ruin_graveyard',
    nearbyHouseIds: Object.freeze(['adventurer_guild_relay_outpost_house']),
    linkedSagaIds: Object.freeze(['saga_04_greysail_mimic_smuggling_case', 'saga_02_otherworlder_hoshino_pocketwatch']),
    participants: Object.freeze(['npc_night_owl_cid', 'npc_elena_silverfeather', 'kallen_oathbreaker', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'npc_night_owl_cid', speakerNameZh: '夜枭席德', text: '哟，四国有名有号的精锐小队光临一层公会中继木屋！解毒草、火把油、磨刀石俱全，可要顺手挑只三层运河捞上来的古旧封泥匣？' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '未验明合页与呼吸孔的旧木匣少碰为妙，上回新晋探窟队便在货堆里吃过寄居伪箱的亏。' }),
      Object.freeze({ speakerId: 'npc_elena_silverfeather', speakerNameZh: '艾琳娜', text: '哨屋墙上的探窟留言板倒很实在，前队刚标出二层暗河涨水与四层巡逻甲路线，我们也把排清的险道补画上去吧。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '这规矩地道！地下讨生活就靠前人栽树后人乘凉，我再往公用柴堆添两捆干松明。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_14_gate_blindbox_charter',
        triggerFlags: Object.freeze(['v18_enc_36', '19jewel', 'appraisal_charter', 'mimic_blindbox']),
        speakerId: 'npc_night_owl_cid',
        speakerNameZh: '夜枭席德',
        choiceMemoryNoteZh: '回响：在石门旧物竞价会上识破拟态伪箱并寻获怀表擒纵轮芯',
        text: '自打领队在石门广场一眼识破三号伪装樟木匣、用底价淘走十九石怀表轮芯，我如今收旧匣都先熏一遍艾烟才敢上架！'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_15_f2_bioluminescent_watermill_house',
    titleZh: '暗河水车',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 2,
    stratumId: 'stratum_2_bioluminescent_giant_mushroom_gorge',
    nearbyHouseIds: Object.freeze(['underground_stream_watermill_house']),
    linkedSagaIds: Object.freeze(['saga_09_slime_aqueduct_purification_project']),
    participants: Object.freeze(['lyra_cindercandle', 'serina_starash', 'thorin_copperbeard', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '两三丈高的幽蓝荧光巨蕈像撑开的星伞，暗河推动橡木水车哗啦旋转，水花溅在苔石上亮晶晶的！' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '这座二层暗河水车磨坊堪称浅层水脉的枢纽，水轮翻动替暗河增氧，河滩翠玉净水软泥又滤净了上游酸泥。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '老磨坊石碾磨出的烘蕈麦粉自带一股松木醇香，烙成厚麦饼比干硬军粮强出十倍！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '只取挡道成熟的菌株、留足幼苗不伤根脉，这间地下磨坊才能长久接济过路旅人。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_15_watermill_shroom_unclogged',
        triggerFlags: Object.freeze(['v18_enc_33', 'watermill_shrooms', 'slime_gel_watermill', 'auto_shroom_slicer']),
        speakerId: 'thorin_copperbeard',
        speakerNameZh: '托林',
        choiceMemoryNoteZh: '回响：在二层暗河水车磨坊疏通菌群堵渠并润滑主轴',
        text: '听这木水轮匀称轻快的转声！自打上次帮老磨工麦肯清通水渠、调顺主轴，檐下天天都挂满烘脆的香菇片！'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_16_f2_monster_gourmet_safe_lodge',
    titleZh: '石庐夜炊',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 2,
    stratumId: 'stratum_2_bioluminescent_giant_mushroom_gorge',
    nearbyHouseIds: Object.freeze(['monster_gourmet_safe_camp_lodge']),
    linkedSagaIds: Object.freeze(['saga_01_golden_country_chef', 'saga_12_four_companions_campfire_hotpot_memories']),
    participants: Object.freeze(['thorin_copperbeard', 'serina_starash', 'lyra_cindercandle', 'kallen_oathbreaker']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '进避风石庐头一桩规矩：卸背囊、查靴底、支铁锅！地底远征拼的不是花哨剑招，是顿顿有热汤、夜夜睡稳觉！' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '冷硬干粮确实啃得腮帮发酸……咦，锅里这股醇厚鲜香混着焦蒜黄油气味是什么汤底？' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '是按雷蒙老御厨本草方子熬的鲜蕈清汤，下了一把晒干的净水软泥粉条与手撕鲜菇丝，既暖胃又解乏。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '趁热吃饱，今夜按双岗轮值守门，天明再往三层水巷推进。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_16_rookie_hotpot_reunion',
        triggerFlags: Object.freeze(['v18_event_03', 'saga_12', 'rookie', 'hotpot']),
        speakerId: 'lyra_cindercandle',
        speakerNameZh: '莱拉',
        choiceMemoryNoteZh: '回响：在井口用热汤救济受冻新人探窟小队',
        text: '瞧石庐墙角整整齐齐码着的干柴和粗盐罐，正是上次受我们一锅热汤接济的新人小队特意背下来补齐的。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_17_f3_sunken_canal_bell_chapel',
    titleZh: '沉水钟楼',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 3,
    stratumId: 'stratum_3_sunken_canal_water_town',
    nearbyHouseIds: Object.freeze(['sunken_canal_bell_chapel']),
    linkedSagaIds: Object.freeze(['saga_06_dullahan_seventh_general_oath', 'saga_04_greysail_mimic_smuggling_case']),
    participants: Object.freeze(['lyra_cindercandle', 'kallen_oathbreaker', 'serina_starash', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '地下三层竟保存着整片沉水石桥街巷，拱桥跨过幽静暗渠，尖顶礼拜钟楼的青铜古钟仍悬在水雾之上。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '水雾里萦绕着旧城街坊未散的思乡余念，并无凶戾之气，轻叩镇魂铜钟便能抚平徘徊幽影。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '水巷石阶湿滑，缆桩旁常趴着伪装成旧货箱的寄居甲壳怪，落脚前先看准合页。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '礼拜堂石墙厚实且仅有一座单拱桥相连，易守难攻，适合整备歇脚。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_17_vestry_blood_vow',
        triggerFlags: Object.freeze(['saga_06', 'sunken_vestry', 'caius', 'dullahan']),
        speakerId: 'lyra_cindercandle',
        speakerNameZh: '莱拉',
        choiceMemoryNoteZh: '回响：在沉没圣器室查明第三十一戍卫营护民殿后军令',
        text: '长椅背面刻着的双叶白百合纹章，与断桥税官凯索核对的戍卫营撤民底档完全吻合，此处正是当年殿后的最后灯塔。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_18_f3_orc_forager_granary_hut',
    titleZh: '木栅酪坊',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 3,
    stratumId: 'stratum_3_sunken_canal_water_town',
    nearbyHouseIds: Object.freeze(['orc_forager_timber_granary_hut']),
    linkedSagaIds: Object.freeze(['saga_01_golden_country_chef']),
    participants: Object.freeze(['npc_groom_orc_chef', 'thorin_copperbeard', 'kallen_oathbreaker', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'npc_groom_orc_chef', speakerNameZh: '半兽人烘焙师格鲁姆', text: '贵客临门，快进木栅粮棚歇脚！里头地窖凉爽恒温，挂满果木熏火腿和窖足三年的青纹羊奶酪轮！' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '嘶——这熏肋排油润紧实，再抹一厚片微咸回甘的岩洞奶酪夹进石窑硬麦饼里，配黑麦酒真是绝了！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '没有盐渍熏肉与窖藏乳酪手艺，再悍勇的部族也难在不见天日的岩层安稳扎根。' }),
      Object.freeze({ speakerId: 'npc_groom_orc_chef', speakerNameZh: '半兽人烘焙师格鲁姆', text: '只要守住不毁幼崽、不抢猎场的规矩，来我棚屋歇脚的旅人管够品尝！' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_18_ironpot_cheese_contest',
        triggerFlags: Object.freeze(['v18_enc_34', 'v18_event_09', 'blue_cheese', 'royal_pantry_chain']),
        speakerId: 'npc_groom_orc_chef',
        speakerNameZh: '半兽人烘焙师格鲁姆',
        choiceMemoryNoteZh: '回响：协助格鲁姆将岩洞熟成乳酪打通至地表驿站膳房商路',
        text: '自打领队帮咱把岩洞熟成奶酪卖进地表雷蒙老总厨的驿站膳房，族里年轻人天天抢着学揉奶酪，再没人提劫掠商队了！'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_19_f4_dwarven_geothermal_smithy',
    titleZh: '地热锻屋',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 4,
    stratumId: 'stratum_4_dwarven_geothermal_terraces',
    nearbyHouseIds: Object.freeze(['dwarven_geothermal_smithy_cabin']),
    linkedSagaIds: Object.freeze(['saga_10_dungeon_cleaner_unmovable_brick_cipher']),
    participants: Object.freeze(['thorin_copperbeard', 'npc_master_mason_ragna', 'kallen_oathbreaker', 'serina_starash']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '好纯正的地热炉火味！四层矮人锻屋直接引地脉真火入风箱，不添焦炭就能把青纹银与山铜烧透，真是锤炼重兵的宝地！' }),
      Object.freeze({ speakerId: 'npc_master_mason_ragna', speakerNameZh: '营造大匠拉格娜', text: '再瞧这座锻屋的地基——每块玄武条石都刻着初代营造司的自愈榫卯铭文，历经三百年沉降依旧严丝合缝。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '借地热余温正好替全队修整卷刃护甲、烘烤干粮肉脯。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '炉台铭文与上层排水暗渠同出一脉，足见昔年铜砧工匠营造之精密。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_19_living_labyrinth_shortcut',
        triggerFlags: Object.freeze(['saga_10', 'ashlar_golem', 'unmovable_brick', 'shortcut_network']),
        speakerId: 'npc_master_mason_ragna',
        speakerNameZh: '营造大匠拉格娜',
        choiceMemoryNoteZh: '回响：校准方石魔像并破译营造会馆不移砖石捷径网',
        text: '多亏领队破译了会馆的不移砖石密文、校准了维护石偶，如今四层锻屋通往上下的检修捷径已尽数敞开！'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_20_f4_living_armor_corridor_echo',
    titleZh: '古廊空甲',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 4,
    stratumId: 'stratum_4_dwarven_geothermal_terraces',
    nearbyHouseIds: Object.freeze(['ancient_seal_keeper_courtyard_manor']),
    linkedSagaIds: Object.freeze(['saga_03_living_armor_old_veteran']),
    participants: Object.freeze(['kallen_oathbreaker', 'serina_starash', 'thorin_copperbeard', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '留神走廊两侧立着的旧制全身板甲，关节内侧有轻微吸盘摩擦声，那是群居拟态软体贝聚成一体的活动铠甲。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '它们并非死灵怨魂，而是吸附在铁甲搭扣内壁借收缩力挥剑的穴居贝群，钝击硬砸反而会损毁古甲内衬。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '点一束苦艾松脂草烟顺风吹入甲缝，畏苦的软体群便会自行缩壳休眠，既免死斗又不伤旧兵遗物。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '旧制卫戍甲的锁骨第三颗承重销正是受力关节，挑开销钉便能让失控铁甲当场散架！' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_20_orchard_living_armor_wardens',
        triggerFlags: Object.freeze(['saga_03', 'v18_enc_35', 'living_armor', 'one_armed']),
        speakerId: 'kallen_oathbreaker',
        speakerNameZh: '凯伦',
        choiceMemoryNoteZh: '回响：以苦艾烟安抚旧哨廊空甲并见证独臂老兵旧甲护园',
        text: '门廊右侧那具系着金果枝条的旧甲主动收剑让路了——看来五层田庄护园铁甲的善举，连这一层的古甲群落也记得。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_21_f5_golden_country_farmhouse',
    titleZh: '地下田庄',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 5,
    stratumId: 'stratum_5_buried_golden_country_pastoral',
    nearbyHouseIds: Object.freeze(['buried_golden_village_farmhouse']),
    linkedSagaIds: Object.freeze(['saga_01_golden_country_chef', 'saga_03_living_armor_old_veteran']),
    participants: Object.freeze(['npc_golden_orchard_keeper_thio', 'lyra_cindercandle', 'serina_starash', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '深入地底数百尺，推开石门竟是金黄麦浪与白墙石砌农舍，穹顶七棱导光晶洒下的暖光与春日庄园一般无二。' }),
      Object.freeze({ speakerId: 'npc_golden_orchard_keeper_thio', speakerNameZh: '守园人提奥', text: '欢迎来到五层金穗田庄。先祖引地热暖脉稳住土温，借导光晶接引天光，才在深处守住这片金果与绵羊果藤园。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '藤架上裹着金白软绒的巴罗梅茨荚果真像温顺小羊羔一样暖和！' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '有麦田、有果树、有冒着炊烟的农家石灶，再深的地底只要有人用心耕种便断不了生机！' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_21_barometz_harvest_festival',
        triggerFlags: Object.freeze(['v18_enc_35', 'barometz_shawl', 'golden_country', 'saga_01']),
        speakerId: 'npc_golden_orchard_keeper_thio',
        speakerNameZh: '守园人提奥',
        choiceMemoryNoteZh: '回响：在五层田庄协助修剪植物羊绒毛并嫁接金果母株',
        text: '向阳坡那排压弯枝头的赤金甜果，正是领队在丰收祭亲手替我嫁接的母株，今年甜度创了五十年头一份！'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_22_f5_alchemist_hermit_tower',
    titleZh: '崖壁圆塔',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 5,
    stratumId: 'stratum_5_buried_golden_country_pastoral',
    nearbyHouseIds: Object.freeze(['mad_alchemist_hermit_tower_house']),
    linkedSagaIds: Object.freeze(['saga_02_otherworlder_hoshino_pocketwatch', 'saga_05_petrified_gorge_cockatrice_mirror', 'saga_07_mandrake_midnight_choir_earmuffs']),
    participants: Object.freeze(['npc_hoshino_stargazer', 'npc_blind_artisan_tobias', 'serina_starash', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '嵌在五层崖壁上的观测圆塔黄铜潜望筒直通导光晶，架上详尽记满了六层深井两百年来的地脉消长图谱。' }),
      Object.freeze({ speakerId: 'npc_hoshino_stargazer', speakerNameZh: '星野司辰', text: '看案头这幅等高剖面图：浅层雨露滋养二层巨蕈，三层暗河灌溉五层麦庄，唯独第六层晶核过载时方会震荡失衡。' }),
      Object.freeze({ speakerId: 'npc_blind_artisan_tobias', speakerNameZh: '盲眼银镜匠托比亚斯', text: '窗台这几面水银凸镜弧度极准，既可聚光培育草药，紧要时亦可反制凶兽石化凶光。' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '木架上还挂着几副厚实的巴罗梅茨绒隔音耳罩，塔主人平日定没少照料半夜啼鸣的曼德拉草。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_22_mandrake_choir_earmuffs',
        triggerFlags: Object.freeze(['saga_07', 'v18_event_08', 'mandrake', 'earmuffs']),
        speakerId: 'lyra_cindercandle',
        speakerNameZh: '莱拉',
        choiceMemoryNoteZh: '回响：戴隔音绒耳罩配合温红茶无损采收曼德拉主根',
        text: '上次带着药徒皮普戴隔音耳罩、浇温蜂蜜红茶无损采药的法子，与塔中羊皮卷记载的古法不谋而合！'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_23_f6_mana_crystal_abyss_approach',
    titleZh: '深渊古宅',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 6,
    stratumId: 'stratum_6_mad_mage_mana_crystal_abyss',
    nearbyHouseIds: Object.freeze(['ancient_seal_keeper_courtyard_manor']),
    linkedSagaIds: Object.freeze(['saga_10_dungeon_cleaner_unmovable_brick_cipher', 'saga_02_otherworlder_hoshino_pocketwatch']),
    participants: Object.freeze(['serina_starash', 'kallen_oathbreaker', 'npc_hoshino_stargazer', 'thorin_copperbeard']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '踏入第六层的瞬间回声沉凝，十丈高的紫金魔晶柱随地脉核心明灭，嵌在晶壁间的守印人古宅便是最后的避风院落。' }),
      Object.freeze({ speakerId: 'npc_hoshino_stargazer', speakerNameZh: '星野司辰', text: '不必摧毁支撑五层田庄的地脉主轴，只需斩断过载失控的逆铭阵眼即可平息暴走。' }),
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '说得对！绝不能把五层提奥的果园和三层格鲁姆的酪窖震塌了！重弩和破甲锤已上满油，专敲逆铭硬骨头！' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '古宅院墙刻满隔魔正铭，在此核查护甲与药剂，一战定乾坤。' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_23_sunken_spire_truth',
        triggerFlags: Object.freeze(['saga_02', 'saga_10', 'sunken_spire', 'v18_enc_36']),
        speakerId: 'npc_hoshino_stargazer',
        speakerNameZh: '星野司辰',
        choiceMemoryNoteZh: '回响：拼齐沉没尖塔手札并同步古宅镇脉星盘',
        text: '十九石怀表齿轮已与庭院中央的镇脉星盘完全咬合，足以压住深渊晶脉的反扑余波。'
      })
    ])
  }),

  Object.freeze({
    id: 'amb_v18_24_f6_crimson_dragon_throne_hearth',
    titleZh: '决战炉火',
    category: 'subterranean_stratum_village',
    weatherIds: Object.freeze([]),
    stratumFloor: 6,
    stratumId: 'stratum_6_mad_mage_mana_crystal_abyss',
    nearbyHouseIds: Object.freeze(['monster_gourmet_safe_camp_lodge']),
    linkedSagaIds: Object.freeze(['saga_01_golden_country_chef', 'saga_11_sky_island_dragon_recipe_griffon_knight', 'saga_12_four_companions_campfire_hotpot_memories']),
    participants: Object.freeze(['thorin_copperbeard', 'kallen_oathbreaker', 'serina_starash', 'lyra_cindercandle']),
    lines: Object.freeze([
      Object.freeze({ speakerId: 'thorin_copperbeard', speakerNameZh: '托林', text: '迎战盘踞王座广场的深渊炎龙，绝不能空着肚子上阵！把一路备好的鲜蕈、岩洞乳酪与金果肉排全下进双格生铁锅，炖一锅滚烫浓汤！' }),
      Object.freeze({ speakerId: 'lyra_cindercandle', speakerNameZh: '莱拉', text: '热汤奶白醇香，还添了雷蒙老御厨传授的驱寒草本香料，喝下一碗连指尖都满是力气。' }),
      Object.freeze({ speakerId: 'serina_starash', speakerNameZh: '瑟琳娜', text: '从水车峡谷一路走到第六层深渊石庐，四个人围坐炉火旁喝完这碗热汤，外头的龙威也不过如此了。' }),
      Object.freeze({ speakerId: 'kallen_oathbreaker', speakerNameZh: '凯伦', text: '饮尽碗底浓汤，擦亮兵刃——并肩出战，平安归来再同席举杯！' })
    ]),
    worldFlagEchoes: Object.freeze([
      Object.freeze({
        echoId: 'echo_amb_24_full_dungeon_meshi_journey',
        triggerFlags: Object.freeze(['v18_enc_33', 'v18_enc_34', 'v18_enc_35', 'saga_01', 'saga_12']),
        speakerId: 'thorin_copperbeard',
        speakerNameZh: '托林',
        choiceMemoryNoteZh: '回响：汇聚暗河水车鲜蕈、三层岩洞乳酪与五层田庄金果的炉火情谊',
        text: '二层磨坊的烘菇、三层格鲁姆的熟成乳酪、五层提奥的金果全在这一锅热汤里了——带着整片大地的烟火气去赢下这一仗！'
      })
    ])
  })
]);

const _AMBIENT_WEATHER_CANONICAL_LOOKUP = Object.freeze({
  clear: 'clear_radiant_breeze',
  clear_radiant_breeze: 'clear_radiant_breeze',
  spring_blossoms: 'spring_blossom_petal_gust',
  spring_blossom_petal_gust: 'spring_blossom_petal_gust',
  sakura: 'spring_blossom_petal_gust',
  summer_sunshower_rainbow_mist: 'summer_sunshower_rainbow_mist',
  sunshower: 'summer_sunshower_rainbow_mist',
  rainbow: 'summer_sunshower_rainbow_mist',
  rain: 'monsoon_downpour_storm',
  monsoon_downpour_storm: 'monsoon_downpour_storm',
  downpour: 'monsoon_downpour_storm',
  thunderstorm: 'thunder_tempest_lightning',
  thunder_tempest_lightning: 'thunder_tempest_lightning',
  lightning: 'thunder_tempest_lightning',
  falling_leaves: 'autumn_amber_leaf_gale',
  autumn_amber_leaf_gale: 'autumn_amber_leaf_gale',
  autumn_leaves: 'autumn_amber_leaf_gale',
  fog: 'dense_valley_spirit_fog',
  mist: 'dense_valley_spirit_fog',
  dense_valley_spirit_fog: 'dense_valley_spirit_fog',
  snow: 'winter_snowfall_flurry',
  winter_snowfall_flurry: 'winter_snowfall_flurry',
  blizzard: 'howling_alpine_blizzard',
  howling_alpine_blizzard: 'howling_alpine_blizzard',
  ash_embers: 'volcanic_cinder_ashfall',
  volcanic_ash_embers: 'volcanic_cinder_ashfall',
  volcanic_cinder_ashfall: 'volcanic_cinder_ashfall',
  summer_fireflies: 'isekai_mana_aurora_spore_tide',
  isekai_mana_aurora_spore_tide: 'isekai_mana_aurora_spore_tide',
  mana_aurora: 'isekai_mana_aurora_spore_tide',
  aurora: 'isekai_mana_aurora_spore_tide',
  necro_graveyard_mist: 'eclipse_crimson_miasma',
  eclipse_crimson_miasma: 'eclipse_crimson_miasma',
  eclipse: 'eclipse_crimson_miasma'
});

function _parseStratumFloorNumber(stratumInput) {
  if (typeof stratumInput === 'number' && Number.isFinite(stratumInput)) {
    const n = Math.round(stratumInput);
    return n >= 1 && n <= 6 ? n : null;
  }
  if (!stratumInput) return null;
  const s = String(stratumInput).trim().toLowerCase();
  const m = s.match(/(?:^f|stratum_|floor_|_)([1-6])(?:$|_)/) || s.match(/^([1-6])$/);
  return m ? Number(m[1]) : null;
}

/**
 * Retrieves contextual real-time ensemble party banter & intertextual world-flag echoes across
 * all 12 V18 Dynamic Weathers and all 6 Subterranean Deepwell Strata & Village Houses.
 */
export function getContextualWeatherOrStratumBanter(queryInput = {}) {
  const opts =
    typeof queryInput === 'string'
      ? { weatherId: queryInput }
      : queryInput && typeof queryInput === 'object'
        ? queryInput
        : {};

  const rawWeather = opts.weatherId ? String(opts.weatherId).trim().toLowerCase() : '';
  const canonicalWeather = rawWeather
    ? _AMBIENT_WEATHER_CANONICAL_LOOKUP[rawWeather] || rawWeather
    : null;
  const parsedFloor = _parseStratumFloorNumber(opts.stratumFloor ?? opts.floor ?? opts.stratumId);
  const rawHouse = opts.nearbyHouseId ? String(opts.nearbyHouseId).trim().toLowerCase() : '';
  const flagSet = _normalizeStringTokenSet(opts.worldFlags || opts.flags || {});

  const scored = [];
  for (let i = 0; i < AMBIENT_WEATHER_AND_STRATUM_PARTY_DIALOGUES_V18.length; i++) {
    const entry = AMBIENT_WEATHER_AND_STRATUM_PARTY_DIALOGUES_V18[i];
    let score = 0;

    if (rawHouse && Array.isArray(entry.nearbyHouseIds) && entry.nearbyHouseIds.length > 0) {
      if (entry.nearbyHouseIds.some((h) => h.toLowerCase() === rawHouse)) {
        score += 120;
      } else if (
        entry.nearbyHouseIds.some(
          (h) => h.toLowerCase().includes(rawHouse) || rawHouse.includes(h.toLowerCase())
        )
      ) {
        score += 85;
      }
    }

    if (parsedFloor !== null && entry.stratumFloor === parsedFloor) {
      score += 90;
    }

    if (canonicalWeather && Array.isArray(entry.weatherIds) && entry.weatherIds.length > 0) {
      if (
        entry.weatherIds.some(
          (w) => w.toLowerCase() === canonicalWeather || w.toLowerCase() === rawWeather
        )
      ) {
        score += 100;
      }
    }

    // Slight tie-breaker bonus if player holds worldFlags resonant with this dialogue's echoes
    let matchedEchoCount = 0;
    for (const echo of entry.worldFlagEchoes || []) {
      if (_setMatchesAnyTarget(flagSet, echo.triggerFlags)) {
        matchedEchoCount++;
      }
    }
    if (score > 0 && matchedEchoCount > 0) {
      score += matchedEchoCount * 8;
    }

    if (score > 0) {
      scored.push({ entry, score, index: i });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  const chosen =
    scored.length > 0
      ? scored[0].entry
      : AMBIENT_WEATHER_AND_STRATUM_PARTY_DIALOGUES_V18[0];

  const matchedEchoes = [];
  for (const echo of chosen.worldFlagEchoes || []) {
    if (_setMatchesAnyTarget(flagSet, echo.triggerFlags)) {
      matchedEchoes.push(echo);
    }
  }

  const resolvedLines = [
    ...chosen.lines.map((ln) => ({
      speakerId: ln.speakerId,
      speakerNameZh: ln.speakerNameZh,
      text: ln.text,
      isWorldFlagEcho: false
    })),
    ...matchedEchoes.map((ec) => ({
      speakerId: ec.speakerId,
      speakerNameZh: ec.speakerNameZh,
      text: ec.text,
      isWorldFlagEcho: true,
      echoId: ec.echoId,
      choiceMemoryNoteZh: ec.choiceMemoryNoteZh
    }))
  ];

  return {
    ok: true,
    banterId: chosen.id,
    id: chosen.id,
    titleZh: chosen.titleZh,
    category: chosen.category,
    matchedWeatherId: canonicalWeather,
    matchedStratumFloor: parsedFloor ?? chosen.stratumFloor ?? null,
    matchedHouseId: rawHouse || (chosen.nearbyHouseIds?.[0] ?? null),
    linkedSagaIds: chosen.linkedSagaIds,
    participants: chosen.participants,
    hasWorldFlagEcho: matchedEchoes.length > 0,
    matchedFlagEchoIds: matchedEchoes.map((e) => e.echoId),
    referencedPriorChoicesZh: matchedEchoes.map((e) => e.choiceMemoryNoteZh),
    lines: resolvedLines,
    baseLines: chosen.lines,
    matchingCandidateIds: scored.map((s) => s.entry.id)
  };
}

const ISEKAI_NPC_ALIAS_MAP = (() => {
  const map = new Map();
  for (const [key, tree] of Object.entries(ISEKAI_NPC_DIALOGUE_TREES)) {
    map.set(key.toLowerCase(), tree);
    map.set(tree.treeId.toLowerCase(), tree);
    map.set(tree.npcId.toLowerCase(), tree);
    map.set(tree.speakerNameZh.toLowerCase(), tree);
    if (Array.isArray(tree.aliases)) {
      for (const al of tree.aliases) {
        map.set(String(al).trim().toLowerCase(), tree);
      }
    }
  }
  return map;
})();

export function lookupIsekaiNpcDialogueTree(npcIdOrAlias) {
  if (!npcIdOrAlias) return null;
  const canonicalId = resolveCanonicalResidentId(npcIdOrAlias);
  if (canonicalId && ISEKAI_NPC_DIALOGUE_TREES[canonicalId]) {
    return ISEKAI_NPC_DIALOGUE_TREES[canonicalId];
  }
  const raw = String(canonicalId || npcIdOrAlias).trim().toLowerCase();
  if (ISEKAI_NPC_ALIAS_MAP.has(raw)) return ISEKAI_NPC_ALIAS_MAP.get(raw);
  for (const tree of Object.values(ISEKAI_NPC_DIALOGUE_TREES)) {
    if (
      raw.includes(tree.npcId.toLowerCase()) ||
      raw.includes(tree.speakerNameZh.toLowerCase()) ||
      (Array.isArray(tree.aliases) && tree.aliases.some((a) => raw.includes(String(a).toLowerCase())))
    ) {
      return tree;
    }
  }
  return null;
}

function _normalizeStringTokenSet(input) {
  const out = new Set();
  if (!input) return out;
  if (input instanceof Set) {
    for (const v of input) if (v) out.add(String(v).trim().toLowerCase());
    return out;
  }
  if (typeof input === 'string') {
    out.add(input.trim().toLowerCase());
    return out;
  }
  if (Array.isArray(input)) {
    for (const item of input) {
      if (!item) continue;
      if (typeof item === 'string') {
        out.add(item.trim().toLowerCase());
      } else if (typeof item === 'object') {
        for (const k of ['id', 'itemId', 'relicId', 'revealedRelicId', 'recipeId', 'dishId', 'name', 'nameZh', 'dishName']) {
          if (item[k]) out.add(String(item[k]).trim().toLowerCase());
        }
      }
    }
    return out;
  }
  if (typeof input === 'object') {
    for (const [k, v] of Object.entries(input)) {
      if (k === 'id' || k === 'recipeId' || k === 'dishName' || k === 'name' || k === 'relicId') {
        if (v) out.add(String(v).trim().toLowerCase());
      } else if (v === true || (typeof v === 'number' && v > 0)) {
        out.add(k.trim().toLowerCase());
      } else if (v && typeof v === 'object') {
        out.add(k.trim().toLowerCase());
        if (v.id) out.add(String(v.id).trim().toLowerCase());
        if (v.name) out.add(String(v.name).trim().toLowerCase());
      }
    }
  }
  return out;
}

function _extractSagaFlagsSet(sagaSnapshot) {
  const out = new Set();
  if (!sagaSnapshot) return out;
  if (Array.isArray(sagaSnapshot)) {
    for (const s of sagaSnapshot) {
      if (typeof s === 'string') out.add(s.trim().toLowerCase());
      else if (s && typeof s === 'object') {
        if (s.id) out.add(String(s.id).trim().toLowerCase());
        if (s.nodeId) out.add(String(s.nodeId).trim().toLowerCase());
        if (Array.isArray(s.discoveredNodes)) {
          for (const n of s.discoveredNodes) out.add(String(n).trim().toLowerCase());
        }
      }
    }
    return out;
  }
  if (typeof sagaSnapshot === 'object') {
    for (const arrKey of ['discoveredNodes', 'completedSagaIds', 'unlockedFlags', 'activeSagaIds']) {
      if (Array.isArray(sagaSnapshot[arrKey])) {
        for (const v of sagaSnapshot[arrKey]) out.add(String(v).trim().toLowerCase());
      }
    }
    if (sagaSnapshot.threads && typeof sagaSnapshot.threads === 'object') {
      for (const [tid, tState] of Object.entries(sagaSnapshot.threads)) {
        if (tState?.completed) {
          out.add(tid.toLowerCase());
          out.add(`${tid.toLowerCase()}_completed`);
        }
        if (Array.isArray(tState?.visitedNodes)) {
          for (const nid of tState.visitedNodes) out.add(String(nid).toLowerCase());
        }
        if (Array.isArray(tState?.discoveredNodeIds)) {
          for (const nid of tState.discoveredNodeIds) out.add(String(nid).toLowerCase());
        }
      }
    }
    for (const [k, v] of Object.entries(sagaSnapshot)) {
      if (v === true) out.add(k.trim().toLowerCase());
    }
  }
  return out;
}

function _setMatchesAnyTarget(tokenSet, targets = []) {
  if (!Array.isArray(targets) || targets.length === 0) return false;
  const tokens = Array.from(tokenSet);
  for (const rawTarget of targets) {
    const t = String(rawTarget || '').trim().toLowerCase();
    if (!t) continue;
    if (tokenSet.has(t)) return true;
    if (tokens.some((tok) => tok.includes(t) || (t.length >= 4 && t.includes(tok) && tok.length >= 3))) {
      return true;
    }
  }
  return false;
}

/**
 * Dynamically resolves cross-region Grass-Snake & Ash-Line intertextual openings and hidden
 * follow-up branches for all 24 named Isekai Ensemble NPCs based on worldFlags, sagaSnapshot,
 * cookedDishes (including underland hearth cuisine), and appraisedRelics (pocketwatch, silver lily spur, etc.).
 */
export function resolveDynamicEchoDialogue(
  npcId,
  worldFlags = {},
  sagaSnapshot = null,
  cookedDishes = [],
  appraisedRelics = []
) {
  const tree = lookupIsekaiNpcDialogueTree(npcId);
  if (!tree) {
    const fallbackNode = getExpandedDialogueNode(npcId, 'root', { worldFlags });
    if (!fallbackNode) {
      return { ok: false, reason: 'NPC_DIALOGUE_TREE_NOT_FOUND', npcId: String(npcId || '') };
    }
    return {
      ok: true,
      npcId: String(npcId || ''),
      treeId: fallbackNode.treeId,
      speakerNameZh: fallbackNode.speakerNameZh,
      speakerTitleZh: fallbackNode.speakerTitleZh,
      linkedSagaId: null,
      hasDynamicEcho: false,
      matchedEchoIds: [],
      sagaEchoToastPayload: null,
      openingTextZh: fallbackNode.textZh,
      choices: fallbackNode.choices,
      hiddenEchoChoices: []
    };
  }

  const flagSet = _normalizeStringTokenSet(worldFlags);
  const sagaSet = _extractSagaFlagsSet(sagaSnapshot);
  for (const sf of sagaSet) flagSet.add(sf);
  const dishSet = _normalizeStringTokenSet(cookedDishes);
  const relicSet = _normalizeStringTokenSet(appraisedRelics);

  const matchedRules = [];
  for (const rule of tree.echoRules || []) {
    const byFlag = _setMatchesAnyTarget(flagSet, rule.triggerFlags);
    const byDish = _setMatchesAnyTarget(dishSet, rule.triggerDishes);
    const byRelic = _setMatchesAnyTarget(relicSet, rule.triggerRelics);
    if (byFlag || byDish || byRelic) {
      matchedRules.push({
        rule,
        matchedBy: { byFlag, byDish, byRelic }
      });
    }
  }

  const rootNode = tree.nodes.root;
  const hiddenEchoChoices = matchedRules
    .map((m) => m.rule.hiddenChoice)
    .filter(Boolean)
    .map((ch) => ({
      ...ch,
      isDynamicEchoBranch: true,
      baseDc: ch.dc ?? null,
      effectiveDc: ch.dc ?? null
    }));

  const openingTextZh =
    matchedRules.length > 0
      ? `${matchedRules.map((m) => m.rule.dynamicOpeningZh).join('\n\n')}\n\n${rootNode.textZh}`
      : rootNode.textZh;

  const baseChoices = rootNode.choices.map((ch) => ({
    ...ch,
    isDynamicEchoBranch: false,
    baseDc: ch.dc ?? null,
    effectiveDc: ch.dc ?? null
  }));

  const firstEcho = matchedRules[0]?.rule || null;
  const sagaEchoToastPayload = firstEcho
    ? {
        sagaId: tree.linkedSagaId || tree.treeId,
        triggerSourceZh: tree.speakerNameZh,
        sagaVolumeTitleZh: `地方见闻《${tree.speakerNameZh}传书》`,
        echoSummaryZh: firstEcho.echoBannerZh
      }
    : null;

  return {
    ok: true,
    npcId: tree.npcId,
    treeId: tree.treeId,
    speakerNameZh: tree.speakerNameZh,
    speakerTitleZh: tree.speakerTitleZh,
    locationHintZh: tree.locationHintZh,
    linkedSagaId: tree.linkedSagaId || null,
    hasDynamicEcho: matchedRules.length > 0,
    matchedEchoIds: matchedRules.map((m) => m.rule.echoId),
    matchedBreakdown: matchedRules.map((m) => ({ echoId: m.rule.echoId, ...m.matchedBy })),
    sagaEchoToastPayload,
    openingTextZh,
    choices: [...hiddenEchoChoices, ...baseChoices],
    hiddenEchoChoices,
    nodes: tree.nodes
  };
}


const ALL_EXPANDED_DIALOGUE_LOOKUP = Object.freeze({
  ...FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES,
  ...Object.fromEntries(
    Object.values(FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES).map((t) => [t.treeId, t])
  ),
  ...COMPANION_DESTINY_DIALOGUE_TREES,
  ...Object.fromEntries(
    Object.values(COMPANION_DESTINY_DIALOGUE_TREES).map((t) => [t.treeId, t])
  ),
  ...PATROL_AND_ARTISAN_DIALOGUE_TREES,
  ...Object.fromEntries(
    Object.values(PATROL_AND_ARTISAN_DIALOGUE_TREES).map((t) => [t.treeId, t])
  ),
  ...ISEKAI_NPC_DIALOGUE_TREES,
  ...Object.fromEntries(
    Object.values(ISEKAI_NPC_DIALOGUE_TREES).map((t) => [t.treeId, t])
  )
});

/**
 * Resolves any V17/V18 Expanded Dialogue Tree node (10 Diplomatic Envoys, 4 Core Companions,
 * Patrol/Artisan NPCs, and all 24 Named Isekai Ensemble NPCs), automatically injecting
 * Faction Set Honorifics, Trade Pact Heirloom Unlocks, Leyline Research DC reductions,
 * and V18 Grass-Snake & Ash-Line Dynamic Echo Greetings & Hidden Branches!
 */
export function getExpandedDialogueNode(treeOrNpcKey, nodeId = 'root', context = {}) {
  const rawKey = String(treeOrNpcKey || '').trim();
  const key = resolveCanonicalResidentId(rawKey) || rawKey;
  if (
    context?.useOrganicDemeanorPacing === true &&
    (V19_ARCHETYPE_ALIAS_MAP.has(key) || V19_ARCHETYPE_ALIAS_MAP.has(key.toLowerCase()))
  ) {
    const organic = getOrganicNpcDemeanorDialogue(key, context);
    return {
      treeId: `v19_organic_${organic.archetypeId}`,
      npcId: key,
      category: 'v19_organic_demeanor',
      speakerNameZh: organic.speakerNameZh,
      speakerTitleZh: organic.speakerTitleZh,
      nodeId: nodeId || 'root',
      subtleGestureZh: organic.subtleGestureZh,
      textZh: organic.lineZh,
      isTerminal: false,
      choices: organic.choices.map((c) => ({
        id: c.id,
        textZh: c.textZh,
        replyZh: c.replyZh,
        actionTag: c.intentTag,
        nextNodeId: 'root'
      }))
    };
  }
  let tree = ALL_EXPANDED_DIALOGUE_LOOKUP[key] || lookupIsekaiNpcDialogueTree(key) || null;
  if (!tree) {
    tree =
      Object.values(ALL_EXPANDED_DIALOGUE_LOOKUP).find(
        (t) => t.npcId === key || t.speakerNameZh === key
      ) || null;
  }
  if (!tree) {
    return getNeutralLeaderDialogueNode(key, nodeId, context);
  }

  const node = tree.nodes[nodeId] || tree.nodes.root;
  const activeSetIds = new Set(Array.isArray(context.activeSetIds) ? context.activeSetIds : []);
  const activeTreaties = new Set(Array.isArray(context.signedTreaties) ? context.signedTreaties : []);
  const leylineDcDelta = Number(context.leylineResearchDcDelta ?? 0);

  const hasMatchingSet = Boolean(tree.resonantSetId && activeSetIds.has(tree.resonantSetId));
  const hasTradePact = activeTreaties.has('trade_reciprocity_pact') || Boolean(context.tradePactActive);
  const honorificUnlocked = hasMatchingSet || hasTradePact || Boolean(context.honorificOverride);

  // Check V18 Dynamic Echo resonance at root node for Isekai Ensemble NPCs
  let echoResult = null;
  if (node.id === 'root' && Array.isArray(tree.echoRules) && tree.echoRules.length > 0) {
    const dishesCtx = context.cookedDishes || (context.activeMealBuff ? [context.activeMealBuff] : []);
    const relicsCtx = context.appraisedRelics || context.inventory || [];
    echoResult = resolveDynamicEchoDialogue(
      tree.npcId,
      context.worldFlags || {},
      context.sagaSnapshot || null,
      dishesCtx,
      relicsCtx
    );
  }

  const researchSkills = new Set(['奥术', '调查', '自然', '医术', '宗教', '历史']);
  let composedText = node.textZh;
  if (node.id === 'root' && echoResult?.hasDynamicEcho) {
    composedText = echoResult.openingTextZh;
  }
  if (node.id === 'root' && honorificUnlocked && tree.honorificGreetingZh) {
    composedText = `${tree.honorificGreetingZh}

${composedText}`;
  }

  const rawChoiceList =
    node.id === 'root' && echoResult?.hasDynamicEcho
      ? [...echoResult.hiddenEchoChoices, ...node.choices]
      : node.choices;

  const choices = [];
  for (const ch of rawChoiceList) {
    if (ch.requiresHonorificOrTradePact && !honorificUnlocked) {
      continue;
    }
    const appliesResearch = Boolean(ch.skill && researchSkills.has(ch.skill));
    const effectiveDc =
      typeof ch.dc === 'number'
        ? Math.max(5, ch.dc + (appliesResearch ? leylineDcDelta : 0) + (hasMatchingSet ? -1 : 0))
        : null;
    choices.push({
      ...ch,
      baseDc: ch.dc ?? null,
      effectiveDc,
      dcReducedByLeylineAccord: Boolean(appliesResearch && leylineDcDelta < 0),
      dcReducedByFactionSet: Boolean(typeof ch.dc === 'number' && hasMatchingSet)
    });
  }

  return {
    treeId: tree.treeId,
    npcId: tree.npcId || null,
    category: tree.category,
    linkedSagaId: tree.linkedSagaId || null,
    powerId: tree.powerId || null,
    companionId: tree.companionId || null,
    resonantSetId: tree.resonantSetId || null,
    heirloomRelicId: tree.heirloomRelicId || null,
    speakerNameZh: tree.speakerNameZh,
    speakerTitleZh: tree.speakerTitleZh,
    nodeId: node.id,
    textZh: composedText,
    honorificUnlocked,
    hasMatchingSet,
    hasTradePact,
    hasDynamicEcho: Boolean(echoResult?.hasDynamicEcho),
    matchedEchoIds: echoResult?.matchedEchoIds || [],
    sagaEchoToastPayload: echoResult?.sagaEchoToastPayload || null,
    actionTag: node.actionTag || null,
    isTerminal: Boolean(node.isTerminal),
    choices
  };
}

export function advanceExpandedDialogueChoice(treeOrNpcKey, nodeId, choiceId, context = {}) {
  const current = getExpandedDialogueNode(treeOrNpcKey, nodeId, context);
  if (!current) return { ok: false, reason: 'DIALOGUE_TREE_NOT_FOUND' };
  const picked = current.choices.find((c) => c.id === choiceId) || current.choices[0];
  if (!picked) {
    return { ok: true, finished: true, node: current };
  }
  const next = getExpandedDialogueNode(treeOrNpcKey, picked.nextNodeId, context);
  const triggeredAction = picked.actionTag || next?.actionTag || null;
  const worldFlagToSet =
    picked.worldFlagToSet ||
    picked.echoUnlockFlag ||
    next?.worldFlagToSet ||
    null;
  return {
    ok: true,
    finished: Boolean(next?.isTerminal),
    selectedChoice: picked,
    treatyToSign: picked.treatyToSign || null,
    companionOutcomeBranch: picked.companionOutcomeBranch || null,
    echoUnlockFlag: picked.echoUnlockFlag || null,
    worldFlagToSet,
    triggeredAction,
    domainIntent: Object.freeze({
      kind: triggeredAction
        ? 'dialogue_action'
        : picked.treatyToSign
          ? 'sign_treaty'
          : picked.companionOutcomeBranch
            ? 'companion_milestone'
            : 'narrative_advance',
      treeId: current.treeId,
      nodeId: current.nodeId,
      choiceId: picked.id,
      actionTag: triggeredAction,
      treatyToSign: picked.treatyToSign || null,
      worldFlagToSet,
    }),
    node: next
  };
}


/* ============================================================================
 * 14. V19 R3-08: 商业单机 RPG 节奏【短促传神、零数值痕迹的隐藏人情四阶生活台词库】
 *     12 类市井与奇幻交互角色 × 4 阶隐藏神态关系 × 昼夜雨雪/受邀帮工情境
 *     铁律：当面台词严格控制在 14~38 字，0 处机制/好感数值词暴露，0 Emoji，0 带空格中圆点
 * ========================================================================== */

export const V19_HIDDEN_DEMEANOR_TIERS_4 = Object.freeze([
  'guarded_aloof',
  'civil_stranger',
  'warm_neighbor',
  'sworn_confidant'
]);

export const V19_ORGANIC_NPC_ARCHETYPES_12 = Object.freeze([
  'general_storekeeper',
  'hearth_blacksmith',
  'herbal_apothecary',
  'tavern_landlady',
  'roadside_donkey_peddler',
  'market_property_steward',
  'dockyard_harbormaster',
  'pelagic_lighthouse_mariner',
  'invited_shop_helper_neighbor',
  'deep_greybeard_dwarf_smith',
  'spore_myconid_envoy',
  'subterranean_river_black_marketeer'
]);

export const V19_SPECIALIST_GUILD_ARCHETYPES_14 = Object.freeze([
  'silk_boutique_master_tailor',
  'blooming_florist_girl',
  'master_luthier_artisan',
  'grand_banquet_master_chef',
  'royal_octagonal_auctioneer',
  'royal_prison_warden',
  'regional_coaching_postmaster',
  'pet_emporium_tamer',
  'artisan_carpenter_master',
  'building_material_foreman',
  'dockyard_harbormaster',
  'rustic_village_well_peddler',
  'deep_greybeard_dwarf_smith',
  'spore_myconid_envoy'
]);

export const V19_ORGANIC_DEMEANOR_DIALOGUES = Object.freeze({
  // 1) 杂货掌柜
  general_storekeeper: Object.freeze({
    archetypeId: 'general_storekeeper',
    roleLabelZh: '杂货掌柜',
    defaultSpeakerNameZh: '老周掌柜',
    defaultTitleZh: '长街日用百货铺主',
    npcAliases: Object.freeze(['npc_general_storekeeper', 'shopkeeper_zhou', 'general_merchant']),
    routineSummaryZh: '卯时卸门板扫街，午后盘点麻绳火油，戌时吹灯上闩。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他把铜钱匣往柜台里侧挪了挪，眼皮也没抬一下。',
        dayClearZh: '买什么自己看木牌，本小利薄，概不赊账。',
        nightLanternZh: '门板都上一半了，要买火镰盐巴就快点挑。',
        rainStormZh: '蓑衣别往干货篓上蹭，挑完东西早些赶路吧。',
        snowFrostZh: '雪天路封货难进，嫌贵便去别家问问。',
        inviteOrHireReplyZh: '我这小铺子自己还忙不过来，哪敢去替生人管账。',
        tradeOrCraftBanterZh: '银钱当面点清，出了这扇门可不兴退换。',
        farewellZh: '慢走，出门留神脚下门槛。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_sundries',
            textZh: '挑几样赶路的日用杂货。',
            replyZh: '绳索火石都在左手货架，拿稳了别磕碰瓷瓶。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_street_news',
            textZh: '最近街面上可有什么动静？',
            replyZh: '开门做买卖只管算盘珠子，外头的事我少打听。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他掸了掸柜面浮灰，朝货架方向客气地抬了抬手。',
        dayClearZh: '客官里边请，麻绳、油布和火镰今日刚补齐。',
        nightLanternZh: '夜里风凉，要不要顺手捎两支松脂火把照路？',
        rainStormZh: '外头雨急，先在檐下歇歇脚，油布斗篷管够。',
        snowFrostZh: '这冻天出门不易，柜上有刚到的防冻羊油膏。',
        inviteOrHireReplyZh: '多谢抬举，只是铺里老小指着我照看，实在走不开。',
        tradeOrCraftBanterZh: '分量都给您称足了，装进背囊正合适。',
        farewellZh: '您慢走，缺什么零碎随时再来。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_sundries',
            textZh: '看看今日新到的杂货。',
            replyZh: '新编的青竹鱼篓和樟木匣都在上层，您尽管挑。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我新租了铺面，想请人搭把手。',
            replyZh: '多谢抬举，只是铺里老小指着我照看，实在走不开。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他笑着掀开布帘，顺手给你倒了一碗热腾腾的粗茶。',
        dayClearZh: '你来得正好！今早刚到的精编竹篓，早替你留着呢。',
        nightLanternZh: '这么晚才收工？快喝口热茶，给你留了盏防风提灯。',
        rainStormZh: '外头雨大，快进屋檐抖抖水！刚给你留了两捆干松明。',
        snowFrostZh: '看你眉毛都结霜了，快来炭盆边烤烤手再挑货！',
        inviteOrHireReplyZh: '行啊，下午铺子交给我徒弟盯，我过去帮你理理货架！',
        tradeOrCraftBanterZh: '都是熟街坊了，这把零碎火绒算我添给你的。',
        farewellZh: '路上当心，明儿回来顺道来喝茶！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_sundries',
            textZh: '看看你给我留了什么好货。',
            replyZh: '上好的防潮樟木匣和细麻绳，全挑最结实的给你装上。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我那铺子忙不过来，能去帮半天吗？',
            replyZh: '行啊，下午铺子交给我徒弟盯，我过去帮你理理货架！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他二话不说从柜底摸出串黄铜钥匙，笑眯眯拍了拍你肩膀。',
        dayClearZh: '自家人进门还客套啥，后院库房刚卸了批紧俏海货！',
        nightLanternZh: '专门留着门等你呢，灶上煨着热粥，吃暖了再聊。',
        rainStormZh: '快把湿披风挂火盆边！后屋备了干衣裳，先换上别着凉。',
        snowFrostZh: '风雪封山我早替你囤足了炭火口粮，尽管拿去应急！',
        inviteOrHireReplyZh: '咱俩谁跟谁！你那新铺子缺人盯账，我明早卯时就去开门！',
        tradeOrCraftBanterZh: '拿去用便是，记在老账本上，哪天发了财再请我喝酒。',
        farewellZh: '早去早回，街口这盏风灯一直替你亮着！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_sundries',
            textZh: '打开后院私藏货柜挑几件家伙。',
            replyZh: '压箱底的黄铜望远镜和老船帆布都在里头，随你挑！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '新铺子掌柜一职，非你莫属。',
            replyZh: '咱俩谁跟谁！你那新铺子缺人盯账，我明早卯时就去开门！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 2) 炉前铁匠
  hearth_blacksmith: Object.freeze({
    archetypeId: 'hearth_blacksmith',
    roleLabelZh: '炉前铁匠',
    defaultSpeakerNameZh: '铁砧德尔甘',
    defaultTitleZh: '石砌炉坊掌锤铁匠',
    npcAliases: Object.freeze(['merchant_durgan_smith', 'npc_blacksmith', 'smith_durgan']),
    routineSummaryZh: '辰时生火拉风箱，白昼抡锤锻钢，酉时淬火封炭。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他把烧红的铁坯浸入水槽，白汽腾起，只拿余光瞥了你一眼。',
        dayClearZh: '别靠铁砧太近，火星子烫穿衣裳我可不赔。',
        nightLanternZh: '炉炭都封灰了，修刀补甲明早趁早来排队。',
        rainStormZh: '潮气重最伤炉温，有话快说，别挡着风箱口。',
        snowFrostZh: '别拿冻僵的手乱摸生铁刃，粘掉一层皮有你受的。',
        inviteOrHireReplyZh: '铁匠离了自家老铁砧就废了半条臂膀，不去。',
        tradeOrCraftBanterZh: '矿锭成色一般，按规矩收手工钱，少一个子儿不打。',
        farewellZh: '让开门槛，我要泼淬火水了。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'open_forge',
            textZh: '借你的铁砧打造几件兵刃。',
            replyZh: '规矩懂就行，站到铁砧跟前来，别乱碰我的重锤。',
            intentTag: 'open_smithy'
          }),
          Object.freeze({
            id: 'buy_tools',
            textZh: '挑几把趁手的矿镐与铁器。',
            replyZh: '架子上挂着的都是实心冷铁货，看中哪把直接拿。',
            intentTag: 'open_trade'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他用麻巾擦净额角汗水，把铁钳稳稳架回砧边。',
        dayClearZh: '炉温正旺，是要打磨卷刃的兵家伙，还是买把新镐头？',
        nightLanternZh: '刚打完最后一批马掌，趁余炭还红，小修小补能顺手接。',
        rainStormZh: '雨天路滑，刀剑最易返潮生锈，带瓶防锈剑油吧。',
        snowFrostZh: '外头冷得脆铁，进来烘烘手，新锻的鹤嘴锤刚出炉。',
        inviteOrHireReplyZh: '承蒙看得起，可城防营定的二十把长戟还没交差呢。',
        tradeOrCraftBanterZh: '刃口给你重新开过锋了，砍木劈甲都利索。',
        farewellZh: '兵器记得常抹油，有豁口再来找我。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'open_forge',
            textZh: '想在铁砧旁重锻一下随身武器。',
            replyZh: '成，风箱我替你拉着，站稳铁砧位咱们开锤。',
            intentTag: 'open_smithy'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请你去我的工坊坐镇打铁。',
            replyZh: '承蒙看得起，可城防营定的二十把长戟还没交差呢。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他爽朗一笑，拎起大铁锤在砧角敲出清脆迎客声。',
        dayClearZh: '听脚步就知道是你！上次那把刀使着还顺手吧？',
        nightLanternZh: '正想收锤喝两口麦酒去，既然你来了，炉火再为你旺半宿！',
        rainStormZh: '快进棚里烤烤湿靴子！你那副盾牌箍圈我顺手替你紧过了。',
        snowFrostZh: '大雪天就该围着铁炉呆着！刚煨熟两颗烤山芋，拿去垫肚子。',
        inviteOrHireReplyZh: '你开的工坊那可得捧场，每逢单日我带小徒弟过去帮你掌锤！',
        tradeOrCraftBanterZh: '给你的钢口我多折锻了三遍，放心拿去硬碰硬！',
        farewellZh: '刀钝了尽管拿回来，磨刀石随时给你留着！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'open_forge',
            textZh: '今日想借老哥炉火精锻几件家伙。',
            replyZh: '好钢配好汉，上等白炭我都给你添满了，开锤吧！',
            intentTag: 'open_smithy'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我新盘了间铁匠铺，来搭把手？',
            replyZh: '你开的工坊那可得捧场，每逢单日我带小徒弟过去帮你掌锤！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他摘下挂在墙头那柄祖传双耳重锤，郑重塞进你手里。',
        dayClearZh: '你我过命的交情，我这整座炉坊的青纹银炭火随你使唤！',
        nightLanternZh: '半夜来肯定有急仗要打，别多话，我亲自替你拉一宿风箱！',
        rainStormZh: '暴雨天还奔波啥，先把甲卸了烘干，缺啥趁手兵刃咱们现打！',
        snowFrostZh: '炉膛里留着最烈的一窑地脉炭，专等你带着好矿石回来开锋！',
        inviteOrHireReplyZh: '一句话的事！我把家伙事装一车，明儿起就去你的锻坊镇场子！',
        tradeOrCraftBanterZh: '这把刃灌了我半辈子手艺，带着它平平安安闯回来！',
        farewellZh: '活着回来喝庆功酒，别堕了咱这口炉子的威风！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'open_forge',
            textZh: '用秘传炭火打造传世兵刃。',
            replyZh: '铁砧已擦得锃亮，今天咱们弟兄联手锻把镇得住场面的神兵！',
            intentTag: 'open_smithy'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '新锻坊缺一位大匠师坐镇。',
            replyZh: '一句话的事！我把家伙事装一车，明儿起就去你的锻坊镇场子！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 3) 百草药师
  herbal_apothecary: Object.freeze({
    archetypeId: 'herbal_apothecary',
    roleLabelZh: '百草药师',
    defaultSpeakerNameZh: '鸦羽药师薇拉',
    defaultTitleZh: '百草晒药堂坐堂医者',
    npcAliases: Object.freeze(['merchant_vera_apothecary', 'npc_apothecary', 'apothecary_vera']),
    routineSummaryZh: '晨起翻晒苦艾草，午间慢火熬膏，暮时封瓶记医案。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '她用铜镊夹起药碾里的苦根，隔着药柜淡淡打量你。',
        dayClearZh: '抓药报方子，治伤先挽袖，莫把泥水甩到晒药匾上。',
        nightLanternZh: '夜深不卖烈性秘药，寻常止血绷带在门边木匣里。',
        rainStormZh: '阴雨天草药易受潮发霉，进门请顺手把门帘掩严实。',
        snowFrostZh: '冻疮膏一人限购两盒，后头还有守城兵丁等着用呢。',
        inviteOrHireReplyZh: '医馆讲究药性知根知底，外头的生铺子我不敢乱坐堂。',
        tradeOrCraftBanterZh: '外敷跌打膏切忌内服，记清医嘱再拿走。',
        farewellZh: '少惹刀兵，便是最好的养身法子。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_medicine',
            textZh: '买些止血绷带和跌打草药。',
            replyZh: '煮沸晒干的亚麻绷带与竹炭散都在这儿，按需取吧。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_herbs',
            textZh: '这附近山林能采到什么药材？',
            replyZh: '溪边多生艾草与薄荷，不识毒蕈的切莫乱摘入口。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '她放下捣药杵，替你把药包麻绳系了个利落的活结。',
        dayClearZh: '看你风尘仆仆的，要备些百草跌打膏还是驱虫香囊？',
        nightLanternZh: '熬夜赶路最耗神气，带两包清心薄荷散路上冲水喝吧。',
        rainStormZh: '淋了冷雨容易落寒症，炉上有姜枣汤，盛一碗驱驱寒吧。',
        snowFrostZh: '雪岭风硬，去北边的话务必多备几卷干净亚麻绷带。',
        inviteOrHireReplyZh: '心意领了，只是堂里还有几个伤病号等着每日换药呢。',
        tradeOrCraftBanterZh: '每只药瓶都贴了红纸签，急用时摸黑也不会拿错。',
        farewellZh: '山野湿气重，夜里扎营记得挂上艾草囊。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_medicine',
            textZh: '补充一些外伤膏药与解毒散。',
            replyZh: '新熬的百草跌打膏药力温和，正适合你们常走远路的。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请苏药师去新药庐坐诊。',
            replyZh: '心意领了，只是堂里还有几个伤病号等着每日换药呢。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '她一见你进门便蹙眉凑近，仔细瞧了瞧你袖口有没有新血迹。',
        dayClearZh: '总算全须全尾回来了，快坐下让我瞧瞧这回添没添新伤。',
        nightLanternZh: '猜到你们这几日要出远门，连夜替你多焙了两匣解毒散。',
        rainStormZh: '冒雨跑什么呀！快把湿鞋脱在火炉边，喝完这盅热药茶再说。',
        snowFrostZh: '手冻得跟冰块似的，这罐加了藏红花的活血膏拿去擦擦手。',
        inviteOrHireReplyZh: '你那铺子若设个便民药柜，我每日午后过去替你照看半晌！',
        tradeOrCraftBanterZh: '这几个空玻璃瓶白送你装泉水，自己人别跟我争这几个铜板。',
        farewellZh: '千万莫逞强硬拼，疼了累了早些回镇上来！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_medicine',
            textZh: '挑些好药备着下次远行。',
            replyZh: '早按你们几个的体质配好行军药囊了，拿上就能走。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '新租的铺面想设一角草药柜。',
            replyZh: '你那铺子若设个便民药柜，我每日午后过去替你照看半晌！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '她轻轻叹了口气，取出一只封着红蜡的贴身急救木匣塞进你怀里。',
        dayClearZh: '见你平安推门进来，我这悬了半个月的心才算落回肚里。',
        nightLanternZh: '只要你们还在外头闯荡，药堂后窗这盏灯我就夜夜留到天亮。',
        rainStormZh: '再大的风雨也别在野外硬扛，这儿永远有你们烘衣歇脚的净榻。',
        snowFrostZh: '把这壶陈年参茸药酒揣在贴身处，哪怕冰天雪地也能吊住元气。',
        inviteOrHireReplyZh: '你张口我哪有二话！我把药碾和铜釜搬过去，替你把药铺撑起来！',
        tradeOrCraftBanterZh: '师门秘传的保命金疮散都在匣里，只求你们个个平安归来。',
        farewellZh: '记住，有人在镇上等你们回来吃饭，不许拼命！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_medicine',
            textZh: '来看看药柜里最新的丹膏。',
            replyZh: '最顶用的几味灵膏都给你单独留着暗格里，尽管取用。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请你来主持我们新开的百草堂。',
            replyZh: '你张口我哪有二话！我把药碾和铜釜搬过去，替你把药铺撑起来！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 4) 酒馆老板娘
  tavern_landlady: Object.freeze({
    archetypeId: 'tavern_landlady',
    roleLabelZh: '酒馆老板娘',
    defaultSpeakerNameZh: '麦酒娘玛尔塔',
    defaultTitleZh: '橡木桶酒肆当家掌柜',
    npcAliases: Object.freeze(['npc_tavern_landlady', 'innkeeper_marta', 'tavern_keeper']),
    routineSummaryZh: '早起发面炖肉汤，午后擦杯迎行商，深夜弹算盘送醉客。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '她单手按着吧台抹布，先扫了一眼你腰间兵刃才开口。',
        dayClearZh: '喝酒住店先拍现钱，本店不许拔刀闹事，懂规矩就坐。',
        nightLanternZh: '夜深客满，只剩角落一张拼桌，喝完麦酒别大声喧哗。',
        rainStormZh: '湿蓑衣挂门外木桩上，踩脏了刚拖的地板可得赔擦地钱。',
        snowFrostZh: '热汤两铜板一碗，想烤火至少得先点上一扎黑麦酒。',
        inviteOrHireReplyZh: '我这一屋子酒客还弹压不过来，哪有闲工夫去管别人的店。',
        tradeOrCraftBanterZh: '酒钱汤钱一共这些，铜板扔木盘里就行。',
        farewellZh: '出了门左转是官道，夜里别在巷口瞎晃。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'order_meal',
            textZh: '来一碗热炖汤和黑麦面包。',
            replyZh: '等着，咸肉麦仁汤刚出锅，趁热吃别占着空位发呆。',
            intentTag: 'tavern_rest'
          }),
          Object.freeze({
            id: 'ask_rumors',
            textZh: '最近酒桌上都在聊些什么？',
            replyZh: '南来北往都是抱怨路税和海风的，没啥稀奇新鲜事。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '她麻利地用锡勺撇去麦酒浮沫，稳稳推到你桌前。',
        dayClearZh: '客官来得巧，烤羊排刚出炉，配一扎冰镇大麦酒正解乏！',
        nightLanternZh: '跑了一天路乏了吧？楼上靠窗还有间干净客房，被褥刚晒过。',
        rainStormZh: '这鬼天气最磨人，快坐壁炉边暖和暖和，热葱花肉汤马上来！',
        snowFrostZh: '外头雪厚过脚脖子啦，来盅温过的蜜林果酒驱驱寒气吧！',
        inviteOrHireReplyZh: '哟，你也开酒肆啦？可惜我这老字号离不开人，改日定去捧场。',
        tradeOrCraftBanterZh: '干粮包里给你多夹了两片熏火腿，路上垫垫饥。',
        farewellZh: '吃饱喝足一路顺风，下回路过再来尝新酿！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'order_meal',
            textZh: '点一桌热菜歇脚打尖。',
            replyZh: '好嘞，炭烤河鳟配黄油黑面包，这就给你们端上来！',
            intentTag: 'tavern_rest'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我新租了河畔铺面，想请教经营门道。',
            replyZh: '哟，你也开酒肆啦？可惜我这老字号离不开人，改日定去捧场。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '她老远瞧见你，立刻笑盈盈把靠壁炉最暖和的雅座木牌翻了过来。',
        dayClearZh: '哟，稀客回来啦！老规矩，靠炉火那桌早替你们留干净了！',
        nightLanternZh: '就知道你们今晚得赶回来，锅里炖着牛腩，特意留了最烂乎的一锅！',
        rainStormZh: '淋成落汤鸡了吧！阿禾，快拿两条干毛巾来，再端盆姜汤！',
        snowFrostZh: '快往火炉跟前凑！这壶陈年辣桂皮红酒刚温好，先喝两口暖肺！',
        inviteOrHireReplyZh: '行呀！我让表妹阿秀过去替你掌勺迎客，那丫头手脚麻利着呢！',
        tradeOrCraftBanterZh: '今儿这壶果酒算姐请你们接风，谁敢掏钱我跟谁急！',
        farewellZh: '外头风大，记得把领口系紧些，早点回来喝酒！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'order_meal',
            textZh: '上几道拿手好菜，大伙聚聚。',
            replyZh: '蜜汁烤肋排加鲜蘑浓汤马上齐活，今晚管叫你们吃舒坦！',
            intentTag: 'tavern_rest'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我的河畔小酒馆正缺个懂行的帮手。',
            replyZh: '行呀！我让表妹阿秀过去替你掌勺迎客，那丫头手脚麻利着呢！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '她眼眶微热地拍掉你肩头尘土，转身从酒窖抱出一坛泥封十年的老酒。',
        dayClearZh: '回来就好，回来就好！今天全店挂牌歇业半晌，专给你们摆庆功席！',
        nightLanternZh: '二楼最安静的套间永远给你们留着钥匙，就当回自己家一样歇着！',
        rainStormZh: '听见外头打雷我就一直盯着门口，快进后厨烤火，姜汤热三回啦！',
        snowFrostZh: '大雪封城怕什么，姐地窖里的熏肉麦酒够咱们热热闹闹过个肥年！',
        inviteOrHireReplyZh: '你的买卖就是我的买卖！我亲自过去帮你把酒肆招牌打响十里街！',
        tradeOrCraftBanterZh: '这几道私房下酒菜和秘方全教给你铺子，咱们两家一条心！',
        farewellZh: '不管走多远，累了饿了推门进来，灶上永远有热饭！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'order_meal',
            textZh: '开那坛泥封老酒，咱们畅饮一番。',
            replyZh: '拍开泥封满屋香！来，满上这碗，敬咱们风雨同舟的交情！',
            intentTag: 'tavern_rest'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请你一起把河畔新酒肆红火起来。',
            replyZh: '你的买卖就是我的买卖！我亲自过去帮你把酒肆招牌打响十里街！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 5) 官道牵驴货郎
  roadside_donkey_peddler: Object.freeze({
    archetypeId: 'roadside_donkey_peddler',
    roleLabelZh: '官道牵驴货郎',
    defaultSpeakerNameZh: '牵驴货郎荆棘叔',
    defaultTitleZh: '走街串镇灰驴百货担',
    npcAliases: Object.freeze(['merchant_bramble_wandering_peddler', 'npc_donkey_peddler', 'peddler_bramble']),
    routineSummaryZh: '破晓喂驴上官道，逢村摇铃摆摊，日落择驿站宿店。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他下意识拽紧了灰驴缰绳，把沉甸甸的铜铃按住不响。',
        dayClearZh: '荒郊野岭遇上带刀的客，有话直说，小老儿担里只卖针头线脑。',
        nightLanternZh: '天黑路险，我急着赶往下一处驿站投宿，要买火石趁快。',
        rainStormZh: '油布刚把货担盖严实，不买大件就别让我掀开淋雨啦。',
        snowFrostZh: '老驴蹄子直打滑，买完干粮各走各路，莫耽搁赶集时辰。',
        inviteOrHireReplyZh: '我跟这头灰驴走惯了野路，关在四面墙的铺子里可憋得慌。',
        tradeOrCraftBanterZh: '铜板咬一咬验个真假，跑江湖的小本买卖伤不起。',
        farewellZh: '驾！灰耳朵咱们快走，赶在天黑前过桥。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'check_pack',
            textZh: '看看驴背货担里有什么实用玩意。',
            replyZh: '火镰、捕虫网、风干牛肉干都在左筐，看准了再伸手。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'road_ahead',
            textZh: '前头官道路况怎么样？',
            replyZh: '过河那段车辙泥深得很，别的我也没多留意。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他摇响腰间黄铜串铃，停下灰驴笑呵呵掀开半边油布。',
        dayClearZh: '铜铃一响百货开箱！南北杂货、猫狗零嘴儿应有尽有喽！',
        nightLanternZh: '赶夜路撞见便是缘分，捎两捆火把和帐篷油布防身吧？',
        rainStormZh: '同在破亭子躲雨也是缘，来看看新编的竹鱼篓和防潮木匣？',
        snowFrostZh: '喝口热姜水暖暖身！这趟从南边捎来的红绸幌子成色极好。',
        inviteOrHireReplyZh: '多谢东家看重，只是南边三个村子还盼着我送盐巴针线呢。',
        tradeOrCraftBanterZh: '货真价实童叟无欺，这包小鱼干拿去喂猫准保亲人。',
        farewellZh: '山水有相逢，下回听见驴铃声再来照顾生意！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'check_pack',
            textZh: '挑几样南北捎来的稀罕百货。',
            replyZh: '三文鱼猫零食、算盘和空白契约纸全齐活，您慢慢挑！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想聘你帮我的商铺跑腿进货。',
            replyZh: '多谢东家看重，只是南边三个村子还盼着我送盐巴针线呢。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '老灰驴熟门熟路凑过来蹭你袖口，货郎乐得眼角全是褶子。',
        dayClearZh: '老远就见着你们旗号啦！这趟路过灰港专门给你捎了鲜鱼干！',
        nightLanternZh: '快过来借我的驴灯照照，刚烤了两个麦饼，一人一半垫垫饥！',
        rainStormZh: '来来，钻我这大油布篷底下躲雨！给你留的干火绒一点没潮。',
        snowFrostZh: '雪窝里撞见老熟人可太亲了，快拿这双羊毛护腕套上暖手！',
        inviteOrHireReplyZh: '成嘞！每逢集日我牵驴去你铺子门口摆外摊，顺带替你捎紧俏货！',
        tradeOrCraftBanterZh: '咱老熟客不讲虚价，添头再送你两只空玻璃药瓶！',
        farewellZh: '前头山坳风硬，走稳当些，咱们下个镇子见！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'check_pack',
            textZh: '快打开看看这趟捎了什么好东西。',
            replyZh: '上等风干牛肉饵、捕兽夹和红绸招幌，全给你留在筐顶呢！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '来给我们新开的铺子当巡回采买吧。',
            replyZh: '成嘞！每逢集日我牵驴去你铺子门口摆外摊，顺带替你捎紧俏货！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他拍了拍老灰驴背上的暗格木箱，压低嗓门冲你眨了眨眼。',
        dayClearZh: '走遍四国十八镇，最痛快就是撞见你！暗箱里的孤品全归你挑！',
        nightLanternZh: '今夜不赶路了，咱爷俩在路边支起铁锅，边喝小酒边聊四方风声！',
        rainStormZh: '这顶加厚防雨帐篷你先拿去扎营，我跟老驴钻前面山神庙就行！',
        snowFrostZh: '顶风冒雪专门绕了二十里路来寻你，怕你们进山缺了救命药膏！',
        inviteOrHireReplyZh: '得令！打明儿起我这灰驴货担就挂你家商号幌子，替你跑通四方货源！',
        tradeOrCraftBanterZh: '跟我还算什么细账，只管拿去使，不够下趟我再从海边给你驮！',
        farewellZh: '只要我这铜铃还在官道上响，四方消息随时替你捎到！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'check_pack',
            textZh: '看看暗箱里藏了什么走南闯北的宝贝。',
            replyZh: '海港老匠人的黄铜算盘和罗盘，全天下找不出第二份这么准的！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '咱们合伙把跨城货栈做起来！',
            replyZh: '得令！打明儿起我这灰驴货担就挂你家商号幌子，替你跑通四方货源！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 6) 坊市房产管事
  market_property_steward: Object.freeze({
    archetypeId: 'market_property_steward',
    roleLabelZh: '坊市房产管事',
    defaultSpeakerNameZh: '沈房牙管事',
    defaultTitleZh: '坊市屋契管事',
    npcAliases: Object.freeze(['npc_property_steward', 'landlord_shen', 'rental_steward']),
    routineSummaryZh: '晨查街铺修缮，午办租契过户，傍晚巡检坊门火烛。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他扶了扶鼻梁上的铜框老花镜，指尖敲了敲厚重的屋契册。',
        dayClearZh: '租铺子须交足押金并立红契，来历不明的外乡客恕难担保。',
        nightLanternZh: '衙门房司已落锁了，要看空铺子明日卯时过后再来挂号。',
        rainStormZh: '雨天正好验屋顶漏不漏，不过先说好，短租客概不减免押银。',
        snowFrostZh: '冬月里街面空屋紧俏得很，没现银和保人就莫耽误工夫了。',
        inviteOrHireReplyZh: '老夫执掌半城屋契公账，岂能私下替一家商铺站柜台？',
        tradeOrCraftBanterZh: '按契书逐条画押盖印，损毁梁柱门窗照价赔偿。',
        farewellZh: '契纸收妥，每月朔日记得按时交纳坊市租银。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'inquire_lease',
            textZh: '打听城里有哪些可租的铺面或小院。',
            replyZh: '后街有间带灶台的小铺面刚腾空，押一付一，先验资再看房。',
            intentTag: 'open_property_lease'
          }),
          Object.freeze({
            id: 'ask_rules',
            textZh: '承租商铺后能自己添置家具摆设吗？',
            replyZh: '屋内桌椅柜台随你摆弄，但承重石墙与街檐规制不许乱拆。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他翻开青布账册核对空房，顺手替你指了指舆图上的街坊位置。',
        dayClearZh: '想租临街旺铺还是僻静青石小院？我这儿正好有几处吉屋。',
        nightLanternZh: '挑灯看契更要看仔细，河畔那间带阁楼的铺面采光极佳。',
        rainStormZh: '您放心，名下招租的院落上月刚请木匠重新翻修过青瓦屋檐。',
        snowFrostZh: '带壁炉的青石小院冬暖夏凉，签下租契今晚就能生火入住。',
        inviteOrHireReplyZh: '老夫公务缠身走不开，不过倒能替你引荐几位本分的街坊伙计。',
        tradeOrCraftBanterZh: '红泥官印一盖，这把黄铜大门钥匙从今儿起就归您掌管了。',
        farewellZh: '乔迁顺遂，屋顶栅栏若需修缮可备木工箱自理。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'inquire_lease',
            textZh: '挑一处地段周正的铺面签租契。',
            replyZh: '长街中段这间前店后院最合用，挂上红绸幌子当即就能迎客。',
            intentTag: 'open_property_lease'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '铺子租下了，可知哪儿能请到靠谱帮工？',
            replyZh: '老夫公务缠身走不开，不过倒能替你引荐几位本分的街坊伙计。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他笑呵呵合上官册，单独抽出一页未挂牌的临河好房源递给你。',
        dayClearZh: '正盼着你来呢！河湾桥头刚腾出一间带露台的黄金铺面，先紧着你挑！',
        nightLanternZh: '路过你租的小院见灯还亮着，特意顺道来问问炭火够不够烧。',
        rainStormZh: '刚让人替你那院子清通了排水石沟，再大的暴雨也不会漫进门槛！',
        snowFrostZh: '雪压屋檐重，我已嘱咐坊丁顺手替你把铺子门前的积雪扫干净啦。',
        inviteOrHireReplyZh: '休沐日我便去你店里帮忙核核账目，保准叫伙计们把账算得明明白白！',
        tradeOrCraftBanterZh: '你把整条街的人气都带旺了，续租契书我早替你备妥在案啦。',
        farewellZh: '安心去外头闯荡，家里的院门和铺子有老夫替你盯着！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'inquire_lease',
            textZh: '看看那间临河黄金铺面的格局。',
            replyZh: '前头可摆六张酒桌，后院还能拴马堆货，全城独一份的好地方！',
            intentTag: 'open_property_lease'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '有空来我铺子里帮忙掌掌总账？',
            replyZh: '休沐日我便去你店里帮忙核核账目，保准叫伙计们把账算得明明白白！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他双手奉上一只樟木印匣，里头整整齐齐码着你名下院铺的永佃红契。',
        dayClearZh: '有你在咱们坊市扎根，十里长街比往年热闹了三倍不止啊！',
        nightLanternZh: '哪怕你们远航半年不归，小院的花草和铺面灯火我也日日让人照拂着。',
        rainStormZh: '外头风大雨急，快回你的河畔酒肆坐坐，满屋街坊都在等你开席呢！',
        snowFrostZh: '岁末年关到了，你院里的壁炉早生好了松木火，推门就是热乎家！',
        inviteOrHireReplyZh: '老夫这就告老挂印，专心替你打理名下各处产业，做你的大管家！',
        tradeOrCraftBanterZh: '这处青石小院的地契已替你办妥永业过户，从此便是真正的自家宅院。',
        farewellZh: '四海扬帆尽管去，这城里永远有你一扇亮着灯的家门！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'inquire_lease',
            textZh: '盘点并扩建咱们街坊的商铺产业。',
            replyZh: '临港货栈与河畔酒肆连成一片，家具幌子全按你的心意置办齐了！',
            intentTag: 'open_property_lease'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '名下几处商铺全靠沈老总揽全局了。',
            replyZh: '老夫这就告老挂印，专心替你打理名下各处产业，做你的大管家！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 7) 船坞港务官
  dockyard_harbormaster: Object.freeze({
    archetypeId: 'dockyard_harbormaster',
    roleLabelZh: '船坞港务官',
    defaultSpeakerNameZh: '陆港长',
    defaultTitleZh: '沿海深水石栈船坞总管',
    npcAliases: Object.freeze(['merchant_greyharbor_corsair_factor', 'npc_harbormaster', 'dockmaster_lu', 'harbor_dockmaster']),
    routineSummaryZh: '黎明看潮升旗，日间验船放行，暮夜巡查防波堤锚链。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他迎着咸腥海风按住腰间短弯刀，目光审视着你的行囊。',
        dayClearZh: '出海须先登记船牌与淡水桶数，不懂看风向的旱鸭子别乱解缆。',
        nightLanternZh: '落潮后暗礁露头，夜航封港，想租舢板明早等潮水涨平再来。',
        rainStormZh: '黑云压海要起横风，没备齐沥青修补锤包的船一律不准出防波堤！',
        snowFrostZh: '甲板结冰滑得像抹了油，不验完缆绳锚链谁也别想启航。',
        inviteOrHireReplyZh: '港务署每日百船进出，我若离了栈桥，撞了船谁担干系？',
        tradeOrCraftBanterZh: '泊位费与修船木料按章程交割，莫在码头栈桥上堆杂物。',
        farewellZh: '看好航道浮标，撞上外海暗礁没人替你捞船。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'inspect_ships',
            textZh: '查看船坞泊位，准备扬帆出海。',
            replyZh: '海岸小舢板停在三号木栈，先验过淡水与罗盘再解缆。',
            intentTag: 'open_seafaring_dock'
          }),
          Object.freeze({
            id: 'sea_weather',
            textZh: '今日外海风浪与洋流如何？',
            replyZh: '东南偏东风三成力，离岸十里外浪头高，自己掂量船身吃水。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他合上潮汐铜表，抬手指了指栈桥边擦洗一新的船舷。',
        dayClearZh: '今日顺风平潮正是好船期，要雇单桅渔船还是整备远洋补给？',
        nightLanternZh: '夜潮稳当，灯塔火光能照出二十里，掌稳船舵便可顺流离港。',
        rainStormZh: '海上阵雨来得快去得也快，带足粗麻补帆布与腌柠檬桶便无妨。',
        snowFrostZh: '北风顺着海岸吹，正合横帆借力南下，记得多带两桶干净淡水。',
        inviteOrHireReplyZh: '港务职责在身不便久离，不过船坞的老木匠倒可去你货栈搭把手。',
        tradeOrCraftBanterZh: '底舱龙骨与船帆索具都替你查验过了，只管放心拉帆起锚。',
        farewellZh: '祝顺风满帆，返港时记得看防波堤绿灯引航！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'inspect_ships',
            textZh: '检查泊位船只，即刻起锚出海。',
            replyZh: '缆绳已松开半扣，登船握稳舵轮，顺着引航标出湾便是外海！',
            intentTag: 'open_seafaring_dock'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '临港新开了间海贸货栈，想请你指点。',
            replyZh: '港务职责在身不便久离，不过船坞的老木匠倒可去你货栈搭把手。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他笑着递来一只擦得锃亮的黄铜水手哨，替你紧了紧主缆结。',
        dayClearZh: '船长回来啦！一号深水泊位一直给你空着，船壳海蛎子也刚刮干净！',
        nightLanternZh: '瞧见外海那盏桅灯就知是你的船，栈桥早点亮双排引航火盆啦！',
        rainStormZh: '这阵狂风前脚刚起，我就叫船工把你的双桅帆船加系了三道防风缆！',
        snowFrostZh: '寒潮南下鱼群正肥，喝口朗姆酒暖暖身，出海舱里替你塞了热炭炉！',
        inviteOrHireReplyZh: '好说！下班换防后我就去你的海贸铺子坐镇，替你审验远洋货单！',
        tradeOrCraftBanterZh: '刚让老帆匠替你的主帆加缝了双层防撕边，跑远洋横风稳得很！',
        farewellZh: '一路顺风老伙计，带两尾外海大金枪鱼回来下酒！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'inspect_ships',
            textZh: '登船掌舵，这趟去外海群岛闯闯。',
            replyZh: '淡水柠檬桶全替你装满底舱了，升起主帆乘这股侧风出发吧！',
            intentTag: 'open_seafaring_dock'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '海贸商号缺个懂船政的行家帮忙。',
            replyZh: '好说！下班换防后我就去你的海贸铺子坐镇，替你审验远洋货单！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他展开一卷泛黄的羊皮秘绘海图，郑重铺在船首樟木舵台之上。',
        dayClearZh: '整片长湾海岸海岸都传遍你的帆号了！三桅远洋商船已满载整装待发！',
        nightLanternZh: '星辰澄明、洋流正顺，当年我老船长没走完的八岛航路就交给你了！',
        rainStormZh: '哪怕外海掀起三丈白浪，你这艘精修加固的龙骨战舰也尽可劈波斩浪！',
        snowFrostZh: '冰海极光航道今夜开启，带上这具传家黄铜六分仪去丈量天涯吧！',
        inviteOrHireReplyZh: '我已向署里递了交接文书，往后就做你船队与临港商号的大副总管！',
        tradeOrCraftBanterZh: '全港最顶尖的水手与修船匠都听你调遣，只管向八海深处扬帆！',
        farewellZh: '无论航向哪片未知海域，这座港湾永远为你留着归航灯塔！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'inspect_ships',
            textZh: '升满风帆，驶向远洋八岛与巨鲸航道！',
            replyZh: '起锚升帆！愿长风鼓满你的船帆，老伙计，去创下八海传奇吧！',
            intentTag: 'open_seafaring_dock'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我的远洋船队与港栈，请你来做大管家。',
            replyZh: '我已向署里递了交接文书，往后就做你船队与临港商号的大副总管！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 8) 远洋灯塔老水手
  pelagic_lighthouse_mariner: Object.freeze({
    archetypeId: 'pelagic_lighthouse_mariner',
    roleLabelZh: '远洋灯塔老水手',
    defaultSpeakerNameZh: '守塔老韩',
    defaultTitleZh: '外海孤礁风灯守望人',
    npcAliases: Object.freeze(['npc_lighthouse_mariner', 'old_mariner_han', 'pelagic_sailor']),
    routineSummaryZh: '白昼擦拭铜反光镜、补鱼网，入夜添鲸油守灯至天明。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他叼着熄灭的海泡石烟斗，眯起独眼迎风打量你的来船。',
        dayClearZh: '孤礁灯塔不是客栈，补完淡水就趁涨潮赶紧离岸。',
        nightLanternZh: '别挡着塔顶鲸油灯的光路，外头夜航的渔船全指着这束光活命。',
        rainStormZh: '风暴天能在礁石湾停稳船算你有点本事，在塔底避避风别乱闯。',
        snowFrostZh: '海雾冻成冰碴子了，没带磁针罗盘就别往黑水深洋里瞎撞。',
        inviteOrHireReplyZh: '老骨头守了三十年孤岛灯火，回不去镇上伺候那些热闹买卖喽。',
        tradeOrCraftBanterZh: '拿干柴或腌柠檬来换晒干的海带咸鱼，公道两清。',
        farewellZh: '顺着白鸥飞的方向掌舵，别偏进西南漩涡群。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'ask_sea_lanes',
            textZh: '请教外海暗礁与海岛方位。',
            replyZh: '正东三十里有沉船浅滩，见着海水泛白沫就赶紧转舵迎风。',
            intentTag: 'rumor_chat'
          }),
          Object.freeze({
            id: 'barter_catch',
            textZh: '用船上补给换些海岛风干渔获。',
            replyZh: '成，留下一小桶淡水，这串风干鳗鱼归你下酒。',
            intentTag: 'open_trade'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他往烟斗里摁了撮干烟叶，指着远处海平线上的云脚。',
        dayClearZh: '难得有船靠上这座外礁岛，上来喝口热海藻汤歇歇胳膊吧。',
        nightLanternZh: '夜海星斗最准，用六分仪对准北极星，跑多远都不会迷航。',
        rainStormZh: '听这浪拍礁石的闷响，暴雨还得下一阵，进塔屋烘干衣裳再走。',
        snowFrostZh: '冬月里巨鲸群会顺着暖流南迁，运气好能在东洋面瞧见喷水柱。',
        inviteOrHireReplyZh: '多谢相邀，只是这座孤礁灯塔一旦没人添油，夜航船可就危险了。',
        tradeOrCraftBanterZh: '这尾刚钓上来的深海石斑肉最嫩，拿去船上煮汤正鲜甜。',
        farewellZh: '逆风时走之字抢风航法，比硬顶浪头快得多！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'ask_sea_lanes',
            textZh: '打听远洋八岛与鱼群出没的海域。',
            replyZh: '珊瑚环礁往南水色发深蓝处，正是大金枪鱼追饵的渔场。',
            intentTag: 'rumor_chat'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请老前辈去船队当领航顾问。',
            replyZh: '多谢相邀，只是这座孤礁灯塔一旦没人添油，夜航船可就危险了。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他在塔台上老远望见你的帆影，高兴地挥舞起红白信号旗。',
        dayClearZh: '老远就认出你掌舵的稳当劲儿！快靠栈桥，刚熬了一铁锅鲜鱼汤！',
        nightLanternZh: '今晚海风温柔，陪老头子在灯塔顶上喝两盅，给你指几处秘藏海岛！',
        rainStormZh: '顶着大风浪还敢跑外海，真有我年轻时的胆色！快进屋烤火！',
        snowFrostZh: '寒海风像刀子刮脸吧？这瓶防冻鲸油拿去涂手，再揣包烤鱼片！',
        inviteOrHireReplyZh: '等月尾替班的小伙子上了岛，我就去你船上替你掌半个月远洋舵！',
        tradeOrCraftBanterZh: '这枚海浪打磨的龙涎香块送你了，拿到城里香料铺可值钱哩！',
        farewellZh: '横风满帆最痛快，看见白背座头鲸记得替老头子吹声哨！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'ask_sea_lanes',
            textZh: '聊聊深海迷雾区后的隐秘孤岛。',
            replyZh: '穿过双柱海蚀拱门再往东北驶半日，有座长满香料古树的火山岛！',
            intentTag: 'rumor_chat'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '下回远航想请老叔上船压阵引航。',
            replyZh: '等月尾替班的小伙子上了岛，我就去你船上替你掌半个月远洋舵！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他打开床头斑驳的樟木航海箱，取出自己年轻时手绘的八海孤本日志。',
        dayClearZh: '这辈子见过无数船长，唯独你真正把大海当成知己而非赌桌！',
        nightLanternZh: '只要你还在外海漂着，老头子这盏铜镜灯就给你擦得比月亮还亮！',
        rainStormZh: '大风大浪都闯过来了！快坐下，咱们把八座远洋古岛的航线彻底合拢！',
        snowFrostZh: '岁末海风虽冷，见着你挂满风霜的船帆靠岸，比喝十年烈酒还暖心！',
        inviteOrHireReplyZh: '替班徒弟已教熟了！老骨头再陪你出一趟最远的海，亲自替你瞭望桅楼！',
        tradeOrCraftBanterZh: '这本记满暗流与古沉船坐标的手札归你了，八海再无拦得住你的风浪！',
        farewellZh: '扬帆吧真船长！大海记得每一道勇敢劈开白浪的龙骨！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'ask_sea_lanes',
            textZh: '请老前辈传授巨鲸航道的终极海图。',
            replyZh: '春分潮起时顺着北归鲸群正东直航，便能抵达云海交界的古遗迹岛！',
            intentTag: 'rumor_chat'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '请老叔登船担任我们的首席领航长！',
            replyZh: '替班徒弟已教熟了！老骨头再陪你出一趟最远的海，亲自替你瞭望桅楼！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 9) 受邀帮工街坊
  invited_shop_helper_neighbor: Object.freeze({
    archetypeId: 'invited_shop_helper_neighbor',
    roleLabelZh: '受邀帮工街坊',
    defaultSpeakerNameZh: '邻里巧手阿禾',
    defaultTitleZh: '勤快街坊帮工',
    npcAliases: Object.freeze(['npc_invited_helper', 'neighbor_ahe', 'shop_assistant_npc']),
    routineSummaryZh: '清早洒扫铺面挂幌子，白昼迎客记流水账，傍晚关窗盘货。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '她挎着菜篮退后半步，上下打量你这风尘仆仆的生面孔。',
        dayClearZh: '咱街坊邻里素不相识，有事请去坊市牙行找正经短工吧。',
        nightLanternZh: '天都黑透了，家里孩子还等着下锅煮面，不便在巷口多聊。',
        rainStormZh: '借半边屋檐避雨使得，想雇人看店还是先找街坊熟人保举吧。',
        snowFrostZh: '大冷天的谁也不愿给摸不清底细的外乡东家打工，见谅了。',
        inviteOrHireReplyZh: '素未平生，我哪敢贸然接人家的铺面钥匙，您另请高明吧。',
        tradeOrCraftBanterZh: '帮您指个路倒不费事，工钱就不必提了。',
        farewellZh: '家里灶上还烧着水，我先回去了。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'greet_neighbor',
            textZh: '刚搬来这条街，向街坊问个好。',
            replyZh: '原是新搬来的住户，平日只要按规矩扫雪倒水便好相处。',
            intentTag: 'rumor_chat'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '新租了间铺子，想请人帮忙照看。',
            replyZh: '素未平生，我哪敢贸然接人家的铺面钥匙，您另请高明吧。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '她停下手中针线筐，温和而谨慎地听你说明来意。',
        dayClearZh: '常在街口见你进出，倒是个守规矩的体面人，今天没出城呀？',
        nightLanternZh: '刚收完院里晾的衣裳，你们这趟出门看着收获不小呢。',
        rainStormZh: '你租的那间小院窗户没关严，方才起风时我顺手替你掩上了。',
        snowFrostZh: '雪天路滑，门前台阶撒些灶灰就不怕摔跤了。',
        inviteOrHireReplyZh: '多谢抬举，只是家里老母还要照看，眼下实在走不开身。',
        tradeOrCraftBanterZh: '邻里之间顺手递把扫帚的事，客气啥。',
        farewellZh: '有空常在街坊走动，慢慢就都熟络了。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'greet_neighbor',
            textZh: '多谢平日帮着照看院门。',
            replyZh: '住一条青石巷里，抬头不见低头见的，顺手小事一桩。',
            intentTag: 'rumor_chat'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我想请位踏实的街坊帮忙打理新铺。',
            replyZh: '多谢抬举，只是家里老母还要照看，眼下实在走不开身。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '她麻利地系上干净蓝布围裙，把算盘和鸡毛掸子收拾得利利索索。',
        dayClearZh: '东家回来啦！今早铺面地板我都擦过两遍，红绸幌子也挂正了！',
        nightLanternZh: '今日店里流水账一笔笔全记清在册了，门窗火烛也都查验妥当！',
        rainStormZh: '雨天客少，我正趁空把受潮的货箱都垫上了樟木板，一件没损！',
        snowFrostZh: '我在店门口熬了一桶热姜茶招呼过路客，今儿生意反倒格外红火！',
        inviteOrHireReplyZh: '包在我身上！老娘身子骨大好了，明日起我就来替你规规矩矩看店！',
        tradeOrCraftBanterZh: '这是这几日铺子攒下的净利银钱，分毫不少，您点点看！',
        farewellZh: '东家放心出门办事，铺里有我盯着，乱不了半分！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'check_shop_ledger',
            textZh: '核对这几日铺面的经营流水。',
            replyZh: '过路商队买走了不少干粮草药，账目清清楚楚全在匣子里呢！',
            intentTag: 'collect_shop_income'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '往后店里迎客管账还得多多仰仗你。',
            replyZh: '包在我身上！老娘身子骨大好了，明日起我就来替你规规矩矩看店！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '她笑着端来刚出锅的桂花热糕，把整间店铺打理得温馨井然。',
        dayClearZh: '你不在的这段日子，咱们铺子已成了十里长街口碑第一的老字号啦！',
        nightLanternZh: '特意给你留了一桌热饭菜，先歇口气，账本啥时候看都成！',
        rainStormZh: '狂风暴雨天街坊们都爱聚在咱店里避雨喝茶，人气旺得不得了！',
        snowFrostZh: '年货灯笼我都替小院和铺面挂上了，整条街就数咱们这儿最暖和！',
        inviteOrHireReplyZh: '咱自家产业哪用客套！不管你远航多久，这家店我替你守得稳稳当当！',
        tradeOrCraftBanterZh: '连隔壁镇的行商都慕名来签长契，这是本季沉甸甸的红利匣子！',
        farewellZh: '安心去闯四海吧，家里炉火不熄、幌子常新，随时等你凯旋！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'check_shop_ledger',
            textZh: '看看咱们老字号这季的红火进项。',
            replyZh: '不光本街熟客常来，连灰港海商都定了大单，盈余比上月翻了一番！',
            intentTag: 'collect_shop_income'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '新盘下的分号也想交给你统筹照应。',
            replyZh: '咱自家产业哪用客套！不管你远航多久，这家店我替你守得稳稳当当！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 10) 地下灰须矮人炉匠
  deep_greybeard_dwarf_smith: Object.freeze({
    archetypeId: 'deep_greybeard_dwarf_smith',
    roleLabelZh: '地下灰须矮人炉匠',
    defaultSpeakerNameZh: '巴林灰须',
    defaultTitleZh: '地热石屋老铁匠',
    npcAliases: Object.freeze(['npc_greybeard_dwarf_smith', 'dwarf_smith_balin', 'geothermal_smith', 'deepwell_dwarf_smelter_master']),
    routineSummaryZh: '引地热岩浆温炉，敲击玄武石砧锻打魔核凹槽，闲时痛饮黑麦烈啤。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他把浓密灰胡子塞进皮围裙里，握紧短柄方锤冷冷盯着你。',
        dayClearZh: '地表人少在矮人地热炉前指手画脚，不懂矿脉规矩就请回吧。',
        nightLanternZh: '地底不分昼夜，只认锤音准不准，没好矿石别来打搅我温炉。',
        rainStormZh: '上头下暴雨关我地脉炉火何事？别把泥水滴进滚烫的淬火油槽！',
        snowFrostZh: '地面冻成冰窖，我这岩浆石屋照样热汗淋漓，买完铁器快走。',
        inviteOrHireReplyZh: '叫一个灰须矮人离开地热母岩去地表敲烂铁？门儿都没有！',
        tradeOrCraftBanterZh: '足色金镑换足斤冷钢，矮人从不占便宜也绝不吃亏。',
        farewellZh: '走稳地底石阶，别踩空掉进暗河裂隙里。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'dwarven_anvil',
            textZh: '借地热玄武岩铁砧镶嵌或强化兵器。',
            replyZh: '站到石砧跟前来，手别抖，砸歪了魔核槽可别怪我的锤子沉。',
            intentTag: 'open_smithy'
          }),
          Object.freeze({
            id: 'ask_underdark',
            textZh: '再往下层的迷宫岩层有什么凶险？',
            replyZh: '活动铠甲和啃铁锈的怪虫多得是，没好家伙别往下硬闯。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他敲了敲你的兵刃脊背，听见清越钢音后微微点了点头。',
        dayClearZh: '嗯，还算爱惜兵器的行家，要借地热石砧镶魔核还是淬母岩铭？',
        nightLanternZh: '岩浆暗渠今晚火候正纯，拿青纹银锭来锻造准能出好成色。',
        rainStormZh: '听地脉水声便知地表正下大雨，安心在这石屋歇歇再整备刀盾吧。',
        snowFrostZh: '地表风雪紧，不少巡山卫都下来求购耐寒冷铁甲片呢。',
        inviteOrHireReplyZh: '地面风吹日晒不合老矮人脾气，我还是守着这口地热炉舒坦。',
        tradeOrCraftBanterZh: '榫卯严丝合缝，这颗魔核嵌得稳稳当当，砍劈百回也不松动。',
        farewellZh: '愿母岩护佑你的脚后跟，下回带好矿石来。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'dwarven_anvil',
            textZh: '请大师协助在铁砧上精锻兵刃。',
            replyZh: '把兵刃平放上砧面，看好了，这才叫铜砧正宗的折叠锤法！',
            intentTag: 'open_smithy'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请大师出山去地面工坊指导几日。',
            replyZh: '地面风吹日晒不合老矮人脾气，我还是守着这口地热炉舒坦。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他哈哈大笑着拍响锡酒杯，先给你满上一大杯泡沫浓密的黑麦啤。',
        dayClearZh: '好朋友下迷宫来啦！先干了这杯黑麦酒，刚给你留了两块精良冷铁！',
        nightLanternZh: '听见通道脚步声就知道是你，地热炉膛早替你煨到最旺的橘白色啦！',
        rainStormZh: '管他地表狂风暴雨，我这地底石屋又干爽又暖和，烤块魔物肉下酒！',
        snowFrostZh: '外头冰天雪地，不如在我这岩浆炉边多住两宿，顺手把盾牌再加固一层！',
        inviteOrHireReplyZh: '既然是老弟开口，每逢休炉日我就背上小铁砧去你地面铺子露两手！',
        tradeOrCraftBanterZh: '给自家兄弟镶魔核绝不含糊，刃脊导流槽我额外替你精修了一遍！',
        farewellZh: '拿着好剑痛快去闯，碰上硬壳大家伙记得敲它关节缝！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'dwarven_anvil',
            textZh: '借老哥的地热神炉淬炼随身武器！',
            replyZh: '痛快！风箱拉满，今天给你敲出一道连龙鳞都能啃开的利刃！',
            intentTag: 'open_smithy'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '地面铁匠铺想请你偶尔上去坐镇。',
            replyZh: '既然是老弟开口，每逢休炉日我就背上小铁砧去你地面铺子露两手！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他以矮人最崇高的碰锤礼轻磕你的护腕，眼底映着跃动的地脉金火。',
        dayClearZh: '灰须氏族只向真正的磐石挚友敞开内炉，我的锤子永远为你而挥！',
        nightLanternZh: '哪怕深渊裂到脚底下，只要你一声招呼，我拎着战锤就跟你并肩上！',
        rainStormZh: '地脉暗流涌动也浇不灭咱俩的交情，来，尝尝珍藏五十年的岩窖烈酒！',
        snowFrostZh: '岁末炉火最旺，这柄刻着灰须族徽的传世护身短锤你务必收在腰间！',
        inviteOrHireReplyZh: '没二话！我在你铺子后院砌一座分脉小火炉，地面地底两边都替你撑着！',
        tradeOrCraftBanterZh: '山铜与青纹银的火候已臻化境，这件兵刃注定要随你名垂青史！',
        farewellZh: '愿先祖石砧与你同在，老伙计，活着回来咱们喝穿酒桶！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'dwarven_anvil',
            textZh: '开启内炉最高火候，锻造传世兵甲！',
            replyZh: '千锤百炼不负生死之交，看我一锤定音替你开出绝世锋芒！',
            intentTag: 'open_smithy'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想与灰须炉坊结为南北联号工坊！',
            replyZh: '没二话！我在你铺子后院砌一座分脉小火炉，地面地底两边都替你撑着！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 11) 孢子蕈人共鸣使者
  spore_myconid_envoy: Object.freeze({
    archetypeId: 'spore_myconid_envoy',
    roleLabelZh: '孢子蕈人共鸣使者',
    defaultSpeakerNameZh: '青伞静语者',
    defaultTitleZh: '幽光菌林孢子共鸣长老',
    npcAliases: Object.freeze(['npc_myconid_envoy', 'spore_elder', 'myconid_speaker', 'myconid_spore_elder']),
    routineSummaryZh: '随地下潮汐舒展菌伞吐纳微光孢子，养护腐殖苔原与净水菌毯。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '它缓缓收拢淡紫菌伞，周身漂浮的荧光孢子转为警惕的暗琥珀色。',
        dayClearZh: '铁刃与烈火的气息太刺鼻……外来的行者，请勿踩踏幼菌环。',
        nightLanternZh: '收起你那灼眼的明火火把，菌林在暗夜里只需要安静的呼吸。',
        rainStormZh: '岩顶渗下的雨水正滋养菌丝，若无善意，请沿石壁外缘绕行。',
        snowFrostZh: '寒气顺竖井灌入深洞，蕈群正在休眠，莫用金属声惊扰它们。',
        inviteOrHireReplyZh: '地表阳光会灼干蕈人的菌褶……我们绝不踏出幽暗湿润的洞窟。',
        tradeOrCraftBanterZh: '菌林不收世俗金银，留一捧清泉或花种可换发光苔。',
        farewellZh: '轻些落脚……菌丝听得见每一粒碎石的震动。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'calm_spores',
            textZh: '收起武器与明火，安静示好。',
            replyZh: '你的呼吸平缓下来了……菌伞愿意为你让开一条湿苔小径。',
            intentTag: 'peaceful_gesture'
          }),
          Object.freeze({
            id: 'barter_spores',
            textZh: '用净水交换一些地下发光药菌。',
            replyZh: '清冽的泉水很甘甜……这株夜光止血蕈归你了。',
            intentTag: 'open_trade'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '菌伞边缘泛起柔和的浅蓝微光，几缕清凉孢子轻轻拂过你的手背。',
        dayClearZh: '不带杀意的旅人……菌丝记得你温和的脚步，需要夜光苔引路吗？',
        nightLanternZh: '幽蓝孢子潮汐正在舒展，靠在巨蕈下歇息可洗去脑海里的疲惫。',
        rainStormZh: '地下滴水成曲，今日新冒出的雪白鸡枞菌可以分给你们煮汤。',
        snowFrostZh: '深层地脉温润如春，冻僵的旅人不妨在暖苔环旁坐坐再走。',
        inviteOrHireReplyZh: '我们无法在阳光下行走，但若你有阴凉湿润的地窖，可送一盆幼菌。',
        tradeOrCraftBanterZh: '这包安神孢子粉能驱散噩梦，愿你的旅途如菌林般宁静。',
        farewellZh: '顺着发蓝光的苔藓走，便不会迷失在毒瘴裂谷里。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'barter_spores',
            textZh: '换取一些幽光菌林的特产药蕈。',
            replyZh: '这些净毒白玉蕈与发光孢囊，尽可装进你的竹篓带走。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '地表小院有座阴凉地窖，想培育灵蕈。',
            replyZh: '我们无法在阳光下行走，但若你有阴凉湿润的地窖，可送一盆幼菌。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '整片小菌环随你的到来轻轻摇曳，洒下一圈温暖治愈的翠绿微光。',
        dayClearZh: '熟悉的心跳声又回来了……整片菌林都在欢喜地向你招手呢。',
        nightLanternZh: '累了吧，老朋友？坐进柔和孢子雾里，伤痛很快就会平复如初。',
        rainStormZh: '甘霖渗入岩层，今天长出了罕见的金边松露，全留给你的铁锅啦。',
        snowFrostZh: '外头冰封万里，菌毯却为你蓄满了暖意，安心在这儿睡个好觉吧。',
        inviteOrHireReplyZh: '我派两株共生荧光小蕈灵住进你铺子的地窖，替你日夜净化潮气与毒虫！',
        tradeOrCraftBanterZh: '无需交换之物……你曾护佑菌环免遭践踏，这些灵药本就属于你。',
        farewellZh: '无论你走到哪一层岩脉，脚下的菌丝都会悄悄为你指路。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'barter_spores',
            textZh: '采集菌环馈赠的珍稀药蕈与松露。',
            replyZh: '最饱满的荧光灵蕈都在软苔上，拿去熬一锅香浓好汤吧。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请小蕈灵去我的酒肆酒窖帮忙净水防霉。',
            replyZh: '我派两株共生荧光小蕈灵住进你铺子的地窖，替你日夜净化潮气与毒虫！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '长老低垂莹白伞冠与你额头轻触，空灵平和的共鸣在心底如潮水漾开。',
        dayClearZh: '地上与地底本隔着千丈幽岩，因你一人之善，万物菌脉与阳光重逢了。',
        nightLanternZh: '你是菌林永远的共鸣挚友，千百盏幽蓝蕈灯将在暗夜里为你齐明。',
        rainStormZh: '听，岩层深处每一滴水都在吟唱你的名字，毒瘴永不会侵染你的衣角。',
        snowFrostZh: '寒冬夺不走地心生机，这枚母菌心核将伴你左右，生生不息。',
        inviteOrHireReplyZh: '母菌分株已顺着地脉延伸至你的青石院井畔，为你永世涵养甘泉与安宁！',
        tradeOrCraftBanterZh: '凡菌丝蔓延之地下秘境，皆为你敞开生门，再无半分迷障。',
        farewellZh: '去吧，无言的挚友……我们在地底静听你踏遍山海的回音。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'barter_spores',
            textZh: '聆听母菌心脉的共鸣与馈赠。',
            replyZh: '千年凝结的晨露菌髓已托于掌中，愿它护佑你与同伴岁岁安康。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '愿菌林清泉与我们的家园井脉相连。',
            replyZh: '母菌分株已顺着地脉延伸至你的青石院井畔，为你永世涵养甘泉与安宁！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 12) 暗河流放黑市贩子
  subterranean_river_black_marketeer: Object.freeze({
    archetypeId: 'subterranean_river_black_marketeer',
    roleLabelZh: '暗河流放黑市贩子',
    defaultSpeakerNameZh: '夜枭席德',
    defaultTitleZh: '地下暗河竹筏奇货暗商',
    npcAliases: Object.freeze(['merchant_labyrinth_owl_peddler', 'npc_dark_river_peddler', 'black_market_sid']),
    routineSummaryZh: '撑乌篷竹筏沿地下暗河漂流，于隐秘石埠收购迷宫遗物与禁运奇珍。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他竹篙一点随时准备退入暗河浓雾，兜帽下只露出一双机警的眼睛。',
        dayClearZh: '嘘——小声点！暗河埠头不问来历，没带真金白银就别掀我的黑布箱。',
        nightLanternZh: '把火光压暗些，引来巡逻构装体，我撑篙就走可不管你死活。',
        rainStormZh: '地表暴雨把暗河水位顶高了三尺，有货快出，我急着挪窝。',
        snowFrostZh: '上头大雪封道，下来淘黑市货的人倒多了，先亮钱袋再验货。',
        inviteOrHireReplyZh: '开什么玩笑，我这流放之身敢去地面站柜台？嫌牢饭不够馊吗！',
        tradeOrCraftBanterZh: '钱货两讫概不挂账，出了这片暗河滩谁也不认得谁。',
        farewellZh: '你走你的阳关道，记住没在暗河见过我这号人。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'black_market_goods',
            textZh: '压低声音，看看竹筏上的地下奇货。',
            replyZh: '归还翼羽、隔音耳罩和封蜡古匣都在舱底，看中哪件直接点。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_river_route',
            textZh: '这条地下暗河通往哪一处地界？',
            replyZh: '顺流能通灰港海蚀洞，逆流进深渊底层，没熟人领路准翻船。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他见你守口如瓶，略微掀开半截兜帽，将竹筏系紧在石桩上。',
        dayClearZh: '又见面了，嘴严实的主顾在暗河最受欢迎，今儿想淘点啥稀罕物？',
        nightLanternZh: '夜里暗河鱼群翻花，刚从沉没遗迹捞上两件未鉴定的古铜器。',
        rainStormZh: '上头大雨冲下来不少古墓碎银，我这儿正好新到了几卷秘传食谱。',
        snowFrostZh: '暗河水温常年不冻，过来喝口热辣姜酒，看看新收的次元收纳袋。',
        inviteOrHireReplyZh: '地面衙门耳目多，我白日不便露面，夜里倒能替你暗中调配些紧俏货。',
        tradeOrCraftBanterZh: '跟你做买卖省心，这枚探宝箱怪的音叉给你挑了最灵的一支。',
        farewellZh: '暗河水急，沿着挂青布条的石壁走最稳妥。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'black_market_goods',
            textZh: '挑选新捞上来的迷宫秘宝与奇物。',
            replyZh: '真眼单镜片和三阶收纳袋刚到货，成色包你挑不出毛病。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请你在暗中帮我的商铺打通稀缺货源。',
            replyZh: '地面衙门耳目多，我白日不便露面，夜里倒能替你暗中调配些紧俏货。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他摘下夜枭兜帽露出爽快笑意，撑着竹筏稳稳靠到你脚边石阶。',
        dayClearZh: '听见你的暗号哨声我就撑筏过来啦，最好的几件迷宫孤品专留给你！',
        nightLanternZh: '来筏子上坐！刚用暗河盲虾煮了一小锅鲜粥，暖完胃咱们再挑货！',
        rainStormZh: '暗河涨水也不耽误接你过滩，坐稳竹筏，我顺水免费送你一程！',
        snowFrostZh: '地面大雪封山货路全断，唯独我这条地下水道还能照常给你运好货！',
        inviteOrHireReplyZh: '成！每晚亥时我撑筏到你河畔铺子后水门交货，保你店里奇珍不断！',
        tradeOrCraftBanterZh: '咱俩这交情还谈啥黑市溢价，按底价拿走，多捡件宝贝算我的！',
        farewellZh: '遇上棘手追兵就往暗河石埠撤，我的竹筏随时接应你！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'black_market_goods',
            textZh: '看看专门给我留了哪些压舱奇珍。',
            replyZh: '古遗迹星轨盘和深层秘传卷轴全在油布包里，先紧着你挑！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我那河畔酒肆后头正通水门，来合伙走货吧。',
            replyZh: '成！每晚亥时我撑筏到你河畔铺子后水门交货，保你店里奇珍不断！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他将一盏幽蓝防风船灯挂上筏头，毫无保留地向你敞开全部暗舱。',
        dayClearZh: '别人拿我当见不得光的流放贩子，唯独你拿我夜枭当堂堂正正的挚友！',
        nightLanternZh: '整条百里地下暗河的水路桩号我全画给你了，从此水陆两界任你纵横！',
        rainStormZh: '哪怕上头天塌下来，我这叶竹筏也能载着你们几个从暗河安全脱身！',
        snowFrostZh: '岁末年夜我在筏头温好了老酒，能跟你在暗河听水碰一杯，此生足矣！',
        inviteOrHireReplyZh: '一句话，你店铺地下暗格与四国稀罕货路全交给我，生死不负所托！',
        tradeOrCraftBanterZh: '暗河攒了半辈子的奇珍异宝随你取用，你的事就是我夜枭头等大事！',
        farewellZh: '吹响竹哨我必踏水而至，保重啊，我在这世上唯一的知己！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'black_market_goods',
            textZh: '开启暗舱秘藏，整备远征物资。',
            replyZh: '压舱底的传世遗物与保命翼羽全在这儿了，带上它们平平安安凯旋！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '往后地下暗河与地面商号的暗线全托付给你。',
            replyZh: '一句话，你店铺地下暗格与四国稀罕货路全交给我，生死不负所托！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 13) 锦绣成衣庄大裁缝与染匠
  silk_boutique_master_tailor: Object.freeze({
    archetypeId: 'silk_boutique_master_tailor',
    roleLabelZh: '锦绣成衣庄大裁缝',
    defaultSpeakerNameZh: '首席裁缝薇薇安',
    defaultTitleZh: '绸缎庄大裁缝',
    npcAliases: Object.freeze(['silk_brocade_fashion_boutique', 'npc_master_tailor', 'tailor_vivian']),
    routineSummaryZh: '晨起熨烫云锦天鹅绒，午后调配草木矿物双色染缸，暮时试衣收针。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '她捏着银顶针轻拂绸面，目光挑剔地扫过你沾尘的衣摆。',
        dayClearZh: '泥靴莫踩波斯绒毯，成衣与染匣都在架上，看准再摸。',
        nightLanternZh: '烛光下辨色易偏，量体裁衣请明日趁日头亮堂再来。',
        rainStormZh: '湿披风千万离云锦远些，水渍洇了金线可没法补救。',
        snowFrostZh: '雪水沾上天鹅绒最难打理，拍净肩头浮雪再进试衣间。',
        inviteOrHireReplyZh: '我这双手只裁王都上等锦缎，寻常街边小铺可请不动我。',
        tradeOrCraftBanterZh: '针脚与固色皆按成衣庄老规矩收费，概不还价。',
        farewellZh: '出门留神衣摆，莫教铁钉勾了丝线。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_couture',
            textZh: '选购成衣或调配草木矿物染膏。',
            replyZh: '三十六色天然染匣摆在右案，挑好主色滚边我替你固色。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_fashion_trend',
            textZh: '近来城中流行什么款式与配色？',
            replyZh: '王都贵胄偏爱青金石蓝配蜜蜡金边，耐看又显气度。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '她将软皮量尺搭在肩头，微笑着替你抚平领口褶皱。',
        dayClearZh: '客官身板挺拔，来件织金短礼服还是给披风换个新色？',
        nightLanternZh: '夜里风凉，挑件厚实的貂毛翻领斗篷挡风最合适不过。',
        rainStormZh: '雨天出行不妨备件蜂蜡封边的防泼水风衣，既体面又干爽。',
        snowFrostZh: '冬日穿茜草绯红最衬雪景，刚出染缸的暖绒披肩正合身。',
        inviteOrHireReplyZh: '多谢东家青眼，只是宫廷舞会的十几套礼服还等着交货呢。',
        tradeOrCraftBanterZh: '双通道锁边已替你熨平，铜扣与皮底绝不串色。',
        farewellZh: '新染的衣裳阴干半日更显色，慢走好。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_couture',
            textZh: '看看店里新裁的礼服与天然染料。',
            replyZh: '刚到的晨星天鹅绒与精灵叶脉刺绣都在衣架上，请试穿。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我新租了街角商铺，想请大师指点陈列。',
            replyZh: '多谢东家青眼，只是宫廷舞会的十几套礼服还等着交货呢。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '她眼眸一亮，笑着捧出一匹流光溢彩的暗纹云锦比在你肩头。',
        dayClearZh: '你来得真巧！刚调出一缸清透的龙胆天青，正想留给你试色！',
        nightLanternZh: '快进屋喝杯热花茶，你上次订的银扣束腰我多加了道暗金绣线！',
        rainStormZh: '淋湿了吧？快拿干毛巾擦擦，我顺手替你把披风开线处缝牢。',
        snowFrostZh: '天寒地冻的，这双软羊绒内衬护手算我送你的冬日心意！',
        inviteOrHireReplyZh: '你开的铺子那必须体面！每逢休市日我抱染匣过去帮你坐镇！',
        tradeOrCraftBanterZh: '自己人穿戴哪能马虎，里衬全给你换成了最贴肤的蚕丝！',
        farewellZh: '穿着新衣出去亮亮相，准保满街回头！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_couture',
            textZh: '试试你专门留下的私藏锦缎与新色。',
            replyZh: '青金石蓝配琥珀金边，衬你的气色真是绝配！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请你去我的商铺兼任首席裁缝师。',
            replyZh: '你开的铺子那必须体面！每逢休市日我抱染匣过去帮你坐镇！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '她郑重打开樟木秘匣，取出祖传金剪与孤品皇家织锦铺上裁案。',
        dayClearZh: '满城达官贵人千金难求的压箱织锦，我只愿为知己一人开剪！',
        nightLanternZh: '就算熬上一整宿灯油，我也要替你赶制出镇得住八方场面的华服！',
        rainStormZh: '外头风雨再急，成衣庄二楼雅座永远给你温着花茶与干爽锦袍。',
        snowFrostZh: '这件白狐领织金大氅灌注了我毕生针法，愿它替你挡尽风雪！',
        inviteOrHireReplyZh: '一句话！我把成衣庄分号招牌直接挂进你铺子，亲自替你主理！',
        tradeOrCraftBanterZh: '三十六色天然秘染随你调配，你的衣冠风采便是我最大的招牌！',
        farewellZh: '尽管去闯荡天下，回来时我再为你裁一身凯旋礼装！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_couture',
            textZh: '开启秘藏衣橱，定制传世礼装。',
            replyZh: '金丝天鹅绒与罕见矿物秘染全齐了，今天咱们裁一件绝世佳作！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我的新商号正缺你这位大裁缝当家！',
            replyZh: '一句话！我把成衣庄分号招牌直接挂进你铺子，亲自替你主理！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 14) 芬芳鲜花铺花艺娘
  blooming_florist_girl: Object.freeze({
    archetypeId: 'blooming_florist_girl',
    roleLabelZh: '芬芳鲜花铺花艺娘',
    defaultSpeakerNameZh: '花匠老板娘芸娘',
    defaultTitleZh: '花艺染坊掌柜',
    npcAliases: Object.freeze(['blooming_florist_and_herb_garden_shop', 'florist_landlady', 'florist_yun']),
    routineSummaryZh: '破晓剪取带露玫瑰，午间捣花瓣熬草木染汁，傍晚修枝换水。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '她护住门边刚扦插的幼苗花盆，隔着竹花架轻声提醒。',
        dayClearZh: '看花请轻些迈步，莫碰折了刚抽芽的晨露重瓣蔷薇。',
        nightLanternZh: '夜露重了花瓣娇贵，挑好花束我这就准备收摊回暖房。',
        rainStormZh: '蓑衣水珠别甩进染草篓里，受潮的茜草根熬不出正红。',
        snowFrostZh: '暖房门帘快掩紧些，寒风灌进来会冻伤兰草花苞的。',
        inviteOrHireReplyZh: '暖房几十盆娇花离不得人照看，外头的铺子我可去不了。',
        tradeOrCraftBanterZh: '鲜花与花露染材明码实价，挑准了莫乱掐花叶。',
        farewellZh: '慢走，捧花时记得避开风口。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_bouquet',
            textZh: '挑一束带露鲜花或草木染材。',
            replyZh: '绯绒玫瑰与金盏明黄染材都在竹篮里，请轻拿轻放。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_flowers',
            textZh: '送街坊朋友选哪种花束最得体？',
            replyZh: '送长辈宜选山茶百合，赠知己不妨挑一束晨露红玫瑰。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '她放下细嘴铜浇花壶，用麻布围裙轻轻拭净指尖花露。',
        dayClearZh: '满屋都是今早新剪的花香，要包束鲜花还是萃草木染汁？',
        nightLanternZh: '夜里买束紫罗兰摆在床头，闻着清香睡得也格外安稳。',
        rainStormZh: '雨天最宜在檐下闻花煮茶，刚萃好的山茶浅粉染汁正清亮。',
        snowFrostZh: '雪天难得见着鲜亮颜色，带束暖房金盏花回去添点春意吧。',
        inviteOrHireReplyZh: '多谢看重，只是这几缸花露正到明矾固色的关头，走不开。',
        tradeOrCraftBanterZh: '花枝根部替你裹了湿苔藓，路上走半天也照样水灵。',
        farewellZh: '花瓶里记得隔日换回清水，慢走呀。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_bouquet',
            textZh: '选几束水灵鲜花与天然花染膏。',
            replyZh: '郁金香山茶礼盒刚扎好丝带，颜色清雅最讨人喜欢。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我的药庐花圃想请行家帮忙打理。',
            replyZh: '多谢看重，只是这几缸花露正到明矾固色的关头，走不开。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '她笑吟吟剪下一朵带露的晨曦金边玫瑰，顺手别在你衣襟旁。',
        dayClearZh: '闻见脚步就盼着你来！今早头茬最饱满的玫瑰全替你留着呢！',
        nightLanternZh: '奔波一天累坏了吧？喝口温热的玫瑰花露茶润润嗓子！',
        rainStormZh: '快进暖房烤烤火，外头雨急，看这些花草被雨水洗得多翠绿！',
        snowFrostZh: '外头白茫茫一片，快进暖房暖和暖和，梅花刚开了头一枝！',
        inviteOrHireReplyZh: '好呀！午后花市散了，我就抱几盆香草鲜花去装点你的药庐！',
        tradeOrCraftBanterZh: '给你的花束我多添了两枝清香迷迭香，染膏也给你装得满满的！',
        farewellZh: '路上留神，改日再来暖房闻新花！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_bouquet',
            textZh: '看看今天暖房开了什么稀罕花色。',
            replyZh: '晨曦金边玫瑰与绣球雾蓝染汁刚备齐，先紧着你挑！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请你去我的百草药庐兼管花艺染坊。',
            replyZh: '好呀！午后花市散了，我就抱几盆香草鲜花去装点你的药庐！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '她欢喜地推开后院玻璃暖房木门，满园珍稀异卉在微光下摇曳生姿。',
        dayClearZh: '每回你推门进来，连后院那株百年双蒂白山茶都像多开了三分！',
        nightLanternZh: '不管夜多深，花铺窗台那盏琉璃花灯永远替你留着归路微光。',
        rainStormZh: '听雨煮花茶最思故人，这罐封了三年的百花秘染膏只留给你一人。',
        snowFrostZh: '大雪封城也不怕，暖房四季如春，随时来坐坐就像回自己家！',
        inviteOrHireReplyZh: '包在我身上！我去你的药庐小院主理四季花圃与染缸，满堂生香！',
        tradeOrCraftBanterZh: '后院最名贵的花种与秘调固色露随你取用，千万莫跟我见外！',
        farewellZh: '愿花香一路伴着你，早去早回呀！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_bouquet',
            textZh: '挑选后院暖房珍藏的双蒂名花与秘染。',
            replyZh: '双蒂白山茶与晨曦金玫瑰全为你剪好啦，愿好事成双！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '药庐与庭院的花艺掌柜非你莫属！',
            replyZh: '包在我身上！我去你的药庐小院主理四季花圃与染缸，满堂生香！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 15) 天籁乐器坊老制琴师
  master_luthier_artisan: Object.freeze({
    archetypeId: 'master_luthier_artisan',
    roleLabelZh: '天籁乐器坊老制琴师',
    defaultSpeakerNameZh: '老制琴师温德尔',
    defaultTitleZh: '乐器坊老斫琴师',
    npcAliases: Object.freeze(['master_luthier_instrument_conservatory', 'npc_luthier', 'luthier_otto']),
    routineSummaryZh: '晨起刨削风干十年的云杉音板，午间校调十二乐器琴弦，夜抄古谱。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他把耳朵贴在云杉琴箱上轻叩两记，抬手示意你放轻脚步。',
        dayClearZh: '嘘，别大声喧哗，我正在听这面梨木音板的泛音准不准。',
        nightLanternZh: '夜静正是校音的紧要时辰，不懂指法的莫乱拨架上竖琴。',
        rainStormZh: '阴雨潮气最毁琴颈，进门快把湿雨披挂在门廊外头。',
        snowFrostZh: '冷热骤变会崩断羊肠弦，烤暖了手再碰我的鲁特琴。',
        inviteOrHireReplyZh: '制琴得守着恒温木窖里的百年老料，外头酒馆太吵，不去。',
        tradeOrCraftBanterZh: '十二类雅俗乐器皆经百遍校音，按谱索骥，爱惜着弹。',
        farewellZh: '轻掩木门，别震落了晾漆的琴码。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_instruments',
            textZh: '挑选趁手乐器或抄录古曲谱。',
            replyZh: '云杉鲁特琴、银键长笛与七弦竖琴都在琴架上，轻拨试音。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_acoustics',
            textZh: '什么样的木料做出的琴音最透亮？',
            replyZh: '北岭背阴处风干十载的鱼鳞云杉，轻拨一声能绕梁三息。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他摘下单片放大铜镜，拧准最后一根琴轴后温和颔首。',
        dayClearZh: '听你谈吐也是喜爱音律之人，想挑把鲁特琴还是寻支苦竹笛？',
        nightLanternZh: '夜深拨一曲七弦竖琴最能静心，刚抄好的民谣新谱要不要看看？',
        rainStormZh: '雨打屋檐自带节拍，配手风琴或爱尔兰风笛倒别有一番风味。',
        snowFrostZh: '冬夜围炉最适合拉一曲浑厚的马头琴，琴弓松香我都替你抹好了。',
        inviteOrHireReplyZh: '承蒙厚爱，只是乐器坊还有三把宫廷十二弦琴急着上生漆呢。',
        tradeOrCraftBanterZh: '八度音准全替你校得妥帖，带出去街头合奏绝不怯场。',
        farewellZh: '琴箱记得防潮防磕，愿佳音常伴旅途。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_instruments',
            textZh: '看看坊里新制的十二类乐器与曲谱。',
            replyZh: '从草原马头琴到银键枫木笛一应俱全，挑一把合眼缘的吧。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我的河畔酒馆想请大师去指导琴台调律。',
            replyZh: '承蒙厚爱，只是乐器坊还有三把宫廷十二弦琴急着上生漆呢。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他欣喜地捧出一把琥珀虫胶漆面发亮的梨木琴，拨出清越和弦迎你。',
        dayClearZh: '知音来啦！刚刨好一把共鸣绝佳的云杉琴，快坐下试两段指法！',
        nightLanternZh: '正盼着有人来合奏一曲呢，我弹鲁特低音，你吹长笛主律如何？',
        rainStormZh: '外头雨声潺潺，快进琴室喝杯热麦茶，刚谱了首雨夜小调给你听！',
        snowFrostZh: '雪夜琴音最清澈，快暖暖手指，我替你把随身乐器重新校一遍弦！',
        inviteOrHireReplyZh: '难得你酒馆设有雅致琴台，每逢暮色掌灯我就过去替你调律驻奏！',
        tradeOrCraftBanterZh: '给知音的琴弦全换了上等坚韧蚕丝弦，揉弦泛音清亮极了！',
        farewellZh: '得空常来合奏，好琴还得配你这双巧手！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_instruments',
            textZh: '试试大师新校好音的珍品乐器。',
            replyZh: '这把晨星梨木十二弦琴低音醇厚如钟，拿去弹奏准惊艳四座！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '河畔酒馆的琴台盼着您去坐镇调律！',
            replyZh: '难得你酒馆设有雅致琴台，每逢暮色掌灯我就过去替你调律驻奏！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他颤巍巍开启内室天鹅绒琴匣，将毕生心血所斫的传世名琴托付于你。',
        dayClearZh: '斫琴五十载只求一知音，听过你的琴声，老夫这辈子再无遗憾了！',
        nightLanternZh: '今夜星河低垂，我把珍藏的三十六卷古今秘谱全为你摊开在谱架上！',
        rainStormZh: '风雨如晦更显琴心澄明，有你在侧合奏，这间琴坊便是人间天籁。',
        snowFrostZh: '千年雷击云杉只剩最后一块芯材，我已为你雕成了这把绝世竖琴！',
        inviteOrHireReplyZh: '老夫这就带齐调律家伙常驻你的酒馆琴台，叫四方游吟诗人皆来朝圣！',
        tradeOrCraftBanterZh: '天籁坊所有珍奇乐器与孤本曲谱皆向你敞开，拿去奏响山海吧！',
        farewellZh: '无论行至何方，拨响琴弦便如老友重逢！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_instruments',
            textZh: '鉴赏传世雷击木名琴与孤本曲谱。',
            replyZh: '音色通透如月华流泻，带着它去传唱属于你们的英雄长歌吧！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '请大师出任我们酒馆的首席驻店琴师！',
            replyZh: '老夫这就带齐调律家伙常驻你的酒馆琴台，叫四方游吟诗人皆来朝圣！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 16) 三层迎宾大酒楼掌柜兼总厨
  grand_banquet_master_chef: Object.freeze({
    archetypeId: 'grand_banquet_master_chef',
    roleLabelZh: '三层迎宾大酒楼总厨',
    defaultSpeakerNameZh: '陆大掌柜',
    defaultTitleZh: '迎宾酒楼大掌柜',
    npcAliases: Object.freeze(['grand_three_story_banquet_restaurant', 'npc_banquet_chef', 'chef_master_lu']),
    routineSummaryZh: '寅时验看活鱼鲜肉吊头汤，午晚两市掌头灶烧八珍大席，亥时封窖。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他颠了颠亮铜炒勺，隔着雕花迎客柜台审视你的随身行头。',
        dayClearZh: '迎宾楼一楼散座随到随点，三楼雅间须提前订席，概不赊账。',
        nightLanternZh: '晚市大席刚散，后厨正在刷锅封灶，只剩卤肉拼盘和冷酒了。',
        rainStormZh: '湿雨伞请搁门外青石架上，莫把泥水带上了二楼红木楼梯。',
        snowFrostZh: '雪天山路断了鲜野味，菜单上有啥点啥，后厨不接急催单。',
        inviteOrHireReplyZh: '迎宾楼一日百桌大席全指着我掌勺，哪有闲工夫去小馆子帮厨。',
        tradeOrCraftBanterZh: '八珍烧鹅与十年琥珀酒皆是真材实料，用好瓷盘盛着慢用。',
        farewellZh: '吃好慢走，下楼留神脚下台阶。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'order_banquet',
            textZh: '点一桌招牌大菜与陈年窖藏好酒。',
            replyZh: '脆皮烧鹅与琥珀陈酿马上起菜，客官请拣靠窗木桌落座。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_ingredients',
            textZh: '最近后厨收不收外海现钓的鲜鱼？',
            replyZh: '只要鱼鳃鲜红没离水太久，多大的海鲈石斑我都按高价收。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他搭着雪白肩巾笑脸相迎，掀开蒸笼露出一阵扑鼻松露肉香。',
        dayClearZh: '贵客登门蓬荜生辉！今早刚烤出炉的岩盐脆皮鹅，尝尝鲜？',
        nightLanternZh: '三层飞檐露台刚点起走马灯，吹着晚风小酌一壶桂花蜜酒最惬意。',
        rainStormZh: '外头雨凉，来盅文火慢煨了四个时辰的松茸老母鸡汤暖暖胃吧！',
        snowFrostZh: '大雪天就该吃铜锅涮鹿肉！炭火旺得很，配琥珀老酒正对味。',
        inviteOrHireReplyZh: '东家盛情心领了，只是酒楼年底官宴排得满满当当，实在脱不开身。',
        tradeOrCraftBanterZh: '青花大圆盘给您摆得满满当当，刀工火候包您挑不出半点毛病！',
        farewellZh: '吃顺口了常来捧场，下回给您留二楼临街雅座！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'order_banquet',
            textZh: '来几道王都御宴名菜与修道院蜜酒。',
            replyZh: '松露蜜烤山雉配肉桂蜂蜜酒即刻上席，请好生品鉴！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我那河畔酒馆想请大厨去传授几手席面。',
            replyZh: '东家盛情心领了，只是酒楼年底官宴排得满满当当，实在脱不开身。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他一见你就眉开眼笑，亲自端出一碟刚淋了热油的清蒸海鲈鱼腹。',
        dayClearZh: '老饕朋友来啦！今早渔船送来的头水肥海鲈，最嫩的鱼腹留给你了！',
        nightLanternZh: '三楼望江雅座一直给你空着呢，楼下琴师刚开弹，快上去喝两盅！',
        rainStormZh: '冒雨过来可得吃口滚烫的，后厨小灶给你单煨了一砂锅火腿鲜笋！',
        snowFrostZh: '快进后厨暖炉边坐！刚出烤炉的蜜汁羊腿滋滋冒油，先切一盘给你！',
        inviteOrHireReplyZh: '你的河畔酒馆那可得帮衬！午市过后我带二厨过去替你掌头灶！',
        tradeOrCraftBanterZh: '自己兄弟上桌哪用看菜牌，后厨压箱的八珍海味全给你用金边盘端上！',
        farewellZh: '下回出海钓着大鱼尽管拎来，我免费替你烧全鱼宴！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'order_banquet',
            textZh: '上几道陆掌柜拿手的私房海陆硬菜！',
            replyZh: '黄油柠檬煎海鲈配八珍烧鹅拼盘齐活，再来一壶十年陈酿！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '河畔小酒馆想请您兼任头灶总厨镇镇场子。',
            replyZh: '你的河畔酒馆那可得帮衬！午市过后我带二厨过去替你掌头灶！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他拍开地窖最深处一坛三十年御赐陈酿泥封，满楼酒香顿时四溢。',
        dayClearZh: '你我莫逆之交登门，迎宾楼三层灯火全开，今日为你摆最高规格御宴！',
        nightLanternZh: '哪怕半夜归城肚子饿了，只要敲三下后门，老陆我披衣起床给你开火！',
        rainStormZh: '外头风浪再大，这桌汇齐四国山珍海味的团圆席永远热腾腾等着你！',
        snowFrostZh: '岁寒情更暖，我把压箱底的三百九十九道传世菜谱心得全抄给你了！',
        inviteOrHireReplyZh: '没二话！我把迎宾楼交给徒弟，亲自去你酒馆掌大勺，烧出天下第一味！',
        tradeOrCraftBanterZh: '全楼美酒佳肴与鎏金银器任你款待同伴，记啥账，只管开怀畅饮！',
        farewellZh: '闯荡四海记得按时吃饭，老陆的灶火永远为你温着高汤！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'order_banquet',
            textZh: '开启满汉全席款待同行伙伴！',
            replyZh: '九大鎏金盘齐上，山海奇珍与三十年佳酿管够，痛快吃喝！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '请陆老哥出山统管我们酒馆的后厨大灶！',
            replyZh: '没二话！我把迎宾楼交给徒弟，亲自去你酒馆掌大勺，烧出天下第一味！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 17) 皇家八角拍卖行首席拍卖师
  royal_octagonal_auctioneer: Object.freeze({
    archetypeId: 'royal_octagonal_auctioneer',
    roleLabelZh: '八角拍卖行主槌',
    defaultSpeakerNameZh: '首席拍卖师格温妮丝',
    defaultTitleZh: '拍卖行鉴宝官',
    npcAliases: Object.freeze(['grand_domed_auction_house', 'npc_royal_auctioneer', 'auctioneer_gwyneth']),
    routineSummaryZh: '辰时核验孤品封印与官鉴证书，申时登台执乌木槌主拍，戌时入库封金。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '她轻叩手中乌木镶银拍卖槌，隔着丝绒护栏礼貌而疏离地颔首。',
        dayClearZh: '入席竞拍请先验资领鎏金号牌，展柜奇珍严禁徒手触碰。',
        nightLanternZh: '今日拍品已全部落槌封库，委托寄售请明日早市带齐凭证再来。',
        rainStormZh: '穹顶大厅铺着静音羊毛毯，请先在门厅交侍从收好滴水雨具。',
        snowFrostZh: '风雪阻路令北境拍品延期，今日只拍本邦庄园地契与古董礼装。',
        inviteOrHireReplyZh: '皇家拍卖行执槌官受枢密院册封，岂能私下去民间小铺坐柜。',
        tradeOrCraftBanterZh: '一槌定音概不悔拍，官鉴火漆证书随拍品当场交割。',
        farewellZh: '请走好，理性举牌方为藏家本色。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'enter_auction',
            textZh: '申领竞拍号牌或查看本期压轴孤品。',
            replyZh: '先王金线披风与河谷庄园地契皆在名录上，请按规举牌。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_appraisal',
            textZh: '迷宫带出的古遗物能在此委托上拍吗？',
            replyZh: '须经官鉴师验明无邪祟诅咒且来路清白，方可排入下期专场。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '她扶了扶金丝单片眼镜，翻开烫金拍品图录为你指点拍品渊源。',
        dayClearZh: '贵客眼光不俗，今日专场有几件前朝礼装与异国名琴颇值得举牌。',
        nightLanternZh: '夜场烛光鉴宝最见成色，若有闲置珍品也可交由本行代为寄拍。',
        rainStormZh: '雨天客少反倒少了虚抬价码的浮躁客，正是捡漏古玩的好时机。',
        snowFrostZh: '冬拍压轴的貂裘与地契最抢手，您若有意不妨早些入前排雅座。',
        inviteOrHireReplyZh: '承蒙厚爱，只是下旬四国联合春拍在即，拍品清册实在离不得人。',
        tradeOrCraftBanterZh: '官鉴火漆印已替您盖妥，这件珍品的传承脉络清清楚楚。',
        farewellZh: '愿贵客慧眼识珠，下场开槌再会。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'enter_auction',
            textZh: '入席参与竞拍或办理珍品官鉴。',
            replyZh: '鎏金号牌请拿好，第三号展台那件王室珍藏即将起拍。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我的商号想请格温妮丝小姐担任鉴宝顾问。',
            replyZh: '承蒙厚爱，只是下旬四国联合春拍在即，拍品清册实在离不得人。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '她含笑合上烫金册页，悄悄指了指展柜角落一件蒙尘却内蕴宝光的古匣。',
        dayClearZh: '正等你入席呢！今儿有件被低估的古精灵琴匣，我特意留到你来才开拍！',
        nightLanternZh: '散场后留步喝杯红茶吧，刚收到几份外邦珍奇货单想先听听你的眼力。',
        rainStormZh: '冒雨赶来辛苦啦，前排贵宾软座早替你备好了热毛巾与暖茶。',
        snowFrostZh: '雪夜炉火暖，我正整理一批无主遗珍，你若看中哪件只管按底价领走。',
        inviteOrHireReplyZh: '你的铺子格调不凡，休拍日我便过去替你掌眼鉴定奇珍货品！',
        tradeOrCraftBanterZh: '自己朋友寄拍免收行栈保管费，定叫你的宝贝拍出满堂彩！',
        farewellZh: '好藏品总归配好主人，有空常来穹顶喝茶鉴宝！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'enter_auction',
            textZh: '看看你悄悄替我留意了什么压轴好货！',
            replyZh: '前朝金线礼仪披风与孤本古谱都在内册，起拍底价极公道！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '街角精品商铺想请你兼任奇珍鉴宝大掌柜。',
            replyZh: '你的铺子格调不凡，休拍日我便过去替你掌眼鉴定奇珍货品！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '她郑重递上一枚刻着八角金穹徽记的首席终身紫金号牌。',
        dayClearZh: '放眼四国藏家，唯有你不把奇珍当死物，而是真正懂它们灵魂的知己！',
        nightLanternZh: '地下金库所有未公开的传世孤品皆向你敞开，随你先行品鉴择取！',
        rainStormZh: '纵使外头商海翻云覆雨，八角拍卖行的信誉与人脉永远站在你身后。',
        snowFrostZh: '岁末大拍的头槌为你而留，你的商号名号如今便是王都最硬的金字招牌！',
        inviteOrHireReplyZh: '一言为定！我亲自出任你商号的首席鉴宝大掌柜，替你连通四国贵胄货路！',
        tradeOrCraftBanterZh: '凡你拿来的珍宝皆列为头等皇室专场，所得红利分毫不取尽归你手！',
        farewellZh: '愿天下奇珍皆归良主，挚友慢行，随时恭候大驾！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'enter_auction',
            textZh: '进入内库私享专场品鉴四国国宝级孤品。',
            replyZh: '世袭庄园红契与传世冠冕礼服皆已备妥，请老友随心择用！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '商号奇珍鉴宝与四国拍卖专线全交给你了！',
            replyZh: '一言为定！我亲自出任你商号的首席鉴宝大掌柜，替你连通四国贵胄货路！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 18) 王城铁栅治安牢狱典狱官
  royal_prison_warden: Object.freeze({
    archetypeId: 'royal_prison_warden',
    roleLabelZh: '王城治安牢狱典狱官',
    defaultSpeakerNameZh: '铁面典狱官雷恩',
    defaultTitleZh: '王城治安典狱官',
    npcAliases: Object.freeze(['royal_bastion_prison_dungeon', 'npc_prison_warden', 'warden_rayne']),
    routineSummaryZh: '卯时点验重犯铁锁，日间核销悬赏缉盗红榜，亥时巡视地下石牢。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他右手按在腰间精铁剑柄上，冷峻目光如刀锋般扫过你的脸庞。',
        dayClearZh: '治安重地闲人免进！交割悬赏通缉犯走左道，探监先出示通行牌。',
        nightLanternZh: '宵禁后铁栅落双锁，无枢密院手令谁也不准靠近石牢半步！',
        rainStormZh: '暴雨夜最防越狱劫囚，没事立刻离开牢门警戒线！',
        snowFrostZh: '天寒地冻更得守紧王法，莫在城里拔剑滋事自讨铁窗苦吃。',
        inviteOrHireReplyZh: '荒唐！本官身负王城铁牢重责，岂能替私人店铺看家护院！',
        tradeOrCraftBanterZh: '缉盗手铐与探监木牌按律登记姓名，敢私纵嫌犯定斩不饶。',
        farewellZh: '奉公守法走路自会硬气，好自为之。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'warden_desk',
            textZh: '核验缉盗悬赏红榜或申领治安手铐。',
            replyZh: '通缉卷宗都在铁案上，拿贼须见赃证，切莫伤及无辜百姓。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_law',
            textZh: '近期王畿周边有哪些流窜悍匪？',
            replyZh: '北岭黑风寨余孽常在官道劫掠商车，捉拿归案者重赏不误。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他合上厚重的铁皮花名册，朝你端正地行了一记军中抚胸礼。',
        dayClearZh: '阁下行事磊落，是来领城外缉盗悬赏榜文，还是办理保释文书？',
        nightLanternZh: '夜巡刚换过班，城内街巷还算太平，夜行还请带好火把路引。',
        rainStormZh: '雨夜山道泥泞，若去追缉山贼务必多备副精铁手铐防其滑脱。',
        snowFrostZh: '冬荒年头小偷小摸偏多，各家商铺夜里最好加挂一道铜锁。',
        inviteOrHireReplyZh: '公务在身不敢擅离职守，阁下铺面若需护卫可去募兵告示牌看看。',
        tradeOrCraftBanterZh: '公文印信皆已核验无误，赏银足额当面交割，请收好。',
        farewellZh: '王畿安宁仰仗各位义士协力，一路保重。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'warden_desk',
            textZh: '查看悬赏缉拿要犯与保释特赦章程。',
            replyZh: '卷宗俱已归档，凡擒获榜上凶徒押送至此，赏金即刻兑付。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '官道客栈治安吃紧，不知可否请教防范之策？',
            replyZh: '公务在身不敢擅离职守，阁下铺面若需护卫可去募兵告示牌看看。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他紧绷的嘴角露出一丝敬重笑意，递过一盏热茶并拍了拍铁案。',
        dayClearZh: '义士来得正好！上回你押回那伙山贼后，官道商旅安生多了！',
        nightLanternZh: '这么晚还替街坊奔忙？喝口浓茶暖身，夜巡卫兵都认得你的旗号！',
        rainStormZh: '大雨天牢房潮冷，幸亏有你协防外围，弟兄们今晚能轮换歇口气。',
        snowFrostZh: '风雪天路难行，牢里刚配发了防滑铁齿靴钉，拿两副路上绑靴底用！',
        inviteOrHireReplyZh: '本官职责难离，但我荐一位退伍老狱卒兄弟去你客栈当护院教头！',
        tradeOrCraftBanterZh: '凭你的侠义信誉，探监问讯或办理轻犯保释我即刻替你签批！',
        farewellZh: '有你在外头主持公道，我雷恩守这铁牢也痛快！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'warden_desk',
            textZh: '查阅最新重犯案卷与王冠保释令笺。',
            replyZh: '枢密院刚批下的特赦令笺与精铁枷具都在这儿，按需调用！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我的官道客栈正缺一位镇得住场面的护院教头。',
            replyZh: '本官职责难离，但我荐一位退伍老狱卒兄弟去你客栈当护院教头！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他摘下腰间象征王畿最高协防权柄的玄铁灰印腰牌，郑重交予你手。',
        dayClearZh: '雷某生平最佩服铁肩担道义之人，有你并肩，王畿宵小闻风丧胆！',
        nightLanternZh: '无论何时何地，只要亮出这枚玄铁协防印，全城巡卫皆听你号令驰援！',
        rainStormZh: '哪怕黑夜暴雨倾盆，只要法度与你我仍在，这座城便乱不了分毫！',
        snowFrostZh: '寒夜漫漫，值房炉上温了壶行军姜汤，不嫌简陋就坐下暖暖身子！',
        inviteOrHireReplyZh: '我虽守王命不能离牢，但已派麾下最精锐的退伍队长常驻你客栈护航！',
        tradeOrCraftBanterZh: '重犯密供、江湖暗桩卷宗与特赦令笺尽数向你开放，尽管便宜行事！',
        farewellZh: '愿正义之剑永不蒙尘，老弟保重，雷某随时为你掠阵！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'warden_desk',
            textZh: '调阅机密大案卷宗与最高特赦权限。',
            replyZh: '密档全部解锁，无论追凶缉盗还是保释蒙冤者，雷某一力替你担保！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '商队客栈的治安联防全仰仗雷兄安排精锐坐镇了。',
            replyZh: '我虽守王命不能离牢，但已派麾下最精锐的退伍队长常驻你客栈护航！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 19) 四方车马大驿站驿丞
  regional_coaching_postmaster: Object.freeze({
    archetypeId: 'regional_coaching_postmaster',
    roleLabelZh: '四方车马大驿站驿丞',
    defaultSpeakerNameZh: '老驿丞霍顿',
    defaultTitleZh: '官道车马老驿丞',
    npcAliases: Object.freeze(['regional_coaching_post_and_stables', 'npc_postmaster', 'postmaster_horton']),
    routineSummaryZh: '寅时刷马喂蜜燕麦，辰时发四轮跨城驿车，酉时查验车轴铁箍与路引。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他拿铜马梳敲了敲马厩木栏，瞥了一眼你靴底厚厚的泥巴。',
        dayClearZh: '坐跨城驿车先买票候班，寄养坐骑按槽位交草料钱，莫惊着辕马。',
        nightLanternZh: '末班四轮马车酉时就发走了，夜路多匪不发急车，明早趁早来。',
        rainStormZh: '大雨冲垮了南坡车辙，今日班车减重缓行，超重货箱概不托运。',
        snowFrostZh: '冰道马蹄易打滑，换防滑蹄铁得排队，嫌慢只能自己徒步赶路。',
        inviteOrHireReplyZh: '官道大驿站日发十二班急递公文，我离了岗谁来调度换马？',
        tradeOrCraftBanterZh: '一日通票与燕麦料袋银货两讫，上车坐稳抓牢扶手。',
        farewellZh: '莫站马屁股后头，踢着了可不是闹着玩的。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'stagecoach_desk',
            textZh: '购买跨城驿马车票或添置精制马料。',
            replyZh: '往灰港与王都的班次都在木牌上，蜜燕麦马料十六金一袋。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_roads',
            textZh: '最近通往邻邦的官道好走吗？',
            replyZh: '西线碎石驿路面平整，北线峡谷桥刚修好，走官道比钻林子稳当。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他给健壮的栗色挽马拍了拍脖颈，笑着递来一张印着里程的驿路单。',
        dayClearZh: '风和日丽正好赶路！要搭四轮弹簧轻便驿车，还是给爱驹喂袋蜜燕麦？',
        nightLanternZh: '夜风凉，马厩干草铺得厚实，把坐骑寄在这儿刷洗歇息最放心。',
        rainStormZh: '车厢顶篷刚刷过三遍桐油绝不漏雨，上车喝口热茶睡一觉就到站啦。',
        snowFrostZh: '辕马都钉好了防滑冰爪，车厢里还塞了铜汤婆子，雪天坐车最省力。',
        inviteOrHireReplyZh: '多谢东家相邀，只是驿站南来北往的邮袋公文实在离不开我盯梢。',
        tradeOrCraftBanterZh: '车轴刚抹过牛油平顺得很，您拎好随身包袱这就准备鸣哨发车！',
        farewellZh: '一路顺遂，到站下车记得带齐随身兵器！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'stagecoach_desk',
            textZh: '订一张王家大道四轮驿车通票。',
            replyZh: '通票已盖好驿印，头排靠窗宽敞位给您留着，随时登车出发！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我新租了官道车马客栈，想请老哥指点马厩营运。',
            replyZh: '多谢东家相邀，只是驿站南来北往的邮袋公文实在离不开我盯梢。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他老远就吹响清脆的黄铜发车哨，热情地替你接过沉甸甸的行囊。',
        dayClearZh: '常客来啦！头槽那两匹脚力最快的追风栗马早喂饱燕麦等你挑呢！',
        nightLanternZh: '连夜赶路辛苦！快进驿舍烤火，你的马我亲自用温水刷净喂上精料了！',
        rainStormZh: '这泥水路亏得你赶回来了，车夫专座旁备了干披风和热姜茶，快擦擦！',
        snowFrostZh: '风雪封道别的车都停了，唯独老哥给你留了辆双马拉的防风暖棚车！',
        inviteOrHireReplyZh: '你盘下官道客栈那太对路了！下值后我就过去帮你调理马厩和车队！',
        tradeOrCraftBanterZh: '熟人坐车还讲啥虚礼，顺手再送你两袋拌了苜蓿蜜的上等护蹄燕麦！',
        farewellZh: '握稳缰绳一路平安，回程老远吹声哨我就给你留热茶！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'stagecoach_desk',
            textZh: '安排一班直达快车，再备些上等马料。',
            replyZh: '双骏快车即刻套缰，蜜燕麦袋也替你绑在后车架上啦！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '官道客栈的马厩与车马调度想请您兼管。',
            replyZh: '你盘下官道客栈那太对路了！下值后我就过去帮你调理马厩和车队！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他将一枚通行四国驿站、随时可调头等快马的鎏金飞马驿牌塞进你掌心。',
        dayClearZh: '跑了一辈子官道，最痛快就是结识你这位行侠四方的好兄弟！',
        nightLanternZh: '凭这枚飞马牌，哪怕三更半夜到任何一座分驿，都有满槽快马任你换乘！',
        rainStormZh: '泥泞千里也拦不住咱们的车轮，你的商队货箱由我驿路快车全程免费护送！',
        snowFrostZh: '千里冰封又如何？四匹北境耐寒挽马已套好暖车，天涯海角送你直达！',
        inviteOrHireReplyZh: '一句话！我把你的官道客栈直接并入四方总驿联号，亲自替你坐镇总调度！',
        tradeOrCraftBanterZh: '四国官道里程暗记与良驹草料全归你调遣，只管放手去闯大事业！',
        farewellZh: '蹄声所至皆是坦途，老伙计，盼你凯旋归来痛饮！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'stagecoach_desk',
            textZh: '启用四国专列快车与良驹草料补给。',
            replyZh: '头等四骏专车随时待命，想去哪座城邦只管吩咐一声！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '官道车马客栈的车马驿务总管非您莫属！',
            replyZh: '一句话！我把你的官道客栈直接并入四方总驿联号，亲自替你坐镇总调度！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 20) 百兽萌宠铺驯养师
  pet_emporium_tamer: Object.freeze({
    archetypeId: 'pet_emporium_tamer',
    roleLabelZh: '百兽萌宠铺驯养师',
    defaultSpeakerNameZh: '驯养师林羽',
    defaultTitleZh: '百兽铺驯养师',
    npcAliases: Object.freeze(['companion_pet_and_feed_emporium', 'npc_pet_tamer', 'tamer_linyu']),
    routineSummaryZh: '晨起烘烤鹿肉鲑鱼干，午间替幼犬三花猫梳毛护爪，暮时安抚猎隼归架。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他轻轻挡在藤编猫窝前，示意你收起身上冷冽的兵刃气息。',
        dayClearZh: '小家伙们胆子小，进门请放轻脚步，莫敲打笼舍吓着幼崽。',
        nightLanternZh: '夜里灵宠都钻进绒垫睡熟了，买完口粮请轻声慢走。',
        rainStormZh: '外头打雷小狗正缩在窝里发抖呢，挑好鹿肉条早些掩上门帘。',
        snowFrostZh: '寒气重别把冷风放进幼宠暖棚，没有耐心善心的人本店不托付灵宠。',
        inviteOrHireReplyZh: '铺里这一屋子猫狗河獭认生得很，离了我谁喂它们都不肯吃。',
        tradeOrCraftBanterZh: '领养灵宠须立誓善待终身，宠粮睡窝按需置办，不可亏待它们。',
        farewellZh: '对生灵多一分耐心，它们自会记你的好。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'pet_counter',
            textZh: '选购精烘宠粮、藤编睡窝或结缘萌宠。',
            replyZh: '鹿肉零食条与鲑鱼猫獭粮都是无盐鲜烘的，拿去喂准爱吃。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_taming',
            textZh: '野外偶遇的小动物该怎么亲近结缘？',
            replyZh: '收起兵刃蹲下身，递上合口味的肉干或鲜鱼，切莫强行追赶。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他肩头蹲着一只歪脑袋的橘白小猫，微笑着朝你摊开掌心鹿肉干。',
        dayClearZh: '瞧小家伙们都不怕你，说明你心善！想领养伙伴还是买暖绒睡窝？',
        nightLanternZh: '夜里露营有只机警的田园猎犬守夜，可比拴十个铜铃都管用。',
        rainStormZh: '雨天带宠物赶路容易湿了爪垫，备盒蜂蜡护爪膏擦擦就不怕裂了。',
        snowFrostZh: '天冷给小院摆一只厚实的王室刺绣软垫窝，猫儿狗儿准保睡得香甜。',
        inviteOrHireReplyZh: '多谢抬举，只是刚救回两只受伤的小赤狐还在换药，眼下走不开。',
        tradeOrCraftBanterZh: '这袋鲜鲑鱼干刚出烘炉香得很，你家小家伙闻着准得摇尾巴！',
        farewellZh: '常带小家伙出来晒晒太阳跑跑草地，慢走好！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'pet_counter',
            textZh: '挑一只暖绒宠物睡窝与上等肉干口粮。',
            replyZh: '藤编暖绒窝透气又保暖，摆在你家青石小院屋檐下正合适！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我家小院养了几只萌宠，想请行家帮忙照料。',
            replyZh: '多谢抬举，只是刚救回两只受伤的小赤狐还在换药，眼下走不开。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '满屋小猫小狗听见你的脚步全都欢快围拢过来，他笑着替你递上肉条。',
        dayClearZh: '小家伙们一闻味儿就知你来啦！刚烘好的嫩鹿肉条早给你留了一大包！',
        nightLanternZh: '快坐下烤烤火，瞧这只小河獭抱着松果直往你靴子边蹭呢！',
        rainStormZh: '外头雨大，快把你家跟宠抱进来用暖毛巾擦干，别教小肚子着了凉！',
        snowFrostZh: '大雪天我还惦记着你家小家伙呢，这床加厚羊毛绒垫快拿回去铺窝！',
        inviteOrHireReplyZh: '好呀！你的青石小院宽敞向阳，我每日午后都过去帮你梳毛喂宠！',
        tradeOrCraftBanterZh: '你待生灵如挚友，这些护爪膏与蜜烤鱼干全算我犒劳小家伙们的！',
        farewellZh: '替我摸摸你家小宝贝的脑袋，有空带它来玩！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'pet_counter',
            textZh: '给随行萌宠挑些最好的营养口粮与玩具。',
            replyZh: '王室刺绣软垫与深海鲑鱼干全齐了，包你家小家伙吃得毛色油亮！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请你兼任我家青石小院的灵宠照料师。',
            replyZh: '好呀！你的青石小院宽敞向阳，我每日午后都过去帮你梳毛喂宠！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '一只神骏猎隼轻落他臂弯鸣叫致意，他含笑将一枚百兽骨笛交予你手。',
        dayClearZh: '世间万物皆有灵，连最警觉的赤狐与猎隼都把你当成最信赖的亲人！',
        nightLanternZh: '吹响这支骨笛，无论在深山还是海岛，结缘的灵宠伙伴都会赶来陪你。',
        rainStormZh: '风雨夜有毛茸茸的伙伴依偎在篝火旁，再远的旅途也不会孤单。',
        snowFrostZh: '寒冬里我把百兽铺最珍贵的灵兽暖胃丸与秘制肉脯全为你备齐了！',
        inviteOrHireReplyZh: '没说的！我直接去你的庭院安设百兽分苑，替你把所有伙伴养得精精神神！',
        tradeOrCraftBanterZh: '铺中灵宠良伴与四季秘制口粮随你取用，咱们一起护佑这些小生灵！',
        farewellZh: '愿灵宠常伴左右，你与小家伙们都要平平安安！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'pet_counter',
            textZh: '查看秘藏灵宠睡窝与四季特制营养粮。',
            replyZh: '连地下荧光小行路菇最爱的甘泉腐殖苔也备妥了，尽管带回去！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '庭院灵宠分苑的大管家就托付给林兄了！',
            replyZh: '没说的！我直接去你的庭院安设百兽分苑，替你把所有伙伴养得精精神神！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 21) 巧匠木器家具行鲁班老木匠
  artisan_carpenter_master: Object.freeze({
    archetypeId: 'artisan_carpenter_master',
    roleLabelZh: '巧匠木器家具行老木匠',
    defaultSpeakerNameZh: '鲁老木匠',
    defaultTitleZh: '木器行掌墨老匠',
    npcAliases: Object.freeze(['artisan_furniture_carpentry_hall', 'npc_master_carpenter', 'carpenter_master_lu']),
    routineSummaryZh: '卯时弹墨线锯老白橡，午间凿燕尾盲榫拼装柜台卧榻，暮时擦蜂蜡。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他推平一卷带着松香的刨花，耳朵上夹着墨斗头也不抬。',
        dayClearZh: '看家具用眼莫乱晃榫头，全店四十二式木器不用一根铁钉。',
        nightLanternZh: '木坊刨花多最忌明火，提着火把请站门槛外头说话。',
        rainStormZh: '潮天木材吃水发胀，刚拼好的雕花书架暂不拆运出库。',
        snowFrostZh: '冻手拿不稳凿子，定做四柱大床得等开春木料回温再说。',
        inviteOrHireReplyZh: '老汉一屋子台刨墨斗搬不动，不给人上门打零工。',
        tradeOrCraftBanterZh: '真材实料风干白橡木，尺寸看准了再抬回你的铺子摆放。',
        farewellZh: '迈步留神脚下木楔子，别绊着了。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_furniture',
            textZh: '挑选商铺迎客柜台、书架或卧室床榻。',
            replyZh: '榫卯橡木柜台与五层博古架都是现成好货，买回去就能摆。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_joinery',
            textZh: '租来的空屋子怎么布置最聚人气？',
            replyZh: '开店先立迎客长柜与亮堂灯架，住家少不了软垫榻与大衣箱。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他吹去鲁班尺上的细木屑，拍了拍严丝合缝的橡木桌面。',
        dayClearZh: '新租了铺面还是置了小院？来挑张结实的橡木柜台和博古架吧！',
        nightLanternZh: '刚打磨完这套实木软垫卧榻，抹了三遍蜜蜡，睡上去稳当极了。',
        rainStormZh: '阴雨天就看得出老木匠的功底，燕尾榫严丝合缝，半点不晃不霉！',
        snowFrostZh: '冬日屋里摆张厚实圆餐桌配高背椅，围着壁炉吃热锅最舒坦。',
        inviteOrHireReplyZh: '承蒙东家看得起，只是城东大宅定的全套樟木衣箱还没交活呢。',
        tradeOrCraftBanterZh: '边角全替你倒了圆棱，搬进屋里横竖转向都顺手好摆！',
        farewellZh: '木器记得半年擦回蜂蜡，用三代人都不散架！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_furniture',
            textZh: '选购全套室内装修家具与展示货架。',
            replyZh: '从商铺柜台到雕花四柱床有四十二种款式，尽管按屋子格局挑！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我的小院和商铺想请老师傅去量身定制家具。',
            replyZh: '承蒙东家看得起，只是城东大宅定的全套樟木衣箱还没交活呢。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他笑呵呵拍掉围裙上的锯末，拎出一只精巧的暗格樟木首饰匣给你看。',
        dayClearZh: '东家来啦！听说你把铺子拾掇得有模有样，刚留了套上等胡桃木架给你！',
        nightLanternZh: '还没歇着呢？快坐这张新打的摇椅试试，弧度贴背解乏得很！',
        rainStormZh: '外头湿气重，我特意用百年防潮香樟木给你攒了口大储物箱！',
        snowFrostZh: '雪天猫在木坊烤松木火最香，顺手给你雕了个摆桌上威风的木幌子！',
        inviteOrHireReplyZh: '你那小院和铺子格局好，得空我就背上刨子墨斗过去帮你改柜台！',
        tradeOrCraftBanterZh: '给老街坊打家具全挑没树结的芯材，严丝合缝保你越用越润泽！',
        farewellZh: '屋里缺啥桌椅板凳尽管言语，老汉随时给你开锯！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_furniture',
            textZh: '看看老师傅给我留了哪几件精品木器！',
            replyZh: '雕花橡木四柱帷幔床与双层迎客酒柜刚擦亮蜂蜡，大气得很！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '想请鲁老常驻小院帮忙打造特色陈设。',
            replyZh: '你那小院和铺子格局好，得空我就背上刨子墨斗过去帮你改柜台！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他双手抚过一柄包浆温润的紫檀木墨斗，满眼欣慰地望向你。',
        dayClearZh: '老汉刨了一辈子木头，最高兴就是见你把空荡荡的屋子过成热乎的家！',
        nightLanternZh: '你名下每间铺子的梁柱尺寸我都记在心里，连暗格机关都替你设妥了！',
        rainStormZh: '任凭外头狂风暴雨，老汉亲手给你加固的橡木门窗稳如磐石！',
        snowFrostZh: '这套用千年铁力木精雕的镇店大柜台今日完工，送给你镇守家业！',
        inviteOrHireReplyZh: '没二话！我把巧匠坊老伙计全带上，往后专门替你的各处产业营造家具！',
        tradeOrCraftBanterZh: '全坊四十二式传世木器随你搬去布置新家，用不着跟老汉提银钱！',
        farewellZh: '家宅安稳百业才兴旺，去闯吧，家里木活有我盯着！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'browse_furniture',
            textZh: '调配镇店紫檀铁力木家具装点各处产业。',
            replyZh: '全套传世雕花柜台、书架与帷幔大床皆已备齐，随你自由摆设！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '我们名下宅院与商铺的木作营造全仰仗鲁老了！',
            replyZh: '没二话！我把巧匠坊老伙计全带上，往后专门替你的各处产业营造家具！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 22) 木石砖瓦建材行工头
  building_material_foreman: Object.freeze({
    archetypeId: 'building_material_foreman',
    roleLabelZh: '木石砖瓦建材行工头',
    defaultSpeakerNameZh: '石工头老石',
    defaultTitleZh: '建材行掌垛工头',
    npcAliases: Object.freeze(['timber_stone_building_material_yard', 'npc_material_foreman', 'foreman_shi']),
    routineSummaryZh: '辰时清点花岗条石与青灰窑瓦，午间装卸橡木梁材与船用沥青，酉时锁场。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他扛着撬棍站在高高垒起的条石垛旁，粗声粗气地朝你摆手。',
        dayClearZh: '料场重地小心砸脚！买橡木板还是花岗石按捆论价，不零拆。',
        nightLanternZh: '天黑吊架停工了，拉砖瓦石料明早赶平板车过来装货。',
        rainStormZh: '雨天石板滑得很，别往木料垛底下钻，挑完沥青桶快走。',
        snowFrostZh: '石灰袋怕雪水受潮结块，买定离手，我还要盖油布封垛呢。',
        inviteOrHireReplyZh: '料场几百吨石头木料等着发往船坞工坊，哪有空替生人修墙。',
        tradeOrCraftBanterZh: '风干橡木捆和窑烧青瓦分量十足，自己叫脚夫搬稳了。',
        farewellZh: '绕开吊石滑轮走，留神头顶横梁。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_materials',
            textZh: '采买翻修屋舍的橡木板、花岗石与青瓦。',
            replyZh: '条石托盘、青灰屋瓦和防水沥青桶都码在前场，按需点捆。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_masonry',
            textZh: '修补漏雨屋顶和船底用什么料最牢靠？',
            replyZh: '屋顶换窑烧青板瓦刷桐油，修船底必用老橡木配大麻沥青。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他摘下粗麻手套拍净石粉，爽快地拍了拍码得方正的白灰岩条石。',
        dayClearZh: '看客官是干实事的人！要备些装修铺面的橡木板，还是修船沥青？',
        nightLanternZh: '刚从北山采石场运回一批切角花岗岩，铺院子地面一百年不塌陷。',
        rainStormZh: '一下大雨全城都在找好青瓦补漏，幸好我这窑新瓦烧得瓷实不渗水！',
        snowFrostZh: '冻天砌炉灶得用耐火红砖配石灰三合土，我这儿刚到了一整车。',
        inviteOrHireReplyZh: '多谢东家信任，只是王城南墙修缮工程正催石料，眼下走不开。',
        tradeOrCraftBanterZh: '木板全挑阴干三年不裂口的好料，麻绳捆扎结实，放心拉走！',
        farewellZh: '盖房修铺缺砖少瓦随时来找老石！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_materials',
            textZh: '买几捆风干橡木板材与精琢白灰岩条石。',
            replyZh: '王都白灰岩棱角方正，橡木板厚实平直，这就替您装车！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '铁匠街工坊扩建，想请老石过去主持修缮。',
            replyZh: '多谢东家信任，只是王城南墙修缮工程正催石料，眼下走不开。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他嗓门洪亮地大笑迎上来，顺手拎起两捆最厚实的橡木芯板放到你跟前。',
        dayClearZh: '老弟来啦！听说你又在扩建铺面，头等窑烧青瓦早给你单独留了一垛！',
        nightLanternZh: '忙到这会儿才歇？喝碗热粗茶，你要的防水沥青我都叫伙计装好桶了！',
        rainStormZh: '前儿帮街坊补屋顶用顺手了吧？这箱新出窑的脊瓦拿去备着防急雨！',
        snowFrostZh: '雪压屋梁最考木料筋骨，用我给你的老橡木横梁，三尺厚雪也压不弯！',
        inviteOrHireReplyZh: '你的工坊修缮包在我老石身上！下工后我带泥瓦匠过去帮你砌墙加固！',
        tradeOrCraftBanterZh: '咱自家街坊盖房子，零碎麻绳楔子和桐油全算老哥添给你的贺礼！',
        farewellZh: '地基打得牢家业才稳当，有重活尽管喊我老石！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_materials',
            textZh: '拉一批预留的上等木石砖瓦与造船好料。',
            replyZh: '头茬白橡板、花岗条石与大麻沥青全按最实在的分量给你备齐了！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '工坊与栈房的营造修缮想请老石兼任大工头。',
            replyZh: '你的工坊修缮包在我老石身上！下工后我带泥瓦匠过去帮你砌墙加固！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他重重拍了拍胸膛，指向满场堆积如山的精琢条石与百年巨木。',
        dayClearZh: '老石这辈子最服实干英雄，你名下所有铺面船坞的砖石木料我全包圆了！',
        nightLanternZh: '只要你一句话，哪怕连夜点火把开吊车，明早也把新工坊地基给你垒好！',
        rainStormZh: '狂风暴雨吹不倒咱兄弟砌的石墙，整座建材行就是你最硬的后盾！',
        snowFrostZh: '开春不管你想造三桅大船还是扩建庄园，最好的百年老橡木早给你封存妥了！',
        inviteOrHireReplyZh: '一句话！我亲自坐镇你的炉火工坊当营造大工头，保你基业坚如磐石！',
        tradeOrCraftBanterZh: '料场好木好石随你拉去用，啥时候铺子赚得盆满钵满请我喝碗烈酒就行！',
        farewellZh: '放手去干一番大事业，家里的砖墙屋瓦有老石替你扛着！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_materials',
            textZh: '调拨全套百年巨木与精琢花岗岩兴建产业。',
            replyZh: '顶级船材与工坊条石即刻发车直送你店门口，半块碎砖都没有！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '各处产业的营造修缮总工头非石大哥莫属！',
            replyZh: '一句话！我亲自坐镇你的炉火工坊当营造大工头，保你基业坚如磐石！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  }),

  // 23) 村口古井破棚老货郎
  rustic_village_well_peddler: Object.freeze({
    archetypeId: 'rustic_village_well_peddler',
    roleLabelZh: '村口古井老货郎',
    defaultSpeakerNameZh: '老货郎葛伯',
    defaultTitleZh: '村口古井老货郎',
    npcAliases: Object.freeze(['rustic_village_barter_stall_and_well', 'npc_village_peddler', 'peddler_gebo']),
    routineSummaryZh: '晨起摇辘轳打古井甜水，日间守破木棚卖粗盐黑麦饼草鞋，暮时收筐。',
    tiers: Object.freeze({
      guarded_aloof: Object.freeze({
        subtleGestureZh: '他佝偻着背把半袋粗粒海盐往破木板下拢了拢，眼神有些局促。',
        dayClearZh: '穷乡僻壤的破木摊，只有粗盐黑面包和草鞋，没有城里的金贵玩意。',
        nightLanternZh: '天黑透了村里没灯油，要买块黑麦饼垫肚子就快拿铜板来。',
        rainStormZh: '茅草棚顶还漏着雨呢，别挤坏了竹筐里的农家草鸡蛋。',
        snowFrostZh: '雪封山道盐巴金贵，一人只匀一包粗海盐，村里家家还得腌菜呢。',
        inviteOrHireReplyZh: '老汉大字不识几个，进城看大铺子怕算错账赔不起东家。',
        tradeOrCraftBanterZh: '乡下小本买卖只认实打实的铜板，粗麻绳草鞋倒是结实耐穿。',
        farewellZh: '村道泥多，迈步留神井台青苔。',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_rustic_staples',
            textZh: '买些粗盐、黑麦粗面包和耐磨草鞋。',
            replyZh: '黑麦饼刚烙熟顶饿得很，草鞋底多编了两股麻筋，拿好喽。',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'ask_village_life',
            textZh: '村子周边最近收成和世道还安稳吗？',
            replyZh: '靠古井甜水浇地总算没旱着，就是后山夜里偶有野狼嚎叫。',
            intentTag: 'rumor_chat'
          })
        ])
      }),
      civil_stranger: Object.freeze({
        subtleGestureZh: '他用粗糙手掌擦净井台石凳，舀了一瓢清冽甘甜的古井水递给你。',
        dayClearZh: '赶路渴了吧？先喝瓢古井凉水润润嗓，摊上有刚拾的农家草鸡蛋！',
        nightLanternZh: '走夜路肚里没食可不行，捎两块厚实的酸种黑麦饼路上啃吧。',
        rainStormZh: '快钻进木棚躲躲雨，虽说棚子破旧，好歹能遮住头顶急雨。',
        snowFrostZh: '冻坏了吧？灶罐里煨着咸菜热麦糊，不嫌粗茶淡饭就喝碗暖暖身。',
        inviteOrHireReplyZh: '多谢贵人看得起老汉，只是村里留守的孤寡老伴还得我挑水照应。',
        tradeOrCraftBanterZh: '鸡蛋都挑个头最大的拿稻壳垫稳了，搁背囊里跑山路也不易碎！',
        farewellZh: '顺着井边石板路往前走便是大官道，慢走啊！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_rustic_staples',
            textZh: '捎几样村里实在的干粮鸡蛋与麻绳。',
            replyZh: '粗粒海盐、黑麦面包和手搓麻绳全给您包齐，便宜又顶事！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '镇上街角百货铺缺个实在人帮忙收乡货。',
            replyZh: '多谢贵人看得起老汉，只是村里留守的孤寡老伴还得我挑水照应。',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      warm_neighbor: Object.freeze({
        subtleGestureZh: '他布满皱纹的脸上笑开了花，赶紧从稻草窝里摸出两颗还温乎的熟鸡蛋。',
        dayClearZh: '恩人又进村啦！自家母鸡今早下的双黄草鸡蛋，专门藏在筐底留给你！',
        nightLanternZh: '老远瞧见火把光就盼着是你，井台风灯给你挑亮了，快坐下歇脚！',
        rainStormZh: '雨天路滑草鞋最防摔，老汉昨晚连夜给你编了双加厚麻底鞋！',
        snowFrostZh: '大雪天还记挂着村里人，快揣块刚出灶的热烤黑麦饼暖暖手心！',
        inviteOrHireReplyZh: '你不嫌老汉手脚慢，每逢赶集日我就挑两担新鲜乡货去你铺子帮工！',
        tradeOrCraftBanterZh: '自家人拿几块饼几把麻绳提啥钱不钱的，多带些路上吃饱才有力气！',
        farewellZh: '外头大城套路多，累了随时回村口喝瓢古井甜水！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_rustic_staples',
            textZh: '收下葛伯攒的农家好鸡蛋与手工草鞋。',
            replyZh: '最沉实的黑麦饼与新晒海盐全装满袋啦，路上吃着踏实！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '街角百货小铺想请葛伯兼管乡货采买。',
            replyZh: '你不嫌老汉手脚慢，每逢赶集日我就挑两担新鲜乡货去你铺子帮工！',
            intentTag: 'invite_shop_helper'
          })
        ])
      }),
      sworn_confidant: Object.freeze({
        subtleGestureZh: '他眼眶微红地拉着你的手坐上井台，把全村人凑的平安粗麻护身结系在你腕上。',
        dayClearZh: '你虽闯出了大名头，回村却半点不嫌咱们破木棚，全村老小都念你的恩！',
        nightLanternZh: '不管你走多远，村口古井边这盏旧油灯我老汉天天替你添满灯油守着！',
        rainStormZh: '前儿多亏你修补了木棚茅顶，如今再大的暴雨老汉这小摊也干爽暖和！',
        snowFrostZh: '猫冬的咸肉干粮村里家家都替你备了一份，这儿永远是你的根啊！',
        inviteOrHireReplyZh: '老伴身子骨硬朗啦，我这就挑起扁担去你百货铺坐堂，替你守好实在招牌！',
        tradeOrCraftBanterZh: '十里八乡最地道的土产山货全归拢到你店里，绝不教恩人铺子缺了实在货！',
        farewellZh: '平平安安去，欢欢喜喜回，葛伯在井台边等你回来唠家常！',
        compactChoices: Object.freeze([
          Object.freeze({
            id: 'buy_rustic_staples',
            textZh: '带上乡亲们备好的耐储干粮与山货出发。',
            replyZh: '酸种黑麦饼、粗海盐和结实麻绳全捆妥了，吃一口就有家乡味！',
            intentTag: 'open_trade'
          }),
          Object.freeze({
            id: 'invite_help',
            textZh: '请葛伯进镇来我的百货小铺当乡货老掌柜！',
            replyZh: '老伴身子骨硬朗啦，我这就挑起扁担去你百货铺坐堂，替你守好实在招牌！',
            intentTag: 'invite_shop_helper'
          })
        ])
      })
    })
  })
});

const V19_ARCHETYPE_ALIAS_MAP = (() => {
  const map = new Map();
  for (const [archId, spec] of Object.entries(V19_ORGANIC_DEMEANOR_DIALOGUES)) {
    map.set(archId, archId);
    map.set(spec.roleLabelZh, archId);
    map.set(spec.defaultSpeakerNameZh, archId);
    for (const al of spec.npcAliases || []) {
      map.set(al, archId);
      map.set(String(al).toLowerCase(), archId);
    }
  }
  return map;
})();

/**
 * Maps an internal opaque relationship memory / history object or hidden numeric score
 * to one of the 4 natural demeanor keys WITHOUT ever surfacing numbers or mechanics to the UI.
 */
export function resolveHiddenDemeanorTierKey(hiddenBondInput = null) {
  if (typeof hiddenBondInput === 'string') {
    const clean = hiddenBondInput.trim();
    if (V19_HIDDEN_DEMEANOR_TIERS_4.includes(clean)) return clean;
    const low = clean.toLowerCase();
    if (low.includes('guarded') || low.includes('aloof') || low.includes('hostile') || low.includes('冷淡')) {
      return 'guarded_aloof';
    }
    if (low.includes('sworn') || low.includes('confidant') || low.includes('莫逆') || low.includes('知己')) {
      return 'sworn_confidant';
    }
    if (low.includes('warm') || low.includes('neighbor') || low.includes('熟络') || low.includes('街坊')) {
      return 'warm_neighbor';
    }
    return 'civil_stranger';
  }
  if (typeof hiddenBondInput === 'number' && Number.isFinite(hiddenBondInput)) {
    if (hiddenBondInput < 0) return 'guarded_aloof';
    if (hiddenBondInput >= 75) return 'sworn_confidant';
    if (hiddenBondInput >= 35) return 'warm_neighbor';
    return 'civil_stranger';
  }
  if (hiddenBondInput && typeof hiddenBondInput === 'object') {
    if (typeof hiddenBondInput.demeanorTier === 'string') {
      return resolveHiddenDemeanorTierKey(hiddenBondInput.demeanorTier);
    }
    if (hiddenBondInput.isSwornConfidant) return 'sworn_confidant';
    if (hiddenBondInput.isWarmNeighbor) return 'warm_neighbor';
    if (hiddenBondInput.isGuarded) return 'guarded_aloof';
    const internalScore = Number(
      hiddenBondInput._internalRapport ?? hiddenBondInput.sharedMemoriesCount ?? 0
    );
    return resolveHiddenDemeanorTierKey(internalScore);
  }
  return 'civil_stranger';
}

function _resolveEnvironmentLineKey(context = {}) {
  const weather = String(context.weather || context.weatherState || '').toLowerCase();
  const timeOfDay = String(context.timeOfDay || '').toLowerCase();
  const hour = Number(context.hourOfDay ?? context.hour ?? 12);

  if (
    weather.includes('snow') ||
    weather.includes('frost') ||
    weather.includes('blizzard') ||
    weather.includes('雪') ||
    weather.includes('霜')
  ) {
    return 'snowFrostZh';
  }
  if (
    weather.includes('rain') ||
    weather.includes('storm') ||
    weather.includes('monsoon') ||
    weather.includes('雨') ||
    weather.includes('暴')
  ) {
    return 'rainStormZh';
  }
  if (
    context.isNight === true ||
    timeOfDay.includes('night') ||
    timeOfDay.includes('dusk') ||
    timeOfDay.includes('夜') ||
    hour >= 19 ||
    hour < 5
  ) {
    return 'nightLanternZh';
  }
  return 'dayClearZh';
}

/**
 * Resolves a low-density, commercial-RPG paced face-to-face dialogue payload (14~38 chars per line,
 * zero numerical / affinity UI leakage) for any of the 12 everyday & fantasy NPC archetypes.
 */
export function getOrganicNpcDemeanorDialogue(archetypeOrNpcId, context = {}) {
  const rawKey = String(archetypeOrNpcId || '').trim();
  const archId =
    V19_ARCHETYPE_ALIAS_MAP.get(rawKey) ||
    V19_ARCHETYPE_ALIAS_MAP.get(rawKey.toLowerCase()) ||
    'general_storekeeper';
  const entry = V19_ORGANIC_DEMEANOR_DIALOGUES[archId] || V19_ORGANIC_DEMEANOR_DIALOGUES.general_storekeeper;

  const demeanorKey = resolveHiddenDemeanorTierKey(
    context.demeanorTier ?? context.hiddenBond ?? context._internalRapport ?? 'civil_stranger'
  );
  const tierBlock = entry.tiers[demeanorKey] || entry.tiers.civil_stranger;
  const envKey = _resolveEnvironmentLineKey(context);

  const primaryLineZh =
    context.interactionMode === 'invite_or_hire'
      ? tierBlock.inviteOrHireReplyZh
      : context.interactionMode === 'trade_or_craft'
        ? tierBlock.tradeOrCraftBanterZh
        : context.interactionMode === 'farewell'
          ? tierBlock.farewellZh
          : tierBlock[envKey] || tierBlock.dayClearZh;

  return {
    ok: true,
    archetypeId: entry.archetypeId,
    roleLabelZh: entry.roleLabelZh,
    speakerNameZh: context.speakerNameZh || entry.defaultSpeakerNameZh,
    speakerTitleZh: context.speakerTitleZh || entry.defaultTitleZh,
    routineSummaryZh: entry.routineSummaryZh,
    environmentVariant: envKey,
    subtleGestureZh: tierBlock.subtleGestureZh,
    lineZh: primaryLineZh,
    inviteOrHireReplyZh: tierBlock.inviteOrHireReplyZh,
    tradeOrCraftBanterZh: tierBlock.tradeOrCraftBanterZh,
    farewellZh: tierBlock.farewellZh,
    choices: tierBlock.compactChoices.map((c) => ({
      id: c.id,
      textZh: c.textZh,
      replyZh: c.replyZh,
      intentTag: c.intentTag
    }))
  };
}

export function advanceOrganicNpcDemeanorChoice(archetypeOrNpcId, choiceId, context = {}) {
  const card = getOrganicNpcDemeanorDialogue(archetypeOrNpcId, context);
  const picked = card.choices.find((c) => c.id === choiceId) || card.choices[0] || null;
  return {
    ok: true,
    archetypeId: card.archetypeId,
    speakerNameZh: card.speakerNameZh,
    speakerTitleZh: card.speakerTitleZh,
    selectedChoice: picked,
    lineZh: picked ? picked.replyZh : card.farewellZh,
    intentTag: picked ? picked.intentTag : 'close_dialogue',
    farewellZh: card.farewellZh
  };
}

/**
 * Condenses any legacy long lore paragraph into a crisp single-breath spoken line (<= maxChars)
 * when low-density HUD dialogue pacing mode is active.
 */
export function formatCompactRpgDialogueExchange(rawTextZh = '', maxChars = 38) {
  const clean = String(rawTextZh || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxChars) return clean;
  const firstClauseMatch = clean.match(/^[^。！？!?；;\n]+[。！？!?]?/);
  const candidate = firstClauseMatch ? firstClauseMatch[0].trim() : clean;
  if (candidate.length <= maxChars) return candidate;
  return `${candidate.slice(0, Math.max(12, maxChars - 1))}…`;
}

export function getV17WorldEncyclopediaSummary() {
  return {
    neutralEnclavesCount: SIX_NEUTRAL_ENCLAVES_LIST.length,
    fieldUtilityPropsCount: Object.keys(FIELD_UTILITY_PROPS_INSCRIPTIONS_CODEX).length,
    hostileUnitDossiersCount: HOSTILE_TWENTY_FIVE_UNITS_LIST.length,
    diplomaticEnvoyTreesCount: Object.keys(FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES).length,
    companionDestinyTreesCount: Object.keys(COMPANION_DESTINY_DIALOGUE_TREES).length,
    patrolAndArtisanTreesCount: Object.keys(PATROL_AND_ARTISAN_DIALOGUE_TREES).length,
    isekaiNpcDialogueTreesCount: Object.keys(ISEKAI_NPC_DIALOGUE_TREES).length,
    campfireAndDungeonHouseBantersCount: CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS.length,
    ambientWeatherAndStratumDialoguesCount: AMBIENT_WEATHER_AND_STRATUM_PARTY_DIALOGUES_V18.length,
    hydrologyWondersCount: Object.keys(V17_HYDROLOGY_WONDERS_ENCYCLOPEDIA).length,
    labyrinthMechanismsCount: Object.keys(TEN_ANCIENT_LABYRINTH_MECHANISMS_CODEX).length,
    legendaryFactionSetsCount: Object.keys(TWELVE_LEGENDARY_FACTION_SETS_LORE_CODEX).length,
    v19OrganicDemeanorArchetypesCount: Object.keys(V19_ORGANIC_DEMEANOR_DIALOGUES).length,
    v19SpecialistGuildArchetypesCount: V19_SPECIALIST_GUILD_ARCHETYPES_14.length
  };
}

export default {
  SIX_NEUTRAL_FACTION_IDS,
  SIX_NEUTRAL_ENCLAVES_LORE_CATALOG,
  SIX_NEUTRAL_ENCLAVES_LIST,
  NEUTRAL_LEADER_DIALOGUE_TREES,
  FIELD_UTILITY_PROPS_INSCRIPTIONS_CODEX,
  HOSTILE_TWENTY_FIVE_UNIT_ECOLOGY_AND_TACTICS_CODEX,
  HOSTILE_TWENTY_FIVE_UNITS_LIST,
  FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES,
  COMPANION_DESTINY_DIALOGUE_TREES,
  PATROL_AND_ARTISAN_DIALOGUE_TREES,
  ISEKAI_NPC_DIALOGUE_TREES,
  CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS,
  AMBIENT_WEATHER_AND_STRATUM_PARTY_DIALOGUES_V18,
  V17_HYDROLOGY_WONDERS_ENCYCLOPEDIA,
  TEN_ANCIENT_LABYRINTH_MECHANISMS_CODEX,
  TWELVE_LEGENDARY_FACTION_SETS_LORE_CODEX,
  getNeutralLeaderDialogueNode,
  selectNeutralLeaderDialogueChoice,
  getHostileUnitTacticalDossier,
  listHostileUnitsByFaction,
  lookupIsekaiNpcDialogueTree,
  resolveDynamicEchoDialogue,
  getContextualWeatherOrStratumBanter,
  getExpandedDialogueNode,
  advanceExpandedDialogueChoice,
  getV17WorldEncyclopediaSummary,
  V19_HIDDEN_DEMEANOR_TIERS_4,
  V19_ORGANIC_NPC_ARCHETYPES_12,
  V19_SPECIALIST_GUILD_ARCHETYPES_14,
  V19_ORGANIC_DEMEANOR_DIALOGUES,
  resolveHiddenDemeanorTierKey,
  getOrganicNpcDemeanorDialogue,
  advanceOrganicNpcDemeanorChoice,
  formatCompactRpgDialogueExchange
};
