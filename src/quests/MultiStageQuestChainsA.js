/**
 * src/quests/MultiStageQuestChainsA.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) — Neon Wave-3 Expansion
 * Multi-Stage Interlocking Urban, Dwarven & Frontier Quest Chains (Group A)
 * & Unified Polymorphic QuestChainExecutionEngine
 *
 * Authentic Baldur's Gate 3 / Pillars of Eternity Tabletop Literary Chinese.
 * Strictly ZERO Unicode emojis, ZERO narrator stage-prefix tags, ZERO combinatorial templates.
 */

import {
  QuestChainGraphBase,
  GLOBAL_CONTENT_REGISTRY
} from '../registry/PolymorphicBaseClasses.js';

import {
  SKILLS,
  DiceRoller,
  rollSkillCheck
} from '../rules/DnD5eCombatAndSpells.js';

import {
  EXHIBITS
} from '../narrative/EmergentQuestsAndLore.js';

import {
  DIPLOMATIC_TREATY_TYPES,
  GLOBAL_FACTION_WORLD_SIMULATOR
} from '../factions/FactionTerritoriesAndDiplomacy.js';

/* ============================================================================
 * 1. SPATIAL SETTLEMENT ANCHORS & TAG NORMALIZATION MAPS
 * ========================================================================== */

export const GROUP_A_SETTLEMENT_ANCHORS = Object.freeze({
  anchor_mill_gorge: {
    id: 'anchor_mill_gorge',
    nameZh: '碎石水车峡谷驿',
    nameEn: 'Stonemill Waterfall Gorge',
    worldPos: { x: 0.0, z: 0.0 }
  },
  settlement_greyhaven_port: {
    id: 'settlement_greyhaven_port',
    nameZh: '灰港河湾渡镇',
    nameEn: 'Greyhaven Riverport',
    worldPos: { x: -210.0, z: 45.0 }
  },
  settlement_copperanvil_hold: {
    id: 'settlement_copperanvil_hold',
    nameZh: '铜砧矮人矿业山城',
    nameEn: 'Copperanvil Hold',
    worldPos: { x: -195.0, z: -215.0 }
  },
  settlement_goldensheaf_windmill: {
    id: 'settlement_goldensheaf_windmill',
    nameZh: '风车麦浪农庄',
    nameEn: 'Goldensheaf Windmill',
    worldPos: { x: 88.0, z: -28.0 }
  },
  anchor_high_town: {
    id: 'anchor_high_town',
    nameZh: '鸦冠设防边城',
    nameEn: 'Crowncrag Walled Town',
    worldPos: { x: 160.0, z: -94.0 }
  },
  anchor_faction_keep: {
    id: 'anchor_faction_keep',
    nameZh: '白银守望军塞',
    nameEn: 'Silverwatch Keep',
    worldPos: { x: 151.0, z: 143.0 }
  },
  settlement_ironthorn_tollgate: {
    id: 'settlement_ironthorn_tollgate',
    nameZh: '铁荆棘税关堡',
    nameEn: 'Ironthorn Tollgate',
    worldPos: { x: 76.0, z: 72.0 }
  },
  settlement_duergar_foundry: {
    id: 'settlement_duergar_foundry',
    nameZh: '灰矮人地下熔炉哨站',
    nameEn: 'Duergar Slag Foundry',
    worldPos: { x: -238.0, z: -262.0 }
  },
  settlement_blackwake_cove: {
    id: 'settlement_blackwake_cove',
    nameZh: '黑浪暗湾',
    nameEn: 'Blackwake Cove',
    worldPos: { x: -285.0, z: 95.0 }
  },
  settlement_emerald_grove: {
    id: 'settlement_emerald_grove',
    nameZh: '翡翠林地圣环',
    nameEn: 'Emerald Grove',
    worldPos: { x: -74.0, z: 168.0 }
  },
  settlement_shattered_blade_barrow: {
    id: 'settlement_shattered_blade_barrow',
    nameZh: '碎刃古冢',
    nameEn: 'Shattered-Blade Barrow',
    worldPos: { x: 212.0, z: -146.0 }
  },
  settlement_inquisitor_gaol: {
    id: 'settlement_inquisitor_gaol',
    nameZh: '荒废秘审司悬崖黑狱',
    nameEn: 'Abandoned Inquisitor Gaol',
    worldPos: { x: 196.0, z: 188.0 }
  },
  anchor_goblin_watch: {
    id: 'anchor_goblin_watch',
    nameZh: '断桥地精哨卡',
    nameEn: 'Broken-Span Goblin Outpost',
    worldPos: { x: -113.0, z: -90.0 }
  },
  settlement_frostridge_crag: {
    id: 'settlement_frostridge_crag',
    nameZh: '霜脊断崖',
    nameEn: 'Frostridge Crag',
    worldPos: { x: -148.0, z: -156.0 }
  }
});

const CHARACTER_TAG_ALIASES = Object.freeze({
  盾矮人: ['盾矮人', '[盾矮人]', 'shield_dwarf', 'dwarf_shield'],
  灰矮人: ['灰矮人', '[灰矮人]', 'duergar', 'gray_dwarf', 'grey_dwarf'],
  卓尔: ['卓尔', '[卓尔]', 'drow', 'dark_elf'],
  圣武士: ['圣武士', '[圣武士]', 'paladin'],
  游荡者: ['游荡者', '[游荡者]', 'rogue'],
  吟游诗人: ['吟游诗人', '[吟游诗人]', 'bard']
});

/**
 * Extended QuestChainGraphBase preserving crossQuestHooks and crafting/system unlocks
 * while remaining 100% instanceof QuestChainGraphBase for GLOBAL_CONTENT_REGISTRY.
 */
export class InterlockingQuestChainGraph extends QuestChainGraphBase {
  constructor(config = {}) {
    super(config);
    this.crossQuestHooks = Array.isArray(config.crossQuestHooks)
      ? config.crossQuestHooks.map((h) => ({ ...h }))
      : [];
    this.settlementRoute = Array.isArray(config.settlementRoute)
      ? [...config.settlementRoute]
      : [];
    this.unlocksSystemFeature = config.unlocksSystemFeature || null;
    this.companionId = config.companionId || null;
    this.macroPowerIds = Array.isArray(config.macroPowerIds) ? [...config.macroPowerIds] : [];
    this.sagaThreadId = config.sagaThreadId || null;
    this.collapsibleChronicleZh = config.collapsibleChronicleZh || config.lore || '';
    this.questRewardSummary = config.questRewardSummary ? { ...config.questRewardSummary } : null;
    this.stages = this.stages.map((st) => {
      const tracker = String(st.hudTrackerSummaryZh || st.hudSummaryZh || st.title || '').trim();
      return {
        ...st,
        hudSummaryZh: tracker,
        hudTrackerSummaryZh: tracker
      };
    });
    this.crossQuestEchoes = Array.isArray(config.crossQuestEchoes)
      ? config.crossQuestEchoes.map((e) => ({
          ...e,
          bonusChoiceBranch: e.bonusChoiceBranch ? { ...e.bonusChoiceBranch } : null
        }))
      : [];
  }
}

/* ============================================================================
 * 2. TEN INTERLOCKING MULTI-STAGE QUEST CHAINS (GROUP A — 37 PLAYABLE STAGES)
 * ========================================================================== */

const RAW_QUEST_CHAIN_CONFIGS_A = [
  {
    id: 'chain_coldiron_conspiracy',
    name: '《逆流冷铁账》',
    nameEn: 'The Upstream Cold-Iron Ledger',
    icon: 'icon_scroll',
    regionId: 'anchor_mill_gorge',
    factionId: 'wayfarer_guild',
    recommendedLevel: 2,
    tags: ['urban_intrigue', 'dwarven_trade', 'mint_finance', 'iron_logistics'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_copperanvil_schism',
      'chain_inquisitor_prisoner',
      'chain_tollgate_mutiny'
    ],
    yieldsExhibitIds: ['clue_minted_silver_ingot', 'clue_forged_transfer_seal'],
    settlementRoute: [
      'anchor_mill_gorge',
      'settlement_ironthorn_tollgate',
      'settlement_copperanvil_hold'
    ],
    lore: '铜砧生冷铁夜航改道，碎石驿货栈唯余一匣铅霜假银。循假调令彻查铁荆棘税关与铜砧山城，斩断脏银套铁的深渊暗渠。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_tollgate_mutiny',
        requiredFlag: 'ironthorn_bridge_reopened',
        targetStageId: 'coldiron_s2_ironthorn_lockhouse',
        dcDelta: -2,
        note: '铁荆棘吊桥兵变已平，守闸军曹主动呈上夜间过闸副册。'
      },
      {
        sourceChainId: 'chain_copperanvil_schism',
        requiredFlag: 'copperanvil_truce_forged',
        targetStageId: 'coldiron_s4_copperanvil_assay',
        dcDelta: -2,
        note: '铜砧停火僵局已解，矮人验金师愿当众劈检问题官银。'
      }
    ],
    startStageId: 'coldiron_s1_stonemill_depot',
    stages: [
      {
        id: 'coldiron_s1_stonemill_depot',
        title: '空栈里的铅霜官银',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 3.5, z: -7.5 },
        npcSpeaker: '总账房霍尔顿·铁秤',
        propKind: 'chest',
        sceneText: '碎石峡谷驿货栈空荡阴冷，霍尔顿·铁秤掀开松木匣，露出六枚凝着灰白铅霜的无铭官银。十二吨铜砧生冷铁昨夜凭铁荆棘税关急令逆流改道，只留下这匣冷若尸坑水银的新锭。',
        choices: [
          {
            id: 'c1_s1_investigate_ingot',
            label: '刮开银锭铅霜，比对造币厂钢印缺口与夹芯成色。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'coldiron_s2_ironthorn_lockhouse',
            setWorldFlags: ['coldiron_ingot_scraped'],
            factionDeltas: { wayfarer_guild: 5 },
            xpReward: 90,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: 'clue_minted_silver_ingot',
            spawnCombatArchetypes: [],
            outcomeText: '霜屑下露出报废七号旧钢模的月牙缺口，锭芯暗掺深渊铅汞。你收妥《新铸无铭官银锭》，持霍尔顿核查函赶赴铁荆棘税关堡。'
          },
          {
            id: 'c1_s1_shield_dwarf_smell',
            label: '细嗅锭角冷屑，按铜须矿规辨识地底助熔炉气。',
            skill: null,
            dc: null,
            requiredTag: '盾矮人',
            nextStageId: 'coldiron_s2_ironthorn_lockhouse',
            setWorldFlags: ['coldiron_ingot_scraped', 'coldiron_duergar_flux_noted'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 105,
            goldReward: 25,
            itemRewardId: 'raw_cold_iron_ingot',
            yieldsExhibitId: 'clue_minted_silver_ingot',
            spawnCombatArchetypes: [],
            outcomeText: '这是深层苦盐与朱砂闷烧的死灰味——有人私铸伪银借税关洗白强购冷铁。霍尔顿奉上样锭与《新铸无铭官银锭》，托你速查铁荆棘税关堡。'
          },
          {
            id: 'c1_s1_persuade_advance_fee',
            label: '点明伪币入库将令商盟背上死罪，索要预支旅费彻查税关。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'coldiron_s2_ironthorn_lockhouse',
            setWorldFlags: ['coldiron_guild_retainer_paid'],
            factionDeltas: { wayfarer_guild: 4 },
            xpReward: 85,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_minted_silver_ingot',
            spawnCombatArchetypes: [],
            outcomeText: '霍尔顿深知枢密院惯拿商盟顶罪，当即预支四十五枚真金与《新铸无铭官银锭》，嘱你在铁荆棘税关毁账前夺下夜航签条。'
          }
        ]
      },
      {
        id: 'coldiron_s2_ironthorn_lockhouse',
        title: '税关水闸的湿墨副册',
        settlementId: 'settlement_ironthorn_tollgate',
        worldPos: { x: 74, z: 68.5 },
        npcSpeaker: '副税吏巴尔托·湿袖',
        propKind: 'ledger',
        sceneText: '铁荆棘税关锁链横绝峡谷急流。水闸签押房内，副税吏巴尔托慌忙将受潮水单塞进炭盆，袖口死死压住《夜航军需免验册》，桌角铜印犹沾红蜡。',
        choices: [
          {
            id: 'c1_s2_sleight_snatch_slip',
            label: '借拍落斗篷雨水遮蔽视线，夹走火盆半焦水单与私印。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'coldiron_s3_ironthorn_vault',
            setWorldFlags: ['ironthorn_night_manifest_seized'],
            factionDeltas: { wayfarer_guild: 5, cinder_crown_cabal: -5 },
            xpReward: 110,
            goldReward: 15,
            itemRewardId: 'counterfeit_royal_wax_seal',
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '你顺走《松脂伪造的调防印泥》与半焦水单：冷铁船并未赴军塞，而是在税关水门暗窖换装倒运出境。巴尔托面如死灰，指向楼下暗窖。'
          },
          {
            id: 'c1_s2_intimidate_clerk',
            label: '将缺口假银拍上免验册，喝问私放伪币军船的幕后主使。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'coldiron_s3_ironthorn_vault',
            setWorldFlags: ['ironthorn_clerk_broken'],
            factionDeltas: { border_wardens: 5, cinder_crown_cabal: -5 },
            xpReward: 105,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '银锭砸裂桌面，巴尔托瘫跪招认系驻铜砧监炉官逼签，并交出《松脂伪造的调防印泥》与钥匙，供出两车冷铁仍锁在楼下水门暗窖。'
          },
          {
            id: 'c1_s2_rogue_cipher_audit',
            label: '点破火漆暗掺黑浪松脂假蜡，拆穿他两头吃回扣的把戏。',
            skill: null,
            dc: null,
            requiredTag: '游荡者',
            nextStageId: 'coldiron_s3_ironthorn_vault',
            setWorldFlags: ['ironthorn_night_manifest_seized', 'ironthorn_clerk_extorted'],
            factionDeltas: { wayfarer_guild: 6 },
            xpReward: 115,
            goldReward: 50,
            itemRewardId: 'counterfeit_royal_wax_seal',
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '巴尔托冷汗涔涔，双手奉上《松脂伪造的调防印泥》、暗窖铁钥与五十枚封口金币，只求莫入商盟黑账，指引你直趋水门暗窖。'
          }
        ]
      },
      {
        id: 'coldiron_s3_ironthorn_vault',
        title: '水门暗窖的押箱私兵',
        settlementId: 'settlement_ironthorn_tollgate',
        worldPos: { x: 81.5, z: 75 },
        npcSpeaker: '灰印押运伍长科尔曼',
        propKind: 'wagon',
        sceneText: '税关底层水门暗窖弥漫着刺鼻煤焦味。两辆黑布矮人矿车停在吊臂下，三名无徽灰袍私兵正往车轴塞入铅封木牌，伍长科尔曼闻声横戟拦路。',
        choices: [
          {
            id: 'c1_s3_combat_seize_crates',
            label: '拔刃肃清假传军令的灰印私兵，强夺矿车夹层货签。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'coldiron_s4_copperanvil_assay',
            setWorldFlags: ['ironthorn_cabal_guards_slain'],
            factionDeltas: { border_wardens: 8, wayfarer_guild: 6, cinder_crown_cabal: -12 },
            xpReward: 150,
            goldReward: 40,
            itemRewardId: 'cold_iron_armorbreaker_longsword',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['false_seal_pikeman', 'false_seal_pikeman'],
            outcomeText: '寒刃相击肃清石窖，你自暗格起出三号官炉《回流废渣铜牌》——上等冷铁正被伪报为废渣倒运回铜砧矮人矿业山城。'
          },
          {
            id: 'c1_s3_persuade_audit_pass',
            label: '亮出转运火漆印，谎称奉上峰密令赴铜砧核销三号炉批号。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'coldiron_s4_copperanvil_assay',
            setWorldFlags: ['ironthorn_vault_infiltrated'],
            factionDeltas: { wayfarer_guild: 6 },
            xpReward: 135,
            goldReward: 25,
            itemRewardId: 'potion_of_healing',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '科尔曼忌惮枢密院内线，低声奉上副牌，嘱你赴铜砧山城找监炉官克劳泽核销。你兵不血刃取得指向铜砧山城的铁证。'
          },
          {
            id: 'c1_s3_investigate_axle_brand',
            label: '绕入吊臂阴影，拓印矿车底梁烙刻的矮人出炉暗码。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'coldiron_s4_copperanvil_assay',
            setWorldFlags: ['ironthorn_axle_cipher_copied'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 130,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '炭纸拓出古矮人炉号：这批头等精炼冷铁被驻矿监炉官篡改为含硫废铁私吞。线索直指西北群山间的铜砧矮人矿业山城。'
          }
        ]
      },
      {
        id: 'coldiron_s4_copperanvil_assay',
        title: '铜砧验金台的对质',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -192, z: -210 },
        npcSpeaker: '验金师布伦达与监炉官克劳泽',
        propKind: 'anvil',
        sceneText: '铜砧山城试金石大厅炉温灼人。首席验金师布伦达正与紫袍监炉官克劳泽拍案争执——矮人追索冷铁回执，克劳泽却持银库收据反诬矿脉掺假。',
        choices: [
          {
            id: 'c1_s4_expose_publicly',
            label: '当众在试金砧劈开假官银，呈上税关水单揭穿盗铁伪币案。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['coldiron_diversion_traced', 'royal_silver_die_identified'],
            factionDeltas: { wayfarer_guild: 15, border_wardens: 8, cinder_crown_cabal: -15 },
            xpReward: 210,
            goldReward: 95,
            itemRewardId: 'quicksilver_tempered_chainmail',
            yieldsExhibitId: 'clue_minted_silver_ingot',
            spawnCombatArchetypes: [],
            outcomeText: '银锭劈裂露出铅汞夹芯，克劳泽被矮人铁卫当场锁拿，招出七号旧银模已流入下层灰矮人熔炉。冷铁商路重通，商盟与铜砧皆奉你为贵宾。'
          },
          {
            id: 'c1_s4_paladin_arrest',
            label: '以破邪圣誓宣判克劳泽叛国，勒令交出冷铁与秘铸司密令。',
            skill: null,
            dc: null,
            requiredTag: '圣武士',
            nextStageId: null,
            setWorldFlags: [
              'coldiron_diversion_traced',
              'royal_silver_die_identified',
              'krauser_bound_in_irons'
            ],
            factionDeltas: { wayfarer_guild: 12, sunken_bell_abbey: 10, cinder_crown_cabal: -18 },
            xpReward: 220,
            goldReward: 85,
            itemRewardId: 'silverwatch_tower_aegis',
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'false_seal_pikeman'],
            outcomeText: '圣誓威光与矮人战锤合力击溃暴起随扈，你搜出《松脂伪造的调防印泥》与裂冠提铁令，洗清铜砧冤屈并获赠精锻重盾。'
          },
          {
            id: 'c1_s4_blackmail_commissar',
            label: '私下亮出火漆印替克劳泽遮掩夹芯，勒索重金与黑浪分账单。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['coldiron_ledger_sold_to_blackwake', 'royal_silver_die_identified'],
            factionDeltas: { wayfarer_guild: -8, cinder_crown_cabal: 10 },
            xpReward: 195,
            goldReward: 160,
            itemRewardId: 'gorge_smuggler_cloak',
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '克劳泽忍痛奉上百余金币、《松脂伪造的调防印泥》及牵涉灰港选情的黑浪账单，并透露七号母模已落入灰矮人熔炉。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_greyhaven_customs',
    name: '《灰港吃水线之谜》',
    nameEn: 'The Draft-Line Mystery of Greyhaven',
    icon: 'icon_pack',
    regionId: 'settlement_greyhaven_port',
    factionId: 'wayfarer_guild',
    recommendedLevel: 2,
    tags: ['maritime_noir', 'smuggling', 'quicksilver', 'urban_intrigue'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_windmill_ergot', 'chain_guild_charter_election'],
    yieldsExhibitIds: ['clue_lead_crate_manifest_chip', 'clue_cinnabar_tailings'],
    settlementRoute: ['settlement_greyhaven_port', 'settlement_blackwake_cove'],
    lore: '灰港每逢子夜涨潮，报关空羊毛桶的宽腹船总压着满载红线离泊。协同老引水员夜探雾泊栈桥、追踪至黑浪暗湾，揭破铅衬重匣的水银走私网。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_windmill_ergot',
        requiredFlag: 'windmill_ergot_sold_blackwake',
        targetStageId: 'greyhaven_s3_blackwake_cove',
        dcDelta: -3,
        note: '你曾向黑浪私枭出售银锈麦粉，暗湾哨兵见信物放松盘查。'
      }
    ],
    startStageId: 'greyhaven_s1_tide_customs',
    stages: [
      {
        id: 'greyhaven_s1_tide_customs',
        title: '沉入红线的空桶商船',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -206, z: 42 },
        npcSpeaker: '独腿引水员奥托·盐胡',
        propKind: 'ledger',
        sceneText: '灰港潮汐税栈浓雾弥漫。引水员奥托指着三号雾泊栈桥旁的“灰鸥号”低语：报关六十只空羊毛桶，青铜吃水线却沉下三尺半，受贿稽查官竟连舱盖都不掀。',
        choices: [
          {
            id: 'c2_s1_investigate_manifest',
            label: '核对吃水登记簿与“灰鸥号”近三次夜航的卸石记录。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'greyhaven_s2_midnight_pier',
            setWorldFlags: ['greyhaven_draft_discrepancy_proven'],
            factionDeltas: { wayfarer_guild: 5 },
            xpReward: 90,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '账册揭出破绽：该船返航必卸八吨压舱石，离港未装石却直沉满载红线，签批人皆系商盟候选执事科尔乌斯门客。“灰鸥号”半个时辰后即将拔锚。'
          },
          {
            id: 'c2_s1_sleight_lift_pass',
            label: '趁醉酒稽查官擦鼻烟壶时，顺走三号栈桥夜巡铜牌。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'greyhaven_s2_midnight_pier',
            setWorldFlags: ['greyhaven_pier_badge_stolen'],
            factionDeltas: { wayfarer_guild: 4 },
            xpReward: 95,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '夜巡铜牌无声入袖。凭此腰牌，你无需翻越铁刺税栅，便可径直踏上戒备森严的三号雾泊栈桥。'
          },
          {
            id: 'c2_s1_intimidate_inspector',
            label: '将受贿稽查官按向栈桥栏外，逼问底舱压舱重货实情。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'greyhaven_s2_midnight_pier',
            setWorldFlags: ['greyhaven_inspector_confessed'],
            factionDeltas: { border_wardens: 5 },
            xpReward: 90,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '湍流寒气惊醒酒意，稽查官颤声招认船接黑浪暗湾私活，羊毛桶底皆焊着冷彻骨髓的双层铅夹板，即将趁夜雾启航。'
          }
        ]
      },
      {
        id: 'greyhaven_s2_midnight_pier',
        title: '雾泊栈桥的铅皮夹舱',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -218.5, z: 51 },
        npcSpeaker: '水手长疤脸雷恩',
        propKind: 'chest',
        sceneText: '子夜浓雾锁死三号栈桥，“灰鸥号”绞盘涂油无声收锚。私枭水手抬着压弯跳板的伪装木桶登船，水手长疤脸雷恩提灯守在梯口，靴旁散落铅封碎屑与朱砂砂粒。',
        choices: [
          {
            id: 'c2_s2_rogue_stowaway',
            label: '借滑轮阴影潜入底舱撬匣验货，随船摸清黑浪暗湾航道。',
            skill: null,
            dc: null,
            requiredTag: '游荡者',
            nextStageId: 'greyhaven_s3_blackwake_cove',
            setWorldFlags: ['greyhaven_coffer_inspected', 'blackwake_route_charted'],
            factionDeltas: { wayfarer_guild: 6 },
            xpReward: 125,
            goldReward: 30,
            itemRewardId: 'quicksilver_slag_vial',
            yieldsExhibitId: 'clue_lead_crate_manifest_chip',
            spawnCombatArchetypes: [],
            outcomeText: '底舱铅匣内满载精炼水银与裂冠星度铜板。你取下《铅衬木箱的烙印木牌》，随船穿过礁道直抵隐秘的黑浪暗湾。'
          },
          {
            id: 'c2_s2_sleight_pry_chip',
            label: '趁水手换肩喘息摸近跳板，摘取船帮缝隙的铅封木签。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'greyhaven_s3_blackwake_cove',
            setWorldFlags: ['greyhaven_coffer_inspected'],
            factionDeltas: { wayfarer_guild: 5 },
            xpReward: 115,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: 'clue_lead_crate_manifest_chip',
            spawnCombatArchetypes: [],
            outcomeText: '你挑走沾满朱砂的《铅衬木箱的烙印木牌》，看清船尾罗盘指向西南礁湾，当即驾舢板尾随潜入黑浪暗湾。'
          },
          {
            id: 'c2_s2_drow_underdark_bluff',
            label: '以幽暗地域督运使口吻喝止雷恩，斥责甲板漏出灰矮人汞渣。',
            skill: null,
            dc: null,
            requiredTag: '卓尔',
            nextStageId: 'greyhaven_s3_blackwake_cove',
            setWorldFlags: ['greyhaven_coffer_inspected', 'blackwake_drow_envoy_cover'],
            factionDeltas: { cinder_crown_cabal: 4 },
            xpReward: 125,
            goldReward: 35,
            itemRewardId: 'quicksilver_slag_vial',
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: [],
            outcomeText: '雷恩慑于你的卓尔威仪，误认你是深渊督运使，忙奉上《上游暗渠的朱砂汞渣》请验成色，并恭迎你直入黑浪暗湾栈洞。'
          }
        ]
      },
      {
        id: 'greyhaven_s3_blackwake_cove',
        title: '黑浪暗湾的沉船栈洞',
        settlementId: 'settlement_blackwake_cove',
        worldPos: { x: -282, z: 92.5 },
        npcSpeaker: '黑浪账房莫拉格与接货使',
        propKind: 'campsite',
        sceneText: '海蚀岩穹下沉船龙骨搭成悬空栈道。账房“水蛭”莫拉格正与黄铜半面具的秘铸司接货使清点铅匣；旁侧木笼关着两名汞中毒纤夫，账桌压着科尔乌斯签发的免检单。',
        choices: [
          {
            id: 'c2_s3_raid_smuggler_cove',
            label: '突袭栈洞斩杀秘铸司接货使，解救纤夫并夺取免检回执。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'greyhaven_s4_harbor_tribunal',
            setWorldFlags: ['blackwake_cove_raided', 'blackwake_corvus_vouchers_seized'],
            factionDeltas: { wayfarer_guild: 10, border_wardens: 8, cinder_crown_cabal: -12 },
            xpReward: 165,
            goldReward: 65,
            itemRewardId: 'whispering_quicksilver_rapier',
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'false_seal_pikeman'],
            outcomeText: '剑光破雾斩毙接货使，莫拉格弃账跳海。你救出中毒纤夫，携《上游暗渠的朱砂汞渣》与科尔乌斯免检底单押船返航灰港。'
          },
          {
            id: 'c2_s3_persuade_cut_deal',
            label: '点破秘铸司货款系铅芯假银，劝莫拉格逐客改与你分润。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'greyhaven_s4_harbor_tribunal',
            setWorldFlags: ['blackwake_cabal_split', 'blackwake_corvus_vouchers_seized'],
            factionDeltas: { wayfarer_guild: 4, cinder_crown_cabal: -8 },
            xpReward: 155,
            goldReward: 90,
            itemRewardId: 'gorge_smuggler_cloak',
            yieldsExhibitId: 'clue_lead_crate_manifest_chip',
            spawnCombatArchetypes: [],
            outcomeText: '莫拉格验出铅汞假锭勃然轰走接货使，反手奉上九十金币、《铅衬木箱的烙印木牌》与科尔乌斯签条结好，并放归中毒纤夫。'
          },
          {
            id: 'c2_s3_investigate_sanctum_destination',
            label: '伏于栈道横梁默记水银转运图，待船散后盗走红蜡底单。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'greyhaven_s4_harbor_tribunal',
            setWorldFlags: ['blackwake_sanctum_route_logged', 'blackwake_corvus_vouchers_seized'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 150,
            goldReward: 40,
            itemRewardId: 'itm_quicksilver_ward_salve',
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: [],
            outcomeText: '你记下水银经南峡暗渠输往裂冠圣堂的路线，趁退潮盗走免检底单与《上游暗渠的朱砂汞渣》，顺流返回灰港钟楼。'
          }
        ]
      },
      {
        id: 'greyhaven_s4_harbor_tribunal',
        title: '灰港钟楼的晨雾裁断',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -202.5, z: 38 },
        npcSpeaker: '老法官格雷戈尔与科尔乌斯',
        propKind: 'shrine',
        sceneText: '晨雾初散的海关钟楼法庭内，格雷戈尔法官敲响木槌。披貂裘赶来的候选执事科尔乌斯立于炉前，阴鸷低语愿以夜航一成干股换你烧毁暗湾底单。',
        choices: [
          {
            id: 'c2_s4_indict_smugglers',
            label: '拒绝行贿，当堂呈交铅衬木签、朱砂汞渣与亲笔免检单。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['blackwake_smuggling_exposed'],
            factionDeltas: { wayfarer_guild: 15, border_wardens: 8, cinder_crown_cabal: -10 },
            xpReward: 200,
            goldReward: 85,
            itemRewardId: 'bell_ward_copper_ring',
            yieldsExhibitId: 'clue_lead_crate_manifest_chip',
            spawnCombatArchetypes: [],
            outcomeText: '铁证震动公堂，“灰鸥号”与三座私仓当场查封！科尔乌斯弃卒保帅声望大跌，灰港夜航秩序一清。'
          },
          {
            id: 'c2_s4_extort_silent_partner',
            label: '仅呈交汞渣定稽查官之罪，私扣免检真迹勒索科尔乌斯。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['blackwake_silent_partner'],
            factionDeltas: { wayfarer_guild: -5, cinder_crown_cabal: -5 },
            xpReward: 190,
            goldReward: 150,
            itemRewardId: 'shadow_twin_hand_crossbow',
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: [],
            outcomeText: '受贿稽查官入狱，科尔乌斯奉上百五十金币与双生手弩，彻底沦为在商盟改选中任你摆布的傀儡票仓。'
          },
          {
            id: 'c2_s4_bard_public_ballad',
            label: '登临钟楼石阶，将“三尺吃水线与铅棺羊毛桶”唱遍早市码头。',
            skill: null,
            dc: null,
            requiredTag: '吟游诗人',
            nextStageId: null,
            setWorldFlags: ['blackwake_smuggling_exposed', 'greyhaven_ballad_sung'],
            factionDeltas: { wayfarer_guild: 18, sunken_bell_abbey: 5, cinder_crown_cabal: -12 },
            xpReward: 215,
            goldReward: 95,
            itemRewardId: 'starweave_arcanist_vestment',
            yieldsExhibitId: 'clue_lead_crate_manifest_chip',
            spawnCombatArchetypes: [],
            outcomeText: '辛辣俚曲半日传遍灰港鱼市，舆论冲垮官商护短，法庭彻查全部铅衬货船，商盟老掌柜纷纷解囊重谢。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_copperanvil_schism',
    name: '《铜砧熄火罢工》',
    nameEn: 'The Banked Furnaces of Copperanvil',
    icon: 'icon_anvil',
    regionId: 'settlement_copperanvil_hold',
    factionId: 'wayfarer_guild',
    recommendedLevel: 3,
    tags: ['dwarven_politics', 'duergar', 'forged_die', 'labor_standoff'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_coldiron_conspiracy', 'chain_ancestral_anvil_relight'],
    yieldsExhibitIds: ['clue_inverted_ward_nail', 'clue_forged_transfer_seal'],
    settlementRoute: ['settlement_copperanvil_hold', 'settlement_duergar_foundry'],
    lore: '铜砧山城八座高炉齐熄：盾矮人指控灰矮人掳走学徒，深井灰矮人逃奴却手握伪造逆铭母模。深入地下熔炉查明嫁祸黑手，裁决两族停火或分道。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_coldiron_conspiracy',
        requiredFlag: 'royal_silver_die_identified',
        targetStageId: 'schism_s3_duergar_slag_post',
        dcDelta: -3,
        note: '你已熟知王室七号旧银模缺口特征，可立辨灰矮人手中钢模真伪。'
      }
    ],
    startStageId: 'schism_s1_cold_hall',
    stages: [
      {
        id: 'schism_s1_cold_hall',
        title: '压灰熄火的八号高炉',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -195, z: -215 },
        npcSpeaker: '锻炉宗师格林姆·铁砧',
        propKind: 'anvil',
        sceneText: '铜砧大锻厅冷若石墓，八十名盾矮人匠师横锤封死矿井吊笼。宗师格林姆怒拍冷砧：三日前深井塌方，三名学徒与先祖鼓风板失踪，井底唯余半截灰矮人断镣。',
        choices: [
          {
            id: 'c3_s1_shield_dwarf_kinship',
            label: '以摩拉丁魂炉之誓行碰锤礼，请准下井寻人以免氏族内耗。',
            skill: null,
            dc: null,
            requiredTag: '盾矮人',
            nextStageId: 'schism_s2_abyssal_lift',
            setWorldFlags: ['copperanvil_lift_authorized', 'grimm_oath_witnessed'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 110,
            goldReward: 20,
            itemRewardId: 'itm_dwarven_survey_hammer',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '格林姆感念同族风骨，拔开吊笼铁销并授你勘脉战锤，托你下井查明学徒死活与幕后黑手。'
          },
          {
            id: 'c3_s1_persuade_grimm',
            label: '指出罢工正中私枭抬高铁价下怀，提议由外人下井核实。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'schism_s2_abyssal_lift',
            setWorldFlags: ['copperanvil_lift_authorized'],
            factionDeltas: { wayfarer_guild: 6 },
            xpReward: 100,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '格林姆沉吟良久挥手放行，限你两个时辰内摇响井底升降铃，否则便率铁卫炸平下层风道。'
          },
          {
            id: 'c3_s1_investigate_shackle',
            label: '查验砧台上的灰矮人断镣切口，分辨凿击崩断抑或药剂蚀断。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'schism_s2_abyssal_lift',
            setWorldFlags: ['copperanvil_lift_authorized', 'schism_staged_shackle_found'],
            factionDeltas: { wayfarer_guild: 6 },
            xpReward: 105,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '锁眼残留王室炼金火油与绿矾蚀痕——系外人故意丢在井口挑拨两族火并。格林姆神色骤凛，当即开启深井升降笼。'
          }
        ]
      },
      {
        id: 'schism_s2_abyssal_lift',
        title: '深井升降笼的伏击索',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -204, z: -226 },
        npcSpeaker: '受困学徒托尔维克',
        propKind: 'wagon',
        sceneText: '铁索吊笼降至地热裂隙断桥，废弃火药库内传出微弱敲铁呼救。三名盾矮人学徒被反锁库中，门外却架着涂毒绊发弩与两名裂冠秘铸司灭口伏兵！',
        choices: [
          {
            id: 'c3_s2_sleight_disarm_rig',
            label: '摸黑卸除库门银汞绊索，无声救出学徒问明真相。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'schism_s3_duergar_slag_post',
            setWorldFlags: ['copperanvil_apprentices_freed'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 120,
            goldReward: 25,
            itemRewardId: 'itm_sapper_blast_satchel',
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '簧片稳稳卡死，学徒托尔维克脱困奉上《逆铭冷铁长钉》：紫袍监炉官逼铸破封邪钉，灰矮人夺走母模暴动逃往地下熔炉，反将学徒锁入石库免遭灭口。'
          },
          {
            id: 'c3_s2_combat_clear_stalkers',
            label: '正面击溃栈桥暗处的秘铸司灭口队，劈锁救出受困学徒。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'schism_s3_duergar_slag_post',
            setWorldFlags: ['copperanvil_apprentices_freed', 'lift_stalkers_slain'],
            factionDeltas: { border_wardens: 6, cinder_crown_cabal: -10 },
            xpReward: 140,
            goldReward: 35,
            itemRewardId: 'gorge_iron_handaxe',
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'false_seal_pikeman'],
            outcomeText: '灭口伏兵坠入深渊！获救的托尔维克呈上《逆铭冷铁长钉》，证实灰矮人实为抗命逃奴，正携关键母模困守地下熔炉哨站。'
          },
          {
            id: 'c3_s2_duergar_cant_signal',
            label: '以深炉氏族三短一长锤音叩壁，唤灰矮人暗哨现身撤除机关。',
            skill: null,
            dc: null,
            requiredTag: '灰矮人',
            nextStageId: 'schism_s3_duergar_slag_post',
            setWorldFlags: ['copperanvil_apprentices_freed', 'duergar_kin_recognized'],
            factionDeltas: { wayfarer_guild: 6 },
            xpReward: 130,
            goldReward: 30,
            itemRewardId: 'raw_cold_iron_ingot',
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '岩缝灰矮人斥候认出同族，当即卸去秘铸司毒弩放出学徒，奉上《逆铭冷铁长钉》并引你直趋灰矮人地下熔炉哨站。'
          }
        ]
      },
      {
        id: 'schism_s3_duergar_slag_post',
        title: '灰渣哨站的烬冠母模',
        settlementId: 'settlement_duergar_foundry',
        worldPos: { x: -236, z: -258 },
        npcSpeaker: '灰矮人炉长杜尔甘·焦指',
        propKind: 'anvil',
        sceneText: '岩浆裂隙上方的地下熔炉哨站重弩林立。独臂炉长杜尔甘铁钳悬握一块烧红的《烬冠双面母模》临渊对峙：再踏前一步，便将母模与鼓风铜板同沉熔岩！',
        choices: [
          {
            id: 'c3_s3_duergar_parley',
            label: '直呼拉杜格断链之名踏上灰渣线，许诺争取深炉自治换取母模。',
            skill: null,
            dc: null,
            requiredTag: '灰矮人',
            nextStageId: 'schism_s4_oathanvil_verdict',
            setWorldFlags: ['cinder_die_stamp_recovered', 'duergar_autonomy_pledged'],
            factionDeltas: { wayfarer_guild: 8, cinder_crown_cabal: -10 },
            xpReward: 150,
            goldReward: 35,
            itemRewardId: 'thundercliff_iron_boots',
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '杜尔甘见同族挺身担保，终收钳交出双面母模、鼓风铜板与《松脂伪造的调防印泥》，随你升井赴铜砧山城对质。'
          },
          {
            id: 'c3_s3_persuade_duergar',
            label: '请获救盾矮人学徒当面作证，劝说保留母模方能扳倒秘铸司。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'schism_s4_oathanvil_verdict',
            setWorldFlags: ['cinder_die_stamp_recovered'],
            factionDeltas: { wayfarer_guild: 10, cinder_crown_cabal: -8 },
            xpReward: 145,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '托尔维克当众感念救命之恩，杜尔甘死志冰消，交出双面母模、鼓风板与《松脂伪造的调防印泥》，派长老随你返城议和。'
          },
          {
            id: 'c3_s3_intimidate_or_storm',
            label: '冷斥毁模等同自断唯一生路，逼杜尔甘交出钢模换撤离契约。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'schism_s4_oathanvil_verdict',
            setWorldFlags: ['cinder_die_stamp_recovered', 'duergar_coerced'],
            factionDeltas: { border_wardens: 5, cinder_crown_cabal: -8 },
            xpReward: 135,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '杜尔甘咬牙将母模淬水推至你脚前，交出鼓风板与《松脂伪造的调防印泥》，只求保住全队撤往深层矿道的活路。'
          }
        ]
      },
      {
        id: 'schism_s4_oathanvil_verdict',
        title: '盟誓砧台的重锤裁决',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -189.5, z: -212 },
        npcSpeaker: '宗师格林姆与炉长杜尔甘',
        propKind: 'anvil',
        sceneText: '学徒归来，双面伪模置于铜砧山城盟誓砧台。盾矮人与灰矮人隔火对峙，百年宿怨一触即发——格林姆提锤静候你的证言，裁定合冶抑或驱逐。',
        choices: [
          {
            id: 'c3_s4_forge_dwarven_truce',
            label: '促成两族缔结《深炉共冶盟约》，共毁伪模重燃八座高炉。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['copperanvil_truce_forged', 'copperanvil_furnaces_relit'],
            factionDeltas: { wayfarer_guild: 15, border_wardens: 10, cinder_crown_cabal: -15 },
            xpReward: 230,
            goldReward: 100,
            itemRewardId: 'cold_iron_armorbreaker_longsword',
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '格林姆与杜尔甘齐锤震碎伪模！八座高炉烈焰重燃，两族并肩立誓，更为日后重燃《古矮人余烬炉》铺平道路。'
          },
          {
            id: 'c3_s4_shield_dwarf_ancestral_rite',
            label: '叩响古砧诵《断铁同源律》，裁定灰矮人享有深炉自由匠籍。',
            skill: null,
            dc: null,
            requiredTag: '盾矮人',
            nextStageId: null,
            setWorldFlags: [
              'copperanvil_truce_forged',
              'duergar_slag_pact_sealed',
              'copperanvil_furnaces_relit'
            ],
            factionDeltas: { wayfarer_guild: 18, border_wardens: 12, cinder_crown_cabal: -15 },
            xpReward: 240,
            goldReward: 110,
            itemRewardId: 'quicksilver_tempered_chainmail',
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '古律锤音震彻岩穹，铜须长老俯首认礼。两族尽释前嫌重开高炉，杜尔甘更立誓为你敞开地脉火母裂隙。'
          },
          {
            id: 'c3_s4_secret_duergar_die_keep',
            label: '劝格林姆放灰矮人离境复工，暗以废铁掉包私留双面母模。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['duergar_slag_pact_sealed', 'kept_cinder_die_stamp'],
            factionDeltas: { wayfarer_guild: 6, cinder_crown_cabal: 8 },
            xpReward: 205,
            goldReward: 135,
            itemRewardId: 'cinder_pact_ritual_dagger',
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '重锤砸碎的仅是裹灰废铁，真母模与《松脂伪造的调防印泥》已入你手。高炉虽复工而猜忌未消，你则握有了伪造枢密令的利器。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_windmill_ergot',
    name: '《金麦风车的银锈病》',
    nameEn: 'Silver-Rust Blight of Goldensheaf Mill',
    icon: 'icon_potion',
    regionId: 'settlement_goldensheaf_windmill',
    factionId: 'sunken_bell_abbey',
    recommendedLevel: 2,
    tags: ['frontier_plague', 'druid_ritual', 'inquisition', 'moral_dilemma'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_greyhaven_customs', 'chain_guild_charter_election'],
    yieldsExhibitIds: ['clue_quicksilver_blood_sample', 'clue_cinnabar_tailings'],
    settlementRoute: ['settlement_goldensheaf_windmill', 'settlement_emerald_grove'],
    lore: '炼汞尾渣渗入磨渠，令风车农庄越冬麦粮染上致幻“银锈病”。在秘审司焚仓、翡翠林地古橡净毒与黑浪私枭重金收买之间，裁断河谷粮道命运。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_greyhaven_customs',
        requiredFlag: 'blackwake_smuggling_exposed',
        targetStageId: 'ergot_s2_tainted_granary',
        dcDelta: -2,
        note: '黑浪水银走私网已被揭破，顺藤锁定上游偷排暗管易如反掌。'
      }
    ],
    startStageId: 'ergot_s1_millstream_flour',
    stages: [
      {
        id: 'ergot_s1_millstream_flour',
        title: '泛着银光的石磨面粉',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 88, z: -28 },
        npcSpeaker: '老磨坊主汉斯与净火执事洛伦',
        propKind: 'wagon',
        sceneText: '风车空转，饥民围院。磨坊主汉斯捧着泛银芒的灰白麦粉跪地哀求；净火执事洛伦却命军士往三千石谷仓泼洒火油，欲在午时连磨带粮一并焚净。',
        choices: [
          {
            id: 'c4_s1_investigate_sluice_grain',
            label: '勘验磨渠底泥与麦壳金属结晶，证明系工业汞毒而非深渊腐疫。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'ergot_s2_tainted_granary',
            setWorldFlags: ['ergot_mercury_source_identified'],
            factionDeltas: { sunken_bell_abbey: 5, wayfarer_guild: 4 },
            xpReward: 95,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: 'clue_quicksilver_blood_sample',
            spawnCombatArchetypes: [],
            outcomeText: '你刮出银灰沉淀与《凝汞渗血绷带》：焚仓只会令剧毒汞烟顺风毒杀鸦冠全城！洛伦大骇暂缓举火，容你查验谷仓后渠。'
          },
          {
            id: 'c4_s1_paladin_stay_torches',
            label: '横剑护住谷仓，以神圣感知断言并无恶魔附身，喝退火油兵。',
            skill: null,
            dc: null,
            requiredTag: '圣武士',
            nextStageId: 'ergot_s2_tainted_granary',
            setWorldFlags: ['ergot_mercury_source_identified', 'inquisition_torches_stayed'],
            factionDeltas: { sunken_bell_abbey: 8, border_wardens: 5 },
            xpReward: 105,
            goldReward: 20,
            itemRewardId: 'potion_of_healing',
            yieldsExhibitId: 'clue_quicksilver_blood_sample',
            spawnCombatArchetypes: [],
            outcomeText: '剑脊圣光澄澈，仓内唯余炼金重金属腥臭。洛伦慑于正统圣武士威仪收火退后，你取得《凝汞渗血绷带》并入仓追查毒源。'
          },
          {
            id: 'c4_s1_medicine_diagnose',
            label: '查验惊厥佃农牙龈铅黑线并以硫磺炭水催吐，锁定上游排渣渠。',
            skill: '医术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'ergot_s2_tainted_granary',
            setWorldFlags: ['ergot_farmers_stabilized', 'ergot_mercury_source_identified'],
            factionDeltas: { sunken_bell_abbey: 6 },
            xpReward: 100,
            goldReward: 20,
            itemRewardId: 'itm_quicksilver_ward_salve',
            yieldsExhibitId: 'clue_quicksilver_blood_sample',
            spawnCombatArchetypes: [],
            outcomeText: '三名佃农吐出毒糊转危为安，老汉斯含泪奉上祛汞灵膏与《凝汞渗血绷带》，引你直奔谷仓后方的偷排涵洞。'
          }
        ]
      },
      {
        id: 'ergot_s2_tainted_granary',
        title: '谷仓暗渠与三方价码',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 95.5, z: -21.5 },
        npcSpeaker: '林地使者艾萝温与买办吉姆',
        propKind: 'chest',
        sceneText: '谷仓涵洞的废矿铅管仍在渗流红泥。三方在此亮出底牌：德鲁伊艾萝温愿引古橡净粮但需护送入林，黑浪买办吉姆出重金私购毒麦，洛伦则催签焚仓令。',
        choices: [
          {
            id: 'c4_s2_seal_pipe_choose_druids',
            label: '抡锤砸封排污铅管，护送染毒母麦赶赴翡翠林地圣环净毒。',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'ergot_s3_final_harvest_rite',
            setWorldFlags: ['ergot_tailings_pipe_crushed', 'ergot_chose_druid_rite'],
            factionDeltas: { sunken_bell_abbey: 8, wayfarer_guild: 6, cinder_crown_cabal: -8 },
            xpReward: 125,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: [],
            outcomeText: '铅管砸死断流，你收起《上游暗渠的朱砂汞渣》，护卫老汉斯的运粮骡车随艾萝温直奔西南翡翠林地圣环。'
          },
          {
            id: 'c4_s2_rogue_sell_to_smugglers',
            label: '与黑浪买办成交，连夜水运掉包毒麦再焚空仓糊弄净火官。',
            skill: null,
            dc: null,
            requiredTag: '游荡者',
            nextStageId: 'ergot_s3_final_harvest_rite',
            setWorldFlags: ['ergot_chose_blackwake_sale'],
            factionDeltas: { wayfarer_guild: -8, sunken_bell_abbey: -10, cinder_crown_cabal: 6 },
            xpReward: 120,
            goldReward: 110,
            itemRewardId: 'alchemist_fire_flask',
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: [],
            outcomeText: '吉姆点付百余金币定金连夜运走毒麦，你收下《上游暗渠的朱砂汞渣》，在艾萝温愤然冷视中前往翡翠林地应付善后。'
          },
          {
            id: 'c4_s2_side_with_inquisition',
            label: '劝洛伦疏散下风庄户掘沟闷烧毒粮，按律彻底断绝外流隐患。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'ergot_s3_final_harvest_rite',
            setWorldFlags: ['ergot_chose_inquisition_burn'],
            factionDeltas: { border_wardens: 5, sunken_bell_abbey: -5, wayfarer_guild: -6 },
            xpReward: 115,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: [],
            outcomeText: '洛伦采纳掩埋闷烧法并拨付抚恤金，三千石口粮终化焦炭。你收妥《上游暗渠的朱砂汞渣》，赴翡翠林地向德鲁伊求取度荒橡实。'
          }
        ]
      },
      {
        id: 'ergot_s3_final_harvest_rite',
        title: '翡翠古环的清浊终局',
        settlementId: 'settlement_emerald_grove',
        worldPos: { x: -74, z: 168 },
        npcSpeaker: '大德鲁伊奥尔德林·苔冠',
        propKind: 'shrine',
        sceneText: '九株千年秋橡环抱翡翠圣泉，大德鲁伊奥尔德林伫立泉心。无论你押粮来此净毒还是焚卖后前来交涉，嗅着汞腥追踪而至的裂冠追兵已合围林环！',
        choices: [
          {
            id: 'c4_s3_defend_druid_purification',
            label: '死守圣泉击退裂冠追兵，助古橡吸净汞毒保住河谷越冬粮。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['windmill_purified_by_druids'],
            factionDeltas: {
              sunken_bell_abbey: 12,
              wayfarer_guild: 12,
              border_wardens: 8,
              cinder_crown_cabal: -15
            },
            xpReward: 210,
            goldReward: 75,
            itemRewardId: 'itm_oakroot_oathblade',
            yieldsExhibitId: 'clue_quicksilver_blood_sample',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'goblin_alchemist_bomber'],
            outcomeText: '古橡气根抽尽银汞化作无害树瘤，三千石金麦重焕清香！奥尔德林授你《秋橡吞根断誓剑》，农庄炊烟安渡寒冬。'
          },
          {
            id: 'c4_s3_finalize_inquisition_ash',
            label: '出示焦土防疫令震慑林卫，索取度荒橡实并带走重金属证物。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['windmill_granary_burned_inquisition'],
            factionDeltas: { border_wardens: 8, wayfarer_guild: -8, sunken_bell_abbey: -4 },
            xpReward: 185,
            goldReward: 90,
            itemRewardId: 'sunken_abbey_vigil_halfplate',
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: [],
            outcomeText: '毒粮绝迹而河谷面价暴涨三倍。奥尔德林冷掷两袋耐寒橡实救济饥民，洛伦则按约奉上守夜半身甲与赏金。'
          },
          {
            id: 'c4_s3_collect_blackwake_bloodgold',
            label: '谎称毒麦已沉涧销毁，转赴林外暗桩结清黑浪私枭尾款。',
            skill: '欺瞒',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['windmill_ergot_sold_blackwake'],
            factionDeltas: { wayfarer_guild: -12, sunken_bell_abbey: -12, cinder_crown_cabal: 10 },
            xpReward: 190,
            goldReward: 150,
            itemRewardId: 'potion_of_speed',
            yieldsExhibitId: 'clue_quicksilver_blood_sample',
            spawnCombatArchetypes: [],
            outcomeText: '你瞒过圣环，在林外收讫百五十金币尾款与加速魔药；流入黑市的银锈麦粉亦令黑浪暗湾自此对你大开绿灯。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_tollgate_mutiny',
    name: '《铁荆棘吊桥兵变》',
    nameEn: 'Mutiny at Ironthorn Drawbridge',
    icon: 'icon_fireball',
    regionId: 'settlement_ironthorn_tollgate',
    factionId: 'border_wardens',
    recommendedLevel: 3,
    tags: ['military_crisis', 'explosive_hazard', 'mercenaries', 'counterfeit_pay'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_coldiron_conspiracy', 'chain_missing_caravan_guards'],
    yieldsExhibitIds: ['clue_saltpeter_requisition', 'clue_scraped_tithe_ledger'],
    settlementRoute: ['settlement_ironthorn_tollgate', 'anchor_faction_keep'],
    lore: '铁荆棘税关长枪连领到整袋铅芯假饷，怒升峡谷吊桥并捆绑十二桶烈性火酒索饷。赶在白银军塞重炮轰桥前登城排险，赴军塞揪出克扣真银的硕鼠。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_coldiron_conspiracy',
        requiredFlag: 'coldiron_ingot_scraped',
        targetStageId: 'mutiny_s3_silverwatch_paymaster',
        dcDelta: -2,
        note: '你已熟稔铅芯假银破绽，可在军塞签押房一眼识破掉包手法。'
      }
    ],
    startStageId: 'mutiny_s1_bridgehead_standoff',
    stages: [
      {
        id: 'mutiny_s1_bridgehead_standoff',
        title: '高悬的铁索吊桥',
        settlementId: 'settlement_ironthorn_tollgate',
        worldPos: { x: 71, z: 66 },
        npcSpeaker: '传令骑兵莱纳斯',
        propKind: 'drawbridge',
        sceneText: '咽喉峡道上百吨包铁吊桥高悬，越冬补给车队堵满南岸。北岸垛口挑着血红讨饷旗，配重链下堆满十二桶紫标火酒，军塞重弩营已在强攻路上。',
        choices: [
          {
            id: 'c5_s1_bard_parley_hail',
            label: '解甲登墩唱响北境老兵《寒冬空饷袋》，请求攀索过涧面谈。',
            skill: null,
            dc: null,
            requiredTag: '吟游诗人',
            nextStageId: 'mutiny_s2_firewine_barricade',
            setWorldFlags: ['mutiny_parley_granted'],
            factionDeltas: { border_wardens: 6, wayfarer_guild: 5 },
            xpReward: 110,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '苍凉军歌抚平垛口火铳，“断矛”罗尔夫抛下检修麻索，准你单身登楼共验假饷。'
          },
          {
            id: 'c5_s1_persuade_parley',
            label: '隔涧高呼炸断官桥必成叛国死囚，提议登楼核验欠饷真伪。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'mutiny_s2_firewine_barricade',
            setWorldFlags: ['mutiny_parley_granted'],
            factionDeltas: { border_wardens: 5 },
            xpReward: 100,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '垛口沉默片刻，罗尔夫甩下铁钩滑索，邀你上楼亲眼看看军塞发下的荒唐饷银。'
          },
          {
            id: 'c5_s1_athletics_underbridge',
            label: '趁两军仰望对峙，沿桥墩湿滑铁铆钉贴激流攀入北岸街垒。',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'mutiny_s2_firewine_barricade',
            setWorldFlags: ['mutiny_underbridge_climbed'],
            factionDeltas: { border_wardens: 5 },
            xpReward: 105,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你借双臂膂力自水雾中悄然翻上绞盘台，骤现罗尔夫身后三步，满场老兵惊骇之余暗服你的胆魄。'
          }
        ]
      },
      {
        id: 'mutiny_s2_firewine_barricade',
        title: '火酒街垒与铅芯饷银',
        settlementId: 'settlement_ironthorn_tollgate',
        worldPos: { x: 77.5, z: 73 },
        npcSpeaker: '哗变连长“断矛”罗尔夫',
        propKind: 'campsite',
        sceneText: '绞盘室火酒与硝烟刺鼻。老连长罗尔夫坐守炸药桶旁，脚下是被斧劈开的铅渣假银币与一纸《灰蜡火油征购单》——北山口阵亡十七名袍泽，换来的竟是废铅。',
        choices: [
          {
            id: 'c5_s2_sleight_cut_fuse',
            label: '借俯身验看假币之机，以靴刃暗挑十二桶火酒的主引线。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'mutiny_s3_silverwatch_paymaster',
            setWorldFlags: ['mutiny_firewine_fuses_cut'],
            factionDeltas: { border_wardens: 8, wayfarer_guild: 6 },
            xpReward: 125,
            goldReward: 20,
            itemRewardId: 'alchemist_fire_flask',
            yieldsExhibitId: 'clue_saltpeter_requisition',
            spawnCombatArchetypes: [],
            outcomeText: '浸油引芯无声断开埋入湿沙，吊桥主链再无炸毁之虞！你收妥《灰蜡火油征购单》，立约赴白银守望军塞揪出贪墨硕鼠。'
          },
          {
            id: 'c5_s2_investigate_paybag_seal',
            label: '查验饷袋双层针脚，证明真银系在军塞签押房被二次掉包。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'mutiny_s3_silverwatch_paymaster',
            setWorldFlags: ['mutiny_paybag_tamper_proven'],
            factionDeltas: { border_wardens: 8 },
            xpReward: 120,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: 'clue_saltpeter_requisition',
            spawnCombatArchetypes: [],
            outcomeText: '狮首外封完好，袋底却缝着秘铸司灰麻细线！罗尔夫省悟系后勤内鬼作祟，奉上《灰蜡火油征购单》，限你三刻钟入塞索饷。'
          },
          {
            id: 'c5_s2_intimidate_rolf_standdown',
            label: '喝问罗尔夫岂能让阵亡弟兄遗孀背负叛名，逼其熄火候信。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'mutiny_s3_silverwatch_paymaster',
            setWorldFlags: ['mutiny_torches_doused'],
            factionDeltas: { border_wardens: 6 },
            xpReward: 115,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: 'clue_saltpeter_requisition',
            spawnCombatArchetypes: [],
            outcomeText: '念及袍泽孤寡，老兵们默默将火把摁入水桶。罗尔夫将假币与《灰蜡火油征购单》拍入你手，静候你自白银军塞带回公道。'
          }
        ]
      },
      {
        id: 'mutiny_s3_silverwatch_paymaster',
        title: '白银军塞的刮改饷册',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 148, z: 139.5 },
        npcSpeaker: '主簿尤斯塔斯与副统领凯拉',
        propKind: 'ledger',
        sceneText: '白银军塞校场重弩待发。签押房内，军需主簿尤斯塔斯正撺掇副统领凯拉立刻轰桥剿匪，其身后铁柜半掩，露出一本反复刀刮改写的拨付总册。',
        choices: [
          {
            id: 'c5_s3_investigate_scraped_ledger',
            label: '当堂抽出《刮改的双层什一税册》，借雪光透视八百真银去向。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'mutiny_s4_drawbridge_resolution',
            setWorldFlags: ['paymaster_eustace_exposed', 'true_paychest_recovered'],
            factionDeltas: { border_wardens: 12, wayfarer_guild: 6, cinder_crown_cabal: -12 },
            xpReward: 145,
            goldReward: 40,
            itemRewardId: 'itm_silverwatch_signet_cloak',
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '旧墨痕映出“转拨南峡裂冠秘仪司”！凯拉震怒擒下尤斯塔斯，起出原封八百真银饷箱并授你巡境披风，全权回桥抚平兵变。'
          },
          {
            id: 'c5_s3_persuade_kaira',
            label: '呈上劈开的铅芯假币与征购令，力劝凯拉莫替贪官屠戮功臣。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'mutiny_s4_drawbridge_resolution',
            setWorldFlags: ['paymaster_eustace_exposed', 'true_paychest_recovered'],
            factionDeltas: { border_wardens: 10, cinder_crown_cabal: -10 },
            xpReward: 140,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '凯拉捏碎假铅币喝停重弩营，命卫兵搜出《刮改的双层什一税册》与截留真银，托你押返铁荆棘吊桥安抚老兵。'
          },
          {
            id: 'c5_s3_rogue_extort_eustace',
            label: '私下堵住尤斯塔斯，勒令其自掏千枚真银平账并奉上封口金。',
            skill: null,
            dc: null,
            requiredTag: '游荡者',
            nextStageId: 'mutiny_s4_drawbridge_resolution',
            setWorldFlags: ['true_paychest_recovered', 'eustace_bled_dry'],
            factionDeltas: { border_wardens: 4, wayfarer_guild: 5 },
            xpReward: 135,
            goldReward: 110,
            itemRewardId: null,
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '尤斯塔斯魂飞魄散，吐出原封八百真银饷箱、百一十枚金币及《刮改的双层什一税册》，只求称病脱身。'
          }
        ]
      },
      {
        id: 'mutiny_s4_drawbridge_resolution',
        title: '铁索落锁与枪阵归心',
        settlementId: 'settlement_ironthorn_tollgate',
        worldPos: { x: 76, z: 72 },
        npcSpeaker: '连长罗尔夫与灰印督战队',
        propKind: 'drawbridge',
        sceneText: '当你押真银赶回闸楼，秘铸司派出的灰印灭口队正欲射火箭引爆火酒桶，将老兵与贪墨罪证同葬谷底！罗尔夫横矛护住绞盘，静待号令。',
        choices: [
          {
            id: 'c5_s4_pay_and_enlist_wardens',
            label: '当场开箱发饷，率重振士气的长枪连反杀灭口队并收编巡林卫。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['ironthorn_bridge_reopened', 'mutineers_enlisted_wardens'],
            factionDeltas: { border_wardens: 18, wayfarer_guild: 12, cinder_crown_cabal: -15 },
            xpReward: 220,
            goldReward: 85,
            itemRewardId: 'silverwatch_heavy_crossbow',
            yieldsExhibitId: 'clue_saltpeter_requisition',
            spawnCombatArchetypes: ['false_seal_pikeman', 'false_seal_pikeman'],
            outcomeText: '真银落袋士气如虹，长枪阵随你挑翻全部灭口私兵！吊桥合拢商道重开，罗尔夫率全连老兵归入霜松巡林卫听调。'
          },
          {
            id: 'c5_s4_peaceful_amnesty_charter',
            label: '宣读凯拉免罪手令并发放抚恤，借军塞铁骑军威震退灭口私兵。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['ironthorn_bridge_reopened'],
            factionDeltas: { border_wardens: 14, wayfarer_guild: 14, cinder_crown_cabal: -10 },
            xpReward: 205,
            goldReward: 95,
            itemRewardId: 'ravencrown_nightwatch_shield',
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '远见白银骑兵旌旗，灰印私兵仓皇遁林。百吨吊桥平落，南岸滞留商队欢声雷动，头车掌柜奉上重金与夜巡盾致谢。'
          },
          {
            id: 'c5_s4_detonate_firewine_ambush',
            label: '诱敌深入栈桥窄口后踢翻火酒桶轰击，彻底全歼秘铸司爪牙。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['ironthorn_bridge_reopened', 'ironthorn_firewine_detonated'],
            factionDeltas: { border_wardens: 10, wayfarer_guild: 2, cinder_crown_cabal: -20 },
            xpReward: 215,
            goldReward: 70,
            itemRewardId: 'alchemist_fire_flask',
            yieldsExhibitId: 'clue_saltpeter_requisition',
            spawnCombatArchetypes: ['false_seal_pikeman', 'sanctum_quicksilver_acolyte'],
            outcomeText: '烈焰席卷北桥头将灭口队炸得灰飞烟灭！吊桥辅板虽需抢修数日，裂冠秘铸司在铁荆棘的暗桩已被连根拔起。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_crowncrag_bellringer',
    name: '《鸦冠无声晚钟》',
    nameEn: 'The Silent Vespers of Crowncrag',
    icon: 'icon_eldritch',
    regionId: 'anchor_high_town',
    factionId: 'sunken_bell_abbey',
    recommendedLevel: 3,
    tags: ['gothic_mystery', 'abyssal_ritual', 'tuning_rod', 'barrow_dungeon'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_ancestral_anvil_relight'],
    yieldsExhibitIds: ['clue_seven_knell_rubbing', 'clue_violet_ash_phial'],
    settlementRoute: ['anchor_high_town', 'settlement_shattered_blade_barrow'],
    lore: '鸦冠城礼拜堂连续七夜绳动而无钟声——百斤祝圣钟舌遭人锯走，改铸为震裂深渊封印的“第七响调音杖”。自暗巷铜铺追至碎刃古冢，阻截破封试鸣。',
    crossQuestHooks: [],
    startStageId: 'bell_s1_silent_belfry',
    stages: [
      {
        id: 'bell_s1_silent_belfry',
        title: '有绳无声的戌时钟楼',
        settlementId: 'anchor_high_town',
        worldPos: { x: 166, z: -88.5 },
        npcSpeaker: '盲眼守钟人马修斯',
        propKind: 'bell',
        sceneText: '寒鸦栖满鸦冠礼拜堂尖拱。盲眼守钟人马修斯准点拉动麻绳，两吨青铜巨钟摇摆却寂然无声——钟腹内悬的竟是裹黑毡的配重铅砣，祝圣钟舌已被齐根锯断。',
        choices: [
          {
            id: 'c6_s1_investigate_clapper_cut',
            label: '攀梁查验挂环锯屑与铅砣红泥型砂，锁定盗铸铜铺。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'bell_s2_backalley_foundry',
            setWorldFlags: ['bell_clapper_theft_proven'],
            factionDeltas: { sunken_bell_abbey: 6 },
            xpReward: 100,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: 'clue_seven_knell_rubbing',
            spawnCombatArchetypes: [],
            outcomeText: '锯口沾有下城“灰坩埚铜铺”独有的红泥铸砂，钟内壁更以白垩刻着与《七响裂钟铭文拓片》同源的逆音律刻度！'
          },
          {
            id: 'c6_s1_paladin_sense_desecration',
            label: '按手钟壁施展神圣感知，追踪祝圣铜胎残留的渎神共振。',
            skill: null,
            dc: null,
            requiredTag: '圣武士',
            nextStageId: 'bell_s2_backalley_foundry',
            setWorldFlags: ['bell_clapper_theft_proven', 'bell_blessing_cleansed'],
            factionDeltas: { sunken_bell_abbey: 10 },
            xpReward: 110,
            goldReward: 20,
            itemRewardId: 'abbey_bell_censer',
            yieldsExhibitId: 'clue_seven_knell_rubbing',
            spawnCombatArchetypes: [],
            outcomeText: '圣光映出钟腹逆刻音律：盗贼欲将圣银青铜钟舌重铸为破封邪器，气息直指下城灰坩埚铜铺。马修斯奉上守夜铜提炉与《七响裂钟铭文拓片》。'
          },
          {
            id: 'c6_s1_bard_acoustic_pitch',
            label: '轻叩钟唇测算缺失钟舌谐波，还原盗钟者所求的深渊低频。',
            skill: null,
            dc: null,
            requiredTag: '吟游诗人',
            nextStageId: 'bell_s2_backalley_foundry',
            setWorldFlags: ['bell_clapper_theft_proven', 'seventh_knell_pitch_memorized'],
            factionDeltas: { sunken_bell_abbey: 8 },
            xpReward: 110,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: 'clue_seven_knell_rubbing',
            spawnCombatArchetypes: [],
            outcomeText: '余音指向专震冷铁镇魂链的“裂钟第七响调音杖”！你收好《七响裂钟铭文拓片》，循铅砣未干的红泥味直扑下城灰坩埚铜铺。'
          }
        ]
      },
      {
        id: 'bell_s2_backalley_foundry',
        title: '暗巷铜铺的紫焰坩埚',
        settlementId: 'anchor_high_town',
        worldPos: { x: 153.5, z: -101 },
        npcSpeaker: '癫狂铜匠塞巴斯蒂安',
        propKind: 'anvil',
        sceneText: '下城“灰坩埚铜铺”黑布封窗，门缝渗出幽紫冷火。双耳塞蜡的铜匠瘫在碎泥范旁傻笑，三尺倒刺调音杖已被取走，唯余通向城外碎刃古冢的湿泥靴印。',
        choices: [
          {
            id: 'c6_s2_arcana_analyze_mold',
            label: '收集坩埚紫灰，解析泥范音槽结构找出折断调音杖的谐振砂眼。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'bell_s3_shattered_barrow',
            setWorldFlags: ['tuning_rod_flaw_known'],
            factionDeltas: { sunken_bell_abbey: 6 },
            xpReward: 125,
            goldReward: 20,
            itemRewardId: 'itm_alembic_frost_vial',
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: [],
            outcomeText: '你收妥《冷焰紫灰玻璃管》，看穿急火浇铸的调音杖在第三音节留有致命砂眼，当即奔赴碎刃古冢截击试鸣。'
          },
          {
            id: 'c6_s2_intimidate_bronzesmith',
            label: '拔去铜匠耳中蜂蜡泼水激醒，逼问买主身份与古冢试钟时辰。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'bell_s3_shattered_barrow',
            setWorldFlags: ['barrow_ritual_timing_known'],
            factionDeltas: { border_wardens: 5 },
            xpReward: 115,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: [],
            outcomeText: '铜匠惨叫招认系沉钟叛逃司祭莫尔所购，今夜子时将在碎刃古冢借回音壁试敲第一响。你取走《冷焰紫灰玻璃管》星夜追击。'
          },
          {
            id: 'c6_s2_religion_bless_slag',
            label: '收集泥范内未受玷污的祝圣余铜铸成镇音楔，赶赴古冢破法。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: 'bell_s3_shattered_barrow',
            setWorldFlags: ['blessed_bronze_wedge_cast'],
            factionDeltas: { sunken_bell_abbey: 8 },
            xpReward: 120,
            goldReward: 15,
            itemRewardId: 'scroll_speak_with_dead',
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: [],
            outcomeText: '你铸就克制逆音律的青铜镇音楔，连同暗格卷轴与《冷焰紫灰玻璃管》一并携出，疾驰城外碎刃古冢。'
          }
        ]
      },
      {
        id: 'bell_s3_shattered_barrow',
        title: '碎刃古冢的第七响试鸣',
        settlementId: 'settlement_shattered_blade_barrow',
        worldPos: { x: 212, z: -146 },
        npcSpeaker: '叛逃司祭莫尔',
        propKind: 'shrine',
        sceneText: '碎刃古冢环室如倒扣巨钟，墓壁插满旧朝断剑。叛逃司祭莫尔高举钟舌熔铸的《深渊第七响调音杖》敲下初响，满室残剑悬空悲鸣，石穹裂纹骤现！',
        choices: [
          {
            id: 'c6_s3_shatter_rod_restore_bell',
            label: '强攻祭坛斩杀叛逃司祭，击碎邪杖将祝圣青铜重铸归还钟楼。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['crowncrag_bell_restored'],
            factionDeltas: { sunken_bell_abbey: 16, border_wardens: 10, cinder_crown_cabal: -16 },
            xpReward: 215,
            goldReward: 85,
            itemRewardId: 'sunken_bell_silver_mace',
            yieldsExhibitId: 'clue_seven_knell_rubbing',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'sanctum_quicksilver_acolyte'],
            outcomeText: '你一击震碎逆铭音槽斩毙莫尔！两日后祝圣钟舌重悬鸦冠礼拜堂，庄严晚钟再彻边城，守夜派奉上《沉钟圣银钉头锤》致谢。'
          },
          {
            id: 'c6_s3_claim_abyssal_tuning_rod',
            label: '以绝缘鹿皮夺下完好调音杖封入铅匣，化作己用谐振秘器。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['abyssal_tuning_rod_claimed'],
            factionDeltas: { sunken_bell_abbey: -6, wayfarer_guild: 5, cinder_crown_cabal: -10 },
            xpReward: 210,
            goldReward: 70,
            itemRewardId: 'itm_coldiron_tuning_fork',
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte'],
            outcomeText: '你击毙司祭后以封音印锁住邪杖，改制为《第七响冷铁音叉》。鸦冠晚钟虽自此永寂，你却掌握了共鸣古矮人炉心的禁忌频率。'
          },
          {
            id: 'c6_s3_persuade_acolyte_surrender',
            label: '点破古冢石穹撑不过第二击，劝莫尔弃杖投诚换取宽恕。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['crowncrag_bell_restored', 'bell_cultist_turned'],
            factionDeltas: { sunken_bell_abbey: 14, cinder_crown_cabal: -12 },
            xpReward: 205,
            goldReward: 80,
            itemRewardId: 'blind_pilgrim_rosary',
            yieldsExhibitId: 'clue_seven_knell_rubbing',
            spawnCombatArchetypes: [],
            outcomeText: '坠石惊醒狂热，莫尔颤抖弃杖就擒，供出裂冠圣堂冬至夜连敲七响毁封的密谋。晚钟重鸣鸦冠城，核心口供亦入你手。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_inquisitor_prisoner',
    name: '《黑狱第七号铁笼》',
    nameEn: 'Iron Cage Seven of the Black Gaol',
    icon: 'icon_skull',
    regionId: 'anchor_faction_keep',
    factionId: 'border_wardens',
    recommendedLevel: 4,
    tags: ['prison_break', 'inquisition_gaol', 'winter_solstice_cipher', 'cliff_setpiece'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_coldiron_conspiracy'],
    yieldsExhibitIds: ['clue_brass_astrolabe_ring', 'clue_lead_seal_writ'],
    settlementRoute: ['anchor_faction_keep', 'settlement_inquisitor_gaol'],
    lore: '军塞旧档暗藏黑账：传闻暴毙的首席铸币官奥尔德斯实被囚于东崖荒废黑狱的第七号悬笼，掌心烙着冬至食相真密匙。潜入绝壁黑狱救人，决断证人归属。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_coldiron_conspiracy',
        requiredFlag: 'royal_silver_die_identified',
        targetStageId: 'gaol_s3_cliff_cage_seven',
        dcDelta: -3,
        note: '你报出七号旧银模月牙缺口，盲眼铸币官立知你非秘审司密探。'
      }
    ],
    startStageId: 'gaol_s1_silverwatch_archives',
    stages: [
      {
        id: 'gaol_s1_silverwatch_archives',
        title: '北塔囚籍里的无名死囚',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 155, z: 147 },
        npcSpeaker: '老典狱文书康拉德',
        propKind: 'ledger',
        sceneText: '白银军塞北塔档案室霉冷幽暗。老文书康拉德悄悄抽出一张盖总造币署残印的铅封回执：黑衣骑手每月往废弃十年的东崖黑狱送粮，上书“七号笼活口未吐冬至星数”。',
        choices: [
          {
            id: 'c7_s1_investigate_ration_route',
            label: '对照防冻鲸油刻度与东崖里程，推算黑狱绞盘换岗空窗。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gaol_s2_broken_causeway',
            setWorldFlags: ['gaol_winch_schedule_known'],
            factionDeltas: { border_wardens: 5 },
            xpReward: 105,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: 'clue_lead_seal_writ',
            spawnCombatArchetypes: [],
            outcomeText: '鲸油专供海崖吊笼铁链防冻！你标出东崖黑狱侧翼排水栈道，收妥《蚀纹铅封密函》踏雪东行。'
          },
          {
            id: 'c7_s1_sleight_duplicate_key',
            label: '借核对旧锁清册用蜂蜡拓下双齿母钥齿纹，现场锉出副钥。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gaol_s2_broken_causeway',
            setWorldFlags: ['gaol_duplicate_key_forged'],
            factionDeltas: { border_wardens: 5 },
            xpReward: 115,
            goldReward: 20,
            itemRewardId: 'itm_inquisitor_shackle_key',
            yieldsExhibitId: 'clue_lead_seal_writ',
            spawnCombatArchetypes: [],
            outcomeText: '一把严丝合缝的《审判庭双齿冷铁钥》与《蚀纹铅封密函》入囊，纵使海崖吊笼锁死风口亦可无声启锁。'
          },
          {
            id: 'c7_s1_paladin_vow_rescue',
            label: '立下骑士誓言：必破私设黑狱，将笼中证人活着带回阳光下。',
            skill: null,
            dc: null,
            requiredTag: '圣武士',
            nextStageId: 'gaol_s2_broken_causeway',
            setWorldFlags: ['gaol_paladin_oath_sworn'],
            factionDeltas: { border_wardens: 8, sunken_bell_abbey: 6 },
            xpReward: 115,
            goldReward: 25,
            itemRewardId: 'potion_of_greater_healing',
            yieldsExhibitId: 'clue_lead_seal_writ',
            spawnCombatArchetypes: [],
            outcomeText: '康拉德眼眶微湿，奉上强效伤药、岗哨口令与《蚀纹铅封密函》，目送你奔赴东崖荒废秘审司黑狱。'
          }
        ]
      },
      {
        id: 'gaol_s2_broken_causeway',
        title: '悬崖黑狱的断栈暗哨',
        settlementId: 'settlement_inquisitor_gaol',
        worldPos: { x: 191, z: 182 },
        npcSpeaker: '看守长“铁钩”维恩',
        propKind: 'campsite',
        sceneText: '荒废黑狱孤悬百尺冰海绝壁，断桥下白浪如雷。秘铸司看守长“铁钩”维恩把守前庭绞盘——一旦强闯，只需一斧砍断配重缆，井下七号铁笼便会坠海粉身碎骨！',
        choices: [
          {
            id: 'c7_s2_rogue_pin_counterweight',
            label: '沿绝壁背风面潜入前庭下方，以冷铁钉锁死绞盘棘轮。',
            skill: null,
            dc: null,
            requiredTag: '游荡者',
            nextStageId: 'gaol_s3_cliff_cage_seven',
            setWorldFlags: ['gaol_winch_jammed_safe'],
            factionDeltas: { border_wardens: 8 },
            xpReward: 135,
            goldReward: 30,
            itemRewardId: 'scroll_misty_step_lv2',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '钢钉死死咬住齿轮死角，纵砍副缆亦无法坠笼！你顺势抹晕暗哨，无声潜入核心吊笼风井。'
          },
          {
            id: 'c7_s2_drow_shadow_infiltration',
            label: '唤起黑暗术吞没前庭火盆，趁敌失明大乱夺下绞盘控制室。',
            skill: null,
            dc: null,
            requiredTag: '卓尔',
            nextStageId: 'gaol_s3_cliff_cage_seven',
            setWorldFlags: ['gaol_winch_jammed_safe', 'gaol_wardens_routed'],
            factionDeltas: { border_wardens: 6, cinder_crown_cabal: -12 },
            xpReward: 145,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['false_seal_pikeman'],
            outcomeText: '魔法黑雾瞬吞火光，维恩摸不到缆绳便被你一举击溃，七号悬笼升降大权尽归你手！'
          },
          {
            id: 'c7_s2_intimidate_or_blitz',
            label: '亮出铅封提押令冒充枢密院夜巡督察，喝令维恩锁死绞盘退避。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gaol_s3_cliff_cage_seven',
            setWorldFlags: ['gaol_warden_bluffed'],
            factionDeltas: { wayfarer_guild: 5 },
            xpReward: 130,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '维恩验看铅封不假，忌惮枢密院酷烈手段，忙插死绞盘保险销让开通往风井的铁门。'
          }
        ]
      },
      {
        id: 'gaol_s3_cliff_cage_seven',
        title: '风口之上的第七号铁笼',
        settlementId: 'settlement_inquisitor_gaol',
        worldPos: { x: 196, z: 188 },
        npcSpeaker: '盲眼铸币官奥尔德斯·鹤',
        propKind: 'iron_cage',
        sceneText: '四丈穿风竖井海风倒灌，摇回井台的八角冷铁笼内蜷着蜡布蒙眼、十指满是火钳烙疤的奥尔德斯。他怀护半枚弯折铜环嘶喊：“宁死休想叫我替马洛斯校准祭坛！”',
        choices: [
          {
            id: 'c7_s3_persuade_minter_trust',
            label: '割绳披衣，据实告知正追查伪银与裂冠阴谋，请授冬至真密匙。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'gaol_s4_cipher_sanctuary',
            setWorldFlags: ['minter_aldous_freed', 'winter_solstice_cipher_decoded'],
            factionDeltas: { border_wardens: 10, sunken_bell_abbey: 10, cinder_crown_cabal: -12 },
            xpReward: 155,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: [],
            outcomeText: '奥尔德斯感念暖意，摊开烙痕斑驳的手掌——真密匙正是掌纹间的岁差修正值！他奉上《刻有裂冠坐标的黄铜星盘轮》，点破主祭算错半刻食相的致命空窗。'
          },
          {
            id: 'c7_s3_sleight_pick_and_extract',
            label: '无声挑开连心脚镣不惊笼顶警铃，先背老人脱离风井。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gaol_s4_cipher_sanctuary',
            setWorldFlags: ['minter_aldous_freed', 'winter_solstice_cipher_decoded'],
            factionDeltas: { border_wardens: 8, wayfarer_guild: 6 },
            xpReward: 150,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: [],
            outcomeText: '锁簧轻弹铜铃未响！脱困后的奥尔德斯在撤离途中倾囊相授掌纹食相密匙，并交出《刻有裂冠坐标的黄铜星盘轮》。'
          },
          {
            id: 'c7_s3_investigate_palm_cipher',
            label: '借风灯辨识老人掌心火钳疤痕排布，结合星盘残环自行破译岁差。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gaol_s4_cipher_sanctuary',
            setWorldFlags: ['minter_aldous_freed', 'winter_solstice_cipher_decoded'],
            factionDeltas: { sunken_bell_abbey: 8, wayfarer_guild: 6 },
            xpReward: 150,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: [],
            outcomeText: '你一眼识破那系皇家天文台三进制星度码！奥尔德斯叹服不已，交出《刻有裂冠坐标的黄铜星盘轮》，扶你手臂撤回白银军塞。'
          }
        ]
      },
      {
        id: 'gaol_s4_cipher_sanctuary',
        title: '暗渠密室的证人去留',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 146.5, z: 145.5 },
        npcSpeaker: '奥尔德斯与离叛灰指信使',
        propKind: 'traveler',
        sceneText: '返抵军塞外侧暗渠密室，巡林卫暗桩已在候审，阴影里却多了一名裂冠离叛派信使——愿以重金与圣堂侧翼水闸图换走奥尔德斯本人去反制主祭。',
        choices: [
          {
            id: 'c7_s4_shelter_with_wardens_abbey',
            label: '严拒交易，交巡林卫与修道院共同庇护老人，向盟友公开真密匙。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['minter_aldous_rescued'],
            factionDeltas: {
              border_wardens: 15,
              sunken_bell_abbey: 15,
              wayfarer_guild: 10,
              cinder_crown_cabal: -12
            },
            xpReward: 230,
            goldReward: 90,
            itemRewardId: 'starash_channeling_staff',
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte'],
            outcomeText: '击退强掳暗探后，奥尔德斯安抵修道院写下揭穿伪银与冬至空窗的誓书，三大正义阵营对你的信赖登顶！'
          },
          {
            id: 'c7_s4_broker_cabal_defector_exchange',
            label: '只抄录食相修正表换取离叛派水闸图，奥尔德斯仍留军塞受保。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['minter_aldous_rescued', 'cabal_sluice_map_obtained'],
            factionDeltas: { border_wardens: 10, cinder_crown_cabal: 10 },
            xpReward: 225,
            goldReward: 115,
            itemRewardId: 'quicksilver_eye_brooch',
            yieldsExhibitId: 'clue_lead_seal_writ',
            spawnCombatArchetypes: [],
            outcomeText: '信使携星表满意离去，留下圣堂泄水闸图、《蚀纹铅封密函》与百余金币；奥尔德斯亦安留军塞疗养，两全其美。'
          },
          {
            id: 'c7_s4_hand_over_to_cabal',
            label: '收下重金与黑钢护符，将知晓王室丑闻的奥尔德斯押交离叛派。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['minter_handed_to_cabal'],
            factionDeltas: { border_wardens: -15, sunken_bell_abbey: -12, cinder_crown_cabal: 18 },
            xpReward: 205,
            goldReward: 165,
            itemRewardId: 'split_crown_forged_amulet',
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: [],
            outcomeText: '老人的怒骂消散在风雪暗渠。你记下冬至密匙赚得满囊金银，北塔老文书康拉德却自此再不肯正眼看你。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_missing_caravan_guards',
    name: '《断崖押运队生还者》',
    nameEn: 'Survivors of the Cliffside Escort',
    icon: 'icon_bow',
    regionId: 'anchor_mill_gorge',
    factionId: 'border_wardens',
    recommendedLevel: 2,
    tags: ['search_and_rescue', 'goblin_outpost', 'betrayal', 'frontier_survival'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_tollgate_mutiny'],
    yieldsExhibitIds: ['clue_silver_fletched_shaft', 'clue_ciphered_saddle_tally'],
    settlementRoute: ['anchor_mill_gorge', 'anchor_goblin_watch', 'settlement_frostridge_crag'],
    lore: '北上第四押运队在恶地失联，官府草率定案地精全歼；旅店家属却收到带白银破甲断箭的血信鸽。闯断桥地精哨卡、攀霜脊断崖，在灭口队刀下抢回活口。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_tollgate_mutiny',
        requiredFlag: 'mutineers_enlisted_wardens',
        targetStageId: 'escort_s3_frostridge_holdout',
        dcDelta: -2,
        note: '归附巡林卫的铁荆棘老兵熟知北山号角暗语，令断崖残兵立卸戒心。'
      }
    ],
    startStageId: 'escort_s1_stonemill_inn',
    stages: [
      {
        id: 'escort_s1_stonemill_inn',
        title: '橡木桶旅店的冻血鸽筒',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: -1.5, z: -4.8 },
        npcSpeaker: '眷属玛尔塔与独眼巡林哨兵',
        propKind: 'traveler',
        sceneText: '碎石驿旅店檐下冷雨凄迷。妇人玛尔塔攥着撞死窗台的信鸽，铜筒内唯余半截刷白银尾漆的破甲箭羽——断桥地精绝用不起军塞精锐特供的银羽矢！',
        choices: [
          {
            id: 'c8_s1_investigate_fletching',
            label: '检验箭羽血痂时日与鸽爪灰白冰苔，推算生还者受困方位。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'escort_s2_goblin_trophy_rack',
            setWorldFlags: ['escort_pigeon_moss_traced'],
            factionDeltas: { border_wardens: 5 },
            xpReward: 95,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: 'clue_silver_fletched_shaft',
            spawnCombatArchetypes: [],
            outcomeText: '血迹未过两日，鸽爪冰石蕊仅产于断桥以北的霜脊断崖！你收妥《银漆尾羽断箭》，先行赶赴断桥地精哨卡搜寻路标。'
          },
          {
            id: 'c8_s1_persuade_scout_intel',
            label: '安抚玛尔塔并请廊下老哨兵开口，追查押运队临行改道内情。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'escort_s2_goblin_trophy_rack',
            setWorldFlags: ['escort_reroute_order_known'],
            factionDeltas: { border_wardens: 6, wayfarer_guild: 4 },
            xpReward: 95,
            goldReward: 20,
            itemRewardId: 'potion_of_healing',
            yieldsExhibitId: 'clue_silver_fletched_shaft',
            spawnCombatArchetypes: [],
            outcomeText: '老哨兵低语：押运队临行被军需特使急令改道断桥恶地，定是撞破脏银车队遭灭口！你收下伤药与《银漆尾羽断箭》即刻西行。'
          },
          {
            id: 'c8_s1_perception_saddle_oil',
            label: '细嗅鸽筒松焦鞍油味，辨识筒底暗刻的三道骑兵求救划痕。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'escort_s2_goblin_trophy_rack',
            setWorldFlags: ['escort_distress_code_read'],
            factionDeltas: { border_wardens: 6 },
            xpReward: 90,
            goldReward: 15,
            itemRewardId: null,
            yieldsExhibitId: 'clue_silver_fletched_shaft',
            spawnCombatArchetypes: [],
            outcomeText: '三长两短系巡林骑兵“退守高崖、粮尽待援”暗码！你收起《银漆尾羽断箭》，疾赴西境断桥地精哨卡。'
          }
        ]
      },
      {
        id: 'escort_s2_goblin_trophy_rack',
        title: '断桥哨卡的战利品木棚',
        settlementId: 'anchor_goblin_watch',
        worldPos: { x: -113, z: -90 },
        npcSpeaker: '地精头目格里兹·铜牙',
        propKind: 'campsite',
        sceneText: '恶地断拱木棚挂满残盾。地精头目格里兹正拿匕首乱撬一副被银羽箭射穿的巡林鞍包，嘟囔着人类自己射杀自己人，只恨北边雪崖逃掉的两个硬骨头难啃。',
        choices: [
          {
            id: 'c8_s2_combat_storm_outpost',
            label: '拔刃突袭断桥哨卡，击溃拾荒地精夺回鞍包与北崖血迹路标。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'escort_s3_frostridge_holdout',
            setWorldFlags: ['goblin_trophy_rack_cleared'],
            factionDeltas: { border_wardens: 10, wayfarer_guild: 6 },
            xpReward: 145,
            goldReward: 45,
            itemRewardId: 'frostpine_recurve_bow',
            yieldsExhibitId: 'clue_ciphered_saddle_tally',
            spawnCombatArchetypes: ['goblin_iron_raider', 'goblin_alchemist_bomber'],
            outcomeText: '哨卡地精溃散入岩缝，你自鞍包夹层起出《鞍架夹层暗码货单》与反曲弓，循雪地血迹直扑北方霜脊断崖！'
          },
          {
            id: 'c8_s2_intimidate_goblin_boss',
            label: '一剑劈断木棚支柱，喝令交出人类鞍包与逃兵去向否则焚桥。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'escort_s3_frostridge_holdout',
            setWorldFlags: ['goblin_boss_cowed'],
            factionDeltas: { border_wardens: 8 },
            xpReward: 125,
            goldReward: 30,
            itemRewardId: 'goblin_oil_lantern_targe',
            yieldsExhibitId: 'clue_ciphered_saddle_tally',
            spawnCombatArchetypes: [],
            outcomeText: '木棚半塌，格里兹尖叫奉上藏有《鞍架夹层暗码货单》的鞍包，指明残兵躲在霜脊断崖冰缝，且刚有一队黑衣弩手追上雪山！'
          },
          {
            id: 'c8_s2_sleight_pilfer_saddlebag',
            label: '趁峡风吹灭油灯摸进木棚，割走夹层鞍包并顺走火药囊。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'escort_s3_frostridge_holdout',
            setWorldFlags: ['goblin_saddlebag_stolen'],
            factionDeltas: { wayfarer_guild: 6 },
            xpReward: 125,
            goldReward: 25,
            itemRewardId: 'itm_sapper_blast_satchel',
            yieldsExhibitId: 'clue_ciphered_saddle_tally',
            spawnCombatArchetypes: [],
            outcomeText: '地精在黑暗中自相撕打之际，你已携《鞍架夹层暗码货单》与火药囊掠过北径，全速抢在灭口队前奔赴霜脊断崖。'
          }
        ]
      },
      {
        id: 'escort_s3_frostridge_holdout',
        title: '霜脊冰缝的最后两支枪',
        settlementId: 'settlement_frostridge_crag',
        worldPos: { x: -148, z: -156 },
        npcSpeaker: '押运队旗官亨利克',
        propKind: 'campsite',
        sceneText: '霜脊断崖寒风如割。半山冰缝内，肩插断箭的旗官亨利克死死护住昏迷号手与怀中《内鬼伏击名录》；下方雪坡三十步外，三名银羽重弩私兵正逼近焚洞！',
        choices: [
          {
            id: 'c8_s3_rescue_combat_rout',
            label: '自侧翼雪坡悍然杀出全歼灭口弩手，护送生还者与名录返驿。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['frostridge_survivors_rescued'],
            factionDeltas: { border_wardens: 18, wayfarer_guild: 12, cinder_crown_cabal: -16 },
            xpReward: 215,
            goldReward: 85,
            itemRewardId: 'itm_warden_horn_of_frostpine',
            yieldsExhibitId: 'clue_silver_fletched_shaft',
            spawnCombatArchetypes: ['false_seal_pikeman', 'false_seal_pikeman'],
            outcomeText: '灭口私兵血溅雪坡！亨利克奉上内鬼血书名录与巡林号角，返驿与妻重逢，北峡巡林卫自此视你为生死兄弟。'
          },
          {
            id: 'c8_s3_persuade_avalanche_bluff',
            label: '据崖顶吹响集结哨并晃动火药引信，诈称援军合围惊退追兵。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['frostridge_survivors_rescued'],
            factionDeltas: { border_wardens: 15, wayfarer_guild: 10, cinder_crown_cabal: -10 },
            xpReward: 205,
            goldReward: 75,
            itemRewardId: 'frostpine_ranger_brigandine',
            yieldsExhibitId: 'clue_ciphered_saddle_tally',
            spawnCombatArchetypes: [],
            outcomeText: '哨音回荡雪谷且崖雪欲崩，灭口弩手弃械仓皇逃窜！你护送两名生还者平安下山，获赠巡林卫镶钉皮甲。'
          },
          {
            id: 'c8_s3_extort_traitor_roster',
            label: '击退追兵后私扣《内鬼伏击名录》，留作日后勒索军塞变节军官。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['frostridge_survivors_rescued', 'traitor_roster_suppressed'],
            factionDeltas: { border_wardens: 4, cinder_crown_cabal: 8 },
            xpReward: 195,
            goldReward: 145,
            itemRewardId: 'weathered_mercenary_leather',
            yieldsExhibitId: 'clue_ciphered_saddle_tally',
            spawnCombatArchetypes: ['false_seal_pikeman'],
            outcomeText: '亨利克虽得返家团聚，名录却落入你私囊。三日后，军塞两名涉案校官悄悄奉上百四十五枚封口金币。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_guild_charter_election',
    name: '《灰铁商盟执事改选》',
    nameEn: 'The Grey-Iron Charter Syndic Election',
    icon: 'icon_crown',
    regionId: 'settlement_greyhaven_port',
    factionId: 'wayfarer_guild',
    recommendedLevel: 3,
    tags: ['political_intrigue', 'election', 'silver_dawn', 'blackwake_syndicate'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_greyhaven_customs',
      'chain_coldiron_conspiracy',
      'chain_windmill_ergot'
    ],
    yieldsExhibitIds: ['clue_scraped_tithe_ledger', 'clue_melted_inspector_badge'],
    settlementRoute: ['settlement_greyhaven_port', 'anchor_high_town'],
    lore: '灰铁商盟总执事改选悬而未决：保商派霍尔顿、军管派薇蕾娜与黑浪扶持的科尔乌斯票数僵持。亲赴鸦冠集市追查前巡查官失踪案，执掌四张决胜摇摆票。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_greyhaven_customs',
        requiredFlag: 'blackwake_smuggling_exposed',
        targetStageId: 'election_s4_greyhaven_ballot',
        dcDelta: -3,
        note: '科尔乌斯走私案已曝光，其买票阵营瓦解，游说行东易如反掌。'
      },
      {
        sourceChainId: 'chain_greyhaven_customs',
        requiredFlag: 'blackwake_silent_partner',
        targetStageId: 'election_s3_goldscale_backroom',
        dcDelta: -3,
        note: '你手握科尔乌斯免检走私真迹，可在密室直接支配黑浪选票。'
      },
      {
        sourceChainId: 'chain_coldiron_conspiracy',
        requiredFlag: 'coldiron_diversion_traced',
        targetStageId: 'election_s2_crowncrag_bazaar',
        dcDelta: -2,
        note: '你曾替商盟追回冷铁真账，鸦冠铁器行东天然信服你的证言。'
      }
    ],
    startStageId: 'election_s1_charter_hall',
    stages: [
      {
        id: 'election_s1_charter_hall',
        title: '灰港会馆的三席交锋',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -212, z: 46.5 },
        npcSpeaker: '监票长老埃德蒙·金锤',
        propKind: 'ledger',
        sceneText: '灰港航运会馆黄铜天平高悬：霍尔顿疾呼彻查伪银，薇蕾娜力推军管加税，科尔乌斯许诺夜航免检。三方各握五票，决胜的鸦冠集市四席却因巡查官失踪噤若寒蝉。',
        choices: [
          {
            id: 'c9_s1_investigate_missing_inspector',
            label: '调阅失踪巡查官最后的鸦冠查税副单，追索摇摆行东受胁内情。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'election_s2_crowncrag_bazaar',
            setWorldFlags: ['election_inspector_trail_found'],
            factionDeltas: { wayfarer_guild: 5 },
            xpReward: 100,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '残单显示巡查官系在查获白银黎明军官与黑浪私分护航税当夜失踪！你即刻动身前往鸦冠设防边城。'
          },
          {
            id: 'c9_s1_bard_read_factions',
            label: '周旋席间倾听低语，摸清两派拿捏鸦冠四名行东的债务软肋。',
            skill: null,
            dc: null,
            requiredTag: '吟游诗人',
            nextStageId: 'election_s2_crowncrag_bazaar',
            setWorldFlags: ['election_swing_debts_known'],
            factionDeltas: { wayfarer_guild: 6 },
            xpReward: 110,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三巡麦酒摸清底牌：皮毛商欠黑浪印子钱，药材商惧军方扣批文。你携秘辛赶赴鸦冠设防边城破局。'
          },
          {
            id: 'c9_s1_persuade_elder_mandate',
            label: '说服埃德蒙长老签发《特任查票使手令》，授你正式清票权限。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'election_s2_crowncrag_bazaar',
            setWorldFlags: ['election_auditor_writ_granted'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 105,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '长老唯恐商盟沦为军阀或私枭钱袋，盖下金锤印信并拨三十金币旅费，派你赴鸦冠集市清查选票。'
          }
        ]
      },
      {
        id: 'election_s2_crowncrag_bazaar',
        title: '鸦冠集市的威逼与灰烬',
        settlementId: 'anchor_high_town',
        worldPos: { x: 158, z: -92 },
        npcSpeaker: '药材行首格温妮丝',
        propKind: 'chest',
        sceneText: '鸦冠钟楼集市商会棚内气氛死寂。摇摆票之首格温妮丝颤声推开乌木恐吓匣，绒布上躺着《半融的稽查官铜牌》——送匣人勒令今夜赴金秤酒馆交出四票，否则同葬炭窑！',
        choices: [
          {
            id: 'c9_s2_investigate_melted_badge',
            label: '检验铜徽背面银汞窑灰与匣底火漆指印，锁定幕后送匣黑手。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'election_s3_goldscale_backroom',
            setWorldFlags: ['election_blackmailer_traced'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 120,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: 'clue_melted_inspector_badge',
            spawnCombatArchetypes: [],
            outcomeText: '徽背沾有秘铸司炉渣——黑浪财团与军方激进派竟在金秤酒馆暗中合流！你收妥《半融的稽查官铜牌》，代赴今夜鸿门宴。'
          },
          {
            id: 'c9_s2_persuade_protect_merchants',
            label: '承诺护卫四家眷属周全，请行东签委托书将四枚选票交你代持。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'election_s3_goldscale_backroom',
            setWorldFlags: ['election_proxy_proxies_held'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 125,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'clue_melted_inspector_badge',
            spawnCombatArchetypes: [],
            outcomeText: '四名行东如释重负，联名签署代理契书，将四枚选票铜牌与《半融的稽查官铜牌》全权托付于你赴金秤酒馆。'
          },
          {
            id: 'c9_s2_drow_counter_intimidation',
            label: '冷笑捏碎乌木匣，宣告今夜亲赴金秤酒馆收割恐吓者的舌头。',
            skill: null,
            dc: null,
            requiredTag: '卓尔',
            nextStageId: 'election_s3_goldscale_backroom',
            setWorldFlags: ['election_proxy_proxies_held', 'election_drow_fear_aura'],
            factionDeltas: { wayfarer_guild: 6 },
            xpReward: 125,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_melted_inspector_badge',
            spawnCombatArchetypes: [],
            outcomeText: '幽暗贵族般的凛冽煞气令四名行东敬畏莫名，当场奉上四枚代理选票与《半融的稽查官铜牌》，唯你是瞻。'
          }
        ]
      },
      {
        id: 'election_s3_goldscale_backroom',
        title: '金秤酒馆的暗室分赃',
        settlementId: 'anchor_high_town',
        worldPos: { x: 163.5, z: -97.5 },
        npcSpeaker: '幕僚长索恩与掮客瓦尔特',
        propKind: 'traveler',
        sceneText: '金秤酒馆二楼密室琥珀香浓。黑浪掮客瓦尔特竟与薇蕾娜幕僚长索恩同坐分赃，桌上摊着抽干商盟补伪币军费的密约。见来者是你，两人骤按短铳与护卫铜铃！',
        choices: [
          {
            id: 'c9_s3_sleight_steal_pact_ledger',
            label: '一掌按死铜铃舌，卷走桌上分润密约与刮改黑账破窗撤离。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'election_s4_greyhaven_ballot',
            setWorldFlags: ['election_backroom_pact_seized'],
            factionDeltas: { wayfarer_guild: 10, cinder_crown_cabal: -8 },
            xpReward: 140,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '铜铃未发半声，分润密约与《刮改的双层什一税册》已入怀中！你翻出后巷策马星夜赶回灰港唱票台。'
          },
          {
            id: 'c9_s3_combat_crush_fixers',
            label: '反锁密室拔刃清场，格杀勾结私枭的蛀虫打手夺取全套黑账。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'election_s4_greyhaven_ballot',
            setWorldFlags: ['election_backroom_pact_seized', 'election_fixers_defeated'],
            factionDeltas: { wayfarer_guild: 10, border_wardens: 6, cinder_crown_cabal: -12 },
            xpReward: 155,
            goldReward: 60,
            itemRewardId: 'shadow_twin_hand_crossbow',
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: ['false_seal_pikeman', 'sanctum_quicksilver_acolyte'],
            outcomeText: '酒桌翻覆间掮客与护卫尽败剑下！你缴获贿选密约与《刮改的双层什一税册》，连夜赶返灰港航运会馆。'
          },
          {
            id: 'c9_s3_rogue_play_kingmaker',
            label: '将四枚代理选票铜牌排上绒桌，逼索恩与瓦尔特当场竞价买票。',
            skill: null,
            dc: null,
            requiredTag: '游荡者',
            nextStageId: 'election_s4_greyhaven_ballot',
            setWorldFlags: ['election_kingmaker_bribed'],
            factionDeltas: { wayfarer_guild: -4 },
            xpReward: 145,
            goldReward: 120,
            itemRewardId: 'gorge_smuggler_cloak',
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '两人脸色数变，争相奉上百二十枚金币与《刮改的双层什一税册》抄件讨好——明日灰港总执事归属全凭你一念。'
          }
        ]
      },
      {
        id: 'election_s4_greyhaven_ballot',
        title: '执事印绶的最终唱票',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -210, z: 45 },
        npcSpeaker: '霍尔顿与诸席候选人',
        propKind: 'shrine',
        sceneText: '灰港唱票台前船东云集，黄铜天平两侧各悬五票。长老传唤鸦冠四票入盘——此投将定夺灰铁商盟重归保商自治、转入白银军管，抑或沦为黑浪暗金钱袋。',
        choices: [
          {
            id: 'c9_s4_elect_holden_ironscale',
            label: '当众揭破酒馆分赃密约，四票全投霍尔顿恢复自由商道与护路弩队。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['charter_syndic_holden_elected'],
            factionDeltas: {
              wayfarer_guild: 22,
              border_wardens: 8,
              sunken_bell_abbey: 6,
              cinder_crown_cabal: -16
            },
            xpReward: 230,
            goldReward: 100,
            itemRewardId: 'ashforged_greatsword',
            yieldsExhibitId: 'clue_melted_inspector_badge',
            spawnCombatArchetypes: [],
            outcomeText: '天平重重倾向霍尔顿！正派行东欢声雷动，霍尔顿执掌金印敞开全河谷行会折扣，并奉上《灰炉断誓巨剑》致谢。'
          },
          {
            id: 'c9_s4_elect_verena_dawnledger',
            label: '销毁索恩越权私约，以肃清军纪为条件将四票投予薇蕾娜夫人。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['charter_syndic_verena_elected'],
            factionDeltas: { border_wardens: 15, wayfarer_guild: 4, cinder_crown_cabal: -12 },
            xpReward: 210,
            goldReward: 95,
            itemRewardId: 'silverwatch_tower_aegis',
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '薇蕾娜接掌商盟后即刻清洗索恩等蛀虫，将商船编入军塞护航。重税虽招商贩微词，边防军资自此固若金汤。'
          },
          {
            id: 'c9_s4_elect_corvus_blackwake',
            label: '压下罪证四票尽投科尔乌斯，扶植受你把柄钳制的黑浪代言人上位。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['charter_syndic_corvus_elected'],
            factionDeltas: { wayfarer_guild: -14, border_wardens: -8, cinder_crown_cabal: 10 },
            xpReward: 205,
            goldReward: 180,
            itemRewardId: 'potion_of_speed',
            yieldsExhibitId: 'clue_melted_inspector_badge',
            spawnCombatArchetypes: [],
            outcomeText: '霍尔顿愤然拂袖，科尔乌斯戴上执事金链后恭顺奉上百八十枚金币分红，灰港黑市珍品库自此对你予取予求。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_ancestral_anvil_relight',
    name: '《重燃古矮人余烬炉》',
    nameEn: 'Relighting the Ancestral Ember-Hearth',
    icon: 'icon_anvil',
    regionId: 'settlement_copperanvil_hold',
    factionId: 'wayfarer_guild',
    recommendedLevel: 4,
    tags: [
      'masterwork_reforging',
      'dwarven_heritage',
      'duergar_foundry',
      'legendary_craft'
    ],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_copperanvil_schism', 'chain_crowncrag_bellringer'],
    yieldsExhibitIds: ['clue_inverted_ward_nail', 'clue_brass_visage_mask'],
    settlementRoute: [
      'settlement_copperanvil_hold',
      'settlement_duergar_foundry',
      'anchor_mill_gorge'
    ],
    unlocksSystemFeature: 'masterwork_legendary_reforging',
    lore: '凡火难斩深渊镇魂链。修妥铜砧山城符文鼓风板，深入灰矮人熔炉夺取地脉火母原炭，再返碎石峡谷驿引飞瀑寒泉淬火，永久开启《传世神兵重锻》。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_copperanvil_schism',
        requiredFlag: 'copperanvil_truce_forged',
        targetStageId: 'anvil_s2_duergar_magma_vent',
        dcDelta: -3,
        note: '两族已结深炉共冶盟约，杜尔甘派专人助你开启火母裂隙。'
      },
      {
        sourceChainId: 'chain_crowncrag_bellringer',
        requiredFlag: 'abyssal_tuning_rod_claimed',
        targetStageId: 'anvil_s3_obsidian_bellows',
        dcDelta: -2,
        note: '你所持的第七响冷铁音叉可精准测出黑曜阀室谐振频率。'
      }
    ],
    startStageId: 'anvil_s1_copperanvil_shrine',
    stages: [
      {
        id: 'anvil_s1_copperanvil_shrine',
        title: '熄灭三百年的先祖冷炉',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -198, z: -219 },
        npcSpeaker: '符文铁卫巴林·霜须',
        propKind: 'anvil',
        sceneText: '铜砧内殿陨铁巨砧结满白霜。百岁铁卫巴林轻抚铭槽叹道：唯有重修这副符文鼓风铜板，再赴灰矮人深炉采取不灭“地脉火母”，方能重开斩断深渊铁链的神兵锻火。',
        choices: [
          {
            id: 'c10_s1_shield_dwarf_rune_chant',
            label: '按铜须古礼以指血涂抹砧槽，拼合符文鼓风板的十二道导气榫。',
            skill: null,
            dc: null,
            requiredTag: '盾矮人',
            nextStageId: 'anvil_s2_duergar_magma_vent',
            setWorldFlags: ['ancestral_bellows_repaired', 'dwarven_blood_seal_awakened'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 125,
            goldReward: 25,
            itemRewardId: 'raw_cold_iron_ingot',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '矮人血脉唤醒陨铁暗金符文！巴林奉上鼓风匣与冷铁精坯，指引你深入灰矮人地下熔炉采取地脉火母。'
          },
          {
            id: 'c10_s1_investigate_bellows_mechanism',
            label: '推算炉膛三重进风齿比，以精钢销钉校准变形的符文鼓风板。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'anvil_s2_duergar_magma_vent',
            setWorldFlags: ['ancestral_bellows_repaired'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 115,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三声脆响后卡死三百年的符文风门严丝咬合。巴林赞许颔首，授你隔热黑石匣下井取火。'
          },
          {
            id: 'c10_s1_arcana_wake_ember_rune',
            label: '向陨铁导魔槽注入塑能火种，唤醒鼓风铜板内的恒温法阵。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'anvil_s2_duergar_magma_vent',
            setWorldFlags: ['ancestral_bellows_repaired'],
            factionDeltas: { wayfarer_guild: 8, sunken_bell_abbey: 4 },
            xpReward: 120,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '铜板纹路流转温润赤芒，足可护持火母不灭。你提上隔热石匣直赴灰矮人地下熔炉哨站。'
          }
        ]
      },
      {
        id: 'anvil_s2_duergar_magma_vent',
        title: '灰矮人熔炉的地脉火母',
        settlementId: 'settlement_duergar_foundry',
        worldPos: { x: -238, z: -262 },
        npcSpeaker: '司火长老莫尔格·灰瞳',
        propKind: 'shrine',
        sceneText: '熔炉底层岩浆沸涌，池心跃动着三百年一凝的紫金《地脉火母原炭》。司火长老莫尔格急指悬索桥：一队黄铜覆面的裂冠秘仪卫正欲向火池倾倒水银废液污毁火种！',
        choices: [
          {
            id: 'c10_s2_combat_defend_magma_heart',
            label: '冲上悬索桥截杀秘仪卫，在汞液入池前夺下火母原炭与假面。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'anvil_s3_obsidian_bellows',
            setWorldFlags: ['magma_heart_coal_claimed'],
            factionDeltas: { wayfarer_guild: 10, border_wardens: 8, cinder_crown_cabal: -14 },
            xpReward: 160,
            goldReward: 45,
            itemRewardId: 'abyssal_obsidian_shard',
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'false_seal_pikeman'],
            outcomeText: '你踢飞毒罐斩落秘仪卫，扯下《封魂黄铜覆面具》；莫尔格以黑曜长钳夹出地脉火母封入石匣，引你转赴上层阀室。'
          },
          {
            id: 'c10_s2_duergar_thermal_vent_flush',
            label: '扳动灰矮人秘传排压蒸汽阀，以灼热气浪冲散敌群稳取火母。',
            skill: null,
            dc: null,
            requiredTag: '灰矮人',
            nextStageId: 'anvil_s3_obsidian_bellows',
            setWorldFlags: ['magma_heart_coal_claimed', 'duergar_steam_purge_used'],
            factionDeltas: { wayfarer_guild: 12, cinder_crown_cabal: -14 },
            xpReward: 165,
            goldReward: 50,
            itemRewardId: 'elixir_of_hill_giant_strength',
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: [],
            outcomeText: '高压蒸汽掀翻秘仪卫，遗下《封魂黄铜覆面具》。莫尔格向同族致敬，封妥纯净火母引你前往黑曜鼓风阀室。'
          },
          {
            id: 'c10_s2_athletics_leap_and_snatch',
            label: '顶热浪跃上岩浆石柱，抢先夹走火母原炭并撞翻敌方炼金架。',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'anvil_s3_obsidian_bellows',
            setWorldFlags: ['magma_heart_coal_claimed'],
            factionDeltas: { border_wardens: 8, cinder_crown_cabal: -10 },
            xpReward: 150,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: [],
            outcomeText: '你飞身跨浆夺下地脉火母，顺带拾获《封魂黄铜覆面具》，趁敌阵大乱退入上层黑曜鼓风阀室。'
          }
        ]
      },
      {
        id: 'anvil_s3_obsidian_bellows',
        title: '黑曜阀室的逆铭楔钉',
        settlementId: 'settlement_duergar_foundry',
        worldPos: { x: -242.5, z: -266 },
        npcSpeaker: '机关师赫尔加·黑铆',
        propKind: 'anvil',
        sceneText: '连通地表锻坊的远古导热烟道尽头，三丈高的玄武岩风轮死死卡停。机关师赫尔加抹汗骂道：有人早将三枚深渊逆铭冷铁钉楔入主轴，不拔邪钉，火母出井必熄！',
        choices: [
          {
            id: 'c10_s3_arcana_counter_resonance',
            label: '以反向奥术谐振震松主轴邪钉，借地热气流将余烬直送地表。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'anvil_s4_stonemill_masterwork',
            setWorldFlags: ['obsidian_flue_unsealed'],
            factionDeltas: { wayfarer_guild: 10, sunken_bell_abbey: 6 },
            xpReward: 150,
            goldReward: 35,
            itemRewardId: 'itm_abyssal_chain_shard',
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '高频嗡鸣震碎紫黑锈壳，三枚《逆铭冷铁长钉》应声弹出！黑曜风轮轰鸣重转，炽金热流直冲碎石峡谷驿总锻坊。'
          },
          {
            id: 'c10_s3_persuade_joint_crew',
            label: '召集阀室外两族矮人工匠合绞千斤顶，拔除邪钉重启风轮。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'anvil_s4_stonemill_masterwork',
            setWorldFlags: ['obsidian_flue_unsealed'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 145,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '两族铁匠齐喊古号绞出《逆铭冷铁长钉》，百年风轮重焕轰鸣！你提火母石匣疾返碎石水车峡谷驿淬火。'
          },
          {
            id: 'c10_s3_investigate_gear_pin',
            label: '卸开主轴侧翼泄力铜栓释放背压，完好夹出三枚逆铭长钉。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'anvil_s4_stonemill_masterwork',
            setWorldFlags: ['obsidian_flue_unsealed'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 145,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '背压一泄，《逆铭冷铁长钉》轻松离槽。远古导热烟道全线贯通，碎石峡谷驿水车总锻坊只待火母入炉！'
          }
        ]
      },
      {
        id: 'anvil_s4_stonemill_masterwork',
        title: '碎石飞瀑下的余烬重燃',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 6.5, z: -3.2 },
        npcSpeaker: '铁匠托尔加与铁卫巴林',
        propKind: 'anvil',
        sceneText: '碎石峡谷驿飞瀑奔雷，水轮带动双联风箱猎猎生风。当你将紫金《地脉火母原炭》投入砌妥符文铜板的老炉膛，熄灭三百年的余烬圣火骤腾丈许白金烈焰！',
        choices: [
          {
            id: 'c10_s4_forge_legendary_blade',
            label: '引飞瀑寒泉完成开炉头淬，解锁传世重锻并铸就破封巨剑。',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['ancestral_anvil_relit', 'masterwork_legendary_reforging_unlocked'],
            factionDeltas: {
              wayfarer_guild: 20,
              border_wardens: 15,
              sunken_bell_abbey: 10,
              cinder_crown_cabal: -18
            },
            xpReward: 260,
            goldReward: 120,
            itemRewardId: 'ashforged_greatsword',
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '剑坯入泉激起清越龙吟！古矮人余烬炉重燃，全队永久解锁《传世神兵重锻》，托尔加双手奉上头火锻成的《灰炉断誓巨剑》。'
          },
          {
            id: 'c10_s4_shield_dwarf_master_aegis',
            label: '以宗师锤法亲执开炉头锤，解锁传世重锻并铸天外冷铁重铠。',
            skill: null,
            dc: null,
            requiredTag: '盾矮人',
            nextStageId: null,
            setWorldFlags: [
              'ancestral_anvil_relit',
              'masterwork_legendary_reforging_unlocked',
              'dwarven_grandmaster_smith'
            ],
            factionDeltas: {
              wayfarer_guild: 24,
              border_wardens: 15,
              sunken_bell_abbey: 12,
              cinder_crown_cabal: -20
            },
            xpReward: 280,
            goldReward: 130,
            itemRewardId: 'cinder_crown_blacksteel_plate',
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: [],
            outcomeText: '锤音暗合创世节拍，火星如金雨洒谷！《传世神兵重锻》全面开启，《裂冠黑钢全身甲》应锤而生，两地铁匠尊你为当世锻宗。'
          },
          {
            id: 'c10_s4_arcane_sanctified_reforge',
            label: '将破邪圣誓融入余烬头火与飞瀑净水，解锁传世重锻并祝圣兵甲。',
            skill: null,
            dc: null,
            requiredTag: '圣武士',
            nextStageId: null,
            setWorldFlags: [
              'ancestral_anvil_relit',
              'masterwork_legendary_reforging_unlocked',
              'ember_hearth_consecrated'
            ],
            factionDeltas: {
              sunken_bell_abbey: 20,
              border_wardens: 16,
              wayfarer_guild: 16,
              cinder_crown_cabal: -20
            },
            xpReward: 270,
            goldReward: 120,
            itemRewardId: 'sunken_bell_silver_mace',
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: [],
            outcomeText: '金白圣焰与地脉余烬交融，炉台铭文辉耀不灭！《传世神兵重锻》自此敞开，重锻兵刃皆携雷霆裁决之威。'
          }
        ]
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * CHAIN A-11: KALLEN OATHBREAKER COMPANION PERSONAL ARC
   * ------------------------------------------------------------------------ */
  {
    id: 'chain_companion_kallen_ashbanner_oath',
    name: '《断誓者的灰旗终审》',
    nameEn: 'Final Tribunal of the Ashbanner Oathbreaker',
    icon: 'icon_sword',
    companionId: 'kallen_oathbreaker',
    regionId: 'anchor_mill_gorge',
    factionId: 'border_wardens',
    macroPowerIds: ['kingdom_frostspine_north', 'kingdom_crowncrag_east', 'faction_redfang_orc_legion'],
    recommendedLevel: 3,
    tags: ['companion_arc', 'kallen_oathbreaker', 'border_defense', 'redfang_conspiracy'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_tollgate_mutiny', 'chain_steppe_camel_golden_bridle_pact'],
    yieldsExhibitIds: ['clue_forged_transfer_seal'],
    settlementRoute: ['anchor_mill_gorge', 'settlement_ironthorn_tollgate', 'anchor_faction_keep'],
    lore: '凯伦当年因拒向暮望矿工放箭而割袍断誓，如今当年下达封井屠令的伪印监军竟与赤牙兽人督军暗通款曲，意图将灰旗营最后一名盲眼老证人灭口于峡谷古道。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_tollgate_mutiny',
        requiredFlag: 'ironthorn_bridge_reopened',
        targetStageId: 'kallen_s2_ironthorn_forged_tribunal',
        dcDelta: -2,
        note: '铁荆棘税关兵变已靖，关防卷宗室向小队全面敞开。'
      }
    ],
    startStageId: 'kallen_s1_duskwatch_sealed_shaft',
    stages: [
      {
        id: 'kallen_s1_duskwatch_sealed_shaft',
        title: '暮望废井的盲眼证人',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: -8.5, z: 6.2 },
        npcSpeaker: '凯伦与盲眼老矿工约克',
        propKind: 'campsite',
        sceneText: '石拱桥下的避雨岩龛内，昔日暮望矿井幸存的老矿工约克死死攥着半截折断的灰旗铜矛头。凯伦单膝蹲在火堆旁声音沙哑：外头松林已有赤牙猎头标枪手循血迹包抄而来，意图抢走老约克怀里的封井原始火漆令。',
        choices: [
          {
            id: 'kallen_s1_c1_persuade_witness_trust',
            label: '温言立誓护送老约克赴白银军塞作证，劝其交出贴身封井原令。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'kallen_s2_ironthorn_forged_tribunal',
            setWorldFlags: ['kallen_duskwatch_writ_secured', 'kallen_witness_protected'],
            factionDeltas: { border_wardens: 8, wayfarer_guild: 5 },
            diplomaticEffects: {
              macroFactionDeltas: { kingdom_frostspine_north: 8 },
              prosperityDeltas: { kingdom_frostspine_north: 3 }
            },
            companionMilestone: { companionId: 'kallen_oathbreaker', status: 'active', approvalDelta: 10 },
            xpReward: 120,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '老约克摸到凯伦剑柄熟悉的崩口，热泪盈眶地奉上封井原令，指认幕后黑手现藏身铁荆棘税关堡。',
            failOutcomeText: '老约克惊魂未定不肯松手，但仍随你们一同退往铁荆棘税关堡求证真伪。'
          },
          {
            id: 'kallen_s1_c2_investigate_spear_stamp',
            label: '拓印断矛内侧军械钢号与松脂伪蜡，锁定当年签发屠令的监军印鉴。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'kallen_s2_ironthorn_forged_tribunal',
            setWorldFlags: ['kallen_duskwatch_writ_secured', 'kallen_spear_cipher_decoded'],
            factionDeltas: { border_wardens: 10 },
            diplomaticEffects: {
              macroFactionDeltas: { kingdom_frostspine_north: 9, kingdom_crowncrag_east: 4 }
            },
            companionMilestone: { companionId: 'kallen_oathbreaker', status: 'active', approvalDelta: 8 },
            xpReward: 130,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '钢号直指铁荆棘税关副监军克劳斯！你收妥铁证，与凯伦疾赴税关堡拿人对质。',
            failOutcomeText: '锈蚀遮蔽了半数编号，但火漆底纹依旧指向铁荆棘税关签押房。'
          },
          {
            id: 'kallen_s1_c3_stealth_ambush_skirmishers',
            label: '借古树洞巨熊巢下风口潜行绕后，反扑摸近岩龛的赤牙猎头标枪手。',
            skill: '隐匿',
            dc: 13,
            requiredTag: null,
            nextStageId: 'kallen_s2_ironthorn_forged_tribunal',
            setWorldFlags: ['kallen_duskwatch_writ_secured', 'redfang_stalkers_ambushed'],
            factionDeltas: { border_wardens: 10, goblin_raiders: -12 },
            diplomaticEffects: {
              macroFactionDeltas: { kingdom_frostspine_north: 10, faction_redfang_orc_legion: -12 },
              corruptionDeltas: { faction_redfang_orc_legion: -5 }
            },
            companionMilestone: { companionId: 'kallen_oathbreaker', status: 'active', approvalDelta: 12 },
            xpReward: 140,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: ['redfang_javelin_skirmisher', 'redfang_goblin_warg_lancer'],
            outcomeText: '凯伦重剑横扫斩断标枪，自敌首怀中搜出税关副监军雇凶灭口的赤牙骨牌！小队直扑铁荆棘税关堡。',
            failOutcomeText: '枯枝惊动哨探，你们正面击溃赤牙猎头队并夺下雇凶骨牌，转赴税关堡。'
          }
        ]
      },
      {
        id: 'kallen_s2_ironthorn_forged_tribunal',
        title: '税关签押房的伪印监军',
        settlementId: 'settlement_ironthorn_tollgate',
        worldPos: { x: 78.0, z: 74.5 },
        npcSpeaker: '副监军克劳斯与赤牙密使',
        propKind: 'chest',
        sceneText: '铁荆棘税关内堡烛影摇晃，副监军克劳斯正欲将暮望旧档投入铜火盆，窗外吊桥下更伏着一队赤牙座狼突骑与火药工兵准备接应他叛逃荒原。',
        choices: [
          {
            id: 'kallen_s2_c1_intimidate_commissar',
            label: '令凯伦亮出灰旗崩口重剑抵住火盆，喝令卫兵倒戈擒拿卖国监军。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'kallen_s3_ashbanner_ridge_verdict',
            setWorldFlags: ['kallen_commissar_captured_alive'],
            factionDeltas: { border_wardens: 12, silver_dawn_inquisition: 8 },
            diplomaticEffects: {
              macroFactionDeltas: { kingdom_frostspine_north: 12, kingdom_crowncrag_east: 6 },
              interFactionShifts: [{ factionA: 'kingdom_frostspine_north', factionB: 'kingdom_crowncrag_east', delta: 12 }]
            },
            companionMilestone: { companionId: 'kallen_oathbreaker', status: 'active', approvalDelta: 10 },
            xpReward: 150,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '守关老卒认出昔日灰旗营百夫长凯伦，齐声哗变捆住克劳斯并抢下整箱私通赤牙底账，押赴白银军塞会审！',
            failOutcomeText: '克劳斯负隅顽抗打翻火盆，凯伦一剑挑飞火炭将其生擒押往白银军塞。'
          },
          {
            id: 'kallen_s2_c2_sleight_disarm_strongbox',
            label: '巧手挑开签押台双层毒针机关匣，完好取出伪造边防印模与分赃账册。',
            skill: '巧手',
            dc: 14,
            requiredTag: null,
            nextStageId: 'kallen_s3_ashbanner_ridge_verdict',
            setWorldFlags: ['kallen_commissar_captured_alive', 'kallen_forged_die_seized'],
            factionDeltas: { wayfarer_guild: 10, border_wardens: 10 },
            diplomaticEffects: {
              macroFactionDeltas: { kingdom_frostspine_north: 10, neutral_free_caravan_harbor_league: 8 }
            },
            companionMilestone: { companionId: 'kallen_oathbreaker', status: 'active', approvalDelta: 8 },
            xpReward: 155,
            goldReward: 55,
            itemRewardId: 'itm_inquisitor_shackle_key',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '毒针弹簧悄然卸落，伪造军印与赤牙买路契原件尽落你手！克劳斯面如死灰束手就擒，移交白银军塞终审。',
            failOutcomeText: '机关轻响擦破指尖，你仍强行撬开铁匣夺下伪印底册，押解克劳斯北上。'
          },
          {
            id: 'kallen_s2_c3_combat_crush_warg_escort',
            label: '直接踹开城楼侧门引爆敌方火药桶，全歼桥下接应的赤牙狼骑与工兵！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'kallen_s3_ashbanner_ridge_verdict',
            setWorldFlags: ['kallen_redfang_escort_crushed'],
            factionDeltas: { border_wardens: 14, goblin_raiders: -16 },
            diplomaticEffects: {
              macroFactionDeltas: { kingdom_frostspine_north: 14, faction_redfang_orc_legion: -16 },
              corruptionDeltas: { faction_redfang_orc_legion: -8 }
            },
            companionMilestone: { companionId: 'kallen_oathbreaker', status: 'active', approvalDelta: 12 },
            xpReward: 165,
            goldReward: 60,
            itemRewardId: 'itm_sapper_blast_satchel',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['redfang_goblin_warg_lancer', 'redfang_siege_powder_sapper'],
            outcomeText: '火药殉爆掀翻赤牙座狼突骑，绝了退路的克劳斯瘫跪求饶，被凯伦提上马鞍直押白银守望军塞！'
          }
        ]
      },
      {
        id: 'kallen_s3_ashbanner_ridge_verdict',
        title: '白银校场的灰旗终裁',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 152.0, z: 143.5 },
        npcSpeaker: '罗兰白银统领与凯伦',
        propKind: 'brazier',
        sceneText: '白银守望军塞校场旌旗猎猎，全军将士与苍风游牧驼使齐聚观礼，同时北坡哨塔急报：赤牙铁颚重甲督军亲率骨冠萨满来袭劫囚！凯伦握紧重剑望向你，等待决定灰旗营与他余生的最终抉择。',
        choices: [
          {
            id: 'kallen_s3_c1_diplomacy_ratify_defense_pact',
            label: '当众宣读暮望昭雪判词恢复灰旗营番号，并促成霜脊军政领签署《边防联防军约》。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_kallen_quest_completed',
              'kallen_ashbanner_exonerated',
              'treaty_frostspine_joint_defense_signed'
            ],
            factionDeltas: { border_wardens: 22, silver_dawn_inquisition: 14 },
            diplomaticEffects: {
              macroFactionDeltas: { kingdom_frostspine_north: 22, kingdom_crowncrag_east: 12 },
              treatiesToSign: [
                {
                  powerId: 'kingdom_frostspine_north',
                  treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT,
                  partnerPowerId: 'kingdom_crowncrag_east',
                  force: true
                }
              ]
            },
            companionMilestone: {
              companionId: 'kallen_oathbreaker',
              status: 'completed',
              outcomeBranch: 'ashbanner_public_vindication',
              approvalDelta: 18
            },
            xpReward: 250,
            goldReward: 110,
            itemRewardId: 'itm_silverwatch_signet_cloak',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三军擂鼓为灰旗营正名！罗兰统领当场加盖金印缔结《边防联防军约》，联防铁骑出塞击退赤牙前锋，凯伦重披荣光战袍与你生死相随！',
            failOutcomeText: '虽有个别旧贵族支吾推诿，铁证仍迫使军塞为灰旗营平反并签下《边防联防军约》，凯伦心结尽解！'
          },
          {
            id: 'kallen_s3_c2_animal_handling_nomad_cavalry_shield',
            label: '联合观礼的苍风游牧重驼卫与边防战马列成铁壁冲阵，共结北境护商联防盟誓。',
            skill: '驯兽',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_kallen_quest_completed',
              'kallen_nomad_frontier_shield',
              'steppe_frostspine_cavalry_compact'
            ],
            factionDeltas: { border_wardens: 18, wayfarer_guild: 18 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_frostspine_north: 18,
                neutral_steppe_nomad_khanate: 20,
                faction_redfang_orc_legion: -15
              },
              interFactionShifts: [
                { factionA: 'kingdom_frostspine_north', factionB: 'neutral_steppe_nomad_khanate', delta: 25 }
              ],
              treatiesToSign: [
                {
                  powerId: 'neutral_steppe_nomad_khanate',
                  treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT,
                  partnerPowerId: 'kingdom_frostspine_north',
                  force: true
                }
              ]
            },
            companionMilestone: {
              companionId: 'kallen_oathbreaker',
              status: 'completed',
              outcomeBranch: 'ashbanner_frontier_shield',
              approvalDelta: 16
            },
            xpReward: 245,
            goldReward: 105,
            itemRewardId: 'itm_oakroot_oathblade',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '战马嘶鸣与双峰重驼铜铃震彻北岭！游牧帐邦与铁荆军塞结成跨疆联防巡骑，凯伦立誓化作护佑边民的活体铁盾！',
            failOutcomeText: '驼群初受战鼓惊扰，凯伦跃马控缰稳住阵脚，与游牧骑队合击逼退敌军，结下边塞护民新誓！'
          },
          {
            id: 'kallen_s3_c3_combat_slay_ironjaw_warlord',
            label: '不开繁文公审，随凯伦直出北门迎斩赤牙铁颚重甲督军与骨冠战鼓萨满！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_kallen_quest_completed',
              'kallen_ironjaw_executioner',
              'redfang_northern_vanguard_broken'
            ],
            factionDeltas: { border_wardens: 24, goblin_raiders: -24 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_frostspine_north: 20,
                faction_redfang_orc_legion: -26
              },
              corruptionDeltas: { faction_redfang_orc_legion: -20 },
              prosperityDeltas: { kingdom_frostspine_north: 12 }
            },
            companionMilestone: {
              companionId: 'kallen_oathbreaker',
              status: 'completed',
              outcomeBranch: 'ashbanner_blood_judgment',
              approvalDelta: 20
            },
            xpReward: 270,
            goldReward: 130,
            itemRewardId: 'ashforged_greatsword',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'redfang_ironjaw_warlord_brute',
              'redfang_blood_totem_shaman',
              'redfang_goblin_warg_lancer'
            ],
            outcomeText: '凯伦崩口巨剑劈碎铁颚督军肩甲，以敌将首级祭奠暮望冤魂！赤牙北路军胆寒溃散，断誓者之名威震整条北境雪线！'
          }
        ]
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * CHAIN A-12: THORIN COPPERBEARD COMPANION PERSONAL ARC
   * ------------------------------------------------------------------------ */
  {
    id: 'chain_companion_thorin_clockwork_titan_vein',
    name: '《铜须失落勘脉图与发条巨神坑》',
    nameEn: 'Lost Copperbeard Survey & The Clockwork Titan Pit',
    icon: 'icon_anvil',
    companionId: 'thorin_copperbeard',
    regionId: 'settlement_copperanvil_hold',
    factionId: 'copperanvil_dwarves',
    macroPowerIds: ['kingdom_copperanvil_west', 'neutral_clockwork_relic_expedition', 'faction_cinder_abyss_cult'],
    recommendedLevel: 4,
    tags: ['companion_arc', 'thorin_copperbeard', 'clockwork_expedition', 'dwarven_mining'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_copperanvil_schism', 'chain_ancestral_anvil'],
    yieldsExhibitIds: ['clue_brass_visage_mask'],
    settlementRoute: ['settlement_copperanvil_hold', 'settlement_duergar_foundry', 'settlement_copperanvil_hold'],
    lore: '索林祖父失踪前绘制的半卷秘银底脉图在秘银发条考古勘探团营地现世，深坑底部不仅埋着巨型蒸汽绞盘与泰坦发条魔像，更遭烬冠炼狱魔像与赤牙劫矿队联手觊觎。',
    crossQuestHooks: [
      {
        sourceChainId: 'chain_ancestral_anvil',
        requiredFlag: 'ancestral_anvil_relit',
        targetStageId: 'thorin_s3_titan_core_reclamation',
        dcDelta: -2,
        note: '古矮人余烬炉已重燃，铜砧诸长老对你的锻造权威心悦诚服。'
      }
    ],
    startStageId: 'thorin_s1_copperbeard_survey_scroll',
    stages: [
      {
        id: 'thorin_s1_copperbeard_survey_scroll',
        title: '铜砧石厅的矿图争讼',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -196.0, z: -214.0 },
        npcSpeaker: '索林与发条勘探官赫尔加',
        propKind: 'anvil',
        sceneText: '铜砧议事石案上摊开半卷焦边羊皮勘脉图，索林按着祖父留下的铜环印记怒视保守派矿官，而秘银发条考古勘探团代表赫尔加正急求获准启用深坑蒸汽绞盘吊机。',
        choices: [
          {
            id: 'thorin_s1_c1_persuade_joint_expedition',
            label: '引述矮人古矿法典，促成铜须氏族与秘银发条考古团合组联合勘探队。',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: 'thorin_s2_steam_derrick_excavation',
            setWorldFlags: ['thorin_survey_charter_agreed', 'clockwork_dwarf_joint_team'],
            factionDeltas: { copperanvil_dwarves: 10, wayfarer_guild: 6 },
            diplomaticEffects: {
              macroFactionDeltas: { kingdom_copperanvil_west: 10, neutral_clockwork_relic_expedition: 12 },
              interFactionShifts: [
                { factionA: 'kingdom_copperanvil_west', factionB: 'neutral_clockwork_relic_expedition', delta: 16 }
              ]
            },
            companionMilestone: { companionId: 'thorin_copperbeard', status: 'active', approvalDelta: 10 },
            xpReward: 130,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '双方拍案定下矿脉归山国、发条古物归勘探团的双赢章程，索林意气风发引队下井！',
            failOutcomeText: '矿官勉强同意限期三日试探深坑，索林扛起重弩率先领你踏上吊笼。'
          },
          {
            id: 'thorin_s1_c2_investigate_gear_scale',
            label: '以精工卡尺测算图角缩微发条齿比，当场破译通往泰坦巨神坑的暗井坐标。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'thorin_s2_steam_derrick_excavation',
            setWorldFlags: ['thorin_survey_charter_agreed', 'thorin_hidden_shaft_pinpointed'],
            factionDeltas: { copperanvil_dwarves: 8 },
            diplomaticEffects: {
              macroFactionDeltas: { neutral_clockwork_relic_expedition: 14, kingdom_copperanvil_west: 8 }
            },
            companionMilestone: { companionId: 'thorin_copperbeard', status: 'active', approvalDelta: 12 },
            xpReward: 135,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '暗井深度与三道排气阀方位分毫不差！赫尔加叹服不已，当即调拨蒸汽升降台助你们直抵深坑。',
            failOutcomeText: '齿比换算略差半寸，索林凭老矿工直觉补正方位，带队深入下层蒸汽吊机平台。'
          },
          {
            id: 'thorin_s1_c3_nature_sulfur_core_reading',
            label: '查验伴生晶洞甲虫矿渣与火山灰蚀痕，预警烬冠教团已自东侧熔岩缝凿穿矿底！',
            skill: '自然',
            dc: 12,
            requiredTag: null,
            nextStageId: 'thorin_s2_steam_derrick_excavation',
            setWorldFlags: ['thorin_survey_charter_agreed', 'cinder_tunnel_breach_warned'],
            factionDeltas: { copperanvil_dwarves: 12, emerald_circle_druids: 5 },
            diplomaticEffects: {
              macroFactionDeltas: { kingdom_copperanvil_west: 12, faction_cinder_abyss_cult: -10 }
            },
            companionMilestone: { companionId: 'thorin_copperbeard', status: 'active', approvalDelta: 10 },
            xpReward: 130,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '晶洞甲虫外壳的焦黑火山硫粉令满堂变色！铜砧守备官即刻授权你们携重械驰援发条巨神深坑。',
            failOutcomeText: '你嗅出矿样中异常的硫磺燥气，催促索林与赫尔加火速赶赴深坑设防。'
          }
        ]
      },
      {
        id: 'thorin_s2_steam_derrick_excavation',
        title: '蒸汽绞盘吊机与失控钢臂',
        settlementId: 'settlement_duergar_foundry',
        worldPos: { x: -234.0, z: -256.0 },
        npcSpeaker: '索林与被困勘探技师',
        propKind: 'anvil',
        sceneText: '百米地底巨坑中央，秘银发条考古团的二十米《蒸汽绞盘吊机》正喷涌赤白高压气浪，烬冠炼狱铸铁魔像与赤牙工兵将逆铭锁链缠上吊臂，企图拉塌整座发条遗迹掩埋索林祖父遗骸！',
        choices: [
          {
            id: 'thorin_s2_c1_arcana_override_construct_core',
            label: '向吊机导魔铜轨注入逆向奥术脉冲，瘫痪炼狱铸铁魔像的熔炉核心。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'thorin_s3_titan_core_reclamation',
            setWorldFlags: ['steam_derrick_stabilized', 'hellforged_golem_shorted'],
            factionDeltas: { copperanvil_dwarves: 12, starfall_arcanists: 8, cinder_crown_cabal: -14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_clockwork_relic_expedition: 15,
                faction_cinder_abyss_cult: -14
              },
              corruptionDeltas: { faction_cinder_abyss_cult: -8 }
            },
            companionMilestone: { companionId: 'thorin_copperbeard', status: 'active', approvalDelta: 10 },
            xpReward: 165,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: [],
            outcomeText: '电弧顺黄铜滑轮炸开，炼狱魔像轰然跪地熄火！吊笼稳稳吊起索林祖父遗留的秘银罗盘与《封魂黄铜覆面具》。',
            failOutcomeText: '脉冲仅令魔像僵直数息，索林乘隙两箭射断锁链保住吊机，起出先祖遗物。'
          },
          {
            id: 'thorin_s2_c2_sleight_clutch_recalibration',
            label: '攀上震颤齿轮箱巧手扳正双缸离合棘爪，以巨型吊钩直接将敌群扫入熔岩沟！',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'thorin_s3_titan_core_reclamation',
            setWorldFlags: ['steam_derrick_stabilized', 'derrick_boom_swept_foes'],
            factionDeltas: { copperanvil_dwarves: 14, cinder_crown_cabal: -12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_clockwork_relic_expedition: 16,
                kingdom_copperanvil_west: 10,
                faction_redfang_orc_legion: -12
              }
            },
            companionMilestone: { companionId: 'thorin_copperbeard', status: 'active', approvalDelta: 12 },
            xpReward: 160,
            goldReward: 55,
            itemRewardId: 'raw_cold_iron_ingot',
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: [],
            outcomeText: '千斤秘银吊钩呼啸横扫，将破坏者连人带炸药扫落深涧，稳稳提起深坑底部的泰坦发条主簧匣！',
            failOutcomeText: '蒸汽烫伤手背，你咬牙卡死制动楔保住吊臂，与索林合力拉起发条主簧匣。'
          },
          {
            id: 'thorin_s2_c3_stealth_highbeam_snipe',
            label: '与索林潜上吊机横梁高地，居高临下点杀赤牙火药工兵与烬冠重弩手！',
            skill: '隐匿',
            dc: 13,
            requiredTag: null,
            nextStageId: 'thorin_s3_titan_core_reclamation',
            setWorldFlags: ['steam_derrick_stabilized', 'thorin_highbeam_snipe_victory'],
            factionDeltas: { copperanvil_dwarves: 14, border_wardens: 8, cinder_crown_cabal: -15 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_copperanvil_west: 14,
                faction_cinder_abyss_cult: -12,
                faction_redfang_orc_legion: -12
              }
            },
            companionMilestone: { companionId: 'thorin_copperbeard', status: 'active', approvalDelta: 14 },
            xpReward: 170,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: ['cinder_hellforged_construct', 'cinder_ash_arbalist', 'redfang_siege_powder_sapper'],
            outcomeText: '索林重弩箭无虚发，引爆工兵背囊炸碎炼狱魔像左膝！肃清深坑后，你们携先祖秘银勘脉罗盘凯旋回城。',
            failOutcomeText: '钢梁回响暴露身形，你们依托高台掩体正面歼灭混编破坏队，夺回先祖遗匣。'
          }
        ]
      },
      {
        id: 'thorin_s3_titan_core_reclamation',
        title: '泰坦主簧与铜须荣光',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -194.5, z: -215.5 },
        npcSpeaker: '大铸炉王巴林、赫尔加与索林',
        propKind: 'anvil',
        sceneText: '先祖遗骨与不朽《泰坦恒动主簧》同归铜砧大殿，洗清了铜须氏族三十年“贪功迷途”的污名。面对这枚足以驱动整座山城防务或开启跨邦机巧共研的发条神物，索林请你拍板定夺。',
        choices: [
          {
            id: 'thorin_s3_c1_ratify_trade_and_clockwork_pact',
            label: '促成铜砧山国与秘银发条勘探团签署《通商互惠盟契》，共享富银矿脉与蒸汽机巧。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_thorin_quest_completed',
              'thorin_clan_honor_restored',
              'treaty_clockwork_trade_reciprocity_signed'
            ],
            factionDeltas: { copperanvil_dwarves: 22, wayfarer_guild: 16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_copperanvil_west: 22,
                neutral_clockwork_relic_expedition: 24
              },
              treatiesToSign: [
                {
                  powerId: 'neutral_clockwork_relic_expedition',
                  treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT,
                  partnerPowerId: 'kingdom_copperanvil_west',
                  force: true
                },
                {
                  powerId: 'kingdom_copperanvil_west',
                  treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT,
                  partnerPowerId: 'neutral_clockwork_relic_expedition',
                  force: true
                }
              ]
            },
            companionMilestone: {
              companionId: 'thorin_copperbeard',
              status: 'completed',
              outcomeBranch: 'clockwork_joint_charter',
              approvalDelta: 18
            },
            xpReward: 260,
            goldReward: 125,
            itemRewardId: 'heirloom_clockwork_mithril_mainspring',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '山国与发条勘探团加盖双印缔结《通商互惠盟契》！双峰驼队矿税大减，赫尔加更将《秘银发条泰坦恒动主簧》赠予小队，索林荣升氏族首席巡矿使！',
            failOutcomeText: '历经激辩后双方终签下《通商互惠盟契》，铜须氏族重归长老席，索林抚须大笑！'
          },
          {
            id: 'thorin_s3_c2_arcana_awaken_titan_sentinel',
            label: '将主簧装入深坑远古泰坦发条卫士胸腔，缔结《学术与灵脉共研协定》永镇西境地脉！',
            skill: '调查',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_thorin_quest_completed',
              'clockwork_titan_sentinel_awakened',
              'treaty_clockwork_research_signed'
            ],
            factionDeltas: { copperanvil_dwarves: 20, starfall_arcanists: 16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_clockwork_relic_expedition: 22,
                kingdom_copperanvil_west: 18,
                faction_cinder_abyss_cult: -18
              },
              treatiesToSign: [
                {
                  powerId: 'neutral_clockwork_relic_expedition',
                  treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD,
                  partnerPowerId: 'kingdom_copperanvil_west',
                  force: true
                }
              ]
            },
            companionMilestone: {
              companionId: 'thorin_copperbeard',
              status: 'completed',
              outcomeBranch: 'clockwork_titan_guardian',
              approvalDelta: 18
            },
            xpReward: 265,
            goldReward: 115,
            itemRewardId: 'elixir_of_hill_giant_strength',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '六米高的远古泰坦发条卫士眼燃青金光芒起身镇守西境深道！《学术与灵脉共研协定》正式生效，全队机关与奥术研究实力精进！',
            failOutcomeText: '赫尔加协助补齐最后三枚齿轮，泰坦发条卫士成功苏醒并达成《学术与灵脉共研协定》！'
          },
          {
            id: 'thorin_s3_c3_combat_purge_redfang_sapper_raid',
            label: '趁赤牙劫矿主力反扑西哨门，随索林与矮人重锤卫出城决战，彻底砸碎敌军攻城火药车！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_thorin_quest_completed',
              'thorin_redfang_siege_crusher',
              'west_mine_road_secured'
            ],
            factionDeltas: { copperanvil_dwarves: 24, border_wardens: 14, goblin_raiders: -22 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_copperanvil_west: 24,
                faction_redfang_orc_legion: -24,
                faction_cinder_abyss_cult: -12
              },
              corruptionDeltas: { faction_redfang_orc_legion: -18, faction_cinder_abyss_cult: -10 },
              prosperityDeltas: { kingdom_copperanvil_west: 14 }
            },
            companionMilestone: {
              companionId: 'thorin_copperbeard',
              status: 'completed',
              outcomeBranch: 'clockwork_ironjaw_vengeance',
              approvalDelta: 20
            },
            xpReward: 275,
            goldReward: 140,
            itemRewardId: 'heirloom_copperanvil_meteor_hammer',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'redfang_ironjaw_warlord_brute',
              'redfang_siege_powder_sapper',
              'cinder_magma_halberdier'
            ],
            outcomeText: '索林一箭射爆攻城火药车，巴林宗师亲赐《铜砧天外冷铁宗师锻锤》！西山赤牙与烬冠联军灰飞烟灭，铜须威名响彻群山！'
          }
        ]
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * CHAIN A-13: AZURE-WIND STEPPE NOMAD KHANATE DIPLOMATIC & CAMEL ROUTE CHAIN
   * ------------------------------------------------------------------------ */
  {
    id: 'chain_steppe_camel_golden_bridle_pact',
    name: '《金铃双峰驼道与风动转经盟》',
    nameEn: 'Golden-Bell Bactrian Caravan & The Wind-Prayer Covenant',
    icon: 'icon_pack',
    regionId: 'anchor_high_town',
    factionId: 'wayfarer_guild',
    macroPowerIds: ['neutral_steppe_nomad_khanate', 'kingdom_crowncrag_east', 'faction_redfang_orc_legion'],
    recommendedLevel: 3,
    tags: ['neutral_confederation', 'steppe_nomads', 'bactrian_camel', 'trade_treaty'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_companion_kallen_ashbanner_oath', 'chain_greysail_freeport_siren_armada'],
    yieldsExhibitIds: [],
    settlementRoute: ['anchor_high_town', 'settlement_ironthorn_tollgate', 'anchor_high_town'],
    lore: '苍风敕勒游牧帐邦的三十头负重百公斤双峰重驼在鸦冠城郊绿洲遭无端扣押，而荒原山口的祈风铜转经筒更被赤牙骨冠萨满钉入污血图腾，引发沙暴阻断东西驼道。',
    crossQuestHooks: [],
    startStageId: 'steppe_s1_oasis_camel_corral',
    stages: [
      {
        id: 'steppe_s1_oasis_camel_corral',
        title: '绿洲饮水湾的受惊双峰驼',
        settlementId: 'anchor_high_town',
        worldPos: { x: 166.0, z: -88.0 },
        npcSpeaker: '金铃驼首巴图尔汗',
        propKind: 'wagon',
        sceneText: '城外荒原绿洲驼场尘土飞扬，三十头披挂彩毡的双峰重驼焦躁刨蹄，驼首巴图尔汗正与鸦冠税吏剑拔弩张——税吏指称驼袋夹带违禁火药，巴图尔则怒斥有人暗中投毒栽赃。',
        choices: [
          {
            id: 'steppe_s1_c1_animal_handling_calm_lead_camel',
            label: '按敕勒牧歌节拍轻拍头驼鼻梁金铃，从其嚼剩的刺草中取出赤牙迷狂血蕈。',
            skill: '驯兽',
            dc: 12,
            requiredTag: null,
            nextStageId: 'steppe_s2_wind_prayer_wheel_pass',
            setWorldFlags: ['steppe_camels_calmed', 'redfang_camel_sabotage_exposed'],
            factionDeltas: { wayfarer_guild: 8 },
            diplomaticEffects: {
              macroFactionDeltas: { neutral_steppe_nomad_khanate: 14, kingdom_crowncrag_east: 6 }
            },
            xpReward: 125,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '双峰头驼温顺跪卧，口吐赤牙荒原独有的血蕈毒饵！税吏羞愧撤封，巴图尔汗请你同赴苍风山口查探转经筒异变。',
            failOutcomeText: '头驼喷鼻退开，你仍从饲槽底翻出赤牙血蕈残渣洗清驼帮冤屈，启程赶往山口。'
          },
          {
            id: 'steppe_s1_c2_persuade_customs_arbitration',
            label: '出示灰铁行会验货保函居间调停，免除无理罚金并双方共查栽赃内鬼。',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: 'steppe_s2_wind_prayer_wheel_pass',
            setWorldFlags: ['steppe_camels_calmed', 'crowncrag_nomad_tariff_truce'],
            factionDeltas: { wayfarer_guild: 10 },
            diplomaticEffects: {
              macroFactionDeltas: { neutral_steppe_nomad_khanate: 12, kingdom_crowncrag_east: 10 },
              interFactionShifts: [
                { factionA: 'neutral_steppe_nomad_khanate', factionB: 'kingdom_crowncrag_east', delta: 14 }
              ]
            },
            xpReward: 125,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '税司主事核准保函当场放行驼队，巴图尔汗抚胸行礼，邀你共赴苍风山口拔除赤牙沙暴邪阵。',
            failOutcomeText: '你垫付十枚金币押金暂解僵局，巴图尔汗感念义举，引你赶往苍风山口。'
          },
          {
            id: 'steppe_s1_c3_investigate_powder_fuse',
            label: '剖开问题草料袋夹层，循油纸火药编号揪出收受赤牙贿赂的城门散役。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'steppe_s2_wind_prayer_wheel_pass',
            setWorldFlags: ['steppe_camels_calmed', 'redfang_bribed_clerk_arrested'],
            factionDeltas: { wayfarer_guild: 10, border_wardens: 6 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_steppe_nomad_khanate: 12,
                kingdom_crowncrag_east: 8,
                faction_redfang_orc_legion: -10
              }
            },
            xpReward: 130,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '内鬼散役当场招供：赤牙骨冠萨满已在苍风山口锁死风动转经筒，准备趁沙暴血洗整支重驼商帮！',
            failOutcomeText: '散役见势不妙翻墙逃窜，遗落的赤牙骨哨指向苍风山口转经台。'
          }
        ]
      },
      {
        id: 'steppe_s2_wind_prayer_wheel_pass',
        title: '苍风山口的风动铜转经筒',
        settlementId: 'settlement_ironthorn_tollgate',
        worldPos: { x: 84.0, z: 66.0 },
        npcSpeaker: '司风萨满乌兰',
        propKind: 'shrine',
        sceneText: '高地垭口狂风呼啸，三座丈高《风动铜转经筒》被赤牙狼牙铁链与骨冠血幡死死缠住，暗红毒尘随乱流席卷商道；下坡旱獭石洞群外更游弋着赤牙狼骑与标枪手。',
        choices: [
          {
            id: 'steppe_s2_c1_arcana_realign_wind_mantras',
            label: '依天风八音刻度逆拨铜转经筒经轮，激荡净风冲击波震碎血幡邪阵！',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'steppe_s3_khanate_grand_caravan_charter',
            setWorldFlags: ['nomad_prayer_wheels_spinning', 'redfang_sandstorm_dispersed'],
            factionDeltas: { starfall_arcanists: 8, wayfarer_guild: 8 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_steppe_nomad_khanate: 16,
                neutral_astral_monastic_order: 8,
                faction_redfang_orc_legion: -14
              },
              corruptionDeltas: { faction_redfang_orc_legion: -10 }
            },
            xpReward: 155,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三座黄铜转经筒迎风嗡鸣飞旋，澄澈苍风一举吹散赤红毒霾，乌兰萨满迎你入金铃大帐议盟！',
            failOutcomeText: '经轮反震割伤虎口，你与乌兰合力诵咒终令铜筒重转驱散沙暴。'
          },
          {
            id: 'steppe_s2_c2_stealth_marmot_ridge_ambush',
            label: '顺高山旱獭哨洞背风坡潜行摸近，冷箭射落主持血幡的赤牙骨冠萨满！',
            skill: '隐匿',
            dc: 13,
            requiredTag: null,
            nextStageId: 'steppe_s3_khanate_grand_caravan_charter',
            setWorldFlags: ['nomad_prayer_wheels_spinning', 'redfang_shaman_sniped'],
            factionDeltas: { border_wardens: 10, goblin_raiders: -14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_steppe_nomad_khanate: 15,
                faction_redfang_orc_legion: -16
              },
              corruptionDeltas: { faction_redfang_orc_legion: -12 }
            },
            xpReward: 160,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['redfang_blood_totem_shaman', 'redfang_javelin_skirmisher'],
            outcomeText: '骨冠萨满应弦倒地，赤牙先遣队溃不成军！斩断铁链后铜转经筒清音远播百里。',
            failOutcomeText: '旱獭惊鸣示警，你们就地结阵击毙骨冠萨满并斩断锁筒铁链。'
          },
          {
            id: 'steppe_s2_c3_athletics_shatter_iron_grapples',
            label: '顶烈风徒手攀上转经木架，以重兵刃硬生生劈断三道狼牙锁链！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'steppe_s3_khanate_grand_caravan_charter',
            setWorldFlags: ['nomad_prayer_wheels_spinning'],
            factionDeltas: { border_wardens: 8, wayfarer_guild: 8 },
            diplomaticEffects: {
              macroFactionDeltas: { neutral_steppe_nomad_khanate: 15, faction_redfang_orc_legion: -12 }
            },
            xpReward: 150,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '火星四溅中狼牙铁链寸断，铜转经筒浩荡回旋，牧民欢呼着簇拥你返回金铃汗帐！',
            failOutcomeText: '狂风险些掀翻木架，你死扣铜环劈断最后一道锁钩，令转经筒恢复运转。'
          }
        ]
      },
      {
        id: 'steppe_s3_khanate_grand_caravan_charter',
        title: '金铃汗帐的万驼盟书',
        settlementId: 'anchor_high_town',
        worldPos: { x: 164.0, z: -90.0 },
        npcSpeaker: '巴图尔汗与鸦冠商督',
        propKind: 'campsite',
        sceneText: '苍风重归晴朗，巴图尔汗在金顶毡帐设马奶酒宴，奉上青金石盟印。东西商路方通，帐邦愿与你缔结长久盟契，共定双峰重驼商帮与荒原防务大计。',
        choices: [
          {
            id: 'steppe_s3_c1_sign_camel_trade_reciprocity',
            label: '缔结《通商互惠盟契》，大幅减免双峰重驼商帮关税并开放汗王驼辔认购！',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'steppe_camel_pact_completed',
              'treaty_steppe_trade_reciprocity_signed',
              'bactrian_camel_tariffs_reduced'
            ],
            factionDeltas: { wayfarer_guild: 20 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_steppe_nomad_khanate: 24,
                kingdom_crowncrag_east: 14,
                neutral_free_caravan_harbor_league: 12
              },
              treatiesToSign: [
                {
                  powerId: 'neutral_steppe_nomad_khanate',
                  treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT,
                  partnerPowerId: 'kingdom_crowncrag_east',
                  force: true
                }
              ]
            },
            xpReward: 240,
            goldReward: 120,
            itemRewardId: 'heirloom_steppe_golden_camel_bridle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '金铃齐鸣！苍风敕勒游牧帐邦正式签署《通商互惠盟契》，全境双峰重驼货运关税骤降，巴图尔汗亲赠《苍风金铃双峰汗王驼辔》！',
            failOutcomeText: '经霍尔顿商督附署担保后，《通商互惠盟契》顺利缔结，双峰重驼商道全线畅通！'
          },
          {
            id: 'steppe_s3_c2_sign_steppe_border_defense',
            label: '缔结《边防联防军约》，由敕勒弓骑与王国边军合组荒原巡防队弹压赤牙军团！',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'steppe_camel_pact_completed',
              'treaty_steppe_border_defense_signed'
            ],
            factionDeltas: { border_wardens: 20, wayfarer_guild: 12, goblin_raiders: -18 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_steppe_nomad_khanate: 22,
                kingdom_frostspine_north: 14,
                faction_redfang_orc_legion: -18
              },
              treatiesToSign: [
                {
                  powerId: 'neutral_steppe_nomad_khanate',
                  treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT,
                  partnerPowerId: 'kingdom_frostspine_north',
                  force: true
                }
              ]
            },
            xpReward: 240,
            goldReward: 110,
            itemRewardId: 'itm_silverwatch_signet_cloak',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '《边防联防军约》既成，披甲驼骑与边防轻骑并肩驰骋官道，毗邻赤牙暗域腐化气焰遭到迎头痛击！',
            failOutcomeText: '诸部头人感佩你山口破阵之勇，一致歃血签下《边防联防军约》！'
          },
          {
            id: 'steppe_s3_c3_combat_annihilate_redfang_raiders',
            label: '侦知赤牙五兵种劫掠团夜袭绿洲，率游牧勇士设伏全歼来犯督军主力！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'steppe_camel_pact_completed',
              'redfang_steppe_column_annihilated'
            ],
            factionDeltas: { border_wardens: 18, wayfarer_guild: 18, goblin_raiders: -24 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_steppe_nomad_khanate: 25,
                faction_redfang_orc_legion: -26
              },
              corruptionDeltas: { faction_redfang_orc_legion: -18 },
              prosperityDeltas: { neutral_steppe_nomad_khanate: 15 }
            },
            xpReward: 265,
            goldReward: 145,
            itemRewardId: 'heirloom_steppe_golden_camel_bridle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'redfang_ironjaw_warlord_brute',
              'redfang_goblin_warg_lancer',
              'redfang_siege_powder_sapper',
              'redfang_blood_totem_shaman',
              'redfang_javelin_skirmisher'
            ],
            outcomeText: '篝火伏击大获全胜，赤牙五兵种混编劫掠团全军覆没！草原牧歌彻夜不息，帐邦奉你为金铃安答！'
          }
        ]
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * CHAIN A-14: GREYSAIL FREE CARAVAN & HARBOR LEAGUE vs BLACKSAIL ARMADA
   * ------------------------------------------------------------------------ */
  {
    id: 'chain_greysail_freeport_siren_armada',
    name: '《灰帆避风港与黑帆海妖雾舰》',
    nameEn: 'Greysail Freeport & The Blacksail Siren Armada',
    icon: 'icon_boot',
    regionId: 'settlement_greyhaven_port',
    factionId: 'wayfarer_guild',
    macroPowerIds: [
      'neutral_free_caravan_harbor_league',
      'kingdom_greyharbor_south',
      'faction_blacksail_pirate_fleet'
    ],
    recommendedLevel: 4,
    tags: ['neutral_confederation', 'greysail_league', 'maritime', 'blacksail_pirates'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_steppe_camel_golden_bridle_pact'],
    yieldsExhibitIds: [],
    settlementRoute: ['settlement_greyhaven_port', 'settlement_blackwake_cove', 'settlement_greyhaven_port'],
    lore: '灰帆自由行商驿盟的港口绞盘吊机接连遭黑礁飞爪割断，浓雾外海更传来暗礁海妖唤潮歌声，黑帆燧发枪私掠舰团企图封锁南洋水道勒索半数商税。',
    crossQuestHooks: [],
    startStageId: 'greysail_s1_harbor_crane_sabotage',
    stages: [
      {
        id: 'greysail_s1_harbor_crane_sabotage',
        title: '断缆的港口货运绞盘吊机',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -212.0, z: 48.0 },
        npcSpeaker: '灰帆大掌柜洛伦佐',
        propKind: 'chest',
        sceneText: '灰港栈桥上两座巨型《港口货运绞盘吊机》主缆齐断，香料货箱散落浅滩。大掌柜洛伦佐拾起一枚带倒刺的涂油铁飞爪：黑帆私掠船正趁海妖妖雾潜入内湾破坏装卸！',
        choices: [
          {
            id: 'greysail_s1_c1_investigate_grapnel_tar',
            label: '化验飞爪焦油与缆绳锯口角度，锁定黑帆快艇藏匿的黑浪暗礁浅湾。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'greysail_s2_reef_beacon_siren_fog',
            setWorldFlags: ['greysail_crane_repaired', 'blacksail_cove_charted'],
            factionDeltas: { wayfarer_guild: 10 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_free_caravan_harbor_league: 12,
                kingdom_greyharbor_south: 8
              }
            },
            xpReward: 130,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '鲸油掺暗礁珊瑚粉的配方分毫无差！工匠重绞钢缆修复吊机，你乘领航快船直扑黑浪暗礁灯塔。',
            failOutcomeText: '老船工协助辨认出黑礁鲸油气味，指引小队驶往外湾古灯塔。'
          },
          {
            id: 'greysail_s1_c2_deception_fence_sting',
            label: '乔装收购赃货的南洋暗商混入码头酒肆，套出黑帆雾舰的灯号暗码。',
            skill: '欺瞒',
            dc: 13,
            requiredTag: null,
            nextStageId: 'greysail_s2_reef_beacon_siren_fog',
            setWorldFlags: ['greysail_crane_repaired', 'blacksail_lantern_code_known'],
            factionDeltas: { wayfarer_guild: 10 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_free_caravan_harbor_league: 14,
                faction_blacksail_pirate_fleet: -8
              }
            },
            xpReward: 135,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '醉醺醺的销赃水手将“三短一长绿火号”和盘托出！你握着敌舰通行暗码夜航直抵暗礁灯塔。',
            failOutcomeText: '暗桩起疑拔刀，被你三招制伏搜出雾舰信物，顺藤摸向暗礁灯塔。'
          },
          {
            id: 'greysail_s1_c3_nature_sea_turtle_dune_tracks',
            label: '循南海金沙海龟产卵滩的异常拖舟痕与惊鸟群，追踪破坏者老巢！',
            skill: '自然',
            dc: 12,
            requiredTag: null,
            nextStageId: 'greysail_s2_reef_beacon_siren_fog',
            setWorldFlags: ['greysail_crane_repaired', 'sea_turtle_dune_guarded'],
            factionDeltas: { emerald_circle_druids: 8, wayfarer_guild: 8 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_free_caravan_harbor_league: 10,
                neutral_druidic_grove_circle: 8,
                kingdom_greyharbor_south: 8
              }
            },
            xpReward: 130,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你顺手清走沙丘捕网救下产卵海龟群，顺平底舢板搁浅水迹锁定了暗礁灯塔下的黑帆母舰！',
            failOutcomeText: '涨潮抹去半数舟痕，但盘旋海鸥仍替你标出了暗礁后的私掠桅杆。'
          }
        ]
      },
      {
        id: 'greysail_s2_reef_beacon_siren_fog',
        title: '暗礁灯塔与海妖唤潮迷雾',
        settlementId: 'settlement_blackwake_cove',
        worldPos: { x: -282.0, z: 96.0 },
        npcSpeaker: '黑帆大船长范德尔与海妖祭司',
        propKind: 'brazier',
        sceneText: '墨绿海雾笼罩断崖古灯塔，黑帆三角帽燧发枪船长范德尔立于旗舰船首，身旁暗礁海妖唤潮祭司正引吭催动漩涡，甲板两侧排满扛炮散弹重炮手与飞爪捕网手！',
        choices: [
          {
            id: 'greysail_s2_c1_arcana_ignite_prism_lighthouse',
            label: '激活古灯塔顶层折法棱镜，以破雾烈光打断暗礁海妖的唤潮魅音！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'greysail_s3_maritime_free_trade_accord',
            setWorldFlags: ['siren_fog_broken', 'greyhaven_lighthouse_relit'],
            factionDeltas: { starfall_arcanists: 10, wayfarer_guild: 12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_greyharbor_south: 14,
                neutral_free_caravan_harbor_league: 14,
                faction_blacksail_pirate_fleet: -16
              },
              corruptionDeltas: { faction_blacksail_pirate_fleet: -12 }
            },
            xpReward: 165,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '金白光束刺破十里妖雾，海妖祭司惨叫坠海，暴露在港防巨弩射程下的黑帆舰队狼狈挂白旗退却！',
            failOutcomeText: '棱镜裂开细纹仍迸出强光驱散浓雾，黑帆私掠船失去掩护仓皇撤往外海。'
          },
          {
            id: 'greysail_s2_c2_stealth_spike_swivel_cannons',
            label: '借暗礁湿影潜泳登舰，用冷铁楔钉悄然锁死敌旗舰全部旋转重炮火门！',
            skill: '隐匿',
            dc: 14,
            requiredTag: null,
            nextStageId: 'greysail_s3_maritime_free_trade_accord',
            setWorldFlags: ['siren_fog_broken', 'blacksail_cannons_spiked'],
            factionDeltas: { wayfarer_guild: 14, blackwake_syndicate: -14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_free_caravan_harbor_league: 16,
                faction_blacksail_pirate_fleet: -18
              },
              corruptionDeltas: { faction_blacksail_pirate_fleet: -10 }
            },
            xpReward: 170,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '当范德尔下令齐射时全舰哑火炸膛！旗舰大乱弃锚逃逸，遗下整箱南洋航路海图与赎船金！',
            failOutcomeText: '撤离时惊动甲板哨兵，你引爆药桶炸毁前主炮后跃回快艇凯旋。'
          },
          {
            id: 'greysail_s2_c3_persuade_mutiny_against_siren',
            label: '向黑帆老水手揭穿海妖祭司拿船员充当活祭的真相，当场策动甲板哗变！',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'greysail_s3_maritime_free_trade_accord',
            setWorldFlags: ['siren_fog_broken', 'blacksail_siren_overthrown'],
            factionDeltas: { wayfarer_guild: 12, blackwake_syndicate: 10 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_free_caravan_harbor_league: 15,
                kingdom_greyharbor_south: 10,
                faction_blacksail_pirate_fleet: -14
              },
              corruptionDeltas: { faction_blacksail_pirate_fleet: -15 }
            },
            xpReward: 170,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['blacksail_abyssal_tide_siren', 'blacksail_harpoon_netter'],
            outcomeText: '醒悟的跳帮水手调转枪口与你们合剿暗礁海妖祭司，旧部承诺退出灰港航线不再劫掠自由商船！',
            failOutcomeText: '半数水手迟疑退缩，你乘敌阵分裂正面斩杀海妖祭司，逼退范德尔旗舰。'
          }
        ]
      },
      {
        id: 'greysail_s3_maritime_free_trade_accord',
        title: '灰帆议事厅的海陆通商大典',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -210.0, z: 45.5 },
        npcSpeaker: '大掌柜洛伦佐与海事执政官科林',
        propKind: 'chest',
        sceneText: '迷雾尽散的灰港千帆竞发，货运绞盘吊机吱呀起落。洛伦佐与灰港执政官科林摆开金漆盟书，请你裁定南洋海湾与内陆驿盟的未来章程。',
        choices: [
          {
            id: 'greysail_s3_c1_ratify_dual_maritime_trade_pact',
            label: '促成灰帆自由行商驿盟与灰港海湾自由邦联署《通商互惠盟契》，贯通海陆免税走廊！',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'greysail_armada_crisis_resolved',
              'treaty_greysail_trade_reciprocity_signed',
              'treaty_greyharbor_trade_reciprocity_signed'
            ],
            factionDeltas: { wayfarer_guild: 24 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_free_caravan_harbor_league: 24,
                kingdom_greyharbor_south: 22
              },
              interFactionShifts: [
                { factionA: 'neutral_free_caravan_harbor_league', factionB: 'kingdom_greyharbor_south', delta: 24 }
              ],
              treatiesToSign: [
                {
                  powerId: 'neutral_free_caravan_harbor_league',
                  treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT,
                  partnerPowerId: 'kingdom_greyharbor_south',
                  force: true
                },
                {
                  powerId: 'kingdom_greyharbor_south',
                  treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT,
                  partnerPowerId: 'neutral_free_caravan_harbor_league',
                  force: true
                }
              ]
            },
            xpReward: 255,
            goldReward: 135,
            itemRewardId: 'heirloom_greysail_winch_ledger_seal',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '海湾邦与灰帆驿盟双双缔结《通商互惠盟契》！双峰驼帮直抵海港装船，洛伦佐双手奉上镇盟秘宝《灰帆自由港万商金算盘》！',
            failOutcomeText: '双方经微调港务分成后圆满签署《通商互惠盟契》，南洋商路空前繁荣！'
          },
          {
            id: 'greysail_s3_c2_ratify_coastal_joint_defense',
            label: '以缴获海图为基础缔结《边防联防军约》，组建灰港护航舰队与驿路联防巡骑！',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'greysail_armada_crisis_resolved',
              'treaty_greyharbor_joint_defense_signed'
            ],
            factionDeltas: { wayfarer_guild: 18, border_wardens: 16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_greyharbor_south: 22,
                neutral_free_caravan_harbor_league: 20,
                faction_blacksail_pirate_fleet: -20
              },
              treatiesToSign: [
                {
                  powerId: 'kingdom_greyharbor_south',
                  treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT,
                  partnerPowerId: 'neutral_free_caravan_harbor_league',
                  force: true
                },
                {
                  powerId: 'neutral_free_caravan_harbor_league',
                  treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT,
                  partnerPowerId: 'kingdom_greyharbor_south',
                  force: true
                }
              ]
            },
            xpReward: 250,
            goldReward: 120,
            itemRewardId: 'heirloom_greyharbor_astrolabe_sextant',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '《边防联防军约》生效，护航快舰与沿岸巡骑日夜巡弋，黑帆海盗私掠暗域腐化度锐减，科林赠你《灰港潮汐秘银六分仪》！',
            failOutcomeText: '议会一致通过《边防联防军约》，灰港沿岸烽燧与巡防队全面就位！'
          },
          {
            id: 'greysail_s3_c3_combat_board_blacksail_flagship',
            label: '趁范德尔残舰潜回外礁报复，亲率武装商船跳帮决战，一举歼灭黑帆五兵种精锐！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'greysail_armada_crisis_resolved',
              'blacksail_flagship_captured'
            ],
            factionDeltas: { wayfarer_guild: 22, border_wardens: 14, blackwake_syndicate: -24 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_greyharbor_south: 24,
                neutral_free_caravan_harbor_league: 22,
                faction_blacksail_pirate_fleet: -28
              },
              corruptionDeltas: { faction_blacksail_pirate_fleet: -22 },
              prosperityDeltas: { kingdom_greyharbor_south: 14, neutral_free_caravan_harbor_league: 14 }
            },
            xpReward: 275,
            goldReward: 155,
            itemRewardId: 'heirloom_greyharbor_astrolabe_sextant',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'blacksail_flintlock_captain',
              'blacksail_cutlass_boarder',
              'blacksail_swivel_cannoneer',
              'blacksail_abyssal_tide_siren',
              'blacksail_harpoon_netter'
            ],
            outcomeText: '接舷白刃战大获全胜，燧发枪大船长范德尔伏诛，整片南海海湾重归澄澈安宁！'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_01_sunken_golden_country_feast',
    name: '《地下五层的炊烟：黄金乡的魔物盛宴》',
    nameEn: 'Cooking Smoke on Floor Five: Monster Feast of the Golden Country',
    icon: 'icon_chalice',
    regionId: 'anchor_mill_gorge',
    factionId: 'wayfarer_guild',
    sagaThreadId: 'saga_01_golden_country_chef',
    recommendedLevel: 4,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_windmill_ergot',
      'chain_ancestral_anvil_relight',
      'quest_v18_05_living_armor_wedding_ring_homecoming'
    ],
    yieldsExhibitIds: ['clue_golden_country_ambrosia_grain'],
    settlementRoute: [
      'anchor_mill_gorge',
      'settlement_copperanvil_hold',
      'anchor_faction_keep',
      'settlement_goldensheaf_windmill'
    ],
    crossQuestHooks: [
      {
        requiredFlag: 'lore_saga01_mill_spice_diary_read',
        targetStageId: 'v18_q01_s2_watermill_scorpion_hotpot',
        dcDelta: -2,
        grantsAdvantage: true,
        note: '你熟读森西《暗河水车屋手记》，深谙挑除大蝎苦胆囊与保留走路菇再生菌盘之法。'
      },
      {
        requiredFlag: 'lore_saga01_royal_spice_ledger_read',
        targetStageId: 'v18_q01_s4_golden_country_sky_dome',
        dcDelta: -2,
        grantsAdvantage: false,
        note: '你携有御膳房副司膳克拉拉烘显的柠檬汁拒毒密账，雷蒙总厨一眼便认出故人信物。'
      }
    ],
    crossQuestEchoes: [
      {
        id: 'echo_v18_q01_from_dragon_roast',
        stageIndex: 4,
        targetStageId: 'v18_q01_s5_hundred_monster_roundtable_feast',
        whenCompletedQuests: ['quest_v18_10_sky_island_dragon_roast_and_old_griffon'],
        whenSagaThreads: ['saga_11_sky_island_dragon_recipe_griffon_knight'],
        dcDelta: -2,
        grantsAdvantage: true,
        echoDialogueZh: '雷蒙与森西惊喜地翻阅你带来的浮空古银龙湿泥加压蜜炙译稿，将其融入圆桌主菜火候！',
        bonusChoiceBranch: null
      }
    ],
    tags: ['labyrinth_ecology', 'monster_cuisine', 'golden_country', 'delicious_dungeon'],
    lore: '灰星公会第三勘探队因干粮霉变失联于迷宫深处。自二层暗河水车屋与矮人森西合煮大蝎走路菇浓汤起步，借苦艾暖烟无损穿过四层活动铠甲防线，终抵五层沉没黄金乡农舍揭开古代魔导天穹存续之谜，以一场百魔圆桌盛宴化解三百年深层怨念。',
    startStageId: 'v18_q01_s1_guild_missing_expedition',
    stages: [
      {
        id: 'v18_q01_s1_guild_missing_expedition',
        title: '霉变的军粮袋与地下炊烟传闻',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 8.5, z: -6.0 },
        npcSpeaker: '灰星公会看板娘艾莉西亚',
        propKind: 'ledger',
        sceneText: '碎石水车驿公会大厅细雨敲窗，看板娘艾莉西亚忧心忡忡地摊开一袋发黑长毛的麦饼样本。三天前下迷宫的第三勘探队被暗河湿气毁尽干粮，却有樵夫在二层裂口闻到了浓郁诱人的岩盐鼠尾草炖肉香，并听见铁锅勺柄敲击锅沿的清脆声响。',
        choices: [
          {
            id: 'v18_q01_s1_c1_investigate_spice_aroma',
            label: '真眼查验裂口飘来的油脂蒸汽颗粒，分辨出宫廷御用岩盐鼠尾草与甲壳高汤成分。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q01_s2_watermill_scorpion_hotpot',
            setWorldFlags: ['v18_q01_started', 'v18_q01_royal_herb_traced'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 120,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你从水汽凝露中嗅出晨辉御膳房失传的隔水焙香手法——昔日拒毒被贬的御厨长雷蒙与那位传说中的矮人魔物厨师果真就在二层水车屋！',
            failOutcomeText: '虽未辨出具体香草配比，你仍顺着温暖炊烟锁定了通往二层暗河水车屋的湿滑石阶。'
          },
          {
            id: 'v18_q01_s1_c2_medicine_diagnose_mold_spores',
            label: '剖验发霉军粮袋，指出浅层迷宫湿热孢子专蚀精面干粮，唯有现采鲜食方能久撑。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q01_s2_watermill_scorpion_hotpot',
            setWorldFlags: ['v18_q01_started', 'v18_q01_ration_blight_solved'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 125,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '艾莉西亚恍然大悟，立即停发易霉麦饼，托你携一袋粗粒岩盐与净水滤布下二层寻访奇厨请教迷宫自给之道。',
            failOutcomeText: '你用火酒封存霉变粮样，带上备用盐罐赶赴二层暗河追寻失联小队踪迹。'
          },
          {
            id: 'v18_q01_s1_c3_persuade_veteran_porter_map',
            label: '温言安抚逃回地表的年轻背夫，请他绘出听见铁锅炖汤声的暗河岔口草图。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q01_s2_watermill_scorpion_hotpot',
            setWorldFlags: ['v18_q01_started', 'v18_q01_porter_shortcut_mapped'],
            factionDeltas: { wayfarer_guild: 8, border_wardens: 4 },
            xpReward: 115,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '背夫感激你未责怪他弃货逃生，详尽标出避开毒刺蝙蝠直抵二层半沉水车屋的暗渠捷径。',
            failOutcomeText: '背夫惊魂未定只指明大致水声方位，你循暗河奔流声稳步潜入第二层。'
          }
        ]
      },
      {
        id: 'v18_q01_s2_watermill_scorpion_hotpot',
        title: '二层暗河水车屋的大蝎子走路菇铁锅',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 18.4, z: -24.5 },
        npcSpeaker: '矮人魔物料理师森西·岩炉',
        propKind: 'cauldron',
        sceneText: '百年前随地层沉入迷宫二层的橡木水车屋依旧借暗河飞瀑吱呀转动。大胡子矮人森西正把三名饿得眼冒金星的公会勘探队员按在木凳上，一口养护得乌黑发亮的精锻大铁锅里翻滚着乳白鲜香的大蝎螯足与金黄走路菇片，只是尚缺最后一道去腥提鲜工序。',
        choices: [
          {
            id: 'v18_q01_s2_c1_sleight_excise_scorpion_gall',
            label: '操窄刃替森西精准挑除巨蝎尾节紫绿苦胆囊，并以贴根平切法留走路菇白菌盘放归湿泥再生。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q01_s3_fourth_floor_mugwort_passage',
            setWorldFlags: ['v18_q01_senshi_feast_cooked', 'lore_saga01_mill_spice_diary_read'],
            factionDeltas: { wayfarer_guild: 10, emerald_circle_druids: 8 },
            xpReward: 155,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '刀光轻闪胆囊完好剥离，汤色瞬间澄白如凝脂、鲜甜胜过深海帝王蟹！森西抚掌大赞你深谙“敬畏迷宫生态、绝不竭泽而渔”的料理正道，邀你同赴五层黄金乡与雷蒙老御厨会合！',
            failOutcomeText: '胆囊微破染苦一角，森西眼疾手快舀去浮沫投入烤昆布补救，热汤依旧救活了饥肠辘辘的勘探队。'
          },
          {
            id: 'v18_q01_s2_c2_arcana_appraise_kelpie_broth_mana',
            label: '真眼鉴定晒干史莱姆胶膜粉丝与水马退换老昆布的温和魔力亲和性，调配抗迷宫瘴气高汤。',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q01_s3_fourth_floor_mugwort_passage',
            setWorldFlags: ['v18_q01_senshi_feast_cooked', 'v18_q01_mana_broth_attuned'],
            factionDeltas: { starfall_arcanists: 10, wayfarer_guild: 8 },
            xpReward: 160,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '胶膜粉丝吸饱水马昆布谷氨酸与微量地脉魔素，一碗下肚全队寒湿尽驱！森西欣然赠你一包苦艾松脂干叶，助你无伤通过四层活动铠甲回廊。',
            failOutcomeText: '火候稍猛令魔素逸散三分，但鲜美浓汤仍令勘探队员恢复体力平安返程。'
          },
          {
            id: 'v18_q01_s2_c3_dwarf_tag_season_iron_wok',
            label: '以铜砧古法替森西用火蜥蜴脂重新开锅养铁，畅谈矮人炉火与百年饮食哲学。',
            skill: null,
            dc: null,
            requiredTag: '[盾矮人]',
            nextStageId: 'v18_q01_s3_fourth_floor_mugwort_passage',
            setWorldFlags: ['v18_q01_senshi_feast_cooked', 'v18_q01_dwarven_wok_blessed'],
            factionDeltas: { copperanvil_dwarves: 14, wayfarer_guild: 10 },
            xpReward: 165,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '精铁锅面泛起幽蓝油膜荷叶不沾！森西引你为平生知己，扛起大铁锅亲自领你取道四层直奔五层黄金乡！'
          }
        ]
      },
      {
        id: 'v18_q01_s3_fourth_floor_mugwort_passage',
        title: '四层卫戍东廊的苦艾烟与护门空甲',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 141.0, z: 132.0 },
        npcSpeaker: '迷宫生态学者欧内斯特与矮人森西',
        propKind: 'brazier',
        sceneText: '下行至迷宫第四层半塌北关卫戍回廊，成排空心板甲在幽暗中咔哒迈步封锁了通往五层升降井的石门。领头那具右肩佩缺角橡叶铜章的独臂铠甲横钝剑当关，甲缝间隐现成串淡紫贻贝状拟态软体虫群。',
        choices: [
          {
            id: 'v18_q01_s3_c1_medicine_burn_mugwort_soothe_colony',
            label: '点燃森西所备苦艾松脂暖烟缓熏甲缝，不伤半具旧甲令软体子群温和松盘让道。',
            skill: '医术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q01_s4_golden_country_sky_dome',
            setWorldFlags: ['v18_q01_living_armor_spared', 'lore_saga03_living_armor_garrison_letter_read'],
            factionDeltas: { border_wardens: 12, emerald_circle_druids: 8 },
            xpReward: 170,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '清苦暖烟袅袅萦绕，拟态软体群落感知不到恶意，竟顺着四十年前老兵放行村民的肌肉记忆齐齐侧身收剑让出通道！欧内斯特惊叹记下这温柔一幕。',
            failOutcomeText: '烟风微偏呛醒后排两具无主戟甲，你们以盾背轻巧格开潜入五层阶梯，未损独臂橡叶老兵甲分毫。'
          },
          {
            id: 'v18_q01_s3_c2_insight_mimic_border_relief_salute',
            label: '观察独臂铠甲磨损最深的护门剑轨，行标准北关换防叩盾礼唤起群体拟态记忆。',
            skill: '洞悉',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q01_s4_golden_country_sky_dome',
            setWorldFlags: ['v18_q01_living_armor_spared', 'v18_q01_garrison_salute_echoed'],
            factionDeltas: { border_wardens: 15, sunken_bell_abbey: 6 },
            xpReward: 175,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三声叩盾回荡长廊，独臂活动铠甲竟庄重地将钝剑竖于胸前还礼，整列甲阵如潮水分开，目送你们踏上通往五层黄金乡的古石阶！',
            failOutcomeText: '后排狂暴母虫干扰了换防节拍，你迅速补燃苦艾香束稳住阵脚，全员无伤穿廊而过。'
          },
          {
            id: 'v18_q01_s3_c3_stealth_oil_hinges_slip_past',
            label: '以熟猪油涂抹侧廊暗门锈蚀铁枢，悄无声息绕过甲阵直抵五层暖风竖井。',
            skill: '隐匿',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q01_s4_golden_country_sky_dome',
            setWorldFlags: ['v18_q01_stealth_bypassed_armors'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 160,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '森西锅里的熟脂令百年铁枢滑顺无声，一股夹杂麦穗清香与温泉水汽的暖风自五层扑面而来！',
            failOutcomeText: '石阶碎砾轻响惊动巡逻空甲，你们疾步滑入五层封门缓冲拱化险为夷。'
          }
        ]
      },
      {
        id: 'v18_q01_s4_golden_country_sky_dome',
        title: '五层沉没黄金乡的魔导天穹与流放御厨',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 92.0, z: -24.0 },
        npcSpeaker: '前首席御厨长雷蒙·金勺',
        propKind: 'altar',
        sceneText: '推开五层重门，幽暗岩窟化作恍若白昼的地下桃源——百丈穹顶镶嵌的古代太阳辉光晶石与发光苔藓模拟出柔和晨昏，地热温泉滋养着无边金穗麦浪。石砌农舍大烤炉前，因拒下鸩毒而被王廷流放的白发御厨长雷蒙正为天穹晶核受九头甘露魔蛇盘踞过热而发愁。',
        choices: [
          {
            id: 'v18_q01_s4_c1_arcana_diagnose_solar_dome_symbiosis',
            label: '勘验古代魔导天穹回路，发现九头魔蛇并非破坏者，而是因地脉燥火淤积才本能吞吸晶石余热！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q01_s5_hundred_monster_roundtable_feast',
            setWorldFlags: ['v18_q01_dome_symbiosis_decoded', 'lore_saga01_golden_country_almanac_read'],
            factionDeltas: { starfall_arcanists: 12, emerald_circle_druids: 10 },
            xpReward: 190,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: 'clue_golden_country_ambrosia_grain',
            spawnCombatArchetypes: [],
            outcomeText: '你揭开三百年生态真相：古黄金乡天穹靠甘露魔蛇代谢地热方能恒温运转！雷蒙与森西拍案定计——以极寒霜纹炎鳞松露配黄金麦酿烹制“清火百味大餐”，既安抚魔蛇又泄去晶核燥火！',
            failOutcomeText: '虽未算尽全部符文回路，雷蒙仍从魔蛇嗜食甘露麦芽的习性悟出以食化干戈之策。'
          },
          {
            id: 'v18_q01_s4_c2_persuade_raymond_show_lemon_ledger',
            label: '向雷蒙呈验官道阁楼保全的御膳房拒毒密账或转达徒弟克拉拉口信，解开老御厨心结。',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q01_s5_hundred_monster_roundtable_feast',
            setWorldFlags: ['v18_q01_raymond_heart_unburdened', 'lore_saga01_golden_country_almanac_read'],
            factionDeltas: { wayfarer_guild: 12, border_wardens: 10 },
            xpReward: 185,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: 'clue_golden_country_ambrosia_grain',
            spawnCombatArchetypes: [],
            outcomeText: '得知小徒弟平安且铁证尚存，雷蒙老泪纵横，精神大振取出珍藏三十年的百年甘露陈曲，誓与森西合烹旷世奇宴平定黄金乡躁动！',
            failOutcomeText: '雷蒙感念你千里传讯之义，抖擞精神打开地下冰窖取出压箱底的珍稀香料备宴。'
          },
          {
            id: 'v18_q01_s4_c3_perception_harvest_ambrosia_flamecap',
            label: '深入黄金乡梯田边缘温泉雾涧，无损采收镇热主材“霜纹赤金松露菌心”与甘露麦穗。',
            skill: '察觉',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q01_s5_hundred_monster_roundtable_feast',
            setWorldFlags: ['v18_q01_ambrosia_truffle_gathered'],
            factionDeltas: { emerald_circle_druids: 12, wayfarer_guild: 10 },
            xpReward: 185,
            goldReward: 70,
            itemRewardId: null,
            yieldsExhibitId: 'clue_golden_country_ambrosia_grain',
            spawnCombatArchetypes: [],
            outcomeText: '你在沸泉寒眼交界处采得碗口大的霜纹赤金松露，馥郁冷香令田间躁动的精怪纷纷安静伏地！',
            failOutcomeText: '雾气迷眼踩碎两株外围杂菇，你仍及时护住中央最饱满的霜纹菌心凯旋归灶。'
          }
        ]
      },
      {
        id: 'v18_q01_s5_hundred_monster_roundtable_feast',
        title: '百魔圆桌盛宴与《百味魔物本草》终章',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 88.0, z: -28.0 },
        npcSpeaker: '御厨长雷蒙、矮人森西与黄金乡遗民长老',
        propKind: 'table',
        sceneText: '黄金乡中央晒麦广场架起三口巨型铸铁釜，宝箱怪雪蟹清汤、霜纹松露炙龙排与甘露金穗麦酒异香冲霄。盘踞天穹柱顶的九头甘露守门魔蛇垂下九颗硕大蛇首，吸食清火香羹后褪去狂暴赤鳞，天穹辉光重归温润琥珀色！围绕这片地下丰饶桃源与《百味魔物本草》的归属，你迎来了最终抉择。',
        choices: [
          {
            id: 'v18_q01_s5_c1_publish_codex_vindicate_royal_chef',
            label: '将《百味魔物本草》与拒毒密账同步刊行四国六盟，彻底洗刷雷蒙冤案并向饥荒边地推广抗灾金穗麦种！',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_01_completed',
              'saga_01_golden_country_chef_completed',
              'world_golden_country_food_route_open'
            ],
            factionDeltas: { wayfarer_guild: 20, border_wardens: 16, emerald_circle_druids: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_crowncrag_east: 16,
                neutral_steppe_nomad_khanate: 18,
                neutral_free_caravan_harbor_league: 18
              },
              prosperityDeltas: {
                kingdom_crowncrag_east: 12,
                neutral_free_caravan_harbor_league: 12
              }
            },
            xpReward: 290,
            goldReward: 180,
            itemRewardId: 'scroll_heroes_feast_recipe_codex',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '内廷鸩毒丑闻震动王都，雷蒙获昭雪复爵却婉拒回宫，留守五层与森西共办地下料理学堂；抗病金穗麦种经双峰驼道播撒四方，万民感念！',
            failOutcomeText: '即便旧贵百般阻挠，行商公会仍将《百味魔物本草》印行万册，黄金乡麦种顺利泽被边民！'
          },
          {
            id: 'v18_q01_s5_c2_establish_deep_labyrinth_sanctuary_inn',
            label: '尊重老御厨清净隐居之志，与灰星公会缔结保密盟契，将五层田庄设为深层讨伐者免费救济热汤驿！',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_01_completed',
              'saga_01_golden_country_chef_completed',
              'world_golden_country_sanctuary_active'
            ],
            factionDeltas: { wayfarer_guild: 22, sunken_bell_abbey: 14, copperanvil_dwarves: 12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_clockwork_relic_expedition: 18,
                neutral_druidic_grove_circle: 16
              },
              prosperityDeltas: { neutral_clockwork_relic_expedition: 10 }
            },
            xpReward: 285,
            goldReward: 165,
            itemRewardId: 'scroll_heroes_feast_recipe_codex',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '五层黄金乡化作深渊前线最温暖的不灭炊烟灯塔——凡力竭伤重踏入麦田之冒险者，皆可得森西与雷蒙亲盛的一碗救命百味浓汤！',
            failOutcomeText: '盟契顺利落印，黄金乡隐于世外喧嚣，唯向真正敬畏迷宫生态的旅人敞开柴门。'
          },
          {
            id: 'v18_q01_s5_c3_repel_cinder_glutton_cultists_at_banquet',
            label: '迎头痛击企图趁宴会夺取魔导天穹晶核的烬冠暴食祭司分队，以武力彻底奠定黄金乡自治和平！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_01_completed',
              'saga_01_golden_country_chef_completed',
              'golden_country_cinder_raiders_crushed'
            ],
            factionDeltas: { border_wardens: 20, wayfarer_guild: 18, cinder_crown_cabal: -22 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_copperanvil_west: 16,
                faction_cinder_abyss_cult: -24
              },
              corruptionDeltas: { faction_cinder_abyss_cult: -16 }
            },
            xpReward: 310,
            goldReward: 210,
            itemRewardId: 'scroll_heroes_feast_recipe_codex',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'cinder_obsidian_inquisitor',
              'cinder_ashblade_zealot',
              'cinder_hellhound_handler'
            ],
            outcomeText: '森西抡起三十斤精铁大锅拍飞偷袭刺客，你们与温顺助战的九头甘露蛇并肩横扫烬冠邪徒，饭后一曲庆功歌彻响地下晴空！'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_02_otherworlder_astrolabe_covenant',
    name: '《三百年前的异乡人：星野怀表与裂冠召唤阵》',
    nameEn: 'The Stranger from Three Centuries Ago: Hoshino Pocketwatch & Rift Summoning Array',
    icon: 'icon_scroll',
    regionId: 'settlement_copperanvil_hold',
    factionId: 'wayfarer_guild',
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    recommendedLevel: 5,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_starfall_astrolabe',
      'chain_companion_serina_floating_astrolabe',
      'chain_companion_thorin_clockwork_titan_vein'
    ],
    yieldsExhibitIds: ['clue_hoshino_1924_escapement_watch'],
    settlementRoute: [
      'anchor_mill_gorge',
      'settlement_copperanvil_hold',
      'anchor_high_town'
    ],
    crossQuestHooks: [
      {
        requiredFlag: 'lore_saga02_pocketwatch_appraisal_read',
        targetStageId: 'v18_q02_s2_copperanvil_pocketwatch_truesight',
        dcDelta: -2,
        grantsAdvantage: true,
        note: '你已详阅《无魔力齿轮怀表奇物考》，知晓 19 石双金属温度补偿摆轮的调校频率。'
      }
    ],
    crossQuestEchoes: [],
    tags: ['otherworlder', 'isekai_archaeology', 'clockwork_physics', 'rift_origin'],
    lore: '荒野路畔涂着防潮桐油的粉笔微积分六芒石环、铜砧鉴定司零魔力波动的“Hoshino 1924”机械怀表、星盘秘档库被涂黑的勇者强召母卷——层层线索直指迷宫第六层半沉炼金观测塔屋，揭开《烬冠之门》世界裂隙源于三百年前跨界强行召唤的震撼真相。',
    startStageId: 'v18_q02_s1_roadside_hexagram_calculus',
    stages: [
      {
        id: 'v18_q02_s1_roadside_hexagram_calculus',
        title: '路畔六芒石环里的桐油粉笔微积分',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 24.0, z: 22.0 },
        npcSpeaker: '发条测绘员芬恩',
        propKind: 'stele',
        sceneText: '碎石峡谷北向二级官道高坡上，六根古玄武岩柱围成看似邪教祭坛的六芒星环。年轻测绘员芬恩架着黄铜经纬仪满头大汗：石柱避雨内槽涂着三百年不褪的桐油白粉笔算式，没有半个奥术音节，全是奇异的弯曲积分号与角度偏导数。',
        choices: [
          {
            id: 'v18_q02_s1_c1_investigation_solve_curvature_baseline',
            label: '按几何三角测量原理联立六柱倾角算式，推算其共同指向的地下震源深度。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q02_s2_copperanvil_pocketwatch_truesight',
            setWorldFlags: ['v18_q02_started', 'lore_saga02_roadside_hexagram_read'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 130,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '算式在地下负四十二丈迷宫第六层完美收敛，且旁注留有一组每秒五振的机械摆轮基准常数——芬恩惊呼铜砧山城正有一块无人能解的古怀表与之吻合！',
            failOutcomeText: '偏导项虽未全解，芬恩仍从石柱底部的汉字签名“星野”记起铜砧鉴定司收藏着同款刻字怀表。'
          },
          {
            id: 'v18_q02_s1_c2_arcana_verify_zero_mana_damping',
            label: '以侦测魔网涟漪之法检验石环，证实其非邪术祭坛而是纯物理地壳应力阻尼桩。',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q02_s2_copperanvil_pocketwatch_truesight',
            setWorldFlags: ['v18_q02_started', 'v18_q02_damping_pillars_protected'],
            factionDeltas: { starfall_arcanists: 12, border_wardens: 6 },
            xpReward: 135,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你及时制止了巡逻队拆毁“邪坛”的蠢举，证实石环正在默默替地表城邦分担裂隙剪切力！',
            failOutcomeText: '魔网读数归零证伪了邪坛之嫌，芬恩请你赴铜砧鉴定司核对星野遗物。'
          },
          {
            id: 'v18_q02_s1_c3_sleight_reseal_chalk_with_beeswax',
            label: '用透明蜂蜡与熟桐油悉心修补剥落边缘，完整拓印三百年前异界学者的粉笔真迹。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q02_s2_copperanvil_pocketwatch_truesight',
            setWorldFlags: ['v18_q02_started', 'lore_saga02_roadside_hexagram_read'],
            factionDeltas: { wayfarer_guild: 10, sunken_bell_abbey: 5 },
            xpReward: 125,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '拓片纤毫毕现，末尾一行“以无魔等时钟校准相位”指引你直奔铜砧山城鉴定司！',
            failOutcomeText: '你妥善封护主公式区并收好拓卷，启程前往铜砧山城查访无魔力怀表。'
          }
        ]
      },
      {
        id: 'v18_q02_s2_copperanvil_pocketwatch_truesight',
        title: '19石无魔力机械怀表与1924樱花黑白旧照',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -192.0, z: -212.0 },
        npcSpeaker: '灰星首席鉴定师霍勒斯',
        propKind: 'workbench',
        sceneText: '铜砧鉴定司反魔法水晶罩内，一枚纯银猎壳怀表静卧绒布之上。纵使隔绝一切魔网元素，内部十九颗红宝石轴承与双金属游丝仍可纯靠发条势能精准走时；表盖内夹着一张令画师叹为观止的银盐黑白相片——穿立领制服的黑发青年立于樱花树下，背面铅笔写着“Hoshino 1924，秋祭前必归”。',
        choices: [
          {
            id: 'v18_q02_s2_c1_sleight_calibrate_bimetallic_balance',
            label: '以精密钟表镊校准停在 11:42 的擒纵叉游丝，触发发条盒底部的六芒尖塔微缩钥匙扣。',
            skill: '巧手',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q02_s3_starfall_forbidden_summoning_roll',
            setWorldFlags: ['v18_q02_watch_calibrated', 'lore_saga02_pocketwatch_appraisal_read'],
            factionDeltas: { copperanvil_dwarves: 12, wayfarer_guild: 10 },
            xpReward: 165,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'clue_hoshino_1924_escapement_watch',
            spawnCombatArchetypes: [],
            outcomeText: '清脆滴答声时隔三百年再度均匀搏动，表底弹出一枚镌刻皇家观星秘档室编号的微缩钢钥！霍勒斯震撼叹服异界纯粹物理造物之精妙。',
            failOutcomeText: '游丝轻颤走动十余秒后露出表底暗格编号，指向鸦冠与星陨共管的皇家召唤秘档库。'
          },
          {
            id: 'v18_q02_s2_c2_investigation_decode_silver_halide_script',
            label: '借三层放大镜辨读黑白相片夹层背面的微型日志，破译“召唤阵相位崩塌”警告。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q02_s3_starfall_forbidden_summoning_roll',
            setWorldFlags: ['v18_q02_photo_decoded', 'lore_saga02_pocketwatch_appraisal_read'],
            factionDeltas: { starfall_arcanists: 12, wayfarer_guild: 8 },
            xpReward: 160,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_hoshino_1924_escapement_watch',
            spawnCombatArchetypes: [],
            outcomeText: '相纸背面密写着：“晨辉王室误以勇者召唤咒撕裂界壁，吾虽无魔力，誓以数理补此天裂。”直指王室尘封禁卷！',
            failOutcomeText: '你辨出关键纪年与皇家秘档卷号，霍勒斯为你开具调阅密函。'
          },
          {
            id: 'v18_q02_s2_c3_insight_empathize_homesick_scholar',
            label: '从表壳心口摩挲包浆与“秋祭前必归”遗言体悟异乡学者的孤独大义，说服霍勒斯出借原表赴六层寻根。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q02_s3_starfall_forbidden_summoning_roll',
            setWorldFlags: ['v18_q02_watch_entrusted', 'lore_saga02_pocketwatch_appraisal_read'],
            factionDeltas: { wayfarer_guild: 14, sunken_bell_abbey: 6 },
            xpReward: 155,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_hoshino_1924_escapement_watch',
            spawnCombatArchetypes: [],
            outcomeText: '霍勒斯眼眶湿润，郑重将银壳怀表挂入你掌心：“带星野先生的表回他在六层沉没的书斋看看吧，别让游子遗物永隔天涯。”',
            failOutcomeText: '霍勒斯立下借据将怀表交你护送，嘱你先赴秘档室查清三百年前召唤始末。'
          }
        ]
      },
      {
        id: 'v18_q02_s3_starfall_forbidden_summoning_roll',
        title: '皇家秘档室被涂黑的《异界勇者强召母卷》',
        settlementId: 'anchor_high_town',
        worldPos: { x: 164.0, z: -90.0 },
        npcSpeaker: '首席观星官艾洛温与王室司礼老臣',
        propKind: 'bookcase',
        sceneText: '鸦冠与星盘学院共管的铅封秘档地库内，艾洛温用怀表暗格微缩钢钥打开了三百年前初代摄政王的铁匣。羊皮母卷记载着令人心惊的真相：王室当年为求战无不胜的人形兵器强行轰击界壁，却只召来一位手无寸铁的东京物理学者星野诚一，更在剑湾地底撕开了永难愈合的烬冠相位裂隙！',
        choices: [
          {
            id: 'v18_q02_s3_c1_arcana_expose_second_summoning_folly',
            label: '当场核算母卷残余应力，揭穿烬冠教团企图重启召唤阵只会令整片剑湾坠入虚空！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q02_s4_sixth_floor_chrono_shear_corridor',
            setWorldFlags: ['v18_q02_summoning_origin_exposed'],
            factionDeltas: { starfall_arcanists: 15, border_wardens: 10 },
            xpReward: 180,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '严密算式令王室老臣冷汗涔涔，当即授权你携怀表直下迷宫第六层半沉尖塔加固星野先生留下的阻尼主锚！',
            failOutcomeText: '艾洛温力保你的推论无误，为你开启通往迷宫六层相位回廊的封印石门。'
          },
          {
            id: 'v18_q02_s3_c2_persuade_declassify_hoshino_merit',
            label: '据理力争要求王室解除对星野先生长达三百年的“召唤失败品”抹黑定性。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q02_s4_sixth_floor_chrono_shear_corridor',
            setWorldFlags: ['v18_q02_hoshino_record_cleared'],
            factionDeltas: { starfall_arcanists: 12, sunken_bell_abbey: 10, wayfarer_guild: 10 },
            xpReward: 185,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '司礼老臣羞愧长揖：“无魔力之异乡书生以一己算学撑起剑湾三百年太平，实乃本朝真正无冕国师！”',
            failOutcomeText: '观星学派先行将星野正名录收入院史，助你备齐六层抗时滞补给。'
          },
          {
            id: 'v18_q02_s3_c3_deception_bait_cabal_mole_in_archive',
            label: '故意放出“六层存有二次勇者召唤秘钥”假风声，揪出潜伏秘档库的烬冠内鬼并反夺六层通行符。',
            skill: '欺瞒',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q02_s4_sixth_floor_chrono_shear_corridor',
            setWorldFlags: ['v18_q02_archive_mole_caught'],
            factionDeltas: { border_wardens: 14, cinder_crown_cabal: -14 },
            xpReward: 175,
            goldReward: 70,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '潜伏抄书吏半夜盗匣时被瓮中捉鳖，搜出的黑曜避障符令你们直抵六层外廊如入无人之境！',
            failOutcomeText: '内鬼惊觉弃符翻窗逃遁，遗落的六层相位草图恰为你省去半日寻路之苦。'
          }
        ]
      },
      {
        id: 'v18_q02_s4_sixth_floor_chrono_shear_corridor',
        title: '迷宫六层外廊的半秒时滞与噬时魔犬',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -232.0, z: -255.0 },
        npcSpeaker: '发条考古团长赫尔曼·铜镜',
        propKind: 'monolith',
        sceneText: '迷宫第六层沉没尖塔外廊，空间呈现诡异的紫蓝色重影——三百年前界壁撕裂残留的半秒相位时滞令所有依赖魔网的法术准星偏移，成群噬时裂隙魔犬与失控构装审判兵在错位时流中扑杀而来；唯独你怀中那枚零魔力机械怀表的“滴答”声恒定不移！',
        choices: [
          {
            id: 'v18_q02_s4_c1_perception_sync_pocketwatch_beats',
            label: '屏息倾听 19 石机械怀表每秒五振的纯物理等时节拍，预判半秒空间剪切提前量破敌！',
            skill: '察觉',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q02_s5_sunken_spire_hoshino_covenant',
            setWorldFlags: ['v18_q02_chrono_corridor_cleared', 'bounty_bounty_44_sixth_floor_chrono_rift_hound_pack_completed'],
            factionDeltas: { wayfarer_guild: 14, starfall_arcanists: 10 },
            xpReward: 205,
            goldReward: 85,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '怀表清响宛如星野先生跨越三百年的指点，每一剑皆在噬时魔犬闪现落点前半秒精准截击，外廊阻尼桩应声归位！',
            failOutcomeText: '初段稍受残影迷惑擦伤肩甲，你紧贴怀表滴答声迅速稳住阵脚突破长廊！'
          },
          {
            id: 'v18_q02_s4_c2_athletics_anchor_iron_grounding_rods',
            label: '顶着时空逆风强行将三根冷铁接地阻尼钎砸入六芒阵眼，锁死噬时魔犬的闪现相位！',
            skill: '运动',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q02_s5_sunken_spire_hoshino_covenant',
            setWorldFlags: ['v18_q02_chrono_corridor_cleared'],
            factionDeltas: { border_wardens: 14, copperanvil_dwarves: 10 },
            xpReward: 200,
            goldReward: 80,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三钎入石火星四溅，错位重影瞬间坍缩归真，失去时滞庇护的魔犬群望风溃散！',
            failOutcomeText: '最后一钎震裂虎口方才钉入岩床，成功撑开直达尖塔书斋的安全通路。'
          },
          {
            id: 'v18_q02_s4_c3_combat_purge_rift_hounds_and_arbiter',
            label: '全队结反相位圆阵正面迎战噬时魔犬群与暴走构装巨兵，夺取相位摆锤核心！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v18_q02_s5_sunken_spire_hoshino_covenant',
            setWorldFlags: [
              'v18_q02_chrono_corridor_cleared',
              'bounty_bounty_44_sixth_floor_chrono_rift_hound_pack_completed',
              'bounty_bounty_49_quarry_runaway_clockwork_arbiter_completed'
            ],
            factionDeltas: { border_wardens: 16, wayfarer_guild: 12 },
            xpReward: 220,
            goldReward: 110,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'cinder_void_flame_archon',
              'cinder_hellhound_handler'
            ],
            outcomeText: '激战震碎扭曲幻影，你夺下恒定摆动的相位核心，推开了第六层半沉观星尖塔那扇尘封三百年的橡木书斋门！'
          }
        ]
      },
      {
        id: 'v18_q02_s5_sunken_spire_hoshino_covenant',
        title: '六层书斋《归乡观测手札》与异乡贤者之碑',
        settlementId: 'anchor_high_town',
        worldPos: { x: 160.0, z: -94.0 },
        npcSpeaker: '异界学者星野诚一留音石英与同行瑟琳娜',
        propKind: 'desk',
        sceneText: '半沉入六层玄武岩的书斋纤尘不染，黑板上写满工整的曲率阻尼方程，书桌摊着厚达三百页的《归乡观测手札》。留音石英轻旋响起温和青年嗓音：星野耗四十年终算通回东京之门，却发现抽走能量开门将致剑湾十七城塌入虚空，遂甘愿放弃归乡，将返乡阵永久改造成稳固大地的地壳阻尼主锚。',
        choices: [
          {
            id: 'v18_q02_s5_c1_reunite_watch_and_ratify_anti_summon_pact',
            label: '将滴答走时的 1924 银壳怀表安放回手札旁与主人团聚，推动四国六盟共署《禁绝跨界强召公约》并立无冕贤者樱花碑！',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_02_completed',
              'lore_saga02_hoshino_observatory_notes_read',
              'saga_02_otherworlder_hoshino_pocketwatch_completed',
              'world_cinder_rift_origin_revealed'
            ],
            factionDeltas: { starfall_arcanists: 22, wayfarer_guild: 18, sunken_bell_abbey: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 22,
                neutral_clockwork_relic_expedition: 20,
                kingdom_crowncrag_east: 16
              },
              treatiesToSign: [
                { powerId: 'neutral_clockwork_relic_expedition', treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD, force: true }
              ]
            },
            xpReward: 310,
            goldReward: 190,
            itemRewardId: 'relic_hoshino_damping_compass',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '怀表与手札时隔三百年重聚书案，六层裂隙嗡鸣化作宁静星辉！四国学宫永禁强行跨界召唤，每年春分于观星台植白樱纪念这位以粉笔算纸拯救异界的普通学者！',
            failOutcomeText: '万邦学者为手札大义深深震撼，《禁绝跨界强召公约》顺利签署，六层主锚稳如磐石！'
          },
          {
            id: 'v18_q02_s5_c2_arcana_upgrade_damping_anchor_network',
            label: '与瑟琳娜按手札末章算式将相位核心嵌入主锚，令全大陆裂隙魔潮侵蚀度永久锐减！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_02_completed',
              'lore_saga02_hoshino_observatory_notes_read',
              'saga_02_otherworlder_hoshino_pocketwatch_completed',
              'world_leyline_damping_upgraded'
            ],
            factionDeltas: { starfall_arcanists: 24, border_wardens: 16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 20,
                faction_cinder_abyss_cult: -24
              },
              corruptionDeltas: { faction_cinder_abyss_cult: -20 }
            },
            xpReward: 305,
            goldReward: 175,
            itemRewardId: 'relic_hoshino_damping_compass',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '地底六芒阻尼网与路畔石环同时亮起柔和湛蓝微光，烬冠深渊裂口扩张之势被彻底锁死，瑟琳娜含泪向黑板行最高学者礼！',
            failOutcomeText: '借怀表恒定频率辅助校准，主锚阻尼功率成功倍增，暗域裂隙大幅收敛。'
          },
          {
            id: 'v18_q02_s5_c3_religion_send_astral_cherry_blossom_projection',
            label: '以星界折光镜在六层穹顶为星野留影投射一场璀璨故乡春樱幻景，圆先生三百年思乡夙愿。',
            skill: '宗教',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_02_completed',
              'lore_saga02_hoshino_observatory_notes_read',
              'saga_02_otherworlder_hoshino_pocketwatch_completed',
              'hoshino_sakura_requiem_fulfilled'
            ],
            factionDeltas: { sunken_bell_abbey: 20, starfall_arcanists: 18, wayfarer_guild: 14 },
            xpReward: 295,
            goldReward: 165,
            itemRewardId: 'relic_hoshino_damping_compass',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '漫天纷飞的光影樱瓣落满黑板算式，留音石英最后传出一声温柔释然的“多谢诸君”，化作守护全队心神的恒久星辉！',
            failOutcomeText: '柔和星光映亮黑白旧照上的樱树，书斋内弥漫着跨越时空的安宁与温暖。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_03_seventh_general_dullahan_requiem',
    name: '《无头骑士的百年晚钟：圣剑晓光与封门誓约》',
    nameEn: 'Centennial Vespers of the Dullahan: Sacred Sword Dawn & Gate-Sealing Vow',
    icon: 'icon_sword',
    regionId: 'settlement_shattered_blade_barrow',
    factionId: 'sunken_bell_abbey',
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    recommendedLevel: 6,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_barrow_oathbreaker',
      'chain_sunken_abbey_bell',
      'chain_companion_kallen_ashbanner_oath'
    ],
    yieldsExhibitIds: ['clue_white_lily_commander_insignia'],
    settlementRoute: [
      'anchor_high_town',
      'settlement_shattered_blade_barrow',
      'anchor_faction_keep'
    ],
    crossQuestHooks: [
      {
        requiredFlag: 'lore_saga06_dullahan_vestry_vow_read',
        targetStageId: 'v18_q03_s4_sacred_sword_rain_confrontation',
        dcDelta: -3,
        grantsAdvantage: true,
        note: '你已读过五层更衣室《封门誓书》，深知绝不可用烈火焚毁凯乌斯胸甲内衬的银百合圣徽。'
      }
    ],
    crossQuestEchoes: [
      {
        id: 'echo_v18_q03_from_living_armor',
        stageIndex: 4,
        targetStageId: 'v18_q03_s5_centennial_dawn_unarmoring_rite',
        whenCompletedQuests: ['quest_v18_05_living_armor_wedding_ring_homecoming'],
        whenSagaThreads: ['saga_03_living_armor_old_veteran'],
        dcDelta: -2,
        grantsAdvantage: true,
        echoDialogueZh: '卡伦抚摸着四层老兵罗兰与五层团长凯乌斯两代戍边英魂的信物，热泪盈眶地领诵换防誓词！',
        bonusChoiceBranch: null
      }
    ],
    tags: ['dullahan', 'fallen_paladin', 'sacred_sword_pedestal', 'tragic_reversal'],
    lore: '悬赏千金的“魔王军第七干部无头统帅杜拉汉”游荡断剑荒原百年，却从未屠戮半个边境村民，反在雨夜跪擦白百合圣剑石座。循纯银马刺与迷宫五层沉没礼拜堂《封门誓书》揭开魔王军借刀杀人毒计，在破晓钟声中抉择武力夺核抑或百年卸甲归乡大礼。',
    startStageId: 'v18_q03_s1_border_unharmed_villages',
    stages: [
      {
        id: 'v18_q03_s1_border_unharmed_villages',
        title: '从不伤民的“魔王军第七干部”奇闻',
        settlementId: 'anchor_high_town',
        worldPos: { x: 168.0, z: -96.0 },
        npcSpeaker: '扫墓盲僧提摩太与赏金猎人头目',
        propKind: 'noticeboard',
        sceneText: '鸦冠悬赏榜前群情激昂，一队重装佣兵正磨刀霍霍准备用炼金猛火焚烧荒原上的“魔王军第七干部杜拉汉”。角落里的扫墓盲僧提摩太却死死拉住绳索恳求：百年来凡遇杜拉汉夜巡的迷路农妇与牧童无一伤亡，被斩首者尽是爬出裂谷的食尸鬼与魔卒！',
        choices: [
          {
            id: 'v18_q03_s1_c1_insight_question_demon_general_label',
            label: '审视历年目击卷宗，指出“从不越过圣剑石座一步、专杀出谷魔物”绝非魔王先锋所为。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q03_s2_barrow_white_lily_silver_spur',
            setWorldFlags: ['v18_q03_started', 'v18_q03_mercenaries_halted'],
            factionDeltas: { sunken_bell_abbey: 10, border_wardens: 6 },
            xpReward: 130,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你一针见血的推论令驻防军官喝止了莽撞佣兵，提摩太感激合十，指引你先赴断剑冢寻老守墓人约克查验遗落马刺。',
            failOutcomeText: '佣兵虽嗤之以鼻，提摩太仍悄悄塞给你断剑冢守墓屋的近路地图嘱你抢先一步。'
          },
          {
            id: 'v18_q03_s1_c2_religion_recall_white_lily_crusade',
            label: '引述百年前永叹历五百四十年白百合圣骑士团断后封门失踪史，推想无头黑骑的真实身份。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q03_s2_barrow_white_lily_silver_spur',
            setWorldFlags: ['v18_q03_started', 'v18_q03_paladin_hypothesis'],
            factionDeltas: { sunken_bell_abbey: 12 },
            xpReward: 135,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '提摩太浑身一震：“每逢雨夜他跪在白百合圣剑石座前以披风擦碑的姿态，活脱脱便是昔日骑士团的守夜礼！”',
            failOutcomeText: '旧史残缺难服众人，你决定亲赴断剑冢搜寻实物铁证。'
          },
          {
            id: 'v18_q03_s1_c3_intimidation_warn_arson_bounty_hunters',
            label: '按剑震慑贪婪赏金团：未查明圣剑石座封门结界关联前，谁敢纵火毁甲便以破坏边防论处！',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q03_s2_barrow_white_lily_silver_spur',
            setWorldFlags: ['v18_q03_started', 'v18_q03_bounty_pack_deterred'],
            factionDeltas: { border_wardens: 12, wayfarer_guild: 4 },
            xpReward: 130,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '佣兵头目慑于你的威势收起火油罐退去，为你赢得宝贵的三日彻查窗口！',
            failOutcomeText: '佣兵骂骂咧咧散去整备，你星夜兼程先行赶往碎刃断剑冢。'
          }
        ]
      },
      {
        id: 'v18_q03_s2_barrow_white_lily_silver_spur',
        title: '断剑冢守墓石屋里的纯银白百合马刺',
        settlementId: 'settlement_shattered_blade_barrow',
        worldPos: { x: 208.0, z: -144.0 },
        npcSpeaker: '老守墓人约克',
        propKind: 'lantern',
        sceneText: '霜雾笼罩的古战场断剑冢旁，看墓五十年的老约克从油灯暗格捧出一枚磨得雪亮的纯银白百合马刺——前夜三头食尸鬼夜袭新坟，正是那位被通缉的无头黑甲骑士策马冲出浓雾三剑斩尽恶鬼，勒马离去时靴跟遗落此物。',
        choices: [
          {
            id: 'v18_q03_s2_c1_investigation_read_inner_spur_motto',
            label: '细辨马刺内圈微雕家训“晨曦未至，守夜不休——凯乌斯”，锁定五层沉没礼拜堂封门原址。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q03_s3_fifth_floor_vestry_blood_vow',
            setWorldFlags: ['v18_q03_spur_authenticated', 'lore_saga06_barrow_keeper_note_read'],
            factionDeltas: { sunken_bell_abbey: 12, border_wardens: 8 },
            xpReward: 160,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '百年前率三十死士封死五层裂口的白百合大团长凯乌斯名讳赫然在目！老约克哽咽恳求你下五层礼拜堂寻回换防誓书，别让老团长背着魔王干部的污名魂飞魄散。',
            failOutcomeText: '铭文虽磨蚀半边，双叶白百合主帅纹章已足以指引你直赴迷宫五层沉没礼拜堂。'
          },
          {
            id: 'v18_q03_s2_c2_paladin_tag_resonate_oath_spur',
            label: '以骑士誓言之力轻触纯银马刺，倾听百年前断后孤军残留在银器中的悲壮战吼。',
            skill: null,
            dc: null,
            requiredTag: '[圣武士]',
            nextStageId: 'v18_q03_s3_fifth_floor_vestry_blood_vow',
            setWorldFlags: ['v18_q03_spur_authenticated', 'v18_q03_paladin_spur_resonated'],
            factionDeltas: { sunken_bell_abbey: 16, border_wardens: 12 },
            xpReward: 170,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '马刺绽出澄净白光，浮现五层熔断青铜巨闸内侧暗龛的清晰方位——同行卡伦亦深深动容！'
          },
          {
            id: 'v18_q03_s2_c3_perception_track_hellsteed_hoofprints',
            label: '勘察圣剑石座四周深浅不一的铁蹄印，发现黑骑每次靠近石座三步皆会强行勒缰跪拜。',
            skill: '察觉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q03_s3_fifth_floor_vestry_blood_vow',
            setWorldFlags: ['v18_q03_spur_authenticated', 'v18_q03_steed_tracks_mapped'],
            factionDeltas: { border_wardens: 10, sunken_bell_abbey: 8 },
            xpReward: 155,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '蹄印顺裂谷古道直通迷宫第五层外侧沉没的白百合礼拜堂，真相已呼之欲出！',
            failOutcomeText: '老约克将纯银马刺托付于你，指明下探迷宫五层礼拜堂的裂谷栈道。'
          }
        ]
      },
      {
        id: 'v18_q03_s3_fifth_floor_vestry_blood_vow',
        title: '迷宫五层沉没礼拜堂的熔断青铜闸与《封门誓书》',
        settlementId: 'settlement_shattered_blade_barrow',
        worldPos: { x: 215.0, z: -152.0 },
        npcSpeaker: '前告解神父约瑟夫的圣光残响',
        propKind: 'altar',
        sceneText: '迷宫第五层深渊裂口前沿，半沉入岩壁的白百合礼拜堂彩窗残破，三丈高的青铜封门巨闸自内侧被圣焰高温死死焊断。更衣室暗龛内，羊皮血书《断头台前的封门誓书》揭露惊天毒计：魔王军恨凯乌斯死后无头遗躯仍横剑挡住上涌魔道，故意册封其空名“第七干部杜拉汉”，诱骗人类冒险者替魔军拔除这道百年铁闸！',
        choices: [
          {
            id: 'v18_q03_s3_c1_religion_memorize_relief_watch_formula',
            label: '庄重诵记誓书末尾的换防安魂真言“守夜已毕，晨曦归来”，掌握无损剥离体外怨瘴之法。',
            skill: '宗教',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q03_s4_sacred_sword_rain_confrontation',
            setWorldFlags: ['lore_saga06_dullahan_vestry_vow_read', 'v18_q03_relief_liturgy_mastered'],
            factionDeltas: { sunken_bell_abbey: 15, border_wardens: 10 },
            xpReward: 185,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: 'clue_white_lily_commander_insignia',
            spawnCombatArchetypes: [],
            outcomeText: '神圣安魂韵律铭刻心间——只需震碎裹挟黑甲的深渊怨瘴锁链，取出胸甲内衬的白百合银徽归还圣剑石座，百年忠魂便可得真正解脱！',
            failOutcomeText: '你完整抄录下《封门誓书》与换防口令，决心绝不让魔王军的借刀毒计得逞。'
          },
          {
            id: 'v18_q03_s3_c2_arcana_analyze_abyssal_miasma_parasite',
            label: '剖析青铜闸缝渗出的黑紫怨瘴结构，找出怨瘴锁链与白百合胸甲银徽的排斥节点。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q03_s4_sacred_sword_rain_confrontation',
            setWorldFlags: ['lore_saga06_dullahan_vestry_vow_read', 'v18_q03_miasma_node_weakened'],
            factionDeltas: { starfall_arcanists: 12, sunken_bell_abbey: 10 },
            xpReward: 185,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: 'clue_white_lily_commander_insignia',
            spawnCombatArchetypes: [],
            outcomeText: '你精准定位了肩胛与腰椎三处怨瘴寄生结，确保实战中可一击剥瘴而不伤老团长遗甲分毫！',
            failOutcomeText: '你配妥克制怨瘴的圣水银粉，携《封门誓书》重返地表圣剑石座。'
          },
          {
            id: 'v18_q03_s3_c3_athletics_reinforce_bronze_seal_gate',
            label: '在返程前搬运玄武岩条石与圣银楔钉加固五层青铜封门巨闸，替老团长永绝后顾之忧！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q03_s4_sacred_sword_rain_confrontation',
            setWorldFlags: ['lore_saga06_dullahan_vestry_vow_read', 'v18_q03_fifth_floor_gate_reinforced'],
            factionDeltas: { border_wardens: 15, copperanvil_dwarves: 10 },
            xpReward: 180,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'clue_white_lily_commander_insignia',
            spawnCombatArchetypes: [],
            outcomeText: '重闸再添三重冷铁横栓稳若泰山——即便凯乌斯团长今夜卸甲长眠，深渊魔潮亦休想越雷池半步！',
            failOutcomeText: '你拼尽全力钉死主闸楔栓，携誓书疾返断剑荒原迎候子夜雨巡。'
          }
        ]
      },
      {
        id: 'v18_q03_s4_sacred_sword_rain_confrontation',
        title: '圣剑石座的子夜冷雨：剥瘴救赎或斩核决断',
        settlementId: 'settlement_shattered_blade_barrow',
        worldPos: { x: 212.0, z: -146.0 },
        npcSpeaker: '无头统帅杜拉汉（白百合团长凯乌斯）',
        propKind: 'monolith',
        sceneText: '子夜暴雨倾盆，高大的无头黑甲骑士牵马停在白百合圣剑石座三步之外。黑紫深渊怨瘴察觉生人气息，强行扯动无头黑甲举起巨剑横劈而来——然而在剑锋距你咽喉半寸之际，你清晰看见那只戴着铁手甲的手腕正拼命向旁痉挛偏转，胸甲内侧更透出一星滚烫的银白百合微光！',
        choices: [
          {
            id: 'v18_q03_s4_c1_sleight_raise_spur_shatter_miasma_chains',
            label: '高举纯银白百合马刺唤起战马共鸣，以钝击精准震碎三处体外怨瘴锁链而不伤胸甲内圣徽！',
            skill: '巧手',
            dc: 15,
            requiredTag: null,
            nextStageId: 'v18_q03_s5_centennial_dawn_unarmoring_rite',
            setWorldFlags: [
              'v18_q03_miasma_purified_cleanly',
              'bounty_bounty_36_barrow_headless_general_dullahan_completed'
            ],
            factionDeltas: { sunken_bell_abbey: 18, border_wardens: 14 },
            xpReward: 220,
            goldReward: 90,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '战马悲鸣前跪，三道黑紫怨瘴锁链应声寸断！无头骑士缓缓收剑入鞘，主动解开护心镜搭扣，将那枚贴身守护百年犹带余温的银百合圣徽递入你掌心！',
            failOutcomeText: '急雨滑手震偏一击，你硬吃一记剑背拍击仍死死护住其胸甲，终将体外怨瘴尽数击散！'
          },
          {
            id: 'v18_q03_s4_c2_religion_chant_vestry_vow_in_storm',
            label: '顶着狂暴瘴风当面朗诵五层《封门誓书》三十死士之名，以浩然圣咏烧融寄生怨气！',
            skill: '宗教',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q03_s5_centennial_dawn_unarmoring_rite',
            setWorldFlags: [
              'v18_q03_miasma_purified_cleanly',
              'bounty_bounty_36_barrow_headless_general_dullahan_completed'
            ],
            factionDeltas: { sunken_bell_abbey: 20, border_wardens: 12 },
            xpReward: 215,
            goldReward: 85,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '每念出一个百年前袍泽的名字，黑甲上的怨瘴便退却一寸！待三十一名尽数念罢，无头统帅面向五层方向肃立抚胸，黑瘴烟消云散！',
            failOutcomeText: '雷声掩去半句圣咏，同行伙伴齐声接诵誓词，终助老团长挣脱深渊枷锁。'
          },
          {
            id: 'v18_q03_s4_c3_combat_forceful_subjugation_abyssal_core',
            label: '拔剑全力迎战深渊怨瘴化身的冥灯鬼骑卫队，以堂堂正正的骑士决斗击溃附体魔核！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v18_q03_s5_centennial_dawn_unarmoring_rite',
            setWorldFlags: [
              'v18_q03_fought_honor_duel',
              'bounty_bounty_36_barrow_headless_general_dullahan_completed'
            ],
            factionDeltas: { border_wardens: 16, wayfarer_guild: 12 },
            xpReward: 230,
            goldReward: 120,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'sunken_bell_executioner_knight',
              'sunken_bell_lantern_wraith',
              'sunken_bell_bone_pikeman'
            ],
            outcomeText: '金铁交鸣震彻雨夜，你将偷袭纠缠的冥灯怨灵尽数斩灭，无头统帅拄剑单膝跪地，静待破晓终裁！'
          }
        ]
      },
      {
        id: 'v18_q03_s5_centennial_dawn_unarmoring_rite',
        title: '破晓圣剑石座：“守夜已毕，晨曦归来”',
        settlementId: 'settlement_shattered_blade_barrow',
        worldPos: { x: 212.0, z: -146.0 },
        npcSpeaker: '沉钟大司铎奥勒留、老守墓人约克与卡伦',
        propKind: 'altar',
        sceneText: '雨霁云开，第一缕金色晓光刺破荒原云层洒在白百合圣剑石座之上。沉钟修道院百年晚钟转为清越晨钟，单膝跪于石座前的无头黑甲统帅静静仰起胸膛，等待你对这枚百年银百合圣徽与深渊魔核作出最终裁断。',
        choices: [
          {
            id: 'v18_q03_s5_c1_return_insignia_centennial_homecoming',
            label: '将银百合圣徽嵌回圣剑石座凹槽，朗诵“守夜已毕，晨曦归来”，为凯乌斯大团长举行百年卸甲安魂大礼！',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_03_completed',
              'saga_06_dullahan_seventh_general_oath_completed',
              'world_caius_paladin_honor_restored'
            ],
            factionDeltas: { sunken_bell_abbey: 24, border_wardens: 20, wayfarer_guild: 12 },
            companionMilestone: {
              companionId: 'kallen_oathbreaker',
              status: 'active',
              approvalDelta: 14
            },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_crowncrag_east: 18,
                kingdom_frostspine_north: 16,
                faction_sunken_bell_scourge: -24
              },
              corruptionDeltas: { faction_sunken_bell_scourge: -20 }
            },
            xpReward: 320,
            goldReward: 180,
            itemRewardId: 'trophy_dullahan_white_lily_silver_insignia',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '沉重黑甲在晨曦中化作漫天飞舞的洁白百合花瓣，金发骑士虚影含笑抚胸行礼归于天际！四国公会当即撤除污名讨伐令，改立《白百合三十一英烈封门正史碑》，圣剑石座永绽驱邪晨光！',
            failOutcomeText: '晨钟回荡荒原，老团长终得卸下百年重担安然长眠，断剑冢自此百鬼辟易！'
          },
          {
            id: 'v18_q03_s5_c2_forge_abyssal_ward_monolith_with_core',
            label: '将剥离出的深渊大魔核熔铸为圣剑石座镇魔副碑，令凯乌斯的封门剑意永久镇压裂谷通道！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_03_completed',
              'saga_06_dullahan_seventh_general_oath_completed',
              'barrow_abyssal_ward_monolith_forged'
            ],
            factionDeltas: { starfall_arcanists: 18, border_wardens: 22, sunken_bell_abbey: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_frostspine_north: 20,
                faction_cinder_abyss_cult: -22
              },
              corruptionDeltas: { faction_cinder_abyss_cult: -18 }
            },
            xpReward: 315,
            goldReward: 200,
            itemRewardId: 'trophy_dullahan_white_lily_silver_insignia',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '魔核逆转为纯净银白封界光柱直贯五层青铜巨闸，无头统帅欣然将佩剑插立碑前化作守护圣像，边塞防线固若金汤！',
            failOutcomeText: '镇魔副碑稳稳落成，老团长英魂化光入碑，永护北境山河。'
          },
          {
            id: 'v18_q03_s5_c3_kallen_inherit_nightwatch_banner',
            label: '请同行断誓者卡伦上前接过白百合遗誓披风，立誓由生者接替先烈继续守望黎明！',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_03_completed',
              'saga_06_dullahan_seventh_general_oath_completed',
              'kallen_inherited_white_lily_vigil'
            ],
            factionDeltas: { border_wardens: 22, sunken_bell_abbey: 20 },
            companionMilestone: {
              companionId: 'kallen_oathbreaker',
              status: 'active',
              approvalDelta: 18
            },
            xpReward: 310,
            goldReward: 170,
            itemRewardId: 'trophy_dullahan_white_lily_silver_insignia',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '无头统帅仿佛看穿岁月在卡伦肩头轻轻一拍，随即释然化风消散；卡伦心中灰旗断誓之痛豁然贯通，剑锋重燃澄澈圣辉！',
            failOutcomeText: '卡伦单膝跪接圣徽，两代守夜武士跨越百年的传承令全场肃然起敬。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_04_guild_orichalcum_promotion_chronicle',
    name: '《从灰铁到神代山铜：冒险者公会传奇晋升录》',
    nameEn: 'From Ash-Iron to Mythic Orichalcum: Adventurer Guild Promotion Chronicle',
    icon: 'icon_crown',
    regionId: 'anchor_high_town',
    factionId: 'wayfarer_guild',
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    recommendedLevel: 5,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_guild_charter_election',
      'quest_v18_06_mimic_syndicate_and_tax_vault',
      'quest_v18_08_cockatrice_gorge_mirror_shield'
    ],
    yieldsExhibitIds: ['clue_emerald_slime_purification_jar'],
    settlementRoute: [
      'anchor_high_town',
      'settlement_greyhaven_port',
      'settlement_copperanvil_hold',
      'anchor_mill_gorge'
    ],
    crossQuestHooks: [
      {
        requiredFlag: 'lore_saga09_slime_purification_report_read',
        targetStageId: 'v18_q04_s1_iron_rank_slime_aqueduct_trial',
        dcDelta: -2,
        grantsAdvantage: true,
        note: '你掌握一层半沉染坊四十组对照水缸实验报告，一眼分辨净水翠玉史莱姆与废酸黑泥怪。'
      },
      {
        requiredFlag: 'lore_saga10_unmovable_brick_blueprint_read',
        targetStageId: 'v18_q04_s3_adamantine_rank_mirror_and_brick',
        dcDelta: -2,
        grantsAdvantage: true,
        note: '你熟稔《不可移动石砖定律》，敲击第七列燕尾榫拱心石如臂使指。'
      }
    ],
    crossQuestEchoes: [],
    tags: ['adventurer_guild', 'rank_promotion', 'slime_ecology', 'dungeon_cleaner', 'orichalcum'],
    lore: '灰星冒险者公会重启尘封百年的“神代山铜级”最高纹章考核——不唯杀伐数量，更考校冒险者对异界迷宫生态、城市民生与古建筑法则的洞察：串联王都净水史莱姆平反工程、灰港宝箱怪税银协查、石化峡谷与清道夫拱心石密码，直至火山裂谷深渊炎龙生态调律！',
    startStageId: 'v18_q04_s1_iron_rank_slime_aqueduct_trial',
    stages: [
      {
        id: 'v18_q04_s1_iron_rank_slime_aqueduct_trial',
        title: '秘银晋升试：下水道翠玉史莱姆平反案',
        settlementId: 'anchor_high_town',
        worldPos: { x: 175.0, z: -88.0 },
        npcSpeaker: '水务见习官莱纳斯与公会考官',
        propKind: 'cauldron',
        sceneText: '鸦冠市政暗渠与迷宫一层半沉染坊交界口，保守派卫兵正欲倾倒烈火油灭杀所有史莱姆，而年轻水务官莱纳斯死死护住四十口对照陶缸——上城杀光史莱姆后井水三日发黑恶臭，真正咬穿铁栅的实为城西无照炼金铺偷排废酸养出的蚀铁黑泥怪！',
        choices: [
          {
            id: 'v18_q04_s1_c1_arcana_freeze_sludge_spare_emerald_slimes',
            label: '以精准寒霜凝结私排铅管口的蚀铁黑泥酸核并以石灰中和，保护温和翠玉史莱姆零伤亡！',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q04_s2_mithril_rank_mimic_customs_audit',
            setWorldFlags: [
              'v18_q04_started',
              'bounty_bounty_39_aqueduct_corrosive_sludge_amalgam_completed',
              'world_emerald_slime_protected'
            ],
            factionDeltas: { wayfarer_guild: 12, starfall_arcanists: 8 },
            xpReward: 140,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_emerald_slime_purification_jar',
            spawnCombatArchetypes: [],
            outcomeText: '毒泥尽除而薄荷果冻般的翠玉小史莱姆排着队吃净余污，泉水重归甘冽！市政厅当场颁布《净水史莱姆保护令》，考官破格授你秘银纹章！',
            failOutcomeText: '酸雾溅蚀靴底，你及时撒出烤麦麸引开翠玉史莱姆群，成功封堵排污暗管晋升秘银级！'
          },
          {
            id: 'v18_q04_s1_c2_persuade_public_water_tasting_debate',
            label: '与莱纳斯同登市政广场，请议员当众对比浑臭上城水与史莱姆过滤甜井水，以事实折服全城！',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q04_s2_mithril_rank_mimic_customs_audit',
            setWorldFlags: ['v18_q04_started', 'lore_saga09_slime_purification_report_read', 'world_emerald_slime_protected'],
            factionDeltas: { wayfarer_guild: 14, border_wardens: 6 },
            xpReward: 145,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'clue_emerald_slime_purification_jar',
            spawnCombatArchetypes: [],
            outcomeText: '满场市民亲眼见证翠玉史莱姆分解铅毒奇效，违规炼金商被罚没充公，暗渠每五十步增设麦麸饲育石槽！',
            failOutcomeText: '四十组化验白砂铁证如山，议会撤回剿杀悬赏，你的秘银考核高分通过。'
          },
          {
            id: 'v18_q04_s1_c3_investigation_trace_illegal_alchemy_flange',
            label: '潜入一层半沉染坊拆卸排污铅管法兰盘税印，直接揪出幕后偷排黑心商会。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q04_s2_mithril_rank_mimic_customs_audit',
            setWorldFlags: ['v18_q04_started', 'v18_q04_polluter_fined'],
            factionDeltas: { wayfarer_guild: 12, border_wardens: 8 },
            xpReward: 135,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: 'clue_emerald_slime_purification_jar',
            spawnCombatArchetypes: [],
            outcomeText: '排污罚金全额拨充净水暗渠修缮费，公会考官赞誉有加，引你赶赴灰港参加精金晋升试！',
            failOutcomeText: '虽被对方毁去半截账册，铅管印记仍坐实排污罪名，你顺利拿下秘银纹章。'
          }
        ]
      },
      {
        id: 'v18_q04_s2_mithril_rank_mimic_customs_audit',
        title: '精金晋升试：咸鱼干与税关拟态活箱协查',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -208.0, z: 48.0 },
        npcSpeaker: '灰星总会督察官与灰港巡检贾尔斯',
        propKind: 'chest',
        sceneText: '灰港海关验货码头并排摆着十二口火漆封条一模一样的樟木官银重箱。督察官微笑出题：其中混有灰帆走私团投放的“满月换壳寄居宝箱怪伪箱”，限你在不劈毁任何一口真官箱封条的前提下当场甄别擒获！',
        choices: [
          {
            id: 'v18_q04_s2_c1_perception_salted_herring_and_hinge_breath',
            label: '沿箱底撒一圈烘香沙丁鱼油并贴耳听诊箱缝鳃呼吸，精准点出三口咽口水的活体伪箱！',
            skill: '察觉',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q04_s3_adamantine_rank_mirror_and_brick',
            setWorldFlags: ['v18_q04_adamantine_promoted', 'lore_saga04_mimic_molting_guide_read'],
            factionDeltas: { wayfarer_guild: 14, border_wardens: 8 },
            xpReward: 170,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三口伪箱耐不住烤鱼香齐齐探出橘红步足，当场人赃俱获而九口真银箱火漆分毫无损！督察官钦佩授予精金纹章！',
            failOutcomeText: '一只贪吃幼箱提前扑咬鱼干暴露行藏，你顺藤摸瓜揪出其余两箱顺利晋升精金级。'
          },
          {
            id: 'v18_q04_s2_c2_sleight_tap_molting_resonance_code',
            label: '以刀柄轻叩箱盖“两长一短”模拟饲主投喂节拍，诱使伪箱主动掀起箱盖讨食。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q04_s3_adamantine_rank_mirror_and_brick',
            setWorldFlags: ['v18_q04_adamantine_promoted'],
            factionDeltas: { wayfarer_guild: 15 },
            xpReward: 165,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三只寄居宝箱怪乖巧张嘴吐出腹中走私铜牌，连码头老水手都拍手叫绝！',
            failOutcomeText: '叩击略重惊醒伪箱，你眼疾手快卡住黄铜铰链盲区将其无损制服。'
          },
          {
            id: 'v18_q04_s2_c3_investigation_measure_camphor_draft_weight',
            label: '核算樟木箱吃水配重与重心微移——活体软腹甲壳重心偏后三寸，一秤即明！',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q04_s3_adamantine_rank_mirror_and_brick',
            setWorldFlags: ['v18_q04_adamantine_promoted'],
            factionDeltas: { wayfarer_guild: 12, copperanvil_dwarves: 8 },
            xpReward: 165,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '严谨物理称重令伪箱无所遁形，精金徽章稳稳别上你的披风！',
            failOutcomeText: '复秤两次后成功锁定重心游移的三口活箱，晋升考核圆满过关。'
          }
        ]
      },
      {
        id: 'v18_q04_s3_adamantine_rank_mirror_and_brick',
        title: '星陨晋升试：第七列燕尾拱心石与活体回廊密码',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -195.0, z: -215.0 },
        npcSpeaker: '铜砧宗师石匠拉格娜与索林',
        propKind: 'monolith',
        sceneText: '迷宫第五层半沉石匠行会厅外，狂暴失控的清道夫巨石营造魔像正把花岗岩巨砖往升降通道口疯狂垒砌。鲁莽小队曾用三桶黑火药强炸，结果石墙一夜自愈且通道锁死更甚——这是晋升星陨级的营造学智慧大考！',
        choices: [
          {
            id: 'v18_q04_s3_c1_investigation_tap_seventh_dovetail_keystone',
            label: '恪守“承重石砖不可移动定律”，以三轻两重节拍叩击左肋第七列燕尾榫拱心石输入维护口令！',
            skill: '调查',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q04_s4_orichalcum_trial_abyssal_ignis_wyrm',
            setWorldFlags: [
              'v18_q04_starmetal_promoted',
              'bounty_bounty_40_fifth_floor_rogue_cleaner_ashlar_golem_completed',
              'saga_10_dungeon_cleaner_unmovable_brick_cipher_completed',
              'world_labyrinth_shortcuts_unlocked'
            ],
            factionDeltas: { copperanvil_dwarves: 16, wayfarer_guild: 14 },
            xpReward: 195,
            goldReward: 85,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '清脆榫卯声中红光转绿，巨石营造魔像单膝跪地行礼，主动将封门墙拆叠为雕花凯旋拱门，一至六层安全升降回廊全面贯通！',
            failOutcomeText: '索林上前补敲最后两记重锤校准水平槽，魔像温顺退居廊侧让开升降捷径！'
          },
          {
            id: 'v18_q04_s3_c2_athletics_reset_jammed_plumb_bob_core',
            label: '敏捷攀上魔像肩背，徒手扳正被地震震歪的青铜铅垂水平仪主轴！',
            skill: '运动',
            dc: 15,
            requiredTag: null,
            nextStageId: 'v18_q04_s4_orichalcum_trial_abyssal_ignis_wyrm',
            setWorldFlags: [
              'v18_q04_starmetal_promoted',
              'bounty_bounty_40_fifth_floor_rogue_cleaner_ashlar_golem_completed',
              'world_labyrinth_shortcuts_unlocked'
            ],
            factionDeltas: { copperanvil_dwarves: 18, border_wardens: 10 },
            xpReward: 200,
            goldReward: 90,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '铅垂归中咔哒落锁，清道夫硅虫点亮全层萤石壁灯，甚至把前人遗落的黄铜折尺擦净双手奉还！',
            failOutcomeText: '你在巨臂挥舞间险险扶正铅垂线，魔像停止乱砌重归正常巡检。'
          },
          {
            id: 'v18_q04_s3_c3_arcana_project_balthazar_master_blueprint',
            label: '展开五层行会厅《活体迷宫自愈砌体总图》投影覆盖魔像视觉晶石，刷新其三百年维护指令集。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q04_s4_orichalcum_trial_abyssal_ignis_wyrm',
            setWorldFlags: [
              'v18_q04_starmetal_promoted',
              'lore_v18_subterranean_houses_origin_read',
              'world_labyrinth_shortcuts_unlocked'
            ],
            factionDeltas: { starfall_arcanists: 15, copperanvil_dwarves: 14 },
            xpReward: 195,
            goldReward: 85,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '总图蓝光扫过，全层半沉民居托举缓冲拱同步加固，拉格娜宗师亲自为你授星陨级勋章！',
            failOutcomeText: '指令集覆盖八成即令魔像恢复理智，升降回廊轰然洞开。'
          }
        ]
      },
      {
        id: 'v18_q04_s4_orichalcum_trial_abyssal_ignis_wyrm',
        title: '神代山铜终试：深熔裂谷的炎龙生态调律战',
        settlementId: 'settlement_duergar_foundry',
        worldPos: { x: -235.0, z: -258.0 },
        npcSpeaker: '公会总长格雷姆与深熔火蜥蜴观测官',
        propKind: 'brazier',
        sceneText: '深熔火山裂谷底层，翼展十丈的古老深渊熔核炎龙因喉间卡入烬冠黑曜逆铭铁楔而痛苦翻滚，地脉岩浆随之暴涨威胁铜砧矿脉。神代山铜级的真正奥义摆在眼前：是盲目屠龙致地脉失衡，还是拔除黑曜毒楔平息龙怒？',
        choices: [
          {
            id: 'v18_q04_s4_c1_medicine_extract_obsidian_throat_spike',
            label: '趁炎龙吐息换气间隙突入颌下，以冷铁长钳拔除刺入逆鳞的黑曜邪楔并敷冰霜岩盐膏！',
            skill: '医术',
            dc: 15,
            requiredTag: null,
            nextStageId: 'v18_q04_s5_orichalcum_grandmaster_investiture',
            setWorldFlags: [
              'v18_q04_ignis_wyrm_harmonized',
              'bounty_bounty_48_copperanvil_magma_salamander_duke_completed'
            ],
            factionDeltas: { emerald_circle_druids: 18, copperanvil_dwarves: 16, wayfarer_guild: 16 },
            xpReward: 235,
            goldReward: 110,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三尺黑曜毒楔带血拔出，古炎龙长啸一声吐出淤积火毒，岩浆液面稳稳回落三丈！古龙感激地蜕下三片赤金胸鳞赠予恩人，重归深渊地脉酣眠！',
            failOutcomeText: '热浪灼焦披风下摆，全队合力拽出毒楔令炎龙恢复清明退入地火深渊！'
          },
          {
            id: 'v18_q04_s4_c2_sleight_culinary_lure_magma_salamander_fat',
            label: '投掷涂满极寒甘露麦曲的巨型熔岩火蜥蜴炭烤饵肉，诱炎龙吞服镇痛降温后无损剥楔！',
            skill: '巧手',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q04_s5_orichalcum_grandmaster_investiture',
            setWorldFlags: [
              'v18_q04_ignis_wyrm_harmonized',
              'bounty_bounty_48_copperanvil_magma_salamander_duke_completed'
            ],
            factionDeltas: { wayfarer_guild: 20, copperanvil_dwarves: 14 },
            xpReward: 230,
            goldReward: 105,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '异界魔物料理学再立奇功！炎龙吞下寒曲香饵后喉肌舒张，黑曜毒楔自行松脱坠地，连总长格雷姆都看得目瞪口呆！',
            failOutcomeText: '炎龙贪嚼香饵之际攻势顿缓，你们趁机斩断外露黑曜楔柄化解地火危机。'
          },
          {
            id: 'v18_q04_s4_c3_combat_slay_cinder_dragon_tamers_and_subdue',
            label: '正面击溃企图用锁魂铁链奴役炎龙的烬冠驭龙祭司团，以雷霆武力解放地脉主宰！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v18_q04_s5_orichalcum_grandmaster_investiture',
            setWorldFlags: [
              'v18_q04_cinder_tamers_slain',
              'bounty_bounty_48_copperanvil_magma_salamander_duke_completed'
            ],
            factionDeltas: { border_wardens: 18, copperanvil_dwarves: 16, cinder_crown_cabal: -20 },
            xpReward: 245,
            goldReward: 135,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'cinder_void_flame_archon',
              'cinder_obsidian_inquisitor',
              'cinder_ashblade_zealot'
            ],
            outcomeText: '锁魂铁链被你们一剑斩断，脱困古炎龙反喷烈焰将烬冠残党化为飞灰，向你们低首致意后潜入地核镇守矿脉！'
          }
        ]
      },
      {
        id: 'v18_q04_s5_orichalcum_grandmaster_investiture',
        title: '万邦总会馆：神代山铜纹章与《生态共生新宪》',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 3.5, z: -7.5 },
        npcSpeaker: '灰星总会总长格雷姆、看板娘艾莉西亚与十邦观礼使',
        propKind: 'podium',
        sceneText: '碎石水车峡谷驿扩建的万邦冒险者总会馆彩旗猎猎，百年未曾启封的“神代山铜级”淡金辉光纹章置于丝绒托盘之上。总长格雷姆请你在晋升大典上确立新一代传奇冒险团的立会信条。',
        choices: [
          {
            id: 'v18_q04_s5_c1_ratify_ecological_symbiosis_guild_code',
            label: '颁布《异界迷宫生态共生与无损考古宪章》：将净水史莱姆保育、温柔采草与拱心石通行定为全大陆铁律！',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_04_completed',
              'saga_09_slime_aqueduct_purification_project_completed',
              'guild_rank_orichalcum_achieved'
            ],
            factionDeltas: { wayfarer_guild: 26, emerald_circle_druids: 18, copperanvil_dwarves: 16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_free_caravan_harbor_league: 20,
                neutral_clockwork_relic_expedition: 20,
                neutral_druidic_grove_circle: 18
              },
              prosperityDeltas: {
                neutral_free_caravan_harbor_league: 12,
                neutral_clockwork_relic_expedition: 12
              }
            },
            xpReward: 325,
            goldReward: 220,
            itemRewardId: 'badge_mythic_orichalcum_adventurer',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '满堂喝彩声中神代山铜纹章佩上胸膛！从此剑湾冒险者告别竭泽而渔的野蛮屠戮，开启知万物习性、护地下家园的黄金时代！',
            failOutcomeText: '总长格雷姆力挺新宪落地，神代山铜纹章正式归属你们小队！'
          },
          {
            id: 'v18_q04_s5_c2_establish_transcontinental_rescue_fund',
            label: '将山铜级特权津贴注入“跨层迷宫遇险搜救与新人热汤保障基金”，与五层黄金乡和双峰驼帮联动！',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_04_completed',
              'guild_rank_orichalcum_achieved',
              'guild_rescue_soup_network_funded'
            ],
            factionDeltas: { wayfarer_guild: 24, border_wardens: 18, sunken_bell_abbey: 16 },
            xpReward: 320,
            goldReward: 190,
            itemRewardId: 'badge_mythic_orichalcum_adventurer',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '全大陆年轻冒险者奉你们为引路楷模，每处迷宫入口皆设防霉盐粮箱与一角兔求救哨，伤亡率骤降八成！',
            failOutcomeText: '搜救基金顺利设立，艾莉西亚代表万千新人向你们献上山铜桂冠！'
          },
          {
            id: 'v18_q04_s5_c3_unlock_royal_and_neutral_commission_authority',
            label: '以神代山铜首席小队身份接掌四国六盟最高跨境调停特许权，享有全商埠最优议价与通行礼遇！',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_04_completed',
              'guild_rank_orichalcum_achieved',
              'orichalcum_diplomatic_immunity_granted'
            ],
            factionDeltas: { wayfarer_guild: 24, border_wardens: 20, silver_dawn_inquisition: 14 },
            xpReward: 320,
            goldReward: 250,
            itemRewardId: 'badge_mythic_orichalcum_adventurer',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '十邦使节齐齐加盖通行金印——神代山铜纹章一出，四国关卡免检放行、万商景仰！',
            failOutcomeText: '山铜纹章威名远播，各大商埠与军塞皆向你的队伍敞开大门。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_05_living_armor_wedding_ring_homecoming',
    name: '《铁甲下的软体与婚戒：跨越四十年的归途》',
    nameEn: 'Mollusks & Wedding Ring Beneath Iron Plate: A Forty-Year Homecoming',
    icon: 'icon_shield',
    regionId: 'anchor_faction_keep',
    factionId: 'border_wardens',
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    recommendedLevel: 4,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_tollgate_mutiny',
      'chain_companion_kallen_ashbanner_oath',
      'quest_v18_01_sunken_golden_country_feast'
    ],
    yieldsExhibitIds: ['clue_roland_engraved_wedding_ring'],
    settlementRoute: [
      'anchor_faction_keep',
      'settlement_ironthorn_tollgate',
      'anchor_faction_keep'
    ],
    crossQuestHooks: [
      {
        requiredFlag: 'v18_q01_living_armor_spared',
        targetStageId: 'v18_q05_s4_east_corridor_mugwort_unbuckling',
        dcDelta: -3,
        grantsAdvantage: true,
        note: '你此前途经四层东廊时未伤独臂橡叶老兵甲分毫，它一见你的身影便温和垂下钝剑。'
      }
    ],
    crossQuestEchoes: [],
    tags: ['living_armor_ecology', 'veteran_homecoming', 'emotional_saga', 'border_wardens'],
    lore: '麦风村八旬老妇玛格丽特连续四十年在立冬日往白银军塞送厚羊毛袜，坚信随北关三号哨所塌入地底的丈夫罗兰仍在替村人守门。深入迷宫四层解开拟态软体群落复刻老兵护民剑路之谜，讨平噬甲母虫，以苦艾暖烟无损取回刻名银婚戒，护送忠魂荣归故里。',
    startStageId: 'v18_q05_s1_winter_wool_socks_at_keep_gate',
    stages: [
      {
        id: 'v18_q05_s1_winter_wool_socks_at_keep_gate',
        title: '白银军塞风雪门前的立冬羊毛袜',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 149.0, z: 141.0 },
        npcSpeaker: '麦风村八旬老妇玛格丽特',
        propKind: 'basket',
        sceneText: '初雪飘落的白银守望军塞侧门外，满头银丝的玛格丽特婆婆挎着竹篮，固执地要把一双织得密密实实的厚羊毛袜递给年轻哨兵捎往北关三号哨所。哨兵面露难色不敢接——三号哨所早在四十年前的大地陷中整栋坠入地下迷宫，无人生还。',
        choices: [
          {
            id: 'v18_q05_s1_c1_persuade_gently_accept_socks_commission',
            label: '双手郑重接过竹篮里的羊毛厚袜，仔细询问罗兰伍长当年铠甲上的特征记号。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q05_s2_ironthorn_forty_year_missing_roll',
            setWorldFlags: ['v18_q05_started', 'saga_03_margaret_socks_accepted'],
            factionDeltas: { border_wardens: 10 },
            xpReward: 115,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '玛格丽特婆婆笑弯了眉眼：“他右肩铜章缺了一角橡叶，护心镜里头拿红绳系着我俩成亲时的银戒指！前月掉进裂口的樵夫真瞧见他替人挡狼呢！”',
            failOutcomeText: '婆婆见你心肠热诚，把羊毛袜和两块热麦饼一并塞进你怀里，嘱你先去铁荆关查旧哨图。'
          },
          {
            id: 'v18_q05_s1_c2_insight_verify_woodcutter_rescue_detail',
            label: '向门卫核实“迷路樵夫在迷宫四层获独臂铁甲搭救”的传闻细节，捕捉反常真相。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q05_s2_ironthorn_forty_year_missing_roll',
            setWorldFlags: ['v18_q05_started', 'v18_q05_woodcutter_testimony_verified'],
            factionDeltas: { border_wardens: 10, wayfarer_guild: 5 },
            xpReward: 120,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '门卫低声证实樵夫绝未撒谎——四层东廊真有一具佩缺角橡叶章的独臂活动铠甲，从不攻击无辜平民！',
            failOutcomeText: '门卫指引你去铁荆关军档室翻阅四十年前三号哨所的塌陷测绘卷宗。'
          },
          {
            id: 'v18_q05_s1_c3_medicine_check_grandma_winter_pulse',
            label: '替顶风站了半晌的老婆婆披上防风披肩诊脉暖手，承诺必在冬至前带回罗兰的确切音讯。',
            skill: '医术',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q05_s2_ironthorn_forty_year_missing_roll',
            setWorldFlags: ['v18_q05_started', 'v18_q05_margaret_warmed'],
            factionDeltas: { sunken_bell_abbey: 8, border_wardens: 10 },
            xpReward: 120,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '守城将士见你如此敬老重义无不动容，哨长主动修书助你调阅铁荆关封存抚恤档。',
            failOutcomeText: '你护送婆婆搭上回麦风村的顺路粮车后，即刻策马奔赴铁荆关。'
          }
        ]
      },
      {
        id: 'v18_q05_s2_ironthorn_forty_year_missing_roll',
        title: '铁荆关尘封四十年的三号哨所陷落存根',
        settlementId: 'settlement_ironthorn_tollgate',
        worldPos: { x: 76.0, z: 72.0 },
        npcSpeaker: '铁荆关军需老录事伯特伦',
        propKind: 'ledger',
        sceneText: '铁荆关石砌军档库内烛火摇曳，老录事伯特伦翻出永叹历五百九十九年冬的黄纸旧卷：北关三号哨所共十二名戍卒于大地震当夜随整栋石楼垂直坠入古迷宫第四层。因深达八十丈且魔物盘踞，旧帅草草按“失踪未明”结卷，导致十二忠魂四十年未获追授战功。',
        choices: [
          {
            id: 'v18_q05_s2_c1_investigation_align_shaft_coordinates',
            label: '比对三号哨所板甲钢印清册与迷宫四层清道夫托举缓冲拱坐标，锁定半塌营房确切方位。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q05_s3_sunken_barracks_mollusk_ecology',
            setWorldFlags: ['lore_saga03_northgate_roster_read', 'v18_q05_barracks_pinpointed'],
            factionDeltas: { border_wardens: 12, wayfarer_guild: 6 },
            xpReward: 145,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '钢印“北三哨伍长罗兰·07”与垂直竖井投影分毫不差，伯特伦盖下核查朱印，拜托你寻回遗物为十二袍泽正名！',
            failOutcomeText: '你抄下板甲钢印编号与四层东廊入口方位，整备绳索深入地底。'
          },
          {
            id: 'v18_q05_s2_c2_persuade_unlock_frozen_merit_medals',
            label: '向伯特伦出示玛格丽特四十年拒领丧葬银的空白回执，打动军需司提前备妥十二枚紫荆战功章。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q05_s3_sunken_barracks_mollusk_ecology',
            setWorldFlags: ['lore_saga03_northgate_roster_read', 'v18_q05_medals_prepared'],
            factionDeltas: { border_wardens: 15 },
            xpReward: 150,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老录事拭泪开箱取出十二枚擦得锃亮的紫荆铜章：“只要带回三号哨死守裂口的铁证，老朽拼了乌纱也替弟兄们办最高军礼！”',
            failOutcomeText: '伯特伦郑重承诺一见遗物即刻上报白银军塞补办追授大典。'
          },
          {
            id: 'v18_q05_s2_c3_athletics_clear_collapsed_well_winch',
            label: '亲手搬开后院直通迷宫四层旧哨所的废井封门巨石，架设速降铁滑车打通直达救援线！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q05_s3_sunken_barracks_mollusk_ecology',
            setWorldFlags: ['lore_saga03_northgate_roster_read', 'v18_q05_direct_winch_opened'],
            factionDeltas: { border_wardens: 12, copperanvil_dwarves: 6 },
            xpReward: 145,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '千斤封石轰然移位，冷冽地底穿堂风送来四层金属甲叶规律巡逻的清响！',
            failOutcomeText: '借铁撬杠合力撬开容身缝隙，全队顺麻绳稳稳滑入迷宫第四层卫戍区。'
          }
        ]
      },
      {
        id: 'v18_q05_s3_sunken_barracks_mollusk_ecology',
        title: '四层塌陷营房的拟态软体考与铁匣绝笔信',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 144.0, z: 136.0 },
        npcSpeaker: '迷宫生态学者欧内斯特',
        propKind: 'chest',
        sceneText: '迷宫第四层半埋岩层的三号哨所石屋内，生态学者欧内斯特正屏息绘图。床头锈铁匣中静躺着罗兰右臂折断无法攀回地表时写给妻子的泛黄绝笔信；而门外那具缺角橡叶肩章的独臂空甲正一板一眼地挥剑逼退偷袭魔狼——驱动它的并非亡魂，而是沿旧甲磨损沟槽成串附着的淡紫拟态软体群落！',
        choices: [
          {
            id: 'v18_q05_s3_c1_arcana_study_muscle_groove_memory',
            label: '与欧内斯特共同研析“软体生物顺旧甲生前剑痕发力、继承主人护门剑意”的生态奇迹。',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q05_s4_east_corridor_mugwort_unbuckling',
            setWorldFlags: ['lore_saga03_living_armor_garrison_letter_read', 'v18_q05_mollusk_memory_understood'],
            factionDeltas: { starfall_arcanists: 10, emerald_circle_druids: 10 },
            xpReward: 170,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '真相令人既惊叹又鼻酸：罗兰临终前千百次挥剑护住通往地面村落的铁门，深刻甲痕竟教会了无知虫豸替他继续守望四十年！',
            failOutcomeText: '欧内斯特向你详解苦艾熏烟无损退虫之法，嘱你先铲除深处干扰子群的狂暴母虫。'
          },
          {
            id: 'v18_q05_s3_c2_medicine_blend_gentle_mugwort_resin',
            label: '调配不伤软体生灵亦不蚀旧铁甲的苦艾松脂安抚香束，准备温柔请回甲内婚戒。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q05_s4_east_corridor_mugwort_unbuckling',
            setWorldFlags: ['lore_saga03_living_armor_garrison_letter_read', 'v18_q05_mugwort_incense_ready'],
            factionDeltas: { emerald_circle_druids: 12, sunken_bell_abbey: 8 },
            xpReward: 165,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三束清香温润的苦艾松脂香卷制妥当，连绝笔家书亦用防潮油纸妥善封存！',
            failOutcomeText: '欧内斯特分你两束现成艾草香条，指向深处躁动不安的兵械库母虫巢。'
          },
          {
            id: 'v18_q05_s3_c3_investigation_collect_twelve_dogtags',
            label: '仔细搜寻半塌营房的每一张石床，收齐三号哨所其余十一位阵亡戍卒的铜制身份腰牌。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q05_s4_east_corridor_mugwort_unbuckling',
            setWorldFlags: ['lore_saga03_living_armor_garrison_letter_read', 'v18_q05_all_twelve_tags_recovered'],
            factionDeltas: { border_wardens: 16, sunken_bell_abbey: 8 },
            xpReward: 175,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '十块铜牌在门内排成最后一道防线，无一人后退半步！同行卡伦肃然脱手甲向先辈行礼。',
            failOutcomeText: '你起出主哨位旁集中掩埋的袍泽铭牌匣，一个名字都没有落下！'
          }
        ]
      },
      {
        id: 'v18_q05_s4_east_corridor_mugwort_unbuckling',
        title: '讨平噬甲母虫与护心镜内的红绳银婚戒',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 148.0, z: 139.0 },
        npcSpeaker: '独臂橡叶肩章活动铠甲',
        propKind: 'armor_stand',
        sceneText: '兵械库深处的狂暴噬甲统御母虫正发出高频次声波，企图强行接管东廊那具独臂老兵甲攻击活人！独臂空甲把钝剑狠狠插进石板缝隙死死抗拒母虫控制，缺角橡叶肩章在剧烈震颤中铮铮作响。',
        choices: [
          {
            id: 'v18_q05_s4_c1_combat_slay_colony_queen_then_incense',
            label: '突入兵械库深处斩灭狂暴噬甲统御母虫，再返东廊点燃苦艾暖烟温柔请出红绳银婚戒！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v18_q05_s5_wheatwind_village_lantern_farewell',
            setWorldFlags: [
              'bounty_bounty_41_fourth_floor_living_armor_colony_queen_completed',
              'saga_03_wedding_ring_recovered'
            ],
            factionDeltas: { border_wardens: 16, wayfarer_guild: 10 },
            xpReward: 210,
            goldReward: 100,
            itemRewardId: null,
            yieldsExhibitId: 'clue_roland_engraved_wedding_ring',
            spawnCombatArchetypes: [
              'sunken_bell_bone_pikeman',
              'sunken_bell_crossbow_sharpshooter'
            ],
            outcomeText: '母虫伏诛后次声波顿消！苦艾青烟绕过独臂空甲，软体子群温顺滑入石缝归隐，空甲保持单膝拄剑的凛然英姿稳立门畔；护心镜内衬当啷滚落那枚刻着“罗兰赠玛格丽特”的纯银婚戒，你亦将婆婆织的厚羊毛袜轻轻搭在铁靴旁！'
          },
          {
            id: 'v18_q05_s4_c2_arcana_lightning_stun_queen_preserve_shell',
            label: '以精准微电流麻痹深处统御母虫神经索，配合苦艾松脂烟实现全廊零损毁卸戒！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q05_s5_wheatwind_village_lantern_farewell',
            setWorldFlags: [
              'bounty_bounty_41_fourth_floor_living_armor_colony_queen_completed',
              'saga_03_wedding_ring_recovered'
            ],
            factionDeltas: { starfall_arcanists: 12, border_wardens: 14, emerald_circle_druids: 10 },
            xpReward: 205,
            goldReward: 95,
            itemRewardId: null,
            yieldsExhibitId: 'clue_roland_engraved_wedding_ring',
            spawnCombatArchetypes: [],
            outcomeText: '电弧截断母虫统御波，独臂老兵甲朝地面阶梯方向深深颔首，红绳银婚戒完好无损落入你掌心！',
            failOutcomeText: '电流激怒外围两具杂兵空甲，你们迅速将其拆解后以艾烟安然取回老兵银戒。'
          },
          {
            id: 'v18_q05_s4_c3_religion_ring_relief_bell_place_wool_socks',
            label: '摇响边防下哨铜铃并将玛格丽特的厚羊毛袜摆在铁靴前，以至诚军礼感召护门甲阵静默解甲。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q05_s5_wheatwind_village_lantern_farewell',
            setWorldFlags: [
              'bounty_bounty_41_fourth_floor_living_armor_colony_queen_completed',
              'saga_03_wedding_ring_recovered'
            ],
            factionDeltas: { sunken_bell_abbey: 14, border_wardens: 16 },
            xpReward: 200,
            goldReward: 90,
            itemRewardId: null,
            yieldsExhibitId: 'clue_roland_engraved_wedding_ring',
            spawnCombatArchetypes: [],
            outcomeText: '清脆下哨铃响起，穿堂风拂过空甲面罩恍若一声跨越四十年的释然长叹，红绳银婚戒静静悬于护心扣上。',
            failOutcomeText: '铃声辅以苦艾清烟驱散虫群，你恭敬取下银戒并替老兵擦亮缺角橡叶肩章。'
          }
        ]
      },
      {
        id: 'v18_q05_s5_wheatwind_village_lantern_farewell',
        title: '麦风村篱笆门前的银婚戒与长明引路灯',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 151.0, z: 143.0 },
        npcSpeaker: '玛格丽特婆婆与白银守望军塞大统领',
        propKind: 'lantern',
        sceneText: '冬日暖阳洒在麦风村金黄的麦秸垛上，白银军塞全列骑兵吹响迟到四十年的换防银号。八十岁的玛格丽特婆婆站在篱笆门前，颤抖着接过那封泛黄绝笔家书与红绳系着的纯银婚戒，无名指套上旧戒竟依然分毫不差。',
        choices: [
          {
            id: 'v18_q05_s5_c1_establish_roland_oakleaf_lantern_station',
            label: '顺应婆婆心愿将补发的四十年双倍抚恤金设为“四层罗兰橡叶门长明灯驿”，永护过往樵夫与冒险者！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_05_completed',
              'saga_03_living_armor_old_veteran_completed',
              'world_roland_gate_sanctuary_lit'
            ],
            factionDeltas: { border_wardens: 24, wayfarer_guild: 16, sunken_bell_abbey: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_frostspine_north: 18,
                kingdom_crowncrag_east: 16
              },
              prosperityDeltas: { kingdom_frostspine_north: 10 }
            },
            xpReward: 295,
            goldReward: 160,
            itemRewardId: 'trophy_living_armor_oakleaf_pauldron',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '玛格丽特婆婆含泪微笑：“守了四十年夜哨，我家罗兰总算下岗回家歇着啦！”四层东廊自此灯火长明，婆婆更连夜为你织了一双加厚暖冬羊毛护腕！',
            failOutcomeText: '军塞大统领当场拨专款设立罗兰长明灯驿，全村窗台彻夜点亮归乡风灯！'
          },
          {
            id: 'v18_q05_s5_c2_engrave_twelve_sentinels_honor_wall',
            label: '请军塞大统领将三号哨所十二名戍卒全员镌入白银军塞英烈主碑，追授最高紫荆勋章！',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_05_completed',
              'saga_03_living_armor_old_veteran_completed',
              'northgate_twelve_heroes_enshrined'
            ],
            factionDeltas: { border_wardens: 26, copperanvil_dwarves: 12 },
            companionMilestone: {
              companionId: 'kallen_oathbreaker',
              status: 'active',
              approvalDelta: 12
            },
            xpReward: 290,
            goldReward: 170,
            itemRewardId: 'trophy_living_armor_oakleaf_pauldron',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '十二枚紫荆勋章在冬阳下熠熠生辉，边军士气大振，凡白银军塞辖境巡逻队遇你皆行抚胸军礼！',
            failOutcomeText: '十二忠魂英名尽数刻上主碑，边塞军民传颂你的高义。'
          },
          {
            id: 'v18_q05_s5_c3_publish_ernest_symbiotic_armor_treatise',
            label: '资助学者欧内斯特刊印《东廊守门甲博物传》，消除世人对迷宫拟态生灵的盲目恐惧。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_05_completed',
              'saga_03_living_armor_old_veteran_completed',
              'ernest_living_armor_book_published'
            ],
            factionDeltas: { starfall_arcanists: 16, emerald_circle_druids: 16, border_wardens: 16 },
            xpReward: 285,
            goldReward: 155,
            itemRewardId: 'trophy_living_armor_oakleaf_pauldron',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '这部兼具科学严谨与人间至情的博物传记风靡四国，连玛格丽特婆婆也成了村学堂孩子们最敬爱的讲古奶奶！',
            failOutcomeText: '传记顺利付梓流传，东廊端立的空甲成为迷宫中最令人敬重的丰碑。'
          }
        ]
      }
    ]
  },
  /* ==========================================================================
   * V19 R6-07 新增 8 条：【市井烟火、锦衣百工与租屋美食篇】
   * ======================================================================== */
  {
    id: 'quest_v19_01_riverside_shack_new_signboard',
    name: '《临河破屋的新招牌》',
    nameEn: 'A New Signboard for the Leaky Riverside Tavern',
    icon: 'icon_chalice',
    regionId: 'settlement_greyhaven_port',
    factionId: 'wayfarer_guild',
    recommendedLevel: 2,
    tags: ['v19_lifestyle', 'leased_premises', 'carpentry_furnishing', 'neighbor_cook', 'tavern_plating'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'quest_v19_05_cellar_noble_rot_autumn_vintage',
      'quest_v19_03_old_fiddler_lost_spruce_bow'
    ],
    yieldsExhibitIds: [],
    settlementRoute: ['settlement_greyhaven_port', 'anchor_mill_gorge', 'settlement_greyhaven_port'],
    unlocksSystemFeature: 'leased_premises_tavern_opening',
    sagaThreadId: 'saga_01_golden_country_chef',
    lore: '河畔招租木牌下闲置着一间漏雨木廊旧铺。买瓦补檐、置办橡木餐桌，请出老厨娘玛莎婶婶掌勺，端上青花瓷热汤与铁箍扎啤重挂新招牌。',
    collapsibleChronicleZh: '灰港河湾栈道尽头的临河木廊小铺曾是船工歇脚的老汤馆，因前任掌柜远航未归而屋檐漏雨、门板积尘。只要亲赴门前招租木牌与房牙管事签妥租契，再去木石砖瓦建材行与巧匠木器家具行添置杉木青瓦与厚实橡木四方桌，请出街坊熟识的玛莎婶婶坐镇双灶铁锅，便能用热气腾腾的青花瓷浓汤与满沫铁箍橡木扎啤重新点亮河湾夜色。',
    questRewardSummary: {
      totalGoldGp: 260,
      rewardItemIds: [
        'auspicious_gilded_shop_door_lantern',
        'square_oak_tavern_dining_table',
        'cast_iron_double_wok_hearth',
        'vessel_blue_white_soup_bowl',
        'vessel_iron_hooped_oak_tankard',
        'upper_common_tavern_bartender_vest'
      ]
    },
    crossQuestHooks: [
      {
        sourceChainId: 'quest_v19_03_old_fiddler_lost_spruce_bow',
        requiredFlag: 'v19_q03_millwheel_waltz_played',
        targetStageId: 'v19_q01_s4_porcelain_soup_and_oak_draft_opening',
        dcDelta: -2,
        note: '酒馆炉边琴声传遍河湾，开张首夜便有大批水手与行商闻声捧场。'
      }
    ],
    startStageId: 'v19_q01_s1_rent_leaky_riverside_tavern',
    stages: [
      {
        id: 'v19_q01_s1_rent_leaky_riverside_tavern',
        title: '招租木牌下的漏雨旧铺',
        hudTrackerSummaryZh: '赴临河旧铺招租木牌前当面签租领钥',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -206.0, z: 48.0 },
        npcSpeaker: '坊市房牙老管事周伯',
        propKind: 'signpost',
        onSiteVenueId: 'riverside_hearth_tavern',
        sceneText: '临河木廊旧铺门前挂着风吹日晒的招租木牌，檐角滴着昨夜残雨。房牙周伯捧着黄铜算盘叹气，直言谁肯修好漏顶便按最低周租签契交钥匙。',
        collapsibleJournalZh: '周伯翻开牛皮房册：这间临河木廊小酒馆坐拥货运栈桥头排河景，只因梁瓦失修才迟迟无人接手。当面验明漏点议定免除首旬修缮期杂费后，沉甸甸的黄铜铺钥便落入你掌中。',
        choices: [
          {
            id: 'v19_q01_s1_c1_inspect_rafters_negotiate_lease',
            label: '仰查梁椽水渍核清修缮工料，当面签下以修抵押的实惠租契。',
            skill: '调查',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q01_s2_timber_tiles_and_oak_tables',
            setWorldFlags: ['v19_q01_started', 'riverside_hearth_tavern_leased'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 110,
            goldReward: 35,
            itemRewardId: 'auspicious_gilded_shop_door_lantern',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '周伯佩服你眼光老辣，爽快盖下红泥租印，还附赠一盏库房闲置的招财鎏金门灯，嘱你去建材行与家具行备料。',
            failOutcomeText: '你付清首期周租领受铜钥，周伯赠送一盏鎏金门灯祝你早日修妥开张。'
          },
          {
            id: 'v19_q01_s1_c2_persuade_revive_wharf_nightlife',
            label: '描绘夜航船工热汤歇脚的红火景致，说服周伯减免修顶补贴。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q01_s2_timber_tiles_and_oak_tables',
            setWorldFlags: ['v19_q01_started', 'riverside_hearth_tavern_leased'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 115,
            goldReward: 40,
            itemRewardId: 'auspicious_gilded_shop_door_lantern',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '周伯听得眉开眼笑，当场拨付四十枚修缮补贴金与鎏金门灯，指引你前往城东建材行与巧匠家具行。',
            failOutcomeText: '租契顺利签妥，你揣着铺面铜钥动身前往木石建材行采买青瓦。'
          },
          {
            id: 'v19_q01_s1_c3_athletics_clear_rotted_shingles',
            label: '挽袖爬上木梯先行拆净腐朽碎瓦，以实干诚意打动老房牙。',
            skill: '运动',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q01_s2_timber_tiles_and_oak_tables',
            setWorldFlags: ['v19_q01_started', 'riverside_hearth_tavern_leased', 'v19_q01_roof_precleared'],
            factionDeltas: { wayfarer_guild: 9 },
            xpReward: 110,
            goldReward: 35,
            itemRewardId: 'auspicious_gilded_shop_door_lantern',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '天光顺屋架洒入堂内，周伯竖起拇指递上铜钥与鎏金门灯，催你快去置办新瓦与橡木酒桌。',
            failOutcomeText: '旧瓦已清出大半，你签妥租契前往建材行补齐新瓦。'
          }
        ]
      },
      {
        id: 'v19_q01_s2_timber_tiles_and_oak_tables',
        title: '青瓦补檐与橡木新桌',
        hudTrackerSummaryZh: '去建材行买瓦木并赴家具行置办橡木桌',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -198.0, z: 52.0 },
        npcSpeaker: '巧匠木器行鲁师傅',
        propKind: 'workbench',
        onSiteVenueId: 'artisan_furniture_carpentry_hall',
        sceneText: '木石建材行的桐油青瓦刚装上板车，隔壁巧匠木器家具行内刨花飘香。鲁师傅拍着榫卯严实的橡木四方食客餐桌，问你要不要顺手搭一套长条木凳。',
        collapsibleJournalZh: '修铺讲究先遮风雨后安座次。木石砖瓦建材行的防潮杉木椽条与青瓦能彻底止住河风漏雨，而巧匠家具行以陈年白橡木榫接的四方餐桌耐得住醉汉拍案与滚烫砂锅。',
        choices: [
          {
            id: 'v19_q01_s2_c1_sleight_help_mortise_tenon_assembly',
            label: '亲手拿起木槌帮鲁师傅敲合燕尾榫，换取熟客折扣与精修桌面。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q01_s3_invite_old_cook_martha',
            setWorldFlags: ['v19_q01_roof_repaired', 'v19_q01_oak_tables_placed'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 125,
            goldReward: 45,
            itemRewardId: 'square_oak_tavern_dining_table',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '榫头严丝合缝，鲁师傅大赞你手艺地道，派徒弟连瓦带橡木餐桌一并送进临河新铺摆稳！',
            failOutcomeText: '鲁师傅笑着替你校正榫口，瓦片与橡木餐桌顺利入铺安放妥当。'
          },
          {
            id: 'v19_q01_s2_c2_dwarf_inspect_seasoned_oak_grain',
            label: '按矮人匠规挑出心材最密实的烘乾白橡板，免除日后受潮开裂。',
            skill: null,
            dc: null,
            requiredTag: '盾矮人',
            nextStageId: 'v19_q01_s3_invite_old_cook_martha',
            setWorldFlags: ['v19_q01_roof_repaired', 'v19_q01_oak_tables_placed'],
            factionDeltas: { wayfarer_guild: 10, copperanvil_dwarves: 6 },
            xpReward: 130,
            goldReward: 50,
            itemRewardId: 'square_oak_tavern_dining_table',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '鲁师傅见行家登门，搬出压库十年的老白橡厚桌并抹上蜂蜡防水，屋顶青瓦亦铺设一新！',
            failOutcomeText: '精选橡木桌与青瓦全部运抵铺内，大堂焕然一新。'
          },
          {
            id: 'v19_q01_s2_c3_persuade_bundle_timber_and_tables',
            label: '与建材行和家具行约定挂牌鸣谢匠铺手艺，谈妥整套优惠价。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q01_s3_invite_old_cook_martha',
            setWorldFlags: ['v19_q01_roof_repaired', 'v19_q01_oak_tables_placed'],
            factionDeltas: { wayfarer_guild: 9 },
            xpReward: 125,
            goldReward: 45,
            itemRewardId: 'square_oak_tavern_dining_table',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '伙计们半日便替你盖好新瓦、摆齐油亮橡木餐桌，还推荐你去请巷尾的玛莎婶婶出山。',
            failOutcomeText: '瓦木与橡木餐桌按时入场修妥，正是登门邀请老厨娘的好时机。'
          }
        ]
      },
      {
        id: 'v19_q01_s3_invite_old_cook_martha',
        title: '请出巷尾老厨娘玛莎',
        hudTrackerSummaryZh: '当面诚邀熟识老厨娘玛莎婶婶坐镇后厨',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 6.0, z: -4.0 },
        npcSpeaker: '熟识老厨娘玛莎婶婶',
        propKind: 'cauldron',
        onSiteVenueId: 'riverside_hearth_tavern',
        sceneText: '青石院里晒着干香菇与迷迭香，赋闲在家的玛莎婶婶正擦拭祖传长柄大铁勺。听闻你把临河破屋修葺一新，老人家眼底闪过一丝怀念。',
        collapsibleJournalZh: '玛莎婶婶曾在河湾掌勺二十载，船工们至今念叨她的奶白鱼汤与土豆浓汤。不谈冷冰冰的雇佣契书，只凭平日街坊走动的真诚相邀与一口双灶猛火铁锅，便能让她重披红围裙。',
        choices: [
          {
            id: 'v19_q01_s3_c1_persuade_sincere_neighborhood_invite',
            label: '奉上新砌双灶三脚猛火灶图纸，诚请婶婶按自家心意自由定菜谱。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q01_s4_porcelain_soup_and_oak_draft_opening',
            setWorldFlags: ['v19_q01_martha_cook_joined'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 140,
            goldReward: 55,
            itemRewardId: 'cast_iron_double_wok_hearth',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '玛莎婶婶系紧红围裙爽朗一笑：“冲你这份敬重手艺的心，后厨归我管了！”当即携香料罐与铸铁双灶随你入店备汤。',
            failOutcomeText: '玛莎婶婶念及街坊情分欣然应允，提着汤勺随你进驻后厨开火。'
          },
          {
            id: 'v19_q01_s3_c2_insight_recall_sailors_fond_soup_memory',
            label: '提起老水手们夜航归来仍念叨她的渔夫土豆浓汤，触动老人心弦。',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q01_s4_porcelain_soup_and_oak_draft_opening',
            setWorldFlags: ['v19_q01_martha_cook_joined'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 140,
            goldReward: 55,
            itemRewardId: 'cast_iron_double_wok_hearth',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '婶婶眼眶微热，立刻拎起汤锅进驻你铺里的双灶炉台，熬起头锅奶白骨汤。',
            failOutcomeText: '婶婶笑着点头答应坐镇后厨，嘱你赶紧摆好汤碗与扎啤杯迎客。'
          },
          {
            id: 'v19_q01_s3_c3_athletics_carry_heavy_spice_jars',
            label: '主动替婶婶扛起院角两坛陈年酸菜与粗陶香料瓮一路护送进店。',
            skill: '运动',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q01_s4_porcelain_soup_and_oak_draft_opening',
            setWorldFlags: ['v19_q01_martha_cook_joined'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 135,
            goldReward: 50,
            itemRewardId: 'cast_iron_double_wok_hearth',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '两坛秘制老酸菜稳稳落进新后厨，炉火轰然燃起，整条河街都飘起浓汤香！',
            failOutcomeText: '两人合力将香料瓮搬进后厨，玛莎婶婶已挽袖生火熬汤。'
          }
        ]
      },
      {
        id: 'v19_q01_s4_porcelain_soup_and_oak_draft_opening',
        title: '青花热汤与扎啤开张',
        hudTrackerSummaryZh: '摆上青花瓷热汤与铁箍橡木扎啤开门迎客',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -206.0, z: 48.0 },
        npcSpeaker: '主厨玛莎婶婶与首批夜航船工',
        propKind: 'table',
        onSiteVenueId: 'riverside_hearth_tavern',
        sceneText: '华灯初上，新漆木招牌高悬廊檐。橡木方桌上摆开青花瓷大汤碗盛着的滚烫浓汤与铁箍橡木杯满溢白沫的鲜酿生啤，满堂船工举杯欢呼！',
        collapsibleJournalZh: '青花瓷大汤碗锁住渔夫土豆浓汤的滚烫鲜香，铁箍橡木扎啤大酒杯撞出清脆闷响。随着第一笔铜银营业款落入铁皮账房钱箱，这间昔日漏雨破屋正式成了灰港最暖心的烟火地标。',
        choices: [
          {
            id: 'v19_q01_s4_c1_performance_toast_opening_night',
            label: '亲自换上酒保亚麻马甲端盘上菜，向满堂街坊船工敬献头桶鲜啤！',
            skill: '表演',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_01_completed', 'riverside_tavern_grand_opening'],
            factionDeltas: { wayfarer_guild: 18, border_wardens: 6 },
            xpReward: 210,
            goldReward: 125,
            itemRewardId: 'vessel_blue_white_soup_bowl',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '喝彩声震落檐角水珠！青花瓷浓汤与铁箍扎啤一售而空，首夜净赚丰厚真金，小酒馆自此红火兴旺！',
            failOutcomeText: '街坊们笑着接过满沫扎啤，小酒馆热热闹闹红火开张！'
          },
          {
            id: 'v19_q01_s4_c2_persuade_sign_dockworkers_supper_pact',
            label: '与码头装卸行会约定夜班热汤团餐，锁定每晚稳定客流与口碑。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_01_completed', 'riverside_tavern_grand_opening', 'wharf_supper_contract_signed'],
            factionDeltas: { wayfarer_guild: 20 },
            xpReward: 215,
            goldReward: 135,
            itemRewardId: 'vessel_iron_hooped_oak_tankard',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '船工头领爽快包下每晚三桌宵夜，铁箍橡木扎啤杯碰杯声彻夜不绝，账房钱箱叮当满溢！',
            failOutcomeText: '夜班船工纷纷认准你家热汤，新招牌名声传遍整座码头。'
          },
          {
            id: 'v19_q01_s4_c3_sleight_double_tray_plating_mastery',
            label: '左右双手稳托青花大汤碗与双杯扎啤穿行席间，滴汤不洒惊艳四座。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_01_completed', 'riverside_tavern_grand_opening'],
            factionDeltas: { wayfarer_guild: 18 },
            xpReward: 210,
            goldReward: 120,
            itemRewardId: 'upper_common_tavern_bartender_vest',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '行云流水的跑堂绝活引来满堂打赏，玛莎婶婶亦为你裁了一件合身利落的临河酒保白衬亚麻马甲！',
            failOutcomeText: '热汤鲜啤稳妥上桌，宾主尽欢，临河新招牌正式立稳脚跟。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_02_masquerade_thirty_six_hues',
    name: '《假面舞会的三十六色》',
    nameEn: 'Thirty-Six Hues of the Masquerade Ball',
    icon: 'icon_crown',
    regionId: 'anchor_high_town',
    factionId: 'wayfarer_guild',
    recommendedLevel: 3,
    tags: ['v19_lifestyle', 'fashion_dyeing', 'alchemy_distillery', 'florist_mining', 'masquerade'],
    prerequisiteFlags: [],
    linkedQuestIds: ['quest_v19_04_blast_furnace_azure_edge', 'quest_v19_14_octagonal_dome_heirloom_lute'],
    yieldsExhibitIds: [],
    settlementRoute: ['anchor_high_town', 'settlement_frostridge_crag', 'anchor_high_town'],
    unlocksSystemFeature: 'dual_channel_garment_dyeing',
    sagaThreadId: 'saga_06_chronomancer_pocketwatch_academy',
    lore: '假面夜宴将启，坊间却缺最纯正的绯红与皇家蓝。采鲜花铺玫瑰与高山青金石，于蒸馏台熬膏，赴锦绣成衣庄石染缸亲手双通道染制华服赴宴。',
    collapsibleChronicleZh: '王城假面夜宴崇尚自炼天然草木矿石色泽。大马士革玫瑰与茜草根在温火曲颈甑中可萃出艳若晚霞的绯红染膏，而高山岩脉凿出的青金石经研磨淘洗则化作深邃皇家蓝。亲赴锦绣绸缎成衣庄的青石染缸前，将主布浸为皇家蓝、滚边点染茜草绯红，方显三十六色百工之美。',
    questRewardSummary: {
      totalGoldGp: 285,
      rewardItemIds: [
        'flower_wild_rose_petal',
        'dye_madder_crimson',
        'dye_lapis_royal_blue',
        'upper_sunspire_velvet_tailcoat',
        'face_sunspire_opera_gilded_mask',
        'tailor_36_color_dye_kit'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q02_s1_florist_rose_and_alpine_lapis',
    stages: [
      {
        id: 'v19_q02_s1_florist_rose_and_alpine_lapis',
        title: '晨露玫瑰与高山青金',
        hudTrackerSummaryZh: '在鲜花铺采买玫瑰并赴高山采掘青金石矿',
        settlementId: 'anchor_high_town',
        worldPos: { x: 156.0, z: -90.0 },
        npcSpeaker: '芬芳鲜花铺花匠克莱尔',
        propKind: 'herb_rack',
        onSiteVenueId: 'blooming_florist_and_herb_garden_shop',
        sceneText: '芬芳鲜花与花艺染料铺内花香袭人，花匠克莱尔刚剪下带露的大马士革红玫瑰与茜草根，并指点城外高崖露头藏有伴生金星的青金石颜料矿脉。',
        collapsibleJournalZh: '天然染材讲究晨采花、午凿石：带露花瓣色素最浓，而霜脊岩缝里的青金石矿须顺石英夹层轻敲剥离，方能免去灰岩杂质混浊色相。',
        choices: [
          {
            id: 'v19_q02_s1_c1_nature_pick_dew_roses_and_pure_lapis',
            label: '甄选未开败的晨露玫瑰花冠，再持镐沿高山石英缝精准凿取青金原矿。',
            skill: '自然',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q02_s2_distill_crimson_and_royal_blue_dyes',
            setWorldFlags: ['v19_q02_started', 'v19_q02_raw_pigments_gathered'],
            factionDeltas: { wayfarer_guild: 8, emerald_circle_druids: 6 },
            xpReward: 120,
            goldReward: 35,
            itemRewardId: 'flower_wild_rose_petal',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '竹篮装满娇艳玫瑰与茜草根，背篓亦收妥三块湛蓝青金石富矿，克莱尔指引你前往炼金药铺蒸馏台。',
            failOutcomeText: '敲掉围岩后花材与青金石矿均已备齐，可赴炼药蒸馏台熬膏。'
          },
          {
            id: 'v19_q02_s1_c2_investigation_locate_rich_lapis_seam',
            label: '细察崖壁蓝色方解石走向锁定富矿芯，一镐采出高纯度青金石块。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q02_s2_distill_crimson_and_royal_blue_dyes',
            setWorldFlags: ['v19_q02_started', 'v19_q02_raw_pigments_gathered'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 125,
            goldReward: 40,
            itemRewardId: 'flower_wild_rose_petal',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '镐尖撬开岩壳露出满布金星的极品青金石，配齐鲜花铺的大马士革玫瑰花瓣，足以萃炼头等染膏！',
            failOutcomeText: '采足合格的青金石与玫瑰茜草，你动身赶往百草炼金药铺。'
          },
          {
            id: 'v19_q02_s1_c3_athletics_scale_crag_for_lapis',
            label: '系绳攀上陡峭岩台采回风化最少的深层青金石，顺路买齐鲜花。',
            skill: '运动',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q02_s2_distill_crimson_and_royal_blue_dyes',
            setWorldFlags: ['v19_q02_started', 'v19_q02_raw_pigments_gathered'],
            factionDeltas: { border_wardens: 6, wayfarer_guild: 6 },
            xpReward: 120,
            goldReward: 35,
            itemRewardId: 'flower_wild_rose_petal',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '高崖深脉的青金石蓝得像盛夏晴空，克莱尔又多送你一把茜草红根助色！',
            failOutcomeText: '平安滑下岩坡收妥矿石与玫瑰，前往炼药蒸馏台开火熬膏。'
          }
        ]
      },
      {
        id: 'v19_q02_s2_distill_crimson_and_royal_blue_dyes',
        title: '曲颈甑里的绯蓝双膏',
        hudTrackerSummaryZh: '于炼药蒸馏台熬制绯红与皇家蓝固色染膏',
        settlementId: 'anchor_high_town',
        worldPos: { x: 164.0, z: -96.0 },
        npcSpeaker: '炼金药师莫里斯',
        propKind: 'alchemy_bench',
        onSiteVenueId: 'city_apothecary_shop',
        sceneText: '城邦百草炼金药铺内紫铜曲颈蒸馏台微沸冒泡。药师莫里斯递来玛瑙研钵与明矾媒染剂，提醒花青怕猛火、青金需蜂蜡油浮选去杂。',
        collapsibleJournalZh: '制染如炼药：玫瑰茜草须入山泉文火慢萃并以明矾锁色，方得久洗不褪的茜草绯红；青金石粉则需揉入温软蜂蜡膏基反复淘洗出纯正群青，即王室秘传的皇家蓝染膏。',
        choices: [
          {
            id: 'v19_q02_s2_c1_arcana_precise_alembic_temperature',
            label: '严控曲颈甑微沸火候与蜂蜡浮选比例，一炉萃出无瑕双色染膏。',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q02_s3_boutique_stone_vat_dual_dyeing',
            setWorldFlags: ['v19_q02_crimson_blue_dyes_distilled'],
            factionDeltas: { starfall_arcanists: 10, wayfarer_guild: 8 },
            xpReward: 140,
            goldReward: 50,
            itemRewardId: 'dye_madder_crimson',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '两只白瓷染盅一盛炽烈茜草绯红、一盛澄澈青金皇家蓝，莫里斯赞叹连王廷御染房也难出其右！',
            failOutcomeText: '莫里斯及时帮手调小风门，双色固色染膏稳妥收盅，可赴锦绣成衣庄开染。'
          },
          {
            id: 'v19_q02_s2_c2_medicine_herbal_alum_mordant',
            label: '按草木药理调入山茶花露与天然明矾，令染膏兼具柔顺丝绒光泽。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q02_s3_boutique_stone_vat_dual_dyeing',
            setWorldFlags: ['v19_q02_crimson_blue_dyes_distilled', 'v19_q02_rose_fragrant_finish'],
            factionDeltas: { emerald_circle_druids: 8, wayfarer_guild: 8 },
            xpReward: 135,
            goldReward: 45,
            itemRewardId: 'dye_lapis_royal_blue',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '出锅染膏不仅色泽饱满，更隐带雨后大马士革玫瑰暗香！',
            failOutcomeText: '明矾固色恰到好处，绯红与皇家蓝两盅染膏顺顺当当装匣。'
          },
          {
            id: 'v19_q02_s2_c3_sleight_agate_mortar_ultramarine',
            label: '腕力均匀推转玛瑙研钵三百转，将青金石粉磨至细腻如烟不留砂砾。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q02_s3_boutique_stone_vat_dual_dyeing',
            setWorldFlags: ['v19_q02_crimson_blue_dyes_distilled'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 135,
            goldReward: 45,
            itemRewardId: 'dye_lapis_royal_blue',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '极细群青色粉入油即融，丝毫不伤天鹅绒纤维，你捧着两盅新膏直奔锦绣成衣庄。',
            failOutcomeText: '细筛滤净粗粒后，绯红与皇家蓝染膏顺利炼成。'
          }
        ]
      },
      {
        id: 'v19_q02_s3_boutique_stone_vat_dual_dyeing',
        title: '成衣庄石缸双通道浸染',
        hudTrackerSummaryZh: '赴锦绣成衣庄石染缸亲手双通道染制礼服',
        settlementId: 'anchor_high_town',
        worldPos: { x: 162.0, z: -88.0 },
        npcSpeaker: '锦绣成衣庄首席裁缝薇薇安',
        propKind: 'dye_vat',
        onSiteVenueId: 'silk_brocade_fashion_boutique',
        sceneText: '锦绣绸缎成衣庄后院陈列着温热青石染缸与晾晒木架。首席裁缝薇薇安捧出素白丝绒燕尾礼服坯，指导你分主布与滚边双通道浸染而不串色。',
        collapsibleJournalZh: '双通道染色须先以蜂蜡防染浆护住金扣与内衬滚边，将整幅丝绒主面浸入青金皇家蓝石缸吃透底色；洗净蜡封后再以细羊毫将茜草绯红点染翻领与燕尾镶边。',
        choices: [
          {
            id: 'v19_q02_s3_c1_sleight_wax_resist_dual_channel_dye',
            label: '施蜂蜡防染封边法先染皇家蓝主面、再描绯红翻领，严护金扣本色。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q02_s4_grand_masquerade_ball_debut',
            setWorldFlags: ['v19_q02_velvet_tailcoat_dual_dyed'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 155,
            goldReward: 60,
            itemRewardId: 'upper_sunspire_velvet_tailcoat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '礼服出缸晾干：深邃皇家蓝丝绒映衬炽烈绯红翻领与璀璨金滚边，薇薇安拍手称绝！',
            failOutcomeText: '薇薇安帮你补描领口边线，双色丝绒燕尾礼服华丽成型，准备盛装赴宴。'
          },
          {
            id: 'v19_q02_s3_c2_bard_color_contrast_aesthetics',
            label: '依戏剧舞台灯光冷暖对比定调袖口渐变，令烛光下更显华贵层次。',
            skill: null,
            dc: null,
            requiredTag: '吟游诗人',
            nextStageId: 'v19_q02_s4_grand_masquerade_ball_debut',
            setWorldFlags: ['v19_q02_velvet_tailcoat_dual_dyed', 'v19_q02_stage_contrast_masterpiece'],
            factionDeltas: { wayfarer_guild: 14 },
            xpReward: 165,
            goldReward: 65,
            itemRewardId: 'upper_sunspire_velvet_tailcoat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '冷蓝暗调与暖绯镶边在烛火间流光溢彩，连成衣庄挑剔的贵族熟客都驻足惊叹！',
            failOutcomeText: '双色燕尾礼服熨烫妥帖，只待步入晚宴大厅。'
          },
          {
            id: 'v19_q02_s3_c3_investigation_salt_fixative_rinse',
            label: '在出缸清漂水中加入精量岩盐与白醋固色，确保夜宴起舞绝不掉色。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q02_s4_grand_masquerade_ball_debut',
            setWorldFlags: ['v19_q02_velvet_tailcoat_dual_dyed'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'upper_sunspire_velvet_tailcoat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '丝绒绒毛根根挺立锁死双色华彩，皇家蓝绯边燕尾礼服已为你披挂上身！',
            failOutcomeText: '经过两遍清漂熨干，双色丝绒礼服光彩照人。'
          }
        ]
      },
      {
        id: 'v19_q02_s4_grand_masquerade_ball_debut',
        title: '三十六色假面夜宴',
        hudTrackerSummaryZh: '穿戴双通道染制礼服出席假面舞会晚宴',
        settlementId: 'anchor_high_town',
        worldPos: { x: 166.0, z: -92.0 },
        npcSpeaker: '夜宴司礼官塞巴斯蒂安',
        propKind: 'chandelier',
        onSiteVenueId: 'grand_three_story_banquet_restaurant',
        sceneText: '三层飞檐迎宾大酒楼顶层灯火辉煌，弦乐悠扬。你戴上金纹半面具、身披亲手染制的皇家蓝绯边燕尾礼服步入舞池，满堂目光尽聚于此。',
        collapsibleJournalZh: '在千篇一律的买办成衣间，唯有亲赴花圃矿山采料、亲手入石染缸双通道调色的华服自带山川草木的灵气。这一夜之后，三十六色百工自染风尚正式风靡王畿。',
        choices: [
          {
            id: 'v19_q02_s4_c1_performance_waltz_under_chandeliers',
            label: '在八烛吊灯下旋身起舞展示双色燕尾流光，坦承出自百工自染手艺！',
            skill: '表演',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_02_completed', 'masquerade_thirty_six_hues_champion'],
            factionDeltas: { wayfarer_guild: 18, starfall_arcanists: 8 },
            xpReward: 220,
            goldReward: 135,
            itemRewardId: 'face_sunspire_opera_gilded_mask',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '旋转的皇家蓝与绯红衣摆惊艳全场！司礼官当众奉上最佳华服金奖與歌剧夜宴金纹半面具！',
            failOutcomeText: '宾客纷纷称赞礼服配色独具匠心，司礼官赠你金纹半面具留念。'
          },
          {
            id: 'v19_q02_s4_c2_persuade_promote_florist_and_boutique',
            label: '借全城贵胄追捧之机，为克莱尔鲜花铺与锦绣成衣庄引荐定制订单。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_02_completed', 'boutique_dye_commission_boom'],
            factionDeltas: { wayfarer_guild: 22 },
            xpReward: 225,
            goldReward: 145,
            itemRewardId: 'tailor_36_color_dye_kit',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '贵客当夜排起长队预订自染华服，薇薇安重谢你一整套三十六色织物固色染匣与丰厚分红！',
            failOutcomeText: '成衣庄名声大噪，薇薇安赠你三十六色固色染匣聊表谢忱。'
          },
          {
            id: 'v19_q02_s4_c3_insight_toast_quiet_craftsmanship',
            label: '与微服观礼的老织工举杯共饮，获赠王廷金绶双燕尾礼服披风。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_02_completed', 'royal_weaver_blessing_earned'],
            factionDeltas: { wayfarer_guild: 18, border_wardens: 8 },
            xpReward: 220,
            goldReward: 130,
            itemRewardId: 'cloak_sunspire_heraldic_swallowtail',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老织工欣慰有人懂行惜物，解下珍藏的晨辉王廷金绶双燕尾礼服披风赠你披挂！',
            failOutcomeText: '老织工笑赠王廷金绶双燕尾披风，祝你衣锦行遍四方。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_03_old_fiddler_lost_spruce_bow',
    name: '《老琴师遗落的云杉弓》',
    nameEn: 'The Old Fiddler and His Lost Spruce Bow',
    icon: 'icon_scroll',
    regionId: 'anchor_mill_gorge',
    factionId: 'wayfarer_guild',
    recommendedLevel: 2,
    tags: ['v19_lifestyle', 'bardic_music', 'luthier_craft', 'sheep_shearing', 'tavern_performance'],
    prerequisiteFlags: [],
    linkedQuestIds: ['quest_v19_01_riverside_shack_new_signboard', 'quest_v19_14_octagonal_dome_heirloom_lute'],
    yieldsExhibitIds: [],
    settlementRoute: ['anchor_high_town', 'settlement_goldensheaf_windmill', 'anchor_mill_gorge'],
    unlocksSystemFeature: 'bardic_fiddle_repertoire',
    sagaThreadId: 'saga_02_wandering_bard_unfinished_sheet',
    lore: '老琴师遗失了相伴半生的琴弓。赴天籁乐器坊寻回弓杆，去牧羊场剪羊毛换白马尾弓毛，修妥云杉小提琴并在酒馆炉火旁奏响《碎石水车圆舞曲》。',
    collapsibleChronicleZh: '碎石水车驿的老琴师汉斯手指渐僵，更在秋雨赶路时遗落了苏格兰红松琴弓。天籁珍奇乐器坊拾得断毛弓杆却缺头等白马尾弓毛，恰逢风车麦浪农庄春剪繁忙——帮老牧人温和剪下春羔绒毛，换得一束雪白尾毛与琥珀松香，修好酒馆云杉小提琴在壁炉旁拉响三拍子圆舞曲，便是最暖人心的传承。',
    questRewardSummary: {
      totalGoldGp: 245,
      rewardItemIds: [
        'tactical_waterproof_beeswax_bowstring',
        'soft_lambswool_tuft',
        'tavern_spruce_fiddle',
        'song_01_millwheel_waltz',
        'cloak_troupe_bard_lute_shawl',
        'hat_troupe_plumage_cavalier'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q03_s1_luthier_conservatory_inquiry',
    stages: [
      {
        id: 'v19_q03_s1_luthier_conservatory_inquiry',
        title: '天籁琴坊的断毛旧弓',
        hudTrackerSummaryZh: '赴天籁珍奇乐器坊打听遗落云杉琴弓线索',
        settlementId: 'anchor_high_town',
        worldPos: { x: 158.0, z: -96.0 },
        npcSpeaker: '天籁乐器坊制琴师奥托',
        propKind: 'lute_stand',
        onSiteVenueId: 'master_luthier_instrument_conservatory',
        sceneText: '天籁珍奇乐器坊墙上悬满名琴。制琴师奥托从绒布匣取出樵夫捡来的虎纹老弓杆：弓木完好，唯独弓毛尽断，急需风车农庄的上等白马尾毛重绷。',
        collapsibleJournalZh: '小提琴弓全赖马尾毛表面细微鳞片挂住松香摩擦发声。奥托认出弓根刻着老汉斯的缩写，只要你能从风车麦浪农庄换回一束未染油脂的洁白尾毛，他便免费替老友重镶银扣。',
        choices: [
          {
            id: 'v19_q03_s1_c1_investigation_check_bow_camber',
            label: '迎光检视弓杆弧度与银丝缠柄，确认木芯弹性未损只需重换弓毛。',
            skill: '调查',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q03_s2_pasture_sheep_shearing_for_bowhair',
            setWorldFlags: ['v19_q03_started', 'v19_q03_bow_stick_found'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 105,
            goldReward: 30,
            itemRewardId: 'tactical_waterproof_beeswax_bowstring',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '奥托赞你眼力内行，赠你一盒防水护弦蜂蜡膏，指引你赴风车麦浪农庄找牧羊人换取白马尾毛。',
            failOutcomeText: '奥托收妥弓杆待修，嘱你前往风车麦浪农庄牧场换回洁白弓毛。'
          },
          {
            id: 'v19_q03_s1_c2_bard_hum_hans_waltz_phrase',
            label: '轻哼老汉斯独创的水车跳弓乐句，证明你正是受老琴师所托寻弓。',
            skill: null,
            dc: null,
            requiredTag: '吟游诗人',
            nextStageId: 'v19_q03_s2_pasture_sheep_shearing_for_bowhair',
            setWorldFlags: ['v19_q03_started', 'v19_q03_bow_stick_found'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 115,
            goldReward: 35,
            itemRewardId: 'tactical_waterproof_beeswax_bowstring',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '奥托听罢欣喜抚掌，当即把待修的酒馆云杉小提琴一并调好音柱，只等你从农庄带回弓毛！',
            failOutcomeText: '奥托认出你是同道中人，托你速去风车麦浪农庄换取白马尾弓毛。'
          },
          {
            id: 'v19_q03_s1_c3_persuade_waive_repair_fee',
            label: '转述老汉斯愿将毕生指法谱留赠琴坊学徒，换取奥托全力精修旧琴。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q03_s2_pasture_sheep_shearing_for_bowhair',
            setWorldFlags: ['v19_q03_started', 'v19_q03_bow_stick_found'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 110,
            goldReward: 35,
            itemRewardId: 'tactical_waterproof_beeswax_bowstring',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '奥托深受感动分文不取，还塞给你一盒护弦蜂蜡，催你快去农庄牧场帮把手换弓毛。',
            failOutcomeText: '奥托答应免费修弓，你即刻启程赶往风车麦浪农庄。'
          }
        ]
      },
      {
        id: 'v19_q03_s2_pasture_sheep_shearing_for_bowhair',
        title: '牧羊围栏的春剪互助',
        hudTrackerSummaryZh: '帮农庄牧羊场给绵羊剪毛换取白马尾弓毛',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 92.0, z: -24.0 },
        npcSpeaker: '老牧羊人巴纳比',
        propKind: 'fence',
        onSiteVenueId: 'homestead_sheep_pasture',
        sceneText: '风车麦浪农庄木栅围栏里，十几只蓬松绵羊正待春剪。老牧人巴纳比笑道：只要你帮着温和剪完这栏羊毛，他珍藏的雪白公马尾毛双手奉送！',
        collapsibleJournalZh: '剪羊毛急不得更伤不得羊皮：先挠耳后令绵羊安稳卧倒，再贴毛根平推铁剪，卸下整张洁白春毛后绵羊便会轻快蹦跳吃草。',
        choices: [
          {
            id: 'v19_q03_s2_c1_animal_handling_gentle_sheep_shearing',
            label: '轻抚羊颈安抚受惊母羊，稳推铁剪利落剪下整卷蓬松春羊毛而不伤分毫。',
            skill: '驯兽',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q03_s3_restring_spruce_fiddle_at_bench',
            setWorldFlags: ['v19_q03_sheep_shorn_cleanly', 'v19_q03_horsehair_acquired'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 125,
            goldReward: 40,
            itemRewardId: 'soft_lambswool_tuft',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '剪完毛的小绵羊欢快蹭着你手心！巴纳比大喜，奉上梳洗雪白的上等马尾弓毛与细软春羔绒毛！',
            failOutcomeText: '巴纳比手把手教你剪完三只绵羊，笑呵呵递上雪白马尾弓毛与春羔绒。'
          },
          {
            id: 'v19_q03_s2_c2_sleight_swift_clean_fleece_roll',
            label: '手腕灵巧贴皮走剪，一口气卷出三张连片完整的雪白羊毛毡坯。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q03_s3_restring_spruce_fiddle_at_bench',
            setWorldFlags: ['v19_q03_sheep_shorn_cleanly', 'v19_q03_horsehair_acquired'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 130,
            goldReward: 45,
            itemRewardId: 'soft_lambswool_tuft',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '整片羊毛洁白无碎茬，巴纳比除白马尾弓毛外再添一块金黄松香相赠！',
            failOutcomeText: '春羊毛悉数收进竹篓，你带着换来的白马尾弓毛赶回天籁乐器坊。'
          },
          {
            id: 'v19_q03_s2_c3_nature_herbal_salve_for_lambs',
            label: '剪毛后顺手用草药露替小羊涂抹防蚊草汁，赢得全牧场喜爱。',
            skill: '自然',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q03_s3_restring_spruce_fiddle_at_bench',
            setWorldFlags: ['v19_q03_sheep_shorn_cleanly', 'v19_q03_horsehair_acquired'],
            factionDeltas: { emerald_circle_druids: 12 },
            xpReward: 125,
            goldReward: 40,
            itemRewardId: 'soft_lambswool_tuft',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '羊群清爽舒坦地在草坡撒欢，巴纳比郑重取出头等白马尾毛交予你带回修弓。',
            failOutcomeText: '牧场忙活圆满收工，白马尾弓毛与春羔绒毛已稳妥入囊。'
          }
        ]
      },
      {
        id: 'v19_q03_s3_restring_spruce_fiddle_at_bench',
        title: '琥珀松香与新绷琴弓',
        hudTrackerSummaryZh: '回琴坊工作台绷紧弓毛修妥云杉小提琴',
        settlementId: 'anchor_high_town',
        worldPos: { x: 158.0, z: -96.0 },
        npcSpeaker: '制琴师奥托',
        propKind: 'lute_stand',
        onSiteVenueId: 'master_luthier_instrument_conservatory',
        sceneText: '回到天籁乐器坊刨花台前，奥托将二百根白马尾毛梳齐嵌入弓尖槽，旋紧螺母并递过琥珀松香块请你亲自擦弓试音。',
        collapsibleJournalZh: '新绷马尾毛光滑无声，唯有沿弓毛来回轻擦金黄琥珀松香，令细粉均匀挂满每一丝毛鳞，轻搭四弦方能迸出清亮饱满的跳弓泛音。',
        choices: [
          {
            id: 'v19_q03_s3_c1_sleight_even_rosin_and_fifth_tuning',
            label: '均匀擦透琥珀松香，凭耳音将云杉小提琴四弦精准校至纯五度共鸣。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q03_s4_hearthside_millwheel_waltz_performance',
            setWorldFlags: ['v19_q03_spruce_fiddle_restored'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 145,
            goldReward: 50,
            itemRewardId: 'tavern_spruce_fiddle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '一弓拉下清亮如溪水溅石！奥托将修葺一新的酒馆云杉小提琴交你背好，嘱你回碎石驿炉边献曲！',
            failOutcomeText: '奥托替你微调弦轴，修妥的酒馆云杉小提琴音色温润洪亮。'
          },
          {
            id: 'v19_q03_s3_c2_performance_test_bouncing_spiccato',
            label: '在琴坊穹顶下试拉一段轻盈跳弓琶音，测验老红松弓杆回弹力道。',
            skill: '表演',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q03_s4_hearthside_millwheel_waltz_performance',
            setWorldFlags: ['v19_q03_spruce_fiddle_restored'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'tavern_spruce_fiddle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '跳弓粒粒清脆如珠落玉盘，你背起这把酒馆云杉小提琴直奔碎石水车驿！',
            failOutcomeText: '弓杆回弹极佳，你收妥酒馆云杉小提琴赶返碎石水车驿。'
          },
          {
            id: 'v19_q03_s3_c3_investigation_polish_amber_shellac',
            label: '顺手以虫胶软布拭净云杉面板陈年松香垢，恢复虎纹枫木背板光泽。',
            skill: '调查',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q03_s4_hearthside_millwheel_waltz_performance',
            setWorldFlags: ['v19_q03_spruce_fiddle_restored'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 140,
            goldReward: 50,
            itemRewardId: 'tavern_spruce_fiddle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '琥珀漆面重焕宝光，胸腔共鸣愈发通透，正是回酒馆壁炉旁献曲的时刻！',
            failOutcomeText: '琴身擦拭干净，你携修好的云杉小提琴返回碎石水车驿酒馆。'
          }
        ]
      },
      {
        id: 'v19_q03_s4_hearthside_millwheel_waltz_performance',
        title: '炉火旁的水车圆舞曲',
        hudTrackerSummaryZh: '在酒馆炉火旁拉琴完奏碎石水车圆舞曲',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 2.0, z: -3.0 },
        npcSpeaker: '老琴师汉斯与围炉乡亲',
        propKind: 'fireplace',
        onSiteVenueId: 'riverside_hearth_tavern',
        sceneText: '碎石驿酒馆松柴壁炉噼啪作响，白发老汉斯捧着热麦茶坐在炉边。当你架起云杉小提琴拉响三四拍前奏，整座酒馆的木靴都跟着打起拍子！',
        collapsibleJournalZh: '“溪水推转老木轮，麦香漫过石桥春。”当最后一个泛音在暖炉火光里收住，老汉斯含笑将这把酒馆云杉小提琴与手抄《碎石水车圆舞曲》郑重传予你。',
        choices: [
          {
            id: 'v19_q03_s4_c1_performance_play_full_millwheel_waltz',
            label: '迎着暖炉火光倾情完奏《碎石水车圆舞曲》，引领满堂乡亲踏拍共舞！',
            skill: '表演',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_03_completed', 'v19_q03_millwheel_waltz_played'],
            factionDeltas: { wayfarer_guild: 18 },
            xpReward: 205,
            goldReward: 115,
            itemRewardId: 'song_01_millwheel_waltz',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '琴弓飞舞间掌声雷动！老汉斯欣慰把云杉琴与《碎石水车圆舞曲》真传谱正式赠你！',
            failOutcomeText: '质朴欢快的旋律温暖了整座酒馆，老汉斯笑着将曲谱与云杉琴交予你传承。'
          },
          {
            id: 'v19_q03_s4_c2_bard_improvise_double_stop_coda',
            label: '在尾奏加入模拟水车泼水声的双弦和声华彩，令老琴师热泪盈眶！',
            skill: null,
            dc: null,
            requiredTag: '吟游诗人',
            nextStageId: null,
            setWorldFlags: ['quest_v19_03_completed', 'v19_q03_millwheel_waltz_played', 'hans_master_bow_inherited'],
            factionDeltas: { wayfarer_guild: 22 },
            xpReward: 215,
            goldReward: 125,
            itemRewardId: 'cloak_troupe_bard_lute_shawl',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老汉斯激动拍肩：“比我年轻时拉得还俊！”不仅传授全谱，更解下珍藏的游吟诗人丝绒披肩赠你！',
            failOutcomeText: '双弦泛音余韵悠长，老汉斯解下游吟诗人丝绒披肩与曲谱一并相赠。'
          },
          {
            id: 'v19_q03_s4_c3_persuade_host_weekly_hearth_folk_night',
            label: '邀老汉斯每逢周末来炉边指点后辈琴童，让水车欢歌世代回响。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_03_completed', 'v19_q03_millwheel_waltz_played'],
            factionDeltas: { wayfarer_guild: 20 },
            xpReward: 205,
            goldReward: 110,
            itemRewardId: 'hat_troupe_plumage_cavalier',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老琴师重拾笑容，酒馆掌柜与听众为你奉上赏金与一顶潇洒的夜莺剧团孔雀翎大宽檐帽！',
            failOutcomeText: '炉边琴会自此成为碎石驿传统，你获赠曲谱与孔雀翎宽檐帽。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_04_blast_furnace_azure_edge',
    name: '《高炉千度铸青锋》',
    nameEn: 'Forging the Azure Edge at Thirteen-Eighty Degrees',
    icon: 'icon_anvil',
    regionId: 'settlement_copperanvil_hold',
    factionId: 'wayfarer_guild',
    recommendedLevel: 3,
    tags: ['v19_lifestyle', 'mining_geology', 'blast_furnace_1380c', 'metallurgy_casting', 'bladesmithing'],
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_ancestral_anvil_relight', 'quest_v19_13_deepwell_dwarves_geothermal_mithril'],
    yieldsExhibitIds: [],
    settlementRoute: ['settlement_frostridge_crag', 'settlement_copperanvil_hold', 'anchor_high_town'],
    unlocksSystemFeature: 'blast_furnace_steelmaking',
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    lore: '持镐赴岩壁亲凿赤铁矿与石灰石助熔剂，在铁匠鼓风高炉控温 1380°C 炼钢浇铸剑坯，终在铁砧折叠淬火开出吹毛断发青锋。',
    collapsibleChronicleZh: '真正的百炼剑须经历山岩、烈火与寒泉三重洗礼：先持矿镐在赤褐岩层凿下赤铁矿并配齐造渣脱硫的石灰石岩脉；再站到城镇铁匠鼓风高炉前亲拉双风箱，令炉膛稳定跃上 1380°C 白炽钢铁温区；浇铸出致密百炼精钢剑坯后，于铁砧千锤百折、寒泉淬火、油石推磨，方成青锋宝剑。',
    questRewardSummary: {
      totalGoldGp: 295,
      rewardItemIds: [
        'ingot_cast_pig_iron',
        'ingot_folded_fine_steel',
        'blank_fine_steel_sword',
        'ingot_damascus_pattern_steel',
        'upper_dwarf_master_smith_apron',
        'tactical_antirust_honing_oil'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q04_s1_quarry_hematite_and_limestone_flux',
    stages: [
      {
        id: 'v19_q04_s1_quarry_hematite_and_limestone_flux',
        title: '岩壁赤铁与白灰助熔',
        hudTrackerSummaryZh: '持镐赴岩壁采掘赤铁矿与石灰石助熔剂',
        settlementId: 'settlement_frostridge_crag',
        worldPos: { x: -152.0, z: -160.0 },
        npcSpeaker: '老勘矿师格林姆',
        propKind: 'ore_vein',
        onSiteVenueId: 'vein_hematite_iron',
        sceneText: '霜脊山麓裸露着暗红褐铁赤铁矿脉与灰白石灰石岩脉。老勘矿师格林姆递过精铁矿镐，叮嘱单炼铁矿易脆，必配石灰石方能浮去硅硫炉渣。',
        collapsibleJournalZh: '外行采矿只贪红铁，内行必搭白灰。赤铁矿脉质地坚密，顺层理斜向落镐可省半数力气；配齐石灰石助熔剂与无烟精煤，高炉开炼时方能渣铁分明。',
        choices: [
          {
            id: 'v19_q04_s1_c1_athletics_heavy_pickaxe_cleave',
            label: '双手抡圆铁镐顺赤铁裂隙重击撬块，采满赤铁与石灰石背篓！',
            skill: '运动',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q04_s2_bellows_1380c_blast_smelting',
            setWorldFlags: ['v19_q04_started', 'v19_q04_hematite_and_flux_mined'],
            factionDeltas: { copperanvil_dwarves: 10, wayfarer_guild: 6 },
            xpReward: 125,
            goldReward: 40,
            itemRewardId: 'ingot_cast_pig_iron',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '火星四溅间大块赤铁富矿与石灰石崩落，格林姆赠你一块高炉灰口生铁样锭引路！',
            failOutcomeText: '矿篓已满，你背起赤铁原矿与石灰石赶赴铁匠鼓风高炉。'
          },
          {
            id: 'v19_q04_s1_c2_investigation_select_low_sulfur_vein',
            label: '敲击听音避开黄铁硫线，专挑品位最高的镜面赤铁矿芯与纯白方解石。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q04_s2_bellows_1380c_blast_smelting',
            setWorldFlags: ['v19_q04_started', 'v19_q04_hematite_and_flux_mined', 'v19_q04_low_sulfur_ore'],
            factionDeltas: { copperanvil_dwarves: 12 },
            xpReward: 130,
            goldReward: 45,
            itemRewardId: 'ingot_cast_pig_iron',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '挑出的镜铁矿泛着金属乌光，几乎不含硫磷杂质，高炉出钢成色必属上乘！',
            failOutcomeText: '筛除杂石后凑齐足量赤铁矿与石灰石，动身前往铁匠高炉。'
          },
          {
            id: 'v19_q04_s1_c3_dwarf_stonecunning_vein_split',
            label: '凭盾矮人岩脉直觉找准主节理楔入钢钎，三锤剥下整块紫红富铁芯。',
            skill: null,
            dc: null,
            requiredTag: '盾矮人',
            nextStageId: 'v19_q04_s2_bellows_1380c_blast_smelting',
            setWorldFlags: ['v19_q04_started', 'v19_q04_hematite_and_flux_mined', 'v19_q04_low_sulfur_ore'],
            factionDeltas: { copperanvil_dwarves: 15 },
            xpReward: 135,
            goldReward: 45,
            itemRewardId: 'ingot_cast_pig_iron',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '格林姆抚须大笑：“正宗铜须开山锤法！”头等赤铁矿与石灰石直运鼓风高炉。',
            failOutcomeText: '赤铁与石灰石顺利装袋，前往鼓风高炉生火。'
          }
        ]
      },
      {
        id: 'v19_q04_s2_bellows_1380c_blast_smelting',
        title: '双风箱催升千三百八十度',
        hudTrackerSummaryZh: '在铁匠鼓风高炉拉风箱控温1380度炼钢',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -190.0, z: -214.0 },
        npcSpeaker: '司炉宗师托尔加',
        propKind: 'furnace',
        onSiteVenueId: 'town_blacksmith_blast_furnace',
        sceneText: '城镇铁匠鼓风高炉烈焰咆哮。司炉宗师托尔加将赤铁、无烟煤与石灰石分层入炉，喝令你握紧双风箱拉杆，将焰色稳稳推上 1380°C 亮白温区！',
        collapsibleJournalZh: '必须以均匀有力的双风箱节拍持续鼓氧，令炉膛由橘红转金黄再跃入刺眼亮白（1380°C），石灰石方能化作液态玻璃渣吸净硫磷，萃出百炼精钢液。',
        choices: [
          {
            id: 'v19_q04_s2_c1_athletics_steady_bellows_cadence',
            label: '沉肩稳马步猛拉双风箱，将炉焰死死锁在 1380°C 亮白钢铁温区！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q04_s3_pour_crucible_fine_steel_blank',
            setWorldFlags: ['v19_q04_1380c_steel_smelted'],
            factionDeltas: { copperanvil_dwarves: 12 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'ingot_folded_fine_steel',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '窥火孔内钢水澄亮如骄阳，托尔加高喊好火候，先舀出一锭百炼精钢锭犒赏你！',
            failOutcomeText: '托尔加搭手稳住风门，炉温顺利抵达 1380°C 亮白温区。'
          },
          {
            id: 'v19_q04_s2_c2_investigation_judge_flame_spectrum',
            label: '佩戴防溅护目镜紧盯窥火孔焰色与火花分叉，精准卡准脱碳时机。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q04_s3_pour_crucible_fine_steel_blank',
            setWorldFlags: ['v19_q04_1380c_steel_smelted'],
            factionDeltas: { copperanvil_dwarves: 12, starfall_arcanists: 6 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'ingot_folded_fine_steel',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '柳叶状碳花收束恰到好处，一炉纯净精钢水待命出炉！',
            failOutcomeText: '借石灰石补调炉渣后，1380°C 钢水顺利达标。'
          },
          {
            id: 'v19_q04_s2_c3_sleight_skim_slag_with_iron_rod',
            label: '左手拉风箱、右手执撇渣钩灵巧挑尽表层浮渣，保钢水清亮如镜。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q04_s3_pour_crucible_fine_steel_blank',
            setWorldFlags: ['v19_q04_1380c_steel_smelted'],
            factionDeltas: { copperanvil_dwarves: 12 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'ingot_folded_fine_steel',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '浮渣整片挑出，坩埚内只余金白滚烫的百炼钢液，随时可以浇铸剑坯！',
            failOutcomeText: '浮渣清理干净，坩埚钢液已达浇铸火候。'
          }
        ]
      },
      {
        id: 'v19_q04_s3_pour_crucible_fine_steel_blank',
        title: '赤红坩埚浇铸剑坯',
        hudTrackerSummaryZh: '倾转赤红坩埚浇铸无瑕百炼精钢剑坯',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -192.0, z: -212.0 },
        npcSpeaker: '司炉宗师托尔加',
        propKind: 'anvil',
        onSiteVenueId: 'town_blacksmith_blast_furnace',
        sceneText: '预热烘透的耐火陶砂剑范竖立在浇铸坑中。你与托尔加共抬铁钳夹起通红坩埚，钢水需一气呵成注入浇口而不断流。',
        collapsibleJournalZh: '浇铸剑坯最忌断流冷隔与潮气炸模。倾倒钢水时初流宜缓以排气、中流宜稳以充型，冷凝脱模后方得脊厚刃薄的上乘剑坯。',
        choices: [
          {
            id: 'v19_q04_s3_c1_sleight_unbroken_laminar_pour',
            label: '沉腕控钳保持钢水流束圆滑不断，一口气灌满剑脊砂范直至冒口泛金。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q04_s4_anvil_quench_and_whetstone_edge',
            setWorldFlags: ['v19_q04_steel_sword_blank_cast'],
            factionDeltas: { copperanvil_dwarves: 12 },
            xpReward: 165,
            goldReward: 65,
            itemRewardId: 'blank_fine_steel_sword',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '敲开砂范，一柄毫无砂眼的百炼精钢剑坯铮然作响，只待送去百兵铁匠行开刃！',
            failOutcomeText: '脱模后的百炼精钢剑坯挺拔厚实，可赴铁砧锻打开刃。'
          },
          {
            id: 'v19_q04_s3_c2_athletics_brace_heavy_crucible_tongs',
            label: '双臂稳托百斤通红坩埚纹丝不晃，任凭热浪炙烤亦不偏分毫！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q04_s4_anvil_quench_and_whetstone_edge',
            setWorldFlags: ['v19_q04_steel_sword_blank_cast'],
            factionDeltas: { copperanvil_dwarves: 14 },
            xpReward: 165,
            goldReward: 65,
            itemRewardId: 'blank_fine_steel_sword',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '钢流稳如金线灌入砂范，脱模后的百炼精钢剑坯轻敲余音绕梁！',
            failOutcomeText: '剑坯顺利脱模成形，你提着剑坯赶赴百兵铁匠行铁砧。'
          },
          {
            id: 'v19_q04_s3_c3_arcana_borax_deoxidize_surface',
            label: '浇注刹那撒入一撮硼砂晶粉隔绝氧化，令剑坯表层洁净如银。',
            skill: '奥术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q04_s4_anvil_quench_and_whetstone_edge',
            setWorldFlags: ['v19_q04_steel_sword_blank_cast'],
            factionDeltas: { starfall_arcanists: 8, copperanvil_dwarves: 10 },
            xpReward: 160,
            goldReward: 60,
            itemRewardId: 'blank_fine_steel_sword',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '脱模剑坯泛着流水般的暗银钢纹，托尔加催你快去铁砧开出青锋！',
            failOutcomeText: '刷去薄氧化皮后，百炼精钢剑坯完美过关。'
          }
        ]
      },
      {
        id: 'v19_q04_s4_anvil_quench_and_whetstone_edge',
        title: '寒泉淬火与铁砧开刃',
        hudTrackerSummaryZh: '在铁砧折叠淬火并用油石为青锋新剑开刃',
        settlementId: 'anchor_high_town',
        worldPos: { x: 163.0, z: -95.0 },
        npcSpeaker: '百兵铁匠甲胄行韩师傅',
        propKind: 'anvil',
        onSiteVenueId: 'weapon_and_armory_guild_shop',
        sceneText: '百兵铁匠甲胄行黑铁巨砧旁备妥高山寒泉水槽与细目天然油石。韩师傅将剑坯复烧至樱桃暗红，交你亲手执锤收刃、入水淬火并推石开锋！',
        collapsibleJournalZh: '脊覆薄泥、刃露赤红，垂直刺入寒泉的一瞬白雾腾空，剑脊柔韧而剑刃刚硬。再经三道天然油石与防锈磨刃油细推，寒光映眉、吹毛立断。',
        choices: [
          {
            id: 'v19_q04_s4_c1_athletics_fold_forge_and_plunge_quench',
            label: '抡锤折叠锻打出流水暗纹，趁樱桃红温垂直刺入山泉水槽一气淬成！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_04_completed', 'azure_fine_steel_blade_forged'],
            factionDeltas: { copperanvil_dwarves: 18, border_wardens: 10 },
            xpReward: 225,
            goldReward: 135,
            itemRewardId: 'ingot_damascus_pattern_steel',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '白气升腾间剑身笔直，试斩铁箍木桩如切凝脂！韩师傅重赏你一块大马士革花纹钢锭！',
            failOutcomeText: '回火校直后新剑锋锐逼人，韩师傅赠你大马士革花纹钢锭嘉许苦功。'
          },
          {
            id: 'v19_q04_s4_c2_sleight_mirror_honing_on_oilstone',
            label: '滴上防锈磨刃油，以十五度恒角在细目青浆石上推磨出镜面寒芒。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_04_completed', 'azure_fine_steel_blade_forged'],
            factionDeltas: { wayfarer_guild: 16, copperanvil_dwarves: 14 },
            xpReward: 220,
            goldReward: 130,
            itemRewardId: 'tactical_antirust_honing_oil',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '飘落发丝触刃即断！满行铁匠喝彩，高价收走副剑并奉上秘传防锈磨刃油！',
            failOutcomeText: '青锋开刃寒光凛冽，你获赠防锈磨刃油与丰厚铸剑工酬。'
          },
          {
            id: 'v19_q04_s4_c3_dwarf_master_smith_apron_rite',
            label: '按矮人成器礼在剑格打上钢印，获授宗师厚牛皮铁匠围裙衫！',
            skill: null,
            dc: null,
            requiredTag: '盾矮人',
            nextStageId: null,
            setWorldFlags: ['quest_v19_04_completed', 'azure_fine_steel_blade_forged', 'guild_bladesmith_recognized'],
            factionDeltas: { copperanvil_dwarves: 22, border_wardens: 8 },
            xpReward: 235,
            goldReward: 140,
            itemRewardId: 'upper_dwarf_master_smith_apron',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '清越剑鸣震彻铁匠街，韩师傅郑重奉上铜砧宗师厚牛皮铆钉铁匠围裙衫！',
            failOutcomeText: '钢印清晰镌刻剑根，你获赠铜砧宗师铁匠围裙衫与铸剑重金。'
          }
        ]
      }
    ]
  }
,
  {
    id: 'quest_v19_05_cellar_noble_rot_autumn_vintage',
    name: '《酒窖里的贵腐秋酿》',
    nameEn: 'Noble-Rot Autumn Vintage in the Oak Cellar',
    icon: 'icon_chalice',
    regionId: 'settlement_goldensheaf_windmill',
    factionId: 'wayfarer_guild',
    recommendedLevel: 2,
    tags: ['v19_lifestyle', 'crop_rotation', 'winemaking_16c', 'silver_goblet_tableware', 'banquet_tasting'],
    prerequisiteFlags: [],
    linkedQuestIds: ['quest_v19_01_riverside_shack_new_signboard', 'chain_windmill_ergot'],
    yieldsExhibitIds: [],
    settlementRoute: ['settlement_goldensheaf_windmill', 'anchor_high_town'],
    unlocksSystemFeature: 'noble_rot_cask_aging',
    sagaThreadId: 'saga_01_golden_country_chef',
    lore: '在农庄翻耕紫云英绿肥轮作栽种酿酒葡萄，采晚收贵腐果压榨入 16°C 橡木桶陈酿，最后以錾花纯银高脚杯送呈三层迎宾大酒楼掌柜品鉴。',
    collapsibleChronicleZh: '连年单种麦谷会令田力枯竭，唯有先播紫云英豆科绿肥翻压肥田，再栽种向阳坡酿酒白葡萄，秋晨河雾方能孕育出浓缩蜜糖香气的贵腐菌霜。经木槽轻柔压榨、封入 16°C 恒温地窖橡木桶慢发酵，再盛入冰凉錾花纯银高脚葡萄酒杯送抵三层飞檐迎宾大酒楼，一口便知山河秋色。',
    questRewardSummary: {
      totalGoldGp: 275,
      rewardItemIds: [
        'v19_wine_08_sunflare_estate_pinot_noir',
        'v19_wine_02_glacier_late_harvest_noble_rot',
        'vessel_chased_silver_wine_goblet',
        'vessel_swan_neck_glass_decanter',
        'v19_wine_22_mist_gorge_frost_icewine'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q05_s1_clover_rotation_plant_wine_grapes',
    stages: [
      {
        id: 'v19_q05_s1_clover_rotation_plant_wine_grapes',
        title: '紫云英沃土与葡萄新架',
        hudTrackerSummaryZh: '在农庄紫云英轮作沃土栽种晚收酿酒葡萄',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 85.0, z: -31.0 },
        npcSpeaker: '农庄果园老农葛雷',
        propKind: 'trellis',
        onSiteVenueId: 'homestead_vineyard_plot',
        sceneText: '风车农庄南坡梯田开满紫云英小花。老农葛雷扶犁笑道：趁花期翻压绿肥入土补足肥力，再插上晚收白葡萄枝条搭起爬藤架，秋果甜度准能翻倍。',
        collapsibleJournalZh: '轮作养地是农家不传之秘：紫云英根瘤能令贫瘠砂砾土重归疏松肥沃，既不烧根又添清甜矿质风味，正是栽种贵腐酿酒葡萄的绝佳底土。',
        choices: [
          {
            id: 'v19_q05_s1_c1_nature_plow_green_manure_and_graft',
            label: '翻耕紫云英绿肥深埋涵水，顺向阳坡栽齐晚收酿酒葡萄藤架。',
            skill: '自然',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q05_s2_press_must_into_16c_oak_cask',
            setWorldFlags: ['v19_q05_started', 'v19_q05_clover_vineyard_planted'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 115,
            goldReward: 35,
            itemRewardId: 'v19_wine_08_sunflare_estate_pinot_noir',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '秋雾漫坡时果串果真凝满蜜香贵腐微霜！葛雷先开一瓶往年黑皮诺红酒为你庆功。',
            failOutcomeText: '葛雷帮你扶正木架，葡萄藤在绿肥沃土中顺利结出饱满晚收果串。'
          },
          {
            id: 'v19_q05_s1_c2_athletics_dig_drainage_furrows',
            label: '挥锄在梯田两侧挖通鹅卵石滤水沟，防秋雨烂根并聚拢晨雾水汽。',
            skill: '运动',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q05_s2_press_must_into_16c_oak_cask',
            setWorldFlags: ['v19_q05_started', 'v19_q05_clover_vineyard_planted'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 115,
            goldReward: 35,
            itemRewardId: 'v19_wine_08_sunflare_estate_pinot_noir',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '昼晒夜雾、排水通畅，凝满琥珀糖霜的晚收贵腐葡萄沉甸甸挂满藤架！',
            failOutcomeText: '排水沟疏通完毕，晚收酿酒葡萄顺利丰收待榨。'
          },
          {
            id: 'v19_q05_s1_c3_investigation_prune_excess_shoots',
            label: '精细疏剪多余副梢只留向阳主果穗，令全部养分浓缩于贵腐金果。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q05_s2_press_must_into_16c_oak_cask',
            setWorldFlags: ['v19_q05_started', 'v19_q05_clover_vineyard_planted', 'v19_q05_concentrated_brix'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 120,
            goldReward: 40,
            itemRewardId: 'v19_wine_08_sunflare_estate_pinot_noir',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '每一颗半干葡萄都甜若蜂蜜杏脯，整篓送入地窖压榨间！',
            failOutcomeText: '修枝疏果恰到好处，整篓晚收贵腐葡萄送入酒窖压榨间。'
          }
        ]
      },
      {
        id: 'v19_q05_s2_press_must_into_16c_oak_cask',
        title: '十六度地窖橡木桶慢酿',
        hudTrackerSummaryZh: '压榨贵腐葡萄原汁入16度橡木酒桶陈酿',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 89.0, z: -27.0 },
        npcSpeaker: '酿酒师父安东',
        propKind: 'barrel',
        onSiteVenueId: 'dwarven_oak_ale_ferment_tun',
        sceneText: '风车地下酒窖凉意沁人，温度计稳指 16°C。酿酒师安东指着松木压榨槽与白橡木酒桶：力道重了会压碎苦涩果籽，轻柔头道汁才配入桶。',
        collapsibleJournalZh: '贵腐葡萄皮薄汁稠，须以螺旋木盘缓压三遍只取金黄头道蜜汁；封入轻度炭焙白橡木桶后维持 16°C 恒温慢发酵，方能融汇蜂蜜、柑橘与香草木香。',
        choices: [
          {
            id: 'v19_q05_s2_c1_sleight_gentle_first_press_must',
            label: '缓转螺旋木盘轻取头道金黄原汁而不破葡萄籽，封入 16°C 橡木桶！',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q05_s3_silver_goblet_decant_inspection',
            setWorldFlags: ['v19_q05_16c_oak_cask_fermented'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 140,
            goldReward: 50,
            itemRewardId: 'v19_wine_02_glacier_late_harvest_noble_rot',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '琥珀原汁清亮无涩，在 16°C 白橡木桶内慢酿成绝品晚收贵腐甜白！',
            failOutcomeText: '细纱滤净碎籽后封桶恒温慢酿，一桶金黄贵腐甜白顺利熟成。'
          },
          {
            id: 'v19_q05_s2_c2_investigation_calibrate_16c_spring_flume',
            label: '调节酒窖引泉石渠闸板与通风口，将整间地窖恒定在 16°C 黄金温区。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q05_s3_silver_goblet_decant_inspection',
            setWorldFlags: ['v19_q05_16c_oak_cask_fermented'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 140,
            goldReward: 50,
            itemRewardId: 'v19_wine_02_glacier_late_harvest_noble_rot',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '低温慢酿完整锁住桂花与蜜杏果香，安东赞叹这是十年来最醇净的一桶秋酿！',
            failOutcomeText: '窖温稳稳守在 16°C，橡木桶内的贵腐新酒圆满陈化。'
          },
          {
            id: 'v19_q05_s2_c3_nature_wild_yeast_bloom_ferment',
            label: '保留果皮天然白霜野生酵母自然起酵，赋予酒体独一无二的风土花香。',
            skill: '自然',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q05_s3_silver_goblet_decant_inspection',
            setWorldFlags: ['v19_q05_16c_oak_cask_fermented'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 140,
            goldReward: 50,
            itemRewardId: 'v19_wine_02_glacier_late_harvest_noble_rot',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '开塞一嗅恍若置身秋日果园晨雾，金灿灿的贵腐甜白已可启桶装杯！',
            failOutcomeText: '安东补入老窖酒母助酵，一桶金黄甘冽的贵腐秋酿如期酿成。'
          }
        ]
      },
      {
        id: 'v19_q05_s3_silver_goblet_decant_inspection',
        title: '錾花纯银高脚杯验酒',
        hudTrackerSummaryZh: '启封新酿注入錾花纯银高脚杯查验挂杯',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 90.0, z: -26.0 },
        npcSpeaker: '酿酒师父安东',
        propKind: 'goblet',
        onSiteVenueId: 'dwarven_oak_ale_ferment_tun',
        sceneText: '陈酿期满，安东捧出冰水镇过的錾花纯银高脚葡萄酒杯。好酒必配好器皿，唯有银杯冰壁能激发出贵腐甜白清冽酸度与丝绸挂杯。',
        collapsibleJournalZh: '经虹吸澄清滤去桶底酒泥，倾入錾花纯银高脚杯轻摇三圈，杯壁垂落细密酒泪，入口甜而不腻、回甘悠长。',
        choices: [
          {
            id: 'v19_q05_s3_c1_sleight_clear_siphon_into_silver_goblet',
            label: '稳执玻璃虹吸管避开酒泥，将澄澈金酒缓注入錾花纯银高脚杯。',
            skill: '巧手',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q05_s4_banquet_hall_master_tasting',
            setWorldFlags: ['v19_q05_silver_goblet_plated'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 145,
            goldReward: 55,
            itemRewardId: 'vessel_chased_silver_wine_goblet',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '金黄酒液在银杯雕花间流光溢彩，安东将这只錾花纯银高脚杯交你护送入城呈鉴！',
            failOutcomeText: '经细麻布滤清后注入纯银高脚杯，即刻送往迎宾大酒楼。'
          },
          {
            id: 'v19_q05_s3_c2_insight_balance_sweetness_and_acidity',
            label: '细品头杯尾韵，兑入半勺同园冰霜白葡萄原酿调出绝妙酸甜平衡。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q05_s4_banquet_hall_master_tasting',
            setWorldFlags: ['v19_q05_silver_goblet_plated', 'v19_q05_master_cuvee_blended'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 150,
            goldReward: 60,
            itemRewardId: 'vessel_chased_silver_wine_goblet',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '清亮果酸瞬间点活浓蜜酒体，安东连银杯带样酒封入冰匣托你送呈大酒楼！',
            failOutcomeText: '纯银高脚杯盛满金珀佳酿，封入冰匣稳妥起运。'
          },
          {
            id: 'v19_q05_s3_c3_investigation_chill_silver_vessel_exact',
            label: '以井水碎冰将纯银高脚杯精准冰镇至八度，锁住挥发蜜杏香气。',
            skill: '调查',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q05_s4_banquet_hall_master_tasting',
            setWorldFlags: ['v19_q05_silver_goblet_plated'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 145,
            goldReward: 55,
            itemRewardId: 'vessel_chased_silver_wine_goblet',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '银杯外壁凝起薄薄白雾，酒香清雅馥郁，正是送赴三层迎宾大酒楼品鉴的最佳状态！',
            failOutcomeText: '冰镇银杯与贵腐新酿妥善装匣，直奔城中大酒楼。'
          }
        ]
      },
      {
        id: 'v19_q05_s4_banquet_hall_master_tasting',
        title: '三层迎宾楼的品鉴席',
        hudTrackerSummaryZh: '捧纯银高脚杯送呈三层迎宾大酒楼品鉴',
        settlementId: 'anchor_high_town',
        worldPos: { x: 165.0, z: -91.0 },
        npcSpeaker: '三层迎宾大酒楼陆大掌柜',
        propKind: 'table',
        onSiteVenueId: 'grand_three_story_banquet_restaurant',
        sceneText: '三层飞檐迎宾大酒楼内烧鹅飘香。见多识广的陆大掌柜接过你奉上的冰镇錾花纯银高脚杯，迎光一晃，浅啜一口顿时闭目动容。',
        collapsibleJournalZh: '“有紫云英春泥的清润，又有十六度橡木窖的绵密蜜香！”陆大掌柜当场签下全年头等席面供酒契书，农庄秋酿自此登堂入室。',
        choices: [
          {
            id: 'v19_q05_s4_c1_persuade_sign_annual_vintage_charter',
            label: '详述紫云英轮作与十六度慢酿匠心，签下迎宾楼压轴甜酒供货契！',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_05_completed', 'noble_rot_banquet_charter_signed'],
            factionDeltas: { wayfarer_guild: 20 },
            xpReward: 215,
            goldReward: 135,
            itemRewardId: 'vessel_swan_neck_glass_decanter',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '陆大掌柜拍付定银，并回赠一只通透雅致的曲颈玻璃醒酒壶！',
            failOutcomeText: '大掌柜对酒质赞不绝口，爽快买下整桶秋酿并赠你曲颈玻璃醒酒壶。'
          },
          {
            id: 'v19_q05_s4_c2_insight_pair_with_roast_goose_platter',
            label: '建议以冰镇贵腐甜白佐配酒楼招牌脆皮烧鹅解腻提鲜，折服满座食客！',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_05_completed', 'noble_rot_banquet_charter_signed'],
            factionDeltas: { wayfarer_guild: 18 },
            xpReward: 210,
            goldReward: 130,
            itemRewardId: 'eight_treasure_roast_goose_platter',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '脆皮鹅油遇上清冽蜜酒满口生香，掌柜结清酒款另赠一盘八珍脆皮烧鹅大拼盘！',
            failOutcomeText: '酒菜绝配赢得满堂彩，你携丰厚酒款与烧鹅盛宴满载而归。'
          },
          {
            id: 'v19_q05_s4_c3_sleight_swap_icewine_reserve_exchange',
            label: '与酒楼首席侍酒师互换窖藏心得，换得一瓶稀世迷雾峡谷霜冻冰白酿。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_05_completed', 'noble_rot_banquet_charter_signed'],
            factionDeltas: { wayfarer_guild: 18 },
            xpReward: 210,
            goldReward: 125,
            itemRewardId: 'v19_wine_22_mist_gorge_frost_icewine',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '侍酒师奉你为知己，不仅全价收购秋酿，更以酒楼压窖的迷雾峡谷霜冻冰白酿回礼！',
            failOutcomeText: '供酒契约圆满落成，侍酒师赠你迷雾峡谷霜冻冰白酿致敬。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_06_mill_black_cat_and_granary_mice',
    name: '《磨坊黑猫与偷粮鼠患》',
    nameEn: 'The Mill Black Cat and the Granary Mice',
    icon: 'icon_heal',
    regionId: 'settlement_goldensheaf_windmill',
    factionId: 'wayfarer_guild',
    recommendedLevel: 1,
    tags: ['v19_lifestyle', 'small_critters', 'non_lethal_ecology', 'pet_cat_bonding', 'granary'],
    prerequisiteFlags: [],
    linkedQuestIds: ['quest_v19_05_cellar_noble_rot_autumn_vintage', 'quest_v19_07_summer_firefly_dew_and_hundred_herbs'],
    yieldsExhibitIds: [],
    settlementRoute: ['settlement_goldensheaf_windmill'],
    unlocksSystemFeature: 'ecological_mouser_guardian',
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    lore: '磨坊粮仓闹起灰鼠患，撒毒药却会毁掉新麦面粉。赴村口石井投喂小鱼干结交乌云盖雪捕鼠黑猫，引猫入驻粮仓温和驱散鼠群。',
    collapsibleChronicleZh: '新收金穗小麦刚入风车磨坊仓房，偷粮灰鼠群便趁夜咬破麻袋。烈性鼠药极易混入石磨面粉危及妇孺。备几条海港小鱼干去村口古石井结交“乌云盖雪”黑猫，在粮仓安放剑麻猫窝请黑捕头坐镇，灰鼠群闻着猫须气味便会乖乖迁回田野草坡。',
    questRewardSummary: {
      totalGoldGp: 195,
      rewardItemIds: [
        'granary_rescued_grain_pouch',
        'dried_fish_fillet',
        'sisal_cat_scratching_post_nest',
        'tabby_housecat',
        'shed_calico_whisker_charm'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q06_s1_inspect_chewed_mill_grain_sacks',
    stages: [
      {
        id: 'v19_q06_s1_inspect_chewed_mill_grain_sacks',
        title: '面粉仓里的破口麦袋',
        hudTrackerSummaryZh: '勘查磨坊破损麦袋并拒用污染面粉的毒饵',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 87.0, z: -29.0 },
        npcSpeaker: '磨坊主老米勒',
        propKind: 'sack',
        onSiteVenueId: 'stone_quern_flour_prep_table',
        sceneText: '风车磨坊几袋精麦被偷粮灰鼠群咬出小洞。老米勒举着刺鼻鼠药犹豫不决——石磨就在仓下，一旦撒药恐令整批面粉报废。',
        collapsibleJournalZh: '猛药滥杀不仅污染麦粉，死鼠腐于夹壁更会招来疫病。村口古井边那只机警的乌云盖雪黑猫正是天生捕鼠好手，正宜请来镇仓。',
        choices: [
          {
            id: 'v19_q06_s1_c1_medicine_warn_against_arsenic_flour',
            label: '劝阻老米勒收起毒饵以免污染面粉，提议去村口请捕鼠黑猫坐镇。',
            skill: '医术',
            dc: 10,
            requiredTag: null,
            nextStageId: 'v19_q06_s2_befriend_tuxedo_cat_with_dried_fish',
            setWorldFlags: ['v19_q06_started', 'v19_q06_poison_rejected'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 95,
            goldReward: 30,
            itemRewardId: 'granary_rescued_grain_pouch',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老米勒连忙锁起毒包，送你一袋抢救出的精麦与买鱼干的零钱，托你去村口石井寻那只白爪黑猫！',
            failOutcomeText: '老米勒听从劝告收起毒饵，指引你去村口石井边找乌云盖雪黑猫。'
          },
          {
            id: 'v19_q06_s1_c2_investigation_seal_rat_holes_with_mint',
            label: '先用薄荷草束与木楔堵住低处鼠洞抢救散麦，再去请黑猫彻绝后患。',
            skill: '调查',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q06_s2_befriend_tuxedo_cat_with_dried_fish',
            setWorldFlags: ['v19_q06_started', 'v19_q06_poison_rejected', 'v19_q06_holes_plugged'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 100,
            goldReward: 35,
            itemRewardId: 'granary_rescued_grain_pouch',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '薄荷辛气暂时逼退灰鼠，你替磨坊挽回三袋新麦，动身赴村口古石井请猫捕头！',
            failOutcomeText: '破袋缝补妥当，你揣着鱼干零钱赶往村口古石井。'
          },
          {
            id: 'v19_q06_s1_c3_druid_respect_natural_food_chain',
            label: '以自然之道阐明一猫镇仓胜过百包毒饵，还粮仓长久洁净。',
            skill: null,
            dc: null,
            requiredTag: '[德鲁伊]',
            nextStageId: 'v19_q06_s2_befriend_tuxedo_cat_with_dried_fish',
            setWorldFlags: ['v19_q06_started', 'v19_q06_poison_rejected'],
            factionDeltas: { emerald_circle_druids: 14 },
            xpReward: 105,
            goldReward: 35,
            itemRewardId: 'granary_rescued_grain_pouch',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老米勒心悦诚服，请你务必将村口井台那位黑捕头请进磨坊！',
            failOutcomeText: '老米勒欣然赞同生态驱鼠之策，请你去村口寻访乌云黑猫。'
          }
        ]
      },
      {
        id: 'v19_q06_s2_befriend_tuxedo_cat_with_dried_fish',
        title: '古石井台的小鱼干之交',
        hudTrackerSummaryZh: '在村口井台投喂海港小鱼干结交乌云黑猫',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 94.0, z: -33.0 },
        npcSpeaker: '磨坊乌云盖雪黑猫“煤球”',
        propKind: 'well',
        onSiteVenueId: 'rustic_village_barter_stall_and_well',
        sceneText: '村口古石井旁，一只通体乌亮、四蹄雪白的黑猫正眯眼晒太阳。见陌生人靠近它耳朵微竖，鼻尖却悄悄嗅向你兜里的海港小鱼干。',
        collapsibleJournalZh: '蹲低身子保持礼貌距离，将去刺的海港小鱼干放在青石板上耐心等待，待它竖起尾巴蹭过靴背才算认下交情。',
        choices: [
          {
            id: 'v19_q06_s2_c1_animal_handling_crouch_offer_dried_fish',
            label: '缓步蹲身不直视猫瞳，将去刺海港小鱼干摆在井沿静候黑猫亲近。',
            skill: '驯兽',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q06_s3_guide_mouser_cat_into_granary',
            setWorldFlags: ['v19_q06_black_cat_befriended'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 115,
            goldReward: 40,
            itemRewardId: 'dried_fish_fillet',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '乌云黑猫吃完鱼干，呼噜着拿脑袋顶了顶你手背，迈着白爪跟定你了！',
            failOutcomeText: '多喂了两条小鱼干后，黑猫放下戒心竖起尾巴跟在你脚边。'
          },
          {
            id: 'v19_q06_s2_c2_sleight_feather_grass_play_bond',
            label: '先用狗尾草穗逗得黑猫扑跃舒展筋骨，再奉上咸香小鱼干犒劳。',
            skill: '巧手',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q06_s3_guide_mouser_cat_into_granary',
            setWorldFlags: ['v19_q06_black_cat_befriended'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 115,
            goldReward: 40,
            itemRewardId: 'dried_fish_fillet',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '黑猫一口叼住小鱼干跃上你肩头，神气活现地随你朝风车磨坊进发！',
            failOutcomeText: '黑猫叼走鱼干吃完，踏着猫步随你走向磨坊粮仓。'
          },
          {
            id: 'v19_q06_s2_c3_insight_clean_burr_from_white_paw',
            label: '瞧见黑猫白爪沾着苍耳刺，先温柔替它摘净再喂鱼干。',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q06_s3_guide_mouser_cat_into_granary',
            setWorldFlags: ['v19_q06_black_cat_befriended'],
            factionDeltas: { emerald_circle_druids: 12 },
            xpReward: 120,
            goldReward: 45,
            itemRewardId: 'dried_fish_fillet',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '苍耳刚摘下，黑猫感激地舔了舔你指尖，吃饱鱼干后寸步不离跟往磨坊！',
            failOutcomeText: '摘除苍耳奉上鱼干，乌云黑猫欣然随你前往磨坊上任。'
          }
        ]
      },
      {
        id: 'v19_q06_s3_guide_mouser_cat_into_granary',
        title: '黑捕头镇仓鼠群夜迁',
        hudTrackerSummaryZh: '安放猫窝引黑猫入驻粮仓生态驱散灰鼠群',
        settlementId: 'settlement_goldensheaf_windmill',
        worldPos: { x: 87.0, z: -29.0 },
        npcSpeaker: '磨坊主老米勒与黑猫“煤球”',
        propKind: 'nest',
        onSiteVenueId: 'sisal_cat_scratching_post_nest',
        sceneText: '你在磨坊高梁下摆妥剑麻猫抓柱与绒布软窝。黑猫跃上横梁威风长喵一声，夹壁里的偷粮灰鼠群顿时顺排水沟逃回荒野草滩！',
        collapsibleJournalZh: '不动一包毒药、不损一袋白面，黑猫仅凭巡夜气场便令灰鼠群连夜迁离粮仓。老米勒每日给猫食盆添鲜鱼牛奶，磨坊从此麦香安宁。',
        choices: [
          {
            id: 'v19_q06_s3_c1_animal_handling_settle_mouser_chief',
            label: '在阁楼安放剑麻猫窝与清水食盆，册封黑猫为磨坊首席护粮官！',
            skill: '驯兽',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_06_completed', 'mill_granary_ecological_cat_guarded'],
            factionDeltas: { emerald_circle_druids: 16, wayfarer_guild: 14 },
            xpReward: 185,
            goldReward: 115,
            itemRewardId: 'sisal_cat_scratching_post_nest',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '灰鼠群一夜绝迹，新磨面粉洁白清香！老米勒奉上谢礼与整套剑麻猫抓柱绒窝！',
            failOutcomeText: '黑猫稳稳坐镇粮仓驱散鼠群，老米勒重谢你酬金与一套剑麻猫窝。'
          },
          {
            id: 'v19_q06_s3_c2_persuade_adopt_kitten_companion',
            label: '接纳黑猫引来托付给你的机灵虎斑幼猫，结为随行萌宠伙伴！',
            skill: '游说',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_06_completed', 'mill_granary_ecological_cat_guarded'],
            factionDeltas: { wayfarer_guild: 16, emerald_circle_druids: 14 },
            xpReward: 190,
            goldReward: 110,
            itemRewardId: 'tabby_housecat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '小家猫欢快钻进你怀里呼噜，老米勒笑赠谢银，全村皆夸这桩不伤生灵的妙计！',
            failOutcomeText: '小虎斑猫欣然与你结伴随行，磨坊鼠患彻底平息。'
          },
          {
            id: 'v19_q06_s3_c3_investigation_collect_lucky_whisker',
            label: '拾起黑猫在麻袋上蹭落的一根自然脱落白胡须编成护身吉符。',
            skill: '调查',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_06_completed', 'mill_granary_ecological_cat_guarded'],
            factionDeltas: { wayfarer_guild: 16 },
            xpReward: 185,
            goldReward: 120,
            itemRewardId: 'shed_calico_whisker_charm',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '猫须吉符最旺商运，老米勒奉上百余枚谢金，磨坊新面粉畅销四邻！',
            failOutcomeText: '拾得自然脱落的猫须吉符并领受磨坊谢金，粮仓重归安宁。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_07_summer_firefly_dew_and_hundred_herbs',
    name: '《夏夜微光与百草清露》',
    nameEn: 'Summer Firefly Glow and Hundred-Herb Dew',
    icon: 'icon_heal',
    regionId: 'settlement_emerald_grove',
    factionId: 'emerald_circle_druids',
    recommendedLevel: 2,
    tags: ['v19_lifestyle', 'firefly_catch_release', 'beehive_beeswax', 'alchemy_potions', 'ecology'],
    prerequisiteFlags: [],
    linkedQuestIds: ['quest_v19_06_mill_black_cat_and_granary_mice', 'quest_v19_02_masquerade_thirty_six_hues'],
    yieldsExhibitIds: [],
    settlementRoute: ['settlement_emerald_grove', 'anchor_mill_gorge'],
    unlocksSystemFeature: 'gentle_ecological_alchemy',
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    lore: '夏夜持空玻璃药瓶温和收集流萤叶尖微光露后当场放飞流萤，再以艾草柔烟安抚野蜂箱割取纯金蜂蜡，熬制夜视滴眼液与止血药膏。',
    collapsibleChronicleZh: '流萤停憩水芹叶尖时会凝下一滴富含荧光素的清露，以清透空玻璃瓶轻拢接露、旋即开瓶放流萤归林，来年萤火愈盛；取野蜂蜡亦只点一缕温润苦艾柔烟令工蜂退回内脾，割取外缘纯金蜂蜡，即可熬出夜视微光滴眼液与止血生肌良药。',
    questRewardSummary: {
      totalGoldGp: 250,
      rewardItemIds: [
        'firefly_dew_vial',
        'pure_golden_beeswax',
        'potion_nightvision_glow_eyedrops',
        'potion_styptic_healing_draught',
        'cloak_elven_apothecary_herb_basket',
        'potion_greater_herbal_restorative'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q07_s1_gentle_firefly_dew_catch_and_release',
    stages: [
      {
        id: 'v19_q07_s1_gentle_firefly_dew_catch_and_release',
        title: '夏夜草甸接露放萤',
        hudTrackerSummaryZh: '夏夜持玻璃瓶温和集微光萤露并放飞流萤',
        settlementId: 'settlement_emerald_grove',
        worldPos: { x: -70.0, z: 164.0 },
        npcSpeaker: '翠谷灵草师艾莉亚',
        propKind: 'lantern',
        onSiteVenueId: 'summer_firefly_cluster',
        sceneText: '夏夜河湾草甸星垂平野，成百点翠金流萤在菖蒲叶尖起舞。灵草师艾莉亚递来空玻璃药瓶，嘱你轻接叶尖微光萤露后务必开塞放飞流萤。',
        collapsibleJournalZh: '流萤若闷于瓶中荧光即刻黯淡；唯有轻托菖蒲叶将微光晨露滑入玻璃瓶，旋即放流萤振翅飞回星夜，瓶中清露方能彻夜流转柔光。',
        choices: [
          {
            id: 'v19_q07_s1_c1_sleight_collect_dew_and_release_fireflies',
            label: '屏息轻拢玻璃瓶接满叶尖微光萤露，当场旋开木塞放流萤重归夜空！',
            skill: '巧手',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q07_s2_mugwort_smoke_beehive_beeswax',
            setWorldFlags: ['v19_q07_started', 'v19_q07_fireflies_released_unharmed'],
            factionDeltas: { emerald_circle_druids: 12, wayfarer_guild: 6 },
            xpReward: 115,
            goldReward: 35,
            itemRewardId: 'firefly_dew_vial',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '点点流萤绕着你指尖盘旋飞向星河，瓶内微光萤露澄澈如星辉，不伤一只生灵！',
            failOutcomeText: '你温和放飞全部流萤并集满一瓶纯净微光萤露。'
          },
          {
            id: 'v19_q07_s1_c2_nature_hum_cricket_rhythm_attract_glow',
            label: '顺夏夜草虫鸣律静坐水畔，任流萤主动落满瓶口滴下荧光清露。',
            skill: '自然',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q07_s2_mugwort_smoke_beehive_beeswax',
            setWorldFlags: ['v19_q07_started', 'v19_q07_fireflies_released_unharmed'],
            factionDeltas: { emerald_circle_druids: 14 },
            xpReward: 120,
            goldReward: 40,
            itemRewardId: 'firefly_dew_vial',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '群萤停驻后翩然散入芦苇丛，艾莉亚指点你前往林缘野蜂巢取蜡。',
            failOutcomeText: '流萤安然飞散，微光萤露顺利收妥入囊。'
          },
          {
            id: 'v19_q07_s1_c3_perception_trace_brightest_dew_blades',
            label: '借月色辨认荧光最盛的溪畔水芹叶，集齐三瓶微光萤露后放萤。',
            skill: '察觉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q07_s2_mugwort_smoke_beehive_beeswax',
            setWorldFlags: ['v19_q07_started', 'v19_q07_fireflies_released_unharmed'],
            factionDeltas: { emerald_circle_druids: 10, starfall_arcanists: 6 },
            xpReward: 120,
            goldReward: 35,
            itemRewardId: 'firefly_dew_vial',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '水芹叶尖萤露浓度极高，流萤尽数平安归林！',
            failOutcomeText: '集足微光萤露并放归流萤，你提灯走向林缘古橡蜂巢。'
          }
        ]
      },
      {
        id: 'v19_q07_s2_mugwort_smoke_beehive_beeswax',
        title: '艾草柔烟与纯金蜂蜡',
        hudTrackerSummaryZh: '以苦艾柔烟安抚野蜂箱无损割取纯金蜂蜡',
        settlementId: 'settlement_emerald_grove',
        worldPos: { x: -76.0, z: 171.0 },
        npcSpeaker: '养蜂老人胡伯',
        propKind: 'beehive',
        onSiteVenueId: 'wild_honeybee_and_tree_hive',
        sceneText: '林缘蜂箱间工蜂嗡鸣。养蜂老人胡伯递来晒干的驱瘴苦艾草与竹制割蜡刀，叮嘱只需扇去两缕温凉艾烟，绝不可用烈火熏伤幼蜂。',
        collapsibleJournalZh: '温和艾烟能让工蜂退守内巢护蜜，此时用温竹刀切下巢脾外缘多余的封盖金蜡，既不惊扰蜂王，亦为蜂群留足口粮。',
        choices: [
          {
            id: 'v19_q07_s2_c1_nature_fan_cool_mugwort_smoke',
            label: '点燃苦艾草吹熄明火，轻扇温凉青烟安抚工蜂后割取外缘纯金蜂蜡。',
            skill: '自然',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q07_s3_brew_nightvision_and_styptic_salve',
            setWorldFlags: ['v19_q07_beeswax_harvested_gently'],
            factionDeltas: { emerald_circle_druids: 12 },
            xpReward: 130,
            goldReward: 45,
            itemRewardId: 'pure_golden_beeswax',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '工蜂温顺退入内巢，未蛰一人便让你取下澄黄透亮的纯金野蜂蜡！',
            failOutcomeText: '胡伯帮着扇了两下艾烟，你平安取下足量纯金野蜂蜡。'
          },
          {
            id: 'v19_q07_s2_c2_sleight_bamboo_knife_clean_cap_cut',
            label: '竹刀微温一滑到底，只削封盖浮蜡不破半格储蜜脾房。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q07_s3_brew_nightvision_and_styptic_salve',
            setWorldFlags: ['v19_q07_beeswax_harvested_gently'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 135,
            goldReward: 50,
            itemRewardId: 'pure_golden_beeswax',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '胡伯连连称赞，把头茬金蜂蜡与止血蓍草一并装进你药篓！',
            failOutcomeText: '纯金野蜂蜡与止血蓍草悉数备齐，赶赴药庐炼药台。'
          },
          {
            id: 'v19_q07_s2_c3_medicine_leave_sugar_dew_for_hive',
            label: '取蜡后在蜂箱踏板留下一碟山泉花蜜水回馈工蜂辛劳。',
            skill: '医术',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q07_s3_brew_nightvision_and_styptic_salve',
            setWorldFlags: ['v19_q07_beeswax_harvested_gently'],
            factionDeltas: { emerald_circle_druids: 14 },
            xpReward: 130,
            goldReward: 45,
            itemRewardId: 'pure_golden_beeswax',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '工蜂欢快围着蜜碟采食，胡伯催你趁萤露鲜活快去蒸馏成药。',
            failOutcomeText: '取妥纯金蜂蜡后，你携全部药材前往百草药庐蒸馏台。'
          }
        ]
      },
      {
        id: 'v19_q07_s3_brew_nightvision_and_styptic_salve',
        title: '冷萃滴眼露与蜂蜡药膏',
        hudTrackerSummaryZh: '于炼药台熬制夜视微光滴眼液与止血药剂',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 4.0, z: -6.0 },
        npcSpeaker: '翠谷灵草师艾莉亚',
        propKind: 'alchemy_bench',
        onSiteVenueId: 'herb_lane_apothecary',
        sceneText: '百草巷炼金药庐蒸馏台洁净清凉。微光萤露须配冰镇山泉冷滤成滴眼液；纯金蜂蜡则融作温润膏基，调入止血蓍草熬成止血良药。',
        collapsibleJournalZh: '夜视微光滴眼液绝不可见猛火，须借玻管冷萃除菌；止血生肌剂则借蜂蜡隔水封创之效护住伤口迅速愈合。',
        choices: [
          {
            id: 'v19_q07_s3_c1_medicine_sterile_cold_filter_and_salve',
            label: '先以山泉冷滤封装夜视微光滴眼液，再融化蜂蜡熬出止血生肌良药！',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q07_s4_deliver_remedies_to_night_watch',
            setWorldFlags: ['v19_q07_remedies_brewed'],
            factionDeltas: { emerald_circle_druids: 12, sunken_bell_abbey: 8 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'potion_nightvision_glow_eyedrops',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '琉璃滴瓶泛着翠蓝星芒，蜂蜡药瓶散发蓍草清香，两味成药皆达上乘！',
            failOutcomeText: '夜视微光滴眼液与止血药剂顺利分装成瓶。'
          },
          {
            id: 'v19_q07_s3_c2_arcana_stabilize_luciferin_luminance',
            label: '在滴眼露中溶入微量银叶草汁稳定荧光活性，延长夜视时效。',
            skill: '奥术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q07_s4_deliver_remedies_to_night_watch',
            setWorldFlags: ['v19_q07_remedies_brewed', 'v19_q07_extended_nightvision'],
            factionDeltas: { starfall_arcanists: 10, emerald_circle_druids: 10 },
            xpReward: 155,
            goldReward: 55,
            itemRewardId: 'potion_nightvision_glow_eyedrops',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '百步外暗处草叶脉络纤毫毕现而毫无刺目之感，只待送交夜巡哨站！',
            failOutcomeText: '两批成药装入竹编药匣准备送交哨站。'
          },
          {
            id: 'v19_q07_s3_c3_sleight_seal_wax_stoppers_airtight',
            label: '趁蜂蜡余温将全部琉璃滴瓶与药罐严密封口，确保涉水滴水不漏。',
            skill: '巧手',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q07_s4_deliver_remedies_to_night_watch',
            setWorldFlags: ['v19_q07_remedies_brewed'],
            factionDeltas: { wayfarer_guild: 10, emerald_circle_druids: 8 },
            xpReward: 145,
            goldReward: 50,
            itemRewardId: 'potion_nightvision_glow_eyedrops',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '十二只蜡封药瓶整齐码入药篓，最合边关夜哨与迷宫探险之需！',
            failOutcomeText: '蜡封齐整完好，你背起药篓赶赴河湾夜巡哨站。'
          }
        ]
      },
      {
        id: 'v19_q07_s4_deliver_remedies_to_night_watch',
        title: '无火炬惊扰的静谧夜哨',
        hudTrackerSummaryZh: '将夜视滴眼液与止血药膏交付夜巡哨站',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 8.0, z: -9.0 },
        npcSpeaker: '河湾夜巡哨长林恩与灵草师艾莉亚',
        propKind: 'lantern',
        onSiteVenueId: 'herb_lane_apothecary',
        sceneText: '河湾哨塔上，夜巡哨长林恩试滴一滴夜视微光滴眼液，熄灭招虫引寇的松脂火把，远方栈道暗影顿时清晰如银月铺地！',
        collapsibleJournalZh: '熄去浓烟火炬，既免夜巡暴露目标，又不再惊扰河湾夜栖水鸟与夏夜流萤。这门取自自然而不伤自然的百草炼药术赢得了共同敬重。',
        choices: [
          {
            id: 'v19_q07_s4_c1_persuade_supply_warden_apothecary_chest',
            label: '与夜巡哨站签下常备药匣补给约，推广接露放萤的温和采药规程。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_07_completed', 'gentle_firefly_alchemy_adopted'],
            factionDeltas: { border_wardens: 16, emerald_circle_druids: 16 },
            xpReward: 205,
            goldReward: 115,
            itemRewardId: 'cloak_elven_apothecary_herb_basket',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '林恩哨长当场结清军饷，艾莉亚亦郑重赠你一只翠谷灵草师青竹藤编采药背篓！',
            failOutcomeText: '夜巡队收下成药结清酬金，艾莉亚赠你青竹藤编采药背篓。'
          },
          {
            id: 'v19_q07_s4_c2_medicine_treat_injured_scout_on_spot',
            label: '当场用新熬蜂蜡止血药为擦伤侦察兵敷创包扎，立竿见影止血消肿。',
            skill: '医术',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_07_completed', 'gentle_firefly_alchemy_adopted'],
            factionDeltas: { border_wardens: 18, sunken_bell_abbey: 10 },
            xpReward: 205,
            goldReward: 120,
            itemRewardId: 'potion_styptic_healing_draught',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '清凉蜂蜡膏一敷止痛，全哨将士叹服，奉上军需赏银与备用止血生肌药水！',
            failOutcomeText: '侦察兵伤口妥善包扎，哨站奉上丰厚谢银与备用止血药水。'
          },
          {
            id: 'v19_q07_s4_c3_nature_share_hundred_herb_formula',
            label: '与艾莉亚合编《夏夜无损采药录》，获赠珍品百草归元露。',
            skill: '自然',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_07_completed', 'gentle_firefly_alchemy_adopted'],
            factionDeltas: { emerald_circle_druids: 20, wayfarer_guild: 10 },
            xpReward: 210,
            goldReward: 110,
            itemRewardId: 'potion_greater_herbal_restorative',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '夏夜河湾流萤成海，艾莉亚将一瓶秘炼百草归元露与酬金交予你珍藏！',
            failOutcomeText: '采药录传遍河湾药铺，你获赠百草归元露与药师酬金。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_08_coaching_post_grey_eared_donkey',
    name: '《四方驿道的灰耳小毛驴》',
    nameEn: 'The Grey-Eared Pack Donkey of the Four-Roads Coaching Post',
    icon: 'icon_boot',
    regionId: 'anchor_high_town',
    factionId: 'wayfarer_guild',
    recommendedLevel: 2,
    tags: ['v19_lifestyle', 'coaching_post', 'horseshoe_forging', 'pack_donkey_90kg', 'trade_caravan'],
    prerequisiteFlags: [],
    linkedQuestIds: ['quest_v19_04_blast_furnace_azure_edge', 'chain_steppe_camel_golden_bridle_pact'],
    yieldsExhibitIds: [],
    settlementRoute: ['anchor_high_town', 'anchor_mill_gorge'],
    unlocksSystemFeature: 'pack_donkey_90kg_companion',
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    lore: '在官道车马大驿站救治跛脚行商小毛驴、喂饱蜜燕麦精料，赴高炉锻打防滑马蹄铁钉掌，正式解锁 +90kg 随行驮驴跑商伙伴！',
    collapsibleChronicleZh: '年迈行商老托马斯告老归乡前，最牵挂陪他翻山越岭八年的灰耳小毛驴“麦芽”。在集镇四方官道车马大驿站马厩替它挑出嵌蹄尖石敷膏、喂上蜜燕麦精料，再亲赴高炉铁砧打一副精铁防滑马蹄铁，这头温顺坚韧的小毛驴便能替队伍稳稳背负 +90kg 行囊走遍天下陡坡泥路。',
    questRewardSummary: {
      totalGoldGp: 265,
      rewardItemIds: [
        'potion_pet_wound_gentle_balm',
        'sweet_clover_oats_fodder_bag',
        'hardware_forged_horseshoes',
        'pack_donkey',
        'ms_royal_highway_express_pass',
        'cloak_common_wayfarer_short_cloak'
      ]
    },
    crossQuestHooks: [
      {
        sourceChainId: 'quest_v19_04_blast_furnace_azure_edge',
        requiredFlag: 'v19_q04_1380c_steel_smelted',
        targetStageId: 'v19_q08_s3_forge_nonslip_iron_horseshoes',
        dcDelta: -2,
        note: '你已谙熟高炉控温与铁砧锤法，锻打防滑蹄铁信手拈来。'
      }
    ],
    startStageId: 'v19_q08_s1_treat_limping_donkey_at_coaching_post',
    stages: [
      {
        id: 'v19_q08_s1_treat_limping_donkey_at_coaching_post',
        title: '官驿马厩的跛脚灰耳驴',
        hudTrackerSummaryZh: '在官道车马大驿站马厩救治跛脚灰耳毛驴',
        settlementId: 'anchor_high_town',
        worldPos: { x: 154.0, z: -92.0 },
        npcSpeaker: '老行商托马斯与老驿丞霍顿',
        propKind: 'wagon',
        onSiteVenueId: 'regional_coaching_post_and_stables',
        sceneText: '四方官道车马大驿站干草马厩旁，灰耳小毛驴“麦芽”右前蹄悬空微颤。老行商托马斯眼花手抖不敢挑石，正急得团团转。',
        collapsibleJournalZh: '碎燧石卡在残破旧蹄铁缝里最是钻心。须先轻挠灰耳根令它放松，起出旧钉与碎石，再涂满温和蜂蜡护爪膏消炎止痛。',
        choices: [
          {
            id: 'v19_q08_s1_c1_medicine_extract_flint_apply_balm',
            label: '轻托驴蹄挑出碎燧石，涂满伴侣宠物温和护爪膏包好。',
            skill: '医术',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q08_s2_feed_sweet_clover_oats_fodder',
            setWorldFlags: ['v19_q08_started', 'v19_q08_donkey_hoof_treated'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 115,
            goldReward: 35,
            itemRewardId: 'potion_pet_wound_gentle_balm',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '尖石一出，小毛驴拿灰耳朵蹭你手腕致谢！老托马斯请你去驿站柜台买袋蜜燕麦给它补力气。',
            failOutcomeText: '老驿丞帮着按稳驴肩，你顺利挑出碎石敷上护爪膏。'
          },
          {
            id: 'v19_q08_s1_c2_animal_handling_soothe_grey_ears',
            label: '轻揉小毛驴灰褐耳背安抚，待它温顺抬蹄后无痛卸下破损残铁。',
            skill: '驯兽',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q08_s2_feed_sweet_clover_oats_fodder',
            setWorldFlags: ['v19_q08_started', 'v19_q08_donkey_hoof_treated'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 115,
            goldReward: 35,
            itemRewardId: 'potion_pet_wound_gentle_balm',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '麦芽乖巧不动，清创敷药一气呵成，右前蹄已敢轻轻点地！',
            failOutcomeText: '小毛驴很快安静下来，碎石与残铁顺利清净。'
          },
          {
            id: 'v19_q08_s1_c3_sleight_pull_bent_shoe_nails',
            label: '巧用拔钉钳顺斜角起出三枚锈弯蹄钉，丝毫不伤蹄壁活肉。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q08_s2_feed_sweet_clover_oats_fodder',
            setWorldFlags: ['v19_q08_started', 'v19_q08_donkey_hoof_treated'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 120,
            goldReward: 40,
            itemRewardId: 'potion_pet_wound_gentle_balm',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '霍顿驿丞连赞好手艺，递给你一罐温和护爪膏，催你去柜台添置蜜燕麦精料。',
            failOutcomeText: '锈钉悉数拔净敷好药膏，小毛驴精神渐复。'
          }
        ]
      },
      {
        id: 'v19_q08_s2_feed_sweet_clover_oats_fodder',
        title: '温水拌槽的蜜燕麦草料',
        hudTrackerSummaryZh: '购置上等蜜燕麦草料温水拌槽喂饱小毛驴',
        settlementId: 'anchor_high_town',
        worldPos: { x: 155.0, z: -91.0 },
        npcSpeaker: '老驿丞霍顿',
        propKind: 'trough',
        onSiteVenueId: 'regional_coaching_post_and_stables',
        sceneText: '驿站柜台堆着香气清甜的上等蜜燕麦精制马料袋。老驿丞霍顿笑道：用井温水化开蜜燕麦苜蓿最能帮小毛驴复原元气。',
        collapsibleJournalZh: '车马大驿站特配的蜜燕麦草料掺有甜苜蓿、压扁金燕麦与少许岩盐粒，连走三天陡坡也能保畜力充沛。',
        choices: [
          {
            id: 'v19_q08_s2_c1_animal_handling_warm_mash_feeding',
            label: '在驿站柜台购下蜜燕麦精料，兑温水拌匀端到食槽旁刷毛伴喂。',
            skill: '驯兽',
            dc: 10,
            requiredTag: null,
            nextStageId: 'v19_q08_s3_forge_nonslip_iron_horseshoes',
            setWorldFlags: ['v19_q08_donkey_well_fed'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 125,
            goldReward: 45,
            itemRewardId: 'sweet_clover_oats_fodder_bag',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '麦芽吃得直摇尾巴，只差去铁匠高炉打一副合脚的新防滑蹄铁！',
            failOutcomeText: '小毛驴把一整槽蜜燕麦吃得精光，接着去打制新蹄铁。'
          },
          {
            id: 'v19_q08_s2_c2_nature_add_chamomile_calm_stomach',
            label: '在蜜燕麦草料里添一把甜洋甘菊暖胃驱寒，令小毛驴倍感舒坦。',
            skill: '自然',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q08_s3_forge_nonslip_iron_horseshoes',
            setWorldFlags: ['v19_q08_donkey_well_fed'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 130,
            goldReward: 45,
            itemRewardId: 'sweet_clover_oats_fodder_bag',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '麦芽大口嚼完欢快打了个响鼻，霍顿帮你拓下四只驴蹄的精确尺寸模！',
            failOutcomeText: '草料喂饱拓好蹄寸，你拿着纸模赶往铁匠鼓风高炉。'
          },
          {
            id: 'v19_q08_s2_c3_persuade_postmaster_fodder_discount',
            label: '向老驿丞请教长途喂畜诀窍，获赠一袋备用上等蜜燕麦精料。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q08_s3_forge_nonslip_iron_horseshoes',
            setWorldFlags: ['v19_q08_donkey_well_fed'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 125,
            goldReward: 50,
            itemRewardId: 'sweet_clover_oats_fodder_bag',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '霍顿多送一袋行军蜜燕麦并量准蹄围，指引你去旁边高炉打蹄铁。',
            failOutcomeText: '小毛驴吃饱喝足，你携蹄围尺寸前往铁匠高炉。'
          }
        ]
      },
      {
        id: 'v19_q08_s3_forge_nonslip_iron_horseshoes',
        title: '高炉锻打防滑新蹄铁',
        hudTrackerSummaryZh: '赴铁匠高炉锻打精铁防滑马蹄铁并钉掌',
        settlementId: 'anchor_high_town',
        worldPos: { x: 163.0, z: -95.0 },
        npcSpeaker: '铁匠韩师傅',
        propKind: 'anvil',
        onSiteVenueId: 'town_blacksmith_blast_furnace',
        sceneText: '铁匠高炉红火熊熊。驴蹄比马蹄更窄圆，须依纸模将精铁条烧红弯成窄弧，并在趾端凿出防滑抓地齿槽。',
        collapsibleJournalZh: '烧至橘红在砧角弯出贴合驴蹄的椭圆弧，冲出六枚斜向钉眼并锻出防滑底棱，冷却修平毛刺后冷钉上蹄，分毫不压迫蹄心。',
        choices: [
          {
            id: 'v19_q08_s3_c1_athletics_bend_and_groove_nonslip_shoes',
            label: '在砧角一锤定型窄弧精铁掌，凿出山地防滑齿棱并回驿钉掌！',
            skill: '运动',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q08_s4_unlock_90kg_pack_donkey_partner',
            setWorldFlags: ['v19_q08_nonslip_horseshoes_shod'],
            factionDeltas: { copperanvil_dwarves: 10, wayfarer_guild: 10 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'hardware_forged_horseshoes',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '四只精铁防滑蹄铁严丝合缝钉妥，麦芽在青石板上轻快小跑哒哒作响！',
            failOutcomeText: '韩师傅帮你校平钉脚，新防滑蹄铁稳稳装上四蹄。'
          },
          {
            id: 'v19_q08_s3_c2_sleight_precision_nail_angle_clinch',
            label: '精准控制蹄钉外斜角度弯扣锉圆，令小毛驴行走稳健轻盈。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q08_s4_unlock_90kg_pack_donkey_partner',
            setWorldFlags: ['v19_q08_nonslip_horseshoes_shod'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 155,
            goldReward: 60,
            itemRewardId: 'hardware_forged_horseshoes',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '麦芽撒欢绕着驿站院子跑了两圈，欢喜得直蹭你衣角！',
            failOutcomeText: '四蹄新掌钉设稳固，小毛驴恢复了矫健脚力。'
          },
          {
            id: 'v19_q08_s3_c3_investigation_temper_toe_clips_for_slopes',
            label: '在蹄铁前缘加锻双护耳并对齿面局部淬硬，专克高山陡坡。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q08_s4_unlock_90kg_pack_donkey_partner',
            setWorldFlags: ['v19_q08_nonslip_horseshoes_shod', 'v19_q08_slope_grip_enhanced'],
            factionDeltas: { copperanvil_dwarves: 12, wayfarer_guild: 10 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'hardware_forged_horseshoes',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '耐磨抓地的新蹄铁令陡坡难阻其步，老托马斯含笑在马厩前等你交接！',
            failOutcomeText: '加固防滑蹄铁装配完毕，返回马厩向老托马斯复命。'
          }
        ]
      },
      {
        id: 'v19_q08_s4_unlock_90kg_pack_donkey_partner',
        title: '九十公斤随行驮驴伙伴',
        hudTrackerSummaryZh: '系妥双侧货篓解锁90公斤随行驮驴伙伴',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 1.0, z: -2.0 },
        npcSpeaker: '老行商托马斯与灰耳驮驴“麦芽”',
        propKind: 'wagon',
        onSiteVenueId: 'regional_coaching_post_and_stables',
        sceneText: '小毛驴“麦芽”背上稳稳搭好双侧皮革大货篓、行军卷毯与黄铜小铃铛。老托马斯郑重将缰绳交到你手中，托你带它继续看遍四海山水！',
        collapsibleJournalZh: '灰耳行商驮驴无视高山陡坡与泥泞野路减速，直接为队伍提升 +90kg 随行负重上限与跨城跑商收益。一声清脆铜铃响，四方驿道从此多了一位最忠实可靠的长耳旅伴。',
        choices: [
          {
            id: 'v19_q08_s4_c1_animal_handling_accept_pack_donkey_partner',
            label: '系妥双侧皮革货篓与铜铃接过缰绳，正式与 +90kg 灰耳行商驮驴结伴远行！',
            skill: '驯兽',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_08_completed', 'mount_pack_donkey_90kg_unlocked'],
            factionDeltas: { wayfarer_guild: 20 },
            xpReward: 210,
            goldReward: 125,
            itemRewardId: 'pack_donkey',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '铜铃清响，灰耳小毛驴“麦芽”正式加入队伍（+90kg 随行负重与跑商加成解锁），老托马斯更赠你跑商本金！',
            failOutcomeText: '小毛驴亲昵跟在你身侧，+90kg 灰耳行商驮驴伙伴正式解锁！'
          },
          {
            id: 'v19_q08_s4_c2_persuade_pledge_retiree_dividend',
            label: '奉上养老安家礼金并约好每季捎信报平安，获赠王家大道驿车通票。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_08_completed', 'mount_pack_donkey_90kg_unlocked'],
            factionDeltas: { wayfarer_guild: 22, sunken_bell_abbey: 8 },
            xpReward: 215,
            goldReward: 120,
            itemRewardId: 'ms_royal_highway_express_pass',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老托马斯感动落泪，除将 +90kg 灰耳驮驴托付于你外，还将王家大道四轮驿车通票一并相赠！',
            failOutcomeText: '老托马斯欣慰挥手告别，灰耳驮驴（+90kg）与驿车通票归你所有。'
          },
          {
            id: 'v19_q08_s4_c3_insight_pack_camp_cookware_saddlebags',
            label: '按秘传配重法在左右货篓均衡码放备用炊具与油布，整装待发。',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_08_completed', 'mount_pack_donkey_90kg_unlocked'],
            factionDeltas: { wayfarer_guild: 20 },
            xpReward: 210,
            goldReward: 130,
            itemRewardId: 'cloak_common_wayfarer_short_cloak',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '左右货篓稳如泰山，+90kg 灰耳驮驴昂首迈步，老托马斯再赠一件挡尘羊毛短斗篷！',
            failOutcomeText: '货篓配重妥当，+90kg 灰耳行商驮驴与旅人短斗篷正式入队。'
          }
        ]
      }
    ]
  }
];

/* ============================================================================
 * 3. INSTANTIATION & GLOBAL_CONTENT_REGISTRY REGISTRATION
 * ========================================================================== */

export const QUEST_CHAINS_GROUP_A = Object.freeze(
  RAW_QUEST_CHAIN_CONFIGS_A.map((cfg) => new InterlockingQuestChainGraph(cfg))
);

export const QUEST_CHAINS_GROUP_A_BY_ID = Object.freeze(
  Object.fromEntries(QUEST_CHAINS_GROUP_A.map((chain) => [chain.id, chain]))
);

export function registerQuestChainsGroupA(registry = GLOBAL_CONTENT_REGISTRY) {
  if (!registry || typeof registry.registerQuestChain !== 'function') {
    throw new Error('[MultiStageQuestChainsA] Invalid WorldContentRegistry passed to registerQuestChainsGroupA');
  }
  for (const chain of QUEST_CHAINS_GROUP_A) {
    registry.registerQuestChain(chain);
  }
  return QUEST_CHAINS_GROUP_A;
}

// Auto-register all 10 Group-A Interlocking Quest Chains into GLOBAL_CONTENT_REGISTRY
registerQuestChainsGroupA(GLOBAL_CONTENT_REGISTRY);

/* ============================================================================
 * 3B. V18 RETROFITTED SAGA THREAD BINDINGS & CROSS-QUEST ECHOES FOR EXISTING 14 GROUP-A CHAINS
 * ========================================================================== */

export const GROUP_A_RETROFIT_SAGA_AND_ECHOES = Object.freeze({
  chain_coldiron_conspiracy: {
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    crossQuestEchoes: [
      {
        id: 'echo_coldiron_mimic_vault_swap',
        stageIndex: 2,
        targetStageId: 'coldiron_s3_ironthorn_vault',
        whenCompletedQuests: ['quest_v18_06_mimic_syndicate_and_tax_vault'],
        whenSagaThreads: ['saga_04_greysail_mimic_smuggling_case'],
        dcDelta: -2,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】你一眼认出暗窖墙角有两口冷铁银箱的箱缝正微微呼吸——这分明与灰港宝箱怪掉包案同出一源！',
        bonusChoiceBranch: {
          id: 'coldiron_s3_echo_mimic_whistle_expose',
          label: '【前尘回响：宝箱怪奇案】吹响船匠窖缴获的低频骨哨并抛撒咸鱼干，当场令伪装银箱长脚现形震慑押箱私兵！',
          skill: '巧手',
          dc: 11,
          requiredTag: null,
          nextStageId: 'coldiron_s4_copperanvil_assay',
          setWorldFlags: ['coldiron_vault_mimic_exposed', 'coldiron_smuggler_manifest_seized'],
          factionDeltas: { wayfarer_guild: 16, border_wardens: 12 },
          xpReward: 185,
          goldReward: 80,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '两口重箱咔哒探出橘红蟹螯夹断私兵长戟，押箱私兵魂飞魄散跪地献出全本冷铁走私底账！'
        }
      }
    ]
  },
  chain_greyhaven_customs: {
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    crossQuestEchoes: [
      {
        id: 'echo_greyhaven_customs_living_lock_witness',
        stageIndex: 3,
        targetStageId: 'greyhaven_s4_harbor_tribunal',
        whenCompletedQuests: ['quest_v18_06_mimic_syndicate_and_tax_vault'],
        whenSagaThreads: ['saga_04_greysail_mimic_smuggling_case'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】官复原职的贾尔斯总巡牵着税库公务防盗小宝箱怪亲自出庭为你作证，满堂走私商无从抵赖！',
        bonusChoiceBranch: {
          id: 'greyhaven_s4_echo_mimic_warden_verdict',
          label: '【前尘回响：活锁新政】请贾尔斯总巡放出公务缉私宝箱犬当庭嗅出夹舱密银，一锤定音肃清港务贪腐！',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['greyhaven_tribunal_clean_sweep', 'greyhaven_mimic_customs_integrated'],
          factionDeltas: { wayfarer_guild: 20, border_wardens: 14 },
          xpReward: 240,
          goldReward: 140,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '小宝箱怪精准咬住贪官藏在靴筒里的铅封密账，全场欢声雷动，灰港海关风气焕然一新！'
        }
      }
    ]
  },
  chain_copperanvil_schism: {
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    crossQuestEchoes: [
      {
        id: 'echo_copperanvil_balthazar_masonry_unity',
        stageIndex: 3,
        targetStageId: 'schism_s4_oathanvil_verdict',
        whenCompletedQuests: ['quest_v18_04_guild_orichalcum_promotion_chronicle', 'quest_v18_01_sunken_golden_country_feast'],
        whenSagaThreads: ['saga_10_dungeon_cleaner_unmovable_brick_cipher'],
        dcDelta: -2,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】拉格娜宗师展开你在五层石匠行会厅寻获的《巴尔萨泽自愈砌体总图》，先祖营造训诫令罢工工匠与长老齐齐肃立！',
        bonusChoiceBranch: {
          id: 'schism_s4_echo_architect_keystone_arbitration',
          label: '【前尘回响：营造密码】高举五层初代营造司燕尾拱心石信物，以“承重基石缺一不可”之训促成炉工与宗族和解！',
          skill: '游说',
          dc: 11,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['copperanvil_schism_healed_by_balthazar_code'],
          factionDeltas: { copperanvil_dwarves: 22, wayfarer_guild: 14 },
          xpReward: 245,
          goldReward: 130,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '先祖巴尔萨泽的营造圣物令两派矮人热泪相拥，八号高炉重燃冲天赤焰！'
        }
      }
    ]
  },
  chain_windmill_ergot: {
    sagaThreadId: 'saga_01_golden_country_chef',
    crossQuestEchoes: [
      {
        id: 'echo_windmill_golden_country_seed_relief',
        stageIndex: 2,
        targetStageId: 'ergot_s3_final_harvest_rite',
        whenCompletedQuests: ['quest_v18_01_sunken_golden_country_feast'],
        whenSagaThreads: ['saga_01_golden_country_chef'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】五层黄金乡雷蒙总厨与森西捎来的抗病地热金穗麦良种恰解农庄燃眉之急！',
        bonusChoiceBranch: {
          id: 'ergot_s3_echo_plant_golden_country_wheat',
          label: '【前尘回响：黄金乡麦种】焚毁全部染毒旧麦，免费播撒五层黄金乡免疫银锈病的甘露金穗麦新种！',
          skill: '医术',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['windmill_ergot_cured_by_golden_wheat'],
          factionDeltas: { emerald_circle_druids: 20, wayfarer_guild: 16, sunken_bell_abbey: 12 },
          xpReward: 235,
          goldReward: 120,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '黄金乡地热麦种三日发芽、穗粒金黄饱满，风车农庄不但渡过粮荒更迎来百年未有之丰年！'
        }
      }
    ]
  },
  chain_tollgate_mutiny: {
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    crossQuestEchoes: [
      {
        id: 'echo_tollgate_roland_veteran_spirit',
        stageIndex: 3,
        targetStageId: 'mutiny_s4_drawbridge_resolution',
        whenCompletedQuests: ['quest_v18_05_living_armor_wedding_ring_homecoming'],
        whenSagaThreads: ['saga_03_living_armor_old_veteran'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】哗变戍卒一见你手中三号哨所老兵罗兰地陷四十年犹守东廊的缺角橡叶肩章，无不羞愧垂枪落泪！',
        bonusChoiceBranch: {
          id: 'mutiny_s4_echo_roland_pauldron_rally',
          label: '【前尘回响：老兵归途】高举罗兰伍长缺角橡叶肩章宣讲三号哨所守门四十年忠烈事迹，感召全关将士卸甲归心！',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['tollgate_mutiny_quelled_by_roland_example'],
          factionDeltas: { border_wardens: 24, wayfarer_guild: 12 },
          xpReward: 240,
          goldReward: 125,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '铁索吊桥轰然放下，哗变士兵齐齐跪地痛哭立誓效仿罗兰前辈死守北疆，克扣军饷贪官当场伏法！'
        }
      }
    ]
  },
  chain_crowncrag_bellringer: {
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    crossQuestEchoes: [
      {
        id: 'echo_bellringer_linus_aqueduct_map',
        stageIndex: 1,
        targetStageId: 'bell_s2_backalley_foundry',
        whenCompletedQuests: ['quest_v18_04_guild_orichalcum_promotion_chronicle'],
        whenSagaThreads: ['saga_09_slime_aqueduct_purification_project'],
        dcDelta: -2,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】水务司丞莱纳斯的翠玉史莱姆暗渠监测网早已锁定了暗巷铜铺偷排紫焰重金属残渣的支管！',
        bonusChoiceBranch: {
          id: 'bell_s2_echo_slime_conduit_ambush',
          label: '【前尘回响：净水暗渠】顺莱纳斯标注的净水史莱姆巡检涵洞奇袭紫焰坩埚后室，人赃并获夺回钟舌母模！',
          skill: '隐匿',
          dc: 11,
          requiredTag: null,
          nextStageId: 'bell_s3_shattered_barrow',
          setWorldFlags: ['bell_foundry_raided_via_slime_aqueduct'],
          factionDeltas: { sunken_bell_abbey: 16, border_wardens: 12 },
          xpReward: 175,
          goldReward: 70,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '你们自清澈暗渠无声跃出，邪教铸匠未及毁模便束手就擒！'
        }
      }
    ]
  },
  chain_inquisitor_prisoner: {
    sagaThreadId: 'saga_01_golden_country_chef',
    crossQuestEchoes: [
      {
        id: 'echo_prisoner_golden_country_asylum',
        stageIndex: 3,
        targetStageId: 'gaol_s4_cipher_sanctuary',
        whenCompletedQuests: ['quest_v18_01_sunken_golden_country_feast'],
        whenSagaThreads: ['saga_01_golden_country_chef'],
        dcDelta: -2,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】同样遭受过王廷冤屈的五层黄金乡雷蒙老御厨早已备好温暖客房，愿接纳这位无名良知证人！',
        bonusChoiceBranch: {
          id: 'gaol_s4_echo_escort_to_golden_country',
          label: '【前尘回响：黄金乡庇护】通过升降捷径将证人秘密送往迷宫五层沉没黄金乡田庄，在魔导晴空下永绝秘审司追杀！',
          skill: '隐匿',
          dc: 11,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['gaol_witness_safe_in_golden_country'],
          factionDeltas: { border_wardens: 18, sunken_bell_abbey: 16 },
          xpReward: 240,
          goldReward: 120,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '证人在五层金穗麦田端起雷蒙亲煮的压惊热汤，秘审司黑手再也无法触及这片地下桃源！'
        }
      }
    ]
  },
  chain_missing_caravan_guards: {
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    crossQuestEchoes: [
      {
        id: 'echo_caravan_guards_snowball_camel_aid',
        stageIndex: 2,
        targetStageId: 'escort_s3_frostridge_holdout',
        whenCompletedQuests: ['quest_v18_09_almiraj_blizzard_and_camel_bell'],
        whenSagaThreads: ['saga_08_almiraj_courier_camel_blizzard_rescue'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】低沉浑厚的八斤青铜母铃穿透冰缝风雪——一角兔“雪团”与图雅的双峰重驼救援队闻讯赶来接应！',
        bonusChoiceBranch: {
          id: 'escort_s3_echo_almiraj_camel_extraction',
          label: '【前尘回响：金角驼铃】由荣誉信使一角兔“雪团”探明冰缝暗桥，以双峰重驼暖毡将最后两名押运伤员全须全尾接回！',
          skill: '察觉',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['frostridge_guards_rescued_by_snowball_caravan'],
          factionDeltas: { border_wardens: 20, wayfarer_guild: 18 },
          xpReward: 230,
          goldReward: 130,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '重驼稳驮伤员踏雪凯旋，热酥油茶救回两命，南北商队人人传颂金角驼铃之威！'
        }
      }
    ]
  },
  chain_guild_charter_election: {
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    crossQuestEchoes: [
      {
        id: 'echo_election_orichalcum_endorsement',
        stageIndex: 3,
        targetStageId: 'election_s4_greyhaven_ballot',
        whenCompletedQuests: ['quest_v18_04_guild_orichalcum_promotion_chronicle'],
        whenSagaThreads: ['saga_09_slime_aqueduct_purification_project'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】当你胸佩百年一遇的“神代山铜级”淡金纹章步入会馆唱票席时，全场行商执事起立致敬！',
        bonusChoiceBranch: {
          id: 'election_s4_echo_orichalcum_veto_corruption',
          label: '【前尘回响：神代山铜】行使山铜级传奇冒险团最高督察票，当众罢黜黑金贿选派并确立清流新宪！',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['guild_election_won_by_orichalcum_prestige'],
          factionDeltas: { wayfarer_guild: 26, border_wardens: 12 },
          xpReward: 255,
          goldReward: 160,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '山铜一票定乾坤，清流执事全票当选，灰铁商盟与冒险者总会实现史无前例的廉洁共治！'
        }
      }
    ]
  },
  chain_ancestral_anvil_relight: {
    sagaThreadId: 'saga_01_golden_country_chef',
    crossQuestEchoes: [
      {
        id: 'echo_anvil_senshi_iron_wok_ember',
        stageIndex: 3,
        targetStageId: 'anvil_s4_stonemill_masterwork',
        whenCompletedQuests: ['quest_v18_01_sunken_golden_country_feast'],
        whenSagaThreads: ['saga_01_golden_country_chef'],
        dcDelta: -2,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】矮人料理师森西特意从二层水车屋赶来，献出一块经百年魔物油脂与地脉薪火浸润的祖传玄铁锅芯助锻！',
        bonusChoiceBranch: {
          id: 'anvil_s4_echo_forge_with_senshi_hearth_coal',
          label: '【前尘回响：岩炉匠心】将森西的百年养锅火种投入先祖余烬炉，锻出兼具破魔锋芒与烟火温润的传世神兵！',
          skill: '巧手',
          dc: 11,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['masterwork_legendary_reforging_unlocked', 'ancestral_anvil_blessed_by_senshi'],
          factionDeltas: { copperanvil_dwarves: 22, wayfarer_guild: 16 },
          xpReward: 260,
          goldReward: 150,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '金红炉火化作澄澈琥珀色，大师级传奇重铸工艺全面解锁，森西更在炉边烤起喷香龙肋犒劳众匠！'
        }
      }
    ]
  },
  chain_companion_kallen_ashbanner_oath: {
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    crossQuestEchoes: [
      {
        id: 'echo_kallen_caius_and_roland_oath_epiphany',
        stageIndex: 2,
        targetStageId: 'kallen_s3_ashbanner_ridge_verdict',
        whenCompletedQuests: [
          'quest_v18_03_seventh_general_dullahan_requiem',
          'quest_v18_05_living_armor_wedding_ring_homecoming'
        ],
        whenSagaThreads: [
          'saga_06_dullahan_seventh_general_oath',
          'saga_03_living_armor_old_veteran'
        ],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】卡伦手握白百合团长凯乌斯的银徽与三号哨所罗兰老兵的橡叶章，目光澄澈坚定——他已从两代无名守夜人身上彻底领悟誓言真谛！',
        bonusChoiceBranch: {
          id: 'kallen_s3_echo_true_nightwatch_vow',
          label: '【前尘回响：百年守夜】卡伦当庭举起白百合遗徽与四层橡叶章立论：“誓言从不在权贵伪印，而在身后万家麦田！”',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['kallen_ashbanner_exonerated', 'kallen_true_guardian_awakened'],
          factionDeltas: { border_wardens: 26, sunken_bell_abbey: 18 },
          companionMilestone: {
            companionId: 'kallen_oathbreaker',
            status: 'completed',
            outcomeBranch: 'redeemed_true_nightwatch_commander',
            approvalDelta: 20
          },
          xpReward: 280,
          goldReward: 140,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '全校场三千边军齐齐拔剑叩盾呼应！伪印监军哑口伏罪，卡伦洗尽“断誓者”屈辱，觉醒为真正的守夜圣骑统领！'
        }
      }
    ]
  },
  chain_companion_thorin_clockwork_titan_vein: {
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    crossQuestEchoes: [
      {
        id: 'echo_thorin_hoshino_escapement_fusion',
        stageIndex: 2,
        targetStageId: 'thorin_s3_titan_core_reclamation',
        whenCompletedQuests: ['quest_v18_02_otherworlder_astrolabe_covenant', 'quest_v18_04_guild_orichalcum_promotion_chronicle'],
        whenSagaThreads: ['saga_02_otherworlder_hoshino_pocketwatch', 'saga_10_dungeon_cleaner_unmovable_brick_cipher'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】索林将异界学者星野的 19 石双金属温度补偿擒纵原理与巴尔萨泽燕尾榫结构融会贯通，彻底攻克泰坦主簧过热难题！',
        bonusChoiceBranch: {
          id: 'thorin_s3_echo_hoshino_balthazar_hybrid_core',
          label: '【前尘回响：异界擒纵术】索林以星野无魔力双金属摆轮改造发条泰坦主簧，零魔耗稳固整条铜须祖脉！',
          skill: '巧手',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['thorin_titan_vein_reclaimed', 'thorin_master_horologist_forged'],
          factionDeltas: { copperanvil_dwarves: 26, wayfarer_guild: 16 },
          companionMilestone: {
            companionId: 'thorin_copperbeard',
            status: 'completed',
            outcomeBranch: 'otherworld_clockwork_grand_artificer',
            approvalDelta: 20
          },
          xpReward: 280,
          goldReward: 155,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '发条巨神发出如银壳怀表般精准悦耳的轰鸣稳稳托起矿脉穹顶，铜须宗族荣光再现尘寰！'
        }
      }
    ]
  },
  chain_steppe_camel_golden_bridle_pact: {
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    crossQuestEchoes: [
      {
        id: 'echo_steppe_camel_snowball_courier_alliance',
        stageIndex: 2,
        targetStageId: 'steppe_s3_khanate_grand_caravan_charter',
        whenCompletedQuests: ['quest_v18_09_almiraj_blizzard_and_camel_bell'],
        whenSagaThreads: ['saga_08_almiraj_courier_camel_blizzard_rescue'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】戴着纯金胡萝卜勋章的一角兔“雪团”蹦上汗帐盟桌，巴图老驼头撞响八斤青铜母铃为你们高歌请功！',
        bonusChoiceBranch: {
          id: 'steppe_s3_echo_golden_horn_mother_bell_charter',
          label: '【前尘回响：雪山奇迹】将“一角兔领航与八斤母铃风雪搜救律”正式并入万驼盟书，永久贯通地表雪原与五层黄金乡驼道！',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['steppe_camel_pact_sealed', 'transcontinental_snowball_camel_grid'],
          factionDeltas: { wayfarer_guild: 24, border_wardens: 16 },
          xpReward: 270,
          goldReward: 165,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '金铃汗国全体驼头举碗欢呼，双峰重驼（+105kg 负重）终生向你们小队免费开放最高等级护航！'
        }
      }
    ]
  },
  chain_greysail_freeport_siren_armada: {
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    crossQuestEchoes: [
      {
        id: 'echo_greysail_recovered_mimic_gold_fleet',
        stageIndex: 2,
        targetStageId: 'greysail_s3_maritime_free_trade_accord',
        whenCompletedQuests: ['quest_v18_06_mimic_syndicate_and_tax_vault'],
        whenSagaThreads: ['saga_04_greysail_mimic_smuggling_case'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】因你此前从巨钳寄居宝箱王背上追回了整整三万金镑被窃税银，灰港海事庭护航经费充沛无比！',
        bonusChoiceBranch: {
          id: 'greysail_s3_echo_fund_convoy_with_mimic_vault_silver',
          label: '【前尘回响：追赃巨款】拨出宝箱怪奇案追回的海事赏金组建“活锁武装护航快舰队”，令海陆自由通商盟契满票通过！',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['greysail_armada_crisis_resolved', 'greysail_mimic_funded_convoy'],
          factionDeltas: { wayfarer_guild: 26, border_wardens: 16 },
          xpReward: 275,
          goldReward: 175,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '每艘护航商船金库皆配有一只忠心耿耿的防盗小宝箱怪，黑帆水鬼登船即被夹断手腕，南海商路空前繁荣！'
        }
      }
    ]
  }
});

// Attach retrofitted sagaThreadId and crossQuestEchoes onto existing Group-A instances cleanly
for (const chain of QUEST_CHAINS_GROUP_A) {
  const retro = GROUP_A_RETROFIT_SAGA_AND_ECHOES[chain.id];
  if (retro) {
    if (!chain.sagaThreadId && retro.sagaThreadId) {
      chain.sagaThreadId = retro.sagaThreadId;
    }
    if ((!Array.isArray(chain.crossQuestEchoes) || chain.crossQuestEchoes.length === 0) && Array.isArray(retro.crossQuestEchoes)) {
      chain.crossQuestEchoes = retro.crossQuestEchoes.map((e) => ({
        ...e,
        bonusChoiceBranch: e.bonusChoiceBranch ? { ...e.bonusChoiceBranch } : null
      }));
    }
  }
}

/**
 * 评估跨任务与跨 12 条群像因果线（saga_01 ~ saga_12）的遥相呼应修正与额外分支解锁
 * 支持 Group A 与 Group B 全部 38 条长线任务链。
 */
export function evaluateCrossQuestEchoModifiers(
  questId,
  stageIndex = 0,
  completedQuests = [],
  sagaSnapshot = null
) {
  const chain =
    GLOBAL_CONTENT_REGISTRY.questChains.get(questId) ||
    QUEST_CHAINS_GROUP_A_BY_ID[questId] ||
    null;

  if (!chain) {
    return {
      ok: false,
      questId,
      reason: `未找到任务链：${questId}`,
      activeEchoes: [],
      totalDcDelta: 0,
      grantsAdvantage: false,
      echoDialoguesZh: [],
      unlockedEchoChoices: []
    };
  }

  let resolvedIndex = typeof stageIndex === 'number' ? stageIndex : -1;
  let stage = null;
  if (typeof stageIndex === 'number') {
    stage = chain.stages[stageIndex] || null;
  } else if (typeof stageIndex === 'string') {
    resolvedIndex = chain.stages.findIndex((s) => s.id === stageIndex);
    stage = resolvedIndex >= 0 ? chain.stages[resolvedIndex] : null;
  }

  // Normalize completedQuests into a fast lookup Set
  const completedSet = new Set();
  if (completedQuests instanceof Set) {
    for (const k of completedQuests) completedSet.add(k);
  } else if (Array.isArray(completedQuests)) {
    for (const k of completedQuests) completedSet.add(k);
  } else if (completedQuests && typeof completedQuests === 'object') {
    for (const [k, v] of Object.entries(completedQuests)) {
      if (v) completedSet.add(k);
    }
  }

  // Normalize sagaSnapshot into Map<sagaId, { visitedCount, status }>
  const sagaProgressMap = new Map();
  if (sagaSnapshot && typeof sagaSnapshot === 'object') {
    if (Array.isArray(sagaSnapshot.threads)) {
      for (const t of sagaSnapshot.threads) {
        if (t && t.threadId) {
          sagaProgressMap.set(t.threadId, {
            visitedCount: Number(t.visitedCount ?? (t.visitedNodeOrder?.length || 0)),
            status: t.status || 'undiscovered'
          });
        }
      }
    } else {
      for (const [sid, val] of Object.entries(sagaSnapshot)) {
        if (val && typeof val === 'object') {
          sagaProgressMap.set(sid, {
            visitedCount: Number(val.visitedCount ?? 1),
            status: val.status || 'in_progress'
          });
        } else if (val) {
          sagaProgressMap.set(sid, { visitedCount: 5, status: 'completed' });
        }
      }
    }
  }

  const candidateRules = [
    ...(Array.isArray(chain.crossQuestEchoes) ? chain.crossQuestEchoes : []),
    ...(stage && Array.isArray(stage.crossQuestEchoes) ? stage.crossQuestEchoes : [])
  ];

  const activeEchoes = [];
  for (const rule of candidateRules) {
    if (!rule) continue;
    const stageMatch =
      (rule.stageIndex === undefined || rule.stageIndex === null || rule.stageIndex === resolvedIndex) &&
      (!rule.targetStageId || !stage || rule.targetStageId === stage.id);
    if (!stageMatch) continue;

    const questMatch =
      Array.isArray(rule.whenCompletedQuests) &&
      rule.whenCompletedQuests.some(
        (qid) => completedSet.has(qid) || completedSet.has(`${qid}_completed`)
      );

    const sagaMatch =
      Array.isArray(rule.whenSagaThreads) &&
      rule.whenSagaThreads.some((sid) => {
        const sp = sagaProgressMap.get(sid);
        return Boolean(
          (sp && (sp.visitedCount > 0 || sp.status === 'completed')) ||
            completedSet.has(`${sid}_completed`) ||
            completedSet.has(`${sid}_started`)
        );
      });

    if (questMatch || sagaMatch) {
      activeEchoes.push(rule);
    }
  }

  // Automatic ambient resonance if chain.sagaThreadId itself is completed in sagaSnapshot
  let ambientSagaNote = null;
  if (chain.sagaThreadId) {
    const sp = sagaProgressMap.get(chain.sagaThreadId);
    if (sp && sp.status === 'completed' && activeEchoes.length === 0) {
      ambientSagaNote = `群像因果线${chain.sagaThreadId}已圆满收束，沿途人物对你倍感信赖。`;
    }
  }

  const totalDcDelta =
    activeEchoes.reduce((sum, e) => sum + Number(e.dcDelta || 0), 0) +
    (ambientSagaNote ? -1 : 0);
  const grantsAdvantage = activeEchoes.some((e) => Boolean(e.grantsAdvantage));
  const echoDialoguesZh = [
    ...activeEchoes.map((e) => e.echoDialogueZh).filter(Boolean),
    ...(ambientSagaNote ? [ambientSagaNote] : [])
  ];
  const unlockedEchoChoices = activeEchoes
    .map((e) => e.bonusChoiceBranch)
    .filter(Boolean)
    .map((ch) => ({ ...ch, isCrossQuestEchoBranch: true }));

  return {
    ok: true,
    questId: chain.id,
    questName: chain.name,
    stageIndex: resolvedIndex,
    stageId: stage ? stage.id : null,
    sagaThreadId: chain.sagaThreadId || null,
    activeEchoes,
    totalDcDelta,
    grantsAdvantage,
    echoDialoguesZh,
    unlockedEchoChoices
  };
}


/* ============================================================================
 * 4. UNIFIED QUEST CHAIN EXECUTION ENGINE
 *    Capable of running ANY registered QuestChainGraphBase chain (Group A, B,
 *    or custom), evaluating prerequisiteFlags & crossQuestHooks, rolling D&D 5e
 *    checks, matching race/class requiredTag branches, unlocking Masterwork
 *    Legendary Reforging, and feeding exhibits straight into DeductionBoard!
 * ========================================================================== */

export class QuestChainExecutionEngine {
  constructor({
    registry = GLOBAL_CONTENT_REGISTRY,
    deductionBoard = null,
    narrativeDirector = null,
    factionSimulator = null,
    worldFlags = {},
    factionStandings = {},
    seed = 'cinder-crown-quest-engine-v7',
    autoTriggerEmergence = true
  } = {}) {
    this.registry = registry || GLOBAL_CONTENT_REGISTRY;
    this.narrativeDirector = narrativeDirector || null;
    this.factionSimulator =
      factionSimulator || narrativeDirector?.factionSimulator || GLOBAL_FACTION_WORLD_SIMULATOR;
    this.deductionBoard = deductionBoard || narrativeDirector?.deductionBoard || null;
    this.roller = narrativeDirector?.roller || new DiceRoller(seed);
    this.autoTriggerEmergence = Boolean(autoTriggerEmergence);

    this.worldFlags = narrativeDirector?.worldFlags || { ...worldFlags };
    if (narrativeDirector && worldFlags) {
      Object.assign(this.worldFlags, worldFlags);
    }

    this.factionStandings = narrativeDirector?.factionStanding || {
      wayfarer_guild: 10,
      sunken_bell_abbey: 0,
      border_wardens: 5,
      cinder_crown_cabal: -20,
      ...factionStandings
    };

    this.chainRuntimeStates = new Map();
    this.partyGoldEarned = 0;
    this.partyXpEarned = 0;
    this.grantedItemIds = [];
    this.discoveredExhibitIds = [];
    this.unlockedCraftingTiers = {
      masterworkLegendaryReforging: false
    };
    this.completedChainIds = new Set();
    this.claimedStageRewardKeys = new Set();
    this.executionHistory = [];
  }

  /**
   * Look up any registered QuestChainGraphBase chain from GLOBAL_CONTENT_REGISTRY.
   */
  getChain(chainId) {
    return this.registry.questChains.get(chainId) || QUEST_CHAINS_GROUP_A_BY_ID[chainId] || null;
  }

  getAllRegisteredChains() {
    return Array.from(this.registry.questChains.values());
  }

  /**
   * Evaluate chain-level prerequisiteFlags against current worldFlags.
   */
  evaluatePrerequisites(chainId) {
    const chain = this.getChain(chainId);
    if (!chain) {
      return { ok: false, unlocked: false, missingFlags: [], reason: `未录在册的悬案卷宗：${chainId}` };
    }
    const prereqs = Array.isArray(chain.prerequisiteFlags) ? chain.prerequisiteFlags : [];
    const missingFlags = prereqs.filter((flag) => !this.worldFlags[flag]);
    return {
      ok: true,
      chainId: chain.id,
      unlocked: missingFlags.length === 0,
      requiredFlags: [...prereqs],
      missingFlags
    };
  }

  /**
   * Evaluate active crossQuestHooks targeting a chain (and optional specific stageId),
   * computing situational DC modifiers and cross-chain narrative reactivity notes.
   */
  evaluateCrossQuestHooks(chainId, stageId = null) {
    const chain = this.getChain(chainId);
    if (!chain) return { activeHooks: [], totalDcDelta: 0, notes: [] };

    const hooks = Array.isArray(chain.crossQuestHooks) ? chain.crossQuestHooks : [];
    const activeHooks = hooks.filter((h) => {
      if (!h || !h.requiredFlag) return false;
      if (!this.worldFlags[h.requiredFlag]) return false;
      if (stageId && h.targetStageId && h.targetStageId !== stageId) return false;
      return true;
    });

    const stageIdx = stageId ? chain.stages.findIndex((s) => s.id === stageId) : 0;
    const sagaSnap =
      this.narrativeDirector && typeof this.narrativeDirector.getSagaGraphSnapshot === 'function'
        ? this.narrativeDirector.getSagaGraphSnapshot()
        : null;
    const echoMods = evaluateCrossQuestEchoModifiers(
      chain.id,
      stageIdx >= 0 ? stageIdx : stageId,
      new Set([...this.completedChainIds, ...Object.keys(this.worldFlags).filter((k) => this.worldFlags[k])]),
      sagaSnap
    );

    const totalDcDelta =
      activeHooks.reduce((acc, h) => acc + Number(h.dcDelta || 0), 0) +
      Number(echoMods.totalDcDelta || 0);
    const notes = [
      ...activeHooks.map((h) => h.note).filter(Boolean),
      ...(echoMods.echoDialoguesZh || [])
    ];

    return {
      activeHooks,
      activeEchoes: echoMods.activeEchoes || [],
      unlockedEchoChoices: echoMods.unlockedEchoChoices || [],
      totalDcDelta,
      grantsAdvantage:
        activeHooks.some((h) => Boolean(h.grantsAdvantage)) || Boolean(echoMods.grantsAdvantage),
      notes
    };
  }

  /**
   * Check whether an actor satisfies a choice's requiredTag (race, subrace, class, dialogueTag, or worldFlag).
   */
  actorSatisfiesTag(actor, requiredTag) {
    if (!requiredTag) return true;
    const cleanTag = String(requiredTag).replace(/^\[|\]$/g, '').trim();
    if (!cleanTag) return true;

    // Allow worldFlags to satisfy tag-gated cross-quest choices as well
    if (this.worldFlags[cleanTag] || this.worldFlags[requiredTag]) {
      return true;
    }

    if (!actor) return false;

    const candidateTokens = new Set();
    const pushToken = (val) => {
      if (!val) return;
      const raw = String(val).trim();
      candidateTokens.add(raw);
      candidateTokens.add(raw.toLowerCase());
      candidateTokens.add(raw.replace(/^\[|\]$/g, '').trim());
    };

    pushToken(actor.race);
    pushToken(actor.raceId);
    pushToken(actor.raceName);
    pushToken(actor.subrace);
    pushToken(actor.subraceId);
    pushToken(actor.classId);
    pushToken(actor.className);
    pushToken(actor.subclassId);
    pushToken(actor.background);

    if (Array.isArray(actor.tags)) actor.tags.forEach(pushToken);
    if (Array.isArray(actor.dialogueTags)) actor.dialogueTags.forEach(pushToken);

    const aliasGroup = CHARACTER_TAG_ALIASES[cleanTag] || [cleanTag, `[${cleanTag}]`];
    return aliasGroup.some((alias) => candidateTokens.has(alias) || candidateTokens.has(String(alias).toLowerCase()));
  }

  /**
   * Start or resume a registered QuestChainGraphBase quest chain.
   */
  startChain(chainId, { ignorePrerequisites = false } = {}) {
    const chain = this.getChain(chainId);
    if (!chain) {
      return { ok: false, reason: `未寻获对应卷宗：${chainId}` };
    }

    const prereqStatus = this.evaluatePrerequisites(chainId);
    if (!prereqStatus.unlocked && !ignorePrerequisites) {
      return {
        ok: false,
        reason: `尚未达成前置时局契机：${prereqStatus.missingFlags.join('、')}`,
        missingFlags: prereqStatus.missingFlags
      };
    }

    let state = this.chainRuntimeStates.get(chain.id);
    if (!state) {
      state = {
        chainId: chain.id,
        title: chain.name,
        status: 'active',
        currentStageId: chain.startStageId,
        visitedStageIds: [chain.startStageId],
        chosenChoiceIds: [],
        yieldedExhibits: [],
        log: []
      };
      this.chainRuntimeStates.set(chain.id, state);
    }

    const stage = chain.getStage(state.currentStageId);
    const crossHooks = this.evaluateCrossQuestHooks(chain.id, state.currentStageId);

    return {
      ok: true,
      chainId: chain.id,
      title: chain.name,
      status: state.status,
      stage,
      crossHooks
    };
  }

  /**
   * Return available choices on the active stage of a chain, annotated with tag eligibility & effective DC.
   */
  getAvailableChoices(chainId, actor = null, { includeLockedTagChoices = false } = {}) {
    const chain = this.getChain(chainId);
    const state = this.chainRuntimeStates.get(chainId);
    if (!chain || !state || state.status !== 'active') return [];

    const stage = chain.getStage(state.currentStageId);
    if (!stage) return [];

    const crossHooks = this.evaluateCrossQuestHooks(chainId, stage.id);

    const combinedChoices = [
      ...stage.choices,
      ...(crossHooks.unlockedEchoChoices || []).filter(
        (ec) => !stage.choices.some((sc) => sc.id === ec.id)
      )
    ];
    const mapped = combinedChoices.map((choice) => {
      const tagUnlocked = !choice.requiredTag || (actor ? this.actorSatisfiesTag(actor, choice.requiredTag) : true);
      const treatyDcDelta =
        typeof choice.dc === 'number' && this.factionSimulator && typeof this.factionSimulator.getArcaneResearchDcModifier === 'function'
          ? this.factionSimulator.getArcaneResearchDcModifier(choice.skill)
          : 0;
      const effectiveDc =
        typeof choice.dc === 'number' ? Math.max(5, choice.dc + crossHooks.totalDcDelta + treatyDcDelta) : null;
      return {
        ...choice,
        tagUnlocked,
        effectiveDc,
        crossHookNotes: crossHooks.notes
      };
    });

    return includeLockedTagChoices ? mapped : mapped.filter((c) => c.tagUnlocked);
  }

  /**
   * Feed a discovered Exhibit ID straight into the attached DeductionBoard (and NarrativeDirector).
   * Supports all 16 canonical EXHIBITS natively plus graceful custom exhibit hydration for Group B/mod chains.
   */
  feedExhibitToDeductionBoard(exhibitId, sourceChainId = null) {
    if (!exhibitId) return null;

    if (!this.discoveredExhibitIds.includes(exhibitId)) {
      this.discoveredExhibitIds.push(exhibitId);
    }

    if (!this.deductionBoard) {
      return {
        added: true,
        boardAttached: false,
        exhibit: EXHIBITS[exhibitId] || { id: exhibitId, title: exhibitId, sourceQuestId: sourceChainId }
      };
    }

    // Standard canonical exhibit path on DeductionBoard
    if (EXHIBITS[exhibitId] && typeof this.deductionBoard.addExhibit === 'function') {
      const res = this.deductionBoard.addExhibit(exhibitId);
      if (
        this.autoTriggerEmergence &&
        res.readyToEmerge &&
        !this.deductionBoard.emerged &&
        typeof this.deductionBoard.triggerEmergence === 'function' &&
        Array.isArray(res.suggestedTriad) &&
        res.suggestedTriad.every((cid) => typeof cid === 'string' && Boolean(EXHIBITS[cid]))
      ) {
        res.emergencePayload = this.deductionBoard.triggerEmergence(res.suggestedTriad);
      }
      return { ...res, boardAttached: true };
    }

    // Fallback hydration for custom expansion exhibits not present in frozen EXHIBITS
    if (!Array.isArray(this.deductionBoard.customExhibits)) {
      this.deductionBoard.customExhibits = [];
    }
    const existingCustom = this.deductionBoard.customExhibits.find((x) => x && x.id === exhibitId);
    if (existingCustom) {
      return {
        added: false,
        alreadyFound: true,
        boardAttached: true,
        exhibit: existingCustom
      };
    }

    const customHydrated = {
      id: exhibitId,
      title: exhibitId,
      sourceQuestId: sourceChainId || 'expansion_quest_chain',
      icon: 'icon_scroll',
      pillar: 'iron_logistics',
      tags: ['cinder_crown', 'expansion_clue', sourceChainId || 'group_a'],
      physicalDescription: `在追查悬案卷宗（${sourceChainId || '无名旧案'}）期间起获的关键物证。`,
      forensicNote: '物证暗记与裂冠深渊圣堂的冬至秘仪存在直接咬合。',
      discoveredOrder:
        (this.deductionBoard.cluesFound?.length || 0) +
        this.deductionBoard.customExhibits.length +
        1
    };

    this.deductionBoard.customExhibits.push(customHydrated);
    const suggestedTriad =
      typeof this.deductionBoard.findBestCorroboratingTriad === 'function'
        ? this.deductionBoard.findBestCorroboratingTriad()
        : null;

    return {
      added: true,
      boardAttached: true,
      exhibit: customHydrated,
      totalCluesFound: this.deductionBoard.cluesFound?.length || 1,
      readyToEmerge: Boolean(suggestedTriad),
      suggestedTriad
    };
  }

  /**
   * Execute a player choice on the current stage of a quest chain, resolving D&D 5e skill checks,
   * race/class tag checks, world flag & faction mutations, combat spawns, and Deduction Board exhibits.
   */
  executeChoice(chainId, choiceId, actor = null, { bypassTagCheck = false, forceRollSuccess = null, deferRewardSettlement = false } = {}) {
    const chain = this.getChain(chainId);
    if (!chain) return { ok: false, reason: `未录在册的悬案卷宗：${chainId}` };

    if (!this.chainRuntimeStates.has(chainId)) {
      const startRes = this.startChain(chainId);
      if (!startRes.ok) return startRes;
    }

    const state = this.chainRuntimeStates.get(chainId);
    if (state.status === 'completed') {
      return { ok: false, reason: `卷宗${chain.name}业已结案。`, chainState: state };
    }

    const stage = chain.getStage(state.currentStageId);
    if (!stage) {
      return { ok: false, reason: `卷宗章节记载有误：${state.currentStageId}` };
    }

    const preEchoHooks = this.evaluateCrossQuestHooks(chain.id, stage.id);
    const choice =
      stage.choices.find((c) => c.id === choiceId) ||
      (preEchoHooks.unlockedEchoChoices || []).find((c) => c.id === choiceId);
    if (!choice) {
      return { ok: false, reason: `当前章节（${stage.id}）无此抉择（${choiceId}）。` };
    }

    if (choice.requiredTag && !bypassTagCheck && actor && !this.actorSatisfiesTag(actor, choice.requiredTag)) {
      return {
        ok: false,
        reason: `当前人物不具备所需的出身或道途资历（需：${choice.requiredTag}）。`
      };
    }

    const crossHooks = this.evaluateCrossQuestHooks(chain.id, stage.id);

    // Resolve D&D 5e Skill Check if choice specifies skill & dc (incorporating Arcane/Leyline Research Treaty DC bonus)
    let skillCheckResult = null;
    if (choice.skill && typeof choice.dc === 'number') {
      const treatyDcDelta =
        this.factionSimulator && typeof this.factionSimulator.getArcaneResearchDcModifier === 'function'
          ? this.factionSimulator.getArcaneResearchDcModifier(choice.skill)
          : 0;
      const effectiveDc = Math.max(5, choice.dc + crossHooks.totalDcDelta + treatyDcDelta);
      if (typeof forceRollSuccess === 'boolean') {
        skillCheckResult = {
          skill: choice.skill,
          dc: effectiveDc,
          total: forceRollSuccess ? effectiveDc + 3 : Math.max(1, effectiveDc - 2),
          success: forceRollSuccess
        };
      } else if (actor && SKILLS[choice.skill]) {
        skillCheckResult = rollSkillCheck(actor, choice.skill, effectiveDc, {
          advantage: crossHooks.grantsAdvantage,
          roller: this.roller
        });
      } else {
        const rawRoll = typeof this.roller?.d20 === 'function' ? this.roller.d20() : typeof DiceRoller?.d20 === 'function' ? DiceRoller.d20() : (Math.floor(Math.random() * 20) + 1);
        const mod = Number(actor?.skillBonus ?? 3);
        const total = rawRoll + mod;
        skillCheckResult = {
          skill: choice.skill,
          dc: effectiveDc,
          natural: rawRoll,
          modifier: mod,
          total,
          success: total >= effectiveDc
        };
      }
    }

    const rollFailed = Boolean(skillCheckResult && !skillCheckResult.success);
    const activeFlagsList =
      rollFailed && Array.isArray(choice.failSetWorldFlags)
        ? choice.failSetWorldFlags
        : choice.setWorldFlags;

    // Apply world flags
    const flagsSetNow = [];
    if (Array.isArray(activeFlagsList)) {
      for (const fl of activeFlagsList) {
        if (fl) {
          this.worldFlags[fl] = true;
          flagsSetNow.push(fl);
          if (fl === 'masterwork_legendary_reforging_unlocked') {
            this.unlockedCraftingTiers.masterworkLegendaryReforging = true;
          }
        }
      }
    }

    // Apply faction standing deltas & 15-Power Macro Diplomatic Consequences
    const appliedFactionDeltas = {};
    if (choice.factionDeltas && typeof choice.factionDeltas === 'object') {
      for (const [facId, delta] of Object.entries(choice.factionDeltas)) {
        const numDelta = Number(delta || 0);
        if (numDelta !== 0) {
          this.factionStandings[facId] = (this.factionStandings[facId] || 0) + numDelta;
          appliedFactionDeltas[facId] = this.factionStandings[facId];
        }
      }
    }

    let diplomaticOutcome = null;
    if (this.factionSimulator && typeof this.factionSimulator.applyQuestDiplomaticConsequence === 'function') {
      const dip = choice.diplomaticEffects || {};
      if (
        (choice.factionDeltas && Object.keys(choice.factionDeltas).length > 0) ||
        choice.diplomaticEffects
      ) {
        diplomaticOutcome = this.factionSimulator.applyQuestDiplomaticConsequence({
          factionDeltas: choice.factionDeltas || {},
          macroFactionDeltas: dip.macroFactionDeltas || {},
          interFactionShifts: dip.interFactionShifts || [],
          treatiesToSign: dip.treatiesToSign || [],
          prosperityDeltas: dip.prosperityDeltas || {},
          corruptionDeltas: dip.corruptionDeltas || {},
          reason: `${chain.name} - ${stage.title}`
        });
        if (Array.isArray(diplomaticOutcome?.signedTreaties)) {
          for (const tr of diplomaticOutcome.signedTreaties) {
            if (tr?.ok && tr.powerId && tr.treatyType) {
              const tFlag = `treaty_${tr.powerId}_${tr.treatyType}`;
              this.worldFlags[tFlag] = true;
              if (!flagsSetNow.includes(tFlag)) flagsSetNow.push(tFlag);
              if (
                this.narrativeDirector &&
                Array.isArray(this.narrativeDirector.signedDiplomaticTreaties) &&
                !this.narrativeDirector.signedDiplomaticTreaties.some(
                  (x) => x.powerId === tr.powerId && x.treatyType === tr.treatyType
                )
              ) {
                this.narrativeDirector.signedDiplomaticTreaties.push({
                  powerId: tr.powerId,
                  powerName: tr.powerName,
                  treatyType: tr.treatyType,
                  treatyNameZh: tr.treatyNameZh
                });
              }
            }
          }
        }
      }
    }

    // Synchronize Companion Personal Quest Arc Milestones into NarrativeDirector
    let companionMilestoneResult = null;
    const compMeta = choice.companionMilestone || (chain.companionId ? { companionId: chain.companionId } : null);
    if (
      compMeta?.companionId &&
      this.narrativeDirector &&
      typeof this.narrativeDirector.recordCompanionPersonalQuestMilestone === 'function'
    ) {
      const isFinalChoice = !(rollFailed && choice.failNextStageId ? choice.failNextStageId : choice.nextStageId);
      companionMilestoneResult = this.narrativeDirector.recordCompanionPersonalQuestMilestone(
        compMeta.companionId,
        {
          status: compMeta.status || (isFinalChoice ? 'completed' : 'active'),
          outcomeBranch: compMeta.outcomeBranch || null,
          approvalDelta: Number(compMeta.approvalDelta ?? (rollFailed ? 2 : 6)),
          setFlags: flagsSetNow
        }
      );
    }

    // Grant XP, Gold, and Item Rewards idempotently per (chainId, stageId)
    const stageRewardLockKey = `${chain.id}::${stage.id}`;
    const rewardAlreadyClaimedForStage = this.claimedStageRewardKeys.has(stageRewardLockKey);
    const hasAnyStageReward =
      Number(choice.xpReward || 0) > 0 ||
      Number(choice.goldReward || 0) > 0 ||
      Boolean(choice.itemRewardId);
    if (hasAnyStageReward && !rewardAlreadyClaimedForStage) {
      this.claimedStageRewardKeys.add(stageRewardLockKey);
    }

    const xpGained = rewardAlreadyClaimedForStage ? 0 : Math.max(0, Number(choice.xpReward || 0));
    const goldGained = rewardAlreadyClaimedForStage ? 0 : Number(choice.goldReward || 0);
    const effectiveItemRewardId = rewardAlreadyClaimedForStage ? null : (choice.itemRewardId || null);

    if (!rewardAlreadyClaimedForStage) {
      this.partyXpEarned += xpGained;
      this.partyGoldEarned += goldGained;
      if (effectiveItemRewardId) {
        this.grantedItemIds.push(effectiveItemRewardId);
      }
    }

    if (!deferRewardSettlement && !rewardAlreadyClaimedForStage) {
      if (actor && typeof actor === 'object') {
        actor.xp = (Number(actor.xp) || 0) + xpGained;
        if (typeof actor.gold === 'number') {
          actor.gold += goldGained;
        }
      }
      if (effectiveItemRewardId && actor && Array.isArray(actor.inventory)) {
        actor.inventory.push(effectiveItemRewardId);
      }
    }

    // Feed yielded exhibit straight into the Deduction Board
    let deductionBoardResult = null;
    if (choice.yieldsExhibitId) {
      deductionBoardResult = this.feedExhibitToDeductionBoard(choice.yieldsExhibitId, chain.id);
      if (!state.yieldedExhibits.includes(choice.yieldsExhibitId)) {
        state.yieldedExhibits.push(choice.yieldsExhibitId);
      }
    }

    // Spawn combat encounter descriptor if choice triggers tactical battle
    const combatArchetypes = Array.isArray(choice.spawnCombatArchetypes)
      ? [...choice.spawnCombatArchetypes]
      : [];

    const resolvedOutcomeText =
      rollFailed && choice.failOutcomeText ? choice.failOutcomeText : choice.outcomeText;

    // Advance graph pointer
    const previousStageId = stage.id;
    const nextStageId =
      rollFailed && choice.failNextStageId !== undefined
        ? (choice.failNextStageId || null)
        : (choice.nextStageId || null);
    state.chosenChoiceIds.push(choice.id);

    let nextStage = null;
    if (nextStageId) {
      nextStage = chain.getStage(nextStageId);
      state.currentStageId = nextStageId;
      if (!state.visitedStageIds.includes(nextStageId)) {
        state.visitedStageIds.push(nextStageId);
      }
    } else {
      state.status = 'completed';
      state.currentStageId = null;
      this.completedChainIds.add(chain.id);
      this.worldFlags[`${chain.id}_completed`] = true;
      if (chain.unlocksSystemFeature === 'masterwork_legendary_reforging') {
        this.unlockedCraftingTiers.masterworkLegendaryReforging = true;
      }
    }

    const logEntry = {
      chainId: chain.id,
      chainTitle: chain.name,
      stageId: previousStageId,
      stageTitle: stage.title,
      choiceId: choice.id,
      choiceLabel: choice.label,
      skillCheckResult,
      outcomeText: resolvedOutcomeText,
      flagsSetNow,
      yieldsExhibitId: choice.yieldsExhibitId || null,
      itemRewardId: effectiveItemRewardId,
      rewardAlreadyClaimedForStage,
      spawnCombatArchetypes: combatArchetypes,
      diplomaticOutcome,
      companionMilestoneResult,
      nextStageId
    };

    state.log.push(logEntry);
    this.executionHistory.push(logEntry);

    if (this.narrativeDirector && Array.isArray(this.narrativeDirector.journalLogs)) {
      this.narrativeDirector.journalLogs.push({
        icon: chain.icon || 'icon_scroll',
        title: `${chain.name}：${stage.title}`,
        text: resolvedOutcomeText
      });
    }

    return {
      ok: true,
      chainId: chain.id,
      chainTitle: chain.name,
      chainStatus: state.status,
      previousStageId,
      nextStageId,
      nextStage,
      skillCheckResult,
      crossHooksApplied: crossHooks.notes,
      outcomeText: resolvedOutcomeText,
      flagsSetNow,
      updatedFactionStandings: appliedFactionDeltas,
      diplomaticOutcome,
      companionMilestoneResult,
      xpReward: xpGained,
      goldReward: goldGained,
      itemRewardId: effectiveItemRewardId,
      rewardAlreadyClaimedForStage,
      yieldsExhibitId: choice.yieldsExhibitId || null,
      deductionBoardResult,
      spawnCombat: {
        triggered: combatArchetypes.length > 0,
        archetypes: combatArchetypes,
        settlementId: stage.settlementId,
        worldPos: { ...stage.worldPos }
      },
      masterworkReforgingUnlocked: this.unlockedCraftingTiers.masterworkLegendaryReforging
    };
  }

  /**
   * Return 3D spatial quest markers for all currently active quest chain stages
   * (or available start stages) to drive HUD compass & overworld NPC/prop beacons.
   */
  getActiveWorldStageMarkers() {
    const markers = [];
    for (const chain of this.getAllRegisteredChains()) {
      const state = this.chainRuntimeStates.get(chain.id);
      if (state?.status === 'completed') continue;

      if (!state) {
        const prereq = this.evaluatePrerequisites(chain.id);
        if (!prereq.unlocked) continue;
        const startStage = chain.getStage(chain.startStageId);
        if (startStage) {
          markers.push({
            chainId: chain.id,
            chainTitle: chain.name,
            stageId: startStage.id,
            stageTitle: startStage.title,
            hudTrackerSummaryZh: startStage.hudTrackerSummaryZh || startStage.hudSummaryZh || startStage.title,
            status: 'available',
            settlementId: startStage.settlementId,
            worldPos: { ...startStage.worldPos },
            npcSpeaker: startStage.npcSpeaker,
            propKind: startStage.propKind
          });
        }
      } else {
        const curStage = chain.getStage(state.currentStageId);
        if (curStage) {
          markers.push({
            chainId: chain.id,
            chainTitle: chain.name,
            stageId: curStage.id,
            stageTitle: curStage.title,
            hudTrackerSummaryZh: curStage.hudTrackerSummaryZh || curStage.hudSummaryZh || curStage.title,
            status: 'active',
            settlementId: curStage.settlementId,
            worldPos: { ...curStage.worldPos },
            npcSpeaker: curStage.npcSpeaker,
            propKind: curStage.propKind
          });
        }
      }
    }
    return markers;
  }

  /**
   * Query all registered quest chains that have at least one stage anchored in a given settlementId.
   */
  getChainsAnchoredAtSettlement(settlementId) {
    return this.getAllRegisteredChains().filter((chain) =>
      Array.isArray(chain.stages) && chain.stages.some((st) => st.settlementId === settlementId)
    );
  }

  /**
   * Walk and validate the directed stage graph of any registered QuestChainGraphBase instance.
   */
  validateChainGraph(chainId) {
    const chain = this.getChain(chainId);
    if (!chain) return { valid: false, errors: [`Missing chain: ${chainId}`] };

    const errors = [];
    const stageIds = new Set(chain.stages.map((s) => s.id));
    if (!stageIds.has(chain.startStageId)) {
      errors.push(`[${chain.id}] startStageId '${chain.startStageId}' not found in stages`);
    }

    const reachable = new Set();
    const queue = [chain.startStageId];
    while (queue.length > 0) {
      const cur = queue.shift();
      if (!cur || reachable.has(cur)) continue;
      reachable.add(cur);
      const st = chain.getStage(cur);
      if (!st) continue;
      for (const ch of st.choices || []) {
        if (ch.nextStageId !== null) {
          if (!stageIds.has(ch.nextStageId)) {
            errors.push(`[${chain.id}] Broken nextStageId '${ch.nextStageId}' in choice '${ch.id}'`);
          } else if (!reachable.has(ch.nextStageId)) {
            queue.push(ch.nextStageId);
          }
        }
      }
    }

    for (const st of chain.stages) {
      if (!reachable.has(st.id)) {
        errors.push(`[${chain.id}] Unreachable orphan stage '${st.id}'`);
      }
    }

    return {
      valid: errors.length === 0,
      chainId: chain.id,
      stageCount: chain.stages.length,
      reachableCount: reachable.size,
      errors
    };
  }
}

export default QUEST_CHAINS_GROUP_A;
