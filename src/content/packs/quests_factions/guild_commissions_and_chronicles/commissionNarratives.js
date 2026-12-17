/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/commissionNarratives.js
 * Part 2: 12 slow-life merchant long-term charters & craft supply multi-solution
 * commissions (`category: 'narrative'`, `domain: 'quests_factions'`).
 *
 * Every entry includes 3 distinct resolution paths (`nonviolent_social`, `life_skill`,
 * `escort_logistics`) with `labelZh` strictly <= 13 Chinese characters, DC 10..16,
 * zero raw affinity numbers, and crisp 25-60 char lore.
 */

import {
  InterconnectedSagaThreadNodeBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { buildChronicleNarrativeZeroVisual } from './chronicleVoxelSculptor.js';
import { upgradeChronicleMastercraftEntry } from './mastercraftPart1.js';

const ZERO_BOUNDS = Object.freeze({
  min: Object.freeze({ x: 0, y: 0, z: 0 }),
  max: Object.freeze({ x: 0, y: 0, z: 0 }),
});

const NARRATIVE_BUDGET = Object.freeze({
  category: 'narrative',
  geometryMode: 'procedural_data_only',
  maxPrimitives: 0,
  declaredPrimitives: 0,
  maxVertices: 0,
  declaredVertices: 0,
  maxDrawCalls: 0,
  declaredDrawCalls: 0,
  sharedMaterialKeys: Object.freeze([]),
  instanced: false,
  voxelSizeMeters: 0,
  usesSmoothPrimitives: false,
});

function freezeCommissionCharterMeta(raw) {
  return Object.freeze({
    charterType: String(raw.charterType),
    issuerPolityId: String(raw.issuerPolityId),
    contractSeasonSpan: String(raw.contractSeasonSpan),
    commodityTag: String(raw.commodityTag),
    resolutions: Object.freeze(
      raw.resolutions.map((r, idx) =>
        Object.freeze({
          resolutionId: String(r.resolutionId || `res_${idx + 1}`),
          approachType: String(r.approachType),
          labelZh: String(r.labelZh),
          skillOrCraft: String(r.skillOrCraft),
          dc: Number(r.dc),
          outcomeZh: String(r.outcomeZh),
          worldFlagsSet: Object.freeze([...r.worldFlagsSet]),
        })
      )
    ),
  });
}

function buildCharterQuestInstance(spec, charterMeta) {
  const s1 = `${spec.id}_s1`;
  const s2 = `${spec.id}_s2`;

  return new QuestChainGraphBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    regionId: spec.regionId,
    factionId: 'c2_qf_faction_wayfarer_cartographer_guild',
    recommendedLevel: 2,
    prerequisiteFlags: [],
    linkedQuestIds: [],
    yieldsExhibitIds: [`exhibit_${spec.id}`],
    startStageId: s1,
    stages: [
      {
        id: s1,
        title: spec.name,
        settlementId: spec.regionId,
        worldPos: { x: -18, z: 22 },
        npcSpeaker: spec.npcSpeaker,
        propKind: 'guild_charter',
        sceneText: spec.lore,
        choices: charterMeta.resolutions.map((res) => ({
          id: res.resolutionId,
          label: res.labelZh,
          skill: res.skillOrCraft,
          dc: res.dc,
          requiredTag: res.approachType,
          nextStageId: s2,
          setWorldFlags: [...res.worldFlagsSet],
          factionDeltas: {},
          xpReward: 90,
          goldReward: 28,
          itemRewardId: null,
          yieldsExhibitId: `exhibit_${spec.id}`,
          spawnCombatArchetypes: [],
          outcomeText: res.outcomeZh,
        })),
      },
      {
        id: s2,
        title: `${spec.name}结契`,
        settlementId: spec.regionId,
        worldPos: { x: -16, z: 24 },
        npcSpeaker: spec.npcSpeaker,
        propKind: 'guild_charter',
        sceneText: '头批货物顺畅交割，双方在长约副册盖下季度履约红印。',
        choices: [
          {
            id: `${spec.id}_settle_silver`,
            label: '按约支取本季分红银票',
            skill: 'INT',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_dividend_paid`],
            factionDeltas: {},
            xpReward: 50,
            goldReward: 24,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '账房足额兑付银票，并预约下季优先续签权。',
          },
          {
            id: `${spec.id}_reinvest_goods`,
            label: '将分红折算成特产回货',
            skill: 'CHA',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_cargo_reinvested`],
            factionDeltas: {},
            xpReward: 55,
            goldReward: 16,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '换得整箱紧俏产地特产，回程顺路转卖收益更丰。',
          },
        ],
      },
    ],
  });
}

function buildCharterSagaInstance(spec, charterMeta, chapterOrder) {
  return new InterconnectedSagaThreadNodeBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    sagaArcId: 'saga_four_realms_trade_almanac',
    chapterOrder,
    anchorMedium: 'settlement_npc_dialogue',
    regionOrStratumId: spec.regionId,
    actorOrObjectId: spec.id,
    echoPrerequisites: {
      requiredFlags: [],
      forbiddenFlags: [],
      requiredPriorNodeIds: [],
      anyOfNodeIds: [],
      requiredExhibitIds: [],
      requiredAppraisedRelicIds: [],
      requiredDishTastedIds: [],
      minEchoResonanceScore: 0,
    },
    worldEchoMutations: {
      setFlags: { [`${spec.id}_charter_active`]: true },
      clearFlags: [],
      factionStandingDeltas: {},
      settlementProsperityDeltas: {},
      unlockLabyrinthShortcuts: [],
      spawnEchoEncounters: [],
      yieldsExhibitId: `exhibit_${spec.id}`,
      rumorBroadcastZh: spec.lore,
      echoResonanceGain: 1,
    },
    clueCrossReferences: [
      {
        targetNodeId: 'c8_chr_realm_chronicle_rack',
        targetMedium: 'overworld_event',
        targetLocationZh: '考工风物编年架',
        connectionSummaryZh: '跨区供货长约的履约记录将汇总载入四国岁时物产编年。',
        deductionExhibitId: `exhibit_${spec.id}`,
      },
    ],
  });
}

function createCommissionNarrativeEntry(spec, idx) {
  const commissionCharterMeta = freezeCommissionCharterMeta(spec.charterMeta);
  const baseClass =
    idx % 3 === 2 ? 'InterconnectedSagaThreadNodeBase' : 'QuestChainGraphBase';

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 35,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const entry = Object.freeze({
    id: spec.id,
    i18nKey: `pack.c8.quests_factions.${spec.id}.name`,
    i18nLoreKey: `pack.c8.quests_factions.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'narrative',
    domain: 'quests_factions',
    baseClass,
    tags: Object.freeze(['guild_commission', 'slow_life_charter', ...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: ZERO_BOUNDS,
    colliders: Object.freeze([]),
    budget: NARRATIVE_BUDGET,
    iconRecipe,
    commissionCharterMeta,
    createInstance() {
      const inst =
        baseClass === 'InterconnectedSagaThreadNodeBase'
          ? buildCharterSagaInstance(spec, commissionCharterMeta, idx + 4)
          : buildCharterQuestInstance(spec, commissionCharterMeta);
      inst.commissionCharterMeta = commissionCharterMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildChronicleNarrativeZeroVisual(entry, ctx);
    },
  });

  return entry;
}

const RAW_COMMISSION_NARRATIVE_SPECS = Object.freeze([
  // 13. 冬粮储备约
  {
    id: 'c8_chr_winter_grain_reserve',
    name: '冬粮储备约',
    nameEn: 'Frostpass Winter Grain Charter',
    lore: '北境边镇赶在封山前向河谷农庄订购三百石耐储冬麦，正征募懂验粮压仓又熟路况的行商承接长约。',
    regionId: 'ironthorn_frost_granary',
    npcSpeaker: '军需司粮官霍尔',
    tags: ['winter_grain', 'bulk_charter'],
    charterMeta: {
      charterType: 'seasonal_staple_supply',
      issuerPolityId: 'marches_ironthorn',
      contractSeasonSpan: 'autumn_to_winter',
      commodityTag: 'winter_wheat',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '联合三庄拼齐三百石干麦',
          skillOrCraft: 'CHA',
          dc: 12,
          outcomeZh: '三家农庄抱团议定统一平价，既不压农价又按期凑足满额军粮。',
          worldFlagsSet: ['c8_chr_winter_wheat_pooled'],
        },
        {
          approachType: 'life_skill',
          labelZh: '齿咬验干湿并铺生石灰防潮',
          skillOrCraft: '农牧',
          dc: 13,
          outcomeZh: '筛去夹杂湿粒并在车底垫妥防潮灰袋，抵边开袋粒粒饱满无霉。',
          worldFlagsSet: ['c8_chr_winter_wheat_dry_packed'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '赶在头场暴雪前押车过山口',
          skillOrCraft: 'CON',
          dc: 14,
          outcomeZh: '重车队加挂防滑铁链昼夜抢过山口，边镇粮库如期满仓封门。',
          worldFlagsSet: ['c8_chr_winter_wheat_delivered'],
        },
      ],
    },
  },

  // 14. 春茶头采单
  {
    id: 'c8_chr_spring_tea_first_pluck',
    name: '春茶头采单',
    nameEn: 'Emerald First-Flush Tea Order',
    lore: '翠枝山茶园与王都茶楼签下明前头采供货单，需在十日晴窗内采焙封箱并赶在返潮前送抵京城。',
    regionId: 'emerald_cloud_terrace',
    npcSpeaker: '评茶掌柜柳清芬',
    tags: ['spring_tea', 'express_charter'],
    charterMeta: {
      charterType: 'luxury_harvest_express',
      issuerPolityId: 'concord_emerald_bough',
      contractSeasonSpan: 'early_spring',
      commodityTag: 'first_flush_tea',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '预付采茶女工钱锁定头茬芽',
          skillOrCraft: 'CHA',
          dc: 11,
          outcomeZh: '山村巧手采茶娘全数应募，抢在晨露刚干时采齐一芽一叶嫩尖。',
          worldFlagsSet: ['c8_chr_spring_tea_pickers_hired'],
        },
        {
          approachType: 'life_skill',
          labelZh: '手探锅温文火杀青锁住兰香',
          skillOrCraft: '烹饪',
          dc: 14,
          outcomeZh: '炒出的扁芽翠绿匀整汤色清亮，王都茶博士开罐试饮赞不绝口。',
          worldFlagsSet: ['c8_chr_spring_tea_pan_fired'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '锡罐双层封蜡快马换人不歇',
          skillOrCraft: 'DEX',
          dc: 13,
          outcomeZh: '沿途借驿站换马日夜疾驰，比同行早三日占尽京城头茶高价。',
          worldFlagsSet: ['c8_chr_spring_tea_fast_relayed'],
        },
      ],
    },
  },

  // 15. 橡木酒桶约
  {
    id: 'c8_chr_oak_wine_cask_charter',
    name: '橡木酒桶约',
    nameEn: 'Toasted White-Oak Cask Charter',
    lore: '金穗果酒庄秋酿在即，急向林区箍桶作坊长订八十只火烤白橡木酒桶，要求板缝严密滴酒不渗。',
    regionId: 'morningstar_cooper_lane',
    npcSpeaker: '老箍桶匠格林',
    tags: ['oak_casks', 'cooperage'],
    charterMeta: {
      charterType: 'artisan_equipment_charter',
      issuerPolityId: 'kingdom_morningstar',
      contractSeasonSpan: 'late_summer',
      commodityTag: 'white_oak_casks',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '撮合铁铺与木坊合订扁铁箍',
          skillOrCraft: 'CHA',
          dc: 12,
          outcomeZh: '铁匠铺按批发价直供韧铁箍带，每只酒桶省下三成工料成本。',
          worldFlagsSet: ['c8_chr_cask_hoop_alliance'],
        },
        {
          approachType: 'life_skill',
          labelZh: '果木内膛熏烤激出焦糖木香',
          skillOrCraft: '木工',
          dc: 14,
          outcomeZh: '桶壁微焦均匀且注水试压滴水不漏，酿出的陈年酒自带琥珀醇香。',
          worldFlagsSet: ['c8_chr_cask_interior_toasted'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '编竹筏顺河水漂运空桶省车',
          skillOrCraft: 'WIS',
          dc: 12,
          outcomeZh: '八十只空木桶串成浮筏顺流直抵酒庄水门，既零磕碰又省脚力。',
          worldFlagsSet: ['c8_chr_cask_river_rafted'],
        },
      ],
    },
  },

  // 16. 羊毛织锦单
  {
    id: 'c8_chr_wool_brocade_order',
    name: '羊毛织锦单',
    nameEn: 'Fine Fleece Brocade Contract',
    lore: '草原牧团与南港绸庄合订的细羊毛披风织锦长单，正缺行家居中核验原毛洁净度与植物染剂色牢度。',
    regionId: 'steppe_wool_exchange',
    npcSpeaker: '绒毛经纪乌兰',
    tags: ['wool_brocade', 'textile_trade'],
    charterMeta: {
      charterType: 'cross_polity_textile_order',
      issuerPolityId: 'neutral_steppe_nomad_khanate',
      contractSeasonSpan: 'summer_to_autumn',
      commodityTag: 'fine_sheep_wool',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '按绒毛细度分三级明码定价',
          skillOrCraft: '查账',
          dc: 12,
          outcomeZh: '脖下细绒优价优收，牧民不再混塞粗毛，绸庄织出的披风柔滑挺括。',
          worldFlagsSet: ['c8_chr_wool_graded_fairly'],
        },
        {
          approachType: 'life_skill',
          labelZh: '温皂荚水洗净羊脂配茜草染',
          skillOrCraft: '炼金',
          dc: 13,
          outcomeZh: '脱脂净毛吃色极匀，日晒雨淋亦不褪红，成衣刚上架便订购一空。',
          worldFlagsSet: ['c8_chr_wool_madder_fast_dyed'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '用压捆机扎紧毛包加倍装车',
          skillOrCraft: 'STR',
          dc: 12,
          outcomeZh: '蓬松羊毛压成方整紧实大包，单趟驼队运量翻倍且不怕风吹散包。',
          worldFlagsSet: ['c8_chr_wool_bales_compressed'],
        },
      ],
    },
  },

  // 17. 海盐内运约
  {
    id: 'c8_chr_sea_salt_inland_haul',
    name: '海盐内运约',
    nameEn: 'Inland Coarse Sea-Salt Charter',
    lore: '灰港盐场包年向内陆矿镇发运粗粒腌菜海盐，沿途水陆转运繁琐，急招可靠车船把头统筹防潮押运。',
    regionId: 'greyharbor_salt_pans',
    npcSpeaker: '盐场管事严百斤',
    tags: ['sea_salt', 'inland_freight'],
    charterMeta: {
      charterType: 'annual_freight_concession',
      issuerPolityId: 'kingdom_greyharbor_south',
      contractSeasonSpan: 'full_year',
      commodityTag: 'coarse_sea_salt',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '联签水陆换驳联运免耗损契',
          skillOrCraft: '查账',
          dc: 13,
          outcomeZh: '过驳码头凭铅封过秤交接责任分明，沿途偷撮私盐的陋习一扫而空。',
          worldFlagsSet: ['c8_chr_salt_transship_audited'],
        },
        {
          approachType: 'life_skill',
          labelZh: '麻袋内衬涂蜡芦席严封防潮',
          skillOrCraft: '木工',
          dc: 12,
          outcomeZh: '哪怕遇上连绵秋雨盐粒依旧干爽松散，矿镇酱菜坊连签三年包销。',
          worldFlagsSet: ['c8_chr_salt_reed_wax_lined'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '编组武装盐车护队震慑盐枭',
          skillOrCraft: 'STR',
          dc: 14,
          outcomeZh: '旗号鲜明结队同行，沿路私盐贩子不敢近身，全年十二批尽数准点。',
          worldFlagsSet: ['c8_chr_salt_convoy_guarded'],
        },
      ],
    },
  },

  // 18. 草药包年单
  {
    id: 'c8_chr_annual_herb_retainer',
    name: '草药包年单',
    nameEn: 'Four-Season Dried Herb Retainer',
    lore: '雾泽药师会与各地医馆续签四季常备干药包年契，需按节气分批采收柴胡、艾叶与止血三七入库。',
    regionId: 'mistfen_drying_sheds',
    npcSpeaker: '药材司库苏青蒿',
    tags: ['dried_herbs', 'medical_supply'],
    charterMeta: {
      charterType: 'apothecary_annual_retainer',
      issuerPolityId: 'neutral_mistfen_apothecary_coven',
      contractSeasonSpan: 'four_seasons',
      commodityTag: 'medicinal_herbs',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '与山民订保底收购价稳货源',
          skillOrCraft: 'CHA',
          dc: 12,
          outcomeZh: '采药户吃了定心丸不再挖绝幼苗，四季药材按节气源源不断送入药库。',
          worldFlagsSet: ['c8_chr_herbs_sustainable_pact'],
        },
        {
          approachType: 'life_skill',
          labelZh: '按药性分阴干蒸晒防虫蛀霉',
          skillOrCraft: '草药',
          dc: 14,
          outcomeZh: '炮制得法药香浓郁药效加倍，各大医馆纷纷追加明年包年定金。',
          worldFlagsSet: ['c8_chr_herbs_cured_properly'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '药箱夹放花椒樟木驱虫远运',
          skillOrCraft: 'WIS',
          dc: 11,
          outcomeZh: '历经暑热长途开箱无一虫眼，顺利拿满全年无瑕履约花红。',
          worldFlagsSet: ['c8_chr_herbs_camphor_packed'],
        },
      ],
    },
  },

  // 19. 新铁农具约
  {
    id: 'c8_chr_iron_farm_tool_charter',
    name: '新铁农具约',
    nameEn: 'Spring Plowshare Trade-In Charter',
    lore: '铜砧锻坊开春承接河谷十村的犁铧镰刀换新长单，可收农户旧废铁折价回炉，正缺巧匠帮工赶期。',
    regionId: 'copperanvil_plow_foundry',
    npcSpeaker: '农具炉头铁大锤',
    tags: ['farm_tools', 'scrap_trade_in'],
    charterMeta: {
      charterType: 'rural_tooling_exchange',
      issuerPolityId: 'commonwealth_copperanvil',
      contractSeasonSpan: 'late_winter_to_spring',
      commodityTag: 'forged_plowshares',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '排定十村巡回以旧换新集日',
          skillOrCraft: 'CHA',
          dc: 11,
          outcomeZh: '农户不必耽误春耕跑远路，村口当场称废铁补差价领走新镰刀。',
          worldFlagsSet: ['c8_chr_tools_circuit_market'],
        },
        {
          approachType: 'life_skill',
          labelZh: '熟铁包钢刃口淬火既韧且利',
          skillOrCraft: '锻造',
          dc: 14,
          outcomeZh: '新犁入土轻快不崩口，十村老农交口称赞并凑送新麦酒犒劳锻坊。',
          worldFlagsSet: ['c8_chr_tools_steel_edged'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '回程顺车载满各村废铁返炉',
          skillOrCraft: 'CON',
          dc: 12,
          outcomeZh: '去送新犁回拉废铁绝不空车，锻坊原料成本立省四成。',
          worldFlagsSet: ['c8_chr_tools_backhaul_scrap'],
        },
      ],
    },
  },

  // 20. 蜜蜡灯烛单
  {
    id: 'c8_chr_beeswax_candle_order',
    name: '蜜蜡灯烛单',
    nameEn: 'Smokeless Beeswax Taper Order',
    lore: '修道抄经院包年采购无烟纯蜂蜡长明烛，对脱杂质净度极严，山间蜂农正寻人协助滤蜡定模交货。',
    regionId: 'astral_scriptorium_gate',
    npcSpeaker: '司灯执事明烛',
    tags: ['beeswax_candles', 'scriptorium_supply'],
    charterMeta: {
      charterType: 'monastic_illumination_order',
      issuerPolityId: 'neutral_astral_monastic_order',
      contractSeasonSpan: 'full_year',
      commodityTag: 'purified_beeswax_tapers',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '撮合抄经院以古籍药方折烛款',
          skillOrCraft: 'CHA',
          dc: 12,
          outcomeZh: '蜂农除了现银还拿到实用百草防疫抄本，双方欣然订立五年长契。',
          worldFlagsSet: ['c8_chr_candles_codex_barter'],
        },
        {
          approachType: 'life_skill',
          labelZh: '沸水重融细麻三滤澄出金黄蜡',
          skillOrCraft: '炼金',
          dc: 13,
          outcomeZh: '点亮后火苗稳直毫无黑烟不熏古卷，执事当场加付上品净蜡奖金。',
          worldFlagsSet: ['c8_chr_candles_triple_filtered'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '竹筒分格凉夜发车防日晒软弯',
          skillOrCraft: 'WIS',
          dc: 12,
          outcomeZh: '晓行昼宿避开烈日，千支长烛笔直如初完好入库。',
          worldFlagsSet: ['c8_chr_candles_cool_hauled'],
        },
      ],
    },
  },

  // 21. 奶酪窖藏约
  {
    id: 'c8_chr_cellared_cheese_pact',
    name: '奶酪窖藏约',
    nameEn: 'Cave-Aged Wheel Cheese Pact',
    lore: '高地牧场将百轮硬质羊奶酪寄存岩洞冷窖熟化半年，需专人定期翻面擦盐防霉并按季分批送往酒馆。',
    regionId: 'morningstar_limestone_cellar',
    npcSpeaker: '守窖奶娘玛塔',
    tags: ['aged_cheese', 'cellar_craft'],
    charterMeta: {
      charterType: 'cellar_maturation_charter',
      issuerPolityId: 'kingdom_morningstar',
      contractSeasonSpan: 'six_months',
      commodityTag: 'aged_sheep_cheese',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '邀城中大酒馆先试吃订期货',
          skillOrCraft: 'CHA',
          dc: 12,
          outcomeZh: '五家酒馆掌柜尝过咸香酪芯当场付下定银，还未出窖便已销路无忧。',
          worldFlagsSet: ['c8_chr_cheese_futures_sold'],
        },
        {
          approachType: 'life_skill',
          labelZh: '盐水按旬擦洗结出金黄硬酪皮',
          skillOrCraft: '烹饪',
          dc: 13,
          outcomeZh: '百轮奶酪内里凝出诱人酪晶且无一霉变，卖出头等陈年高价。',
          worldFlagsSet: ['c8_chr_cheese_brine_rubbed'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '封堵岩洞鼠穴护守半年窖藏',
          skillOrCraft: 'DEX',
          dc: 12,
          outcomeZh: '铁丝网封死石隙绝了山鼠偷啃之患，百轮大酪分毫不损满额交割。',
          worldFlagsSet: ['c8_chr_cheese_cellar_ratproofed'],
        },
      ],
    },
  },

  // 22. 熏鱼军需单
  {
    id: 'c8_chr_smoked_fish_ration_bid',
    name: '熏鱼军需单',
    nameEn: 'Cold-Smoked Herring Ration Bid',
    lore: '边防巡路营招标耐放半年的果木冷熏海鱼干作巡逻口粮，渔村晒场正日夜赶工剖鱼熏烤凑齐头批货。',
    regionId: 'greyharbor_smoke_racks',
    npcSpeaker: '晒鱼场主海大娘',
    tags: ['smoked_fish', 'patrol_rations'],
    charterMeta: {
      charterType: 'garrison_ration_tender',
      issuerPolityId: 'kingdom_greyharbor_south',
      contractSeasonSpan: 'autumn_tender',
      commodityTag: 'applewood_smoked_herring',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '串联三村渔船统购海鱼压成本',
          skillOrCraft: 'CHA',
          dc: 12,
          outcomeZh: '渔获量大价稳，报价实惠质量过硬一举夺下巡路营全年军需标单。',
          worldFlagsSet: ['c8_chr_fish_fleet_pooled'],
        },
        {
          approachType: 'life_skill',
          labelZh: '果木锯末冷烟慢熏三昼夜脱腥',
          skillOrCraft: '烹饪',
          dc: 14,
          outcomeZh: '鱼肉紧实金亮咸香耐嚼，塞在鞍袋里半年不腐，深受巡骑喜爱。',
          worldFlagsSet: ['c8_chr_fish_applewood_smoked'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '架高防鸥网并押运干鱼抵边营',
          skillOrCraft: 'CON',
          dc: 13,
          outcomeZh: '既防住海鸥啄食晒架，又稳稳护送二十车熏鱼准时交入军需官手中。',
          worldFlagsSet: ['c8_chr_fish_garrison_delivered'],
        },
      ],
    },
  },

  // 23. 瓷器远洋约
  {
    id: 'c8_chr_porcelain_voyage_pact',
    name: '瓷器远洋约',
    nameEn: 'Celadon Teaware Sea-Freight Pact',
    lore: '青釉窑场接下外海群岛商船的薄胎茶具远洋定单，最怕海浪颠簸磕碰，亟需稻壳木箱防震装舱妙手。',
    regionId: 'greyharbor_export_wharf',
    npcSpeaker: '瓷商东家沈青釉',
    tags: ['celadon_porcelain', 'sea_trade'],
    charterMeta: {
      charterType: 'maritime_fragile_export',
      issuerPolityId: 'kingdom_greyharbor_south',
      contractSeasonSpan: 'monsoon_voyage',
      commodityTag: 'celadon_teaware',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '与海船长签零破损分红奖契',
          skillOrCraft: '查账',
          dc: 13,
          outcomeZh: '水手搬运人人轻拿轻放，到港开箱完好率创下码头新纪录。',
          worldFlagsSet: ['c8_chr_porcelain_crew_bonus_pact'],
        },
        {
          approachType: 'life_skill',
          labelZh: '湿豆芽拌稻壳填缝生根固瓷',
          skillOrCraft: '木工',
          dc: 14,
          outcomeZh: '豆根在稻壳间盘结成柔韧软垫紧紧裹住薄瓷，风浪再大亦无一磕裂。',
          worldFlagsSet: ['c8_chr_porcelain_sprout_cushioned'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '配装底舱吃水重心处压稳浪颠',
          skillOrCraft: 'WIS',
          dc: 13,
          outcomeZh: '重箱居中底舱摇晃最小，整船青瓷平安渡海换回满舱南洋香料。',
          worldFlagsSet: ['c8_chr_porcelain_ballast_stowed'],
        },
      ],
    },
  },

  // 24. 良种互换单
  {
    id: 'c8_chr_heirloom_seed_swap',
    name: '良种互换单',
    nameEn: 'Four-Realms Heirloom Seed Swap',
    lore: '四国农师行会发起跨区抗旱山麦与高产甜菜良种互换长约，需公正行脚客沿途封样试播并记录收成。',
    regionId: 'clockwork_agronomy_plot',
    npcSpeaker: '司农学士禾丰',
    tags: ['heirloom_seeds', 'agronomy_chronicle'],
    charterMeta: {
      charterType: 'inter_polity_agronomy_exchange',
      issuerPolityId: 'neutral_clockwork_relic_expedition',
      contractSeasonSpan: 'annual_cycle',
      commodityTag: 'heirloom_crop_seeds',
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '消除农庄顾虑促成四国换种会',
          skillOrCraft: 'CHA',
          dc: 12,
          outcomeZh: '四方农庄当面验芽互换良种，北地增收甜菜糖而南坡麦田更耐秋旱。',
          worldFlagsSet: ['c8_chr_seeds_four_realm_fair'],
        },
        {
          approachType: 'life_skill',
          labelZh: '温水浸种测准发芽率封签立档',
          skillOrCraft: '农牧',
          dc: 13,
          outcomeZh: '每袋良种皆附实测发芽成数铜签，农户按签下种成活率超九成五。',
          worldFlagsSet: ['c8_chr_seeds_germination_certified'],
        },
        {
          approachType: 'escort_logistics',
          labelZh: '陶瓮密封走旱路遍送四国农会',
          skillOrCraft: 'CON',
          dc: 13,
          outcomeZh: '历时两月踏遍四大产粮区交妥种瓮，大名被郑重记入风物编年首卷。',
          worldFlagsSet: ['c8_chr_seeds_circuit_completed'],
        },
      ],
    },
  },
]);

export const COMMISSION_NARRATIVE_ENTRIES = Object.freeze(
  RAW_COMMISSION_NARRATIVE_SPECS.map((spec, idx) => upgradeChronicleMastercraftEntry(createCommissionNarrativeEntry(spec, idx)))
);
