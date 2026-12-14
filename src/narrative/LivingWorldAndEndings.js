/**
 * 《烬冠之门》(Chronicles of the Cinder Crown)
 * Living Open-World Wilderness Encounters, Spatial 3D Companion Banter System
 * & Four-Branch Reactive Multi-Ending Chronicle Tapestry
 *
 * Pure ES Module — Authentic Cinder Crown Tabletop CRPG
 * Literary Chinese. Strict Zero-Emoji & Zero-Combinatorial-Template Architecture.
 */

import {
  ICON_KEYS,
  ABILITY_NAMES,
  SKILLS,
  DiceRoller,
  rollSkillCheck
} from '../rules/DnD5eCombatAndSpells.js';

import {
  formatBG3CheckOption,
  EXHIBITS,
  FACTIONS,
  MACRO_CONSPIRACIES,
  RECRUITABLE_COMPANIONS
} from './EmergentQuestsAndLore.js';
import { resolveTerm } from '../i18n/index.js';

const LEX_LONGBAY_COAST = resolveTerm('region.longbay_coast');
const LEX_FOUR_REALMS = resolveTerm('region.four_realms');
const LEX_UNDERLANDS = resolveTerm('region.underlands');
const LEX_DAWNCREST = resolveTerm('city.dawncrest');
const LEX_WHITEBIRCH = resolveTerm('city.whitebirch');
const LEX_CLIFFERRY = resolveTerm('city.clifferry');
const LEX_CLIFFERRY_FOLK = resolveTerm('race.clifferry_folk');
const LEX_DEEPWELL = resolveTerm('landmark.deepwell');
const LEX_GLASSBACK = resolveTerm('creature.glassback');
const LEX_MOSSBACK_BEAR = resolveTerm('creature.mossback_bear');
const LEX_FRAN = resolveTerm('npc.fran_maret');
const LEX_RUDA = resolveTerm('npc.ruda_pell');
const LEX_OREN = resolveTerm('npc.oren_hale');
const LEX_UNDERLAND_COOKING = resolveTerm('system.underland_cooking');
const LEX_VEINSILVER = resolveTerm('material.veinsilver');


import {
  DIPLOMATIC_TREATY_TYPES,
  DIPLOMATIC_TREATY_CATALOG,
  FIFTEEN_POWER_DIPLOMACY_CATALOG,
  GLOBAL_FACTION_WORLD_SIMULATOR
} from '../factions/FactionTerritoriesAndDiplomacy.js';

import {
  CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS,
  V19_HIDDEN_DEMEANOR_TIERS_4,
  V19_ORGANIC_NPC_ARCHETYPES_12,
  V19_ORGANIC_DEMEANOR_DIALOGUES,
  resolveHiddenDemeanorTierKey,
  getOrganicNpcDemeanorDialogue,
  advanceOrganicNpcDemeanorChoice,
  formatCompactRpgDialogueExchange
} from '../data/WorldLoreAndDialogue.js';

export {
  CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS,
  V19_HIDDEN_DEMEANOR_TIERS_4,
  V19_ORGANIC_NPC_ARCHETYPES_12,
  V19_ORGANIC_DEMEANOR_DIALOGUES,
  resolveHiddenDemeanorTierKey,
  getOrganicNpcDemeanorDialogue,
  advanceOrganicNpcDemeanorChoice,
  formatCompactRpgDialogueExchange
};

/* ============================================================================
 * 0. SHARED CONSTANTS, BESPOKE WILDERNESS LOOT & CROWN ENDING ENUMERATIONS
 * ========================================================================== */

export const WILDERNESS_PROP_KINDS = Object.freeze({
  WAGON: 'wagon',
  SHRINE: 'shrine',
  CAMPSITE: 'campsite',
  CHEST: 'chest',
  TRAVELER: 'traveler'
});

export const BANTER_TRIGGERS = Object.freeze({
  BRIDGE_OR_LADDER: 'bridge_or_ladder',
  ENTER_ANCHOR: 'enter_anchor',
  CLIFF_SHOVE: 'cliff_shove',
  CRIT_HIT: 'crit_hit',
  CLUE_FOUND: 'clue_found',
  WEATHER_CHANGE: 'weather_change',
  CAMPFIRE_NIGHT_TALK: 'campfire_night_talk',
  DUNGEON_HOUSE_HEARTH: 'dungeon_house_hearth'
});

export const CROWN_FATE_BRANCHES = Object.freeze({
  REFORGE_SEAL: 'reforge_seal',
  SHATTER_CROWN: 'shatter_crown',
  CLAIM_CINDER_THRONE: 'claim_cinder_throne',
  ENTRUST_SUNKEN_ABBEY: 'entrust_sunken_abbey',
  FORGE_GRAND_CONCORD: 'forge_grand_concord'
});

/**
 * Bespoke D&D 5e Equipment, Relics & Consumables discoverable across Wilderness Vignettes.
 * Compatible directly with main.js inventory & smithy reforging schemas.
 */
export const WILDERNESS_ITEMS = Object.freeze({
  itm_coldiron_tuning_fork: {
    id: 'itm_coldiron_tuning_fork',
    name: '第七响冷铁音叉',
    type: 'relic',
    stat: '奥术与宗教检定 +1，可探测裂冠暗门共振',
    desc: '敲击时发出凡人耳膜难以承受的低频嗡鸣，靠近逆铭符文便会自行震颤。',
    icon: ICON_KEYS.SCROLL,
    reforgeCost: 0
  },
  itm_inquisitor_shackle_key: {
    id: 'itm_inquisitor_shackle_key',
    name: '审判庭双齿冷铁钥',
    type: 'relic',
    stat: '巧手开锁检定 +2，可开启枢密院铅封铁匣',
    desc: '沉甸甸的十字纹冷铁长钥，柄端烙着王都秘审司的灰鹫暗记。',
    icon: ICON_KEYS.SHIELD,
    reforgeCost: 0
  },
  itm_quicksilver_ward_salve: {
    id: 'itm_quicksilver_ward_salve',
    name: '苦艾祛汞灵膏',
    type: 'consumable',
    stat: '恢复 2d6+3 生命并解除中毒或银汞麻痹',
    desc: '以高山苦艾、硫磺花与净水熬制的浓稠药膏，散发着刺鼻却安心的草药苦香。',
    icon: ICON_KEYS.HEAL,
    reforgeCost: 0
  },
  itm_oakroot_oathblade: {
    id: 'itm_oakroot_oathblade',
    name: '秋橡吞根断誓剑',
    type: 'weapon',
    stat: '造成 1d10+3 挥砍伤害，对异界与不死生物额外附加 1d4 点伤害',
    desc: '被三百年古橡树根包覆半截剑格的古王朝冷锻大剑，刃口历经风霜仍寒气逼人。',
    icon: ICON_KEYS.SWORD,
    reforgeCost: 70
  },
  itm_abbey_vigil_censer: {
    id: 'itm_abbey_vigil_censer',
    name: '沉钟守夜铜提炉',
    type: 'relic',
    stat: '各项豁免检定 +1，短休时额外恢复 2 点生命值',
    desc: '挂链磨损严重的修道院旧提炉，炉底残存的龙涎香灰能在暗夜里驱散深渊低语。',
    icon: ICON_KEYS.CHALICE,
    reforgeCost: 0
  },
  itm_sapper_blast_satchel: {
    id: 'itm_sapper_blast_satchel',
    name: '地精工兵爆破火药囊',
    type: 'consumable',
    stat: '投掷造成 3d6 火焰与钝击伤害并击退 3m',
    desc: '用猪尿泡与多层油布捆紧的黑火药包，引线粗糙但威力足以掀翻石栏。',
    icon: ICON_KEYS.FIREBALL,
    reforgeCost: 0
  },
  itm_silverwatch_signet_cloak: {
    id: 'itm_silverwatch_signet_cloak',
    name: '白银守望巡境披风',
    type: 'armor',
    stat: '护甲等级 +1，获得寒冷抗性，并于边塞交涉时享有优势',
    desc: '内衬狼毛的厚重灰呢军用斗篷，肩扣铸有白银守望军塞的旧式狮首纹。',
    icon: ICON_KEYS.SHIELD,
    reforgeCost: 60
  },
  itm_alembic_frost_vial: {
    id: 'itm_alembic_frost_vial',
    name: '凝霜紫焰炼金瓶',
    type: 'consumable',
    stat: '范围 2.5m 造成 2d8 冷冻伤害并令地面结冰',
    desc: '从失控蒸馏器中抢救出的双层水晶瓶，瓶内紫白液体摇晃时结出细密冰针。',
    icon: ICON_KEYS.DIP,
    reforgeCost: 0
  },
  itm_dwarven_survey_hammer: {
    id: 'itm_dwarven_survey_hammer',
    name: '铜须氏族勘脉战锤',
    type: 'weapon',
    stat: '造成 1d8+3 钝击伤害，推撞检定获得 +2 加值',
    desc: '矮人石匠勘测深层矿脉所用的方头重锤，锤面刻有测算岩层应力的古矮人刻度。',
    icon: ICON_KEYS.SWORD,
    reforgeCost: 65
  },
  itm_warden_horn_of_frostpine: {
    id: 'itm_warden_horn_of_frostpine',
    name: '霜松裂纹巡林号角',
    type: 'relic',
    stat: '先攻检定 +2，交战首轮赋予周遭盟友 4 点临时生命值',
    desc: '以岩羊巨角包铜制成的北峡军号，角身嵌着半截未能穿透铜箍的银羽箭簇。',
    icon: ICON_KEYS.BOOT,
    reforgeCost: 0
  },
  itm_scroll_misty_step: {
    id: 'itm_scroll_misty_step',
    name: '二环迷踪步秘银卷',
    type: 'consumable',
    stat: '附赠动作瞬移至 9m 内可见高台或脱离包围',
    desc: '以秘银粉书写在灰桦树皮上的空间法术卷轴，展开时有夜雾自字缝溢出。',
    icon: ICON_KEYS.MISTY,
    reforgeCost: 0
  },
  itm_abyssal_chain_shard: {
    id: 'itm_abyssal_chain_shard',
    name: '镇渊古链冷铁断环',
    type: 'relic',
    stat: '法术豁免难度 +1，所受深渊魔能伤害减免 2 点',
    desc: '自裂冠外环锚座崩落的一截古老锁链断环，握在掌心能听见地底六百年前的锤音。',
    icon: ICON_KEYS.SKULL,
    reforgeCost: 0
  }
});

/* ============================================================================
 * 1. WILDERNESS_VIGNETTES (28 Hand-Authored Contextual Road & Ruin Encounters)
 *    Keyed across all 7 Continent Biomes & 6 Connecting Roads, reactive to
 *    worldFlags / dayCount, with backup Exhibit discovery paths so ANY route
 *    across the 1024m x 1024m world organically feeds the Deduction Board.
 * ========================================================================== */

export const WILDERNESS_VIGNETTES = Object.freeze([
  // -------------------------------------------------------------------------
  // BIOME 1: BROKEN_BADLANDS (破碎恶地 / 通往断桥地精哨卡的险峻山道)
  // -------------------------------------------------------------------------
  {
    id: 'wv_01_dangling_prison_wagon',
    title: '悬崖半倾的审判庭囚车',
    biome: 'broken_badlands',
    regionNameZh: '西境断层恶地',
    roadId: 'road_mill_to_goblin_pass',
    nearAnchorId: 'anchor_goblin_watch',
    propKind: WILDERNESS_PROP_KINDS.WAGON,
    placement: {
      coordinates: { x: -62.0, y: 7.5, z: -31.0 },
      offsetRange: { tMin: 0.32, tMax: 0.48, lateralMin: 3.5, lateralMax: 6.5 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_01_resolved']
    },
    reactiveVariants: {
      afterDay2: '经过一夜山风吹刮，囚车后轮仅剩半根铁箍勾在页岩裂口上，车底悬空的深涧传来碎石坠落的回音。',
      stone_bridge_cleared: '石桥地精溃逃时曾试图撬开车厢铁锁，木门上多了几道粗糙的弯刀砍痕。'
    },
    sceneText:
      '古驿道在断崖转角处塌去半边。一辆涂着黑沥青的枢密院铁笼囚车斜挂在十二米深的岩棱边缘，拉车的挽马早已不知去向，唯有折断的辕木死死卡在老松根间。随着峡谷阵风吹过，车厢每晃动一寸，锈蚀的底板便往下掉一串碎石；铁栅深处躺着一只用铅条封死的公文铁匣，旁边还铐着一具手指乌青、早已断气的王都刻模匠尸骸。',
    approaches: [
      {
        id: 'wv01_athletics_anchor',
        skill: '运动',
        dc: 13,
        advantageClasses: ['fighter'],
        advantageBackgrounds: ['mercenary_veteran'],
        label: formatBG3CheckOption('运动', 13, '将麻绳绕紧崖畔老松，踏上倾斜辕木在车厢坠崖前拽出铁匣与钥匙。'),
        successText:
          '你迎着刺骨山风踩稳吱呀作响的前辕，在后轴彻底崩断的前一瞬猛力拉回铅封铁匣，并从死者腰间扯下《审判庭双齿冷铁钥》。空囚车随即翻滚着坠入谷底，轰然碎裂。',
        failText:
          '页岩骤然崩落，囚车带着刺耳铁啸坠向深涧！你擦破手掌堪堪抓回挂在辕木钉上的羊皮残卷与半袋银币（受 3 点擦伤），铁匣本身却摔进了崖底激流。',
        failDamage: 3,
        rewards: {
          gold: 28,
          xp: 95,
          itemId: 'itm_inquisitor_shackle_key',
          exhibitId: 'clue_lead_seal_writ',
          factionDelta: { border_wardens: 5 },
          worldFlag: 'wv_01_resolved'
        },
        failRewards: {
          gold: 12,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_lead_seal_writ',
          factionDelta: {},
          worldFlag: 'wv_01_resolved'
        },
        followUpConsequence: {
          flag: 'inquisitor_wagon_salvaged',
          journalNote: '在恶地悬崖囚车中查获王都刻模匠遗留的铅封密件，证实枢密院曾在押送途中灭口知情工匠。',
          worldMutation: '断崖转角处的危车残骸已坠入谷底，山道视野变得开阔。'
        }
      },
      {
        id: 'wv01_sleight_hook',
        skill: '巧手',
        dc: 13,
        advantageClasses: ['rogue'],
        label: formatBG3CheckOption('巧手', 13, '趴在稳固岩台上不动车体配重，以铁丝长钩穿过栅栏拨开公文匣暗扣。'),
        successText:
          '你不给悬空车轴增添半分重量，借两根弯折铁签精准挑开锁簧，将匣内密函、碎银与那把《审判庭双齿冷铁钥》一并勾出，整辆囚车依旧静静悬在风口。',
        failText:
          '长钩碰落了尸体手腕上的铁铐，重心偏移令车厢猛然下沉半尺；你只来得及勾出油布密函便被迫后撤，眼看囚车带着其余财物滑入深渊。',
        rewards: {
          gold: 32,
          xp: 95,
          itemId: 'itm_inquisitor_shackle_key',
          exhibitId: 'clue_lead_seal_writ',
          factionDelta: { wayfarer_guild: 5 },
          worldFlag: 'wv_01_resolved'
        },
        failRewards: {
          gold: 0,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_lead_seal_writ',
          factionDelta: {},
          worldFlag: 'wv_01_resolved'
        },
        followUpConsequence: {
          flag: 'inquisitor_wagon_salvaged',
          journalNote: '以巧手自悬崖囚车栅栏间取出未受损的枢密院密件与双齿钥匙。',
          worldMutation: '空置的黑色囚车仍挂在恶地崖边，成为警示过往商旅的路标。'
        }
      },
      {
        id: 'wv01_investigation_counterweight',
        skill: '调查',
        dc: 12,
        advantageClasses: ['wizard'],
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '勘算辕木支点与车轴裂纹走向，搬来扁平页岩压住前辕配重再从容开锁。'),
        successText:
          '三块沉重青页岩稳稳锁死了前辕翘起的力矩。你从容探身入笼，不仅取出了铅封密函与双齿冷铁钥，还在刻模匠靴筒夹层里摸到了藏匿的私房金路费。',
        failText:
          '页岩脆裂未能完全吃住分量，你在车体倾斜前抢出了核心密函，却不得不放弃搜检暗格。',
        rewards: {
          gold: 40,
          xp: 100,
          itemId: 'itm_inquisitor_shackle_key',
          exhibitId: 'clue_lead_seal_writ',
          factionDelta: { wayfarer_guild: 5 },
          worldFlag: 'wv_01_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_lead_seal_writ',
          factionDelta: {},
          worldFlag: 'wv_01_resolved'
        },
        followUpConsequence: {
          flag: 'inquisitor_wagon_salvaged',
          journalNote: '借配重稳住恶地囚车，起出刻模匠暗藏的铅封密函与全部遗物。',
          worldMutation: '被巨石压稳的囚车残骸留在了断崖道旁。'
        }
      }
    ]
  },

  {
    id: 'wv_05_trapped_goblin_sapper',
    title: '落入捕熊夹的地精工兵',
    biome: 'broken_badlands',
    regionNameZh: '断桥前哨乱石坡',
    roadId: 'road_mill_to_goblin_pass',
    nearAnchorId: 'anchor_goblin_watch',
    propKind: WILDERNESS_PROP_KINDS.CAMPSITE,
    placement: {
      coordinates: { x: -94.0, y: 6.5, z: -64.0 },
      offsetRange: { tMin: 0.68, tMax: 0.84, lateralMin: -7.0, lateralMax: -3.5 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_05_resolved']
    },
    reactiveVariants: {
      stone_bridge_cleared: '听闻石桥小队覆灭的风声，这只落单工兵早已吓破了胆，一见人影便拼命磕头求饶。'
    },
    sceneText:
      '乱石灌木丛里传来压抑的哀鸣与铁链刮擦声。一名背着油布火药囊的地精工兵左腿被巡林卫遗留的重型双簧捕熊夹死死咬住，渗出的黑血染红了枯草。它一抬头撞见你们的兵刃，吓得扔掉手里半截燧石，尖声叫道：“别砍脖子！格里兹知道绕开断桥高塔弩手的岩缝暗道，还知道灰袍大爷藏银锭的石头缝——放开铁夹子，全归你们！”',
    approaches: [
      {
        id: 'wv05_intimidate_interrogate',
        skill: '威吓',
        dc: 13,
        advantageClasses: ['fighter', 'warlock'],
        advantageBackgrounds: ['mercenary_veteran'],
        label: formatBG3CheckOption('威吓', 13, '靴尖抵住捕熊夹钢簧，命它先吐出雇主银锭与暗道记号再谈活命。'),
        successText:
          '地精工兵抖如筛糠，忙不迭从怀里掏出一锭切口锋利的无铭官银、一只爆破火药囊，又用木炭在石片上画清了避开哨塔射界的攀援裂隙。你踩开铁夹放它一瘸一拐逃进荒山。',
        failText:
          '过度恐惧令地精胡言乱语，竟试图咬断火药引线同归于尽；你一脚踢飞火药囊制住它，只搜出了那锭无铭官银，没能问出完整捷径。',
        rewards: {
          gold: 25,
          xp: 90,
          itemId: 'itm_sapper_blast_satchel',
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: { border_wardens: 5 },
          worldFlag: 'wv_05_resolved'
        },
        failRewards: {
          gold: 15,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: {},
          worldFlag: 'wv_05_resolved'
        },
        followUpConsequence: {
          flag: 'goblin_cliff_shortcut_known',
          journalNote: '从被困地精工兵口中逼问出断桥哨卡侧翼盲区路线，并缴获新铸无铭官银锭。',
          worldMutation: '断桥哨卡外围的岩壁多了一处炭笔标记的隐秘攀爬点。'
        }
      },
      {
        id: 'wv05_medicine_release',
        skill: '医术',
        dc: 12,
        advantageClasses: ['cleric', 'ranger'],
        label: formatBG3CheckOption('医术', 12, '卸开铁齿锯夹并以麻布替它扎紧止血，换取它的真心投桃报李。'),
        successText:
          '格里兹愣怔地摸着包扎停当的伤腿，仿佛头一回遇上不剥地精耳朵的旅人。它不仅双手奉上领到的官银饷银与工兵火药囊，还悄悄警告你北边古道埋着灰袍人布下的冷铁钉陷阱。',
        failText:
          '撬夹时钢簧弹滑拉扯了伤口，地精痛呼着挣脱钻进石缝，只落下一袋官铸饷银在原地。',
        rewards: {
          gold: 22,
          xp: 95,
          itemId: 'itm_sapper_blast_satchel',
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: { sunken_bell_abbey: 5 },
          worldFlag: 'wv_05_resolved'
        },
        failRewards: {
          gold: 18,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: {},
          worldFlag: 'wv_05_resolved'
        },
        followUpConsequence: {
          flag: 'goblin_sapper_spared',
          journalNote: '救治并释放了地精工兵格里兹，获知灰袍雇主以新铸无铭银锭收买地精封锁山道。',
          worldMutation: '获救的地精工兵在哨卡后山留下了安全通行的白石记号。'
        }
      },
      {
        id: 'wv05_insight_bluff_check',
        skill: '洞悉',
        dc: 12,
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('洞悉', 12, '盯住它频频瞟向左侧枯树洞的眼珠，识破它藏匿真正货单的小算盘。'),
        successText:
          '你一言不发走向那株空心枯树，地精顿时面如死灰。树洞里除了整包工兵火药外，还塞着半锭带硫磺味的新铸官银与灰袍联络人的木签。兑现不杀之诺后，它乖乖指出了崖壁暗道。',
        failText:
          '你信了它指向假石缝的鬼话，回头时这家伙已忍痛掰开半锈铁夹溜之大吉，好在树洞里的无铭官银没来得及带走。',
        rewards: {
          gold: 30,
          xp: 95,
          itemId: 'itm_sapper_blast_satchel',
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: { wayfarer_guild: 5 },
          worldFlag: 'wv_05_resolved'
        },
        failRewards: {
          gold: 16,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: {},
          worldFlag: 'wv_05_resolved'
        },
        followUpConsequence: {
          flag: 'goblin_cliff_shortcut_known',
          journalNote: '识破地精工兵藏赃的树洞，起出雇凶用的无铭官银与爆破火药。',
          worldMutation: '乱石坡上的捕熊夹已被卸除。'
        }
      }
    ]
  },

  {
    id: 'wv_16_dwarven_mason_milestone',
    title: '刻有矮人暗语的断崖界碑',
    biome: 'broken_badlands',
    regionNameZh: '铜须古勘脉脊线',
    roadId: 'road_mill_to_goblin_pass',
    nearAnchorId: 'anchor_goblin_watch',
    propKind: WILDERNESS_PROP_KINDS.SHRINE,
    placement: {
      coordinates: { x: -132.0, y: 8.0, z: -112.0 },
      offsetRange: { tMin: 0.88, tMax: 1.0, lateralMin: 6.0, lateralMax: 11.0 },
      triggerRadius: 5.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_16_resolved']
    },
    sceneText:
      '在远离主道的风蚀岩脊上，矗立着一尊半人高的花岗岩古界碑。碑面原本镌刻着盾矮人勘矿氏族的指北锤纹，下方却被人用带血的钢凿新刻了三行潦草暗记，石座底缝还塞着一团渗出细密水银珠的亚麻布卷。',
    approaches: [
      {
        id: 'wv16_investigation_masonry',
        skill: '调查',
        dc: 12,
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '顺着凿痕深浅按压界碑基座的燕尾榫石砖，开启矮人藏锤暗格。'),
        successText:
          '机括轻响，石座滑开半尺。里面端正摆着一柄《铜须氏族勘脉战锤》，以及逃亡矮人石匠留下的《凝汞渗血绷带》与炭笔血书——控诉北方深渊圣堂正强征石匠开凿逆铭楔孔。',
        failText:
          '榫石早已被风沙锈死，你用撬棍强行撬碎外沿才取出那卷《凝汞渗血绷带》，暗格深处的石匠锤柄却在挤压中折断。',
        rewards: {
          gold: 20,
          xp: 95,
          itemId: 'itm_dwarven_survey_hammer',
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: { wayfarer_guild: 5 },
          worldFlag: 'wv_16_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: {},
          worldFlag: 'wv_16_resolved'
        },
        followUpConsequence: {
          flag: 'dwarven_milestone_decoded',
          journalNote: '破译恶地矮人界碑暗格，寻获石匠留下的凝汞血绷带与勘脉重锤。',
          worldMutation: '古界碑基座的暗格已被开启，血书拓印收入行囊。'
        }
      },
      {
        id: 'wv16_medicine_mercury_trace',
        skill: '医术',
        dc: 12,
        advantageClasses: ['cleric'],
        label: formatBG3CheckOption('医术', 12, '检验布卷上未凝结的银汞血珠成色，推算逃亡石匠的中毒时日与去向。'),
        successText:
          '你以镊子封存好《凝汞渗血绷带》，从血珠氧化程度断定石匠是在三日前自北方高地逃向碎石峡谷旅店，并顺着他倚靠界碑喘息的擦痕摸出了藏在石后的勘脉战锤。',
        failText:
          '水银毒气熏得你指尖发麻（受 2 点毒素伤），但你仍妥善收好了这卷足以充当铁证的《凝汞渗血绷带》。',
        failDamage: 2,
        rewards: {
          gold: 18,
          xp: 90,
          itemId: 'itm_dwarven_survey_hammer',
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: { sunken_bell_abbey: 5 },
          worldFlag: 'wv_16_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: {},
          worldFlag: 'wv_16_resolved'
        },
        followUpConsequence: {
          flag: 'dwarven_milestone_decoded',
          journalNote: '自界碑血布中检出与深渊圣堂同源的剧毒银汞样本。',
          worldMutation: '界碑周围散落的毒砂已被清理掩埋。'
        }
      },
      {
        id: 'wv16_religion_clan_rite',
        skill: '宗教',
        dc: 13,
        advantageBackgrounds: ['monastery_scribe'],
        label: formatBG3CheckOption('宗教', 13, '按盾矮人锻炉先祖的送葬礼制轻叩碑顶三响，解读遗言祷文。'),
        successText:
          '空心石碑回荡出庄严低鸣，暗门应声弹开。矮人石匠在绝笔中祈求后来者莫让氏族之锤落入邪徒之手——你郑重收下勘脉战锤与那卷染有银汞的血绷带。',
        failText:
          '你记错了叩击节拍，费去不少工夫才从石缝夹层抽出《凝汞渗血绷带》。',
        rewards: {
          gold: 24,
          xp: 95,
          itemId: 'itm_dwarven_survey_hammer',
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: { sunken_bell_abbey: 6 },
          worldFlag: 'wv_16_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: {},
          worldFlag: 'wv_16_resolved'
        },
        followUpConsequence: {
          flag: 'dwarven_milestone_decoded',
          journalNote: '以锻炉先祖礼制开启矮人石匠遗物，取得凝汞血证。',
          worldMutation: '古界碑前垒起了纪念受难石匠的小石堆。'
        }
      }
    ]
  },

  {
    id: 'wv_29_badlands_slag_convoy',
    title: '倾覆的铅封矿渣推车',
    biome: 'broken_badlands',
    regionNameZh: '黑风碎石坡',
    roadId: 'road_forgotten_cinder_pilgrimage',
    nearAnchorId: 'anchor_goblin_watch',
    propKind: WILDERNESS_PROP_KINDS.CHEST,
    placement: {
      coordinates: { x: -102.0, y: 7.8, z: -136.0 },
      offsetRange: { tMin: 0.14, tMax: 0.28, lateralMin: -5.0, lateralMax: 5.0 },
      triggerRadius: 5.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_29_resolved']
    },
    sceneText:
      '通往北方荒原的旧石板道旁翻倒着一辆独轮铁斗车，车斗里倾洒出的并非普通铁矿，而是数十根锻坏报废、表面布满倒钩银纹的六棱生铁半成品，几只食腐渡鸦正站在车把上歪头盯着闪烁奥术微光的残钉。',
    approaches: [
      {
        id: 'wv29_arcana_ward_nails',
        skill: '奥术',
        dc: 13,
        advantageClasses: ['wizard', 'warlock'],
        label: formatBG3CheckOption('奥术', 13, '以法术伎俩驱散残钉表面的紊乱魔能，挑出蚀纹最完整的一枚冷铁钉。'),
        successText:
          '你指尖划出卸能符印，残钉间跳跃的蓝紫电弧悄然平息。你从中拣出一枚完好无损的《逆铭冷铁长钉》，并在车斗夹板下摸到了押车工头的私藏银袋。',
        failText:
          '逆向防护回路突然反冲灼痛了你的虎口（受 2 点力场伤），但你仍强忍麻木将那枚《逆铭冷铁长钉》裹入厚皮布中收好。',
        failDamage: 2,
        rewards: {
          gold: 26,
          xp: 90,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: { cinder_crown_cabal: 5 },
          worldFlag: 'wv_29_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: {},
          worldFlag: 'wv_29_resolved'
        },
        followUpConsequence: {
          flag: 'badlands_ward_nails_found',
          journalNote: '在恶地北道截获报废倾倒的逆铭冷铁长钉半成品，印证有人正批量赶制破封楔子。',
          worldMutation: '翻倒的铁斗车残钉已被清理归档。'
        }
      },
      {
        id: 'wv29_perception_raven_nest',
        skill: '察觉',
        dc: 12,
        advantageClasses: ['ranger'],
        advantageBackgrounds: ['wilderness_outlander'],
        label: formatBG3CheckOption('察觉', 12, '顺着渡鸦叼拽发亮物件的飞向，搜寻岩缝里未被炉渣掩埋的精品。'),
        successText:
          '你在三步外的荆棘石窝里不仅找回了一枚铭文清晰的《逆铭冷铁长钉》，还意外拾获一卷被渡鸦当成筑巢树皮叼来的《二环迷踪步秘银卷》。',
        failText:
          '渡鸦群扑棱棱惊飞，你在散落炉渣间翻找片刻，成功捡出一枚可作物证的《逆铭冷铁长钉》。',
        rewards: {
          gold: 20,
          xp: 90,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: { border_wardens: 5 },
          worldFlag: 'wv_29_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: {},
          worldFlag: 'wv_29_resolved'
        },
        followUpConsequence: {
          flag: 'badlands_ward_nails_found',
          journalNote: '循渡鸦踪迹在北道碎石坡拾获完整的逆铭冷铁长钉与秘银法术卷轴。',
          worldMutation: '碎石坡上的渡鸦群已散去。'
        }
      },
      {
        id: 'wv29_investigation_mold_stamp',
        skill: '调查',
        dc: 12,
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '比对废钉尾部的夹钳印痕，鉴定其出自哪一座锻炉的风箱火候。'),
        successText:
          '双风箱急冷淬火留下的鱼鳞纹做不了假——这批《逆铭冷铁长钉》初锻于峡谷水车铁坊，却在北上深渊途中才由秘仪师补刻了逆向银丝。你连同车轴暗盒里的碎银一并收妥。',
        failText:
          '锈迹掩盖了部分钳印，但你仍带走了一枚最具代表性的《逆铭冷铁长钉》留待推演。',
        rewards: {
          gold: 30,
          xp: 95,
          itemId: null,
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: { wayfarer_guild: 6 },
          worldFlag: 'wv_29_resolved'
        },
        failRewards: {
          gold: 12,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: {},
          worldFlag: 'wv_29_resolved'
        },
        followUpConsequence: {
          flag: 'badlands_ward_nails_found',
          journalNote: '查明恶地废钉系初锻后在深渊外环二次蚀刻的逆铭器物。',
          worldMutation: '矿渣推车旁留下了你的勘验标记。'
        }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // BIOME 2: RIVER_GORGE (飞瀑河谷 / 碎石水车峡谷外围与南北栈道)
  // -------------------------------------------------------------------------
  {
    id: 'wv_02_dying_tiefling_courier',
    title: '紧攥冷铁音叉的垂死信使',
    biome: 'river_gorge',
    regionNameZh: '南峡迷雾河谷',
    roadId: 'road_south_caravan_trail',
    nearAnchorId: 'anchor_mill_gorge',
    propKind: WILDERNESS_PROP_KINDS.TRAVELER,
    placement: {
      coordinates: { x: -29.0, y: 5.5, z: 78.0 },
      offsetRange: { tMin: 0.35, tMax: 0.55, lateralMin: -4.5, lateralMax: -2.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_02_resolved']
    },
    reactiveVariants: {
      afterDay2: '冷雨湿透了她的灰呢短披，信使的呼吸已微弱如风中残烛，唯独扣住音叉的指节仍白得吓人。'
    },
    sceneText:
      '河谷湿滑的板岩凹壁下斜靠着一名年轻的提夫林女信使。一支尾羽刷着暗银防水漆的破甲弩箭从她后肩贯穿锁骨，黑血顺着皮甲搭扣滴入苔藓。听见脚步声，她艰难抬起眼皮，右手死死攥着一枚嗡嗡微鸣的双股冷铁音叉，嘴唇翕动着吐出白气：“别碰箭杆……上面喂了凝血水银……替我把钟音拓片带给修道院不肯低头的人……”',
    approaches: [
      {
        id: 'wv02_medicine_stabilize',
        skill: '医术',
        dc: 12,
        advantageClasses: ['cleric', 'ranger'],
        label: formatBG3CheckOption('医术', 12, '剪开皮甲背带截断箭尾，以苦艾药酒冲洗创口后再稳妥拔除毒簇。'),
        successText:
          '你手法极稳地避开锁骨动脉起出银羽毒箭，将止血药粉压实。女信使长舒一口气脱离死线，感激地将《第七响冷铁音叉》与内衬缝着的《七响裂钟铭文拓片》托付于你，自己则拄杖前往橡木桶旅店养伤。',
        failText:
          '水银毒质已侵入心脉，尽管你竭力包扎，她仍在交出《七响裂钟铭文拓片》与那支拔下的断箭后阖目长逝。你在雨崖下替她垒石安葬。',
        rewards: {
          gold: 20,
          xp: 105,
          itemId: 'itm_coldiron_tuning_fork',
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 10, border_wardens: 5 },
          worldFlag: 'wv_02_resolved'
        },
        failRewards: {
          gold: 12,
          xp: 70,
          itemId: null,
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 4 },
          worldFlag: 'wv_02_resolved'
        },
        followUpConsequence: {
          flag: 'tiefling_courier_saved',
          journalNote: '救活遭银羽暗卫伏击的提夫林信使阿莎，获赠第七响冷铁音叉与裂钟铭文拓片。',
          worldMutation: '获救的信使阿莎转移至碎石峡谷旅店休养，沿途商旅得知了银羽杀手的警告。'
        }
      },
      {
        id: 'wv02_arcana_tuning_resonance',
        skill: '奥术',
        dc: 13,
        advantageClasses: ['wizard'],
        advantageBackgrounds: ['monastery_scribe'],
        label: formatBG3CheckOption('奥术', 13, '以奥术微光冻结伤口水银扩散，同时读取冷铁音叉锁定的共鸣频率。'),
        successText:
          '寒霜戏法瞬间凝滞了创口流汞，保住了她的性命。你轻叩《第七响冷铁音叉》，立刻辨出它校准的是北方深渊禁钟的破界基频——信使郑重将音叉与《七响裂钟铭文拓片》一并交到你手中。',
        failText:
          '寒气未能彻底阻断重金属入血，信使在弥留之际将《七响裂钟铭文拓片》塞入你掌心，音叉却因魔能过载崩裂了一股。',
        rewards: {
          gold: 18,
          xp: 105,
          itemId: 'itm_coldiron_tuning_fork',
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 8 },
          worldFlag: 'wv_02_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 70,
          itemId: null,
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: {},
          worldFlag: 'wv_02_resolved'
        },
        followUpConsequence: {
          flag: 'tiefling_courier_saved',
          journalNote: '冻结水银毒伤救下提夫林信使，测出冷铁音叉与裂冠第七响禁钟的共振波长。',
          worldMutation: '岩壁凹处只余下冻结的银灰毒血痕迹。'
        }
      },
      {
        id: 'wv02_insight_last_testimony',
        skill: '洞悉',
        dc: 12,
        label: formatBG3CheckOption('洞悉', 12, '俯身替她挡住冷雨，顺着她视线望向的对岸树梢排查伏击者来向。'),
        successText:
          '你敏锐察觉她担心的并非死亡，而是灭口者去而复返。确认高崖追兵已远遁后，她终于松开紧绷心神任你施救，并交出《第七响冷铁音叉》与《七响裂钟铭文拓片》，指明伏击者身穿伪装成猎户的灰蜡军靴。',
        failText:
          '追兵虽已撤走，你却耽搁了止血良机；她在咽气前指了指怀中的《七响裂钟铭文拓片》，留下一声叹息。',
        rewards: {
          gold: 22,
          xp: 100,
          itemId: 'itm_coldiron_tuning_fork',
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { border_wardens: 8 },
          worldFlag: 'wv_02_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: {},
          worldFlag: 'wv_02_resolved'
        },
        followUpConsequence: {
          flag: 'tiefling_courier_saved',
          journalNote: '安抚并救下受袭信使，确认伏击信使的银羽射手正沿南峡古道清剿知情者。',
          worldMutation: '南峡驿道旁立起了警示冷箭伏击的树枝路标。'
        }
      }
    ]
  },

  {
    id: 'wv_10_blind_falconer_watchstone',
    title: '断碑风口的盲眼饲隼卒',
    biome: 'river_gorge',
    regionNameZh: '北峡鹰愁崖口',
    roadId: 'road_mill_to_goblin_pass',
    nearAnchorId: 'anchor_mill_gorge',
    propKind: WILDERNESS_PROP_KINDS.TRAVELER,
    placement: {
      coordinates: { x: -38.0, y: 7.2, z: -14.0 },
      offsetRange: { tMin: 0.12, tMax: 0.25, lateralMin: 3.0, lateralMax: 6.0 },
      triggerRadius: 5.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_10_resolved']
    },
    sceneText:
      '峡谷西侧迎风坡坐着一名双目蒙着灰布条的退伍巡林老卒，厚皮护臂上停着一只羽毛凌乱的苍鹰。苍鹰右爪铜管被某种利刃削去半截，翅根还插着半支涂有暗银漆的轻弩断箭。老卒侧耳听着风声，沙哑开口：“是过路的商客，还是来补刀的银羽狗？老头子眼睛瞎在三年前的煤窑火里，可我这扁毛畜生认得北崖哨台血腥味。”',
    approaches: [
      {
        id: 'wv10_persuasion_wardens_code',
        skill: '游说',
        dc: 12,
        advantageBackgrounds: ['mercenary_veteran', 'wilderness_outlander'],
        label: formatBG3CheckOption('游说', 12, '报出霜松巡林卫的旧式换岗口令，请他允许你查验苍鹰带回的断箭与铜管。'),
        successText:
          '老卒紧绷的肩膀蓦然松弛，摸索着解下苍鹰腿上的残管与那截《银漆尾羽断箭》，又从背囊取出珍藏的《苦艾祛汞灵膏》塞给你：“替北崖哨台枉死的小子们讨个公道。”',
        failText:
          '老卒对你的口音仍有戒心，只肯把那截插伤爱禽的《银漆尾羽断箭》丢在石上，挥手唤鹰飞入云雾。',
        rewards: {
          gold: 15,
          xp: 90,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: { border_wardens: 10 },
          worldFlag: 'wv_10_resolved'
        },
        failRewards: {
          gold: 0,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: {},
          worldFlag: 'wv_10_resolved'
        },
        followUpConsequence: {
          flag: 'blind_falconer_allied',
          journalNote: '获盲眼饲隼老卒信任，取得北崖哨台传讯鹰带回的银漆尾羽断箭。',
          worldMutation: '苍鹰在峡谷高空盘旋巡视，为小队预警北道埋伏。'
        }
      },
      {
        id: 'wv10_medicine_treat_hawk',
        skill: '医术',
        dc: 11,
        advantageClasses: ['ranger', 'cleric'],
        label: formatBG3CheckOption('医术', 11, '取出细镊与净水，先替躁动不安的传讯苍鹰拔除翅根碎刺并敷药。'),
        successText:
          '苍鹰温顺地收拢双翼蹭了蹭你的手背。盲眼老卒听出爱禽悲鸣转为轻啼，眼眶微红，当即将《银漆尾羽断箭》、铜管残片与一罐祖传《苦艾祛汞灵膏》倾囊相赠。',
        failText:
          '苍鹰吃痛啄破了你的手指（受 1 点穿刺伤），好在断箭顺利脱落，老卒叹息着将《银漆尾羽断箭》留给了你。',
        failDamage: 1,
        rewards: {
          gold: 15,
          xp: 95,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: { border_wardens: 10 },
          worldFlag: 'wv_10_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: { border_wardens: 3 },
          worldFlag: 'wv_10_resolved'
        },
        followUpConsequence: {
          flag: 'blind_falconer_allied',
          journalNote: '救治巡林卫传讯苍鹰，确认北崖失联哨兵系遭官造银羽弩箭射杀。',
          worldMutation: '伤愈的苍鹰重返霜松岭上空盘旋。'
        }
      },
      {
        id: 'wv10_perception_tube_cipher',
        skill: '察觉',
        dc: 12,
        advantageClasses: ['rogue', 'ranger'],
        label: formatBG3CheckOption('察觉', 12, '细看被削断的传讯铜管内壁，辨认哨兵临死前用指甲刮出的方位刻痕。'),
        successText:
          '借着斜阳，你从铜管残壁读出“银羽夜车，向北入渊”八处急促划痕，连同那支《银漆尾羽断箭》一并收入证物袋。老卒赞叹你的眼力，奉上行军药膏助你上路。',
        failText:
          '铜管内壁血渍模糊难辨，但拔下的《银漆尾羽断箭》本身已是无可辩驳的灭口物证。',
        rewards: {
          gold: 18,
          xp: 90,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: { border_wardens: 8 },
          worldFlag: 'wv_10_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: {},
          worldFlag: 'wv_10_resolved'
        },
        followUpConsequence: {
          flag: 'blind_falconer_allied',
          journalNote: '从传讯鹰残管刻痕中锁定银羽暗卫护送夜车北入深渊的动向。',
          worldMutation: '老卒收拾行囊前往巡林卫旧营通报消息。'
        }
      }
    ]
  },

  {
    id: 'wv_13_collapsed_aqueduct_smuggler_cache',
    title: '坍塌引水石渠暗拱的走私吊篮',
    biome: 'river_gorge',
    regionNameZh: '水车上游断渠崖壁',
    roadId: 'road_mill_to_crowncrag',
    nearAnchorId: 'anchor_mill_gorge',
    propKind: WILDERNESS_PROP_KINDS.CHEST,
    placement: {
      coordinates: { x: 38.0, y: 6.8, z: -8.0 },
      offsetRange: { tMin: 0.08, tMax: 0.22, lateralMin: -8.0, lateralMax: -4.0 },
      triggerRadius: 5.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_13_resolved']
    },
    reactiveVariants: {
      waterwheel_freed: '下游水车疏通后，引水渠水位下降了半尺，原本淹在水帘后的滑轮铁索清晰露了出来。'
    },
    sceneText:
      '半坍塌的古罗马式输水石拱横跨支流涧口，冰凉水帘从缺口倾泻而下。水雾掩映的拱洞背阴处，竟钉着一组抹满羊油消音的铁滑轮，悬吊着一只裹了三层油布的樟木扁箱，箱底水洼里沉淀着一层沉甸甸的暗红砂砾。',
    approaches: [
      {
        id: 'wv13_sleight_disarm_bellwire',
        skill: '巧手',
        dc: 13,
        advantageClasses: ['rogue'],
        label: formatBG3CheckOption('巧手', 13, '探入水帘剪断连向岩顶铜铃的警戒细铜丝，无声降下走私吊篮。'),
        successText:
          '冰水刺骨，你指尖却稳如磐石，剪断警铃丝后顺滑轮放下扁箱。箱内除了一袋封口走私银币与二环卷轴，底槽还留着从上游冲刷下来的《上游暗渠的朱砂汞渣》样本瓶。',
        failText:
          '铜丝崩断撞响了岩隙暗铃，虽然无人立刻现身，但配重铅锤砸裂了半边木箱，你只从浅滩捞起了那瓶《上游暗渠的朱砂汞渣》与零散银币。',
        rewards: {
          gold: 35,
          xp: 95,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: { wayfarer_guild: 6 },
          worldFlag: 'wv_13_resolved'
        },
        failRewards: {
          gold: 12,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: {},
          worldFlag: 'wv_13_resolved'
        },
        followUpConsequence: {
          flag: 'aqueduct_smuggler_looted',
          journalNote: '在坍塌引水石渠背后截获走私吊篮，取得高纯度上游朱砂汞渣。',
          worldMutation: '引水石渠后的隐秘滑轮已被拆除。'
        }
      },
      {
        id: 'wv13_investigation_sediment',
        skill: '调查',
        dc: 12,
        advantageClasses: ['wizard'],
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '淘洗石渠涡流槽里的暗红重砂，追溯其水脉源头并撬开吊箱锁鼻。'),
        successText:
          '重砂比重远超寻常赤铁矿——唯有大规模水银提纯或防腐秘仪才会排出此等尾砂。你收集好《上游暗渠的朱砂汞渣》，再借铁钎别开箱锁，取走了里头的路费与秘银卷轴。',
        failText:
          '箱锁锈死难开，被你砸毁时损及了箱中羊皮卷，所幸水洼与箱底的《上游暗渠的朱砂汞渣》分毫未损。',
        rewards: {
          gold: 30,
          xp: 90,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: { wayfarer_guild: 5 },
          worldFlag: 'wv_13_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: {},
          worldFlag: 'wv_13_resolved'
        },
        followUpConsequence: {
          flag: 'aqueduct_smuggler_looted',
          journalNote: '经水脉重砂勘验，证实北方上游深渊存在持续排污的巨型炼汞设施。',
          worldMutation: '断渠浅滩的朱砂沉积点已标注于地图。'
        }
      },
      {
        id: 'wv13_athletics_climb_arch',
        skill: '运动',
        dc: 12,
        advantageClasses: ['fighter', 'ranger'],
        label: formatBG3CheckOption('运动', 12, '徒手攀上湿滑石拱顶梁，直接砍断吊索将整只樟木扁箱抱上干岸。'),
        successText:
          '你顶着飞溅水花攀上拱肩，一剑斩断油索抱箱跃回岩台，箱内的走私银钱、卷轴与《上游暗渠的朱砂汞渣》尽数落入囊中。',
        failText:
          '苔石滑脚令你跌入及膝冰水（受 2 点寒冷与钝击伤），好在木箱也一并砸落浅滩，你从中拾起了完好的《上游暗渠的朱砂汞渣》。',
        failDamage: 2,
        rewards: {
          gold: 32,
          xp: 90,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: {},
          worldFlag: 'wv_13_resolved'
        },
        failRewards: {
          gold: 14,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: {},
          worldFlag: 'wv_13_resolved'
        },
        followUpConsequence: {
          flag: 'aqueduct_smuggler_looted',
          journalNote: '攀上古引水渠斩断走私吊索，夺获朱砂汞渣证物。',
          worldMutation: '石拱下只剩半截摇荡的断绳。'
        }
      }
    ]
  },

  {
    id: 'wv_23_frostpine_signal_pyre',
    title: '被泼阻燃剂的风口狼烟台',
    biome: 'river_gorge',
    regionNameZh: '霜松北望烽燧',
    roadId: 'road_mill_to_goblin_pass',
    nearAnchorId: 'anchor_mill_gorge',
    propKind: WILDERNESS_PROP_KINDS.SHRINE,
    placement: {
      coordinates: { x: -46.0, y: 9.2, z: -42.0 },
      offsetRange: { tMin: 0.42, tMax: 0.56, lateralMin: 5.0, lateralMax: 9.0 },
      triggerRadius: 5.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_23_resolved']
    },
    sceneText:
      '俯瞰河谷的石砌烽火台上，码得整整齐齐的松明柴垛非但没有点燃，反而泛着一层刺鼻的灰白卤水霜——有人故意用湿硝卤浇透了狼烟柴。火台石沿钉着一支尾羽刷银漆的断箭，箭尖死死穿透了一只包铜岩羊军号。',
    approaches: [
      {
        id: 'wv23_investigation_sabotage',
        skill: '调查',
        dc: 12,
        advantageClasses: ['ranger', 'rogue'],
        label: formatBG3CheckOption('调查', 12, '拔下钉穿军号的银羽箭矢，检视柴垛底部残留的阻燃药液与靴印。'),
        successText:
          '靴印显示破坏者并非翻山魔物，而是熟知烽火台死角的正规军靴。你完整起出《银漆尾羽断箭》，并修复了那只仅铜箍受损的《霜松裂纹巡林号角》。',
        failText:
          '强拔箭杆时折损了号角吹口，但那截《银漆尾羽断箭》的制式烙印清晰可辨。',
        rewards: {
          gold: 16,
          xp: 90,
          itemId: 'itm_warden_horn_of_frostpine',
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: { border_wardens: 10 },
          worldFlag: 'wv_23_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: { border_wardens: 4 },
          worldFlag: 'wv_23_resolved'
        },
        followUpConsequence: {
          flag: 'frostpine_beacon_relit',
          journalNote: '查明霜松烽火台系遭内部银羽暗卫浇卤瘫痪，寻回巡林卫军号与银羽断箭。',
          worldMutation: '更换干柴后的霜松烽火台重新具备了示警能力。'
        }
      },
      {
        id: 'wv23_arcana_ignite_beacon',
        skill: '奥术',
        dc: 12,
        advantageClasses: ['wizard', 'warlock'],
        label: formatBG3CheckOption('奥术', 12, '先取下号角与断箭，再以塑能高温蒸发卤水霜重新燃起巡林卫警戒烟柱。'),
        successText:
          '赤红火舌舔舐柴垛，白卤嗤嗤化雾散尽，一道笔直狼烟冲上峡谷云霄。远处残存的巡林哨所随之鸣号回应，你收妥《银漆尾羽断箭》与《霜松裂纹巡林号角》。',
        failText:
          '湿卤爆开一团呛人浓烟熏黑了袖口，烽火虽未燃透，你仍顺利带走了《银漆尾羽断箭》。',
        rewards: {
          gold: 15,
          xp: 95,
          itemId: 'itm_warden_horn_of_frostpine',
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: { border_wardens: 12 },
          worldFlag: 'wv_23_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: { border_wardens: 4 },
          worldFlag: 'wv_23_resolved'
        },
        followUpConsequence: {
          flag: 'frostpine_beacon_relit',
          journalNote: '以奥术烈焰重燃被瘫痪的霜松狼烟台，鼓舞了北峡巡林卫残部士气。',
          worldMutation: '霜松岭高处升起了久违的巡林卫警戒狼烟。'
        }
      },
      {
        id: 'wv23_athletics_split_dry_core',
        skill: '运动',
        dc: 11,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('运动', 11, '劈开外层浸卤原木露出干燥松脂内芯，打火重燃烽燧并收走证物。'),
        successText:
          '重刃连劈数下，富含松脂的木芯遇火即燃。你在熊熊火光旁拔下《银漆尾羽断箭》，将《霜松裂纹巡林号角》挂上腰间。',
        failText:
          '原木湿滑弹偏了刀口，你未能点着狼烟，但将《银漆尾羽断箭》妥善收入囊中。',
        rewards: {
          gold: 14,
          xp: 85,
          itemId: 'itm_warden_horn_of_frostpine',
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: { border_wardens: 8 },
          worldFlag: 'wv_23_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 55,
          itemId: null,
          exhibitId: 'clue_silver_fletched_shaft',
          factionDelta: {},
          worldFlag: 'wv_23_resolved'
        },
        followUpConsequence: {
          flag: 'frostpine_beacon_relit',
          journalNote: '劈柴重燃北峡狼烟台，取走钉在石台上的银羽灭口断箭。',
          worldMutation: '烽火台的火光驱散了北坡寒雾。'
        }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // BIOME 3: AUTUMN_OAK_WOOD (深秋古橡林 / 南来商道与东西林间秘径)
  // -------------------------------------------------------------------------
  {
    id: 'wv_03_quicksilver_druid_circle',
    title: '银雨共鸣的苔衣古德鲁伊石环',
    biome: 'autumn_oak_wood',
    regionNameZh: '金叶古橡林腹地',
    roadId: 'road_mill_to_sunken_abbey',
    nearAnchorId: 'anchor_sunken_abbey',
    propKind: WILDERNESS_PROP_KINDS.SHRINE,
    placement: {
      coordinates: { x: -54.0, y: 5.8, z: 46.0 },
      offsetRange: { tMin: 0.25, tMax: 0.42, lateralMin: 6.0, lateralMax: 12.0 },
      triggerRadius: 6.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_03_resolved']
    },
    sceneText:
      '穿过铺满赭红落叶的橡树林，七座覆满厚重青苔的古德鲁伊立石围成静谧圆阵。诡异的是，林间滴落的雨水并未渗入泥土，而是在石环中心凝成数百颗悬浮颤动的银白水珠，随着北方地底传来的隐约脉动发出低沉蜂鸣；圆心石臼里弃置着一只焊死了冬至刻度的黄铜星盘外环。',
    approaches: [
      {
        id: 'wv03_arcana_harmonize',
        skill: '奥术',
        dc: 13,
        advantageClasses: ['wizard', 'warlock'],
        label: formatBG3CheckOption('奥术', 13, '顺着自然魔网节拍拨正中心石臼的导流槽，平息水银雨珠的逆向共振。'),
        successText:
          '指尖魔力抚平了扭曲的地脉涟漪，悬浮银珠簌簌坠入石槽凝成无害矿砂。古石环馈赠出一缕温润林风，你无伤取出那枚《刻有裂冠坐标的黄铜星盘轮》与石龛下的秘银卷轴。',
        failText:
          '共振波骤然炸开，震得你耳膜嗡鸣（受 2 点雷鸣伤），悬浮雨珠四散溅落，好在石臼里的《刻有裂冠坐标的黄铜星盘轮》完好留存。',
        failDamage: 2,
        rewards: {
          gold: 20,
          xp: 100,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: { sunken_bell_abbey: 6 },
          worldFlag: 'wv_03_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: {},
          worldFlag: 'wv_03_resolved'
        },
        followUpConsequence: {
          flag: 'druid_circle_cleansed',
          journalNote: '净化古橡林德鲁伊石环的银汞地脉异响，寻获标定冬至裂冠坐标的黄铜星盘轮。',
          worldMutation: '古石环重归宁静，林间鸟雀重新在枝头落脚。'
        }
      },
      {
        id: 'wv03_religion_old_faith',
        skill: '宗教',
        dc: 12,
        advantageClasses: ['cleric', 'ranger'],
        advantageBackgrounds: ['monastery_scribe', 'wilderness_outlander'],
        label: formatBG3CheckOption('宗教', 12, '依古林荒野净水仪轨，以橡果与山泉洗去立石紫灰。'),
        successText:
          '随着污秽灰痕被山泉冲净，青苔重新泛出苍翠微光。入侵石环的秘仪残响自行退散，你恭敬取走不属于自然圣所的《刻有裂冠坐标的黄铜星盘轮》，并拾获前代林中隐士遗留的祛汞灵膏。',
        failText:
          '旧神仪轨稍有疏漏，石环久久不肯止息嗡鸣，你只得用厚布裹手强行取走《刻有裂冠坐标的黄铜星盘轮》。',
        rewards: {
          gold: 15,
          xp: 100,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: { sunken_bell_abbey: 8, border_wardens: 4 },
          worldFlag: 'wv_03_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: {},
          worldFlag: 'wv_03_resolved'
        },
        followUpConsequence: {
          flag: 'druid_circle_cleansed',
          journalNote: '借古林净水仪轨涤清德鲁伊立石，起出秘仪师遗落的裂冠星盘轮。',
          worldMutation: '苔衣立石散发着淡淡草木清香，驱散了附近沼泽瘴气。'
        }
      },
      {
        id: 'wv03_perception_trace_astronomer',
        skill: '察觉',
        dc: 12,
        advantageClasses: ['ranger'],
        label: formatBG3CheckOption('察觉', 12, '检视立石外围被长袍下摆扫过的落叶痕迹，找出秘仪观测者遗落的包裹。'),
        successText:
          '你在北侧主石根洞里翻出了一只遗落的羊皮工具袋，连同石臼中央那枚《刻有裂冠坐标的黄铜星盘轮》与二十余枚测绘津贴银币一并笑纳。',
        failText:
          '雨水冲淡了林地足迹，你仅取走了石臼中央最显眼的《刻有裂冠坐标的黄铜星盘轮》。',
        rewards: {
          gold: 28,
          xp: 90,
          itemId: null,
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: { border_wardens: 5 },
          worldFlag: 'wv_03_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: {},
          worldFlag: 'wv_03_resolved'
        },
        followUpConsequence: {
          flag: 'druid_circle_inspected',
          journalNote: '在古德鲁伊石环查获秘仪观测者校准冬至食相所用的黄铜星盘轮。',
          worldMutation: '石环中心的星盘已被移除，银雨异象渐弱。'
        }
      }
    ]
  },

  {
    id: 'wv_07_burned_alchemist_alembic',
    title: '林间焦毁木屋与失稳嬗变蒸馏器',
    biome: 'autumn_oak_wood',
    regionNameZh: '焦橡林间空地',
    roadId: 'road_mill_to_crowncrag',
    nearAnchorId: 'anchor_high_town',
    propKind: WILDERNESS_PROP_KINDS.CAMPSITE,
    placement: {
      coordinates: { x: 76.0, y: 6.4, z: -28.0 },
      offsetRange: { tMin: 0.34, tMax: 0.50, lateralMin: 6.0, lateralMax: 11.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_07_resolved']
    },
    sceneText:
      '几株焦黑秋橡环抱着一座被烧塌屋顶的林间炼金木屋。废墟灰烬尚带余温，唯独灶台上一套黄铜曲颈嬗变蒸馏器仍在诡异地自行沸腾——玻璃球腹内翻滚着零度以下的紫白冷焰，阀门已近胀裂边缘，一旁铁架上夹着半张未烧尽的配药手札与一只冷凝玻璃管。',
    approaches: [
      {
        id: 'wv07_arcana_vent_alembic',
        skill: '奥术',
        dc: 13,
        advantageClasses: ['wizard'],
        label: formatBG3CheckOption('奥术', 13, '逆时针旋开副冷凝阀泄出过载以太，安全萃取紫焰精华与炉灰证物。'),
        successText:
          '随着一声悠长气鸣，狂暴的紫白蒸汽顺铜管凝结成一瓶《凝霜紫焰炼金瓶》，残渣则在集灰皿中沉淀为完好的《冷焰紫灰玻璃管》。手札记载屋主曾受雇替裂冠圣堂提纯星界银汞，却在完工当夜遭纵火灭口。',
        failText:
          '曲颈瓶不堪重压砰然炸裂，刺骨寒霜擦过面颊（受 3 点冷冻伤）；待白雾散去，你从灶台铁槽里拾起了幸存的《冷焰紫灰玻璃管》。',
        failDamage: 3,
        rewards: {
          gold: 22,
          xp: 100,
          itemId: 'itm_alembic_frost_vial',
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: { cinder_crown_cabal: 5 },
          worldFlag: 'wv_07_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: {},
          worldFlag: 'wv_07_resolved'
        },
        followUpConsequence: {
          flag: 'burned_alchemist_solved',
          journalNote: '成功排空失控嬗变蒸馏器，获取冷焰紫灰样本与炼金师遭灭口的配药手札。',
          worldMutation: '林间焦屋的失控炼金器已安全停转。'
        }
      },
      {
        id: 'wv07_sleight_snatch_and_roll',
        skill: '巧手',
        dc: 13,
        advantageClasses: ['rogue'],
        label: formatBG3CheckOption('巧手', 13, '趁玻璃球腹尚未崩裂，疾探摘下冷凝管、手札与成品药瓶后翻出矮墙。'),
        successText:
          '你手起影落，刚携着《凝霜紫焰炼金瓶》与《冷焰紫灰玻璃管》跃出断窗，身后蒸馏器便炸成一团冰晶白雾，分毫未伤及你的衣角。',
        failText:
          '撤步慢了半拍，飞溅冰渣划伤了手背（受 2 点冷冻伤），炼金瓶摔碎在地，但怀里的《冷焰紫灰玻璃管》安然无恙。',
        failDamage: 2,
        rewards: {
          gold: 25,
          xp: 95,
          itemId: 'itm_alembic_frost_vial',
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: { wayfarer_guild: 5 },
          worldFlag: 'wv_07_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: {},
          worldFlag: 'wv_07_resolved'
        },
        followUpConsequence: {
          flag: 'burned_alchemist_solved',
          journalNote: '在蒸馏器炸裂前抢出冷焰紫灰与手札残页。',
          worldMutation: '木屋废墟覆盖了一层久久不化的奇异白霜。'
        }
      },
      {
        id: 'wv07_investigation_cellar_trapdoor',
        skill: '调查',
        dc: 12,
        advantageBackgrounds: ['guild_smith_apprentice', 'monastery_scribe'],
        label: formatBG3CheckOption('调查', 12, '用湿土沙袋远远闷熄炉底余烬，再搜查灶台下未被火舌波及的地窖暗格。'),
        successText:
          '失却热源的蒸馏器缓缓平息。你掀开灶下耐火石板，不仅取出了封装完好的《冷焰紫灰玻璃管》与《凝霜紫焰炼金瓶》，还找到了炼金师尚未花出去的订金银袋。',
        failText:
          '沙袋砸歪了铜架引发小规模霜爆，你在结冰的灰堆里找出了那支封存完好的《冷焰紫灰玻璃管》。',
        rewards: {
          gold: 36,
          xp: 100,
          itemId: 'itm_alembic_frost_vial',
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: { wayfarer_guild: 6 },
          worldFlag: 'wv_07_resolved'
        },
        failRewards: {
          gold: 12,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: {},
          worldFlag: 'wv_07_resolved'
        },
        followUpConsequence: {
          flag: 'burned_alchemist_solved',
          journalNote: '起出林间炼金师地窖遗物，确认冷焰紫灰源自深渊秘仪排异骨灰。',
          worldMutation: '焦木屋地窖已被彻底清查。'
        }
      }
    ]
  },

  {
    id: 'wv_08_oak_root_ancient_sword',
    title: '秋橡古根吞没的断誓古剑',
    biome: 'autumn_oak_wood',
    regionNameZh: '三百岁老橡坡',
    roadId: 'road_south_caravan_trail',
    nearAnchorId: 'anchor_mill_gorge',
    propKind: WILDERNESS_PROP_KINDS.SHRINE,
    placement: {
      coordinates: { x: -44.0, y: 6.2, z: 148.0 },
      offsetRange: { tMin: 0.15, tMax: 0.30, lateralMin: 5.0, lateralMax: 9.5 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_08_resolved']
    },
    sceneText:
      '一株需四人合抱的苍老红橡树屹立在古道高坡，金红落叶如厚毯铺陈。盘结隆起的巨根正中，斜插着一柄六百年前古王朝制式的冷锻大剑——木质与铁格早已长成一体，唯独剑柄护手下压着一卷新近塞入的油布羊皮拓片，显然有某位守夜人在逃亡途中将此树当成了秘密死信箱。',
    approaches: [
      {
        id: 'wv08_athletics_draw_blade',
        skill: '运动',
        dc: 14,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('运动', 14, '双足抵紧盘根，双手握住缠满苔藤的剑柄将整柄古剑连同密信一并拔出。'),
        successText:
          '老橡根瘤发出低沉崩裂声，寒光凛冽的《秋橡吞根断誓剑》终于重见天日！剑刃出鞘刹那抖落百年铁锈，护手下压着的《七响裂钟铭文拓片》亦完好落入你手中。',
        failText:
          '三百年树根咬合如铁，你虎口发麻未能拔出古剑，却顺着松动的剑格缝隙完整抽出了那卷《七响裂钟铭文拓片》。',
        rewards: {
          gold: 10,
          xp: 110,
          itemId: 'itm_oakroot_oathblade',
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { border_wardens: 6 },
          worldFlag: 'wv_08_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: {},
          worldFlag: 'wv_08_resolved'
        },
        followUpConsequence: {
          flag: 'oakroot_oathblade_drawn',
          journalNote: '自三百岁秋橡巨根中拔出古王朝断誓大剑，并起出守夜人藏匿的七响裂钟拓片。',
          worldMutation: '古橡树根间只留下一道深邃剑槽，落叶很快将其温柔覆满。'
        }
      },
      {
        id: 'wv08_religion_vigil_oath',
        skill: '宗教',
        dc: 12,
        advantageClasses: ['cleric'],
        advantageBackgrounds: ['monastery_scribe'],
        label: formatBG3CheckOption('宗教', 12, '诵念初代守夜骑士封剑归林的古祷词，令束剑木灵自行松开根系。'),
        successText:
          '低沉古语在秋林间回响，纠结的橡木根须竟似活物般缓缓舒展半寸。你毫不费力地奉出《秋橡吞根断誓剑》与护手下那份《七响裂钟铭文拓片》，剑身泛起温润银辉。',
        failText:
          '古祷词音节略有生疏，树根纹丝未动，但你仍小心翼翼地自剑格下取出了死信箱里的《七响裂钟铭文拓片》。',
        rewards: {
          gold: 15,
          xp: 105,
          itemId: 'itm_oakroot_oathblade',
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 10 },
          worldFlag: 'wv_08_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 3 },
          worldFlag: 'wv_08_resolved'
        },
        followUpConsequence: {
          flag: 'oakroot_oathblade_drawn',
          journalNote: '以初代守夜人祷文唤醒秋橡古剑，取得裂钟铭文拓片。',
          worldMutation: '老橡树枝叶无风轻响，似在目送旧剑重赴深渊之约。'
        }
      },
      {
        id: 'wv08_investigation_dead_drop',
        skill: '调查',
        dc: 11,
        advantageClasses: ['rogue', 'wizard'],
        label: formatBG3CheckOption('调查', 11, '不惊动古剑本体，循树皮暗刻的守夜钟形记号搜寻树根背面的全部藏物。'),
        successText:
          '你不费蛮力便在背面根穴摸到了整套联络密囊，取出《七响裂钟铭文拓片》、一笔应急差旅银币与一罐封蜡完好的《苦艾祛汞灵膏》。',
        failText:
          '背面树穴已被松鼠掏乱，好在压在剑格正下方的《七响裂钟铭文拓片》完好无损。',
        rewards: {
          gold: 30,
          xp: 90,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 6 },
          worldFlag: 'wv_08_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: {},
          worldFlag: 'wv_08_resolved'
        },
        followUpConsequence: {
          flag: 'oakroot_dead_drop_cleared',
          journalNote: '起出老橡坡守夜人死信箱中的七响裂钟拓片与应急补给。',
          worldMutation: '断誓古剑依旧静立于秋橡根冠之间。'
        }
      }
    ]
  },

  {
    id: 'wv_17_poacher_snare_silver_stag',
    title: '角生银霜的垂死牡鹿与偷猎者',
    biome: 'autumn_oak_wood',
    regionNameZh: '赤溪饮鹿滩',
    roadId: 'road_mill_to_crowncrag',
    nearAnchorId: 'anchor_mill_gorge',
    propKind: WILDERNESS_PROP_KINDS.CAMPSITE,
    placement: {
      coordinates: { x: 52.0, y: 5.8, z: 6.0 },
      offsetRange: { tMin: 0.16, tMax: 0.30, lateralMin: 5.5, lateralMax: 10.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_17_resolved']
    },
    sceneText:
      '林间浅溪泛着不正常的暗红油光。一头体格雄健的八叉公鹿被钢丝套索绊倒在溪滩上，鹿角与口鼻竟结着一层细密如银粉的结晶；不远处缩着一名面色惨白的年轻偷猎者，连猎弓都不敢去捡：“别吃它的肉！它喝了北山流下来的红溪水，血里全是会动的银珠子！”',
    approaches: [
      {
        id: 'wv17_medicine_cleanse_stag',
        skill: '医术',
        dc: 12,
        advantageClasses: ['cleric', 'ranger'],
        label: formatBG3CheckOption('医术', 12, '割断套索并以硫磺苦艾粉替牡鹿催吐毒水，同时采集溪滩汞渣证物。'),
        successText:
          '公鹿呕出暗红毒涎，喘息渐平，挣扎起身朝你低首致意后跃入净林。偷猎者羞愧难当，主动交出从上游捡到的《上游暗渠的朱砂汞渣》皮袋与自己的祛毒药膏，发誓再不踏足毒溪。',
        failText:
          '重金属早已蚀穿脏腑，你只能给牡鹿一个干脆痛快的解脱，并从溪床淤泥里刮取了《上游暗渠的朱砂汞渣》以免更多林兽误饮。',
        rewards: {
          gold: 12,
          xp: 95,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: { border_wardens: 8, sunken_bell_abbey: 4 },
          worldFlag: 'wv_17_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: { border_wardens: 3 },
          worldFlag: 'wv_17_resolved'
        },
        followUpConsequence: {
          flag: 'silver_stag_saved',
          journalNote: '救治误饮暗渠毒水的林间牡鹿，采集到自裂冠深渊流出的朱砂汞渣。',
          worldMutation: '偷猎者在赤溪旁钉上了禁饮毒水的木牌。'
        }
      },
      {
        id: 'wv17_intimidate_poacher',
        skill: '威吓',
        dc: 12,
        advantageClasses: ['fighter'],
        advantageBackgrounds: ['mercenary_veteran'],
        label: formatBG3CheckOption('威吓', 12, '喝令偷猎者交出所有从上游暗渠捡来的违禁物件，并立刻填埋毒水坑。'),
        successText:
          '偷猎者吓得双膝发软，不仅老实掏出用油纸包着的《上游暗渠的朱砂汞渣》和私攒的皮毛钱，还抡起铁锹引清泉冲散毒滩，替受困公鹿解开了钢索。',
        failText:
          '偷猎者丢下背囊撒腿逃进密林，你割开套索放走虚弱的公鹿，从背囊里翻出了《上游暗渠的朱砂汞渣》。',
        rewards: {
          gold: 26,
          xp: 85,
          itemId: null,
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: { border_wardens: 6 },
          worldFlag: 'wv_17_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 55,
          itemId: null,
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: {},
          worldFlag: 'wv_17_resolved'
        },
        followUpConsequence: {
          flag: 'toxic_brook_quarantined',
          journalNote: '勒令偷猎者封堵受污染林间支流，取得上游朱砂汞渣样本。',
          worldMutation: '赤溪浅滩已被碎石筑坝改道。'
        }
      },
      {
        id: 'wv17_investigation_brook_vein',
        skill: '调查',
        dc: 12,
        advantageClasses: ['wizard'],
        label: formatBG3CheckOption('调查', 12, '逆着溪流勘查暗红重砂涌出的地下岩缝，确认其与北方古暗渠的连通走向。'),
        successText:
          '你在三十步外的石灰岩溶洞口找到了地下暗渠溢流口，不仅装满一管高纯度《上游暗渠的朱砂汞渣》，还捞起了一只随暗流冲出的密封二环法术卷轴筒。',
        failText:
          '溶洞湿滑幽深难以深入，你在溢流口采集了足够的《上游暗渠的朱砂汞渣》并解开了溪畔套索。',
        rewards: {
          gold: 15,
          xp: 95,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: { wayfarer_guild: 5 },
          worldFlag: 'wv_17_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_cinnabar_tailings',
          factionDelta: {},
          worldFlag: 'wv_17_resolved'
        },
        followUpConsequence: {
          flag: 'toxic_brook_quarantined',
          journalNote: '探明秋橡林毒溪连通裂冠深渊地下泄水暗渠，获取朱砂汞渣实证。',
          worldMutation: '溶洞溢流口被标记在调查海图上。'
        }
      }
    ]
  },

  {
    id: 'wv_28_caravan_straggler_packhorse',
    title: '陷于秋泥的商会失散账马',
    biome: 'autumn_oak_wood',
    regionNameZh: '南驿泥泞洼地',
    roadId: 'road_south_caravan_trail',
    nearAnchorId: 'anchor_mill_gorge',
    propKind: WILDERNESS_PROP_KINDS.WAGON,
    placement: {
      coordinates: { x: -51.0, y: 5.6, z: 186.0 },
      offsetRange: { tMin: 0.05, tMax: 0.18, lateralMin: -6.0, lateralMax: -3.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_28_resolved']
    },
    reactiveVariants: {
      afterDay2: '老账马在冷泥里困了一整夜，体力渐竭，但仍倔强地昂着头不让野狼靠近鞍囊。'
    },
    sceneText:
      '古商道旁的水洼泥沼里困着一匹烙有灰铁行商同盟火印的栗色老驮马。它两侧货筐早已在惊逃中撞散，断裂的木质鞍架夹层却露出一角涂过桐油的暗码算筹单；泥沼边缘徘徊着两头瘦骨嶙峋的灰狼，正伺机扑向动弹不得的牲口。',
    approaches: [
      {
        id: 'wv28_intimidate_wolves_rescue',
        skill: '威吓',
        dc: 12,
        advantageClasses: ['fighter', 'ranger', 'warlock'],
        label: formatBG3CheckOption('威吓', 12, '燃起松明火把横刃怒喝驱散饿狼，再垫入树枝将老账马牵出泥潭。'),
        successText:
          '火光与杀气迫得灰狼夹尾遁入深林。老驮马通人性般配合着踏上树枝脱困，你从断裂鞍架里完整取出《鞍架夹层暗码货单》，并在侧袋找回一匣商会应急津贴与护甲披风。',
        failText:
          '头狼扑咬了一口你的护腕才退走（受 2 点穿刺伤）；你救出受惊的老驮马，自破损鞍架中取回《鞍架夹层暗码货单》。',
        failDamage: 2,
        rewards: {
          gold: 30,
          xp: 90,
          itemId: 'itm_silverwatch_signet_cloak',
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: { wayfarer_guild: 12 },
          worldFlag: 'wv_28_resolved'
        },
        failRewards: {
          gold: 14,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: { wayfarer_guild: 5 },
          worldFlag: 'wv_28_resolved'
        },
        followUpConsequence: {
          flag: 'guild_packhorse_rescued',
          journalNote: '救出南道受困的灰铁商会账马，起出记录十二批生冷铁矿真实去向的暗码货单。',
          worldMutation: '脱困的老驮马循着熟路自行返回了碎石峡谷驿站。'
        }
      },
      {
        id: 'wv28_athletics_haul_mud',
        skill: '运动',
        dc: 13,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('运动', 13, '趁狼群尚未合围，踏入泥沼以缰绳套肩硬生生将老马连鞍拔出深泥。'),
        successText:
          '泥浆发出沉闷拔塞声，你一鼓作气将整匹驮马拽上石道，狼群见猎物脱困只得悻悻退去。你在鞍架暗槽里收获了《鞍架夹层暗码货单》与商会备用银袋。',
        failText:
          '深泥湿滑令你摔了一身泥浆，只得先割断鞍带取走《鞍架夹层暗码货单》与轻便财物，再砍树枝慢慢引马脱困。',
        rewards: {
          gold: 34,
          xp: 95,
          itemId: null,
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: { wayfarer_guild: 10 },
          worldFlag: 'wv_28_resolved'
        },
        failRewards: {
          gold: 15,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: { wayfarer_guild: 4 },
          worldFlag: 'wv_28_resolved'
        },
        followUpConsequence: {
          flag: 'guild_packhorse_rescued',
          journalNote: '自泥沼救起商会账马，截获冷铁转运暗码货单。',
          worldMutation: '南驿泥洼旁铺上了供后人落脚的松枝排。'
        }
      },
      {
        id: 'wv28_sleight_extract_cipher',
        skill: '巧手',
        dc: 12,
        advantageClasses: ['rogue'],
        label: formatBG3CheckOption('巧手', 12, '投掷干肉引开灰狼视线，悄步上前拆开鞍架铜铆取出夹层油纸。'),
        successText:
          '饿狼争抢干肉之际，你已利落卸开鞍架暗铆取走《鞍架夹层暗码货单》与暗袋银币，顺手砍开缠住马蹄的藤蔓放老马奔回驿站。',
        failText:
          '马匹受惊尥蹶子踢飞了钱袋，好在《鞍架夹层暗码货单》已被你稳稳抓在掌中。',
        rewards: {
          gold: 28,
          xp: 90,
          itemId: null,
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: { wayfarer_guild: 8 },
          worldFlag: 'wv_28_resolved'
        },
        failRewards: {
          gold: 6,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: {},
          worldFlag: 'wv_28_resolved'
        },
        followUpConsequence: {
          flag: 'guild_packhorse_rescued',
          journalNote: '巧取受困账马鞍架中的行会暗码货单，揭露被劫矿车皆在南峡换装北运。',
          worldMutation: '失散账马摆脱藤蔓跑回了商队营地。'
        }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // BIOME 4: WALLED_TOWN (鸦冠设防边城外廓 / 绞刑架岔路与东坡官道)
  // -------------------------------------------------------------------------
  {
    id: 'wv_09_plague_cart_quarantine_post',
    title: '鸦冠城郊弃置的灰蜡检疫药车',
    biome: 'walled_town',
    regionNameZh: '鸦冠南门外廓坡道',
    roadId: 'road_mill_to_crowncrag',
    nearAnchorId: 'anchor_high_town',
    propKind: WILDERNESS_PROP_KINDS.WAGON,
    placement: {
      coordinates: { x: 138.0, y: 6.8, z: -62.0 },
      offsetRange: { tMin: 0.72, tMax: 0.88, lateralMin: -5.5, lateralMax: -2.5 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_09_resolved']
    },
    sceneText:
      '距离鸦冠设防边城南门尚有百步的岔道旁，停着一辆钉满黄木警告牌的封闭药车，牌上大书“灰肺疫尸，严禁启封”。然而车厢缝隙非但没有尸臭，反倒飘出清冽的高山苦艾与高纯硝石气味，车门铜锁上压着一枚与货栈失窃案如出一辙的灰蜡裂冠印。',
    approaches: [
      {
        id: 'wv09_medicine_expose_hoax',
        skill: '医术',
        dc: 12,
        advantageClasses: ['cleric'],
        label: formatBG3CheckOption('医术', 12, '嗅辨车底渗液——拆穿所谓“灰肺疫车”实为偷运祛汞药膏与硝石的幌子。'),
        successText:
          '根本没有任何疫病患者！车厢内装满了专供深渊苦役镇压水银痉挛的《苦艾祛汞灵膏》与一整叠《灰蜡火油征购单》副联。你取走实证与两罐灵膏，将假疫牌一把折断。',
        failText:
          '撬门时撞破了一坛刺鼻氨水熏得双目流泪，但你仍从箱顶抽出了《灰蜡火油征购单》副联。',
        rewards: {
          gold: 25,
          xp: 95,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: { wayfarer_guild: 8, sunken_bell_abbey: 5 },
          worldFlag: 'wv_09_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: {},
          worldFlag: 'wv_09_resolved'
        },
        followUpConsequence: {
          flag: 'crowncrag_plague_hoax_exposed',
          journalNote: '揭穿鸦冠城外假检疫药车，查获灰蜡火油征购单与大批祛汞药剂。',
          worldMutation: '城郊商旅不再受假疫情告示恐吓，南门货流恢复顺畅。'
        }
      },
      {
        id: 'wv09_sleight_pick_greywax_lock',
        skill: '巧手',
        dc: 13,
        advantageClasses: ['rogue'],
        label: formatBG3CheckOption('巧手', 13, '保持灰蜡封条完整，从车厢底板活页潜入取走账单与贵重药罐。'),
        successText:
          '封条纹丝未动，车内最值钱的《苦艾祛汞灵膏》、押车暗银与《灰蜡火油征购单》却已被你搬得一干二净，待接应的秘仪车夫回来只会面对一口空箱。',
        failText:
          '底板铁钉勾破了袖口，灰蜡封条裂成两半，你迅速取走《灰蜡火油征购单》与散碎银币撤离现场。',
        rewards: {
          gold: 38,
          xp: 95,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: { wayfarer_guild: 6 },
          worldFlag: 'wv_09_resolved'
        },
        failRewards: {
          gold: 14,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: {},
          worldFlag: 'wv_09_resolved'
        },
        followUpConsequence: {
          flag: 'crowncrag_plague_hoax_exposed',
          journalNote: '不动声色掏空城外灰蜡伪装药车，取得猛火岩油与硝石秘密征购凭据。',
          worldMutation: '伪装药车看似完好，内藏物资已悉数易主。'
        }
      },
      {
        id: 'wv09_investigation_wheel_ruts',
        skill: '调查',
        dc: 12,
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '核对车轴吃重压痕与鸦冠药剂铺批号，撬箱查扣违禁军需单据。'),
        successText:
          '深陷泥土三寸的轮辙出卖了它满载重矿油的事实。你撬开车门，查获了压在药箱下的《灰蜡火油征购单》、三十枚封口银币与一瓶急救灵膏。',
        failText:
          '铜锁极为坚固，你砸毁外锁强行取出了《灰蜡火油征购单》，却震碎了旁边的药陶罐。',
        rewards: {
          gold: 30,
          xp: 90,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: { wayfarer_guild: 8 },
          worldFlag: 'wv_09_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: {},
          worldFlag: 'wv_09_resolved'
        },
        followUpConsequence: {
          flag: 'crowncrag_plague_hoax_exposed',
          journalNote: '据轮辙吃重识破假疫车，缴获四十桶高纯硝石与猛火岩油的灰蜡征购单。',
          worldMutation: '鸦冠城卫得知消息后拖走了弃置空车。'
        }
      }
    ]
  },

  {
    id: 'wv_11_gallows_crossroad_pardoner',
    title: '绞刑架岔路兜售赎罪牌的游方修士',
    biome: 'walled_town',
    regionNameZh: '鸦冠西郊绞架十字路',
    roadId: 'road_mill_to_crowncrag',
    nearAnchorId: 'anchor_high_town',
    propKind: WILDERNESS_PROP_KINDS.TRAVELER,
    placement: {
      coordinates: { x: 118.0, y: 6.6, z: -44.0 },
      offsetRange: { tMin: 0.56, tMax: 0.70, lateralMin: 3.0, lateralMax: 6.5 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_11_resolved']
    },
    sceneText:
      '十字路口的空木绞刑架在秋风里吱嘎摇晃。一名披着油腻灰麻圣袍的胖修士支起小木桌，正唾沫横飞地向过路农夫兜售拇指大的“烬冠免灾铜牌”。你一眼瞥见那些铜牌背面尚未锉平的残字——竟是用半融化的灰铁商会稽查官腰牌重新浇铸而成的！',
    approaches: [
      {
        id: 'wv11_insight_corner_pardoner',
        skill: '洞悉',
        dc: 12,
        advantageClasses: ['cleric', 'rogue'],
        label: formatBG3CheckOption('洞悉', 12, '拈起一枚尚带炭窑烟臭的铜牌，冷冷盯住假修士闪烁的眼神追问货源。'),
        successText:
          '假修士额头冷汗涔涔，哪里还敢装神弄鬼，竹筒倒豆子般招认自己只是从雾林烧炭窑灰坑里捡了一包烧变形的铜铁回炉骗钱，忙不迭奉上原封未熔的那块《半融的稽查官铜牌》与全部骗来的银钱求你莫报商会。',
        failText:
          '假修士见势不妙掀翻木桌钻进灌木丛逃走，你从散落一地的假护身符里拣出了那块尚未回炉的《半融的稽查官铜牌》。',
        rewards: {
          gold: 35,
          xp: 95,
          itemId: 'itm_abbey_vigil_censer',
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: { wayfarer_guild: 10, sunken_bell_abbey: 5 },
          worldFlag: 'wv_11_resolved'
        },
        failRewards: {
          gold: 12,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: { wayfarer_guild: 4 },
          worldFlag: 'wv_11_resolved'
        },
        followUpConsequence: {
          flag: 'false_pardoner_exposed',
          journalNote: '在鸦冠绞架岔路抓获用遇害稽查官铜牌铸造假护身符的骗子，追回半融稽查铜牌。',
          worldMutation: '受骗农夫领回了铜币，绞架岔路的骗局摊位已被捣毁。'
        }
      },
      {
        id: 'wv11_religion_canonical_rebuke',
        skill: '宗教',
        dc: 13,
        advantageClasses: ['cleric'],
        advantageBackgrounds: ['monastery_scribe'],
        label: formatBG3CheckOption('宗教', 13, '当众背诵沉钟修道院《戒伪圣谕》，揭穿他袍下偷挂的修道院旧提炉与赃物。'),
        successText:
          '围观百姓哗然怒骂，假修士当场跪地求饶，交出从修道院废墟顺手牵羊的《沉钟守夜铜提炉》、钱袋以及那枚佐证谋杀案的《半融的稽查官铜牌》。',
        failText:
          '假修士胡搅蛮缠趁乱溜走，你在他丢弃的包裹里翻出了《半融的稽查官铜牌》。',
        rewards: {
          gold: 28,
          xp: 95,
          itemId: 'itm_abbey_vigil_censer',
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: { sunken_bell_abbey: 12, wayfarer_guild: 6 },
          worldFlag: 'wv_11_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: {},
          worldFlag: 'wv_11_resolved'
        },
        followUpConsequence: {
          flag: 'false_pardoner_exposed',
          journalNote: '以严正教义当众揭穿假修士，收回沉钟守夜铜提炉与商会稽查官遗牌。',
          worldMutation: '沉钟守夜派在边城民间的声望有所回升。'
        }
      },
      {
        id: 'wv11_intimidate_confiscate',
        skill: '威吓',
        dc: 13,
        advantageClasses: ['fighter', 'warlock'],
        label: formatBG3CheckOption('威吓', 13, '指了指头顶空荡荡的绞索，让他自己选是交出全部原牌赃物还是去上面晃荡。'),
        successText:
          '假修士脸色霎时白如死灰，双手哆嗦着捧出箱底未熔的《半融的稽查官铜牌》、一只修道院铜提炉与整袋银币，连滚带爬逃向南山。',
        failText:
          '他哭喊着引来了远处巡城卫兵的注意，你迅速抓起桌底那枚《半融的稽查官铜牌》先行离开是非地。',
        rewards: {
          gold: 40,
          xp: 90,
          itemId: 'itm_abbey_vigil_censer',
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: { wayfarer_guild: 8 },
          worldFlag: 'wv_11_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 55,
          itemId: null,
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: {},
          worldFlag: 'wv_11_resolved'
        },
        followUpConsequence: {
          flag: 'false_pardoner_exposed',
          journalNote: '震慑假修士缴获半融稽查官铜牌，坐实灰铁商会押运官遭灭口焚尸。',
          worldMutation: '十字路口的假赎罪摊彻底绝迹。'
        }
      }
    ]
  },

  {
    id: 'wv_21_mutinous_saltpeter_convoy',
    title: '东坡陷泥的硝石车与哗变车夫',
    biome: 'walled_town',
    regionNameZh: '鸦冠东门外石坡',
    roadId: 'road_crowncrag_to_silverwatch',
    nearAnchorId: 'anchor_high_town',
    propKind: WILDERNESS_PROP_KINDS.WAGON,
    placement: {
      coordinates: { x: 174.0, y: 7.2, z: -26.0 },
      offsetRange: { tMin: 0.12, tMax: 0.28, lateralMin: -5.0, lateralMax: -2.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_21_resolved']
    },
    sceneText:
      '满载木桶的四轮重车陷在鸦冠城外的车辙沟里。三名满脸煤灰的雇佣车夫举着火把围住一名披银灰军袍的押运军士，领头车夫怒吼道：“说好送去白银守望军塞，半路却逼我们改道往北边绝地送死！你怀里那张兵部调令怎么一股劣质松脂味？今天不结清双倍买命钱，老子一火把点了这车高纯硝石！”',
    approaches: [
      {
        id: 'wv21_persuasion_defuse_mutiny',
        skill: '游说',
        dc: 13,
        advantageBackgrounds: ['mercenary_veteran', 'guild_smith_apprentice'],
        label: formatBG3CheckOption('游说', 13, '劝车夫熄去危险火把，当场检验军士怀中火漆真伪以主持公道。'),
        successText:
          '车夫们信服你的公断退后半步；心虚的假押运军士转身欲逃，被车夫一扁担绊倒！你从他怀里搜出《灰蜡火油征购单》与松脂假印，车夫们感激你救了众人性命，分出一包爆破火药囊并将硝石车掉头送交灰铁商会。',
        failText:
          '口角升级间军士拔刀划伤车夫夺路逃窜，混乱中火星险些引燃木桶；你扑灭火星保住货车，从遗落的军袋里拾获《灰蜡火油征购单》。',
        rewards: {
          gold: 25,
          xp: 100,
          itemId: 'itm_sapper_blast_satchel',
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: { wayfarer_guild: 12, border_wardens: 5 },
          worldFlag: 'wv_21_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: { wayfarer_guild: 4 },
          worldFlag: 'wv_21_resolved'
        },
        followUpConsequence: {
          flag: 'nitre_convoy_redirected',
          journalNote: '平息鸦冠东坡硝石车哗变，截断运往深渊圣堂的猛火硝石补给并取得灰蜡征购单。',
          worldMutation: '整车高纯硝石已改道入库鸦冠行商分栈，深渊爆破储备被削弱。'
        }
      },
      {
        id: 'wv21_deception_impersonate_auditor',
        skill: '欺瞒',
        dc: 14,
        advantageClasses: ['rogue', 'warlock'],
        label: formatBG3CheckOption('欺瞒', 14, '板起面孔自称枢密院督运特使，命那名军士呈上提货密单核验签章。'),
        successText:
          '押运军士摸不准你的深浅，恭敬递上《灰蜡火油征购单》与贿赂银袋；你当众宣布征用整批危险军火并发放遣散费打发车夫离开，不费一兵一卒截下了圣堂补给与工兵火药包。',
        failText:
          '军士察觉你没有内环暗记，吹哨欲召同伴，却被早有怨气的车夫一拳打晕；你趁势取走他怀里的《灰蜡火油征购单》。',
        rewards: {
          gold: 36,
          xp: 100,
          itemId: 'itm_sapper_blast_satchel',
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: { cinder_crown_cabal: 6, wayfarer_guild: 6 },
          worldFlag: 'wv_21_resolved'
        },
        failRewards: {
          gold: 12,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: {},
          worldFlag: 'wv_21_resolved'
        },
        followUpConsequence: {
          flag: 'nitre_convoy_redirected',
          journalNote: '假扮督运特使骗取灰蜡火油征购单，兵不血刃截停深渊硝石车。',
          worldMutation: '哗变车队原地解散，硝石桶由城卫接管。'
        }
      },
      {
        id: 'wv21_intimidate_disarm_both',
        skill: '威吓',
        dc: 13,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('威吓', 13, '冷声提醒众人四十桶高纯硝石一旦炸开，方圆三十丈连块完整骨头都剩不下。'),
        successText:
          '领头车夫骇然把火把踩灭在泥水里，假军士更是面无人色地丢下武器投降。你收缴了他的《灰蜡火油征购单》、军饷袋与一只便携火药囊，押车交还商会。',
        failText:
          '车夫虽灭了火把，假军士却趁机翻下山坡逃走，只留下一只装有《灰蜡火油征购单》的皮护套。',
        rewards: {
          gold: 30,
          xp: 95,
          itemId: 'itm_sapper_blast_satchel',
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: { wayfarer_guild: 10 },
          worldFlag: 'wv_21_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_saltpeter_requisition',
          factionDelta: {},
          worldFlag: 'wv_21_resolved'
        },
        followUpConsequence: {
          flag: 'nitre_convoy_redirected',
          journalNote: '喝止险些引爆硝石车的哗变冲突，缴获灰蜡火油征购单。',
          worldMutation: '东坡道旁的硝石险情得以解除。'
        }
      }
    ]
  },

  {
    id: 'wv_25_wandering_apothecary_leech_jar',
    title: '城墙根下收购毒血的鸟嘴药师',
    biome: 'walled_town',
    regionNameZh: '鸦冠北墙背阴根',
    roadId: 'road_mill_to_crowncrag',
    nearAnchorId: 'anchor_high_town',
    propKind: WILDERNESS_PROP_KINDS.TRAVELER,
    placement: {
      coordinates: { x: 154.0, y: 7.0, z: -124.0 },
      offsetRange: { tMin: 0.90, tMax: 1.0, lateralMin: 8.0, lateralMax: 14.0 },
      triggerRadius: 5.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_25_resolved']
    },
    sceneText:
      '鸦冠高耸石墙投下的冷影里，一名戴着黄铜鸟嘴面罩的黑袍药师正用柳叶刀替一名手指颤抖的流亡矿工放血。流进玻璃罐的暗红血液里浮着星点银砂——药师非但不替矿工解毒，反而丢给他两枚铜板，小心翼翼地将毒血罐与一卷染血纱布收进铅衬药箱：“记住，对谁也别提北山石槽的事。”',
    approaches: [
      {
        id: 'wv25_medicine_confront_chirurgeon',
        skill: '医术',
        dc: 13,
        advantageClasses: ['cleric', 'wizard'],
        label: formatBG3CheckOption('医术', 13, '上前按住药箱，指出他正在收集活体排异的星界银汞血样而非治病放血。'),
        successText:
          '鸟嘴面罩下的呼吸猛地一滞。药师自知遇上内行，为免惊动城卫被吊死在广场，只得低声承认自己受裂冠离叛派委托私下研究解药，主动奉上《凝汞渗血绷带》、一罐成品《苦艾祛汞灵膏》并免费救治了那名矿工。',
        failText:
          '药师摔碎一只烟幕弹仓皇逃入暗巷，你替矿工包扎止血后，拾起了他遗落在石阶上的《凝汞渗血绷带》。',
        rewards: {
          gold: 20,
          xp: 100,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: { cinder_crown_cabal: 8, sunken_bell_abbey: 5 },
          worldFlag: 'wv_25_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: {},
          worldFlag: 'wv_25_resolved'
        },
        followUpConsequence: {
          flag: 'leech_apothecary_turned',
          journalNote: '在鸦冠北墙截获秘仪外围药师，取得活人替身排异所致的凝汞渗血绷带与解毒膏。',
          worldMutation: '受毒害的流亡矿工在城郊得到了真正有效的祛汞救治。'
        }
      },
      {
        id: 'wv25_sleight_swap_lead_case',
        skill: '巧手',
        dc: 13,
        advantageClasses: ['rogue'],
        label: formatBG3CheckOption('巧手', 13, '借过路挑夫擦肩遮挡，顺走他铅衬药箱顶格的血样卷宗与诊金袋。'),
        successText:
          '药师浑然不觉药箱轻了三分，直到走远才发现那卷关键的《凝汞渗血绷带》、一罐《苦艾祛汞灵膏》与三十枚银币已换了主人；你随手分给矿工五枚银币令其去正规修女处求医。',
        failText:
          '铅盒搭扣发出一声轻响惊动药师，你只抢出了顶层的《凝汞渗血绷带》，药师抱着余箱夺路而逃。',
        rewards: {
          gold: 28,
          xp: 95,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: { wayfarer_guild: 5 },
          worldFlag: 'wv_25_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: {},
          worldFlag: 'wv_25_resolved'
        },
        followUpConsequence: {
          flag: 'leech_apothecary_looted',
          journalNote: '自城墙根鸟嘴药师箱中巧取凝汞渗血绷带与解药。',
          worldMutation: '北墙根的私下采血点已人去影空。'
        }
      },
      {
        id: 'wv25_intimidate_seize_box',
        skill: '威吓',
        dc: 13,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('威吓', 13, '亮出兵刃堵住巷口，命鸟嘴药师留下整只铅衬样本箱与矿工解药。'),
        successText:
          '药师毫无搏杀胆量，乖乖放下《凝汞渗血绷带》、一瓶《苦艾祛汞灵膏》与封口银袋，摘下面罩灰溜溜钻进下水暗门。',
        failText:
          '药师将玻璃血罐砸向地面阻拦追击，你避开毒液飞溅，从翻倒的箱盖里捡起了未沾泥污的《凝汞渗血绷带》。',
        rewards: {
          gold: 26,
          xp: 90,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: { border_wardens: 5 },
          worldFlag: 'wv_25_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_quicksilver_blood_sample',
          factionDelta: {},
          worldFlag: 'wv_25_resolved'
        },
        followUpConsequence: {
          flag: 'leech_apothecary_looted',
          journalNote: '逼退鸦冠城外秘密收集水银毒血的药师，缴获凝汞渗血绷带。',
          worldMutation: '城墙暗巷的非法试药勾当被彻底震慑。'
        }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // BIOME 5: SUNKEN_MARSH_RUINS (沉钟沼泽遗迹 / 西南水网与半淹古道)
  // -------------------------------------------------------------------------
  {
    id: 'wv_06_sunken_barge_dusk_bell',
    title: '暮色水底自鸣的沉没运银驳船',
    biome: 'sunken_marsh_ruins',
    regionNameZh: '黑水芦苇沉湾',
    roadId: 'road_mill_to_sunken_abbey',
    nearAnchorId: 'anchor_sunken_abbey',
    propKind: WILDERNESS_PROP_KINDS.CHEST,
    placement: {
      coordinates: { x: -112.0, y: 3.4, z: 98.0 },
      offsetRange: { tMin: 0.62, tMax: 0.78, lateralMin: -8.0, lateralMax: -3.5 },
      triggerRadius: 6.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_06_resolved']
    },
    reactiveVariants: {
      afterDay2: '河湾退潮半尺，沉船倾斜的船首铜钟半露在碧绿水面上，随暗流每撞一次铅箱便发出一声闷响。'
    },
    sceneText:
      '芦苇苍茫的河湾浅滩处，一艘平底运货驳船斜沉在碧绿水草间，仅剩雕着渡鸦头的船首柱露出水面。每逢河底暗流涌动，浸在水下三尺处的船头黄铜钟便自行发出低沉闷响——透过清冽河水，能看见船舱底板卡着两只内衬厚铅皮的暗格货箱，舱口还缠着水蛇与腐烂缆绳。',
    approaches: [
      {
        id: 'wv06_athletics_dive_salvage',
        skill: '运动',
        dc: 12,
        advantageClasses: ['fighter', 'ranger'],
        label: formatBG3CheckOption('运动', 12, '深吸一口气潜入冰冷河湾，撬开沉船舱盖将铅衬货签与沉银箱拖上浅滩。'),
        successText:
          '你屏息劈开缠绕水草，在船钟低鸣声中硬生生拔开舱闩，捞出烙有暗记的《铅衬木箱的烙印木牌》、一整袋沉船饷银与密封蜡筒里的二环卷轴。',
        failText:
          '水蛇受惊擦过小腿，冰水呛得你胸口生疼（受 2 点寒冷伤），但你仍在浮出水面时死死攥回了那块关键的《铅衬木箱的烙印木牌》。',
        failDamage: 2,
        rewards: {
          gold: 38,
          xp: 100,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: { wayfarer_guild: 8 },
          worldFlag: 'wv_06_resolved'
        },
        failRewards: {
          gold: 12,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: {},
          worldFlag: 'wv_06_resolved'
        },
        followUpConsequence: {
          flag: 'sunken_barge_salvaged',
          journalNote: '潜入黑水沉湾驳船起出铅衬木箱烙印木牌，查清夜航驳船直通裂冠水门的秘密水路。',
          worldMutation: '卸去重箱压迫后，水底沉船铜钟终于停止了暮色哀鸣。'
        }
      },
      {
        id: 'wv06_investigation_winch_haul',
        skill: '调查',
        dc: 12,
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '利用岸边残存的系船绞盘与倒树杠杆，不入深水将船头暗舱吊离水面。'),
        successText:
          '粗缆绷紧吱呀作响，沉船前舱被稳稳抬高两尺露出水面。你干爽利落地取走《铅衬木箱的烙印木牌》、防水银匣与船长藏在铜钟内壁的修道院守夜提炉。',
        failText:
          '腐烂系缆中途崩断激起大片水花，所幸浮起的木箱碎片将《铅衬木箱的烙印木牌》送到了岸边芦苇丛。',
        rewards: {
          gold: 34,
          xp: 100,
          itemId: 'itm_abbey_vigil_censer',
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: { wayfarer_guild: 8, sunken_bell_abbey: 4 },
          worldFlag: 'wv_06_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: {},
          worldFlag: 'wv_06_resolved'
        },
        followUpConsequence: {
          flag: 'sunken_barge_salvaged',
          journalNote: '以岸边绞盘吊起沉没运银驳船前舱，获铅衬货签与沉钟提炉。',
          worldMutation: '半露水面的沉船残骸成了河湾水鸟栖息的木台。'
        }
      },
      {
        id: 'wv06_arcana_frost_platform',
        skill: '奥术',
        dc: 13,
        advantageClasses: ['wizard'],
        label: formatBG3CheckOption('奥术', 13, '在河面凝结三尺厚浮冰踏板并驱离水蛇，以法师之手隔水摄出铅箱证物。'),
        successText:
          '冰晶踏板直抵船首柱上方，无形奥术手掌探入浑水精准摘出《铅衬木箱的烙印木牌》、水密卷轴筒与沉银袋，靴底未沾半滴河泥。',
        failText:
          '暗流冲裂了薄冰边缘，法师之手仅抓出了最轻的《铅衬木箱的烙印木牌》，沉重钱袋滑入了更深河床。',
        rewards: {
          gold: 30,
          xp: 95,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: { sunken_bell_abbey: 5 },
          worldFlag: 'wv_06_resolved'
        },
        failRewards: {
          gold: 0,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: {},
          worldFlag: 'wv_06_resolved'
        },
        followUpConsequence: {
          flag: 'sunken_barge_salvaged',
          journalNote: '借冰霜踏板与法师之手自水底沉船取出裂冠水门铅箱货签。',
          worldMutation: '河湾水面的薄冰随暮雾渐渐消融。'
        }
      }
    ]
  },

  {
    id: 'wv_14_marsh_will_o_wisp_censer',
    title: '芦苇荡中引路的冷焰提炉',
    biome: 'sunken_marsh_ruins',
    regionNameZh: '沉钟外沼枯柳滩',
    roadId: 'road_mill_to_sunken_abbey',
    nearAnchorId: 'anchor_sunken_abbey',
    propKind: WILDERNESS_PROP_KINDS.SHRINE,
    placement: {
      coordinates: { x: -134.0, y: 4.5, z: 112.0 },
      offsetRange: { tMin: 0.80, tMax: 0.94, lateralMin: 5.0, lateralMax: 10.5 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_14_resolved']
    },
    sceneText:
      '浓雾弥漫的沼泽水湾旁，一株淹死半截的枯柳枝头悬着一只修道院银链铜提炉。炉孔里透出的并非温暖烛光，而是幽幽跳动的紫白冷焰，将水面照得宛如冥河；枯柳树根下的淤泥里半埋着一名淹死多时的灰袍弃徒，怀中紧抱着一只蜡封羊皮卷筒与玻璃灰管。',
    approaches: [
      {
        id: 'wv14_religion_banish_wisp',
        skill: '宗教',
        dc: 13,
        advantageClasses: ['cleric'],
        advantageBackgrounds: ['monastery_scribe'],
        label: formatBG3CheckOption('宗教', 13, '看破紫焰中寄宿的怨灵残响，以守夜安魂词超度死者再摘下提炉与灰管。'),
        successText:
          '清越祷音驱散了诱人踏入深沼的幻象，紫焰敛入炉心化作纯粹余烬。你安全收下《沉钟守夜铜提炉》与弃徒怀中的《冷焰紫灰玻璃管》。',
        failText:
          '怨灵尖啸着扑灭冷焰溅起刺骨寒雾（受 2 点暗蚀伤），你稳住心神未踏入泥潭，自树根旁拾回了《冷焰紫灰玻璃管》。',
        failDamage: 2,
        rewards: {
          gold: 18,
          xp: 100,
          itemId: 'itm_abbey_vigil_censer',
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: { sunken_bell_abbey: 12 },
          worldFlag: 'wv_14_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: { sunken_bell_abbey: 4 },
          worldFlag: 'wv_14_resolved'
        },
        followUpConsequence: {
          flag: 'marsh_wisp_laid_to_rest',
          journalNote: '在沉钟外沼超度携灰潜逃的修道院弃徒，获守夜铜提炉与冷焰紫灰样本。',
          worldMutation: '枯柳滩诱人迷途的鬼火已彻底熄灭。'
        }
      },
      {
        id: 'wv14_perception_spot_quicksand',
        skill: '察觉',
        dc: 12,
        advantageClasses: ['ranger'],
        advantageBackgrounds: ['wilderness_outlander'],
        label: formatBG3CheckOption('察觉', 12, '识破枯柳正前方毫无水草的流沙陷阱，绕踩老柳盘根从侧面取物。'),
        successText:
          '那团冷焰分明是引诱追兵陷落的障眼布置！你踩着坚硬沉木绕过吞人泥坑，将枝头《沉钟守夜铜提炉》、尸身上的《冷焰紫灰玻璃管》与路费银币尽数取回。',
        failText:
          '左脚险些陷入泥沼，你借长枝勾回了死者怀中的《冷焰紫灰玻璃管》，未敢再探身摘取高处提炉。',
        rewards: {
          gold: 24,
          xp: 95,
          itemId: 'itm_abbey_vigil_censer',
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: { border_wardens: 6, sunken_bell_abbey: 6 },
          worldFlag: 'wv_14_resolved'
        },
        failRewards: {
          gold: 6,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: {},
          worldFlag: 'wv_14_resolved'
        },
        followUpConsequence: {
          flag: 'marsh_wisp_laid_to_rest',
          journalNote: '避开沉沼流沙陷阱，起出秘仪弃徒携带的冷焰紫灰证物。',
          worldMutation: '流沙泥坑周围插上了警示芦苇杆。'
        }
      },
      {
        id: 'wv14_arcana_bottle_cold_flame',
        skill: '奥术',
        dc: 13,
        advantageClasses: ['wizard', 'warlock'],
        label: formatBG3CheckOption('奥术', 13, '隔空引导提炉中的星界冷焰归入水晶药瓶，消解沼泽幻雾。'),
        successText:
          '幽紫火苗顺着你的指诀乖顺滑入瓶中凝为《凝霜紫焰炼金瓶》，沼雾随之散开，露出树根下完好的《冷焰紫灰玻璃管》与银袋。',
        failText:
          '冷焰抗拒牵引骤然溃散，好在树根死士怀里密封的《冷焰紫灰玻璃管》未受波及。',
        rewards: {
          gold: 20,
          xp: 100,
          itemId: 'itm_alembic_frost_vial',
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: { cinder_crown_cabal: 6 },
          worldFlag: 'wv_14_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_violet_ash_phial',
          factionDelta: {},
          worldFlag: 'wv_14_resolved'
        },
        followUpConsequence: {
          flag: 'marsh_wisp_laid_to_rest',
          journalNote: '收束外沼提炉中的异界冷焰，获取冷焰紫灰玻璃管。',
          worldMutation: '沉钟外沼的紫雾异象消散无踪。'
        }
      }
    ]
  },

  {
    id: 'wv_19_sunken_scriptorium_lectern',
    title: '残拱水湾里的铜鹰密码读经台',
    biome: 'sunken_marsh_ruins',
    regionNameZh: '沉钟修道院外围残廊',
    roadId: 'road_mill_to_sunken_abbey',
    nearAnchorId: 'anchor_sunken_abbey',
    propKind: WILDERNESS_PROP_KINDS.CHEST,
    placement: {
      coordinates: { x: -168.0, y: 4.8, z: 146.0 },
      offsetRange: { tMin: 0.92, tMax: 1.0, lateralMin: -12.0, lateralMax: -6.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_19_resolved']
    },
    sceneText:
      '坍塌一半的哥特尖拱立在及踝浅水里，水面倒映着彩绘玻璃残片。拱廊高石阶上立着一尊展翅铜鹰读经台，鹰腹暗匣被三道刻着圣徒纪年的黄铜字轮锁死——透过铜栅缝隙，隐约可见一册边缘涂过蜂蜡防潮的修道院双层犊皮账簿。',
    approaches: [
      {
        id: 'wv19_religion_abbey_annals',
        skill: '宗教',
        dc: 12,
        advantageClasses: ['cleric', 'wizard'],
        advantageBackgrounds: ['monastery_scribe'],
        label: formatBG3CheckOption('宗教', 12, '将三道黄铜字轮拨向沉钟修道院铸钟封渊的“六百零四纪，六响镇魂”圣数。'),
        successText:
          '铜鹰双翼喀哒微张，暗匣内防潮封存的《刮改的双层什一税册》副卷、一卷二环秘银卷轴与守夜执事藏起的香火银币完好呈现在眼前。',
        failText:
          '记错了末位纪年触发了防盗酸囊，虽然损毁了旁边的法术残页，但涂满蜂蜡的《刮改的双层什一税册》毫发无损。',
        rewards: {
          gold: 26,
          xp: 100,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: { sunken_bell_abbey: 12 },
          worldFlag: 'wv_19_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: { sunken_bell_abbey: 4 },
          worldFlag: 'wv_19_resolved'
        },
        followUpConsequence: {
          flag: 'scriptorium_lectern_opened',
          journalNote: '解开残廊铜鹰读经台圣数密码，取得沉钟修道院刮改的双层什一税册。',
          worldMutation: '展翅铜鹰读经台暗匣敞开，见证着修道院高层的贪腐罪证。'
        }
      },
      {
        id: 'wv19_sleight_listen_tumblers',
        skill: '巧手',
        dc: 13,
        advantageClasses: ['rogue'],
        label: formatBG3CheckOption('巧手', 13, '贴耳倾听黄铜字轮簧片落槽的细微脆响，逐环破译铜鹰机械锁。'),
        successText:
          '三声清脆机括轻响过后，铜鹰腹门弹开，未触发半点防盗酸液。你将《刮改的双层什一税册》、秘银法术卷与藏银悉数收入行囊。',
        failText:
          '第三环滑脱卡死了转轴，你只得用短撬棍撬弯铜栅，将厚实的《刮改的双层什一税册》抽了出来。',
        rewards: {
          gold: 30,
          xp: 95,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: { wayfarer_guild: 6 },
          worldFlag: 'wv_19_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: {},
          worldFlag: 'wv_19_resolved'
        },
        followUpConsequence: {
          flag: 'scriptorium_lectern_opened',
          journalNote: '巧解外廊铜鹰机械密码锁，起出修道院秘密转运镇魂冷铁与人口的刮改税册。',
          worldMutation: '残廊读经台内的密账已归入调查卷宗。'
        }
      },
      {
        id: 'wv19_investigation_wear_marks',
        skill: '调查',
        dc: 12,
        label: formatBG3CheckOption('调查', 12, '观察黄铜字轮表面常年摩挲发亮的三个数字，反推执事开启暗匣的组合。'),
        successText:
          '铜绿氧化层骗不过细心眼睛——唯有“陆、零、肆”三字边缘光亮如新。一拨即开，你顺利取得《刮改的双层什一税册》与匣底封存的《沉钟守夜铜提炉》。',
        failText:
          '潮气模糊了铜绿深浅，试错两次后你干脆卸下背板铆钉，完好取出了《刮改的双层什一税册》。',
        rewards: {
          gold: 22,
          xp: 95,
          itemId: 'itm_abbey_vigil_censer',
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: { sunken_bell_abbey: 10 },
          worldFlag: 'wv_19_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: {},
          worldFlag: 'wv_19_resolved'
        },
        followUpConsequence: {
          flag: 'scriptorium_lectern_opened',
          journalNote: '凭铜轮磨损痕迹开启读经台暗匣，获得刮改的双层什一税册。',
          worldMutation: '修道院外廊的秘密账匣已被查封。'
        }
      }
    ]
  },

  {
    id: 'wv_22_crypt_robber_collapsed_tunnel',
    title: '古冢泥炭坑道下的被困盗墓贼',
    biome: 'sunken_marsh_ruins',
    regionNameZh: '沉沼南缘古墓丘',
    roadId: 'road_mill_to_sunken_abbey',
    nearAnchorId: 'anchor_sunken_abbey',
    propKind: WILDERNESS_PROP_KINDS.CAMPSITE,
    placement: {
      coordinates: { x: -86.0, y: 5.2, z: 74.0 },
      offsetRange: { tMin: 0.44, tMax: 0.58, lateralMin: -10.0, lateralMax: -5.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_22_resolved']
    },
    sceneText:
      '长满菖蒲的古坟土丘侧面塌陷了一处盗洞，湿重泥炭压垮了松木支顶，底下传来急促的铁锹敲击声与闷咳：“外头有人吗！拉兄弟一把！石棺里躺着的根本不是死人陪葬，那张黄铜鬼脸面具还在自己吸气——全归你，先把撑木顶起来！”',
    approaches: [
      {
        id: 'wv22_athletics_shore_beam',
        skill: '运动',
        dc: 12,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('运动', 12, '扛起断橡木顶住塌方横梁，将半埋的盗墓贼拖出洞口。'),
        successText:
          '你双臂发力撑开数尺空隙，灰头土脸的盗墓贼连滚带爬钻出地面，赌咒再不碰这座邪门古冢，将刚从活死人脸上摘下的《封魂黄铜覆面具》与全套开锁撬棍、赃银双手奉上。',
        failText:
          '二次塌方擦伤了你的肩背（受 2 点钝击伤），盗墓贼拽着你的披风狼狈爬出，只来得及带出那副诡异的《封魂黄铜覆面具》。',
        failDamage: 2,
        rewards: {
          gold: 28,
          xp: 95,
          itemId: 'itm_inquisitor_shackle_key',
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: { sunken_bell_abbey: 6 },
          worldFlag: 'wv_22_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: {},
          worldFlag: 'wv_22_resolved'
        },
        followUpConsequence: {
          flag: 'marsh_tomb_robber_rescued',
          journalNote: '自塌方盗洞救出盗墓贼，获知古冢被秘仪会用作藏匿排异活人替身的暗窖，取得封魂黄铜覆面具。',
          worldMutation: '塌方的盗墓坑道已被巨石彻底封填。'
        }
      },
      {
        id: 'wv22_deception_extort_loot',
        skill: '欺瞒',
        dc: 13,
        advantageClasses: ['rogue', 'warlock'],
        label: formatBG3CheckOption('欺瞒', 13, '故意压低嗓音冒充修道院护陵武僧，命他先把所有出土器物递出洞口赎罪。'),
        successText:
          '底下那家伙吓得魂飞魄散，忙不迭从缝隙递出《封魂黄铜覆面具》、一串万能双齿钥匙与全部私房银币；你随后才拨开浮土放他逃命。',
        failText:
          '盗墓贼听出你靴上没有武僧铁掌声，死活要见绳子才肯交货；你抛绳拉他上来，只分到了那张他不敢留着的《封魂黄铜覆面具》。',
        rewards: {
          gold: 36,
          xp: 95,
          itemId: 'itm_inquisitor_shackle_key',
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: { cinder_crown_cabal: 5 },
          worldFlag: 'wv_22_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: {},
          worldFlag: 'wv_22_resolved'
        },
        followUpConsequence: {
          flag: 'marsh_tomb_robber_rescued',
          journalNote: '诈称护陵武僧迫使被困盗墓贼交出封魂黄铜覆面具与全部赃物。',
          worldMutation: '吓破胆的盗墓贼连夜逃离了沉钟河谷。'
        }
      },
      {
        id: 'wv22_investigation_vent_shaft',
        skill: '调查',
        dc: 12,
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '避开受力的主塌方口，顺着古墓原有的石砌透气竖井垂绳救人取物。'),
        successText:
          '你精准挖开苔藓覆盖的方形石风道，毫不费力地将盗墓贼与石室里的《封魂黄铜覆面具》、祛毒药膏及散落古币一并吊出地面。',
        failText:
          '竖井窄小卡住了盗墓贼的背囊，人虽拉了上来，最终只保住了护在胸前的《封魂黄铜覆面具》。',
        rewards: {
          gold: 24,
          xp: 95,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: { sunken_bell_abbey: 8 },
          worldFlag: 'wv_22_resolved'
        },
        failRewards: {
          gold: 6,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: {},
          worldFlag: 'wv_22_resolved'
        },
        followUpConsequence: {
          flag: 'marsh_tomb_robber_rescued',
          journalNote: '循古墓通风竖井救出盗墓贼，取得额心带灌汞细孔的封魂黄铜覆面具。',
          worldMutation: '古墓透气井已被重新封盖。'
        }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // BIOME 6: SILVER_CITADEL (白银守望军塞高地 / 东南军道与旧运河船闸)
  // -------------------------------------------------------------------------
  {
    id: 'wv_04_silverwatch_deserters_reliquary',
    title: '争抢圣骨匣的白银守望逃兵',
    biome: 'silver_citadel',
    regionNameZh: '白银军道风林坡',
    roadId: 'road_crowncrag_to_silverwatch',
    nearAnchorId: 'anchor_faction_keep',
    propKind: WILDERNESS_PROP_KINDS.CAMPSITE,
    placement: {
      coordinates: { x: 168.0, y: 7.6, z: 54.0 },
      offsetRange: { tMin: 0.42, tMax: 0.58, lateralMin: 4.0, lateralMax: 8.5 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_04_resolved']
    },
    sceneText:
      '军塞大路外侧的矮桦树丛里篝火半熄，两名撕去了肩章的白银守望轻步兵正拔剑对峙。地上摆着一只从沉钟修道院掠来的鎏金圣骨匣，匣盖已被撬弯，露出一叠被浮石刮改过的修道院税册与一卷松脂火漆调令。年长逃兵嘶声道：“拿了金叶就跑！督军发的那张调令根本是假的，留下来迟早跟巡林卫一样被自家银箭射死！”',
    approaches: [
      {
        id: 'wv04_persuasion_parley_deserters',
        skill: '游说',
        dc: 13,
        advantageBackgrounds: ['mercenary_veteran'],
        label: formatBG3CheckOption('游说', 13, '示意收剑：金饰归他们做盘缠，匣中假调令与账页归你。'),
        successText:
          '年长逃兵审视你片刻，果断压下同伴刀尖：“成交！只要有人敢捅破督军那层黑纸，这件《白银守望巡境披风》和《松脂伪造的调防印泥》全留给你做证！”两人卷起碎金匆匆南下。',
        failText:
          '年轻逃兵疑心你是军塞宪兵，挥剑虚劈一记后抓起金饰与同伴仓皇逃蹿，把装有《松脂伪造的调防印泥》的破圣骨匣丢在了火堆旁。',
        rewards: {
          gold: 20,
          xp: 100,
          itemId: 'itm_silverwatch_signet_cloak',
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { border_wardens: 10, sunken_bell_abbey: 6 },
          worldFlag: 'wv_04_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: {},
          worldFlag: 'wv_04_resolved'
        },
        followUpConsequence: {
          flag: 'silverwatch_deserters_talked',
          journalNote: '自白银守望逃兵处获知军塞内部调令造假，取得松脂伪造的调防印泥与巡境披风。',
          worldMutation: '圣骨匣已归拢封存，逃兵向南境散播了军塞假调令的传闻。'
        }
      },
      {
        id: 'wv04_intimidate_reclaim_reliquary',
        skill: '威吓',
        dc: 14,
        advantageClasses: ['fighter', 'cleric', 'warlock'],
        label: formatBG3CheckOption('威吓', 14, '拔剑喝止亵渎圣器之徒，命其放下圣骨匣与假调令。'),
        successText:
          '两名心神俱疲的逃兵根本无心死斗，丢下圣骨匣、《松脂伪造的调防印泥》、备用的《白银守望巡境披风》与搜刮来的军饷袋头也不回地逃入山林。',
        failText:
          '年轻逃兵垂死反扑划破了你的肩甲（受 3 点挥砍伤），被你一脚踹翻后两人才弃下圣骨匣与《松脂伪造的调防印泥》溃逃。',
        failDamage: 3,
        rewards: {
          gold: 36,
          xp: 100,
          itemId: 'itm_silverwatch_signet_cloak',
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { sunken_bell_abbey: 12, border_wardens: 6 },
          worldFlag: 'wv_04_resolved'
        },
        failRewards: {
          gold: 14,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { sunken_bell_abbey: 5 },
          worldFlag: 'wv_04_resolved'
        },
        followUpConsequence: {
          flag: 'abbey_reliquary_recovered',
          journalNote: '从逃兵手中夺回完整的修道院圣骨匣，并缴获松脂伪造的调防印泥。',
          worldMutation: '夺回的鎏金圣骨匣为沉钟守夜派增添了揭露腐败的铁证。'
        }
      },
      {
        id: 'wv04_stealth_ambush_camp',
        skill: '隐匿',
        dc: 13,
        advantageClasses: ['rogue', 'ranger'],
        advantageBackgrounds: ['wilderness_outlander'],
        label: formatBG3CheckOption('隐匿', 13, '趁两人争执不下背对树影，悄然摸到营火旁卷走圣骨匣与军囊再现身喝退。'),
        successText:
          '直到你掂着圣骨匣与《白银守望巡境披风》在十步外干咳一声，两名逃兵才骇然发觉脚边空空如也，误以为撞上高阶暗探，连剑鞘都没捡便落荒而逃。你从匣中取出《松脂伪造的调防印泥》。',
        failText:
          '踩断枯枝惊动了逃兵，两人抓起金叶便跑，把沉重的圣骨匣底托与《松脂伪造的调防印泥》落在了原地。',
        rewards: {
          gold: 32,
          xp: 95,
          itemId: 'itm_silverwatch_signet_cloak',
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { sunken_bell_abbey: 10 },
          worldFlag: 'wv_04_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: {},
          worldFlag: 'wv_04_resolved'
        },
        followUpConsequence: {
          flag: 'abbey_reliquary_recovered',
          journalNote: '潜行夺回逃兵争抢的修道院圣骨匣与伪造调防印泥。',
          worldMutation: '矮桦林里的逃兵私营已彻底荒废。'
        }
      }
    ]
  },

  {
    id: 'wv_15_charred_mercenary_paychest',
    title: '被雷火劈裂的私兵军饷铁柜',
    biome: 'silver_citadel',
    regionNameZh: '白银高地雷击岗',
    roadId: 'road_crowncrag_to_silverwatch',
    nearAnchorId: 'anchor_faction_keep',
    propKind: WILDERNESS_PROP_KINDS.CHEST,
    placement: {
      coordinates: { x: 162.0, y: 8.2, z: 96.0 },
      offsetRange: { tMin: 0.64, tMax: 0.80, lateralMin: -7.5, lateralMax: -3.5 },
      triggerRadius: 5.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_15_resolved']
    },
    sceneText:
      '高地裸露的玄武岩坡上留着一道放射状焦黑雷击痕——昨夜山雷不偏不倚劈中了一辆覆铁皮的军需押饷手推车。两名身穿无徽记锁甲的私兵连同军犬已被电成焦炭，炸裂一半的熟铁饷柜里滚出数枚切口崭新、底部锉去纪年的十两官银锭，空气里混杂着臭氧与深渊硫磺的怪味。',
    approaches: [
      {
        id: 'wv15_investigation_assay_silver',
        skill: '调查',
        dc: 12,
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '拨开尚带静电的焦木残片，检验炸裂银锭断面的骨灰气孔与发饷密签。'),
        successText:
          '雷击高温恰好震裂了一枚银锭表壳，露出内部蜂窝状骨灰砂孔——正是深渊私炉脏银的铁证！你收妥《新铸无铭官银锭》、柜底幸存的足色金币与一袭绝缘狼毛披风。',
        failText:
          '残余雷电麻得你手臂一颤，好在散落在岩缝里的《新铸无铭官银锭》与几枚银币被顺利拾回。',
        rewards: {
          gold: 42,
          xp: 95,
          itemId: 'itm_silverwatch_signet_cloak',
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: { wayfarer_guild: 10 },
          worldFlag: 'wv_15_resolved'
        },
        failRewards: {
          gold: 18,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: {},
          worldFlag: 'wv_15_resolved'
        },
        followUpConsequence: {
          flag: 'thunder_paychest_assayed',
          journalNote: '在白银军道雷击饷车中查获成箱新铸无铭官银锭，揭露军塞附近私兵皆由深渊脏银发饷。',
          worldMutation: '雷击岗的破损饷柜已被搜检一空。'
        }
      },
      {
        id: 'wv15_arcana_ground_charge',
        skill: '奥术',
        dc: 12,
        advantageClasses: ['wizard', 'warlock'],
        label: formatBG3CheckOption('奥术', 12, '看破并非寻常天雷而是银锭诅咒引雷，先以铁钎导走残余电荷再开启内匣。'),
        successText:
          '一道蓝白电弧顺铁钎导入岩层消散。你安全打开未损的内层铅盒，不仅取出《新铸无铭官银锭》与丰厚路费，还收获一卷受雷灵充能的《二环迷踪步秘银卷》。',
        failText:
          '电弧跳击指尖（受 2 点闪电伤），铅盒锁簧焊死，你只收走了滚落在外的《新铸无铭官银锭》。',
        failDamage: 2,
        rewards: {
          gold: 38,
          xp: 100,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: { cinder_crown_cabal: 6 },
          worldFlag: 'wv_15_resolved'
        },
        failRewards: {
          gold: 16,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: {},
          worldFlag: 'wv_15_resolved'
        },
        followUpConsequence: {
          flag: 'thunder_paychest_assayed',
          journalNote: '导走诅咒银锭引来的残余雷电，起出新铸无铭官银锭与秘银卷轴。',
          worldMutation: '高地玄武岩上的静电鸣响已平息。'
        }
      },
      {
        id: 'wv15_athletics_pry_strongbox',
        skill: '运动',
        dc: 13,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('运动', 13, '以重刃充当撬杠硬生生掰开被雷火熔焊的铁柜门，搬空里头的银砖。'),
        successText:
          '熟铁合页崩断，柜中整整齐齐码放的脏银暴露无遗。你取走标准样锭《新铸无铭官银锭》作为呈堂证物，顺带充实了小队军费。',
        failText:
          '熔焊铁门纹丝不动，你只将炸出裂缝外的《新铸无铭官银锭》与散银收起。',
        rewards: {
          gold: 48,
          xp: 90,
          itemId: null,
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: { wayfarer_guild: 6 },
          worldFlag: 'wv_15_resolved'
        },
        failRewards: {
          gold: 18,
          xp: 55,
          itemId: null,
          exhibitId: 'clue_minted_silver_ingot',
          factionDelta: {},
          worldFlag: 'wv_15_resolved'
        },
        followUpConsequence: {
          flag: 'thunder_paychest_assayed',
          journalNote: '撬开白银高地雷击饷柜，缴获大批无铭私铸军银。',
          worldMutation: '扭曲的空铁柜留在高地风口。'
        }
      }
    ]
  },

  {
    id: 'wv_18_abandoned_siege_ballista',
    title: '反瞄自家哨塔的伪装重型床弩',
    biome: 'silver_citadel',
    regionNameZh: '军塞北望鹰嘴岩',
    roadId: 'road_crowncrag_to_silverwatch',
    nearAnchorId: 'anchor_faction_keep',
    propKind: WILDERNESS_PROP_KINDS.WAGON,
    placement: {
      coordinates: { x: 136.0, y: 8.8, z: 118.0 },
      offsetRange: { tMin: 0.82, tMax: 0.95, lateralMin: -11.0, lateralMax: -6.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_18_resolved']
    },
    sceneText:
      '油布伪装网下藏着一架上满绞弦的三弓重型攻城床弩。令人脊背发凉的是，床弩铜准星锁定的并非西方地精恶地，而是正对着北峡霜松巡林卫的木石瞭望台！弩槽旁搁着一匣刷有防水暗银漆的巨型破甲弩枪，以及一张盖着松脂火漆的“夜间清障密令”。',
    approaches: [
      {
        id: 'wv18_sleight_sabotage_torsion',
        skill: '巧手',
        dc: 13,
        advantageClasses: ['rogue', 'ranger'],
        label: formatBG3CheckOption('巧手', 13, '卸去棘轮止退销并割伤牛筋扭簧主股，令床弩在敌人下次击发时自行崩散。'),
        successText:
          '你悄无声息地废掉了这架暗算盟友的凶器，顺手取走《松脂伪造的调防印泥》密令与一包配给炮手的《地精工兵爆破火药囊》。',
        failText:
          '棘轮弹回发出巨响震裂了弩臂，虽然暴露了破坏痕迹，但床弩已彻底报废，你也拿到了《松脂伪造的调防印泥》。',
        rewards: {
          gold: 22,
          xp: 100,
          itemId: 'itm_sapper_blast_satchel',
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { border_wardens: 14 },
          worldFlag: 'wv_18_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { border_wardens: 6 },
          worldFlag: 'wv_18_resolved'
        },
        followUpConsequence: {
          flag: 'traitor_ballista_sabotaged',
          journalNote: '瘫痪了军塞外围瞄准巡林卫哨塔的秘密重床弩，缴获松脂伪造的调防密令。',
          worldMutation: '北峡巡林卫免遭背后重弩偷袭，终局高地狙击阵地得以保全。'
        }
      },
      {
        id: 'wv18_athletics_reaim_sanctum',
        skill: '运动',
        dc: 13,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('运动', 13, '扳动千斤方位齿盘将重床弩调转一百二十度，改锁私兵自家营门并锁死底座。'),
        successText:
          '青铜齿盘在巨力下格格转动，森冷破甲弩枪反过来对准了设伏者来路。你收走弩架上的《松脂伪造的调防印泥》与《霜松裂纹巡林号角》，给幕后黑手留下一份大礼。',
        failText:
          '底座地钉焊得太死未能转完角度，你干脆一剑斩断弓弦毁去床弩，带走了《松脂伪造的调防印泥》。',
        rewards: {
          gold: 20,
          xp: 100,
          itemId: 'itm_warden_horn_of_frostpine',
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { border_wardens: 12 },
          worldFlag: 'wv_18_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { border_wardens: 5 },
          worldFlag: 'wv_18_resolved'
        },
        followUpConsequence: {
          flag: 'traitor_ballista_sabotaged',
          journalNote: '调转并锁死偷袭巡林卫的重型床弩，起出伪造火漆调令。',
          worldMutation: '鹰嘴岩重弩已不再威胁巡林卫侧翼。'
        }
      },
      {
        id: 'wv18_investigation_maker_serial',
        skill: '调查',
        dc: 12,
        advantageBackgrounds: ['mercenary_veteran', 'guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '拓下机匣出厂编号核对调拨链条，随即卸走床弩核心。'),
        successText:
          '机匣编号直指军需特使私调的第三守备库！你卸走核心望山与扳机铜牙令床弩彻底哑火，将《松脂伪造的调防印泥》与备件银箱一并收缴。',
        failText:
          '机匣编号已被锉刀刮花，你砸毁扳机后收妥了那份《松脂伪造的调防印泥》。',
        rewards: {
          gold: 32,
          xp: 95,
          itemId: null,
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { border_wardens: 10, wayfarer_guild: 5 },
          worldFlag: 'wv_18_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_forged_transfer_seal',
          factionDelta: { border_wardens: 4 },
          worldFlag: 'wv_18_resolved'
        },
        followUpConsequence: {
          flag: 'traitor_ballista_sabotaged',
          journalNote: '查获军需库私调重弩暗算巡林卫的铁证与伪造火漆调令。',
          worldMutation: '拆去铜牙扳机的重床弩成了废木铁架。'
        }
      }
    ]
  },

  {
    id: 'wv_26_iron_barge_lockkeeper_hut',
    title: '旧运河船闸守闸人的阴阳账屋',
    biome: 'silver_citadel',
    regionNameZh: '白银西麓古船闸',
    roadId: 'road_crowncrag_to_silverwatch',
    nearAnchorId: 'anchor_faction_keep',
    propKind: WILDERNESS_PROP_KINDS.CAMPSITE,
    placement: {
      coordinates: { x: 142.0, y: 6.4, z: 36.0 },
      offsetRange: { tMin: 0.28, tMax: 0.40, lateralMin: -12.0, lateralMax: -7.0 },
      triggerRadius: 5.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_26_resolved']
    },
    sceneText:
      '连接东境与主河谷的旧石砌船闸早已半荒废，守闸石屋门锁被撞开，屋内茶壶尚温却不见人影。桌面上摊着一本干干净净的官方空船登记簿，而窗外配重铁砣悬空摇晃，铁链缠着一只刚被匆忙塞进去的焦木货签袋。',
    approaches: [
      {
        id: 'wv26_investigation_counterweight',
        skill: '调查',
        dc: 12,
        advantageClasses: ['rogue', 'wizard'],
        advantageBackgrounds: ['monastery_scribe', 'guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '摇动闸门绞轮将空心配重铁砣绞回窗台，起出守闸人藏匿的真实夜航账签。'),
        successText:
          '空心铁砣拧开底盖，里面整整齐齐塞着十二枚《铅衬木箱的烙印木牌》、私收的夜航买路银以及一把开启铅封锁的《审判庭双齿冷铁钥》。',
        failText:
          '铁链卡死在滑槽半途，你探身用长棍挑破布袋，接住了掉落的《铅衬木箱的烙印木牌》，钱币却叮当掉进了深水闸槽。',
        rewards: {
          gold: 34,
          xp: 95,
          itemId: 'itm_inquisitor_shackle_key',
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: { wayfarer_guild: 10 },
          worldFlag: 'wv_26_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: {},
          worldFlag: 'wv_26_resolved'
        },
        followUpConsequence: {
          flag: 'canal_lock_double_books_found',
          journalNote: '在古船闸配重铁砣中查获阴阳夜航货签，坐实每夜皆有铅衬重箱直运裂冠水门。',
          worldMutation: '古船闸已被落锁截断夜间偷运水路。'
        }
      },
      {
        id: 'wv26_perception_hearth_soot',
        skill: '察觉',
        dc: 12,
        advantageClasses: ['ranger'],
        label: formatBG3CheckOption('察觉', 12, '同时检查壁炉未烧透的算筹纸灰与窗外配重链，拼合水陆联运路线。'),
        successText:
          '你从冷灰里夹出半张交接时刻表，又顺手勾回窗外配重砣上的《铅衬木箱的烙印木牌》与贿银袋，水陆转运链条一目了然。',
        failText:
          '壁炉纸灰一碰即碎，好在窗外铁链上的《铅衬木箱的烙印木牌》被你稳妥取回。',
        rewards: {
          gold: 30,
          xp: 90,
          itemId: null,
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: { wayfarer_guild: 8, border_wardens: 4 },
          worldFlag: 'wv_26_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: {},
          worldFlag: 'wv_26_resolved'
        },
        followUpConsequence: {
          flag: 'canal_lock_double_books_found',
          journalNote: '拼合旧船闸壁炉残稿与铅衬货签，锁定裂冠水门夜间驳运规律。',
          worldMutation: '守闸屋内的走私时刻表已被抄录存档。'
        }
      },
      {
        id: 'wv26_athletics_drop_sluice',
        skill: '运动',
        dc: 12,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('运动', 12, '拔去铁销彻底放落千斤拦河木闸截断偷运航道，顺势摘下上升的配重货袋。'),
        successText:
          '千斤包铁木闸轰然砸入水底锁死河道，配重铁砣随之升至手边，你轻松取下《铅衬木箱的烙印木牌》与整袋买路银。',
        failText:
          '闸门滑槽生锈只降下一半，你攀上铁架硬拽下了装有《铅衬木箱的烙印木牌》的布囊。',
        rewards: {
          gold: 32,
          xp: 95,
          itemId: null,
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: { border_wardens: 8, wayfarer_guild: 6 },
          worldFlag: 'wv_26_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_lead_crate_manifest_chip',
          factionDelta: {},
          worldFlag: 'wv_26_resolved'
        },
        followUpConsequence: {
          flag: 'canal_lock_double_books_found',
          journalNote: '落闸封死旧运河偷运水道，缴获直抵裂冠水门的铅衬烙印木牌。',
          worldMutation: '落锁的拦河重闸切断了圣堂东侧水路补给。'
        }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // BIOME 7: ABYSSAL_CRAG (北方焦岩深渊高地 / 遗忘灰烬朝圣道与裂冠圣堂外环)
  // -------------------------------------------------------------------------
  {
    id: 'wv_12_petrified_pilgrim_procession',
    title: '灰烬朝圣道上的盐化朝圣者石像',
    biome: 'abyssal_crag',
    regionNameZh: '北境焦岩朝圣古阶',
    roadId: 'road_forgotten_cinder_pilgrimage',
    nearAnchorId: 'anchor_abyss_cathedral',
    propKind: WILDERNESS_PROP_KINDS.SHRINE,
    placement: {
      coordinates: { x: -72.0, y: 9.8, z: -196.0 },
      offsetRange: { tMin: 0.42, tMax: 0.58, lateralMin: -4.5, lateralMax: 4.5 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_12_resolved']
    },
    sceneText:
      '越往北攀登，空气越像吞咽冷灰般干涩。古老黑石阶旁跪着三尊栩栩如生的“石像”——走近才惊觉那根本不是石雕，而是三名被地缝喷涌的银汞硫磺毒雾瞬间钙化盐封的朝圣学者！领头老学者至死仍弓背护住胸口斗篷，灰白盐壳下透出一圈精密黄铜星盘的冷光。',
    approaches: [
      {
        id: 'wv12_religion_pilgrim_rite',
        skill: '宗教',
        dc: 13,
        advantageClasses: ['cleric'],
        advantageBackgrounds: ['monastery_scribe'],
        label: formatBG3CheckOption('宗教', 13, '闭息避开下方硫磺气孔，以守夜临终祝祷轻叩盐壳接过老学者护持的遗物。'),
        successText:
          '你庄重诵毕安魂短祷，酥脆盐壳顺衣褶剥落而未伤及遗骸半分，露出完好无损的《刻有裂冠坐标的黄铜星盘轮》与一枚抗魔《镇渊古链冷铁断环》。',
        failText:
          '地缝突然喷出一股刺鼻硫磺烟呛得你剧咳（受 2 点毒素伤），盐像手臂碎裂，你赶忙拾起滚落的《刻有裂冠坐标的黄铜星盘轮》退往上风处。',
        failDamage: 2,
        rewards: {
          gold: 15,
          xp: 105,
          itemId: 'itm_abyssal_chain_shard',
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: { sunken_bell_abbey: 10 },
          worldFlag: 'wv_12_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: {},
          worldFlag: 'wv_12_resolved'
        },
        followUpConsequence: {
          flag: 'petrified_pilgrims_honored',
          journalNote: '在焦岩朝圣道安抚遇难朝圣学者遗骸，继承其拼死护住的裂冠黄铜星盘轮。',
          worldMutation: '三尊受难朝圣者遗像前摆上了守夜石标。'
        }
      },
      {
        id: 'wv12_medicine_wind_timing',
        skill: '医术',
        dc: 12,
        advantageClasses: ['ranger', 'cleric'],
        label: formatBG3CheckOption('医术', 12, '用浸湿苦艾醋的布巾掩住口鼻，趁地脉喷气间歇切开斗篷盐壳取物。'),
        successText:
          '你准确算准两次地热喷发间的十息空窗，利落取出老学者怀里的《刻有裂冠坐标的黄铜星盘轮》、考察手记与一袋未受损的银币，毫发无伤退回安全石阶。',
        failText:
          '湿布巾未能完全挡住灼热酸雾（受 2 点强酸伤），好在《刻有裂冠坐标的黄铜星盘轮》已被你顺利取出。',
        failDamage: 2,
        rewards: {
          gold: 30,
          xp: 100,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: { sunken_bell_abbey: 6 },
          worldFlag: 'wv_12_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: {},
          worldFlag: 'wv_12_resolved'
        },
        followUpConsequence: {
          flag: 'petrified_pilgrims_honored',
          journalNote: '顶着深渊硫磺喷孔自盐化朝圣者怀中取回黄铜星盘轮。',
          worldMutation: '朝圣古阶的毒气喷发间歇已被摸清。'
        }
      },
      {
        id: 'wv12_arcana_seal_fumarole',
        skill: '奥术',
        dc: 13,
        advantageClasses: ['wizard', 'warlock'],
        label: formatBG3CheckOption('奥术', 13, '以冰霜戏法冻结石阶下方的毒气喷孔，再从容提取星盘与魔能结晶。'),
        successText:
          '厚实玄冰瞬间封死了地热毒隙，整段古阶恢复清明。你不仅完好取下《刻有裂冠坐标的黄铜星盘轮》，还在喷孔边缘撬下一枚《镇渊古链冷铁断环》。',
        failText:
          '地热冲破薄冰激起白雾，你护住眼睛抢出了那枚《刻有裂冠坐标的黄铜星盘轮》。',
        rewards: {
          gold: 20,
          xp: 105,
          itemId: 'itm_abyssal_chain_shard',
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: { cinder_crown_cabal: 6 },
          worldFlag: 'wv_12_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_brass_astrolabe_ring',
          factionDelta: {},
          worldFlag: 'wv_12_resolved'
        },
        followUpConsequence: {
          flag: 'petrified_pilgrims_honored',
          journalNote: '冰封焦岩毒气地缝，取得标定裂冠深渊方位的黄铜星盘轮。',
          worldMutation: '朝圣道中段的毒雾阻碍已被冻结清除。'
        }
      }
    ]
  },

  {
    id: 'wv_20_ash_storm_hermit_kiln',
    title: '焦岩裂隙旁试铸哑钟的疯癫老钟匠',
    biome: 'abyssal_crag',
    regionNameZh: '黑曜风啸裂谷',
    roadId: 'road_forgotten_cinder_pilgrimage',
    nearAnchorId: 'anchor_abyss_cathedral',
    propKind: WILDERNESS_PROP_KINDS.CAMPSITE,
    placement: {
      coordinates: { x: -50.0, y: 10.6, z: -242.0 },
      offsetRange: { tMin: 0.64, tMax: 0.78, lateralMin: 5.0, lateralMax: 10.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_20_resolved']
    },
    sceneText:
      '黑曜岩背风裂隙里蹲着一名双耳塞满蜂蜡、须发焦卷的老铜匠。他借着天然地火喷口支起小坩埚，正把一只只巴掌大的无舌小铜钟敲碎重熔，脚边铺着一张压满黑石子的古老禁钟拓片。见有人靠近，他扯着嗓子大喊：“听不见！老子塞住耳朵就听不见第七响！六响锁魂，七响裂山，他们非要给哑钟装上逆铁舌！”',
    approaches: [
      {
        id: 'wv20_insight_sign_language',
        skill: '洞悉',
        dc: 12,
        advantageBackgrounds: ['guild_smith_apprentice', 'monastery_scribe'],
        label: formatBG3CheckOption('洞悉', 12, '以铸工行会手势在石板写明来意：“助你拆除逆铁钟舌”。'),
        successText:
          '老钟匠浑浊双眼骤然亮起清明泪光！他一把抓起压在石下的《七响裂钟铭文拓片》与自己校准过抗振波的《第七响冷铁音叉》塞进你手里，在石板上重重写下圣堂外环禁钟的弱点铆位。',
        failText:
          '老钟匠误以为你是圣堂派来抓他回去铸钟的监工，抓起铁锤乱挥着退进岩洞，落下了地上那张《七响裂钟铭文拓片》。',
        rewards: {
          gold: 15,
          xp: 105,
          itemId: 'itm_coldiron_tuning_fork',
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 10, cinder_crown_cabal: 5 },
          worldFlag: 'wv_20_resolved'
        },
        failRewards: {
          gold: 0,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: {},
          worldFlag: 'wv_20_resolved'
        },
        followUpConsequence: {
          flag: 'hermit_bellfounder_helped',
          journalNote: '与逃出深渊圣堂的老钟匠以手势取得默契，获赠七响裂钟铭文拓片与破阵音叉。',
          worldMutation: '老钟匠熄灭地火坩埚，沿隐秘山脊南下沉钟修道院避难。'
        }
      },
      {
        id: 'wv20_arcana_dampen_echo',
        skill: '奥术',
        dc: 13,
        advantageClasses: ['wizard'],
        label: formatBG3CheckOption('奥术', 13, '张开小型隔音奥术屏障罩住岩隙，替老钟匠隔绝地底传来的折磨性次声低鸣。'),
        successText:
          '困扰他数月的深渊嗡鸣骤然消失，老钟匠颤抖着拔掉带血的蜂蜡耳塞，长跪致谢，将珍藏的《七响裂钟铭文拓片》、《第七响冷铁音叉》与攒下的工钱倾囊相授。',
        failText:
          '地底共鸣过于沉重震散了隔音罩，老钟匠惊恐逃向南坡，你在他的石毡下收起了那份《七响裂钟铭文拓片》。',
        rewards: {
          gold: 24,
          xp: 110,
          itemId: 'itm_coldiron_tuning_fork',
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 10 },
          worldFlag: 'wv_20_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: {},
          worldFlag: 'wv_20_resolved'
        },
        followUpConsequence: {
          flag: 'hermit_bellfounder_helped',
          journalNote: '替焦岩老钟匠隔绝深渊钟鸣折磨，获知禁钟第七响的破封机制与拓片铁证。',
          worldMutation: '黑曜裂隙间的试钟小炉已归于沉寂。'
        }
      },
      {
        id: 'wv20_persuasion_abbey_token',
        skill: '游说',
        dc: 13,
        advantageClasses: ['cleric'],
        label: formatBG3CheckOption('游说', 13, '亮出无舌守夜旧铃记号，让他看清你们站在苦艾修女玛格达与守夜派一侧。'),
        successText:
          '认出守夜无舌铃纹的瞬间，老钟匠紧握铁锤的手终于松开。他郑重交出《七响裂钟铭文拓片》与《第七响冷铁音叉》，叮嘱你在终战务必警惕钟台共振。',
        failText:
          '老钟匠神智半疯半醒不肯尽信，只任由你拿走石板上的《七响裂钟铭文拓片》，自己缩回深洞不再露面。',
        rewards: {
          gold: 18,
          xp: 100,
          itemId: 'itm_coldiron_tuning_fork',
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 12 },
          worldFlag: 'wv_20_resolved'
        },
        failRewards: {
          gold: 0,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_seven_knell_rubbing',
          factionDelta: { sunken_bell_abbey: 3 },
          worldFlag: 'wv_20_resolved'
        },
        followUpConsequence: {
          flag: 'hermit_bellfounder_helped',
          journalNote: '凭守夜派记号赢得疯癫老钟匠信任，取得七响裂钟铭文拓片。',
          worldMutation: '老钟匠在岩壁刻下了指向圣堂侧道的箭头。'
        }
      }
    ]
  },

  {
    id: 'wv_24_obsidian_chain_anchor_pit',
    title: '裸露地表的镇渊巨链第一锚座',
    biome: 'abyssal_crag',
    regionNameZh: '裂冠圣堂南坡锚坑',
    roadId: 'road_forgotten_cinder_pilgrimage',
    nearAnchorId: 'anchor_abyss_cathedral',
    propKind: WILDERNESS_PROP_KINDS.SHRINE,
    placement: {
      coordinates: { x: -34.0, y: 11.2, z: -272.0 },
      offsetRange: { tMin: 0.80, tMax: 0.92, lateralMin: -7.0, lateralMax: -3.0 },
      triggerRadius: 6.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_24_resolved']
    },
    sceneText:
      '焦黑山脊裂开一道深不见底的竖坑，一条水桶粗细的六百年古冷铁巨链自黑曜岩基座斜穿入渊，绷得笔直如琴弦，每隔数息便传来令人牙酸的金属呻吟。基座符文环上已被人恶毒地楔入了三枚一尺长的逆铭冷铁钉，裂口周围散落着秘仪工匠来不及带走的铁锤与碎链环。',
    approaches: [
      {
        id: 'wv24_athletics_wrench_nails',
        skill: '运动',
        dc: 14,
        advantageClasses: ['fighter'],
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('运动', 14, '捡起工匠长柄羊角锤卡住六棱钉头，在魔能反噬前将三枚逆铭长钉连根拔除！'),
        successText:
          '火星迸溅间，三枚《逆铭冷铁长钉》被你逐一硬拔出基座！水桶粗的镇渊巨链顿时发出一声如释重负的低沉嗡鸣，崩落的一截《镇渊古链冷铁断环》亦落入你掌中。',
        failText:
          '第二枚长钉崩断时爆出逆向冲击震伤了手腕（受 3 点力场伤），好在第一枚完整的《逆铭冷铁长钉》已被你成功拔下取证。',
        failDamage: 3,
        rewards: {
          gold: 15,
          xp: 115,
          itemId: 'itm_abyssal_chain_shard',
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: { sunken_bell_abbey: 10, border_wardens: 6 },
          worldFlag: 'wv_24_resolved'
        },
        failRewards: {
          gold: 0,
          xp: 70,
          itemId: null,
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: {},
          worldFlag: 'wv_24_resolved'
        },
        followUpConsequence: {
          flag: 'first_abyssal_chain_stabilized',
          journalNote: '拔除裂冠外环第一锚座上的逆铭破封长钉，显著减轻了镇渊巨链的崩裂负荷。',
          worldMutation: '第一号镇渊锚座恢复正向符文微光，为重铸封印奠定了根基。'
        }
      },
      {
        id: 'wv24_arcana_invert_polarity',
        skill: '奥术',
        dc: 14,
        advantageClasses: ['wizard', 'warlock'],
        label: formatBG3CheckOption('奥术', 14, '以银粉改写钉尾回路，反转逆铭之力稳住锁链并起出主钉。'),
        successText:
          '蓝白防护光环顺着巨链直贯深渊地底！失去排斥张力的主钉自行滑出楔孔，你轻松收获完整的《逆铭冷铁长钉》与《镇渊古链冷铁断环》。',
        failText:
          '深渊浊流顺链反冲灼痛了精神（受 3 点心灵伤），你强行震出其中一枚《逆铭冷铁长钉》后迅速切断法术连接。',
        failDamage: 3,
        rewards: {
          gold: 20,
          xp: 115,
          itemId: 'itm_abyssal_chain_shard',
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: { sunken_bell_abbey: 10, cinder_crown_cabal: 6 },
          worldFlag: 'wv_24_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 70,
          itemId: null,
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: {},
          worldFlag: 'wv_24_resolved'
        },
        followUpConsequence: {
          flag: 'first_abyssal_chain_stabilized',
          journalNote: '逆转外环锚座的破封回路并取下逆铭冷铁长钉，稳固了南侧镇渊锁链。',
          worldMutation: '镇渊巨链停止了濒临断裂的刺耳哀鸣。'
        }
      },
      {
        id: 'wv24_religion_consecrate_collar',
        skill: '宗教',
        dc: 13,
        advantageClasses: ['cleric'],
        label: formatBG3CheckOption('宗教', 13, '将圣火按在古锚座的正向镇魂铭环上，以纯净神圣能量逼出异端逆钉。'),
        successText:
          '金白圣焰沿着六百年前的古铭槽奔涌一圈，楔在缝里的《逆铭冷铁长钉》如同被烙铁烫出的毒刺般叮当弹出！你收妥长钉与《镇渊古链冷铁断环》。',
        failText:
          '深渊阴寒压暗了圣火，仅逼出最浅处的一枚《逆铭冷铁长钉》，其余两枚仍嵌在岩缝中。',
        rewards: {
          gold: 15,
          xp: 110,
          itemId: 'itm_abyssal_chain_shard',
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: { sunken_bell_abbey: 14 },
          worldFlag: 'wv_24_resolved'
        },
        failRewards: {
          gold: 0,
          xp: 70,
          itemId: null,
          exhibitId: 'clue_inverted_ward_nail',
          factionDelta: { sunken_bell_abbey: 4 },
          worldFlag: 'wv_24_resolved'
        },
        followUpConsequence: {
          flag: 'first_abyssal_chain_stabilized',
          journalNote: '以圣火祝圣裂冠外环镇渊锚座，逼出秘仪会打入的逆铭冷铁长钉。',
          worldMutation: '圣火余温在黑曜岩锚坑边缘久久不散。'
        }
      }
    ]
  },

  {
    id: 'wv_27_abyssal_echo_fissure_altar',
    title: '浮空黑曜碎石带下的星界残响匣',
    biome: 'abyssal_crag',
    regionNameZh: '裂冠圣堂门前断渊',
    roadId: 'road_forgotten_cinder_pilgrimage',
    nearAnchorId: 'anchor_abyss_cathedral',
    propKind: WILDERNESS_PROP_KINDS.CHEST,
    placement: {
      coordinates: { x: -20.0, y: 11.4, z: -292.0 },
      offsetRange: { tMin: 0.92, tMax: 1.0, lateralMin: 3.0, lateralMax: 7.5 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_27_resolved']
    },
    sceneText:
      '裂冠深渊圣堂的尖耸肋拱已近在黑雾尽头。路旁一道重力失常的深渊裂隙上方，十几块锋利的黑曜石碎片正围绕一只半悬空的青铜秘匣缓缓公转；匣门半敞，里面静静躺着一副雕刻摄政王威严眉骨的黄铜覆面，以及一卷由离叛监炉官留下的内环账略。',
    approaches: [
      {
        id: 'wv27_arcana_orbit_timing',
        skill: '奥术',
        dc: 14,
        advantageClasses: ['wizard', 'warlock'],
        label: formatBG3CheckOption('奥术', 14, '测算失重黑曜石碎片的潮汐轨道周期，以法师之手穿过碎石缝隙摄回秘匣。'),
        successText:
          '青铜秘匣分毫不差地滑过两块高速旋切的锋利黑曜岩，稳稳落入你怀中——内有《封魂黄铜覆面具》、一卷三环奥术补贴金与《二环迷踪步秘银卷》。',
        failText:
          '黑曜碎石擦过法术力场弹飞了钱袋，好在最关键的《封魂黄铜覆面具》被你及时抓回。',
        rewards: {
          gold: 40,
          xp: 115,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: { cinder_crown_cabal: 10 },
          worldFlag: 'wv_27_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 70,
          itemId: null,
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: {},
          worldFlag: 'wv_27_resolved'
        },
        followUpConsequence: {
          flag: 'sanctum_threshold_cache_claimed',
          journalNote: '在裂冠圣堂门前失重裂隙中起出离叛派藏匿的封魂黄铜覆面具与内环密账。',
          worldMutation: '失去核心重物的浮空黑曜石群纷纷坠回深渊。'
        }
      },
      {
        id: 'wv27_sleight_lasso_casket',
        skill: '巧手',
        dc: 14,
        advantageClasses: ['rogue', 'ranger'],
        label: formatBG3CheckOption('巧手', 14, '甩出带铅坠的细锁链精准套住秘匣提梁，在黑曜石合拢前猛拽回岩岸。'),
        successText:
          '锁链一卷一收，青铜秘匣带着呼啸风声飞入你手中，匣内的《封魂黄铜覆面具》、秘银卷轴与内环金路费一应俱全。',
        failText:
          '锋利黑曜岩割伤了收回的手背（受 3 点挥砍伤），秘匣外壳碎裂，你接住了飞出的《封魂黄铜覆面具》。',
        failDamage: 3,
        rewards: {
          gold: 38,
          xp: 110,
          itemId: 'itm_scroll_misty_step',
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: { wayfarer_guild: 6, cinder_crown_cabal: 6 },
          worldFlag: 'wv_27_resolved'
        },
        failRewards: {
          gold: 12,
          xp: 70,
          itemId: null,
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: {},
          worldFlag: 'wv_27_resolved'
        },
        followUpConsequence: {
          flag: 'sanctum_threshold_cache_claimed',
          journalNote: '以飞索自浮空碎石带夺回封魂黄铜覆面具证物。',
          worldMutation: '圣堂门前裂隙的重力旋涡渐趋消散。'
        }
      },
      {
        id: 'wv27_athletics_shield_charge',
        skill: '运动',
        dc: 13,
        advantageClasses: ['fighter'],
        label: formatBG3CheckOption('运动', 13, '高举盾牌撞开环绕旋飞的黑曜碎石，探臂一把抱回悬空青铜匣。'),
        successText:
          '黑曜石撞在盾面上迸出一串火星，你纹丝不动地将整只青铜秘匣揽入怀中，取出《封魂黄铜覆面具》、《镇渊古链冷铁断环》与大笔黄金。',
        failText:
          '高速碎石震麻了持盾左臂（受 3 点钝击伤），你撞碎秘匣抢出了核心物证《封魂黄铜覆面具》。',
        failDamage: 3,
        rewards: {
          gold: 36,
          xp: 110,
          itemId: 'itm_abyssal_chain_shard',
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: { border_wardens: 8 },
          worldFlag: 'wv_27_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 65,
          itemId: null,
          exhibitId: 'clue_brass_visage_mask',
          factionDelta: {},
          worldFlag: 'wv_27_resolved'
        },
        followUpConsequence: {
          flag: 'sanctum_threshold_cache_claimed',
          journalNote: '顶盾破开深渊失重碎石阵，缴获封魂黄铜覆面具。',
          worldMutation: '圣堂外环前哨的异界裂隙已被踏平。'
        }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // CROSS-BIOME FRONTIER ENCOUNTERS (25-28: Ensuring all 16 Exhibits have rich
  // multi-route wilderness coverage across every road & region!)
  // -------------------------------------------------------------------------
  {
    id: 'wv_30_charcoal_carrier_ash_cart',
    title: '雾林炭道旁冒烟的弃置炭车',
    biome: 'autumn_oak_wood',
    regionNameZh: '东雾林运炭小径',
    roadId: 'road_mill_to_crowncrag',
    nearAnchorId: 'anchor_mill_gorge',
    propKind: WILDERNESS_PROP_KINDS.WAGON,
    placement: {
      coordinates: { x: 96.0, y: 6.5, z: -36.0 },
      offsetRange: { tMin: 0.48, tMax: 0.60, lateralMin: -8.0, lateralMax: -4.0 },
      triggerRadius: 5.0
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_30_resolved']
    },
    sceneText:
      '秋林僻静岔道停着一辆尚在冒青烟的木炭板车，拉车老骡已被解走，湿黑炭堆里却露出一截烧焦的灰铁商会标准皮带与半块未彻底熔毁的黄铜腰牌，炭车底板下还塞着一只上锁的炭工铁饭盒。',
    approaches: [
      {
        id: 'wv30_investigation_sift_charcoal',
        skill: '调查',
        dc: 11,
        advantageBackgrounds: ['guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 11, '以木棍拨开尚烫的闷炭层，拼对黄铜残牌背面的押运官私印。'),
        successText:
          '你从闷炭心精准夹出那枚《半融的稽查官铜牌》，又撬开底板铁盒起出炭工受贿毁尸所得的二十八枚银币与一包疗伤药膏。',
        failText:
          '热炭烫焦了手套边缘，好在《半融的稽查官铜牌》被你完整挑出炭堆。',
        rewards: {
          gold: 28,
          xp: 85,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: { wayfarer_guild: 10 },
          worldFlag: 'wv_30_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 55,
          itemId: null,
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: { wayfarer_guild: 4 },
          worldFlag: 'wv_30_resolved'
        },
        followUpConsequence: {
          flag: 'charcoal_cart_inspected',
          journalNote: '在东雾林弃置炭车中寻获失踪灰铁商会押运稽查官的半融铜牌。',
          worldMutation: '冒烟炭车已被雨水浇熄，罪证归入商会档案。'
        }
      },
      {
        id: 'wv30_perception_track_burner',
        skill: '察觉',
        dc: 12,
        advantageClasses: ['ranger'],
        label: formatBG3CheckOption('察觉', 12, '循着炭车旁沾满黑灰的慌乱靴印追出三十步，截住躲在树后的烧炭学徒问话。'),
        successText:
          '瑟瑟发抖的小学徒哭着坦白：窑主昨夜收了灰袍人重金焚烧一具穿商会制服的尸体，他偷偷从灰耙下藏起这块《半融的稽查官铜牌》本想报官，见你查案便连同封口银一并交出。',
        failText:
          '学徒早已骑骡远遁，你返回炭车从热灰里扒出了那枚《半融的稽查官铜牌》。',
        rewards: {
          gold: 24,
          xp: 95,
          itemId: 'itm_quicksilver_ward_salve',
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: { wayfarer_guild: 12 },
          worldFlag: 'wv_30_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 55,
          itemId: null,
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: {},
          worldFlag: 'wv_30_resolved'
        },
        followUpConsequence: {
          flag: 'charcoal_apprentice_testified',
          journalNote: '截获雾林烧炭学徒证词与半融稽查官铜牌，坐实秘仪护卫杀人灭口之罪。',
          worldMutation: '烧炭学徒已前往鸦冠边城向灰铁商会作证。'
        }
      },
      {
        id: 'wv30_sleight_open_tinbox',
        skill: '巧手',
        dc: 12,
        advantageClasses: ['rogue'],
        label: formatBG3CheckOption('巧手', 12, '挑开炭车暗格铁盒挂锁，连同炭层里的铜牌一并悄然取走。'),
        successText:
          '挂锁应声而开，盒内藏着未烧尽的商会押运日程纸角、银币与《半融的稽查官铜牌》，尽数归入你的证物囊。',
        failText:
          '挂锁锈蚀崩断，你取走了炭堆里的《半融的稽查官铜牌》与少量散银。',
        rewards: {
          gold: 30,
          xp: 85,
          itemId: null,
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: { wayfarer_guild: 8 },
          worldFlag: 'wv_30_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 55,
          itemId: null,
          exhibitId: 'clue_melted_inspector_badge',
          factionDelta: {},
          worldFlag: 'wv_30_resolved'
        },
        followUpConsequence: {
          flag: 'charcoal_cart_inspected',
          journalNote: '自雾林弃置炭车暗盒起出半融稽查官铜牌。',
          worldMutation: '林道炭车的证物已被提取完毕。'
        }
      }
    ]
  },

  {
    id: 'wv_31_abbey_tax_collector_coach',
    title: '沼道倾侧的修道院收税马车',
    biome: 'sunken_marsh_ruins',
    regionNameZh: '沉钟北坡苇塘道',
    roadId: 'road_mill_to_sunken_abbey',
    nearAnchorId: 'anchor_sunken_abbey',
    propKind: WILDERNESS_PROP_KINDS.WAGON,
    placement: {
      coordinates: { x: -72.0, y: 5.4, z: 62.0 },
      offsetRange: { tMin: 0.34, tMax: 0.46, lateralMin: 3.5, lateralMax: 7.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_31_resolved']
    },
    sceneText:
      '一辆印着沉钟修道院双钟徽记的黑漆马车断轴陷在苇塘边。一名脸色铁青的年轻执事僧正用匕首疯狂刮削一册厚重犊皮账簿的底栏，见有人走近，慌忙把浮石粉和账册往袍袖里塞：“修道院内务核账，外人不得窥探！”',
    approaches: [
      {
        id: 'wv31_insight_catch_scraping',
        skill: '洞悉',
        dc: 12,
        advantageBackgrounds: ['monastery_scribe'],
        label: formatBG3CheckOption('洞悉', 12, '点破谁也不会在泥塘断车旁核账——他正替院长销毁转运底账。'),
        successText:
          '年轻执事僧嘴唇哆嗦，心理防线彻底崩溃：“院长说刮不干净就让我去深渊圣堂顶替名额……”他哭着交出尚未刮毁的《刮改的双层什一税册》与随车香油箱里的《沉钟守夜铜提炉》，请求守夜派庇护。',
        failText:
          '执事僧慌乱把账册抛进泥水塘转身逃走，你及时涉水捞起了墨迹未散的《刮改的双层什一税册》。',
        rewards: {
          gold: 24,
          xp: 95,
          itemId: 'itm_abbey_vigil_censer',
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: { sunken_bell_abbey: 12 },
          worldFlag: 'wv_31_resolved'
        },
        failRewards: {
          gold: 5,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: { sunken_bell_abbey: 4 },
          worldFlag: 'wv_31_resolved'
        },
        followUpConsequence: {
          flag: 'abbey_scribe_defected',
          journalNote: '截获奉命半路刮毁底账的修道院执事僧，完整保全双层什一税册铁证。',
          worldMutation: '悔悟的年轻执事僧投奔了苦艾修女玛格达的守夜派。'
        }
      },
      {
        id: 'wv31_sleight_disarm_scribe',
        skill: '巧手',
        dc: 12,
        advantageClasses: ['rogue', 'fighter'],
        label: formatBG3CheckOption('巧手', 12, '在他匕首划破最后几页关键名单前，疾步扣腕夺下犊皮税册。'),
        successText:
          '匕首当啷落地，整本《刮改的双层什一税册》毫发无损落入你掌中。执事僧不敢纠缠，丢下车厢里的差旅银匣狼狈逃回山门。',
        failText:
          '匕首划破了末页封皮，但核心的冷铁与人员去向页仍完整保留在夺下的《刮改的双层什一税册》中。',
        rewards: {
          gold: 32,
          xp: 90,
          itemId: null,
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: { sunken_bell_abbey: 8, wayfarer_guild: 5 },
          worldFlag: 'wv_31_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: {},
          worldFlag: 'wv_31_resolved'
        },
        followUpConsequence: {
          flag: 'abbey_ledger_seized_on_road',
          journalNote: '在苇塘道夺下修道院执事企图刮毁的双层什一税册。',
          worldMutation: '倾侧的黑漆收税马车被弃置在苇塘边。'
        }
      },
      {
        id: 'wv31_intimidate_abbot_wrath',
        skill: '威吓',
        dc: 12,
        advantageClasses: ['warlock', 'fighter'],
        label: formatBG3CheckOption('威吓', 12, '冷笑道：替堕落上司毁证的人，向来比账本先一步被填进深渊炉坑。'),
        successText:
          '这句话正戳中执事僧最深的恐惧。他双手奉上《刮改的双层什一税册》与车内银袋，只求你替他留一条隐姓埋名逃出河谷的生路。',
        failText:
          '执事僧吓得把账册连同匕首一并扔在车座上，翻窗逃进芦苇荡；你从容收起了《刮改的双层什一税册》。',
        rewards: {
          gold: 28,
          xp: 90,
          itemId: null,
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: { sunken_bell_abbey: 8 },
          worldFlag: 'wv_31_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_scraped_tithe_ledger',
          factionDelta: {},
          worldFlag: 'wv_31_resolved'
        },
        followUpConsequence: {
          flag: 'abbey_scribe_defected',
          journalNote: '喝退销毁罪证的修道院收税执事，缴获刮改的双层什一税册。',
          worldMutation: '院长派系在河谷南路的耳目进一步瓦解。'
        }
      }
    ]
  },

  {
    id: 'wv_32_silverwatch_quartermaster_tent',
    title: '军塞外坡无人看守的换装中转帐',
    biome: 'silver_citadel',
    regionNameZh: '白银北坡军需坪',
    roadId: 'road_crowncrag_to_silverwatch',
    nearAnchorId: 'anchor_faction_keep',
    propKind: WILDERNESS_PROP_KINDS.CHEST,
    placement: {
      coordinates: { x: 158.0, y: 8.4, z: 168.0 },
      offsetRange: { tMin: 0.90, tMax: 1.0, lateralMin: 7.0, lateralMax: 13.0 },
      triggerRadius: 5.5
    },
    conditions: {
      minDay: 1,
      maxDay: 99,
      requiredFlags: [],
      forbiddenFlags: ['wv_32_resolved']
    },
    sceneText:
      '军塞主堡北侧背风洼地支着一顶涂蜡灰帆布军帐，帐外车辙深重，却刻意避开了军塞正门岗哨。帐内空无一人，行军铁桌上钉着一张以算筹暗码书写的生铁换装总表，桌下铁箱里锁着两套崭新的军塞披风与应急火药。',
    approaches: [
      {
        id: 'wv32_investigation_decode_manifest',
        skill: '调查',
        dc: 12,
        advantageClasses: ['wizard', 'rogue'],
        advantageBackgrounds: ['monastery_scribe', 'guild_smith_apprentice'],
        label: formatBG3CheckOption('调查', 12, '对照桌上算筹码尺破译生铁换装表，并搜检行军铁桌夹层。'),
        successText:
          '算筹暗码与灰铁商会旧制完全吻合——你收妥《鞍架夹层暗码货单》同源总联，并从抽屉暗格起出四十枚军需金币与一件《白银守望巡境披风》。',
        failText:
          '远处传来巡逻队脚步声，你迅速撕下桌上的《鞍架夹层暗码货单》撤出军帐，未及撬开桌下重箱。',
        rewards: {
          gold: 40,
          xp: 95,
          itemId: 'itm_silverwatch_signet_cloak',
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: { wayfarer_guild: 10, border_wardens: 5 },
          worldFlag: 'wv_32_resolved'
        },
        failRewards: {
          gold: 8,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: {},
          worldFlag: 'wv_32_resolved'
        },
        followUpConsequence: {
          flag: 'silverwatch_relay_tent_raided',
          journalNote: '在白银军塞北坡秘密中转帐查获暗码货单，证实被劫冷铁矿经此北运裂冠深渊。',
          worldMutation: '秘密换装中转帐的路线图已落入调查小队之手。'
        }
      },
      {
        id: 'wv32_sleight_crack_munitions_chest',
        skill: '巧手',
        dc: 13,
        advantageClasses: ['rogue'],
        label: formatBG3CheckOption('巧手', 13, '三息之内拨开军需铁箱铜锁，将桌面暗码单与箱内军备一扫而空。'),
        successText:
          '铜锁轻弹而开，你将《鞍架夹层暗码货单》、《地精工兵爆破火药囊》与整袋封口银席卷一空，帐内不留半点打斗痕迹。',
        failText:
          '铜锁簧片卡死，你只收走了钉在桌上的《鞍架夹层暗码货单》与桌角零银。',
        rewards: {
          gold: 35,
          xp: 95,
          itemId: 'itm_sapper_blast_satchel',
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: { wayfarer_guild: 8 },
          worldFlag: 'wv_32_resolved'
        },
        failRewards: {
          gold: 10,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: {},
          worldFlag: 'wv_32_resolved'
        },
        followUpConsequence: {
          flag: 'silverwatch_relay_tent_raided',
          journalNote: '潜入军塞外坡中转帐盗出冷铁转运暗码货单与爆破军火。',
          worldMutation: '私设中转帐丢失核心账目，主持换装的军需官自乱阵脚。'
        }
      },
      {
        id: 'wv32_stealth_plant_decoy_orders',
        skill: '隐匿',
        dc: 12,
        advantageClasses: ['ranger', 'rogue'],
        label: formatBG3CheckOption('隐匿', 12, '避开望楼视线潜入取走暗码真单，反留一张调往荒沟的错码假单扰乱运线。'),
        successText:
          '你神不知鬼不觉地掉包了桌面单据，携《鞍架夹层暗码货单》与《白银守望巡境披风》全身而退——今夜来接货的圣堂车队注定要在泥沟里空等一夜。',
        failText:
          '帐外风吹掀帘险些暴露行藏，你果断卷走真《鞍架夹层暗码货单》悄然退入石林。',
        rewards: {
          gold: 26,
          xp: 100,
          itemId: 'itm_silverwatch_signet_cloak',
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: { border_wardens: 10, wayfarer_guild: 8 },
          worldFlag: 'wv_32_resolved'
        },
        failRewards: {
          gold: 6,
          xp: 60,
          itemId: null,
          exhibitId: 'clue_ciphered_saddle_tally',
          factionDelta: {},
          worldFlag: 'wv_32_resolved'
        },
        followUpConsequence: {
          flag: 'silverwatch_relay_tent_raided',
          journalNote: '掉包军塞北坡中转帐暗码货单，瘫痪了圣堂当夜的冷铁补给车队。',
          worldMutation: '裂冠外环守军因补给错乱士气受挫。'
        }
      }
    ]
  }
]);

/* ============================================================================
 * 1B. LIVING WORLD ENCOUNTER DIRECTOR (Spatial Query, Biome/Flag Filtering & Resolution)
 * ========================================================================== */

export class LivingWorldDirector {
  constructor({ seed = 'CINDER-7042-GORGE', roller = null } = {}) {
    this.seed = String(seed || 'CINDER-7042-GORGE');
    this.roller = roller || new DiceRoller();
    this.resolvedVignetteIds = new Set();
    this.activeConsequences = [];
  }

  /**
   * Filter vignettes eligible for current world state, biome, and dayCount.
   */
  getEligibleVignettes({ biome = null, worldFlags = {}, dayCount = 1, includeResolved = false } = {}) {
    return WILDERNESS_VIGNETTES.filter((v) => {
      if (!includeResolved && (this.resolvedVignetteIds.has(v.id) || worldFlags[v.conditions?.forbiddenFlags?.[0]])) {
        return false;
      }
      if (biome && v.biome !== biome) return false;
      const cond = v.conditions || {};
      if (cond.minDay && dayCount < cond.minDay) return false;
      if (cond.maxDay && dayCount > cond.maxDay) return false;
      if (Array.isArray(cond.requiredFlags)) {
        for (const req of cond.requiredFlags) {
          if (!worldFlags[req]) return false;
        }
      }
      if (Array.isArray(cond.forbiddenFlags)) {
        for (const forb of cond.forbiddenFlags) {
          if (worldFlags[forb]) return false;
        }
      }
      return true;
    });
  }

  /**
   * Compose contextual scene prose incorporating dayCount & worldFlag reactive variants.
   */
  composeSceneText(vignetteOrId, { worldFlags = {}, dayCount = 1 } = {}) {
    const v = typeof vignetteOrId === 'string'
      ? WILDERNESS_VIGNETTES.find((x) => x.id === vignetteOrId)
      : vignetteOrId;
    if (!v) return '';

    const parts = [v.sceneText];
    const rv = v.reactiveVariants;
    if (rv) {
      if (dayCount >= 2 && rv.afterDay2) {
        parts.push(rv.afterDay2);
      }
      for (const [flagKey, extraLine] of Object.entries(rv)) {
        if (flagKey !== 'afterDay2' && worldFlags[flagKey]) {
          parts.push(extraLine);
        }
      }
    }
    return parts.join('\n\n');
  }

  /**
   * Project all 28 vignettes onto concrete 3D walkable coordinates using either
   * MacroWorldGraph road splines + terrain height or their authored coordinates.
   */
  buildWorldPlacements(macroGraph = null) {
    return WILDERNESS_VIGNETTES.map((v) => {
      let x = v.placement.coordinates.x;
      let y = v.placement.coordinates.y;
      let z = v.placement.coordinates.z;

      if (macroGraph && typeof macroGraph.queryGroundHeight === 'function') {
        const groundY = macroGraph.queryGroundHeight(x, z);
        if (Number.isFinite(groundY)) {
          y = groundY;
        }
      } else if (macroGraph && typeof macroGraph.sampleAt === 'function') {
        const sample = macroGraph.sampleAt(x, z);
        if (sample && Number.isFinite(sample.height)) {
          y = sample.height;
        }
      }

      return {
        vignetteId: v.id,
        title: v.title,
        biome: v.biome,
        regionNameZh: v.regionNameZh,
        roadId: v.roadId,
        nearAnchorId: v.nearAnchorId,
        propKind: v.propKind,
        position: { x, y, z },
        offsetRange: { ...v.placement.offsetRange },
        triggerRadius: v.placement.triggerRadius || 5.5
      };
    });
  }

  /**
   * Find any untriggered vignette within 3D horizontal proximity of party leader.
   */
  findNearbyVignette(position, { worldFlags = {}, dayCount = 1, extraRadius = 0 } = {}) {
    if (!position) return null;
    const candidates = this.getEligibleVignettes({ worldFlags, dayCount, includeResolved: false });
    let closest = null;
    let bestDist = Infinity;

    for (const v of candidates) {
      const cx = v.placement.coordinates.x;
      const cz = v.placement.coordinates.z;
      const d = Math.hypot((position.x || 0) - cx, (position.z || 0) - cz);
      const rad = (v.placement.triggerRadius || 5.5) + extraRadius;
      if (d <= rad && d < bestDist) {
        bestDist = d;
        closest = v;
      }
    }
    return closest;
  }

  /**
   * Resolve a chosen D&D 5e skill/class/background approach on a Wilderness Vignette,
   * applying class/background advantage, rolling the D20 check, granting gold/XP/items,
   * feeding backup exhibits to NarrativeDirector.deductionBoard, and recording consequences.
   */
  resolveVignetteApproach(vignetteId, approachId, activeUnit, narrativeDirector = null) {
    const vignette = WILDERNESS_VIGNETTES.find((v) => v.id === vignetteId);
    if (!vignette) {
      return { ok: false, reason: '未找到对应的荒野奇遇。' };
    }
    if (this.resolvedVignetteIds.has(vignette.id)) {
      return { ok: false, reason: '该荒野事件已处置完毕。', vignette };
    }

    const approach = vignette.approaches.find((a) => a.id === approachId) || vignette.approaches[0];
    const unitClass = String(activeUnit?.classId || activeUnit?.role || '').toLowerCase();
    const unitBg = String(activeUnit?.backgroundId || activeUnit?.relicId || '').toLowerCase();

    const hasClassAdv = Array.isArray(approach.advantageClasses) && approach.advantageClasses.includes(unitClass);
    const hasBgAdv = Array.isArray(approach.advantageBackgrounds) && approach.advantageBackgrounds.includes(unitBg);
    const advantage = hasClassAdv || hasBgAdv;

    const check = rollSkillCheck(activeUnit, approach.skill, approach.dc, {
      roller: this.roller,
      advantage
    });

    const outcomeText = check.success ? approach.successText : approach.failText;
    const rewardBundle = check.success ? approach.rewards : (approach.failRewards || {});

    if (!check.success && approach.failDamage && activeUnit) {
      activeUnit.hp = Math.max(1, (activeUnit.hp || 10) - approach.failDamage);
    }

    const xpGained = Number(rewardBundle.xp || 0);
    const goldGained = Number(rewardBundle.gold || 0);
    if (activeUnit && xpGained > 0) {
      activeUnit.xp = (activeUnit.xp || 0) + xpGained;
    }

    const itemDef = rewardBundle.itemId ? WILDERNESS_ITEMS[rewardBundle.itemId] || null : null;
    const exhibitDef = rewardBundle.exhibitId ? EXHIBITS[rewardBundle.exhibitId] || null : null;

    this.resolvedVignetteIds.add(vignette.id);

    const appliedFlags = [];
    if (rewardBundle.worldFlag) {
      appliedFlags.push(rewardBundle.worldFlag);
    }
    if (check.success && approach.followUpConsequence?.flag) {
      appliedFlags.push(approach.followUpConsequence.flag);
    }

    let boardResult = null;
    let mainQuestEmerged = false;

    if (narrativeDirector) {
      for (const fl of appliedFlags) {
        narrativeDirector.worldFlags[fl] = true;
      }
      if (rewardBundle.factionDelta) {
        for (const [facId, delta] of Object.entries(rewardBundle.factionDelta)) {
          narrativeDirector.factionStanding[facId] = (narrativeDirector.factionStanding[facId] || 0) + Number(delta);
        }
      }
      if (rewardBundle.exhibitId && narrativeDirector.deductionBoard) {
        boardResult = narrativeDirector.deductionBoard.addExhibit(rewardBundle.exhibitId);
        if (
          narrativeDirector.autoEmergeOnThirdClue &&
          !narrativeDirector.activeMainQuest &&
          boardResult.readyToEmerge
        ) {
          narrativeDirector.deductionBoard.triggerEmergence(boardResult.suggestedTriad);
          mainQuestEmerged = Boolean(narrativeDirector.activeMainQuest);
        }
      }
      if (Array.isArray(narrativeDirector.journalLogs)) {
        narrativeDirector.journalLogs.push({
          icon: ICON_KEYS.BOOT,
          title: `荒野见闻：${vignette.title}`,
          text: `${outcomeText}${approach.followUpConsequence ? `（后续影响：${approach.followUpConsequence.worldMutation}）` : ''}`
        });
      }
    }

    if (approach.followUpConsequence) {
      this.activeConsequences.push({
        vignetteId: vignette.id,
        vignetteTitle: vignette.title,
        success: check.success,
        ...approach.followUpConsequence
      });
    }

    return {
      ok: true,
      vignetteId: vignette.id,
      vignetteTitle: vignette.title,
      biome: vignette.biome,
      propKind: vignette.propKind,
      approachId: approach.id,
      advantageGranted: advantage,
      check,
      outcomeText,
      goldGained,
      xpGained,
      itemRewarded: itemDef ? { ...itemDef, qty: 1 } : null,
      exhibitRewarded: exhibitDef,
      factionDelta: rewardBundle.factionDelta || {},
      appliedFlags,
      followUpConsequence: approach.followUpConsequence || null,
      mainQuestEmerged,
      activeMainQuest: narrativeDirector?.activeMainQuest || null
    };
  }

  /**
   * Resolves low-density, zero-numeric-leakage organic NPC dialogue for any of the 12 everyday/fantasy archetypes.
   */
  getOrganicNpcDialogue(archetypeOrNpcId, context = {}) {
    return getOrganicNpcDemeanorDialogue(archetypeOrNpcId, context);
  }

  /**
   * Evaluates V19 Living World earthly, shop-leasing, maritime & subterranean footprint echoes.
   */
  evaluateV19WorldFootprints(worldState = {}) {
    return evaluateV19LivingWorldEchoes(worldState);
  }
}

/* ============================================================================
 * 2. SPATIAL 3D COMPANION & WORLD BANTER BARK SYSTEM
 *    (COMPANION_BANTERS & BanterDirector)
 *    Natural 1-2 line overhead floating barks between:
 *      - kallen_oathbreaker (凯伦·断誓)
 *      - serina_starash     (瑟琳娜·星灰)
 *      - thorin_copperbeard (索林·铜须)
 *      - lyra_cindercandle  (莱拉·烬烛)
 * ========================================================================== */

export const COMPANION_DISPLAY_NAMES = Object.freeze({
  kallen_oathbreaker: RECRUITABLE_COMPANIONS.kallen_oathbreaker?.name || '凯伦·断誓',
  serina_starash: RECRUITABLE_COMPANIONS.serina_starash?.name || '瑟琳娜·星灰',
  thorin_copperbeard: RECRUITABLE_COMPANIONS.thorin_copperbeard?.name || '索林·铜须',
  lyra_cindercandle: RECRUITABLE_COMPANIONS.lyra_cindercandle?.name || '莱拉·烬烛'
});

export const COMPANION_BANTERS = Object.freeze([
  // -------------------------------------------------------------------------
  // TRIGGER 1: 'bridge_or_ladder' (高桥横渡与断崖木梯攀爬)
  // -------------------------------------------------------------------------
  {
    id: 'bnt_bl_01_thorin_serina_plank',
    trigger: BANTER_TRIGGERS.BRIDGE_OR_LADDER,
    subContext: 'bridge',
    participants: ['thorin_copperbeard', 'serina_starash'],
    lines: [
      {
        speakerId: 'thorin_copperbeard',
        text: '人类木匠搭桥从来不肯多打两颗铁铆钉，踩上去跟踩烂蘑菇一样软绵绵的。'
      },
      {
        speakerId: 'serina_starash',
        text: '羽落术一次只能捞三个人，铜须先生。你若继续跺脚试桥板，我就把名额留给你的胡子。'
      }
    ]
  },
  {
    id: 'bnt_bl_02_kallen_thorin_highground',
    trigger: BANTER_TRIGGERS.BRIDGE_OR_LADDER,
    subContext: 'bridge',
    participants: ['kallen_oathbreaker', 'thorin_copperbeard'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '窄桥两侧没有胸墙遮护，一旦遇袭别退向桥尾，贴紧石墩迎敌。'
      },
      {
        speakerId: 'thorin_copperbeard',
        text: '正合老子胃口！谁敢堵在桥面，不是吃我的破甲箭，就是下去喂河底冷水鱼。'
      }
    ]
  },
  {
    id: 'bnt_bl_03_lyra_kallen_ladder',
    trigger: BANTER_TRIGGERS.BRIDGE_OR_LADDER,
    subContext: 'ladder',
    participants: ['lyra_cindercandle', 'kallen_oathbreaker'],
    lines: [
      {
        speakerId: 'lyra_cindercandle',
        text: '这木梯横档上全是湿青苔……凯伦，你背着半身铁甲爬在最前头，替大家试过承重了？'
      },
      {
        speakerId: 'kallen_oathbreaker',
        text: '第三根横木有些松，踩两侧竖梁。若真断了，我的铁甲好歹能替你们垫个底。'
      }
    ]
  },
  {
    id: 'bnt_bl_04_serina_lyra_elevation',
    trigger: BANTER_TRIGGERS.BRIDGE_OR_LADDER,
    subContext: 'ladder',
    participants: ['serina_starash', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'serina_starash',
        text: '每次爬这种浸透雨水的松木梯，我都无比怀念白桦城无需沾泥的奥术升降台。'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '省下一道迷踪步法术位，待会儿或许就能多救一条性命，星灰女士。'
      }
    ]
  },
  {
    id: 'bnt_bl_05_thorin_kallen_dwarf_knees',
    trigger: BANTER_TRIGGERS.BRIDGE_OR_LADDER,
    subContext: 'ladder',
    participants: ['thorin_copperbeard', 'kallen_oathbreaker'],
    lines: [
      {
        speakerId: 'thorin_copperbeard',
        text: '造梯子的长腿工匠准跟矮人有仇，两档隔得够塞进一桶麦酒！'
      },
      {
        speakerId: 'kallen_oathbreaker',
        text: '少抱怨两句，上去就是制高点，你的重弩比我的剑更需要那三米落差。'
      }
    ]
  },
  {
    id: 'bnt_bl_06_solo_kallen',
    trigger: BANTER_TRIGGERS.BRIDGE_OR_LADDER,
    participants: ['kallen_oathbreaker'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '风紧板滑，留神脚下悬空处——这种高栈道向来是冷箭手最中意的伏击位。'
      }
    ]
  },
  {
    id: 'bnt_bl_07_solo_thorin',
    trigger: BANTER_TRIGGERS.BRIDGE_OR_LADDER,
    participants: ['thorin_copperbeard'],
    lines: [
      {
        speakerId: 'thorin_copperbeard',
        text: '高处视野敞亮！谁敢在底下露头，老子的弩箭专挑天灵盖钉。'
      }
    ]
  },

  // -------------------------------------------------------------------------
  // TRIGGER 2: 'enter_anchor' (踏入六大世界锚点地标)
  // -------------------------------------------------------------------------
  // Anchor 1: anchor_mill_gorge (碎石水车峡谷驿)
  {
    id: 'bnt_anc_mill_01',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_mill_gorge',
    participants: ['kallen_oathbreaker', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '水车声、炉烟味，还有藏在暗处窥探的眼睛……每座边地大案发端前，驿站都是这副模样。'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '至少橡木桶旅店的屋檐还替伤者挡着冷雨。愿我们离开时，这盏灯火还能亮着。'
      }
    ]
  },
  {
    id: 'bnt_anc_mill_02',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_mill_gorge',
    participants: ['serina_starash', 'thorin_copperbeard'],
    lines: [
      {
        speakerId: 'serina_starash',
        text: '飞瀑水汽里夹着极淡的银汞冷腥，连峡谷底层的魔网纹路都被染浊了。'
      },
      {
        speakerId: 'thorin_copperbeard',
        text: '别管魔网不魔网，先把铁匠炉火烧旺重淬兵刃，比什么都实在。'
      }
    ]
  },

  // Anchor 2: anchor_high_town (鸦冠设防边城)
  {
    id: 'bnt_anc_town_01',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_high_town',
    participants: ['kallen_oathbreaker', 'serina_starash'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '鸦冠城的十米雉堞修得倒气派，可惜城门税吏查难民比查走私火油严苛十倍。'
      },
      {
        speakerId: 'serina_starash',
        text: '高墙从来防不住从议事厅内部烂出来的窟窿。去药剂铺和悬赏牌看看吧，总会露出马脚。'
      }
    ]
  },
  {
    id: 'bnt_anc_town_02',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_high_town',
    participants: ['thorin_copperbeard', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'thorin_copperbeard',
        text: '总算见到像样的石砌城防了！就是街面硝石味太冲，有人把货栈买得底朝天。'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '礼拜堂钟声急促却无暖意，城里百姓看异乡人的眼神满是惊弓之惧。'
      }
    ]
  },

  // Anchor 3: anchor_sunken_abbey (沉钟修道院遗迹)
  {
    id: 'bnt_anc_abbey_01',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_sunken_abbey',
    participants: ['lyra_cindercandle', 'serina_starash'],
    lines: [
      {
        speakerId: 'lyra_cindercandle',
        text: '六百年前先辈在此摘去钟舌立誓永世守夜，如今院长却任由河泥淹过圣坛……真是奇耻大辱。'
      },
      {
        speakerId: 'serina_starash',
        text: '倒塌尖拱下的古环立石仍在维持最后一层封渊回路。修道院或许烂了，筑院的人却没撒谎。'
      }
    ]
  },
  {
    id: 'bnt_anc_abbey_02',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_sunken_abbey',
    participants: ['kallen_oathbreaker', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '地宫入口有新近搬运重箱的撬痕。握紧钉头锤，莱拉，里面未必只有清修僧侣。'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '苦艾修女玛格达若还在藏经阁坚守，我们必须把外头搜集到的铁证交到她手上。'
      }
    ]
  },

  // Anchor 4: anchor_goblin_watch (断桥地精哨卡)
  {
    id: 'bnt_anc_goblin_01',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_goblin_watch',
    participants: ['thorin_copperbeard', 'kallen_oathbreaker'],
    lines: [
      {
        speakerId: 'thorin_copperbeard',
        text: '瞧那座歪歪扭扭的高架木哨塔！地精居然懂得在断桥两侧交叉布设射界，准有行家指点过。'
      },
      {
        speakerId: 'kallen_oathbreaker',
        text: '拿官银军饷喂出来的看门狗罢了。先拔掉高塔弓手，别在独木跳板上恋战。'
      }
    ]
  },
  {
    id: 'bnt_anc_goblin_02',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_goblin_watch',
    participants: ['serina_starash', 'thorin_copperbeard'],
    lines: [
      {
        speakerId: 'serina_starash',
        text: '干燥松木搭成的箭塔，旁边还堆着柏油桶……简直像在恳求我赏它一发火焰箭。'
      },
      {
        speakerId: 'thorin_copperbeard',
        text: '烧归烧，留神别把底下装着矿账的鞍袋一块儿烧成灰了，精灵！'
      }
    ]
  },

  // Anchor 5: anchor_faction_keep (白银守望军塞)
  {
    id: 'bnt_anc_keep_01',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_faction_keep',
    participants: ['kallen_oathbreaker', 'thorin_copperbeard'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '白银守望的灰底狮旗……当年暮望矿坑外围封锁线打的也是这面旗号。手别离开剑柄。'
      },
      {
        speakerId: 'thorin_copperbeard',
        text: '望楼哨兵连弩弦都上满了。这哪是防北边魔物，分明是在防自己人查账！'
      }
    ]
  },
  {
    id: 'bnt_anc_keep_02',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_faction_keep',
    participants: ['lyra_cindercandle', 'kallen_oathbreaker'],
    lines: [
      {
        speakerId: 'lyra_cindercandle',
        text: '军塞校场纪律森严，可兵士眼底全是不知为何而战的疲态。假调令害惨了整条边防线。'
      },
      {
        speakerId: 'kallen_oathbreaker',
        text: '士兵只认军印，烂的是握印章的那只手。找出伪造火漆的实据，良知尚存的人自会醒悟。'
      }
    ]
  },

  // Anchor 6: anchor_abyss_cathedral (裂冠深渊圣堂)
  {
    id: 'bnt_anc_abyss_01',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_abyss_cathedral',
    participants: ['kallen_oathbreaker', 'serina_starash'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '七条镇渊冷铁链全部绷到了极限……暮望、石匠、枉死的巡林哨兵，所有血债的源头都在这座祭坛下。'
      },
      {
        speakerId: 'serina_starash',
        text: '整座黑曜石圣殿就是一口倒悬的聚魔熔炉。检查好法术位，这一战没有退路可言。'
      }
    ]
  },
  {
    id: 'bnt_anc_abyss_02',
    trigger: BANTER_TRIGGERS.ENTER_ANCHOR,
    anchorId: 'anchor_abyss_cathedral',
    participants: ['lyra_cindercandle', 'thorin_copperbeard'],
    lines: [
      {
        speakerId: 'lyra_cindercandle',
        text: '我怀里的无舌旧铃在发烫……它在哀悼这座被亵渎的守夜圣所。愿余烬赐我们斩断邪仪的力量。'
      },
      {
        speakerId: 'thorin_copperbeard',
        text: '管他是大司祭、堕落院长还是铁面督军，敢在深渊边摆架子，老子照样一脚踹下去！'
      }
    ]
  },

  // -------------------------------------------------------------------------
  // TRIGGER 3A: 'cliff_shove' (战术推撞坠崖)
  // -------------------------------------------------------------------------
  {
    id: 'bnt_shove_01_thorin_serina',
    trigger: BANTER_TRIGGERS.CLIFF_SHOVE,
    participants: ['thorin_copperbeard', 'serina_starash'],
    lines: [
      {
        speakerId: 'thorin_copperbeard',
        text: '哈哈！穿再厚的板甲有什么用？地心引力可不管你护甲等级是十五还是二十！'
      },
      {
        speakerId: 'serina_starash',
        text: '粗暴，但不得不承认——比三环法术省魔力多了。记得别把带证物的头目也踹进深渊。'
      }
    ]
  },
  {
    id: 'bnt_shove_02_kallen_lyra',
    trigger: BANTER_TRIGGERS.CLIFF_SHOVE,
    participants: ['kallen_oathbreaker', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '站悬崖边还敢不留重心，边防新兵第一课就是拿命买来的教训。'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '愿深涧碎石给他的罪孽画个痛快句号……下一个目标在左翼！'
      }
    ]
  },
  {
    id: 'bnt_shove_03_serina_kallen',
    trigger: BANTER_TRIGGERS.CLIFF_SHOVE,
    participants: ['serina_starash', 'kallen_oathbreaker'],
    lines: [
      {
        speakerId: 'serina_starash',
        text: '惨叫声回荡了整整两秒半——粗略估算，落差至少十二米。'
      },
      {
        speakerId: 'kallen_oathbreaker',
        text: '结论只有一个：他爬不上来了。继续推进！'
      }
    ]
  },
  {
    id: 'bnt_shove_04_solo_thorin',
    trigger: BANTER_TRIGGERS.CLIFF_SHOVE,
    participants: ['thorin_copperbeard'],
    lines: [
      {
        speakerId: 'thorin_copperbeard',
        text: '下去替老子量量谷底有多深吧，蠢货！'
      }
    ]
  },

  // -------------------------------------------------------------------------
  // TRIGGER 3B: 'crit_hit' (战术重击天然 20 点暴击)
  // -------------------------------------------------------------------------
  {
    id: 'bnt_crit_01_kallen_thorin',
    trigger: BANTER_TRIGGERS.CRIT_HIT,
    participants: ['kallen_oathbreaker', 'thorin_copperbeard'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '漂亮的一击！正中甲叶接缝！'
      },
      {
        speakerId: 'thorin_copperbeard',
        text: '矮人锻火淬过的锋刃从不挑骨头软硬！再补一记送他上路！'
      }
    ]
  },
  {
    id: 'bnt_crit_02_serina_lyra',
    trigger: BANTER_TRIGGERS.CRIT_HIT,
    participants: ['serina_starash', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'serina_starash',
        text: '精准如星盘刻度——连魔网都在为这道破绽喝彩。'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '余烬凝作雷霆，伪善之盾在真言面前不过薄纸一张！'
      }
    ]
  },
  {
    id: 'bnt_crit_03_lyra_kallen',
    trigger: BANTER_TRIGGERS.CRIT_HIT,
    participants: ['lyra_cindercandle', 'kallen_oathbreaker'],
    lines: [
      {
        speakerId: 'lyra_cindercandle',
        text: '好狠准的剑路！我原本备好的疗伤真言看来可以省下了。'
      },
      {
        speakerId: 'kallen_oathbreaker',
        text: '战场上最好的防护，就是让敌人没机会挥出第二刀。'
      }
    ]
  },
  {
    id: 'bnt_crit_04_solo_kallen',
    trigger: BANTER_TRIGGERS.CRIT_HIT,
    participants: ['kallen_oathbreaker'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '破绽已开——保持攻势，一鼓作气击溃阵脚！'
      }
    ]
  },

  // -------------------------------------------------------------------------
  // TRIGGER 4: 'clue_found' (觅得推演板关键互证物证)
  // -------------------------------------------------------------------------
  {
    id: 'bnt_clue_01_serina_kallen',
    trigger: BANTER_TRIGGERS.CLUE_FOUND,
    pillar: 'abyssal_ritual',
    participants: ['serina_starash', 'kallen_oathbreaker'],
    lines: [
      {
        speakerId: 'serina_starash',
        text: '水银、逆铭与星盘坐标绝非孤立巧合。把这件物证钉上推演板，线条已经快收拢了。'
      },
      {
        speakerId: 'kallen_oathbreaker',
        text: '原本以为只是寻常劫矿案，没想到底下藏着足以掀翻整座北方行省的祸根。'
      }
    ]
  },
  {
    id: 'bnt_clue_02_thorin_lyra',
    trigger: BANTER_TRIGGERS.CLUE_FOUND,
    pillar: 'iron_logistics',
    participants: ['thorin_copperbeard', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'thorin_copperbeard',
        text: '生冷铁矿、铅皮重箱、暗码算筹……这帮蛀虫拿我们矮人的好铁干尽了伤天害理的勾当！'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '每一页假账背后都是活生生失踪的石匠与信使。收好铁证，很快便到清算之时了。'
      }
    ]
  },
  {
    id: 'bnt_clue_03_kallen_lyra_coverup',
    trigger: BANTER_TRIGGERS.CLUE_FOUND,
    pillar: 'official_coverup',
    participants: ['kallen_oathbreaker', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '伪造火漆、银羽灭口箭……权贵掩盖脏事的手段，十年过去还是半点没变。'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '但这一次证据落在了我们手里，不会再像暮望矿坑那样沉入黑暗了。'
      }
    ]
  },
  {
    id: 'bnt_clue_04_serina_thorin_finance',
    trigger: BANTER_TRIGGERS.CLUE_FOUND,
    pillar: 'mint_finance',
    participants: ['serina_starash', 'thorin_copperbeard'],
    lines: [
      {
        speakerId: 'serina_starash',
        text: '只要顺着白银流向摸过去，无论多虔诚的神权外衣都会露出铜臭的衬里。'
      },
      {
        speakerId: 'thorin_copperbeard',
        text: '拿这件铁证去拍霍尔顿总账房的桌子，看灰铁商会还坐不坐得住！'
      }
    ]
  },
  {
    id: 'bnt_clue_05_solo_serina',
    trigger: BANTER_TRIGGERS.CLUE_FOUND,
    participants: ['serina_starash'],
    lines: [
      {
        speakerId: 'serina_starash',
        text: '又一块拼图落位了。只要在推演板上凑齐三项互证线索，幕后黑手的真容便无处遁形。'
      }
    ]
  },

  // -------------------------------------------------------------------------
  // TRIGGER 5: 'weather_change' (入夜、冷雨、灰雾或破晓气候流转)
  // -------------------------------------------------------------------------
  {
    id: 'bnt_wth_01_rain_kallen_serina',
    trigger: BANTER_TRIGGERS.WEATHER_CHANGE,
    weather: 'rain',
    participants: ['kallen_oathbreaker', 'serina_starash'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: `${LEX_LONGBAY_COAST}深秋的冷雨说来就来。给弓弦抹上羊油，湿透的石阶容易滑脚。`
      },
      {
        speakerId: 'serina_starash',
        text: '好消息是闪电束在潮湿空气里格外听话；坏消息是我的法术书封面又要起皱了。'
      }
    ]
  },
  {
    id: 'bnt_wth_02_night_lyra_thorin',
    trigger: BANTER_TRIGGERS.WEATHER_CHANGE,
    weather: 'nightfall',
    participants: ['lyra_cindercandle', 'thorin_copperbeard'],
    lines: [
      {
        speakerId: 'lyra_cindercandle',
        text: '暮色压山了。好在你我都有黑暗视觉，倒不必急着打火把暴露行迹。'
      },
      {
        speakerId: 'thorin_copperbeard',
        text: '嘿，顺便替人类剑客留只耳朵听着点暗处动静，夜路正是地精和夜渡船出没的时辰。'
      }
    ]
  },
  {
    id: 'bnt_wth_03_ashfog_serina_lyra',
    trigger: BANTER_TRIGGERS.WEATHER_CHANGE,
    weather: 'ash_fog',
    participants: ['serina_starash', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'serina_starash',
        text: '起灰雾了……仔细闻，雾气里带着北境焦岩飘来的硫磺与冷铁锈味。'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '冬至食相越近，深渊喘息便越急促。拢紧披风，别让冷灰迷了眼。'
      }
    ]
  },
  {
    id: 'bnt_wth_04_night_kallen_lyra',
    trigger: BANTER_TRIGGERS.WEATHER_CHANGE,
    weather: 'nightfall',
    participants: ['kallen_oathbreaker', 'lyra_cindercandle'],
    lines: [
      {
        speakerId: 'kallen_oathbreaker',
        text: '天黑透了。若法术位见底，不妨就近找处背风篝火扎营调息，硬撑只会白白送命。'
      },
      {
        speakerId: 'lyra_cindercandle',
        text: '守夜人的职责本就始于日落之后。需要休整时随时开口，我来守前半夜。'
      }
    ]
  },
  {
    id: 'bnt_wth_05_rain_thorin_solo',
    trigger: BANTER_TRIGGERS.WEATHER_CHANGE,
    weather: 'rain',
    participants: ['thorin_copperbeard'],
    lines: [
      {
        speakerId: 'thorin_copperbeard',
        text: '这鬼冷雨钻进锁甲领口跟冰刀子似的……等打完这仗，老子非喝干橡木桶旅店半窖烈麦酒不可！'
      }
    ]
  },
  ...CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS
]);

/**
 * BanterDirector — Spatial 3D Companion Floating Bark Scheduler
 * Manages cooldowns, party presence checks, contextual matching (anchorId, weather, clue pillar),
 * and staggered 2-line 3D floating bark delivery above companion heads.
 */
export class BanterDirector {
  constructor({
    minGlobalCooldownSec = 14.0,
    triggerCooldownSec = 24.0,
    lineDurationMs = 3800,
    secondLineDelayMs = 2600,
    onEmitBark = null
  } = {}) {
    this.minGlobalCooldownSec = minGlobalCooldownSec;
    this.triggerCooldownSec = triggerCooldownSec;
    this.lineDurationMs = lineDurationMs;
    this.secondLineDelayMs = secondLineDelayMs;
    this.onEmitBark = onEmitBark;

    this.elapsedSec = 0;
    this._lastGlobalBarkSec = -999;
    this._lastTriggerSec = new Map();
    this._playedBanterIds = new Set();
    this._visitedAnchors = new Set();
    this._pendingFollowUpLines = [];
  }

  /**
   * Advance timer & emit delayed response barks (e.g., Companion B replying 2.6s after Companion A).
   */
  tick(dt = 0.016, partyUnits = []) {
    this.elapsedSec += Math.max(0, Number(dt) || 0);
    if (this._pendingFollowUpLines.length === 0) return [];

    const emittedNow = [];
    for (let i = this._pendingFollowUpLines.length - 1; i >= 0; i--) {
      const item = this._pendingFollowUpLines[i];
      if (this.elapsedSec >= item.fireAtSec) {
        this._pendingFollowUpLines.splice(i, 1);
        const unit = this._findCompanionUnit(partyUnits, item.speakerId);
        const payload = {
          banterId: item.banterId,
          trigger: item.trigger,
          speakerId: item.speakerId,
          speakerName: item.speakerName,
          text: item.text,
          durationMs: item.durationMs,
          worldPosition: unit?.position
            ? { x: unit.position.x, y: (unit.position.y || 0) + 2.15, z: unit.position.z }
            : null
        };
        emittedNow.push(payload);
        if (typeof this.onEmitBark === 'function') {
          this.onEmitBark(payload);
        }
      }
    }
    return emittedNow;
  }

  _extractPresentCompanionIds(partyUnits = []) {
    const knownIds = Object.keys(COMPANION_DISPLAY_NAMES);
    const present = new Set();
    for (const u of partyUnits) {
      if (!u) continue;
      if (typeof u === 'string' && knownIds.includes(u)) {
        present.add(u);
        continue;
      }
      if (u.hp !== undefined && u.hp <= 0) continue;
      if (knownIds.includes(u.id)) {
        present.add(u.id);
      } else if (knownIds.includes(u.templateId)) {
        present.add(u.templateId);
      }
    }
    return present;
  }

  _findCompanionUnit(partyUnits = [], companionId) {
    if (!Array.isArray(partyUnits)) return null;
    return (
      partyUnits.find((u) => u && typeof u === 'object' && (u.id === companionId || u.templateId === companionId)) ||
      null
    );
  }

  /**
   * Core trigger evaluation: selects the most context-appropriate unplayed banter
   * whose participants are alive and present in the party, schedules 3D overhead barks,
   * and returns the structured bark sequence.
   */
  triggerBanter(trigger, context = {}) {
    const {
      party = [],
      anchorId = null,
      subContext = null,
      pillar = null,
      exhibitId = null,
      weather = null,
      force = false
    } = context;

    if (!force) {
      if (this.elapsedSec - this._lastGlobalBarkSec < this.minGlobalCooldownSec) {
        return { triggered: false, reason: 'global_cooldown' };
      }
      const lastTrig = this._lastTriggerSec.get(trigger) ?? -999;
      if (this.elapsedSec - lastTrig < this.triggerCooldownSec) {
        return { triggered: false, reason: 'trigger_cooldown' };
      }
    }

    const presentIds = this._extractPresentCompanionIds(party);
    if (presentIds.size === 0) {
      return { triggered: false, reason: 'no_companions_in_party' };
    }

    const resolvedPillar = pillar || (exhibitId && EXHIBITS[exhibitId]?.pillar) || null;

    // Filter banters matching trigger & present companions
    const matching = COMPANION_BANTERS.filter((b) => {
      if (b.trigger !== trigger) return false;
      if (b.anchorId && anchorId && b.anchorId !== anchorId) return false;
      if (b.anchorId && !anchorId) return false;
      return b.participants.every((pid) => presentIds.has(pid));
    });

    if (matching.length === 0) {
      return { triggered: false, reason: 'no_matching_banter' };
    }

    // Score candidates: prefer unplayed, multi-companion pairs, and exact subContext/weather/pillar match
    const scored = matching.map((b) => {
      let score = 0;
      if (!this._playedBanterIds.has(b.id)) score += 100;
      if (b.participants.length >= 2) score += 25;
      if (subContext && b.subContext === subContext) score += 20;
      if (resolvedPillar && b.pillar === resolvedPillar) score += 20;
      if (weather && b.weather === weather) score += 20;
      return { banter: b, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const chosen = scored[0].banter;

    // If all matching banters were already played once, recycle cleanly for long open-world sessions
    if (this._playedBanterIds.has(chosen.id)) {
      for (const m of matching) {
        this._playedBanterIds.delete(m.id);
      }
    }
    this._playedBanterIds.add(chosen.id);
    this._lastGlobalBarkSec = this.elapsedSec;
    this._lastTriggerSec.set(trigger, this.elapsedSec);

    const formattedLines = chosen.lines.map((line, idx) => {
      const unit = this._findCompanionUnit(party, line.speakerId);
      const speakerName = unit?.name || COMPANION_DISPLAY_NAMES[line.speakerId] || line.speakerId;
      const delayMs = idx * this.secondLineDelayMs;
      const worldPosition = unit?.position
        ? { x: unit.position.x, y: (unit.position.y || 0) + 2.15, z: unit.position.z }
        : null;

      return {
        speakerId: line.speakerId,
        speakerName,
        text: line.text,
        delayMs,
        durationMs: this.lineDurationMs,
        positionOffsetY: 2.15,
        worldPosition
      };
    });

    // Emit line 1 immediately & queue line 2 for tick()
    if (formattedLines.length > 0 && typeof this.onEmitBark === 'function') {
      this.onEmitBark({
        banterId: chosen.id,
        trigger,
        ...formattedLines[0]
      });
    }
    for (let i = 1; i < formattedLines.length; i++) {
      this._pendingFollowUpLines.push({
        banterId: chosen.id,
        trigger,
        fireAtSec: this.elapsedSec + formattedLines[i].delayMs / 1000,
        ...formattedLines[i]
      });
    }

    return {
      triggered: true,
      banterId: chosen.id,
      trigger,
      anchorId: chosen.anchorId || anchorId || null,
      lines: formattedLines
    };
  }

  onBridgeOrLadder(party, kind = 'bridge', extra = {}) {
    return this.triggerBanter(BANTER_TRIGGERS.BRIDGE_OR_LADDER, {
      party,
      subContext: kind === 'ladder' ? 'ladder' : 'bridge',
      ...extra
    });
  }

  onEnterAnchor(anchorId, party, extra = {}) {
    const firstVisit = !this._visitedAnchors.has(anchorId);
    this._visitedAnchors.add(anchorId);
    return this.triggerBanter(BANTER_TRIGGERS.ENTER_ANCHOR, {
      party,
      anchorId,
      force: firstVisit || Boolean(extra.force),
      ...extra
    });
  }

  onCliffShove(party, extra = {}) {
    return this.triggerBanter(BANTER_TRIGGERS.CLIFF_SHOVE, {
      party,
      force: true,
      ...extra
    });
  }

  onCriticalHit(party, extra = {}) {
    return this.triggerBanter(BANTER_TRIGGERS.CRIT_HIT, {
      party,
      ...extra
    });
  }

  onClueFound(exhibitId, party, extra = {}) {
    return this.triggerBanter(BANTER_TRIGGERS.CLUE_FOUND, {
      party,
      exhibitId,
      force: true,
      ...extra
    });
  }

  onWeatherChange(weather, party, extra = {}) {
    return this.triggerBanter(BANTER_TRIGGERS.WEATHER_CHANGE, {
      party,
      weather,
      ...extra
    });
  }

  onDungeonHouseHearth(party, extra = {}) {
    return this.triggerBanter(BANTER_TRIGGERS.DUNGEON_HOUSE_HEARTH, {
      party,
      force: Boolean(extra.force ?? true),
      ...extra
    });
  }

  onCampfireNightTalk(party, extra = {}) {
    return this.triggerBanter(BANTER_TRIGGERS.CAMPFIRE_NIGHT_TALK, {
      party,
      force: Boolean(extra.force ?? true),
      ...extra
    });
  }
}

/* ============================================================================
 * 3. FOUR-BRANCH REACTIVE STEAM CAMPAIGN FINALE & EPILOGUE TAPESTRY
 *    (EPILOGUE_CREST_SVGS, CROWN_FINALE_CHOICES, EndingChronicleBuilder & buildCampaignEpilogue)
 * ========================================================================== */

/**
 * Bespoke Wrought-Bronze & Obsidian Heraldic Vector SVG Crests for the 5 Chronicle Chapters
 * Zero emojis — crisp line-art crests matching DiegeticHudController aesthetic.
 */
export const EPILOGUE_CREST_SVGS = Object.freeze({
  crest_reforge_seal: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#d4af63" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40" stroke-dasharray="5 3"/><polygon points="48,14 76,30 76,66 48,82 20,66 20,30"/><path d="M48 22v52M26 36l44 24M70 36L26 60"/><circle cx="48" cy="48" r="11" fill="#181512"/></svg>`,

  crest_shatter_crown: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#e07a48" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M20 62l8-22 13 11 5-21" /><path d="M52 31l7 19 11-11 6 23" /><path d="M20 68h22M54 68h22"/><path d="M48 16l-4 14 7 8-6 18 5 24"/><path d="M32 22l8 10M66 20l-7 11"/></svg>`,

  crest_claim_throne: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#c94b3b" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><polygon points="18,64 26,34 39,48 48,22 57,48 70,34 78,64"/><rect x="20" y="64" width="56" height="8"/><circle cx="48" cy="49" r="4"/><path d="M48 10v7M30 16l3 6M66 16l-3 6"/></svg>`,

  crest_sunken_abbey: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#9ab8c9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M40 20h16"/><path d="M48 20v6"/><path d="M32 58c0-13 6-26 16-26s16 13 16 26l6 8H26l6-8z"/><path d="M22 74c8-4 16 4 26 0s18-4 26 0"/></svg>`,

  crest_frontier_gorge: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#c8a86b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="10" width="76" height="76" rx="8"/><circle cx="36" cy="48" r="16"/><circle cx="36" cy="48" r="4"/><path d="M36 32v32M20 48h32M25 37l22 22M47 37L25 59"/><path d="M56 64c6-16 18-16 24 0"/><path d="M16 74h64"/></svg>`,

  crest_faction_scales: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#bfa36f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="39"/><path d="M48 20v56M32 76h32"/><path d="M24 34h48"/><path d="M24 34l-8 18h16l-8-18z"/><path d="M72 34l-8 18h16l-8-18z"/><polygon points="48,14 53,20 48,26 43,20"/></svg>`,

  crest_companions_vigil: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#d8b979" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="39"/><path d="M26 70L70 26M30 26l40 44"/><path d="M48 20c4 7 9 12 9 19a9 9 0 1 1-18 0c0-7 5-12 9-19z"/><path d="M36 74h24"/></svg>`,

  crest_roll_of_honor: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#e2c275" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="48,10 81,29 81,67 48,86 15,67 15,29"/><polygon points="48,22 69,59 27,59"/><path d="M48 10v12M81 29L69 59M15 29l12 30M48 86V59"/><circle cx="48" cy="47" r="5"/></svg>`,

  crest_neutral_grand_concord: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#d9b468" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="41"/><circle cx="48" cy="48" r="24" stroke-dasharray="4 3"/><polygon points="48,16 58,38 82,38 62,52 70,76 48,62 26,76 34,52 14,38 38,38"/><circle cx="48" cy="48" r="6"/></svg>`,

  crest_dark_domain_purification: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#8fc7b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M48 12v72M18 48h60"/><polygon points="48,20 66,48 48,76 30,48"/><circle cx="48" cy="48" r="10"/><path d="M26 26l44 44M70 26L26 70"/></svg>`,

  crest_floating_sky_citadel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#9ec4e6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><polygon points="24,44 72,44 60,64 36,64"/><path d="M34 44V28l14-10 14 10v16"/><path d="M48 64v16M38 72l10 8 10-8"/><circle cx="48" cy="34" r="4"/></svg>`,

  crest_golden_country_cauldron: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#e5b85c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="41"/><path d="M18 72V44c0-16.5 13.5-30 30-30s30 13.5 30 30v28"/><path d="M48 20v24M48 30l-11-7M48 34l12-8"/><circle cx="35" cy="24" r="3.2" fill="#2c2112"/><circle cx="62" cy="27" r="3.2" fill="#2c2112"/><circle cx="48" cy="18" r="3.5" fill="#2c2112"/><path d="M29 52h38l-4 17c-1 4-4.5 7-8.5 7h-13c-4 0-7.5-3-8.5-7l-4-17z" fill="#1b140d"/><path d="M25 52h46M33 76l-4 6M63 76l4 6"/><path d="M40 46c0-3 3-4 3-7M48 46c0-3 3-4 3-7M56 46c0-3 3-4 3-7"/><path d="M20 68c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6H20zM63 68c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6H63z"/></svg>`,

  crest_isekai_stargazer_hexagram: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#d9c27e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="41"/><circle cx="48" cy="48" r="34" stroke-dasharray="3 3"/><polygon points="48,14 77,65 19,65"/><polygon points="48,82 77,31 19,31"/><circle cx="48" cy="48" r="15" fill="#151318"/><path d="M48 37v11l7 4"/><circle cx="48" cy="48" r="2.5"/><path d="M44 10h8v4h-8z"/><polygon points="48,66 56,71 54,81 48,85 42,81 40,71" fill="#1d1710"/></svg>`,

  crest_riverside_tavern_proprietor: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#e2a856" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M20 40l28-18 28 18"/><path d="M26 40v32h44V40"/><rect x="41" y="52" width="14" height="20"/><path d="M70 36h10l-3 14h-7"/><circle cx="33" cy="52" r="4"/><path d="M18 76h60"/></svg>`,

  crest_eight_seas_schooner_voyager: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#7ec8e3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M20 60h56l-9 11H29l-9-11z"/><path d="M38 60V22M56 60V28"/><path d="M38 24l-14 28h14M56 30l16 22H56"/><path d="M18 76c7-4 13 4 20 0s13-4 20 0 13 4 20 0"/></svg>`,

  crest_underdark_myconid_kinship: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#7dd3b0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M26 46c0-13 10-22 22-22s22 9 22 22H26z"/><path d="M43 46v22M53 46v22"/><circle cx="30" cy="30" r="2"/><circle cx="66" cy="28" r="2"/><circle cx="24" cy="56" r="2"/><path d="M20 72c9-3 18 3 28 0s19-3 28 0"/></svg>`,

  crest_homestead_hound_hearth: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#df9a57" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M22 44l26-20 26 20"/><path d="M28 42v30h40V42"/><path d="M48 48c4 5 7 9 7 14a7 7 0 1 1-14 0c0-5 3-9 7-14z"/><path d="M60 24v10"/></svg>`,

  crest_couture_dyemaster_loom: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#e58ca8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><circle cx="36" cy="44" r="14"/><circle cx="36" cy="44" r="3"/><path d="M36 30v28M22 44h28M26 34l20 20M46 34L26 54"/><path d="M56 26l16 10-8 34H54l2-44z"/><path d="M22 72h52"/></svg>`,

  crest_four_seas_gourmet_vintage: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#eab364" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><ellipse cx="36" cy="52" rx="12" ry="16"/><path d="M24 46h24M24 58h24"/><path d="M62 34h12l-2 14a5 5 0 0 1-8 0l-2-14z"/><path d="M68 48v16M62 64h12"/><path d="M22 74h52"/></svg>`,

  crest_pelagic_caravel_spruce: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#6ec5e9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M18 58h60l-10 12H28L18 58z"/><path d="M38 58V20M58 58V26"/><path d="M38 22c10 5 12 16 0 24M58 28c9 4 10 13 0 20"/><path d="M18 75c8-4 14 4 22 0s14-4 22 0 12 4 16 0"/></svg>`,

  crest_celestial_wandering_bard: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#c8a6f0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M32 26v32c0 9 7 16 16 16s16-7 16-16V26"/><path d="M28 26h40M42 26v46M48 26v48M54 26v46"/><circle cx="68" cy="22" r="3"/><circle cx="28" cy="22" r="3"/></svg>`,

  crest_hundred_forged_underdark_envoy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#74d4b3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><path d="M24 54h24l6-8H20l4 8zM30 54v14h14V54"/><path d="M48 22v26M42 28h12"/><path d="M56 48c0-8 6-14 14-14s10 6 10 14H56z"/><path d="M66 48v20M72 48v20"/></svg>`,

  crest_four_peers_coop_fellowship: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none" stroke="#f2c166" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="40"/><polygon points="48,18 56,40 78,48 56,56 48,78 40,56 18,48 40,40"/><circle cx="48" cy="48" r="7"/></svg>`
});

/**
 * Interactive Endgame Decision Options at the Cinder-Crown Abyssal Altar
 */
export const CROWN_FINALE_CHOICES = Object.freeze([
  {
    id: CROWN_FATE_BRANCHES.REFORGE_SEAL,
    title: '重铸镇渊封印',
    subtitle: '拔除逆铭破界楔子，以冷铁正铭重新锁死七条镇渊巨链',
    icon: ICON_KEYS.SHIELD,
    moralAxis: '守夜存续与隐秘秩序',
    decisionPrompt:
      '将缴获的生冷铁与正向符文重锻入七道巨链锚座，令裂冠连同深渊裂隙再度沉入地底六百年的死寂。世人不会知晓今夜险些降临的浩劫，但河谷得以安宁。'
  },
  {
    id: CROWN_FATE_BRANCHES.SHATTER_CROWN,
    title: '彻底摧毁裂冠',
    subtitle: '引爆猛火硝石与逆铭共振，将古王朝裂冠连同魂炉彻底轰碎',
    icon: ICON_KEYS.FIREBALL,
    moralAxis: '破除宿命，凡俗自立',
    decisionPrompt:
      '拒绝再留任何可供野心家觊觎的圣物或封印遗产——以过载奥术与火药彻底炸毁倒悬祭坛与裂冠本体，哪怕崩塌冲击将永久改写北峡地貌。'
  },
  {
    id: CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE,
    title: '执掌灰烬王权',
    subtitle: `拾起尚带余烬的裂冠加诸己身，以烬渊旧约与冷铁号令${LEX_FOUR_REALMS}边疆`,
    icon: ICON_KEYS.SKULL,
    moralAxis: '铁腕集权与危险威权',
    decisionPrompt:
      '腐朽的王都枢密院与软弱的修道院皆不配执掌此等伟力。由你亲自戴上裂冠收束深渊铁链，让整片边疆在敬畏与铁律下臣服于新的灰烬领主。'
  },
  {
    id: CROWN_FATE_BRANCHES.ENTRUST_SUNKEN_ABBEY,
    title: '交付沉钟修道院看守',
    subtitle: '清洗堕落秘仪层，将残冠移交苦艾修女玛格达与重整后的无声守夜团',
    icon: ICON_KEYS.SCROLL,
    moralAxis: '盟约共治与信仰重塑',
    decisionPrompt:
      '解除裂冠的狂暴仪式回路后将其封入三层铅衬圣匣，交由沉钟修道院守夜派、灰铁商会与巡林卫三方共执钥匙看护，恢复初代守夜人彼此制衡的古誓。'
  },
  {
    id: CROWN_FATE_BRANCHES.FORGE_GRAND_CONCORD,
    title: '缔结万邦金印共治盟约',
    subtitle: '以四国与六大中立盟邦十方金印改铸裂冠为大陆公议盟器，共镇五大暗域',
    icon: ICON_KEYS.CHALICE,
    moralAxis: '十邦合纵与文明新纪元',
    decisionPrompt:
      '召集四大王国与六大中立盟邦代表共聚裂冠高台，卸除旧王朝皇权私印，将裂冠熔铸入万邦合纵星盘，以通商、联防与灵脉三大盟契开创共治新纪元。'
  }
]);

const CROWN_BRANCH_NARRATIVES = Object.freeze({
  [CROWN_FATE_BRANCHES.REFORGE_SEAL]: {
    chapterTitle: '第一章：七链重锁，深渊归寂',
    epigraph: '“最坚固的封印从不镌刻立功者之名，它只留下一道无人记起的安静山脊。”',
    crestSvg: EPILOGUE_CREST_SVGS.crest_reforge_seal,
    opening:
      '冬至食相抵达天顶的那一刻，裂冠深渊圣堂没有响起毁灭河谷的第七声裂钟。你踏过冰冷的银汞残泊，将逆铭邪钉一枚枚拔出古老锚槽，以正铭冷铁重新锁死了悬吊祭坛的七条巨链。',
    conspiracyResolutions: {
      conspiracy_quicksilver_vessel:
        '枢密大司祭马洛斯·银喉倒在了他精心筹备的灌魂石槽旁。随着镇渊铁链收紧，星界篡位灵体被彻底隔绝于凡世之外；王都那具早已枯竭的摄政王空壳再未等来替身，枢密院秘医司的罪行随着铅封铁证传遍诸城而轰然崩塌。',
      conspiracy_inverted_seal:
        '堕落钟主安瑟伦妄图借深渊灰疫清洗北境的狂想，最终化作了圣堂地底最后一声沉闷锁链回响。十三处破界楔孔被滚烫的退魔铅银浇死，沉睡六百年的烬冠泰坦余烬再度被压回千丈玄武岩下。',
      conspiracy_abyssal_mint:
        '铁面督军瓦伦丁·灰印连同他私设的深渊血银铸炉一并被封死在地宫底层。随着进山暗渠被巨链机关截断，那些夹杂苦役怨念的无铭脏银再也无法流出北峡半锭，伪造边衅强征血税的骗局烟消云散。'
    },
    closing:
      '当第一缕冬日晨光刺破焦岩黑雾时，整座裂冠圣堂的外环拱门已在阵法闭合中沉入山体。过往商旅只道北山发生了一场寻常雪崩，唯有你掌心残留的冷铁烫痕知晓那扇门后锁住了怎样的黑夜。'
  },

  [CROWN_FATE_BRANCHES.SHATTER_CROWN]: {
    chapterTitle: '第一章：裂冠焚毁，宿命绝响',
    epigraph: '“只要王冠尚存一日，便总有人甘愿用活人骨血去擦亮它的尖刺。”',
    crestSvg: EPILOGUE_CREST_SVGS.crest_shatter_crown,
    opening:
      '面对倒悬祭坛上幽光流转的古老裂冠，你没有选择修修补补的旧路。猛火岩油与过载魔能顺着逆铭回路轰然引爆，传承六百年的黑曜王冠在白热火柱中寸寸崩解，化作漫天不再具备任何契约魔力的普通灰砾。',
    conspiracyResolutions: {
      conspiracy_quicksilver_vessel:
        '大司祭马洛斯苦心维系的星界移魂通道随裂冠粉碎而彻底坍缩。失却锚点的篡位灵体在虚空乱流中湮灭，王都空壳摄政的丑闻公之于众，旧贵族借秘术延寿掌权的迷梦被这一声巨响炸得粉碎。',
      conspiracy_inverted_seal:
        '堕落钟主安瑟伦的禁钟在剧烈冲击波中裂成百块废铜。失却裂冠作为共鸣核心，地底残存的灰疫余烬在席卷圣堂的净除烈焰中焚烧殆尽，北方诸领自此彻底摆脱了悬在头顶六百年的破封阴影。',
      conspiracy_abyssal_mint:
        '铁面督军瓦伦丁的深渊魂炉在殉爆中化为乌有，堆积如山的私铸模具与诅咒银液尽数熔入焦岩地缝。没有了裂冠残魂催动炉火，任何野心家都再难复刻这座吞噬人命的黑水铸币厂。'
    },
    closing:
      '轰鸣声传出了整整四十里，北境焦岩高地自此多了一座深邃的火山口状塌陷坑。古老神权与王朝秘契的时代在硝烟中落幕，留在长湾海岸与四国边疆面前的，是一个不再受古物摆布、吉凶皆由凡人自负的新春。'
  },

  [CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE]: {
    chapterTitle: '第一章：灰烬加冕，铁律临疆',
    epigraph: '“深渊从不畏惧仁慈的祈祷，它只向握紧锁链的那只铁手低头。”',
    crestSvg: EPILOGUE_CREST_SVGS.crest_claim_throne,
    opening:
      '血战落幕的祭坛鸦雀无声。当同伴们屏息注视着那顶悬浮在冷铁链间的破碎黑曜王冠时，你一步步踏上高台，伸手握住锋利冠冕将其戴上额际——刺骨寒焰与滚烫余烬顺血脉奔涌，七条镇渊巨链同时向它们的新主人俯首嗡鸣。',
    conspiracyResolutions: {
      conspiracy_quicksilver_vessel:
        '大司祭马洛斯妄图替王都权贵窃取的移魂权柄，如今尽数折服于你的意志之下。你向王都枢密院送去了马洛斯的银喉徽记与一纸不容置喙的通牒：北境河谷自即日起脱离腐朽摄政庭自治，敢派一名银羽暗卫越界者，杀无赦。',
      conspiracy_inverted_seal:
        '堕落钟主安瑟伦没能敲响毁灭之钟，因为钟锤与锁链已易主于你。你以自身意志强行压服地底躁动的泰坦余烬，将其化作拱卫黑曜圣堂的威慑雷池——无人再敢轻言神罚，因为执掌雷池者正端坐北山之巅。',
      conspiracy_abyssal_mint:
        '铁面督军瓦伦丁伏诛之后，你接管并净化了圣堂外环的冷铁锻炉，改铸印有灰烬冠纹的足色边疆新币。曾被王室当成提款钱袋的河谷诸镇第一次发现，一位就在头顶三十里外注视着账本的新领主，远比千里外的国王更懂秩序的分量。'
    },
    closing:
      '裂冠深渊圣堂未曾关闭，猩红火盆改燃起凛冽银焰。商路畅通无阻，劫匪与贪官夜不敢寐；人们在酒馆低声传颂你揭破阴谋的功绩，却也在望见北山黑曜尖塔时，不由自主地压低了嗓音。'
  },

  [CROWN_FATE_BRANCHES.ENTRUST_SUNKEN_ABBEY]: {
    chapterTitle: '第一章：无舌新誓，三钥共守',
    epigraph: '“不把权柄锁在一人怀中，亦不将警钟弃于荒草——这便是守夜二字的本义。”',
    crestSvg: EPILOGUE_CREST_SVGS.crest_sunken_abbey,
    opening:
      '你以冷铁音叉卸去了裂冠上最凶险的活化秘仪，将其封入三层铅皮与圣火符文浇铸的沉重圣匣，却未将其据为己有。在北风呼啸的圣堂阶前，残冠圣匣被正式移交予肃清叛徒后的沉钟修道院守夜派。',
    conspiracyResolutions: {
      conspiracy_quicksilver_vessel:
        '随着马洛斯伏法与替身阴谋曝光，苦艾修女玛格达率领年轻守夜僧侣接管了深渊地宫，将受害朝圣客与石匠一一厚葬立碑，并以公开尸检铁证迫使王都枢密院解散了臭名昭著的银羽暗卫。',
      conspiracy_inverted_seal:
        '堕落院长安瑟伦的逆铭邪钉被熔铸成一口崭新的无舌铜钟，悬于修道院修缮一新的钟楼之上。每日暮色四合时，守夜僧侣不再敲钟，只以静默巡行提醒全谷：封印安稳，但警醒永不终结。',
      conspiracy_abyssal_mint:
        '督军瓦伦丁的私炉被彻底拆除，追回的生冷铁矿与脏银在三方监督下公开清点，用于抚恤受害矿工遗孤与加固河谷桥梁。铅封圣匣设下三把不同制式的冷铁锁，钥匙分执于修道院、商会与巡林卫之手。'
    },
    closing:
      '沉钟修道院半淹的石廊重新亮起了温暖风灯。没有新的暴君诞生，也没有被掩埋的历史——那口无舌铜钟静静立在碧绿河湾之上，守望着一片用真话与鲜血换回安宁的边疆。'
  },

  [CROWN_FATE_BRANCHES.FORGE_GRAND_CONCORD]: {
    chapterTitle: '第一章：十印归盟，万邦共治',
    epigraph: '“当驼铃、锻锤、星盘与古橡同立一纸盟书，旧朝的裂冠便再也休想凌驾于苍生之上。”',
    crestSvg: EPILOGUE_CREST_SVGS.crest_neutral_grand_concord,
    opening:
      '你既未将裂冠私戴于顶，亦未令其随爆炸埋没无闻，而是请来四大王国与六大中立盟邦的十位全权使节共登圣堂高台。在云顶浑天星辉与铜砧地脉头火的淬炼下，裂冠的尖刺被熔铸为十枚咬合互锁的合纵金印。',
    conspiracyResolutions: {
      conspiracy_quicksilver_vessel:
        '马洛斯的移魂阴谋在十邦公审庭上昭告天下。旧摄政庭被迫向四国六盟移交边疆自治宪章，水银苦役矿场被改建为由秘银发条勘探团与迷雾药师共同监管的公议疗愈工坊。',
      conspiracy_inverted_seal:
        '安瑟伦妄图敲响的末日裂钟被改铸为十邦会盟铜钟。古橡翡翠母树与云顶浮空星环双脉相连，将北山深渊裂隙彻底化作滋养大陆魔网与农田的温驯地热泉源。',
      conspiracy_abyssal_mint:
        '瓦伦丁的黑水私炉被灰帆自由港与铜砧验金司联合接管，铸出背面镌刻双峰重驼与橄榄枝的万邦通宝，彻底终结了伪造边衅盘剥边民的血税旧制。'
    },
    closing:
      '自东海灰港至西山铜砧，自极北霜脊至苍风草原，十面盟旗在每一座驿站并肩飘扬。裂冠深渊之门化作了万邦议事的和平界碑，一部属于凡人盟约的恢弘新史自此翻开首卷。'
  }
});

/**
 * V19 R3-08: Four Condensed Poetic Living-World & Endgame Diorama Plates
 * Reflecting leased shops & invited neighbor helpers, 8-island pelagic sailing,
 * dark-river & myconid unspoken kinship, and year-end bluestone courtyard hearth with pets.
 * Strictly zero numerical mechanics words, zero emojis, zero spaced middle-dots.
 */
export const V19_LIVING_WORLD_FOOTPRINT_ECHOES = Object.freeze({
  ten_mile_street_proprietor: Object.freeze({
    id: 'ten_mile_street_proprietor',
    titleZh: '十里长街第一掌柜',
    subtitleZh: '河畔红幌与街坊伙计守住的乱世暖灯',
    crestKey: 'crest_riverside_tavern_proprietor',
    fulfilledLinesZh: Object.freeze([
      '河畔青石街口，你亲手挂起的红绸幌子在晚风里轻晃。',
      '受邀看店的街坊伙计拨响黄铜算盘，给避雪行客满上热麦酒。',
      '乱世刀兵渐远，这间小铺成了整条长街最暖的一盏灯火。'
    ]),
    quietFallbackLinesZh: Object.freeze([
      '河畔老街的商铺陆续卸下战时门板，重新挂起迎客风灯。',
      '擦肩而过的街坊掌柜笑着向你点头，留下一碗热茶的情分。'
    ]),
    microVoxelCompositionZh:
      '0.05m 阶梯青灰石板屋檐悬垂朱砂红绸幌子，樟木柜台陈列十三档黄铜算盘与温酒锡壶，木格花窗透出暖橘自发光体素洒满河埠石阶。',
    microVoxelDioramaSpec: Object.freeze({
      voxelResolutionM: 0.05,
      keyProps: Object.freeze(['shopfront_crimson_pennant', 'camphor_counter', 'brass_abacus', 'warm_window_lanterns']),
      primaryLightingHex: 0xffb35c,
      moodTag: 'warm_street_lanterns'
    })
  }),

  eight_seas_schooner_voyager: Object.freeze({
    id: 'eight_seas_schooner_voyager',
    titleZh: '八海扬帆远航者',
    subtitleZh: '双桅帆影踏遍远洋八岛与巨鲸航道',
    crestKey: 'crest_eight_seas_schooner_voyager',
    fulfilledLinesZh: Object.freeze([
      '双桅帆影犁开碧海白沫，黄铜六分仪定格过八座孤岛的星辰。',
      '你在礁角古灯塔下烤过海鱼，也曾与南迁巨鲸并肩破浪。',
      '归港缆绳系上石桩时，帆布上仍带着远洋自由的咸风。'
    ]),
    quietFallbackLinesZh: Object.freeze([
      '灰港防波堤外白鸥盘旋，双桅木船静静泊在涨潮的深水栈桥畔。',
      '远海灯塔在夜雾里明灭，等待你解缆扬帆的那一个清晨。'
    ]),
    microVoxelCompositionZh:
      '木骨双桅纵帆船鼓满米白横帆劈波前行，船尾拖出双股白沫尾迹，远处海蚀拱门灯塔与深蓝海面跃起的座头鲸背脊遥相呼应。',
    microVoxelDioramaSpec: Object.freeze({
      voxelResolutionM: 0.06,
      keyProps: Object.freeze(['two_masted_voxel_schooner', 'lighthouse_sea_arch', 'migrating_whale_pod', 'dual_stern_wake']),
      primaryLightingHex: 0x7ec8e3,
      moodTag: 'pelagic_horizon_breeze'
    })
  }),

  dark_river_and_myconid_kinship: Object.freeze({
    id: 'dark_river_and_myconid_kinship',
    titleZh: '暗河与蕈林的无言挚友',
    subtitleZh: '幽蓝筏灯与荧光孢子记住的温和脚步',
    crestKey: 'crest_underdark_myconid_kinship',
    fulfilledLinesZh: Object.freeze([
      '收起铁刃与明火的脚步，被千丈岩层下的温润菌丝轻轻记住。',
      '夜枭竹筏划过幽蓝暗河，荧光蕈伞为你亮起无声的引路微光。',
      '地底深处从不缺回音，那是无言挚友替你守望的宁静潮汐。'
    ]),
    quietFallbackLinesZh: Object.freeze([
      '地下暗河依旧绕着玄武石柱静静流淌，荧光菌环在幽暗中轻轻吐纳。',
      '偶有撑竹筏的夜行客掠过水面，留下一圈清浅涟漪。'
    ]),
    microVoxelCompositionZh:
      '玄武岩地下暗河水面上漂浮乌篷竹筏与青蓝防风提灯，岸畔阶梯巨型荧光蕈伞舒展菌褶，空中浮游翠绿与浅蓝双色自发光孢子体素。',
    microVoxelDioramaSpec: Object.freeze({
      voxelResolutionM: 0.04,
      keyProps: Object.freeze(['dark_river_bamboo_raft', 'cyan_storm_lantern', 'giant_biolum_myconid_caps', 'drifting_spore_motes']),
      primaryLightingHex: 0x5eead4,
      moodTag: 'bioluminescent_hush'
    })
  }),

  courtyard_hound_year_end_hearth: Object.freeze({
    id: 'courtyard_hound_year_end_hearth',
    titleZh: '青石小院的岁末炉火',
    subtitleZh: '推开木扉便是摇尾老犬、打盹三花猫与煨汤铁锅',
    crestKey: 'crest_homestead_hound_hearth',
    fulfilledLinesZh: Object.freeze([
      '推开覆雪的青石小院木扉，老猎犬摇着尾巴扑上石阶相迎。',
      '三花猫蜷在防潮樟木匣畔打盹，灶上铁锅正煨着岁末浓汤。',
      '走遍山海迷宫之后，最动人的史诗原是屋檐下这一炉人间烟火。'
    ]),
    quietFallbackLinesZh: Object.freeze([
      '岁末初雪落在河湾青石巷尾，家家烟囱升起安静的松柴炊烟。',
      '街角晒太阳的黄狗摇了摇耳朵，目送旅人踏上归途。'
    ]),
    microVoxelCompositionZh:
      '覆雪青石围墙小院木扉半掩，黄毛猎犬立于石阶摇尾，屋内壁炉跃动橘红炭火，三花猫蜷卧樟木箱旁，瓦顶烟囱升起袅袅白烟。',
    microVoxelDioramaSpec: Object.freeze({
      voxelResolutionM: 0.045,
      keyProps: Object.freeze(['snow_bluestone_courtyard', 'faithful_voxel_hound', 'calico_cat_on_camphor_chest', 'year_end_iron_pot_hearth']),
      primaryLightingHex: 0xf59e42,
      moodTag: 'year_end_hearthfire'
    })
  })
});

/**
 * Evaluates which V19 human-scale & seafaring footprint echoes were actively forged by the player.
 */
/**
 * V19 R9-10: Six Multi-Dimensional Mortal-Trade & Co-op Fellowship Culmination Archetypes
 * Weaving non-combat mortal crafts, seafaring, shopkeeping, bardic performance, underdark diplomacy,
 * and 4-peer co-op fellowship into dynamic world evolution & endgame chronicle cards.
 * Every uiCardSummaryZh is strictly <= 36 Chinese characters, with 0 numeric affinity leaks.
 */
export const V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES = Object.freeze({
  couture_dyemaster_grandmaster: Object.freeze({
    id: 'couture_dyemaster_grandmaster',
    titleZh: '锦绣丹青宗师',
    subtitleZh: '手纺诸邦锦衣与三十六色天然草木染引领王都新风',
    crestKey: 'crest_couture_dyemaster_loom',
    fulfilledCardSummaryZh: '手纺锦衣融汇诸邦剪裁，三十六色草木丹青引领王都风尚。',
    quietCardSummaryZh: '王都绣坊重挂新绸，春风吹暖往来行客素朴征袍。',
    fulfilledChronicleZh:
      '你未曾让旅途止步于浴血铁甲，而是收集诸邦多元形制的锦绣华服，在木纺车前亲手纺纱裁衣，以茜草绯、石榴红、蓼蓝与银叶青等三十六色天然植物染缸调出温润如玉的色谱。战后首个春典，王都长街自贵族骑士至游方乐师皆以你创制的剪裁为尚，世人尊你为定鼎衣冠礼乐的锦绣丹青宗师。',
    quietChronicleZh:
      '战后诸城织染坊重新支起木纺车与草木染缸，往来商旅脱下沉重战袍换上轻便春衫，长街重现斑斓衣影。',
    microVoxelCompositionZh:
      '樟木立式纺车与三十六口青陶草木染缸错落排开，晾衣竹竿悬垂绯红、靛青与金穗滚边华美礼服，暖阳穿过天窗洒在织梭丝线上。'
  }),

  four_seas_gourmet_vintner_proprietor: Object.freeze({
    id: 'four_seas_gourmet_vintner_proprietor',
    titleZh: '四海食神与佳酿名庄主',
    subtitleZh: '防雨暖楼呈百味珍馐与橡木陈酿，宾客盈门爱宠卧炉',
    crestKey: 'crest_four_seas_gourmet_vintage',
    fulfilledCardSummaryZh: '修葺防雨酒楼呈百味珍馐与橡木陈酿，宾客盈门爱宠卧炉。',
    quietCardSummaryZh: '长街酒肆重温旧酿，暖炉麦香慰藉风尘归人。',
    fulfilledChronicleZh:
      '你在尘世烟火中租下并亲手修缮了严密防雨的青瓦酒楼。后厨铁板滋滋作响，三百九十九道山海佳肴盛于白瓷铜盘轮番上桌，地窖橡木桶陈年果酿开坛飘香十里；大堂内南来北往的熟客高朋满座，你悉心照料的爱宠安然蜷卧在噼啪作响的壁炉石阶旁，守住了乱世之后最滚烫的一方人间风味。',
    quietChronicleZh:
      '沿街酒馆与食肆修补好漏雨旧檐，橡木酒桶重新滚入地窖，推门而入的行客总能喝上一碗驱寒热汤。',
    microVoxelCompositionZh:
      '严丝合缝的青瓦防雨坡顶下，二十四式青瓷餐盘盛满炙鹿与海鲜浓汤，地下酒窖整齐码放橡木陈酿桶，橘红壁炉前卧着摇尾猎犬与打盹三花猫。'
  }),

  pelagic_caravel_captain: Object.freeze({
    id: 'pelagic_caravel_captain',
    titleZh: '破浪远洋船长',
    subtitleZh: '掌舵卡拉维尔踏遍外海八岛，寻回海风云杉与沉船古珍',
    crestKey: 'crest_pelagic_caravel_spruce',
    fulfilledCardSummaryZh: '掌舵卡拉维尔踏遍外海八岛，载归海风云杉与沉船遗珍。',
    quietCardSummaryZh: '白鸥掠过深水栈桥，远海航标静候解缆晨风。',
    fulfilledChronicleZh:
      '陆地群山从未困住你的视线——你亲掌双桅武装卡拉维尔帆船劈开外海巨浪，循六分仪与迁徙鲸群踏遍全部八座孤悬海岛。你自悬崖风暴林伐回千年不腐的海风云杉良材，又自珊瑚环礁古沉船中打捞出尘封百年的航海星图与金纹香料匣，灰港与诸岛水手皆传唱你破浪拓海的船长威名。',
    quietChronicleZh:
      '外海风浪随裂冠平息而渐归温顺，灰港船坞新刨的松木龙骨散发清香，远洋航道重新迎回点点白帆。',
    microVoxelCompositionZh:
      '双桅卡拉维尔远洋帆船扬起饱满横帆驶入石砌港湾，甲板满载纹理致密的海风云杉原木与铜箍沉船古匣，船首随行灵宠迎着海鸥昂首远眺。'
  }),

  celestial_wandering_bard_virtuoso: Object.freeze({
    id: 'celestial_wandering_bard_virtuoso',
    titleZh: '天籁巡游诗人',
    subtitleZh: '十二种传世乐器奏响三十六曲风谣海歌，同伴合奏响彻九十六城',
    crestKey: 'crest_celestial_wandering_bard',
    fulfilledCardSummaryZh: '十二乐器奏响三十六曲民谣海歌，同伴合奏传唱九十六城。',
    quietCardSummaryZh: '驿亭偶闻晚风琴笛，渔港海歌在暮色里轻回。',
    fulfilledChronicleZh:
      '从云杉鲁特琴、翠枝竖琴、清风竹笛到水手手风琴与草原马头琴，你通晓十二种传世乐器，将散落山海的三十六首民谣与船歌谱入琴弦。每逢夜幕降临，周遭喧嚣总为你的琴音悄然敛息；你与同行伙伴走遍九十六座城郭村寨合奏留声，让那些温柔旋律比王侯石碑流传得更远更久。',
    quietChronicleZh:
      '四方驿站与海港酒馆恢复了晚间弹唱，游吟乐师拨动鲁特琴弦，将边疆重归太平的消息唱给过路旅人。',
    microVoxelCompositionZh:
      '广场石喷泉畔围满静听街坊，云杉鲁特琴、银键长笛、马头琴与手风琴在篝火暖光下交相辉映，空气中跃动金色音符微光。'
  }),

  hundred_forged_smith_underdark_envoy: Object.freeze({
    id: 'hundred_forged_smith_underdark_envoy',
    titleZh: '百炼宗匠与地底使节',
    subtitleZh: '高炉冶矿百炼传世名刃，更与地下蕈林暗河结下无言深谊',
    crestKey: 'crest_hundred_forged_underdark_envoy',
    fulfilledCardSummaryZh: '高炉百炼锻就传世名刃，更以温润诚意缔结蕈林暗河深谊。',
    quietCardSummaryZh: '深井炉火昼夜温驯，地下暗河与蕈林静守幽宁。',
    fulfilledChronicleZh:
      '你在赤红高炉前鼓风熔炼二十四脉奇矿，于铁砧上千锤百炼锻出寒芒内敛的传世神兵；可那双握锤之手踏入稀疏幽深的地下旷野时，却从未向无辜生灵妄挥一刃。你提微光风灯与荧光蕈林结下共生默契，在幽蓝暗河集市同夜行筏客公平易物，成了百年来首位受地上匠宗与地底四族共同敬重的和平使节。',
    quietChronicleZh:
      '矿镇高炉重新升起平稳白烟，千丈岩层下的荧光蕈林与暗河渡口亦未受地上刀兵惊扰，各自安守静谧岁月。',
    microVoxelCompositionZh:
      '左侧双风箱锻铁高炉倾注赤金铁水锻出纹钢名刃，右侧玄武岩暗河竹筏与巨型青蓝荧光蕈伞静谧相依，秘银净水滤栅连接地上地底双界微光。'
  }),

  four_peers_coop_fellowship_chronicler: Object.freeze({
    id: 'four_peers_coop_fellowship_chronicler',
    titleZh: '四端同袍山海共游者',
    subtitleZh: '四方挚友同舟升帆、共席分餐、合奏装修的联机同行长卷',
    crestKey: 'crest_four_peers_coop_fellowship',
    fulfilledCardSummaryZh: '四方挚友同舟掌帆共席分餐，琴剑相和踏遍山海迷宫。',
    quietCardSummaryZh: '篝火留着并肩空座，静候远方挚友推门共饮。',
    fulfilledChronicleZh:
      '这段旅途从未只有孤身一人——你与远道而来的同袍挚友在同一块卡拉维尔甲板上分工掌舵与扬帆，在共同布置的木屋长桌旁分食热气腾腾的佳肴，更在月下校拍合奏出严丝合缝的四重琴笛交响。山海辽阔，幸有挚友并肩同行，每一帧喧闹欢笑皆化作编年史里不可替代的鎏金一页。',
    quietChronicleZh:
      '橡木长桌旁常留着几副干净碗筷与备用琴谱，无论何时老友推门重聚，炉上热汤与船头白帆皆可即刻启程。',
    microVoxelCompositionZh:
      '四名身着各色草木染锦衣的挚友同伴并立于远洋帆船甲板与暖屋长桌双景画屏间，一人执舵、一人扬帆、二人抚琴举杯相视而笑。'
  })
});

export function evaluateV19MortalVocationArchetypes(campaignState = {}) {
  const flags = campaignState.worldFlags || {};
  const career = campaignState.v19MortalCareer || campaignState.mortalCareerLedger || {};
  const coop = campaignState.coopFellowshipChronicle || campaignState.coopState || {};

  const coutureActive = Boolean(
    flags.v19_couture_dyemaster_fulfilled ||
    flags.v19_royal_fashion_trendsetter ||
    Number(campaignState.tailoredGarmentsCount ?? career.tailoredGarmentsCount ?? 0) >= 1 ||
    Number(campaignState.collectedFashionCount ?? career.collectedFashionCount ?? 0) >= 3 ||
    Number(campaignState.dyesUnlockedCount ?? career.dyesUnlockedCount ?? 0) >= 6
  );

  const leasedCount =
    Number(campaignState.leasedPropertiesCount ?? career.leasedPropertiesCount ?? (Array.isArray(campaignState.leasedProperties) ? campaignState.leasedProperties.length : 0)) ||
    (flags.v19_shop_leased || flags.riverside_tavern_opened ? 1 : 0);
  const dishesCount =
    Number(campaignState.platedDishesServedCount ?? career.platedDishesServedCount ?? campaignState.cookedDungeonMeshiCount ?? 0) +
    (Array.isArray(campaignState.cookedDishes) ? campaignState.cookedDishes.length : 0);
  const vintagesCount = Number(campaignState.agedVintagesCellaredCount ?? career.agedVintagesCellaredCount ?? 0);
  const gourmetActive = Boolean(
    flags.v19_gourmet_vintner_hall_fulfilled ||
    (leasedCount > 0 && (dishesCount >= 1 || vintagesCount >= 1 || Boolean(campaignState.renovatedRainproofPremises ?? career.renovatedRainproofPremises))) ||
    vintagesCount >= 2 ||
    dishesCount >= 5
  );

  const islandsVisited =
    Number(campaignState.sailedIslandsVisitedCount ?? career.sailedIslandsVisitedCount ?? (Array.isArray(campaignState.sailedIslandsVisited) ? campaignState.sailedIslandsVisited.length : 0)) ||
    (flags.v19_eight_islands_charted ? 8 : 0);
  const caravelActive = Boolean(
    flags.v19_pelagic_caravel_eight_islands_fulfilled ||
    flags.v19_eight_islands_charted ||
    islandsVisited >= 2 ||
    Number(campaignState.caravelVoyagesCount ?? career.caravelVoyagesCount ?? campaignState.seafaringVoyagesCount ?? 0) >= 1 ||
    Boolean(campaignState.seaWindSpruceHarvested ?? career.seaWindSpruceHarvested) ||
    Number(campaignState.shipwreckAntiquitiesSalvaged ?? career.shipwreckAntiquitiesSalvaged ?? 0) >= 1
  );

  const bardActive = Boolean(
    flags.v19_wandering_bard_36_ballads_fulfilled ||
    flags.v19_tavern_thirty_six_ballads_sung ||
    Number(campaignState.instrumentsMasteredCount ?? career.instrumentsMasteredCount ?? 0) >= 2 ||
    Number(campaignState.balladsPerformedCount ?? career.balladsPerformedCount ?? 0) >= 3 ||
    Number(campaignState.settlementsPerformedCount ?? career.settlementsPerformedCount ?? 0) >= 3
  );

  const forgedCount = Number(
    campaignState.forgedMasterworkWeaponsCount ??
    career.forgedMasterworkWeaponsCount ??
    campaignState.smeltedIngotsCount ??
    career.smeltedIngotsCount ??
    0
  );
  const underdarkPeace = Boolean(
    campaignState.myconidKinship ||
    campaignState.darkRiverConfidant ||
    career.myconidKinship ||
    career.darkRiverConfidant ||
    flags.v19_myconid_spore_harmony ||
    flags.dark_river_raft_befriended ||
    flags.v19_underdark_bazaar_trusted
  );
  const smithEnvoyActive = Boolean(
    flags.v19_master_smith_underdark_envoy_fulfilled ||
    (forgedCount >= 1 && underdarkPeace) ||
    forgedCount >= 3 ||
    (underdarkPeace && Boolean(flags.commission_comm_v19_05_blast_furnace_myconid_envoy_completed))
  );

  const coopPeers = Number(campaignState.coopPeersCount ?? coop.connectedPeersCount ?? coop.maxObservedPeers ?? 1);
  const coopDeeds =
    Number(coop.sharedVoyagesCount ?? campaignState.coopSharedVoyagesCount ?? 0) +
    Number(coop.sharedBanquetsCount ?? campaignState.coopSharedBanquetsCount ?? 0) +
    Number(coop.ensembleSongsCount ?? campaignState.coopEnsembleSongsCount ?? 0) +
    Number(coop.coBuiltFurnishingsCount ?? campaignState.coopFurnishingsPlacedCount ?? 0);
  const coopActive = Boolean(
    flags.v19_four_peer_coop_chronicle_fulfilled ||
    coopPeers >= 2 ||
    coopDeeds >= 1
  );

  const activeMap = {
    couture_dyemaster_grandmaster: coutureActive,
    four_seas_gourmet_vintner_proprietor: gourmetActive,
    pelagic_caravel_captain: caravelActive,
    celestial_wandering_bard_virtuoso: bardActive,
    hundred_forged_smith_underdark_envoy: smithEnvoyActive,
    four_peers_coop_fellowship_chronicler: coopActive
  };

  return Object.values(V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES).map((spec) => {
    const fulfilled = Boolean(activeMap[spec.id]);
    const uiCardSummaryZh = fulfilled ? spec.fulfilledCardSummaryZh : spec.quietCardSummaryZh;
    const chronicleParagraphZh = fulfilled ? spec.fulfilledChronicleZh : spec.quietChronicleZh;
    return {
      id: spec.id,
      titleZh: spec.titleZh,
      subtitleZh: spec.subtitleZh,
      fulfilled,
      uiCardSummaryZh,
      crestSvg: EPILOGUE_CREST_SVGS[spec.crestKey] || EPILOGUE_CREST_SVGS.crest_riverside_tavern_proprietor,
      chronicleParagraphZh,
      microVoxelCompositionZh: spec.microVoxelCompositionZh
    };
  });
}

export function evaluateV19LivingWorldEchoes(campaignState = {}) {
  const flags = campaignState.worldFlags || {};
  const leasedCount =
    Number(campaignState.leasedPropertiesCount ?? (Array.isArray(campaignState.leasedProperties) ? campaignState.leasedProperties.length : 0)) ||
    (flags.v19_shop_leased || flags.riverside_tavern_opened ? 1 : 0);
  const helpersCount =
    Number(campaignState.invitedHelpersCount ?? (Array.isArray(campaignState.hiredNpcHelpers) ? campaignState.hiredNpcHelpers.length : 0)) ||
    (flags.v19_neighbor_helper_invited ? 1 : 0);

  const islandsVisited =
    Number(campaignState.sailedIslandsVisitedCount ?? (Array.isArray(campaignState.sailedIslandsVisited) ? campaignState.sailedIslandsVisited.length : 0)) ||
    (flags.v19_eight_islands_charted ? 8 : flags.v19_seafaring_voyage_completed ? 3 : 0);
  const sailedFlag = Boolean(
    islandsVisited > 0 ||
    Number(campaignState.seafaringVoyagesCount || 0) > 0 ||
    flags.v19_eight_islands_charted ||
    flags.whale_migration_lane_sailed
  );

  const underdarkKinship = Boolean(
    campaignState.myconidKinship ||
    campaignState.darkRiverConfidant ||
    flags.v19_myconid_spore_harmony ||
    flags.dark_river_raft_befriended ||
    flags.saga_01_sustainable_foraging
  );

  const homesteadHearth = Boolean(
    leasedCount > 0 ||
    Number(campaignState.adoptedPetsCount ?? (Array.isArray(campaignState.adoptedPets) ? campaignState.adoptedPets.length : 0)) > 0 ||
    flags.v19_courtyard_hearth_lit ||
    flags.homestead_pet_adopted
  );

  const activeMap = {
    ten_mile_street_proprietor: leasedCount > 0 || helpersCount > 0,
    eight_seas_schooner_voyager: sailedFlag,
    dark_river_and_myconid_kinship: underdarkKinship,
    courtyard_hound_year_end_hearth: homesteadHearth
  };

  return Object.values(V19_LIVING_WORLD_FOOTPRINT_ECHOES).map((spec) => {
    const fulfilled = Boolean(activeMap[spec.id]);
    const lines = fulfilled ? [...spec.fulfilledLinesZh] : [...spec.quietFallbackLinesZh];
    const cardSummaryMap = {
      ten_mile_street_proprietor: fulfilled
        ? '青石街口红幌轻摇，看店街坊拨响算盘迎风雪归客。'
        : '河畔老街卸下战时门板，掌柜含笑奉上一碗热茶。',
      eight_seas_schooner_voyager: fulfilled
        ? '双桅帆影犁破八海白沫，巨鲸与孤岛灯塔见证航迹。'
        : '白鸥盘旋深水栈桥，远海灯塔静候扬帆清晨。',
      dark_river_and_myconid_kinship: fulfilled
        ? '幽蓝筏灯掠过地下暗河，荧光蕈伞记住你温和步履。'
        : '地下暗河绕石静流，荧光菌环在幽暗中安然吐纳。',
      courtyard_hound_year_end_hearth: fulfilled
        ? '覆雪小院老犬摇尾相迎，三花猫卧箱畔听铁锅煨汤。'
        : '岁末初雪落满青石巷尾，家家烟囱升起松柴炊烟。'
    };
    return {
      id: spec.id,
      titleZh: spec.titleZh,
      subtitleZh: spec.subtitleZh,
      uiCardSummaryZh: cardSummaryMap[spec.id] || spec.subtitleZh.slice(0, 32),
      fulfilled,
      crestSvg: EPILOGUE_CREST_SVGS[spec.crestKey] || EPILOGUE_CREST_SVGS.crest_frontier_gorge,
      poeticLinesZh: lines,
      compactParagraphZh: lines.join(''),
      microVoxelCompositionZh: spec.microVoxelCompositionZh,
      microVoxelDioramaSpec: spec.microVoxelDioramaSpec
    };
  });
}

/**
 * EndingChronicleBuilder — Reactive Multi-Chapter Literary Ending Tapestry Generator
 */
export class EndingChronicleBuilder {
  constructor(defaultSeed = 'CINDER-7042-GORGE') {
    this.defaultSeed = defaultSeed;
  }

  static normalizeCrownBranch(choice) {
    const raw = String(choice || '').toLowerCase().trim();
    if (
      raw === CROWN_FATE_BRANCHES.SHATTER_CROWN ||
      raw.includes('shatter') ||
      raw.includes('destroy') ||
      raw.includes('摧毁')
    ) {
      return CROWN_FATE_BRANCHES.SHATTER_CROWN;
    }
    if (
      raw === CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE ||
      raw.includes('claim') ||
      raw.includes('throne') ||
      raw.includes('王权') ||
      raw.includes('执掌')
    ) {
      return CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE;
    }
    if (
      raw === CROWN_FATE_BRANCHES.ENTRUST_SUNKEN_ABBEY ||
      raw.includes('abbey') ||
      raw.includes('entrust') ||
      raw.includes('修道院') ||
      raw.includes('看守')
    ) {
      return CROWN_FATE_BRANCHES.ENTRUST_SUNKEN_ABBEY;
    }
    if (
      raw === CROWN_FATE_BRANCHES.FORGE_GRAND_CONCORD ||
      raw.includes('concord') ||
      raw.includes('万邦') ||
      raw.includes('合纵') ||
      raw.includes('共治')
    ) {
      return CROWN_FATE_BRANCHES.FORGE_GRAND_CONCORD;
    }
    return CROWN_FATE_BRANCHES.REFORGE_SEAL;
  }

  _resolveConspiracy(campaignState = {}) {
    if (campaignState.conspiracyId) {
      const found = MACRO_CONSPIRACIES.find((c) => c.id === campaignState.conspiracyId);
      if (found) return found;
    }
    if (typeof campaignState.conspiracyIndex === 'number') {
      return MACRO_CONSPIRACIES[Math.abs(campaignState.conspiracyIndex) % MACRO_CONSPIRACIES.length];
    }
    const seedStr = String(campaignState.seed || this.defaultSeed);
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    return MACRO_CONSPIRACIES[hash % MACRO_CONSPIRACIES.length];
  }

  _buildFrontierAftermathChapter(state, branchId) {
    const flags = state.worldFlags || {};
    const completedQuestIds = new Set(
      (state.sideQuests || [])
        .filter((q) => q && (q.status === 'completed' || q.completed))
        .map((q) => q.id)
    );
    const paragraphs = [];

    // 1. Stonemill Gorge Core Aftermath
    const wheelFreed = Boolean(flags.waterwheel_freed || completedQuestIds.has('sq_01_mill_satchel'));
    const bridgeCleared = Boolean(flags.stone_bridge_cleared || completedQuestIds.has('sq_02_bridge_goblins'));
    const masonSaved = Boolean(
      flags.stonemason_treated ||
      flags.dwarven_milestone_decoded ||
      completedQuestIds.has('sq_03_cellar_weeping')
    );

    if (wheelFreed && bridgeCleared) {
      paragraphs.push(
        '碎石水车峡谷驿在初冬迎来了久违的轰鸣。老磨坊主格伦修好了曾被沉尸铁链卡死的巨型橡木水轮，飞瀑带动风箱日夜鼓荡，巴尔德的冷铁锻坊重新亮起赤红炉火；双层石拱桥上再不见劫铁地精的踪影，满载麦芽酒与生铁锭的行商马车轧过青石桥面，将橡木桶旅店的灯火映得彻夜通明。'
      );
    } else if (wheelFreed || bridgeCleared) {
      paragraphs.push(
        '碎石水车峡谷驿渐渐从阴霾中喘过气来。虽然仍有零星荒僻栈道留着战火焦痕，但主桥商路与水车磨坊已恢复运转，过往脚夫围坐在橡木桶旅店的火盆旁，把那纸寻常催货凭单如何掀出惊天秘案的故事添油加醋地讲了一遍又一遍。'
      );
    } else {
      paragraphs.push(
        '深渊之乱虽在北山平息，碎石水车峡谷驿却花了漫长冬月才清通卡死的水轮与受阻桥道。未经彻底排查的旧栈道偶有残匪出没，提醒着边地旅人和平从来不是一蹴而就的恩赐。'
      );
    }

    if (masonSaved) {
      paragraphs.push(
        '曾躲在旅店地窖忍受银汞毒痉挛的逃亡石匠，在苦艾祛汞药汤调理下终于保住了性命。他在峡谷断碑旁立起一块无字花岗岩方石，纪念那些没能走出深渊采石场的同行工匠。'
      );
    }

    // 2. Crowncrag Walled Town & Silverwatch Keep Aftermath
    const townHelped = Boolean(
      flags.crowncrag_plague_hoax_exposed ||
      flags.nitre_convoy_redirected ||
      flags.false_pardoner_exposed ||
      completedQuestIds.has('sq_10_bought_out_saltpeter') ||
      completedQuestIds.has('sq_10_bought_out_nitre')
    );
    const keepCleansed = Boolean(
      flags.silverwatch_deserters_talked ||
      flags.traitor_ballista_sabotaged ||
      flags.frostpine_beacon_relit ||
      completedQuestIds.has('sq_12_fake_wax_orders') ||
      completedQuestIds.has('sq_12_false_wax_orders')
    );

    if (townHelped && keepCleansed) {
      paragraphs.push(
        '东境的鸦冠设防边城与白银守望军塞同样经历了一场刮骨疗毒。被截留的高纯硝石重归城防库房，城郊假疫车与假赎罪牌骗局被连根拔起；军塞校场上，持松脂假调令的私兵头目被当众折剑除名，重燃的霜松岭狼烟台与十米雉堞城墙遥相呼应。'
      );
    } else if (townHelped || keepCleansed) {
      paragraphs.push(
        '鸦冠设防边城恢复了往昔繁忙的集市悬赏，白银守望军塞也在核查军需假印后重整了东路哨卡。尽管边地官僚推诿扯皮的旧习难改，至少再无人敢明目张胆地截调边防军械。'
      );
    } else {
      paragraphs.push(
        '鸦冠边城与白银军塞在得知裂冠巨变后仓促戒严自查。由于外围走私账目与假调令余党未能尽数肃清，两地驻军与行会之间仍维持着微妙而紧绷的猜忌。'
      );
    }

    // 3. Tone modulation by Crown Fate
    if (branchId === CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE) {
      paragraphs.push(
        '如今，无论是鸦冠城门税官还是白银军塞统领，每月朔日皆须向北山黑曜圣堂呈递治安与税赋简报——在你的灰烬冠冕注视下，整条长湾内陆河谷第一次拥有了令行禁止的铁血法度。'
      );
    }

    return {
      id: 'chapter_frontier_aftermath',
      chapterNumber: '第二章',
      title: `第二章：${LEX_LONGBAY_COAST}余波`,
      epigraph: '“宏大史诗落笔之处，往往只是磨坊重新转动、旅店挂出热汤牌的寻常清晨。”',
      crestSvg: EPILOGUE_CREST_SVGS.crest_frontier_gorge,
      paragraphs
    };
  }

  _buildFactionBalanceChapter(state, branchId) {
    const allied = new Set(state.alliedFactions || []);
    const standing = state.factionStanding || {};
    const paragraphs = [];

    // Wayfarer Guild
    if (allied.has('wayfarer_guild') || (standing.wayfarer_guild || 0) >= 20) {
      paragraphs.push(
        '【灰铁行商同盟】总账房霍尔顿·铁秤凭借你带回的暗码货单与半融稽查铜牌，在总会理事会上大获全胜。同盟不仅追回了流失的生冷铁矿配额，更出资重修了连接碎石峡谷至鸦冠城的石板商道，凡你小队名号所至，各大货栈皆奉为上宾。'
      );
    } else {
      paragraphs.push(
        '【灰铁行商同盟】在动荡平息后迅速恢复了冷铁货运，但因未能掌握完整的私炉内账，霍尔顿商督耗时半年才勉强填平货栈亏空，行会对峡谷驿站的护卫抽成也随之收紧。'
      );
    }

    // Sunken Bell Abbey
    if (
      branchId === CROWN_FATE_BRANCHES.ENTRUST_SUNKEN_ABBEY ||
      allied.has('sunken_bell_abbey') ||
      (standing.sunken_bell_abbey || 0) >= 20
    ) {
      paragraphs.push(
        '【沉钟修道院守夜派】苦艾修女玛格达率领坚守良知的修士清洗了藏经阁腐败旧党，刮改的什一税册被陈列于礼拜堂警世。修道院重新向贫苦采石匠与过路伤者敞开药庐，守夜余烬终于洗去了伪善的灰垢。'
      );
    } else {
      paragraphs.push(
        '【沉钟修道院】在旧秘仪派覆灭后陷入长期群龙无首的困局。苦艾修女玛格达虽竭力收拢残卷、救治伤患，但修道院在边地百姓心中折损的信誉仍需漫长岁月方能弥合。'
      );
    }

    // Border Wardens
    if (allied.has('border_wardens') || (standing.border_wardens || 0) >= 20) {
      paragraphs.push(
        '【霜松断崖巡林卫】独眼队长伊格纳茨用缴获的银羽断箭替阵亡弟兄立了衣冠冢。重获粮饷与清白的巡林卫扩编了北峡高地哨所，那支曾与你们并肩据守深渊高桥的精锐弩队，成了边疆恶徒闻风丧胆的鹰眼。'
      );
    } else {
      paragraphs.push(
        '【霜松断崖巡林卫】独眼伊格纳茨带着所剩无几的老部下重返霜松北岭。虽洗刷了失职冤屈，但元气大伤的巡林卫只能收缩防线，扼守最险要的几处峡谷咽喉。'
      );
    }

    // Cinder Crown Cabal Defectors
    if (allied.has('cinder_crown_cabal') || (standing.cinder_crown_cabal || 0) >= 15) {
      paragraphs.push(
        '【裂冠秘铸司离叛派】献出泄水闸口令的副铸币官维克多·灰指兑现了戴罪立功的承诺。他在销毁深渊毒汞配方后隐姓埋名远赴南洋，临行前留下一笔丰厚暗金资助水银中毒矿工的善后抚恤。'
      );
    }

    return {
      id: 'chapter_faction_balance',
      chapterNumber: '第三章',
      title: '第三章：四方盟约与势力兴替',
      epigraph: '“账本、圣铃与巡林弩箭，唯有彼此看清底牌之时，方能撑起边地的屋脊。”',
      crestSvg: EPILOGUE_CREST_SVGS.crest_faction_scales,
      paragraphs
    };
  }

  _buildCompanionDestiniesChapter(state, branchId) {
    const recruited = new Set(state.recruitedCompanionIds || []);
    if (Array.isArray(state.party)) {
      for (const p of state.party) {
        if (p?.id && RECRUITABLE_COMPANIONS[p.id]) recruited.add(p.id);
        if (p?.templateId && RECRUITABLE_COMPANIONS[p.templateId]) recruited.add(p.templateId);
      }
    }
    const approval = state.companionApproval || {};
    const paragraphs = [];

    const flags = state.worldFlags || {};
    const compQuests = state.companionPersonalQuests || {};
    const kallenArc = compQuests.kallen_oathbreaker?.outcomeBranch || null;
    const serinaArc = compQuests.serina_starash?.outcomeBranch || null;
    const thorinArc = compQuests.thorin_copperbeard?.outcomeBranch || null;
    const lyraArc = compQuests.lyra_cindercandle?.outcomeBranch || null;

    // 1. Kallen Oathbreaker (凯伦·断誓)
    if (recruited.has('kallen_oathbreaker') || flags.companion_kallen_quest_completed) {
      const highApp = (approval.kallen_oathbreaker ?? 60) >= 60;
      if (kallenArc === 'ashbanner_public_vindication' || flags.kallen_ashbanner_exonerated) {
        paragraphs.push(
          '【凯伦·断誓】在白银校场三军鼓声中重拾灰旗营百夫长清白。战后他出任霜脊铁荆军政领与边防联防巡骑总教头，将那柄带崩口的旧重剑悬于军塞武德堂正中，时刻告诫新晋军官：军令若背弃无辜百姓，手中之剑当为苍生而折。'
        );
      } else if (kallenArc === 'ashbanner_frontier_shield' || flags.kallen_nomad_frontier_shield) {
        paragraphs.push(
          '【凯伦·断誓】兑现了化宿怨为护民铁盾的誓言。他常年率领混编战马与苍风双峰重驼的跨疆护商骑队往返于雪线与荒原之间，但凡灰披风旗号所至，赤牙散匪十里退避，过往商旅无不奉上一碗热马奶酒。'
        );
      } else if (kallenArc === 'ashbanner_blood_judgment' || flags.kallen_ironjaw_executioner) {
        paragraphs.push(
          '【凯伦·断誓】亲斩伪令监军与赤牙铁颚督军后，成了北境贪官与劫掠者闻风丧胆的铁血断罪人。他拒绝了一切封赏爵禄，只背着重铸后的《灰炉断誓巨剑》独行于边关险道，替那些发不出声音的矿工与戍卒讨还公道。'
        );
      } else if (branchId === CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE) {
        paragraphs.push(
          highApp
            ? '【凯伦·断誓】在看着你戴上裂冠的那夜沉默良久。这位曾因拒绝向矿工放箭而割去王室旗徽的老兵最终单膝触地，接过了你的黑曜卫队长剑——但他在宣誓时直视你的眼睛留下一句丑话：“哪天你若变成了暮望矿坑里那种贵人，我剑刃中段那道崩口，照样认得王座。”'
            : '【凯伦·断誓】陪你斩尽了深渊圣堂的死敌，却在你加冕灰烬王权次日留下了擦拭干净的灰披风不辞而别。有人说在南下长湾海岸的护商马队里见过他的重剑，他终究不愿再向任何一顶王冠低头。'
        );
      } else {
        paragraphs.push(
          '【凯伦·断誓】终于解开了自暮望矿坑封井以来压在心头的死结。他没有重返王都行伍，而是留在重整后的霜松巡林卫担任剑术教头，把那柄带崩口的旧重剑挂在了橡木桶旅店壁炉上方——每当新兵问起，他总会提起与你在双层石拱桥并肩迎着冷雨拔剑的那个午后。'
        );
      }
    } else {
      paragraphs.push(
        '【凯伦·断誓】独自在石桥与北峡之间清剿了数股劫道私兵，待深渊尘埃落定后便背起那柄崩口重剑悄然离谷，继续浪迹四国边疆追查旧日暮望惨案的余孽。'
      );
    }

    // 2. Serina Starash (瑟琳娜·星灰)
    if (recruited.has('serina_starash') || flags.companion_serina_quest_completed) {
      if (serinaArc === 'skyring_leyline_harmonized' || flags.floating_skyring_anchored_permanently) {
        paragraphs.push(
          '【瑟琳娜·星灰】留在了云顶星穹苦修隐修院上空重获新生的浮空星环残岛。她以黄铜浑天转仪为枢，主持四国六盟《学术与灵脉共研协定》的高空观星院，令整片四国与长湾内陆紊乱百年的魔网彻底重归澄澈。'
        );
      } else if (serinaArc === 'skyring_arcane_codex_published' || flags.skyring_northern_beacon_active) {
        paragraphs.push(
          '【瑟琳娜·星灰】将浮空残岛古奥术碑文整理成七卷《天球折光与灵脉共治典》，向全大陆学徒公开讲学，并以浮空星镜替北境边塞筑起永不熄灭的极北预警天眼，白桦城议会特授其首席星界导师席位。'
        );
      } else if (serinaArc === 'skyring_runewitch_annihilator' || flags.frostbone_cloudpeak_assault_crushed) {
        paragraphs.push(
          '【瑟琳娜·星灰】自焚灭霜骸女巫与碎骨巨魔一役后声威赫赫，独掌浮空星环尖塔最高秘钥。每逢冬夜极光漫过雪峰，山脚旅人皆能仰见浮空岛顶端她调律星界棱镜的清冷银辉。'
        );
      } else if (branchId === CROWN_FATE_BRANCHES.SHATTER_CROWN) {
        paragraphs.push(
          '【瑟琳娜·星灰】对炸毁裂冠的壮举赞不绝口。她收集了圣堂坍塌后凝结的无害星界玻璃晶簇，撰成《论逆铭回路之终结与北峡魔网复原》三卷专著寄回白桦城奥术学院——至于沉钟修道院曾吊销她查阅许可的旧账，新任执事恭恭敬敬地给她补发了一枚终身金质藏书钥。'
        );
      } else if (branchId === CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE) {
        paragraphs.push(
          '【瑟琳娜·星灰】受聘成为灰烬圣堂的首席奥术顾问。她对凡俗权术毫无兴致，却十分享受无人再敢限制她研究六百年古封渊符文的便利，时常在尖塔顶层一边调配防汞药剂，一边冷冷驳回各地贵族献媚的请帖。'
        );
      } else {
        paragraphs.push(
          '【瑟琳娜·星灰】在协助核验完最后一道镇渊防护符文后，带着满满一箱手绘拓片踏上了返回白桦城的旅途。临行前她在铁匠水车泻槽旁留下一枚恒温火种石，笑言下次路过碎石峡谷时，希望不必再从污泥里夹水银珠子。'
        );
      }
    } else {
      paragraphs.push(
        '【瑟琳娜·星灰】在深渊异动平息后独自勘测了河谷魔网残响，随后乘商队马车北返白桦城，只给铁匠铺留下一张精准到毫厘的退魔炉渣处理方子。'
      );
    }

    // 3. Thorin Copperbeard (索林·铜须)
    if (recruited.has('thorin_copperbeard') || flags.companion_thorin_quest_completed) {
      if (thorinArc === 'clockwork_joint_charter' || flags.thorin_clan_honor_restored) {
        paragraphs.push(
          '【索林·铜须】凭祖父遗留的秘银勘脉图重振铜须氏族门楣，就任铜砧赤岩山国与秘银发条考古勘探团联合巡矿总使。二十米蒸汽绞盘吊机日夜起落，他仍爱在休沐日溜回橡木桶旅店二楼老木栏旁请过路老友痛饮麦酒。'
        );
      } else if (thorinArc === 'clockwork_titan_guardian' || flags.clockwork_titan_sentinel_awakened) {
        paragraphs.push(
          '【索林·铜须】与发条机关师赫尔加一同看护着苏醒的远古泰坦发条巨神卫士。有那尊六米秘银构装巨神坐镇西山深道，无论深渊余孽还是灰矮人劫奴队皆再不敢越雷池一步。'
        );
      } else if (thorinArc === 'clockwork_ironjaw_vengeance' || flags.thorin_redfang_siege_crusher) {
        paragraphs.push(
          '【索林·铜须】因一箭射爆赤牙攻城火药车并讨平铁颚劫矿军而被矮人歌谣传唱为“碎车铜须”。他手提天外冷铁锻锤与复合重弩镇守西境群山隘口，成了所有绿皮劫匪挥之不去的噩梦。'
        );
      } else {
        paragraphs.push(
          branchId === CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE
          ? '【索林·铜须】被你委以北峡全部冷铁矿脉与高地哨塔的总巡防官。这名脾气火爆的盾矮人把每座悬崖栈桥都加固了双排矮人铁铆钉，逢人便拍着重弩吹嘘当年在裂冠圣堂高台是如何一脚一个把黑袍杂碎踹进无底涧的。'
          : '【索林·铜须】押送着追回的氏族冷铁矿风光无限地回了一趟群山深炉，没过两月却又扛着重弩溜达回了橡木桶旅店二楼老位置。按他的话说，深炉厅堂太闷，哪有峡谷高桥吹着冷风喝麦酒、顺便替老朋友盯紧南北山道来得痛快。'
        );
      }
    } else {
      paragraphs.push(
        '【索林·铜须】在商路重开后替铜须氏族押回了迟滞多时的冷铁矿车，偶尔仍能在旅店二楼木廊看见他擦拭重弩的敦实身影。'
      );
    }

    // 4. Lyra Cindercandle (莱拉·烬烛)
    if (recruited.has('lyra_cindercandle') || flags.companion_lyra_quest_completed) {
      if (lyraArc === 'mistfen_sanctuary_abbess' || flags.mistfen_ember_hospice_founded) {
        paragraphs.push(
          '【莱拉·烬烛】促成迷雾草泽炼金药师泽寨与沉钟守夜派百年和解，在蒸汽炼金冷凝塔畔主持新建的“百草余烬医馆”。清香辟瘴白雾终年萦绕苇湾，无数中毒矿工与流民在此重获新生。'
        );
      } else if (lyraArc === 'mistfen_silent_bell_requiem' || flags.sunken_death_knight_redeemed) {
        paragraphs.push(
          '【莱拉·烬烛】以那枚无舌旧铜铃度化古河湾万千屈死英灵的事迹被载入守夜圣典。她婉拒高位，提着温润风灯巡行于镜湖与沉钟湿地之间，成了亡魂安息、生者心安的无声牧者。'
        );
      } else if (lyraArc === 'mistfen_radiant_purge' || flags.sunken_bell_lich_exorcised) {
        paragraphs.push(
          '【莱拉·烬烛】在引蒸汽圣火焚碎丧钟巫妖命匣后，率领新生守夜教团彻底涤净了南方黑沼尸瘴。每逢春潮漫岸，昔日阴森的古刑场旧址已开满洁白苦艾与水仙。'
        );
      } else if (branchId === CROWN_FATE_BRANCHES.ENTRUST_SUNKEN_ABBEY) {
        paragraphs.push(
          '【莱拉·烬烛】重新披上了曾亲手摘下的圣职披肩，与苦艾修女玛格达一同执掌新生后的沉钟修道院。她腰间依旧挂着那枚无舌旧铜铃，亲手在修道院外廊建起救治矿工与流民的“余烬医馆”，成了整片河谷最受敬仰的守夜明灯。'
        );
      } else if (branchId === CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE) {
        paragraphs.push(
          '【莱拉·烬烛】拒绝了圣堂宫廷司祭的头衔，选择留在山脚下的碎石峡谷与沉钟河湾行医施药。她未曾公开反对你的铁腕统治，却始终替受苛法所迫的旅人留着一扇避风木门——如同提醒高居黑曜王座的你莫忘昔日初心。'
        );
      } else {
        paragraphs.push(
          '【莱拉·烬烛】在替最后一名银汞中毒的采石匠拔除病根后，携着那枚无舌铜铃重返沉钟修道院守夜派。每逢冬至夜雨，她都会在廊檐铜火盆里添上一把苦艾干枝，为远行的旧同伴祈求脚下常有微光。'
        );
      }
    } else {
      paragraphs.push(
        '【莱拉·烬烛】一直守在旅店地窖与河湾药庐之间照料中毒石匠，战后随苦艾修女玛格达重返沉钟修道院，默默修补着被战火撕裂的信仰。'
      );
    }

    return {
      id: 'chapter_companion_destinies',
      chapterNumber: '第六章',
      title: '第六章：同行者羁绊与命途长卷',
      epigraph: '“起初不过是冷雨驿站里的四路陌客，散场时却各自把彼此的背影铸进了余生。”',
      crestSvg: EPILOGUE_CREST_SVGS.crest_companions_vigil,
      paragraphs
    };
  }

  _resolveFifteenPowerDiplomacy(state = {}) {
    if (state.fifteenPowerDiplomacy && Array.isArray(state.fifteenPowerDiplomacy.powers)) {
      return state.fifteenPowerDiplomacy;
    }
    if (state.factionSimulator && typeof state.factionSimulator.getFifteenPowerDiplomacyMatrix === 'function') {
      return state.factionSimulator.getFifteenPowerDiplomacyMatrix();
    }
    if (GLOBAL_FACTION_WORLD_SIMULATOR && typeof GLOBAL_FACTION_WORLD_SIMULATOR.getFifteenPowerDiplomacyMatrix === 'function') {
      return GLOBAL_FACTION_WORLD_SIMULATOR.getFifteenPowerDiplomacyMatrix();
    }
    return null;
  }

  _buildNeutralConfederationsAndFloatingRuinsChapter(state, branchId, matrix) {
    const flags = state.worldFlags || {};
    const neutralPowers = matrix?.neutralConfederations || [];
    const activeTreaties = matrix?.activeTreaties || state.signedDiplomaticTreaties || [];
    const treatyCount = activeTreaties.length;
    const paragraphs = [];

    if (
      branchId === CROWN_FATE_BRANCHES.FORGE_GRAND_CONCORD ||
      flags.fifteen_powers_grand_concord_sealed ||
      treatyCount >= 4
    ) {
      paragraphs.push(
        `随着十邦合纵大势底定，四大王国与六大中立盟邦共签署并履行了 ${Math.max(treatyCount, 4)} 项跨疆金印盟契。双峰重驼商帮在《通商互惠盟契》庇护下免税横越戈壁与港湾，联防靖边巡骑在《边防联防军约》号令下肃清官道，四方学者更借《学术与灵脉共研协定》将浑天星轨、蒸汽发条与百草灵脉熔于一炉。`
      );
    } else if (treatyCount >= 1) {
      paragraphs.push(
        `战火初歇的大陆上，由你亲手促成的 ${treatyCount} 项正式外交盟契成了维系四国与中立盟邦互信的坚实纽带。各处飞地市集与边关驿道借盟约之利渐复繁荣，昔日各自为战的盟邦开始习惯在圆桌上以契约而非兵刃化解纷争。`
      );
    } else {
      paragraphs.push(
        '裂冠风波落幕之后，散落大陆山海间的六大中立盟邦依旧维持着超然自治的古老传统。虽未缔结全面成文合纵，你于危难之际施予各处飞地的援手仍令行商驼队与游方学士对你的名号敬重有加。'
      );
    }

    // Specific Neutral Confederations & Floating Ruins reactivity
    const byId = Object.fromEntries(neutralPowers.map((p) => [p.powerId, p]));

    const steppe = byId.neutral_steppe_nomad_khanate;
    const greysail = byId.neutral_free_caravan_harbor_league;
    if (
      flags.steppe_camel_pact_completed ||
      flags.greysail_armada_crisis_resolved ||
      (steppe?.signedTreaties?.length || 0) > 0 ||
      (greysail?.signedTreaties?.length || 0) > 0
    ) {
      paragraphs.push(
        '【苍风敕勒游牧帐邦与灰帆自由行商驿盟】荒原风口的铜转经筒再度随苍风清越回旋，灰帆自由港修缮一新的货运绞盘吊机日夜装卸南洋香料。百公斤级双峰重驼商队自绿洲直抵海港栈桥，构成了横贯东西大陆最富庶的黄金商贸动脉。'
      );
    }

    if (
      flags.floating_skyring_anchored_permanently ||
      flags.skyroot_sanctum_saved ||
      (byId.neutral_astral_monastic_order?.signedTreaties?.length || 0) > 0 ||
      (byId.neutral_druidic_grove_circle?.signedTreaties?.length || 0) > 0
    ) {
      paragraphs.push(
        '【云顶星穹隐修院、古橡翡翠环盟与高空浮空遗迹】北岭黄铜浑天转仪投射的蔚蓝星桥与东林千年母树托举的浮空根脉岛遥相辉映。两座曾濒临坠毁的上古浮空遗迹化作镇守大陆天穹的灵脉双璧，四季清霖与星辉顺魔网泽被千里沃野。'
      );
    }

    if (
      flags.mistfen_ember_hospice_founded ||
      flags.steam_derrick_stabilized ||
      (byId.neutral_mistfen_apothecary_coven?.signedTreaties?.length || 0) > 0 ||
      (byId.neutral_clockwork_relic_expedition?.signedTreaties?.length || 0) > 0
    ) {
      paragraphs.push(
        '【迷雾草泽炼金药师泽寨与秘银发条考古勘探团】草泽三层蒸汽炼金冷凝塔提纯的百草辟瘴灵露源源输往各大矿镇，而西山深坑二十米蒸汽绞盘吊机起出的远古发条机巧，更令铜砧冶金与大陆工程之术迈入崭新纪元。'
      );
    }

    if (paragraphs.length === 1) {
      paragraphs.push(
        '苍风草原的金铃驼帮、灰帆避风港的自由船队、翠冠古林的德鲁伊、云顶悬钟的苦修星使、草泽冷凝塔的药师以及深坑发条勘探技师，皆在深渊归寂后的第一个春天恢复了久违的安宁生计。'
      );
    }

    return {
      id: 'chapter_neutral_confederations_and_sky_ruins',
      chapterNumber: '第四章',
      title: '第四章：六盟金契与浮空遗纪',
      epigraph: '“王旗易改，唯有驼道上的铜铃、浑天仪的星轨与母树年轮记得每一份守信之约。”',
      crestSvg: EPILOGUE_CREST_SVGS.crest_floating_sky_citadel,
      paragraphs
    };
  }

  _buildDarkDomainPurificationChapter(state, branchId, matrix) {
    const flags = state.worldFlags || {};
    const darkDomains = matrix?.hostileDarkDomains || [];
    const byId = Object.fromEntries(darkDomains.map((d) => [d.powerId, d]));
    const avgCorruption = Number(matrix?.averageDarkDomainCorruption ?? 68);
    const purifiedCount = Number(matrix?.darkDomainsPurifiedCount ?? 0);
    const paragraphs = [];

    if (avgCorruption <= 52 || purifiedCount >= 3 || flags.five_dark_domains_vanguard_slain) {
      paragraphs.push(
        `在联防巡骑与净魔灵脉网的合围涤荡下，曾令四国六盟谈之色变的五大敌对暗域迎来了百年未有的大溃退（大陆暗域平均腐化度已压制至 ${avgCorruption}%）。昔日黑云压城的焦土与腐泽边缘，二十四处野生生灵栖息巢穴重新焕发勃勃生机。`
      );
    } else {
      paragraphs.push(
        `裂冠中枢虽破，盘踞大陆边陲险地的五大敌对暗域仍残留着约 ${avgCorruption}% 的阴森腐化余孽。不过失却了冬至深渊裂隙的魔能灌输，各路暗域军团再难掀起席卷内陆的灭世狂潮。`
      );
    }

    // 1. Cinder Cult + Redfang Orcs
    const cinderClean = (byId.faction_cinder_abyss_cult?.corruptionIndex ?? 80) <= 60 || flags.cinder_witchpyre_legion_annihilated;
    const redfangClean = (byId.faction_redfang_orc_legion?.corruptionIndex ?? 76) <= 58 || flags.redfang_steppe_column_annihilated || flags.kallen_ironjaw_executioner;
    paragraphs.push(
      cinderClean && redfangClean
        ? '【东北活火山与西北红土荒原】烬冠火山教团的黑曜审判祭司与炼狱魔像灰飞烟灭，破火山口火蜥气孔重归自然脉动；赤牙兽人铁颚大督军与狼骑主力亦在联防铁骑讨伐下土崩瓦解，荒原双峰野驼绿洲再无劫掠烽烟。'
        : '【东北活火山与西北红土荒原】烬冠残余狂信徒退缩至滚烫破火山口内环苟延残喘，赤牙兽人散兵虽偶在荒原风口窥伺商车，但面对严阵以待的联防哨卡已不敢轻举妄动。'
    );

    // 2. Sunken Bell Scourge + Frostbone Trolls + Blacksail Pirates
    const sunkenClean = (byId.faction_sunken_bell_scourge?.corruptionIndex ?? 85) <= 60 || flags.sunken_bell_lich_exorcised || flags.sunken_death_knight_redeemed;
    const frostClean = (byId.faction_frostbone_troll_clan?.corruptionIndex ?? 74) <= 58 || flags.frostbone_cloudpeak_assault_crushed;
    const sailClean = (byId.faction_blacksail_pirate_fleet?.corruptionIndex ?? 68) <= 52 || flags.blacksail_flagship_captured || flags.siren_fog_broken;
    paragraphs.push(
      sunkenClean || frostClean || sailClean
        ? '【南方沉钟黑沼、极北霜骸雪岭与南海恶礁】百草冷凝净雾与守夜圣火驱散了黑沼瘟疫尸瘴，镜湖黑天鹅与草泽大鲵安然繁衍；北境云顶星镜与铁荆塔盾将霜骸碎骨巨魔牢牢锁在极北冰原之外；南海折法灯塔长明不熄，黑帆私掠雾舰与海妖漩涡再难阻断自由千帆。'
        : '【南方沉钟黑沼、极北霜骸雪岭与南海恶礁】南方腐泽的丧钟余响、雪线之上的霜骸巨魔与外海礁群的黑帆私掠船仍在暗夜蛰伏，等待着新一代边疆猎魔人与冒险者揭下酒馆悬赏木牌前往讨平。'
    );

    return {
      id: 'chapter_dark_domain_purification',
      chapterNumber: '第五章',
      title: '第五章：五暗域净除与山海复苏',
      epigraph: '“当最后一缕硫磺毒雾与丧钟尸瘴散去，金雕重返绝壁，海龟再登金沙。”',
      crestSvg: EPILOGUE_CREST_SVGS.crest_dark_domain_purification,
      paragraphs
    };
  }

  _computeAchievements(stats, branchId) {
    const unlocked = [];

    unlocked.push({
      id: 'ach_cinder_gate_chronicler',
      title: '无诏破局者',
      desc: '在无任何初始救世主线的迷雾中勘破三项铁证，亲手揭开裂冠深渊的真正阴谋。',
      icon: ICON_KEYS.EYE
    });

    if (branchId === CROWN_FATE_BRANCHES.REFORGE_SEAL) {
      unlocked.push({
        id: 'ach_silent_warden_of_chains',
        title: '七链无名守夜人',
        desc: '重铸镇渊冷铁封印，不居功名而令河谷重归安宁。',
        icon: ICON_KEYS.SHIELD
      });
    } else if (branchId === CROWN_FATE_BRANCHES.SHATTER_CROWN) {
      unlocked.push({
        id: 'ach_crownbreaker',
        title: '碎冠焚炉者',
        desc: '彻底炸毁传承六百年的裂冠与深渊祭坛，断绝一切僭越秘仪之源。',
        icon: ICON_KEYS.FIREBALL
      });
    } else if (branchId === CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE) {
      unlocked.push({
        id: 'ach_lord_of_cinders',
        title: '灰烬新君',
        desc: `执掌裂冠王权，以铁腕法度号令整片${LEX_LONGBAY_COAST}与内陆边疆。`,
        icon: ICON_KEYS.SKULL
      });
    } else if (branchId === CROWN_FATE_BRANCHES.ENTRUST_SUNKEN_ABBEY) {
      unlocked.push({
        id: 'ach_three_keys_covenant',
        title: '三钥共守之誓',
        desc: '肃清沉钟修道院并建立修道院、商会与巡林卫三方制衡的看守盟约。',
        icon: ICON_KEYS.SCROLL
      });
    }

    if (stats.enemiesShovedOffCliffs >= 3) {
      unlocked.push({
        id: 'ach_gravity_archmage',
        title: '峡谷重力宗师',
        desc: `借高低差推撞与魔能爆累计将 ${stats.enemiesShovedOffCliffs} 名强敌轰落深涧。`,
        icon: ICON_KEYS.SHOVE
      });
    }

    if (stats.highestCrit >= 20) {
      unlocked.push({
        id: 'ach_thunderous_smite',
        title: '破甲雷霆一击',
        desc: `在战术交锋中打出单次 ${stats.highestCrit} 点以上的致命重击伤害。`,
        icon: ICON_KEYS.SWORD
      });
    }

    if (stats.cluesDeduced >= 8) {
      unlocked.push({
        id: 'ach_master_inquisitor',
        title: '铁证如山',
        desc: `在推演板上累计搜集并互证 ${stats.cluesDeduced} 件深渊阴谋物证。`,
        icon: ICON_KEYS.SCROLL
      });
    }

    if (stats.vignettesResolved >= 6) {
      unlocked.push({
        id: 'ach_sword_coast_wayfarer',
        title: `${LEX_LONGBAY_COAST}踏荒行者`,
        desc: `深入官道之外的荒野遗迹，亲历并化解 ${stats.vignettesResolved} 处边疆奇遇。`,
        icon: ICON_KEYS.BOOT
      });
    }

    if (stats.alliedFactionCount >= 3) {
      unlocked.push({
        id: 'ach_grand_coalition',
        title: '灰烬大同盟',
        desc: `在终局决战前成功联合 ${stats.alliedFactionCount} 大边疆派系共讨深渊圣堂。`,
        icon: ICON_KEYS.CHALICE
      });
    }

    if (branchId === CROWN_FATE_BRANCHES.FORGE_GRAND_CONCORD || stats.treatiesSignedCount >= 3) {
      unlocked.push({
        id: 'ach_ten_polity_grand_chancellor',
        title: '万邦金印合纵使',
        desc: `促成四国与六大中立盟邦签署 ${Math.max(stats.treatiesSignedCount || 0, 3)} 项跨疆盟契，开启大陆共治纪元。`,
        icon: ICON_KEYS.SCROLL
      });
    }

    if (stats.companionQuestsCompletedCount >= 4) {
      unlocked.push({
        id: 'ach_unbroken_fellowship_of_four',
        title: '四陌客生死知交',
        desc: '圆满化解凯伦、瑟琳娜、索林与莱拉全部四条多阶段个人宿命心结。',
        icon: ICON_KEYS.SHIELD
      });
    }

    if (stats.darkDomainsPurifiedCount >= 3) {
      unlocked.push({
        id: 'ach_purifier_of_five_dark_domains',
        title: '五暗域涤荡者',
        desc: `重创并净除 ${stats.darkDomainsPurifiedCount} 处以上敌对黑暗领域腐化源头。`,
        icon: ICON_KEYS.FIREBALL
      });
    }

    if (stats.labyrinthEcologicalHarmony) {
      unlocked.push({
        id: 'ach_dungeon_gourmet_ecologist',
        title: '百味迷宫生态食圣',
        desc: '恪守留根共生厨道救赎沉没黄金乡、石化骑士团与白百合百年忠魂。',
        icon: ICON_KEYS.CHALICE
      });
    }

    if (stats.completedSagasCount >= 6 || stats.hoshinoWatchResolved) {
      unlocked.push({
        id: 'ach_stargazer_pocketwatch_chronicler',
        title: '草蛇灰线万象录',
        desc: `串联跨区域群像因果长线 ${Math.max(stats.completedSagasCount, 6)} 卷并解明三百年前异界怀表真言。`,
        icon: ICON_KEYS.EYE
      });
    }

    if (Array.isArray(stats.fulfilledV19VocationIds)) {
      const vocSet = new Set(stats.fulfilledV19VocationIds);
      if (vocSet.has('couture_dyemaster_grandmaster')) {
        unlocked.push({
          id: 'ach_v19_seven_slot_brocade_dandy',
          title: '锦绣丹青宗师',
          desc: '亲手纺纱裁制诸邦华服，以三十六色天然植物染引领王都衣冠新风。',
          icon: ICON_KEYS.SCROLL
        });
      }
      if (vocSet.has('four_seas_gourmet_vintner_proprietor')) {
        unlocked.push({
          id: 'ach_v19_oak_barrel_vintage_cellarer',
          title: '四海食神与佳酿名庄主',
          desc: '修葺防雨酒楼呈奉百味佳肴与橡木桶陈酿，炉畔爱宠相伴、高朋满座。',
          icon: ICON_KEYS.CHALICE
        });
      }
      if (vocSet.has('pelagic_caravel_captain')) {
        unlocked.push({
          id: 'ach_v19_set_sail_whitegull_bay',
          title: '破浪远洋船长',
          desc: '掌舵卡拉维尔帆船巡航外海八岛，载归海风云杉良材与沉船古珍。',
          icon: ICON_KEYS.BOOT
        });
      }
      if (vocSet.has('celestial_wandering_bard_virtuoso')) {
        unlocked.push({
          id: 'ach_v19_tavern_thirty_six_ballads',
          title: '天籁巡游诗人',
          desc: '通晓十二种传世乐器，与同伴将三十六曲风谣海歌奏响九十六城。',
          icon: ICON_KEYS.SCROLL
        });
      }
      if (vocSet.has('hundred_forged_smith_underdark_envoy')) {
        unlocked.push({
          id: 'ach_v19_blast_furnace_hundred_steel',
          title: '百炼神匠与地底和平使节',
          desc: '高炉冶矿百炼传世神兵，并与地下荧光蕈林及暗河集市缔结无言深谊。',
          icon: ICON_KEYS.SWORD
        });
      }
      if (vocSet.has('four_peers_coop_fellowship_chronicler')) {
        unlocked.push({
          id: 'ach_v19_fellowship_same_deck_voyagers',
          title: '四端同袍共舟人',
          desc: '与同行挚友同舟升帆、共席分餐、合奏曲谱，将联机情谊载入史册。',
          icon: ICON_KEYS.SHIELD
        });
      }
    }

    return unlocked;
  }

  _resolveCompletedSagaMetrics(state = {}) {
    const flags = state.worldFlags || {};
    const allTwelveIds = [
      'saga_01_golden_country_chef',
      'saga_02_otherworlder_hoshino_pocketwatch',
      'saga_03_living_armor_old_veteran',
      'saga_04_greysail_mimic_smuggling_case',
      'saga_05_petrified_gorge_cockatrice_mirror',
      'saga_06_dullahan_seventh_general_oath',
      'saga_07_mandrake_midnight_choir_earmuffs',
      'saga_08_almiraj_courier_camel_blizzard_rescue',
      'saga_09_slime_aqueduct_purification_project',
      'saga_10_dungeon_cleaner_unmovable_brick_cipher',
      'saga_11_sky_island_dragon_recipe_griffon_knight',
      'saga_12_four_companions_campfire_hotpot_memories'
    ];
    const done = new Set(Array.isArray(state.completedSagaIds) ? state.completedSagaIds : []);
    if (state.sagaSnapshot?.threads && typeof state.sagaSnapshot.threads === 'object') {
      for (const [tid, tObj] of Object.entries(state.sagaSnapshot.threads)) {
        if (tObj?.completed) done.add(tid);
      }
    }
    for (const tid of allTwelveIds) {
      if (flags[`${tid}_completed`] || flags[tid]) done.add(tid);
    }
    return {
      completedIds: Array.from(done),
      completedCount: done.size,
      totalCount: allTwelveIds.length
    };
  }

  _resolveGuildRankChronicleProfile(rawRankCode = 'B') {
    const code = String(rawRankCode || 'B').trim().toUpperCase();
    if (code === 'SSS' || code === 'SS' || code === 'S') {
      return {
        rankCode: code,
        metalNameZh: '山铜',
        hallHonorZh:
          `灰星冒险者公会总厅特以天外陨铁掺火山赤铜为你熔铸了至高【${code}阶山铜传奇铭牌】，与开会祖师之剑并列悬于圆拱正殿，凡后世接取深渊级委托的小队皆须仰望致意`
      };
    }
    if (code === 'A') {
      return {
        rankCode: 'A',
        metalNameZh: '秘银',
        hallHonorZh:
          '灰星冒险者公会总厅向你颁授流转寒星清辉的【A阶秘银导师铭牌】，四国分舵皆为你的小队保留永久免资鉴定与首席狮鹫航线席位'
      };
    }
    if (code === 'B') {
      return {
        rankCode: 'B',
        metalNameZh: '耀金',
        hallHonorZh:
          '灰星冒险者公会为你镌刻重槌錾花的【B阶耀金柱石铭牌】，每逢新晋冒险者注册宣誓，看板娘都会指着你的卷宗讲述从一纸铁矿催货单起步的传奇'
      };
    }
    if (code === 'C') {
      return {
        rankCode: 'C',
        metalNameZh: '精银',
        hallHonorZh:
          '灰星冒险者公会为你换发澄澈如镜的【C阶精银中坚铭牌】，你的小队名号成为南北商帮雇请护卫时最令人安心的金字招牌'
      };
    }
    if (code === 'D') {
      return {
        rankCode: 'D',
        metalNameZh: '青铜',
        hallHonorZh:
          '灰星冒险者公会为你授记古朴厚重的【D阶青铜砥柱铭牌】，见证一支低调务实的边疆小队如何在暗流中默默托住整座河谷'
      };
    }
    return {
      rankCode: code || 'F',
      metalNameZh: '灰铁',
      hallHonorZh:
        `你始终未曾刻意追逐公会虚衔，腰间那枚磨得发亮的【${code || 'F'}阶灰铁初心铭牌】反倒成了酒馆歌谣里“大隐无名破局者”最潇洒的注脚`
    };
  }

  _buildLabyrinthEcologyAndGoldenCountryChapter(state, branchId) {
    const flags = state.worldFlags || {};
    const cookedCount = Array.isArray(state.cookedDishes)
      ? state.cookedDishes.length
      : Number(state.monsterDishesCookedCount ?? 0);
    const overhunted = Boolean(
      flags.labyrinth_overhunted_collapse ||
      flags.dungeon_ecology_ravaged ||
      state.labyrinthEcologyMode === 'overhunted' ||
      Number(state.labyrinthOverhuntScore || 0) >= 60
    );
    const gourmetBalanced =
      !overhunted &&
      Boolean(
        flags.saga_01_sustainable_foraging ||
        flags.saga_01_golden_country_chef_completed ||
        flags.lore_saga01_golden_country_almanac_read ||
        flags.isekai_echo_senshi_ironpot_blessing ||
        flags.isekai_echo_raymond_herbal_reunion_unlocked ||
        cookedCount >= 2
      );

    const goldenCountrySaved = Boolean(
      !overhunted &&
      (flags.saga_01_golden_country_chef_completed ||
        flags.world_golden_country_saved ||
        flags.isekai_echo_thio_golden_orchard_covenant ||
        gourmetBalanced)
    );
    const knightsUnpetrified = Boolean(
      flags.saga_05_petrified_gorge_cockatrice_mirror_completed ||
      flags.world_emerald_knights_restored ||
      flags.isekai_echo_tobias_polarization_mastery
    );
    const dullahanRedeemed = Boolean(
      flags.saga_06_dullahan_seventh_general_oath_completed ||
      flags.world_caius_paladin_honor_restored ||
      flags.isekai_echo_caius_century_vigil_fulfilled
    );
    const dullahanSlainBrutally = Boolean(flags.dullahan_slain_without_insignia && !dullahanRedeemed);
    const rolandHonored = Boolean(
      flags.saga_03_living_armor_old_veteran_completed ||
      flags.world_roland_gate_sanctuary_lit ||
      flags.isekai_echo_margaret_peaceful_hearth
    );

    const paragraphs = [];

    // 1. Ecological Balance Cooking vs Reckless Overhunting
    if (overhunted) {
      paragraphs.push(
        '裂冠地脉虽随终局战火暂时平息，地下迷宫一至五层却因掠夺式的竭泽滥杀付出了沉重代价。被斩尽菌根的走路菇与授粉巨蝠群落久久难以复原，失却翠玉史莱姆净化的地下暗河一度泛起酸涩浊沫，狂躁的清道夫营造魔像封死了多处坍塌回廊。矮人料理师芙兰不得不携着铁锅退守深层泉眼，用了整整十年光阴补种菌床，方才勉强止住地下生态链的枯竭。'
      );
    } else if (gourmetBalanced) {
      paragraphs.push(
        '遵循“手撕不洗、留根放归、取之有度”的“地下料理”共生厨道，这片曾被地上世人视作畏途的六层地下大迷宫迎来了前所未有的生态繁荣。二层暗河水车屋的橡木叶轮日夜欢唱，矮人厨师芙兰与复爵正名的前御厨长雷蒙·金勺将合著的《百味魔物本草》刊行四国；三层格鲁姆的石窑奶酪麦饼香飘十里，一层四十口古染坊陶缸里的翠玉史莱姆更将王都与灰港的暗渠滤得澄澈如镜，彻底改写了人类与迷宫生灵相处的千年成见。'
      );
    } else {
      paragraphs.push(
        '深渊震颤平息之后，层层叠叠的地下生态迷宫重归静谧而旺盛的自然循环。二层暗河水车屋依旧为饥寒交迫的探险者留着一口滚烫浓汤，清道夫硅虫与营造魔像日夜修补着三百年前沉降的古老拱廊，让地底的微光苔原与地上的四季风霜维持着微妙而安宁的呼吸默契。'
      );
    }

    // 2. Sunken Golden Country & Petrified Gorge Knights
    if (goldenCountrySaved && knightsUnpetrified) {
      paragraphs.push(
        '【沉没黄金乡与翡翠石化西谷】第五层琥珀色辉光苔藓穹顶下，三百年前整体缓降的黄金乡田庄正式借北坡升降井与向阳河湾农庄互通有无，耐寒抗饥的金穗冬麦种救活了无数高寒边村；而在地表翡翠西谷，盲眼银镜匠托比亚斯以水银右旋偏振凹面镜配薇薇安女巫的蜂蜜红茶曼德拉原浆，令高文爵士等十二名石化橡盾骑士悉数破壳新生，古林与地底两处失落家园同沐春风。'
      );
    } else if (goldenCountrySaved) {
      paragraphs.push(
        '【沉没黄金乡】第五层辉光穹顶下的金穗麦浪与百年金苹果林安然渡过了终局地脉余波。守园人提奥与雷蒙总厨在石砌大烤炉前招待往来行商，让三百年前沉入地底的旧王畿烟火化作了庇护边疆荒年的地下粮仓。'
      );
    } else if (knightsUnpetrified) {
      paragraphs.push(
        '【石化峡谷新生】盲眼银镜匠托比亚斯在迷宫三层磨砺四十年的水银凹面镜终成大功，右旋偏振光束洗去了高文队长等十二名年轻骑士身上的灰白硅壳，翡翠林环自此列装偏振镜盾，再无生灵枉碎于石化迷雾。'
      );
    } else {
      paragraphs.push(
        '【深层田庄与古谷石影】第五层沉没黄金乡的庄民依旧在辉光苔藓下默默耕守着先祖麦田；而三层玻璃坊内的盲眼银镜匠托比亚斯仍每日凭指尖打磨凹面水银镜片，等待后世有缘人携温柔曼德拉药露将西谷石像唤醒。'
      );
    }

    // 3. Headless Dullahan Caius & 4th-Floor Living Armor Veteran Roland
    if (dullahanRedeemed) {
      paragraphs.push(
        `【白百合圣剑石座与东廊橡叶门】古战场破晓的换防钟声彻底洗刷了“魔王军第七干部杜拉汉”的百年奇冤——白百合圣骑士团长凯乌斯在听见“守夜已毕，晨曦归来”后化作漫天银白花瓣安息，圣剑石座绽放的恒久光耀令十里荒原亡灵绝迹${rolandHonored ? '；迷宫四层东廊亦立起“罗兰橡叶门”长明风灯，麦风村玛格丽特婆婆摩挲着失而复得的银婚戒，微笑着把新织的厚羊毛袜送给每一代换防新兵。' : '，沉钟修道院亦将五层《封门誓书》奉入正殿永世传颂。'}`
      );
    } else if (dullahanSlainBrutally) {
      paragraphs.push(
        '【断剑冢的雨夜余憾】荒原上的无头黑甲统帅虽在激战中轰然倒下，可老守墓人约克拾起残甲内跌落的白百合圣徽时却老泪纵横——世人直到战后清点五层沉没礼拜堂遗卷方才惊觉，那位被当成魔王干部讨伐的无头骑士竟是百年前自断生路封死魔渊的凯乌斯大团长，唯余雨夜石座上一声迟来的叹息。'
      );
    } else {
      paragraphs.push(
        rolandHonored
          ? '【四层罗兰橡叶门与荒原守碑影】麦风村玛格丽特婆婆终于盼回了四层独臂守门甲内珍藏四十年的银婚戒与绝笔家书；而在古战场断剑冢，每逢秋雨淅沥，那尊擦拭白百合石座的无头黑甲骑士亦因深渊怨瘴消退而渐归平静。'
          : '【地下古哨与荒原石座】随着裂冠深渊魔气消弭，四层东廊佩缺角橡叶肩章的旧铠甲与断剑冢雨夜守碑的无头骑士皆卸下了紧绷敌意，化作守望地底与荒原交界的静默丰碑。'
      );
    }

    if (branchId === CROWN_FATE_BRANCHES.SHATTER_CROWN && !overhunted) {
      paragraphs.push(
        '尤为庆幸的是，尽管你在北山炸毁裂冠掀起了剧烈震波，初代营造司巴尔萨泽的自愈蜂巢拱网与星野先贤的阻尼锚仍稳稳托住了下方各层沉没民居——四层旅舍厨房那口双格鸳鸯铸铁锅里，红白高汤甚至未曾溅出半滴。'
      );
    }

    return {
      id: 'chapter_labyrinth_ecology_and_golden_country',
      chapterNumber: '第八幕',
      title: '第八幕：黄金乡的新生',
      epigraph: '“迷宫从非死寂的坟场；只要铁锅尚温、留根三分，百丈地底亦能长出金黄麦浪。”',
      crestSvg: EPILOGUE_CREST_SVGS.crest_golden_country_cauldron,
      paragraphs
    };
  }

  _buildStarGateEchoAndAdventurerBalladChapter(state, branchId) {
    const flags = state.worldFlags || {};
    const sagaMetrics = this._resolveCompletedSagaMetrics(state);
    const rankProfile = this._resolveGuildRankChronicleProfile(
      state.guildRankCode || state.guildRank || state.partyStatus?.guildRankCode || 'B'
    );

    const hoshinoBeacon = Boolean(
      flags.hoshino_choice_harmonic_observatory_beacon ||
      state.hoshinoHexagramChoice === 'harmonic_observatory_beacon'
    );
    const hoshinoSealed = Boolean(
      flags.hoshino_choice_seal_summoning_forever ||
      flags.saga_02_otherworlder_hoshino_pocketwatch_completed ||
      flags.isekai_echo_hoshino_watch_reunited ||
      state.hoshinoHexagramChoice === 'seal_summoning_forever'
    );

    const paragraphs = [];

    // 1. Hoshino's 19-Jewel Pocketwatch & Hexagram Summoning Array Fate
    if (hoshinoBeacon) {
      paragraphs.push(
        '【异界星门回响与十九石怀表】在坠星观星台守碑人星野·观星司与精灵学者露妲的主持下，第六层沉没炼金塔与官道三十六座六芒石环被彻底剥离了强行撕裂界壁的召唤回路，改建为无害的“星界谐振天文灯塔”。那枚停在 1924 年雨夜十一点四十二分的无魔力机械星辰怀表在阻尼枢机上清脆走时，每逢冬至极光漫天，便向无垠晶壁系彼端那颗蔚蓝无魔力行星发出一束温柔的平安光脉冲——替三百年前放弃归乡、以粉笔算式救下长湾海岸的异界青年星野诚一，寄出了跨越三世纪的家书。'
      );
    } else if (hoshinoSealed) {
      paragraphs.push(
        '【无冕异界贤者碑与永禁召唤令】遵照第六层《归乡观测手札》遗愿，万邦学宫与坠星观星台联署颁下铁律：永久销毁旧王朝活人跨界召唤母本，将三十六座路畔六芒石环定为不可损毁的地壳稳固圣迹。那枚重新滴答走动的十九石机械怀表被供奉于“无冕异界贤者星野碑”前，向世世代代学徒昭示——真正的救世伟力从不在奴役异乡勇者，而在苍生守望相助的良知与理性。'
      );
    } else {
      paragraphs.push(
        '【路畔六芒石环的静默守护】尽管世人尚未尽数解开官道六芒石环上的粉笔微积分算符，但随着裂冠深渊平息，三百年前异界学者埋下的黄铜阻尼音叉终于卸下重荷，在铜砧鉴定司那枚无魔力机械怀表的微弱滴答声中，继续默默护佑着整条长湾断层的安稳。'
      );
    }

    // 2. Guild Metallic Plaque Rank (F~SSS)
    paragraphs.push(`【灰星公会金属铭牌荣光】${rankProfile.hallHonorZh}。每当暴雨初歇、新一批背着行囊的年轻人在碎石水车峡谷分舵推门而入，总要先在吧台点一份复刻自你们旅途的魔物套餐，听老酒客争论当年你们在四层鸳鸯铁锅里究竟是谁顺走了最后一只宝箱怪雪蟹钳。`);

    // 3. 12 Interconnected Sagas Convergence & Hundred-Year Bardic Finale
    const sagaCount = sagaMetrics.completedCount;
    const crownCoda =
      branchId === CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE
        ? '纵使高居黑曜王座的灰烬新君威严日重，这首带着蒜油、麦香与雨水温度的民间长歌，仍在每一座边城篝火旁自由传唱，替冷峻王权留住了一缕柔软的人间烟火。'
        : branchId === CROWN_FATE_BRANCHES.FORGE_GRAND_CONCORD
          ? '在十邦金印合纵开创的盛世长风里，这首融汇了地上四国与地底黄金乡百味悲欢的史诗，成了万邦节庆同席举杯时必唱的压轴礼赞。'
          : branchId === CROWN_FATE_BRANCHES.SHATTER_CROWN
            ? '再无古王朝裂冠悬于苍生头顶的崭新岁月里，凡人自己的锅铲、水银镜、双峰驼铃与怀表齿轮，谱写出了比任何神授王权都更绵长壮阔的纪元。'
            : '当守夜铜铃与磨坊水车在暮色中轻轻合鸣，那些散落在山海与迷宫深处的微小善举，终如星河汇海般照亮了往后百年的漫漫长夜。';

    if (sagaCount >= 9) {
      paragraphs.push(
        `【百味群像长诗的圆满收束】你在旅途中亲手串联并圆满收束了 ${sagaCount} 卷跨地域因果长线——从黄金乡御厨本草、异界星辰怀表、东廊守门空甲、灰港缉私宝箱，到西谷偏振银镜、白百合破晓换防、薇薇安红茶花房、雪山金角兔铃、王都净水史莱姆、营造师燕尾拱石、浮空古龙蜜炙乃至四同伴团圆鸳鸯锅，草蛇灰线伏脉千里，无一遗珠。游吟歌姬罗蕾莱以水晶八音盒五声旋律合着碎石驿诗人鲁特的琴弦，将这段群像传奇谱成十二章《灰星与铁锅交响诗》。${crownCoda}`
      );
    } else if (sagaCount >= 4) {
      paragraphs.push(
        `【草蛇灰线的百年传唱】旅途间由你亲手解开的 ${sagaCount} 卷人间奇缘在四国驿道与地下安全屋口耳相传。游吟歌姬罗蕾莱与碎石驿诗人鲁特将你们在篝火与迷宫壁炉旁留下的故事编入《四国百味行纪》，引得无数后辈冒险者不再只盯着魔物赏金，而是学着带上铁锅、蜂蜡耳罩与敬畏之心踏入未知的远方。${crownCoda}`
      );
    } else {
      paragraphs.push(
        `【未尽奇缘与远方炊烟】北山主线战火虽熄，地下迷宫各层沉没民居与四国边陲驿道间仍藏着诸多待解的草蛇灰线。游吟歌姬罗蕾莱拨动珍珠竖琴，将你们破局裂冠的背影唱入风中；而在暗河水车屋与黄金乡果园里，温热的铁锅依旧咕嘟作响，静候老友重逢之日。${crownCoda}`
      );
    }

    return {
      id: 'chapter_star_gate_echo_and_adventurer_ballad',
      chapterNumber: '第九幕',
      title: '第九幕：星门与百味传',
      epigraph: '“王冠终会化作尘土，唯有同锅共饮的热汤、守信百年的怀表与风中歌谣历久弥新。”',
      crestSvg: EPILOGUE_CREST_SVGS.crest_isekai_stargazer_hexagram,
      paragraphs
    };
  }

  _buildV19MortalHearthAndEightSeasChapter(state, branchId) {
    const plates = evaluateV19LivingWorldEchoes(state);
    const vocationCards = evaluateV19MortalVocationArchetypes(state);
    const fulfilledPlatesCount = plates.filter((p) => p.fulfilled).length;
    const fulfilledVocations = vocationCards.filter((v) => v.fulfilled);
    const primaryCrest =
      fulfilledVocations[0]?.crestSvg ||
      plates.find((p) => p.fulfilled)?.crestSvg ||
      EPILOGUE_CREST_SVGS.crest_riverside_tavern_proprietor;

    const paragraphs = [];
    if (fulfilledVocations.length > 0) {
      for (const voc of fulfilledVocations) {
        paragraphs.push(`【${voc.titleZh}】${voc.chronicleParagraphZh}`);
      }
    } else {
      paragraphs.push(
        '刀兵止息后的第一个春秋，四国九邦重拾久违的百工生计。纺车轻转、高炉鼓风、酒肆开坛、海港扬帆，凡俗人间的百业烟火在废墟之上悄然抽枝发芽。'
      );
    }

    for (const p of plates) {
      paragraphs.push(
        `【${p.titleZh}】${p.poeticLinesZh.join('')}（风物画卷：${p.microVoxelCompositionZh}）`
      );
    }

    const flags = state.worldFlags || {};
    const prisonRecordZh = state.citadelPrisonBountyAndBail?.judicialRecordStatusZh || '';
    if (flags.v19_citadel_bail_vindicated || prisonRecordZh === '案底已清' || prisonRecordZh === '劳役抵罪已销案') {
      paragraphs.push(
        '【王城铁栅清白卷宗】铁面典狱官雷恩亲手归档了加盖枢密火漆的清白令笺，昔日旅途误录的传票与官道悬赏俱成过眼笑谈，每逢你路过王城岗哨，卫兵皆肃立行礼相迎。'
      );
    }

    const epigraph =
      branchId === CROWN_FATE_BRANCHES.CLAIM_CINDER_THRONE
        ? '“王座高寒，幸有锦衣草木、陈酿琴音、远洋白帆与炉畔爱宠替人间留住暖意。”'
        : '“当战火归于史册，真正值得世代守望的，是纺车染缸、橡木陈酿、八海白帆与挚友同席的笑语。”';

    return {
      id: 'chapter_v19_hearth_sails_and_courtyard',
      chapterNumber: '第十幕',
      title: '第十幕：百业与帆影纪',
      epigraph,
      crestSvg: primaryCrest,
      fulfilledFootprintsCount: fulfilledPlatesCount,
      fulfilledVocationsCount: fulfilledVocations.length,
      v19MortalVocationCards: vocationCards,
      microVoxelPlates: plates,
      paragraphs
    };
  }

  /**
   * Build the complete Illustrated SVG Crest Campaign Finale & Epilogue Tapestry.
   */
  buildCampaignEpilogue(campaignState = {}) {
    const branchId = EndingChronicleBuilder.normalizeCrownBranch(
      campaignState.crownChoice || campaignState.endingBranch || campaignState.finaleChoice
    );
    const conspiracy = this._resolveConspiracy(campaignState);
    const branchMeta = CROWN_BRANCH_NARRATIVES[branchId];

    const seedCipher = String(campaignState.seed || this.defaultSeed);
    const heroName = String(campaignState.heroName || campaignState.party?.[0]?.name || '无名行商特使');
    const heroClass = String(campaignState.heroClass || campaignState.party?.[0]?.className || '边疆调查者');
    const daysElapsed = Math.max(1, Number(campaignState.dayCount || campaignState.daysElapsed || 1));
    const turnsFought = Math.max(0, Number(campaignState.turnsFought ?? campaignState.combatStats?.turnsFought ?? 14));
    const highestCrit = Math.max(0, Number(campaignState.highestCrit ?? campaignState.combatStats?.highestCrit ?? 18));
    const enemiesShovedOffCliffs = Math.max(
      0,
      Number(campaignState.enemiesShovedOffCliffs ?? campaignState.combatStats?.enemiesShovedOffCliffs ?? 2)
    );
    const cluesDeduced = Math.max(
      3,
      Number(
        campaignState.cluesDeduced ??
          campaignState.deductionBoard?.cluesFound?.length ??
          campaignState.discoveredExhibits?.length ??
          3
      )
    );
    const vignettesResolved = Math.max(
      0,
      Number(campaignState.vignettesResolved ?? campaignState.resolvedVignetteIds?.length ?? 0)
    );
    const sideQuestsCompleted = Math.max(
      0,
      Number(
        campaignState.sideQuestsCompleted ??
          (campaignState.sideQuests || []).filter((q) => q?.status === 'completed' || q?.completed).length
      )
    );
    const diplomacyMatrix = this._resolveFifteenPowerDiplomacy(campaignState);
    const treatiesSignedCount = Math.max(
      Number(campaignState.signedDiplomaticTreaties?.length || 0),
      Number(diplomacyMatrix?.activeTreaties?.length || 0)
    );
    const averageCivilProsperity = Number(diplomacyMatrix?.averageCivilProsperity ?? 62);
    const averageDarkDomainCorruption = Number(diplomacyMatrix?.averageDarkDomainCorruption ?? 68);
    const darkDomainsPurifiedCount = Number(diplomacyMatrix?.darkDomainsPurifiedCount ?? 0);

    const compQuestsObj = campaignState.companionPersonalQuests || {};
    const flagsObj = campaignState.worldFlags || {};
    const companionQuestsCompletedCount = [
      compQuestsObj.kallen_oathbreaker?.status === 'completed' || flagsObj.companion_kallen_quest_completed,
      compQuestsObj.serina_starash?.status === 'completed' || flagsObj.companion_serina_quest_completed,
      compQuestsObj.thorin_copperbeard?.status === 'completed' || flagsObj.companion_thorin_quest_completed,
      compQuestsObj.lyra_cindercandle?.status === 'completed' || flagsObj.companion_lyra_quest_completed
    ].filter(Boolean).length;

    const alliedFactionCount = Math.max(
      (campaignState.alliedFactions || []).length,
      treatiesSignedCount
    );

    const sagaMetrics = this._resolveCompletedSagaMetrics(campaignState);
    const guildRankProfile = this._resolveGuildRankChronicleProfile(
      campaignState.guildRankCode || campaignState.guildRank || 'B'
    );
    const labyrinthEcologicalHarmony = Boolean(
      !flagsObj.labyrinth_overhunted_collapse &&
      (flagsObj.saga_01_golden_country_chef_completed ||
        flagsObj.saga_01_sustainable_foraging ||
        flagsObj.saga_06_dullahan_seventh_general_oath_completed ||
        (Array.isArray(campaignState.cookedDishes) && campaignState.cookedDishes.length >= 2))
    );
    const hoshinoWatchResolved = Boolean(
      flagsObj.saga_02_otherworlder_hoshino_pocketwatch_completed ||
      flagsObj.isekai_echo_hoshino_watch_reunited ||
      flagsObj.hoshino_choice_seal_summoning_forever ||
      flagsObj.hoshino_choice_harmonic_observatory_beacon
    );

    const previewV19Vocations = evaluateV19MortalVocationArchetypes(campaignState);
    const fulfilledV19VocationIds = previewV19Vocations.filter((v) => v.fulfilled).map((v) => v.id);

    const rollStats = {
      seedCipher,
      conspiracyCodeName: conspiracy.codeName,
      antagonistDefeated: `${conspiracy.antagonistName}（${conspiracy.antagonistTitle}）`,
      heroName,
      heroClass,
      guildRankCode: guildRankProfile.rankCode,
      guildMetalNameZh: guildRankProfile.metalNameZh,
      daysElapsed,
      turnsFought,
      highestCrit,
      enemiesShovedOffCliffs,
      cluesDeduced,
      vignettesResolved,
      sideQuestsCompleted,
      alliedFactionCount,
      treatiesSignedCount,
      companionQuestsCompletedCount,
      completedSagasCount: sagaMetrics.completedCount,
      labyrinthEcologicalHarmony,
      hoshinoWatchResolved,
      averageCivilProsperity,
      averageDarkDomainCorruption,
      darkDomainsPurifiedCount,
      fulfilledV19VocationIds,
      fulfilledV19VocationsCount: fulfilledV19VocationIds.length
    };

    const achievementsUnlocked = Array.isArray(campaignState.achievementsUnlocked) && campaignState.achievementsUnlocked.length > 0
      ? campaignState.achievementsUnlocked
      : this._computeAchievements(rollStats, branchId);

    // Chapter 1: Fate of the Cinder Crown
    const chapter1 = {
      id: 'chapter_crown_fate',
      chapterNumber: '第一章',
      title: branchMeta.chapterTitle,
      epigraph: branchMeta.epigraph,
      crestSvg: branchMeta.crestSvg,
      paragraphs: [
        branchMeta.opening,
        branchMeta.conspiracyResolutions[conspiracy.id] || branchMeta.conspiracyResolutions.conspiracy_quicksilver_vessel,
        branchMeta.closing
      ]
    };

    // Chapter 2: Sword-Coast Frontier & Stonemill Gorge Aftermath
    const chapter2 = this._buildFrontierAftermathChapter(campaignState, branchId);

    // Chapter 3: Classic Four-Faction Balance
    const chapter3 = this._buildFactionBalanceChapter(campaignState, branchId);

    // Chapter 4: Six Neutral Confederations, 15-Power Treaties & Floating Ruins
    const chapter4Neutral = this._buildNeutralConfederationsAndFloatingRuinsChapter(
      campaignState,
      branchId,
      diplomacyMatrix
    );

    // Chapter 5: Five Dark-Domain Purification vs Corruption Chronicle
    const chapter5DarkDomains = this._buildDarkDomainPurificationChapter(
      campaignState,
      branchId,
      diplomacyMatrix
    );

    // Chapter 6: Companion Personal Quest Culminations & Destinies
    const chapter6Companions = this._buildCompanionDestiniesChapter(campaignState, branchId);

    // Chapter 7: Campaign Roll of Honor
    const chapter7Honor = {
      id: 'chapter_roll_of_honor',
      chapterNumber: '第七章',
      title: '第七章：灰烬荣光名录',
      epigraph: '“骰落无悔，血火成碑——谨以秘银与松烟录此一役之始末。”',
      crestSvg: EPILOGUE_CREST_SVGS.crest_roll_of_honor,
      paragraphs: [
        `战役世界铭文【${seedCipher}】已归入四国编年史。自${heroName}（${heroClass}）踏入碎石水车峡谷冷雨之日起，历时 ${daysElapsed} 昼夜，于字里行间勘破【${conspiracy.codeName}】之黑幕，终在裂冠深渊圣堂讨平${conspiracy.antagonistTitle}${conspiracy.antagonistName}。`,
        `此役共历战术交锋 ${turnsFought} 回合，最高单次重击达 ${highestCrit} 点伤害，借断崖地形推撞坠渊强敌 ${enemiesShovedOffCliffs} 名；推演板共录得互证铁证 ${cluesDeduced} 宗，缔结大陆盟契 ${treatiesSignedCount} 项，十邦平均繁荣度达 ${averageCivilProsperity}%，五大暗域腐化均值压制至 ${averageDarkDomainCorruption}%，圆满收束同伴羁绊长线 ${companionQuestsCompletedCount} 条，解锁战役勋章 ${achievementsUnlocked.length} 枚。`
      ],
      telemetry: rollStats,
      achievementsUnlocked
    };

    // Act 8: Subterranean Ecological Labyrinth & Rebirth of the Sunken Golden Country
    const chapter8Labyrinth = this._buildLabyrinthEcologyAndGoldenCountryChapter(
      campaignState,
      branchId
    );

    // Act 9: Otherworldly Star-Gate Echo & Adventurer's Hundred-Flavors Legend
    const chapter9StarGate = this._buildStarGateEchoAndAdventurerBalladChapter(
      campaignState,
      branchId
    );

    // Act 10 (V19): Leased Streetlights, Eight-Seas Sails, Myconid Dark-River & Year-End Courtyard Hearth
    const chapter10V19Footprints = this._buildV19MortalHearthAndEightSeasChapter(
      campaignState,
      branchId
    );

    const chapters = [
      chapter1,
      chapter2,
      chapter3,
      chapter4Neutral,
      chapter5DarkDomains,
      chapter6Companions,
      chapter7Honor,
      chapter8Labyrinth,
      chapter9StarGate,
      chapter10V19Footprints
    ];

    const dimensionMap = {
      chapter_crown_fate: 'crown_destiny',
      chapter_frontier_aftermath: 'kingdom_frontier_prosperity',
      chapter_faction_balance: 'regional_faction_balance',
      chapter_neutral_confederations_and_sky_ruins: 'neutral_confederation_covenants',
      chapter_dark_domain_purification: 'dark_domain_purification',
      chapter_companion_destinies: 'companion_personal_arcs',
      chapter_roll_of_honor: 'campaign_roll_of_honor',
      chapter_labyrinth_ecology_and_golden_country: 'labyrinth_ecology_and_golden_country',
      chapter_star_gate_echo_and_adventurer_ballad: 'isekai_stargate_and_guild_legend',
      chapter_v19_hearth_sails_and_courtyard: 'v19_hearth_sails_and_mortal_footprints'
    };

    const endingSlides = chapters.map((ch, idx) => ({
      slideIndex: idx + 1,
      slideId: `slide_${ch.id}`,
      chapterId: ch.id,
      dimension: dimensionMap[ch.id] || 'chronicle',
      chapterNumber: ch.chapterNumber,
      title: ch.title,
      epigraph: ch.epigraph,
      crestSvg: ch.crestSvg,
      narrationParagraphs: [...ch.paragraphs],
      microVoxelPlates: ch.microVoxelPlates ? [...ch.microVoxelPlates] : null,
      worldMetrics: {
        treatiesSignedCount,
        averageCivilProsperity,
        averageDarkDomainCorruption,
        darkDomainsPurifiedCount,
        companionQuestsCompletedCount
      }
    }));

    return {
      campaignTitle: '《烬冠之门》编年终卷',
      seedCipher,
      crownBranchId: branchId,
      crownBranchTitle: CROWN_FINALE_CHOICES.find((c) => c.id === branchId)?.title || '重铸镇渊封印',
      conspiracyId: conspiracy.id,
      conspiracyCodeName: conspiracy.codeName,
      heroName,
      heroClass,
      chapters,
      endingSlides,
      v19EpilogueDioramaPlates: chapter10V19Footprints.microVoxelPlates,
      v19MortalVocationCards: chapter10V19Footprints.v19MortalVocationCards,
      v19FulfilledVocationsCount: chapter10V19Footprints.fulfilledVocationsCount,
      fifteenPowerDiplomacySummary: diplomacyMatrix
        ? {
            treatiesSignedCount,
            averageCivilProsperity,
            averageDarkDomainCorruption,
            darkDomainsPurifiedCount,
            unlockedHeirloomCount: diplomacyMatrix.unlockedHeirlooms?.length || 0
          }
        : null,
      rollOfHonor: {
        ...rollStats,
        achievementsUnlocked
      }
    };
  }
}

/**
 * Top-level convenience entrypoint for building the reactive multi-chapter campaign epilogue.
 */
export function buildCampaignEpilogue(campaignState = {}) {
  const builder = new EndingChronicleBuilder(campaignState?.seed || 'CINDER-7042-GORGE');
  return builder.buildCampaignEpilogue(campaignState);
}
