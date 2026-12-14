/**
 * src/quests/MultiStageQuestChainsB.js
 * 《烬冠之门》(Chronicles of the Cinder Crown)
 * Group B: 10 Deep Multi-Stage Interlocking Wilderness, Underdark & Arcane Quest Chains (40 Playable Stages)
 *
 * Anchored across 沉钟修道院遗迹, 星陨观星高塔, 翠环德鲁伊林间圣所, 幽暗天坑蕈人聚落,
 * 黑帆走私者水洞, 古战场断剑冢, 霜脊巨魔冰窟, and 裂冠深渊圣堂.
 * Pure ES Module — Authentic Baldur's Gate 3 / Forgotten Realms Dark-Fantasy Literary Chinese.
 * Strictly ZERO Unicode emojis and ZERO narrator-prefix tags.
 */

import {
  QuestChainGraphBase,
  GLOBAL_CONTENT_REGISTRY
} from '../registry/PolymorphicBaseClasses.js';

import {
  DIPLOMATIC_TREATY_TYPES
} from '../factions/FactionTerritoriesAndDiplomacy.js';

/**
 * Bespoke Relics & Tactical Items Unlocked Exclusively via Group B Wilderness, Underdark & Arcane Chains
 */
export const QUEST_GROUP_B_RELICS = Object.freeze({
  relic_heartwood_wildshape_totem: {
    id: 'relic_heartwood_wildshape_totem',
    name: '《翠环古橡荒野图腾》',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_heal',
    stat: '德鲁伊荒野形态次数 +1；变形获 12 点树肤临时生命并免疫毒素',
    lore: '净除银汞毒泪后的千年母树心材雕就，琥珀木纹流转温润生机，握之可闻秋橡林冠呼吸。'
  },
  relic_bronze_wyrm_stormscale: {
    id: 'relic_bronze_wyrm_stormscale',
    name: '《霜脊青铜幼龙雷鳞符》',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_lightning',
    stat: '获得闪电伤害抗性；施展雷电或塑能法术额外附加 1d6 点闪电伤害',
    lore: '初生青铜幼龙破壳时赠予恩人的首片胸鳞，鳞缘跃动着永不熄灭的蔚蓝电弧。'
  },
  relic_gith_silver_tuning_shard: {
    id: 'relic_gith_silver_tuning_shard',
    name: '《星界银剑调律残片》',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_sword',
    stat: '获得心灵伤害抗性；近战或法术命中异界灵体额外附加 1d6 点心灵伤害',
    lore: '自星界快船与审判水牢夺回的吉斯银剑断刃，轻弹刃脊可斩断篡位灵体的凭依丝线。'
  },
  relic_floating_astrolabe_prism: {
    id: 'relic_floating_astrolabe_prism',
    name: '《浮空星环折法天球晶》',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_fireball',
    stat: '奥术检定 +3，法术攻击命中 +2，施展塑能法术忽略半身掩护',
    lore: '自上古浮空星环残岛核心摘取的纯净星界折光晶，内映云顶浑天转仪十二星宫轨迹。'
  },
  relic_silent_bell_alembic_phylactery: {
    id: 'relic_silent_bell_alembic_phylactery',
    name: '《无舌净魂百草香囊》',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_chalice',
    stat: '医术与宗教检定 +2，全队免疫瘟疫尸瘴，治疗真言额外附加 1d4 生命',
    lore: '莱拉以无舌铜铃碎片与迷雾草泽蒸汽冷凝百草露封制的护身香囊，暗夜微温不息。'
  },
  relic_skyroot_griffon_feather_mantle: {
    id: 'relic_skyroot_griffon_feather_mantle',
    name: '《悬空母树狮鹫风羽氅》',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_boot',
    stat: '自然与驯兽检定 +2，免受坠落伤害，高处远程与法术伤害 +2',
    lore: '古橡翡翠母树浮空根脉与皇家狮鹫金羽编织的轻盈披肩，立于峭壁如履平云。'
  },
  relic_grand_concord_golden_seal: {
    id: 'relic_grand_concord_golden_seal',
    name: '《万邦合纵金印宪章》',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_crown',
    stat: '全魅力检定 +3，全队先攻 +2，对五大暗域军团首领伤害 +1d6',
    lore: '加盖四大王国与六大中立盟邦十方鲜红火漆金印的合纵盟书，象征大陆万众一心之誓。'
  },
  relic_hermit_mimic_customs_seal_lock: {
    id: 'relic_hermit_mimic_customs_seal_lock',
    name: '《四国税库活锁宝箱怪铜铃契》',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_chest',
    stat: '巧手与调查检定 +3，开启机关锁箱免触发陷阱，商埠金币收益 +20%',
    lore: '灰港海事庭授予破案功臣的驯化小宝箱怪饲主铜哨与火漆印牌，吹哨可唤拟态甲壳识别真伪暗格。'
  },
  relic_mistfen_beeswax_choir_earmuffs: {
    id: 'relic_mistfen_beeswax_choir_earmuffs',
    name: '《薇薇安双层蜂蜡绵羊隔音冠》',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_heal',
    stat: '免疫雷鸣音波致晕与魅惑魔音，医术与察觉检定 +2',
    lore: '依迷宫三层玻璃花房女巫手札压制的双层蜂蜡夹心绵羊绒护耳，可将致命尖叫滤为轻柔雨声。'
  },
  relic_tobias_polarized_quicksilver_aegis: {
    id: 'relic_tobias_polarized_quicksilver_aegis',
    name: '《托比亚斯偏振水银破石镜盾》',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_shield',
    stat: '免疫石化与目盲，AC +1，反射凝视类射线令施术者自受僵直',
    lore: '盲眼银镜匠托比亚斯以三寸曲率水银凹面镜镶嵌鸡蛇兽紫晶冠羽打磨而成的光学奇盾。'
  },
  relic_snowball_golden_carrot_mother_bell: {
    id: 'relic_snowball_golden_carrot_mother_bell',
    name: '《一角兔雪团金角与八斤青铜母铃》',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_boot',
    stat: '寒冷伤害减半，暴风雪与地下暗域行军不迷途，队伍驮载上限额外 +35kg',
    lore: '敕勒驼帮低频青铜副铃与荣誉一等信使一角兔“雪团”自然褪下的螺旋金角合编之风雪护符。'
  },
  relic_skyisle_draconic_honey_basting_slab: {
    id: 'relic_skyisle_draconic_honey_basting_slab',
    name: '《浮空古银龙封泥蜜炙秘碑》',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_fireball',
    stat: '营地烹饪全属性增益延长一倍，全队最大生命 +10，火焰抗性增强',
    lore: '镌刻古银龙巴哈姆万尺高空低沸点湿泥加压焖烤火候诀的玄武岩拓碑，犹带雷击松针岩蜜异香。'
  }
});

const RAW_QUEST_CHAINS_GROUP_B = [
  {
    id: 'chain_starfall_astrolabe',
    name: '《冬至裂星轨》',
    nameEn: 'The Winter-Solstice Rift Ephemeris',
    icon: 'icon_scroll',
    regionId: 'starfall_observatory',
    factionId: 'starfall_arcanists',
    recommendedLevel: 3,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_sunken_abbey_bell',
      'chain_gith_astral_anchor',
      'chain_sanctum_war_council'
    ],
    yieldsExhibitIds: ['clue_brass_astrolabe_ring', 'clue_violet_ash_phial'],
    tags: ['arcane', 'observatory', 'abbey', 'abyssal_crag', 'planar_breach'],
    lore: '星陨高塔浑天仪遭枢密院拆走赤纬齿环。赴沉钟修道院古环起出副午线铜环，于焦岩绝壁三角校星，锁定裂冠位面裂隙坐标。',
    startStageId: 'starfall_s1_broken_armillary',
    stages: [
      {
        id: 'starfall_s1_broken_armillary',
        title: '断环的黄铜浑天仪',
        settlementId: 'starfall_observatory',
        worldPos: { x: 248, z: -236 },
        npcSpeaker: '首席司辰官奥萝拉·星轨',
        propKind: 'stele',
        sceneText: '雪线之上的星陨穹顶寒风呼啸，三层黄铜浑天仪悬丝断裂。右掌缠血纱的司辰官奥萝拉指着主轴新锯口：枢密院稽查官强拆了冬至赤纬内环，令裂冠地底的位面裂口时刻无从测算。',
        choices: [
          {
            id: 'starfall_s1_c1_arcana_reconstruct',
            label: '逆推主轴秘银齿距与魔网偏角，复原内环赤纬基准数。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'starfall_s2_abbey_submeridian',
            setWorldFlags: ['starfall_declination_calculated', 'starfall_observatory_visited'],
            factionDeltas: { starfall_arcanists: 12, sunken_bell_abbey: 4 },
            xpReward: 135,
            goldReward: 30,
            itemRewardId: 'scroll_misty_step_lv2',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '炭笔推演出三组岁差方程，奥萝拉眸光骤亮，指引你赶赴西南沉钟修道院古环立石，起出建塔同模的副午线铜环。'
          },
          {
            id: 'starfall_s1_c2_highelf_starlore',
            label: '以银月星辰结社指诀轻叩中轴，唤醒晶格铭记的冬至星轨。',
            skill: null,
            dc: null,
            requiredTag: '[高等精灵]',
            nextStageId: 'starfall_s2_abbey_submeridian',
            setWorldFlags: ['starfall_declination_calculated', 'starfall_elven_harmonic_awakened'],
            factionDeltas: { starfall_arcanists: 15, sunken_bell_abbey: 5 },
            xpReward: 145,
            goldReward: 35,
            itemRewardId: 'scroll_misty_step_lv2',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '幽蓝星辉浮现双星交食虚影，引力畸变纤毫毕现。奥萝拉抚胸致敬，奉上开启沉钟修道院立石暗格的星钥拓片。'
          },
          {
            id: 'starfall_s1_c3_perception_censor_trail',
            label: '勘验石阶灰蜡滴痕与排风管缝，搜寻未及销毁的校星底稿。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'starfall_s2_abbey_submeridian',
            setWorldFlags: ['starfall_censor_ash_recovered', 'starfall_observatory_visited'],
            factionDeltas: { starfall_arcanists: 10, border_wardens: 5 },
            xpReward: 125,
            goldReward: 28,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你自铜管夹缝摸出半张焦边星表，上批密令：沉钟古环存有第二基准环，须在冬至前派银羽卫销毁！'
          },
          {
            id: 'starfall_s1_c4_wizard_weave_plumb',
            label: '悬垂奥术铅锤测定魔网湍流，直接锁定位面引力源方位角。',
            skill: null,
            dc: null,
            requiredTag: '[法师]',
            nextStageId: 'starfall_s2_abbey_submeridian',
            setWorldFlags: ['starfall_declination_calculated', 'starfall_weave_vector_logged'],
            factionDeltas: { starfall_arcanists: 14 },
            xpReward: 140,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '铅锤向西北焦岩深渊偏斜三度半！奥萝拉倒吸凉气，嘱你速赴沉钟修道院取回副午线铜环完成双点测绘。'
          }
        ]
      },
      {
        id: 'starfall_s2_abbey_submeridian',
        title: '苔石立环的副午线',
        settlementId: 'anchor_sunken_abbey',
        worldPos: { x: -172, z: 138 },
        npcSpeaker: '守石修士安布罗斯',
        propKind: 'shrine',
        sceneText: '沉钟修道院河湾浅水浸着七座星宿花岗立石。老修士安布罗斯提灯颤立在两具刚遭割喉的盗掘尸旁，泥水斜插暗银防水弩箭——浓雾芦苇间仍有灭口弩手潜伏！',
        choices: [
          {
            id: 'starfall_s2_c1_religion_stone_cipher',
            label: '按古守夜冬至七星序位踏水行步，无声旋开晷心石匣。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: 'starfall_s3_dome_harmonic_sync',
            setWorldFlags: ['abbey_meridian_ring_recovered'],
            factionDeltas: { sunken_bell_abbey: 12, starfall_arcanists: 8 },
            xpReward: 145,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: [],
            outcomeText: '水下机括轻响滑开，你自油布套内取出完好的《刻有裂冠坐标的黄铜星盘轮》，未惊暗哨便退回高塔。'
          },
          {
            id: 'starfall_s2_c2_perception_countersnipe',
            label: '借水面灯影揪出芦苇坡上的银羽暗哨，清剿伏兵夺回星盘轮。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'starfall_s3_dome_harmonic_sync',
            setWorldFlags: ['abbey_meridian_ring_recovered', 'abbey_silverfletch_ambush_crushed'],
            factionDeltas: { border_wardens: 10, sunken_bell_abbey: 8 },
            xpReward: 160,
            goldReward: 48,
            itemRewardId: 'bell_ward_copper_ring',
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: ['false_seal_pikeman', 'sanctum_quicksilver_acolyte'],
            outcomeText: '你喝破藏身处击溃伏兵，自晷石暗匣起出《刻有裂冠坐标的黄铜星盘轮》，安布罗斯赠你退魔铜戒携归星塔。'
          },
          {
            id: 'starfall_s2_c3_cleric_consecrated_mist',
            label: '诵念守夜净雾祷言升起白雾遮蔽视线，安全启出石龛圣器。',
            skill: null,
            dc: null,
            requiredTag: '[牧师]',
            nextStageId: 'starfall_s3_dome_harmonic_sync',
            setWorldFlags: ['abbey_meridian_ring_recovered', 'abbey_stones_blessed'],
            factionDeltas: { sunken_bell_abbey: 15, starfall_arcanists: 6 },
            xpReward: 150,
            goldReward: 36,
            itemRewardId: 'bell_ward_copper_ring',
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: [],
            outcomeText: '乳白圣雾翻涌挡下冷箭，安布罗斯助你旋开石龛，将《刻有裂冠坐标的黄铜星盘轮》郑重交你带返星陨高塔。'
          }
        ]
      },
      {
        id: 'starfall_s3_dome_harmonic_sync',
        title: '双环咬合的紫焰焦距',
        settlementId: 'starfall_observatory',
        worldPos: { x: 250, z: -234 },
        npcSpeaker: '首席司辰官奥萝拉·星轨',
        propKind: 'brazier',
        sceneText: '重返星陨高塔，铅灰云涡撕裂夜空。副午线铜环嵌入主轴旋转，每扫过北方焦岩便迸出刺骨淡紫冷焰，石台剧震——必须在轴承炸裂前将视准星束投向裂冠外崖！',
        choices: [
          {
            id: 'starfall_s3_c1_arcana_dampen_surge',
            label: '将水银配重球拨入反向谐振槽，导流紫焰冷能化作稳定星束。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'starfall_s4_abyssal_crag_lock',
            setWorldFlags: ['astrolabe_beam_projected'],
            factionDeltas: { starfall_arcanists: 14 },
            xpReward: 155,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: [],
            outcomeText: '金属啸叫收束为笔直幽蓝星芒，直刺北方裂冠绝壁！你刮下轴上《冷焰紫灰玻璃管》，疾赴焦岩观测桩。'
          },
          {
            id: 'starfall_s3_c2_tiefling_hellfire_counter',
            label: '凭炼狱血脉无视魔焰严寒，徒手摁住赤纬铜环强扣卡榫。',
            skill: null,
            dc: null,
            requiredTag: '[提夫林]',
            nextStageId: 'starfall_s4_abyssal_crag_lock',
            setWorldFlags: ['astrolabe_beam_projected', 'tiefling_coldflame_tempered'],
            factionDeltas: { starfall_arcanists: 12, cinder_crown_cabal: 5 },
            xpReward: 160,
            goldReward: 42,
            itemRewardId: null,
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: [],
            outcomeText: '炼狱余温压服星界冷焰，卡榫轰然落锁，校准星束精准钉上北方焦岩山脊，你亦收妥一管《冷焰紫灰玻璃管》。'
          },
          {
            id: 'starfall_s3_c3_athletics_brake_lever',
            label: '与奥萝拉合力压死千斤铸铁制动杆，硬顶位面潮汐反冲力。',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'starfall_s4_abyssal_crag_lock',
            setWorldFlags: ['astrolabe_beam_projected'],
            factionDeltas: { starfall_arcanists: 10, border_wardens: 5 },
            xpReward: 145,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: [],
            outcomeText: '铸铁齿条火星四溅咬死末格，顶冠水晶体射出凝实星柱直指裂冠外崖，你收起《冷焰紫灰玻璃管》北上校星。'
          }
        ]
      },
      {
        id: 'starfall_s4_abyssal_crag_lock',
        title: '焦岩崖顶的裂界准星',
        settlementId: 'anchor_abyss_cathedral',
        worldPos: { x: -38, z: -292 },
        npcSpeaker: '星陨观测师塞德里克',
        propKind: 'stele',
        sceneText: '焦岩高地硫风卷雪，星塔幽蓝光束正落古测地尖碑。俯瞰深渊，裂冠圣堂外环三座黑曜方尖塔撑起遮目幻雾——观测师塞德里克架妥六分仪，请你定夺破阵方略。',
        choices: [
          {
            id: 'starfall_s4_c1_arcana_shatter_veil',
            label: '调转尖碑棱镜，引星陨光束直接烧穿圣堂外环的幻雾迷锁。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'starfall_breach_triangulated',
              'sanctum_illusion_veil_pierced',
              'starfall_arcanists_allied'
            ],
            factionDeltas: { starfall_arcanists: 18, sunken_bell_abbey: 10 },
            xpReward: 220,
            goldReward: 95,
            itemRewardId: 'starash_channeling_staff',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte'],
            outcomeText: '白炽星束刺破雾海，黑曜塔顶幻术符文接连爆裂！击退巡逻司祭后，星陨高塔奉上《星灰导流法杖》，立约决战远程轰击。'
          },
          {
            id: 'starfall_s4_c2_wizard_harmonic_seal',
            label: '将裂隙共振参数烙入法术书与星塔大阵，迟滞敌方深渊传送门。',
            skill: null,
            dc: null,
            requiredTag: '[法师]',
            nextStageId: null,
            setWorldFlags: [
              'starfall_breach_triangulated',
              'abyssal_rift_harmonic_jammed',
              'starfall_arcanists_allied'
            ],
            factionDeltas: { starfall_arcanists: 22, wayfarer_guild: 6 },
            xpReward: 230,
            goldReward: 90,
            itemRewardId: 'starweave_arcanist_vestment',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '反制几何彻底锁死冬至星界相位，主祭召唤异界援军之计被釜底抽薪！塞德里克敬献秘宝《星织奥术师长袍》。'
          },
          {
            id: 'starfall_s4_c3_insight_cabal_intercept',
            label: '留存幻雾避免惊动守军，秘密测绘三座黑曜塔死角供联军奇袭。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'starfall_breach_triangulated',
              'sanctum_pylon_blindspots_mapped',
              'starfall_arcanists_allied'
            ],
            factionDeltas: { border_wardens: 15, starfall_arcanists: 14 },
            xpReward: 210,
            goldReward: 105,
            itemRewardId: 'starash_channeling_staff',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你压下棱镜反光绘尽方尖塔魔能盲区。星陨高塔与北峡巡林卫共获无价星图，奥萝拉特遣使奉上《星灰导流法杖》。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_emerald_leyline_blight',
    name: '《枯萎树心的水银泪》',
    nameEn: 'Quicksilver Tears of the Withered Heartwood',
    icon: 'icon_heal',
    regionId: 'emerald_druid_grove',
    factionId: 'emerald_circle_druids',
    recommendedLevel: 3,
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_myconid_spore_memory', 'chain_sanctum_war_council'],
    yieldsExhibitIds: ['clue_cinnabar_tailings', 'clue_quicksilver_blood_sample'],
    tags: ['wilderness', 'druid', 'underdark', 'duergar', 'quicksilver'],
    lore: '翠环圣所千年母树渗出剧毒水银泪。循钙华温泉排污暗管深入灰矮人深炉铸坊，抉择净除毒源唤醒荒野图腾与树人援军，或引毒根反噬圣堂地基。',
    startStageId: 'emerald_s1_weeping_heartwood',
    stages: [
      {
        id: 'emerald_s1_weeping_heartwood',
        title: '渗出银珠的千年树皮',
        settlementId: 'emerald_druid_grove',
        worldPos: { x: -268, z: -28 },
        npcSpeaker: '大德鲁伊法尔科·苍皮',
        propKind: 'shrine',
        sceneText: '翠环圣所秋橡母树半冠枯白，裂口滚落水银毒珠。大德鲁伊法尔科以鹿角杖死抵主根脉门：地底有人将高温洗银毒水压入温泉水脉，若贸然斩根自保，西境森林今冬必枯。',
        choices: [
          {
            id: 'emerald_s1_c1_nature_medicine_poultice',
            label: '以硫磺花与苦艾炭粉敷合树裂，螯合游离水银暂缓毒势。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'emerald_s2_travertine_sluice',
            setWorldFlags: ['emerald_mother_oak_stabilized'],
            factionDeltas: { emerald_circle_druids: 14, sunken_bell_abbey: 4 },
            xpReward: 130,
            goldReward: 25,
            itemRewardId: 'itm_quicksilver_ward_salve',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '硫化黑痂封住创面，母树战栗渐平。法尔科赠你祛汞灵膏，指引北上钙华温泉阶地追查毒水来向。'
          },
          {
            id: 'emerald_s1_c2_druid_root_communion',
            label: '贴合母树年轮进入荒野共感，顺痛苦收缩的须根直窥毒源。',
            skill: null,
            dc: null,
            requiredTag: '[德鲁伊]',
            nextStageId: 'emerald_s2_travertine_sluice',
            setWorldFlags: ['emerald_mother_oak_stabilized', 'druid_root_vision_attuned'],
            factionDeltas: { emerald_circle_druids: 18 },
            xpReward: 145,
            goldReward: 30,
            itemRewardId: 'itm_quicksilver_ward_salve',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '识海映出西北钙华白石下的一幕：灰矮人黄铜排污阀正将沸腾洗银废水灌入泉眼！你携祛汞灵膏即刻北上除毒。'
          },
          {
            id: 'emerald_s1_c3_arcana_alchemy_trace',
            label: '检验银珠中混杂的逆铭冷铁微粒，辨明工业秘仪废液出处。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'emerald_s2_travertine_sluice',
            setWorldFlags: ['emerald_mercury_signature_matched'],
            factionDeltas: { emerald_circle_druids: 10, starfall_arcanists: 6 },
            xpReward: 135,
            goldReward: 28,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '树泪析出细微逆铭铁屑——系提纯高阶秘仪银汞的洗炉尾水，正自西北钙华温泉裂隙倒灌林地水脉。'
          }
        ]
      },
      {
        id: 'emerald_s2_travertine_sluice',
        title: '白石温泉的黄铜暗管',
        settlementId: 'travertine_hot_springs',
        worldPos: { x: -296, z: -118 },
        npcSpeaker: '荆棘斥候薇洛',
        propKind: 'brazier',
        sceneText: '乳白钙华阶地翻滚着暗红硫沫。斥候薇洛蒙布伏于岩脊，指向干涸下池露出的黄铜排污管与铁栅竖井——灰矮人工头守在井口，正定时向地脉水眼倾泻红砂毒液！',
        choices: [
          {
            id: 'emerald_s2_c1_nature_calcify_seal',
            label: '引高处富钙沸泉冲刷排污铜阀，借白石急速结晶焊死注毒孔。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'emerald_s3_duergar_foundry_cistern',
            setWorldFlags: ['travertine_poison_pipe_calcified'],
            factionDeltas: { emerald_circle_druids: 12 },
            xpReward: 145,
            goldReward: 34,
            itemRewardId: null,
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: [],
            outcomeText: '沸泉奔泻凝结厚实钙华封死毒阀！你刮起池底《上游暗渠的朱砂汞渣》，循排气岩缝潜入灰矮人深炉铸坊。'
          },
          {
            id: 'emerald_s2_c2_drow_underdark_parley',
            label: '以幽暗高阶氏族手语呵斥灰矮人监工，命其关阀交出竖井铁钥。',
            skill: null,
            dc: null,
            requiredTag: '[卓尔]',
            nextStageId: 'emerald_s3_duergar_foundry_cistern',
            setWorldFlags: ['travertine_poison_pipe_calcified', 'duergar_foreman_cowed'],
            factionDeltas: { emerald_circle_druids: 12, duergar_deepforge_clan: 8 },
            xpReward: 155,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: [],
            outcomeText: '监工慑于卓尔威仪误认触怒神后眷族，慌忙关阀奉上铁钥与《上游暗渠的朱砂汞渣》，任你直下深炉。'
          },
          {
            id: 'emerald_s2_c3_combat_breach_shaft',
            label: '推落风化钟乳巨石砸毁排污铜管，乘蒸汽掩护强攻地下竖井。',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'emerald_s3_duergar_foundry_cistern',
            setWorldFlags: ['travertine_pipe_smashed'],
            factionDeltas: { emerald_circle_druids: 14, border_wardens: 5 },
            xpReward: 160,
            goldReward: 42,
            itemRewardId: 'potion_of_healing',
            yieldsExhibitId: 'clue_cinnabar_tailings',
            spawnCombatArchetypes: ['false_seal_pikeman', 'goblin_alchemist_bomber'],
            outcomeText: '巨石砸瘪暗管，你与薇洛合力斩杀守井护卫，收妥《上游暗渠的朱砂汞渣》沿铁梯直降幽暗深炉。'
          }
        ]
      },
      {
        id: 'emerald_s3_duergar_foundry_cistern',
        title: '灰矮人深炉的洗银池',
        settlementId: 'duergar_underdark_foundry',
        worldPos: { x: -238, z: -214 },
        npcSpeaker: '总铸匠杜尔加·灰腮',
        propKind: 'crate',
        sceneText: '玄武岩窟三座水银巨釜映出惨绿幽光，穿透洞顶的古橡深根竟被冷铁箍捆在渣槽充当吸毒滤芯！总铸匠杜尔加高踞铁桥冷笑：裂冠圣堂现银买货，无过硬筹码休想停炉。',
        choices: [
          {
            id: 'emerald_s3_c1_insight_expose_betrayal',
            label: '点破圣堂原矿暗掺噬魂灰疫，炉工咳出银血正是被灭口前兆。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'emerald_s4_heartwood_reckoning',
            setWorldFlags: ['duergar_foundry_halted', 'duergar_mercury_contract_broken'],
            factionDeltas: { duergar_deepforge_clan: 15, emerald_circle_druids: 10 },
            xpReward: 165,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: 'clue_quicksilver_blood_sample',
            spawnCombatArchetypes: [],
            outcomeText: '杜尔加见副手银血绷带脸色铁青，怒砸圣堂货牌下令泄釜松根，掷出《凝汞渗血绷带》任你携返地表作证。'
          },
          {
            id: 'emerald_s3_c2_arcana_reverse_pressure',
            label: '改接高压蒸汽阀与秘银单向管，将整池毒汞反向锁死圣堂地基。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'emerald_s4_heartwood_reckoning',
            setWorldFlags: ['duergar_foundry_halted', 'sanctum_mercury_surge_primed'],
            factionDeltas: { cinder_crown_cabal: 10, starfall_arcanists: 8 },
            xpReward: 170,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'clue_quicksilver_blood_sample',
            spawnCombatArchetypes: ['false_seal_pikeman'],
            outcomeText: '击退护炉佣兵后重排三组阀门：林地水脉截断，百斤腐蚀银汞已直指裂冠圣堂基座，你携《凝汞渗血绷带》返林。'
          },
          {
            id: 'emerald_s3_c3_druid_shatter_cisterns',
            label: '呼唤洞顶古橡巨根狂暴生长，一举绞碎铁箍与三座洗银毒釜。',
            skill: null,
            dc: null,
            requiredTag: '[德鲁伊]',
            nextStageId: 'emerald_s4_heartwood_reckoning',
            setWorldFlags: ['duergar_foundry_destroyed', 'emerald_roots_liberated'],
            factionDeltas: { emerald_circle_druids: 20, duergar_deepforge_clan: -15 },
            xpReward: 175,
            goldReward: 60,
            itemRewardId: 'elixir_of_hill_giant_strength',
            yieldsExhibitId: 'clue_quicksilver_blood_sample',
            spawnCombatArchetypes: ['false_seal_pikeman', 'sanctum_quicksilver_acolyte'],
            outcomeText: '古橡巨根如蟒崩断铁箍，将三座毒釜连同圣堂监工掀入熔岩涧！你拾起《凝汞渗血绷带》，携获救根脉重返翠环圣所。'
          }
        ]
      },
      {
        id: 'emerald_s4_heartwood_reckoning',
        title: '琥珀新芽与银汞毒刺',
        settlementId: 'emerald_druid_grove',
        worldPos: { x: -274, z: -22 },
        npcSpeaker: '大德鲁伊法尔科·苍皮',
        propKind: 'shrine',
        sceneText: '返抵翠环圣所，母树铅白渐褪、金叶初生。法尔科捧出琥珀心材肃立：根系深处尚存最后一团浓缩汞晶，是以月泉彻底涤净铸成护林图腾，还是锻为蚀穿圣堂的毒矛？',
        choices: [
          {
            id: 'emerald_s4_c1_purify_leyline_wildshape',
            label: '引净月清泉彻底涤尽残存汞核，唤醒荒野图腾与翠环古树援军。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'emerald_leyline_healed',
              'druid_wildshape_relic_unlocked',
              'grove_finale_reinforcement_ready'
            ],
            factionDeltas: { emerald_circle_druids: 25, sunken_bell_abbey: 8 },
            xpReward: 230,
            goldReward: 85,
            itemRewardId: 'relic_heartwood_wildshape_totem',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '清泉洗尽银灰，漫天金叶飘落。法尔科授你《翠环古橡荒野图腾》并吹响鹿角号——古树先锋将在决战之日随你踏平圣堂！'
          },
          {
            id: 'emerald_s4_c2_druid_consecrate_twin_gifts',
            label: '以古环真言将残毒封入根鞘、以净髓雕琢圣物，执掌全林群兽。',
            skill: null,
            dc: null,
            requiredTag: '[德鲁伊]',
            nextStageId: null,
            setWorldFlags: [
              'emerald_leyline_healed',
              'druid_wildshape_relic_unlocked',
              'grove_finale_reinforcement_ready',
              'emerald_archdruid_blessing'
            ],
            factionDeltas: { emerald_circle_druids: 30 },
            xpReward: 245,
            goldReward: 95,
            itemRewardId: 'relic_heartwood_wildshape_totem',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '毒与药各归其位，母树主根托出《翠环古橡荒野图腾》，西境狼群与翠环荆棘卫尽数向你俯首听调。'
          },
          {
            id: 'emerald_s4_c3_weaponize_quicksilver_roots',
            label: '将浓缩汞晶锻入古剑并导向北脉，化树根为轰塌圣堂的毒矛。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'leyline_quicksilver_weaponized',
              'druid_wildshape_relic_unlocked',
              'grove_finale_reinforcement_ready'
            ],
            factionDeltas: { emerald_circle_druids: 10, cinder_crown_cabal: 12, border_wardens: 8 },
            xpReward: 225,
            goldReward: 100,
            itemRewardId: 'itm_oakroot_oathblade',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '银白毒芒隐入《秋橡吞根断誓剑》。法尔科默然良久仍感念救树大恩，立诺终局引毒根轰塌圣堂外墙。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_myconid_spore_memory',
    name: '《孢子共鸣里的弑君夜》',
    nameEn: 'Regicide in the Spore-Chorus',
    icon: 'icon_eye',
    regionId: 'myconid_sunken_grotto',
    factionId: 'myconid_spore_circle',
    recommendedLevel: 3,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_emerald_leyline_blight',
      'chain_blackwake_under_river',
      'chain_sanctum_war_council'
    ],
    yieldsExhibitIds: ['clue_brass_visage_mask', 'clue_lead_seal_writ'],
    tags: ['underdark', 'myconid', 'telepathy', 'inquisitor_gaol', 'regicide'],
    lore: '幽暗天坑蕈人王以菌丝封存了坠河王室戟兵的残脑。借引梦金孢潜入半年前摄政寝宫的无声弑君夜，再赴废弃审判水牢解救双生替身、起出移魂铁证。',
    startStageId: 'myconid_s1_sovereign_chorus',
    stages: [
      {
        id: 'myconid_s1_sovereign_chorus',
        title: '幽蓝伞盖的低语骸骨',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -212, z: 36 },
        npcSpeaker: '蕈人君主巴斯迪亚',
        propKind: 'shrine',
        sceneText: '十米紫蕈伞下微光如海，蕈人王巴斯迪亚脚畔半掩着一具溺亡的王都银鹫戟兵，金菌丝自头盔裂隙温柔搏动。低沉心灵和弦响起：死者颅内的水银弑君噩梦正灼烧菌环，请入梦抚平杂音。',
        choices: [
          {
            id: 'myconid_s1_c1_nature_harmonize_spores',
            label: '放缓呼吸吸入引梦金孢，以平和脑波接入死者的残留记忆。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'myconid_s2_telepathic_regicide',
            setWorldFlags: ['myconid_chorus_joined'],
            factionDeltas: { myconid_spore_circle: 15 },
            xpReward: 135,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '清凉菌丝轻触眉心，天坑幽光坍缩为王都冬夜寝宫摇曳的烛影——你毫发无损潜入死者临终幻境。'
          },
          {
            id: 'myconid_s1_c2_drow_underdark_rapport',
            label: '以幽暗原住民的静默冥想屏蔽杂念，精准索取刺客视觉残片。',
            skill: null,
            dc: null,
            requiredTag: '[卓尔]',
            nextStageId: 'myconid_s2_telepathic_regicide',
            setWorldFlags: ['myconid_chorus_joined', 'drow_spore_clarity'],
            factionDeltas: { myconid_spore_circle: 18 },
            xpReward: 145,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '巴斯迪亚赞许同乡定力，群落齐奏低频共鸣，将戟兵临终最清晰的画面完整投射入你双眸。'
          },
          {
            id: 'myconid_s1_c0_insight_calm_chorus',
            label: '体悟菌环纯粹善意卸下心防，以澄明同理心承接死者悲鸣。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'myconid_s2_telepathic_regicide',
            setWorldFlags: ['myconid_chorus_joined'],
            factionDeltas: { myconid_spore_circle: 14, sunken_bell_abbey: 4 },
            xpReward: 135,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '菌环柔和托住你的神识，稳稳引你步入戟兵记忆深处那场风雪弑君夜。'
          },
          {
            id: 'myconid_s1_c3_warlock_patron_shield',
            label: '借异界宗主契印筑起心智堤坝，强撬颅内死灵封口禁制。',
            skill: null,
            dc: null,
            requiredTag: '[邪术师]',
            nextStageId: 'myconid_s2_telepathic_regicide',
            setWorldFlags: ['myconid_chorus_joined', 'warlock_necrotic_seal_cracked'],
            factionDeltas: { myconid_spore_circle: 12, cinder_crown_cabal: 5 },
            xpReward: 145,
            goldReward: 30,
            itemRewardId: 'scroll_speak_with_dead',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '枢密院烙下的禁言死咒在契印威压下寸寸崩裂！巴斯迪亚赠你《死者交谈卷轴》，弑君幻境随之洞开。'
          }
        ]
      },
      {
        id: 'myconid_s2_telepathic_regicide',
        title: '幻境中的水银圣餐',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -224, z: 48 },
        npcSpeaker: '溺亡戟兵科尔温的残响',
        propKind: 'brazier',
        sceneText: '幻境帷幕后：老摄政王早已气绝，灰袍秘医却向尸耳灌入沸水银，再将银丝黄铜面具扣上容貌酷似的囚徒脸庞！戟兵科尔温惊退中箭坠井前，听见主祭冷令去“审判水牢七号笼”提其孪生兄弟。',
        choices: [
          {
            id: 'myconid_s2_c1_insight_anchor_detail',
            label: '顶住溺水幻痛，死死烙记主祭袖徽与水牢七号笼的双齿锁形。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'myconid_s3_inquisitor_gaol_cells',
            setWorldFlags: ['myconid_regicide_vision_witnessed', 'gaol_lock_tooth_memorized'],
            factionDeltas: { myconid_spore_circle: 14, sunken_bell_abbey: 6 },
            xpReward: 155,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你猛然睁眼脱离菌环，脑海已刻下东北断崖废弃审判水牢的方位与锁槽构造；骸骨化作安宁白尘。'
          },
          {
            id: 'myconid_s2_c2_cleric_gentle_repose',
            label: '于幻境终点诵唱安魂圣咏超度残魂，换取死者指明水牢秘道。',
            skill: null,
            dc: null,
            requiredTag: '[牧师]',
            nextStageId: 'myconid_s3_inquisitor_gaol_cells',
            setWorldFlags: ['myconid_regicide_vision_witnessed', 'halberdier_soul_put_to_rest'],
            factionDeltas: { myconid_spore_circle: 16, sunken_bell_abbey: 12 },
            xpReward: 160,
            goldReward: 38,
            itemRewardId: 'potion_of_greater_healing',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '黑水化作暖风，科尔温敬礼告别，指尖划出通往东北废弃异端审判水牢的排污暗门坐标。'
          },
          {
            id: 'myconid_s2_c3_arcana_trace_mask_rune',
            label: '解析黄铜覆面额心的移魂符文，推算初塑定型的冷铁水牢方位。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'myconid_s3_inquisitor_gaol_cells',
            setWorldFlags: ['myconid_regicide_vision_witnessed', 'visage_mask_rune_decoded'],
            factionDeltas: { starfall_arcanists: 10, myconid_spore_circle: 10 },
            xpReward: 150,
            goldReward: 32,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '那是旧朝“借壳延祚”束魂回路，须借活水冷铁水牢定型——线索直指东北断崖下的废弃异端审判水牢！'
          }
        ]
      },
      {
        id: 'myconid_s3_inquisitor_gaol_cells',
        title: '浸水铁笼的双生囚徒',
        settlementId: 'abandoned_inquisitor_gaol',
        worldPos: { x: 64, z: -188 },
        npcSpeaker: '双生囚徒托马斯·科尔温',
        propKind: 'crate',
        sceneText: '废弃审判水牢悬笼浸于冰水，七号笼内缩着与溺亡戟兵容貌一致、半扣铜面胚模的托马斯。廊尾刑室火光摇曳，两名裂冠司祭正焚毁卷宗，随时准备开闸淹死底层替身！',
        choices: [
          {
            id: 'myconid_s3_c1_sleight_unlock_cage',
            label: '凭记忆中的双齿锁形秒开七号笼，赶在焚柜前突袭刑室司祭。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'myconid_s4_gaol_archive_verdict',
            setWorldFlags: ['gaol_twin_prisoner_rescued'],
            factionDeltas: { border_wardens: 10, sunken_bell_abbey: 8 },
            xpReward: 165,
            goldReward: 45,
            itemRewardId: 'itm_inquisitor_shackle_key',
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'false_seal_pikeman'],
            outcomeText: '铁锁轻弹，你替托马斯卸下《封魂黄铜覆面具》，旋即冲入刑室击毙焚档司祭，夺下双齿冷铁钥与铁柜。'
          },
          {
            id: 'myconid_s3_c2_perception_jam_floodgate',
            label: '先以冷铁撬棍卡死泄洪齿轮废掉淹牢机关，再包抄刑室残敌。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'myconid_s4_gaol_archive_verdict',
            setWorldFlags: ['gaol_twin_prisoner_rescued', 'gaol_floodgate_jammed'],
            factionDeltas: { silverwatch_order: 10, border_wardens: 10 },
            xpReward: 165,
            goldReward: 48,
            itemRewardId: 'itm_inquisitor_shackle_key',
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte'],
            outcomeText: '泄洪闸链死死卡住，司祭拉闸扑空！你趁机破门肃清残敌，救出托马斯并缴获《封魂黄铜覆面具》。'
          },
          {
            id: 'myconid_s3_c3_deception_pose_inspector',
            label: '隐于廊柱模仿银羽督察冷厉口吻，喝令司祭停火交出底档。',
            skill: '欺瞒',
            dc: 14,
            requiredTag: null,
            nextStageId: 'myconid_s4_gaol_archive_verdict',
            setWorldFlags: ['gaol_twin_prisoner_rescued', 'gaol_archives_seized_intact'],
            factionDeltas: { wayfarer_guild: 10, cinder_crown_cabal: 8 },
            xpReward: 170,
            goldReward: 55,
            itemRewardId: 'itm_inquisitor_shackle_key',
            yieldsExhibitId: 'clue_brass_visage_mask',
            spawnCombatArchetypes: [],
            outcomeText: '低阶司祭慑于银羽恶名捧出铁柜钥匙与《封魂黄铜覆面具》，直至被反锁入空水笼方知受骗。'
          }
        ]
      },
      {
        id: 'myconid_s4_gaol_archive_verdict',
        title: '弑君铁证与菌环盟誓',
        settlementId: 'abandoned_inquisitor_gaol',
        worldPos: { x: 72, z: -196 },
        npcSpeaker: '托马斯与孢子传音菌株',
        propKind: 'stele',
        sceneText: '刑室铅封铁柜启开，副医官绝笔密函与十二副移魂面具蜡模赫然在列。行囊中的共生菌株泛起幽光，巴斯迪亚遥问：如何处置弑君铁证，可需菌群在决战夜散布麻痹孢雾？',
        choices: [
          {
            id: 'myconid_s4_c1_alliance_myconid_vanguard',
            label: '以清净心念缔结终局孢雾盟约，护送托马斯赴白银军塞作证。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'inquisitor_gaol_ledger_unsealed',
              'myconid_spore_vanguard_pledged',
              'regicide_witness_protected'
            ],
            factionDeltas: { myconid_spore_circle: 22, silverwatch_order: 14, sunken_bell_abbey: 8 },
            xpReward: 225,
            goldReward: 90,
            itemRewardId: 'quicksilver_eye_brooch',
            yieldsExhibitId: 'clue_lead_seal_writ',
            spawnCombatArchetypes: [],
            outcomeText: '巴斯迪亚欣然允诺在总攻时自岩缝释放安眠孢雾瘫痪外环守军！你收妥《蚀纹铅封密函》与《凝汞之眼胸针》。'
          },
          {
            id: 'myconid_s4_c2_drow_underdark_pact',
            label: '将水牢底层移交蕈人改筑幽暗前哨，换取精锐孢子护卫听调。',
            skill: null,
            dc: null,
            requiredTag: '[卓尔]',
            nextStageId: null,
            setWorldFlags: [
              'inquisitor_gaol_ledger_unsealed',
              'myconid_spore_vanguard_pledged',
              'gaol_claimed_by_underdark'
            ],
            factionDeltas: { myconid_spore_circle: 26, blackwake_freebooters: 8 },
            xpReward: 235,
            goldReward: 100,
            itemRewardId: 'quicksilver_eye_brooch',
            yieldsExhibitId: 'clue_lead_seal_writ',
            spawnCombatArchetypes: [],
            outcomeText: '阴湿水牢化作荧光菌林前哨，托马斯乘暗河舟南撤。你携《蚀纹铅封密函》与《凝汞之眼胸针》掌握地底无声盟军。'
          },
          {
            id: 'myconid_s4_c3_insight_leverage_cabal',
            label: '抄录十二名弑君贵族私印名册，借以分化策反秘铸司外围官僚。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'inquisitor_gaol_ledger_unsealed',
              'myconid_spore_vanguard_pledged',
              'cabal_blackmail_roster_held'
            ],
            factionDeltas: { cinder_crown_cabal: 18, wayfarer_guild: 12, myconid_spore_circle: 14 },
            xpReward: 220,
            goldReward: 115,
            itemRewardId: 'quicksilver_eye_brooch',
            yieldsExhibitId: 'clue_lead_seal_writ',
            spawnCombatArchetypes: [],
            outcomeText: '沾血名册令外环动摇官员人人自危暗中输诚。你携《蚀纹铅封密函》与《凝汞之眼胸针》全身而退，撬裂圣堂防线。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_sunken_abbey_bell',
    name: '《沉钟水底第三铭》',
    nameEn: 'The Third Inscription Beneath Sunken Bell',
    icon: 'icon_chalice',
    regionId: 'anchor_sunken_abbey',
    factionId: 'sunken_bell_abbey',
    recommendedLevel: 2,
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_starfall_astrolabe', 'chain_sanctum_war_council'],
    yieldsExhibitIds: ['clue_scraped_tithe_ledger', 'clue_seven_knell_rubbing'],
    tags: ['abbey', 'coastal', 'crypt', 'covenant', 'divine'],
    lore: '沉钟修道院水淹地宫封存着未经篡改的初代镇魂石碑。赴沉船湾打捞磷青铜蜗轮，在灰港老钟匠炉前重配闸钥，排干积水重现讨逆第三誓铭。',
    startStageId: 'abbey_s1_flooded_cloister',
    stages: [
      {
        id: 'abbey_s1_flooded_cloister',
        title: '蓄意淹没的下层回廊',
        settlementId: 'anchor_sunken_abbey',
        worldPos: { x: -152, z: 128 },
        npcSpeaker: '苦艾修女玛格达',
        propKind: 'shrine',
        sceneText: '沉钟修道院中庭石阶没入寒水，水下无舌巨钟隐约可见。修女玛格达指着空齿轮座低语：四十年前老院长为掩盖“烬冠第三石铭”，亲拆磷青铜排洪蜗轮沉入西南沉船湾！',
        choices: [
          {
            id: 'abbey_s1_c1_religion_covenant_history',
            label: '引述古教典“六响镇魂、三铭立誓”残章，赢取玛格达信任与旧账。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: 'abbey_s2_shipwreck_cove_salvage',
            setWorldFlags: ['sunken_abbey_sluice_quest_started'],
            factionDeltas: { sunken_bell_abbey: 14 },
            xpReward: 125,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '玛格达确认你非枢密院耳目，当即将夹藏沉船坐标的《刮改的双层什一税册》托付于你，请速赴沉船湾打捞。'
          },
          {
            id: 'abbey_s1_c2_cleric_vigil_litany',
            label: '以圣徽触水感知水底古钟未泯的神圣回响，立誓重见第三石铭。',
            skill: null,
            dc: null,
            requiredTag: '[牧师]',
            nextStageId: 'abbey_s2_shipwreck_cove_salvage',
            setWorldFlags: ['sunken_abbey_sluice_quest_started', 'cleric_heard_sunken_bell'],
            factionDeltas: { sunken_bell_abbey: 18 },
            xpReward: 135,
            goldReward: 30,
            itemRewardId: 'itm_abbey_vigil_censer',
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '水底传来唯有虔信者可闻的清越钟鸣。玛格达肃然奉上守夜铜提炉与《刮改的双层什一税册》，送你南赴沉船湾。'
          },
          {
            id: 'abbey_s1_c3_perception_sluice_grease',
            label: '查验齿轮箱新鲜牛油涂痕，点破院内亦有人急欲排水毁碑。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'abbey_s2_shipwreck_cove_salvage',
            setWorldFlags: ['sunken_abbey_sluice_quest_started', 'abbey_monk_tampering_spotted'],
            factionDeltas: { sunken_bell_abbey: 12, border_wardens: 4 },
            xpReward: 125,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '齿槽黄油未氧化——腐败院长一派正苦于缺少青铜蜗轮无法下水毁碑！你携《刮改的双层什一税册》抢先奔赴沉船湾。'
          }
        ]
      },
      {
        id: 'abbey_s2_shipwreck_cove_salvage',
        title: '断桅礁盘的沉没驳船',
        settlementId: 'shipwreck_cove',
        worldPos: { x: -284, z: 268 },
        npcSpeaker: '拾荒潜水客老巴纳比',
        propKind: 'crate',
        sceneText: '沉船湾乱礁海雾弥漫，退潮礁潭下斜插着旧运钟驳船肋骨。拾荒客巴纳比指向两丈深的水眼：修道院铁箱盘踞着灰潮狂化礁蟹，岸上更有假冒税吏贴条封滩！',
        choices: [
          {
            id: 'abbey_s2_c1_athletics_free_dive',
            label: '趁退潮平流期系绳潜入刺骨礁潭，以铁撬硬起底舱青铜蜗轮。',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'abbey_s3_greyhaven_bellfounder',
            setWorldFlags: ['abbey_bronze_wormgear_salvaged'],
            factionDeltas: { sunken_bell_abbey: 10, blackwake_freebooters: 6 },
            xpReward: 145,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你屏息崩断锈扣，将八十斤磷青铜蜗轮拽上礁滩！巴纳比指点你前往灰港南船坞找老铸钟师修配闸钥。'
          },
          {
            id: 'abbey_s2_c2_arcana_frost_cofferdam',
            label: '向水面引导寒霜塑能冻结浪涌与礁蟹鳌钳，踏冰从容吊起沉箱。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'abbey_s3_greyhaven_bellfounder',
            setWorldFlags: ['abbey_bronze_wormgear_salvaged'],
            factionDeltas: { starfall_arcanists: 8, sunken_bell_abbey: 10 },
            xpReward: 150,
            goldReward: 40,
            itemRewardId: 'itm_alembic_frost_vial',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '坚冰锁住旋涡，你轻松吊出齿纹完好的磷青铜蜗轮，仅缺方头摇柄，当即转赴灰港船坞配钥。'
          },
          {
            id: 'abbey_s2_c3_combat_corrupted_salvagers',
            label: '拔刃击溃尾随而至的假税吏打捞队，夺其滑轮绞车起出沉箱。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'abbey_s3_greyhaven_bellfounder',
            setWorldFlags: ['abbey_bronze_wormgear_salvaged', 'shipwreck_cabal_divers_routed'],
            factionDeltas: { border_wardens: 10, blackwake_freebooters: 8 },
            xpReward: 160,
            goldReward: 52,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['false_seal_pikeman', 'goblin_alchemist_bomber'],
            outcomeText: '假税吏败逃礁盘，你借现成绞车吊出磷青铜蜗轮，携战利品直奔灰港旧船坞修配闸钥。'
          }
        ]
      },
      {
        id: 'abbey_s3_greyhaven_bellfounder',
        title: '灰港盲钟匠的余温炉火',
        settlementId: 'greyhaven_port',
        worldPos: { x: -244, z: 312 },
        npcSpeaker: '退隐铸钟师贺拉斯·铜音',
        propKind: 'brazier',
        sceneText: '灰港旧船坞炉火微明，半盲老钟匠贺拉斯摩挲着出水蜗轮热泪盈眶：当年师父被迫毁钥后悔恨投海。话音未落，受雇于修道院院长的港口打手已持械堵死船坞前门！',
        choices: [
          {
            id: 'abbey_s3_c1_insight_master_mold',
            label: '看出老人从未毁弃师门遗物，温言请其起出炉砖下的原配闸钥。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'abbey_s4_third_stone_covenant',
            setWorldFlags: ['greyhaven_sluice_key_forged'],
            factionDeltas: { sunken_bell_abbey: 14, wayfarer_guild: 8 },
            xpReward: 155,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_seven_knell_rubbing',
            spawnCombatArchetypes: [],
            outcomeText: '贺拉斯撬砖取出珍藏四十年的十字冷铁闸钥与《七响裂钟铭文拓片》，引你自水门乘舢板甩开打手北返修道院。'
          },
          {
            id: 'abbey_s3_c2_tiefling_bellows_forge',
            label: '踏入炽热炉侧拉满双风箱，助贺拉斯半刻钟急火重锻冷铁闸钥。',
            skill: null,
            dc: null,
            requiredTag: '[提夫林]',
            nextStageId: 'abbey_s4_third_stone_covenant',
            setWorldFlags: ['greyhaven_sluice_key_forged', 'tiefling_rapid_forging'],
            factionDeltas: { wayfarer_guild: 12, sunken_bell_abbey: 12 },
            xpReward: 165,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_seven_knell_rubbing',
            spawnCombatArchetypes: ['false_seal_pikeman'],
            outcomeText: '急锤淬水新钥立成！击退破门打手后，贺拉斯将滚烫闸钥与《七响裂钟铭文拓片》塞入你行囊送归修道院。'
          },
          {
            id: 'abbey_s3_c3_persuasion_guild_protection',
            label: '以灰铁商盟声誉担保老人周全，请灰港巡夜卫队驱散堵门私兵。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'abbey_s4_third_stone_covenant',
            setWorldFlags: ['greyhaven_sluice_key_forged', 'greyhaven_founder_protected'],
            factionDeltas: { wayfarer_guild: 15, sunken_bell_abbey: 10 },
            xpReward: 155,
            goldReward: 42,
            itemRewardId: null,
            yieldsExhibitId: 'clue_seven_knell_rubbing',
            spawnCombatArchetypes: [],
            outcomeText: '巡夜锣响惊退私兵，贺拉斯安心奉上复原的十字闸钥与《七响裂钟铭文拓片》，目送你北返沉钟修道院。'
          }
        ]
      },
      {
        id: 'abbey_s4_third_stone_covenant',
        title: '水落石出的第三誓铭',
        settlementId: 'anchor_sunken_abbey',
        worldPos: { x: -152, z: 116 },
        npcSpeaker: '苦艾修女玛格达',
        propKind: 'stele',
        sceneText: '蜗轮咬合、闸钥三旋，四十年积水轰鸣退尽，初代镇魂方碑终现原话：“若摄政王室自启深渊，守夜人当鸣六响净火钟讨伐王旗！”三名腐败护教武僧骤然持锤堵住石阶欲毁碑灭口。',
        choices: [
          {
            id: 'abbey_s4_c1_religion_proclaim_third_vow',
            label: '当众朗诵第三石铭原文，以建院铁律瓦解护教武僧的盲从誓言。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'sunken_abbey_crypt_drained',
              'third_crown_covenant_read',
              'abbey_bell_ward_active',
              'sunken_bell_abbey_allied'
            ],
            factionDeltas: { sunken_bell_abbey: 25, silverwatch_order: 10 },
            xpReward: 230,
            goldReward: 90,
            itemRewardId: 'sunken_bell_silver_mace',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '古誓震彻地宫，年轻武僧弃锤跪伏！玛格达执掌守夜大权，授你《沉钟圣银钉头锤》，立誓终局鸣响六钟削弱深渊主祭。'
          },
          {
            id: 'abbey_s4_c2_cleric_ring_sunken_bell',
            label: '以神圣法力化作无形钟舌撞响水底古钟，用净白圣音震溃异端。',
            skill: null,
            dc: null,
            requiredTag: '[牧师]',
            nextStageId: null,
            setWorldFlags: [
              'sunken_abbey_crypt_drained',
              'third_crown_covenant_read',
              'abbey_bell_ward_active',
              'sunken_bell_abbey_allied'
            ],
            factionDeltas: { sunken_bell_abbey: 28, starfall_arcanists: 6 },
            xpReward: 240,
            goldReward: 95,
            itemRewardId: 'sunken_bell_silver_mace',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '四十年首响穿透河雾震伏堕落武僧！全院修士归附玛格达麾下，你获授镇院圣器《沉钟圣银钉头锤》。'
          },
          {
            id: 'abbey_s4_c3_combat_purge_corrupt_monks',
            label: '横刃护于古碑与玛格达身前，以雷霆手段斩除灭口武僧。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'sunken_abbey_crypt_drained',
              'third_crown_covenant_read',
              'abbey_bell_ward_active',
              'sunken_bell_abbey_allied'
            ],
            factionDeltas: { sunken_bell_abbey: 20, border_wardens: 10 },
            xpReward: 235,
            goldReward: 105,
            itemRewardId: 'abbey_bell_censer',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['false_seal_pikeman', 'sanctum_quicksilver_acolyte'],
            outcomeText: '血战保住初代石碑毫发无损！玛格达传檄河谷并赠你《沉钟安魂香炉》，守夜派全军整装待发。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_blackwake_under_river',
    name: '《暗河逆水纤夫》',
    nameEn: 'Towmen of the Subterranean Counter-Current',
    icon: 'icon_boot',
    regionId: 'blackwake_smuggler_cove',
    factionId: 'blackwake_freebooters',
    recommendedLevel: 3,
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_myconid_spore_memory', 'chain_sanctum_war_council'],
    yieldsExhibitIds: ['clue_lead_crate_manifest_chip', 'clue_minted_silver_ingot'],
    tags: ['underdark', 'smugglers', 'stealth', 'subterranean_river', 'sanctum_backdoor'],
    lore: '黑帆水洞的蒙眼纤夫每逢朔夜便逆流拖运铅衬重箱深入北山。搭夜航驳船穿越天坑险滩、夺取地下铁栅水闸，打通终局绕开圣堂外环黑曜魔像的暗渠后门。',
    startStageId: 'blackwake_s1_blind_towmen_cove',
    stages: [
      {
        id: 'blackwake_s1_blind_towmen_cove',
        title: '不许点火的黑水锚地',
        settlementId: 'blackwake_smuggler_cove',
        worldPos: { x: -318, z: 224 },
        npcSpeaker: '黑帆女船首莎拉·断锚',
        propKind: 'crate',
        sceneText: '黑帆溶洞内三艘平底黑驳船无灯静泊，六名蒙黑布的纤夫肩套牛皮绳。女船首莎拉坐于铅衬重箱上横刀冷问：睁眼看过暗河航道者皆喂了水鬼，你拿何筹码买夜航船票？',
        choices: [
          {
            id: 'blackwake_s1_c1_insight_read_fear',
            label: '点破船队上月失踪四名老纤夫，神秘东家已准备卸磨杀驴。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'blackwake_s2_myconid_towpath',
            setWorldFlags: ['blackwake_barge_passage_secured'],
            factionDeltas: { blackwake_freebooters: 15, wayfarer_guild: 5 },
            xpReward: 135,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'clue_lead_crate_manifest_chip',
            spawnCombatArchetypes: [],
            outcomeText: '莎拉刀锋一滞，撬下《铅衬木箱的烙印木牌》抛给你：准你登船北上，条件是替她查清北闸四名失踪兄弟的死活！'
          },
          {
            id: 'blackwake_s1_c2_drow_darkvision_navigator',
            label: '展示无需火光穿透地下浓雾的幽暗视觉，自荐担任前哨领航。',
            skill: null,
            dc: null,
            requiredTag: '[卓尔]',
            nextStageId: 'blackwake_s2_myconid_towpath',
            setWorldFlags: ['blackwake_barge_passage_secured', 'drow_helmsman_trusted'],
            factionDeltas: { blackwake_freebooters: 18 },
            xpReward: 145,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_lead_crate_manifest_chip',
            spawnCombatArchetypes: [],
            outcomeText: '莎拉爽快免去船资，奉上《铅衬木箱的烙印木牌》供核验水门，欣然借幽暗行家掌舵省折纤夫。'
          },
          {
            id: 'blackwake_s1_c3_deception_guild_auditor',
            label: '报出秘铸司内环暗语，谎称奉命随船抽检沿途暗闸保密防务。',
            skill: '欺瞒',
            dc: 14,
            requiredTag: null,
            nextStageId: 'blackwake_s2_myconid_towpath',
            setWorldFlags: ['blackwake_barge_passage_secured'],
            factionDeltas: { blackwake_freebooters: 10, cinder_crown_cabal: 6 },
            xpReward: 140,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_lead_crate_manifest_chip',
            spawnCombatArchetypes: [],
            outcomeText: '莎拉收刀奉上《铅衬木箱的烙印木牌》，命蒙眼纤夫解缆拉船，悄然滑入漆黑地下暗河。'
          }
        ]
      },
      {
        id: 'blackwake_s2_myconid_towpath',
        title: '天坑暗河的荧光纤道',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -198, z: 22 },
        npcSpeaker: '哑巴老纤夫鲁克',
        propKind: 'satchel',
        sceneText: '驳船逆流驶入天坑外缘纤道，蓝绿菌丝微光映出半截冲断的铁索桥。暗礁间卡着上月倾覆的旧船残骸与两头洞穴水怪，哑纤夫鲁克打手势指向水下破铅箱寒光。',
        choices: [
          {
            id: 'blackwake_s2_c1_perception_reef_channel',
            label: '借菌丝微光辨清涡流走向，撑篙避开水怪并钩起沉箱银锭。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'blackwake_s3_underdark_chainlock',
            setWorldFlags: ['underriver_rapids_navigated'],
            factionDeltas: { blackwake_freebooters: 12, myconid_spore_circle: 6 },
            xpReward: 150,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_minted_silver_ingot',
            spawnCombatArchetypes: [],
            outcomeText: '长篙点脊毫厘掠过险滩，铁钩顺势自破铅箱捞出一枚带硫烟味的《新铸无铭官银锭》！'
          },
          {
            id: 'blackwake_s2_c2_athletics_anchor_rope',
            label: '跃过断栈将备用钢索楔入岩壁，与纤夫合力拽船越过急流。',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'blackwake_s3_underdark_chainlock',
            setWorldFlags: ['underriver_rapids_navigated', 'towpath_steel_cable_fixed'],
            factionDeltas: { blackwake_freebooters: 16 },
            xpReward: 155,
            goldReward: 42,
            itemRewardId: null,
            yieldsExhibitId: 'clue_minted_silver_ingot',
            spawnCombatArchetypes: [],
            outcomeText: '钢钎楔岩硬拽重船过滩，你拾获浅滩散落的《新铸无铭官银锭》，修复的钢索更令暗河纤道自此畅通。'
          },
          {
            id: 'blackwake_s2_c3_druid_calm_eddies',
            label: '轻抚暗河与天坑菌根低语，平息涡流驱离水兽稳渡断栈。',
            skill: null,
            dc: null,
            requiredTag: '[德鲁伊]',
            nextStageId: 'blackwake_s3_underdark_chainlock',
            setWorldFlags: ['underriver_rapids_navigated', 'myconid_river_blessed'],
            factionDeltas: { myconid_spore_circle: 14, blackwake_freebooters: 12 },
            xpReward: 155,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_minted_silver_ingot',
            spawnCombatArchetypes: [],
            outcomeText: '河水如镜托船过滩，水底菌丝主动卷上一枚《新铸无铭官银锭》，老纤夫鲁克望水连连叩首。'
          }
        ]
      },
      {
        id: 'blackwake_s3_underdark_chainlock',
        title: '黑水铁栅闸的验货哨',
        settlementId: 'duergar_underdark_foundry',
        worldPos: { x: -164, z: -196 },
        npcSpeaker: '水门检校官克洛维',
        propKind: 'brazier',
        sceneText: '暗河北入炽热地脉，粗铁链拦河铁栅封死水道。岩台哨楼紫火幽燃，检校官克洛维手扶猛火岩油倾缸厉喝：今夜口令已改，报不出第七钟台暗数便一缸火油烧船化灰！',
        choices: [
          {
            id: 'blackwake_s3_c1_arcana_bell_cipher',
            label: '结合烙印木牌铅层数与冬至逆铭度数，对出内环水门算筹口令。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'blackwake_s4_sanctum_watergate',
            setWorldFlags: ['underdark_waterlock_passed_cleanly'],
            factionDeltas: { blackwake_freebooters: 14, cinder_crown_cabal: 8 },
            xpReward: 165,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '克洛维闻内环密数顿收傲态，亲自摇盘升起拦河铁栅，放驳船直入裂冠圣堂底渠！'
          },
          {
            id: 'blackwake_s3_c2_tiefling_snuff_oil_vats',
            label: '借阴影施展炼狱戏法提前引燃岩台火油缸，趁乱夺下升降绞盘。',
            skill: null,
            dc: null,
            requiredTag: '[提夫林]',
            nextStageId: 'blackwake_s4_sanctum_watergate',
            setWorldFlags: ['underdark_waterlock_seized'],
            factionDeltas: { blackwake_freebooters: 16, border_wardens: 8 },
            xpReward: 175,
            goldReward: 58,
            itemRewardId: 'alchemist_fire_flask',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'false_seal_pikeman'],
            outcomeText: '火油反烧守军大乱！你登台肃清克洛维护卫，救出被扣做苦役的四名失踪纤夫，彻底掌控咽喉水闸。'
          },
          {
            id: 'blackwake_s3_c3_stealth_cut_chain_counterweight',
            label: '潜泳卸开底墩配重销，自背后摸上哨台以匕首制住检校官。',
            skill: '隐匿',
            dc: 13,
            requiredTag: null,
            nextStageId: 'blackwake_s4_sanctum_watergate',
            setWorldFlags: ['underdark_waterlock_seized', 'missing_towmen_freed'],
            factionDeltas: { blackwake_freebooters: 18 },
            xpReward: 170,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '刀锋抵喉逼克洛维升闸并放归四名失踪老纤夫，整条暗河水道尽落黑帆船队掌中。'
          }
        ]
      },
      {
        id: 'blackwake_s4_sanctum_watergate',
        title: '黑曜魔像脚下的后门',
        settlementId: 'anchor_abyss_cathedral',
        worldPos: { x: -12, z: -298 },
        npcSpeaker: '黑帆女船首莎拉·断锚',
        propKind: 'shrine',
        sceneText: '驳船停靠裂冠圣堂正下方的废弃卸银水门。透过头顶排水铁篦仰望，外环广场四尊三米黑曜魔像正死守南桥，对脚下直通内殿侧廊的古阶梯毫无察觉！',
        choices: [
          {
            id: 'blackwake_s4_c1_stealth_oil_grate_hinges',
            label: '以鲸油润透铁篦锈轴预留暗扣，打通终局零警报潜入内殿水路。',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'sanctum_underriver_backdoor_unlocked',
              'outer_sanctum_constructs_bypassed',
              'blackwake_barge_support_ready'
            ],
            factionDeltas: { blackwake_freebooters: 22, wayfarer_guild: 10 },
            xpReward: 230,
            goldReward: 95,
            itemRewardId: 'gorge_smuggler_cloak',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '铁篦暗扣无声落妥。莎拉赠你《峡谷走私者暗披》，立约总攻号响即撑船送联军直插裂冠祭坛侧翼！'
          },
          {
            id: 'blackwake_s4_c2_arcana_sabotage_pylon_conduit',
            label: '切断水门上方供给黑曜魔像的银汞导魔管，令正门魔像半数瘫痪。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'sanctum_underriver_backdoor_unlocked',
              'outer_sanctum_constructs_bypassed',
              'sanctum_golems_depowered',
              'blackwake_barge_support_ready'
            ],
            factionDeltas: { starfall_arcanists: 14, blackwake_freebooters: 18, border_wardens: 10 },
            xpReward: 240,
            goldReward: 100,
            itemRewardId: 'whispering_quicksilver_rapier',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '导魔铅管截断，头顶两尊黑曜魔像眼窝魂火立熄！你取走水门匣内的《水银低语刺剑》顺流撤回。'
          },
          {
            id: 'blackwake_s4_c3_persuasion_smuggler_supply_line',
            label: '促成黑帆船队与灰铁商盟战时合流，借暗河源源运送攻城重弩。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'sanctum_underriver_backdoor_unlocked',
              'outer_sanctum_constructs_bypassed',
              'blackwake_barge_support_ready',
              'smuggler_guild_pact_signed'
            ],
            factionDeltas: { blackwake_freebooters: 20, wayfarer_guild: 20 },
            xpReward: 230,
            goldReward: 115,
            itemRewardId: 'whispering_quicksilver_rapier',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '宿敌联手化暗河为直插圣堂腹地的黄金补给线，莎拉解下《水银低语刺剑》相赠立誓。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_barrow_oathbreaker',
    name: '《断剑冢的不眠誓约》',
    nameEn: 'Sleepless Oath of Shattered-Blade Barrow',
    icon: 'icon_sword',
    regionId: 'shattered_blade_barrow',
    factionId: 'silverwatch_order',
    recommendedLevel: 3,
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_sanctum_war_council'],
    yieldsExhibitIds: ['clue_inverted_ward_nail', 'clue_forged_transfer_seal'],
    tags: ['wilderness', 'undead', 'barrow', 'silverwatch', 'kallen_companion'],
    lore: '断剑冢寒雾中，昔日暮望援军统领奥德里克化作尸妖骑士游荡不眠。拔除钉穿其胸骨的逆铭污蔑铁钉，赴白银军塞当堂验破假调令火漆，为百名忠魂昭雪。',
    startStageId: 'barrow_s1_field_of_broken_swords',
    stages: [
      {
        id: 'barrow_s1_field_of_broken_swords',
        title: '插满残刃的霜雾荒冢',
        settlementId: 'shattered_blade_barrow',
        worldPos: { x: 86, z: 218 },
        npcSpeaker: '守墓老兵格雷戈尔',
        propKind: 'stele',
        sceneText: '荒原冻雾间斜插数百柄系暮望灰布的断剑。独臂守墓老兵添柴叹道：奥德里克爵士与十二亲卫虽自棺中复苏，却不伤农夫分毫，唯独将每名王室军需探子劈作两半！',
        choices: [
          {
            id: 'barrow_s1_c1_religion_funeral_ward',
            label: '识破封门石倒涂的逆安魂朱砂咒，先以净土拭除污咒再入古冢。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: 'barrow_s2_wight_commander_parley',
            setWorldFlags: ['barrow_desecration_cleansed'],
            factionDeltas: { silverwatch_order: 10, sunken_bell_abbey: 8 },
            xpReward: 135,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '并非爵士自甘堕落，而是外人以深渊逆咒禁锢了整座兵冢战魂！拭净血咒后墓道杀意顿减三分。'
          },
          {
            id: 'barrow_s1_c2_perception_recent_bootprints',
            label: '搜检墓门前被斩碎的灰蜡军袋，查明圣堂探子潜冢所寻何物。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'barrow_s2_wight_commander_parley',
            setWorldFlags: ['barrow_cabal_spy_looted'],
            factionDeltas: { border_wardens: 10, silverwatch_order: 6 },
            xpReward: 130,
            goldReward: 32,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '碎皮囊草图揭穿实情：军需特使竟派探子下墓，企图回收当年将暮望援军骗入绝地的原版假调令！'
          },
          {
            id: 'barrow_s1_c3_cleric_turn_lesser_shades',
            label: '高举圣徽绽放守夜微光，向徘徊残影表明此行只为洗冤昭雪。',
            skill: null,
            dc: null,
            requiredTag: '[牧师]',
            nextStageId: 'barrow_s2_wight_commander_parley',
            setWorldFlags: ['barrow_shades_pacified'],
            factionDeltas: { silverwatch_order: 12, sunken_bell_abbey: 10 },
            xpReward: 140,
            goldReward: 28,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '雾中持戟英灵纷纷收刃让道，任你踏入地底主墓室面见不眠统领。'
          }
        ]
      },
      {
        id: 'barrow_s2_wight_commander_parley',
        title: '胸钉逆铁的死亡骑士',
        settlementId: 'shattered_blade_barrow',
        worldPos: { x: 94, z: 228 },
        npcSpeaker: '尸妖统领奥德里克爵士',
        propKind: 'shrine',
        sceneText: '主墓室寒如冰窖。披灰旗残甲的奥德里克端坐棺沿，一根尺长逆铭冷铁钉将染血“叛国罪卷”死钉在他枯槁胸骨上！他拄剑低吼：灰旗营奉急令驰援却遭自己人封杀，冤名不雪绝不瞑目！',
        choices: [
          {
            id: 'barrow_s2_c1_insight_kallen_brotherhood',
            label: '告知旧部凯伦仍在追查暮望真相，请准拔钉携罪卷赴军塞申冤。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'barrow_s3_silverwatch_tribunal',
            setWorldFlags: ['barrow_aldric_truce_sworn'],
            factionDeltas: { silverwatch_order: 14, border_wardens: 8 },
            xpReward: 160,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '闻旧部尚存，奥德里克亲手拔出胸骨上的《逆铭冷铁长钉》与血染调令掷于你前，限天亮前赴白银军塞讨回公道！'
          },
          {
            id: 'barrow_s2_c2_warlock_unbind_curse_spike',
            label: '以契约魔能裹指卸除深渊束魂咒，无损灵核拔下逆铭胸钉。',
            skill: null,
            dc: null,
            requiredTag: '[邪术师]',
            nextStageId: 'barrow_s3_silverwatch_tribunal',
            setWorldFlags: ['barrow_aldric_truce_sworn', 'aldric_soul_pain_eased'],
            factionDeltas: { silverwatch_order: 12, cinder_crown_cabal: 8 },
            xpReward: 165,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: [],
            outcomeText: '紫黑怨火一抽而空，《逆铭冷铁长钉》离骨而出。奥德里克恢复生前名将清明，郑重托你携原版调令赴军塞审验。'
          },
          {
            id: 'barrow_s2_c3_combat_best_in_duel',
            label: '横剑接下死亡骑士试炼斩击，以堂正武者交锋折服狂乱战魂。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'barrow_s3_silverwatch_tribunal',
            setWorldFlags: ['barrow_aldric_bested_in_arms'],
            factionDeltas: { silverwatch_order: 14, border_wardens: 10 },
            xpReward: 175,
            goldReward: 50,
            itemRewardId: 'potion_of_greater_healing',
            yieldsExhibitId: 'clue_inverted_ward_nail',
            spawnCombatArchetypes: ['false_seal_pikeman'],
            outcomeText: '金铁震彻古冢！你一剑挑落《逆铭冷铁长钉》，奥德里克单膝颔首奉出怀中血染调令，静候白银军塞裁断。'
          }
        ]
      },
      {
        id: 'barrow_s3_silverwatch_tribunal',
        title: '白银军塞的真假火漆',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 152, z: 144 },
        npcSpeaker: '军塞统领罗兰·白银爵士',
        propKind: 'stele',
        sceneText: '白银军塞主厅壁炉熊熊，罗兰统领凝视血染暮望调令；驻塞军需副官莫里斯冷汗淋漓尖声斥为死人伪卷。罗兰沉声望向你：如何当堂验明这枚兵部火漆真伪？',
        choices: [
          {
            id: 'barrow_s3_c1_investigation_resin_wax',
            label: '取烛炙烤印泥揭穿廉价黑松脂臭气，当场搜出副官印匣同款假蜡。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'barrow_s4_cenotaph_oath_fulfilled',
            setWorldFlags: ['silverwatch_treason_exposed', 'quartermaster_morris_arrested'],
            factionDeltas: { silverwatch_order: 20, border_wardens: 10 },
            xpReward: 170,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '真兵部印掺西域没药清香，假印一烤黑烟刺鼻！卫兵自莫里斯暗格搜出《松脂伪造的调防印泥》，罗兰震怒收押内奸，亲赴英灵碑昭雪！'
          },
          {
            id: 'barrow_s3_c2_dragonborn_honor_roar',
            label: '以视誓言重于性命的龙威怒喝震慑莫里斯，逼其当堂崩溃招供。',
            skill: null,
            dc: null,
            requiredTag: '[龙裔]',
            nextStageId: 'barrow_s4_cenotaph_oath_fulfilled',
            setWorldFlags: ['silverwatch_treason_exposed', 'quartermaster_morris_confessed'],
            factionDeltas: { silverwatch_order: 22, border_wardens: 10 },
            xpReward: 175,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '雷霆龙威震响厅堂铜盾，莫里斯瘫跪交出《松脂伪造的调防印泥》，供认暮望惨案系掩护裂冠私运冷铁的灭口局！'
          },
          {
            id: 'barrow_s3_c3_insight_cross_examine_ledger',
            label: '核对调令时辰与烽火台值夜簿，指明发令前暮望东口早已被封死。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'barrow_s4_cenotaph_oath_fulfilled',
            setWorldFlags: ['silverwatch_treason_exposed'],
            factionDeltas: { silverwatch_order: 18, wayfarer_guild: 8 },
            xpReward: 165,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: 'clue_forged_transfer_seal',
            spawnCombatArchetypes: [],
            outcomeText: '致命时差令莫里斯百口莫辩，拔匕欲逃时被罗兰一剑拍落，搜出《松脂伪造的调防印泥》，灰旗营奇冤终雪！'
          }
        ]
      },
      {
        id: 'barrow_s4_cenotaph_oath_fulfilled',
        title: '灰旗入碑与不死前锋',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 168, z: 158 },
        npcSpeaker: '奥德里克爵士与罗兰统领',
        propKind: 'shrine',
        sceneText: '子夜松明照亮军塞英灵碑，罗兰率全军卸盔重刻灰旗百将英名。奥德里克率十二披甲英灵立于雾缘低问：污名既雪，你愿我等今夜入土归尘，还是为讨灭裂冠再冲最后一阵？',
        choices: [
          {
            id: 'barrow_s4_c1_religion_grant_final_rest',
            label: '诵念骑士归葬祷文赐灰旗全营安息，由白银活人重骑接过战旗。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['barrow_deathknight_redeemed', 'silverwatch_knights_mobilized'],
            factionDeltas: { silverwatch_order: 26, sunken_bell_abbey: 14 },
            xpReward: 230,
            goldReward: 95,
            itemRewardId: 'ashforged_greatsword',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '奥德里克欣慰奉还《灰炉断誓巨剑》，十三英灵化星尘入风；罗兰拔剑立誓白银重骑将在决战倾巢随你冲锋！'
          },
          {
            id: 'barrow_s4_c2_persuasion_march_one_last_battle',
            label: '准许爵士履行最后一战的军人荣耀，待踏平裂冠圣堂后再行国葬。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['barrow_undead_vanguard_bound', 'silverwatch_knights_mobilized'],
            factionDeltas: { silverwatch_order: 20, border_wardens: 15 },
            xpReward: 235,
            goldReward: 100,
            itemRewardId: 'silverwatch_tower_aegis',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '十二不死亲卫槌胸领命，罗兰亦奉上《白银军塞塔盾》——生者铁骑与英灵死士将在裂冠门前并肩列阵！'
          },
          {
            id: 'barrow_s4_c3_warlock_pact_of_ashbanner',
            label: '以灰旗残片与剑格缔结战时英灵契印，决战首轮直斩黑曜祭司线。',
            skill: null,
            dc: null,
            requiredTag: '[邪术师]',
            nextStageId: null,
            setWorldFlags: [
              'barrow_undead_vanguard_bound',
              'ashbanner_spectral_strike_ready',
              'silverwatch_knights_mobilized'
            ],
            factionDeltas: { silverwatch_order: 16, cinder_crown_cabal: 10, border_wardens: 12 },
            xpReward: 240,
            goldReward: 105,
            itemRewardId: 'ashforged_greatsword',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '幽蓝战纹烙入《灰炉断誓巨剑》，奥德里克与白银铁骑同时待命，只待深渊祭坛挥剑唤起复仇铁流！'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_frostridge_wyrm_egg',
    name: '《霜脊冰封龙卵》',
    nameEn: 'The Icebound Wyrm-Egg of Frostridge',
    icon: 'icon_lightning',
    regionId: 'frostridge_ice_troll_crag',
    factionId: 'starfall_arcanists',
    recommendedLevel: 4,
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_starfall_astrolabe', 'chain_sanctum_war_council'],
    yieldsExhibitIds: ['clue_silver_fletched_shaft'],
    tags: ['wilderness', 'alpine', 'dragon', 'frost_trolls', 'starfall'],
    lore: '霜脊冰窟巨魔将一枚青铜龙卵奉为冰神图腾，裂冠捕猎队亦攀崖企图抽髓炼汞。夺回冰封龙卵送入星陨高塔恒温星炉，抉择唤醒青铜幼龙盟友或导引雷暴军备。',
    startStageId: 'frostridge_s1_frozen_ridge_trail',
    stages: [
      {
        id: 'frostridge_s1_frozen_ridge_trail',
        title: '雪线上的银羽冻尸',
        settlementId: 'frostridge_ice_troll_crag',
        worldPos: { x: 292, z: -312 },
        npcSpeaker: '巡林猎手布兰德',
        propKind: 'campsite',
        sceneText: '霜脊冰窟外风雪如刀，四具灰蜡佣兵冻尸旁散落抽髓银针与银羽断箭。冻伤的巡林猎手布兰德急劝：独眼巨魔萨满将青铜龙卵冻在冰笋顶当神拜，圣堂第二批火油弩手已在爬南坡！',
        choices: [
          {
            id: 'frostridge_s1_c1_perception_scavenge_ambush_site',
            label: '搜检冻尸捕猎令与箭囊，摸清巨魔畏火弱点与侧风蒸汽裂口。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'frostridge_s2_ice_troll_sanctum',
            setWorldFlags: ['frostridge_vent_route_found'],
            factionDeltas: { border_wardens: 12 },
            xpReward: 140,
            goldReward: 32,
            itemRewardId: 'alchemist_fire_flask',
            yieldsExhibitId: 'clue_silver_fletched_shaft',
            spawnCombatArchetypes: [],
            outcomeText: '你收妥《银漆尾羽断箭》与防冻炼金火，循热气锁定直通冰窟内巢上层的蒸汽暗隙。'
          },
          {
            id: 'frostridge_s1_c2_dragonborn_draconic_pulse',
            label: '贴近冰壁倾听同族血脉的低频雷鸣心跳，感知幼龙失温求救方位。',
            skill: null,
            dc: null,
            requiredTag: '[龙裔]',
            nextStageId: 'frostridge_s2_ice_troll_sanctum',
            setWorldFlags: ['frostridge_vent_route_found', 'dragonborn_egg_resonance'],
            factionDeltas: { border_wardens: 10, starfall_arcanists: 8 },
            xpReward: 150,
            goldReward: 35,
            itemRewardId: 'alchemist_fire_flask',
            yieldsExhibitId: 'clue_silver_fletched_shaft',
            spawnCombatArchetypes: [],
            outcomeText: '倔强的雷电脉搏隔冰共鸣！你收起雪地上的《银漆尾羽断箭》与炼金火，毅然踏入冰窟解救同族遗孤。'
          },
          {
            id: 'frostridge_s1_c3_nature_medicine_treat_ranger',
            label: '替布兰德敷药保住冻指，请其据守高崖狙击尾随上山的圣堂弩手。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'frostridge_s2_ice_troll_sanctum',
            setWorldFlags: ['frostridge_ranger_overwatch_active'],
            factionDeltas: { border_wardens: 16 },
            xpReward: 140,
            goldReward: 28,
            itemRewardId: null,
            yieldsExhibitId: 'clue_silver_fletched_shaft',
            spawnCombatArchetypes: [],
            outcomeText: '布兰德右手复温，奉上拾获的《银漆尾羽断箭》，旋即架起长弓隐入雪窝为你封锁后路。'
          }
        ]
      },
      {
        id: 'frostridge_s2_ice_troll_sanctum',
        title: '冰柱祭坛的雷鸣龙卵',
        settlementId: 'frostridge_ice_troll_crag',
        worldPos: { x: 306, z: -326 },
        npcSpeaker: '独眼巨魔老萨满古尔格',
        propKind: 'shrine',
        sceneText: '冰窟腹地耸立三米冰笋，顶冠半封着一枚流转蓝电的青铜龙卵。白熊皮独眼巨魔萨满古尔格摇铃呲牙咆哮：偷雷蛋的铁皮虫子皆撕碎，除非献上更响的天火！',
        choices: [
          {
            id: 'frostridge_s2_c1_dragonborn_thunder_omen',
            label: '昂首释放龙威吐出电火气息，令迷信巨魔奉你为真神使者献出龙卵。',
            skill: null,
            dc: null,
            requiredTag: '[龙裔]',
            nextStageId: 'frostridge_s3_starfall_hearth',
            setWorldFlags: ['bronze_wyrm_egg_rescued', 'frostridge_trolls_awed'],
            factionDeltas: { starfall_arcanists: 12, border_wardens: 10 },
            xpReward: 175,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '古尔格五体投地亲手敲冰捧出青铜龙卵，更挥军冲下南坡去撕碎赶来的圣堂捕猎弩手！'
          },
          {
            id: 'frostridge_s2_c2_arcana_illusion_thunder',
            label: '以塑能音爆与幻光模拟雷神震怒劈开冰冠，趁群魔叩拜卷走龙卵。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'frostridge_s3_starfall_hearth',
            setWorldFlags: ['bronze_wyrm_egg_rescued'],
            factionDeltas: { starfall_arcanists: 14 },
            xpReward: 165,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '雷音十倍回荡冰穹，你趁冰屑纷飞用厚毯裹起青铜龙卵撤出冰窟，直奔西南星陨观星高塔。'
          },
          {
            id: 'frostridge_s2_c3_combat_fire_slay_trolls',
            label: '引燃炼金火遏制巨魔再生血肉，正面斩杀护卫夺下青铜龙卵。',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'frostridge_s3_starfall_hearth',
            setWorldFlags: ['bronze_wyrm_egg_rescued', 'frostridge_trolls_routed'],
            factionDeltas: { border_wardens: 16, silverwatch_order: 8 },
            xpReward: 180,
            goldReward: 65,
            itemRewardId: 'thundercliff_iron_boots',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['false_seal_pikeman', 'goblin_alchemist_bomber'],
            outcomeText: '烈焰斩断巨魔再生！你自宝堆起出《雷崖冷铁战靴》，抱起温热龙卵全速护送前往星陨观星高塔。'
          }
        ]
      },
      {
        id: 'frostridge_s3_starfall_hearth',
        title: '观星塔底的恒温星炉',
        settlementId: 'starfall_observatory',
        worldPos: { x: 254, z: -228 },
        npcSpeaker: '塑能学者伊利亚斯·雷羽',
        propKind: 'brazier',
        sceneText: '星陨塔底地热星炉暖意融融，青铜龙卵却凝着阻碍呼吸的死霜。激进学者伊利亚斯盯着蓄能晶柱热切提议：抽其半数雷电本源即可轰塌圣堂主门，若要今夜破壳反需倒灌风晶核！',
        choices: [
          {
            id: 'frostridge_s3_c1_nature_warm_hatch',
            label: '严拒抽髓，以温盐水与风晶核拭净死霜，助幼龙顺应天性破壳。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'frostridge_s4_bronze_sky_compact',
            setWorldFlags: ['wyrmling_healthy_hatching'],
            factionDeltas: { emerald_circle_druids: 14, silverwatch_order: 10, starfall_arcanists: 6 },
            xpReward: 165,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '死霜消融，青铜卵壳脆裂！翼展丈余的青铜幼龙昂首破壳而出，流淌蓝电的鼻尖亲昵轻蹭你的手背。'
          },
          {
            id: 'frostridge_s3_c2_wizard_symbiotic_charge',
            label: '重构星炉回路，引高空天雷同时滋养幼龙破壳与蓄能晶柱满载。',
            skill: null,
            dc: null,
            requiredTag: '[法师]',
            nextStageId: 'frostridge_s4_bronze_sky_compact',
            setWorldFlags: ['wyrmling_healthy_hatching', 'wyrm_lightning_capacitor_charged'],
            factionDeltas: { starfall_arcanists: 20, emerald_circle_druids: 8 },
            xpReward: 180,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '落雷贯柱而下！青铜幼龙沐雷欢鸣破壳，溢出余电亦将蓄能晶柱充至满格，伊利亚斯心服口服。'
          },
          {
            id: 'frostridge_s3_c3_arcana_siphon_capacitor',
            label: '在不伤性命底线下抽取表层雷暴充入电容，封存龙卵待春暖孵化。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'frostridge_s4_bronze_sky_compact',
            setWorldFlags: ['wyrm_lightning_capacitor_charged', 'wyrmling_dormant_preserved'],
            factionDeltas: { starfall_arcanists: 16, cinder_crown_cabal: 6, emerald_circle_druids: -8 },
            xpReward: 165,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '蔚蓝电弧充盈星塔雷霆晶柱，龙卵转入平稳深眠妥善封护，你则握有了轰穿黑曜护盾的雷暴杀招。'
          }
        ]
      },
      {
        id: 'frostridge_s4_bronze_sky_compact',
        title: '驭风露台的青铜雷翼',
        settlementId: 'starfall_observatory',
        worldPos: { x: 244, z: -242 },
        npcSpeaker: '幼龙奥瑞昂与司辰官奥萝拉',
        propKind: 'stele',
        sceneText: '观星塔顶驭风露台云海翻涌，北方裂冠黑烟在望。初生青铜幼龙奥瑞昂抖落翼尖电弧，以清越威严的龙语向恩人昂首请战：只要吹响雷鳞哨，它的第一口龙息便为你而吐！',
        choices: [
          {
            id: 'frostridge_s4_c1_persuasion_free_sky_ally',
            label: '以平等盟友之礼缔约，请青铜幼龙在决战自高空雷击黑曜尖塔。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['bronze_wyrmling_hatched_ally', 'aerial_wyrm_support_ready'],
            factionDeltas: { starfall_arcanists: 18, silverwatch_order: 12, emerald_circle_druids: 10 },
            xpReward: 235,
            goldReward: 95,
            itemRewardId: 'relic_bronze_wyrm_stormscale',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '奥瑞昂啄下初生胸鳞化作《霜脊青铜幼龙雷鳞符》赠你，振翅冲入云霄护航——圣堂高空防线自此洞开！'
          },
          {
            id: 'frostridge_s4_c2_dragonborn_kin_oath',
            label: '以太古龙语立下血裔守望誓，亲授俯冲战阵要诀结为生死同袍。',
            skill: null,
            dc: null,
            requiredTag: '[龙裔]',
            nextStageId: null,
            setWorldFlags: [
              'bronze_wyrmling_hatched_ally',
              'aerial_wyrm_support_ready',
              'draconic_kin_bond_forged'
            ],
            factionDeltas: { starfall_arcanists: 20, silverwatch_order: 15 },
            xpReward: 245,
            goldReward: 100,
            itemRewardId: 'relic_bronze_wyrm_stormscale',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '古龙语激起雪峰春雷，奥瑞昂额抵你前额献上《霜脊青铜幼龙雷鳞符》，誓在决战首轮轰碎主祭护罩！'
          },
          {
            id: 'frostridge_s4_c3_arcana_discharge_scroll_arsenal',
            label: '将星炉盈余雷能拓成高阶军备卷轴，送幼龙南迁温暖海岸避祸。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['wyrmling_sent_to_safe_coast', 'starfall_lightning_arsenal_armed'],
            factionDeltas: { starfall_arcanists: 20, emerald_circle_druids: 12 },
            xpReward: 225,
            goldReward: 110,
            itemRewardId: 'scroll_lightning_bolt_lv3',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '雷霆封入《三环闪电束卷轴》与星塔远程大阵，你目送初生青铜小龙乘南风飞向碧海晴空。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_hag_bog_bargain',
    name: '《垂柳泽的瞎眼契约》',
    nameEn: 'Blind Bargain of Willow-Reed Bog',
    icon: 'icon_skull',
    regionId: 'willow_reed_marsh',
    factionId: 'wayfarer_guild',
    recommendedLevel: 3,
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_sanctum_war_council'],
    yieldsExhibitIds: ['clue_melted_inspector_badge', 'clue_saltpeter_requisition'],
    tags: ['wilderness', 'marsh', 'hag', 'crowncrag', 'bargain'],
    lore: '垂柳泽绿鬼婆莫温握有遇害稽查官封入魂瓮的临终铁证，却索要契约者献出一目属性。走访金穗农庄断其替死发结，赴鸦冠药铺炼制颠茄假眼，零属性代价智胜鬼婆。',
    startStageId: 'hag_s1_reed_teahouse',
    stages: [
      {
        id: 'hag_s1_reed_teahouse',
        title: '芦苇泥屋的玻璃魂瓮',
        settlementId: 'willow_reed_marsh',
        worldPos: { x: -88, z: 246 },
        npcSpeaker: '沼泽药婆莫温婶婶',
        propKind: 'brazier',
        sceneText: '垂柳泽腐雾甜腻，枯柳泥屋檐下挂满盐水眼珠罐。驼背“莫温婶婶”拍着封有商会铜牌与青烟的玻璃瓮眯眼怪笑：留下右眼准星与一成机敏，同金穗庄汉子一样童叟无欺！',
        choices: [
          {
            id: 'hag_s1_c1_insight_spot_fey_clause',
            label: '看破精类交易不可强买的话术漏洞，借口先赴金穗农庄核实信誉。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'hag_s2_goldensheaf_blind_miller',
            setWorldFlags: ['hag_bargain_deferred', 'hag_true_nature_clocked'],
            factionDeltas: { wayfarer_guild: 8 },
            xpReward: 135,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你按住钱袋不立口契全身而退，决意先赴金穗农庄查明她口中旧契的替死把柄。'
          },
          {
            id: 'hag_s1_c2_warlock_patron_etiquette',
            label: '引精类契约古礼反客为主，点明无见证口头索目在沼泽集会亦无效。',
            skill: null,
            dc: null,
            requiredTag: '[邪术师]',
            nextStageId: 'hag_s2_goldensheaf_blind_miller',
            setWorldFlags: ['hag_bargain_deferred', 'hag_warlock_clause_invoked'],
            factionDeltas: { wayfarer_guild: 10, cinder_crown_cabal: 6 },
            xpReward: 145,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '莫温慈祥假皮微抽，忌惮你背后的宗主律条，承诺魂瓮三日不移，放你前往金穗农庄探底。'
          },
          {
            id: 'hag_s1_c3_arcana_inspect_soul_jar',
            label: '借端详魂瓮暗测封蜡成分，查明鬼婆替死秽物寄宿于金穗农庄。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'hag_s2_goldensheaf_blind_miller',
            setWorldFlags: ['hag_bargain_deferred', 'hag_heartstone_tether_sensed'],
            factionDeltas: { starfall_arcanists: 10 },
            xpReward: 140,
            goldReward: 28,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '封蜡混有金穗麦糠与泪盐——鬼婆命匣正借农庄立约者替死，须先赴金穗农庄斩断外庄契根！'
          }
        ]
      },
      {
        id: 'hag_s2_goldensheaf_blind_miller',
        title: '金穗农庄的瞎眼磨工',
        settlementId: 'goldensheaf_hamlet',
        worldPos: { x: 42, z: 186 },
        npcSpeaker: '磨工约拿与农妇玛塔',
        propKind: 'campsite',
        sceneText: '金穗农庄打谷场冷清，独眼蒙血布的磨工约拿摸索修轮。妻子玛塔拉你入草垛后掏出一束缠黑指甲的血发结：约拿为护庄民免遭抓丁献出一眼，如今每逢泽雾便心口如针扎！',
        choices: [
          {
            id: 'hag_s2_c1_nature_extract_hag_token',
            label: '以银刀挑断血发结寄生菌丝，无损磨工性命取走鬼婆真名指甲。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'hag_s3_crowncrag_apothecary',
            setWorldFlags: ['hag_hair_fetish_severed', 'miller_jonah_protected'],
            factionDeltas: { wayfarer_guild: 10, sunken_bell_abbey: 10 },
            xpReward: 150,
            goldReward: 32,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '黑丝遇银即缩，约拿面色复红。你以铅盒封妥带真名气息的黑指甲，北上鸦冠城鸦羽药剂铺求破契奇药。'
          },
          {
            id: 'hag_s2_c2_religion_cleanse_hearth',
            label: '于门槛绘晨曦圣盐圈隔绝窥视，并自庄长旧账查获强征火油副单。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: 'hag_s3_crowncrag_apothecary',
            setWorldFlags: ['hag_hair_fetish_severed', 'goldensheaf_salt_warded'],
            factionDeltas: { sunken_bell_abbey: 14, border_wardens: 6 },
            xpReward: 155,
            goldReward: 38,
            itemRewardId: null,
            yieldsExhibitId: 'clue_saltpeter_requisition',
            spawnCombatArchetypes: [],
            outcomeText: '圣盐斩断替死邪线，庄长感激塞来私兵遗落的《灰蜡火油征购单》，送你赴鸦冠城配制反噬奇药。'
          },
          {
            id: 'hag_s2_c3_tiefling_burn_tether',
            label: '以控温炼狱火星灼断替死咒线保留黑指甲，先令沼泽鬼婆暗吃闷亏。',
            skill: null,
            dc: null,
            requiredTag: '[提夫林]',
            nextStageId: 'hag_s3_crowncrag_apothecary',
            setWorldFlags: ['hag_hair_fetish_severed', 'hag_morwen_weakened'],
            factionDeltas: { border_wardens: 10, wayfarer_guild: 10 },
            xpReward: 155,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_saltpeter_requisition',
            spawnCombatArchetypes: [],
            outcomeText: '发结传出遥远凄厉鸮嘶，鬼婆替死护盾已废！庄民奉上《灰蜡火油征购单》，送你北赴鸦冠药剂铺。'
          }
        ]
      },
      {
        id: 'hag_s3_crowncrag_apothecary',
        title: '鸦羽药铺的颠茄假眼',
        settlementId: 'anchor_high_town',
        worldPos: { x: 150, z: -104 },
        npcSpeaker: '药剂大师薇拉·鸦羽',
        propKind: 'brazier',
        sceneText: '鸦冠西巷药铺曲颈甑蓝焰微沸。药剂大师薇拉夹起鬼婆黑指甲冷笑：以真名指甲混夜颠茄汁与水银镜粉凝成映你瞳影的“琉璃假眼”，待她吞下缔约，奇毒便从喉内锁死妖声！',
        choices: [
          {
            id: 'hag_s3_c1_nature_brew_belladonna_eye',
            label: '亲控文火蒸馏，将颠茄奇毒与镜粉凝成自带体温的逼真琉璃眼。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'hag_s4_bog_root_reckoning',
            setWorldFlags: ['belladonna_mirror_eye_brewed'],
            factionDeltas: { wayfarer_guild: 12, starfall_arcanists: 6 },
            xpReward: 160,
            goldReward: 40,
            itemRewardId: 'potion_of_speed',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '琉璃假眼血丝惟妙惟肖，内蕴封喉麻痹猛毒。薇拉赠你加速药水，助你重返垂柳芦苇泽收网。'
          },
          {
            id: 'hag_s3_c2_arcana_inscribe_reversal_glyph',
            label: '于假眼瞳底微刻逆向精类契印，鬼婆一咽即强制解除金穗庄旧咒。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'hag_s4_bog_root_reckoning',
            setWorldFlags: ['belladonna_mirror_eye_brewed', 'hag_contract_reversal_primed'],
            factionDeltas: { starfall_arcanists: 14, sunken_bell_abbey: 10 },
            xpReward: 170,
            goldReward: 45,
            itemRewardId: 'potion_of_speed',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '微尘般的反噬铭文隐入假瞳深处。薇拉拍案叫绝并赠加速药水，送你回垂柳泽智擒老妪。'
          },
          {
            id: 'hag_s3_c3_wizard_true_name_binding',
            label: '借指甲残屑推算莫温在妖精荒野的本名音节，将禁言咒封入药心。',
            skill: null,
            dc: null,
            requiredTag: '[法师]',
            nextStageId: 'hag_s4_bog_root_reckoning',
            setWorldFlags: ['belladonna_mirror_eye_brewed', 'hag_truename_known'],
            factionDeltas: { starfall_arcanists: 16 },
            xpReward: 170,
            goldReward: 45,
            itemRewardId: 'potion_of_speed',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '手握妖精真名与颠茄假眼双杀器，垂柳泽绿鬼婆已成瓮中之鳖，你携加速药水星夜返泽。'
          }
        ]
      },
      {
        id: 'hag_s4_bog_root_reckoning',
        title: '吞下假眼的绿鬼婆',
        settlementId: 'willow_reed_marsh',
        worldPos: { x: -96, z: 258 },
        npcSpeaker: '绿鬼婆莫温',
        propKind: 'shrine',
        sceneText: '沉骨树根窟内，贪婪的莫温一口吞下你抛入契盘的“琉璃假眼”——人皮骤裂现出八尺绿疣鬼婆真身！颠茄镜毒与反噬契印瞬间封死其紫黑咽喉，连金穗替死路亦已断绝！',
        choices: [
          {
            id: 'hag_s4_c1_deception_outwit_clean_sweep',
            label: '朗读契约宣告“映眼之珠”已收讫，勒令交出魂瓮并归还磨工真眼。',
            skill: '欺瞒',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'hag_morwen_outwitted',
              'goldensheaf_curses_broken',
              'zero_ability_price_paid'
            ],
            factionDeltas: { wayfarer_guild: 22, sunken_bell_abbey: 14 },
            xpReward: 235,
            goldReward: 105,
            itemRewardId: 'blind_pilgrim_rosary',
            yieldsExhibitId: 'clue_melted_inspector_badge',
            spawnCombatArchetypes: [],
            outcomeText: '受精类铁律与奇毒双钳，鬼婆呕血奉上《半融的稽查官铜牌》、磨工眼眸灵光与《盲朝圣者念珠》钻泥逃遁，你未损半分属性大获全胜！'
          },
          {
            id: 'hag_s4_c2_warlock_extort_coven_aid',
            label: '念破莫温荒野真名扣死命门，夺回铜牌并勒令决战夜放毒雾袭敌后勤。',
            skill: null,
            dc: null,
            requiredTag: '[邪术师]',
            nextStageId: null,
            setWorldFlags: ['hag_morwen_outwitted', 'hag_coven_debt_held', 'goldensheaf_curses_broken'],
            factionDeltas: { cinder_crown_cabal: 14, wayfarer_guild: 18 },
            xpReward: 245,
            goldReward: 120,
            itemRewardId: 'cinder_pact_ritual_dagger',
            yieldsExhibitId: 'clue_melted_inspector_badge',
            spawnCombatArchetypes: [],
            outcomeText: '真名如箍勒魂，莫温颤抖献上《半融的稽查官铜牌》与《余烬密约祭刃》，解尽农庄旧咒并立血誓在决战夜迷雾吞敌！'
          },
          {
            id: 'hag_s4_c3_combat_slay_paralyzed_hag',
            label: '趁鬼婆喉痹失声无法召援，拔刃斩除祸害河谷多年的食人妖物。',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['hag_morwen_slain', 'goldensheaf_curses_broken'],
            factionDeltas: { border_wardens: 20, silverwatch_order: 14, wayfarer_guild: 16 },
            xpReward: 240,
            goldReward: 115,
            itemRewardId: 'blind_pilgrim_rosary',
            yieldsExhibitId: 'clue_melted_inspector_badge',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte'],
            outcomeText: '失却替死符的绿鬼婆伏诛枯柳下！泽雾消散，你自树洞起出《半融的稽查官铜牌》与《盲朝圣者念珠》，金穗庄重见天日。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_gith_astral_anchor',
    name: '《坠落的星界银剑碎片》',
    nameEn: 'Shard of the Fallen Astral Silver-Blade',
    icon: 'icon_sword',
    regionId: 'basalt_hex_cliffs',
    factionId: 'githyanki_astral_vanguard',
    recommendedLevel: 4,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_starfall_astrolabe',
      'chain_myconid_spore_memory',
      'chain_sanctum_war_council'
    ],
    yieldsExhibitIds: ['clue_ciphered_saddle_tally', 'clue_violet_ash_phial'],
    tags: ['arcane', 'githyanki', 'astral', 'basalt_cliffs', 'planar'],
    lore: '裂冠位面虹吸扯落一艘吉斯洋基快船坠于六棱玄武崖，核心银剑调律片遭圣堂密探夺往审判水牢底舱。调停吉斯百夫长与星陨奥术师，夺回断刃铸就跨界同盟。',
    startStageId: 'gith_s1_basalt_crash_crater',
    stages: [
      {
        id: 'gith_s1_basalt_crash_crater',
        title: '六棱玄武崖的星船残骸',
        settlementId: 'basalt_hex_cliffs',
        worldPos: { x: 226, z: -158 },
        npcSpeaker: '吉斯洋基百夫长沃斯卡',
        propKind: 'shrine',
        sceneText: '黑色六棱玄武崖顶砸出焦琉璃陨坑，符文龙骨悬空微颤。负伤的吉斯百夫长沃斯卡横剑逼退星陨青年学者：北方私开的星界虹吸扯碎了航标，而核心银剑调律片已被灰蜡贼抢走！',
        choices: [
          {
            id: 'gith_s1_c1_githyanki_protocol_parley',
            label: '行图拉什星舰军礼喝止对峙，以同族之名接管追回银剑指挥权。',
            skill: null,
            dc: null,
            requiredTag: '[吉斯洋基]',
            nextStageId: 'gith_s2_starfall_planar_trace',
            setWorldFlags: ['gith_truce_brokered', 'gith_kin_authority_recognized'],
            factionDeltas: { githyanki_astral_vanguard: 22, starfall_arcanists: 8 },
            xpReward: 155,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '沃斯卡收剑槌胸领命，星陨学者亦松气附议，邀你共赴星陨观星高塔测定被劫银剑残片方位。'
          },
          {
            id: 'gith_s1_c2_arcana_mediate_siphon_threat',
            label: '指出残片若嵌裂冠祭坛必锁死返航星门，促成吉斯小队与星塔联手。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'gith_s2_starfall_planar_trace',
            setWorldFlags: ['gith_truce_brokered'],
            factionDeltas: { githyanki_astral_vanguard: 14, starfall_arcanists: 14 },
            xpReward: 150,
            goldReward: 32,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '利害剖明令高傲的沃斯卡收剑入鞘，交出感应护手残铁，同意随你先赴星陨高塔追踪窃贼。'
          },
          {
            id: 'gith_s1_c3_perception_track_pack_mule',
            label: '勘验陨坑折断蹄铁与铅木屑，追踪圣堂密探驮骡撤退方向。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gith_s2_starfall_planar_trace',
            setWorldFlags: ['gith_truce_brokered', 'gith_thief_mule_tracked'],
            factionDeltas: { border_wardens: 10, githyanki_astral_vanguard: 12 },
            xpReward: 145,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_ciphered_saddle_tally',
            spawnCombatArchetypes: [],
            outcomeText: '你自岩缝搜出密探遗落的《鞍架夹层暗码货单》，证实铅封残片退往西北，遂赴星陨高塔借探魔镜精确定位。'
          }
        ]
      },
      {
        id: 'gith_s2_starfall_planar_trace',
        title: '星陨禁廊的共鸣寻踪',
        settlementId: 'starfall_observatory',
        worldPos: { x: 242, z: -230 },
        npcSpeaker: '馆员瑟兰与百夫长沃斯卡',
        propKind: 'stele',
        sceneText: '星陨禁书廊水银盘锯齿波剧震：三寸纯铅水牢正屏蔽银剑律动，方位直指西南废弃审判水牢底舱！然而馆内长老欲留剑铸护城锚，沃斯卡则誓死捍卫吉斯圣物不容凡人染指。',
        choices: [
          {
            id: 'gith_s2_c1_highelf_astral_resonance',
            label: '以精灵高阶奥术证明音叉轻叩一次即可无损拓频，兼全归剑与护城。',
            skill: null,
            dc: null,
            requiredTag: '[高等精灵]',
            nextStageId: 'gith_s3_gaol_lead_subvault',
            setWorldFlags: ['gith_harmonic_compromise_prepared'],
            factionDeltas: { starfall_arcanists: 16, githyanki_astral_vanguard: 14 },
            xpReward: 165,
            goldReward: 42,
            itemRewardId: 'itm_coldiron_tuning_fork',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '两派欣然折服！馆员奉上《第七响冷铁音叉》供现场拓取反星界基频，联手直扑审判水牢。'
          },
          {
            id: 'gith_s2_c2_insight_keep_both_sides_keen',
            label: '暂不许诺归属，促请双方各派精锐合攻水牢底舱，夺回实物再议。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gith_s3_gaol_lead_subvault',
            setWorldFlags: ['gaol_subvault_pinpointed'],
            factionDeltas: { starfall_arcanists: 10, githyanki_astral_vanguard: 10 },
            xpReward: 155,
            goldReward: 38,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你稳住骄傲的剑士与学者，取得底舱铅门破障卷轴，拔营疾驰废弃审判水牢。'
          },
          {
            id: 'gith_s2_c0_arcana_triangulate_lead_shield',
            label: '测算水银盘锯齿衰减周期，锁定三寸铅门下的唯一泄能死角。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'gith_s3_gaol_lead_subvault',
            setWorldFlags: ['gaol_subvault_pinpointed', 'lead_vault_seam_located'],
            factionDeltas: { starfall_arcanists: 14, githyanki_astral_vanguard: 10 },
            xpReward: 160,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你精准标出底舱排潮铅管的屏蔽缝隙，沃斯卡与瑟兰一致按你的突破方案进袭水牢。'
          },
          {
            id: 'gith_s2_c3_wizard_decode_psionic_echo',
            label: '捕捉盘面灵能谐波，提前破译水牢底舱的心灵震爆反制法阵。',
            skill: null,
            dc: null,
            requiredTag: '[法师]',
            nextStageId: 'gith_s3_gaol_lead_subvault',
            setWorldFlags: ['gaol_subvault_pinpointed', 'psionic_ward_predecoded'],
            factionDeltas: { starfall_arcanists: 15, githyanki_astral_vanguard: 8 },
            xpReward: 160,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '圣堂滥用银剑构筑的灵能陷阱已被你看穿底牌，水牢底舱夺剑之路再无阻碍。'
          }
        ]
      },
      {
        id: 'gith_s3_gaol_lead_subvault',
        title: '审判水牢的铅封底舱',
        settlementId: 'abandoned_inquisitor_gaol',
        worldPos: { x: 58, z: -182 },
        npcSpeaker: '圣堂缚灵主祭卡萨尔',
        propKind: 'brazier',
        sceneText: '水牢底层三道纯铅闸门后紫焰森然，《星界银剑调律残片》被四条逆铭链悬于阵心，正强拽灰白星界灵体灌入水银石棺！缚灵主祭卡萨尔狂笑结印死护位面锚针。',
        choices: [
          {
            id: 'gith_s3_c1_githyanki_psionic_reclaim',
            label: '激发天生灵能呼唤母剑真名，令银剑残片崩断铁链飞回掌中斩敌。',
            skill: null,
            dc: null,
            requiredTag: '[吉斯洋基]',
            nextStageId: 'gith_s4_basalt_astral_beacon',
            setWorldFlags: ['githyanki_silver_shard_recovered', 'planar_siphon_weakened'],
            factionDeltas: { githyanki_astral_vanguard: 20 },
            xpReward: 185,
            goldReward: 60,
            itemRewardId: 'cold_iron_armorbreaker_longsword',
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte'],
            outcomeText: '残片龙吟断链跃入你手，失控法阵反噬炸裂！剿灭卡萨尔后，你收妥残片、《冷焰紫灰玻璃管》与破甲长剑返崖。'
          },
          {
            id: 'gith_s3_c2_arcana_sever_chains',
            label: '以反制法诀依次敲碎四方导魔节点，安全摘下残片废去移魂棺。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'gith_s4_basalt_astral_beacon',
            setWorldFlags: ['githyanki_silver_shard_recovered', 'planar_siphon_weakened'],
            factionDeltas: { starfall_arcanists: 14, sunken_bell_abbey: 10 },
            xpReward: 175,
            goldReward: 55,
            itemRewardId: 'cold_iron_armorbreaker_longsword',
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'false_seal_pikeman'],
            outcomeText: '导魔链寸断、星界漏斗闭合！击毙狂怒扑来的卡萨尔后，你携银剑残片与《冷焰紫灰玻璃管》返回玄武崖。'
          },
          {
            id: 'gith_s3_c3_religion_banish_tethered_spirits',
            label: '倾覆圣水盆驱散被拘异界残魂，趁主祭遭灵体反扑夺回银剑残片。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gith_s4_basalt_astral_beacon',
            setWorldFlags: ['githyanki_silver_shard_recovered', 'planar_siphon_weakened'],
            factionDeltas: { sunken_bell_abbey: 16, silverwatch_order: 8 },
            xpReward: 175,
            goldReward: 52,
            itemRewardId: null,
            yieldsExhibitId: 'clue_violet_ash_phial',
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte'],
            outcomeText: '脱困残魂尖啸反噬主祭，你趁势斩链收回银剑调律残片，装妥《冷焰紫灰玻璃管》撤回玄武断崖。'
          }
        ]
      },
      {
        id: 'gith_s4_basalt_astral_beacon',
        title: '星界剑盟与镇界罗盘',
        settlementId: 'basalt_hex_cliffs',
        worldPos: { x: 232, z: -164 },
        npcSpeaker: '百夫长沃斯卡与特使瑟兰',
        propKind: 'stele',
        sceneText: '玄武六棱崖暮色苍茫，伤愈的吉斯剑士与捧秘银匣的星陨特使分立两侧。掌心银剑残片微光流转——归剑可换星界突击队参战，留匣可锁死十里星界维度，请作决断。',
        choices: [
          {
            id: 'gith_s4_c1_return_shard_gith_alliance',
            label: '将银剑原片荣誉归还沃斯卡，换取吉斯星界剑士任决战突击先锋。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['githyanki_vanguard_allied', 'gith_blade_returned_with_honor'],
            factionDeltas: { githyanki_astral_vanguard: 28, starfall_arcanists: -4 },
            xpReward: 235,
            goldReward: 95,
            itemRewardId: 'relic_gith_silver_tuning_shard',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '沃斯卡切下副刃铸成《星界银剑调律残片》回赠信义，率全体吉斯剑士立军令：不踏平裂冠圣堂绝不返航！'
          },
          {
            id: 'gith_s4_c2_githyanki_shared_astral_hunt',
            label: '命星陨学派现场无损拓频，由你亲执银剑残片统帅星界分队参战。',
            skill: null,
            dc: null,
            requiredTag: '[吉斯洋基]',
            nextStageId: null,
            setWorldFlags: ['githyanki_vanguard_allied', 'starfall_astral_jammer_forged'],
            factionDeltas: { githyanki_astral_vanguard: 30, starfall_arcanists: 18 },
            xpReward: 250,
            goldReward: 110,
            itemRewardId: 'relic_gith_silver_tuning_shard',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '星陨罗盘顺利录得镇界频率，沃斯卡奉《星界银剑调律残片》为统兵信物——迷踪剑士与星塔结界终局合璧！'
          },
          {
            id: 'gith_s4_c3_arcana_forge_dimensional_anchor',
            label: '助瑟兰无损共鸣铸就星陨次元锚，送沃斯卡小队借末道星门返航。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['starfall_astral_jammer_forged', 'gith_skiff_departed_peacefully'],
            factionDeltas: { starfall_arcanists: 24, githyanki_astral_vanguard: 14 },
            xpReward: 235,
            goldReward: 100,
            itemRewardId: 'relic_gith_silver_tuning_shard',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '无损拓频筑成锁死异界增援的次元大阵，沃斯卡临别留下《星界银剑调律残片》致敬，银帆没入天际。'
          }
        ]
      }
    ]
  },
  {
    id: 'chain_sanctum_war_council',
    name: '《裂冠前夜诸派盟约》',
    nameEn: 'Eve of the Split Crown: Grand Concord of the Ten Powers',
    icon: 'icon_crown',
    regionId: 'anchor_mill_gorge',
    factionId: 'silverwatch_order',
    recommendedLevel: 5,
    prerequisiteFlags: ['hidden_main_quest_emerged'],
    linkedQuestIds: [
      'chain_starfall_astrolabe',
      'chain_emerald_leyline_blight',
      'chain_myconid_spore_memory',
      'chain_sunken_abbey_bell',
      'chain_blackwake_under_river',
      'chain_barrow_oathbreaker',
      'chain_frostridge_wyrm_egg',
      'chain_hag_bog_bargain',
      'chain_gith_astral_anchor'
    ],
    yieldsExhibitIds: [],
    tags: [
      'endgame',
      'war_council',
      'factions',
      'vanguard',
      'obsidian_pylons',
      'abyssal_sanctum'
    ],
    lore: '三曜铁证揭破裂冠阴谋，剑湾河谷十派密使在暴雪前夜齐聚沙盘。统合宿怨定立盟约，于白银军塞编组三路先锋、赴沉钟古环祝圣破塔楔，一举轰塌圣堂外环黑曜方尖塔！',
    startStageId: 'council_s1_oak_barrel_wartable',
    stages: [
      {
        id: 'council_s1_oak_barrel_wartable',
        title: '橡木桶旅店的十方沙盘',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 18, z: -2 },
        npcSpeaker: '商督霍尔顿与十派密使',
        propKind: 'stele',
        sceneText: '冬至前夜冻雨敲窗，旅店长桌羊皮沙盘压着河谷十派徽记。商督霍尔顿与巡林统领伊格纳茨争执不下：强攻黑曜高桥等于填命，主攻、暗渠奇袭与战后封矿必须今夜立下章程！',
        choices: [
          {
            id: 'council_s1_c1_persuasion_grand_charter',
            label: '将推演铁证拍上沙盘核心，定立《冬至讨逆盟约》：毁魂炉、矿归公！',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'council_s2_silverwatch_vanguard_muster',
            setWorldFlags: ['war_council_charter_drafted'],
            factionDeltas: {
              wayfarer_guild: 15,
              border_wardens: 15,
              sunken_bell_abbey: 12,
              silverwatch_order: 12
            },
            xpReward: 180,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '铁证压服私心，霍尔顿与伊格纳茨率先摁下血印，十派密使齐签盟约，相约拂晓于白银守望军塞混编先锋！'
          },
          {
            id: 'council_s1_c2_insight_reconcile_old_grudges',
            label: '点破黑帆船队、灰矮人工匠与白银军塞防务互补，以战时特赦释嫌。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'council_s2_silverwatch_vanguard_muster',
            setWorldFlags: ['war_council_charter_drafted', 'outlaw_factions_amnestied'],
            factionDeltas: {
              blackwake_freebooters: 18,
              cinder_crown_cabal: 16,
              silverwatch_order: 10,
              myconid_spore_circle: 12
            },
            xpReward: 185,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '军塞签署豁免令，黑帆纤夫与离叛监炉官尽消顾虑，当场献出圣堂全套布防图与水门时刻表！'
          },
          {
            id: 'council_s1_c3_dragonborn_supreme_command',
            label: '以百战统帅气魄剑钉沙盘北端，宣告畏缩内耗者皆视同深渊帮凶。',
            skill: null,
            dc: null,
            requiredTag: '[龙裔]',
            nextStageId: 'council_s2_silverwatch_vanguard_muster',
            setWorldFlags: ['war_council_charter_drafted', 'supreme_vanguard_authority'],
            factionDeltas: { silverwatch_order: 18, border_wardens: 18, githyanki_astral_vanguard: 14 },
            xpReward: 190,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '满堂折服于决断锋芒，十方势力一致推举你执掌讨伐联军帅印，拔营移师白银军塞点兵！'
          }
        ]
      },
      {
        id: 'council_s2_silverwatch_vanguard_muster',
        title: '白银校场的三路点兵',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 152, z: 144 },
        npcSpeaker: '罗兰统领与各派先锋官',
        propKind: 'brazier',
        sceneText: '白银军塞校场甲叶铿锵，重骑强弩、翠环古树、暗河驳船、蕈人孢使与星界剑士齐列雪中。罗兰统领双手奉上虎符，请你按高桥正面、地下暗渠与高空三线分派攻坚职责。',
        choices: [
          {
            id: 'council_s2_c1_tactical_three_prong_deployment',
            label: '令重骑与古树正面压桥、巡林卫据崖狙击、黑帆与蕈人自暗渠奇袭。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'council_s3_abbey_pylon_counterrite',
            setWorldFlags: ['allied_vanguard_units_deployed', 'vanguard_formation_anvil_and_river'],
            factionDeltas: {
              silverwatch_order: 16,
              emerald_circle_druids: 14,
              border_wardens: 14,
              blackwake_freebooters: 14
            },
            xpReward: 190,
            goldReward: 70,
            itemRewardId: 'silverwatch_heavy_crossbow',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三路部署严丝合缝！罗兰奉上精工《白银守望重弩》，全军开赴沉钟修道院接受战前破魔祝圣。'
          },
          {
            id: 'council_s2_c2_githyanki_astral_decapitation',
            label: '将吉斯迷踪剑士与青铜幼龙编为斩首队，总攻瞬间空降撕裂高台祭司。',
            skill: null,
            dc: null,
            requiredTag: '[吉斯洋基]',
            nextStageId: 'council_s3_abbey_pylon_counterrite',
            setWorldFlags: ['allied_vanguard_units_deployed', 'vanguard_formation_astral_sky_strike'],
            factionDeltas: { githyanki_astral_vanguard: 20, starfall_arcanists: 14, silverwatch_order: 12 },
            xpReward: 195,
            goldReward: 75,
            itemRewardId: 'potion_of_speed',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '立体斩首战术令剑湾诸将耳目一新，重步兵牵制与高空突袭完美咬合，联军士气暴涨！'
          },
          {
            id: 'council_s2_c0_persuasion_combined_arms_oath',
            label: '混编灰铁重弩、白银铁骑与沉钟随军牧者互保推进，正侧两线齐发。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'council_s3_abbey_pylon_counterrite',
            setWorldFlags: ['allied_vanguard_units_deployed', 'vanguard_formation_combined_arms'],
            factionDeltas: { silverwatch_order: 16, wayfarer_guild: 16, sunken_bell_abbey: 14 },
            xpReward: 190,
            goldReward: 72,
            itemRewardId: 'silverwatch_heavy_crossbow',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '重盾护弩、圣光策应奇兵的章程令诸将心折，联军携《白银守望重弩》浩荡开赴沉钟古环。'
          },
          {
            id: 'council_s2_c3_druid_wilderness_envelopment',
            label: '以翠环棘墙与幽暗孢雾先行封死裂谷两翼退路，令外环守军首尾难顾。',
            skill: null,
            dc: null,
            requiredTag: '[德鲁伊]',
            nextStageId: 'council_s3_abbey_pylon_counterrite',
            setWorldFlags: ['allied_vanguard_units_deployed', 'vanguard_formation_living_siege'],
            factionDeltas: { emerald_circle_druids: 20, myconid_spore_circle: 18, border_wardens: 12 },
            xpReward: 195,
            goldReward: 70,
            itemRewardId: 'potion_of_greater_healing',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '森根与孢雾化作天罗地网，联军零折损稳步压向圣堂黑曜塔阵，先赴沉钟古环祝圣。'
          }
        ]
      },
      {
        id: 'council_s3_abbey_pylon_counterrite',
        title: '沉钟古环的破塔祝圣',
        settlementId: 'anchor_sunken_abbey',
        worldPos: { x: -152, z: 128 },
        npcSpeaker: '修女玛格达与司辰官奥萝拉',
        propKind: 'shrine',
        sceneText: '出征前夜，排干积水的沉钟立石间七座净火熊熊。玛格达与奥萝拉指向圣银熔铸的三枚“破塔谐振楔”：圣堂外环三座十米黑曜方尖塔不毁，主祭便有不竭护盾，请定破塔法门！',
        choices: [
          {
            id: 'council_s3_c1_arcana_attune_breaker_wedges',
            label: '亲手校准三枚破塔谐振楔逆相位，使其触及塔基即引魔网过载崩塌。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'council_s4_shatter_obsidian_pylons',
            setWorldFlags: ['pylon_breaker_wedges_attuned'],
            factionDeltas: { starfall_arcanists: 18, sunken_bell_abbey: 14 },
            xpReward: 200,
            goldReward: 75,
            itemRewardId: 'scroll_fireball_lv3',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '圣银冷铁楔清越齐鸣，奥萝拉另赠《三环火球术卷轴》——明日黑曜塔阵必在谐振中土崩瓦解！'
          },
          {
            id: 'council_s3_c2_religion_consecrate_six_knells',
            label: '率守夜修士齐诵六响镇魂礼赞，将破邪圣火注入先锋每一柄兵刃。',
            skill: '宗教',
            dc: 13,
            requiredTag: null,
            nextStageId: 'council_s4_shatter_obsidian_pylons',
            setWorldFlags: ['pylon_breaker_wedges_attuned', 'allied_weapons_consecrated'],
            factionDeltas: { sunken_bell_abbey: 22, silverwatch_order: 14 },
            xpReward: 200,
            goldReward: 75,
            itemRewardId: 'sunken_abbey_vigil_halfplate',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '净白辉光爬满联军枪戟与破塔楔，玛格达为你披上《沉钟守夜半身甲》，钟鸣六响送大军北征！'
          },
          {
            id: 'council_s3_c3_cleric_highelf_dual_rite',
            label: '以自身贯通晨曦圣火与古环地脉，令破塔楔兼备碎盾与净除汞雾之威。',
            skill: null,
            dc: null,
            requiredTag: '[牧师]',
            nextStageId: 'council_s4_shatter_obsidian_pylons',
            setWorldFlags: [
              'pylon_breaker_wedges_attuned',
              'allied_weapons_consecrated',
              'sanctum_miasma_neutralized'
            ],
            factionDeltas: { sunken_bell_abbey: 24, emerald_circle_druids: 12 },
            xpReward: 210,
            goldReward: 80,
            itemRewardId: 'sunken_abbey_vigil_halfplate',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '金色圣焰在三枚谐振楔表凝成不灭晨星，披上《沉钟守夜半身甲》的联军士气如虹，连夜兵临焦岩绝壁！'
          }
        ]
      },
      {
        id: 'council_s4_shatter_obsidian_pylons',
        title: '黑曜方尖塔的崩塌时刻',
        settlementId: 'anchor_abyss_cathedral',
        worldPos: { x: -24, z: -288 },
        npcSpeaker: '联军诸将与外环守御官',
        propKind: 'brazier',
        sceneText: '冬至暴雪席卷焦岩，裂冠圣堂在血雷下现出真容，三座黑曜方尖塔正向倒悬祭坛输送紫黑护盾！总攻号响，铁骑压桥、巨根破岩、黑帆奇兵出水门——只待你钉入最后的破塔楔！',
        choices: [
          {
            id: 'council_s4_c1_arcana_overload_pylon_nexus',
            label: '踏上主塔基座将谐振楔楔入魔能节点，引三座黑曜塔连锁过载炸裂。',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'war_council_concord_sealed',
              'allied_vanguard_units_deployed',
              'sanctum_obsidian_pylons_disabled',
              'sanctum_final_assault_ready'
            ],
            factionDeltas: {
              starfall_arcanists: 20,
              silverwatch_order: 20,
              sunken_bell_abbey: 20,
              wayfarer_guild: 18
            },
            xpReward: 300,
            goldReward: 150,
            itemRewardId: 'cinder_crown_blacksteel_plate',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'false_seal_pikeman'],
            outcomeText: '湛蓝谐振波瞬间震碎三座十米黑曜巨塔，内殿不灭护盾烟消云散！诸派先锋死拖外军，奉上《裂冠黑钢全身甲》助你直登祭坛！'
          },
          {
            id: 'council_s4_c2_highelf_or_wizard_planar_sever',
            label: '借星陨光束与银剑同频斩断黑曜塔地脉脐带，化溃散魔能护佑全队。',
            skill: null,
            dc: null,
            requiredTag: '[高等精灵]',
            nextStageId: null,
            setWorldFlags: [
              'war_council_concord_sealed',
              'allied_vanguard_units_deployed',
              'sanctum_obsidian_pylons_disabled',
              'sanctum_final_assault_ready',
              'party_planar_aegis_blessed'
            ],
            factionDeltas: { starfall_arcanists: 25, githyanki_astral_vanguard: 20, silverwatch_order: 18 },
            xpReward: 310,
            goldReward: 150,
            itemRewardId: 'shattered_cinder_crown_true_seal',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三座黑曜塔在银蓝星辉中化作无害晶砂，内殿主祭惊怒嘶吼！十派联军护卫两翼，你佩上《烬冠真印圣物》踏入终局决战！'
          },
          {
            id: 'council_s4_c3_athletics_vanguard_charge_breach',
            label: '率白银重骑、灰旗英灵与巡林卫正面凿穿卫队，一锤砸入破塔主楔。',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'war_council_concord_sealed',
              'allied_vanguard_units_deployed',
              'sanctum_obsidian_pylons_disabled',
              'sanctum_final_assault_ready'
            ],
            factionDeltas: {
              silverwatch_order: 24,
              border_wardens: 22,
              wayfarer_guild: 18,
              emerald_circle_druids: 18
            },
            xpReward: 300,
            goldReward: 160,
            itemRewardId: 'split_crown_forged_amulet',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['sanctum_quicksilver_acolyte', 'false_seal_pikeman'],
            outcomeText: '重锤如雷震断主方尖塔，轰然砸开圣堂内殿大门！盟军筑起铁壁挡住潮水杂兵，你佩上《裂冠重铸护符》昂首登坛！'
          }
        ]
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * CHAIN B-11: SERINA STARASH COMPANION PERSONAL ARC (FLOATING RUINS & ORRERY)
   * ------------------------------------------------------------------------ */
  {
    id: 'chain_companion_serina_floating_astrolabe',
    name: '《浮空星环残岛与云顶浑天仪》',
    nameEn: 'Floating Skyring Ruins & The Cloudpeak Orrery',
    icon: 'icon_fireball',
    companionId: 'serina_starash',
    regionId: 'starfall_observatory',
    factionId: 'starfall_arcanists',
    macroPowerIds: ['neutral_astral_monastic_order', 'kingdom_crowncrag_east', 'faction_frostbone_troll_clan'],
    recommendedLevel: 4,
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_starfall_astrolabe', 'chain_druidic_floating_skyroot_sanctum'],
    yieldsExhibitIds: ['clue_brass_astrolabe_ring'],
    tags: ['companion_arc', 'serina_starash', 'floating_ruins', 'astral_monastic_order'],
    lore: '瑟琳娜苦寻多年的上古浮空奥术残岛在北境雪峰云海现出轮廓，云顶星穹苦修隐修院的黄铜浑天转仪却因霜骸寒霜符文女巫窃走重力锚晶而失衡倾斜，残岛随时可能坠毁山谷。',
    startStageId: 'serina_s1_cloudpeak_brass_orrery',
    stages: [
      {
        id: 'serina_s1_cloudpeak_brass_orrery',
        title: '云顶隐修院的黄铜浑天转仪',
        settlementId: 'settlement_starfall_observatory',
        worldPos: { x: 256, z: -224 },
        npcSpeaker: '瑟琳娜与静默院主玄穹',
        propKind: 'stele',
        sceneText: '绝壁之巅云海翻涌，云顶星穹苦修隐修院的丈高《黄铜浑天转仪》发出刺耳摩擦声，头顶两百米高空悬浮着断裂的古奥术星环残岛。瑟琳娜仰首急道：若不先稳住浑天转仪重力轴，谁也登不上浮空星桥！',
        choices: [
          {
            id: 'serina_s1_c1_arcana_realign_gravity_rings',
            label: '与瑟琳娜双人同频吟唱逆重力校正咒，强行锁死浑天转仪第三道星轨铜环。',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'serina_s2_floating_skyring_ruins',
            setWorldFlags: ['cloudpeak_orrery_stabilized', 'serina_skybridge_projected'],
            factionDeltas: { starfall_arcanists: 12 },
            diplomaticEffects: {
              macroFactionDeltas: { neutral_astral_monastic_order: 14 }
            },
            companionMilestone: { companionId: 'serina_starash', status: 'active', approvalDelta: 12 },
            xpReward: 140,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: [],
            outcomeText: '蔚蓝星辉自黄铜浑天转仪冲天而起，在云海中凝成一道稳固的折光星桥直通浮空残岛！',
            failOutcomeText: '铜环迸出电火花，瑟琳娜咬牙以法杖顶住偏角，勉强撑开登上浮空残岛的微光星阶。'
          },
          {
            id: 'serina_s1_c2_persuade_monastic_abbot',
            label: '向静默院主玄穹阐明深渊裂界危机，请隐修院开启秘藏星髓共鸣晶助阵。',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: 'serina_s2_floating_skyring_ruins',
            setWorldFlags: ['cloudpeak_orrery_stabilized', 'astral_monks_lent_starcore'],
            factionDeltas: { starfall_arcanists: 10, sunken_bell_abbey: 6 },
            diplomaticEffects: {
              macroFactionDeltas: { neutral_astral_monastic_order: 15, kingdom_frostspine_north: 6 },
              interFactionShifts: [
                { factionA: 'neutral_astral_monastic_order', factionB: 'kingdom_frostspine_north', delta: 14 }
              ]
            },
            companionMilestone: { companionId: 'serina_starash', status: 'active', approvalDelta: 10 },
            xpReward: 135,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: [],
            outcomeText: '玄穹院主合十颔首，命苦修僧敲响绝壁悬钟注入星髓晶能，浮空星桥豁然贯通！',
            failOutcomeText: '玄穹院主仅允借出一枚副晶，瑟琳娜巧加增幅后同样贯通了登岛星桥。'
          },
          {
            id: 'serina_s1_c3_investigate_cliff_bell_counterweight',
            label: '勘察绝壁悬钟底部被冰霜冻裂的配重滑轮，卸除暗藏的霜骸寒冰符文钉。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'serina_s2_floating_skyring_ruins',
            setWorldFlags: ['cloudpeak_orrery_stabilized', 'frostbone_sabotage_rune_found'],
            factionDeltas: { starfall_arcanists: 12, border_wardens: 6 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 14,
                faction_frostbone_troll_clan: -10
              }
            },
            companionMilestone: { companionId: 'serina_starash', status: 'active', approvalDelta: 10 },
            xpReward: 140,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_brass_astrolabe_ring',
            spawnCombatArchetypes: [],
            outcomeText: '拔出霜骸冰钉刹那，悬钟与浑天转仪重归同频，浮空残岛方向赫然显露霜骸女巫的冰雾踪迹！',
            failOutcomeText: '冰钉碎裂冻伤指节，但配重滑轮恢复运转，登岛星桥随之点亮。'
          }
        ]
      },
      {
        id: 'serina_s2_floating_skyring_ruins',
        title: '古老浮空遗迹的冰封断廊',
        settlementId: 'settlement_starfall_observatory',
        worldPos: { x: 268, z: -242 },
        npcSpeaker: '极北寒霜符文女巫赫尔薇',
        propKind: 'shrine',
        sceneText: '踏上悬浮云海的古老白石星环遗迹，失重碎石在身侧缓缓漂浮。霜骸部族的寒霜符文女巫赫尔薇正率猛犸骨矛猎手与维京圆盾劫掠者围住中央天球台，企图将浮空星核冻结坠向北境军塞！',
        choices: [
          {
            id: 'serina_s2_c1_stealth_eagle_eyrie_updraft',
            label: '借残岛边缘悬崖金雕巨巢的暖流云隙潜行绕后，突袭夺回重力锚晶！',
            skill: '隐匿',
            dc: 14,
            requiredTag: null,
            nextStageId: 'serina_s3_astral_nexus_culmination',
            setWorldFlags: ['floating_skyring_reclaimed', 'frostbone_anchor_stolen_back'],
            factionDeltas: { starfall_arcanists: 14, border_wardens: 10 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 15,
                faction_frostbone_troll_clan: -16
              },
              corruptionDeltas: { faction_frostbone_troll_clan: -10 }
            },
            companionMilestone: { companionId: 'serina_starash', status: 'active', approvalDelta: 12 },
            xpReward: 170,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你如金雕掠云般无声摘走冰封锚晶，瑟琳娜顺势激活浮空斥力场将霜骸掠夺者尽数震飞下云台！',
            failOutcomeText: '浮石碰撞惊动哨兵，你们抢先一步夺回锚晶并据守天球高台击退敌群。'
          },
          {
            id: 'serina_s2_c2_nature_channel_solar_updraft',
            label: '顺应高空稀薄灵风导引日冕暖流，融化女巫布下的极寒锁岛冰阵！',
            skill: '自然',
            dc: 13,
            requiredTag: null,
            nextStageId: 'serina_s3_astral_nexus_culmination',
            setWorldFlags: ['floating_skyring_reclaimed', 'skyring_blizzard_melted'],
            factionDeltas: { emerald_circle_druids: 10, starfall_arcanists: 12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 14,
                neutral_druidic_grove_circle: 10,
                faction_frostbone_troll_clan: -14
              },
              corruptionDeltas: { faction_frostbone_troll_clan: -10 }
            },
            companionMilestone: { companionId: 'serina_starash', status: 'active', approvalDelta: 12 },
            xpReward: 165,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '暖金气流席卷浮空断廊，寒霜符文寸寸消融，失却冰雾护体的霜骸女巫仓皇退往北岭冰崖！',
            failOutcomeText: '暴风雪虽未全散，冰封主枢已然松动，瑟琳娜一记火球轰碎残冰夺回天球台。'
          },
          {
            id: 'serina_s2_c3_combat_shatter_frostbone_vanguard',
            label: '正面踏碎冰凌冲入天球台，强攻寒霜符文女巫、猛犸猎鲸勇士与冻土圆盾劫掠者！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'serina_s3_astral_nexus_culmination',
            setWorldFlags: ['floating_skyring_reclaimed', 'frostbone_skyring_force_slain'],
            factionDeltas: { border_wardens: 16, starfall_arcanists: 12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_frostspine_north: 14,
                neutral_astral_monastic_order: 14,
                faction_frostbone_troll_clan: -20
              },
              corruptionDeltas: { faction_frostbone_troll_clan: -14 }
            },
            companionMilestone: { companionId: 'serina_starash', status: 'active', approvalDelta: 14 },
            xpReward: 180,
            goldReward: 65,
            itemRewardId: 'scroll_fireball_lv3',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'frostbone_blizzard_runewitch',
              'frostbone_mammoth_harpooner',
              'frostbone_ice_shield_marauder'
            ],
            outcomeText: '烈焰与刀锋横扫浮空石台，霜骸劫掠分队全军覆没，上古天球主核在瑟琳娜掌心重绽璀璨星芒！'
          }
        ]
      },
      {
        id: 'serina_s3_astral_nexus_culmination',
        title: '星环主核与高空魔网终裁',
        settlementId: 'settlement_starfall_observatory',
        worldPos: { x: 252, z: -230 },
        npcSpeaker: '瑟琳娜、玄穹院主与奥萝拉',
        propKind: 'stele',
        sceneText: '浮空星环残岛稳稳锚定于云顶隐修院上空，千年未见的清澈奥术光雨洒向北境群山。面对复苏的上古浮空魔网枢纽，瑟琳娜微笑着向你征询最终处置之道。',
        choices: [
          {
            id: 'serina_s3_c1_ratify_astral_research_accord',
            label: '将浮空星核并入云顶浑天转仪，与云顶星穹苦修隐修院签署《学术与灵脉共研协定》！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_serina_quest_completed',
              'floating_skyring_anchored_permanently',
              'treaty_astral_leyline_research_signed'
            ],
            factionDeltas: { starfall_arcanists: 24 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 26,
                neutral_clockwork_relic_expedition: 12,
                faction_cinder_abyss_cult: -16
              },
              treatiesToSign: [
                {
                  powerId: 'neutral_astral_monastic_order',
                  treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD,
                  partnerPowerId: 'kingdom_crowncrag_east',
                  force: true
                }
              ]
            },
            companionMilestone: {
              companionId: 'serina_starash',
              status: 'completed',
              outcomeBranch: 'skyring_leyline_harmonized',
              approvalDelta: 20
            },
            xpReward: 265,
            goldReward: 120,
            itemRewardId: 'relic_floating_astrolabe_prism',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '浮空残岛与云顶浑天转仪合为一体的刹那，高空魔网澄澈如洗！《学术与灵脉共研协定》缔结，瑟琳娜将《浮空星环折法天球晶》交付于你！',
            failOutcomeText: '玄穹院主率众僧助推星轨，圆满达成《学术与灵脉共研协定》，瑟琳娜欣然与你共掌星核！'
          },
          {
            id: 'serina_s3_c2_diplomacy_cross_polity_skywatch',
            label: '促成云顶隐修院与霜脊军政领联署《边防联防军约》及共研盟书，以浮空星镜监控极北暗域！',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_serina_quest_completed',
              'skyring_northern_beacon_active',
              'treaty_astral_border_defense_signed'
            ],
            factionDeltas: { starfall_arcanists: 20, border_wardens: 20 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 22,
                kingdom_frostspine_north: 20,
                faction_frostbone_troll_clan: -22
              },
              treatiesToSign: [
                {
                  powerId: 'neutral_astral_monastic_order',
                  treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT,
                  partnerPowerId: 'kingdom_frostspine_north',
                  force: true
                },
                {
                  powerId: 'neutral_astral_monastic_order',
                  treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD,
                  partnerPowerId: 'kingdom_frostspine_north',
                  force: true
                }
              ]
            },
            companionMilestone: {
              companionId: 'serina_starash',
              status: 'completed',
              outcomeBranch: 'skyring_arcane_codex_published',
              approvalDelta: 18
            },
            xpReward: 260,
            goldReward: 125,
            itemRewardId: 'relic_floating_astrolabe_prism',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '浮空星镜化作永不熄灭的北境天眼！隐修院与霜脊王领双约齐签，霜骸巨魔一举一动皆无所遁形！',
            failOutcomeText: '双方使节见证浮空神迹后当场签下联防与共研盟约，北疆士气大振！'
          },
          {
            id: 'serina_s3_c3_combat_obliterate_frostbone_crusher_counterattack',
            label: '迎击攀崖反扑的霜骸冰岩巨魔碎骨者与雪原霜魇猎手，以浮空天火彻底涤荡雪线魔踪！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_serina_quest_completed',
              'frostbone_cloudpeak_assault_crushed'
            ],
            factionDeltas: { starfall_arcanists: 22, border_wardens: 18 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 24,
                faction_frostbone_troll_clan: -28
              },
              corruptionDeltas: { faction_frostbone_troll_clan: -22 },
              prosperityDeltas: { neutral_astral_monastic_order: 15 }
            },
            companionMilestone: {
              companionId: 'serina_starash',
              status: 'completed',
              outcomeBranch: 'skyring_runewitch_annihilator',
              approvalDelta: 20
            },
            xpReward: 280,
            goldReward: 140,
            itemRewardId: 'relic_floating_astrolabe_prism',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'frostbone_glacial_troll_crusher',
              'frostbone_wendigo_stalker',
              'frostbone_blizzard_runewitch'
            ],
            outcomeText: '瑟琳娜导引浮空星轨降下煌煌流星火雨，将碎骨冰巨魔与霜魇猎手尽数焚为飞灰，独掌浮空尖塔至高秘钥！'
          }
        ]
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * CHAIN B-12: LYRA CINDERCANDLE COMPANION PERSONAL ARC (MISTFEN & UNDEAD SCOURGE)
   * ------------------------------------------------------------------------ */
  {
    id: 'chain_companion_lyra_mistfen_bell_requiem',
    name: '《无舌铜铃与百草辟瘴安魂曲》',
    nameEn: 'The Tongueless Bell & Mistfen Alembic Requiem',
    icon: 'icon_chalice',
    companionId: 'lyra_cindercandle',
    regionId: 'sunken_abbey',
    factionId: 'sunken_bell_abbey',
    macroPowerIds: [
      'neutral_mistfen_apothecary_coven',
      'neutral_druidic_grove_circle',
      'faction_sunken_bell_scourge'
    ],
    recommendedLevel: 4,
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_sunken_abbey_bell', 'chain_druidic_floating_skyroot_sanctum'],
    yieldsExhibitIds: ['clue_scraped_tithe_ledger'],
    tags: ['companion_arc', 'lyra_cindercandle', 'mistfen_apothecary', 'undead_scourge'],
    lore: '沉钟亡灵天灾的黑沼瘟疫铁笼尸鬼正沿河湾散布腐尸毒雾，莱拉携无舌旧铜铃深入迷雾草泽炼金药师泽寨，欲借巨型蒸汽炼金冷凝塔蒸腾百草净露，超度昔日蒙冤死难的守夜同袍。',
    startStageId: 'lyra_s1_mistfen_steam_alembic',
    stages: [
      {
        id: 'lyra_s1_mistfen_steam_alembic',
        title: '迷雾泽寨的蒸汽炼金冷凝塔',
        settlementId: 'anchor_sunken_abbey',
        worldPos: { x: -162, z: 136 },
        npcSpeaker: '莱拉与百草司药长薇拉',
        propKind: 'shrine',
        sceneText: '芦苇掩映的木栈泽寨中央，三层楼高的《蒸汽炼金冷凝塔》铜管嘶嘶漏气。百草司药长薇拉冷眼拦住身背修道院旧徽的莱拉：修道院昔年斥药师为异端，如今黑沼尸瘴压境，凭何信你们？',
        choices: [
          {
            id: 'lyra_s1_c1_medicine_brew_salamander_antidote',
            label: '亲手取草泽大鲵芦苇潭清涎配伍高山苦艾，当场治愈寨中染上尸毒的采药学徒。',
            skill: '医术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'lyra_s2_sunken_gallows_lanterns',
            setWorldFlags: ['mistfen_alembic_pressurized', 'mistfen_plague_antidote_proven'],
            factionDeltas: { sunken_bell_abbey: 10, myconid_spore_choir: 10 },
            diplomaticEffects: {
              macroFactionDeltas: { neutral_mistfen_apothecary_coven: 16 }
            },
            companionMilestone: { companionId: 'lyra_cindercandle', status: 'active', approvalDelta: 12 },
            xpReward: 140,
            goldReward: 35,
            itemRewardId: 'itm_quicksilver_ward_salve',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '学徒乌青面色顷刻转红！薇拉动容叹服，当即敞开蒸汽炼金冷凝塔主阀助莱拉提纯净魂药雾。',
            failOutcomeText: '莱拉及时注入温和圣光稳住药性救醒学徒，薇拉默许你们借用冷凝塔。'
          },
          {
            id: 'lyra_s1_c2_investigate_unclog_copper_coil',
            label: '拆检冷凝塔回流弯管，清出沉钟尸鬼暗中塞入的腐骨蜡块恢复满压蒸汽！',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'lyra_s2_sunken_gallows_lanterns',
            setWorldFlags: ['mistfen_alembic_pressurized', 'scourge_wax_sabotage_cleared'],
            factionDeltas: { sunken_bell_abbey: 10, wayfarer_guild: 8 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_mistfen_apothecary_coven: 14,
                neutral_clockwork_relic_expedition: 6,
                faction_sunken_bell_scourge: -10
              }
            },
            companionMilestone: { companionId: 'lyra_cindercandle', status: 'active', approvalDelta: 10 },
            xpReward: 140,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '腐骨毒蜡一除，黄铜冷凝塔顿时腾起馥郁百草白雾，薇拉感激地指向黑沼深处的引魂冥灯阵。',
            failOutcomeText: '酸液溅蚀护手，你仍强行疏通主排气管，令冷凝塔重喷辟瘴药雾。'
          },
          {
            id: 'lyra_s1_c3_persuade_reconcile_abbey_and_coven',
            label: '请莱拉出示摘下的旧圣披与无舌铜铃，坦陈堕落院长罪状，化解泽寨与守夜派宿怨。',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: 'lyra_s2_sunken_gallows_lanterns',
            setWorldFlags: ['mistfen_alembic_pressurized', 'abbey_mistfen_reconciled'],
            factionDeltas: { sunken_bell_abbey: 12, emerald_circle_druids: 8 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_mistfen_apothecary_coven: 15,
                neutral_druidic_grove_circle: 8
              },
              interFactionShifts: [
                { factionA: 'neutral_mistfen_apothecary_coven', factionB: 'neutral_druidic_grove_circle', delta: 16 }
              ]
            },
            companionMilestone: { companionId: 'lyra_cindercandle', status: 'active', approvalDelta: 14 },
            xpReward: 145,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_scraped_tithe_ledger',
            spawnCombatArchetypes: [],
            outcomeText: '赤诚之言打动全寨药师，薇拉奉上昔年逃难修士寄存的残账，并派药师携辟瘴喷筒随你们挺进黑沼！',
            failOutcomeText: '薇拉虽对旧修道院仍有微词，却敬重莱拉孤身救人之义，答应全力供药支援。'
          }
        ]
      },
      {
        id: 'lyra_s2_sunken_gallows_lanterns',
        title: '黑沼断头台与引魂冥灯阵',
        settlementId: 'settlement_myconid_grotto',
        worldPos: { x: -116, z: 198 },
        npcSpeaker: '提灯引魂幽冥缚灵与瘟疫尸鬼',
        propKind: 'brazier',
        sceneText: '腐柳泥沼深处矗立着朽坏的古刑台，三盏幽绿冥灯将数十名屈死修士的残魂锁在万骨塔盾阵后；黑沼瘟疫铁笼尸鬼与提灯缚灵正将毒灰倾入河源！',
        choices: [
          {
            id: 'lyra_s2_c1_religion_resonate_tongueless_bell',
            label: '助莱拉以圣火叩击无舌旧铜铃，用唯有守夜同袍能闻的心音震碎缚魂冥灯！',
            skill: '宗教',
            dc: 14,
            requiredTag: null,
            nextStageId: 'lyra_s3_silent_bell_sanctification',
            setWorldFlags: ['scourge_lanterns_shattered', 'vigil_spirits_freed'],
            factionDeltas: { sunken_bell_abbey: 16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_mistfen_apothecary_coven: 14,
                faction_sunken_bell_scourge: -18
              },
              corruptionDeltas: { faction_sunken_bell_scourge: -14 }
            },
            companionMilestone: { companionId: 'lyra_cindercandle', status: 'active', approvalDelta: 14 },
            xpReward: 170,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '无声钟波荡过芦苇潭，三盏幽冥绿灯齐齐炸裂！获救英灵向莱拉深深鞠躬，反身撕开了通往主祭坛的骨盾防线！',
            failOutcomeText: '冥灯仅碎其二，莱拉咬破指尖画圣印强行震灭末灯，引你直趋古河湾主坛。'
          },
          {
            id: 'lyra_s2_c2_stealth_snuff_spectral_braziers',
            label: '涂抹百草辟瘴泥潜过瘟疫尸鬼巡逻线，将浓缩净水药瓶逐一投入三座冥火盆！',
            skill: '隐匿',
            dc: 13,
            requiredTag: null,
            nextStageId: 'lyra_s3_silent_bell_sanctification',
            setWorldFlags: ['scourge_lanterns_shattered', 'plague_cages_neutralized'],
            factionDeltas: { sunken_bell_abbey: 12, myconid_spore_choir: 12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_mistfen_apothecary_coven: 16,
                faction_sunken_bell_scourge: -16
              },
              corruptionDeltas: { faction_sunken_bell_scourge: -12 }
            },
            companionMilestone: { companionId: 'lyra_cindercandle', status: 'active', approvalDelta: 10 },
            xpReward: 165,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '白雾药气腾空而起，冥火尽熄、尸毒瞬间中和，亡灵前锋阵脚大乱！',
            failOutcomeText: '第三只铁笼尸鬼嗅出活人气味，你掷碎药瓶将其灼毙，顺势冲向古河湾主坛。'
          },
          {
            id: 'lyra_s2_c3_combat_smash_bone_tower_phalanx',
            label: '高举圣徽正面凿穿万骨塔盾骸骨重步兵、提灯缚灵与瘟疫铁笼尸鬼防线！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'lyra_s3_silent_bell_sanctification',
            setWorldFlags: ['scourge_lanterns_shattered', 'bone_phalanx_crushed'],
            factionDeltas: { sunken_bell_abbey: 16, border_wardens: 10 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_mistfen_apothecary_coven: 14,
                faction_sunken_bell_scourge: -20
              },
              corruptionDeltas: { faction_sunken_bell_scourge: -15 }
            },
            companionMilestone: { companionId: 'lyra_cindercandle', status: 'active', approvalDelta: 12 },
            xpReward: 180,
            goldReward: 65,
            itemRewardId: 'itm_abbey_vigil_censer',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'sunken_bone_tower_phalanx',
              'sunken_spectral_lantern_wraith',
              'sunken_plague_censer_ghoul'
            ],
            outcomeText: '钉头锤裹挟烈阳圣火砸碎万骨塔盾，黑沼前哨被夷为平地，只余古河湾丧钟巫师孤坛瑟缩！'
          }
        ]
      },
      {
        id: 'lyra_s3_silent_bell_sanctification',
        title: '古河湾安魂曲与百草新盟',
        settlementId: 'anchor_sunken_abbey',
        worldPos: { x: -154, z: 129 },
        npcSpeaker: '莱拉、薇拉与玛格达修女',
        propKind: 'shrine',
        sceneText: '蒸汽炼金冷凝塔输送的百草净雾漫过半淹石廊，沉钟断头台重装死骑统帅莫德雷德与丧钟死灵巫师做困兽之斗。尘埃将定之际，莱拉手捧无舌铜铃望向你，决断这片苦难泽国的未来。',
        choices: [
          {
            id: 'lyra_s3_c1_ratify_mistfen_apothecary_pacts',
            label: '促成迷雾草泽药师泽寨签署《学术与灵脉共研协定》与《通商互惠盟契》，共建百草余烬医馆！',
            skill: '医术',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_lyra_quest_completed',
              'mistfen_ember_hospice_founded',
              'treaty_mistfen_research_and_trade_signed'
            ],
            factionDeltas: { sunken_bell_abbey: 24, myconid_spore_choir: 16, wayfarer_guild: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_mistfen_apothecary_coven: 26,
                neutral_druidic_grove_circle: 14,
                faction_sunken_bell_scourge: -20
              },
              treatiesToSign: [
                {
                  powerId: 'neutral_mistfen_apothecary_coven',
                  treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD,
                  partnerPowerId: 'neutral_druidic_grove_circle',
                  force: true
                },
                {
                  powerId: 'neutral_mistfen_apothecary_coven',
                  treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT,
                  partnerPowerId: 'neutral_free_caravan_harbor_league',
                  force: true
                }
              ]
            },
            companionMilestone: {
              companionId: 'lyra_cindercandle',
              status: 'completed',
              outcomeBranch: 'mistfen_sanctuary_abbess',
              approvalDelta: 20
            },
            xpReward: 260,
            goldReward: 120,
            itemRewardId: 'relic_silent_bell_alembic_phylactery',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '泽寨与守夜派尽释前嫌，双盟齐签！辟瘴灵药随商路惠泽四方，莱拉将《无舌净魂百草香囊》系于你腰畔！',
            failOutcomeText: '在玛格达修女见证下，薇拉终签下共研与通商盟契，百草余烬医馆正式开张！'
          },
          {
            id: 'lyra_s3_c2_religion_redeem_death_knight_oath',
            label: '以无舌铜铃奏响初代守夜安魂曲，唤醒断头台死骑统帅残存骑士荣光令其自行解甲归寂！',
            skill: '宗教',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_lyra_quest_completed',
              'sunken_death_knight_redeemed',
              'treaty_mistfen_border_defense_signed'
            ],
            factionDeltas: { sunken_bell_abbey: 26, silver_dawn_inquisition: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_mistfen_apothecary_coven: 22,
                kingdom_greyharbor_south: 14,
                faction_sunken_bell_scourge: -26
              },
              corruptionDeltas: { faction_sunken_bell_scourge: -22 },
              treatiesToSign: [
                {
                  powerId: 'neutral_mistfen_apothecary_coven',
                  treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT,
                  partnerPowerId: 'kingdom_greyharbor_south',
                  force: true
                }
              ]
            },
            companionMilestone: {
              companionId: 'lyra_cindercandle',
              status: 'completed',
              outcomeBranch: 'mistfen_silent_bell_requiem',
              approvalDelta: 20
            },
            xpReward: 265,
            goldReward: 115,
            itemRewardId: 'relic_silent_bell_alembic_phylactery',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '死骑莫德雷德眼眶鬼火化作清泪，反剑斩杀丧钟巫师后化作白尘安息！《边防联防军约》既立，黑沼天灾腐化一扫而空！',
            failOutcomeText: '死骑在钟鸣中短暂清醒自毁重剑，你们顺势涤净祭坛并签下河湾联防盟约！'
          },
          {
            id: 'lyra_s3_c3_combat_exorcise_lich_chanter_and_executioner',
            label: '引满压蒸汽冷凝圣火灌注兵刃，正面讨灭丧钟死灵巫师与断头台重装死骑！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'companion_lyra_quest_completed',
              'sunken_bell_lich_exorcised'
            ],
            factionDeltas: { sunken_bell_abbey: 24, border_wardens: 16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_mistfen_apothecary_coven: 24,
                faction_sunken_bell_scourge: -30
              },
              corruptionDeltas: { faction_sunken_bell_scourge: -25 },
              prosperityDeltas: { neutral_mistfen_apothecary_coven: 16 }
            },
            companionMilestone: {
              companionId: 'lyra_cindercandle',
              status: 'completed',
              outcomeBranch: 'mistfen_radiant_purge',
              approvalDelta: 18
            },
            xpReward: 280,
            goldReward: 145,
            itemRewardId: 'relic_silent_bell_alembic_phylactery',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'sunken_bell_executioner_knight',
              'sunken_lich_bell_chanter',
              'sunken_spectral_lantern_wraith'
            ],
            outcomeText: '莱拉高擎圣徽降下净世烈阳，丧钟死灵巫师命匣崩碎，整片沉钟湿地重现碧水苇风！'
          }
        ]
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * CHAIN B-13: ELDER-OAK DRUIDIC CIRCLE x FLOATING SKYROOT RUINS vs CINDER CULT
   * ------------------------------------------------------------------------ */
  {
    id: 'chain_druidic_floating_skyroot_sanctum',
    name: '《悬空古橡根脉与烬冠猎巫火刑队》',
    nameEn: 'Floating Skyroot Sanctum & The Cinder Witch-Pyre Cohort',
    icon: 'icon_heal',
    regionId: 'emerald_grove',
    factionId: 'emerald_circle_druids',
    macroPowerIds: [
      'neutral_druidic_grove_circle',
      'neutral_mistfen_apothecary_coven',
      'faction_cinder_abyss_cult'
    ],
    recommendedLevel: 4,
    prerequisiteFlags: [],
    linkedQuestIds: ['chain_companion_serina_floating_astrolabe', 'chain_companion_lyra_mistfen_bell_requiem'],
    yieldsExhibitIds: [],
    tags: ['neutral_confederation', 'druidic_circle', 'floating_ruins', 'cinder_cult'],
    lore: '古橡翡翠德鲁伊环盟上空的浮空灵脉母根遭烬冠火山教团钉入黑曜汲火桩，黑曜铁冠审判祭司率五兵种猎巫火刑队围山焚林，企图抽干千年母树生机浇灌活火山深渊裂门。',
    startStageId: 'skyroot_s1_elder_oak_leyline_bleed',
    stages: [
      {
        id: 'skyroot_s1_elder_oak_leyline_bleed',
        title: '泣血母树与狮鹫风巢',
        settlementId: 'settlement_emerald_grove',
        worldPos: { x: 202, z: -22 },
        npcSpeaker: '大德鲁伊法尔科苍皮',
        propKind: 'shrine',
        sceneText: '翠冠母树垂落的藤萝正渗出滚烫黑曜焦脂，抬头可见半空悬浮的太古根脉石岛已被赤红火刑铁链锁住。法尔科苍皮扶着受伤的覆苔老树人急唤援手！',
        choices: [
          {
            id: 'skyroot_s1_c1_animal_handling_mount_royal_griffons',
            label: '以松露野猪林鲜果与清越鹰哨安抚受惊的皇家狮鹫群，乘狮鹫直飞浮空根脉岛！',
            skill: '驯兽',
            dc: 13,
            requiredTag: null,
            nextStageId: 'skyroot_s2_floating_anchor_monolith',
            setWorldFlags: ['skyroot_griffon_wing_mounted'],
            factionDeltas: { emerald_circle_druids: 14 },
            diplomaticEffects: {
              macroFactionDeltas: { neutral_druidic_grove_circle: 15 }
            },
            xpReward: 140,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '头羽金亮的皇家狮鹫俯首展翼，载着小队穿破火山烟云稳稳降落在浮空根脉石岛侧翼！',
            failOutcomeText: '狮鹫虽未肯载客，却替你们扑杀高处暗哨，掩护你们顺古藤天梯攀上浮岛。'
          },
          {
            id: 'skyroot_s1_c2_nature_seal_sap_artery',
            label: '引月华灵泉混入覆苔树人琥珀树脂，先行封住母树主干被逆铭火毒侵蚀的灵脉口。',
            skill: '自然',
            dc: 12,
            requiredTag: null,
            nextStageId: 'skyroot_s2_floating_anchor_monolith',
            setWorldFlags: ['elder_oak_bleed_staunched'],
            factionDeltas: { emerald_circle_druids: 14, sunken_bell_abbey: 6 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_druidic_grove_circle: 14,
                neutral_mistfen_apothecary_coven: 6,
                faction_cinder_abyss_cult: -8
              }
            },
            xpReward: 135,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '清冽泉光封住焦黑创口，母树垂下生机勃勃的飞升藤桥将你们直送浮空根脉岛！',
            failOutcomeText: '火毒炽烈灼手，法尔科与你并力施术终撑起藤蔓吊篮升入半空。'
          },
          {
            id: 'skyroot_s1_c3_investigate_arbalist_crossfire',
            label: '测算林间黑曜弩矢射角，拔除潜伏古树冠层的烬冠火山灰风衣重弩手狙击哨！',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'skyroot_s2_floating_anchor_monolith',
            setWorldFlags: ['cinder_arbalist_ambush_foiled'],
            factionDeltas: { emerald_circle_druids: 12, border_wardens: 8, cinder_crown_cabal: -12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_druidic_grove_circle: 12,
                faction_cinder_abyss_cult: -12
              }
            },
            xpReward: 145,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['cinder_ash_arbalist', 'cinder_abyssal_cult_zealot'],
            outcomeText: '三处树冠暗哨被逐一揪出肃清，缴获的绞盘飞索正好助全队直登浮空根脉岛！',
            failOutcomeText: '暗哨弩箭擦肩飞过，你们强行反击歼灭伏兵，夺下升降飞索登岛。'
          }
        ]
      },
      {
        id: 'skyroot_s2_floating_anchor_monolith',
        title: '浮空根脉岛的黑曜汲火桩',
        settlementId: 'settlement_emerald_grove',
        worldPos: { x: 214, z: -34 },
        npcSpeaker: '黑曜铁冠审判祭司与苦役伐木工',
        propKind: 'brazier',
        sceneText: '悬浮云端的翡翠盘根古台中央，三根流淌岩浆的黑曜汲火桩正疯狂抽取母树灵气；黑曜铁冠审判祭司挥舞火刑鞭驱使被掳边民添柴，四周更有裂冠熔炉戟卫与炼狱铸铁魔像把守！',
        choices: [
          {
            id: 'skyroot_s2_c1_arcana_invert_obsidian_stakes',
            label: '改写黑曜汲火桩底部导流符文，令深渊火能倒灌反噬审判祭司的护身火盾！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'skyroot_s3_emerald_skyroot_covenant',
            setWorldFlags: ['skyroot_obsidian_stakes_purged', 'cinder_pyre_backfired'],
            factionDeltas: { emerald_circle_druids: 14, starfall_arcanists: 10, cinder_crown_cabal: -16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_druidic_grove_circle: 16,
                faction_cinder_abyss_cult: -18
              },
              corruptionDeltas: { faction_cinder_abyss_cult: -14 }
            },
            xpReward: 170,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三根黑曜桩轰然逆喷碧绿灵炎，炸飞火刑卫队，受困边民趁乱尽数脱险归林！',
            failOutcomeText: '黑曜桩炸裂碎石飞溅，虽未全毁敌盾，却彻底切断了抽吸母树的邪恶回路。'
          },
          {
            id: 'skyroot_s2_c2_stealth_sever_magma_hoses',
            label: '借浮岛垂云白藤掩护潜至魔像背后，一刀斩断炼狱铸铁魔像的高压输火铜管！',
            skill: '隐匿',
            dc: 14,
            requiredTag: null,
            nextStageId: 'skyroot_s3_emerald_skyroot_covenant',
            setWorldFlags: ['skyroot_obsidian_stakes_purged', 'cinder_construct_disabled'],
            factionDeltas: { emerald_circle_druids: 14, cinder_crown_cabal: -16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_druidic_grove_circle: 16,
                faction_cinder_abyss_cult: -16
              },
              corruptionDeltas: { faction_cinder_abyss_cult: -12 }
            },
            xpReward: 170,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '滚烫岩浆反喷吞没狂信刺客与戟卫，失去魔像支撑的汲火阵当场崩溃瓦解！',
            failOutcomeText: '赤纹刺客察觉刀风扑来，你格杀刺客后劈碎输火阀，拔除汲火阵核心。'
          },
          {
            id: 'skyroot_s2_c3_persuade_captive_woodcutters_revolt',
            label: '向被掳苦役高呼巡林卫与德鲁伊援军已至，号召众人掀翻火油车合力拔桩！',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: 'skyroot_s3_emerald_skyroot_covenant',
            setWorldFlags: ['skyroot_obsidian_stakes_purged', 'captive_woodcutters_liberated'],
            factionDeltas: { emerald_circle_druids: 16, wayfarer_guild: 10 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_druidic_grove_circle: 16,
                kingdom_greyharbor_south: 8,
                faction_cinder_abyss_cult: -14
              },
              prosperityDeltas: { neutral_druidic_grove_circle: 8 }
            },
            xpReward: 165,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '数十名壮汉齐声呐喊推翻火油铁车，烈火逼退审判祭司，黑曜邪桩被连根推落悬崖！',
            failOutcomeText: '苦役们趁你们缠住戟卫之际四散奔逃脱险，你们顺势砸毁三根黑曜汲火桩。'
          }
        ]
      },
      {
        id: 'skyroot_s3_emerald_skyroot_covenant',
        title: '翠冠顶层的浮空灵脉盟契',
        settlementId: 'settlement_emerald_grove',
        worldPos: { x: 200, z: -20 },
        npcSpeaker: '大德鲁伊法尔科苍皮与四方林守',
        propKind: 'shrine',
        sceneText: '重获滋养的浮空古橡绽开万朵银绿灵花，甘霖洗去林海焦灰。大德鲁伊法尔科捧出千年母树灵种，请你在翡翠石环上定下德鲁伊环盟与外界的盟约新章。',
        choices: [
          {
            id: 'skyroot_s3_c1_ratify_druidic_leyline_accord',
            label: '缔结《学术与灵脉共研协定》，联通母树浮空根脉与星穹灵网共同净化火山暗域腐化！',
            skill: '自然',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'skyroot_sanctum_saved',
              'treaty_druidic_leyline_research_signed'
            ],
            factionDeltas: { emerald_circle_druids: 24, starfall_arcanists: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_druidic_grove_circle: 26,
                neutral_astral_monastic_order: 12,
                faction_cinder_abyss_cult: -20
              },
              treatiesToSign: [
                {
                  powerId: 'neutral_druidic_grove_circle',
                  treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD,
                  partnerPowerId: 'neutral_astral_monastic_order',
                  force: true
                }
              ]
            },
            xpReward: 255,
            goldReward: 115,
            itemRewardId: 'relic_skyroot_griffon_feather_mantle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '翡翠灵脉横贯天际，《学术与灵脉共研协定》正式生效！烬冠火山腐化大幅消退，法尔科赠你《悬空母树狮鹫风羽氅》！',
            failOutcomeText: '诸林守长老感念救树大恩，一致通过《学术与灵脉共研协定》并奉上狮鹫风羽氅！'
          },
          {
            id: 'skyroot_s3_c2_ratify_sylvan_herbal_trade_pact',
            label: '促成古橡德鲁伊环盟与灰港及草泽药师签署《通商互惠盟契》，开放千年橡蜜与母树灵种！',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'skyroot_sanctum_saved',
              'treaty_druidic_trade_reciprocity_signed'
            ],
            factionDeltas: { emerald_circle_druids: 22, wayfarer_guild: 18 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_druidic_grove_circle: 24,
                neutral_mistfen_apothecary_coven: 14,
                kingdom_greyharbor_south: 14
              },
              treatiesToSign: [
                {
                  powerId: 'neutral_druidic_grove_circle',
                  treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT,
                  partnerPowerId: 'neutral_mistfen_apothecary_coven',
                  force: true
                }
              ]
            },
            xpReward: 250,
            goldReward: 130,
            itemRewardId: 'relic_heartwood_wildshape_totem',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '《通商互惠盟契》缔结，林间灵药与千年橡蜜随免税驼队输往诸邦，母树传世灵种自此向你敞开！',
            failOutcomeText: '环盟定下严格护林采摘配额后顺利签署《通商互惠盟契》，林商两利！'
          },
          {
            id: 'skyroot_s3_c3_combat_exterminate_cinder_inquisition_cohort',
            label: '率皇家狮鹫与古橡树人主动反击山脚烬冠五兵种审判主力，斩落黑曜铁冠大祭司！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'skyroot_sanctum_saved',
              'cinder_witchpyre_legion_annihilated'
            ],
            factionDeltas: { emerald_circle_druids: 26, border_wardens: 16, cinder_crown_cabal: -26 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_druidic_grove_circle: 26,
                faction_cinder_abyss_cult: -30
              },
              corruptionDeltas: { faction_cinder_abyss_cult: -24 },
              prosperityDeltas: { neutral_druidic_grove_circle: 16 }
            },
            xpReward: 280,
            goldReward: 150,
            itemRewardId: 'relic_skyroot_griffon_feather_mantle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'cinder_obsidian_inquisitor',
              'cinder_magma_halberdier',
              'cinder_ash_arbalist',
              'cinder_hellforged_construct',
              'cinder_abyssal_cult_zealot'
            ],
            outcomeText: '狮鹫俯冲撕裂敌阵，树人重拳砸扁炼狱魔像，烬冠五兵种猎巫军团全军覆没，翡翠林海大获全胜！'
          }
        ]
      }
    ]
  },

  /* --------------------------------------------------------------------------
   * CHAIN B-14: GRAND FIFTEEN-POWER CONCORD & FIVE DARK-DOMAIN PURIFICATION
   * ------------------------------------------------------------------------ */
  {
    id: 'chain_fifteen_powers_grand_concord',
    name: '《万邦金印与五暗域净除盟会》',
    nameEn: 'The Grand Ten-Polity Concord Against the Five Dark Domains',
    icon: 'icon_crown',
    regionId: 'crowncrag_town',
    factionId: 'wayfarer_guild',
    macroPowerIds: [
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
    ],
    recommendedLevel: 5,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_sanctum_war_council',
      'chain_steppe_camel_golden_bridle_pact',
      'chain_greysail_freeport_siren_armada',
      'chain_druidic_floating_skyroot_sanctum'
    ],
    yieldsExhibitIds: [],
    tags: ['grand_diplomacy', 'fifteen_powers', 'treaty_summit', 'endgame_prelude'],
    lore: '冬至决战前夕，四大王国与六大中立盟邦十方使节齐聚鸦冠城与白银会盟台，商讨以通商互惠、边防联防与灵脉共研三大总盟约合围五大敌对暗域军团。',
    startStageId: 'concord_s1_crowncrag_envoy_hall',
    stages: [
      {
        id: 'concord_s1_crowncrag_envoy_hall',
        title: '鸦冠议事厅的十邦席次',
        settlementId: 'anchor_high_town',
        worldPos: { x: 158, z: -92 },
        npcSpeaker: '四国重臣与六盟邦全权特使',
        propKind: 'chest',
        sceneText: '鸦冠城圆穹议事厅内旌旗林立，四大王国与六大中立盟邦使节因双峰驼路关税、深坑发条专利与边防军费分摊争执不下，暗处更有烬冠赤纹刺客混入侍从企图行刺嫁祸！',
        choices: [
          {
            id: 'concord_s1_c1_persuade_equal_ten_seat_charter',
            label: '倡立“四国护疆、六盟通脉”对等圆桌宪章，令十方使节平起平坐共署草约。',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: 'concord_s2_leyline_and_caravan_grid',
            setWorldFlags: ['ten_polity_roundtable_seated'],
            factionDeltas: { wayfarer_guild: 14, silver_dawn_inquisition: 12, copperanvil_dwarves: 12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_crowncrag_east: 14,
                kingdom_copperanvil_west: 12,
                neutral_steppe_nomad_khanate: 12,
                neutral_free_caravan_harbor_league: 12
              }
            },
            xpReward: 165,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '撤去高低主次座次后十方使节抚掌称善，一致移步星陨高塔拟定后勤与灵脉联防细则！',
            failOutcomeText: '虽有王领旧臣微词，六大中立盟邦齐声附议你的公允提案，大会顺利转入战略部署。'
          },
          {
            id: 'concord_s1_c2_insight_expose_cult_assassin_envoy',
            label: '洞悉端茶侍从指虎逆铭刺青，当众擒获潜伏行刺的烬冠赤纹双刃刺客！',
            skill: '洞悉',
            dc: 14,
            requiredTag: null,
            nextStageId: 'concord_s2_leyline_and_caravan_grid',
            setWorldFlags: ['ten_polity_roundtable_seated', 'summit_cinder_assassin_foiled'],
            factionDeltas: { border_wardens: 14, silver_dawn_inquisition: 14, cinder_crown_cabal: -16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_crowncrag_east: 16,
                kingdom_frostspine_north: 14,
                faction_cinder_abyss_cult: -16
              },
              corruptionDeltas: { faction_cinder_abyss_cult: -10 }
            },
            xpReward: 175,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['cinder_abyssal_cult_zealot'],
            outcomeText: '淬毒双刃距巴图尔汗咽喉仅寸许便被你夺下！血淋淋的离间铁证令十邦使节彻底摒弃私怨同仇敌忾！',
            failOutcomeText: '刺客暴起伤及桌案，被你与护卫联手格杀，十方使节凛然惊醒握手言和。'
          },
          {
            id: 'concord_s1_c3_intimidate_shame_bickering_lords',
            label: '将五大暗域劫掠焦土舆图拍上圆桌，厉斥大敌当前犹算计蝇头小利者！',
            skill: '威吓',
            dc: 14,
            requiredTag: null,
            nextStageId: 'concord_s2_leyline_and_caravan_grid',
            setWorldFlags: ['ten_polity_roundtable_seated', 'summit_iron_resolve'],
            factionDeltas: { border_wardens: 16, copperanvil_dwarves: 12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_frostspine_north: 16,
                kingdom_copperanvil_west: 14,
                neutral_clockwork_relic_expedition: 10
              }
            },
            xpReward: 165,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '满堂鸦雀无声，罗兰统领与巴林宗师率先起立附和，十邦使节当即拔营齐赴星陨沙盘！',
            failOutcomeText: '言辞虽峻引发哗然，但索林与凯伦按剑佐证边关惨状，终令众使节收起私心。'
          }
        ]
      },
      {
        id: 'concord_s2_leyline_and_caravan_grid',
        title: '星陨高塔的大陆合纵沙盘',
        settlementId: 'settlement_starfall_observatory',
        worldPos: { x: 250, z: -234 },
        npcSpeaker: '奥萝拉、赫尔加与洛伦佐',
        propKind: 'stele',
        sceneText: '星陨观星台巨型大陆沙盘上，火山、荒原、黑沼、雪岭、恶礁五大暗域黑气缭绕。十邦参谋请你划定连通四国都城与十八处中立飞地的总补给与灵脉压制轴线。',
        choices: [
          {
            id: 'concord_s2_c1_arcana_triangulate_leyline_suppression',
            label: '串联云顶浑天仪、翡翠母树、蒸汽冷凝塔与发条巨神坑，构筑四象净魔灵脉网！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'concord_s3_grand_covenant_ratification',
            setWorldFlags: ['grand_leyline_grid_linked'],
            factionDeltas: { starfall_arcanists: 16, emerald_circle_druids: 16, sunken_bell_abbey: 12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 16,
                neutral_druidic_grove_circle: 16,
                neutral_mistfen_apothecary_coven: 14,
                neutral_clockwork_relic_expedition: 14
              },
              corruptionDeltas: {
                faction_cinder_abyss_cult: -12,
                faction_sunken_bell_scourge: -12,
                faction_frostbone_troll_clan: -10
              }
            },
            xpReward: 185,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '沙盘四极亮起璀璨银绿灵脉弧光，五大暗域外围腐化黑雾肉眼可见地向内萎缩！',
            failOutcomeText: '奥萝拉与赫尔加补算发条导魔频段后，四象净魔灵脉网顺利合拢！'
          },
          {
            id: 'concord_s2_c2_investigate_camel_and_harbor_supply_chain',
            label: '统筹苍风双峰重驼陆路与灰帆海运绞盘港，建立零断档跨陆军需动脉！',
            skill: '调查',
            dc: 14,
            requiredTag: null,
            nextStageId: 'concord_s3_grand_covenant_ratification',
            setWorldFlags: ['grand_caravan_logistics_linked'],
            factionDeltas: { wayfarer_guild: 18, copperanvil_dwarves: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_steppe_nomad_khanate: 16,
                neutral_free_caravan_harbor_league: 16,
                kingdom_greyharbor_south: 14,
                kingdom_crowncrag_east: 14
              },
              prosperityDeltas: {
                kingdom_crowncrag_east: 10,
                kingdom_greyharbor_south: 10,
                neutral_steppe_nomad_khanate: 10,
                neutral_free_caravan_harbor_league: 10
              }
            },
            xpReward: 185,
            goldReward: 75,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '百公斤级双峰重驼商帮与灰帆快船无缝接驳，十邦前线粮械充盈，领地繁荣度全面跃升！',
            failOutcomeText: '洛伦佐追加三艘武装驳船补齐运力缺口，跨陆补给动脉正式贯通！'
          },
          {
            id: 'concord_s2_c3_survival_chart_twentyfive_hostile_weakpoints',
            label: '结合二十四处生态兽巢与地形险要，在沙盘逐一标定五大暗域二十五兵种包抄死穴！',
            skill: '求生',
            dc: 13,
            requiredTag: null,
            nextStageId: 'concord_s3_grand_covenant_ratification',
            setWorldFlags: ['five_dark_domains_flanks_charted'],
            factionDeltas: { border_wardens: 18, emerald_circle_druids: 12 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_frostspine_north: 16,
                kingdom_copperanvil_west: 14,
                faction_redfang_orc_legion: -14,
                faction_blacksail_pirate_fleet: -14
              }
            },
            xpReward: 185,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '火山气孔、荒原风口、黑沼浅滩、雪线崩坡与暗礁水道悉数落入联军伏击圈，诸将击节赞叹！',
            failOutcomeText: '巡林卫斥候补全雪线暗道坐标后，五暗域合围作战图大功告成！'
          }
        ]
      },
      {
        id: 'concord_s3_grand_covenant_ratification',
        title: '白银会盟台的万邦金印盛典',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 150, z: 142 },
        npcSpeaker: '十邦领袖与联军诸将',
        propKind: 'brazier',
        sceneText: '白银会盟台十面大旗迎雪招展，四国与六大中立盟邦静待加盖万邦合纵金印；与此同时，五大暗域竟罕见拼凑出一支跨势力死士突袭队妄图焚毁盟坛！',
        choices: [
          {
            id: 'concord_s3_c1_ratify_continental_trade_prosperity_union',
            label: '主导十邦共署《通商互惠盟契》总章程，铸就大陆黄金驼海商路并获授万邦金印！',
            skill: '游说',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'fifteen_powers_grand_concord_sealed',
              'grand_concord_focus_trade_prosperity'
            ],
            factionDeltas: { wayfarer_guild: 25, copperanvil_dwarves: 20, emerald_circle_druids: 18 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_crowncrag_east: 24,
                kingdom_greyharbor_south: 22,
                neutral_steppe_nomad_khanate: 22,
                neutral_free_caravan_harbor_league: 24
              },
              treatiesToSign: [
                { powerId: 'kingdom_crowncrag_east', treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT, force: true },
                { powerId: 'kingdom_copperanvil_west', treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT, force: true },
                { powerId: 'kingdom_greyharbor_south', treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT, force: true },
                { powerId: 'neutral_steppe_nomad_khanate', treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT, force: true },
                { powerId: 'neutral_free_caravan_harbor_league', treatyType: DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT, force: true }
              ]
            },
            xpReward: 320,
            goldReward: 180,
            itemRewardId: 'relic_grand_concord_golden_seal',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '十颗金印齐落盟书！大陆免税商路与传世秘宝全面互通，十邦繁荣昌盛，你获授《万邦合纵金印宪章》！',
            failOutcomeText: '经你力陈利害，主要王国与行商盟邦悉数签下《通商互惠盟契》，奉上万邦金印！'
          },
          {
            id: 'concord_s3_c2_ratify_continental_joint_defense_shield',
            label: '主导十邦共署《边防联防军约》总军令，派遣多路联防巡骑全面清剿五大暗域！',
            skill: '威吓',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'fifteen_powers_grand_concord_sealed',
              'grand_concord_focus_joint_defense'
            ],
            factionDeltas: { border_wardens: 26, silver_dawn_inquisition: 22, copperanvil_dwarves: 20 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_frostspine_north: 24,
                kingdom_crowncrag_east: 22,
                kingdom_copperanvil_west: 22,
                neutral_steppe_nomad_khanate: 20
              },
              treatiesToSign: [
                { powerId: 'kingdom_crowncrag_east', treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT, force: true },
                { powerId: 'kingdom_copperanvil_west', treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT, force: true },
                { powerId: 'kingdom_greyharbor_south', treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT, force: true },
                { powerId: 'kingdom_frostspine_north', treatyType: DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT, force: true }
              ]
            },
            xpReward: 320,
            goldReward: 170,
            itemRewardId: 'relic_grand_concord_golden_seal',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '四国与六盟联防铁骑齐出关门，官道烽燧相连，五大敌对暗域腐化气焰遭到雷霆弹压！',
            failOutcomeText: '诸军统帅歃血定盟，四方联防巡骑即刻开赴前线压制暗域！'
          },
          {
            id: 'concord_s3_c3_combat_and_leyline_purification_pact',
            label: '缔结《学术与灵脉共研协定》并亲率十邦卫队迎击突袭会盟台的五暗域混编死士首领！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'fifteen_powers_grand_concord_sealed',
              'grand_concord_focus_leyline_purification',
              'five_dark_domains_vanguard_slain'
            ],
            factionDeltas: {
              starfall_arcanists: 24,
              emerald_circle_druids: 24,
              sunken_bell_abbey: 24,
              border_wardens: 22
            },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_astral_monastic_order: 24,
                neutral_druidic_grove_circle: 24,
                neutral_mistfen_apothecary_coven: 24,
                neutral_clockwork_relic_expedition: 24,
                faction_cinder_abyss_cult: -24,
                faction_redfang_orc_legion: -22,
                faction_sunken_bell_scourge: -24,
                faction_frostbone_troll_clan: -22,
                faction_blacksail_pirate_fleet: -22
              },
              treatiesToSign: [
                { powerId: 'neutral_astral_monastic_order', treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD, force: true },
                { powerId: 'neutral_druidic_grove_circle', treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD, force: true },
                { powerId: 'neutral_mistfen_apothecary_coven', treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD, force: true },
                { powerId: 'neutral_clockwork_relic_expedition', treatyType: DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD, force: true }
              ]
            },
            xpReward: 340,
            goldReward: 190,
            itemRewardId: 'relic_grand_concord_golden_seal',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'cinder_obsidian_inquisitor',
              'redfang_ironjaw_warlord_brute',
              'sunken_bell_executioner_knight',
              'frostbone_glacial_troll_crusher',
              'blacksail_flintlock_captain'
            ],
            outcomeText: '十邦强者并肩血战，将会盟台外突袭的五大暗域精锐首领一网打尽！灵脉净光冲霄而起，《万邦合纵金印宪章》永载史册！'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_06_mimic_syndicate_and_tax_vault',
    name: '《会走路的金库：灰帆宝箱怪走私奇案》',
    nameEn: 'The Walking Vaults: Greysail Mimic Smuggling Case',
    icon: 'icon_chest',
    regionId: 'blackwake_smuggler_cove',
    factionId: 'wayfarer_guild',
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    recommendedLevel: 4,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_greyhaven_customs',
      'chain_greysail_freeport_siren_armada',
      'quest_v18_04_guild_orichalcum_promotion_chronicle'
    ],
    yieldsExhibitIds: ['clue_mimic_camphor_shell_blueprint'],
    crossQuestHooks: [
      {
        requiredFlag: 'lore_saga04_mimic_smuggling_ledger_read',
        targetStageId: 'v18_q06_s4_blackwake_hermit_mimic_king_raid',
        dcDelta: -3,
        grantsAdvantage: true,
        note: '你已掌握船匠窖饲育密账与换壳骨哨频段，可不毁金砖诱使宝箱王弃壳。'
      }
    ],
    crossQuestEchoes: [],
    tags: ['mimic_ecology', 'smuggling_mystery', 'harbor_tribunal', 'living_locks'],
    lore: '四国海关接连爆发“封条完好的皇家税银铁箱半夜长出八条蟹脚撞破气窗跳运河游走”之奇案！从灰港蒙冤巡检的橘红甲壳碎屑查起，经铁荆关打呼噜的樟木贡箱直捣迷宫二层潮汐船匠地窖，在黑浪暗湾无损擒获吞食三万金镑的巨钳寄居宝箱王，最终将温顺幼箱改编为四国税库活体防盗锁！',
    startStageId: 'v18_q06_s1_jumping_tax_chests_harbor',
    stages: [
      {
        id: 'v18_q06_s1_jumping_tax_chests_harbor',
        title: '灰港三号税库“半夜长脚跳河的官银箱”',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -210.0, z: 45.0 },
        npcSpeaker: '停职税关老巡检贾尔斯',
        propKind: 'chest',
        sceneText: '灰港三号皇家税库高窗木棂由内向外撞碎，地上残留几道湿漉漉的八足爪印与半截未裂的火漆封条。被停职扣押的老巡检贾尔斯急得直跳脚：昨夜子时锁在铁栅内的三口樟木官银箱突然咔哒伸出毛茸茸的大蟹腿，排队跳进运河潜泳而去！',
        choices: [
          {
            id: 'v18_q06_s1_c1_investigation_scrape_chitin_molt_slime',
            label: '检验窗台火漆封条背面黏附的橘红甲壳素与咸腥蜕壳液，锁定迷宫浅层寄居宝箱怪。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q06_s2_tollgate_snoring_camphor_crate',
            setWorldFlags: ['v18_q06_started', 'saga_04_harbor_rumor_investigated'],
            factionDeltas: { wayfarer_guild: 10, border_wardens: 6 },
            xpReward: 120,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你当场证伪了“巡检监守自盗”的草率指控：这是人为按官箱规格定制木壳诱导寄居宝箱怪掉包运银！线索指向正运往铁荆关的同批樟木空箱。',
            failOutcomeText: '甲壳碎片虽微，你仍从窗下沙丁鱼残渣看破有人投喂驯兽，即刻追往铁荆关验货棚。'
          },
          {
            id: 'v18_q06_s1_c2_arcana_rule_out_necromancy_animate_object',
            label: '以奥术检定确认现场零活化物体法术残留，纯系甲壳纲拟态魔物生理运动。',
            skill: '奥术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q06_s2_tollgate_snoring_camphor_crate',
            setWorldFlags: ['v18_q06_started', 'v18_q06_biological_mimic_confirmed'],
            factionDeltas: { starfall_arcanists: 8, wayfarer_guild: 8 },
            xpReward: 120,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '海事书记官采纳你的生物拟态鉴定，暂缓押解贾尔斯，授权你追查灰帆商行发往内陆的可疑樟木箱车队！',
            failOutcomeText: '贾尔斯塞给你货单副本，求你火速赶赴铁荆关拦截同一木工坊出品的贡箱。'
          },
          {
            id: 'v18_q06_s1_c3_rogue_tag_spot_false_bottom_carpentry',
            label: '凭行家眼光一眼认出残留木刺属于灰港老船匠派克独门的反扣暗榫工艺。',
            skill: null,
            dc: null,
            requiredTag: '[游荡者]',
            nextStageId: 'v18_q06_s2_tollgate_snoring_camphor_crate',
            setWorldFlags: ['v18_q06_started', 'v18_q06_carpenter_pike_identified'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 130,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '这种专供活物从内部顶开底板的活页樟木榫，全剑湾只有躲进迷宫二层的老船匠派克打得出来！'
          }
        ]
      },
      {
        id: 'v18_q06_s2_tollgate_snoring_camphor_crate',
        title: '铁荆关验货棚里“打呼噜吹泡泡”的樟木贡箱',
        settlementId: 'settlement_ironthorn_tollgate',
        worldPos: { x: 76.0, z: 72.0 },
        npcSpeaker: '铁荆关哨长哈尔瓦德',
        propKind: 'crate',
        sceneText: '铁荆关查验棚内众卫兵如临大敌——押车脚夫弃车逃入峡谷迷宫，货车上那口贴满灰帆商行封条的官制樟木重箱正随着匀称鼾声在箱缝吹出咸水泡泡，刚才哨长拿刀鞘一敲，箱盖竟咔嚓张口咬断了半截精铁刀鞘！',
        choices: [
          {
            id: 'v18_q06_s2_c1_sleight_lure_with_roasted_sardine_check_brand',
            label: '将烤香的咸沙丁鱼干悬于箱前诱其探出眼柄，趁机用铁钩掀看箱底内侧的饲育场烙印！',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q06_s3_second_floor_shipwright_hatchery',
            setWorldFlags: ['saga_04_tollgate_mimic_examined', 'v18_q06_cellar_brand_found'],
            factionDeltas: { border_wardens: 12, wayfarer_guild: 10 },
            xpReward: 150,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_mimic_camphor_shell_blueprint',
            spawnCombatArchetypes: [],
            outcomeText: '幼年寄居宝箱怪欢快叼走鱼干，露出箱底清晰烙印“迷宫二层潮汐船匠窖三号换壳池”！',
            failOutcomeText: '铁螯擦过手套夹空，你仍看清了箱底刻着的二层潮汐船匠窖暗记。'
          },
          {
            id: 'v18_q06_s2_c2_perception_follow_brine_trail_to_labyrinth',
            label: '追踪弃车脚夫靴底滴落的暗河卤水与鱼腥饵粉，直锁迷宫二层海蚀暗渠入口。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q06_s3_second_floor_shipwright_hatchery',
            setWorldFlags: ['saga_04_tollgate_mimic_examined'],
            factionDeltas: { border_wardens: 10, wayfarer_guild: 10 },
            xpReward: 145,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_mimic_camphor_shell_blueprint',
            spawnCombatArchetypes: [],
            outcomeText: '腥咸脚印一路延伸至碎石峡谷下通往迷宫二层的隐秘潮汐水门！',
            failOutcomeText: '山雨冲淡后半段足迹，你凭潮汐水汽方向准确摸到二层船匠地窖外围。'
          },
          {
            id: 'v18_q06_s2_c3_insight_pacify_juvenile_mimic_as_evidence',
            label: '阻止卫兵乱枪戳杀，喂饱箱中幼体并以湿麻布裹护押回作活体物证。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q06_s3_second_floor_shipwright_hatchery',
            setWorldFlags: ['saga_04_tollgate_mimic_examined', 'v18_q06_juvenile_mimic_tamed'],
            factionDeltas: { emerald_circle_druids: 10, border_wardens: 10 },
            xpReward: 150,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_mimic_camphor_shell_blueprint',
            spawnCombatArchetypes: [],
            outcomeText: '吃饱鱼干的小宝箱怪温顺得像只寄居小狗，只认你的气味开关箱锁，为你日后推广“活体防盗锁”埋下妙笔！',
            failOutcomeText: '小宝箱怪缩回壳中呼呼大睡，被卫兵妥善抬入证物房看管。'
          }
        ]
      },
      {
        id: 'v18_q06_s3_second_floor_shipwright_hatchery',
        title: '迷宫二层潮汐船匠窖的满月换壳饲育场',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -224.0, z: 58.0 },
        npcSpeaker: '变节老船匠派克',
        propKind: 'workbench',
        sceneText: '迷宫第二层连通海湾暗河的半淹石砌船匠地窖里奇景骇人：浅水池中数十只背破酒桶的宝箱怪正排队爬上岸，钻进按四国皇家税银箱尺寸精仿的崭新樟木空壳！被堵在刨花堆里的老船匠派克抱着《寄居宝箱怪饲育与税银掉包密账》瑟瑟发抖。',
        choices: [
          {
            id: 'v18_q06_s3_c1_intimidation_seize_whistle_and_ledger',
            label: '厉声喝令派克交出低频引诱骨哨、全本内鬼分赃账册及黑浪暗湾赃银主巢坐标！',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q06_s4_blackwake_hermit_mimic_king_raid',
            setWorldFlags: [
              'lore_saga04_mimic_smuggling_ledger_read',
              'lore_saga04_mimic_molting_guide_read',
              'saga_04_whistle_obtained'
            ],
            factionDeltas: { border_wardens: 12, wayfarer_guild: 12 },
            xpReward: 175,
            goldReward: 65,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '派克竹筒倒豆子般招供：黑帆海盗半夜在运河吹响骨哨，吞满税银的宝箱怪便自动游回黑浪暗湾；如今吞了三万军饷金砖的“巨钳寄居宝箱王”已失控盘踞暗湾礁洞！',
            failOutcomeText: '派克企图把骨哨丢进水池，被你一剑挑回连同密账一并缴获！'
          },
          {
            id: 'v18_q06_s3_c2_persuade_turn_pike_into_state_witness',
            label: '许诺只要派克交出“更大号诱壳换箱法”协助无损起回三万军饷，便向海事庭保其将功赎罪。',
            skill: '游说',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q06_s4_blackwake_hermit_mimic_king_raid',
            setWorldFlags: [
              'lore_saga04_mimic_smuggling_ledger_read',
              'saga_04_whistle_obtained',
              'v18_q06_pike_turned_witness'
            ],
            factionDeltas: { wayfarer_guild: 16 },
            xpReward: 180,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '派克感激涕零，连夜赶制一口涂满特浓鱼肝油的巨型橡木诱捕空酒桶，教你如何不毁半块金砖诱宝箱王主动换壳！',
            failOutcomeText: '派克交出骨哨与换壳秘诀，乖乖随行赴黑浪暗湾指认礁洞。'
          },
          {
            id: 'v18_q06_s3_c3_investigation_study_molting_habit_manual',
            label: '详阅案头《宝箱怪换壳习性考》，掌握黄铜铰链死角卡锁术与金币甲虫共生弱点。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q06_s4_blackwake_hermit_mimic_king_raid',
            setWorldFlags: [
              'lore_saga04_mimic_smuggling_ledger_read',
              'lore_saga04_mimic_molting_guide_read',
              'saga_04_whistle_obtained'
            ],
            factionDeltas: { starfall_arcanists: 10, wayfarer_guild: 12 },
            xpReward: 170,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你彻底摸透甲壳纲拟态魔物“宁弃旧金壳、必钻新宽桶”的生理铁律，胸有成竹直扑黑浪暗湾！',
            failOutcomeText: '你收齐密账与骨哨，押解派克沿地下暗河直趋黑浪暗湾退潮洞。'
          }
        ]
      },
      {
        id: 'v18_q06_s4_blackwake_hermit_mimic_king_raid',
        title: '黑浪暗湾礁洞：背负三万军饷的巨钳寄居宝箱王',
        settlementId: 'blackwake_smuggler_cove',
        worldPos: { x: -285.0, z: 95.0 },
        npcSpeaker: '生态猎人薇拉与黑帆看守头目',
        propKind: 'chest',
        sceneText: '黑浪暗湾退潮礁洞深处金光晃眼——一头体型如马车、背负整座精铁皇家军饷重库、背甲嵌满四国火漆铜印的巨钳寄居宝箱王刚把几名企图撬金的黑帆海盗夹飞！若用烈火猛轰，三万金镑军饷与火漆铁证必熔成废铁！',
        choices: [
          {
            id: 'v18_q06_s4_c1_sleight_jam_hinge_whistle_barrel_swap',
            label: '趁其张口瞬间以冷铁楔卡死箱盖铰链盲区，吹响低频骨哨推入特大鱼油橡木桶诱其主动弃金库换新壳！',
            skill: '巧手',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q06_s5_customs_living_lock_reformation',
            setWorldFlags: [
              'bounty_bounty_34_greysail_tax_vault_hermit_mimic_king_completed',
              'bounty_bounty_45_canal_hoard_scarab_broodmother_completed',
              'saga_04_tax_gold_recovered'
            ],
            factionDeltas: { wayfarer_guild: 18, border_wardens: 14 },
            xpReward: 215,
            goldReward: 120,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '宝箱王闻见鱼油新大桶顿觉背上铁金库又沉又挤，噗嗤缩出软腹钻进大木桶被活捉！三万金镑原封军饷与贾尔斯签封火漆完好无损！',
            failOutcomeText: '巨螯砸碎外层木框，你及时补吹三声骨哨令其弃下内层精铁银箱钻桶就擒！'
          },
          {
            id: 'v18_q06_s4_c2_athletics_grapple_claws_pry_intact_vault',
            label: '以巨力铁索捆锁双螯，全队合力将整座原封军饷铁壳从其背甲滑槽完好抽离！',
            skill: '运动',
            dc: 15,
            requiredTag: null,
            nextStageId: 'v18_q06_s5_customs_living_lock_reformation',
            setWorldFlags: [
              'bounty_bounty_34_greysail_tax_vault_hermit_mimic_king_completed',
              'saga_04_tax_gold_recovered'
            ],
            factionDeltas: { border_wardens: 18, copperanvil_dwarves: 12 },
            xpReward: 210,
            goldReward: 115,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '铁索绷紧青筋暴起，三万金镑重箱轰然滑落沙洲分毫无损，赤条条失壳的宝箱王羞愤缩进礁缝！',
            failOutcomeText: '抽壳时散落少许银币，你迅速将其悉数敛回原箱封妥押运回港。'
          },
          {
            id: 'v18_q06_s4_c3_combat_crush_blacksail_poachers_and_subdue_king',
            label: '连同闻讯赶来抢赃的黑帆燧发枪私掠队与宝箱王一并正面击溃，武力起获全部军饷！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v18_q06_s5_customs_living_lock_reformation',
            setWorldFlags: [
              'bounty_bounty_34_greysail_tax_vault_hermit_mimic_king_completed',
              'saga_04_tax_gold_recovered'
            ],
            factionDeltas: { border_wardens: 16, wayfarer_guild: 16, blackwake_freebooters: -18 },
            xpReward: 225,
            goldReward: 140,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'blacksail_flintlock_captain',
              'blacksail_cutlass_boarder',
              'blacksail_harpoon_netter'
            ],
            outcomeText: '黑帆抢赃贼众尽数授首，宝箱王亦被钝锤震晕卸下完好金库，满船金砖浩浩荡荡驶返灰港！'
          }
        ]
      },
      {
        id: 'v18_q06_s5_customs_living_lock_reformation',
        title: '灰港海事大庭审与“日供三条沙丁鱼的活体防盗锁”',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -210.0, z: 45.0 },
        npcSpeaker: '海事提督万斯与晋升总巡贾尔斯',
        propKind: 'podium',
        sceneText: '灰港海事审判大厅金光璀璨，追回的十二口四国税银箱火漆完好当众验明；更妙的是蹲在证人席旁的那只温顺小宝箱怪当场咔嚓夹住了一名想偷换账页的灰帆内鬼手腕，引得满堂轰笑喝彩！',
        choices: [
          {
            id: 'v18_q06_s5_c1_persuade_adopt_official_mimic_vault_locks',
            label: '提议正式招安这批只认饲主气味的温顺幼年宝箱怪担任四国税库“公务防盗活锁”，日供三条沙丁鱼！',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_06_completed',
              'saga_04_greysail_mimic_smuggling_case_completed',
              'world_greyhaven_mimic_locks_adopted'
            ],
            factionDeltas: { wayfarer_guild: 24, border_wardens: 18 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_greyharbor_south: 20,
                neutral_free_caravan_harbor_league: 20,
                faction_blacksail_pirate_fleet: -20
              },
              prosperityDeltas: {
                kingdom_greyharbor_south: 14,
                neutral_free_caravan_harbor_league: 12
              }
            },
            xpReward: 295,
            goldReward: 220,
            itemRewardId: 'relic_hermit_mimic_customs_seal_lock',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '万斯提督拍案准奏！贾尔斯无罪晋升总巡，老船匠派克留用专打公务橡木制服壳，灰港失窃率自此归零，你获颁《活锁宝箱怪铜铃契》与丰厚追赃赏金！',
            failOutcomeText: '试验大获成功，四国税关纷纷预订防盗宝箱犬，贾尔斯总巡向你奉上重金酬谢！'
          },
          {
            id: 'v18_q06_s5_c2_culinary_feast_wild_mimic_king_claws',
            label: '将野生巨钳宝箱王卸壳后的硕大雪白蟹螯送交港口酒楼与森西，举办轰动全城的“清蒸宝箱蟹皇庆功宴”！',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_06_completed',
              'saga_04_greysail_mimic_smuggling_case_completed',
              'greyhaven_mimic_crab_feast_held'
            ],
            factionDeltas: { wayfarer_guild: 22, emerald_circle_druids: 12 },
            xpReward: 285,
            goldReward: 200,
            itemRewardId: 'relic_hermit_mimic_customs_seal_lock',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '蒜蓉清蒸宝箱巨螯鲜甜胜过深海雪蟹十倍，全港水手与税吏举杯同欢，灰帆残余内鬼亦在宴前尽数落网！',
            failOutcomeText: '大螯浓汤香气飘满码头，贾尔斯官复原职并赠你活锁铜铃契。'
          },
          {
            id: 'v18_q06_s5_c3_intimidation_purge_greysail_customs_syndicate',
            label: '凭密账名单雷霆查抄四国关卡全部受贿内鬼，将罚没黑产悉数充入商路护航公库！',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_06_completed',
              'saga_04_greysail_mimic_smuggling_case_completed',
              'customs_syndicate_rooted_out'
            ],
            factionDeltas: { border_wardens: 24, silver_dawn_inquisition: 16, wayfarer_guild: 18 },
            xpReward: 290,
            goldReward: 240,
            itemRewardId: 'relic_hermit_mimic_customs_seal_lock',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '十七名蛀虫税吏同日撤职收监，四国商船保费应声下调两成，你的铁面神探之名威震海陆！',
            failOutcomeText: '主犯悉数伏法，追回税银尽归公库，海事庭授你最高缉私荣誉勋章。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_07_mandrake_choir_and_mistfen_witch',
    name: '《午夜四声部尖叫：曼德拉草活采与迷雾耳罩》',
    nameEn: 'Midnight Four-Part Choir: Live Mandrake Harvest & Mistfen Earmuffs',
    icon: 'icon_heal',
    regionId: 'myconid_sunken_grotto',
    factionId: 'myconid_spore_circle',
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    recommendedLevel: 3,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_companion_lyra_mistfen_bell_requiem',
      'chain_hag_bog_bargain',
      'quest_v18_08_cockatrice_gorge_mirror_shield'
    ],
    yieldsExhibitIds: ['clue_vivian_beeswax_earmuff_pattern'],
    crossQuestHooks: [
      {
        requiredFlag: 'lore_saga07_mandrake_earmuff_notes_read',
        targetStageId: 'v18_q07_s4_midnight_choir_king_milk_tea_harvest',
        dcDelta: -3,
        grantsAdvantage: true,
        note: '你已按薇薇安手札备齐双层蜂蜡绵羊耳罩与四十度蜂蜜牛奶锡兰红茶。'
      }
    ],
    crossQuestEchoes: [],
    tags: ['mandrake_acoustics', 'gentle_alchemy', 'beeswax_earmuffs', 'myconid_grotto'],
    lore: '幽暗天坑与迷宫三层每逢子夜传出空灵四声部合唱，不戴护耳的盗贼皆面带微笑酣睡田埂；而照黑心旧药典“拿绳拴狗硬拔曼德拉草”的药徒却落得人犬双双震晕三天、药根干瘪失效。深入三层拱顶玻璃花房寻回女巫薇薇安的双层蜂蜡耳罩与蜂蜜奶茶温柔活采术，革除百年残忍陋习！',
    startStageId: 'v18_q07_s1_grotto_sleeping_grave_robbers',
    stages: [
      {
        id: 'v18_q07_s1_grotto_sleeping_grave_robbers',
        title: '把盗贼唱得香甜打呼噜的子夜无形唱诗班',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -124.0, z: 186.0 },
        npcSpeaker: '荧光蕈人长老乌玛',
        propKind: 'mushroom',
        sceneText: '幽暗蕈人聚落上方岩缝透下月华，三个本想偷挖荧光菌的毛贼正盖着麻袋并排躺在苔藓埂上睡得嘴角流涎、呼噜震天。蕈人长老乌玛散出柔和心灵孢子：每逢子夜，三层半埋泥土的玻璃大花房便会传出动听的四声部合唱，唯有粗暴拔草者才会招致破音尖叫。',
        choices: [
          {
            id: 'v18_q07_s1_c1_arcana_analyze_four_part_root_harmonics',
            label: '借蕈人共鸣孢子解析残留声波频率，确认歌源系高、中、低多年份块根植物的和弦共振。',
            skill: '奥术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q07_s2_mistfen_bridge_tinnitus_apprentice',
            setWorldFlags: ['v18_q07_started', 'saga_07_choir_rumor_heard'],
            factionDeltas: { myconid_spore_circle: 10, starfall_arcanists: 6 },
            xpReward: 115,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你惊奇发现未受惊扰的曼德拉草歌声竟是天然安神圣咏，顺通风裂隙去往迷雾草泽板桥追访采药人。',
            failOutcomeText: '乌玛为你指明通往地面草泽药徒落脚点的菌丝小径。'
          },
          {
            id: 'v18_q07_s1_c2_medicine_check_sleeping_thieves_pulse',
            label: '诊察三名酣睡毛贼脉象，证实其心神舒缓毫无脑震损伤，与市面传闻的“夺命哭声”截然相反。',
            skill: '医术',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q07_s2_mistfen_bridge_tinnitus_apprentice',
            setWorldFlags: ['v18_q07_started', 'v18_q07_benign_lullaby_proven'],
            factionDeltas: { myconid_spore_circle: 10, sunken_bell_abbey: 6 },
            xpReward: 115,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '毛贼醒来后连称做了十年来最香甜的好梦，乖乖交出盗铲改过自新，并告知板桥边有个药徒正被震得耳鸣痛哭！',
            failOutcomeText: '你捆好毛贼交巡林卫发落，转身赶往草泽板桥查探拔草事故。'
          },
          {
            id: 'v18_q07_s1_c3_bard_tag_transcribe_subterranean_lullaby',
            label: '凭绝对音感记下岩缝余音的和弦走向，一眼识破此乃植物确认土壤湿度的温柔夜曲。',
            skill: null,
            dc: null,
            requiredTag: '[吟游诗人]',
            nextStageId: 'v18_q07_s2_mistfen_bridge_tinnitus_apprentice',
            setWorldFlags: ['v18_q07_started', 'v18_q07_choir_score_notated'],
            factionDeltas: { myconid_spore_circle: 14, wayfarer_guild: 8 },
            xpReward: 125,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '蕈人群落随你的轻哼欢快闪烁粉金微光，直接为你打开通往草泽与三层花房的近道！'
          }
        ]
      },
      {
        id: 'v18_q07_s2_mistfen_bridge_tinnitus_apprentice',
        title: '板桥边双双震晕的药徒皮普与大黄狗阿黄',
        settlementId: 'anchor_sunken_abbey',
        worldPos: { x: -145.0, z: 122.0 },
        npcSpeaker: '采药学徒皮普与猎犬阿黄',
        propKind: 'basket',
        sceneText: '迷雾板桥头场面滑稽又凄惨：年轻药徒皮普拿布条缠着嗡嗡耳鸣的脑袋大着嗓门干嚎，大黄狗阿黄四脚朝天睡得肚皮滚圆，狗项圈绳头只剩半截吓抽干汁液、硬如朽木的废草根。黑心旧药典教唆“拴狗硬拔”害惨了一人一狗！',
        choices: [
          {
            id: 'v18_q07_s2_c1_medicine_acupressure_cure_dog_and_boy',
            label: '以清凉薄荷膏替皮普与大黄狗阿黄揉按耳门穴醒神，问明三层玻璃花房女巫古法线索。',
            skill: '医术',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q07_s3_third_floor_buried_conservatory',
            setWorldFlags: ['lore_saga07_mistfen_taboo_read', 'saga_07_pip_helped'],
            factionDeltas: { sunken_bell_abbey: 10, emerald_circle_druids: 8 },
            xpReward: 140,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '阿黄一骨碌爬起来亲昵舔你的手背，耳鸣顿消的皮普感激献出《夜采百草禁忌》与三层花房天窗铜钥！',
            failOutcomeText: '喂下温水后一人一狗总算缓过劲来，皮普指明下三层玻璃花房的藤梯入口。'
          },
          {
            id: 'v18_q07_s2_c2_investigation_compare_shriveled_root_loss',
            label: '剖检那截硬拔断根，指出暴力惊吓令曼德拉草瞬间排空九成有效生物碱，旧法纯属暴殄天物。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q07_s3_third_floor_buried_conservatory',
            setWorldFlags: ['lore_saga07_mistfen_taboo_read', 'v18_q07_cruel_method_debunked'],
            factionDeltas: { starfall_arcanists: 10, emerald_circle_druids: 10 },
            xpReward: 145,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '皮普悔得直拍大腿，发誓再不用狗硬拽半株药草，求你务必寻回薇薇安女巫的无痛采收真传！',
            failOutcomeText: '干瘪草根铁证在前，皮普决心随你一道革除药铺恶俗。'
          },
          {
            id: 'v18_q07_s2_c3_persuade_promise_puppy_earmuffs',
            label: '拍拍大黄狗脑袋，答应下三层花房寻获隔音图谱后也给阿黄缝一副专属小狗耳罩。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q07_s3_third_floor_buried_conservatory',
            setWorldFlags: ['lore_saga07_mistfen_taboo_read', 'v18_q07_dog_earmuff_promised'],
            factionDeltas: { wayfarer_guild: 10, emerald_circle_druids: 8 },
            xpReward: 140,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '同行莱拉忍不住莞尔一笑，大黄狗汪汪摇尾引你们一路找到了直通三层花房的隐蔽地热井！',
            failOutcomeText: '皮普把备用的上等野蜂蜜罐塞进你包里，助你前往三层花房探秘。'
          }
        ]
      },
      {
        id: 'v18_q07_s3_third_floor_buried_conservatory',
        title: '迷宫三层拱顶花房的双层蜂蜡耳罩与红茶手札',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -130.0, z: 192.0 },
        npcSpeaker: '发条守园木偶克莱尔',
        propKind: 'workbench',
        sceneText: '迷宫第三层地热蒸汽萦绕的铸铁拱顶玻璃花房完好如初，迷雾女巫薇薇安百年前留下的发条木偶克莱尔仍在提铜壶细心洒水。长木桌上摆着蜂蜡模具、绵羊绒团、锡兰红茶铁罐以及字迹俏皮的《根茎共鸣声学札记》。',
        choices: [
          {
            id: 'v18_q07_s3_c1_sleight_craft_double_beeswax_earmuffs',
            label: '按图谱以多孔蜂蜡夹双层绵羊绒为全队压制隔音耳罩，连大黄狗的小号耳罩也一并缝妥！',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q07_s4_midnight_choir_king_milk_tea_harvest',
            setWorldFlags: ['lore_saga07_mandrake_earmuff_notes_read', 'saga_07_earmuffs_and_tea_ready'],
            factionDeltas: { wayfarer_guild: 12, emerald_circle_druids: 10 },
            xpReward: 170,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'clue_vivian_beeswax_earmuff_pattern',
            spawnCombatArchetypes: [],
            outcomeText: '暖融融的双层蜂蜡耳罩严丝合缝，高频破音尖叫被彻底滤除，正常说话声却清晰柔和！守园木偶克莱尔欣慰地向你行屈膝礼。',
            failOutcomeText: '首副蜡模稍厚重调一次即成，全队稳妥戴齐隔音护耳！'
          },
          {
            id: 'v18_q07_s3_c2_medicine_brew_forty_degree_honey_milk_tea',
            label: '在酒精铜炉上精准控温四十度，冲泡掺入野蜂蜜与鲜羊奶的锡兰红茶安抚液。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q07_s4_midnight_choir_king_milk_tea_harvest',
            setWorldFlags: ['lore_saga07_mandrake_earmuff_notes_read', 'saga_07_earmuffs_and_tea_ready'],
            factionDeltas: { sunken_bell_abbey: 12, emerald_circle_druids: 10 },
            xpReward: 165,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'clue_vivian_beeswax_earmuff_pattern',
            spawnCombatArchetypes: [],
            outcomeText: '醇厚甜润的奶茶香飘满玻璃花房，苗床泥土下的小曼德拉草们馋得纷纷探出绿叶尖轻轻摇晃！',
            failOutcomeText: '茶温稍高晾凉片刻恰至四十度，克莱尔替你捧来铺满软苔的采药竹篮。'
          },
          {
            id: 'v18_q07_s3_c3_arcana_repair_claire_watering_clockwork',
            label: '替守园木偶克莱尔上紧百年磨损的黄铜发条并添注润滑钟油，换取花房百年育种秘录。',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q07_s4_midnight_choir_king_milk_tea_harvest',
            setWorldFlags: ['lore_saga07_mandrake_earmuff_notes_read', 'v18_q07_claire_restored'],
            factionDeltas: { starfall_arcanists: 12, myconid_spore_circle: 10 },
            xpReward: 170,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'clue_vivian_beeswax_earmuff_pattern',
            spawnCombatArchetypes: [],
            outcomeText: '克莱尔动作重归轻盈流畅，主动取下墙上薇薇安亲制的备用主耳罩全套赠予你们！',
            failOutcomeText: '发条顺利复位，克莱尔为你点亮中央百年领唱草王苗床的恒温灯。'
          }
        ]
      },
      {
        id: 'v18_q07_s4_midnight_choir_king_milk_tea_harvest',
        title: '子夜钟响：百年领唱曼德拉草王的奶茶安抚活采',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -132.0, z: 194.0 },
        npcSpeaker: '百年领唱曼德拉草王',
        propKind: 'cauldron',
        sceneText: '子夜时分花房水珠悬浮，中央苗床泥土微拱，头顶盛开淡紫铃兰的百年领唱曼德拉草王探出白白胖胖的胡须块根，张圆小嘴正要飙出穿透三层岩壁的超高音领唱！',
        choices: [
          {
            id: 'v18_q07_s4_c1_sleight_pour_milk_tea_division_harvest',
            label: '戴稳蜂蜡耳罩，趁其换气瞬间顺紫砂壶嘴沿根周缓浇温热蜂蜜奶茶，无痛分取药须并留母株回盆！',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q07_s5_gentle_herbalism_guild_charter',
            setWorldFlags: [
              'bounty_bounty_37_conservatory_midnight_choir_mandrake_completed',
              'saga_07_mandrake_gently_harvested'
            ],
            factionDeltas: { emerald_circle_druids: 16, myconid_spore_circle: 14 },
            xpReward: 200,
            goldReward: 95,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '百年草王吸饱香甜温奶茶，高音瞬间变成小猫般的满足呼噜声，自己拍拍泥土滚进软苔篮献出金纹饱满侧须，又美滋滋缩回暖泥盆打盹！药效较硬拔法醇厚三倍不止！',
            failOutcomeText: '茶水溅上叶片引出一声短促清音，蜂蜡耳罩稳稳挡下声波，草王舔净蜜茶后乖巧献出药须！'
          },
          {
            id: 'v18_q07_s4_c2_insight_hum_harmony_soothe_choir',
            label: '顺着草群四声部低音节拍轻柔哼唱和声，消除整片苗床戒心实现集体无痛采露。',
            skill: '洞悉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q07_s5_gentle_herbalism_guild_charter',
            setWorldFlags: [
              'bounty_bounty_37_conservatory_midnight_choir_mandrake_completed',
              'saga_07_mandrake_gently_harvested'
            ],
            factionDeltas: { myconid_spore_circle: 16, sunken_bell_abbey: 12 },
            xpReward: 195,
            goldReward: 90,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '人草合唱婉转空灵，整片花房凝结出数十滴晶莹剔透的金色安神草露，连下层蕈人都陶醉起舞！',
            failOutcomeText: '音准微偏半拍，你及时浇上热奶茶补救，百年草王欣然赠须入睡。'
          },
          {
            id: 'v18_q07_s4_c3_combat_repel_blighted_vine_intruders',
            label: '击退被奶茶香气引来企图吞食曼德拉苗床的腐化蚀根藤怪，赢得草王感恩馈赠！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v18_q07_s5_gentle_herbalism_guild_charter',
            setWorldFlags: [
              'bounty_bounty_37_conservatory_midnight_choir_mandrake_completed',
              'saga_07_mandrake_gently_harvested'
            ],
            factionDeltas: { emerald_circle_druids: 16, border_wardens: 10 },
            xpReward: 210,
            goldReward: 105,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'sunken_bell_plague_censer_acolyte',
              'sunken_bell_lantern_wraith'
            ],
            outcomeText: '你护住玻璃穹顶斩尽腐藤，百年草王主动揪下最肥美的一束金须塞进你篮中致谢！'
          }
        ]
      },
      {
        id: 'v18_q07_s5_gentle_herbalism_guild_charter',
        title: '迷雾药坊与蕈人聚落的《温柔本草采收公约》',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -124.0, z: 186.0 },
        npcSpeaker: '首席草药导师米兰达、药徒皮普与莱拉',
        propKind: 'table',
        sceneText: '露天联合药圃阳光和煦，二十名头戴双层蜂蜡绵羊耳罩的药师提着锡兰奶茶壶轻声作业，戴着迷你小狗耳罩的大黄狗阿黄神气活現地在田埂巡逻，昔日鸡飞狗跳的惨叫彻底成为历史。',
        choices: [
          {
            id: 'v18_q07_s5_c1_ratify_humane_mandrake_tea_standard',
            label: '推动四国药师行会与迷雾草泽共署《温柔本草公约》：严禁栓狗硬拔，将薇薇安署名印上新版《剑湾药典》扉页！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_07_completed',
              'saga_07_mandrake_midnight_choir_earmuffs_completed',
              'world_humane_mandrake_tea_standard'
            ],
            factionDeltas: { emerald_circle_druids: 20, myconid_spore_circle: 20, wayfarer_guild: 16 },
            companionMilestone: {
              companionId: 'lyra_cindercandle',
              status: 'active',
              approvalDelta: 14
            },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_mistfen_apothecary_coven: 22,
                neutral_druidic_grove_circle: 18
              },
              prosperityDeltas: { neutral_mistfen_apothecary_coven: 12 }
            },
            xpReward: 280,
            goldReward: 160,
            itemRewardId: 'relic_mistfen_beeswax_choir_earmuffs',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '新版药典传遍四国，安神与解石化原浆产量翻了三倍，你获赠《薇薇安双层蜂蜡绵羊隔音冠》与终身清心奶茶补给！',
            failOutcomeText: '药效差距有目共睹，各家药铺纷纷换上蜂蜡耳罩与红茶壶，新规顺利落地！'
          },
          {
            id: 'v18_q07_s5_c2_supply_emerald_grove_depetrification_salve',
            label: '将首批高纯度红茶曼德拉温浸原浆火速调拨翡翠林环，全力支援西谷石化森林骑士复苏工程！',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_07_completed',
              'saga_07_mandrake_midnight_choir_earmuffs_completed',
              'mandrake_salve_sent_to_emerald_knights'
            ],
            factionDeltas: { emerald_circle_druids: 24, border_wardens: 16, sunken_bell_abbey: 14 },
            xpReward: 285,
            goldReward: 155,
            itemRewardId: 'relic_mistfen_beeswax_choir_earmuffs',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '温润原浆配白醋软化膏令石壳软化速度倍增，翠环德鲁伊与迷雾药巫结下深厚盟谊！',
            failOutcomeText: '原浆专车直抵翡翠林环，大德鲁伊回信重谢你们的雪中送炭之举。'
          },
          {
            id: 'v18_q07_s5_c3_establish_third_floor_conservatory_sanctuary',
            label: '任命守园木偶克莱尔与药徒皮普共管三层拱顶玻璃花房，开辟地下恒温百草保育学堂。',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_07_completed',
              'saga_07_mandrake_midnight_choir_earmuffs_completed',
              'third_floor_conservatory_academy_open'
            ],
            factionDeltas: { myconid_spore_circle: 20, starfall_arcanists: 16, wayfarer_guild: 14 },
            xpReward: 275,
            goldReward: 150,
            itemRewardId: 'relic_mistfen_beeswax_choir_earmuffs',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三层花房每逢月圆举办戴耳罩赏音茶会，成为迷宫中最治愈雅致的人文奇景！',
            failOutcomeText: '皮普与阿黄尽职驻守花房，百年草王每年春季稳定馈赠极品药须。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_08_cockatrice_gorge_mirror_shield',
    name: '《盲眼银镜匠与无声橡盾骑士团》',
    nameEn: 'The Blind Quicksilver Mirror-Artisan & Silent Oakshield Knights',
    icon: 'icon_shield',
    regionId: 'emerald_druid_grove',
    factionId: 'emerald_circle_druids',
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    recommendedLevel: 5,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_emerald_leyline_blight',
      'chain_druidic_floating_skyroot_sanctum',
      'quest_v18_07_mandrake_choir_and_mistfen_witch'
    ],
    yieldsExhibitIds: ['clue_tobias_polarized_concave_mirror'],
    crossQuestHooks: [
      {
        requiredFlag: 'mandrake_salve_sent_to_emerald_knights',
        targetStageId: 'v18_q08_s5_twelve_oakshield_knights_awakening',
        dcDelta: -3,
        grantsAdvantage: true,
        note: '迷雾药坊送来的高纯度红茶曼德拉温浸原浆已备妥，骑士石壳软化事半功倍！'
      }
    ],
    crossQuestEchoes: [],
    tags: ['cockatrice_optics', 'blind_artisan', 'petrified_knights', 'quicksilver_mirror'],
    lore: '翡翠西谷一场泛紫晨雾过后，巡逻的十二名橡盾森林骑士化作维持护鹿盾阵的花岗岩石像。救下浸在溪水倒影里幸存的少年见习骑士，下迷宫三层半沉玻璃银镜坊寻访为救亡妻直视紫光而盲的老匠人托比亚斯，以曲率三寸水银凹面镜反折右旋偏振光束制服灰冠鸡蛇兽母体，唤醒十二无声忠魂！',
    startStageId: 'v18_q08_s1_emerald_west_valley_twelve_statues',
    stages: [
      {
        id: 'v18_q08_s1_emerald_west_valley_twelve_statues',
        title: '西谷晨雾里的十二尊护鹿骑士石雕',
        settlementId: 'emerald_druid_grove',
        worldPos: { x: -74.0, z: 168.0 },
        npcSpeaker: '翠环大德鲁伊席尔瓦',
        propKind: 'statue',
        sceneText: '翡翠西谷溪滩薄雾未散，十二尊栩栩如生的持盾骑士石像围成圆阵，将两只受惊幼鹿护在阵心。大德鲁伊席尔瓦拦住几名想搬动石像的民兵：石像胸膛深处仍有极微弱的温热毛细脉动，一旦硬撬磕断石指，复苏之日便是终身残缺！',
        choices: [
          {
            id: 'v18_q08_s1_c1_medicine_auscultate_dormant_pulse_under_silica',
            label: '贴耳听诊表层硅化硬壳下的微弱心音，判定三十日黄金救援窗口并搭棚防雨防磕碰。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q08_s2_creek_reflection_surviving_squire',
            setWorldFlags: ['v18_q08_started', 'saga_05_grove_petrification_known'],
            factionDeltas: { emerald_circle_druids: 12, border_wardens: 6 },
            xpReward: 130,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你确认骑士们仅表皮两分被瞬时硅化封锁，席尔瓦立即派树藤软帐护住十二尊石像，引你沿溪搜寻失散的第十三名见习少年！',
            failOutcomeText: '席尔瓦采纳你的原地保护建议，嘱你顺溪流下游寻找逃出的见习骑士。'
          },
          {
            id: 'v18_q08_s1_c2_investigation_examine_violet_silica_frost',
            label: '刮取盾面残留的淡紫微晶硅粉，认出此乃深层灰冠鸡蛇兽母体独有的光催化喷雾。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q08_s2_creek_reflection_surviving_squire',
            setWorldFlags: ['v18_q08_started', 'v18_q08_cockatrice_mist_identified'],
            factionDeltas: { starfall_arcanists: 10, emerald_circle_druids: 10 },
            xpReward: 135,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '绝非死灵石化咒，而是硅雾遇冠羽紫光凝固的生物化学反应——既有成因必有逆转之钥！',
            failOutcomeText: '硅粉特征排除寻常美杜莎作祟，你顺溪岸脚印追查目击幸存者。'
          },
          {
            id: 'v18_q08_s1_c3_perception_spot_thirteenth_bootprint_in_stream',
            label: '从十二人盾阵缺口发现一串跌入浅溪顺水漂向下游的少年铁靴印。',
            skill: '察觉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q08_s2_creek_reflection_surviving_squire',
            setWorldFlags: ['v18_q08_started', 'v18_q08_squire_trail_found'],
            factionDeltas: { emerald_circle_druids: 10, border_wardens: 8 },
            xpReward: 130,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '队长高文石像左手仍保持着将少年推入溪水的护犊姿态，你疾步追向峡谷西道！',
            failOutcomeText: '猎犬循水岸血迹引你找到了林道界碑旁的幸存少年。'
          }
        ]
      },
      {
        id: 'v18_q08_s2_creek_reflection_surviving_squire',
        title: '溪水倒影救命之谜与左袖石化的见习骑士',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: -18.0, z: 26.0 },
        npcSpeaker: '见习骑士朱利安',
        propKind: 'stele',
        sceneText: '林道界碑旁，十六岁的见习骑士朱利安正哭着拿短剑撬自己化作灰白石块的左外袖。他哽咽陈述关键细节：高文队长一把将他推入溪水，他透过晃动水面看见灰冠鸡蛇兽母体冠羽迸出紫芒——岸上直视紫光的十二名兄长瞬间化石，唯独他隔着水面折射只石化了露出水面的一截衣袖！',
        choices: [
          {
            id: 'v18_q08_s2_c1_arcana_deduce_polarization_reversal_optics',
            label: '从“水面反射免遭石化”顿悟光学破局真谛：反射镜面可反转鸡蛇兽紫光的偏振旋向！',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q08_s3_third_floor_quicksilver_atelier',
            setWorldFlags: ['lore_saga05_petrified_knights_log_read', 'saga_05_reflection_clue_found'],
            factionDeltas: { starfall_arcanists: 12, border_wardens: 10 },
            xpReward: 155,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '朱利安猛然想起高文队长提过：迷宫第三层半沉玻璃银镜坊里住着一位专研水银凹面镜抗鸡蛇兽的盲眼大师托比亚斯！',
            failOutcomeText: '朱利安献出《西谷巡逻日志》，哭求你去迷宫三层银镜坊请盲眼老匠人出山救队长。'
          },
          {
            id: 'v18_q08_s2_c2_sleight_safely_cut_petrified_sleeve',
            label: '以精巧剑尖贴衬里割断朱利安沉重的石化外袖，避免硅化裂纹蔓延伤及少年手臂皮肤。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q08_s3_third_floor_quicksilver_atelier',
            setWorldFlags: ['lore_saga05_petrified_knights_log_read', 'v18_q08_julian_arm_saved'],
            factionDeltas: { border_wardens: 12, emerald_circle_druids: 8 },
            xpReward: 150,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '石袖应声脱落而手臂完好无损，朱利安重拾勇气为你带路直赴迷宫三层玻璃吹制坊！',
            failOutcomeText: '擦破少许表皮包扎妥当，你收起石袖样本带往三层银镜坊供大师检验。'
          },
          {
            id: 'v18_q08_s2_c3_persuade_steady_guilt_ridden_squire',
            label: '告诉朱利安高文队长推开他是为了留下搬救兵的火种，激励少年振作精神协助营救。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q08_s3_third_floor_quicksilver_atelier',
            setWorldFlags: ['lore_saga05_petrified_knights_log_read', 'v18_q08_julian_inspired'],
            factionDeltas: { border_wardens: 14 },
            xpReward: 145,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '少年擦干眼泪挺直脊梁，熟门熟路引你们穿过裂谷捷径直抵三层银镜工坊！',
            failOutcomeText: '你安顿朱利安回哨站报信，独自率队急探迷宫三层玻璃坊。'
          }
        ]
      },
      {
        id: 'v18_q08_s3_third_floor_quicksilver_atelier',
        title: '迷宫三层玻璃银镜坊的盲眼匠师托比亚斯',
        settlementId: 'emerald_druid_grove',
        worldPos: { x: -86.0, z: 154.0 },
        npcSpeaker: '盲眼银镜匠托比亚斯·微光',
        propKind: 'workbench',
        sceneText: '迷宫第三层半沉入岩壁的玻璃吹制与银镜坊内退火砖炉余温融融，双目蒙着洁白细绫的老匠人托比亚斯正全凭指腹触觉，在鹿皮轮上打磨一面曲率三寸的水银抛光凹面镜盾。四十年前他为救被石化的亡妻直视紫光而盲，却耗尽余生磨出了逆转硅化的偏振奇镜！',
        choices: [
          {
            id: 'v18_q08_s3_c1_sleight_assist_final_chamois_mirror_polish',
            label: '在老匠人口授下以锡粉鹿皮完成凹面镜盾最后一道零瑕疵抛光，并试照石袖样本验证破石奇效！',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q08_s4_blind_focus_cockatrice_matriarch_duel',
            setWorldFlags: ['lore_saga05_cockatrice_mirror_notes_read', 'saga_05_mirror_shield_forged'],
            factionDeltas: { wayfarer_guild: 12, emerald_circle_druids: 12 },
            xpReward: 180,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: 'clue_tobias_polarized_concave_mirror',
            spawnCombatArchetypes: [],
            outcomeText: '右旋光斑扫过涂了白醋草药膏的石袖残片，灰白石壳咔嚓碎裂露出完好布纹！托比亚斯激动地将主镜盾双手托付于你：“快去西谷，别让老朽亡妻的遗憾落在十二个年轻孩子身上！”',
            failOutcomeText: '托比亚斯亲手替你补磨边缘弧度，镜盾寒光如秋水般澄澈就绪！'
          },
          {
            id: 'v18_q08_s3_c2_persuade_invite_blind_master_to_surface_valley',
            label: '恳请托比亚斯携全套退火软化膏亲赴地表西谷主持破石焦点校准，承诺全程护其周全。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q08_s4_blind_focus_cockatrice_matriarch_duel',
            setWorldFlags: ['lore_saga05_cockatrice_mirror_notes_read', 'saga_05_mirror_shield_forged', 'v18_q08_tobias_accompanies'],
            factionDeltas: { emerald_circle_druids: 14, sunken_bell_abbey: 10 },
            xpReward: 175,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'clue_tobias_polarized_concave_mirror',
            spawnCombatArchetypes: [],
            outcomeText: '蛰居地底四十年的盲眼老匠人重披斗篷：“老朽虽看不见太阳，能听见十二个小伙子重新呼吸的声音便值了！”',
            failOutcomeText: '老匠人欣然应允在谷口候命，先把主镜盾交你前去降伏鸡蛇兽母体。'
          },
          {
            id: 'v18_q08_s3_c3_medicine_compound_warm_vinegar_herbal_paste',
            label: '按工坊丹炉配比熬制十二人份的温热白醋酸浆草软化膏，确保光束逆转时表皮零灼伤。',
            skill: '医术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q08_s4_blind_focus_cockatrice_matriarch_duel',
            setWorldFlags: ['lore_saga05_cockatrice_mirror_notes_read', 'saga_05_mirror_shield_forged'],
            factionDeltas: { emerald_circle_druids: 14, sunken_bell_abbey: 8 },
            xpReward: 175,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'clue_tobias_polarized_concave_mirror',
            spawnCombatArchetypes: [],
            outcomeText: '十二罐温润酸草软膏封入保温木桶，破石复苏万事俱备，只欠灰冠鸡蛇兽母体头顶那根紫晶冠羽！',
            failOutcomeText: '托比亚斯指点你添入两勺甘油防裂，十二份药膏稳妥装车。'
          }
        ]
      },
      {
        id: 'v18_q08_s4_blind_focus_cockatrice_matriarch_duel',
        title: '西谷乱石滩的闭目听风镜盾反折战',
        settlementId: 'emerald_druid_grove',
        worldPos: { x: -78.0, z: 172.0 },
        npcSpeaker: '翠环游侠队长莉蒂亚',
        propKind: 'monolith',
        sceneText: '重返西谷外滩，翼展丈余的灰冠鸡蛇兽母体正立于巨岩之上鼓起胸囊，刺目左旋紫芒混着硅雾如暴雨倾泻！一旦抬头直视便会重蹈覆辙，唯有凭风声与镜框刻度盲调三寸凹面水银镜倾角反折其光！',
        choices: [
          {
            id: 'v18_q08_s4_c1_perception_blind_ear_reflect_polarized_beam',
            label: '微闭双目全凭听风辨位架稳水银凹面镜盾，将石化紫芒聚成右旋焦点精准反折回母体双翼！',
            skill: '察觉',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q08_s5_twelve_oakshield_knights_awakening',
            setWorldFlags: [
              'bounty_bounty_35_petrified_gorge_cockatrice_matriarch_completed',
              'bounty_bounty_47_emerald_briar_corrupted_chimera_completed',
              'saga_05_crest_plume_secured'
            ],
            factionDeltas: { emerald_circle_druids: 18, border_wardens: 14 },
            xpReward: 215,
            goldReward: 110,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '澄澈镜面折出璀璨右旋紫束正中母体双翼，凶兽自食其果僵直坠岩！你完好采下核心偏振紫晶冠羽与逆转唾腺，十二尊骑士石像毫发无伤！',
            failOutcomeText: '首道反折光掠过母体左爪令其失衡，全队趁机合围将其制服夺得紫晶冠羽！'
          },
          {
            id: 'v18_q08_s4_c2_athletics_shield_charge_lure_away_from_statues',
            label: '高举镜盾顶风突进三十步，硬生生将鸡蛇兽母体引离骑士石像圈后再行反制擒拿！',
            skill: '运动',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q08_s5_twelve_oakshield_knights_awakening',
            setWorldFlags: [
              'bounty_bounty_35_petrified_gorge_cockatrice_matriarch_completed',
              'saga_05_crest_plume_secured'
            ],
            factionDeltas: { border_wardens: 18, emerald_circle_druids: 12 },
            xpReward: 210,
            goldReward: 105,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '铁靴犁地寸步不退，反折镜光零距离照射令母体当场麻痹瘫软，石像群连半片衣角都未擦伤！',
            failOutcomeText: '盾缘结出一层薄石霜被你震碎，成功在安全滩涂降伏母体取下紫晶羽。'
          },
          {
            id: 'v18_q08_s4_c3_combat_hunt_cockatrice_and_briar_pack',
            label: '结盲视背靠背圆阵迎击灰冠鸡蛇兽母体及其伴生荆棘魔兽群，彻底肃清西谷毒雾源！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v18_q08_s5_twelve_oakshield_knights_awakening',
            setWorldFlags: [
              'bounty_bounty_35_petrified_gorge_cockatrice_matriarch_completed',
              'bounty_bounty_47_emerald_briar_corrupted_chimera_completed',
              'saga_05_crest_plume_secured'
            ],
            factionDeltas: { border_wardens: 16, emerald_circle_druids: 16 },
            xpReward: 225,
            goldReward: 125,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'frostbone_wendigo_prowler',
              'redfang_warg_outrider'
            ],
            outcomeText: '镜盾反光破去石化紫雾，群魔尽伏，璀璨紫晶冠羽稳稳嵌上托比亚斯的水银主镜框！'
          }
        ]
      },
      {
        id: 'v18_q08_s5_twelve_oakshield_knights_awakening',
        title: '春冰寸裂：十二橡盾骑士的第一口清风与盲匠奉养礼',
        settlementId: 'emerald_druid_grove',
        worldPos: { x: -74.0, z: 168.0 },
        npcSpeaker: '橡盾骑士队长高文爵士与盲匠托比亚斯',
        propKind: 'altar',
        sceneText: '正午金阳穿过古橡林冠，盲眼老匠人托比亚斯站在阵心稳稳转动镶嵌紫晶冠羽的水银凹面镜。柔和右旋光斑依次拂过敷满温热酸草膏的十二尊石像——清脆如春冰融裂的咔啦声连成一片，灰白硅壳片片剥落，高文队长猛地吸进第一口林间鲜风，横盾寻找少年朱利安的身影！',
        choices: [
          {
            id: 'v18_q08_s5_c1_persuade_knights_adopt_tobias_surface_atelier',
            label: '促成复苏的橡盾骑士团迎请托比亚斯迁居翡翠林环阳光镜坊终身奉养，并为全军列装防石化偏振镜盾！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_08_completed',
              'saga_05_petrified_gorge_cockatrice_mirror_completed',
              'world_emerald_knights_restored'
            ],
            factionDeltas: { emerald_circle_druids: 24, border_wardens: 20, wayfarer_guild: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_druidic_grove_circle: 22,
                kingdom_greyharbor_south: 16
              },
              prosperityDeltas: { neutral_druidic_grove_circle: 12 }
            },
            xpReward: 305,
            goldReward: 180,
            itemRewardId: 'relic_tobias_polarized_quicksilver_aegis',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '十二名骑士齐齐单膝跪向盲眼老镜匠行最高剑礼，托比亚斯听着十二颗年轻有力的心跳含泪仰天告慰亡妻，并将主盾《托比亚斯偏振水银破石镜盾》赠予你！',
            failOutcomeText: '高文队长亲自搀扶托比亚斯入驻林环上宾舍，十二骑士与你的队伍结为生死兄弟！'
          },
          {
            id: 'v18_q08_s5_c2_knight_julian_promotion_ceremony',
            label: '见证高文队长当场为机智求援的少年见习朱利安行授剑礼，提振全境边防巡林士气！',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_08_completed',
              'saga_05_petrified_gorge_cockatrice_mirror_completed',
              'julian_knighted_in_grove'
            ],
            factionDeltas: { border_wardens: 24, emerald_circle_druids: 18 },
            companionMilestone: {
              companionId: 'kallen_oathbreaker',
              status: 'active',
              approvalDelta: 12
            },
            xpReward: 295,
            goldReward: 170,
            itemRewardId: 'relic_tobias_polarized_quicksilver_aegis',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '师徒相拥泣不成声，被护在阵心的两只小鹿亦欢快跃入林间，翡翠西谷重焕盎然生机！',
            failOutcomeText: '授剑礼庄严圆满，橡盾骑士团定期巡护翠环至碎石驿全线商道。'
          },
          {
            id: 'v18_q08_s5_c3_arcana_codify_optical_monster_countermeasures',
            label: '将托比亚斯的偏振旋光破石理论整理成卷寄往星盘学院与公会总会，泽被后世讨伐队。',
            skill: '奥术',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_08_completed',
              'saga_05_petrified_gorge_cockatrice_mirror_completed',
              'optical_depetrification_codified'
            ],
            factionDeltas: { starfall_arcanists: 22, emerald_circle_druids: 18, wayfarer_guild: 16 },
            xpReward: 300,
            goldReward: 175,
            itemRewardId: 'relic_tobias_polarized_quicksilver_aegis',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '光学驱魔学派正式确立，托比亚斯大师获授星盘学院荣誉席位，水银镜盾永载传奇！',
            failOutcomeText: '图谱广为刊印，剑湾冒险者面对凝视系魔物再不束手无策。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_09_almiraj_blizzard_and_camel_bell',
    name: '《金角雪兔与八斤母铜铃：霜脊雪崩大营救》',
    nameEn: 'Golden-Horn Almiraj & Eight-Jin Mother Bronze Bell: Frostridge Avalanche Rescue',
    icon: 'icon_boot',
    regionId: 'frostridge_ice_troll_crag',
    factionId: 'wayfarer_guild',
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    recommendedLevel: 4,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_steppe_camel_golden_bridle_pact',
      'chain_missing_caravan_guards',
      'quest_v18_01_sunken_golden_country_feast'
    ],
    yieldsExhibitIds: ['clue_snowball_dented_message_tube'],
    crossQuestHooks: [
      {
        requiredFlag: 'lore_saga08_camel_snowstorm_code_read',
        targetStageId: 'v18_q09_s2_ironthorn_eight_jin_bronze_bell',
        dcDelta: -2,
        grantsAdvantage: true,
        note: '你熟悉《双峰驼帮风雪行车律》，掌握三短一长低频母铃共振传讯拍。'
      }
    ],
    crossQuestEchoes: [],
    tags: ['almiraj_courier', 'bactrian_camel_caravan', 'blizzard_rescue', 'heartwarming_ecology'],
    lore: '额生螺旋金角的雪白一角兔“雪团”顶着十级白毛风硬跑四十里山路冲进商盟毡帐，耳后划破的铜管带来六名测绘队员被雪崩封死在迷宫三层竖井的十万火急求救信！携手敕勒驼帮向导图雅、五峰荒原双峰重驼与穿透三十丈积雪的八斤低音青铜大母铃，展开一场跨越地表暴雪与地下冰屋的生命奇迹大营救！',
    startStageId: 'v18_q09_s1_frostbitten_almiraj_courier_snowball',
    stages: [
      {
        id: 'v18_q09_s1_frostbitten_almiraj_courier_snowball',
        title: '毡帐风雪夜：满身冰碴的一角兔“雪团”',
        settlementId: 'anchor_high_town',
        worldPos: { x: 156.0, z: -102.0 },
        npcSpeaker: '敕勒老驼头巴图·金铃',
        propKind: 'campfire',
        sceneText: '北境狂风暴雪拍打着商盟毡帐，一只绒毛结满冰凌、额生精致螺旋金角的雪白一角兔撞开帐帘力竭跌倒在火盆边。老驼头巴图心疼地解下它左耳被冰刃划裂的传信铝管，浸湿炭笔纸上仅辨出“三层冰井封顶、炭尽、霜猿堵门”十一字！',
        choices: [
          {
            id: 'v18_q09_s1_c1_medicine_warm_snowball_paws_read_horn_compass',
            label: '用温热羊奶与干羊毛巾救治冻僵的一角兔“雪团”，观察其螺旋金角感应地磁指向的求救方位。',
            skill: '医术',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q09_s2_ironthorn_eight_jin_bronze_bell',
            setWorldFlags: ['v18_q09_started', 'saga_08_snowball_message_received'],
            factionDeltas: { wayfarer_guild: 10, emerald_circle_druids: 8 },
            xpReward: 120,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_snowball_dented_message_tube',
            spawnCombatArchetypes: [],
            outcomeText: '喝饱暖羊奶的雪团精神一振跃上你肩头，额前螺旋金角泛起柔和微光，毫厘不差指向霜脊南侧铁荆山口第三冰缝！',
            failOutcomeText: '巴图替雪团裹上小毡背心，立即调拨五峰最强壮的荒原双峰重驼在铁荆山口集结！'
          },
          {
            id: 'v18_q09_s1_c2_investigation_reconstruct_wet_charcoal_slip',
            label: '以热灰烘显求救纸条模糊后半截，确认受困人数为六人且藏身于三层半沉冰封猎人木屋。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q09_s2_ironthorn_eight_jin_bronze_bell',
            setWorldFlags: ['v18_q09_started', 'v18_q09_six_survivors_confirmed'],
            factionDeltas: { wayfarer_guild: 10, border_wardens: 8 },
            xpReward: 125,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_snowball_dented_message_tube',
            spawnCombatArchetypes: [],
            outcomeText: '准确人数与木屋坐标大白，你们按六人份备足高热酥油、炭砖与防冻伤药膏火速出发！',
            failOutcomeText: '巴图按最高规格装满双峰驼双侧驮囊（每驼 +105kg 极寒救援物资），顶风驰赴山口。'
          },
          {
            id: 'v18_q09_s1_c3_persuade_mobilize_bactrian_heavy_camel_train',
            label: '说服驿站放弃无法抗十级白毛风的轻马，全员改乘低重心、宽肉垫的荒原双峰重驼联队进山！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q09_s2_ironthorn_eight_jin_bronze_bell',
            setWorldFlags: ['v18_q09_started', 'v18_q09_camel_rescue_column_formed'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 120,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'clue_snowball_dented_message_tube',
            spawnCombatArchetypes: [],
            outcomeText: '事实证明双峰重驼在齐膝深雪中稳若移动堡垒，一角兔雪团稳蹲头驼双峰之间领航破雪！',
            failOutcomeText: '老驼头巴图一声哨响，向导图雅已牵五峰披毡重驼在山口迎候。'
          }
        ]
      },
      {
        id: 'v18_q09_s2_ironthorn_eight_jin_bronze_bell',
        title: '风雪山口穿透三十丈积雪的八斤青铜大母铃',
        settlementId: 'frostridge_ice_troll_crag',
        worldPos: { x: -142.0, z: -150.0 },
        npcSpeaker: '双峰驼女向导图雅',
        propKind: 'bell',
        sceneText: '霜脊风雪口能见度不足五步，尖利风啸将人喊马嘶撕得粉碎。女向导图雅将一口重达八斤的扁腹青铜大母铃挂上头驼胸前：高频哨音穿不透雪盖，唯有这口祖传低频母铃敲出的浑厚长音能穿透三十丈冻土岩层，让困在绝境中的人听见活下去的希望！',
        choices: [
          {
            id: 'v18_q09_s2_c1_athletics_strike_three_short_one_long_rescue_bell',
            label: '迎着暴雪按《风雪行车律》“三短一长”节拍全力撞响八斤青铜母铃，与雪团金角微光同步破雾！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q09_s3_third_floor_icebound_cabin_hole',
            setWorldFlags: ['lore_saga08_camel_snowstorm_code_read', 'saga_08_mother_bell_rung'],
            factionDeltas: { wayfarer_guild: 12, border_wardens: 10 },
            xpReward: 155,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '咚——咚——浑厚铜音沉入雪渊，片刻后脚下岩层竟真传回微弱而坚定的铁镐三敲回应声——下面的人还活着！',
            failOutcomeText: '冻手麻木仍坚持撞响母铃，雪团竖耳捕捉到地底回音引队找到了迷宫三层侧翼裂口！'
          },
          {
            id: 'v18_q09_s2_c2_perception_follow_almiraj_burrow_air_vents',
            label: '细察雪坡背风处碗口大的螺旋刨冰透气孔，顺一角兔此前送粮留下的秘密雪道切入三层侧廊！',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q09_s3_third_floor_icebound_cabin_hole',
            setWorldFlags: ['lore_saga08_camel_snowstorm_code_read', 'v18_q09_rabbit_tunnel_traced'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 10 },
            xpReward: 155,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你惊叹发现雪团在下山搬救兵前，竟用螺旋金角钻透两丈冻土替木屋打通了一条救命换气孔！',
            failOutcomeText: '顺着母铃回响与兔子爪印，你们安全避开流雪带摸进三层冰封回廊。'
          },
          {
            id: 'v18_q09_s2_c3_insight_form_camel_windbreak_crescent',
            label: '指挥五峰双峰重驼在裂隙口卧雪排成半月挡风墙，建立永不熄火的前沿热汤接应站。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q09_s3_third_floor_icebound_cabin_hole',
            setWorldFlags: ['lore_saga08_camel_snowstorm_code_read', 'v18_q09_camel_shelter_ready'],
            factionDeltas: { wayfarer_guild: 14 },
            xpReward: 150,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '五峰巨驼以厚实驼绒筑起温暖避风港，铜锅酥油茶咕嘟沸腾，只待救出伤员便可第一时间复温！',
            failOutcomeText: '图雅稳稳扎牢驼阵绞盘桩，护送你与雪团潜入三层冰封木屋。'
          }
        ]
      },
      {
        id: 'v18_q09_s3_third_floor_icebound_cabin_hole',
        title: '迷宫三层冰封木屋：第七日炭笔遗书与兔子送来的奶酪',
        settlementId: 'frostridge_ice_troll_crag',
        worldPos: { x: -148.0, z: -156.0 },
        npcSpeaker: '老猎人卢卡斯与测绘队长尼尔斯',
        propKind: 'desk',
        sceneText: '从迷宫三层内侧岩缝挤入半埋冰层的猎人木屋，壁炉仅余暗红炭星，六名相互依偎取暖的受困者嘴唇发紫却目光炯炯。圆桌上摊着写到一半被划掉的《雪崩被困第七日炭笔遗书》，旁边放着三块留有兔子门牙印的干奶酪皮！',
        choices: [
          {
            id: 'v18_q09_s3_c1_medicine_gradual_rewarming_butter_tea',
            label: '按极寒急救规程严禁直接猛烤冻肢，以温热咸酥油茶与双峰驼绒毯替六名队员循序复温！',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q09_s4_avalanche_shaft_yeti_silent_hoist',
            setWorldFlags: ['lore_saga08_almiraj_cabin_diary_read', 'saga_08_survivors_stabilized'],
            factionDeltas: { sunken_bell_abbey: 12, border_wardens: 12 },
            xpReward: 175,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '卢卡斯抱着跳上桌的雪团老泪纵横：“第六天绝粮时是这小祖宗钻冰洞推进三块干奶酪救命，半时辰前听见头顶八斤大母铃响，大伙儿把遗书全划掉等着喝你们的热茶啦！”全员零截肢冻伤！',
            failOutcomeText: '热茶下肚六人血色尽复，尼尔斯队长向你详述上方竖井出口堵门霜铠巨猿的习性。'
          },
          {
            id: 'v18_q09_s3_c2_investigation_secure_northern_shaft_survey_maps',
            label: '收妥测绘队拼死护在怀里的《北坡迷宫三层连通竖井详图》与《被困第七日日记》。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q09_s4_avalanche_shaft_yeti_silent_hoist',
            setWorldFlags: ['lore_saga08_almiraj_cabin_diary_read', 'v18_q09_survey_charts_saved'],
            factionDeltas: { wayfarer_guild: 14, starfall_arcanists: 8 },
            xpReward: 175,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '这份用命换来的竖井测绘图一旦交付商盟，南北冬季驼道可避开九成雪崩高危坡！',
            failOutcomeText: '油布包裹的测绘底图完好无损，众人整装准备由竖井吊升突围。'
          },
          {
            id: 'v18_q09_s3_c3_sleight_leave_smoked_cheese_in_almiraj_burrow',
            label: '往墙角兔子刨开的通风雪洞旁放满三整块上等烟熏甜奶酪与干苜蓿，犒劳山间一角兔义族。',
            skill: '巧手',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q09_s4_avalanche_shaft_yeti_silent_hoist',
            setWorldFlags: ['lore_saga08_almiraj_cabin_diary_read', 'v18_q09_almiraj_clan_thanked'],
            factionDeltas: { emerald_circle_druids: 14, wayfarer_guild: 10 },
            xpReward: 170,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '雪洞外很快探出三四只小一角兔欢快嗅闻奶酪，雪团得意地竖起螺旋金角为你引路攻向井口！',
            failOutcomeText: '留足谢礼并加固木屋壁炉为常设避难所后，全队向竖井上方推进。'
          }
        ]
      },
      {
        id: 'v18_q09_s4_avalanche_shaft_yeti_silent_hoist',
        title: '漏斗雪崩竖井：禁声突袭霜铠巨猿与双峰驼绞盘升井',
        settlementId: 'frostridge_ice_troll_crag',
        worldPos: { x: -145.0, z: -153.0 },
        npcSpeaker: '测绘队长尼尔斯与井口图雅',
        propKind: 'winch',
        sceneText: '连接三层与山脊出口的漏斗竖井上方悬着摇摇欲坠的万吨积雪檐，披覆厚冰甲的霜铠巨猿正堵在井口咆哮捶胸！一旦在井底高声呐喊或施放震荡轰鸣法术必引发二次大雪崩，唯有屏息配合雪团与上方双峰驼绞盘速战速决！',
        choices: [
          {
            id: 'v18_q09_s4_c1_stealth_snowball_glare_silent_vitals_strike',
            label: '屏息潜行，由一角兔“雪团”跃上冰棱折射金角强光晃花巨猿双眼，你无声突刺其胸口旧伤黑毛！',
            skill: '隐匿',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q09_s5_honorary_courier_golden_carrot_medal',
            setWorldFlags: [
              'bounty_bounty_38_blizzard_shaft_yeti_and_surveyor_rescue_completed',
              'bounty_bounty_50_blackwake_abyssal_kraken_spawn_completed',
              'saga_08_all_surveyors_rescued'
            ],
            factionDeltas: { border_wardens: 16, wayfarer_guild: 16 },
            xpReward: 215,
            goldReward: 110,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '金芒闪处剑锋无声没柄，霜铠巨猿闷哼软倒未震落半片悬雪！图雅指挥五峰双峰重驼稳拉滑轮麻绳，六名受困队员依次平安升出冰渊重见天日！',
            failOutcomeText: '巨猿吃痛拍落少许碎冰，你迅速锁喉令其窒息昏厥，全员赶在流雪前安全吊升出井！'
          },
          {
            id: 'v18_q09_s4_c2_athletics_anchor_rope_cradle_hoist_six_men',
            label: '以身体充当岩壁缓冲滑轮桩稳住摇晃吊篮，配合上方五峰重驼巨力一口气拉出全体伤员！',
            skill: '运动',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q09_s5_honorary_courier_golden_carrot_medal',
            setWorldFlags: [
              'bounty_bounty_38_blizzard_shaft_yeti_and_surveyor_rescue_completed',
              'saga_08_all_surveyors_rescued'
            ],
            factionDeltas: { border_wardens: 18, copperanvil_dwarves: 12 },
            xpReward: 210,
            goldReward: 105,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '双肩扛住千钧绳索纹丝不动，六名队员与老猎人卢卡斯全须全尾踏上地面驼毡，帐外欢声震天（远离雪檐安全区后）！',
            failOutcomeText: '掌心磨出血痕仍死死扣住主缆，无一人滑坠，全员获救！'
          },
          {
            id: 'v18_q09_s4_c3_combat_lure_yeti_into_inner_tunnel_slay',
            label: '先将霜铠巨猿诱入坚固的迷宫三层花岗岩内廊关门痛击，绝不波及外口悬雪！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v18_q09_s5_honorary_courier_golden_carrot_medal',
            setWorldFlags: [
              'bounty_bounty_38_blizzard_shaft_yeti_and_surveyor_rescue_completed',
              'saga_08_all_surveyors_rescued'
            ],
            factionDeltas: { border_wardens: 16, wayfarer_guild: 14 },
            xpReward: 220,
            goldReward: 120,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'frostbone_glacial_troll_crusher',
              'frostbone_wendigo_prowler'
            ],
            outcomeText: '花岗岩内廊稳受重击分毫不塌，霜铠巨兽伏诛，井口滑轮顺畅将全员接回温暖驼营！'
          }
        ]
      },
      {
        id: 'v18_q09_s5_honorary_courier_golden_carrot_medal',
        title: '纯金胡萝卜授勋礼与“金角驼铃雪线急递”',
        settlementId: 'anchor_high_town',
        worldPos: { x: 160.0, z: -94.0 },
        npcSpeaker: '敕勒老驼头巴图、测绘队长尼尔斯与一角兔雪团',
        propKind: 'podium',
        sceneText: '商盟大广场篝火如昼，六名平安归来的测绘队员与十邦商贾围成里三层外三层。巴图老驼头捧出一枚铜砧名匠特制的微缩纯金胡萝卜绶带挂在一角兔“雪团”颈间，小家伙神气地挺起雪白胸脯嚼着鲜嫩甜苜蓿，身旁五峰荒原双峰重驼低鸣唱和。',
        choices: [
          {
            id: 'v18_q09_s5_c1_inaugurate_transcontinental_snowball_camel_post',
            label: '剪彩开通“金角驼铃雪线急递与迷宫三层常备避难驿网”，贯通北境、中立六盟与五层黄金乡粮道！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_09_completed',
              'saga_08_almiraj_courier_camel_blizzard_rescue_completed',
              'world_snowball_camel_post_active'
            ],
            factionDeltas: { wayfarer_guild: 24, border_wardens: 18, emerald_circle_druids: 14 },
            diplomaticEffects: {
              macroFactionDeltas: {
                neutral_steppe_nomad_khanate: 24,
                kingdom_frostspine_north: 20,
                neutral_free_caravan_harbor_league: 18
              },
              prosperityDeltas: {
                neutral_steppe_nomad_khanate: 14,
                kingdom_frostspine_north: 12
              }
            },
            xpReward: 295,
            goldReward: 185,
            itemRewardId: 'relic_snowball_golden_carrot_mother_bell',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '八斤青铜母铃声传十里，全大陆冬季商旅遇险率骤降九成！雪团蹭着你的靴尖献上自然褪换的金角尖，与巴图所赠青铜副铃合编为《一角兔雪团金角与八斤青铜母铃》！',
            failOutcomeText: '六盟商贾踊跃认捐雪线避难木屋炭粮，金角驼铃急递盛大启航！'
          },
          {
            id: 'v18_q09_s5_c2_publish_seventh_day_charcoal_diary_handbook',
            label: '将卢卡斯与尼尔斯的《雪崩被困第七日：金角雪兔的敲门声》印入四国驿站冬季行旅必读手册。',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_09_completed',
              'saga_08_almiraj_courier_camel_blizzard_rescue_completed',
              'almiraj_protection_law_enacted'
            ],
            factionDeltas: { emerald_circle_druids: 20, wayfarer_guild: 20, sunken_bell_abbey: 12 },
            xpReward: 285,
            goldReward: 170,
            itemRewardId: 'relic_snowball_golden_carrot_mother_bell',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '四国严令禁猎雪原一角兔并设甜草喂食桩，凡暴雪迷途行旅皆能获金角小向导引路脱险！',
            failOutcomeText: '感人肺腑的救援实录传遍酒馆，一角兔成为北境最受爱戴的瑞兽。'
          },
          {
            id: 'v18_q09_s5_c3_grant_permanent_bactrian_camel_escort_privilege',
            label: '与敕勒驼帮结为生死兄弟盟，为小队永久解锁特级荒原双峰重驼（+105kg 负重）免押金随行特权！',
            skill: '察觉',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_09_completed',
              'saga_08_almiraj_courier_camel_blizzard_rescue_completed',
              'elite_bactrian_camel_privilege_unlocked'
            ],
            factionDeltas: { wayfarer_guild: 22, border_wardens: 16 },
            xpReward: 290,
            goldReward: 195,
            itemRewardId: 'relic_snowball_golden_carrot_mother_bell',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '图雅亲手为你牵来最神骏的双峰头驼披挂金铃鞍具，万里商途再无负重与风雪之忧！',
            failOutcomeText: '巴图拍胸脯签下永久免租金牌，双峰驼帮随时听候你的调遣。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v18_10_sky_island_dragon_roast_and_old_griffon',
    name: '《云端坠落的龙语菜谱与老狮鹫白雪的最后翱翔》',
    nameEn: 'Fallen Draconic Recipe from Sky-Isle & Old Griffon Snowwhite Last Soar',
    icon: 'icon_fireball',
    regionId: 'starfall_observatory',
    factionId: 'starfall_arcanists',
    sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    recommendedLevel: 5,
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_frostridge_wyrm_egg',
      'chain_druidic_floating_skyroot_sanctum',
      'quest_v18_01_sunken_golden_country_feast'
    ],
    yieldsExhibitIds: ['clue_draconic_clay_roast_tablet'],
    crossQuestHooks: [
      {
        requiredFlag: 'lore_saga11_draconic_recipe_tablet_read',
        targetStageId: 'v18_q10_s4_floating_temple_kiln_wyvern_clear',
        dcDelta: -3,
        grantsAdvantage: true,
        note: '你熟记星象膳房译出的古银龙高空低气压湿陶泥加压焖烤火候诀。'
      }
    ],
    crossQuestEchoes: [],
    tags: ['sky_island', 'draconic_recipe_comedy', 'elder_griffon_bond', 'high_altitude_physics'],
    lore: '一块自云端浮空岛坠落砸穿王畿酒馆屋顶的焦黑龙语石板被神官当成“末日天火预言”引得人心惶惶，却馋得后院看门狗舔了一宿烤肉焦蜜香！与此同时，皇家马厩四十岁高龄的功勋老狮鹫“白雪”拒食日渐消瘦，唯独仰望浮空岛发出幼雏讨食般的轻鸣。下三层星象膳房破译古银龙高空低沸点封泥蜜炙菜谱，陪老骑士与老狮鹫重返万尺云海圆梦翱翔！',
    startStageId: 'v18_q10_s1_tavern_roof_roast_scented_meteor',
    stages: [
      {
        id: 'v18_q10_s1_tavern_roof_roast_scented_meteor',
        title: '砸穿酒馆屋顶、馋哭看门狗的“末日龙语碑”',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 151.0, z: 143.0 },
        npcSpeaker: '金麦穗酒馆老板娘玛塔与苦修神官',
        propKind: 'stele',
        sceneText: '王畿金麦穗酒馆屋顶破开天窗，大堂正中躺着半块刻满古龙语楔形字的焦黑玄武岩石板。三名苦修神官正敲钟警告“天火焚城三刻之末日预言”，老板娘玛塔却叉腰直指围着石板边沿摇尾巴流口水的大黑狗：哪家末日灾厄闻起来像刷了野蜂蜜的顶级松针熏烤肥肋排？！',
        choices: [
          {
            id: 'v18_q10_s1_c1_investigation_scrape_lightning_pine_honey_glaze',
            label: '刮取石板凹字里凝结的琥珀色焦糖脆壳化验，检出万尺高空独有的雷击松针脂与云崖野蜂岩蜜！',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q10_s2_royal_stable_forty_year_griffon',
            setWorldFlags: ['v18_q10_started', 'saga_11_fallen_tablet_inspected'],
            factionDeltas: { wayfarer_guild: 10, starfall_arcanists: 8 },
            xpReward: 125,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_draconic_clay_roast_tablet',
            spawnCombatArchetypes: [],
            outcomeText: '你一句话把神官噎得面红耳赤：这哪是什么硫磺天火，分明是从某座云端厨房烤炉边崩落的一块沾蜜灶台砖！听说皇家马厩有位飞上过浮空岛的老翼骑兵认得此味。',
            failOutcomeText: '诱人蜜烤肉香毋庸置疑，玛塔老板娘托你拓下龙语铭文去皇家马厩与观星台问个究竟。'
          },
          {
            id: 'v18_q10_s1_c2_arcana_recognize_silver_dragon_culinary_dialect',
            label: '辨认楔形字尾缀并非毁灭龙威咒，而是上古银龙一族记录器物与日常起居的生活俚语体。',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q10_s2_royal_stable_forty_year_griffon',
            setWorldFlags: ['v18_q10_started', 'v18_q10_culinary_dialect_spotted'],
            factionDeltas: { starfall_arcanists: 12, wayfarer_guild: 8 },
            xpReward: 130,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'clue_draconic_clay_roast_tablet',
            spawnCombatArchetypes: [],
            outcomeText: '受惊酒客顿时哄堂大笑重新入座点酒，玛塔免去你全队食宿并指引你探访皇家马厩老骑士科林！',
            failOutcomeText: '你拓妥全幅楔形文字连同一小包松针焦蜜碎屑赶往皇家马厩。'
          },
          {
            id: 'v18_q10_s1_c3_deception_humor_priests_take_rubbing',
            label: '假称代表星盘学院接管“天外圣碑”压惊辟邪，顺理成章取走拓片与焦蜜样本化解街头恐慌。',
            skill: '欺瞒',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q10_s2_royal_stable_forty_year_griffon',
            setWorldFlags: ['v18_q10_started', 'saga_11_fallen_tablet_inspected'],
            factionDeltas: { wayfarer_guild: 12, sunken_bell_abbey: 6 },
            xpReward: 125,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'clue_draconic_clay_roast_tablet',
            spawnCombatArchetypes: [],
            outcomeText: '神官如释重负散去，酒馆恢复热闹喧嚣，你揣着喷香焦蜜碎屑直奔皇家马厩。',
            failOutcomeText: '玛塔老板娘塞给神官两壶麦酒打发走人，请你速查石板真正译文。'
          }
        ]
      },
      {
        id: 'v18_q10_s2_royal_stable_forty_year_griffon',
        title: '皇家马厩：拒食望云的四十岁功勋老狮鹫“白雪”',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 154.0, z: 140.0 },
        npcSpeaker: '退役天空翼骑兵科林与老狮鹫“白雪”',
        propKind: 'banner',
        sceneText: '皇家马厩向阳草坡上，满头银发的退役翼骑兵科林正红着眼眶哄劝老搭档“白雪”进食——这头左翼曾替主人挡下霜龙冰锥、相当于人类八旬高龄的功勋老狮鹫对鲜肉糜不闻不问，只昂首望着天际飘移的浮空神庙岛发出幼雏般的委屈咕噜声。',
        choices: [
          {
            id: 'v18_q10_s2_c1_insight_offer_pine_honey_crumb_awaken_memory',
            label: '取出酒馆石板上刮下的那一小撮雷击松针焦蜜递到白雪喙前，印证一人一骑四十年前的迫降记忆！',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q10_s3_third_floor_astrologer_pantry_cipher',
            setWorldFlags: ['lore_saga11_griffon_stable_journal_read', 'saga_11_snowwhite_befriended'],
            factionDeltas: { border_wardens: 14, emerald_circle_druids: 8 },
            xpReward: 155,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '原本恹恹欲睡的老狮鹫金瞳骤亮，欢快抖翼舔净你掌心焦蜜！科林激动落泪：“就是四十年前我俩避暴风迫降浮空岛古龙石灶时尝过的余香！听说迷宫三层沉没的星象膳房藏有古银龙食谱对译母本！”',
            failOutcomeText: '白雪嗅到松针蜜香终于肯喝下半盆温肉汤，科林恳求你去迷宫三层星象膳房破译完整古龙烤方。'
          },
          {
            id: 'v18_q10_s2_c2_medicine_diagnose_aged_griffon_dental_chill',
            label: '检查白雪磨损臼齿与左翼旧寒伤，指出老狮鹫并非厌食，而是咬不动生冷血肉、渴求酥烂温补熟食。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q10_s3_third_floor_astrologer_pantry_cipher',
            setWorldFlags: ['lore_saga11_griffon_stable_journal_read', 'v18_q10_griffon_diet_diagnosed'],
            factionDeltas: { border_wardens: 12, sunken_bell_abbey: 8 },
            xpReward: 155,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '年轻兽医茅塞顿开羞愧致谢，科林立即指向迷宫三层初代星象官与古银龙论菜的半沉膳房！',
            failOutcomeText: '你替白雪热敷左翼旧伤深得其信赖，启程下迷宫三层查译龙语石板。'
          },
          {
            id: 'v18_q10_s2_c3_persuade_pledge_one_last_cloud_flight',
            label: '轻抚白雪银白颈羽许诺：不仅要破译古龙菜谱，还要护送它与科林乘上升暖流再飞最后一次万尺云端！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q10_s3_third_floor_astrologer_pantry_cipher',
            setWorldFlags: ['lore_saga11_griffon_stable_journal_read', 'saga_11_snowwhite_befriended'],
            factionDeltas: { border_wardens: 15 },
            xpReward: 150,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '四十岁老战骑将硕大脑袋温柔靠在你肩头发出清越低鸣，斗志重燃！',
            failOutcomeText: '科林开始检修珍藏四十年的轻量化防寒飞行鞍，静候你自三层带回佳音。'
          }
        ]
      },
      {
        id: 'v18_q10_s3_third_floor_astrologer_pantry_cipher',
        title: '迷宫三层星象膳房：万尺高空低沸点湿泥封炉真义',
        settlementId: 'starfall_observatory',
        worldPos: { x: 242.0, z: -228.0 },
        npcSpeaker: '首席司辰官奥萝拉与初代星象膳房手稿',
        propKind: 'bookcase',
        sceneText: '迷宫第三层半沉入岩层的初代星象官膳房内，古龙语膳食对译母本《风化龙语石板考》揭晓了令人捧腹又拍案叫绝的真相：神官口中的“天火焚城三刻、黄泉泥封万灵”，逐字直译竟是“万尺浮空岛气压稀薄水未滚而先沸，肉筋难烂；须裹湿陶泥入炉加压中火慢焖三刻，敲泥刷雷击松针岩蜜两遍，出锅撒海盐，入口即化最宜老龙老狮鹫进补”！',
        choices: [
          {
            id: 'v18_q10_s3_c1_arcana_master_high_altitude_pressure_roasting',
            label: '彻悟古银龙运用高空低气压沸点物理学的“湿陶泥微压锅焖烤原理”，完整拼合酒馆陨石残句！',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v18_q10_s4_floating_temple_kiln_wyvern_clear',
            setWorldFlags: ['lore_saga11_draconic_recipe_tablet_read', 'saga_11_recipe_translated'],
            factionDeltas: { starfall_arcanists: 16, wayfarer_guild: 10 },
            xpReward: 180,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '同行瑟琳娜看得忍俊不禁又叹服不已：“用陶泥密封蒸汽提升沸点焖烂肉筋，古银龙巴哈姆真是位严谨的物理美食家！”',
            failOutcomeText: '你完整抄下封泥配比与开炉火序，准备借星陨台热气流登临浮空古岛！'
          },
          {
            id: 'v18_q10_s3_c2_investigation_pack_ancient_refractory_clay',
            label: '从膳房储物瓮起出古银龙特调的耐火甘草红陶泥粉与刷蜜松针刷，省去临场调泥之劳。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v18_q10_s4_floating_temple_kiln_wyvern_clear',
            setWorldFlags: ['lore_saga11_draconic_recipe_tablet_read', 'v18_q10_dragon_clay_packed'],
            factionDeltas: { wayfarer_guild: 14, starfall_arcanists: 10 },
            xpReward: 175,
            goldReward: 55,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '密封陶瓮里的甘草红陶泥历经百年依旧细腻清香，正是封裹飞龙嫩肋的绝配！',
            failOutcomeText: '你带齐对译手稿与耐火泥样，赶赴星陨高塔热气球起降台。'
          },
          {
            id: 'v18_q10_s3_c3_persuade_send_copy_to_debunk_doomsday_panics',
            label: '先行派信鸽将“末日碑实为出锅撒海盐烤肉方”的权威译稿送回金麦穗酒馆平息王都谣言！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v18_q10_s4_floating_temple_kiln_wyvern_clear',
            setWorldFlags: ['lore_saga11_draconic_recipe_tablet_read', 'v18_q10_tavern_rumor_debunked'],
            factionDeltas: { wayfarer_guild: 16, border_wardens: 8 },
            xpReward: 170,
            goldReward: 60,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '王都全城笑翻，金麦穗酒馆门庭若市，玛塔老板娘预付定金求你从浮空岛带回正宗烤样！',
            failOutcomeText: '信鸽顺利飞返王畿，你们一行已抵达星陨高塔登云索道。'
          }
        ]
      },
      {
        id: 'v18_q10_s4_floating_temple_kiln_wyvern_clear',
        title: '万尺浮空神庙岛：肃清古龙石烤炉与封泥开焖',
        settlementId: 'starfall_observatory',
        worldPos: { x: 256.0, z: -244.0 },
        npcSpeaker: '热气球领航员泽菲尔',
        propKind: 'brazier',
        sceneText: '乘星陨台午间暖气流登临云海之上的浮空古神庙残岛，岛心那座古银龙砌筑的穹顶石烤炉边果然缺了一角碑石——正是被盘踞炉顶筑巢的凶悍雷羽双足飞龙撞落酒馆的那半块！崖畔千年雷击松枝头挂满金灿灿的云崖野蜂岩蜜。',
        choices: [
          {
            id: 'v18_q10_s4_c1_combat_slay_wyvern_fire_clay_sealed_roast',
            label: '讨平霸占炉灶的雷羽双足飞龙，采雷击松针与云崖岩蜜，以湿陶泥封炉法在万尺云端现焖肋排！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v18_q10_s5_sunset_cloud_sea_reunion_flight',
            setWorldFlags: [
              'bounty_bounty_43_sky_island_thunderplume_wyvern_hunt_completed',
              'saga_11_cloud_roast_cooked'
            ],
            factionDeltas: { border_wardens: 16, starfall_arcanists: 12, wayfarer_guild: 12 },
            xpReward: 225,
            goldReward: 125,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [
              'frostbone_wendigo_prowler',
              'cinder_void_flame_archon'
            ],
            outcomeText: '恶邻伏诛，你在石炉角落还发现了四十年前年轻科林刻下的避风字迹！湿陶泥裹紧嫩肋入炉慢焖三刻，敲破焦泥刷上松针岩蜜的瞬间，酥烂脱骨的浓香飘散十里云海，远处天际传来老狮鹫白雪激动的长鸣！'
          },
          {
            id: 'v18_q10_s4_c2_sleight_harvest_cliff_honey_and_precision_bake',
            label: '巧取云崖野蜂岩蜜而不惊扰蜂群，精准控温复刻古银龙巴哈姆满分封泥蜜炙火候！',
            skill: '巧手',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q10_s5_sunset_cloud_sea_reunion_flight',
            setWorldFlags: [
              'bounty_bounty_43_sky_island_thunderplume_wyvern_hunt_completed',
              'saga_11_cloud_roast_cooked'
            ],
            factionDeltas: { emerald_circle_druids: 14, wayfarer_guild: 16 },
            xpReward: 215,
            goldReward: 115,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '金红蜜汁渗入每一丝酥软肌理，连无牙老兽亦可入口即化，云端暖风已准备好托起老英雄的翅膀！',
            failOutcomeText: '蜂群微躁被松烟安抚，出炉蜜炙肉依旧酥软喷香完美达标！'
          },
          {
            id: 'v18_q10_s4_c3_arcana_ignite_thermal_updraft_beacon_for_griffon',
            label: '激活浮空岛边缘古银龙留下的暖流导风晶柱，为年迈的老狮鹫白雪铺就一条零阻力的滑翔天梯！',
            skill: '奥术',
            dc: 14,
            requiredTag: null,
            nextStageId: 'v18_q10_s5_sunset_cloud_sea_reunion_flight',
            setWorldFlags: [
              'bounty_bounty_43_sky_island_thunderplume_wyvern_hunt_completed',
              'saga_11_cloud_roast_cooked',
              'v18_q10_thermal_ladder_lit'
            ],
            factionDeltas: { starfall_arcanists: 18, border_wardens: 14 },
            xpReward: 220,
            goldReward: 115,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '温暖上升气柱直通下界草坡，四十岁老狮鹫只需展开银翼便能毫不费力扶摇直上万尺晴空！',
            failOutcomeText: '导风柱半数点亮汇同午后自然热流，稳稳托起远方飞来的银白身影！'
          }
        ]
      },
      {
        id: 'v18_q10_s5_sunset_cloud_sea_reunion_flight',
        title: '晚霞云海圆梦宴：老狮鹫白雪穿云裂石的少年长鸣',
        settlementId: 'starfall_observatory',
        worldPos: { x: 248.0, z: -236.0 },
        npcSpeaker: '退役翼骑兵科林与四十岁老狮鹫“白雪”',
        propKind: 'table',
        sceneText: '金色晚霞铺满无边云海，四十岁老狮鹫“白雪”乘着暖气流轻盈降落在浮空古龙石炉旁。大口吞下酥烂温热、饱含松针岩蜜灵气的古龙焖炙肉后，白雪左翼旧寒尽散，把沾满蜜汁的大脑袋蹭在老搭档科林花白胡须上，昂首向苍穹发出一声宛若四十年前新兵初航般清越激昂的穿云长鸣！',
        choices: [
          {
            id: 'v18_q10_s5_c1_persuade_share_recipe_with_tavern_and_golden_country',
            label: '将古银龙《高空封泥蜜炙秘方》同步赠予王都金麦穗酒馆与五层黄金乡御厨雷蒙，成就天地双绝佳话！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_10_completed',
              'saga_11_sky_island_dragon_recipe_griffon_knight_completed',
              'world_griffon_cloud_feast_legend'
            ],
            factionDeltas: { border_wardens: 22, wayfarer_guild: 22, starfall_arcanists: 16 },
            diplomaticEffects: {
              macroFactionDeltas: {
                kingdom_crowncrag_east: 18,
                neutral_astral_monastic_order: 18,
                neutral_free_caravan_harbor_league: 16
              },
              prosperityDeltas: { kingdom_crowncrag_east: 12 }
            },
            xpReward: 305,
            goldReward: 190,
            itemRewardId: 'relic_skyisle_draconic_honey_basting_slab',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '“浮空古龙蜜炙肋排”轰动王都彻底终结末日笑谈，老狮鹫白雪重焕生机延寿十年，你获赠《浮空古银龙封泥蜜炙秘碑》与皇家翼骑兵最高风羽礼遇！',
            failOutcomeText: '一人一骑在落日云海盘旋致谢，传奇食谱与云端重逢传为全大陆美谈！'
          },
          {
            id: 'v18_q10_s5_c2_establish_sky_island_griffon_retirement_eyrie',
            label: '联手星陨观星台与边防翼骑团，在浮空古岛设立功勋老狮鹫暖流疗养云巢！',
            skill: '洞悉',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_10_completed',
              'saga_11_sky_island_dragon_recipe_griffon_knight_completed',
              'sky_island_griffon_sanctuary_founded'
            ],
            factionDeltas: { border_wardens: 24, emerald_circle_druids: 18, starfall_arcanists: 16 },
            companionMilestone: {
              companionId: 'serina_starash',
              status: 'active',
              approvalDelta: 12
            },
            xpReward: 300,
            goldReward: 175,
            itemRewardId: 'relic_skyisle_draconic_honey_basting_slab',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '所有退役伤病老狮鹫皆能重返云端沐浴暖阳、享温补熟食，天空翼骑兵全军视你为再生恩人！',
            failOutcomeText: '云巢疗养驿顺利落成，科林与白雪担任首任驻岛守望官。'
          },
          {
            id: 'v18_q10_s5_c3_arcana_record_dragon_kiln_thermodynamics',
            label: '与瑟琳娜在星陨学报发表《万尺浮空低气压热力学与古银龙膳食考》，轰动四国学术界！',
            skill: '奥术',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v18_10_completed',
              'saga_11_sky_island_dragon_recipe_griffon_knight_completed',
              'starfall_culinary_physics_published'
            ],
            factionDeltas: { starfall_arcanists: 24, wayfarer_guild: 18 },
            companionMilestone: {
              companionId: 'serina_starash',
              status: 'active',
              approvalDelta: 14
            },
            xpReward: 300,
            goldReward: 180,
            itemRewardId: 'relic_skyisle_draconic_honey_basting_slab',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '严肃奥术期刊首次收录烤肉火候论文却令全院学者争相试做，高空科考队伙食水平自此飞跃百年！',
            failOutcomeText: '论文引来满院欢声与敬意，古龙石炉秘碑归你永久珍藏。'
          }
        ]
      }
    ]
  },
  /* ==========================================================================
   * V19 R6-07 新增 8 条：【远洋风帆、稀疏地底、拍卖夺宝与王城缉盗篇】
   * ======================================================================== */
  {
    id: 'quest_v19_09_whitegull_bay_maiden_compass',
    name: '《白鸥湾的初航罗盘》',
    nameEn: 'Maiden Compass of Whitegull Bay',
    icon: 'icon_boot',
    regionId: 'greyhaven_port',
    factionId: 'wayfarer_guild',
    recommendedLevel: 2,
    tags: ['v19_lifestyle', 'maritime_sailing', 'lateen_cutter', 'lighthouse_island', 'nautical_chart'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'quest_v19_10_shipwreck_atoll_coconut_claw',
      'quest_v19_16_four_seas_deck_lantern_ensemble'
    ],
    yieldsExhibitIds: [],
    settlementRoute: ['greyhaven_port', 'shipwreck_cove', 'greyhaven_port'],
    unlocksSystemFeature: 'pelagic_navigation_and_cutter_deed',
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    lore: '赴白鸥海湾港务官栈桥租借三角帆快船，借侧风横切穿雾航向外海断崖灯塔孤岛，为守塔老人送去淡水鲸油并带回羊皮远洋古海图。',
    collapsibleChronicleZh: '外海迷雾连绵三日，断崖古灯塔孤岛的补给舢板迟迟未能出港。亲赴白鸥海湾王家商港码头港务官栈桥签租单桅三角帆轻快商船，装妥远洋橡木淡水桶与防风鲸油灯煤油，调准侧风横切帆角破雾登岛，守塔老人便会将压箱数十载的黄金商船羊皮古海图托付于你。',
    questRewardSummary: {
      totalGoldGp: 270,
      rewardItemIds: [
        'fresh_water_cask',
        'anti_scurvy_lemon_hardtack',
        'harbor_smoked_whale_oil_lantern_case',
        'item_ancient_nautical_star_chart',
        'vessel_charter_lateen_merchant_cutter',
        'hat_maritime_storm_bosun_tricorn'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q09_s1_charter_lateen_cutter_at_wharf',
    stages: [
      {
        id: 'v19_q09_s1_charter_lateen_cutter_at_wharf',
        title: '港务栈桥签租三角帆',
        hudTrackerSummaryZh: '赴白鸥港务官栈桥租借单桅三角帆快船',
        settlementId: 'greyhaven_port',
        worldPos: { x: -214.0, z: 51.0 },
        npcSpeaker: '白鸥港务官老霍克',
        propKind: 'anchor',
        onSiteVenueId: 'harbor_01_seagull_estuary_port',
        sceneText: '白鸥海湾栈桥边停泊着吃水轻灵的单桅三角帆快船。港务官老霍克望着外海白雾焦急万分：断崖灯塔孤岛已断水缺油两日，急需熟习帆向的水手冒险送补给。',
        collapsibleJournalZh: '单桅三角帆轻快商船吃水浅、抢风快，最宜穿越暗礁与海雾。出港前在港务柜台当面点清橡木淡水桶、腌柠檬航海干粮与防风灯油装入底舱，方保万无一失。',
        choices: [
          {
            id: 'v19_q09_s1_c1_investigation_check_hull_and_charter',
            label: '查验船底捻缝与三角帆索完好，当面签租快船并将淡水灯油捆牢底舱。',
            skill: '调查',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q09_s2_beam_reach_sail_through_sea_fog',
            setWorldFlags: ['v19_q09_started', 'v19_q09_cutter_chartered'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 115,
            goldReward: 35,
            itemRewardId: 'fresh_water_cask',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '配重稳妥、帆索柔韧，老霍克免收押金并多塞一桶备用远洋淡水桶助你起锚出港！',
            failOutcomeText: '船匠替你紧妥帆索，淡水与灯油装舱完毕，解缆驶出白鸥湾。'
          },
          {
            id: 'v19_q09_s1_c2_persuade_pledge_lighthouse_relief',
            label: '主动揽下灯塔送油急差，请港务署配发黄铜航海罗盘与防败血干粮。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q09_s2_beam_reach_sail_through_sea_fog',
            setWorldFlags: ['v19_q09_started', 'v19_q09_cutter_chartered'],
            factionDeltas: { wayfarer_guild: 12, border_wardens: 6 },
            xpReward: 120,
            goldReward: 40,
            itemRewardId: 'fresh_water_cask',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老霍克大喜过望，不仅拨付预支航饷，更借出港务署校准的夜光罗盘助你穿雾！',
            failOutcomeText: '租船手续当面办妥，你登船掌舵迎风驶向外海。'
          },
          {
            id: 'v19_q09_s1_c3_athletics_hoist_lateen_yardarm',
            label: '一把拉起斜桁三角主帆与船工合力装妥重油箱，趁涨潮抢先出港！',
            skill: '运动',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q09_s2_beam_reach_sail_through_sea_fog',
            setWorldFlags: ['v19_q09_started', 'v19_q09_cutter_chartered'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 115,
            goldReward: 35,
            itemRewardId: 'fresh_water_cask',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '满帆吃风如白鸥掠水，快船顺早潮昂然冲出防波堤！',
            failOutcomeText: '货舱捆扎牢固，三角帆快船平稳驶离栈桥。'
          }
        ]
      },
      {
        id: 'v19_q09_s2_beam_reach_sail_through_sea_fog',
        title: '侧风横切与伴航巨鲸',
        hudTrackerSummaryZh: '调准侧风横切帆角穿雾航向外海灯塔孤岛',
        settlementId: 'shipwreck_cove',
        worldPos: { x: -268.0, z: 88.0 },
        npcSpeaker: '领航水手长老巴德',
        propKind: 'helm_wheel',
        onSiteVenueId: 'lateen_merchant_cutter',
        sceneText: '外海浓雾弥漫，强劲东南风斜吹右舷。水手长老巴德紧盯风向铜标提醒：须收紧主帆缭绳切入侧风横切极速区，耳边忽闻雾中传来深沉空灵的巨鲸喷水声！',
        collapsibleJournalZh: '三角帆最擅九十度侧风横切，帆面鼓足弧度时船速反胜顺风。浓雾里伴航而出的座头巨鲸向来识得深水安全航道，循鲸鸣水柱掌舵即可完美绕开暗礁浅滩。',
        choices: [
          {
            id: 'v19_q09_s2_c1_survival_trim_beam_reach_follow_whale',
            label: '锁准侧风横切最佳帆角，循近海伴航巨鲸喷水方位穿雾破浪前行！',
            skill: '生存',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q09_s3_resupply_cliff_lighthouse_keeper',
            setWorldFlags: ['v19_q09_fog_navigated', 'v19_q09_whale_escort_seen'],
            factionDeltas: { wayfarer_guild: 10, emerald_circle_druids: 8 },
            xpReward: 135,
            goldReward: 50,
            itemRewardId: 'anti_scurvy_lemon_hardtack',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '巨鲸在左舷跃海喷起彩虹水雾引路，快船飙出十二节航速，断崖灯塔的轮廓已刺破浓雾！',
            failOutcomeText: '借铅锤测深修正航向后，断崖古灯塔孤岛稳稳出现在船首正前方。'
          },
          {
            id: 'v19_q09_s2_c2_perception_listen_cliff_surf_echo',
            label: '静听浪拍断崖的回声与海鸥鸣叫辨明距离，稳把舵轮避开雾中碎礁。',
            skill: '察觉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q09_s3_resupply_cliff_lighthouse_keeper',
            setWorldFlags: ['v19_q09_fog_navigated'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 135,
            goldReward: 50,
            itemRewardId: 'anti_scurvy_lemon_hardtack',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '暗礁白浪自右舷三丈外擦身而过，船壳毫发无伤直抵孤岛背风锚地！',
            failOutcomeText: '及时降下半帆减速绕礁，快船平安驶入灯塔孤岛浅湾。'
          },
          {
            id: 'v19_q09_s2_c3_sleight_sheet_winch_gust_control',
            label: '迎阵风灵巧收放主帆绞盘卸去横倾力，令快船如剑鱼般贴浪疾驰。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q09_s3_resupply_cliff_lighthouse_keeper',
            setWorldFlags: ['v19_q09_fog_navigated'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 130,
            goldReward: 45,
            itemRewardId: 'anti_scurvy_lemon_hardtack',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老巴德竖起拇指赞你是天生船长料，快船提前一个时辰抵达断崖古灯塔孤岛！',
            failOutcomeText: '稳住横摇穿过雾带，前方断崖栈梯已近在咫尺。'
          }
        ]
      },
      {
        id: 'v19_q09_s3_resupply_cliff_lighthouse_keeper',
        title: '断崖灯塔重燃雾海明灯',
        hudTrackerSummaryZh: '登临断崖灯塔岛为守塔老人送淡水与灯油',
        settlementId: 'shipwreck_cove',
        worldPos: { x: -276.0, z: 94.0 },
        npcSpeaker: '守塔老人马库斯',
        propKind: 'lantern',
        onSiteVenueId: 'island_01_cliff_lighthouse_islet',
        sceneText: '抛锚登上断崖古灯塔孤岛石阶，守塔四十年的马库斯老人正用最后半盏残油护着火苗。见你扛着淡水木桶与精炼鲸油箱推门而入，老人激动得热泪盈眶！',
        collapsibleJournalZh: '孤岛无泉，全仗陆地航船送水添油。将精炼防风鲸油灌入塔顶黄铜油槽、擦亮八面水晶折光透镜，金色光柱刹那刺穿十里白雾，过往商船纷纷鸣号致敬。',
        choices: [
          {
            id: 'v19_q09_s3_c1_athletics_haul_casks_up_spiral_tower',
            label: '一口气扛起橡木淡水桶与鲸油箱登顶旋梯，帮老人灌满油槽点亮主透镜！',
            skill: '运动',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q09_s4_return_with_pelagic_star_chart',
            setWorldFlags: ['v19_q09_lighthouse_relit'],
            factionDeltas: { wayfarer_guild: 14, border_wardens: 8 },
            xpReward: 155,
            goldReward: 60,
            itemRewardId: 'harbor_smoked_whale_oil_lantern_case',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '璀璨金光穿透茫茫海雾！马库斯老人郑重打开樟木箱，将珍藏的《黄金商船羊皮古海图》交予你带回白鸥港！',
            failOutcomeText: '两人合力抬油登顶重新点亮灯塔，老人奉上珍藏羊皮古海图托你带回。'
          },
          {
            id: 'v19_q09_s3_c2_investigation_align_fresnel_brass_gears',
            label: '添油之余顺手检修灯塔发条旋转齿轮并擦净盐霜透镜，令射程倍增。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q09_s4_return_with_pelagic_star_chart',
            setWorldFlags: ['v19_q09_lighthouse_relit', 'v19_q09_fresnel_lens_tuned'],
            factionDeltas: { wayfarer_guild: 14, starfall_arcanists: 6 },
            xpReward: 160,
            goldReward: 60,
            itemRewardId: 'harbor_smoked_whale_oil_lantern_case',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '黄铜齿轮匀速轻转，光柱远照二十海里，马库斯欣喜奉上标注外海八岛暗流的羊皮古海图！',
            failOutcomeText: '透镜擦拭一新重放光明，老人将羊皮古海图郑重交到你手中。'
          },
          {
            id: 'v19_q09_s3_c3_medicine_share_warm_broth_with_keeper',
            label: '烧一壶热淡水配柠檬干粮替守塔老人驱散海风湿寒，听他详述外海航线。',
            skill: '医术',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q09_s4_return_with_pelagic_star_chart',
            setWorldFlags: ['v19_q09_lighthouse_relit'],
            factionDeltas: { sunken_bell_abbey: 8, wayfarer_guild: 12 },
            xpReward: 155,
            goldReward: 55,
            itemRewardId: 'harbor_smoked_whale_oil_lantern_case',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老人喝下热汤暖透全身，在羊皮古海图上为你亲手补注了珊瑚环礁与避风暗湾秘径！',
            failOutcomeText: '老人精神恢复，点亮灯塔后将羊皮古海图赠你返航。'
          }
        ]
      },
      {
        id: 'v19_q09_s4_return_with_pelagic_star_chart',
        title: '海雾散尽归港授船契',
        hudTrackerSummaryZh: '携羊皮远洋古海图返航白鸥湾核销初航',
        settlementId: 'greyhaven_port',
        worldPos: { x: -214.0, z: 51.0 },
        npcSpeaker: '白鸥港务官老霍克',
        propKind: 'anchor',
        onSiteVenueId: 'harbor_01_seagull_estuary_port',
        sceneText: '灯塔金光驱散迷雾，你驾着三角帆快船乘顺风满帆潇洒靠妥白鸥海湾栈桥。老霍克验看羊皮古海图后抚掌大赞，当场为你签发正式航海船契！',
        collapsibleJournalZh: '经此穿雾送油一役，白鸥海湾全体船东与水手皆认下你的掌舵本领。一纸正式船契在手，剑湾六大海岸商港与外海八座奇异岛礁自此任你扬帆驰骋。',
        choices: [
          {
            id: 'v19_q09_s4_c1_persuade_register_permanent_cutter_deed',
            label: '将古海图拓本共享港务海事署造福渔船，换领单桅三角帆快船正式船契！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_09_completed', 'vessel_lateen_cutter_deed_granted'],
            factionDeltas: { wayfarer_guild: 20, border_wardens: 10 },
            xpReward: 215,
            goldReward: 130,
            itemRewardId: 'vessel_charter_lateen_merchant_cutter',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老霍克当场加盖海事铜印，将单桅三角帆轻快商船永久船契与远洋初航奖金一并授予你！',
            failOutcomeText: '古海图顺利备案，你获授单桅三角帆轻快商船船契与航饷。'
          },
          {
            id: 'v19_q09_s4_c2_investigation_archive_ancient_star_chart',
            label: '保留羊皮古海图原卷用于后续珊瑚环礁远航，领受港务署初航勋赏。',
            skill: '调查',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_09_completed', 'vessel_lateen_cutter_deed_granted'],
            factionDeltas: { wayfarer_guild: 18, starfall_arcanists: 8 },
            xpReward: 210,
            goldReward: 125,
            itemRewardId: 'item_ancient_nautical_star_chart',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '黄金商船羊皮古海图归你随船珍藏，外海珊瑚环礁与沉船暗礁航线一目了然！',
            failOutcomeText: '你收妥羊皮古海图与港务署赏金，初航圆满功成。'
          },
          {
            id: 'v19_q09_s4_c3_survival_accept_bosun_oilskin_tricorn',
            label: '与栈桥老水手们痛饮庆功麦酒，获赠雾角水手长防风油布三角帽！',
            skill: '生存',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_09_completed', 'vessel_lateen_cutter_deed_granted'],
            factionDeltas: { wayfarer_guild: 20 },
            xpReward: 210,
            goldReward: 120,
            itemRewardId: 'hat_maritime_storm_bosun_tricorn',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '老水手们齐唱船歌为你戴上雾角水手长防风油布三角帽，尊你为白鸥湾新晋船长！',
            failOutcomeText: '庆功宴欢声雷动，你获赠防风油布三角帽与初航赏金。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_10_shipwreck_atoll_coconut_claw',
    name: '《沉船礁盘的椰子巨钳》',
    nameEn: 'Giant Coconut Claw of the Shipwreck Coral Atoll',
    icon: 'icon_fireball',
    regionId: 'greyhaven_port',
    factionId: 'wayfarer_guild',
    recommendedLevel: 3,
    tags: ['v19_lifestyle', 'armed_caravel', 'coral_atoll', 'coconut_crab_hunt', 'hinoki_sashimi_boat'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'quest_v19_09_whitegull_bay_maiden_compass',
      'quest_v19_16_four_seas_deck_lantern_ensemble'
    ],
    yieldsExhibitIds: [],
    settlementRoute: ['greyhaven_port', 'shipwreck_cove', 'greyhaven_port'],
    unlocksSystemFeature: 'pelagic_seafood_sashimi_feast',
    sagaThreadId: 'saga_01_golden_country_chef',
    lore: '乘双桅帆船登临外海珊瑚环礁，趁退潮采集鲜甜紫海胆黄并在沉船椰林击败巨钳椰子蟹，返航海港酒楼以桧木刺身船型盘烹制海胆刺身船盛宴。',
    collapsibleChronicleZh: '南洋外海的珊瑚环礁珍珠浅湾盛产膏黄如金的紫海胆，更有专夹椰壳、肉质自带椰奶清甜的远洋海岛巨钳椰子蟹盘踞沉船残骸。乘双桅卡拉维尔帆船破浪登礁，采海胆、猎巨蟹，回港用碎冰铺底的桧木刺身船型盘盛上海胆刺身船，便是水手梦寐以求的大海至味。',
    questRewardSummary: {
      totalGoldGp: 310,
      rewardItemIds: [
        'wave_polished_nacre_shell',
        'maritime_rainbow_sea_pearl',
        'sweet_crab_claw_meat',
        'vessel_hinoki_sashimi_boat',
        'v19_sea_08_sea_urchin_sashimi_boat',
        'face_maritime_pearl_compass_earring'
      ]
    },
    crossQuestHooks: [
      {
        sourceChainId: 'quest_v19_09_whitegull_bay_maiden_compass',
        requiredFlag: 'vessel_lateen_cutter_deed_granted',
        targetStageId: 'v19_q10_s1_board_caravel_to_coral_atoll',
        dcDelta: -2,
        note: '凭羊皮古海图记载的环礁水道入湾，轻松避开外圈锋利鹿角珊瑚。'
      }
    ],
    startStageId: 'v19_q10_s1_board_caravel_to_coral_atoll',
    stages: [
      {
        id: 'v19_q10_s1_board_caravel_to_coral_atoll',
        title: '双桅帆船泊入珊瑚浅湾',
        hudTrackerSummaryZh: '乘双桅帆船远航登临外海珊瑚环礁浅湾',
        settlementId: 'shipwreck_cove',
        worldPos: { x: -282.0, z: 102.0 },
        npcSpeaker: '海港名厨潮生师傅',
        propKind: 'anchor',
        onSiteVenueId: 'island_02_coral_atoll_pearl_lagoon',
        sceneText: '双桅武装卡拉维尔帆船驶抵碧绿如翡翠的珊瑚环礁珍珠浅湾。随船名厨潮生指着退潮露出的礁盘与远处半截古沉船椰林，嘱你先稳妥抛锚莫蹭伤船底铜皮。',
        collapsibleJournalZh: '卡拉维尔帆船吃水较深，须停泊在环礁泻湖外口深水砂槽，再涉浅滩登礁。翡翠色浅水下随处可见海浪打磨的珍珠母贝与成群海星。',
        choices: [
          {
            id: 'v19_q10_s1_c1_survival_sound_lagoon_channel_anchor',
            label: '看水色深浅辨明砂质深槽精准抛下铁锚，涉清澈浅水踏上珊瑚礁盘！',
            skill: '生存',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q10_s2_harvest_purple_sea_urchin_roe',
            setWorldFlags: ['v19_q10_started', 'v19_q10_atoll_anchored'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 130,
            goldReward: 40,
            itemRewardId: 'wave_polished_nacre_shell',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '铁锚稳抓白砂海底，涉水登滩时你还在礁缝拾到几枚温润闪亮的海浪打磨珍珠母贝！',
            failOutcomeText: '收起副帆缓速泊稳外口，全队平安涉水登上珊瑚环礁。'
          },
          {
            id: 'v19_q10_s1_c2_perception_spot_sunken_wreck_landmark',
            label: '登桅顶瞭望锁定沉船肋木与退潮礁沟走向，规划最快采捕路线。',
            skill: '察觉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q10_s2_harvest_purple_sea_urchin_roe',
            setWorldFlags: ['v19_q10_started', 'v19_q10_atoll_anchored'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 135,
            goldReward: 45,
            itemRewardId: 'wave_polished_nacre_shell',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '紫海胆群与椰林巨蟹巢穴尽收眼底，抢在涨潮前足以满载而归！',
            failOutcomeText: '看清退潮浅滩路径后，你提着竹篓与铁钳踏上礁盘。'
          },
          {
            id: 'v19_q10_s1_c3_athletics_row_skiff_over_reef_crest',
            label: '放下船尾轻便小舢板划过浅礁浪花，直抵紫海胆最密集的潮池。',
            skill: '运动',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q10_s2_harvest_purple_sea_urchin_roe',
            setWorldFlags: ['v19_q10_started', 'v19_q10_atoll_anchored'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 130,
            goldReward: 40,
            itemRewardId: 'wave_polished_nacre_shell',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '小舢板轻巧滑入白沙泻湖，潮池里肥硕的紫海胆触手可及！',
            failOutcomeText: '顶着浪花划上浅滩，顺利抵达礁盘潮池。'
          }
        ]
      },
      {
        id: 'v19_q10_s2_harvest_purple_sea_urchin_roe',
        title: '潮池巧取紫海胆金黄',
        hudTrackerSummaryZh: '趁退潮在珊瑚礁盘采收鲜甜紫海胆黄',
        settlementId: 'shipwreck_cove',
        worldPos: { x: -285.0, z: 104.0 },
        npcSpeaker: '海港名厨潮生师傅',
        propKind: 'basket',
        onSiteVenueId: 'reef_starfish_and_urchin',
        sceneText: '清澈见底的珊瑚潮池里簇拥着碗口大的海岸紫海胆与虹彩珠贝。海胆黑紫长刺锋利扎手，须以铁夹轻撬装入铺满湿海藻的冰木桶保鲜。',
        collapsibleJournalZh: '外海珊瑚礁紫海胆以甜海带与浮游藻为食，撬开棘壳便是五瓣金黄饱满、入口即化的海胆黄；只取成熟大个、放生幼胆与海星，礁盘年年丰饶。',
        choices: [
          {
            id: 'v19_q10_s2_c1_sleight_tongs_harvest_urchin_and_pearl',
            label: '执长柄竹铁夹灵巧避开毒刺，专拣最肥硕的紫海胆并顺手拾取虹彩海珠！',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q10_s3_defeat_giant_atoll_coconut_crab',
            setWorldFlags: ['v19_q10_sea_urchin_harvested'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 145,
            goldReward: 55,
            itemRewardId: 'maritime_rainbow_sea_pearl',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '一桶金膏饱满的紫海胆完好装入冰藻桶，潮池底更意外摸出一匣南洋虹彩珍珠母贝！',
            failOutcomeText: '戴上厚皮手套防刺，顺利采满一木桶鲜活紫海胆。'
          },
          {
            id: 'v19_q10_s2_c2_nature_select_kelp_fed_ripe_urchins',
            label: '专挑吸附在昆布甜藻丛下壳重刺密的成熟紫海胆，放归幼小个体。',
            skill: '自然',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q10_s3_defeat_giant_atoll_coconut_crab',
            setWorldFlags: ['v19_q10_sea_urchin_harvested'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 145,
            goldReward: 50,
            itemRewardId: 'maritime_rainbow_sea_pearl',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '潮生师傅开壳一验，五瓣海胆黄澄金肥厚甜如凝乳，直呼极品刺身原料到手！',
            failOutcomeText: '采足鲜甜紫海胆封入冰桶，接着向沉船椰林进发。'
          },
          {
            id: 'v19_q10_s2_c3_investigation_crack_rinse_in_seawater',
            label: '现场以洁净海水洗去杂质封入碎冰木匣，锁死刚出水的鲜甜海味。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q10_s3_defeat_giant_atoll_coconut_crab',
            setWorldFlags: ['v19_q10_sea_urchin_harvested'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 145,
            goldReward: 55,
            itemRewardId: 'maritime_rainbow_sea_pearl',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '冰镇海胆黄粒粒完整晶莹，椰林深处忽然传来夹碎老椰壳的咔嚓巨响！',
            failOutcomeText: '海胆黄妥善冰藏，你提刃走向沉船椰林深处。'
          }
        ]
      },
      {
        id: 'v19_q10_s3_defeat_giant_atoll_coconut_crab',
        title: '沉船椰林力克巨钳蟹',
        hudTrackerSummaryZh: '击败沉船椰林巨钳椰子蟹夺取雪白蟹钳肉',
        settlementId: 'shipwreck_cove',
        worldPos: { x: -288.0, z: 106.0 },
        npcSpeaker: '远洋海岛巨钳椰子蟹',
        propKind: 'chest',
        onSiteVenueId: 'atoll_giant_coconut_crab',
        sceneText: '半埋白沙的沉船肋木与椰树下，一只脸盆大小、紫蓝重甲的巨钳椰子蟹正挥动足以夹断铁棍的巨螯霸占着香料旧箱，凶悍拦住去路！',
        collapsibleJournalZh: '远洋巨钳椰子蟹常年啃食坠落老椰果肉，重甲坚逾生铁，唯有趁其巨螯砸地卡入沉船木缝的瞬间敲击螯节脱壳，方能得那两团自带椰香的雪白巨钳肉。',
        choices: [
          {
            id: 'v19_q10_s3_c1_combat_smash_giant_coconut_crab',
            label: '正面迎战闪开断铁巨螯，重锤猛击甲壳关节讨平巨钳椰子蟹！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v19_q10_s4_plate_hinoki_urchin_sashimi_boat',
            setWorldFlags: ['v19_q10_coconut_crab_defeated'],
            factionDeltas: { wayfarer_guild: 14, border_wardens: 8 },
            xpReward: 175,
            goldReward: 70,
            itemRewardId: 'sweet_crab_claw_meat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['atoll_giant_coconut_crab'],
            outcomeText: '重锤震裂紫蓝蟹甲，你成功收获整对肥硕鲜甜、隐带椰奶清香的巨钳白肉，立刻扬帆返港开席！'
          },
          {
            id: 'v19_q10_s3_c2_sleight_wedge_claw_with_coconut',
            label: '抛出一颗硬壳老椰子诱其巨螯死死夹住，趁隙翻转蟹腹智取制服！',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q10_s4_plate_hinoki_urchin_sashimi_boat',
            setWorldFlags: ['v19_q10_coconut_crab_defeated'],
            factionDeltas: { wayfarer_guild: 16 },
            xpReward: 170,
            goldReward: 65,
            itemRewardId: 'sweet_crab_claw_meat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '巨蟹贪嘴抱死老椰果动弹不得，被你兵不血刃捆牢带走完整无损的雪白巨钳肉！',
            failOutcomeText: '巨蟹夹碎椰壳扑来，全队合力将其击退并夺下肥美蟹钳白肉。'
          },
          {
            id: 'v19_q10_s3_c3_athletics_pry_wreck_timber_pin_shell',
            label: '撬动沉船橡木横梁压住蟹背退路，干脆利落斩获极品椰香蟹钳！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q10_s4_plate_hinoki_urchin_sashimi_boat',
            setWorldFlags: ['v19_q10_coconut_crab_defeated'],
            factionDeltas: { border_wardens: 10, wayfarer_guild: 12 },
            xpReward: 170,
            goldReward: 65,
            itemRewardId: 'sweet_crab_claw_meat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '巨蟹被橡木梁锁死甲壳束手就擒，冰桶装满紫海胆黄与巨钳白肉，升帆回港！',
            failOutcomeText: '一番激战制服巨钳椰子蟹，带着满桶海珍顺风返航。'
          }
        ]
      },
      {
        id: 'v19_q10_s4_plate_hinoki_urchin_sashimi_boat',
        title: '桧木刺身船的南洋盛宴',
        hudTrackerSummaryZh: '回海港酒楼用桧木船盘烹制海胆刺身船',
        settlementId: 'greyhaven_port',
        worldPos: { x: -208.0, z: 46.0 },
        npcSpeaker: '海港名厨潮生师傅',
        propKind: 'table',
        onSiteVenueId: 'vessel_hinoki_sashimi_boat',
        sceneText: '海港酒楼案板上摆开精雕细琢的桧木刺身船型盘，碎冰晶莹如雪。潮生师傅邀你执柳叶快刀，将金黄紫海胆与微灼椰香巨钳白肉错落装船点缀紫苏青柠！',
        collapsibleJournalZh: '天然桧木自带清冽木香且隔热保冷，铺满洁净碎冰后码上澄金海胆黄与雪白蟹钳刺身，蘸少许现磨山葵清酱油，整片南洋阳光与海风仿佛都在舌尖化开。',
        choices: [
          {
            id: 'v19_q10_s4_c1_sleight_master_sashimi_boat_plating',
            label: '薄切椰香蟹钳配整瓣金黄紫海胆码上桧木冰船，奉出压轴海胆刺身船！',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_10_completed', 'hinoki_urchin_sashimi_feast_served'],
            factionDeltas: { wayfarer_guild: 20 },
            xpReward: 225,
            goldReward: 145,
            itemRewardId: 'vessel_hinoki_sashimi_boat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '桧木刺身船端上大堂引来满座惊叹，鲜甜浓郁入口即化！潮生师傅将这尊名贵桧木刺身船型盘与盛宴分红赠你！',
            failOutcomeText: '潮生师傅帮你点缀紫苏花穗，海胆刺身船大获好评，桧木船盘归你珍藏。'
          },
          {
            id: 'v19_q10_s4_c2_performance_share_feast_with_crew',
            label: '邀全船水手围坐共享头船海胆巨钳盛宴，豪迈犒赏同舟弟兄！',
            skill: '表演',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_10_completed', 'hinoki_urchin_sashimi_feast_served'],
            factionDeltas: { wayfarer_guild: 22 },
            xpReward: 220,
            goldReward: 135,
            itemRewardId: 'v19_sea_08_sea_urchin_sashimi_boat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '水手们大快朵颐士气高涨，酒楼掌柜高价买下剩余渔获并奉上一船打包冰镇的海胆刺身船！',
            failOutcomeText: '全船欢声笑语共享大海珍味，你收获丰厚渔获赏金与海胆刺身船。'
          },
          {
            id: 'v19_q10_s4_c3_persuade_craft_pearl_compass_keepsake',
            label: '将同礁采回的虹彩海珠镶成南洋海珠金锚单边耳环留念，余货售予酒楼。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_10_completed', 'hinoki_urchin_sashimi_feast_served'],
            factionDeltas: { wayfarer_guild: 20 },
            xpReward: 225,
            goldReward: 140,
            itemRewardId: 'face_maritime_pearl_compass_earring',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '海珠耳环流转着南洋潮汐珠光，海胆刺身船更成为海港酒楼一菜难求的招牌名席！',
            failOutcomeText: '刺身船盛宴圆满礼成，你获赠南洋海珠金锚耳环与丰厚金币。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_11_dark_river_lantern_and_glow_beetle',
    name: '《暗河提灯人与微光甲虫》',
    nameEn: 'The Dark-River Lantern Bearer and the Glow-Beetle',
    icon: 'icon_scroll',
    regionId: 'blackwake_smuggler_cove',
    factionId: 'wayfarer_guild',
    recommendedLevel: 3,
    tags: ['v19_lifestyle', 'sparse_underdark_f2', 'glow_beetle_guide', 'lantern_bazaar', 'subterranean_lease'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'quest_v19_12_coinless_spore_forest_barter',
      'chain_blackwake_under_river'
    ],
    yieldsExhibitIds: [],
    settlementRoute: ['anchor_mill_gorge', 'blackwake_smuggler_cove', 'myconid_sunken_grotto'],
    unlocksSystemFeature: 'underdark_dark_river_leased_stall',
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    lore: '由地表因果裂隙深入稀疏留白的地下 F2 暗河荒原，熄灭刺眼强光跟随引路微光萤甲虫穿过幽暗溶洞，抵达暗河提灯黑市并租下地下补给商铺栈位。',
    collapsibleChronicleZh: '地下世界并非寸土塞满怪物的拥挤斗兽场，而是大片幽寂空旷的钟乳石林与暗河荒原。莽撞举着烈焰火把只会迷失于喀斯特岔洞；唯有熄灭强光，跟随喜食苔露的地下引路微光萤甲虫缓步穿行，方能寻见半悬挑在暗河峭壁上的沉船浮木提灯集市，并在渡口租下一间属于自己的地下二层暗河拾荒补给小铺。',
    questRewardSummary: {
      totalGoldGp: 280,
      rewardItemIds: [
        'tactical_phosphor_trail_chalk',
        'wayfinder_luminescent_resin',
        'v19_sea_40_subterranean_blind_whitefish_soup',
        'biolum_crystal_mushroom_lantern',
        'underdark_spore_drying_brazier_rack',
        'song_31_dark_river_lantern_shroom'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q11_s1_descend_causal_rift_to_sparse_f2',
    stages: [
      {
        id: 'v19_q11_s1_descend_causal_rift_to_sparse_f2',
        title: '下沉裂隙与寂静暗河滩',
        hudTrackerSummaryZh: '由地表裂隙深入稀疏地下二层暗河荒原',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: -12.0, z: 14.0 },
        npcSpeaker: '老拾荒客提灯老摩根',
        propKind: 'lantern',
        onSiteVenueId: 'stalactite_pillar_forest',
        sceneText: '地表下沉石门旋梯直通地下二层幽深钟乳石林。空旷黑岩荒原间唯闻远处暗河水声，提灯老摩根递给你一截夜光粉笔，叮嘱入洞先遮火光莫惊跑引路甲虫。',
        collapsibleJournalZh: '地下二层绝大部分是静谧无人、回声空灵的天然溶洞留白区。老拾荒客从不硬闯黑雾，而是在岔口画下夜光粉笔印记，静候鞘翅泛青光的微光萤甲虫引路。',
        choices: [
          {
            id: 'v19_q11_s1_c1_survival_mark_rift_stair_descend_quietly',
            label: '在石阶转角画妥夜光记号，调暗风灯遮板轻步踏入地下二层钟乳石林。',
            skill: '生存',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q11_s2_follow_lantern_glow_beetle_karst',
            setWorldFlags: ['v19_q11_started', 'v19_q11_entered_sparse_f2'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 125,
            goldReward: 35,
            itemRewardId: 'tactical_phosphor_trail_chalk',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '幽暗空旷的岩厅里水滴声清晰可辨，前方青苔石笋上果然亮起一点温润青绿微光！',
            failOutcomeText: '顺夜光粉笔路标稳步下行，顺利进入地下二层发光苔藓荒原。'
          },
          {
            id: 'v19_q11_s1_c2_perception_listen_underground_river_current',
            label: '伏耳贴近玄武岩壁辨听地下暗河主河道轰鸣方位，避开死胡同盲谷。',
            skill: '察觉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q11_s2_follow_lantern_glow_beetle_karst',
            setWorldFlags: ['v19_q11_started', 'v19_q11_entered_sparse_f2'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 125,
            goldReward: 40,
            itemRewardId: 'tactical_phosphor_trail_chalk',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '湿润河风迎面吹来，三只鞘翅如琉璃小灯的微光萤甲虫正沿着苔径缓缓爬行！',
            failOutcomeText: '循湿润水汽走出狭窄裂隙，前方现出微光萤甲虫的青绿光点。'
          },
          {
            id: 'v19_q11_s1_c3_rogue_dark_step_without_torch',
            label: '习惯夜行的游荡者干脆熄去明火，借苔藓微光无声融入地底幽影。',
            skill: null,
            dc: null,
            requiredTag: '游荡者',
            nextStageId: 'v19_q11_s2_follow_lantern_glow_beetle_karst',
            setWorldFlags: ['v19_q11_started', 'v19_q11_entered_sparse_f2'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 130,
            goldReward: 40,
            itemRewardId: 'tactical_phosphor_trail_chalk',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '没有半点烟火惊扰，引路微光萤甲虫甚至亲昵飞落到你靴尖前方振翅领航！',
            failOutcomeText: '静默步入地下二层荒原，微光萤甲虫已在前方苔石上亮起青光。'
          }
        ]
      },
      {
        id: 'v19_q11_s2_follow_lantern_glow_beetle_karst',
        title: '跟随微光萤甲虫过石桥',
        hudTrackerSummaryZh: '熄灭强光跟随引路微光萤甲虫穿幽暗溶洞',
        settlementId: 'blackwake_smuggler_cove',
        worldPos: { x: -242.0, z: 98.0 },
        npcSpeaker: '地下引路微光萤甲虫',
        propKind: 'crystal',
        onSiteVenueId: 'cavern_lantern_glow_beetle',
        sceneText: '空旷静谧的黑暗留白区横亘着一座天然喀斯特石桥。引路微光萤甲虫每飞三丈便停在桥沿青苔上闪动青金柔光等你跟上，桥下暗河翻涌着发光水母的微澜。',
        collapsibleJournalZh: '微光萤甲虫天生循暗河湿暖上升气流迁徙，而那股暖流尽头恰是提灯流放者架设沉船集市的避风回水湾。沿途拾取它蹭在石笋上的微光脂，更是极佳的无烟灯引。',
        choices: [
          {
            id: 'v19_q11_s2_c1_nature_pace_with_glow_beetle_wings',
            label: '保持五步不惊扰距离缓步跟行，顺手收集石笋上留下的引路萤甲微光脂。',
            skill: '自然',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q11_s3_arrive_cantilevered_shipwreck_bazaar',
            setWorldFlags: ['v19_q11_karst_bridge_crossed'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 145,
            goldReward: 50,
            itemRewardId: 'wayfinder_luminescent_resin',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '萤甲虫一路稳稳引你跨过天然喀斯特石桥，拐过岩湾，一串串温暖琥珀提灯倒映在暗河水面上！',
            failOutcomeText: '耐心等待萤甲虫重聚微光，全队平安跨过石桥望见前方悬挑栈桥灯火。'
          },
          {
            id: 'v19_q11_s2_c2_sleight_offer_moss_dew_crumb',
            label: '指尖沾一滴甜苔露引萤甲虫停驻灯罩外壁，化作活体青光指路明灯。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q11_s3_arrive_cantilevered_shipwreck_bazaar',
            setWorldFlags: ['v19_q11_karst_bridge_crossed'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 145,
            goldReward: 50,
            itemRewardId: 'wayfinder_luminescent_resin',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '萤甲虫吸饱甜露振翅引航，领你绕开全部湿滑断崖直抵沉船浮木暗河集市入口！',
            failOutcomeText: '萤甲虫饱餐后飞向暖风来处，引你顺利寻获暗河提灯集市。'
          },
          {
            id: 'v19_q11_s2_c3_perception_spot_cairn_waystones',
            label: '借萤甲微光辨认岩壁旁稀疏堆叠的荧光指路石堆，印证安全古商道。',
            skill: '察觉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q11_s3_arrive_cantilevered_shipwreck_bazaar',
            setWorldFlags: ['v19_q11_karst_bridge_crossed'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 140,
            goldReward: 45,
            itemRewardId: 'wayfinder_luminescent_resin',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '指路石堆与萤甲虫轨迹完全重合，前方悬崖下豁然浮现灯火摇曳的沉船栈桥黑市！',
            failOutcomeText: '沿着荧光石堆与甲虫微光稳步前行，暗河集市已现眼前。'
          }
        ]
      },
      {
        id: 'v19_q11_s3_arrive_cantilevered_shipwreck_bazaar',
        title: '沉船浮木悬挑暗河市',
        hudTrackerSummaryZh: '抵达沉船暗河栈桥黑市与提灯人对妥口令',
        settlementId: 'blackwake_smuggler_cove',
        worldPos: { x: -246.0, z: 101.0 },
        npcSpeaker: '暗河市集守桥人灰斗篷韦斯',
        propKind: 'cauldron',
        onSiteVenueId: 'cantilevered_shipwreck_river_bazaar',
        sceneText: '旧船板半悬挑在暗河峭壁上的提灯集市热气氤氲，三脚铁锅炖着奶白盲眼洞穴鱼汤。守桥人灰斗篷韦斯挑起风灯打量你：不举烈火跟着萤甲虫来的，都是懂规矩的客人。',
        collapsibleJournalZh: '提灯流放者与拾荒猎人暗河集市不问地表出身，只守两条铁律：不在集市动刀见血、不点刺眼魔焰惊扰暗河鱼群。喝一碗滚烫盲眼白鱼汤暖身，便能去渡口洽租稀缺的地下商铺栈位。',
        choices: [
          {
            id: 'v19_q11_s3_c1_insight_offer_lantern_drifter_courtesy',
            label: '按拾荒客古礼双手低提暗灯三晃致意，买一碗热腾腾的暗河盲眼白鱼汤。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q11_s4_lease_underdark_river_supply_post',
            setWorldFlags: ['v19_q11_lantern_bazaar_admitted'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 155,
            goldReward: 60,
            itemRewardId: 'v19_sea_40_subterranean_blind_whitefish_soup',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '韦斯爽快让开吊桥并盛来一碗鲜美盲眼白鱼汤，指着渡口挂着招租木牌的补给小铺让你先到先得！',
            failOutcomeText: '报上老摩根引荐之名后，韦斯点头放行并指向渡口待租的补给小铺。'
          },
          {
            id: 'v19_q11_s3_c2_persuade_pledge_surface_salt_and_tea_supply',
            label: '承诺在此开铺后常备地表粗盐、针线与姜茶平价互通有无，赢得满市欢迎。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q11_s4_lease_underdark_river_supply_post',
            setWorldFlags: ['v19_q11_lantern_bazaar_admitted'],
            factionDeltas: { wayfarer_guild: 14 },
            xpReward: 160,
            goldReward: 60,
            itemRewardId: 'v19_sea_40_subterranean_blind_whitefish_soup',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '周围拾荒猎人纷纷叫好，管事亲自领你走过浮木栈桥前往渡口招租补给小铺！',
            failOutcomeText: '拾荒客们乐见新铺入驻，指引你去渡口木牌前签契。'
          },
          {
            id: 'v19_q11_s3_c3_sleight_show_luminescent_resin_token',
            label: '亮出沿途无损收集的引路萤甲微光脂，证明你是深谙地底生态的行家。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q11_s4_lease_underdark_river_supply_post',
            setWorldFlags: ['v19_q11_lantern_bazaar_admitted'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 155,
            goldReward: 55,
            itemRewardId: 'v19_sea_40_subterranean_blind_whitefish_soup',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '韦斯眼露敬意，盛上鲜汤接风并替你向渡口账房打好招呼优待承租！',
            failOutcomeText: '验过微光脂信物后顺利入市，径直前往渡口招租木牌。'
          }
        ]
      },
      {
        id: 'v19_q11_s4_lease_underdark_river_supply_post',
        title: '点亮暗河补给铺晶蕈灯',
        hudTrackerSummaryZh: '在暗河补给小铺木牌前签契租下地下栈位',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -124.0, z: -188.0 },
        npcSpeaker: '暗河采蕈人米拉与栈桥账房',
        propKind: 'signpost',
        onSiteVenueId: 'underdark_river_supply_post',
        sceneText: '暗河渡口招租补给小铺紧邻地下码头，门前立着荧光木牌。熟识的暗河采蕈人米拉笑着帮你点亮门口暗河荧光晶蕈落地灯：有了这处落脚栈房，地表地底百货便可双向畅通！',
        collapsibleJournalZh: '签下地下二层暗河拾荒补给小铺租契，室内既可摆放菌菇烘烤去毒炭架，亦可陈列迷宫探险补给包与地表盐茶，成为稀疏幽暗地底最温暖可靠的灯火驿站。',
        choices: [
          {
            id: 'v19_q11_s4_c1_persuade_sign_dark_river_stall_lease',
            label: '在渡口招租木牌前当面签妥地下栈铺租契，点亮暗河荧光晶蕈落地灯！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_11_completed', 'underdark_river_supply_post_leased'],
            factionDeltas: { wayfarer_guild: 20 },
            xpReward: 220,
            goldReward: 135,
            itemRewardId: 'biolum_crystal_mushroom_lantern',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '青紫交辉的晶蕈落地灯照亮石砌门廊，地下二层暗河补给小铺正式归你掌管经营，首日便收到拾荒客满满定金！',
            failOutcomeText: '租契顺利签妥，暗河荧光晶蕈落地灯在铺前温暖亮起！'
          },
          {
            id: 'v19_q11_s4_c2_investigation_install_spore_drying_rack',
            label: '在铺内安置暗河菌菇烘烤去毒炭架，开启地下珍稀菌干收购与补给业务。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_11_completed', 'underdark_river_supply_post_leased'],
            factionDeltas: { wayfarer_guild: 20, emerald_circle_druids: 8 },
            xpReward: 220,
            goldReward: 130,
            itemRewardId: 'underdark_spore_drying_brazier_rack',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '烘烤炭架散出诱人菌香，米拉当场将采回的头茬荧光羊肚菌交你代售，收益颇丰！',
            failOutcomeText: '菌菇烘烤炭架安装就绪，地下补给栈铺正式开张营业。'
          },
          {
            id: 'v19_q11_s4_c3_performance_learn_dark_river_lantern_song',
            label: '与围炉歇脚的提灯拾荒客合唱一曲，获授古谱《暗河提灯人与走路菇》！',
            skill: '表演',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_11_completed', 'underdark_river_supply_post_leased'],
            factionDeltas: { wayfarer_guild: 22 },
            xpReward: 225,
            goldReward: 125,
            itemRewardId: 'song_31_dark_river_lantern_shroom',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '空灵歌声顺暗河水波回荡，老拾荒客将手抄曲谱《暗河提灯人与走路菇》与贺仪相赠！',
            failOutcomeText: '歌声拉近了全集市情谊，你获赠《暗河提灯人与走路菇》曲谱与开铺贺金。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_12_coinless_spore_forest_barter',
    name: '《不收金子的孢子森林》',
    nameEn: 'The Coinless Spore Forest Commune',
    icon: 'icon_heal',
    regionId: 'myconid_sunken_grotto',
    factionId: 'emerald_circle_druids',
    recommendedLevel: 3,
    tags: ['v19_lifestyle', 'myconid_commune', 'non_coin_barter', 'tonic_liquor', 'walking_shroom_pet'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_myconid_spore_memory',
      'quest_v19_11_dark_river_lantern_and_glow_beetle'
    ],
    yieldsExhibitIds: [],
    settlementRoute: ['myconid_sunken_grotto', 'emerald_druid_grove', 'myconid_sunken_grotto'],
    unlocksSystemFeature: 'myconid_spore_barter_and_shroom_pet',
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    lore: '荧光孢子蕈人公社视金属钱币为死物。收起金币袋谨守孢子礼俗，以地表清冽山泉与稀有花种易物，换取地下荧光灵蕈药酒并与小走路菇萌宠结伴同行。',
    collapsibleChronicleZh: '镂空巨型紫伞菌屋群落中的荧光孢子蕈人静谧公社从不收受金银铜币——在它们眼中，冰冷金属既不能滋养菌丝亦不能孕育新芽。唯有收起钱袋、以琥珀温和孢子手势致礼，再带回地表无污染的山泉净水、树洞稀有花种与湿润腐殖木屑在发光苔藓培育圃当面易物，蕈人长老才会奉出秘酿地下荧光灵蕈药酒，连林间圆滚滚的小走路菇也会欢快抱住你的靴筒随你闯荡人间。',
    questRewardSummary: {
      totalGoldGp: 240,
      rewardItemIds: [
        'potion_calm_spore_incense_drop',
        'rare_sunbloom_flower_seed',
        'v19_spirit_09_labyrinth_myconid_tonic_liquor',
        'mini_walking_shroom',
        'dye_verdigris_mint',
        'crystal_glockenspiel'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q12_s1_respect_myconid_amber_spore_etiquette',
    stages: [
      {
        id: 'v19_q12_s1_respect_myconid_amber_spore_etiquette',
        title: '紫伞菌屋的无币礼俗',
        hudTrackerSummaryZh: '收起金币袋以温和孢子手势向蕈人长老致意',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -118.0, z: -194.0 },
        npcSpeaker: '蕈人育苗长老普洛斯',
        propKind: 'shrine',
        onSiteVenueId: 'hollow_violet_mushroom_cluster',
        sceneText: '镂空巨型紫伞菌屋群落流淌着青蓝微光。一名外地行商刚掏出金币袋便引得蕈人守卫菌伞泛起警戒紫芒；育苗长老普洛斯向你散出一圈暖琥珀孢子涟漪探询来意。',
        collapsibleJournalZh: '蕈人依靠四色孢子韵律交流：暖琥珀涟漪代表善意接纳，青蓝脉动代表共生互助。收妥刺耳金属物，垂掌回应温和手势，方知公社培育圃正渴求地表活泉水与向阳花种。',
        choices: [
          {
            id: 'v19_q12_s1_c1_insight_stow_coins_mirror_amber_gesture',
            label: '立即解下金属钱袋收入行囊深处，双手轻拢模仿暖琥珀孢子涟漪静默致礼。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q12_s2_gather_surface_spring_and_sunbloom_seeds',
            setWorldFlags: ['v19_q12_started', 'v19_q12_spore_etiquette_honored'],
            factionDeltas: { emerald_circle_druids: 12 },
            xpReward: 120,
            goldReward: 35,
            itemRewardId: 'potion_calm_spore_incense_drop',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '长老菌伞漾开喜悦青蓝柔光，赠你一粒宁神定心丸，并以孢子幻象示知急需地表山泉水与稀有草木花种。',
            failOutcomeText: '收起钱袋静立片刻后，蕈人守卫放下戒备，长老示意愿以灵蕈秘酿交换地表清泉与花种。'
          },
          {
            id: 'v19_q12_s1_c2_nature_understand_hyphae_mineral_sensitivity',
            label: '认出幼苗菌丝畏惧重金属铜臭，主动退至苔径外围以草木清气沟通。',
            skill: '自然',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q12_s2_gather_surface_spring_and_sunbloom_seeds',
            setWorldFlags: ['v19_q12_started', 'v19_q12_spore_etiquette_honored'],
            factionDeltas: { emerald_circle_druids: 14 },
            xpReward: 125,
            goldReward: 35,
            itemRewardId: 'potion_calm_spore_incense_drop',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '普洛斯长老欣然散出共生青光，托你回地表取山泉净水与花种来培育圃易物。',
            failOutcomeText: '你退离幼苗畦面展现善意，获准以山泉与花种与公社公平易物。'
          },
          {
            id: 'v19_q12_s1_c3_persuade_guide_merchant_away_peacefully',
            label: '顺手劝退那名不知礼俗乱晃金币的外地行商（行商感激塞你一笔引路谢礼）。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q12_s2_gather_surface_spring_and_sunbloom_seeds',
            setWorldFlags: ['v19_q12_started', 'v19_q12_spore_etiquette_honored'],
            factionDeltas: { emerald_circle_druids: 10, wayfarer_guild: 8 },
            xpReward: 120,
            goldReward: 40,
            itemRewardId: 'potion_calm_spore_incense_drop',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '行商免受驱逐连声道谢奉上跑腿费，蕈人长老亦向你敞开易物之谊，请取地表山泉与花种前来。',
            failOutcomeText: '化解误会后，你记下蕈人公社所需的地表山泉水与稀有花种清单。'
          }
        ]
      },
      {
        id: 'v19_q12_s2_gather_surface_spring_and_sunbloom_seeds',
        title: '山泉净水与树洞花种',
        hudTrackerSummaryZh: '携地表清冽山泉水与稀有草木花种重返菌林',
        settlementId: 'emerald_druid_grove',
        worldPos: { x: -72.0, z: 166.0 },
        npcSpeaker: '翠环守泉学徒菲奥娜',
        propKind: 'well',
        onSiteVenueId: 'solvent_mountain_spring_water',
        sceneText: '重返地表翡翠林地飞瀑泉眼，清冽山泉叮咚注入陶瓮。古橡树洞旁条纹花栗鼠正捧着松果张望，树洞苔窝边散落着饱满的向阳稀有花种与湿润腐殖橡木屑。',
        collapsibleJournalZh: '与花栗鼠分享两颗野榛果，便可取走几粒多余的树洞稀有花种而不夺其冬粮；再灌满两陶瓮未受矿渣污染的高山活泉水，正是蕈人培育发光苔藓的无价甘霖。',
        choices: [
          {
            id: 'v19_q12_s2_c1_nature_draw_spring_and_trade_hazelnut_for_seeds',
            label: '留两颗榛果给树洞花栗鼠换取稀有花种，再灌满两陶瓮高山清冽活泉水。',
            skill: '自然',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q12_s3_barter_at_luminescent_moss_nursery',
            setWorldFlags: ['v19_q12_spring_and_seeds_ready'],
            factionDeltas: { emerald_circle_druids: 12 },
            xpReward: 135,
            goldReward: 45,
            itemRewardId: 'rare_sunbloom_flower_seed',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '花栗鼠欢快抱走榛果，把最饱满的树洞稀有花种推到你掌心，山泉与湿润腐殖木屑亦备齐！',
            failOutcomeText: '菲奥娜分你一包洁净草木花种与两瓮山泉水，足供地下易物之用。'
          },
          {
            id: 'v19_q12_s2_c2_survival_pack_rotted_oak_humus_moist',
            label: '用大荷叶包裹古橡根畔的湿润腐殖木屑团连同山泉花种一并保鲜运往地底。',
            skill: '生存',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q12_s3_barter_at_luminescent_moss_nursery',
            setWorldFlags: ['v19_q12_spring_and_seeds_ready', 'v19_q12_oak_humus_packed'],
            factionDeltas: { emerald_circle_druids: 12, wayfarer_guild: 6 },
            xpReward: 140,
            goldReward: 45,
            itemRewardId: 'rare_sunbloom_flower_seed',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '湿润腐殖木屑清香松软，正是小走路菇最爱的零嘴！你背起陶瓮重返地下孢子森林。',
            failOutcomeText: '山泉净水、花种与腐殖木屑妥善封存，动身返回地下蕈人公社。'
          },
          {
            id: 'v19_q12_s2_c3_investigation_filter_purest_headwater',
            label: '攀至瀑布源头取含氧最丰的冷泉水封瓮，确保发光苔藓一浇即活。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q12_s3_barter_at_luminescent_moss_nursery',
            setWorldFlags: ['v19_q12_spring_and_seeds_ready'],
            factionDeltas: { emerald_circle_druids: 10 },
            xpReward: 135,
            goldReward: 40,
            itemRewardId: 'rare_sunbloom_flower_seed',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '源头活泉甘甜凛冽，配齐稀有花种后径赴地下发光苔藓培育圃。',
            failOutcomeText: '装妥清泉与花种，顺利回到地下孢子公社。'
          }
        ]
      },
      {
        id: 'v19_q12_s3_barter_at_luminescent_moss_nursery',
        title: '发光苔藓圃的以物易物',
        hudTrackerSummaryZh: '在发光苔藓圃以清泉花种易物换取灵蕈药酒',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -115.0, z: -190.0 },
        npcSpeaker: '蕈人育苗长老普洛斯',
        propKind: 'herb_rack',
        onSiteVenueId: 'luminescent_moss_nursery_terrace',
        sceneText: '暗河渗泉发光苔藓培育圃层层叠叠如微光梯田。你将地表山泉净水徐徐浇入干涸苗床并播下草木花种，整片苔畦瞬间漾起梦幻般的青翠荧光海浪！',
        collapsibleJournalZh: '不涉分毫铜臭，一瓮活泉换一坛良药。普洛斯长老双手捧出以深层灵芝菌髓与暗河冷露慢酿的《地下荧光灵蕈药酒》，饮之祛湿御瘴、神清气朗。',
        choices: [
          {
            id: 'v19_q12_s3_c1_nature_water_moss_terrace_receive_tonic',
            label: '亲手以地表活泉润泽三层发光苔畦，郑重接过蕈人长老回赠的荧光灵蕈药酒！',
            skill: '自然',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q12_s4_bond_mini_walking_shroom_companion',
            setWorldFlags: ['v19_q12_myconid_tonic_bartered'],
            factionDeltas: { emerald_circle_druids: 14 },
            xpReward: 155,
            goldReward: 55,
            itemRewardId: 'v19_spirit_09_labyrinth_myconid_tonic_liquor',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '新播花种与发光苔共生吐芽，长老奉上珍酿地下荧光灵蕈药酒，脚边更传来啪嗒啪嗒的小短腿脚步声！',
            failOutcomeText: '清泉与花种悉数交付，长老欣然回赠一坛地下荧光灵蕈药酒。'
          },
          {
            id: 'v19_q12_s3_c2_medicine_exchange_spore_herbal_craft',
            label: '在青石研磨台旁与药师蕈人切磋冷萃药理，获授灵蕈药酒与净瘴菌干。',
            skill: '医术',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q12_s4_bond_mini_walking_shroom_companion',
            setWorldFlags: ['v19_q12_myconid_tonic_bartered'],
            factionDeltas: { emerald_circle_druids: 14, sunken_bell_abbey: 6 },
            xpReward: 160,
            goldReward: 55,
            itemRewardId: 'v19_spirit_09_labyrinth_myconid_tonic_liquor',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '药酒入口清润回甘、通体舒泰，连培育圃边观望的一株小走路菇都好奇凑到了你靴边！',
            failOutcomeText: '易物圆满达成，地下荧光灵蕈药酒已稳妥收好。'
          },
          {
            id: 'v19_q12_s3_c3_insight_pledge_seasonal_water_barter',
            label: '与暗河栈桥商队牵线定期为公社送来山泉净水，换得地上药铺代销厚酬。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q12_s4_bond_mini_walking_shroom_companion',
            setWorldFlags: ['v19_q12_myconid_tonic_bartered'],
            factionDeltas: { emerald_circle_druids: 12, wayfarer_guild: 10 },
            xpReward: 155,
            goldReward: 60,
            itemRewardId: 'v19_spirit_09_labyrinth_myconid_tonic_liquor',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '地上药师愿出高价求购你易物所得的余量菌草，蕈人公社亦视你为永久挚友！',
            failOutcomeText: '共生易物渠道正式打通，你获赠地下荧光灵蕈药酒。'
          }
        ]
      },
      {
        id: 'v19_q12_s4_bond_mini_walking_shroom_companion',
        title: '抱靴筒的小走路菇旅伴',
        hudTrackerSummaryZh: '投喂湿润腐殖木屑与小走路菇结为随行萌宠',
        settlementId: 'myconid_sunken_grotto',
        worldPos: { x: -116.0, z: -192.0 },
        npcSpeaker: '小走路菇“伞伞”与育苗长老',
        propKind: 'mushroom',
        onSiteVenueId: 'mini_walking_shroom',
        sceneText: '一株头顶圆润红白斑点伞盖的小走路菇闻到你行囊里的古橡腐殖木屑香，迈着两只白胖菌柄小短腿啪嗒跑来，仰头晃动菌伞抱住你的靴筒不肯撒手！',
        collapsibleJournalZh: '小走路菇性情温顺好奇，最爱湿润腐殖木屑团，随行途中还会从岩缝里替主人刨出带露药草与黑松露。长老散出祝福青光，允准这株小家伙随你去看地表阳光。',
        choices: [
          {
            id: 'v19_q12_s4_c1_animal_handling_feed_humus_adopt_shroom',
            label: '蹲下喂它一团湿润腐殖橡木屑并轻拍圆菌伞，正式与小走路菇结伴同行！',
            skill: '驯兽',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_12_completed', 'pet_mini_walking_shroom_bonded'],
            factionDeltas: { emerald_circle_druids: 20 },
            xpReward: 210,
            goldReward: 105,
            itemRewardId: 'mini_walking_shroom',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '小走路菇开心地原地转了个圈，啪嗒啪嗒跟上队伍（随行萌宠小走路菇正式结伴，地上药师亦奉上菌药代采酬金）！',
            failOutcomeText: '小走路菇吃完木屑欢快跟定你，正式成为你的随行萌宠伙伴！'
          },
          {
            id: 'v19_q12_s4_c2_nature_receive_verdigris_spore_dye_gift',
            label: '接纳小走路菇刨出相赠的薄荷青荧光苔粉，炼得一盅铜绿薄荷青染膏！',
            skill: '自然',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_12_completed', 'pet_mini_walking_shroom_bonded'],
            factionDeltas: { emerald_circle_druids: 18, wayfarer_guild: 10 },
            xpReward: 210,
            goldReward: 105,
            itemRewardId: 'dye_verdigris_mint',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '小走路菇蹦跳入队，还献上一盅色泽清透罕见的铜绿薄荷青染膏！',
            failOutcomeText: '小走路菇欣然随行，你获赠铜绿薄荷青染膏与地上药行酬银。'
          },
          {
            id: 'v19_q12_s4_c3_performance_chime_crystal_glockenspiel_harmony',
            label: '轻敲洞壁星晶石笋与孢子脉动合鸣，获长老回赠一架地下星晶钟琴！',
            skill: '表演',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_12_completed', 'pet_mini_walking_shroom_bonded'],
            factionDeltas: { emerald_circle_druids: 18, starfall_arcanists: 10 },
            xpReward: 220,
            goldReward: 100,
            itemRewardId: 'crystal_glockenspiel',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '清澈如冰泉滴落的钟琴泛音令满林荧光齐舞，长老赠你地下星晶钟琴，小走路菇亦蹦跳跟上你的脚步！',
            failOutcomeText: '小走路菇与地下星晶钟琴一并入囊，无币孢子林之行圆满收官。'
          }
        ]
      }
    ]
  }
,
  {
    id: 'quest_v19_13_deepwell_dwarves_geothermal_mithril',
    name: '《深井矮人的地热山铜》',
    nameEn: 'Geothermal Mithril and Orichalcum of the Deepwell Dwarves',
    icon: 'icon_anvil',
    regionId: 'duergar_underdark_foundry',
    factionId: 'wayfarer_guild',
    recommendedLevel: 4,
    tags: ['v19_lifestyle', 'deepwell_dwarves', 'rust_mite_cleanup', 'geothermal_1620c', 'mithril_alloy'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'quest_v19_04_blast_furnace_azure_edge',
      'chain_copperanvil_schism'
    ],
    yieldsExhibitIds: [],
    settlementRoute: ['duergar_underdark_foundry', 'travertine_hot_springs', 'duergar_underdark_foundry'],
    unlocksSystemFeature: 'geothermal_1620c_mithril_smelting',
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    lore: '协助灰须深井矮人矿业行会清理废矿道啃食铁轨的噬铁小甲虫，采出深井秘银原矿，开启 1620°C 地热魔晶熔炉浇铸深井秘银轻甲合金锭与山铜锭。',
    collapsibleChronicleZh: '普通木炭高炉最高止步于 1380°C 钢铁温区，唯有深入地下灰须地热蒸汽矿轨中转站，替深井矮人肃清废矿道成群啃噬钢轨的噬铁小甲虫、凿下银星闪烁的深井秘银晶脉，再扳开矮人矿站地热熔炉的玄武岩岩浆气阀催升至 1620°C 极高温区，方能将高熔点秘银与山铜熔铸成轻若鸿毛、坚不可摧的合金宝锭。',
    questRewardSummary: {
      totalGoldGp: 335,
      rewardItemIds: [
        'face_dwarf_furnace_brass_goggles',
        'tactical_deepwell_black_powder_charge',
        'cloak_dwarf_prospector_ore_basket',
        'ingot_deepwell_mithril_alloy',
        'ingot_mantle_orichalcum',
        'upper_dwarf_guildhall_banquet_doublet'
      ]
    },
    crossQuestHooks: [
      {
        sourceChainId: 'quest_v19_04_blast_furnace_azure_edge',
        requiredFlag: 'azure_fine_steel_blade_forged',
        targetStageId: 'v19_q13_s3_open_1620c_geothermal_magma_valve',
        dcDelta: -2,
        note: '你已精通地面高炉炼钢控温，上手地热熔炉气阀游刃有余。'
      }
    ],
    startStageId: 'v19_q13_s1_report_to_geothermal_rail_junction',
    stages: [
      {
        id: 'v19_q13_s1_report_to_geothermal_rail_junction',
        title: '蒸汽矿轨站的断轨急报',
        hudTrackerSummaryZh: '赴地热蒸汽矿轨站接下废矿道清障委托',
        settlementId: 'duergar_underdark_foundry',
        worldPos: { x: -234.0, z: -258.0 },
        npcSpeaker: '灰须矿长巴林德',
        propKind: 'wagon',
        onSiteVenueId: 'geothermal_steam_rail_junction',
        sceneText: '灰须地热蒸汽矿轨中转站白汽蒸腾，矿车巡逻队停在断轨前。矿长巴林德敲着被啃成蜂窝状的旧道钉叹道：三号深井废巷钻出一窝噬铁小甲虫，连秘银掌子面都被堵死了！',
        collapsibleJournalZh: '灰须深井矮人矿业行会靠矿轨运输深层秘银与无烟煤。进废巷前戴妥铜砧熔炉防溅黄铜护目镜防铁屑迷眼，清净虫患即可共享行会的地热极高温熔炉。',
        choices: [
          {
            id: 'v19_q13_s1_c1_investigation_examine_corroded_rail_spikes',
            label: '查验道钉酸蚀齿痕辨明噬铁小甲虫畏惧硫磺强碱，领受护目镜入井清障。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q13_s2_clear_mine_shaft_rust_mites',
            setWorldFlags: ['v19_q13_started', 'v19_q13_rust_mite_weakness_known'],
            factionDeltas: { copperanvil_dwarves: 10, wayfarer_guild: 6 },
            xpReward: 135,
            goldReward: 45,
            itemRewardId: 'face_dwarf_furnace_brass_goggles',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '巴林德赞你博物多闻，赠你一副防溅黄铜护目镜与白垩粉，指引你顺三号支轨深入废矿道！',
            failOutcomeText: '戴妥巴林德配发的黄铜护目镜，提镐步入三号废矿道。'
          },
          {
            id: 'v19_q13_s1_c2_dwarf_guild_salute_borrow_smelter',
            label: '按矮人矿工规矩以镐柄顿地三声致礼，约定清完虫患借用 1620°C 地热炉。',
            skill: null,
            dc: null,
            requiredTag: '[盾矮人]',
            nextStageId: 'v19_q13_s2_clear_mine_shaft_rust_mites',
            setWorldFlags: ['v19_q13_started', 'v19_q13_smelter_access_promised'],
            factionDeltas: { copperanvil_dwarves: 15 },
            xpReward: 140,
            goldReward: 50,
            itemRewardId: 'face_dwarf_furnace_brass_goggles',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '巴林德豪爽拍胸允诺地热主炉任你开火，当场送上黄铜护目镜与开山火药助阵！',
            failOutcomeText: '巴林德爽快答应借炉，递上黄铜护目镜送你入巷。'
          },
          {
            id: 'v19_q13_s1_c3_persuade_negotiate_mithril_ore_share',
            label: '与矿业行会谈妥三七分成协议：清通轨道后掌子面头筐秘银原矿归你亲炼。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q13_s2_clear_mine_shaft_rust_mites',
            setWorldFlags: ['v19_q13_started', 'v19_q13_smelter_access_promised'],
            factionDeltas: { copperanvil_dwarves: 10, wayfarer_guild: 10 },
            xpReward: 135,
            goldReward: 45,
            itemRewardId: 'face_dwarf_furnace_brass_goggles',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '契据当面拍定，巴林德赠你黄铜护目镜，领你推开三号废矿道铁栅门！',
            failOutcomeText: '分成约定达成，戴好黄铜护目镜进入废矿道除虫采矿。'
          }
        ]
      },
      {
        id: 'v19_q13_s2_clear_mine_shaft_rust_mites',
        title: '废矿除虫与深井秘银脉',
        hudTrackerSummaryZh: '清理废矿道噬铁小甲虫并采掘深井秘银矿',
        settlementId: 'duergar_underdark_foundry',
        worldPos: { x: -241.0, z: -265.0 },
        npcSpeaker: '废弃矿道噬铁小甲虫群',
        propKind: 'ore_vein',
        onSiteVenueId: 'vein_deepwell_mithril',
        sceneText: '废矿道尽头闪烁着银白星辉的深井秘银晶脉，五六只褐壳尖颚的废弃矿道噬铁小甲虫正嘎吱啃咬翻倒的铁矿车，听见脚步声齐刷刷弹起扑来！',
        collapsibleJournalZh: '噬铁小甲虫唾液能锈蚀普通熟铁，宜用石槌木棒或爆裂火药速战速决；清净虫窝后以秘银重镐顺石英晶簇采掘，便可收获纯净的深井秘银原矿。',
        choices: [
          {
            id: 'v19_q13_s2_c1_combat_crush_rust_mites_mine_mithril',
            label: '避开酸液口器迅速扫荡噬铁小甲虫群，挥镐凿满整篓深井秘银晶矿！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v19_q13_s3_open_1620c_geothermal_magma_valve',
            setWorldFlags: ['v19_q13_rust_mites_cleared', 'v19_q13_mithril_vein_mined'],
            factionDeltas: { copperanvil_dwarves: 14, border_wardens: 6 },
            xpReward: 170,
            goldReward: 65,
            itemRewardId: 'tactical_deepwell_black_powder_charge',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['mine_shaft_rust_mite', 'mine_shaft_rust_mite'],
            outcomeText: '噬铁小甲虫尽数伏诛！你从晶壁凿下银光熠熠的深井秘银原矿，并在矿车底拾得一包完好的深井开山黑火药包！'
          },
          {
            id: 'v19_q13_s2_c2_sleight_lure_with_scrap_iron_blast',
            label: '抛出一堆废铁钉聚拢甲虫群，引燃小药包一举震翻虫群并无损剥离秘银脉！',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q13_s3_open_1620c_geothermal_magma_valve',
            setWorldFlags: ['v19_q13_rust_mites_cleared', 'v19_q13_mithril_vein_mined'],
            factionDeltas: { copperanvil_dwarves: 14, wayfarer_guild: 8 },
            xpReward: 170,
            goldReward: 65,
            itemRewardId: 'tactical_deepwell_black_powder_charge',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '闷响过后虫群尽数震晕清出，震松的岩壁更露出整条月华般的深井秘银富矿芯！',
            failOutcomeText: '余虫扑上被你挥锤击溃，深井秘银原矿顺利装满矿车。'
          },
          {
            id: 'v19_q13_s2_c3_athletics_push_minecart_ram_clear',
            label: '猛推重型包石矿车顺坡碾散虫阵，抢挖头等秘银晶簇与伴生山铜碎矿！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q13_s3_open_1620c_geothermal_magma_valve',
            setWorldFlags: ['v19_q13_rust_mites_cleared', 'v19_q13_mithril_vein_mined'],
            factionDeltas: { copperanvil_dwarves: 16 },
            xpReward: 175,
            goldReward: 70,
            itemRewardId: 'tactical_deepwell_black_powder_charge',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '矿轨贯通无阻，满载深井秘银原矿与伴生山铜砂的矿车一路滑向地热熔炉厅！',
            failOutcomeText: '清净残余噬铁甲虫后采足秘银原矿，推车直奔地热熔炉。'
          }
        ]
      },
      {
        id: 'v19_q13_s3_open_1620c_geothermal_magma_valve',
        title: '千六百二十度地热开阀',
        hudTrackerSummaryZh: '开启地热气阀将熔炉升至1620度极高温区',
        settlementId: 'travertine_hot_springs',
        worldPos: { x: -228.0, z: -248.0 },
        npcSpeaker: '地热司炉长布隆',
        propKind: 'furnace',
        onSiteVenueId: 'dwarven_geothermal_smelter',
        sceneText: '地下黑铁熔炉修械铺深处矗立着直通地幔裂隙的矮人矿站地热熔炉。司炉长布隆指向三道玄武岩压力轮阀：唯有引地热魔晶焰催升至 1620°C 蓝白极高温区，秘银方能化液！',
        collapsibleJournalZh: '1620°C 极高温区远超凡俗炭火极限，须依序旋开主地热火道与魔晶增氧副阀，保持气压表不越红线，蓝白炽焰一现便可投入秘银晶矿与天然硼砂。',
        choices: [
          {
            id: 'v19_q13_s3_c1_athletics_crank_basalt_geothermal_valves',
            label: '戴厚皮手套全力扳开三道玄武岩地脉轮阀，将炉膛精准顶上 1620°C 蓝白焰区！',
            skill: '运动',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q13_s4_cast_deepwell_mithril_and_orichalcum',
            setWorldFlags: ['v19_q13_1620c_geothermal_active'],
            factionDeltas: { copperanvil_dwarves: 14 },
            xpReward: 175,
            goldReward: 70,
            itemRewardId: 'cloak_dwarf_prospector_ore_basket',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '地脉轰鸣间蓝白魔晶焰冲腾而起，水银铜表稳稳指向 1620°C！布隆赠你一只铁箍竹篾矿石背篓助威！',
            failOutcomeText: '布隆协力稳住泄压阀，炉膛顺利跃上 1620°C 极高温区。'
          },
          {
            id: 'v19_q13_s3_c2_arcana_harmonize_mana_crystal_vent',
            label: '调谐炉底魔晶导热阵列均衡火舌，令 1620°C 蓝白焰如静水般温顺抱裹坩埚。',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q13_s4_cast_deepwell_mithril_and_orichalcum',
            setWorldFlags: ['v19_q13_1620c_geothermal_active', 'v19_q13_zero_loss_crucible'],
            factionDeltas: { starfall_arcanists: 10, copperanvil_dwarves: 12 },
            xpReward: 180,
            goldReward: 75,
            itemRewardId: 'cloak_dwarf_prospector_ore_basket',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '无半丝热力外泄，钨金坩埚内的深井秘银原矿迅速融成星河般璀璨的银液！',
            failOutcomeText: '导热阵顺利激活，1620°C 极高温熔炉已将秘银原矿彻底熔融。'
          },
          {
            id: 'v19_q13_s3_c3_investigation_balance_steam_pressure_gauge',
            label: '紧盯蒸汽压力铜表分段泄压稳火，确保极高温熔炼全程安全无虞。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q13_s4_cast_deepwell_mithril_and_orichalcum',
            setWorldFlags: ['v19_q13_1620c_geothermal_active'],
            factionDeltas: { copperanvil_dwarves: 14 },
            xpReward: 175,
            goldReward: 70,
            itemRewardId: 'cloak_dwarf_prospector_ore_basket',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '指针稳如磐石锁在 1620°C，秘银原矿与助熔硼砂已化作澄净镜面银流！',
            failOutcomeText: '气压校准完毕，秘银钢液已在坩埚内翻滚待铸。'
          }
        ]
      },
      {
        id: 'v19_q13_s4_cast_deepwell_mithril_and_orichalcum',
        title: '出炉秘银与神代山铜锭',
        hudTrackerSummaryZh: '合炼秘银原矿与硼砂浇铸深井秘银合金锭',
        settlementId: 'duergar_underdark_foundry',
        worldPos: { x: -234.0, z: -258.0 },
        npcSpeaker: '灰须矿长巴林德与司炉长布隆',
        propKind: 'anvil',
        onSiteVenueId: 'dwarven_geothermal_smelter',
        sceneText: '蓝白炉光映亮整座地下石厅。你将 1620°C 秘银合金液徐徐倾入寒铁锭模，银辉凝结间轻若羽翎而坚逾精钢，满堂深井矮人举起麦酒锡杯高声欢呼！',
        collapsibleJournalZh: '深井秘银轻甲合金锭既保留了秘银的灵巧导魔性，又兼具精钢韧度；伴生熔出的神代山铜重铸锭更泛着日冕金红宝光，皆为宗师级甲胄兵刃的稀世母材。',
        choices: [
          {
            id: 'v19_q13_s4_c1_sleight_cast_flawless_mithril_alloy_ingot',
            label: '撒入天然硼砂净面并平稳浇铸，起出银星流转的深井秘银轻甲合金锭！',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_13_completed', 'deepwell_mithril_alloy_cast'],
            factionDeltas: { copperanvil_dwarves: 22, wayfarer_guild: 12 },
            xpReward: 240,
            goldReward: 145,
            itemRewardId: 'ingot_deepwell_mithril_alloy',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '脱模的深井秘银轻甲合金锭托在掌中轻盈温润、敲击清越如钟，巴林德矿长如约奉上工酬与秘银宝锭！',
            failOutcomeText: '秘银合金锭顺利凝固出模，连同行会工酬一并交予你收妥。'
          },
          {
            id: 'v19_q13_s4_c2_arcana_co_smelt_mantle_orichalcum_ingot',
            label: '趁 1620°C 余温将伴生山铜砂一并合炼提纯，铸出神代山铜重铸锭！',
            skill: '奥术',
            dc: 13,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_13_completed', 'deepwell_mithril_alloy_cast', 'orichalcum_ingot_cast'],
            factionDeltas: { copperanvil_dwarves: 20, starfall_arcanists: 14 },
            xpReward: 245,
            goldReward: 150,
            itemRewardId: 'ingot_mantle_orichalcum',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '赤金璀璨的神代山铜重铸锭出炉刹那满室生辉，深井行会奉你为外姓大司炉！',
            failOutcomeText: '山铜重铸锭与清障重金悉数到手，地热冶金大功告成。'
          },
          {
            id: 'v19_q13_s4_c3_persuade_feast_with_deepwell_miners',
            label: '与矿工弟兄共庆三号矿轨重通，获赠铜砧石厅宴会金扣重锦礼袄！',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_13_completed', 'deepwell_mithril_alloy_cast'],
            factionDeltas: { copperanvil_dwarves: 24 },
            xpReward: 235,
            goldReward: 140,
            itemRewardId: 'upper_dwarf_guildhall_banquet_doublet',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '巴林德矿长亲自为你披上铜砧石厅宴会金扣重锦礼袄，深井地热熔炉自此随时为你敞开！',
            failOutcomeText: '宴席欢腾，你获赠宴会金扣重锦礼袄与丰厚矿业酬银。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_14_octagonal_dome_heirloom_lute',
    name: '《八角穹顶的传世鲁特琴》',
    nameEn: 'The Heirloom Lute Beneath the Octagonal Dome',
    icon: 'icon_crown',
    regionId: 'anchor_high_town',
    factionId: 'wayfarer_guild',
    recommendedLevel: 3,
    tags: ['v19_lifestyle', 'royal_auction_house', 'bidding_or_diplomacy', 'heirloom_lute', 'bardic_craft'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'quest_v19_03_old_fiddler_lost_spruce_bow',
      'quest_v19_02_masquerade_thirty_six_hues'
    ],
    yieldsExhibitIds: [],
    settlementRoute: ['anchor_high_town'],
    unlocksSystemFeature: 'royal_auction_vip_paddle',
    sagaThreadId: 'saga_02_wandering_bard_unfinished_sheet',
    lore: '在王都皇家八角穹顶大拍卖行领号牌验琴，既可当场举牌力压傲慢富商竞价夺宝，亦可提前探明其急需香料佳酿的隐情私下雅让，将古董名琴迎回知音之手。',
    collapsibleChronicleZh: '皇家八角穹顶大拍卖行压轴拍品乃一把百年星檀梨木鲁特名琴。香料巨贾范德尔虽不通音律，却欲拍去挂在书房充门面。亲赴竞拍席领受鎏金号牌证，在茶歇回廊摸清他正愁无上等佳酿香料款待海事贵客的软肋，便能以智取雅让或堂堂正正举牌竞价将传世名琴收入囊中。',
    questRewardSummary: {
      totalGoldGp: 290,
      rewardItemIds: [
        'auction_bidder_ivory_paddle',
        'antique_estate_appraisal_scroll',
        'ms_pearwood_archlute',
        'oak_lute',
        'pearwood_pipa',
        'upper_troupe_troubadour_tailcoat'
      ]
    },
    crossQuestHooks: [
      {
        sourceChainId: 'quest_v19_05_cellar_noble_rot_autumn_vintage',
        requiredFlag: 'noble_rot_banquet_charter_signed',
        targetStageId: 'v19_q14_s3_bidding_duel_or_courteous_yield',
        dcDelta: -3,
        note: '你手握迎宾楼头牌贵腐秋酿配额，富商范德尔一听便甘愿收牌让琴。'
      }
    ],
    startStageId: 'v19_q14_s1_claim_ivory_paddle_at_auction_house',
    stages: [
      {
        id: 'v19_q14_s1_claim_ivory_paddle_at_auction_house',
        title: '八角穹顶领牌验名琴',
        hudTrackerSummaryZh: '赴王都八角穹顶大拍卖行领号牌查验名琴',
        settlementId: 'anchor_high_town',
        worldPos: { x: 168.0, z: -89.0 },
        npcSpeaker: '首席拍卖师格温妮丝',
        propKind: 'lectern',
        onSiteVenueId: 'grand_domed_auction_house',
        sceneText: '皇家八角穹顶大拍卖行高窗洒下金色光柱，红丝绒展台中央静卧着一把玫瑰花窗雕纹的百年星檀梨木鲁特琴。首席拍卖师格温妮丝核过资信，递给你一枚鎏金竞拍号牌。',
        collapsibleJournalZh: '凡入皇家大拍卖行竞拍孤品，皆须当面核验保证金领受竞拍席鎏金号牌证，并可在预展一刻钟内隔栏细察漆面断纹与琴腹标签真伪。',
        choices: [
          {
            id: 'v19_q14_s1_c1_investigation_verify_rosette_maker_seal',
            label: '透过音孔玫瑰雕花斜视琴腹火印，确证系百年前宫廷制琴宗师真迹。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q14_s2_probe_arrogant_merchant_preference',
            setWorldFlags: ['v19_q14_started', 'v19_q14_paddle_claimed'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 125,
            goldReward: 40,
            itemRewardId: 'auction_bidder_ivory_paddle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '琴腹松木音梁历经百年干透轻盈，确属无价真品！你收妥竞拍席鎏金号牌证，却见前排富商范德尔正傲慢扬言势在必得。',
            failOutcomeText: '领妥鎏金竞拍号牌证入席，注意到前排富商范德尔正蓄意抬价。'
          },
          {
            id: 'v19_q14_s1_c2_bard_pluck_harmonic_overtone_test',
            label: '经拍卖师允准轻触十二品自然泛音，一听便知琴颈毫厘未变形。',
            skill: null,
            dc: null,
            requiredTag: '[吟游诗人]',
            nextStageId: 'v19_q14_s2_probe_arrogant_merchant_preference',
            setWorldFlags: ['v19_q14_started', 'v19_q14_paddle_claimed', 'v19_q14_bard_proven'],
            factionDeltas: { wayfarer_guild: 14 },
            xpReward: 130,
            goldReward: 45,
            itemRewardId: 'auction_bidder_ivory_paddle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '一声泛音清透如秋夜星落，格温妮丝拍卖师暗暗点头，盼这把名琴能归于真正懂琴之人！',
            failOutcomeText: '领受鎏金号牌入座，准备应对前排富商的竞价挑战。'
          },
          {
            id: 'v19_q14_s1_c3_persuade_befriend_chief_auctioneer',
            label: '向格温妮丝请教拍场举牌加价规程，获知同场竞买人的牌路习惯。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q14_s2_probe_arrogant_merchant_preference',
            setWorldFlags: ['v19_q14_started', 'v19_q14_paddle_claimed'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 125,
            goldReward: 40,
            itemRewardId: 'auction_bidder_ivory_paddle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '格温妮丝低声提醒：七号牌富商范德尔最爱虚荣斗气，去茶歇回廊探探他的底细或有奇效。',
            failOutcomeText: '拿稳鎏金号牌步入茶歇回廊，先摸清主要竞争对手的底牌。'
          }
        ]
      },
      {
        id: 'v19_q14_s2_probe_arrogant_merchant_preference',
        title: '茶歇回廊探富商软肋',
        hudTrackerSummaryZh: '在茶歇回廊探明傲慢富商真正渴求的藏品',
        settlementId: 'anchor_high_town',
        worldPos: { x: 169.0, z: -88.0 },
        npcSpeaker: '香料富商范德尔与随从管家',
        propKind: 'goblet',
        onSiteVenueId: 'grand_domed_auction_house',
        sceneText: '八角回廊茶歇席上，穿金戴银的富商范德尔正低声训斥管家：今晚宴请海事总督既没买到南洋真珠香料，又订不到贵腐御酒，只好拍把古琴摆在厅堂撑场面！',
        collapsibleJournalZh: '原来范德尔根本不通丝竹，买琴只为晚宴撑门面。只要投其所好解他晚宴体面之急，或看准他现金已押在早场海贸船货上的资金上限，便能从容制胜。',
        choices: [
          {
            id: 'v19_q14_s2_c1_insight_discern_banquet_face_anxiety',
            label: '听出范德尔实为晚宴缺压轴珍品发愁，记下以海珠佳酿换他让牌之策。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q14_s3_bidding_duel_or_courteous_yield',
            setWorldFlags: ['v19_q14_merchant_preference_known'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 145,
            goldReward: 50,
            itemRewardId: 'antique_estate_appraisal_scroll',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你彻底摸透范德尔的心思，还顺带替邻座老藏家掌眼真伪获赠一卷孤品遗物官鉴证书！',
            failOutcomeText: '虽未听全细节，你也看出范德尔并非真心爱琴，心里有了竞价底数。'
          },
          {
            id: 'v19_q14_s2_c2_perception_spot_escrow_credit_limit',
            label: '瞥见管家账折上早场已耗去八成托管金，算准范德尔的最高心理封顶价。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q14_s3_bidding_duel_or_courteous_yield',
            setWorldFlags: ['v19_q14_merchant_cap_known'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 145,
            goldReward: 55,
            itemRewardId: 'antique_estate_appraisal_scroll',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '他账面余银不过三百出头，只要卡在临界点果断加价一槌，他必不敢硬接！',
            failOutcomeText: '估算清对方资金余量后，铜铃响起，压轴竞拍正式开场。'
          },
          {
            id: 'v19_q14_s2_c3_persuade_chat_butler_about_admiral_taste',
            label: '借敬茶与管家闲聊，得知海事总督最烦附庸风雅、反倒偏爱航海轶闻。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q14_s3_bidding_duel_or_courteous_yield',
            setWorldFlags: ['v19_q14_merchant_preference_known'],
            factionDeltas: { wayfarer_guild: 10 },
            xpReward: 140,
            goldReward: 50,
            itemRewardId: 'antique_estate_appraisal_scroll',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '一条足以令范德尔主动收牌的妙计已成竹在胸，压轴铜锣敲响了！',
            failOutcomeText: '铜锣声响彻八角穹顶，众人纷纷回席准备压轴竞价。'
          }
        ]
      },
      {
        id: 'v19_q14_s3_bidding_duel_or_courteous_yield',
        title: '穹顶落槌与私下雅让',
        hudTrackerSummaryZh: '在穹顶竞拍席举牌竞价或私下雅让拍下名琴',
        settlementId: 'anchor_high_town',
        worldPos: { x: 168.0, z: -89.0 },
        npcSpeaker: '首席拍卖师格温妮丝与富商范德尔',
        propKind: 'lectern',
        onSiteVenueId: 'grand_domed_auction_house',
        sceneText: '压轴鲁特名琴登台，范德尔连举三次七号金牌将叫价推高，斜睨全场洋洋自得。格温妮丝高举紫檀木槌高呼“第二次报数”——抉择就在呼吸之间！',
        collapsibleJournalZh: '拍场如战场：既可以游说私下点破海事总督真正喜好、许诺为他晚宴献演助兴换他体面收牌省下大笔竞拍金；亦可在他资金临界点雷霆举牌一槌定音！',
        choices: [
          {
            id: 'v19_q14_s3_c1_persuade_private_yield_banquet_encore',
            label: '侧身低语愿携此琴亲赴他今晚总督宴席免费弹唱助兴，换他停牌成人之美！',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q14_s4_tune_heirloom_lute_under_skylight',
            setWorldFlags: ['v19_q14_heirloom_lute_won', 'v19_q14_diplomatic_yield_success'],
            factionDeltas: { wayfarer_guild: 16 },
            xpReward: 170,
            goldReward: 70,
            itemRewardId: 'ms_pearwood_archlute',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '范德尔眼睛一亮：有真琴师现场献奏远胜死摆件！他当即微笑垂牌，你以超值底价一槌拍下传世宫廷鲁特名琴，范德尔还提前付了晚宴润笔金！',
            failOutcomeText: '范德尔犹豫慢了半拍，你趁机果断举牌，木槌落下成功拍得名琴！'
          },
          {
            id: 'v19_q14_s3_c2_intimidation_confident_jump_bid_hammer',
            label: '卡准范德尔资金上限毫不犹豫高举鎏金号牌跳叫一口整价，气势压垮对手！',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q14_s4_tune_heirloom_lute_under_skylight',
            setWorldFlags: ['v19_q14_heirloom_lute_won'],
            factionDeltas: { wayfarer_guild: 14, border_wardens: 6 },
            xpReward: 170,
            goldReward: 65,
            itemRewardId: 'ms_pearwood_archlute',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '范德尔额头冒汗终究没敢再举七号牌！“成交！”紫檀木槌清脆落下，满堂藏家为你鼓掌喝彩！',
            failOutcomeText: '经两轮紧咬加价，范德尔率先退缩，名琴终归你手！'
          },
          {
            id: 'v19_q14_s3_c3_deception_feint_interest_in_next_lot',
            label: '假意与邻座议论海贸珍宝令范德尔留钱分心，趁读秒刹那举牌绝杀夺琴！',
            skill: '欺瞒',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q14_s4_tune_heirloom_lute_under_skylight',
            setWorldFlags: ['v19_q14_heirloom_lute_won'],
            factionDeltas: { wayfarer_guild: 14 },
            xpReward: 165,
            goldReward: 65,
            itemRewardId: 'ms_pearwood_archlute',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '范德尔生怕错过压箱海贸货而撤牌观望，格温妮丝一槌敲定，传世名琴顺利归属你名下！',
            failOutcomeText: '最后一刻加价十金稳稳压过七号牌，成功拍下传世名琴。'
          }
        ]
      },
      {
        id: 'v19_q14_s4_tune_heirloom_lute_under_skylight',
        title: '天窗光束下的百年琴音',
        hudTrackerSummaryZh: '交割琴匣在八角穹顶天窗下调音试奏名琴',
        settlementId: 'anchor_high_town',
        worldPos: { x: 168.0, z: -89.0 },
        npcSpeaker: '首席拍卖师格温妮丝与天籁制琴师奥托',
        propKind: 'lute_stand',
        onSiteVenueId: 'grand_domed_auction_house',
        sceneText: '交割台红丝绒琴匣开启，你抱起这把温润如玉的传世鲁特琴站在八角穹顶天窗光束下轻轻拨响六组复弦，醇厚泛音借穹顶声学回廊传遍半座王城！',
        collapsibleJournalZh: '宝剑赠英雄，名琴归知音。无论是圆腹鲁特琴还是梨木曲颈琵琶，自此都在你的三八度演奏栏中焕发出跨越百年的动人音色。',
        choices: [
          {
            id: 'v19_q14_s4_c1_performance_play_dome_acoustic_prelude',
            label: '借八角穹顶混响现场弹奏一曲古调前奏，令满场藏家屏息倾听打赏！',
            skill: '表演',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_14_completed', 'heirloom_archlute_resonated'],
            factionDeltas: { wayfarer_guild: 20, starfall_arcanists: 8 },
            xpReward: 220,
            goldReward: 130,
            itemRewardId: 'oak_lute',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '一曲终了掌声经久不息，拍卖行免去全部佣金退还保证余款，传世鲁特名琴正式入驻你的随身琴囊！',
            failOutcomeText: '温润琴音回荡穹顶，你携传世鲁特名琴与退还佣金潇洒离场。'
          },
          {
            id: 'v19_q14_s4_c2_sleight_exchange_pearwood_pipa_craft',
            label: '请同场观礼的制琴师奥托借名琴音梁尺寸拓图，获赠一把精制梨木曲颈琵琶！',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_14_completed', 'heirloom_archlute_resonated'],
            factionDeltas: { wayfarer_guild: 22 },
            xpReward: 225,
            goldReward: 125,
            itemRewardId: 'pearwood_pipa',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '奥托得以复原失传百年音梁图谱，激动回赠你一把大珠小珠落玉盘的梨木曲颈琵琶与厚礼！',
            failOutcomeText: '奥托拓图致谢，奉上梨木曲颈琵琶与制琴行礼金。'
          },
          {
            id: 'v19_q14_s4_c3_persuade_accept_troubadour_velvet_tailcoat',
            label: '赴范德尔晚宴弹奏一曲圆满履约，获赠吟游首席紫丝绒金绶燕尾华服！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_14_completed', 'heirloom_archlute_resonated'],
            factionDeltas: { wayfarer_guild: 22 },
            xpReward: 225,
            goldReward: 135,
            itemRewardId: 'upper_troupe_troubadour_tailcoat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '海事总督听得击节赞叹，范德尔体面大涨，重谢你整套吟游首席紫丝绒金绶燕尾华服与重金润笔！',
            failOutcomeText: '晚宴献曲宾主尽欢，你获赠吟游首席紫丝绒燕尾华服与丰厚礼金。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_15_iron_gaol_wanted_bounty_warrant',
    name: '《铁栅牢狱的悬赏通缉令》',
    nameEn: 'The Iron Warrant of the Royal Bastion Prison',
    icon: 'icon_shield',
    regionId: 'anchor_faction_keep',
    factionId: 'border_wardens',
    recommendedLevel: 3,
    tags: ['v19_lifestyle', 'royal_prison_warden', 'pastoral_hound_tracking', 'bounty_capture', 'law_and_order'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'chain_inquisitor_prisoner',
      'quest_v19_08_coaching_post_grey_eared_donkey'
    ],
    yieldsExhibitIds: [],
    settlementRoute: ['anchor_faction_keep', 'emerald_druid_grove', 'anchor_faction_keep'],
    unlocksSystemFeature: 'royal_prison_bounty_marshal',
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    lore: '亲赴王城铁栅治安牢狱典狱官案前揭下劫匪通缉铁牌与精铁手铐，携田园猎犬循气味追踪密林废炭窑窝点生擒匪首，押回牢狱当面验印领赏销案。',
    collapsibleChronicleZh: '王城治安牢狱从不靠隔空点按钮发赏——缉捕人须亲至门厅铁面典狱官木案前领受盖有火漆的通缉铁牌与精铁缉拿手铐。唤上嗅觉敏锐的随行田园猎犬循官道劫案现场的焦油靴味钻入密林废炭窑，生擒匪首“独耳巴克”押回铁栅重狱当面交割入监，方显王都法度森严。',
    questRewardSummary: {
      totalGoldGp: 320,
      rewardItemIds: [
        'bounty_manacles_iron_set',
        'pet_jerky',
        'hunter_hound_plaid_cushion_bowl',
        'pastoral_hound',
        'ms_royal_pardon_writ',
        'cloak_sunspire_ermine_winter_greatcape'
      ]
    },
    crossQuestHooks: [],
    startStageId: 'v19_q15_s1_claim_iron_warrant_at_royal_prison',
    stages: [
      {
        id: 'v19_q15_s1_claim_iron_warrant_at_royal_prison',
        title: '典狱木案前揭悬赏铁牌',
        hudTrackerSummaryZh: '赴王城治安牢狱典狱案前揭下劫匪通缉铁牌',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 153.0, z: 145.0 },
        npcSpeaker: '铁面典狱官雷恩',
        propKind: 'ledger',
        onSiteVenueId: 'royal_bastion_prison_dungeon',
        sceneText: '王城铁栅治安牢狱门厅森冷肃穆，铸铁栅栏后传来狱卒巡更脚步声。铁面典狱官雷恩将一枚烙着灰狼标记的通缉铁牌与治安官精铁缉拿手铐推过木案：活捉匪首独耳巴克，赏金翻倍！',
        collapsibleJournalZh: '独耳巴克专在林间夜袭轻便商车，狡兔三窟极善伪装脚印，唯独鞋底常沾废炭窑特有的桦木焦油味——若带上一条训练有素的田园猎犬，定能一追一个准。',
        choices: [
          {
            id: 'v19_q15_s1_c1_investigation_review_caravan_robbery_dossier',
            label: '调阅遇袭商车卷宗记下桦木焦油证物特征，签领通缉铁牌与精铁手铐。',
            skill: '调查',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q15_s2_track_bandit_scent_with_pastoral_hound',
            setWorldFlags: ['v19_q15_started', 'v19_q15_warrant_claimed'],
            factionDeltas: { border_wardens: 10 },
            xpReward: 130,
            goldReward: 40,
            itemRewardId: 'bounty_manacles_iron_set',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '雷恩典狱官盖下缉捕火漆，将精铁缉拿手铐与证物焦油布片交予你，嘱你携猎犬出城追缉！',
            failOutcomeText: '签妥缉捕存根领受精铁手铐，即刻赶往林缘遇袭路段。'
          },
          {
            id: 'v19_q15_s1_c2_paladin_pledge_lawful_live_capture',
            label: '以守序誓言保证生擒首恶归案受审并追回商民血汗货款。',
            skill: null,
            dc: null,
            requiredTag: '圣武士',
            nextStageId: 'v19_q15_s2_track_bandit_scent_with_pastoral_hound',
            setWorldFlags: ['v19_q15_started', 'v19_q15_warrant_claimed'],
            factionDeltas: { border_wardens: 14, sunken_bell_abbey: 6 },
            xpReward: 135,
            goldReward: 45,
            itemRewardId: 'bounty_manacles_iron_set',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '雷恩肃然起敬，预支一笔办案公费并配发加固精铁手铐与军犬肉干！',
            failOutcomeText: '雷恩交付精铁手铐与通缉铁牌，祝你旗开得胜。'
          },
          {
            id: 'v19_q15_s1_c3_persuade_secure_stolen_cargo_finder_fee',
            label: '确认除王室悬赏外，追回被劫绸缎箱还可额外领受商盟酬劳。',
            skill: '游说',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q15_s2_track_bandit_scent_with_pastoral_hound',
            setWorldFlags: ['v19_q15_started', 'v19_q15_warrant_claimed'],
            factionDeltas: { border_wardens: 8, wayfarer_guild: 10 },
            xpReward: 130,
            goldReward: 45,
            itemRewardId: 'bounty_manacles_iron_set',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '雷恩当场在铁牌背面加注商盟协赏印记，你挂好精铁手铐直奔城外密林！',
            failOutcomeText: '领妥精铁手铐与悬赏令，动身出城查勘车辙。'
          }
        ]
      },
      {
        id: 'v19_q15_s2_track_bandit_scent_with_pastoral_hound',
        title: '田园猎犬嗅迹破迷林',
        hudTrackerSummaryZh: '携田园猎犬循车辙气味追踪密林劫匪窝点',
        settlementId: 'emerald_druid_grove',
        worldPos: { x: -64.0, z: 152.0 },
        npcSpeaker: '随行田园猎犬“麦穗”',
        propKind: 'tracks',
        onSiteVenueId: 'pastoral_hound',
        sceneText: '林间官道泥泞处留着凌乱反绑树枝扫过的假脚印。随行田园猎犬凑近证物焦油布片深嗅两口，耳朵一立，朝着北侧荆棘掩映的溪沟低吠引路！',
        collapsibleJournalZh: '狡猾劫匪能用树枝扫平泥印，却骗不过田园猎犬灵敏万倍的湿鼻头。犒劳一块香喷喷的捕宠肉干，猎犬便如离弦之箭般带你直插密林深处的废弃烧炭土窑。',
        choices: [
          {
            id: 'v19_q15_s2_c1_animal_handling_feed_jerky_unleash_hound',
            label: '喂田园猎犬一块捕宠肉干拍颈鼓励，随它穿过假路标直扑北沟废炭窑！',
            skill: '驯兽',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q15_s3_capture_bandit_ringleader_alive',
            setWorldFlags: ['v19_q15_kiln_hideout_located'],
            factionDeltas: { border_wardens: 10, emerald_circle_druids: 6 },
            xpReward: 145,
            goldReward: 50,
            itemRewardId: 'pet_jerky',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '猎犬麦穗悄无声息压低身姿停在半塌炭窑风口外，里头正传来独耳巴克分赃的狂笑声！',
            failOutcomeText: '绕过两处布满青苔的岔路后，猎犬稳稳锁定了冒着微烟的林间废炭窑。'
          },
          {
            id: 'v19_q15_s2_c2_survival_correlate_birch_tar_and_paw_direction',
            label: '结合猎犬指向与灌木刮蹭的绸缎丝线，悄然包抄废炭窑上风向高地。',
            skill: '生存',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q15_s3_capture_bandit_ringleader_alive',
            setWorldFlags: ['v19_q15_kiln_hideout_located', 'v19_q15_highground_secured'],
            factionDeltas: { border_wardens: 12 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'pet_jerky',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '你与猎犬居高临下堵死炭窑烟道与后门暗口，匪帮插翅难飞！',
            failOutcomeText: '循丝线与犬吠摸到废炭窑外围，匪帮浑然未觉。'
          },
          {
            id: 'v19_q15_s2_c3_perception_disarm_tripwire_tin_bells',
            label: '听见猎犬轻刨枯叶预警，提前剪断劫匪在草丛暗拉的报警铜铃绊线！',
            skill: '察觉',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q15_s3_capture_bandit_ringleader_alive',
            setWorldFlags: ['v19_q15_kiln_hideout_located', 'v19_q15_tripwire_cut'],
            factionDeltas: { border_wardens: 12, wayfarer_guild: 6 },
            xpReward: 150,
            goldReward: 55,
            itemRewardId: 'pet_jerky',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '三道报警铃线尽数无声剪除，放哨暗桩还在抱着酒囊打盹，正是突袭生擒的良机！',
            failOutcomeText: '避开绊线潜近废炭窑门外，准备动手擒贼。'
          }
        ]
      },
      {
        id: 'v19_q15_s3_capture_bandit_ringleader_alive',
        title: '废炭窑铁铐擒首恶',
        hudTrackerSummaryZh: '突袭林间废炭窑窝点以精铁手铐生擒匪首',
        settlementId: 'emerald_druid_grove',
        worldPos: { x: -61.0, z: 155.0 },
        npcSpeaker: '灰狼匪首“独耳巴克”',
        propKind: 'chest',
        onSiteVenueId: 'bounty_manacles_iron_set',
        sceneText: '废炭窑内堆着抢来的锦缎木箱，满脸横肉的匪首独耳巴克抽出弯刀负隅顽抗，两名持弩恶徒企图从塌墙豁口接应逃窜！',
        collapsibleJournalZh: '活捉重犯须先缴其兵刃再扣死治安官精铁缉拿手铐。田园猎犬扑咬匪首持刀手腕配合雷霆突袭，眨眼间便能令悍匪束手就擒、赃物原封起获。',
        choices: [
          {
            id: 'v19_q15_s3_c1_combat_subdue_bandits_clamp_iron_manacles',
            label: '喝令猎犬扑咬压制弩手，正面击飞巴克弯刀并以精铁缉拿手铐将其死死锁拿！',
            skill: null,
            dc: null,
            requiredTag: null,
            nextStageId: 'v19_q15_s4_escort_prisoner_to_warden_desk',
            setWorldFlags: ['v19_q15_ringleader_captured_alive'],
            factionDeltas: { border_wardens: 16, wayfarer_guild: 10 },
            xpReward: 175,
            goldReward: 70,
            itemRewardId: 'hunter_hound_plaid_cushion_bowl',
            yieldsExhibitId: null,
            spawnCombatArchetypes: ['false_seal_pikeman', 'back_alley_goblin_cutpurse'],
            outcomeText: '咔嚓一声脆响，精铁手铐锁死独耳巴克双腕！被劫锦缎箱分毫不缺，箱旁还搜出一套崭新的猎犬格纹软垫双铜食盆正好犒劳功臣麦穗！'
          },
          {
            id: 'v19_q15_s3_c2_sleight_smoke_kiln_flue_ambush_cuff',
            label: '堵死炭窑顶烟孔塞入湿松枝浓烟，待匪首呛咳冲出洞口瞬间一举反铐生擒！',
            skill: '巧手',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q15_s4_escort_prisoner_to_warden_desk',
            setWorldFlags: ['v19_q15_ringleader_captured_alive'],
            factionDeltas: { border_wardens: 14, wayfarer_guild: 12 },
            xpReward: 175,
            goldReward: 70,
            itemRewardId: 'hunter_hound_plaid_cushion_bowl',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '浓烟灌窑熏得匪徒涕泪横流丢刀求饶，你兵不血刃给独耳巴克戴上精铁手铐押上囚车！',
            failOutcomeText: '匪首冲出烟雾挥刀乱砍，被你与猎犬合力按倒铐牢押走。'
          },
          {
            id: 'v19_q15_s3_c3_intimidation_flash_royal_gaol_iron_plaque',
            label: '一脚踹飞窑门亮出王城铁栅重狱缉捕牌，震慑从犯弃械投降孤立首恶！',
            skill: '威吓',
            dc: 13,
            requiredTag: null,
            nextStageId: 'v19_q15_s4_escort_prisoner_to_warden_desk',
            setWorldFlags: ['v19_q15_ringleader_captured_alive'],
            factionDeltas: { border_wardens: 18 },
            xpReward: 175,
            goldReward: 65,
            itemRewardId: 'hunter_hound_plaid_cushion_bowl',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '喽啰吓得跪地指认首恶，独耳巴克孤掌难鸣被当场锁上精铁手铐押返王城！',
            failOutcomeText: '击溃顽抗喽啰后将独耳巴克稳稳铐牢，起获全数赃物返城。'
          }
        ]
      },
      {
        id: 'v19_q15_s4_escort_prisoner_to_warden_desk',
        title: '押返铁栅重狱领赏销案',
        hudTrackerSummaryZh: '将匪首押回王城牢狱典狱官案前领赏销案',
        settlementId: 'anchor_faction_keep',
        worldPos: { x: 153.0, z: 145.0 },
        npcSpeaker: '铁面典狱官雷恩',
        propKind: 'ledger',
        onSiteVenueId: 'royal_bastion_prison_dungeon',
        sceneText: '王城铁栅治安牢狱沉重的铁栅门轰然锁拢，独耳巴克被狱卒押入石牢。铁面典狱官雷恩在通缉存根盖下鲜红“缉获销案”火漆印，将沉甸甸的王室赏金推到你面前！',
        collapsibleJournalZh: '从揭牌、犬踪、生擒到押回典狱木案当面核销，整条官道商旅闻讯欢腾。立下头功的田园猎犬摇着尾巴蹲在你脚边，随时准备陪你踏上下一段征程。',
        choices: [
          {
            id: 'v19_q15_s4_c1_persuade_claim_full_bounty_and_hound_medal',
            label: '当面核销通缉铁牌领足双倍活捉赏金，并为功勋田园猎犬挂上荣誉铜牌！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_15_completed', 'bandit_bark_imprisoned'],
            factionDeltas: { border_wardens: 22, wayfarer_guild: 16 },
            xpReward: 225,
            goldReward: 155,
            itemRewardId: 'pastoral_hound',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '雷恩典狱官难得露出一丝笑意，当场兑付全额王室赏金并将这只机敏忠勇的田园猎犬正式编入你的随行伙伴！',
            failOutcomeText: '赏金当面点清入囊，忠勇的田园猎犬正式与你结伴同行。'
          },
          {
            id: 'v19_q15_s4_c2_insight_request_royal_pardon_writ_reserve',
            label: '除领受缉盗赏金外，请典狱署签发一纸王冠枢密保释特赦令笺以备不时之需。',
            skill: '洞悉',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_15_completed', 'bandit_bark_imprisoned'],
            factionDeltas: { border_wardens: 20, wayfarer_guild: 14 },
            xpReward: 225,
            goldReward: 140,
            itemRewardId: 'ms_royal_pardon_writ',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '雷恩准奏加盖枢密钢印，授予你罕见的王冠枢密保释特赦令笺与丰厚缉捕赏金！',
            failOutcomeText: '销案礼成，你获授王冠枢密保释特赦令笺与全额赏金。'
          },
          {
            id: 'v19_q15_s4_c3_investigation_return_silk_crates_to_guild',
            label: '将追回的锦缎原箱归还受害商队，获商盟重谢王都白鼬毛领御寒丝绒大氅！',
            skill: '调查',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['quest_v19_15_completed', 'bandit_bark_imprisoned'],
            factionDeltas: { wayfarer_guild: 22, border_wardens: 18 },
            xpReward: 230,
            goldReward: 145,
            itemRewardId: 'cloak_sunspire_ermine_winter_greatcape',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '商队东家千恩万谢，除王室赏金外更奉上一袭华贵保暖的王都白鼬毛领御寒丝绒大氅！',
            failOutcomeText: '官府赏金与商队谢礼王都白鼬毛领丝绒大氅一并收入囊中。'
          }
        ]
      }
    ]
  },
  {
    id: 'quest_v19_16_four_seas_deck_lantern_ensemble',
    name: '《四海同舟的灯火合奏》',
    nameEn: 'Lantern Ensemble Aboard the Four-Seas Caravel',
    icon: 'icon_crown',
    regionId: 'greyhaven_port',
    factionId: 'wayfarer_guild',
    recommendedLevel: 4,
    tags: ['v19_lifestyle', 'multiplayer_coop_ensemble', 'maritime_fashion_dye', 'deck_shanty', 'sunrise_voyage'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'quest_v19_09_whitegull_bay_maiden_compass',
      'quest_v19_10_shipwreck_atoll_coconut_claw',
      'quest_v19_02_masquerade_thirty_six_hues'
    ],
    yieldsExhibitIds: [],
    settlementRoute: ['greyhaven_port', 'shipwreck_cove'],
    unlocksSystemFeature: 'coop_maritime_deck_ensemble',
    sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    lore: '召集同行同伴（或联机房间队友）亲手染制沧海蓝金边水手防风风衣，分别执水手手风琴、翠竹横笛与羊皮手鼓登上双桅大帆船甲板，迎着海上破晓朝阳合奏一曲《拉紧三角帆！》。',
    collapsibleChronicleZh: '独行可走快路，众行方能远航四海。无论是旅途生死相随的同伴还是跨房间连入的联机好友，穿上一同在染缸浸染的沧海夜航蓝镶金边航海风衣，一人掌舵兼拉白鸥水手手风琴、一人倚桅吹响清风翠竹横笛、一人踏甲板拍击羊皮铜钹手鼓——当《拉紧三角帆！》的豪迈和弦与海平面初升红日一同跃起，这便是《烬冠之门》尘世百业与万水千山最浪漫的归宿。',
    questRewardSummary: {
      totalGoldGp: 355,
      rewardItemIds: [
        'dye_deep_sea_navy',
        'sailor_button_accordion',
        'upper_maritime_captain_tailcoat',
        'song_11_haul_the_staysail',
        'vessel_charter_twin_mast_armed_caravel',
        'hat_maritime_admiral_tricorn',
        'cloak_maritime_admiral_storm_cape'
      ]
    },
    crossQuestHooks: [
      {
        sourceChainId: 'quest_v19_02_masquerade_thirty_six_hues',
        requiredFlag: 'v19_q02_velvet_tailcoat_dual_dyed',
        targetStageId: 'v19_q16_s1_dye_maritime_storm_coats_navy_gold',
        dcDelta: -2,
        note: '你已精通双通道防染固色术，浸染全队航海风衣一气呵成。'
      },
      {
        sourceChainId: 'quest_v19_09_whitegull_bay_maiden_compass',
        requiredFlag: 'vessel_lateen_cutter_deed_granted',
        targetStageId: 'v19_q16_s3_board_caravel_foredeck_at_predawn',
        dcDelta: -2,
        note: '白鸥港全体水手皆敬重你的初航威名，大帆船泊位早已备妥。'
      }
    ],
    startStageId: 'v19_q16_s1_dye_maritime_storm_coats_navy_gold',
    stages: [
      {
        id: 'v19_q16_s1_dye_maritime_storm_coats_navy_gold',
        title: '同袍共染沧海蓝风衣',
        hudTrackerSummaryZh: '召集同伴染制沧海蓝金滚边水手防风风衣',
        settlementId: 'greyhaven_port',
        worldPos: { x: -210.0, z: 48.0 },
        npcSpeaker: '海港老裁缝杜克与同行船员',
        propKind: 'dye_vat',
        onSiteVenueId: 'silk_brocade_fashion_boutique',
        sceneText: '海港裁缝铺石染缸热浪蒸腾，同伴们围在晾衣架旁说笑。老裁缝杜克备妥四件防风油布披肩短大衣，请你调入沧海夜航蓝主染膏与金盏暖黄滚边膏为全队统一染装！',
        collapsibleJournalZh: '远洋船队最重同舟队服：沧海夜航蓝耐盐雾不显污迹，明黄金滚边与黄铜双排扣则在夜航甲板风灯下醒目易辨，联机同步穿戴更显整支船队英姿飒爽。',
        choices: [
          {
            id: 'v19_q16_s1_c1_sleight_batch_dye_four_reefer_coats',
            label: '稳控石缸浸染时长，将四件航海防风大衣染成整齐划一的沧海蓝金边队服！',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q16_s2_equip_accordion_flute_and_tambourine',
            setWorldFlags: ['v19_q16_started', 'v19_q16_crew_coats_dyed'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 140,
            goldReward: 45,
            itemRewardId: 'dye_deep_sea_navy',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '四件沧海夜航蓝镶金边航海风衣迎风展开，黄铜锚扣熠熠生辉，同伴们穿上后精神抖擞！',
            failOutcomeText: '杜克师傅帮着补匀袖口金边，全队航海风衣染制妥当。'
          },
          {
            id: 'v19_q16_s1_c2_persuade_let_teammates_pick_collar_emblems',
            label: '邀每位同伴在领口绣上各自掌舵、扬帆、瞭望与琴师的专属金线徽记。',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q16_s2_equip_accordion_flute_and_tambourine',
            setWorldFlags: ['v19_q16_started', 'v19_q16_crew_coats_dyed', 'v19_q16_crew_roles_embroidered'],
            factionDeltas: { wayfarer_guild: 14 },
            xpReward: 145,
            goldReward: 50,
            itemRewardId: 'upper_maritime_squall_capelet_reefer',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '同伴们爱不释手，船队分工默契倍增，接下来便去配齐甲板合奏的三样乐器！',
            failOutcomeText: '队服徽记缝制齐整，全员换装前往乐器行试音。'
          },
          {
            id: 'v19_q16_s1_c3_survival_wax_waterproof_seams',
            label: '染色烘干后在肩缝刷上一层薄蜂蜡桐油，确保狂风巨浪拍打滴水不透。',
            skill: '生存',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q16_s2_equip_accordion_flute_and_tambourine',
            setWorldFlags: ['v19_q16_started', 'v19_q16_crew_coats_dyed'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 140,
            goldReward: 45,
            itemRewardId: 'dye_deep_sea_navy',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '海水泼上衣面化作圆珠滚落，既帅气又扛得住远洋暴风！',
            failOutcomeText: '防水封边处理妥当，全队整装去挑选合奏乐器。'
          }
        ]
      },
      {
        id: 'v19_q16_s2_equip_accordion_flute_and_tambourine',
        title: '手风琴与横笛手鼓定调',
        hudTrackerSummaryZh: '为同行船员配齐手风琴与翠竹横笛及羊皮手鼓',
        settlementId: 'greyhaven_port',
        worldPos: { x: -205.0, z: 50.0 },
        npcSpeaker: '老水手琴师班森',
        propKind: 'lute_stand',
        onSiteVenueId: 'master_luthier_instrument_conservatory',
        sceneText: '海港琴铺桌案上摆着白鸥水手手风琴、清风翠竹横笛与羊皮铜钹手鼓。老水手琴师班森笑道：海浪声大，单琴易被风吞没；手风琴铺厚实和弦、横笛穿云领主律、手鼓稳打船桨重拍，才是甲板绝配！',
        collapsibleJournalZh: '船歌《拉紧三角帆！》乃充满爆发力的八六拍海港进行曲：手风琴风箱吞吐如海潮呼吸，翠竹横笛高八度清亮似海鸥穿云，羊皮铜钹手鼓每逢重拍齐震，能令全船水手拉索发力整齐如一人。',
        choices: [
          {
            id: 'v19_q16_s2_c1_performance_rehearse_three_part_cadence',
            label: '现场分配三件乐器试合八小节前奏，将手风琴风箱与手鼓重拍卡得严丝合缝！',
            skill: '表演',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q16_s3_board_caravel_foredeck_at_predawn',
            setWorldFlags: ['v19_q16_trio_instruments_tuned'],
            factionDeltas: { wayfarer_guild: 14 },
            xpReward: 160,
            goldReward: 60,
            itemRewardId: 'sailor_button_accordion',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '簧片和弦、清脆笛音与铜钹鼓点一拍即合！班森大赞痛快，将这台白鸥海港水手手风琴交你领衔主奏！',
            failOutcomeText: '磨合两遍后三声部节拍整齐合一，乐器悉数背妥登船。'
          },
          {
            id: 'v19_q16_s2_c2_bard_arrange_call_and_response_harmony',
            label: '为同伴编配一领众和的三度叠奏副歌，让不会复杂指法的水手也能轻松合拍！',
            skill: null,
            dc: null,
            requiredTag: '[吟游诗人]',
            nextStageId: 'v19_q16_s3_board_caravel_foredeck_at_predawn',
            setWorldFlags: ['v19_q16_trio_instruments_tuned', 'v19_q16_harmony_score_arranged'],
            factionDeltas: { wayfarer_guild: 18 },
            xpReward: 165,
            goldReward: 65,
            itemRewardId: 'bamboo_transverse_flute',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '简明昂扬的和声编配令每位队友一学就会，整间琴铺提前沸腾起来！',
            failOutcomeText: '三件合奏乐器调音完毕，全队兴高采烈奔赴栈桥大帆船。'
          },
          {
            id: 'v19_q16_s2_c3_sleight_wax_reeds_against_sea_spray',
            label: '为手风琴簧框与手鼓羊皮鼓面涂上防潮油膏，无惧甲板咸湿浪花。',
            skill: '巧手',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q16_s3_board_caravel_foredeck_at_predawn',
            setWorldFlags: ['v19_q16_trio_instruments_tuned'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 155,
            goldReward: 55,
            itemRewardId: 'sheepskin_tambourine',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '鼓皮紧实响亮、风箱滑顺不漏气，三件乐器已备妥只待破晓登船！',
            failOutcomeText: '防潮保养完成，全队携三件乐器走向深水泊位。'
          }
        ]
      },
      {
        id: 'v19_q16_s3_board_caravel_foredeck_at_predawn',
        title: '破晓前登甲板点亮桅灯',
        hudTrackerSummaryZh: '身穿染色水手风衣登上双桅大帆船前甲板',
        settlementId: 'greyhaven_port',
        worldPos: { x: -216.0, z: 54.0 },
        npcSpeaker: '领航水手长老巴德与同行同伴',
        propKind: 'helm_wheel',
        onSiteVenueId: 'twin_mast_armed_caravel',
        sceneText: '寅末破晓前，海天交界泛起鱼肚微白。你们一行身穿沧海蓝金边水手风衣踏上双桅卡拉维尔大帆船宽阔前甲板，桅杆琥珀风灯逐一点亮，海风猎猎吹展双桅横帆！',
        collapsibleJournalZh: '双桅大帆船甲板设舵轮席、主帆缭绳席、瞭望席与船首合奏席。起锚驶出港湾防波堤的刹那，东洋天际云层已染上一线耀眼金红。',
        choices: [
          {
            id: 'v19_q16_s3_c1_athletics_weigh_anchor_hoist_twin_sails',
            label: '全队齐喊号子绞起千斤铁锚、升满前后双桅主帆，迎晨风驶向开阔外海！',
            skill: '运动',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q16_s4_sunrise_haul_the_staysail_ensemble',
            setWorldFlags: ['v19_q16_caravel_at_sunrise_sea'],
            factionDeltas: { wayfarer_guild: 14 },
            xpReward: 170,
            goldReward: 70,
            itemRewardId: 'upper_maritime_captain_tailcoat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '双桅满帆鼓起雄浑海风，船首劈开金蓝浪花，老巴德奉上白鸥远洋船长双排铜扣航海礼服请船长领奏！',
            failOutcomeText: '铁锚起舱、双帆迎风，大帆船稳稳驶入霞光初现的外海。'
          },
          {
            id: 'v19_q16_s3_c2_survival_set_course_into_golden_horizon',
            label: '亲执硬木舵轮将航向对准东方破晓金霞，令晨光正好洒满前甲板琴席！',
            skill: '生存',
            dc: 12,
            requiredTag: null,
            nextStageId: 'v19_q16_s4_sunrise_haul_the_staysail_ensemble',
            setWorldFlags: ['v19_q16_caravel_at_sunrise_sea'],
            factionDeltas: { wayfarer_guild: 14 },
            xpReward: 170,
            goldReward: 65,
            itemRewardId: 'upper_maritime_captain_tailcoat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '万道霞光顺船首斜洒甲板，桅灯暖光与海面晨曦交相辉映，同伴们已架好手风琴、横笛与手鼓！',
            failOutcomeText: '航向锁准东方晨曦，全员在船首甲板各就各位准备开奏。'
          },
          {
            id: 'v19_q16_s3_c3_sleight_hang_warm_mast_lanterns',
            label: '将四盏防风黄铜桅灯悬上主桁横杆，点亮温暖辉煌的甲板舞台。',
            skill: '巧手',
            dc: 11,
            requiredTag: null,
            nextStageId: 'v19_q16_s4_sunrise_haul_the_staysail_ensemble',
            setWorldFlags: ['v19_q16_caravel_at_sunrise_sea'],
            factionDeltas: { wayfarer_guild: 12 },
            xpReward: 165,
            goldReward: 65,
            itemRewardId: 'upper_maritime_captain_tailcoat',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '桅灯随海浪轻晃如繁星缀帆，成群白海鸥追着船尾浪花盘旋伴飞！',
            failOutcomeText: '桅灯点亮甲板，破晓朝阳即将跃出海平面！'
          }
        ]
      },
      {
        id: 'v19_q16_s4_sunrise_haul_the_staysail_ensemble',
        title: '朝阳跃海合奏拉紧三角帆',
        hudTrackerSummaryZh: '甲板合奏拉紧三角帆迎向破晓海面朝阳',
        settlementId: 'shipwreck_cove',
        worldPos: { x: -260.0, z: 82.0 },
        npcSpeaker: '全船同行伙伴与伴航白鸥群',
        propKind: 'helm_wheel',
        onSiteVenueId: 'song_11_haul_the_staysail',
        sceneText: '一轮红日轰然跃出万顷碧波！你拉开水手手风琴浑厚和弦，同伴的翠竹横笛清亮穿云、羊皮手鼓铜钹铿锵定拍——《拉紧三角帆！》的豪迈歌声响彻整片南洋晨海！',
        collapsibleJournalZh: '左舷巨鲸跃出金红海面喷起水雾彩虹，群鸥绕桅齐鸣。这首由同伴同衣同船合奏的《拉紧三角帆！》不仅写入白鸥海湾航海史册，更令这艘双桅武装卡拉维尔远洋帆船永久归属你的同行船队。',
        choices: [
          {
            id: 'v19_q16_s4_c1_performance_grand_sunrise_shanty_ensemble',
            label: '迎着初升红日将手风琴、横笛与手鼓推向最高潮，全船齐唱《拉紧三角帆！》！',
            skill: '表演',
            dc: 12,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v19_16_completed',
              'four_seas_sunrise_ensemble_legend',
              'vessel_twin_mast_caravel_deed_granted'
            ],
            factionDeltas: { wayfarer_guild: 26, border_wardens: 12, emerald_circle_druids: 10 },
            xpReward: 260,
            goldReward: 165,
            itemRewardId: 'vessel_charter_twin_mast_armed_caravel',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '合奏连击响彻海天，伴航巨鲸喷出金色水雾彩虹！回港后海事同盟正式授予你双桅武装卡拉维尔远洋帆船船契与远洋礼金！',
            failOutcomeText: '朝阳下的甲板合奏热血沸腾，你获授双桅武装卡拉维尔帆船船契与远洋赏金！'
          },
          {
            id: 'v19_q16_s4_c2_bard_engrave_shanty_master_sheet',
            label: '将今日三器交响谱成传世海港合奏总谱《拉紧三角帆！》，永载船队曲谱匣！',
            skill: null,
            dc: null,
            requiredTag: '[吟游诗人]',
            nextStageId: null,
            setWorldFlags: [
              'quest_v19_16_completed',
              'four_seas_sunrise_ensemble_legend',
              'vessel_twin_mast_caravel_deed_granted'
            ],
            factionDeltas: { wayfarer_guild: 28 },
            xpReward: 265,
            goldReward: 160,
            itemRewardId: 'song_11_haul_the_staysail',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '凡港口水手闻此曲无不热血澎湃，你永久掌握合奏名曲《拉紧三角帆！》并获赠丰厚海贸分红！',
            failOutcomeText: '合奏总谱《拉紧三角帆！》收入曲谱匣，全船欢呼驶向无垠碧海。'
          },
          {
            id: 'v19_q16_s4_c3_persuade_swear_four_seas_fellowship_oath',
            label: '与同行伙伴在朝阳甲板共饮朗姆麦酒立下四海同舟誓约，获赠舰队司令金锚披风！',
            skill: '游说',
            dc: 11,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [
              'quest_v19_16_completed',
              'four_seas_sunrise_ensemble_legend',
              'vessel_twin_mast_caravel_deed_granted'
            ],
            factionDeltas: { wayfarer_guild: 25, border_wardens: 14 },
            xpReward: 260,
            goldReward: 155,
            itemRewardId: 'cloak_maritime_admiral_storm_cape',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '金锚双尾挡风披风在朝阳海风中猎猎飞扬，四海同舟、琴歌不息，新的远洋传奇自此启航！',
            failOutcomeText: '同舟誓约礼成，你获赠白鸥舰队司令金锚双尾挡风披风与航海重赏。'
          }
        ]
      }
    ]
  }
];

/**
 * Instantiate all 10 Group B Multi-Stage Quest Chains via QuestChainGraphBase
 */

export const GROUP_B_RETROFIT_SAGA_AND_ECHOES = Object.freeze({
  chain_starfall_astrolabe: {
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    crossQuestEchoes: [
      {
        id: 'echo_starfall_hoshino_phase_constant',
        stageIndex: 3,
        targetStageId: 'starfall_s4_abyssal_crag_lock',
        whenCompletedQuests: ['quest_v18_02_otherworlder_astrolabe_covenant'],
        whenSagaThreads: ['saga_02_otherworlder_hoshino_pocketwatch'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】奥萝拉惊喜地将你从六层书斋带回的星野先生微积分曲率常数代入浑天仪，裂冠焦距瞬间零误差锁定！',
        bonusChoiceBranch: {
          id: 'starfall_s4_echo_hoshino_calculus_lock',
          label: '【前尘回响：星野手札】以三百年前异界学者星野的六芒阻尼方程校准浑天准星，一举锁死位面裂口岁差！',
          skill: '奥术',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['starfall_rift_coordinates_locked', 'starfall_hoshino_equation_applied'],
          factionDeltas: { starfall_arcanists: 22, border_wardens: 14 },
          xpReward: 260,
          goldReward: 140,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '无魔力数理与星界浑天仪跨越三百年完美咬合，裂冠深渊的每一次脉动皆在观星台掌握之中！'
        }
      }
    ]
  },
  chain_emerald_leyline_blight: {
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    crossQuestEchoes: [
      {
        id: 'echo_emerald_tobias_quicksilver_and_slime_cleanup',
        stageIndex: 3,
        targetStageId: 'emerald_s4_heartwood_reckoning',
        whenCompletedQuests: ['quest_v18_08_cockatrice_gorge_mirror_shield', 'quest_v18_04_guild_orichalcum_promotion_chronicle'],
        whenSagaThreads: ['saga_05_petrified_gorge_cockatrice_mirror', 'saga_09_slime_aqueduct_purification_project'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】盲眼银镜匠托比亚斯与水务官莱纳斯联手赶来——抽出的水银毒液正好回收镀制防石化凹面镜，残余重金属则由翠玉净水史莱姆彻底分解！',
        bonusChoiceBranch: {
          id: 'emerald_s4_echo_mirror_and_slime_ecological_cure',
          label: '【前尘回响：银镜与净水史莱姆】回收树心水银供托比亚斯镀制偏振镜盾，再投温和翠玉史莱姆吸净土壤余汞！',
          skill: '医术',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['emerald_heartwood_healed', 'emerald_mercury_recycled_into_mirrors'],
          factionDeltas: { emerald_circle_druids: 24, wayfarer_guild: 16 },
          xpReward: 265,
          goldReward: 145,
          itemRewardId: 'relic_heartwood_wildshape_totem',
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '毒汞化作护林宝镜、残渣化为无害白砂，千年母树抽出琥珀新芽，生态循环妙到毫巅！'
        }
      }
    ]
  },
  chain_myconid_spore_memory: {
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    crossQuestEchoes: [
      {
        id: 'echo_myconid_mandrake_tea_mental_shield',
        stageIndex: 1,
        targetStageId: 'myconid_s2_telepathic_regicide',
        whenCompletedQuests: ['quest_v18_07_mandrake_choir_and_mistfen_witch'],
        whenSagaThreads: ['saga_07_mandrake_midnight_choir_earmuffs'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】饮下三层花房蜂蜜红茶活采的百年曼德拉安神露后，弑君幻境中的狂乱精神冲击化作了温顺清风！',
        bonusChoiceBranch: {
          id: 'myconid_s2_echo_mandrake_tea_lucid_memory',
          label: '【前尘回响：温柔本草】凭百年曼德拉红茶露护住全队心神，零损伤提取完整的弑君夜水银圣餐铁证！',
          skill: '洞悉',
          dc: 10,
          requiredTag: null,
          nextStageId: 'myconid_s3_inquisitor_gaol_cells',
          setWorldFlags: ['myconid_regicide_vision_clear'],
          factionDeltas: { myconid_spore_circle: 18, sunken_bell_abbey: 10 },
          xpReward: 185,
          goldReward: 65,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '澄明心境下连刺客袖口的暗纹编号都看得一清二楚，蕈人王向你们献上最高孢子礼赞！'
        }
      }
    ]
  },
  chain_sunken_abbey_bell: {
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    crossQuestEchoes: [
      {
        id: 'echo_abbey_bell_caius_dawn_resonance',
        stageIndex: 3,
        targetStageId: 'abbey_s4_third_stone_covenant',
        whenCompletedQuests: ['quest_v18_03_seventh_general_dullahan_requiem'],
        whenSagaThreads: ['saga_06_dullahan_seventh_general_oath'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】水底第三誓铭正是百年前白百合团长凯乌斯出征五层前与修道院定下的“晨曦换防钟约”！',
        bonusChoiceBranch: {
          id: 'abbey_s4_echo_ring_dawn_bell_for_white_lily',
          label: '【前尘回响：圣剑晓光】以圣剑石座归位的银百合圣徽共鸣敲响沉钟第三铭，令修道院与断剑荒原圣光连成一体！',
          skill: '宗教',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['sunken_abbey_third_bell_awakened', 'abbey_and_sacred_sword_linked'],
          factionDeltas: { sunken_bell_abbey: 26, border_wardens: 16 },
          xpReward: 260,
          goldReward: 140,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '洪亮晨钟涤荡百里阴霾，沉钟亡灵天灾腐化度应声暴跌！'
        }
      }
    ]
  },
  chain_blackwake_under_river: {
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    crossQuestEchoes: [
      {
        id: 'echo_blackwake_mimic_bone_whistle_pass',
        stageIndex: 2,
        targetStageId: 'blackwake_s3_underdark_chainlock',
        whenCompletedQuests: ['quest_v18_06_mimic_syndicate_and_tax_vault'],
        whenSagaThreads: ['saga_04_greysail_mimic_smuggling_case'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】黑水铁栅闸哨兵还在傻等走私宝箱怪游回来交货——你手里恰好握着船匠窖缴获的原装引诱骨哨！',
        bonusChoiceBranch: {
          id: 'blackwake_s3_echo_trick_gate_with_mimic_whistle',
          label: '【前尘回响：走私骨哨】吹响二层船匠窖缴获的宝箱怪返航骨哨暗号，诱使铁栅哨兵主动开闸接货！',
          skill: '欺瞒',
          dc: 10,
          requiredTag: null,
          nextStageId: 'blackwake_s4_sanctum_watergate',
          setWorldFlags: ['blackwake_chainlock_tricked_by_whistle'],
          factionDeltas: { wayfarer_guild: 16, border_wardens: 12 },
          xpReward: 190,
          goldReward: 75,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '铁闸哨兵喜滋滋升起水门准备捞银箱，却迎头撞上你们全副武装的精锐小队，不费一矢夺占水关！'
        }
      }
    ]
  },
  chain_barrow_oathbreaker: {
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    crossQuestEchoes: [
      {
        id: 'echo_barrow_caius_commander_dismissal',
        stageIndex: 3,
        targetStageId: 'barrow_s4_cenotaph_oath_fulfilled',
        whenCompletedQuests: ['quest_v18_03_seventh_general_dullahan_requiem'],
        whenSagaThreads: ['saga_06_dullahan_seventh_general_oath'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】白百合圣剑石座的破晓金光洒入荒冢，胸钉逆铁的旧部英魂认出了凯乌斯大团长已安息的百合圣徽！',
        bonusChoiceBranch: {
          id: 'barrow_s4_echo_caius_insignia_final_dismissal',
          label: '【前尘回响：无头统帅终章】高举凯乌斯大团长遗誓银徽宣读“守夜已毕”，赐予荒冢全体不眠前锋荣耀解甲！',
          skill: '宗教',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['barrow_cenotaph_redeemed', 'barrow_united_with_white_lily_honor'],
          factionDeltas: { sunken_bell_abbey: 22, border_wardens: 20 },
          xpReward: 265,
          goldReward: 145,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '百名古冢英魂整齐列队向银百合圣徽行礼后化作星光归天，断剑荒原化为宁静圣土！'
        }
      }
    ]
  },
  chain_frostridge_wyrm_egg: {
    sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    crossQuestEchoes: [
      {
        id: 'echo_frostridge_snowwhite_griffon_flight_mentor',
        stageIndex: 3,
        targetStageId: 'frostridge_s4_bronze_sky_compact',
        whenCompletedQuests: ['quest_v18_10_sky_island_dragon_roast_and_old_griffon'],
        whenSagaThreads: ['saga_11_sky_island_dragon_recipe_griffon_knight'],
        dcDelta: -2,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】重焕青春的四十岁老狮鹫“白雪”与科林骑士乘暖流飞临驭风露台，温柔引领初生青铜幼龙试翼乘风！',
        bonusChoiceBranch: {
          id: 'frostridge_s4_echo_griffon_and_wyrmling_sky_wing',
          label: '【前尘回响：老狮鹫白雪】请老狮鹫“白雪”以四十年御风经验带飞初生青铜幼龙，缔结狮鹫与青铜龙双翼护境盟约！',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['frostridge_bronze_wyrm_allied', 'sky_wing_griffon_dragon_compact'],
          factionDeltas: { starfall_arcanists: 22, border_wardens: 20 },
          xpReward: 270,
          goldReward: 150,
          itemRewardId: 'relic_bronze_wyrm_stormscale',
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '一银白老狮鹫与一青铜小幼龙并翼翱翔雪峰云海，北境天空自此固若金汤！'
        }
      }
    ]
  },
  chain_hag_bog_bargain: {
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    crossQuestEchoes: [
      {
        id: 'echo_hag_mandrake_milk_tea_slumber_bait',
        stageIndex: 2,
        targetStageId: 'hag_s3_crowncrag_apothecary',
        whenCompletedQuests: ['quest_v18_07_mandrake_choir_and_mistfen_witch'],
        whenSagaThreads: ['saga_07_mandrake_midnight_choir_earmuffs'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】学徒皮普兴冲冲献出三层玻璃花房活采的百年曼德拉甜睡浓缩露——滴入颠茄假眼足以令绿鬼婆一觉睡到束手就擒！',
        bonusChoiceBranch: {
          id: 'hag_s3_echo_infuse_mandrake_choir_slumber_drop',
          label: '【前尘回响：曼德拉安神露】在颠茄假眼核心注入三倍药效的红茶活采曼德拉浓缩露，令鬼婆吞眼即刻酣睡！',
          skill: '医术',
          dc: 10,
          requiredTag: null,
          nextStageId: 'hag_s4_bog_root_reckoning',
          setWorldFlags: ['hag_false_eye_laced_with_mandrake_slumber'],
          factionDeltas: { wayfarer_guild: 16, emerald_circle_druids: 14 },
          xpReward: 185,
          goldReward: 65,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '假眼药香内敛毫无破绽，连最狡猾的沼泽鬼婆也嗅不出半分杀机！'
        }
      }
    ]
  },
  chain_gith_astral_anchor: {
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    crossQuestEchoes: [
      {
        id: 'echo_gith_hoshino_hexagram_stabilizer',
        stageIndex: 3,
        targetStageId: 'gith_s4_basalt_astral_beacon',
        whenCompletedQuests: ['quest_v18_02_otherworlder_astrolabe_covenant'],
        whenSagaThreads: ['saga_02_otherworlder_hoshino_pocketwatch'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】高傲的吉斯洋基银剑士看到你运用异界学者星野的纯物理相位阻尼公式稳住星界信标，亦不禁抚剑叹服！',
        bonusChoiceBranch: {
          id: 'gith_s4_echo_anchor_beacon_to_hoshino_grid',
          label: '【前尘回响：六芒阻尼网】将玄武崖镇界罗盘并入星野先生的三百年地壳阻尼网格，实现零魔力损耗永久镇界！',
          skill: '奥术',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['gith_astral_beacon_sealed', 'gith_impressed_by_hoshino_physics'],
          factionDeltas: { githyanki_astral_vanguard: 24, starfall_arcanists: 18 },
          xpReward: 270,
          goldReward: 150,
          itemRewardId: 'relic_gith_silver_tuning_shard',
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '吉斯队长郑重赠予银剑调律残片，尊称你们掌握了连星界帝国都未曾参透的异界几何至理！'
        }
      }
    ]
  },
  chain_sanctum_war_council: {
    sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
    crossQuestEchoes: [
      {
        id: 'echo_war_council_mandarin_duck_hotpot_diplomacy',
        stageIndex: 0,
        targetStageId: 'council_s1_oak_barrel_wartable',
        whenCompletedQuests: ['quest_v18_01_sunken_golden_country_feast'],
        whenSagaThreads: ['saga_12_four_companions_campfire_hotpot_memories', 'saga_01_golden_country_chef'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】十方代表在沙盘前吵得不可开交之际，你请森西抬上那口传家双格鸳鸯铸铁大锅，红汤牛油与清汤宝箱蟹走路菇香气一出，满堂剑拔弩张顿时化作推杯换盏！',
        bonusChoiceBranch: {
          id: 'council_s1_echo_reunion_hotpot_feast_mediation',
          label: '【前尘回响：团圆鸳鸯火锅】在战前沙盘厅架起双格铸铁鸳鸯大锅宴请诸派统帅，“吃过同一口铁锅饭便是生死同盟”！',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: 'council_s2_silverwatch_vanguard_muster',
          setWorldFlags: ['war_council_united_by_hotpot_feast'],
          factionDeltas: { silverwatch_order: 18, wayfarer_guild: 18, copperanvil_dwarves: 16 },
          xpReward: 195,
          goldReward: 70,
          itemRewardId: null,
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '矮人代表抢红汤肥牛、精灵法师盛清汤蟹腿，十派积怨在一锅滚烫烟火气中冰释前嫌，联军作战序列半刻钟全票敲定！'
        }
      }
    ]
  },
  chain_companion_serina_floating_astrolabe: {
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    crossQuestEchoes: [
      {
        id: 'echo_serina_hoshino_non_magic_harmonic_relief',
        stageIndex: 2,
        targetStageId: 'serina_s3_astral_nexus_culmination',
        whenCompletedQuests: ['quest_v18_02_otherworlder_astrolabe_covenant'],
        whenSagaThreads: ['saga_02_otherworlder_hoshino_pocketwatch'],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】瑟琳娜翻开随身珍藏的星野先生《归乡观测手札》抄本，以无魔力阻尼分流算式完美化解了星环主核对她灵魂魔网的反噬！',
        bonusChoiceBranch: {
          id: 'serina_s3_echo_hoshino_damping_astrolabe_rebirth',
          label: '【前尘回响：异界算学】瑟琳娜融合星野先生的物理谐振方程重构星环主核，无需献祭自身记忆便令浮空星盘澄澈新生！',
          skill: '奥术',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['serina_astrolabe_restored', 'serina_saved_by_hoshino_calculus'],
          factionDeltas: { starfall_arcanists: 26, wayfarer_guild: 14 },
          companionMilestone: {
            companionId: 'serina_starash',
            status: 'completed',
            outcomeBranch: 'transcendent_planar_mathematician',
            approvalDelta: 20
          },
          xpReward: 290,
          goldReward: 160,
          itemRewardId: 'relic_floating_astrolabe_prism',
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '星环主核绽放温和湛蓝星辉，瑟琳娜既保住了全部童年记忆又突破了传统奥术藩篱，含泪向你展颜微笑！'
        }
      }
    ]
  },
  chain_companion_lyra_mistfen_bell_requiem: {
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    crossQuestEchoes: [
      {
        id: 'echo_lyra_mandrake_choir_and_white_lily_requiem',
        stageIndex: 2,
        targetStageId: 'lyra_s3_silent_bell_sanctification',
        whenCompletedQuests: [
          'quest_v18_07_mandrake_choir_and_mistfen_witch',
          'quest_v18_03_seventh_general_dullahan_requiem'
        ],
        whenSagaThreads: [
          'saga_07_mandrake_midnight_choir_earmuffs',
          'saga_06_dullahan_seventh_general_oath'
        ],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】莱拉将薇薇安女巫的四声部曼德拉安眠圣咏与圣剑石座“守夜已毕，晨曦归来”的安魂钟律合二为一，无舌铜铃竟自鸣天籁！',
        bonusChoiceBranch: {
          id: 'lyra_s3_echo_gentle_herb_and_dawn_requiem_harmony',
          label: '【前尘回响：百草圣咏】莱拉以红茶活采曼德拉草露擦拭无舌铜铃，奏响融汇迷雾药巫与白百合忠魂的净世安魂曲！',
          skill: '宗教',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['lyra_mistfen_requiem_fulfilled', 'lyra_harmonics_purified_marsh'],
          factionDeltas: { sunken_bell_abbey: 26, emerald_circle_druids: 20 },
          companionMilestone: {
            companionId: 'lyra_cindercandle',
            status: 'completed',
            outcomeBranch: 'saintess_of_gentle_chimes_and_herbs',
            approvalDelta: 20
          },
          xpReward: 290,
          goldReward: 155,
          itemRewardId: 'relic_silent_bell_alembic_phylactery',
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '无声音波化作肉眼可见的金色晨露洒遍古河湾，千年尸瘴尽化百草芬芳，莱拉心结彻底消融！'
        }
      }
    ]
  },
  chain_druidic_floating_skyroot_sanctum: {
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    crossQuestEchoes: [
      {
        id: 'echo_skyroot_unpetrified_oakshield_and_snowwhite_aid',
        stageIndex: 2,
        targetStageId: 'skyroot_s3_emerald_skyroot_covenant',
        whenCompletedQuests: [
          'quest_v18_08_cockatrice_gorge_mirror_shield',
          'quest_v18_10_sky_island_dragon_roast_and_old_griffon'
        ],
        whenSagaThreads: [
          'saga_05_petrified_gorge_cockatrice_mirror',
          'saga_11_sky_island_dragon_recipe_griffon_knight'
        ],
        dcDelta: -3,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】破石复苏的高文爵士率十二橡盾骑士持水银偏振镜盾驻守树根，天空中老狮鹫“白雪”引领狮鹫群盘旋护卫翠冠！',
        bonusChoiceBranch: {
          id: 'skyroot_s3_echo_oakshield_and_elder_griffon_garrison',
          label: '【前尘回响：镜盾与银翼】由复苏的十二橡盾骑士与老狮鹫“白雪”共组天地立体护林卫，彻底震慑烬冠猎巫队！',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: ['skyroot_sanctum_saved', 'skyroot_guarded_by_oakshield_and_snowwhite'],
          factionDeltas: { emerald_circle_druids: 26, border_wardens: 20 },
          xpReward: 285,
          goldReward: 160,
          itemRewardId: 'relic_skyroot_griffon_feather_mantle',
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '水银镜盾折射阳光与银翼狮鹫交相辉映，悬空母树灵脉蓬勃盛放，猎巫火刑队再不敢踏入林环半步！'
        }
      }
    ]
  },
  chain_fifteen_powers_grand_concord: {
    sagaThreadId: 'saga_01_golden_country_chef',
    crossQuestEchoes: [
      {
        id: 'echo_grand_concord_surface_and_labyrinth_golden_era',
        stageIndex: 2,
        targetStageId: 'concord_s3_grand_covenant_ratification',
        whenCompletedQuests: [
          'quest_v18_01_sunken_golden_country_feast',
          'quest_v18_04_guild_orichalcum_promotion_chronicle',
          'quest_v18_09_almiraj_blizzard_and_camel_bell'
        ],
        whenSagaThreads: [
          'saga_01_golden_country_chef',
          'saga_08_almiraj_courier_camel_blizzard_rescue',
          'saga_10_dungeon_cleaner_unmovable_brick_cipher'
        ],
        dcDelta: -4,
        grantsAdvantage: true,
        echoDialogueZh: '【前尘因果回响】会盟台外驼铃悠扬、炊烟馥郁：御厨雷蒙与矮人森西自五层黄金乡献上百味国宴，一角兔“雪团”与双峰重驼护送十方金印登台，神代山铜冒险团威望令四国六盟万众一心！',
        bonusChoiceBranch: {
          id: 'concord_s3_echo_surface_subterranean_harmony_charter',
          label: '【前尘回响：地表地底万象合纵】将五层沉没黄金乡、活体迷宫六层捷径与金角驼铃急递一并纳入《万邦共生总宪章》！',
          skill: '游说',
          dc: 10,
          requiredTag: null,
          nextStageId: null,
          setWorldFlags: [
            'fifteen_powers_grand_concord_sealed',
            'grand_concord_surface_and_golden_country_united'
          ],
          factionDeltas: {
            wayfarer_guild: 28,
            border_wardens: 26,
            emerald_circle_druids: 26,
            starfall_arcanists: 26,
            sunken_bell_abbey: 26
          },
          diplomaticEffects: {
            macroFactionDeltas: {
              kingdom_crowncrag_east: 26,
              kingdom_copperanvil_west: 26,
              kingdom_greyharbor_south: 26,
              kingdom_frostspine_north: 26,
              neutral_steppe_nomad_khanate: 26,
              neutral_free_caravan_harbor_league: 26
            }
          },
          xpReward: 360,
          goldReward: 250,
          itemRewardId: 'relic_grand_concord_golden_seal',
          yieldsExhibitId: null,
          spawnCombatArchetypes: [],
          outcomeText: '地表四国六盟与地下黄金乡、蕈人聚落共盖金印，百味飘香、驼铃彻响，开创剑湾三百年未有之万象共生盛世！'
        }
      }
    ]
  }
});

/**
 * 评估跨任务与跨 12 条群像因果线的遥相呼应修正与额外分支解锁（Group A & Group B 通用导出）
 */
export function evaluateCrossQuestEchoModifiers(
  questId,
  stageIndex = 0,
  completedQuests = [],
  sagaSnapshot = null
) {
  const chain =
    GLOBAL_CONTENT_REGISTRY.questChains.get(questId) ||
    QUEST_CHAIN_B_BY_ID[questId] ||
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

export const QUEST_CHAINS_GROUP_B = Object.freeze(
  RAW_QUEST_CHAINS_GROUP_B.map((cfg) => {
    const inst = new QuestChainGraphBase(cfg);
    const retro = GROUP_B_RETROFIT_SAGA_AND_ECHOES[cfg.id] || null;
    inst.companionId = cfg.companionId || null;
    inst.settlementRoute = Array.isArray(cfg.settlementRoute) ? [...cfg.settlementRoute] : [];
    inst.unlocksSystemFeature = cfg.unlocksSystemFeature || null;
    inst.collapsibleChronicleZh = cfg.collapsibleChronicleZh || cfg.lore || '';
    inst.questRewardSummary = cfg.questRewardSummary ? { ...cfg.questRewardSummary } : null;
    inst.stages = inst.stages.map((st) => {
      const tracker = String(st.hudTrackerSummaryZh || st.hudSummaryZh || st.title || '').trim();
      return {
        ...st,
        hudSummaryZh: tracker,
        hudTrackerSummaryZh: tracker
      };
    });
    inst.macroPowerIds = Array.isArray(cfg.macroPowerIds) ? [...cfg.macroPowerIds] : [];
    inst.crossQuestHooks = Array.isArray(cfg.crossQuestHooks) ? [...cfg.crossQuestHooks] : [];
    inst.sagaThreadId = cfg.sagaThreadId || (retro ? retro.sagaThreadId : null) || null;
    const rawEchoes =
      Array.isArray(cfg.crossQuestEchoes) && cfg.crossQuestEchoes.length > 0
        ? cfg.crossQuestEchoes
        : retro && Array.isArray(retro.crossQuestEchoes)
          ? retro.crossQuestEchoes
          : [];
    inst.crossQuestEchoes = rawEchoes.map((e) => ({
      ...e,
      bonusChoiceBranch: e.bonusChoiceBranch ? { ...e.bonusChoiceBranch } : null
    }));
    return inst;
  })
);

/**
 * Fast O(1) Lookup Dictionary by Chain ID
 */
export const QUEST_CHAIN_B_BY_ID = Object.freeze(
  QUEST_CHAINS_GROUP_B.reduce((acc, chain) => {
    acc[chain.id] = chain;
    return acc;
  }, {})
);

/**
 * Registers all 10 Group B Multi-Stage Quest Chains into a WorldContentRegistry instance.
 */
export function registerQuestChainsGroupB(registry = GLOBAL_CONTENT_REGISTRY) {
  if (!registry || typeof registry.registerQuestChain !== 'function') {
    throw new Error('[MultiStageQuestChainsB] Invalid WorldContentRegistry provided.');
  }
  const registered = [];
  for (const chain of QUEST_CHAINS_GROUP_B) {
    registered.push(registry.registerQuestChain(chain));
  }
  return registered;
}

/**
 * Deterministic Graph Integrity Validator for Group B Quest Chains (40 Stages)
 */
export function validateQuestChainsGroupB() {
  const errors = [];
  let totalStages = 0;
  let totalChoices = 0;

  for (const chain of QUEST_CHAINS_GROUP_B) {
    if (!(chain instanceof QuestChainGraphBase)) {
      errors.push(`Chain ${chain?.id} is not an instance of QuestChainGraphBase.`);
    }
    const stageIds = new Set(chain.stages.map((s) => s.id));
    if (!stageIds.has(chain.startStageId)) {
      errors.push(`Chain ${chain.id} has invalid startStageId: ${chain.startStageId}`);
    }

    const reachable = new Set([chain.startStageId]);
    for (const stage of chain.stages) {
      totalStages += 1;
      if (!stage.settlementId || !stage.worldPos || typeof stage.worldPos.x !== 'number' || typeof stage.worldPos.z !== 'number') {
        errors.push(`Stage ${chain.id}::${stage.id} missing settlementId or valid worldPos.`);
      }
      if (!Array.isArray(stage.choices) || stage.choices.length === 0) {
        errors.push(`Stage ${chain.id}::${stage.id} has no choices.`);
      }
      for (const ch of stage.choices) {
        totalChoices += 1;
        if (ch.nextStageId !== null) {
          if (!stageIds.has(ch.nextStageId)) {
            errors.push(`Choice ${chain.id}::${stage.id}::${ch.id} points to missing nextStageId: ${ch.nextStageId}`);
          } else {
            reachable.add(ch.nextStageId);
          }
        }
      }
    }

    for (const stage of chain.stages) {
      if (!reachable.has(stage.id)) {
        errors.push(`Stage ${chain.id}::${stage.id} is unreachable from startStageId ${chain.startStageId}.`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    chainCount: QUEST_CHAINS_GROUP_B.length,
    totalStages,
    totalChoices,
    errors
  };
}

// Automatically register Group B Quest Chains into GLOBAL_CONTENT_REGISTRY on module load
registerQuestChainsGroupB(GLOBAL_CONTENT_REGISTRY);

export default QUEST_CHAINS_GROUP_B;
