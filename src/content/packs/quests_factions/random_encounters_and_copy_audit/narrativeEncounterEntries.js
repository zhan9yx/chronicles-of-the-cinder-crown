/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/narrativeEncounterEntries.js
 * Group B: 16 pure-data multi-branch random world encounter narrative graphs
 * (`category: 'narrative'`, `domain: 'quests_factions'`, `QuestChainGraphBase` &
 * `InterconnectedSagaThreadNodeBase`).
 *
 * Every entry obeys:
 * - Short human title: 2-6 Chinese characters, zero punctuation/AI cliches.
 * - Crisp roadside observation lore: 25-60 characters.
 * - 100% original worldbuilding (0 external IP proper nouns).
 * - Structured `encounterTemplate` with >= 3 distinct human-spoken approach branches.
 */

import {
  InterconnectedSagaThreadNodeBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildNarrativeDataOnlyHandle,
  freezeEncounterTemplate,
} from './encounterPropSculptor.js';
import { upgradeEncounterPart1Entry } from './mastercraftPart1.js';
import { upgradeEncounterPart2Entry } from './mastercraftPart2.js';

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

function createNarrativeEncounterEntry(spec) {
  const encounterTemplate = freezeEncounterTemplate(spec.encounterTemplate);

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
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'narrative',
    domain: 'quests_factions',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: ZERO_BOUNDS,
    colliders: Object.freeze([]),
    budget: NARRATIVE_BUDGET,
    iconRecipe,
    encounterTemplate,
    createInstance() {
      const instance =
        spec.baseClass === 'InterconnectedSagaThreadNodeBase'
          ? buildNarrativeSagaInstance(spec)
          : buildNarrativeQuestInstance(spec, encounterTemplate);
      instance.encounterTemplate = encounterTemplate;
      return instance;
    },
    buildVisual() {
      return buildNarrativeDataOnlyHandle(entry);
    },
  });

  return entry;
}

function buildNarrativeQuestInstance(spec, encounterTemplate) {
  const stage1 = `${spec.id}_s1`;
  const stage2 = `${spec.id}_s2`;
  const choices = encounterTemplate.branches.map((br) => ({
    id: br.branchId,
    label: br.labelZh,
    skill: br.checkAbility,
    dc: br.dc,
    requiredTag: null,
    nextStageId: stage2,
    setWorldFlags: [`${spec.id}_${br.branchId}`],
    factionDeltas: {},
    xpReward: 60 + encounterTemplate.minPartyLevel * 20,
    goldReward: 12 + encounterTemplate.minPartyLevel * 6,
    itemRewardId: null,
    yieldsExhibitId: `exhibit_${spec.id}`,
    spawnCombatArchetypes: [],
    outcomeText: br.outcomeSummaryZh,
  }));

  return new QuestChainGraphBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    regionId: spec.regionId || 'morningstar_trade_road',
    factionId: 'c2_qf_faction_wayfarer_cartographer_guild',
    recommendedLevel: encounterTemplate.minPartyLevel,
    prerequisiteFlags: [],
    linkedQuestIds: [],
    yieldsExhibitIds: [`exhibit_${spec.id}`],
    startStageId: stage1,
    stages: [
      {
        id: stage1,
        title: spec.name,
        settlementId: spec.regionId || 'morningstar_trade_road',
        worldPos: { x: -24, z: 18 },
        npcSpeaker: spec.npcSpeaker || '旅途偶遇者',
        propKind: 'narrative_event',
        sceneText: spec.lore,
        choices,
      },
      {
        id: stage2,
        title: `${spec.name}余波`,
        settlementId: spec.regionId || 'morningstar_trade_road',
        worldPos: { x: -22, z: 20 },
        npcSpeaker: spec.npcSpeaker || '旅途偶遇者',
        propKind: 'narrative_event',
        sceneText: '偶遇之事尘埃落定，队伍整理行装继续踏上旅途。',
        choices: [
          {
            id: `${spec.id}_record_log`,
            label: '将此番见闻记入行旅手札备查',
            skill: 'INT',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_logged`],
            factionDeltas: {},
            xpReward: 45,
            goldReward: 10,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '手札上多了一页详实的风土与路况笔记。',
          },
          {
            id: `${spec.id}_move_on`,
            label: '趁天光尚早加快脚步赶往下一驿站',
            skill: 'CON',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_departed`],
            factionDeltas: {},
            xpReward: 40,
            goldReward: 12,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '队伍步伐轻快，赶在日落前抵达了平坦大道。',
          },
        ],
      },
    ],
  });
}

function buildNarrativeSagaInstance(spec) {
  return new InterconnectedSagaThreadNodeBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    sagaArcId: 'saga_roadside_rumor_threads',
    chapterOrder: spec.chapterOrder || 3,
    anchorMedium: 'overworld_event',
    regionOrStratumId: spec.regionId || 'morningstar_trade_road',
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
      setFlags: { [`${spec.id}_witnessed`]: true },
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
        targetNodeId: 'c6_enc_bard_campfire',
        targetMedium: 'overworld_event',
        targetLocationZh: '岔路诗人篝火',
        connectionSummaryZh: '旅途偶遇的人事在游吟乐师口中亦有印证。',
        deductionExhibitId: `exhibit_${spec.id}`,
      },
    ],
  });
}

const RAW_NARRATIVE_ENCOUNTER_SPECS = Object.freeze([
  // 17. 迷路旅人
  {
    id: 'c6_enc_lost_wayfarer',
    name: '迷路旅人',
    nameEn: 'Lost Roadside Wayfarer',
    lore: '岔路口坐着一名靴底磨穿的年轻行脚客，手里攥着被雨水洇湿的半张手绘地图，正苦恼该往哪边走。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'morningstar_fork_meadow',
    npcSpeaker: '行脚青年林恩',
    tags: ['random_encounter', 'narrative_event', 'wayfarer', 'navigation'],
    encounterTemplate: {
      encounterType: 'traveler_aid',
      biomeTags: ['meadow_crossroads', 'farmland_road'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 2,
      triggerWeight: 20,
      branches: [
        {
          branchId: 'redraw_dry_route',
          labelZh: '借罗盘替他补画清晰路线并指明近道',
          checkAbility: 'WIS',
          dc: 11,
          outcomeSummaryZh: '青年千恩万谢，回赠一包耐嚼风干牛肉与邻镇集市行情消息。',
          rewardTags: ['dried_jerky', 'market_price_tip'],
        },
        {
          branchId: 'escort_to_next_inn',
          labelZh: '顺路带他同行一程护送到前方驿店',
          checkAbility: 'CON',
          dc: 11,
          outcomeSummaryZh: '抵达驿店后他家里掌柜迎出，爽快免去你全队今晚的宿费。',
          rewardTags: ['free_inn_lodging', 'gold_small'],
        },
        {
          branchId: 'sell_spare_map_sheet',
          labelZh: '按公道价卖他一份备用羊皮路引图',
          checkAbility: 'CHA',
          dc: 12,
          outcomeSummaryZh: '青年如获至宝掏出银币买下地图，双方欢喜别过。',
          rewardTags: ['gold_small'],
        },
      ],
    },
  },

  // 18. 逃亡学徒
  {
    id: 'c6_enc_runaway_apprentice',
    name: '逃亡学徒',
    nameEn: 'Runaway Clockwork Apprentice',
    lore: '草垛后缩着个穿焦痕皮围裙的少年学徒，怀里紧抱一只黄铜齿轮匣，听见马蹄声便紧张地往阴影里躲。',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    regionId: 'clockwork_outskirt_lane',
    chapterOrder: 3,
    tags: ['random_encounter', 'narrative_event', 'apprentice', 'clockwork'],
    encounterTemplate: {
      encounterType: 'moral_choice',
      biomeTags: ['farmland_haystack', 'guild_outskirt'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 5,
      triggerWeight: 13,
      branches: [
        {
          branchId: 'hear_out_and_shelter',
          labelZh: '递上干粮温言询问他抱匣出逃的缘由',
          checkAbility: 'CHA',
          dc: 12,
          outcomeSummaryZh: '原来苛刻工头想霸占他改良的擒纵簧，少年感激赠你一枚精密发条芯。',
          rewardTags: ['precision_mainspring', 'artisan_contact'],
        },
        {
          branchId: 'inspect_gearbox_craft',
          labelZh: '打开黄铜匣查验结构帮他挑出卡齿毛病',
          checkAbility: 'INT',
          dc: 14,
          outcomeSummaryZh: '一针见血点破齿轮偏心误差，少年大喜，送你全套便携修表小螺丝刀。',
          rewardTags: ['tinker_tool_roll', 'craft_xp'],
        },
        {
          branchId: 'mediate_guild_return',
          labelZh: '陪他回考工坊找公正长老见证署名归属',
          checkAbility: 'WIS',
          dc: 13,
          outcomeSummaryZh: '长老当众登记少年发明专利并发给见证人礼金，工头灰头土脸受罚。',
          rewardTags: ['guild_witness_gold', 'clockwork_voucher'],
        },
      ],
    },
  },

  // 19. 受伤猎犬
  {
    id: 'c6_enc_wounded_hound',
    name: '受伤猎犬',
    nameEn: 'Thorn-Lamed Hunting Hound',
    lore: '灌木旁趴着一条后腿扎进荆棘刺的灰毛猎犬，脖颈铜铃刻着邻村猎户姓氏，见人靠近低声呜咽求助。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'emerald_bough_thicket',
    npcSpeaker: '灰毛猎犬与寻犬猎户',
    tags: ['random_encounter', 'narrative_event', 'animal_aid', 'hound'],
    encounterTemplate: {
      encounterType: 'wildlife_interaction',
      biomeTags: ['forest_edge', 'scrub_woodland'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 3,
      triggerWeight: 17,
      branches: [
        {
          branchId: 'soothe_and_pull_thorn',
          labelZh: '先喂肉干安抚再轻手拔除毒刺包扎',
          checkAbility: 'WIS',
          dc: 12,
          outcomeSummaryZh: '猎犬亲昵蹭手并在前方引路，带你刨出一窝藏在树根下的野松露。',
          rewardTags: ['wild_truffles', 'hound_guide_bonus'],
        },
        {
          branchId: 'blow_whistle_find_owner',
          labelZh: '摇响铜铃吹哨唤来正在林中急寻的猎户',
          checkAbility: 'CON',
          dc: 10,
          outcomeSummaryZh: '老猎户见爱犬无恙大松一口气，硬塞给你一束精制羽箭与熏鹿肉。',
          rewardTags: ['fletched_arrows', 'smoked_venison'],
        },
        {
          branchId: 'apply_herbal_poultice',
          labelZh: '捣碎路边车前草敷住伤口消肿止血',
          checkAbility: 'INT',
          dc: 11,
          outcomeSummaryZh: '草药立竿见影，猎犬欢跳着叼来一只林间遗落的铜扣皮护腕报恩。',
          rewardTags: ['leather_bracer_find', 'herbalism_xp'],
        },
      ],
    },
  },

  // 20. 假药游贩
  {
    id: 'c6_enc_quack_potion_hawker',
    name: '假药游贩',
    nameEn: 'Brick-Dust Quack Apothecary',
    lore: '花哨木箱挑夫站在村口吹嘘祖传万能红药水，围观农夫正要掏钱，药瓶底下却沉着可疑的红砖粉渣。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'morningstar_hamlet_gate',
    npcSpeaker: '游方药贩贾斯帕',
    tags: ['random_encounter', 'narrative_event', 'charlatan', 'alchemy'],
    encounterTemplate: {
      encounterType: 'town_edge_fraud',
      biomeTags: ['village_outskirt', 'farmland_road'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 15,
      branches: [
        {
          branchId: 'expose_sediment_test',
          labelZh: '滴入白醋当众验出红砖渣替农夫止损',
          checkAbility: 'INT',
          dc: 12,
          outcomeSummaryZh: '游贩抱头鼠窜丢下药箱，底层暗格里倒有两瓶真材实料的止血药膏。',
          rewardTags: ['healing_salve', 'villager_thanks_basket'],
        },
        {
          branchId: 'corner_and_fine_hawker',
          labelZh: '私下按住药贩肩膀逼他交出真药赔罪',
          checkAbility: 'CHA',
          dc: 13,
          outcomeSummaryZh: '游贩连声求饶，不仅退还村民铜钱，还乖乖奉上几瓶正牌解毒剂封口。',
          rewardTags: ['antitoxin_vials', 'gold_small'],
        },
        {
          branchId: 'haul_to_village_constable',
          labelZh: '一把揪住扁担将人带去村里保长处发落',
          checkAbility: 'STR',
          dc: 12,
          outcomeSummaryZh: '保长按乡规罚没假药摊并奖你捉骗赏钱，村里杂货铺也给你熟客价。',
          rewardTags: ['constable_bounty_coins', 'village_shop_discount'],
        },
      ],
    },
  },

  // 21. 醉酒佣兵
  {
    id: 'c6_enc_drunken_mercenary',
    name: '醉酒佣兵',
    nameEn: 'Tipsy Pavilion Veteran',
    lore: '路亭长凳上歪坐着满身酒气的老佣兵，腰间挂着成色不俗的战利短剑，正拉着过路人吹嘘地宫旧事。',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    regionId: 'ironthorn_way_pavilion',
    chapterOrder: 4,
    tags: ['random_encounter', 'narrative_event', 'mercenary', 'labyrinth_tip'],
    encounterTemplate: {
      encounterType: 'roadside_social',
      biomeTags: ['trade_road', 'border_highland'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 3,
      triggerWeight: 16,
      branches: [
        {
          branchId: 'arm_wrestle_for_dagger',
          labelZh: '拍桌陪他掰一局手腕赢他腰间短剑',
          checkAbility: 'STR',
          dc: 14,
          outcomeSummaryZh: '老佣兵憋红脸败下阵来，哈哈大笑着解下精钢短剑认赌服输。',
          rewardTags: ['fine_steel_dirk', 'warrior_respect'],
        },
        {
          branchId: 'brew_sober_tea_listen',
          labelZh: '煮一壶浓薄荷醒酒茶套出地宫暗门位置',
          checkAbility: 'WIS',
          dc: 12,
          outcomeSummaryZh: '热茶下肚他清醒不少，感激之余画出浅层地宫一间藏宝储藏室草图。',
          rewardTags: ['labyrinth_cache_sketch', 'tactical_advice'],
        },
        {
          branchId: 'toast_and_swap_stories',
          labelZh: '举酒囊碰杯顺着话头哄他讲魔物破绽',
          checkAbility: 'CHA',
          dc: 11,
          outcomeSummaryZh: '老兵兴致大发，把多年对付重甲魔物的敲击弱点倾囊相授。',
          rewardTags: ['monster_weakness_notes', 'combat_xp'],
        },
      ],
    },
  },

  // 22. 夜半狼群
  {
    id: 'c6_enc_midnight_wolf_pack',
    name: '夜半狼群',
    nameEn: 'Night-Fog Prowling Wolf Pack',
    lore: '夜雾林道两侧亮起数对幽绿兽瞳，饥饿灰狼借着灌木掩护呈半月包抄，领头老狼死死盯着队伍行囊。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'ironthorn_pine_hollow',
    npcSpeaker: '夜巡领队',
    tags: ['random_encounter', 'narrative_event', 'wolf_pack', 'night_ambush'],
    encounterTemplate: {
      encounterType: 'predator_ambush',
      biomeTags: ['pine_forest', 'highland_barrens'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 3,
      triggerWeight: 18,
      branches: [
        {
          branchId: 'flare_pine_resin_torch',
          labelZh: '撒一把松香粉进火把炸出炽烈火墙驱狼',
          checkAbility: 'INT',
          dc: 13,
          outcomeSummaryZh: '爆燃火光吓得群狼夹尾退散，林间石台上还捡到前人遗落的银扣猎袋。',
          rewardTags: ['safe_camp_night', 'hunter_pouch'],
        },
        {
          branchId: 'snipe_alpha_foreleg',
          labelZh: '挽弓瞄准头狼前爪石地一箭震慑狼群',
          checkAbility: 'DEX',
          dc: 14,
          outcomeSummaryZh: '铁簇擦爪钉入冻土火星四溅，头狼低嚎一声带着狼群退入深林。',
          rewardTags: ['combat_xp', 'intact_rations'],
        },
        {
          branchId: 'shield_wall_counter',
          labelZh: '结成背靠背圆阵迎击扑上的饿狼',
          checkAbility: 'STR',
          dc: 14,
          outcomeSummaryZh: '木盾重击接连掀翻两头先锋灰狼，斩获完整狼皮与狼牙战利品。',
          rewardTags: ['grey_wolf_pelts', 'wolf_fangs'],
        },
      ],
    },
  },

  // 23. 悬崖采药人
  {
    id: 'c6_enc_cliff_herb_picker',
    name: '悬崖采药人',
    nameEn: 'Cliff-Ledge Stranded Herbalist',
    lore: '峭壁半腰传来急促呼喊，采药汉子的腰绳磨断了一股，脚尖勉强踩住岩缝，背篓里装满刚采的石斛。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'astral_crag_footpath',
    npcSpeaker: '采药人阿青',
    tags: ['random_encounter', 'narrative_event', 'cliff_rescue', 'herbs'],
    encounterTemplate: {
      encounterType: 'cliff_rescue',
      biomeTags: ['rocky_crag', 'mountain_pass'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 14,
      branches: [
        {
          branchId: 'anchor_rope_haul_up',
          labelZh: '麻绳拴紧松根合力拉人上崖',
          checkAbility: 'STR',
          dc: 13,
          outcomeSummaryZh: '采药人连人带篓平安获救，精选出三株年份最足的金钗石斛塞给你。',
          rewardTags: ['rare_cliff_dendrobium', 'herbalist_gratitude'],
        },
        {
          branchId: 'free_climb_spot_assist',
          labelZh: '攀下岩台扣牢铁钩引路攀回',
          checkAbility: 'DEX',
          dc: 14,
          outcomeSummaryZh: '不仅稳妥带人脱险，还顺手采到岩缝深处的一株雪顶灵芝。',
          rewardTags: ['snowcrest_lingzhi', 'rare_cliff_dendrobium'],
        },
        {
          branchId: 'spot_ledge_footholds',
          labelZh: '看准崖缝落脚点指挥横移脱困',
          checkAbility: 'WIS',
          dc: 12,
          outcomeSummaryZh: '采药人顺着你指的落脚点平安落地，分你半篓草药并告知山间药泉位置。',
          rewardTags: ['medicinal_herb_bundle', 'spring_waypoint'],
        },
      ],
    },
  },

  // 24. 搁浅货舢板
  {
    id: 'c6_enc_stranded_cargo_skiff',
    name: '搁浅货舢板',
    nameEn: 'Mudflat Stranded Cargo Skiff',
    lore: '退潮泥滩上卡着一艘满载陶罐的平底舢板，老艄公拄篙发愁，再等半个时辰涨潮大浪怕要拍碎船底。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'greyharbor_tidal_flat',
    npcSpeaker: '老艄公海生',
    tags: ['random_encounter', 'narrative_event', 'coastal_skiff', 'salvage'],
    encounterTemplate: {
      encounterType: 'coastal_assistance',
      biomeTags: ['coastal_marsh', 'tidal_beach'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 15,
      branches: [
        {
          branchId: 'lay_plank_rollers',
          labelZh: '垫入圆木滚杠趁泥滑把船推进深水沟',
          checkAbility: 'INT',
          dc: 12,
          outcomeSummaryZh: '巧借滚杠省力入水，老艄公高兴地搬出两坛封口虾酱与银钱相谢。',
          rewardTags: ['spiced_shrimp_paste', 'gold_small'],
        },
        {
          branchId: 'shoulder_heave_hull',
          labelZh: '挽起裤腿跳进泥滩喊号子硬推船尾脱浅',
          checkAbility: 'STR',
          dc: 14,
          outcomeSummaryZh: '一身泥点换来小船顺利浮起，老艄公许诺下次渡海峡免费载你一程。',
          rewardTags: ['ferry_free_ticket', 'gold_small'],
        },
        {
          branchId: 'unload_jars_relay',
          labelZh: '排人链卸空陶罐待船浮再装',
          checkAbility: 'CON',
          dc: 12,
          outcomeSummaryZh: '一罐未碎稳妥保住整船海货，还在泥滩顺手捡到几颗饱满海珍珠。',
          rewardTags: ['tidal_pearls', 'preserved_olives'],
        },
      ],
    },
  },

  // 25. 偷粮地精哨
  {
    id: 'c6_enc_grain_thief_goblin',
    name: '偷粮地精哨',
    nameEn: 'Culvert Grain-Thief Goblins',
    lore: '麦田边的排水暗沟里探出两只绿皮尖耳脑袋，几只矮小地精正拖着偷来的麦袋往荆棘丛深处钻去。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'morningstar_south_fields',
    npcSpeaker: '守田农夫罗宾',
    tags: ['random_encounter', 'narrative_event', 'goblin_pest', 'farmland'],
    encounterTemplate: {
      encounterType: 'pest_skirmish',
      biomeTags: ['farmland_road', 'scrub_woodland'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 2,
      triggerWeight: 19,
      branches: [
        {
          branchId: 'block_culvert_net',
          labelZh: '绕去暗沟另一头张开麻袋瓮中捉鳖',
          checkAbility: 'DEX',
          dc: 12,
          outcomeSummaryZh: '三只地精一头撞进网兜，丢下全部赃物与攒满亮闪闪银扣的小布袋。',
          rewardTags: ['recovered_grain_reward', 'shiny_trinket_pouch'],
        },
        {
          branchId: 'clang_shield_scare',
          labelZh: '猛敲铁盾发出巨响吓得贼群弃粮逃窜',
          checkAbility: 'CHA',
          dc: 11,
          outcomeSummaryZh: '胆小地精摔了个嘴啃泥狼狈逃走，农夫赶来送上热腾腾的新烤麦饼。',
          rewardTags: ['fresh_wheat_flatbread', 'gold_small'],
        },
        {
          branchId: 'trail_to_thorn_stash',
          labelZh: '故意放长线悄悄尾随摸清它们的藏赃窝',
          checkAbility: 'WIS',
          dc: 13,
          outcomeSummaryZh: '一举端掉荆棘窝棚，除找回麦袋外还起出它们偷藏的铜壶与钱币。',
          rewardTags: ['goblin_hoard_coins', 'brass_kettle_loot'],
        },
      ],
    },
  },

  // 26. 丢羊牧童
  {
    id: 'c6_enc_lost_sheep_herder',
    name: '丢羊牧童',
    nameEn: 'Shepherd Boy Missing Bellwethers',
    lore: '山坡草甸上小牧童急得眼眶通红，两只带铜铃的领头绵羊受惊钻进了乱石坡，天黑前找不到没法交差。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'steppe_meadow_slope',
    npcSpeaker: '牧童小豆子',
    tags: ['random_encounter', 'narrative_event', 'shepherd', 'tracking'],
    encounterTemplate: {
      encounterType: 'pastoral_search',
      biomeTags: ['highland_meadow', 'steppe_track'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 3,
      triggerWeight: 17,
      branches: [
        {
          branchId: 'listen_wind_bell',
          labelZh: '顺着山风侧耳辨听微弱铜铃声锁定石凹',
          checkAbility: 'WIS',
          dc: 11,
          outcomeSummaryZh: '在背风岩窝里找到卡住羊角的两只肥羊，牧场主赠你一大块醇香羊奶酪。',
          rewardTags: ['aged_sheep_cheese', 'wool_cloak_lining'],
        },
        {
          branchId: 'mimic_ewe_bleat_lure',
          labelZh: '抓一把鲜嫩苜蓿草学母羊叫声引羊出坡',
          checkAbility: 'CHA',
          dc: 12,
          outcomeSummaryZh: '两只领头羊乖乖摇着铃铛跑出乱石堆，小牧童送你自编的幸运草绳结。',
          rewardTags: ['aged_sheep_cheese', 'lucky_braid_charm'],
        },
        {
          branchId: 'vault_boulders_herd',
          labelZh: '跃上乱石高处抢先轰羊回圈',
          checkAbility: 'DEX',
          dc: 12,
          outcomeSummaryZh: '不仅撵跑了两只偷窥的野豺，还把整群羊齐整归拢，获赠牧民谢银。',
          rewardTags: ['gold_small', 'mutton_skewers'],
        },
      ],
    },
  },

  // 27. 染疫麦田
  {
    id: 'c6_enc_blighted_wheatfield',
    name: '染疫麦田',
    nameEn: 'Rust-Blighted Winter Wheatfield',
    lore: '田埂边几亩冬麦叶片泛起灰黑霉斑，老佃农蹲在地头揪心叹气，担心黑穗锈病顺风传遍整片河谷庄稼。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'morningstar_granary_valley',
    npcSpeaker: '老佃农亨利',
    tags: ['random_encounter', 'narrative_event', 'crop_blight', 'agriculture'],
    encounterTemplate: {
      encounterType: 'rural_crisis',
      biomeTags: ['farmland_road', 'river_valley'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 5,
      triggerWeight: 13,
      branches: [
        {
          branchId: 'mix_sulfur_lime_wash',
          labelZh: '调配硫磺草木灰水教农户喷洒隔离带',
          checkAbility: 'INT',
          dc: 13,
          outcomeSummaryZh: '霉斑扩散当场遏止，农庄管事备下丰厚救灾谢银与新磨面粉。',
          rewardTags: ['estate_stipend_gold', 'flour_sack'],
        },
        {
          branchId: 'dig_firebreak_trench',
          labelZh: '抡锄头抢在下风口挖开隔离沟焚毁病株',
          checkAbility: 'CON',
          dc: 13,
          outcomeSummaryZh: '汗流浃背忙活半晌保住上百亩好麦，农户们凑了满满一篮鸡蛋腊肉。',
          rewardTags: ['farmhouse_ham_basket', 'gold_small'],
        },
        {
          branchId: 'trace_infected_seed_sack',
          labelZh: '查验空麻袋追出霉种源头商号',
          checkAbility: 'WIS',
          dc: 12,
          outcomeSummaryZh: '抓到奸商以陈种充好种的铁证，帮农庄顺利索赔并分得一笔花红。',
          rewardTags: ['settlement_claim_bonus', 'guild_exhibit'],
        },
      ],
    },
  },

  // 28. 巡境骑士队
  {
    id: 'c6_enc_border_knight_patrol',
    name: '巡境骑士队',
    nameEn: 'Border Lance Patrol Inspection',
    lore: '五名披挂整齐的巡境轻骑沿官道迎面策马而来，队长抬手示意例行核验行囊路引，同时打听沿途匪踪。',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    regionId: 'morningstar_royal_pike',
    chapterOrder: 5,
    tags: ['random_encounter', 'narrative_event', 'knight_patrol', 'inspection'],
    encounterTemplate: {
      encounterType: 'authority_patrol',
      biomeTags: ['trade_road', 'border_highland'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 3,
      triggerWeight: 16,
      branches: [
        {
          branchId: 'present_guild_plate_intel',
          labelZh: '出示冒险者铭牌并详报沿途所见异动',
          checkAbility: 'CHA',
          dc: 11,
          outcomeSummaryZh: '骑士队长敬礼致谢，盖发加急通行火漆印并赠一袋军用燕麦马粮。',
          rewardTags: ['stamped_safe_conduct', 'cavalry_rations'],
        },
        {
          branchId: 'share_precise_bandit_tracks',
          labelZh: '在沙盘标出沿途可疑车辙暗哨',
          checkAbility: 'WIS',
          dc: 13,
          outcomeSummaryZh: '队长拍鞍称赞情报精准，当场从军饷袋拨出十枚银币作斥候线报费。',
          rewardTags: ['scout_bounty_silver', 'patrol_support_horn'],
        },
        {
          branchId: 'tuck_contraband_calmly',
          labelZh: '面不改色借鞍囊夹层遮住未报税战利品',
          checkAbility: 'DEX',
          dc: 14,
          outcomeSummaryZh: '巡骑草草扫视一眼便挥手放行，一分关税都没多交。',
          rewardTags: ['untaxed_loot_kept'],
        },
      ],
    },
  },

  // 29. 黑市换赃人
  {
    id: 'c6_enc_black_market_fence',
    name: '黑市换赃人',
    nameEn: 'Old-Mill Shadow Fence',
    lore: '废磨坊拱洞下站着披斗篷的精瘦账房，手提小戥秤低声招呼旅人，专收不便见光的怪异战利品与旧银器。',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    regionId: 'greyharbor_old_mill_arch',
    chapterOrder: 6,
    tags: ['random_encounter', 'narrative_event', 'shadow_fence', 'barter'],
    encounterTemplate: {
      encounterType: 'shady_merchant',
      biomeTags: ['ruined_hamlet', 'market_outskirt'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 13,
      branches: [
        {
          branchId: 'audit_steelyard_weights',
          labelZh: '先捏住他的戥秤砣验准斤两再谈价钱',
          checkAbility: 'INT',
          dc: 13,
          outcomeSummaryZh: '账房讪笑着换回足秤法码，高价收走杂物并搭送一把开锁细钢钩。',
          rewardTags: ['top_coin_payout', 'fine_lockpick_set'],
        },
        {
          branchId: 'barter_for_unmarked_curio',
          labelZh: '用零散魔物素材换他袖里那件无铭奇物',
          checkAbility: 'CHA',
          dc: 14,
          outcomeSummaryZh: '几番讨价还价换到一只刻工古朴的暗格铜怀表，转手大有赚头。',
          rewardTags: ['unappraised_pocket_curio'],
        },
        {
          branchId: 'buy_rumor_ledger_slip',
          labelZh: '丢过去几枚银币只买近期各地悬赏内幕',
          checkAbility: 'WIS',
          dc: 11,
          outcomeSummaryZh: '拿到一张写满私货船期与地下拍场口令的字条，门路大开。',
          rewardTags: ['smuggler_schedule_slip', 'cipher_passphrase'],
        },
      ],
    },
  },

  // 30. 温泉野猴群
  {
    id: 'c6_enc_hotspring_macaques',
    name: '温泉野猴群',
    nameEn: 'Steam-Pool Macaque Troop',
    lore: '山涧热泉雾气腾腾，一群红脸野猴泡在池边嬉闹，猴王怀里竟抱着一只不知从哪顺来的精巧皮水壶。',
    baseClass: 'QuestChainGraphBase',
    regionId: 'copperanvil_geothermal_glen',
    npcSpeaker: '护队向导',
    tags: ['random_encounter', 'narrative_event', 'hotspring', 'macaques'],
    encounterTemplate: {
      encounterType: 'wildlife_humor',
      biomeTags: ['geothermal_gorge', 'mountain_pass'],
      minPartyLevel: 1,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 14,
      branches: [
        {
          branchId: 'barter_sweet_dried_fruit',
          labelZh: '掏出蜜饯果干摆在石上跟猴王以物易物',
          checkAbility: 'WIS',
          dc: 11,
          outcomeSummaryZh: '猴王抓起果干美滋滋啃起来，随手丢还那只镶银保温旅人水壶，还能安心泡澡。',
          rewardTags: ['silver_lined_canteen', 'hotspring_vigor_buff'],
        },
        {
          branchId: 'feint_juggle_snatch',
          labelZh: '抛接石子吸引群猴目光趁机抄走水壶',
          checkAbility: 'DEX',
          dc: 13,
          outcomeSummaryZh: '小猴们拍手看杂耍时你已轻巧取回水壶，壶里还装着半壶醇烈果酒。',
          rewardTags: ['silver_lined_canteen', 'aged_berry_wine'],
        },
        {
          branchId: 'soak_quietly_observe',
          labelZh: '不去招惹猴群只在下游暖池泡脚解乏',
          checkAbility: 'CON',
          dc: 10,
          outcomeSummaryZh: '硫磺泉水洗去一身疲惫，群猴散去后还在池底石缝摸到一块温润玉石。',
          rewardTags: ['hotspring_vigor_buff', 'warm_stream_jade'],
        },
      ],
    },
  },

  // 31. 断角老猎人
  {
    id: 'c6_enc_broken_horn_hunter',
    name: '断角老猎人',
    nameEn: 'One-Eyed Stag-Tracker Veteran',
    lore: '松林树桩上坐着擦拭硬弩的独眼老猎手，脚边摆着半截带旧箭痕的巨鹿断角，正盘算进深山了结宿怨。',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    regionId: 'emerald_bough_deep_pines',
    chapterOrder: 7,
    tags: ['random_encounter', 'narrative_event', 'veteran_hunter', 'stag_track'],
    encounterTemplate: {
      encounterType: 'hunter_mentorship',
      biomeTags: ['pine_forest', 'forest_edge'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 5,
      triggerWeight: 13,
      branches: [
        {
          branchId: 'restring_crossbow_sinew',
          labelZh: '拿出备用兽筋替他重缠磨损的弩弦',
          checkAbility: 'DEX',
          dc: 13,
          outcomeSummaryZh: '弩弓弹力大增，老猎人欣然把那截珍贵古鹿角赠你入药并传授林间潜行诀窍。',
          rewardTags: ['antler_trophy_reagent', 'woodcraft_stealth_tip'],
        },
        {
          branchId: 'read_hoofprint_direction',
          labelZh: '对照树皮蹭痕推算巨鹿藏身谷',
          checkAbility: 'WIS',
          dc: 14,
          outcomeSummaryZh: '一语点破巨鹿饮水路线，老猎人与你约定猎获平分，先付一袋重弩矢作定礼。',
          rewardTags: ['heavy_crossbow_bolts', 'hunting_lodge_access'],
        },
        {
          branchId: 'persuade_let_grudge_go',
          labelZh: '指着旧伤劝他莫在雨季入深谷',
          checkAbility: 'CHA',
          dc: 13,
          outcomeSummaryZh: '老猎人沉默良久叹气收弩，将亲手绘制的深林兽道避险图送给了你。',
          rewardTags: ['deepwood_trail_chart', 'antler_trophy_reagent'],
        },
      ],
    },
  },

  // 32. 雪夜求宿客
  {
    id: 'c6_enc_snow_night_lodger',
    name: '雪夜求宿客',
    nameEn: 'Frostbitten Night Courier',
    lore: '风雪暮色中一名裹厚毛毡的信使拍响营帐木桩，嘴唇冻得发紫，愿出银币借火烤干靴袜并讨一口热茶。',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    regionId: 'ironthorn_frost_pass',
    chapterOrder: 8,
    tags: ['random_encounter', 'narrative_event', 'snow_courier', 'campfire_guest'],
    encounterTemplate: {
      encounterType: 'camp_visitor',
      biomeTags: ['frost_pass', 'highland_barrens'],
      minPartyLevel: 2,
      repeatable: true,
      cooldownDays: 4,
      triggerWeight: 14,
      branches: [
        {
          branchId: 'brew_ginger_tea_warm',
          labelZh: '让出火堆上风位煮姜茶帮他驱寒缓过劲',
          checkAbility: 'WIS',
          dc: 11,
          outcomeSummaryZh: '信使缓过气后不仅付足宿火银币，还透露了北方关隘近期急缺皮草的商机。',
          rewardTags: ['courier_silver_tip', 'frostpass_trade_intel'],
        },
        {
          branchId: 'check_seal_watch_ambush',
          labelZh: '留心雪地尾随脚印替他警戒夜袭追兵',
          checkAbility: 'DEX',
          dc: 14,
          outcomeSummaryZh: '果真惊走两名摸黑窥探的劫道客，信使感激赠予驿传司贵宾铜符。',
          rewardTags: ['courier_relay_token', 'combat_xp'],
        },
        {
          branchId: 'swap_spare_dry_boots',
          labelZh: '拿干爽羊毛袜与油脂帮他修整冻裂马靴',
          checkAbility: 'INT',
          dc: 12,
          outcomeSummaryZh: '信使次日得以准点翻越雪山口，留下一盒上等防冻獾油膏作谢礼。',
          rewardTags: ['frost_ward_salve', 'courier_silver_tip'],
        },
      ],
    },
  },
]);

export const NARRATIVE_ENCOUNTER_ENTRIES = Object.freeze(
  RAW_NARRATIVE_ENCOUNTER_SPECS.map((spec) => upgradeEncounterPart2Entry(upgradeEncounterPart1Entry(createNarrativeEncounterEntry(spec))))
);
