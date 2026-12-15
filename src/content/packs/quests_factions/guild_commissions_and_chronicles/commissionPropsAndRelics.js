/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/commissionPropsAndRelics.js
 * Part 1: 12 V2 sculpted grounded 3D micro-voxel guild charter signing desks, four-realm chronicle
 * racks, market ticker boards, caravan pass caskets (0.014m), workshop assay scales (0.015m),
 * octagonal bronze fishery tide chimes (0.016m, fish-bucket compliant <= 0.018m), and steles
 * (`category: 'prop' | 'relic'`, `domain: 'quests_factions'`).
 */

import {
  FactionTerritoryBase,
  InterconnectedSagaThreadNodeBase,
  IsekaiRelicAndGuildArtifactBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';
import {
  CHRONICLE_BLUEPRINTS,
  buildChronicleVisual,
  computeChronicleBoundsAndAudit,
  getChronicleDeclaredBudget,
} from './chronicleVoxelSculptor.js';
import { upgradeChronicleMastercraftEntry } from './mastercraftPart1.js';

function createChroniclePropOrRelicEntry(spec) {
  const category = spec.category || 'prop';
  const cap = ASSET_BUDGETS[category];
  const blueprint = CHRONICLE_BLUEPRINTS[spec.blueprintKey];
  const { bounds } = computeChronicleBoundsAndAudit(spec.blueprintKey, spec.id, spec.palette8);
  const {
    voxelSizeMeters,
    declaredPrimitives,
    declaredVertices,
    declaredDrawCalls,
  } = getChronicleDeclaredBudget(spec.blueprintKey, spec.palette8, spec.id);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_solid`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls,
    sharedMaterialKeys: blueprint.sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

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
    category,
    domain: 'quests_factions',
    baseClass: spec.baseClass,
    tags: Object.freeze(['guild_chronicle', 'slow_life_trade', ...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      return spec.buildInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildChronicleVisual(entry, spec.blueprintKey, spec.palette8, ctx);
    },
  });

  return entry;
}

function buildPropQuestInstance(spec) {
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
        worldPos: { x: 16, z: -12 },
        npcSpeaker: spec.npcSpeaker,
        propKind: spec.blueprintKey,
        sceneText: spec.lore,
        choices: spec.choices.map((ch, idx) => ({
          id: `${spec.id}_c${idx + 1}`,
          label: ch.labelZh,
          skill: ch.skill,
          dc: ch.dc,
          requiredTag: null,
          nextStageId: s2,
          setWorldFlags: [`${spec.id}_opt_${idx + 1}`],
          factionDeltas: {},
          xpReward: 75,
          goldReward: 20,
          itemRewardId: null,
          yieldsExhibitId: `exhibit_${spec.id}`,
          spawnCombatArchetypes: [],
          outcomeText: ch.outcomeZh,
        })),
      },
      {
        id: s2,
        title: `${spec.name}归档`,
        settlementId: spec.regionId,
        worldPos: { x: 18, z: -10 },
        npcSpeaker: spec.npcSpeaker,
        propKind: spec.blueprintKey,
        sceneText: '账册印章核验妥当，本次行商记录正式录入分舵名录。',
        choices: [
          {
            id: `${spec.id}_done_1`,
            label: '领妥契书凭条前往市集',
            skill: 'WIS',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_archived`],
            factionDeltas: {},
            xpReward: 40,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '分舵主事递来盖妥火漆的长约副卷。',
          },
          {
            id: `${spec.id}_done_2`,
            label: '抄录一份行情摘要备查',
            skill: 'INT',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_copied`],
            factionDeltas: {},
            xpReward: 45,
            goldReward: 10,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '随身手札添上了最新一季的四国货殖行情。',
          },
        ],
      },
    ],
  });
}

function buildPropFactionInstance(spec) {
  return new FactionTerritoryBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    bannerColorHex: spec.palette8[6],
    capitalSettlementId: spec.regionId,
    controlledSettlementIds: [spec.regionId],
    territoryCenters: [spec.territoryCenter],
    initialStanding: 12,
    allies: [],
    rivals: [],
    patrolRoutes: [
      {
        id: `${spec.id}_route`,
        label: `${spec.name}巡查线`,
        waypoints: [
          { x: spec.territoryCenter.x - 10, z: spec.territoryCenter.z },
          { x: spec.territoryCenter.x + 10, z: spec.territoryCenter.z + 8 },
        ],
        archetype: 'guild_trade_inspectors',
        unitCount: 3,
      },
    ],
    rankRewards: [
      { standingThreshold: 25, rewardId: `${spec.id}_seal`, titleZh: '免验通关印' },
      { standingThreshold: 50, rewardId: `${spec.id}_berth`, titleZh: '优先泊位牌' },
    ],
    philosophy: spec.lore,
  });
}

function buildPropSagaInstance(spec) {
  return new InterconnectedSagaThreadNodeBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    sagaArcId: 'saga_four_realms_trade_almanac',
    chapterOrder: spec.chapterOrder,
    anchorMedium: 'overworld_event',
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
      setFlags: { [`${spec.id}_consulted`]: true },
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
        targetNodeId: 'c8_chr_charter_signing_desk',
        targetMedium: 'settlement_npc_dialogue',
        targetLocationZh: '总商会签押台',
        connectionSummaryZh: '风物碑志所载农时物候正是跨季长约的定价依据。',
        deductionExhibitId: `exhibit_${spec.id}`,
      },
    ],
  });
}

function buildChronicleRelicInstance(spec) {
  return new IsekaiRelicAndGuildArtifactBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    artifactCategory: 'otherworld_hero_keepsake',
    requiredGuildPlateRank: spec.plateRank,
    appraisalDifficultyDc: spec.appraisalDc,
    requiresTrueSightEye: false,
    unidentifiedMask: {
      maskedNameZh: `旧封${spec.name}`,
      maskedLoreZh: spec.lore,
      apparentRarity: 'uncommon',
      disguisedStats: { weightKg: 3.2, buyPriceGp: 95, sellPriceGp: 60 },
      suspiciousAuraHintZh: '边角铜铭镌刻着总商会历任大掌柜的核验字号。',
    },
    revealedTrueState: {
      trueNameZh: spec.name,
      trueLoreZh: spec.lore,
      alignmentAspect: 'blessed',
      trueRarity: 'rare',
      trueStats: {
        weightKg: 3.0,
        buyPriceGp: spec.buyPriceGp,
        sellPriceGp: spec.sellPriceGp,
        maxEffectiveAc: 22,
        saveDc: 15,
      },
      passivePowers: [spec.passivePowerZh],
      cursePenalty: null,
      curseRemovalRitualId: null,
      dimensionalCarryBonusKg: 0,
      spatialSlotBonus: 0,
      otherworldInscriptionZh: spec.inscriptionZh,
    },
  });
}

const RAW_COMMISSION_PROP_SPECS = Object.freeze([
  // 01. 长约签押台
  {
    id: 'c8_chr_charter_signing_desk',
    name: '长约签押台',
    nameEn: 'Guild Long-Charter Signing Desk',
    lore: '总商会分舵厚橡木签押高台，台面整齐压着跨季供货黄麻长约与红泥火漆铜章，账房正核对定银。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'charter_signing_desk',
    regionId: 'morningstar_merchant_hall',
    npcSpeaker: '商会司契老周',
    tags: ['charter_desk', 'contract_signing'],
    palette8: [0x6e6a63, 0x6b4b32, 0x473120, 0x4b6b42, 0xefe3c6, 0xc9963e, 0xc42428, 0x8d5b3c],
    buildInstance: buildPropQuestInstance,
    choices: [
      { labelZh: '逐条核验违约赔付细则', skill: 'INT', dc: 12, outcomeZh: '司契老周赞你眼明心细，主动补上天灾顺延免责附款。' },
      { labelZh: '凭行会铭牌担保免押金', skill: 'CHA', dc: 13, outcomeZh: '老周验过你的履约声望，爽快免去两成定银押款。' },
      { labelZh: '认领加急车队护运附单', skill: 'CON', dc: 12, outcomeZh: '除基础货殖分成外，额外拿下一笔护途补贴银。' },
    ],
  },

  // 02. 风物编年架
  {
    id: 'c8_chr_realm_chronicle_rack',
    name: '风物编年架',
    nameEn: 'Four-Realms Gazetteer Scroll Rack',
    lore: '考工分馆的四格胡桃木编年书架，分门别类插满四国物产志与岁时风土卷轴，供行商查阅各地市况。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    blueprintKey: 'chronicle_scroll_rack',
    regionId: 'clockwork_archive_annex',
    chapterOrder: 1,
    tags: ['chronicle_rack', 'lore_codex'],
    palette8: [0x635f59, 0x5c3e28, 0x3b2718, 0x4b6944, 0xeadbc0, 0xc7923b, 0xa8322c, 0x3b5c78],
    buildInstance: buildPropSagaInstance,
  },

  // 03. 粮价行情牌
  {
    id: 'c8_chr_grain_price_board',
    name: '粮价行情牌',
    nameEn: 'Covered Grain Market Ticker Board',
    lore: '粮市口立着带防雨木檐的行情挂牌架，每日清晨由牙行挂出新麦、黑豆与干草的四国集市官定均价。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'grain_ticker_board',
    regionId: 'morningstar_grain_square',
    npcSpeaker: '牙行报牌员阿算',
    tags: ['price_board', 'grain_market'],
    palette8: [0x696e75, 0x6e4d33, 0x45301f, 0x4d6e42, 0xf2e6cc, 0xd19d41, 0xc22b2b, 0x486b5c],
    buildInstance: buildPropQuestInstance,
    choices: [
      { labelZh: '推算南北麦价差额套利', skill: 'INT', dc: 13, outcomeZh: '精准锁定北境秋麦缺口，提前订下低价仓单稳赚差价。' },
      { labelZh: '请牙行伙计留心急售粮船', skill: 'CHA', dc: 11, outcomeZh: '伙计透风刚到一船急需现银的河谷好麦，价格极公道。' },
      { labelZh: '替粮市纠察哄抬物价粮贩', skill: 'WIS', dc: 13, outcomeZh: '当场抓出改写粉笔牌的投机客，获牙行颁予平价优先签。' },
    ],
  },

  // 04. 行商路引匣 (0.014m tabletop relic casket)
  {
    id: 'c8_chr_caravan_pass_casket',
    name: '行商路引匣',
    nameEn: 'Brass-Bound Caravan Permit Casket',
    lore: '樟木内衬黄铜包角的四国通商路引扁匣，盒盖嵌着防伪双穗纹章，内格收纳各地关津完税火漆凭条。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    blueprintKey: 'caravan_pass_strongbox',
    plateRank: 'C',
    appraisalDc: 14,
    buyPriceGp: 220,
    sellPriceGp: 154,
    passivePowerZh: '过四国边境税卡时出示完税路引可免除重复查箱耽搁',
    inscriptionZh: '四国通商联席会核发字号',
    tags: ['relic_casket', 'trade_permit'],
    palette8: [0x5e5a54, 0x734b2f, 0x7d2929, 0x496941, 0xf0e2c4, 0xd4a145, 0xc9242b, 0xb88635],
    buildInstance: buildChronicleRelicInstance,
  },

  // 05. 工坊验货秤 (0.015m tabletop brass balance scale)
  {
    id: 'c8_chr_workshop_assay_scale',
    name: '工坊验货秤',
    nameEn: 'Guild Assay Brass Balance Scale',
    lore: '铁匠与织坊共用的双臂黄铜验货台秤，底座码着州府校刻的标准青铜法码，斤两成色一称便知分晓。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'guild_assay_steelyard',
    regionId: 'copperanvil_assay_yard',
    npcSpeaker: '司秤老匠鲁准',
    tags: ['assay_scale', 'quality_check'],
    palette8: [0x575c63, 0x664933, 0x3f2d1f, 0x476642, 0xe8dcc4, 0xc9963b, 0xb8332a, 0xd9b45b],
    buildInstance: buildPropQuestInstance,
    choices: [
      { labelZh: '用标准法码复核铜锭成色', skill: 'INT', dc: 12, outcomeZh: '挑出三块掺铅次品锭，保住工坊整批订单信誉。' },
      { labelZh: '调校磨损刀口恢复秤梁灵敏', skill: 'DEX', dc: 13, outcomeZh: '老司秤大喜过望，赠你一套随身便携校秤小铜码。' },
      { labelZh: '公证买卖双方足秤交割', skill: 'CHA', dc: 11, outcomeZh: '双方满意按手印成交，各付一份公证茶资谢你。' },
    ],
  },

  // 06. 农时节气碑
  {
    id: 'c8_chr_solar_almanac_stele',
    name: '农时节气碑',
    nameEn: 'Solar-Term Gnomon Almanac Stele',
    lore: '田垄十字口竖立的青石节气圭表碑，碑顶伸出测影铜针，碑身细刻二十四农时播种与防霜要诀。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    blueprintKey: 'seasonal_almanac_stele',
    regionId: 'morningstar_farmland_cross',
    chapterOrder: 2,
    tags: ['almanac_stele', 'farming_calendar'],
    palette8: [0x636b68, 0x7a8580, 0x4d5753, 0x467044, 0xe8dec3, 0xc79642, 0xb83a2c, 0x6ec2a8],
    buildInstance: buildPropSagaInstance,
  },

  // 07. 渔汛报潮钟 (Dedicated 0.016m octagonal bronze tide chime blueprint, fish-bucket <= 0.018m)
  {
    id: 'c8_chr_tidal_fishery_chime',
    name: '渔汛报潮钟',
    nameEn: 'Octagonal Bronze Fishery Tide Chime',
    lore: '海港渔会悬在石梁架上的八角青铜报潮钟，钟腹刻着大潮鱼群洄游节律，钟鸣三响便是开海吉时。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    blueprintKey: 'tidal_fishery_chime',
    plateRank: 'C',
    appraisalDc: 15,
    buyPriceGp: 250,
    sellPriceGp: 175,
    passivePowerZh: '辨识潮汐钟音可提前预判近海风浪与渔汛丰收泊位',
    inscriptionZh: '灰港渔业公所顺风吉铭',
    tags: ['relic_chime', 'tidal_fishery'],
    palette8: [0x4c5861, 0x5f6e78, 0x374147, 0x3d6e5c, 0x62c4b0, 0x478c7e, 0xc7432e, 0xd4a54a],
    buildInstance: buildChronicleRelicInstance,
  },

  // 08. 酒庄品鉴牌
  {
    id: 'c8_chr_winery_tasting_placard',
    name: '酒庄品鉴牌',
    nameEn: 'Orchard Winery Vintage Placard Rack',
    lore: '河谷果酒庄门前的雕花橡木品鉴立架，木牌详列各年份窖藏酸甜风味与整桶预订行情。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    blueprintKey: 'chronicle_scroll_rack',
    regionId: 'morningstar_orchard_cellar',
    npcSpeaker: '酿酒师老巴特',
    tags: ['winery_placard', 'vintage_trade'],
    palette8: [0x665c54, 0x73442d, 0x4a291a, 0x526e42, 0xf2e3c6, 0xc9943e, 0x9e2432, 0x6e354b],
    buildInstance: buildPropQuestInstance,
    choices: [
      { labelZh: '细品酸度挑出适远运佳酿', skill: 'WIS', dc: 12, outcomeZh: '选定单宁厚实的橡木桶陈酿，长途颠簸亦不败味。' },
      { labelZh: '签下秋后新果酒包销定单', skill: 'CHA', dc: 13, outcomeZh: '庄主以八五折批出十桶份额，并附赠两瓶冰苹果酒。' },
      { labelZh: '帮酒窖加固松动铁桶箍圈', skill: 'STR', dc: 12, outcomeZh: '抢在渗酒前箍紧三只大桶，获庄主重谢窖藏样品。' },
    ],
  },

  // 09. 牧场契约桩
  {
    id: 'c8_chr_pasture_charter_post',
    name: '牧场契约桩',
    nameEn: 'Steppe Pasture Ear-Tag Charter Post',
    lore: '草甸交界处钉满牧群耳标铜牌的硬木契约桩，记录着各家牧户春夏季轮牧草场与剪毛交货定额。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    blueprintKey: 'grain_ticker_board',
    regionId: 'steppe_meadow_boundary',
    territoryCenter: { x: -62, z: 38, radius: 56 },
    tags: ['pasture_post', 'wool_charter'],
    palette8: [0x6e685c, 0x785638, 0x4d3622, 0x5c7542, 0xede0c5, 0xc7923a, 0xb83828, 0x3f6982],
    buildInstance: buildPropFactionInstance,
  },

  // 10. 盐道里程石
  {
    id: 'c8_chr_salt_road_milestone',
    name: '盐道里程石',
    nameEn: 'Coastal Salt-Pike Granite Milestone',
    lore: '沿海盐道每隔十里安放的花岗岩里程矮碑，侧面凿有饮马石槽指向与最近歇脚骡马店距离。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    blueprintKey: 'seasonal_almanac_stele',
    regionId: 'greyharbor_salt_highway',
    chapterOrder: 3,
    tags: ['milestone_stele', 'salt_road'],
    palette8: [0x757980, 0x8d9299, 0x595d63, 0x496b4e, 0xedf0f2, 0xb88b3e, 0xc2382b, 0x4c788c],
    buildInstance: buildPropSagaInstance,
  },

  // 11. 海港报关台
  {
    id: 'c8_chr_harbor_customs_counter',
    name: '海港报关台',
    nameEn: 'Greyharbor Quay Customs Manifest Desk',
    lore: '灰港码头石砌报关验单台，盐风吹得舱单木夹啪啪轻响，税吏正持黄铜铅封钳逐箱核验远洋货单。',
    category: 'prop',
    baseClass: 'FactionTerritoryBase',
    blueprintKey: 'charter_signing_desk',
    regionId: 'greyharbor_customs_quay',
    territoryCenter: { x: 84, z: 66, radius: 52 },
    tags: ['customs_desk', 'maritime_manifest'],
    palette8: [0x58636b, 0x524234, 0x362b22, 0x3d6957, 0xebe1c8, 0xc49441, 0xb8292f, 0x365f7a],
    buildInstance: buildPropFactionInstance,
  },

  // 12. 百工名录碑
  {
    id: 'c8_chr_hundred_crafts_stele',
    name: '百工名录碑',
    nameEn: 'Hundred-Crafts Master Honor Roll Stele',
    lore: '百工行馆门前镌满良匠字号的墨石名录碑，凡连续三年履约无瑕的作坊皆可在此添刻金漆堂号。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    blueprintKey: 'seasonal_almanac_stele',
    plateRank: 'B',
    appraisalDc: 16,
    buyPriceGp: 320,
    sellPriceGp: 224,
    passivePowerZh: '拓印百工金漆堂号可在四大主城匠作铺享有长约议价优待',
    inscriptionZh: '四国百工联席金漆信誉录',
    tags: ['relic_stele', 'artisan_honor_roll'],
    palette8: [0x2e3138, 0x3f434d, 0x1f2126, 0x426649, 0xf2d06b, 0xd4a23e, 0xc42828, 0xfae6a3],
    buildInstance: buildChronicleRelicInstance,
  },
]);

export const COMMISSION_PROP_AND_RELIC_ENTRIES = Object.freeze(
  RAW_COMMISSION_PROP_SPECS.map((spec) => upgradeChronicleMastercraftEntry(createChroniclePropOrRelicEntry(spec)))
);
