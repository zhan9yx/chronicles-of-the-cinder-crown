/**
 * src/narrative/EmergentQuestsAndLore.js
 * 《烬冠之门》无预设主线涌现架构、十六桩峡谷疑案、三曜阴谋与线索推演引擎
 * 纯 ES Module，零 Unicode Emoji，零带空格中圆点。
 */

import {
  ICON_KEYS,
  ABILITY_NAMES,
  SKILLS,
  DiceRoller,
  rollSkillCheck,
  PARTY_TEMPLATES
} from '../rules/DnD5eCombatAndSpells.js';
import {
  DIPLOMATIC_TREATY_TYPES,
  DIPLOMATIC_TREATY_CATALOG,
  FIFTEEN_POWER_DIPLOMACY_CATALOG,
  FIFTEEN_POWER_DIPLOMACY_MAP,
  GLOBAL_FACTION_WORLD_SIMULATOR,
  resolveMacroPowerId
} from '../factions/FactionTerritoriesAndDiplomacy.js';
import {
  BOOK_CATEGORIES,
  LORE_BOOKS_AND_LETTERS,
  LORE_BOOK_BY_ID,
  BOUNTY_TROPHY_ITEMS,
  BOUNTY_CONTRACTS,
  BOUNTY_CONTRACT_BY_ID,
  TAVERN_RUMORS_BY_REGION,
  LoreAndBountyManager,
  HOSTILE_FACTION_EPIC_LORE,
  MOUNT_ECOLOGY_FOLKLORE_CATALOG,
  MACRO_LANDFORM_AND_MOUNT_FOLKLORE,
  FOUR_TIER_ROAD_NETWORK_LORE,
  URBAN_PLANNING_TIER_DIALOGUES,
  URBAN_MORPHOLOGY_DIALOGUES,
  SUBTERRANEAN_RESIDENT_JOURNAL_IDS,
  SUBTERRANEAN_JOURNAL_BY_HOUSE_TYPE,
  unlockBookEcologyAndSagaInsight,
  getContextualWorldLoreOrRumor
} from './BooksRumorsAndBounties.js';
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


export {
  HOSTILE_FACTION_EPIC_LORE,
  MOUNT_ECOLOGY_FOLKLORE_CATALOG,
  MACRO_LANDFORM_AND_MOUNT_FOLKLORE,
  FOUR_TIER_ROAD_NETWORK_LORE,
  URBAN_PLANNING_TIER_DIALOGUES,
  URBAN_MORPHOLOGY_DIALOGUES,
  SUBTERRANEAN_RESIDENT_JOURNAL_IDS,
  SUBTERRANEAN_JOURNAL_BY_HOUSE_TYPE,
  unlockBookEcologyAndSagaInsight,
  getContextualWorldLoreOrRumor
};

export function formatBG3CheckOption(skillName, dc, text) {
  const meta = SKILLS[skillName] || SKILLS.察觉;
  const abCn = ABILITY_NAMES[meta.ability] || '感知';
  return `[${skillName}（${abCn} ${dc}）] ${text}`;
}

export const GORGE_LANDMARKS = Object.freeze({
  mill_sluice: {
    id: 'mill_sluice',
    name: '碎石水车泻槽',
    position: { x: 4.5, y: 0.0, z: -1.5 },
    ambient: '巨型橡木水轮卡死槽间，浑水漫过铁箍，腥风里混着铁锈与腐草味。'
  },
  stone_arch_bridge: {
    id: 'stone_arch_bridge',
    name: '双层断崖石拱桥',
    position: { x: -3.5, y: 3.5, z: 4.0 },
    ambient: '上层旧官道横跨九米深涧，下层栈桥悬于激流之上，石栏犹带新劈焦痕。'
  },
  oak_cask_cellar: {
    id: 'oak_cask_cellar',
    name: '橡木桶旅店地窖',
    position: { x: -1.5, y: -1.8, z: -5.5 },
    ambient: '麦芽酸气掩不住活板门下渗出的苦艾浓味，偶闻压抑的齿战声。'
  },
  gorge_smithy: {
    id: 'gorge_smithy',
    name: '峡谷冷铁锻坊',
    position: { x: 6.5, y: 0.2, z: -3.2 },
    ambient: '双风箱锻炉已熄两日，冷灰深处却凝着反常的银白金属结晶。'
  },
  sunken_bell_abbey: {
    id: 'sunken_bell_abbey',
    name: '沉钟修道院藏经阁',
    position: { x: -11.0, y: 4.2, z: -8.0 },
    ambient: '半塌钟楼孤悬雾林高坡，无舌残钟在穿堂风里低沉嗡鸣。'
  },
  old_courtyard_well: {
    id: 'old_courtyard_well',
    name: '荒废驿院枯井',
    position: { x: 2.0, y: -3.0, z: 1.5 },
    ambient: '苔痕斑驳的枯井铁梯下半截被齐根锯断，井底淤泥泛出一线黄铜冷光。'
  },
  cliff_watchtower: {
    id: 'cliff_watchtower',
    name: '霜松断崖哨台',
    position: { x: -9.5, y: 6.5, z: 7.5 },
    ambient: '北坡望楼空无一人，火盆冻硬，崖缘岩缝残留黑油焦斑。'
  },
  upper_diversion_gate: {
    id: 'upper_diversion_gate',
    name: '上游分水铁闸',
    position: { x: 9.0, y: 2.4, z: 5.5 },
    ambient: '锈蚀齿轨卡在半开处，闸底淤积暗红重泥，水面浮着细碎银沫。'
  },
  inn_porch_night: {
    id: 'inn_porch_night',
    name: '旅店夜雨门廊',
    position: { x: -0.5, y: 0.0, z: -4.2 },
    ambient: '牛角风灯在冷雨中摇曳，檐角角落缩着披麻布斗篷的盲眼老人。'
  },
  guild_depot: {
    id: 'guild_depot',
    name: '行商公会货栈',
    position: { x: 3.5, y: 0.0, z: -7.5 },
    ambient: '堆放硝石与岩油的木架一扫而空，唯余几道拖拽重箱的新鲜木刺。'
  },
  barrow_crypt: {
    id: 'barrow_crypt',
    name: '峡谷古冢石室',
    position: { x: -14.0, y: 1.2, z: 2.0 },
    ambient: '封门石板被撬开半尺，墓道无腐臭，反飘出龙涎香与水银防腐膏气味。'
  },
  south_gorge_barricade: {
    id: 'south_gorge_barricade',
    name: '南峡木栅哨卡',
    position: { x: 0.5, y: 2.5, z: 12.0 },
    ambient: '削尖原木横封深渊旧栈道，几名衣甲混杂的持戟私兵正围烤劣质松柴。'
  },
  mistwood_kilns: {
    id: 'mistwood_kilns',
    name: '雾林烧炭窑',
    position: { x: 12.5, y: 1.0, z: -5.0 },
    ambient: '三座土筑闷窑青烟未散，出灰坑里混着半截烧变形的黄铜带扣。'
  },
  blackwater_ford: {
    id: 'blackwater_ford',
    name: '黑水浅滩渡口',
    position: { x: 8.0, y: -0.5, z: 10.5 },
    ambient: '平底驳船系于腐桩，吃水极深，舱板缝隙嵌着铅皮碎屑。'
  },
  roadside_shrine: {
    id: 'roadside_shrine',
    name: '断碑荒祠',
    position: { x: -6.5, y: 1.8, z: -2.0 },
    ambient: '旧神残龛缺了半边，石碗内却跃动着触手结霜的淡紫冷焰。'
  },
  thorn_ravine: {
    id: 'thorn_ravine',
    name: '荆棘裂谷小径',
    position: { x: 11.0, y: 3.0, z: 2.0 },
    ambient: '兽径乱石间困着受惊脱缰的灰骡，断裂鞍架夹层露出一角油纸。'
  },
  split_crown_sanctum: {
    id: 'split_crown_sanctum',
    name: '裂冠深渊圣堂',
    position: { x: 0.0, y: 8.0, z: 28.0 },
    ambient: '隐于南峡绝壁深处的旧朝地宫，七道冷铁巨链悬吊着倒置的裂冠祭坛。'
  }
});

export const FACTIONS = Object.freeze({
  wayfarer_guild: {
    id: 'wayfarer_guild',
    name: '灰铁行商同盟',
    leaderName: '总账房霍尔顿·铁秤',
    leaderTitle: '碎石驿驻守商督',
    icon: ICON_KEYS.CHALICE,
    headquarters: 'guild_depot',
    ideology: '商路与账册高于王旗。截断冷铁矿脉、掏空货栈者，皆为同盟死敌。',
    corroboratingPillars: ['iron_logistics', 'mint_finance'],
    allianceBenefit: '供重弩火油与暗道钥匙，终局遣重甲护卫牵制外环哨兵。',
    negotiationDC: 13
  },
  sunken_bell_abbey: {
    id: 'sunken_bell_abbey',
    name: '沉钟修道院守夜派',
    leaderName: '苦艾修女玛格达',
    leaderTitle: '藏经阁执事修女',
    icon: ICON_KEYS.SCROLL,
    headquarters: 'sunken_bell_abbey',
    ideology: '修道院立誓镇守裂冠封印，绝不容许堕落院长将朝圣者与圣器卖予深渊。',
    corroboratingPillars: ['abyssal_ritual', 'official_coverup'],
    allianceBenefit: '授《圣火净除圣印》与三环卷轴，终局诵沉钟祷文削弱敌方司祭专注。',
    negotiationDC: 12
  },
  border_wardens: {
    id: 'border_wardens',
    name: '霜松断崖巡林卫',
    leaderName: '独眼队长伊格纳茨',
    leaderTitle: '北峡巡林卫残部统领',
    icon: ICON_KEYS.EYE,
    headquarters: 'cliff_watchtower',
    ideology: '弟兄们死于假调令与自己人的银羽冷箭，血债必以幕后主使头颅相偿。',
    corroboratingPillars: ['official_coverup', 'iron_logistics'],
    allianceBenefit: '于深渊高桥预架索道据守狙击位，开战首轮对敌方施法者降下齐射。',
    negotiationDC: 13
  },
  cinder_crown_cabal: {
    id: 'cinder_crown_cabal',
    name: '裂冠秘铸司离叛派',
    leaderName: '副铸币官维克多·灰指',
    leaderTitle: '深渊外环监炉官',
    icon: ICON_KEYS.SKULL,
    headquarters: 'south_gorge_barricade',
    ideology: '秘仪业已失控，与其陪狂信主祭化作炉灰，不如献内环口令换条生路。',
    corroboratingPillars: ['mint_finance', 'abyssal_ritual'],
    allianceBenefit: '献出圣堂侧翼泄水闸口令，令小队绕开正门重兵直抵祭坛背后。',
    negotiationDC: 15
  }
});

export const MACRO_CONSPIRACIES = Object.freeze([
  {
    id: 'conspiracy_quicksilver_vessel',
    index: 0,
    codeName: '银汞圣餐与空壳摄政',
    emergentQuestTitle: '《烬冠之门：裂冠圣堂的银汞替身》',
    antagonistName: '枢密大司祭马洛斯·银喉',
    antagonistTitle: '王室秘医兼裂冠主祭',
    summary:
      '王都摄政王早已髓枯气绝。枢密院于裂冠圣堂私炼剧毒银汞、劫铁铸棺，将容貌相近的朝圣者改造成星界篡位灵体的活死躯壳，并灭口沿途知情者。',
    revelationMonologue:
      '三件铁证在烛火下扣合出彻骨真相：被劫冷铁铸成了束魂逆铭棺钉，失踪朝圣客沦为王都空壳摄政王的灌汞容器，而所有知情信使皆被银羽冷箭沉入谷底。',
    finalStages: [
      {
        stageId: 'stage_1_alliances',
        title: '第一幕：灰烬盟约',
        objective: '持三曜铁证游说行会、修道院或巡林卫，揭破替身秘局并缔结盟约。'
      },
      {
        stageId: 'stage_2_breach_sanctum',
        title: '第二幕：暗渠与断桥',
        objective: '突破南峡灰蜡哨卡，循高地栈桥或泄水暗渠潜入圣堂外环。'
      },
      {
        stageId: 'stage_3_cinder_crown',
        title: '终幕：裂冠深渊圣堂',
        objective: '登临倒悬祭坛阻断冬至灌魂秘仪，裁决篡位灵体与烬冠归属。'
      }
    ]
  },
  {
    id: 'conspiracy_inverted_seal',
    index: 1,
    codeName: '逆铭镇魂钉与第七响裂钟',
    emergentQuestTitle: '《烬冠之门：深渊第七响与逆铭长钉》',
    antagonistName: '堕落钟主安瑟伦',
    antagonistTitle: '沉钟修道院秘仪院长',
    summary:
      '镇压深渊六百年的烬冠封印已现裂痕。秘仪院长买空硝石火油、劫夺冷铁私铸十三枚逆铭银钉，妄图于冬至子夜炸毁镇魂巨链，借深渊灰潮重立神权。',
    revelationMonologue:
      '油纸、矿渣与星盘刻度严丝合缝：逆铭长钉实为撑裂古封印的破界楔子，买空岩油、调走哨兵，只为在冬至食相之夜无人阻挡圣堂敲响毁灭河谷的第七声裂钟。',
    finalStages: [
      {
        stageId: 'stage_1_alliances',
        title: '第一幕：守夜集结',
        objective: '向玛格达修女、霍尔顿商督或伊格纳茨出示破封铁证，集结讨伐联军。'
      },
      {
        stageId: 'stage_2_breach_sanctum',
        title: '第二幕：火油栈道',
        objective: '拔除深渊高桥火油陷阱，夺取裂冠外环钟楼控制权。'
      },
      {
        stageId: 'stage_3_cinder_crown',
        title: '终幕：镇魂锁链之上',
        objective: '于七道悬空冷铁链上讨伐堕落钟主安瑟伦，拔除逆铭钉重铸封印。'
      }
    ]
  },
  {
    id: 'conspiracy_abyssal_mint',
    index: 2,
    codeName: '伪造边衅与深渊血银铸炉',
    emergentQuestTitle: '《烬冠之门：黑水铸炉与伪战火漆》',
    antagonistName: '铁面督军瓦伦丁·灰印',
    antagonistTitle: '王室军需特使',
    summary:
      '北境魔潮纯属骗局。军需特使瓦伦丁在裂冠圣堂私设魂炉，以苦役性命与朱砂水银炼铸诅咒无铭官银，再雇匪劫商、伪造调令虚构边衅，借机强征战时血税。',
    revelationMonologue:
      '无铭新银、松脂伪印与暗码矿单揭穿了血腥底色：劫匪领着官铸军饷，私兵举着伪造火漆——根本无外敌叩关，裂冠圣堂已沦为吞噬矿工、私铸脏银的黑水铸币厂。',
    finalStages: [
      {
        stageId: 'stage_1_alliances',
        title: '第一幕：撕破假印',
        objective: '将脏银与伪印呈交灰铁商会及巡林卫，策反外环监炉官断敌补给。'
      },
      {
        stageId: 'stage_2_breach_sanctum',
        title: '第二幕：黑水运银道',
        objective: '循逆流驳船秘道或断崖索桥，攻入圣堂外环铸币工坊。'
      },
      {
        stageId: 'stage_3_cinder_crown',
        title: '终幕：深渊熔炉',
        objective: '于沸腾银汞高台讨伐铁面督军瓦伦丁，炸毁魂炉昭告真相。'
      }
    ]
  }
]);

export const RECRUITABLE_COMPANIONS = Object.freeze({
  kallen_oathbreaker: {
    id: 'kallen_oathbreaker',
    name: '凯伦·断誓',
    raceClass: '人类战士',
    landmarkId: 'stone_arch_bridge',
    landmarkSpot: '下层石拱桥护栏旁',
    icon: ICON_KEYS.SWORD,
    buildUnit: PARTY_TEMPLATES.kallen_oathbreaker,
    introScene:
      '冷雨顺着断桥狮鹫石像滑落。褪色灰披风剑客横重剑于膝，浸油麻布缓缓拭过刃口深痕，脚边横着两截被斩断的精钢弩箭。',
    greeting:
      '“过上层桥便绕道吧。桥头地精射穿了运矿车的铁护板，却连死人怀里的钱袋都没碰。”',
    recruitmentOptions: [
      {
        id: 'opt_kallen_veteran',
        skill: '洞悉',
        dc: 11,
        label: formatBG3CheckOption('洞悉', 11, '审视他领口被刀尖割去的王室灰旗残线。'),
        successReply:
          '凯伦拭剑的手微顿，眸光冷硬：“好眼力。暮望封井那夜我拒向矿工放箭，便割了旗徽。这峡谷的气味与当年如出一辙——要去桥上拔除杂碎，算我一剑。”',
        failReply:
          '他不动声色拢紧领口：“旧事罢了。上下两层桥面我独力难清，你敢打头阵，我替你压侧翼。”',
        recruitsOnSuccess: true,
        recruitsOnFail: true
      },
      {
        id: 'opt_kallen_direct',
        skill: null,
        label: '“我奉行会凭单追查生冷铁矿车。多把重剑同行更稳妥。”',
        reply:
          '凯伦收剑入鞘，铁护手铮然作响：“正好同路。走吧，莫在开阔桥面当活靶。”',
        recruitsOnSuccess: true
      }
    ],
    personalQuestChainId: 'chain_companion_kallen_ashbanner_oath',
    campReflections: {
      early: '“地精最贪铜臭。能令它们弃钱袋不顾、死守生冷铁原矿，背后发饷者绝非善类。”',
      onEmergence: '“裂冠深渊圣堂……当年暮望押送铅箱的马车，轮上沾的也是这种朱砂红泥。这一回，我绝不退半步。”',
      afterPersonalQuest: '“灰旗营亡魂的冤屈终于昭雪。如今我手中重剑不再只为赎罪而挥，而是为了守住活人脚下的路。”'
    }
  },

  serina_starash: {
    id: 'serina_starash',
    name: '瑟琳娜·星灰',
    raceClass: '高等精灵法师',
    landmarkId: 'mill_sluice',
    landmarkSpot: '铁匠铺水车泻槽石阶旁',
    icon: ICON_KEYS.FIREBALL,
    buildUnit: PARTY_TEMPLATES.serina_starash,
    introScene:
      '停转水轮滴落浑水。灰呢帽下的银发精灵半跪青石阶，以银镊自排水沟夹起一粒幽紫金属凝珠，封入玻璃管。',
    greeting:
      '“避开那滩灰泥，除非你想靴底半夜自燃。铁匠赌咒只炼凡铁，沟里沉的却是高温退魔淬炼的水银冷铁渣。”',
    recruitmentOptions: [
      {
        id: 'opt_serina_arcana',
        skill: '奥术',
        dc: 12,
        label: formatBG3CheckOption('奥术', 12, '点明银珠表面逆向盘旋的破界蚀痕。'),
        successReply:
          '瑟琳娜灰绿眼眸微亮：“荒僻驿站竟有识货之人。正铭镇裂隙，逆刻则是自内撑毁结界。修道院刚吊销我的阅卷令——与你同行，或许能撬出真东西。”',
        failReply:
          '她轻晃药瓶，银珠清脆撞壁：“这可不是锡渣，而是高阶秘仪废料。你挡冷箭，我辨符文，很公道。”',
        recruitsOnSuccess: true,
        recruitsOnFail: true
      },
      {
        id: 'opt_serina_direct',
        skill: null,
        label: '“水车与锻坊皆透着古怪，不如结伴彻查。”',
        reply: '瑟琳娜按紧软木塞，掸净袍角：“正合我意。记得离火油桶远些，我的火焰箭不长眼。”',
        recruitsOnSuccess: true
      }
    ],
    personalQuestChainId: 'chain_companion_serina_floating_astrolabe',
    campReflections: {
      early: '“峡谷上空的魔网宛如敲裂的薄冰，越往南边深渊走，奥术回响越刺耳。”',
      onEmergence: '“线索尽归裂冠圣堂。备好火球术与迷踪步吧——那座地宫的高台可不是给凡人走台阶的。”',
      afterPersonalQuest: '“浮空残岛与云顶浑天仪重新锁住了高空星轨，深渊主祭再休想借紊乱魔网白白窃取星界算力。”'
    }
  },

  thorin_copperbeard: {
    id: 'thorin_copperbeard',
    name: '索林·铜须',
    raceClass: '盾矮人游侠',
    landmarkId: 'inn_porch_night',
    landmarkSpot: '橡木桶旅店二楼木廊檐下',
    icon: ICON_KEYS.EYE,
    buildUnit: PARTY_TEMPLATES.thorin_copperbeard,
    introScene:
      '旅店二楼挑廊俯瞰入谷官道。双辫铜环须的盾矮人将重弩架上木栏凹槽，正以短刀削平一支刷着暗银尾漆的断箭。',
    greeting:
      '“止步——嗯，步态沉稳，没背灰蜡军袋。上来饮杯热麦酒？先提醒一句，南峡哨卡今日谁也休想过。”',
    recruitmentOptions: [
      {
        id: 'opt_thorin_perception',
        skill: '察觉',
        dc: 12,
        label: formatBG3CheckOption('察觉', 12, '指出断箭乃军制破甲锥，绝非山林猎簇。'),
        successReply:
          '索林重哼一声，断箭拍上木栏：“毒辣眼力！霜松哨台失踪弟兄留下的正是此物。有人重金清扫峡谷耳目，连本族预订的冷铁也敢截。算我一个！”',
        failReply:
          '索林收起断箭：“老子盯了谷道三日，越看越邪门。你敢这时候进谷查货，胆色不差，我陪你走一遭。”',
        recruitsOnSuccess: true,
        recruitsOnFail: true
      },
      {
        id: 'opt_thorin_direct',
        skill: null,
        label: '“队里缺位熟稔峡谷地形的射手，战利品按规矩平分。”',
        reply: '索林拍响复合弓袋：“痛快！只要给我留处高桥横梁，十步内休想有活口近你身。”',
        recruitsOnSuccess: true
      }
    ],
    personalQuestChainId: 'chain_companion_thorin_clockwork_titan_vein',
    campReflections: {
      early: '“峡谷交锋铁律：先抢高处。两米高台既令弩箭如有神助，也能把蠢货一脚踹进石涧。”',
      onEmergence: '“裂冠深渊……果真是冲着古矿底脉去的！擦亮家伙，该讨血债了。”',
      afterPersonalQuest: '“先祖的发条巨神深坑与勘脉图重归铜须与发条勘探团之手，赤牙兽人督军也拿血赔了矿工弟兄的命！”'
    }
  },

  lyra_cindercandle: {
    id: 'lyra_cindercandle',
    name: '莱拉·烬烛',
    raceClass: '提夫林牧师',
    landmarkId: 'oak_cask_cellar',
    landmarkSpot: '旅店侧廊火盆与地窖石阶旁',
    icon: ICON_KEYS.CHALICE,
    buildUnit: PARTY_TEMPLATES.lyra_cindercandle,
    introScene:
      '避风侧廊铜盆炭火微明。紫灰肤色的提夫林牧师掌托无舌旧铜铃，目光频频掠向紧锁的地窖活板门。',
    greeting:
      '“愿守夜余烬护你周全，旅人。若只为投宿，最好莫问地窖里为何飘着苦艾与泻盐味。”',
    recruitmentOptions: [
      {
        id: 'opt_lyra_medicine',
        skill: '医术',
        dc: 12,
        label: formatBG3CheckOption('医术', 12, '低声道出苦艾混泻盐仅能暂缓重金属入血痉挛。'),
        successReply:
          '莱拉眸光微震，轻叹颔首：“你通医理。窖下藏着采石场逃出的石匠，血脉尽染银灰毒砂。院长严禁牧师下山施救，我便摘了披肩。带上我吧，救人或诛邪皆可。”',
        failReply:
          '莱拉握紧无舌铜铃：“染毒的不止窖下这一人。你若愿追查毒源，我的治愈真言随时相伴。”',
        recruitsOnSuccess: true,
        recruitsOnFail: true
      },
      {
        id: 'opt_lyra_direct',
        skill: null,
        label: '“前路凶险，正需一位守夜牧者看顾伤势。”',
        reply: '莱拉提起钉头锤与圣徽盾：“只要你不伤无辜，圣火与疗伤祷言皆与你同行。”',
        recruitsOnSuccess: true
      }
    ],
    personalQuestChainId: 'chain_companion_lyra_mistfen_bell_requiem',
    campReflections: {
      early: '“沉钟修道院晚钟已哑了整月。每逢夜风过谷，总似有谁在南边代敲丧钟。”',
      onEmergence: '“刮改税册背后竟是这般污秽勾当……愿净火焚尽裂冠圣堂的伪善。”',
      afterPersonalQuest: '“迷雾草泽的百草冷凝白雾涤尽了黑沼尸瘴，这枚无舌铜铃总算能为生者而非屈死者守夜了。”'
    }
  }
});

export const COMPANION_PERSONAL_QUEST_CATALOG = Object.freeze({
  kallen_oathbreaker: {
    companionId: 'kallen_oathbreaker',
    chainId: 'chain_companion_kallen_ashbanner_oath',
    title: '《断誓者的灰旗终审》',
    linkedPowerIds: ['kingdom_frostspine_north', 'kingdom_crowncrag_east', 'faction_redfang_orc_legion'],
    destinyBranches: {
      ashbanner_public_vindication: '当众呈交暮望封井铁证昭雪灰旗营，就任霜脊铁荆联防教头。',
      ashbanner_frontier_shield: '化宿怨为护民铁盾，率边防巡骑与游牧驼卫共守北境粮道。',
      ashbanner_blood_judgment: '亲斩伪令监军与赤牙铁颚督军，以染血断剑震慑全境私兵。'
    }
  },
  serina_starash: {
    companionId: 'serina_starash',
    chainId: 'chain_companion_serina_floating_astrolabe',
    title: '《浮空星环残岛与云顶浑天仪》',
    linkedPowerIds: ['neutral_astral_monastic_order', 'kingdom_crowncrag_east', 'faction_frostbone_troll_clan'],
    destinyBranches: {
      skyring_leyline_harmonized: '与云顶星穹隐修院共掌浮空星桥，重织长湾海岸高空清澈魔网。',
      skyring_arcane_codex_published: '将浮空岛古奥术铭文公诸四方学派，缔结跨邦灵脉共研协定。',
      skyring_runewitch_annihilator: '以星界棱镜焚毁霜骸符文女巫祭坛，独掌浮空尖塔禁咒秘钥。'
    }
  },
  thorin_copperbeard: {
    companionId: 'thorin_copperbeard',
    chainId: 'chain_companion_thorin_clockwork_titan_vein',
    title: '《铜须失落勘脉图与发条巨神坑》',
    linkedPowerIds: ['neutral_clockwork_relic_expedition', 'kingdom_copperanvil_west', 'faction_redfang_orc_legion'],
    destinyBranches: {
      clockwork_joint_charter: '促成铜砧赤岩山国与秘银发条勘探团共管蒸汽吊机巨坑，重振氏族声威。',
      clockwork_titan_guardian: '唤醒远古泰坦发条魔像镇守矿道，永绝深渊铸铁魔像侵扰。',
      clockwork_ironjaw_vengeance: '炸塌赤牙攻城工兵火药库并讨平铁颚督军，夺回先祖秘银勘脉罗盘。'
    }
  },
  lyra_cindercandle: {
    companionId: 'lyra_cindercandle',
    chainId: 'chain_companion_lyra_mistfen_bell_requiem',
    title: '《无舌铜铃与百草辟瘴安魂曲》',
    linkedPowerIds: ['neutral_mistfen_apothecary_coven', 'neutral_druidic_grove_circle', 'faction_sunken_bell_scourge'],
    destinyBranches: {
      mistfen_sanctuary_abbess: '联合迷雾药师泽寨与沉钟守夜派建立百草余烬医馆，净除黑沼瘟疫。',
      mistfen_silent_bell_requiem: '以无舌铜铃共鸣度化断头台死骑残魂，令古河湾亡灵重归安息。',
      mistfen_radiant_purge: '引蒸汽炼金圣火焚毁丧钟巫妖命匣，彻底拔除沉钟天灾毒源。'
    }
  }
});

export const EXHIBITS = Object.freeze({
  clue_lead_seal_writ: {
    id: 'clue_lead_seal_writ',
    title: '蚀纹铅封密函',
    sourceQuestId: 'sq_01_mill_satchel',
    icon: ICON_KEYS.SCROLL,
    pillar: 'official_coverup',
    tags: ['official_coverup', 'sanctum_coordinates', 'silver_arrows'],
    physicalDescription:
      '溺亡信使邮袋中的羊皮密信，铅封压枢密院双头鹫暗纹，纸缘凝着河泥与暗血。',
    seedForensics: [
      '王都副医官绝笔：摄政王早已断脉，大批冷铁与水银正密运“裂冠深渊”筹备活体移魂。',
      '修道院守夜执事急报：裂冠深渊封印裂隙扩大，有人暗换镇魂钉图样企图引爆灰潮。',
      '行省审计官密奏：军需特使虚报北境魔潮，实于裂冠深渊私设黑炉铸造无铭军银。'
    ]
  },
  clue_minted_silver_ingot: {
    id: 'clue_minted_silver_ingot',
    title: '新铸无铭官银锭',
    sourceQuestId: 'sq_02_bridge_goblins',
    icon: ICON_KEYS.CHALICE,
    pillar: 'mint_finance',
    tags: ['mint_finance', 'iron_logistics'],
    physicalDescription:
      '劫铁地精头目腰囊里的十两新银锭，切口锋利，底部锉去纪年，残留深渊硫磺腥气。',
    seedForensics: [
      '成色与王室秘医司专款一致，附“唯收生冷铁矿、活口勿留”木签。',
      '银锭粘有修道院地库朱砂封蜡，专雇地精截断民间修补封印的冷铁。',
      '银锭内夹细微骨灰气孔——确系深渊私设魂炉新铸脏银，雇匪假造边患。'
    ]
  },
  clue_quicksilver_blood_sample: {
    id: 'clue_quicksilver_blood_sample',
    title: '凝汞渗血绷带',
    sourceQuestId: 'sq_03_cellar_weeping',
    icon: ICON_KEYS.HEAL,
    pillar: 'abyssal_ritual',
    tags: ['abyssal_ritual', 'quicksilver_alchemy', 'sanctum_coordinates'],
    physicalDescription:
      '逃亡石匠换下的亚麻血绷带，血痂间凝满星砂般的水银细珠，遇热微颤。',
    seedForensics: [
      '石匠呓语：深渊石槽泡着十余名戴黄铜面具的活人，全凭银汞药液保躯壳不腐。',
      '石匠被迫于裂冠祭坛基座凿十三个倒置楔孔，吸入裂隙银汞毒雾。',
      '石匠自深渊地下洗银池死里逃生，池中昼夜以剧毒朱砂水银提纯私铸军饷。'
    ]
  },
  clue_inverted_ward_nail: {
    id: 'clue_inverted_ward_nail',
    title: '逆铭冷铁长钉',
    sourceQuestId: 'sq_04_inverted_nails',
    icon: ICON_KEYS.SWORD,
    pillar: 'iron_logistics',
    tags: ['iron_logistics', 'abyssal_ritual'],
    physicalDescription:
      '一尺六棱生冷铁钉，嵌满游丝银线，所有防护回路皆呈逆向倒钩。',
    seedForensics: [
      '钉尾刻束魂棺锁编号“柒”，专为钉死移魂替身脊椎与星界灵体而锻。',
      '逆向回路将奥术震荡放大十倍，楔入镇魂链即可于冬至夜震碎古封印。',
      '实为深渊魂炉导魔电极，将苦役怨念强压入液态白银。'
    ]
  },
  clue_scraped_tithe_ledger: {
    id: 'clue_scraped_tithe_ledger',
    title: '刮改的双层什一税册',
    sourceQuestId: 'sq_05_abbey_ledger',
    icon: ICON_KEYS.SCROLL,
    pillar: 'official_coverup',
    tags: ['official_coverup', 'mint_finance', 'iron_logistics'],
    physicalDescription:
      '沉钟修道院犊皮账册，表层记赈灾麦粮，斜照烛光可见浮石刮去的底层旧墨。',
    seedForensics: [
      '底字载七名形似摄政王的朝圣客，去向均注“送交裂冠内堂净身”。',
      '底字载院长三次转运库藏三千斤镇魂冷铁赴裂冠深渊，并签收大批爆破岩油。',
      '底字系分赃账：督军每运入一车生铁，修道院抽成二十锭新铸无铭白银。'
    ]
  },
  clue_brass_astrolabe_ring: {
    id: 'clue_brass_astrolabe_ring',
    title: '刻有裂冠坐标的黄铜星盘轮',
    sourceQuestId: 'sq_06_well_astrolabe',
    icon: ICON_KEYS.EYE,
    pillar: 'abyssal_ritual',
    tags: ['sanctum_coordinates', 'abyssal_ritual'],
    physicalDescription:
      '枯井淤泥起出的黄铜子午环，游标焊死在冬至子夜食相与南峡裂冠绝壁交点。',
    seedForensics: [
      '内圈蚀刻星界灵体降临窗口，直指裂冠圣堂倒悬祭坛。',
      '外圈锁定古封印最脆弱共振时刻——冬至子夜第七声钟响，坐标直指裂冠圣堂。',
      '背刻暗渠涨潮时刻表，标明自黑水渡口逆流运银入圣堂的秘道。'
    ]
  },
  clue_silver_fletched_shaft: {
    id: 'clue_silver_fletched_shaft',
    title: '银漆尾羽断箭',
    sourceQuestId: 'sq_07_missing_sentry',
    icon: ICON_KEYS.BOOT,
    pillar: 'official_coverup',
    tags: ['silver_arrows', 'official_coverup'],
    physicalDescription:
      '断崖下拾获的重弩断箭，鹅羽刷防水暗银漆，与水车轴槽残箭同出一匣。',
    seedForensics: [
      '枢密院灭口暗卫“银羽队”制式弩箭，哨兵因撞见押送替身的夜车遇害。',
      '箭杆内烙护教武僧私印，哨兵因撞破修道院偷运火油惨遭灭口。',
      '箭簇系王室军需库特供精钢，袭击哨台者绝非魔物，而是督军私兵。'
    ]
  },
  clue_cinnabar_tailings: {
    id: 'clue_cinnabar_tailings',
    title: '上游暗渠的朱砂汞渣',
    sourceQuestId: 'sq_08_sluice_dispute',
    icon: ICON_KEYS.DIP,
    pillar: 'abyssal_ritual',
    tags: ['quicksilver_alchemy', 'sanctum_coordinates'],
    physicalDescription:
      '分水铁闸底缝淘出的暗红重砂，沉重异常，遇热析出刺鼻硫烟与水银珠。',
    seedForensics: [
      '重砂自裂冠深渊古暗渠冲刷而下，系调配移魂防腐圣餐的废渣。',
      '重砂混有强酸腐蚀的古封印符石碎屑，证实深渊封印基座正被人为溶穿。',
      '大规模混汞提银尾矿，坐实上游深渊藏有巨型地下私铸银炉。'
    ]
  },
  clue_seven_knell_rubbing: {
    id: 'clue_seven_knell_rubbing',
    title: '七响裂钟铭文拓片',
    sourceQuestId: 'sq_09_blind_pilgrim',
    icon: ICON_KEYS.SCROLL,
    pillar: 'abyssal_ritual',
    tags: ['abyssal_ritual', 'sanctum_coordinates'],
    physicalDescription:
      '盲眼老钟工缝于衣衬的炭精拓片，拓自裂冠外环禁钟，字迹古拙森严。',
    seedForensics: [
      '铭文载旧朝禁术“借壳延祚”：钟鸣七响，残魂可借冷铁锁链夺舍新躯。',
      '铭文警示后世：“六响镇魂，七响裂冠；逆钉入链，灰烬覆山。”',
      '拓片背刻老人血字：祭坛已改筑白热熔炉，钟声只为掩盖锻锤轰鸣。'
    ]
  },
  clue_saltpeter_requisition: {
    id: 'clue_saltpeter_requisition',
    title: '灰蜡火油征购单',
    sourceQuestId: 'sq_10_bought_out_saltpeter',
    icon: ICON_KEYS.FIREBALL,
    pillar: 'iron_logistics',
    tags: ['iron_logistics', 'mint_finance'],
    physicalDescription:
      '货栈暗格锁藏的提货凭据，现银买空四十桶高纯硝石与猛火岩油，落款灰蜡裂冠印。',
    seedForensics: [
      '火油运往深渊外环栈道，待移魂开启即炸断石桥彻底封谷。',
      '四十桶猛火油足以在深渊底定向爆破，一举炸断七道镇魂冷铁链。',
      '高纯硝石与岩油专供深渊黑炉昼夜高温鼓风，日耗逾十座锻坊。'
    ]
  },
  clue_brass_visage_mask: {
    id: 'clue_brass_visage_mask',
    title: '封魂黄铜覆面具',
    sourceQuestId: 'sq_11_sarcophagus_double',
    icon: ICON_KEYS.SKULL,
    pillar: 'abyssal_ritual',
    tags: ['abyssal_ritual', 'quicksilver_alchemy', 'official_coverup'],
    physicalDescription:
      '古冢昏迷替身脸上的银丝内衬铜面，眉骨威严，额心留有灌汞细孔。',
    seedForensics: [
      '面具内模与摄政王石像分毫不差——系因排异被弃置古冢的半成品替身。',
      '内壁刻满狂信祷文，将佩戴者洗脑成自愿跃入封印裂隙的活祭。',
      '实为深渊黑炉高危监工防毒覆面，内烙军需特使私属编号。'
    ]
  },
  clue_forged_transfer_seal: {
    id: 'clue_forged_transfer_seal',
    title: '松脂伪造的调防印泥',
    sourceQuestId: 'sq_12_fake_wax_orders',
    icon: ICON_KEYS.SHIELD,
    pillar: 'official_coverup',
    tags: ['official_coverup', 'mint_finance'],
    physicalDescription:
      '南峡私兵头目怀中的调防令，朱红火漆看似兵部大印，捻碎却散廉价松脂臭。',
    seedForensics: [
      '伪令抽空北峡正规军，好令枢密密使无阻押送替身入深渊。',
      '伪令出自修道院誊写室，旨在清空古道，确保冬至破封夜无人驰援。',
      '伪令与封路佣兵皆是督军以私铸脏银雇来的戏班，专造战乱假象。'
    ]
  },
  clue_melted_inspector_badge: {
    id: 'clue_melted_inspector_badge',
    title: '半融的稽查官铜牌',
    sourceQuestId: 'sq_13_charcoal_kiln_bones',
    icon: ICON_KEYS.EYE,
    pillar: 'official_coverup',
    tags: ['official_coverup', 'iron_logistics'],
    physicalDescription:
      '雾林炭窑灰坑刨出的灰铁商会稽查铜牌，半截烧融，背刻失踪押运官私章。',
    seedForensics: [
      '稽查官开箱撞见夹藏的束魂棺具，连人带牌遭灭口投窑。',
      '稽查官追查三千斤调包冷铁摸至南峡，遭秘仪护卫截杀毁尸。',
      '稽查官看破新铸官银成色猫腻，报信前夜被督军私兵投入炭窑。'
    ]
  },
  clue_lead_crate_manifest_chip: {
    id: 'clue_lead_crate_manifest_chip',
    title: '铅衬木箱的烙印木牌',
    sourceQuestId: 'sq_14_ferryman_night_toll',
    icon: ICON_KEYS.BOOT,
    pillar: 'iron_logistics',
    tags: ['iron_logistics', 'sanctum_coordinates', 'quicksilver_alchemy'],
    physicalDescription:
      '哑巴渡夫舱底藏匿的焦木货签，烙着“内衬三层铅皮，直抵裂冠水门”。',
    seedForensics: [
      '重箱盛装高浓星界银汞原液，自黑水浅滩连夜逆流运入圣堂。',
      '重箱内装十三枚开刃逆铭破封钉，铅皮专司屏蔽奥术侦测。',
      '重箱夜夜空上满下，运出深渊黑炉刚脱模的私铸银砖。'
    ]
  },
  clue_violet_ash_phial: {
    id: 'clue_violet_ash_phial',
    title: '冷焰紫灰玻璃管',
    sourceQuestId: 'sq_15_shrine_brazier_ash',
    icon: ICON_KEYS.FIREBALL,
    pillar: 'abyssal_ritual',
    tags: ['abyssal_ritual', 'quicksilver_alchemy'],
    physicalDescription:
      '荒祠石碗刮取的紫白细灰，暗处自燃冰寒幽焰，混有细碎指骨渣。',
    seedForensics: [
      '星界灵体夺舍凡躯失败烧剩的排异骨灰，被信徒偷偷弃于荒祠。',
      '古封印渗出的烬冠泰坦余烬，证实深渊裂口已被撬开缝隙。',
      '深渊魂炉焚烧苦役助燃飘出的炉灰，唯掺水银方燃紫焰。'
    ]
  },
  clue_ciphered_saddle_tally: {
    id: 'clue_ciphered_saddle_tally',
    title: '鞍架夹层暗码货单',
    sourceQuestId: 'sq_16_runaway_pack_mule',
    icon: ICON_KEYS.SCROLL,
    pillar: 'mint_finance',
    tags: ['iron_logistics', 'mint_finance', 'sanctum_coordinates'],
    physicalDescription:
      '惊骡断鞍夹层抽出的防水油纸，以行会算筹暗码记十二批生冷铁真实卸货地。',
    seedForensics: [
      '暗码指明：报称被劫的冷铁矿车皆在南峡换装，尽数运入裂冠圣堂地宫。',
      '暗码载明冷铁与爆破岩油交割比，收货代号“裂冠第七钟台”。',
      '暗码详列生铁入炉量与私铸银产出比，总账终点直指裂冠圣堂。'
    ]
  }
});

export const SIDE_QUESTS = Object.freeze([
  {
    id: 'sq_01_mill_satchel',
    title: '《水车槽底的铅封邮袋》',
    landmarkId: 'mill_sluice',
    landmarkName: '碎石水车泻槽',
    icon: ICON_KEYS.SCROLL,
    npcName: '老磨坊主格伦',
    npcRole: '守槽匠人',
    yieldsExhibitId: 'clue_lead_seal_writ',
    worldEffectFlag: 'waterwheel_freed',
    hookScene:
      '停转巨轮下积着黑水。老格伦拄铁钩叹气——卡死底轴的并非浮木，浑水下缠着冷铁链与鼓胀油布邮袋，轴缝还卡着半截断箭。',
    approaches: [
      {
        id: 'check_pry_wheel',
        skill: '运动',
        dc: 12,
        label: formatBG3CheckOption('运动', 12, '踏入寒水抵住轮辐，硬扳卡死的底轴。'),
        successOutcome:
          '铁箍刺耳呻吟，巨轮倒转半格。你赶在激流卷走前捞起拴铁链的信使袋，取得《蚀纹铅封密函》。',
        failOutcome:
          '湿苔滑脚，轮辐反震擦伤肩头（受 2 点钝击伤），幸而铁钩挂住袋带，仍将《蚀纹铅封密函》拖上岸。',
        failDamage: 2
      },
      {
        id: 'check_inspect_arrow',
        skill: '察觉',
        dc: 12,
        label: formatBG3CheckOption('察觉', 12, '审视轴缝银漆断箭，顺铁链摸清暗扣。'),
        successOutcome:
          '那是刷防水暗银漆的军制破甲锥——凶手沉尸灭口却卷入水轮。你挑开链扣，完好取出《蚀纹铅封密函》。',
        failOutcome:
          '急流迷眼，你耗了半刻钟方以铁钩拽出缠死的邮袋，取得《蚀纹铅封密函》。'
      },
      {
        id: 'check_sleight_hook',
        skill: '巧手',
        dc: 13,
        label: formatBG3CheckOption('巧手', 13, '借长钩细绳暗套袋口，瞒过磨坊主起出密函。'),
        successOutcome:
          '水花掩映间铁钩轻挑，邮袋滑入怀中；水车轰鸣重转，老格伦只当腐木松脱。你取得《蚀纹铅封密函》。',
        failOutcome:
          '绳套滑脱惊动老格伦，你付三枚银币买下打捞物，顺利拿到《蚀纹铅封密函》。'
      }
    ]
  },

  {
    id: 'sq_02_bridge_goblins',
    title: '《石桥上的地精劫铁队》',
    landmarkId: 'stone_arch_bridge',
    landmarkName: '双层断崖石拱桥',
    icon: ICON_KEYS.SWORD,
    npcName: '碎耳格鲁克',
    npcRole: '地精劫掠小头目',
    yieldsExhibitId: 'clue_minted_silver_ingot',
    worldEffectFlag: 'stone_bridge_cleared',
    triggersEncounter: 'bridge_goblin_ambush',
    hookScene:
      '翻倒的矿车堵住下层桥心，遇害车夫钱袋未动，生冷铁却被搬空。四名锁甲地精据守上层桥拱，头目腰囊沉甸甸坠着银块。',
    approaches: [
      {
        id: 'tactical_elevation_ambush',
        skill: '运动',
        dc: 12,
        label: formatBG3CheckOption('运动', 12, '借断石跃上上层桥拱，将头目推落九米深涧。'),
        successOutcome:
          '你抢占高栏暴起发难，头目惨叫坠涧；余党溃散后，你自其遗落腰囊搜出《新铸无铭官银锭》。',
        failOutcome:
          '碎石滑响惊动哨兵，上下桥面激战爆发；击溃劫匪后，你自头目怀中搜出《新铸无铭官银锭》。',
        startsCombatOnFail: true
      },
      {
        id: 'check_deceive_goblins',
        skill: '欺瞒',
        dc: 14,
        label: formatBG3CheckOption('欺瞒', 14, '亮出半枚灰蜡印，怒斥它们误劫“圣堂内环”矿车。'),
        successOutcome:
          '格鲁克吓得缩颈，忙掏出《新铸无铭官银锭》赌咒是奉灰袍大人木签行事，旋即率众仓皇退去。',
        failOutcome:
          '头目黄眼珠嗅出破绽，吹响骨哨放箭——激战过后，你自其尸身取走《新铸无铭官银锭》。',
        startsCombatOnFail: true
      },
      {
        id: 'check_intimidate_goblins',
        skill: '威吓',
        dc: 13,
        label: formatBG3CheckOption('威吓', 13, '一剑劈裂火油木栏，喝令留下买命钱滚出石桥。'),
        successOutcome:
          '火星溅油令群匪胆寒，头目丢下《新铸无铭官银锭》与半车冷铁，蹿入雾林逃命。',
        failOutcome:
          '地精仗高地弩手死战不退，清剿残敌后，你在焦黑桥面拾起《新铸无铭官银锭》。',
        startsCombatOnFail: true
      }
    ]
  },

  {
    id: 'sq_03_cellar_weeping',
    title: '《橡木桶旅店地窖的哭声》',
    landmarkId: 'oak_cask_cellar',
    landmarkName: '橡木桶旅店地窖',
    icon: ICON_KEYS.HEAL,
    npcName: '旅店老板娘玛尔塔',
    npcRole: '橡木桶旅店东家',
    yieldsExhibitId: 'clue_quicksilver_blood_sample',
    worldEffectFlag: 'quarry_mason_stabilized',
    hookScene:
      '夜深吧台冷清，老板娘玛尔塔端热汤走向酒桶后的活板门。门缝传出压抑抽搐声，苦艾药气里混着金属腥甜。',
    approaches: [
      {
        id: 'check_medicine_mason',
        skill: '医术',
        dc: 13,
        label: formatBG3CheckOption('医术', 13, '掀开伤臂麻布，以硫磺炭粉吸出皮下水银细珠。'),
        successOutcome:
          '青黑血管随银珠析出渐平。玛尔塔含泪致谢，交出换下的《凝汞渗血绷带》，言明妹夫自南峡密工营逃出。',
        failOutcome:
          '毒入骨髓，你仅能以药膏暂压高热。玛尔塔见你非官差，颤声将《凝汞渗血绷带》塞入你手。'
      },
      {
        id: 'check_insight_marta',
        skill: '洞悉',
        dc: 12,
        label: formatBG3CheckOption('洞悉', 12, '迎着她围裙后暗握菜刀的手，摊掌表明在查失踪矿工。'),
        successOutcome:
          '玛尔塔卸下防备引你下窖。呓语石匠死抓你袖口指向南崖，你取得铁证《凝汞渗血绷带》。',
        failOutcome:
          '玛尔塔初不肯认，直至窖下传来翻倒闷响方放你施救，你由此取得《凝汞渗血绷带》。'
      }
    ]
  },

  {
    id: 'sq_04_inverted_nails',
    title: '《铁匠炉膛里的逆铭银钉》',
    landmarkId: 'gorge_smithy',
    landmarkName: '峡谷冷铁锻坊',
    icon: ICON_KEYS.DIP,
    npcName: '老铁匠巴尔德',
    npcRole: '灰铁行会大师铁匠',
    yieldsExhibitId: 'clue_inverted_ward_nail',
    worldEffectFlag: 'smithy_forge_reopened',
    hookScene:
      '锻坊半掩，老巴尔德靠冷砧闷灌烈酒，催货木牌弃于泥中。熄灭的炉膛埋着砸碎砂模，灰里透出几丝银白冷光。',
    approaches: [
      {
        id: 'check_arcana_forge',
        skill: '奥术',
        dc: 13,
        label: formatBG3CheckOption('奥术', 13, '捻起炉灰银屑，点破他私锻了逆向破界冷铁钉。'),
        successOutcome:
          '巴尔德面色煞白：“禁声！蒙面人挟我孙女逼铸十三枚六棱钉……我在淬火槽底暗留了一根。”他撬砖交出《逆铭冷铁长钉》。',
        failOutcome:
          '巴尔德咬死不认，你趁其醉倒自炉膛暗格残模中起出未交货的《逆铭冷铁长钉》。'
      },
      {
        id: 'check_investigation_mold',
        skill: '调查',
        dc: 12,
        label: formatBG3CheckOption('调查', 12, '拼接炉内碎砂模，复原六棱长钉的倒钩凹槽。'),
        successOutcome:
          '倒钩纹路拼出，巴尔德长叹吐实，自淬火桶夹层取出样钉《逆铭冷铁长钉》，求你查清买主图谋。',
        failOutcome:
          '砂模过碎，你探索半晌方在风箱底座下摸出滚落的《逆铭冷铁长钉》。'
      }
    ]
  },

  {
    id: 'sq_05_abbey_ledger',
    title: '《沉钟修道院的刮改税册》',
    landmarkId: 'sunken_bell_abbey',
    landmarkName: '沉钟修道院藏经阁',
    icon: ICON_KEYS.SCROLL,
    npcName: '苦艾修女玛格达',
    npcRole: '藏经阁守卷人',
    yieldsExhibitId: 'clue_scraped_tithe_ledger',
    worldEffectFlag: 'abbey_reformists_contacted',
    hookScene:
      '藏经阁浮动着苦艾干冷气息。玛格达修女对着新呈什一税册紧蹙眉头——数页犊皮薄得透光，显是被浮石刮去原字重写。',
    approaches: [
      {
        id: 'check_investigation_palimpsest',
        skill: '调查',
        dc: 13,
        label: formatBG3CheckOption('调查', 13, '烛火贴背斜照，再刷没食子酸水显出底层铁胆旧墨。'),
        successOutcome:
          '淡青旧字逐行浮现：失踪朝圣客与冷铁转运数触目惊心。玛格达凛然将《刮改的双层什一税册》托付予你。',
        failOutcome:
          '酸水微晕表墨，然转运数目与“裂冠”落款依旧清晰，你顺利取得《刮改的双层什一税册》。'
      },
      {
        id: 'check_religion_abbey',
        skill: '宗教',
        dc: 12,
        label: formatBG3CheckOption('宗教', 12, '引守夜旧典“死魂勿入伪账”之戒，劝她交出税册。'),
        successOutcome:
          '古戒击穿修女顾虑，她自暗屉取出最核心的《刮改的双层什一税册》郑重交托。',
        failOutcome:
          '玛格达欲言又止，刻意转身添油，任你将案上《刮改的双层什一税册》收入囊中。'
      }
    ]
  },

  {
    id: 'sq_06_well_astrolabe',
    title: '《枯井底的星盘残轮》',
    landmarkId: 'old_courtyard_well',
    landmarkName: '荒废驿院枯井',
    icon: ICON_KEYS.EYE,
    npcName: '拾荒少年皮普',
    npcRole: '驿院马童',
    yieldsExhibitId: 'clue_brass_astrolabe_ring',
    worldEffectFlag: 'courtyard_well_explored',
    hookScene:
      '荒院枯井深逾三米，下截铁梯被齐根锯断。马童皮普扒着井沿低语：昨夜灰袍人在井畔争执，将一件沉重铜器掷入了井底青泥。',
    approaches: [
      {
        id: 'check_arcana_astrolabe',
        skill: '奥术',
        dc: 14,
        label: formatBG3CheckOption('奥术', 14, '跃下枯井起出铜轮，当场解算焊死游标的食相经纬。'),
        successOutcome:
          '拂去铜锈，正是司辰星盘核心子午环，坐标死锁南峡裂冠绝壁。你获得《刻有裂冠坐标的黄铜星盘轮》。',
        failOutcome:
          '你缒绳井底取出《刻有裂冠坐标的黄铜星盘轮》，虽未尽解度数，内圈“裂冠”铭文却一目了然。'
      },
      {
        id: 'check_athletics_well',
        skill: '运动',
        dc: 11,
        label: formatBG3CheckOption('运动', 11, '扣住井壁湿滑凸石徒手攀落，拔出泥中铜器。'),
        successOutcome:
          '你轻巧落底，自落叶淤泥间拔出《刻有裂冠坐标的黄铜星盘轮》，攀跃重返地面。',
        failOutcome:
          '湿苔滑足崴伤脚踝（受 1 点钝击伤），仍顺利带出《刻有裂冠坐标的黄铜星盘轮》。',
        failDamage: 1
      }
    ]
  },

  {
    id: 'sq_07_missing_sentry',
    title: '《断崖巡林客的失踪哨兵》',
    landmarkId: 'cliff_watchtower',
    landmarkName: '霜松断崖哨台',
    icon: ICON_KEYS.BOOT,
    npcName: '独眼队长伊格纳茨',
    npcRole: '霜松巡林卫统领',
    yieldsExhibitId: 'clue_silver_fletched_shaft',
    worldEffectFlag: 'warden_sentry_fate_known',
    hookScene:
      '霜松哨台空留夜哨斗篷。独眼伊格纳茨蹲在九米断崖边面色铁青：靴印在崖缘骤断，石面残留黑油焦痕与一道金属刮印。',
    approaches: [
      {
        id: 'check_perception_ledge',
        skill: '察觉',
        dc: 13,
        label: formatBG3CheckOption('察觉', 13, '细辨崖石刮印——那是重弩破甲箭擦留的银漆残屑。'),
        successOutcome:
          '你垂绳半腰枯松拔出《银漆尾羽断箭》，坐实哨兵遭暗卫以油腻术封路、重弩轰落。伊格纳茨切齿铭记此情。',
        failOutcome:
          '你绕下崖底乱石滩搜寻半晌，在破损皮甲旁拾获《银漆尾羽断箭》。'
      },
      {
        id: 'check_athletics_climb',
        skill: '运动',
        dc: 12,
        label: formatBG3CheckOption('运动', 12, '抓老松盘根徒手攀下峭壁，搜检崖底灌木。'),
        successOutcome:
          '你于崖底荆棘间寻获遇害哨兵遗物，拔出洞穿肩甲的《银漆尾羽断箭》。',
        failOutcome:
          '碎石磨破掌心，你稳住身形降落崖底，带回《银漆尾羽断箭》。'
      }
    ]
  },

  {
    id: 'sq_08_sluice_dispute',
    title: '《两村争水闸》',
    landmarkId: 'upper_diversion_gate',
    landmarkName: '上游分水铁闸',
    icon: ICON_KEYS.DIP,
    npcName: '硝皮匠头领鲁道夫',
    npcRole: '下游溪谷村民代表',
    yieldsExhibitId: 'clue_cinnabar_tailings',
    worldEffectFlag: 'sluice_dispute_settled',
    hookScene:
      '分水铁闸前草叉相向，磨坊佃户与下游硝皮匠怒目对峙。近三日溪浮暗红毒沫、牲畜暴毙，两村各咬定对方投毒。',
    approaches: [
      {
        id: 'check_persuasion_villagers',
        skill: '游说',
        dc: 13,
        label: formatBG3CheckOption('游说', 13, '喝令放下草叉，当众起闸清淤查验毒砂源头。'),
        successOutcome:
          '众人慑服合力起闸。涌出的并非鞣革灰水，而是南山古暗渠冲下的暗红重砂——你收起《上游暗渠的朱砂汞渣》，止息械斗。',
        failOutcome:
          '众人喧嚷不止，你径直涉水自上游暗渠口掏出《上游暗渠的朱砂汞渣》，铁证当前两村顿时失声。'
      },
      {
        id: 'check_investigation_sediment',
        skill: '调查',
        dc: 12,
        label: formatBG3CheckOption('调查', 12, '逆着银沫勘查铁闸上游二十步外的古涵洞口。'),
        successOutcome:
          '你在藤蔓掩映的古圣堂泄水口刮下厚重朱砂结晶，取得《上游暗渠的朱砂汞渣》。',
        failOutcome:
          '你蹚过寒流，自闸门齿槽深处刮出沉淀的《上游暗渠的朱砂汞渣》。'
      }
    ]
  },

  {
    id: 'sq_09_blind_pilgrim',
    title: '《夜半敲门的盲眼朝圣客》',
    landmarkId: 'inn_porch_night',
    landmarkName: '旅店夜雨门廊',
    icon: ICON_KEYS.CHALICE,
    npcName: '盲眼老钟工约书亚',
    npcRole: '逃亡的守钟老人',
    yieldsExhibitId: 'clue_seven_knell_rubbing',
    worldEffectFlag: 'blind_pilgrim_sheltered',
    hookScene:
      '冷雨敲打门廊。眼缠焦黑麻布的老者摸索叩门，双目显是被炽白炉光生生灼瞎，干裂唇间反复低哼七拍古钟节律。',
    approaches: [
      {
        id: 'check_religion_knell',
        skill: '宗教',
        dc: 13,
        label: formatBG3CheckOption('宗教', 13, '轻声续上后半句守夜古祷：“六响归寂，七响莫叩。”'),
        successOutcome:
          '老者剧震，枯指紧扣你手腕：“守夜人未绝……快拆我衣衬！”他将冒死拓下的《七响裂钟铭文拓片》交入你手。',
        failOutcome:
          '你奉热汤干粮安顿老者，他梦醒感念善意，拆开内衬赠予《七响裂钟铭文拓片》。'
      },
      {
        id: 'check_insight_pilgrim',
        skill: '洞悉',
        dc: 12,
        label: formatBG3CheckOption('洞悉', 12, '留意他每闻远处蹄声便下意识护住左胸衣衬。'),
        successOutcome:
          '你温言许诺绝不将他交予修道院或哨兵，老者卸下防备，取出贴身缝藏的《七响裂钟铭文拓片》。',
        failOutcome:
          '耐心安抚良久，老者确认你并非追兵，颤手交出《七响裂钟铭文拓片》。'
      }
    ]
  },

  {
    id: 'sq_10_bought_out_saltpeter',
    title: '《被买空的硝石与火油》',
    landmarkId: 'guild_depot',
    landmarkName: '行商公会货栈',
    icon: ICON_KEYS.FIREBALL,
    npcName: '总账房霍尔顿·铁秤',
    npcRole: '灰铁商会驻驿商督',
    yieldsExhibitId: 'clue_saltpeter_requisition',
    worldEffectFlag: 'depot_manifest_inspected',
    hookScene:
      '公会货栈空荡回响。总账房霍尔顿拨着算盘面色阴沉：三车冷铁逾期未至，三日前更有神秘买主以足银提空了四十桶硝石与猛火岩油。',
    approaches: [
      {
        id: 'check_sleight_lockbox',
        skill: '巧手',
        dc: 13,
        label: formatBG3CheckOption('巧手', 13, '趁霍尔顿转身核单，以钢针挑开铁匣暗锁取单。'),
        successOutcome:
          '锁簧轻弹，你将匣底盖有灰蜡裂冠印的《灰蜡火油征购单》悄然纳入袖中。',
        failOutcome:
          '簧片轻响被察觉，你索性摊牌陈明疑点，老商督权衡后主动交出《灰蜡火油征购单》副本。'
      },
      {
        id: 'check_deception_auditor',
        skill: '欺瞒',
        dc: 13,
        label: formatBG3CheckOption('欺瞒', 13, '低声自称总会暗派核销员，调阅大宗火油出库凭据。'),
        successOutcome:
          '霍尔顿见你熟稔行会切口，不敢怠慢，立时奉上《灰蜡火油征购单》。',
        failOutcome:
          '霍尔顿将信将疑，待你应允追查失踪铁车，仍将《灰蜡火油征购单》交你参详。'
      }
    ]
  },

  {
    id: 'sq_11_sarcophagus_double',
    title: '《古墓石棺里的活人替身》',
    landmarkId: 'barrow_crypt',
    landmarkName: '峡谷古冢石室',
    icon: ICON_KEYS.SKULL,
    npcName: '吓疯的盗墓贼瘸腿芬恩',
    npcRole: '荒野摸金客',
    yieldsExhibitId: 'clue_brass_visage_mask',
    worldEffectFlag: 'barrow_double_rescued',
    hookScene:
      '雾林旧朝石冢被撬开封石，盗墓贼弃锹溃逃。幽冷石棺盖斜敞，棺内并非枯骨，而是一名胸口微伏、面焊精致黄铜面具的活人。',
    approaches: [
      {
        id: 'check_medicine_unmask',
        skill: '医术',
        dc: 14,
        label: formatBG3CheckOption('医术', 14, '先断颈脉水银滴管，再轻卸紧贴皮肉的黄铜覆面。'),
        successOutcome:
          '你精准止住排异痉挛救下昏迷囚徒，完整卸下内衬银丝的《封魂黄铜覆面具》。',
        failOutcome:
          '卸面时触动微弱麻痹符文令囚徒深睡，你收起《封魂黄铜覆面具》并将伤者送旅店安置。'
      },
      {
        id: 'check_arcana_mask',
        skill: '奥术',
        dc: 13,
        label: formatBG3CheckOption('奥术', 13, '以奥术微光解析额心灌汞孔回路，逆向解扣。'),
        successOutcome:
          '锁扣应声弹开，面具内壁禁术纹路完好无损，取得《封魂黄铜覆面具》。',
        failOutcome:
          '你强挑银丝卸下《封魂黄铜覆面具》，内模威严骨相依旧清晰可辨。'
      }
    ]
  },

  {
    id: 'sq_12_fake_wax_orders',
    title: '《佣兵哨卡的假火漆调令》',
    landmarkId: 'south_gorge_barricade',
    landmarkName: '南峡木栅哨卡',
    icon: ICON_KEYS.SHIELD,
    npcName: '哨卡头目疤脸科尔',
    npcRole: '灰蜡私兵队长',
    yieldsExhibitId: 'clue_forged_transfer_seal',
    worldEffectFlag: 'south_barricade_exposed',
    triggersEncounter: 'south_barricade_skirmish',
    hookScene:
      '新砍松木拒马封死南峡古栈道。疤脸科尔率四名持戟佣兵扼守窄口，扬起朱印羊皮令，声称奉兵部钧令封山剿匪。',
    approaches: [
      {
        id: 'check_investigation_wax',
        skill: '调查',
        dc: 13,
        label: formatBG3CheckOption('调查', 13, '迎风轻嗅，当众点破真兵部火漆掺没药而非劣质松脂。'),
        successOutcome:
          '两名正规军出身的佣兵面色剧变当场退散；科尔见势不妙，弃下《松脂伪造的调防印泥》仓皇逃往外环。',
        failOutcome:
          '科尔恼羞成怒挥戟扑来，窄道激战过后，你自其怀中搜出《松脂伪造的调防印泥》。',
        startsCombatOnFail: true
      },
      {
        id: 'check_intimidation_barricade',
        skill: '威吓',
        dc: 14,
        label: formatBG3CheckOption('威吓', 14, '按剑踏前，冷声喝破伪造兵部印信按律当诛九族。'),
        successOutcome:
          '科尔额角渗汗，乖乖奉上雇主所发的《松脂伪造的调防印泥》，挪开拒马放行。',
        failOutcome:
          '私兵恃险顽抗，清剿过后你缴获了《松脂伪造的调防印泥》。',
        startsCombatOnFail: true
      }
    ]
  },

  {
    id: 'sq_13_charcoal_kiln_bones',
    title: '《炭窑灰坑里的融毁徽记》',
    landmarkId: 'mistwood_kilns',
    landmarkName: '雾林烧炭窑',
    icon: ICON_KEYS.EYE,
    npcName: '烧炭翁托马斯',
    npcRole: '雾林守窑人',
    yieldsExhibitId: 'clue_melted_inspector_badge',
    worldEffectFlag: 'inspector_murder_uncovered',
    hookScene:
      '雾林三号闷窑昨夜炉温奇高。烧炭翁托马斯蹲在灰口发抖——清晨扒炭时，白灰里竟滚出半截皮带扣与烧变形的黄铜牌。',
    approaches: [
      {
        id: 'check_perception_kiln',
        skill: '察觉',
        dc: 11,
        label: formatBG3CheckOption('察觉', 11, '勘验窑口双排重靴印与拖拽血痕，细筛灰坑。'),
        successOutcome:
          '你自炉箅死角筛出刻有私章的《半融的稽查官铜牌》，证实失踪稽查官昨夜已遭灭口焚尸。',
        failOutcome:
          '托马斯哆嗦着交出早起藏于柴堆的《半融的稽查官铜牌》，只求莫将他牵扯入官案。'
      },
      {
        id: 'check_persuasion_charcoal',
        skill: '游说',
        dc: 12,
        label: formatBG3CheckOption('游说', 12, '塞两枚银币买炭，许诺替他将烫手铜牌带离雾林。'),
        successOutcome:
          '老翁如释重负，交出《半融的稽查官铜牌》，并指认凶手退往南峡水门。',
        failOutcome:
          '老翁踌躇片刻，指了指柴棚暗格，任你取走《半融的稽查官铜牌》。'
      }
    ]
  },

  {
    id: 'sq_14_ferryman_night_toll',
    title: '《哑巴渡夫的半夜渡资》',
    landmarkId: 'blackwater_ford',
    landmarkName: '黑水浅滩渡口',
    icon: ICON_KEYS.BOOT,
    npcName: '哑巴渡夫老鸦',
    npcRole: '黑水河摆渡人',
    yieldsExhibitId: 'clue_lead_crate_manifest_chip',
    worldEffectFlag: 'river_smuggling_route_mapped',
    hookScene:
      '芦苇苍黄。失语老渡夫在船头补网，仅载行人的小驳船却压出极深重货水线，舱板缝嵌着铅皮碎屑。',
    approaches: [
      {
        id: 'check_insight_ferryman',
        skill: '洞悉',
        dc: 12,
        label: formatBG3CheckOption('洞悉', 12, '顺他频瞟船尾活舱盖的目光，打手势问昨夜押船人来路。'),
        successOutcome:
          '老渡夫比出割喉手势，撬开尾板递来重箱遗落的《铅衬木箱的烙印木牌》。',
        failOutcome:
          '老渡夫不敢比划，却默许你掀开舱板，自积水缝中起出《铅衬木箱的烙印木牌》。'
      },
      {
        id: 'check_sleight_boat',
        skill: '巧手',
        dc: 12,
        label: formatBG3CheckOption('巧手', 12, '假意登船系带，探指摸出松动舱板下的藏物。'),
        successOutcome:
          '你不着痕迹摸出烙有“直抵裂冠水门”的《铅衬木箱的烙印木牌》。',
        failOutcome:
          '木板轻响惊动渡夫，你掷下一枚银币作渡资，顺势带走《铅衬木箱的烙印木牌》。'
      }
    ]
  },

  {
    id: 'sq_15_shrine_brazier_ash',
    title: '《路边荒祠的冷焰骨灰》',
    landmarkId: 'roadside_shrine',
    landmarkName: '断碑荒祠',
    icon: ICON_KEYS.FIREBALL,
    npcName: '无名荒祠',
    npcRole: '旧神残龛',
    yieldsExhibitId: 'clue_violet_ash_phial',
    worldEffectFlag: 'cold_flame_sampled',
    hookScene:
      '岔路荒龛爬满枯藤，碗心却跃动一簇淡紫火苗。凑近半尺全无暖意，呼出白气反在石檐凝成薄霜。',
    approaches: [
      {
        id: 'check_arcana_flame',
        skill: '奥术',
        dc: 13,
        label: formatBG3CheckOption('奥术', 13, '以铅衬玻璃管隔绝魔网回响，刮取碗底带骨渣的紫灰。'),
        successOutcome:
          '冷焰于管内凝作紫霜，你完好封存位面排异残渣《冷焰紫灰玻璃管》。',
        failOutcome:
          '极寒火苗冻麻指尖（受 1 点冷冻伤），你仍咬牙装满《冷焰紫灰玻璃管》。',
        failDamage: 1
      },
      {
        id: 'check_religion_shrine',
        skill: '宗教',
        dc: 12,
        label: formatBG3CheckOption('宗教', 12, '诵古圣堂敛骨安魂短祷，待紫焰伏低后收灰。'),
        successOutcome:
          '躁动紫火渐息，你自指骨残片间稳妥收起《冷焰紫灰玻璃管》。',
        failOutcome:
          '残龛久无神眷，你改以匕首尖拨灰入瓶，取得《冷焰紫灰玻璃管》。'
      }
    ]
  },

  {
    id: 'sq_16_runaway_pack_mule',
    title: '《惊逃驮骡鞍袋里的密账》',
    landmarkId: 'thorn_ravine',
    landmarkName: '荆棘裂谷小径',
    icon: ICON_KEYS.SCROLL,
    npcName: '受惊的灰铁驮骡',
    npcRole: '脱缰商队牲口',
    yieldsExhibitId: 'clue_ciphered_saddle_tally',
    worldEffectFlag: 'ciphered_tally_recovered',
    hookScene:
      '荆棘小径响鼻急促。臀插黑羽断箭的商会老骡困在乱石间尥蹶子，货筐滚落，断裂木鞍内侧露出一角油布暗格。',
    approaches: [
      {
        id: 'check_medicine_mule',
        skill: '医术',
        dc: 11,
        label: formatBG3CheckOption('医术', 11, '拔除浅箭敷草止血，安抚老骡后拆取暗格。'),
        successOutcome:
          '老骡温顺垂首，你自鞍架夹层完好抽出算筹写就的《鞍架夹层暗码货单》。',
        failOutcome:
          '拔箭时老骡踢翻碎石，你闪身割断鞍带，自断框取出《鞍架夹层暗码货单》。'
      },
      {
        id: 'check_sleight_saddle',
        skill: '巧手',
        dc: 13,
        label: formatBG3CheckOption('巧手', 13, '趁老骡喘息，薄刃挑开铜销抽出夹层油纸。'),
        successOutcome:
          '铜销滑落，你毫发无损抽出记有十二批冷铁去向的《鞍架夹层暗码货单》。',
        failOutcome:
          '铜销锈死，你直接掰裂松木夹板，将《鞍架夹层暗码货单》收入囊中。'
      }
    ]
  }
]);

export class DeductionBoard {
  constructor({ conspiracyIndex = 0, onEmergence = null } = {}) {
    this.conspiracyIndex = conspiracyIndex;
    this.onEmergence = onEmergence;
    this.cluesFound = [];
    this.links = [];
    this.emerged = false;
    this.emergenceTriad = null;
  }

  hasClue(exhibitId) {
    return this.cluesFound.some((c) => c.id === exhibitId);
  }

  addExhibit(exhibitId) {
    const raw = EXHIBITS[exhibitId];
    if (!raw) return { added: false, reason: '未知的证物编号。' };
    if (this.hasClue(exhibitId)) {
      return { added: false, alreadyFound: true, exhibit: this.getExhibit(exhibitId) };
    }

    const hydrated = {
      id: raw.id,
      title: raw.title,
      sourceQuestId: raw.sourceQuestId,
      icon: raw.icon,
      pillar: raw.pillar,
      tags: [...raw.tags],
      physicalDescription: raw.physicalDescription,
      forensicNote: raw.seedForensics[this.conspiracyIndex] || raw.seedForensics[0],
      discoveredOrder: this.cluesFound.length + 1
    };

    this.cluesFound.push(hydrated);
    const autoTriad = this.findBestCorroboratingTriad();

    return {
      added: true,
      exhibit: hydrated,
      totalCluesFound: this.cluesFound.length,
      readyToEmerge: Boolean(autoTriad),
      suggestedTriad: autoTriad
    };
  }

  getExhibit(exhibitId) {
    return this.cluesFound.find((c) => c.id === exhibitId) || null;
  }

  evaluatePair(idA, idB) {
    if (idA === idB) return { valid: false, reason: '同一件证物无法自我印证。' };
    const a = this.getExhibit(idA);
    const b = this.getExhibit(idB);
    if (!a || !b) return { valid: false, reason: '尚未收齐所选证物。' };

    const sharedTags = a.tags.filter((t) => b.tags.includes(t));
    const distinctPillars = a.pillar !== b.pillar;
    if (sharedTags.length === 0 && !distinctPillars) {
      return { valid: false, reason: '两件证物同属单一旁证，尚需跨维度物证串联。' };
    }

    const FORENSIC_LABELS_ZH = {
      official_coverup: '官署黑幕',
      mint_finance: '脏银流向',
      iron_logistics: '冷铁秘运',
      abyssal_ritual: '深渊邪仪',
      quicksilver_alchemy: '银汞炼成',
      sanctum_coordinates: '圣堂方位',
      silver_arrows: '银羽冷箭'
    };
    const threadLabel =
      sharedTags.length > 0
        ? `同指${sharedTags.map((t) => FORENSIC_LABELS_ZH[t] || t).join('与')}`
        : `贯通${FORENSIC_LABELS_ZH[a.pillar] || a.pillar}与${FORENSIC_LABELS_ZH[b.pillar] || b.pillar}`;

    return {
      valid: true,
      fromId: idA,
      toId: idB,
      sharedTags,
      distinctPillars,
      note: `《${a.title}》与《${b.title}》互证（${threadLabel}）。`
    };
  }

  linkClues(idA, idB) {
    const check = this.evaluatePair(idA, idB);
    if (!check.valid) return { ok: false, reason: check.reason };

    const exists = this.links.some(
      (l) => (l.fromId === idA && l.toId === idB) || (l.fromId === idB && l.toId === idA)
    );
    if (!exists) {
      this.links.push({
        fromId: idA,
        toId: idB,
        sharedTags: check.sharedTags,
        note: check.note
      });
    }

    const connectedTriad = this._findLinkedTriadComponent();
    let emergencePayload = null;
    if (connectedTriad && !this.emerged) {
      emergencePayload = this.triggerEmergence(connectedTriad);
    }

    return {
      ok: true,
      link: check,
      totalLinks: this.links.length,
      emerged: this.emerged,
      emergencePayload
    };
  }

  _findLinkedTriadComponent() {
    if (this.links.length < 2) return null;
    const adj = new Map();
    for (const l of this.links) {
      if (!adj.has(l.fromId)) adj.set(l.fromId, new Set());
      if (!adj.has(l.toId)) adj.set(l.toId, new Set());
      adj.get(l.fromId).add(l.toId);
      adj.get(l.toId).add(l.fromId);
    }

    for (const [centerId, neighbors] of adj.entries()) {
      const arr = Array.from(neighbors);
      if (arr.length >= 2) {
        return [arr[0], centerId, arr[1]];
      }
    }
    return null;
  }

  findBestCorroboratingTriad() {
    const n = this.cluesFound.length;
    if (n < 3) return null;

    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        for (let k = j + 1; k < n; k += 1) {
          const trio = [this.cluesFound[i], this.cluesFound[j], this.cluesFound[k]];
          const pillars = new Set(trio.map((c) => c.pillar));
          const allTags = new Set(trio.flatMap((c) => c.tags));
          if (pillars.size >= 2 && allTags.size >= 3) {
            return trio.map((c) => c.id);
          }
        }
      }
    }
    return this.cluesFound.slice(0, 3).map((c) => c.id);
  }

  triggerEmergence(triadIds = null) {
    if (this.emerged) return { alreadyEmerged: true, triadIds: this.emergenceTriad };
    const chosen = triadIds || this.findBestCorroboratingTriad();
    if (!chosen || chosen.length < 3) {
      return { ok: false, reason: '推演板上尚不足三件互证铁证。' };
    }

    const [c1, c2, c3] = chosen;
    if (!this.links.some((l) => (l.fromId === c1 && l.toId === c2) || (l.fromId === c2 && l.toId === c1))) {
      this.links.push({ fromId: c1, toId: c2, sharedTags: [], note: `《${EXHIBITS[c1].title}》印证《${EXHIBITS[c2].title}》` });
    }
    if (!this.links.some((l) => (l.fromId === c2 && l.toId === c3) || (l.fromId === c3 && l.toId === c2))) {
      this.links.push({ fromId: c2, toId: c3, sharedTags: [], note: `《${EXHIBITS[c2].title}》直指《${EXHIBITS[c3].title}》` });
    }

    this.emerged = true;
    this.emergenceTriad = [...chosen];

    const payload = {
      ok: true,
      triadIds: [...chosen],
      triadTitles: chosen.map((id) => EXHIBITS[id]?.title || id)
    };

    if (typeof this.onEmergence === 'function') {
      this.onEmergence(payload);
    }
    return payload;
  }

  getSnapshot() {
    return {
      cluesFound: [...this.cluesFound],
      links: [...this.links],
      emerged: this.emerged,
      emergenceTriad: this.emergenceTriad ? [...this.emergenceTriad] : null
    };
  }
}


// ============================================================================
// V18 异界迷宫地下半沉民居谱系与 12 条跨大陆遥相呼应群像因果故事线
// ============================================================================

export const SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES = Object.freeze({
  sunken_dyeworks_stonehouse: {
    id: 'sunken_dyeworks_stonehouse',
    labyrinthFloor: 1,
    nameZh: '一层半沉青石染坊',
    subsidenceEraZh: '第三次魔网浅层沉降（约八十年前）',
    architecturalNoteZh: '青石滤水池与四十口陶制对照水缸保存完好，暗渠活水穿堂而过，栖息着温和的翠玉净水史莱姆群落。',
    primarySagaId: 'saga_09_slime_aqueduct_purification_project'
  },
  wayside_coaching_inn_attic: {
    id: 'wayside_coaching_inn_attic',
    labyrinthFloor: 0,
    nameZh: '官道古驿樟木阁楼',
    subsidenceEraZh: '地表官道与浅层裂隙交界驿舍',
    architecturalNoteZh: '双坡橡木梁架下藏有御膳房香料暗格，推窗可见通往碎石峡谷迷宫入口的旧石阶。',
    primarySagaId: 'saga_01_golden_country_chef'
  },
  subterranean_watermill_cottage: {
    id: 'subterranean_watermill_cottage',
    labyrinthFloor: 2,
    nameZh: '二层半沉暗河水车屋',
    subsidenceEraZh: '第二次魔网裂谷沉降（约一百四十年前）',
    architecturalNoteZh: '地下暗河瀑布依然推动着半嵌岩壁的橡木水轮，屋内铸铁灶台炉火温热，砧板上留有魔物料理手记。',
    primarySagaId: 'saga_01_golden_country_chef'
  },
  submerged_shipwright_cellar: {
    id: 'submerged_shipwright_cellar',
    labyrinthFloor: 2,
    nameZh: '二层潮汐船匠地窖',
    subsidenceEraZh: '第二次魔网海岸沉降（约一百四十年前）',
    architecturalNoteZh: '与灰港海蚀暗河相连的半淹石窖，整排樟木钱箱模具旁饲养着正在换壳的寄居宝箱怪。',
    primarySagaId: 'saga_04_greysail_mimic_smuggling_case'
  },
  sunken_glassblower_atelier: {
    id: 'sunken_glassblower_atelier',
    labyrinthFloor: 3,
    nameZh: '三层半沉玻璃银镜坊',
    subsidenceEraZh: '第二次魔网裂谷沉降（约一百五十年前）',
    architecturalNoteZh: '退火砖炉余温尚存，墙上悬挂数十面水银抛光凹面镜，将萤石微光折射成偏振紫芒。',
    primarySagaId: 'saga_05_petrified_gorge_cockatrice_mirror'
  },
  buried_greenhouse_conservatory: {
    id: 'buried_greenhouse_conservatory',
    labyrinthFloor: 3,
    nameZh: '三层拱顶玻璃花房',
    subsidenceEraZh: '第二次魔网盆地沉降（约一百三十年前）',
    architecturalNoteZh: '地热蒸汽维持着恒温湿润的玻璃穹顶，苗床泥土下埋着会在午夜分声部合唱的曼德拉草群。',
    primarySagaId: 'saga_07_mandrake_midnight_choir_earmuffs'
  },
  icebound_trapper_cabin: {
    id: 'icebound_trapper_cabin',
    labyrinthFloor: 3,
    nameZh: '三层冰封猎人木屋',
    subsidenceEraZh: '北境雪崩竖井连通层（约六十年前）',
    architecturalNoteZh: '松木壁炉旁留着一角兔扒开的通风雪洞，炭笔遗书静静摊在冻硬的橡木圆桌上。',
    primarySagaId: 'saga_08_almiraj_courier_camel_blizzard_rescue'
  },
  sunken_astrologer_pantry: {
    id: 'sunken_astrologer_pantry',
    labyrinthFloor: 3,
    nameZh: '三层半沉星象膳房',
    subsidenceEraZh: '第二次魔网台地沉降（约一百六十年前）',
    architecturalNoteZh: '青铜星盘与古龙语拓片旁堆满风干松针与云崖蜜罐，记录着高空低沸点炙肉秘法。',
    primarySagaId: 'saga_11_sky_island_dragon_recipe_griffon_knight'
  },
  buried_garrison_barracks: {
    id: 'buried_garrison_barracks',
    labyrinthFloor: 4,
    nameZh: '四层半塌卫戍营房',
    subsidenceEraZh: '北关地陷事件（整整四十年前）',
    architecturalNoteZh: '成排武器架与石砌床铺半埋岩层，门廊外一具佩缺角橡叶肩章的独臂活动铠甲仍在默默巡逻。',
    primarySagaId: 'saga_03_living_armor_old_veteran'
  },
  subterranean_wayfarer_inn_kitchen: {
    id: 'subterranean_wayfarer_inn_kitchen',
    labyrinthFloor: 4,
    nameZh: '四层半沉驿站厨房',
    subsidenceEraZh: '第二次魔网峡谷沉降（约一百二十年前）',
    architecturalNoteZh: '宽敞石灶上架着一口传家双格鸳鸯铸铁锅，青瓷坛内封存着前辈冒险团留予后来者的秘制红汤底料。',
    primarySagaId: 'saga_12_four_companions_campfire_hotpot_memories'
  },
  sunken_chapel_vestry: {
    id: 'sunken_chapel_vestry',
    labyrinthFloor: 5,
    nameZh: '五层沉没礼拜堂',
    subsidenceEraZh: '第一次深渊封门大沉降（约一百年前）',
    architecturalNoteZh: '熔断的青铜封门巨闸内侧，彩窗残片映照着圣骑士团长凯乌斯绝笔书就的羊皮封门誓书。',
    primarySagaId: 'saga_06_dullahan_seventh_general_oath'
  },
  buried_masons_guildhall: {
    id: 'buried_masons_guildhall',
    labyrinthFloor: 5,
    nameZh: '五层石匠行会大厅',
    subsidenceEraZh: '初代营造纪元原址（三百年前）',
    architecturalNoteZh: '玄武岩制图巨桌上铺着活体迷宫自愈砌体总图，清道夫硅虫沿着第七列燕尾榫拱心石往复巡检。',
    primarySagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher'
  },
  golden_country_farmstead: {
    id: 'golden_country_farmstead',
    labyrinthFloor: 5,
    nameZh: '五层黄金乡地热田庄',
    subsidenceEraZh: '第一次古王国整体沉降（三百年前）',
    architecturalNoteZh: '穹顶辉光苔藓犹如暖阳，地热温泉滋养着永不凋零的金穗麦浪与甘露果园。',
    primarySagaId: 'saga_01_golden_country_chef'
  },
  clockwork_survey_field_tent: {
    id: 'clockwork_survey_field_tent',
    labyrinthFloor: 0,
    nameZh: '发条考古探方鉴定帐',
    subsidenceEraZh: '近代地表勘探营地',
    architecturalNoteZh: '摆满精密卡尺、放大镜组与无魔力异界机械怀表拆解图的帆布工坊。',
    primarySagaId: 'saga_02_otherworlder_hoshino_pocketwatch'
  },
  sunken_alchemist_spire_study: {
    id: 'sunken_alchemist_spire_study',
    labyrinthFloor: 6,
    nameZh: '六层半沉观星书斋',
    subsidenceEraZh: '初代召唤阵相位坍缩核心（三百年前）',
    architecturalNoteZh: '黑板上的粉笔微积分公式历久弥新，书桌抽屉里静静躺着异界学者星野未能寄回故乡的观测手札。',
    primarySagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    residentJournalBookId: 'book_84_geothermal_smith_hoshino_escapement_sketch'
  },
  underground_stream_watermill_house: {
    id: 'underground_stream_watermill_house',
    labyrinthFloor: 2,
    nameZh: '二层暗河脱毒磨坊',
    subsidenceEraZh: '第二次魔网裂谷沉降（约一百四十年前）',
    architecturalNoteZh: '急流推动橡木水轮带动脱毒冲刷石槽，下层滤池栖息翠玉净水史莱姆，写字台上摊着《F2 暗河磨坊主的水力脱毒与大蝎熬汤手记》。',
    primarySagaId: 'saga_01_golden_country_chef',
    secondarySagaIds: ['saga_09_slime_aqueduct_purification_project'],
    residentJournalBookId: 'book_81_f2_watermill_detox_scorpion_broth_notes'
  },
  monster_gourmet_safe_camp_lodge: {
    id: 'monster_gourmet_safe_camp_lodge',
    labyrinthFloor: 4,
    nameZh: '四层地下料理营屋',
    subsidenceEraZh: '第二次魔网峡谷沉降改造据点（约一百二十年前）',
    architecturalNoteZh: '配备排烟石灶、铸铁大锅架与干燥香料橱的地下安全屋，胡桃木案台留有《芙兰铸铁锅养护录》。',
    primarySagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    secondarySagaIds: ['saga_01_golden_country_chef'],
    residentJournalBookId: 'book_82_senshi_cast_iron_heat_and_monster_fat_care'
  },
  buried_golden_village_farmhouse: {
    id: 'buried_golden_village_farmhouse',
    labyrinthFloor: 5,
    nameZh: '五层黄金乡果园农舍',
    subsidenceEraZh: '第一次古王国整体沉降（三百年前）',
    architecturalNoteZh: '穹顶辉光苔藓映照着嫁接在甘露砧木上的日耀金苹果园，花梨木书案珍藏《沉没黄金乡果农的日耀苹果嫁接与旧王家书》。',
    primarySagaId: 'saga_01_golden_country_chef',
    secondarySagaIds: ['saga_11_sky_island_dragon_recipe_griffon_knight'],
    residentJournalBookId: 'book_83_golden_village_sun_apple_grafting_royal_letter'
  },
  dwarven_geothermal_forge_hut: {
    id: 'dwarven_geothermal_forge_hut',
    labyrinthFloor: 4,
    nameZh: '四层地热铁砧锻庐',
    subsidenceEraZh: '铜砧深层地热勘探期（约九十年前）',
    architecturalNoteZh: '引地热火脉与硫磺火绒藓排风道恒温除湿，青铜绘图桌上铺满《地热铁砧匠对星野十九钻擒纵轮的拆解草图》。',
    primarySagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    secondarySagaIds: ['saga_10_dungeon_cleaner_unmovable_brick_cipher'],
    residentJournalBookId: 'book_84_geothermal_smith_hoshino_escapement_sketch'
  },
  hermit_alchemist_mushroom_grotto_hut: {
    id: 'hermit_alchemist_mushroom_grotto_hut',
    labyrinthFloor: 3,
    nameZh: '三层蕈窟炼金隐庐',
    subsidenceEraZh: '第二次魔网盆地沉降（约一百三十年前）',
    architecturalNoteZh: '巨型发光蓝蕈环抱石屋，后院藤架培育植物羊巴罗梅茨，石蕈书台置有《荧光蕈窟隐士的曼德拉草催眠与巴罗梅茨剪毛札记》。',
    primarySagaId: 'saga_07_mandrake_midnight_choir_earmuffs',
    secondarySagaIds: ['saga_03_living_armor_old_veteran'],
    residentJournalBookId: 'book_85_mushroom_grotto_hermit_mandrake_barometz_notes'
  },
  sunken_canal_lockkeeper_cabin: {
    id: 'sunken_canal_lockkeeper_cabin',
    labyrinthFloor: 2,
    nameZh: '二层沉没水闸看守屋',
    subsidenceEraZh: '第二次魔网海岸沉降（约一百四十年前）',
    architecturalNoteZh: '潮汐水闸铁链横跨暗渠，船台下栖息着换壳期的寄居宝箱怪，航海日志桌上摊开《沉没水闸看守人与宝箱怪寄居蟹共居日记》。',
    primarySagaId: 'saga_04_greysail_mimic_smuggling_case',
    secondarySagaIds: ['saga_09_slime_aqueduct_purification_project'],
    residentJournalBookId: 'book_86_sunken_lockkeeper_mimic_hermit_cohabitation_diary'
  },
  ancient_watchman_gatehouse: {
    id: 'ancient_watchman_gatehouse',
    labyrinthFloor: 4,
    nameZh: '迷宫四层古守门人卫楼',
    subsidenceEraZh: '北关地陷事件（整整四十年前）',
    architecturalNoteZh: '拱券门楼俯瞰半塌北关卫戍营房与巡逻活动铠甲，值班石桌留有《古守门人关于老兵婚戒与活动铠甲群体繁殖的警示录》。',
    primarySagaId: 'saga_03_living_armor_old_veteran',
    secondarySagaIds: ['saga_07_mandrake_midnight_choir_earmuffs'],
    residentJournalBookId: 'book_87_watchman_gatehouse_veteran_ring_living_armor_warning'
  },
  explorer_guild_relay_outpost: {
    id: 'explorer_guild_relay_outpost',
    labyrinthFloor: 5,
    nameZh: '五层公会中继哨站',
    subsidenceEraZh: '初代营造回廊改建中继站（近二十年）',
    architecturalNoteZh: '毗邻第七列燕尾榫基准母砖暗门与北坡通风兔洞，测绘案桌保存着《公会地下中继哨站：清道夫甲虫翻转石砖密文破译稿》。',
    primarySagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    secondarySagaIds: ['saga_08_almiraj_courier_camel_blizzard_rescue'],
    residentJournalBookId: 'book_88_guild_relay_outpost_cleaner_beetle_brick_cipher'
  },
  ruined_noble_courtyard_villa: {
    id: 'ruined_noble_courtyard_villa',
    labyrinthFloor: 5,
    nameZh: '五层白百合沉没别业',
    subsidenceEraZh: '第一次深渊封门大沉降（约一百年前）',
    architecturalNoteZh: '中庭枯井畔盛开吸瘴净魂的幽冥银百合，回廊碑拓书案静置《无头第七将军卸甲夜宿沉没别业之残碑拓片》。',
    primarySagaId: 'saga_06_dullahan_seventh_general_oath',
    secondarySagaIds: ['saga_11_sky_island_dragon_recipe_griffon_knight'],
    residentJournalBookId: 'book_89_ruined_villa_headless_seventh_general_stele_rubbing'
  },
  subterranean_stone_cottage: {
    id: 'subterranean_stone_cottage',
    labyrinthFloor: 3,
    nameZh: '三层采汞试镜农舍',
    subsidenceEraZh: '第二次魔网裂谷沉降（约一百五十年前）',
    architecturalNoteZh: '蒸馏天然辰砂的小火炉旁壁龛嵌着三十七度水银凹镜，木案留存《盲眼匠师托比亚斯早年地下采汞试镜旧稿》。',
    primarySagaId: 'saga_05_petrified_gorge_cockatrice_mirror',
    secondarySagaIds: ['saga_08_almiraj_courier_camel_blizzard_rescue'],
    residentJournalBookId: 'book_90_stone_cottage_tobias_early_mercury_mirror_draft'
  },
  sunken_royal_stone_cottage: {
    id: 'sunken_royal_stone_cottage',
    labyrinthFloor: 3,
    nameZh: '三层旧王领青石村舍',
    subsidenceEraZh: '第二次魔网裂谷沉降（约一百五十年前）',
    architecturalNoteZh: '青石双坡农舍与地热壁炉完好如初，与盲眼银镜匠早年试镜青石农舍同属一片沉降聚落。',
    primarySagaId: 'saga_05_petrified_gorge_cockatrice_mirror',
    residentJournalBookId: 'book_90_stone_cottage_tobias_early_mercury_mirror_draft'
  },
  orc_forager_timber_granary_hut: {
    id: 'orc_forager_timber_granary_hut',
    labyrinthFloor: 4,
    nameZh: '四层半兽人木粮屋',
    subsidenceEraZh: '地下魔物共生补给点（近三十年）',
    architecturalNoteZh: '悬挂风干走路菇与岩盐火腿的原木粮屋，常与矮人芙兰交换铸铁锅护锅油脂与火锅香料。',
    primarySagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    residentJournalBookId: 'book_82_senshi_cast_iron_heat_and_monster_fat_care'
  },
  dwarven_geothermal_smithy_cabin: {
    id: 'dwarven_geothermal_smithy_cabin',
    labyrinthFloor: 4,
    nameZh: '四层地热铁匠石屋',
    subsidenceEraZh: '铜砧深层地热勘探期（约九十年前）',
    architecturalNoteZh: '引地热蒸汽驱动风箱的精密铁匠铺，保存着异界十九钻怀表擒纵轮拆解草图。',
    primarySagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    residentJournalBookId: 'book_84_geothermal_smith_hoshino_escapement_sketch'
  },
  sunken_canal_bell_chapel: {
    id: 'sunken_canal_bell_chapel',
    labyrinthFloor: 2,
    nameZh: '二层沉没水闸钟亭',
    subsidenceEraZh: '第二次魔网海岸沉降（约一百四十年前）',
    architecturalNoteZh: '扼守潮汐暗渠水闸的报潮钟亭小屋，记录着灰帆走私团驱使寄居宝箱怪运银的潮汐时刻。',
    primarySagaId: 'saga_04_greysail_mimic_smuggling_case',
    residentJournalBookId: 'book_86_sunken_lockkeeper_mimic_hermit_cohabitation_diary'
  },
  adventurer_guild_relay_outpost_house: {
    id: 'adventurer_guild_relay_outpost_house',
    labyrinthFloor: 5,
    nameZh: '五层中继哨站石屋',
    subsidenceEraZh: '初代营造回廊改建中继站（近二十年）',
    architecturalNoteZh: '设有传声铜管、补给壁炉与清道夫甲虫翻转石砖密文破译案桌的深层中继据点。',
    primarySagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    residentJournalBookId: 'book_88_guild_relay_outpost_cleaner_beetle_brick_cipher'
  },
  mad_alchemist_hermit_tower_house: {
    id: 'mad_alchemist_hermit_tower_house',
    labyrinthFloor: 3,
    nameZh: '三层蕈窟隐士塔屋',
    subsidenceEraZh: '第二次魔网盆地沉降（约一百三十年前）',
    architecturalNoteZh: '荧光巨蕈簇拥的双层石木塔屋，记录着曼德拉草艾草雾催眠法与巴罗梅茨无损剪毛术。',
    primarySagaId: 'saga_07_mandrake_midnight_choir_earmuffs',
    residentJournalBookId: 'book_85_mushroom_grotto_hermit_mandrake_barometz_notes'
  },
  ancient_seal_keeper_courtyard_manor: {
    id: 'ancient_seal_keeper_courtyard_manor',
    labyrinthFloor: 5,
    nameZh: '五层守印沉没庄园',
    subsidenceEraZh: '第一次深渊封门大沉降（约一百年前）',
    architecturalNoteZh: '白百合骑士团长家族旧宅院，中庭枯井盛开幽冥银百合，廊下留有封门真名残碑拓片。',
    primarySagaId: 'saga_06_dullahan_seventh_general_oath',
    residentJournalBookId: 'book_89_ruined_villa_headless_seventh_general_stele_rubbing'
  }
});

export const INTERCONNECTED_SAGA_THREADS = Object.freeze([
  // -------------------------------------------------------------------------
  // SAGA 01: 《沉没黄金乡的御厨与魔物食谱》
  // -------------------------------------------------------------------------
  {
    id: 'saga_01_golden_country_chef',
    index: 1,
    title: '《沉没黄金乡的御厨与魔物食谱》',
    subtitle: '拒毒流放的王都总厨、暗河水车屋的矮人铁锅与第五层黄金麦浪的百味本草',
    toneTags: ['异界美食生态', '朝堂清流冤案', '跨层师徒唱和'],
    regionsSpanned: [
      'anchor_mill_gorge',
      'anchor_high_town',
      'subterranean_watermill_cottage',
      'settlement_goldensheaf_hamlet',
      'golden_country_farmstead'
    ],
    linkedBookIds: [
      'book_53_senshi_subterranean_mill_spice_diary',
      'book_54_golden_country_subterranean_almanac',
      'book_55_royal_banquet_taster_ledger',
      'book_68_walking_mushroom_and_kelpie_broth_treatise',
      'book_81_f2_watermill_detox_scorpion_broth_notes',
      'book_83_golden_village_sun_apple_grafting_royal_letter'
    ],
    linkedBountyIds: [
      'bounty_42_golden_country_flamecap_myconid_behemoth',
      'bounty_48_copperanvil_magma_salamander_duke',
      'bounty_51_golden_country_ambrosia_hydra_warden'
    ],
    linkedSubterraneanHouseTypes: [
      'wayside_coaching_inn_attic',
      'subterranean_watermill_cottage',
      'golden_country_farmstead',
      'underground_stream_watermill_house',
      'buried_golden_village_farmhouse'
    ],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
        resonanceNoteZh: '芙兰与雷蒙在《百味魔物本草》中收录了星象膳房破译的云端古龙低沸点蜜炙火候诀。'
      },
      {
        targetSagaId: 'saga_12_four_companions_campfire_hotpot_memories',
        resonanceNoteZh: '暗河水车屋晒制的走路菇昆布高汤粉，正是四层半沉旅舍团圆鸳鸯火锅清汤格的灵魂底味。'
      }
    ],
    nodes: [
      {
        id: 'saga_01_node_1_tavern_ballad',
        locationTitle: '碎石水车峡谷驿-水车麦酒馆炉火席',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'underground_stream_watermill_house',
        targetCityOrLandmarkId: 'anchor_mill_gorge',
        poeticClueHint: '碎石峡谷秋雨敲窗，酒馆炉火旁的吟游诗人正拨动缺弦鲁特琴，低唱王都首席御厨宁折金勺、背负香料匣走入地下迷宫的旧曲。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '碎石驿酒馆的《金勺流放曲》',
        locationId: 'anchor_mill_gorge',
        npcId: 'npc_bard_lute',
        npcName: '游方吟游诗人鲁特',
        baseSceneZh: '碎石水车驿炉火微醺，吟游诗人鲁特拨动缺了一根弦的鲁特琴，低唱起晨辉王都首席御厨长雷蒙因何戴枷出城。',
        dialogueZh: '鲁特压低嗓音道：“官府邸报说雷蒙总厨偷卖西域藏红花，可宫里逃出来的洗碗工发誓，那是总厨宁折金勺也不肯往北境老将军汤里滴入鸩毒！有人看见老先生背着一口香料匣，头也不回地走进了峡谷底下的古老迷宫。”',
        firstDiscoveryNoteZh: '初次听闻流放御厨雷蒙下迷宫的传闻，线索指向鸦冠官道驿站与迷宫二层暗河水车屋。',
        intertextWhenAfter: {
          saga_01_node_2_inn_spice_ledger: '你取出在官道驿站阁楼寻获的柠檬汁密写账册残页，鲁特双眼放光：“原来逼雷蒙下毒的果真是内廷黑衣执事！这下我这首叙事诗可有了铁证！”',
          saga_01_node_3_mill_monster_chef: '听着诗人的曲调，你不由会心一笑——你在迷宫二层半沉水车屋的橡木砧板上早已读过矮人芙兰的手记，雷蒙总厨不仅平安无事，还与芙兰用宝箱怪蟹钳煮了一锅好汤！鲁特听罢惊叹连连，当场为你续谱新章。',
          saga_01_node_4_flamecap_ingredient_hunt: '你向鲁特展示刚从深层采获的炎鳞走路菇干片，香气盈满酒馆。诗人嗅了嗅便拍案叫绝：“唯有雷蒙总厨的隔水慢焙法才能锁住这股松茸般的异香！”',
          saga_01_node_5_golden_country_banquet: '待鲁特唱罢悲凉尾音，你笑着将五层黄金乡合著的《百味魔物本草》拍在吧台上：“别唱悲歌啦，老御厨如今在地热金穗麦田里掌勺快活得很！”满堂酒客哄然举杯。'
        },
        choices: [
          {
            id: 'inquire_spice_route',
            skill: '游说',
            dc: 11,
            label: '请鲁特喝一杯麦酒，打听御膳房旧部与迷宫水车屋的落脚线索',
            outcomeZh: '鲁特感激地饮尽麦酒，在餐巾背面画下官道驿站阁楼与二层暗河水车屋的暗记。',
            unlocksFlags: ['saga_01_heard_tavern_ballad']
          },
          {
            id: 'analyze_culinary_poison',
            skill: '医药',
            dc: 12,
            label: '凭药理常识追问歌谣里提及的“无色苦杏味汤羹”毒物来源',
            outcomeZh: '你敏锐推断出那是宫廷禁药“苦杏蛇露”，鲁特钦佩颔首，直言副司膳克拉拉必留有试毒银针记录。',
            unlocksFlags: ['saga_01_heard_tavern_ballad', 'saga_01_poison_identified']
          }
        ],
        rewards: { xp: 45, standing: { wayfarer_guild: 4 } }
      },
      {
        id: 'saga_01_node_2_inn_spice_ledger',
        locationTitle: '鸦冠高城官道-古驿站樟木阁楼',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'wayside_coaching_inn_attic',
        targetCityOrLandmarkId: 'anchor_high_town',
        poeticClueHint: '通往高城的官道古驿站双坡樟木阁楼上，藏红花余香犹存，前御膳房副司膳正守着一册需借烛火微烤显影的宫廷香料密账。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '官道驿站阁楼的柠檬汁密账',
        locationId: 'anchor_high_town',
        subterraneanHouseType: 'wayside_coaching_inn_attic',
        bookId: 'book_55_royal_banquet_taster_ledger',
        npcId: 'npc_clara_sous_chef',
        npcName: '御膳房副司膳克拉拉',
        baseSceneZh: '鸦冠官道古驿站二楼樟木阁楼里，乔装成卖饼妇人的前御膳房副司膳克拉拉正对着蜡烛烘烤一册空白香料账页，褐色柠檬汁字迹渐渐浮现。',
        dialogueZh: '克拉拉警惕地按住短刀，看清你的来意后才长叹一声：“秋分夜宴前夜，总厨当着我的面把内廷送来的毒瓶倒进灶膛，火苗蹿起三尺绿烟！他临戴枷前托驿卒捎话：地表鼎鼐已污，他要去地下迷宫寻那位背精铁大锅的矮人奇厨。”',
        firstDiscoveryNoteZh: '尚未听过酒馆歌谣便在官道阁楼撞破御膳房冤案，获知雷蒙总厨主动走入迷宫寻找真味。',
        intertextWhenAfter: {
          saga_01_node_1_tavern_ballad: '你轻声哼起碎石驿鲁特所唱的《金勺流放曲》暗号，克拉拉眼眶骤红，毫不犹豫地将烘出密字的《拒毒贬谪密账》交予你保管。',
          saga_01_node_3_mill_monster_chef: '你告诉克拉拉自己已在迷宫二层暗河水车屋读过矮人芙兰的笔记，证实雷蒙总厨安然无恙且正在编纂魔物本草。克拉拉喜极而泣，将珍藏的岩盐鼠尾草倾囊相赠。',
          saga_01_node_4_flamecap_ingredient_hunt: '克拉拉一闻你行囊里的炎鳞走路菇与火蜥蜴炙肉香，便破涕为笑：“这刀工与火候，世上除了雷蒙师父与那位矮人大师再无第三人！”',
          saga_01_node_5_golden_country_banquet: '你将雷蒙亲笔签名的《百味魔物本草》终章递到克拉拉手中，她抚摸着熟悉的娟秀字迹泪如雨下，当即决定携密账赴市政议会为师父彻底昭雪。'
        },
        choices: [
          {
            id: 'preserve_lemon_ink_ledger',
            skill: '调查',
            dc: 12,
            label: '用微火均匀显影整本柠檬汁密账，封存内廷逼毒铁证',
            outcomeZh: '密账字迹纤毫毕现，连送毒执事的腰牌编号亦历历在目，足以在王都掀起清流风暴。',
            unlocksFlags: ['lore_saga01_royal_spice_ledger_read', 'saga_01_inn_ledger_secured']
          },
          {
            id: 'pledge_safe_delivery',
            skill: '洞悉',
            dc: 11,
            label: '向克拉拉承诺深入迷宫寻访雷蒙下落，护送其脱离内廷耳目',
            outcomeZh: '克拉拉卸下数月惊惧，赠你御膳房秘制辟毒银箸一双，嘱你留意二层水轮声。',
            unlocksFlags: ['lore_saga01_royal_spice_ledger_read', 'saga_01_clara_protected']
          }
        ],
        rewards: { xp: 60, gold: 40, standing: { border_wardens: 5 } }
      },
      {
        id: 'saga_01_node_3_mill_monster_chef',
        locationTitle: '地下迷宫二层-暗河脱毒水车磨坊屋',
        domainType: 'subterranean',
        targetStratumFloor: 2,
        targetHouseArchetypeId: 'underground_stream_watermill_house',
        targetCityOrLandmarkId: 'anchor_mill_gorge',
        poeticClueHint: '迷宫第二层地下急流推动半沉橡木水轮，奶白蝎汤香气自石窗漫出，写字台与砧板上留有水力脱毒手记与矮人芙兰的铁锅批注。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '迷宫二层水车屋的矮人铁锅与手记',
        locationId: 'anchor_mill_gorge',
        labyrinthFloor: 2,
        subterraneanHouseType: 'subterranean_watermill_cottage',
        bookId: 'book_53_senshi_subterranean_mill_spice_diary',
        npcId: 'npc_senshi_rockstove',
        npcName: `矮人魔物料理师${LEX_FRAN}`,
        baseSceneZh: '迷宫第二层暗河飞瀑旁，一栋百年前随地壳沉降落入岩窟的橡木水车屋依然吱呀运转。矮人厨师芙兰正拿一口养护得乌黑油亮的精铁锅慢炖乳白浓汤，橡木砧板旁摊着《暗河水车屋手记》。',
        dialogueZh: '芙兰舀起一勺撒满岩盐鼠尾草的雪白蟹腿汤递来：“年轻人，饿着肚子在迷宫挥剑可是会送命的！尝尝看——这是挑净苦胆囊的寄居宝箱怪大螯，配第一层走路菇吊的高汤！前阵子王都来的老御厨雷蒙尝了一口便拍案叫绝，先行一步去五层沉没黄金乡替咱探看地热麦田喽！”',
        firstDiscoveryNoteZh: '在迷宫二层偶遇半沉水车屋与矮人芙兰，读到他与流放御厨雷蒙论菜的手记，大开异界魔物料理眼界。',
        intertextWhenAfter: {
          saga_01_node_1_tavern_ballad: '翻开砧板手记的瞬间，碎石驿酒馆里那首流放御厨歌谣骤然在脑海闭合——原来地上失踪的雷蒙总厨果真平安抵达了地底，还在这间水车屋找回了久违的烹饪初心！',
          saga_01_node_2_inn_spice_ledger: '你替副司膳克拉拉转达了平安口信，芙兰拍着围裙朗声大笑：“我就说雷蒙老哥握菜刀的手稳如泰山，绝不是贪墨香料的小人！快喝碗热汤，咱们去五层与他会合！”',
          saga_01_node_4_flamecap_ingredient_hunt: '芙兰一见你带回的炎鳞走路菇厚肉菌盖与熔核火蜥蜴油脂，乐得直拍铁锅：“好食材！有这两样极品，五层黄金乡的开炉大宴稳了！”',
          saga_01_node_5_golden_country_banquet: '芙兰正在水车屋整理新晒好的水马昆布丝，见你从五层黄金乡折返，热情地往你包里塞满便携魔物肉脯：“雷蒙老哥捎信夸你刀法好，以后水车屋随时管饱！”'
        },
        choices: [
          {
            id: 'taste_mimic_claw_chowder',
            skill: '求生',
            dc: 10,
            label: '大口品尝宝箱怪大螯走路菇浓汤，向芙兰请教剔除毒腺刀法',
            outcomeZh: '汤汁鲜甜胜过深海帝王蟹！你彻底掌握了甲壳与菌类魔物的放血剔腺要领，全队精力充沛。',
            unlocksFlags: ['lore_saga01_mill_spice_diary_read', 'lore_saga01_mushroom_broth_treatise_read', 'saga_01_senshi_soup_tasted']
          },
          {
            id: 'study_ecology_balance',
            skill: '自然',
            dc: 12,
            label: '研读手记中“留走路菇菌丝脚掌归泥再生”的可持续迷宫生态律',
            outcomeZh: '芙兰赞许地竖起大拇指：“迷宫养活冒险者，冒险者也得敬畏迷宫生态，这才是长久之道！”',
            unlocksFlags: ['lore_saga01_mill_spice_diary_read', 'lore_saga01_mushroom_broth_treatise_read', 'saga_01_sustainable_harvest_learned']
          }
        ],
        rewards: { xp: 75, companionApproval: { thorin_copperbeard: 6, kallen_oathbreaker: 4 } }
      },
      {
        id: 'saga_01_node_4_flamecap_ingredient_hunt',
        locationTitle: '风车麦浪金穗农庄-猎魔庖丁晒菇谷场',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'monster_gourmet_safe_camp_lodge',
        targetCityOrLandmarkId: 'settlement_goldensheaf_hamlet',
        poeticClueHint: '金穗农庄风车迎风轻转，老练的猎魔庖丁正在晒谷场旁甄别深层炎鳞走路菇的隔水慢焙火候，寻觅能吊出百味高汤的极品菌盖。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '炎鳞巨菇与甘露九头蛇的食材真视鉴识',
        locationId: 'settlement_goldensheaf_hamlet',
        bountyId: 'bounty_42_golden_country_flamecap_myconid_behemoth',
        monsterArchetype: 'flamecap_myconid_behemoth',
        relicId: 'trophy_flamecap_myconid_truffle_heart',
        npcId: 'npc_elder_henry_mill',
        npcName: '金穗农庄长老亨利与随行猎魔庖丁',
        baseSceneZh: '连接金穗农庄地窖与迷宫深层裂隙的暖风竖井口，狂暴的炎鳞走路菇巨兽与守门九头魔蛇余孽正散发出滚烫辛香孢雾。',
        dialogueZh: '随行老庖丁眯眼观察魔物肌理：“寻常莽汉只会乱砍一气把上好松露菌心烧成焦炭！记住水车屋的古训——冷水淋盖收拢孢褶，贴根平切保留再生白菌盘，既解地脉燥火又得绝世珍馐！”',
        firstDiscoveryNoteZh: '在讨伐与真视鉴定中发现深层魔物兼具生态调节与顶级食材价值，引出黄金乡御厨秘闻。',
        intertextWhenAfter: {
          saga_01_node_1_tavern_ballad: '你认出老庖丁使用的隔水淋切手法正源自碎石驿歌谣里雷蒙御厨长的宫廷绝技，印证了老御厨确在深层活动。',
          saga_01_node_2_inn_spice_ledger: '你取出克拉拉所赠的御膳房辟毒银箸探入菌心，银箸莹白如新——这枚赤金松露菌心纯净无毒，恰是《百味本草》苦寻的主材！',
          saga_01_node_3_mill_monster_chef: '按照芙兰在二层水车屋亲授的“留根放归、冷水锁鲜”三铁律，你干净利落地取下霜纹赤金菌心，巨菇幼体则温顺退回地热泥床。',
          saga_01_node_5_golden_country_banquet: '既有五层黄金乡的《地下农耕岁时记》指点，你轻车熟路地将多余甘露孢粉引回梯田，令地表与地底麦庄双双增产。'
        },
        choices: [
          {
            id: 'surgical_culinary_harvest',
            skill: '巧手',
            dc: 13,
            label: '以庖丁解牛手法无损切取赤金松露菌心，放归母株再生菌盘',
            outcomeZh: '刀走游龙，取得完整极品菌心与甘露蛇胆，且未破坏地热菌床半分生态平衡。',
            unlocksFlags: ['bounty_bounty_42_golden_country_flamecap_myconid_behemoth_completed', 'bounty_bounty_51_golden_country_ambrosia_hydra_warden_completed', 'saga_01_prime_ingredients_harvested']
          },
          {
            id: 'frost_quench_spore_cap',
            skill: '奥秘',
            dc: 12,
            label: '以微寒霜气骤冷菌盖锁住辛香油脂，化解狂暴热毒',
            outcomeZh: '白雾腾起间异香扑鼻，连金穗农庄长老都感叹从未见过如此讲究的讨伐狩猎。',
            unlocksFlags: ['bounty_bounty_42_golden_country_flamecap_myconid_behemoth_completed', 'saga_01_prime_ingredients_harvested']
          }
        ],
        rewards: { xp: 90, gold: 120, standing: { wayfarer_guild: 8, emerald_circle_druids: 6 } }
      },
      {
        id: 'saga_01_node_5_golden_country_banquet',
        locationTitle: '地下迷宫五层-沉没黄金乡日耀果园农舍',
        domainType: 'subterranean',
        targetStratumFloor: 5,
        targetHouseArchetypeId: 'buried_golden_village_farmhouse',
        targetCityOrLandmarkId: 'neutral_enclave_concord_hub',
        poeticClueHint: '迷宫第五层穹顶辉光苔藓犹如暖阳倾洒，地热麦田与日耀金苹果园环抱的沉没农舍前，白发老御厨正候远客共赴百味本草终宴。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '第五层黄金乡麦浪盛宴与御厨昭雪',
        locationId: 'neutral_enclave_concord_hub',
        labyrinthFloor: 5,
        subterraneanHouseType: 'golden_country_farmstead',
        bookId: 'book_54_golden_country_subterranean_almanac',
        npcId: 'npc_chef_raymond_goldenspoon',
        npcName: '前首席御厨长雷蒙·金勺',
        baseSceneZh: '穿过第五层幽暗甬道，眼前豁然开朗——穹顶辉光苔藓洒下琥珀色暖光，三百年前整体沉降的黄金乡田庄里金穗麦浪翻涌，白发精神矍铄的雷蒙总厨正与芙兰并肩站在石砌大烤炉前。',
        dialogueZh: '雷蒙总厨揭开陶釜，甘露金穗麦与宝箱怪雪蟹、炎鳞松露交织的馥郁香气令灵魂都为之舒展：“老夫在王宫掌勺四十年，看够了朱门酒肉里的猜忌毒药；反倒在这地底五层，与芙兰挚友一起为饥寒交迫的探险者和流民煮一碗热汤，才明白何为真正的御膳！来，这卷《百味魔物本草》终章合订本交予诸位——愿世人皆知，吃饱饭、守良知，比王冠更贵重！”',
        firstDiscoveryNoteZh: '直抵迷宫五层黄金乡偶遇雷蒙与芙兰，获赠《黄金乡地下农耕岁时记》，由此倒推王都御膳房冤案与水车屋奇缘。',
        intertextWhenAfter: {
          saga_01_node_1_tavern_ballad: '你将碎石驿鲁特传唱他拒毒义举的歌谣告诉雷蒙，老御厨眼角微湿，笑着摇头：“替我捎两罐黄金麦芽糖给那小诗人润润嗓子吧！”',
          saga_01_node_2_inn_spice_ledger: '当雷蒙看到你带回克拉拉保全的柠檬汁密账且小徒弟平安无事时，老先生郑重向你深鞠一躬：“压在老夫心头最后的石头落地了，密账就交由万邦议会公诸于世，老夫留在这地下桃源当一辈子厨子！”',
          saga_01_node_3_mill_monster_chef: '芙兰端上你在二层水车屋帮他改良过的昆布走路菇汤底，师徒二人相视大笑，将你的名字一并署入《百味魔物本草》序言。',
          saga_01_node_4_flamecap_ingredient_hunt: '你亲手采获的赤金松露菌心入锅炙烤，化作黄金乡开炉第一道传奇名菜“地脉晨曦盅”，永久打通地下黄金乡与地表农庄的粮种互助线！'
        },
        choices: [
          {
            id: 'publish_monster_gastronomy_codex',
            skill: '游说',
            dc: 12,
            label: '将《百味魔物本草》与拒毒密账刊行诸邦，为雷蒙彻底正名',
            outcomeZh: '王都内廷阴谋败露，雷蒙名誉尽复，而《百味魔物本草》更令无数边地饥民与冒险团受益无穷！',
            unlocksFlags: ['lore_saga01_golden_country_almanac_read', 'saga_01_golden_country_chef_completed', 'world_golden_country_food_route_open']
          },
          {
            id: 'establish_secret_sanctuary_kitchen',
            skill: '洞悉',
            dc: 11,
            label: '尊重老御厨隐居心愿，与商盟定约将黄金乡设为深层热汤驿',
            outcomeZh: '第五层田庄成为所有深入暗域讨伐者的温暖灯塔，凡过往旅人皆可得一碗热汤庇护。',
            unlocksFlags: ['lore_saga01_golden_country_almanac_read', 'saga_01_golden_country_chef_completed', 'world_golden_country_sanctuary_active']
          }
        ],
        rewards: { xp: 140, gold: 180, standing: { wayfarer_guild: 12, border_wardens: 8 }, companionApproval: { thorin_copperbeard: 8, lyra_cindercandle: 6 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 02: 《异界穿越者“星野”的机械怀表与六芒召唤阵》
  // -------------------------------------------------------------------------
  {
    id: 'saga_02_otherworlder_hoshino_pocketwatch',
    index: 2,
    title: '《异乡怀表与六芒阵》',
    subtitle: '三百年前被误召的黑发异界学者、停在十一点四十二分的无魔力怀表与烬冠裂隙真相',
    toneTags: ['异世界召唤考古', '理性科学破魔', '跨越三百年乡愁'],
    regionsSpanned: [
      'settlement_starfall_observatory',
      'anchor_mill_gorge',
      'settlement_copperanvil_hold',
      'neutral_enclave_concord_hub',
      'sunken_alchemist_spire_study'
    ],
    linkedBookIds: [
      'book_56_otherworlder_hoshino_return_notes',
      'book_57_guild_unidentified_pocketwatch_appraisal',
      'book_69_hexagram_leyline_phase_geometry',
      'book_84_geothermal_smith_hoshino_escapement_sketch'
    ],
    linkedBountyIds: [
      'bounty_44_sixth_floor_chrono_rift_hound_pack',
      'bounty_49_quarry_runaway_clockwork_arbiter'
    ],
    linkedSubterraneanHouseTypes: [
      'clockwork_survey_field_tent',
      'sunken_alchemist_spire_study',
      'dwarven_geothermal_forge_hut'
    ],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
        resonanceNoteZh: '星野先生正是借助初代营造司巴尔萨泽的活体迷宫自愈砌体方程，才算出了稳固长湾地壳的阻尼锚点。'
      }
    ],
    nodes: [
      {
        id: 'saga_02_node_1_observatory_rumor',
        locationTitle: '坠星观星台-浑天穹顶星图长廊',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'dwarven_geothermal_forge_hut',
        targetCityOrLandmarkId: 'settlement_starfall_observatory',
        poeticClueHint: '坠星山巅青铜浑天仪彻夜轻旋，首席观星官正对着三百年前一桩毫无魔力波动的异界坠星与六芒相位偏角旧档凝眉推算。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '坠星观星台的“黑发异界客”轶闻',
        locationId: 'settlement_starfall_observatory',
        npcId: 'npc_astrologer_elowen',
        npcName: '首席观星官艾洛温',
        baseSceneZh: '坠星台旋转黄铜浑天仪下，艾洛温翻阅着三百年前初代台长留下的星图批注，指尖停在一行奇异的汉字签名“星野诚一”上。',
        dialogueZh: '艾洛温轻声感叹：“世人只知三百年前先王开启大召唤阵迎来了所谓救世客，却不知那位名叫星野的黑发青年根本不会半点剑术魔法。他生前常望着夜空说，他的故乡没有双月，却有无需半丝魔力便能载千人疾驰的钢铁蒸汽列车，以及高耸入云的玻璃大厦。”',
        firstDiscoveryNoteZh: '听闻三百年前异界学者“星野”的传说，得知长湾海岸多处路畔六芒石环与铜砧公会的一块神秘怀表皆与其有关。',
        intertextWhenAfter: {
          saga_02_node_2_roadside_hexagram: '你描摹出路畔六芒石环内侧的粉笔微积分符号，艾洛温惊呼出声：“这正是星野先生自创的无穷小求和算符！原来那些石环是他测算空间曲率的野外基准站！”',
          saga_02_node_3_guild_pocketwatch: '当你提起铜砧鉴定司那枚刻着“Hoshino 1924”的无魔力19石齿轮怀表时，艾洛温眼泛泪光：“1924……那是他故乡的纪年啊！他到死都把故乡的时间揣在心口。”',
          saga_02_node_4_chrono_hound_appraisal: '你展示噬时裂隙魔犬身上的相位剪切晶屑，艾洛温恍然大悟：“难怪星野先生当年极力反对王室二次开启召唤阵！”',
          saga_02_node_5_sunken_spire_revelation: '你将第六层半沉尖塔书斋里《归乡观测手札》的结局告知艾洛温——星野本已攒够开门返乡的能量，却为阻止长湾地壳崩塌而将能量尽数注入稳固锚。观星台众学者肃然起敬，为他鸣钟三响。'
        },
        choices: [
          {
            id: 'copy_hoshino_star_chart',
            skill: '历史',
            dc: 12,
            label: '摹写星野留下的异界猎户座星图与相位基准点坐标',
            outcomeZh: '你成功记下三处野外六芒石环与第六层沉没尖塔的几何交汇点。',
            unlocksFlags: ['saga_02_observatory_rumor_heard']
          },
          {
            id: 'discuss_non_magic_mechanics',
            skill: '奥秘',
            dc: 12,
            label: '与艾洛温探讨“纯靠几何齿轮与物理定律运转的异界造物”',
            outcomeZh: '艾洛温修书一封，荐你前往铜砧山城鉴定司查看那件无人能解的无魔力怀表。',
            unlocksFlags: ['saga_02_observatory_rumor_heard', 'saga_02_elowen_letter']
          }
        ],
        rewards: { xp: 50, standing: { wayfarer_guild: 5 } }
      },
      {
        id: 'saga_02_node_2_roadside_hexagram',
        locationTitle: '碎石峡谷北坡-苔痕六芒召唤古环',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'clockwork_survey_field_tent',
        targetCityOrLandmarkId: 'anchor_mill_gorge',
        poeticClueHint: '峡谷官道岔口苍苔半掩残缺几何石环，发条测绘员手中的铜罗盘每逢靠近石碑，指针便会按每秒五振的奇异机械节拍轻颤。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '荒野路畔的六芒石环与粉笔微积分',
        locationId: 'anchor_mill_gorge',
        bookId: 'book_69_hexagram_leyline_phase_geometry',
        npcId: 'npc_surveyor_finn_brass',
        npcName: '发条测绘员芬恩',
        baseSceneZh: '碎石峡谷通往北境的二级驿道旁，六根风化玄武岩柱围成正六芒星阵，石柱避雨凹槽内竟留有涂了桐油防潮的白色粉笔算式。',
        dialogueZh: '测绘员芬恩挠着头皮直叹气：“行会老前辈说这是古代邪教祭坛，可我拿经纬仪测了三天——这六根石柱根本不聚魔力，它们构成的是极其精密的三维三角测量基线，直指迷宫第六层的正下方！”',
        firstDiscoveryNoteZh: '在路畔偶然勘察六芒石环，发现看似魔法阵的遗迹实为精密数学测绘基线。',
        intertextWhenAfter: {
          saga_02_node_1_observatory_rumor: '你一眼认出石柱角落的签名正是观星台艾洛温提到的三百年前异界学者“星野”，芬恩顿时茅塞顿开！',
          saga_02_node_3_guild_pocketwatch: '你将怀表表盖内侧的摆轮振荡频率常数代入石柱粉笔方程，原本残缺的坐标瞬间收敛，精确指向迷宫第六层沉没炼金塔！',
          saga_02_node_4_chrono_hound_appraisal: '结合裂隙魔犬的相位撕裂数据，你向芬恩证明这些石环正是抑制烬冠裂隙扩张的物理阻尼桩，切不可随意拆除。',
          saga_02_node_5_sunken_spire_revelation: '既已读过第六层《归乡观测手札》，你熟练地替芬恩补全了被雨水模糊的最后一行边界条件，令整座路畔阻尼阵重焕微光。'
        },
        choices: [
          {
            id: 'solve_trig_baseline',
            skill: '调查',
            dc: 13,
            label: '顺着桐油粉笔的偏导数方程推算交汇震源深度',
            outcomeZh: '你算出震源位于地下负四十二丈——恰是迷宫第六层半沉尖塔所在层位！',
            unlocksFlags: ['lore_saga02_roadside_hexagram_read', 'saga_02_hexagram_solved']
          },
          {
            id: 'reinforce_tung_oil_seal',
            skill: '巧手',
            dc: 11,
            label: '用蜂蜡与桐油重新封护三百年前的粉笔板书真迹',
            outcomeZh: '芬恩大为感动，将他拓印的全套《路畔六芒石环测绘考》赠予你。',
            unlocksFlags: ['lore_saga02_roadside_hexagram_read']
          }
        ],
        rewards: { xp: 65, companionApproval: { serina_starash: 7 } }
      },
      {
        id: 'saga_02_node_3_guild_pocketwatch',
        locationTitle: '地下迷宫四层-矮人地热铁砧拆解工坊',
        domainType: 'subterranean',
        targetStratumFloor: 4,
        targetHouseArchetypeId: 'dwarven_geothermal_forge_hut',
        targetCityOrLandmarkId: 'settlement_copperanvil_hold',
        poeticClueHint: '迷宫第四层地热火脉烘暖青铜绘图桌，十九颗无魔力红宝石轴承与星野怀表擒纵轮拆解草图正静候知音校准七十二度相位角。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '鉴定司的无魔力怀表与异乡黑白旧照',
        locationId: 'settlement_copperanvil_hold',
        subterraneanHouseType: 'clockwork_survey_field_tent',
        bookId: 'book_57_guild_unidentified_pocketwatch_appraisal',
        npcId: 'npc_appraiser_horace',
        npcName: '灰星首席鉴定师霍勒斯',
        baseSceneZh: '铜砧发条探方鉴定帐的绒布木托盘上，静静摆着一枚银壳怀表。哪怕套上反魔法力场罩，一旦轻轻拧动表冠，内部十九颗红宝石轴承与游丝便会发出清脆悦耳的“滴答”声。',
        dialogueZh: '霍勒斯推了推三层单片放大镜，神色敬畏：“没有半丝奥术符文，全凭发条弹性势能与擒纵叉等时振荡，日误差竟不足三秒！更奇的是表盖夹层里嵌着一张薄纸，上面印着极其逼真的黑白人像——一位穿立领黑制服的年轻学者站在樱花树下微笑，背面写着‘Hoshino 1924，东京帝大物理研究室’。”',
        firstDiscoveryNoteZh: '在鉴定帐首次接触这枚来自无魔力工业异界的1924年机械怀表，揭开穿越者遗物一角。',
        intertextWhenAfter: {
          saga_02_node_1_observatory_rumor: '“东京帝大物理研究室……”你轻声念出观星台星图上的汉字姓名“星野诚一”，霍勒斯浑身一震：“原来三百年前那位异界贤者真来自另一颗星球！”',
          saga_02_node_2_roadside_hexagram: '你指着表盘停摆的“11:42”刻度——恰与路畔六芒石环记录的相位剪切临界角分秒不差！',
          saga_02_node_4_chrono_hound_appraisal: '当怀表靠近你从噬时魔犬身上取得的时序晶核时，停摆三百年的秒针竟逆向跳动了三格！',
          saga_02_node_5_sunken_spire_revelation: '你深知怀表主人最终选择留在异乡守护这片大陆，轻柔地合上樱花旧照表盖，向霍勒斯讲述了第六层尖塔的悲壮终章。'
        },
        choices: [
          {
            id: 'wind_escapement_gently',
            skill: '巧手',
            dc: 12,
            label: '以钟表匠手法轻柔校准双金属温度补偿摆轮，倾听三百年前的节拍',
            outcomeZh: '清越的滴答声重新响彻帐篷，表底暗扣弹开，露出一枚微缩六芒尖塔钥匙齿纹。',
            unlocksFlags: ['lore_saga02_pocketwatch_appraisal_read', 'saga_02_watch_key_unlocked']
          },
          {
            id: 'examine_silver_halide_photo',
            skill: '调查',
            dc: 11,
            label: '借助放大镜辨识黑白银盐相片背后的铅笔家书小字',
            outcomeZh: '相片背面写着一行小字：“秋祭前必归，勿念。”——然而他再也未能踏上归途。',
            unlocksFlags: ['lore_saga02_pocketwatch_appraisal_read', 'saga_02_photo_epigraph_read']
          }
        ],
        rewards: { xp: 75, gold: 60, companionApproval: { thorin_copperbeard: 6, serina_starash: 6 } }
      },
      {
        id: 'saga_02_node_4_chrono_hound_appraisal',
        locationTitle: '六盟联合驿站-秘银发条考古沙盘厅',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'dwarven_geothermal_forge_hut',
        targetCityOrLandmarkId: 'neutral_enclave_concord_hub',
        poeticClueHint: '六盟驿站沙盘灯火彻夜未熄，发条考古团长正欲比对深层相位猎犬晶核与异界银壳怀表游丝的共振频率。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '六层噬时魔犬与残响',
        locationId: 'neutral_enclave_concord_hub',
        bountyId: 'bounty_44_sixth_floor_chrono_rift_hound_pack',
        monsterArchetype: 'chrono_rift_hound',
        relicId: 'trophy_chrono_hound_phase_pendulum',
        npcId: 'npc_hermann_bronzemirror',
        npcName: '发条考古团长赫尔曼·铜镜',
        baseSceneZh: '迷宫第六层裂隙回廊外，游荡的噬时裂隙魔犬与暴走构装审判巨兵周身缠绕着扭曲光线的莫比乌斯残影。',
        dialogueZh: '赫尔曼团长举起黄铜相位棱镜喊道：“小心它们的扑击存在半秒时间差！这些魔物并非深渊原生种，而是三百年前王室强行撕裂界壁召唤异界人时，被破碎时空卷入魔网的相位畸变体！”',
        firstDiscoveryNoteZh: '在清剿与真视鉴识噬时魔犬时，意外发现魔渊裂隙竟与三百年前的人为跨界召唤阵同源。',
        intertextWhenAfter: {
          saga_02_node_1_observatory_rumor: '你猛然想起艾洛温提及先王曾企图二次开启大召唤阵——难怪星野先生拼死销毁了召唤母本！',
          saga_02_node_2_roadside_hexagram: '你运用路畔六芒石环学到的相位超前量预判魔犬闪现落点，一击命中其虚影本体！',
          saga_02_node_3_guild_pocketwatch: '无魔力机械怀表不受奥术时滞干扰，滴答节拍为你精准标定了半秒空间剪切窗口！',
          saga_02_node_5_sunken_spire_revelation: '按照《归乡观测手札》末尾记载的逆向消磁法，你将噬时晶核平稳导入阻尼桩，彻底抚平了第六层外廊的时空乱流。'
        },
        choices: [
          {
            id: 'predict_phase_shear_lead',
            skill: '奥秘',
            dc: 13,
            label: '计算半秒时序偏移超前量，击碎噬时魔犬领主的相位锚核',
            outcomeZh: '剑锋精准截断跃迁残影，取得恒定跳动的相位摆锤战利品！',
            unlocksFlags: ['bounty_bounty_44_sixth_floor_chrono_rift_hound_pack_completed', 'bounty_bounty_49_quarry_runaway_clockwork_arbiter_completed']
          }
        ],
        rewards: { xp: 95, gold: 140, standing: { wayfarer_guild: 10 } }
      },
      {
        id: 'saga_02_node_5_sunken_spire_revelation',
        locationTitle: '地下迷宫六层-沉没观星尖塔异界学者书斋',
        domainType: 'subterranean',
        targetStratumFloor: 6,
        targetHouseArchetypeId: 'sunken_alchemist_spire_study',
        targetCityOrLandmarkId: 'settlement_starfall_observatory',
        poeticClueHint: '迷宫第六层深渊静谧无风，黑板上的粉笔微积分公式历久未褪，橡木书桌抽屉里的留音晶石正等待一枚故乡怀表的滴答回音。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '半沉书斋与归乡手札',
        locationId: 'settlement_starfall_observatory',
        labyrinthFloor: 6,
        subterraneanHouseType: 'sunken_alchemist_spire_study',
        bookId: 'book_56_otherworlder_hoshino_return_notes',
        npcId: 'npc_echo_of_hoshino',
        npcName: '异界学者星野诚一的留音晶石',
        baseSceneZh: '推开迷宫第六层半沉观星尖塔的橡木书斋门，黑板上写满了工整的麦克斯韦与黎曼曲率类比算式，书桌中央摊开着厚达三百页的《归乡观测手札》，一枚留音石英在微光中静静旋转。',
        dialogueZh: '留音晶石里传出温和而略带疲惫的青年嗓音：“致后来翻开这本笔记的人：我是星野诚一。三百年前晨辉王室为求战争兵器强行撕开界壁，误将毫无魔力的我卷入此世，也埋下了整条长湾断层崩塌的祸根——你们称之为烬冠裂隙。我花了四十年终于算通了回东京的逆向六芒通道，可昨夜验算发现，一旦抽走这股能量开门，地表十七座城镇便会在三天内陷入虚空。故乡的樱花大概已经开了四十回，家里人也该释怀了吧……我决定把归乡阵改造成永久地壳阻尼锚。请替我看看这片我守护了一辈子的星空。”',
        firstDiscoveryNoteZh: '在迷宫最深处率先读到《归乡观测手札》，震撼揭开烬冠裂隙的跨界召唤起源与一位异界普通学者的无声大义。',
        intertextWhenAfter: {
          saga_02_node_1_observatory_rumor: '观星台星图上那句孤寂的异国签名在此刻重若千钧——他从未拥有毁天灭地的勇者神力，却仅凭粉笔、算纸与良知救下了整片大陆。',
          saga_02_node_2_roadside_hexagram: '遍布荒野路畔的六芒石环不再是冰冷石柱，那是星野先生拄着手杖一步步丈量大地、为异乡苍生钉下的安全铆钉。',
          saga_02_node_3_guild_pocketwatch: '你将那枚重新滴答作响的“Hoshino 1924”银壳怀表轻轻放回书斋桌角，与手札并排安放——跨越三百年的游子遗物终于团聚。',
          saga_02_node_4_chrono_hound_appraisal: '将噬时相位摆锤嵌回书斋中央阻尼仪，第六层裂隙的嗡鸣彻底平息，化作安宁的星辉。'
        },
        choices: [
          {
            id: 'engrave_starfall_memorial',
            skill: '历史',
            dc: 11,
            label: '将《归乡观测手札》副本呈交观星台，立碑禁绝后世强行召唤',
            outcomeZh: '四国六盟共同签署《禁绝跨界强召公约》，每年春分于坠星台种下白樱以慰先生英灵。',
            unlocksFlags: ['lore_saga02_hoshino_observatory_notes_read', 'saga_02_otherworlder_hoshino_pocketwatch_completed', 'world_cinder_rift_origin_revealed']
          }
        ],
        rewards: { xp: 150, gold: 160, standing: { wayfarer_guild: 12, sunken_bell_abbey: 8 }, companionApproval: { serina_starash: 12, thorin_copperbeard: 6 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 03: 《活动铠甲里的守城老兵》
  // -------------------------------------------------------------------------
  {
    id: 'saga_03_living_armor_old_veteran',
    index: 3,
    title: '《活动铠甲里的守城老兵》',
    subtitle: '八旬老妻每年立冬的羊毛袜、拟态软体生物驱动的独臂橡叶肩章空甲与迟到四十年的银婚戒',
    toneTags: ['魔物拟态生物学', '家国守望温情', '无声告别'],
    regionsSpanned: ['anchor_faction_keep', 'dungeon_ironthorn_tollgate', 'buried_garrison_barracks'],
    linkedBookIds: ['book_58_living_armor_ecology_and_garrison_letter', 'book_70_northgate_garrison_missing_roster',
      'book_87_watchman_gatehouse_veteran_ring_living_armor_warning'],
    linkedBountyIds: ['bounty_41_fourth_floor_living_armor_colony_queen'],
    linkedSubterraneanHouseTypes: ['buried_garrison_barracks',
      'ancient_watchman_gatehouse'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_06_dullahan_seventh_general_oath',
        resonanceNoteZh: '四层守门的独臂老兵甲与五层封门的无头圣骑团长，一卒一将跨越百年共同诠释了何为“守夜至最后一息”。'
      }
    ],
    nodes: [
      {
        id: 'saga_03_node_1_widow_winter_socks',
        locationTitle: '北境守望堡外-麦风村木篱农舍',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'ancient_watchman_gatehouse',
        targetCityOrLandmarkId: 'anchor_faction_keep',
        poeticClueHint: '守望堡下秋风掠过金黄麦垄，白发老妇玛格丽特仍在门廊下细密编织厚毛冬袜，苦等四十年前北关地陷失联的独臂丈夫归来。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '军塞门前的立冬羊毛袜',
        locationId: 'anchor_faction_keep',
        npcId: 'npc_margaret_old_wife',
        npcName: '麦风村老妇玛格丽特',
        baseSceneZh: '白银守望军塞寒风凛冽的侧门外，满头银发的玛格丽特婆婆挎着竹篮，固执地要把新织好的厚羊毛袜塞给年轻卫兵。',
        dialogueZh: '玛格丽特笑得慈祥而笃定：“小哥儿，劳驾替我捎去北关三号哨所给罗兰——他右肩铠甲上有枚缺了一角的橡叶铜章，最好认啦。别听抚恤司胡说八道讲哨所四十年前塌进地底就没人了，前月我们村樵夫迷路掉进迷宫裂口，明明看见罗兰穿着那身铁甲替他挡住了狼群呢！”',
        firstDiscoveryNoteZh: '在军塞门前遇见苦等丈夫四十年的玛格丽特婆婆，听闻迷宫深处有具带缺角橡叶肩章的护民铠甲。',
        intertextWhenAfter: {
          saga_03_node_2_northgate_pension_clerk: '你记起铁荆关抚恤存根上的编号“三号哨所伍长罗兰·橡叶”，眼前的老婆婆正是档案里四十年拒领阵亡丧葬金的家属，令人鼻酸。',
          saga_03_node_3_sunken_barracks_letter: '望着老婆婆手里的羊毛袜，你胸口发紧——你已在四层塌陷营房读过罗兰临终写给她的绝笔家书与活动铠甲软体拟态考，深知那具铠甲里早已没有血肉之躯，唯余本能肌肉记忆仍在替她守望麦田。',
          saga_03_node_4_one_armed_living_armor: '你轻轻握住玛格丽特布满老茧的手，取出刚从四层独臂铠甲内衬寻获的刻名银婚戒，准备给她一个温柔而体面的交代。',
          saga_03_node_5_half_century_homecoming: '玛格丽特摩挲着指间的旧银戒，把新织的羊毛袜送给了守城新兵：“罗兰下哨回家歇着啦，往后换年轻人暖脚喽。”'
        },
        choices: [
          {
            id: 'accept_wool_socks_errand',
            skill: '洞悉',
            dc: 10,
            label: '郑重双手接过羊毛厚袜，答应替她去地下旧哨所探看罗兰的近况',
            outcomeZh: '老婆婆眉开眼笑，往你手心塞了两块烤麦饼：“跟他说家里麦子今年收成好，别老惦记！”',
            unlocksFlags: ['saga_03_margaret_socks_accepted']
          }
        ],
        rewards: { xp: 45, standing: { border_wardens: 5 } }
      },
      {
        id: 'saga_03_node_2_northgate_pension_clerk',
        locationTitle: '铁荆边关哨所-旧军需抚恤档案室',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'ancient_watchman_gatehouse',
        targetCityOrLandmarkId: 'dungeon_ironthorn_tollgate',
        poeticClueHint: '铁荆关朔风拍打铁棂，老录事翻开尘封四十载的北关三号营房戍卒名录，佩缺角橡叶铜章的独臂老兵罗兰至今未标阵亡。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '铁荆关四十年前的哨所陷落卷宗',
        locationId: 'dungeon_ironthorn_tollgate',
        bookId: 'book_70_northgate_garrison_missing_roster',
        npcId: 'npc_clerk_bertram',
        npcName: '铁荆关军需录事伯特伦',
        baseSceneZh: '铁荆关阴冷的石砌军档库里，老录事伯特伦吹去卷宗上的积灰，翻出四十年前北关大地震的抢险记录。',
        dialogueZh: '伯特伦叹息道：“永叹历五百九十九年冬，三号哨所整座石楼垂直坠入古迷宫第四层兵械回廊。搜救绳放下去八十丈深都探不到底，十二名戍卒全列为失踪。唯独伍长罗兰的妻子四十年拒不签字领丧葬银，说没见到那枚刻着她名字的银婚戒就不算死。”',
        firstDiscoveryNoteZh: '翻阅铁荆关旧军档，获知四十年前三号哨所整栋陷落迷宫四层的历史悬案。',
        intertextWhenAfter: {
          saga_03_node_1_widow_winter_socks: '你出示玛格丽特托付的羊毛厚袜，老录事红了眼眶，当即在地图上标出直通四层旧哨所的塌陷竖井坐标。',
          saga_03_node_3_sunken_barracks_letter: '你将四层营房发现的绝笔信编号与军档核对无误，伯特伦拍案起立：“三号哨所死守裂口直至最后一刻，该按特等战功追授勋章！”',
          saga_03_node_4_one_armed_living_armor: '看到你带回的缺角橡叶铜章拓印与婚戒，伯特伦郑重加盖军塞钢印，启动全营鸣号致敬仪式。',
          saga_03_node_5_half_century_homecoming: '伯特伦已将罗兰与十一位袍泽的事迹编入边防卫士入伍第一课。'
        },
        choices: [
          {
            id: 'verify_pauldron_serial',
            skill: '历史',
            dc: 11,
            label: '核对三号哨所配发板甲钢印编号与四层裂隙垂直投影坐标',
            outcomeZh: '精确锁定迷宫第四层东廊半塌卫戍营房位置！',
            unlocksFlags: ['lore_saga03_northgate_roster_read', 'saga_03_roster_verified']
          }
        ],
        rewards: { xp: 55, standing: { border_wardens: 5 } }
      },
      {
        id: 'saga_03_node_3_sunken_barracks_letter',
        locationTitle: '地下迷宫四层-古守门人卫楼值班室',
        domainType: 'subterranean',
        targetStratumFloor: 4,
        targetHouseArchetypeId: 'ancient_watchman_gatehouse',
        targetCityOrLandmarkId: 'anchor_faction_keep',
        poeticClueHint: '迷宫第四层古门楼提灯微明，值班石桌上并置着活动铠甲软体繁殖警示录与一封夹着干枯麦穗却迟到四十年的戍边家书。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '塌陷营房与绝笔家书',
        locationId: 'anchor_faction_keep',
        labyrinthFloor: 4,
        subterraneanHouseType: 'buried_garrison_barracks',
        bookId: 'book_58_living_armor_ecology_and_garrison_letter',
        npcId: 'npc_scholar_ernest',
        npcName: '迷宫生态学者欧内斯特',
        baseSceneZh: '迷宫第四层半埋岩层的三号哨所石屋内，学者欧内斯特正趴在掩体后，用炭笔速写门廊外那具拄着钝剑伫立的独臂板甲；床头锈铁匣里并排躺着生态观察录与一封泛黄家书。',
        dialogueZh: '欧内斯特压低声音惊叹：“别拔剑！它不攻击人类！我解剖过同层散落的空甲才明白——所谓活动铠甲根本不是亡灵法术，而是一群形似紫贻贝的群居拟态软体虫附着在皮革内衬上！神奇的是，它们会顺着铠甲生前磨损最深的剑路沟槽伸缩发力，等于把老兵生前护门的剑招刻进了群体本能里！若想取回甲内遗物又不毁甲胄，只需讨平深处暴走的统御母虫，再用苦艾浓烟轻轻熏散甲缝子群即可。”',
        firstDiscoveryNoteZh: '在四层塌陷营房揭开“活动铠甲实为拟态软体群落复刻老兵剑路”的精妙生物生态设定，并读到罗兰致妻玛格丽特的绝笔信。',
        intertextWhenAfter: {
          saga_03_node_1_widow_winter_socks: '读到家书那句“门后麦田安好，我便算守完了最后一班岗”，再摸摸怀里玛格丽特织的羊毛厚袜，连见惯生死的战士也不禁眼眶发热。',
          saga_03_node_2_northgate_pension_clerk: '铁匣编号与铁荆关四十年前失踪名册严丝合缝，失落半世纪的戍边真相终于重见天日。',
          saga_03_node_4_one_armed_living_armor: '欧内斯特将这段“软体虫群继承老兵护民剑意”的奇观补入博物志终稿，盛赞你以艾烟无损卸甲的仁心。',
          saga_03_node_5_half_century_homecoming: '营房石桌上已摆好军塞新送来的长明风灯，静静照亮十二名戍卒的铭牌。'
        },
        choices: [
          {
            id: 'prepare_mugwort_incense',
            skill: '自然',
            dc: 12,
            label: '按生态札记调配温和苦艾松脂熏香，准备无损安抚独臂老兵甲',
            outcomeZh: '你制成三束不伤甲胄亦不激怒软体子群的清香艾束。',
            unlocksFlags: ['lore_saga03_living_armor_garrison_letter_read', 'saga_03_mugwort_prepared']
          }
        ],
        rewards: { xp: 75, companionApproval: { kallen_oathbreaker: 9, lyra_cindercandle: 6 } }
      },
      {
        id: 'saga_03_node_4_one_armed_living_armor',
        locationTitle: '地下迷宫四层-半塌北关三号卫戍营房门廊',
        domainType: 'subterranean',
        targetStratumFloor: 4,
        targetHouseArchetypeId: 'buried_garrison_barracks',
        targetCityOrLandmarkId: 'anchor_faction_keep',
        poeticClueHint: '第四层半塌营房廊柱下，左袖空悬的独臂活动铠甲仍按旧制整点巡哨，燃起一束麦风村野艾草温烟即可无伤取回护手内的黄铜婚戒。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '苦艾熏烟卸甲与刻名银婚戒',
        locationId: 'anchor_faction_keep',
        labyrinthFloor: 4,
        subterraneanHouseType: 'buried_garrison_barracks',
        bountyId: 'bounty_41_fourth_floor_living_armor_colony_queen',
        monsterArchetype: 'living_armor_colony_queen',
        relicId: 'trophy_living_armor_oakleaf_pauldron',
        npcId: 'npc_roland_living_armor',
        npcName: '独臂橡叶肩章活动铠甲',
        baseSceneZh: '讨平兵械库深处狂暴的噬甲统御母虫后，你回到东廊铁门前。那具缺角橡叶肩章的独臂板甲正将钝剑深深插在石缝中，朝通往地表的阶梯方向微微颔首。',
        dialogueZh: '你点燃苦艾松脂香束，青白暖烟袅袅绕过伤痕累累的胸甲。甲缝间成串的淡紫拟态软体虫温柔松开吸盘，簌簌滑入潮湿苔缝归隐。失去了生物肌束支撑的旧板甲并未轰然散架，而是保持着单膝拄剑的守卫姿态稳稳停驻；当啷一声轻响，一枚用红绳系在护心镜内侧、刻着“罗兰赠玛格丽特”的纯银婚戒滚落到你掌心。',
        firstDiscoveryNoteZh: '在四层东廊以艾烟温和解除独臂活动铠甲的软体拟态寄生，意外获得一枚刻着“玛格丽特”名字的旧银婚戒。',
        intertextWhenAfter: {
          saga_03_node_1_widow_winter_socks: '你将玛格丽特托付的那双厚羊毛袜轻轻搭在稳立不倒的铁靴旁，轻声道：“罗兰老哥，家里今年麦子丰收，婆婆很好，换我们替你守门了。”',
          saga_03_node_2_northgate_pension_clerk: '你小心拓下缺角橡叶肩章上的三号哨所番号，连同银婚戒一并收好，足以向军塞请授迟来四十年的殊荣。',
          saga_03_node_3_sunken_barracks_letter: '家书与婚戒合璧，欧内斯特脱帽行礼：“躯骸虽化泥土，其志竟令无知虫豸亦效忠义，此乃迷宫最动人的奇迹。”',
          saga_03_node_5_half_century_homecoming: '每当后来的探险队路过四层东廊，都会向这尊端立门畔的空甲敬礼致意。'
        },
        choices: [
          {
            id: 'salute_and_retrieve_ring',
            skill: '宗教',
            dc: 10,
            label: '以边防军礼向空甲致敬，郑重收起红绳银婚戒与绝笔家书',
            outcomeZh: '穿堂暗风拂过空甲面罩，仿佛发出一声释然的轻叹。',
            unlocksFlags: ['bounty_bounty_41_fourth_floor_living_armor_colony_queen_completed', 'saga_03_wedding_ring_recovered']
          }
        ],
        rewards: { xp: 95, gold: 110, standing: { border_wardens: 10 }, companionApproval: { kallen_oathbreaker: 10 } }
      },
      {
        id: 'saga_03_node_5_half_century_homecoming',
        locationTitle: '北境守望堡校场-麦风村戍边纪念碑',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'ancient_watchman_gatehouse',
        targetCityOrLandmarkId: 'anchor_faction_keep',
        poeticClueHint: '捧着镌刻誓言的黄铜婚戒与缺角橡叶肩章重返守望堡麦风村，替地底执勤四十载的忠勇老兵走完最后一段归乡路。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '麦风村篱笆门前的半世纪归家礼',
        locationId: 'anchor_faction_keep',
        npcId: 'npc_margaret_old_wife',
        npcName: '麦风村老妇玛格丽特与守望统领',
        baseSceneZh: '夕阳洒在白银守望军塞外的金黄冬麦田上，军塞统领率全列仪仗吹响换防银号，你将那封泛黄家书与红绳银婚戒轻轻放入玛格丽特婆婆掌心。',
        dialogueZh: '玛格丽特颤抖着把银戒戴回无名指，尺寸竟分毫不差。她读完四十年前的信，眼泪顺着皱纹滑落，嘴角却扬起少女般骄傲的笑意：“我就知道这倔头不会丢下村子不管……守了四十年夜哨，该回家歇歇啦。”那晚麦风村家家户户在窗台点起风灯，照亮老兵归家的路。',
        firstDiscoveryNoteZh: '见证边塞老兵跨越四十年的归家仪式，军民士气与边防声望大幅提升。',
        intertextWhenAfter: {
          saga_03_node_1_widow_winter_socks: '婆婆特意回屋又取出一双新织的加厚羊毛袜塞给你：“罗兰在四层换了岗，这双给你们这些还在风里跑的孩子们穿！”',
          saga_03_node_2_northgate_pension_clerk: '伯特伦录事捧来补发的四十年双倍抚恤金，玛格丽特却分文未留，悉数捐作迷宫入口的救生绳与引路风灯基金。',
          saga_03_node_3_sunken_barracks_letter: '欧内斯特撰写的《东廊守门甲传》在四国传诵，令世人不再盲目畏惧迷宫生灵。',
          saga_03_node_4_one_armed_living_armor: '军塞正式将迷宫四层东廊命名为“罗兰橡叶门”，成为连接地表与深层的安全歇脚点。'
        },
        choices: [
          {
            id: 'dedicate_roland_lantern_fund',
            skill: '游说',
            dc: 10,
            label: '促成军塞设立“三号哨所长明灯驿”，护佑所有出入四层回廊的行旅',
            outcomeZh: '罗兰橡叶门灯火长明，边塞巡林卫对你的敬重达到顶峰！',
            unlocksFlags: ['saga_03_living_armor_old_veteran_completed', 'world_roland_gate_sanctuary_lit']
          }
        ],
        rewards: { xp: 135, gold: 150, standing: { border_wardens: 14, wayfarer_guild: 8 }, companionApproval: { kallen_oathbreaker: 10, lyra_cindercandle: 8 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 04: 《灰帆走私团与宝箱怪养殖奇案》
  // -------------------------------------------------------------------------
  {
    id: 'saga_04_greysail_mimic_smuggling_case',
    index: 4,
    title: '《灰帆走私团与宝箱怪养殖奇案》',
    subtitle: '半夜长脚跳窗逃跑的四王税银箱、淹水船匠地窖的换壳饲育场与活体防盗锁反转',
    toneTags: ['奇幻刑侦悬案', '宝箱怪甲壳博物学', '黑色幽默反转'],
    regionsSpanned: ['settlement_greyhaven_port', 'dungeon_ironthorn_tollgate', 'submerged_shipwright_cellar', 'dungeon_blackwake_cove'],
    linkedBookIds: ['book_59_mimic_breeding_contraband_ledger', 'book_71_hermit_mimic_shell_molting_guide',
      'book_86_sunken_lockkeeper_mimic_hermit_cohabitation_diary'],
    linkedBountyIds: ['bounty_34_greysail_tax_vault_hermit_mimic_king', 'bounty_45_canal_hoard_scarab_broodmother'],
    linkedSubterraneanHouseTypes: ['submerged_shipwright_cellar',
      'sunken_canal_lockkeeper_cabin'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_01_golden_country_chef',
        resonanceNoteZh: '被追缴捕获的野生巨钳寄居宝箱怪，其鲜甜螯足恰好成了芙兰与灰港水手酒馆最受欢迎的蒜蓉清蒸名菜。'
      }
    ],
    nodes: [
      {
        id: 'saga_04_node_1_harbor_walking_chest_rumor',
        locationTitle: '灰港税关栈桥-海雾咸鱼水手酒肆',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_canal_lockkeeper_cabin',
        targetCityOrLandmarkId: 'settlement_greyhaven_port',
        poeticClueHint: '灰港夜潮拍击石栈桥，税关老巡检贾尔斯端着苦麦酒满腹狐疑，赌咒发誓在朔望大潮夜亲眼瞥见整排樟木官银箱长脚潜入暗渠。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '灰港税库“银箱半夜长脚跳海”奇谈',
        locationId: 'settlement_greyhaven_port',
        npcId: 'npc_customs_warden_giles',
        npcName: '灰港税关老巡检贾尔斯',
        baseSceneZh: '灰港潮声酒馆吧台前，刚被停职查办的老巡检贾尔斯愁眉苦脸地灌着苦啤酒，手里攥着半截粘着橘红甲壳碎屑的火漆封条。',
        dialogueZh: '贾尔斯拍桌喊冤：“大法官非说我监守自盗！可昨晚三更天我亲眼看见——锁在铁栅库房里的三口官造樟木税银箱，封条连裂都没裂，箱底突然咔哒探出八条毛茸茸的大蟹腿，撞破气窗扑通跳进运河游走了！谁家银箱会游泳啊？！”',
        firstDiscoveryNoteZh: '在灰港听闻离奇的“税银箱长脚跳窗逃跑案”，拾获一片疑似甲壳纲魔物的橘红碎壳。',
        intertextWhenAfter: {
          saga_04_node_2_tollgate_breathing_camphor_box: '你拿出铁荆关截获的咸鱼干诱饵与带呼吸孔的樟木伪箱图纸，贾尔斯一拍大腿：“好哇！原来是有人拿活宝箱怪掉包了官箱！”',
          saga_04_node_3_shipwright_mimic_hatchery: '你直接亮出迷宫二层淹水船匠地窖搜出的《寄居宝箱怪饲育密账》，贾尔斯激动得热泪盈眶：“我的清白保住了！走，咱们这就去拿灰帆内鬼！”',
          saga_04_node_4_hermit_mimic_king_appraisal: '看到你背上嵌满四国火漆铜印的巨钳寄居宝箱王背甲，全酒馆水手惊得目瞪口呆，贾尔斯当场奉你为灰港神探！',
          saga_04_node_5_four_kingdom_customs_audit: '官复原职的贾尔斯如今每天提着小银鱼干喂税库门口的驯化小宝箱怪看门犬，逢人便夸你的破案奇功。'
        },
        choices: [
          {
            id: 'inspect_chitin_wax_seal',
            skill: '自然',
            dc: 11,
            label: '检验火漆封条背面黏附的橘红甲壳素与海水腥味分泌物',
            outcomeZh: '你确认这并非死灵妖术，而是迷宫浅层“寄居蟹型拟态宝箱怪”蜕壳时的生物黏液！',
            unlocksFlags: ['saga_04_harbor_rumor_investigated']
          }
        ],
        rewards: { xp: 45, standing: { wayfarer_guild: 5 } }
      },
      {
        id: 'saga_04_node_2_tollgate_breathing_camphor_box',
        locationTitle: '铁荆商道关卡-查验樟木货栈',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_canal_lockkeeper_cabin',
        targetCityOrLandmarkId: 'dungeon_ironthorn_tollgate',
        poeticClueHint: '商道关卡截获一口锁扣微温且暗吐咸水泡沫的樟木银箱，按左三右一轻叩箱盖，似有寄居甲壳巨螯在箱腹内悄然收缩。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '铁荆关夜巡截获的“会打呼噜的贡箱”',
        locationId: 'dungeon_ironthorn_tollgate',
        npcId: 'npc_sergeant_halvard',
        npcName: '关卡哨长哈尔瓦德',
        baseSceneZh: '铁荆关验货棚内，几名卫兵举着长戟战战兢兢围着一辆弃车——车上那口贴着灰帆商行封条的樟木重箱，正随着呼吸一开一合地吹出泡泡，箱缝里还夹着半条风干沙丁鱼。',
        dialogueZh: '哈尔瓦德擦着冷汗道：“押车脚夫见我们要拿铁钎验箱，撒腿就往峡谷迷宫方向跑了！这箱子邪门得很，拿刀背一敲，里头居然伸出一只磨盘大的铁钳把我的刀鞘夹断了！”',
        firstDiscoveryNoteZh: '在官道哨卡亲眼撞见伪装成商行货箱的活体寄居宝箱怪，揭穿人为投喂诱导的痕迹。',
        intertextWhenAfter: {
          saga_04_node_1_harbor_walking_chest_rumor: '你立刻联想到灰港老巡检贾尔斯的冤情——这口箱子的尺寸、铜包角与官造税银箱分毫不差，正是走私团运往内陆掉包税库的“活体空箱”！',
          saga_04_node_3_shipwright_mimic_hatchery: '按照二层船匠地窖账本记载的喂食口令，你用刀柄轻敲箱盖“两长一短”并丢入咸鱼干，宝箱怪立刻乖乖缩回步足，吐出腹内藏着的走私路线铜牌！',
          saga_04_node_4_hermit_mimic_king_appraisal: '你亮出寄居宝箱王的威慑甲壳气息，箱中幼体瑟瑟发抖，任由卫兵安全转运取证。',
          saga_04_node_5_four_kingdom_customs_audit: '哈尔瓦德哨长已学会用咸鱼干检测过往可疑重箱，走私团再难蒙混过关。'
        },
        choices: [
          {
            id: 'lure_with_salted_herring',
            skill: '驯兽',
            dc: 12,
            label: '以咸鱼干引诱箱内生物探出头节，无伤查验樟木伪壳内部的机关夹层',
            outcomeZh: '一只憨态可掬的寄居宝箱怪探出眼柄叼走鱼干，露出箱底刻着的“二层潮汐船匠窖三号池”烙印！',
            unlocksFlags: ['saga_04_tollgate_mimic_examined']
          }
        ],
        rewards: { xp: 60, gold: 50, standing: { border_wardens: 6 } }
      },
      {
        id: 'saga_04_node_3_shipwright_mimic_hatchery',
        locationTitle: '地下迷宫二层-沉没运河水闸屋与淹水船窖',
        domainType: 'subterranean',
        targetStratumFloor: 2,
        targetHouseArchetypeId: 'sunken_canal_lockkeeper_cabin',
        targetCityOrLandmarkId: 'settlement_greyhaven_port',
        poeticClueHint: '迷宫第二层潮汐暗河漫过旧水闸，守闸人航海桌上的共居日记正详述灰帆走私团以咸鱼干与薄荷油诱驱寄居宝箱怪运银的奇案。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '船匠窖换壳场与密账',
        locationId: 'settlement_greyhaven_port',
        labyrinthFloor: 2,
        subterraneanHouseType: 'submerged_shipwright_cellar',
        bookId: 'book_59_mimic_breeding_contraband_ledger',
        npcId: 'npc_smuggler_carpenter_pike',
        npcName: '变节老船匠派克',
        baseSceneZh: '迷宫第二层与海蚀暗河相通的半淹石砌船匠地窖里，数十只背着破木桶的幼年宝箱怪正在浅水池里排队换壳——岸上整整齐齐码着仿造四国皇家税库规格打造的崭新樟木空箱，桌案上摊着《寄居宝箱怪饲育与税银掉包密账》。',
        dialogueZh: '被堵在角落的老船匠派克抱头招供：“别杀我！我只是个做木箱的手艺人！黑礁海盗逼我按官造银箱尺寸打空壳，利用宝箱怪每逢满月嫌旧壳窄、必定钻进大号新木箱的天性，把它们混进税库。等夜深人静，海盗在运河吹响骨哨撒咸鱼汁，吞满真金白银的宝箱怪就会自己长脚爬回暗河海湾！”',
        firstDiscoveryNoteZh: '闯入迷宫二层淹水船匠地窖，意外撞破利用魔物换壳习性自动搬运四国税银的惊天走私奇案！',
        intertextWhenAfter: {
          saga_04_node_1_harbor_walking_chest_rumor: '灰港税库“银箱半夜长脚跳窗”的悬案在此刻水落石出——哪是什么鬼神作祟，分明是一群被咸鱼干收买的打工寄居蟹！',
          saga_04_node_2_tollgate_breathing_camphor_box: '桌角正好放着发往铁荆关那批伪箱的出货单，人证物证形成完美闭环！',
          saga_04_node_4_hermit_mimic_king_appraisal: '派克指着暗河深处颤声提醒，那头吞了整箱军饷金砖后体型暴涨三倍的“寄居宝箱王”已挣脱骨哨控制，盘踞在黑礁暗湾称王了。',
          saga_04_node_5_four_kingdom_customs_audit: '船匠地窖已被灰港海事庭接管，改建为合法的防盗活锁驯育研究所。'
        },
        choices: [
          {
            id: 'seize_ledger_and_bone_whistle',
            skill: '威吓',
            dc: 11,
            label: '收缴密账与骨哨，责令派克指认藏赃海湾戴罪立功',
            outcomeZh: '派克交出低频引诱骨哨与全部内鬼名单，连金币甲虫巢母的藏匿点也一并招出。',
            unlocksFlags: ['lore_saga04_mimic_smuggling_ledger_read', 'lore_saga04_mimic_molting_guide_read', 'saga_04_whistle_obtained']
          }
        ],
        rewards: { xp: 80, gold: 90, standing: { wayfarer_guild: 8 } }
      },
      {
        id: 'saga_04_node_4_hermit_mimic_king_appraisal',
        locationTitle: '黑水湾海蚀暗礁-退潮寄居浅滩',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'submerged_shipwright_cellar',
        targetCityOrLandmarkId: 'dungeon_blackwake_cove',
        poeticClueHint: '黑水湾海蚀洞退潮露底，生态猎人正循着薄荷盐水气味追踪背负沉船金库母箱的巨型换壳宝箱怪王。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '讨伐巨钳箱王与起赃',
        locationId: 'dungeon_blackwake_cove',
        bountyId: 'bounty_34_greysail_tax_vault_hermit_mimic_king',
        monsterArchetype: 'mimic_hermit_king',
        relicId: 'trophy_mimic_hermit_royal_seal_shell',
        npcId: 'npc_ecological_hunter_vera',
        npcName: '生态猎人薇拉',
        baseSceneZh: '黑礁海盗暗湾退潮礁洞内，一头背负整座精铁军饷金库、外壳嵌满四国关税火漆铜印的巨钳寄居宝箱王正挥舞双螯，脚下散落着成堆金镑。',
        dialogueZh: '生态猎人薇拉低声指点：“千万别用烈火焚烧，否则木铁混铸壳一塌，三万金镑全得熔成废渣！趁它张口喷吐金币甲虫的瞬间，卡住箱盖黄铜铰链死角，再吹骨哨诱它弃壳钻进旁边更大的橡木酒桶！”',
        firstDiscoveryNoteZh: '在暗湾礁洞直面背负四国皇家税箱的巨型寄居宝箱王，从其背壳火漆铜印发现跨国走私大案。',
        intertextWhenAfter: {
          saga_04_node_1_harbor_walking_chest_rumor: '宝箱王背甲左上角赫然贴着贾尔斯巡检亲手签封的灰港三号税库铅印！',
          saga_04_node_2_tollgate_breathing_camphor_box: '你抛出在铁荆关验证过的加倍咸鱼饵料，成功分散了宝箱王的巨螯注意力。',
          saga_04_node_3_shipwright_mimic_hatchery: '吹响从二层船匠地窖缴获的低频骨哨，配合大号橡木空酒桶，竟真诱使这头贪吃巨兽主动卸下了沉重的军饷铁箱壳！',
          saga_04_node_5_four_kingdom_customs_audit: '追回的全数原封金砖成为海事审判庭铁证，灰帆黑礁走私网连根拔起。'
        },
        choices: [
          {
            id: 'jam_hinge_and_swap_barrel',
            skill: '巧手',
            dc: 13,
            label: '精准卡死箱盖铰链盲区并以骨哨咸鱼桶诱其换壳，完好保住三万金镑军饷',
            outcomeZh: '巨兽弃箱钻桶被擒，原封税银分毫不损，你更获赠嵌满皇家火漆的传奇旧背甲！',
            unlocksFlags: ['bounty_bounty_34_greysail_tax_vault_hermit_mimic_king_completed', 'bounty_bounty_45_canal_hoard_scarab_broodmother_completed', 'saga_04_tax_gold_recovered']
          }
        ],
        rewards: { xp: 100, gold: 200, standing: { wayfarer_guild: 10, border_wardens: 8 } }
      },
      {
        id: 'saga_04_node_5_four_kingdom_customs_audit',
        locationTitle: '灰港海事提督府-四国关税稽核大厅',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_canal_lockkeeper_cabin',
        targetCityOrLandmarkId: 'settlement_greyhaven_port',
        poeticClueHint: '携潮汐走私账期与换壳标本重返灰港海事提督府，连根拔起灰帆走私暗网，顺道品尝薄荷盐水清蒸宝箱怪大鳌的绝顶鲜甜。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '海事庭审与活锁新政',
        locationId: 'settlement_greyhaven_port',
        npcId: 'npc_admiral_vance_greyhaven',
        npcName: '灰港海事提督万斯与贾尔斯巡检',
        baseSceneZh: '灰港海事审判大厅内外人山人海，追回的十二口皇家税银箱当庭开启金光灿烂；而蹲在贾尔斯巡检脚边的一只温顺小宝箱怪正咔嚓咬断了一名企图偷摸证物的走私犯手指，引得满堂哄笑。',
        dialogueZh: '万斯提督朗声宣判：“灰帆内鬼与黑礁走私团悉数收押，贾尔斯巡检无罪官复原职并晋升总巡！更有意思的是——经诸位实证，吃饱咸鱼干的温顺幼年宝箱怪只认饲主气味，盗贼若敢撬锁必被夹断手腕！本庭决定正式雇佣这批小家伙担任四国税库守门活锁，日供三条上等沙丁鱼！”',
        firstDiscoveryNoteZh: '促成灰港奇案圆满落幕，昔日走私工具摇身变为税库最可靠的生物防盗卫士。',
        intertextWhenAfter: {
          saga_04_node_1_harbor_walking_chest_rumor: '贾尔斯巡检拍着小宝箱怪的木盖哈哈大笑：“当初害我丢官的长脚箱子，如今倒成了我的得力部下！”',
          saga_04_node_2_tollgate_breathing_camphor_box: '铁荆关亦引进了两只训练有素的缉私宝箱犬，专门嗅探夹带违禁品的商车。',
          saga_04_node_3_shipwright_mimic_hatchery: '老船匠派克将功折罪，被留用专门为公务宝箱卫士打造带软垫的舒适橡木制服壳。',
          saga_04_node_4_hermit_mimic_king_appraisal: '海事庭按追缴军饷比例重赏于你，四国商船保费应声下调两成！'
        },
        choices: [
          {
            id: 'endorse_mimic_vault_wardens',
            skill: '游说',
            dc: 11,
            label: '签署《迷宫拟态甲壳纲公务驯养章程》，开启灰港与行商公会的防盗箱租赁产业',
            outcomeZh: '灰港治安与关税收入双双创下新高，商盟每月向你的冒险团分红致谢！',
            unlocksFlags: ['saga_04_greysail_mimic_smuggling_case_completed', 'world_greyhaven_mimic_locks_adopted']
          }
        ],
        rewards: { xp: 140, gold: 220, standing: { wayfarer_guild: 14, border_wardens: 8 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 05: 《石化峡谷的无声骑士团与银镜工匠》
  // -------------------------------------------------------------------------
  {
    id: 'saga_05_petrified_gorge_cockatrice_mirror',
    index: 5,
    title: '《石化峡谷的无声骑士团与银镜工匠》',
    subtitle: '晨雾中化作石雕的十二森林骑士、三层玻璃坊的盲眼银镜匠与偏振水银镜破石奇迹',
    toneTags: ['魔物生理化学', '盲匠仁心', '骑士团复苏'],
    regionsSpanned: ['settlement_emerald_grove', 'anchor_mill_gorge', 'sunken_glassblower_atelier'],
    linkedBookIds: ['book_60_quicksilver_mirror_cockatrice_atelier', 'book_72_petrified_knights_last_formation_log',
      'book_90_stone_cottage_tobias_early_mercury_mirror_draft'],
    linkedBountyIds: ['bounty_35_petrified_gorge_cockatrice_matriarch', 'bounty_47_emerald_briar_corrupted_chimera'],
    linkedSubterraneanHouseTypes: ['sunken_glassblower_atelier',
      'subterranean_stone_cottage'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_07_mandrake_midnight_choir_earmuffs',
        resonanceNoteZh: '无伤活采的百年曼德拉草温浸原浆，正是配合水银偏振镜彻底软化骑士石壳的关键药引。'
      }
    ],
    nodes: [
      {
        id: 'saga_05_node_1_grove_stone_statues_rumor',
        locationTitle: '翠环德鲁伊林地-古橡圣树议事坪',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'subterranean_stone_cottage',
        targetCityOrLandmarkId: 'settlement_emerald_grove',
        poeticClueHint: '翠环林地外围灰雾弥漫，十二尊保持举盾冲锋姿态的橡盾骑士石像静立谷口，大德鲁伊正急寻百日内逆转钙化石化之策。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '翠环西谷一夜多出的十二尊持盾石像',
        locationId: 'settlement_emerald_grove',
        npcId: 'npc_druid_elder_sylvan',
        npcName: '翠环大德鲁伊席尔瓦',
        baseSceneZh: '翡翠林环古橡树根下，席尔瓦长老正用温水小心擦拭一片刚从西谷带回的灰白石叶——叶脉下竟隐约透出鲜活的翠绿叶绿素。',
        dialogueZh: '席尔瓦神色凝重：“三天前西谷起了一场泛紫光的怪雾，派去巡查的十二名橡盾森林骑士至今未归。今早斥候回报，谷底整整齐齐立着十二尊维持结阵姿态的花岗岩石雕，连队长高文爵士眉宇间的怒意都纤毫毕现……千万别让鲁莽佣兵敲碎石像，他们体内的生命脉搏还没停！”',
        firstDiscoveryNoteZh: '获知翠环西谷十二名森林骑士遭神秘紫雾石化，生命尚存但急需逆转之法。',
        intertextWhenAfter: {
          saga_05_node_2_road_escaped_squire: '你转述了幸存见习骑士朱利安目击灰冠鸡蛇兽母体喷吐硅雾的证词，席尔瓦长老当即封锁西谷防止石像受损。',
          saga_05_node_3_sunken_glassblower_atelier: '你取出迷宫三层盲眼银镜匠托比亚斯关于“鸡蛇兽紫光催化表皮瞬时硅化、可用水银凹面镜逆转”的手稿，席尔瓦激动得双手微颤：“原来不是不可逆的死咒！”',
          saga_05_node_4_cockatrice_matriarch_mirror_duel: '你献上刚从鸡蛇兽母体采获的偏振紫晶羽与逆转腺液，德鲁伊们立即备齐热醋草药浴池。',
          saga_05_node_5_knights_unpetrified_awakening: '重获新生的十二名森林骑士正与德鲁伊们共同巡护林环，见你到来齐齐举盾致礼。'
        },
        choices: [
          {
            id: 'sense_faint_heartbeat_in_stone',
            skill: '医药',
            dc: 12,
            label: '贴近石叶样本听诊微弱毛细脉动，确认表层硅壳下的休眠生机',
            outcomeZh: '你判定只要在三十日内解除表皮硅化结晶，十二名骑士皆可完好复苏！',
            unlocksFlags: ['saga_05_grove_petrification_known']
          }
        ],
        rewards: { xp: 50, standing: { emerald_circle_druids: 6 } }
      },
      {
        id: 'saga_05_node_2_road_escaped_squire',
        locationTitle: '碎石峡谷南驿道-断桥避雨石亭',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'subterranean_stone_cottage',
        targetCityOrLandmarkId: 'anchor_mill_gorge',
        poeticClueHint: '南驿道避雨石亭内，惊魂未定的见习骑士怀抱半面裂纹水银镜，反复念叨唯有迷宫三层那位盲眼银镜匠能折返鸡蛇兽的紫芒。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '驿道旁抱头哭泣的幸存见习骑士',
        locationId: 'anchor_mill_gorge',
        bookId: 'book_72_petrified_knights_last_formation_log',
        npcId: 'npc_squire_julian',
        npcName: '见习骑士朱利安',
        baseSceneZh: '碎石峡谷西侧林道界碑旁，左袖已化作灰白石块的少年见习骑士朱利安正拼命用匕首割断石袖，怀里紧抱着《翠环西谷巡逻日志》。',
        dialogueZh: '朱利安泣不成声：“晨雾里传来公鸡打鸣混着毒蛇吐信的怪声，高文队长一把将我推入溪水，自己举盾挡在最前头……一道紫光闪过，整支小队瞬间变成了灰白石头！只有我浸在溪水倒影里没直视那头灰冠鸡蛇兽的眼睛才捡回一命！求求你们救救队长，听说以前有位专磨水银镜的大师随工坊沉进了迷宫三层……”',
        firstDiscoveryNoteZh: '在林道救下左袖石化的见习骑士朱利安，得知凶手为灰冠鸡蛇兽母体，且水面折射可削弱石化紫光。',
        intertextWhenAfter: {
          saga_05_node_1_grove_stone_statues_rumor: '你转告朱利安大德鲁伊已证实高文队长等十二人脉搏尚存，少年破涕为笑，重燃斗志为你带路。',
          saga_05_node_3_sunken_glassblower_atelier: '你当场用从三层玻璃坊带来的热醋草药膏替朱利安敷在石袖边缘，灰白石壳咔嚓剥落，证实托比亚斯的配方全然有效！',
          saga_05_node_4_cockatrice_matriarch_mirror_duel: '得知灰冠鸡蛇兽母体已被你用水银镜盾降伏，朱利安激动地单膝跪地致谢。',
          saga_05_node_5_knights_unpetrified_awakening: '朱利安已被高文队长正式授剑晋升为正牌橡盾骑士。'
        },
        choices: [
          {
            id: 'deduce_reflection_immunity',
            skill: '调查',
            dc: 11,
            label: '从“浸入溪水倒影免遭石化”的细节推断鸡蛇兽凝视的偏振折射弱点',
            outcomeZh: '你敏锐抓住了破局关键：水面与水银镜面反射会反转其紫外偏振角！',
            unlocksFlags: ['lore_saga05_petrified_knights_log_read', 'saga_05_reflection_clue_found']
          }
        ],
        rewards: { xp: 60, companionApproval: { kallen_oathbreaker: 5, lyra_cindercandle: 5 } }
      },
      {
        id: 'saga_05_node_3_sunken_glassblower_atelier',
        locationTitle: '地下迷宫三层-采汞试镜青石农舍与水银银镜坊',
        domainType: 'subterranean',
        targetStratumFloor: 3,
        targetHouseArchetypeId: 'subterranean_stone_cottage',
        targetCityOrLandmarkId: 'settlement_emerald_grove',
        poeticClueHint: '迷宫第三层小火炉余温尚存，半沉青石农舍案头摊着盲匠托比亚斯早年采汞救兔的旧稿，壁龛内三十七度水银凹面镜幽光微闪。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '迷宫三层玻璃坊的盲眼银镜匠托比亚斯',
        locationId: 'settlement_emerald_grove',
        labyrinthFloor: 3,
        subterraneanHouseType: 'sunken_glassblower_atelier',
        bookId: 'book_60_quicksilver_mirror_cockatrice_atelier',
        npcId: 'npc_blind_artisan_tobias',
        npcName: '盲眼银镜匠托比亚斯·微光',
        baseSceneZh: '迷宫第三层半沉入岩壁的玻璃吹制工坊内，双目蒙着白绫的老匠人托比亚斯正凭指尖触觉在退火炉台前打磨一面水银凹面镜盾，炉旁摊着《水银抛光凹面镜与鸡蛇兽石化逆转考》。',
        dialogueZh: '托比亚斯听见脚步声，温和笑道：“不必怜悯老朽这双眼睛——年轻时为救被鸡蛇兽石化的亡妻，我直视紫芒才瞎了眼，但也终于摸透了它的把戏。鸡蛇兽喷出的硅雾必须靠它冠羽发出的左旋偏振紫光才能凝固成石；只要举起老朽这面曲率三寸的水银凹面镜，把紫光反折成右旋光束照回石像，再敷上温热白醋曼德拉草膏，石壳便会像蛋壳一样剥落！”',
        firstDiscoveryNoteZh: '在迷宫三层偶遇盲眼银镜匠托比亚斯，读懂鸡蛇兽石化与光学偏振逆转的精妙科学原理。',
        intertextWhenAfter: {
          saga_05_node_1_grove_stone_statues_rumor: '一听说地表翠环西谷有整整十二名年轻骑士被石化，托比亚斯猛地站起身，将毕生打磨最精良的主镜盾双手奉上：“快拿去！别让四十年前我妻子的遗憾重演！”',
          saga_05_node_2_road_escaped_squire: '听到见习骑士朱利安靠溪水倒影逃过一劫，托比亚斯欣慰颔首：“好孩子，他用亲身经历替老朽印证了折射减毒定理！”',
          saga_05_node_4_cockatrice_matriarch_mirror_duel: '托比亚斯抚摸着你带回的鸡蛇兽偏振紫晶羽，用它镶嵌在镜框边缘，令逆转光束效率倍增！',
          saga_05_node_5_knights_unpetrified_awakening: '高文队长已亲自下到三层迎请托比亚斯迁往翡翠林环安度晚年。'
        },
        choices: [
          {
            id: 'polish_quicksilver_mirror_shield',
            skill: '巧手',
            dc: 12,
            label: '协助老匠人完成水银凹面镜盾最后一道鹿皮抛光，研读逆转药膏配比',
            outcomeZh: '镜面澄澈如秋水，你在不直视强光的前提下完美掌握了反折焦点控制术！',
            unlocksFlags: ['lore_saga05_cockatrice_mirror_notes_read', 'saga_05_mirror_shield_forged']
          }
        ],
        rewards: { xp: 80, companionApproval: { serina_starash: 6, lyra_cindercandle: 7 } }
      },
      {
        id: 'saga_05_node_4_cockatrice_matriarch_mirror_duel',
        locationTitle: '翠环外围石化裂谷-鸡蛇兽母体荆棘巢',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_glassblower_atelier',
        targetCityOrLandmarkId: 'settlement_emerald_grove',
        poeticClueHint: '灰白钙化雾息笼罩荆棘深谷，将三十七度双层水银凹镜嵌于圆盾正面，把鸡蛇兽母体蓄力射出的偏振紫芒原路奉还。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '石化峡谷的镜盾对决与紫晶冠羽采获',
        locationId: 'settlement_emerald_grove',
        bountyId: 'bounty_35_petrified_gorge_cockatrice_matriarch',
        monsterArchetype: 'cockatrice_alpha_matriarch',
        relicId: 'trophy_cockatrice_polarized_crest_plume',
        npcId: 'npc_ranger_captain_lydia',
        npcName: '翠环游侠队长莉蒂亚',
        baseSceneZh: '西谷灰雾弥漫的乱石滩上，十二尊森林骑士石像仍保持着护住身后小鹿的环形盾阵；翼展丈余的灰冠鸡蛇兽母体立于阵心巨岩，冠羽骤然亮起刺目紫芒！',
        dialogueZh: '莉蒂亚闭目听风拉满长弓：“别抬头看它的鸡冠！看你的镜盾边缘刻度——把它喷出的紫光原封不动折回它自己翅膀上！”',
        firstDiscoveryNoteZh: '在西谷直面灰冠鸡蛇兽母体与守护幼鹿的十二尊骑士石像，展开惊心动魄的盲视镜面反制战。',
        intertextWhenAfter: {
          saga_05_node_1_grove_stone_statues_rumor: '你严格遵照席尔瓦长老的嘱托，将战场引离十二尊石像十步之外，未令半块石甲受损。',
          saga_05_node_2_road_escaped_squire: '石像群最前方的高文队长依然维持着推开朱利安的伸手姿势，令人肃然起敬。',
          saga_05_node_3_sunken_glassblower_atelier: '托比亚斯亲手打磨的三寸水银凹面镜立下奇功——右旋反折紫束瞬间令鸡蛇兽母体双翼僵直硬化，一举制服！',
          saga_05_node_5_knights_unpetrified_awakening: '峡谷灰雾散尽，阳光重新洒满生机勃勃的溪涧。'
        },
        choices: [
          {
            id: 'reflect_polarized_gaze',
            skill: '察觉',
            dc: 13,
            label: '凭风声与镜面余光精准微调凹面镜倾角，反折石化凝视制服母体并采集紫晶冠羽',
            outcomeZh: '紫芒反噬令鸡蛇兽母体双爪石化瘫软，你完好取得偏振紫晶冠羽与逆转唾腺！',
            unlocksFlags: ['bounty_bounty_35_petrified_gorge_cockatrice_matriarch_completed', 'bounty_bounty_47_emerald_briar_corrupted_chimera_completed', 'saga_05_crest_plume_secured']
          }
        ],
        rewards: { xp: 100, gold: 145, standing: { emerald_circle_druids: 10, border_wardens: 6 } }
      },
      {
        id: 'saga_05_node_5_knights_unpetrified_awakening',
        locationTitle: '翠环林地硫泉谷-橡盾骑士复苏营帐',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'subterranean_stone_cottage',
        targetCityOrLandmarkId: 'settlement_emerald_grove',
        poeticClueHint: '趁百日脏腑微温未绝，熬制提纯温汞凝露与刺柏鲜松脂热敷石像关节，唤醒无声屹立谷口的整支橡盾骑士团。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '十二橡盾骑士破石苏醒与盲匠奉养礼',
        locationId: 'settlement_emerald_grove',
        npcId: 'npc_knight_commander_gawain',
        npcName: '橡盾骑士队长高文爵士与盲匠托比亚斯',
        baseSceneZh: '正午阳光穿过古橡树冠，托比亚斯站在西谷中央轻转镶嵌紫晶羽的水银凹面镜，柔和右旋光斑扫过涂满温热草药膏的十二尊石像——咔啦啦细响连绵不绝，灰白硅壳如春冰融解般寸寸剥落！',
        dialogueZh: '高文爵士猛地吸进第一口林间清风，习惯性地横盾护在身前，看清平安无事的少年朱利安与微笑伫立的盲眼老镜匠后，这位铁血骑士眼眶通红，率领十一名复苏袍泽向托比亚斯与你行最高剑礼：“石壳之内，我等听见了诸位奔走相救的每一声脚步！自今日起，橡盾骑士团愿终身奉养托比亚斯大师！”',
        firstDiscoveryNoteZh: '亲手促成十二名石化骑士全员无损复苏，谱写光学智慧与骑士仁勇交相辉映的佳话。',
        intertextWhenAfter: {
          saga_05_node_1_grove_stone_statues_rumor: '席尔瓦大德鲁伊欣慰地将那片恢复翠绿的橡叶别在高文爵士披风上。',
          saga_05_node_2_road_escaped_squire: '朱利安扑上前抱住高文队长，师徒重逢令在场游侠无不动容。',
          saga_05_node_3_sunken_glassblower_atelier: '托比亚斯听着十二名年轻人铿锵有力的心跳声，仰头向天轻叹：“老伴儿，我这辈子磨的镜子，总算救回十二条活生生的好汉啦。”',
          saga_05_node_4_cockatrice_matriarch_mirror_duel: '剩余的逆转药膏被封存入翠环宝库，从此西谷再无石化之虞。'
        },
        choices: [
          {
            id: 'unite_knights_and_glass_atelier',
            skill: '游说',
            dc: 10,
            label: '迎请托比亚斯在翡翠林环开设光学镜坊，为巡林骑士列装防石化偏振镜盾',
            outcomeZh: '橡盾骑士团战力倍增，并与你的小队结为生死守望之盟！',
            unlocksFlags: ['saga_05_petrified_gorge_cockatrice_mirror_completed', 'world_emerald_knights_restored']
          }
        ],
        rewards: { xp: 145, gold: 170, standing: { emerald_circle_druids: 14, border_wardens: 10 }, companionApproval: { kallen_oathbreaker: 8, lyra_cindercandle: 9 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 06: 《魔王军第七干部：无头骑士杜拉汉的昔日誓约》
  // -------------------------------------------------------------------------
  {
    id: 'saga_06_dullahan_seventh_general_oath',
    index: 6,
    title: '《无头骑士的昔日誓约》',
    subtitle: '世人畏惧的深渊无头统帅、雨夜擦拭圣剑石座的纯银白百合马刺与百年守夜安魂曲',
    toneTags: ['悲剧英雄反转', '圣剑石座呼应', '骑士忠魂安息'],
    regionsSpanned: ['anchor_sunken_abbey', 'sunken_chapel_vestry'],
    linkedBookIds: ['book_61_dullahan_headless_paladin_vestry_vow', 'book_73_broken_blade_barrow_lily_spur_chronicle',
      'book_89_ruined_villa_headless_seventh_general_stele_rubbing'],
    linkedBountyIds: ['bounty_36_barrow_headless_general_dullahan'],
    linkedSubterraneanHouseTypes: ['sunken_chapel_vestry',
      'ruined_noble_courtyard_villa'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_03_living_armor_old_veteran',
        resonanceNoteZh: '卡伦凝视着五层白百合团长与四层三号哨所老兵的遗迹，终于彻悟誓言不在教条勋章，而在所护苍生。'
      }
    ],
    nodes: [
      {
        id: 'saga_06_node_1_abbey_rainy_vigil_rumor',
        locationTitle: '沉钟修道院外-秋雨断碑古墓园',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'ruined_noble_courtyard_villa',
        targetCityOrLandmarkId: 'anchor_sunken_abbey',
        poeticClueHint: '秋雨淅沥拍打沉钟墓园，扫墓盲僧每逢夜半总听闻黑马铁蹄在修道院外驻足默立，那位无头统帅似在隔墙遥拜昔日圣堂。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '沉钟墓园雨夜擦碑的无头黑骑传闻',
        locationId: 'anchor_sunken_abbey',
        npcId: 'npc_blind_monk_timothy',
        npcName: '扫墓盲僧提摩太',
        baseSceneZh: '沉钟修道院外细雨迷蒙的钟廊下，双目失明的扫墓老僧提摩太正往长明风灯里添着鲸油，听旁人谈起千金悬赏的“魔王军第七干部杜拉汉”便连连摇头。',
        dialogueZh: '提摩太合十轻叹：“佣兵们只图赏金，把那位无头黑甲骑士传成喝人血的魔王先锋。可老衲耳力不欺人——每逢凄风苦雨之夜，那匹铁蹄战马都会在古战场白百合圣剑石座前停下。那无头骑士不毁一碑一木，反倒跪在泥水里，用披风一遍遍擦去圣剑碑座上的青苔，直到晨钟敲响才寂然退回荒原裂谷。”',
        firstDiscoveryNoteZh: '听闻凶名赫赫的“魔王军第七干部杜拉汉”竟在雨夜默默擦拭白百合圣剑石座，心生疑窦。',
        intertextWhenAfter: {
          saga_06_node_2_barrow_silver_lily_spur: '你取出断剑冢老守墓人拾获的白百合纯银马刺，提摩太指尖抚过百合浮雕，老泪纵横：“百年前全军覆没的凯乌斯大团长……果然是他！”',
          saga_06_node_3_sunken_vestry_blood_vow: '你低声诵读五层沉没礼拜堂寻获的《封门誓书》，提摩太伏地长拜：“纵失头颅亦不令一魔越界，世人竟冤他为魔王干部整整一百年！”',
          saga_06_node_4_dullahan_miasma_purification: '提摩太听闻你已击散裹挟老团长的深渊怨瘴并取回胸甲内的银百合圣徽，立刻请大司铎开启百年未鸣的安魂晨钟。',
          saga_06_node_5_sacred_sword_pedestal_rest: '圣剑石座周围已开满洁白野百合，盲僧每日清晨皆往碑前献上一束清露。'
        },
        choices: [
          {
            id: 'listen_to_bell_echo_vigil',
            skill: '宗教',
            dc: 11,
            label: '向提摩太请教百年前白百合圣骑士团断后封门的旧史',
            outcomeZh: '提摩太指引你去断剑冢询问看墓五十年的老约克，并留意迷宫五层沉没的礼拜堂。',
            unlocksFlags: ['saga_06_abbey_rumor_heard']
          }
        ],
        rewards: { xp: 50, standing: { sunken_bell_abbey: 6 } }
      },
      {
        id: 'saga_06_node_2_barrow_silver_lily_spur',
        locationTitle: '修道院西坡断剑冢-守墓人石庐',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'ruined_noble_courtyard_villa',
        targetCityOrLandmarkId: 'anchor_sunken_abbey',
        poeticClueHint: '西坡荒草断剑冢间，老守墓人拾得一枚镌有白百合圣骑士团长纹章的纯银马刺，恰与魔王军第七干部战靴缺失的一侧吻合。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '断剑冢守墓屋里的纯银白百合马刺',
        locationId: 'anchor_sunken_abbey',
        bookId: 'book_73_broken_blade_barrow_lily_spur_chronicle',
        npcId: 'npc_gravedigger_york',
        npcName: '老守墓人约克',
        baseSceneZh: '古战场断剑冢孤零零的石砌守墓屋内，老约克从油灯下取出一块擦得雪亮的绒布，里面裹着一枚镌刻双叶白百合家徽的纯银马刺。',
        dialogueZh: '老约克嗓音沙哑：“前夜三头食尸鬼想刨村民新坟，正是那被通缉的无头骑士策马冲出浓雾，三剑斩尽恶鬼！他勒马转身时靴跟掉下这枚银马刺。你们瞧这内圈铭文——‘晨曦未至，守夜不休，凯乌斯’！他哪是什么魔王军干部，分明是百年前把自己锁在门外替咱们挡灾的老团长忘了自己已经战死啊！”',
        firstDiscoveryNoteZh: '在断剑冢亲眼见到杜拉汉遗落的白百合团长纯银马刺，确认其斩杀魔物护佑墓园的异常行径。',
        intertextWhenAfter: {
          saga_06_node_1_abbey_rainy_vigil_rumor: '盲僧听见的雨夜擦碑声与老守墓人拾获的团长马刺相互印证——百年冤屈的轮廓已然清晰。',
          saga_06_node_3_sunken_vestry_blood_vow: '你将五层更衣室《封门誓书》上的签名与马刺铭文并排比对，笔迹同出一人！老约克哽咽道：“求你们别拿圣火烧他的残甲，去圣剑石座送老团长最后一程吧！”',
          saga_06_node_4_dullahan_miasma_purification: '老约克将纯银马刺擦拭一新，随你一同前往圣剑石座参加归徽安魂礼。',
          saga_06_node_5_sacred_sword_pedestal_rest: '老约克在圣剑石座旁种满了白百合，再无食尸鬼敢靠近断剑冢半步。'
        },
        choices: [
          {
            id: 'authenticate_caius_spur',
            skill: '历史',
            dc: 12,
            label: '辨识银马刺上的白百合大团长纹章与百年前封门战役纪年',
            outcomeZh: '你确认这正是永叹历五百四十年率三十死士封死五层裂口的凯乌斯大团长贴身遗物！',
            unlocksFlags: ['lore_saga06_barrow_keeper_note_read', 'saga_06_lily_spur_verified']
          }
        ],
        rewards: { xp: 65, standing: { sunken_bell_abbey: 6, border_wardens: 5 }, companionApproval: { kallen_oathbreaker: 8 } }
      },
      {
        id: 'saga_06_node_3_sunken_vestry_blood_vow',
        locationTitle: '地下迷宫五层-沉没白百合别业与礼拜堂更衣室',
        domainType: 'subterranean',
        targetStratumFloor: 5,
        targetHouseArchetypeId: 'ruined_noble_courtyard_villa',
        targetCityOrLandmarkId: 'anchor_sunken_abbey',
        poeticClueHint: '迷宫第五层青铜封门巨闸内侧，幽冥银百合于沉没别业枯井畔吐露净魂幽香，廊下残碑拓片正铭刻着凯乌斯团长断首锁瘴的血誓。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '迷宫五层沉没礼拜堂的《封门誓书》',
        locationId: 'anchor_sunken_abbey',
        labyrinthFloor: 5,
        subterraneanHouseType: 'sunken_chapel_vestry',
        bookId: 'book_61_dullahan_headless_paladin_vestry_vow',
        npcId: 'npc_confessor_ghost_joseph',
        npcName: '前告解神父约瑟夫的残响',
        baseSceneZh: '迷宫第五层深渊裂口外侧，半沉入玄武岩的古老白百合礼拜堂内，自内侧高温熔断的青铜巨闸依旧紧闭；更衣室暗龛里静静躺着血字未干般的羊皮卷《断头台前的封门誓书》。',
        dialogueZh: '微弱圣光中浮现老神父约瑟夫的祈祷残影：“凯乌斯团长把最后一名年轻骑士推上升降吊篮，自己挥剑斩断缆绳与封门铜栓，孤身迎向深渊潮水。魔王军憎恨他死后躯壳仍横剑挡在裂谷通道，便散播谣言污蔑他为‘第七干部杜拉汉’，企图借人类冒险者之手毁去这道最后的防线！切记：击碎他体表附着的黑紫怨瘴即可，只需取回胸甲内衬那枚银百合圣徽归还地表圣剑石座，诵念‘守夜已毕，晨曦归来’，忠魂自得解脱。”',
        firstDiscoveryNoteZh: '在五层沉没礼拜堂率先读到《封门誓书》，洞悉魔王军借刀杀人污蔑白百合忠魂的毒计与真正安魂口令！',
        intertextWhenAfter: {
          saga_06_node_1_abbey_rainy_vigil_rumor: '难怪他每逢雨夜都要回到地表圣剑石座前擦拭碑面——他在确认外门圣剑的辉光尚未熄灭，确认自己身后的家园依然安好！',
          saga_06_node_2_barrow_silver_lily_spur: '马刺上的“晨曦未至，守夜不休”与誓书上的安魂口令“守夜已毕，晨曦归来”首尾相连，跨越百年终于等到了接班之人！',
          saga_06_node_4_dullahan_miasma_purification: '幸得誓书警示在先，你在交锋中精准剥离了深渊怨瘴，没有伤及凯乌斯团长胸甲内的圣徽分毫。',
          saga_06_node_5_sacred_sword_pedestal_rest: '五层沉没礼拜堂的残破彩窗透出柔和晨辉，三十死士英灵与老团长终于同归安宁。'
        },
        choices: [
          {
            id: 'memorize_relief_watch_liturgy',
            skill: '宗教',
            dc: 11,
            label: '铭记白百合换防安魂礼赞“守夜已毕，晨曦归来”，立誓不中魔王军借刀之计',
            outcomeZh: '神圣庄严的誓词铭刻于心，全队在面对杜拉汉怨瘴时获得光耀共鸣庇护！',
            unlocksFlags: ['lore_saga06_dullahan_vestry_vow_read', 'saga_06_liturgy_learned']
          }
        ],
        rewards: { xp: 85, standing: { sunken_bell_abbey: 8 }, companionApproval: { kallen_oathbreaker: 10, lyra_cindercandle: 10 } }
      },
      {
        id: 'saga_06_node_4_dullahan_miasma_purification',
        locationTitle: '沉钟深渊裂口外环-黑焰封门古祭坛',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_chapel_vestry',
        targetCityOrLandmarkId: 'anchor_sunken_abbey',
        poeticClueHint: '深渊浊瘴翻涌封门祭坛，以别业银百合花露调和云崖蜜涤净黑铠咒印，向无头第七将军唤出尘封百年的真名“白百合凯乌斯”。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '断剑荒原的剥瘴试炼与遗誓银徽',
        locationId: 'anchor_sunken_abbey',
        bountyId: 'bounty_36_barrow_headless_general_dullahan',
        monsterArchetype: 'dullahan_oathbound_commander',
        relicId: 'trophy_dullahan_white_lily_silver_insignia',
        npcId: 'npc_dullahan_caius',
        npcName: '无头统帅杜拉汉（白百合团长凯乌斯）',
        baseSceneZh: '子夜冷雨中，古战场白百合圣剑石座前，身披残破黑甲的无头骑士横握巨剑独立风中。黑紫深渊怨瘴如锁链般缠绕其关节，然而他胸甲内侧却隐隐透出一星不灭的银白微光。',
        dialogueZh: '无头黑骑并未主动踏进圣剑石座三步之内，只是机械而威严地举剑指向裂谷方向，仿佛仍在警告邪魔不得越界。当深渊怨瘴察觉生人靠近而强行驱使黑甲挥剑横扫时，你清晰看见他手腕在最后半寸拼命向旁偏转、试图收住杀招的颤抖！',
        firstDiscoveryNoteZh: '在圣剑石座前与杜拉汉交锋，真视洞察到无头黑甲拼死克制杀招、胸口珍藏白百合圣徽的悲壮异象。',
        intertextWhenAfter: {
          saga_06_node_1_abbey_rainy_vigil_rumor: '石座边缘果然如盲僧提摩太所言被披风擦拭得干干净净，连一片落叶都未沾染。',
          saga_06_node_2_barrow_silver_lily_spur: '你高举老守墓人拾获的那枚白百合纯银马刺，无头骑士的战马发出一声悲鸣前蹄跪地，黑甲攻势骤缓！',
          saga_06_node_3_sunken_vestry_blood_vow: '谨遵《封门誓书》教诲，你以钝击与光耀精准震碎体外黑紫怨瘴锁链，绝不用烈火焚其忠骨，从护心镜内衬温柔取下温热的银百合圣徽！',
          saga_06_node_5_sacred_sword_pedestal_rest: '摆脱怨瘴束缚的老团长静静伫立雨中，等待那声迟来百年的换防钟响。'
        },
        choices: [
          {
            id: 'shatter_miasma_spare_armor',
            skill: '运动',
            dc: 13,
            label: '收拢杀意，专击体外深渊怨瘴锁链而不损胸甲内衬的白百合圣徽',
            outcomeZh: '黑紫瘴气轰然溃散，无头骑士缓缓收剑入鞘，任由你取下那枚贴身守护百年的银百合圣徽！',
            unlocksFlags: ['bounty_bounty_36_barrow_headless_general_dullahan_completed', 'saga_06_insignia_recovered']
          }
        ],
        rewards: { xp: 110, gold: 160, standing: { sunken_bell_abbey: 10, border_wardens: 8 } }
      },
      {
        id: 'saga_06_node_5_sacred_sword_pedestal_rest',
        locationTitle: '沉钟修道院主圣堂-白百合英灵圣剑台',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'ruined_noble_courtyard_villa',
        targetCityOrLandmarkId: 'anchor_sunken_abbey',
        poeticClueHint: '修道院晨钟涤荡百年沉冤，将褪尽黑焰的团长圣剑安放回主圣堂白百合石座，送孤身镇守闸门内侧的忠魂归于晨光。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '圣剑石座百年卸甲礼',
        locationId: 'anchor_sunken_abbey',
        npcId: 'npc_high_prelate_aurelius',
        npcName: '沉钟守夜大司铎奥勒留与同行卡伦',
        baseSceneZh: '破晓第一缕晨曦刺穿荒原雨云，你将白百合银徽轻轻嵌入圣剑石座中央凹槽。沉钟修道院大钟轰然鸣响，石座古剑绽放出柔和而圣洁的金色晨光。',
        dialogueZh: '你面向单膝跪在石座前的无头黑甲统帅，朗声诵出换防誓词：“凯乌斯大团长——五层裂口稳固，身后万家安宁。守夜已毕，晨曦归来，请卸甲安息！”话音落下，沉重的黑甲寸寸化作漫天飞舞的洁白百合花瓣，在晨光中仿佛有一位金发骑士微笑着向你们抚胸行礼，随风消散于晴空。',
        firstDiscoveryNoteZh: '在破晓晨光中完成白百合圣骑士团长凯乌斯的百年卸甲安魂大礼，洗刷“魔王军第七干部”之千古奇冤。',
        intertextWhenAfter: {
          saga_06_node_1_abbey_rainy_vigil_rumor: '盲僧提摩太面向东方合十微笑：“雨停了，擦碑的人终于等到了天亮。”',
          saga_06_node_2_barrow_silver_lily_spur: '老守墓人约克将那枚纯银马刺供奉在圣剑石座前，正式撤下了公会悬赏榜上的污名通缉令，改立《白百合封门英烈碑》。',
          saga_06_node_3_sunken_vestry_blood_vow: '沉钟修道院将五层《封门誓书》迎回藏经阁正殿，卡伦久久凝视碑文，心头断誓阴霾尽散。',
          saga_06_node_4_dullahan_miasma_purification: '留存石座的银百合圣徽反哺出一道永恒光耀结界，令方圆十里亡灵怨瘴自此退避三舍！'
        },
        choices: [
          {
            id: 'restore_paladin_honor_roll',
            skill: '游说',
            dc: 10,
            label: '通告四国教会与冒险者公会撤除污名讨伐令，永载白百合三十一英烈封门正史',
            outcomeZh: '英魂正名，圣剑石座化作庇佑行旅的晨曦圣地，全队获得白百合遗誓恒久祝福！',
            unlocksFlags: ['saga_06_dullahan_seventh_general_oath_completed', 'world_caius_paladin_honor_restored']
          }
        ],
        rewards: { xp: 155, gold: 180, standing: { sunken_bell_abbey: 16, border_wardens: 12 }, companionApproval: { kallen_oathbreaker: 14, lyra_cindercandle: 12 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 07: 《曼德拉草午夜合唱与迷雾炼金女巫的耳罩》
  // -------------------------------------------------------------------------
  {
    id: 'saga_07_mandrake_midnight_choir_earmuffs',
    index: 7,
    title: '《曼德拉合唱与耳罩》',
    subtitle: '把盗墓贼唱睡在田埂上的午夜四声部根茎圣咏、双层蜂蜡绵羊耳罩与温热牛奶红茶采收法',
    toneTags: ['奇幻植物声学', '反残忍民俗改良', '温馨炼金日常'],
    regionsSpanned: ['settlement_myconid_grotto', 'anchor_sunken_abbey', 'buried_greenhouse_conservatory'],
    linkedBookIds: ['book_62_mandrake_acoustics_and_beeswax_earmuffs', 'book_74_mistfen_herbalist_tea_soothing_almanac',
      'book_85_mushroom_grotto_hermit_mandrake_barometz_notes'],
    linkedBountyIds: ['bounty_37_conservatory_midnight_choir_mandrake'],
    linkedSubterraneanHouseTypes: ['buried_greenhouse_conservatory',
      'hermit_alchemist_mushroom_grotto_hut'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_05_petrified_gorge_cockatrice_mirror',
        resonanceNoteZh: '红茶安抚无痛采收的曼德拉草根须原液药效高出残忍硬拔法三倍，恰好支援翡翠林环解救石化骑士。'
      }
    ],
    nodes: [
      {
        id: 'saga_07_node_1_grotto_phantom_choir_rumor',
        locationTitle: '迷雾荧光蕈窟入口-青孢共鸣露台',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'hermit_alchemist_mushroom_grotto_hut',
        targetCityOrLandmarkId: 'settlement_myconid_grotto',
        poeticClueHint: '子夜地热暖潮升腾之际，迷雾蕈窟深处总飘来空灵的四声部童声合唱，蕈人长老劝诫旅人未备妥植物羊绒护耳罩前切莫贸然探听。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '蕈人洞窟外的“子夜无形女高音唱诗班”',
        locationId: 'settlement_myconid_grotto',
        npcId: 'npc_spore_elder_ooma',
        npcName: '荧光蕈人长老乌玛',
        baseSceneZh: '幽暗蕈人洞窟的发光伞菌林下，蕈人长老乌玛通过温和的心灵孢子向你传递着上层裂缝每逢子夜传来的奇妙乐声。',
        dialogueZh: '乌玛的孢子共鸣柔和响起：“外来旅人总以为那是女妖塞壬的夺命魔音，其实没有半个人丧命——昨晚三个想偷挖发光菌的毛贼听见歌声后，全都盖着麻袋在泥埂上睡得直打香甜呼噜！歌源就在第三层那座半埋泥土的铸铁玻璃大花房里。”',
        firstDiscoveryNoteZh: '从蕈人长老处听闻三层玻璃花房每逢午夜传出令人酣睡不醒的多声部合唱奇闻。',
        intertextWhenAfter: {
          saga_07_node_2_road_deafened_apothecary: '你想起在湿原路口撞见的耳鸣药徒皮普——难怪硬拔会变成刺耳尖叫，原来不惊扰它们时竟是动听的催眠圣咏！',
          saga_07_node_3_buried_greenhouse_earmuffs: '你戴上照薇薇安手札缝制的双层蜂蜡绵羊耳罩向乌玛展示，蕈人长老欢快地抖出赞许的金色孢子。',
          saga_07_node_4_elder_choir_mandrake_harvest: '你分给蕈人聚落几滴红茶温浸的安神草露，令狂躁的深层孢子群瞬间安宁下来。',
          saga_07_node_5_alchemical_choir_concord: '如今每逢月圆子夜，戴着隔音耳罩的药师与蕈人都会在花房外静静欣赏可视化的声波露珠奇景。'
        },
        choices: [
          {
            id: 'attune_spore_pitch',
            skill: '表演',
            dc: 11,
            label: '借蕈人共鸣辨析子夜歌声的四声部和弦频段',
            outcomeZh: '你发现那竟是由高、中、低三种不同年份块根植物胸腔共鸣交织成的天然摇篮曲！',
            unlocksFlags: ['saga_07_choir_rumor_heard']
          }
        ],
        rewards: { xp: 45, standing: { emerald_circle_druids: 5 } }
      },
      {
        id: 'saga_07_node_2_road_deafened_apothecary',
        locationTitle: '迷雾沼泽木栈道-采药人歇脚草棚',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'hermit_alchemist_mushroom_grotto_hut',
        targetCityOrLandmarkId: 'anchor_sunken_abbey',
        poeticClueHint: '沼泽栈道草棚下，双耳嗡鸣的采药学徒皮普正守着艾草茶罐发愁，急盼有人寻回三层蕈窟隐士留下的无损催眠采收札记。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '湿原路口被震晕的采药学徒与馋嘴猎犬',
        locationId: 'anchor_sunken_abbey',
        bookId: 'book_74_mistfen_herbalist_tea_soothing_almanac',
        npcId: 'npc_apothecary_pip',
        npcName: '采药学徒皮普',
        baseSceneZh: '通往迷雾草泽的板桥边，年轻药徒皮普正捂着嗡嗡作响的耳朵直晃脑袋，旁边一条大黄狗四脚朝天睡得肚皮一起一伏，狗绳另一头只拴着半截断掉的绿叶茎。',
        dialogueZh: '皮普大声嚷嚷（因为自己耳鸣听不见）：“黑心旧药典害死人啦！书上教把绳子拴狗脖子上、丢块肉让狗硬拔曼德拉草，结果草一离土哭得像烧开的铜水壶，我和阿黄当场双双晕了三天，拔出来的根还因受惊抽干了药汁变成木柴！听说百年前迷雾女巫薇薇安在三层玻璃花房留有无伤采草秘法，谁帮我找回来我把祖传药碾都送他！”',
        firstDiscoveryNoteZh: '偶遇按旧法用狗硬拔曼德拉草而双双震晕的搞笑药徒皮普，得知受惊硬拔会令曼德拉草药效尽毁。',
        intertextWhenAfter: {
          saga_07_node_1_grotto_phantom_choir_rumor: '你哭笑不得地告诉皮普，蕈人长老说那些曼德拉草半夜没人拔的时候唱得可好听了，是被他硬拽才吓哭的！',
          saga_07_node_3_buried_greenhouse_earmuffs: '你把一套双层蜂蜡绵羊绒耳罩扣在皮普耳朵上，世界顿时清静，再把“浇温热牛奶红茶令草酣睡滑出”的秘诀教给他，皮普佩服得五体投地！',
          saga_07_node_4_elder_choir_mandrake_harvest: '看着你竹篮里白白胖胖、抱着红茶叶睡得正香的百年曼德拉草王，皮普和刚醒的大黄狗眼珠子都快瞪出来了。',
          saga_07_node_5_alchemical_choir_concord: '皮普如今成了迷雾药坊推广“红茶温柔采药法”的首席讲师，阿黄也戴上了专属小狗耳罩。'
        },
        choices: [
          {
            id: 'treat_tinnitus_and_dog',
            skill: '医药',
            dc: 10,
            label: '替皮普和猎犬阿黄揉按耳门穴醒神，收下《草泽夜采百草禁忌》',
            outcomeZh: '阿黄摇着尾巴舔你的手背，皮普感激涕零地指出了三层玻璃花房的通风天窗入口。',
            unlocksFlags: ['lore_saga07_mistfen_taboo_read', 'saga_07_pip_helped']
          }
        ],
        rewards: { xp: 55, gold: 35, companionApproval: { lyra_cindercandle: 6 } }
      },
      {
        id: 'saga_07_node_3_buried_greenhouse_earmuffs',
        locationTitle: '地下迷宫三层-荧光蕈窟隐士屋与拱顶玻璃花房',
        domainType: 'subterranean',
        targetStratumFloor: 3,
        targetHouseArchetypeId: 'hermit_alchemist_mushroom_grotto_hut',
        targetCityOrLandmarkId: 'settlement_myconid_grotto',
        poeticClueHint: '迷宫第三层发光蓝蕈映亮玻璃穹顶，石蕈书台上整齐摆着巴罗梅茨植物羊毛蜂蜡耳罩与温热艾草茶雾催眠曼德拉草的秘法。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '拱顶花房与蜂蜡耳罩',
        locationId: 'settlement_myconid_grotto',
        labyrinthFloor: 3,
        subterraneanHouseType: 'buried_greenhouse_conservatory',
        bookId: 'book_62_mandrake_acoustics_and_beeswax_earmuffs',
        npcId: 'npc_witch_apprentice_claire',
        npcName: '花房守园木偶克莱尔',
        baseSceneZh: '迷宫第三层地热雾气缭绕的铸铁拱顶玻璃花房内，百年前迷雾女巫薇薇安发条驱动的守园木偶仍在提壶浇水；工作台上整齐摆着四副双层蜂蜡夹心绵羊绒耳罩、云岭红茶罐与《根茎共鸣声学札记》。',
        dialogueZh: '翻开手札，薇薇安娟秀俏皮的字迹跃然纸上：“世上庸医偏爱用恶犬硬拽曼德拉草，害得小家伙受惊尖叫、根须苦涩失效，真是暴殄天物！须知它们午夜合唱只是在互相确认土壤湿度；采收前先戴妥我设计的双层蜂蜡耳罩隔绝高频泛音，再沿根周缓缓浇入一壶加了野蜂蜜与鲜奶的温热云岭红茶——小家伙吸饱甜茶便会发出小猫呼噜声自己松土钻进篮子，药效温润醇厚三倍不止！”',
        firstDiscoveryNoteZh: '在三层玻璃花房读到女巫薇薇安温馨精妙的声学耳罩图谱与蜂蜜奶茶采草法。',
        intertextWhenAfter: {
          saga_07_node_1_grotto_phantom_choir_rumor: '花房中央苗床果然分高、中、低三圈种着年份各异的曼德拉草，印证了蕈人长老听见的四声部摇篮曲！',
          saga_07_node_2_road_deafened_apothecary: '想起路口被震晕三天的小学徒皮普和他的大黄狗，你忍不住多打包了一副小号耳罩准备捎给他。',
          saga_07_node_4_elder_choir_mandrake_harvest: '工作台上的云岭红茶与野蜂蜜尚存余香，正好现煮一壶用来请出苗床正中央那株百年领唱草王！',
          saga_07_node_5_alchemical_choir_concord: '薇薇安的花房已被正式修缮为迷宫三层生态药用植物保育园。'
        },
        choices: [
          {
            id: 'craft_beeswax_earmuffs_and_tea',
            skill: '巧手',
            dc: 11,
            label: '按图谱为全队压制双层蜂蜡绵羊绒耳罩，并在酒精炉上温一壶蜂蜜牛奶红茶',
            outcomeZh: '全队戴上暖融融的隔音耳罩，香甜奶茶蒸汽在玻璃穹顶下弥漫开来！',
            unlocksFlags: ['lore_saga07_mandrake_earmuff_notes_read', 'saga_07_earmuffs_and_tea_ready']
          }
        ],
        rewards: { xp: 75, companionApproval: { lyra_cindercandle: 8, serina_starash: 6 } }
      },
      {
        id: 'saga_07_node_4_elder_choir_mandrake_harvest',
        locationTitle: '地下迷宫三层-玻璃花房中央百年合唱苗床',
        domainType: 'subterranean',
        targetStratumFloor: 3,
        targetHouseArchetypeId: 'buried_greenhouse_conservatory',
        targetCityOrLandmarkId: 'settlement_myconid_grotto',
        poeticClueHint: '戴稳双层植物羊绒蜂蜡耳罩，在子夜合唱最高音响起前向恒温苗床轻洒迷雾艾草茶雾，无伤捧出酣睡哼鸣的百年曼德拉草王。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '奶茶安抚活采草王',
        locationId: 'settlement_myconid_grotto',
        labyrinthFloor: 3,
        subterraneanHouseType: 'buried_greenhouse_conservatory',
        bountyId: 'bounty_37_conservatory_midnight_choir_mandrake',
        monsterArchetype: 'elder_choir_mandrake',
        relicId: 'trophy_mandrake_beeswax_earmuff_crown',
        npcId: 'npc_herbalist_vivian_echo',
        npcName: '领唱百年曼德拉草王',
        baseSceneZh: '子夜钟声刚落，玻璃花房中央苗床泥土微耸，头顶开满淡紫铃兰花的百年领唱曼德拉草王探出半截胖乎乎的胡须块根，深吸一口气正要领唱高音——空气里的露珠都随之震颤成悬浮音符！',
        dialogueZh: '隔着双层蜂蜡耳罩，震耳欲聋的音波化作了轻柔的雨打芭蕉声。你趁它换气的间隙，将温热香甜的蜂蜜牛奶红茶顺着紫砂壶嘴缓缓浇在它根须四周。领唱草王愣了愣，胡须根尖欢快地吮吸起甜茶，高音瞬间变成满足的“咕噜噜”轻哼，自己拍拍泥土滚进了铺满软苔的竹篮里，还顺手揪下两片嫩须送给你，把主根重新埋回备用的暖泥盆中继续打盹！',
        firstDiscoveryNoteZh: '以蜂蜡耳罩与温热蜂蜜奶茶零伤亡活采百年曼德拉草王药须，实现人与奇幻植物的双赢共生。',
        intertextWhenAfter: {
          saga_07_node_1_grotto_phantom_choir_rumor: '周围一圈小曼德拉草喝了余下的奶茶后唱起了轻柔十倍的安眠小夜曲，连洞窟下的蕈人都舒服地闪起粉红微光。',
          saga_07_node_2_road_deafened_apothecary: '没有半条狗在此次采药中受伤，所得金色块根药须汁液饱满，药力胜过市面干瘪硬拔货五倍！',
          saga_07_node_3_buried_greenhouse_earmuffs: '守园发条木偶克莱尔优雅地向你行屈膝礼，递上薇薇安留给同道知音的蜂蜡绒冠徽记。',
          saga_07_node_5_alchemical_choir_concord: '这株被妥善移栽保育的百年草王每年春季都会自然蜕下丰沛药须供药师取用。'
        },
        choices: [
          {
            id: 'pour_warm_milk_tea_harvest',
            skill: '自然',
            dc: 12,
            label: '稳稳控制四十度奶茶浇灌流速，完成无损分株活采并保留母株生机',
            outcomeZh: '百年草王酣然入睡，献出极品金纹药须与双层蜂蜡耳罩秘宝！',
            unlocksFlags: ['bounty_bounty_37_conservatory_midnight_choir_mandrake_completed', 'saga_07_mandrake_gently_harvested']
          }
        ],
        rewards: { xp: 95, gold: 135, standing: { emerald_circle_druids: 10, sunken_bell_abbey: 6 } }
      },
      {
        id: 'saga_07_node_5_alchemical_choir_concord',
        locationTitle: '荧光蕈窟炼金讲堂-共生本草苗圃',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'hermit_alchemist_mushroom_grotto_hut',
        targetCityOrLandmarkId: 'settlement_myconid_grotto',
        poeticClueHint: '将艾草温雾催眠法与巴罗梅茨留藤剪毛术带回地面草药讲堂，促成迷雾炼金药师与地下合唱苗圃世代永续共生。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '迷雾草泽与蕈人洞窟的《温柔本草公约》',
        locationId: 'settlement_myconid_grotto',
        npcId: 'npc_arch_alchemist_miranda',
        npcName: '首席草药导师米兰达与药徒皮普',
        baseSceneZh: '蕈人洞窟与翡翠林环交界的露天药圃里，二十名戴着统一双层蜂蜡绵羊耳罩的年轻药师正提着红茶壶温柔采收药草，再无昔日鸡飞狗跳的惨叫声。',
        dialogueZh: '米兰达导师捧着澄澈金黄的安神解石原液赞叹道：“薇薇安前辈沉埋地底百年的智慧终于重见天日！用蜂蜜红茶安抚采收的曼德拉原浆，不仅彻底治好了边军将士的夜惊症，连最棘手的鸡蛇兽石化症都能加速软化！皮普，去给诸位恩公满上最香的蜂巢奶茶！”',
        firstDiscoveryNoteZh: '促成炼金药师行会废除残忍硬拔旧俗，全面推行蜂蜡耳罩与红茶温柔采收新法。',
        intertextWhenAfter: {
          saga_07_node_1_grotto_phantom_choir_rumor: '蕈人长老乌玛派遣孢子信使驻守三层玻璃花房，与药师共享恒温苗床。',
          saga_07_node_2_road_deafened_apothecary: '皮普自豪地展示他为大黄狗缝制的迷你隔音耳罩，引得众人欢笑不断。',
          saga_07_node_3_buried_greenhouse_earmuffs: '薇薇安女巫的署名被正式印上新版《四国本草药典》扉页。',
          saga_07_node_4_elder_choir_mandrake_harvest: '你的队伍永久获得迷雾药坊特供的免魅惑与免石化清心茶包补给！'
        },
        choices: [
          {
            id: 'codify_humane_alchemy_guild',
            skill: '游说',
            dc: 10,
            label: '联合药师行会与蕈人长老签署《地下花房保育与温柔采药契约》',
            outcomeZh: '新型安神与解石药剂产量翻倍，惠及全大陆商旅与巡林骑士！',
            unlocksFlags: ['saga_07_mandrake_midnight_choir_earmuffs_completed', 'world_humane_mandrake_tea_standard']
          }
        ],
        rewards: { xp: 135, gold: 155, standing: { emerald_circle_druids: 12, wayfarer_guild: 10 }, companionApproval: { lyra_cindercandle: 10, serina_starash: 7 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 08: 《一角兔信使与双峰驼商帮的雪山绝境救援》
  // -------------------------------------------------------------------------
  {
    id: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    index: 8,
    title: '《信使雪兔与雪山救援》',
    subtitle: '暴风雪中顶着螺旋金角报信的一角兔“雪团”、八斤低音青铜驼铃与冰封竖井生命奇迹',
    toneTags: ['萌宠信使奇功', '双峰驼商帮义举', '极寒绝境搜救'],
    regionsSpanned: ['neutral_enclave_concord_hub', 'dungeon_ironthorn_tollgate', 'icebound_trapper_cabin'],
    linkedBookIds: ['book_63_icebound_cabin_almiraj_rescue_diary', 'book_75_steppe_camel_caravan_snowstorm_code',
      'book_88_guild_relay_outpost_cleaner_beetle_brick_cipher',
      'book_90_stone_cottage_tobias_early_mercury_mirror_draft'],
    linkedBountyIds: ['bounty_38_blizzard_shaft_yeti_and_surveyor_rescue', 'bounty_50_blackwake_abyssal_kraken_spawn'],
    linkedSubterraneanHouseTypes: ['icebound_trapper_cabin',
      'explorer_guild_relay_outpost'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_01_golden_country_chef',
        resonanceNoteZh: '双峰驼商帮打通北坡风雪通道后，成为将五层黄金乡金穗麦运往六大中立盟邦的主力干线驼队。'
      }
    ],
    nodes: [
      {
        id: 'saga_08_node_1_caravan_golden_horn_rabbit',
        locationTitle: '六盟联合驿站-敕勒双峰驼商帮篝火营',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'icebound_trapper_cabin',
        targetCityOrLandmarkId: 'neutral_enclave_concord_hub',
        poeticClueHint: '驿站雪夜驼铃低回，敕勒老驼头巴图抚摸着金角一角兔信使“雪团”微颤的耳朵，焦急探问铁荆北坡暴风雪失联测绘队的安危。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '中立商盟毡帐外浑身挂冰的一角兔“雪团”',
        locationId: 'neutral_enclave_concord_hub',
        npcId: 'npc_caravan_master_batu',
        npcName: '敕勒老驼头巴图·金铃',
        baseSceneZh: '万邦中立会馆的篝火毡帐前，豪爽的敕勒老驼头巴图正心疼地用热羊奶喂一只额生螺旋金角的雪白一角兔——小家伙绒毛结满冰碴，左耳绑着的求救铜管已被冰棱划裂。',
        dialogueZh: '巴图展开铜管里被雪水浸湿半边的炭笔纸条，眉头紧锁：“这是北坡测绘队驯养的领航一角兔‘雪团’！这小家伙顶着十级白毛风硬跑了四十里山路回来报信——纸条上只看得清‘三层竖井雪崩封口、炭尽粮绝、霜猿堵门’十二个字！寻常马匹进不了那种暴风雪，唯有咱们双峰重驼和低音大铜铃能闯进去！”',
        firstDiscoveryNoteZh: '在中立盟邦营地见证一角兔“雪团”冒死送回的雪崩求救信，紧急启动北坡竖井生命搜救。',
        intertextWhenAfter: {
          saga_08_node_2_pass_camel_low_bell_relay: '巴图听闻图雅已在山口备好八斤重的低音青铜母铃驼队，当即拍胸脯增派三峰满载热酥油与炭火的头驼驰援！',
          saga_08_node_3_icebound_cabin_charcoal_diary: '看到你从三层冰封猎人木屋带回的炭笔日记，得知雪团在跑下山报信前还先扒开雪洞给被困者送了三次干酪块，巴图眼眶通红，直夸这小兔子是草原山神派来的活菩萨！',
          saga_08_node_4_blizzard_yeti_shaft_rescue: '获救的尼尔斯队长一下驼背就抱着雪团亲个不停，全营驼夫欢声雷动！',
          saga_08_node_5_transcontinental_camel_post_pact: '戴着纯金胡萝卜荣誉勋章的“雪团”正窝在巴图头驼的暖驼峰间啃甜苜蓿呢。'
        },
        choices: [
          {
            id: 'warm_almiraj_and_read_horn_compass',
            skill: '驯兽',
            dc: 11,
            label: '替一角兔“雪团”融化爪间冰碴并喂食甜苜蓿，观察其螺旋金角指向的地磁方位',
            outcomeZh: '雪团精神抖擞地立起耳朵，额前金角泛出微弱暖光，稳稳指向北坡铁荆关外第三道冰缝！',
            unlocksFlags: ['saga_08_snowball_message_received']
          }
        ],
        rewards: { xp: 50, standing: { wayfarer_guild: 6 } }
      },
      {
        id: 'saga_08_node_2_pass_camel_low_bell_relay',
        locationTitle: '铁荆雪山隘口-双峰驼避风驼铃桩',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'icebound_trapper_cabin',
        targetCityOrLandmarkId: 'dungeon_ironthorn_tollgate',
        poeticClueHint: '北境暴雪封锁山道，双峰驼向导图雅正循着金角一角兔在厚雪下扒出的温热通气孔，定位通往迷宫三层冰封木屋的竖井裂口。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '暴风雪山口的低频青铜母铃驼阵',
        locationId: 'dungeon_ironthorn_tollgate',
        bookId: 'book_75_steppe_camel_caravan_snowstorm_code',
        npcId: 'npc_camel_driver_tuya',
        npcName: '双峰驼向导图雅',
        baseSceneZh: '铁荆关北坡白茫茫的暴风雪口，五峰披着厚毛毡的荒原双峰重驼卧雪挡风，女向导图雅正往领头老驼颈下挂一口重达八斤的扁腹青铜大母铃。',
        dialogueZh: '图雅迎着狂风高喊：“山里风吼声太尖，人喊和马嘶传不出十步就会被风撕碎！但咱们祖传《风雪行车律》测过——唯有八斤低音青铜母铃敲出的浑厚长音能穿透三十丈积雪岩层，让困在地底竖井里的人听见希望，也能为一角兔校准回巢声波！”',
        firstDiscoveryNoteZh: '在风雪山口领略双峰驼商帮以低频青铜母铃穿透雪雾与岩层传讯的古老生存智慧。',
        intertextWhenAfter: {
          saga_08_node_1_caravan_golden_horn_rabbit: '一角兔“雪团”从你怀里轻盈跃上头驼宽阔的脑门，金角微光与低沉浑厚的“咚——咚——”驼铃声一唱一和，在白毛风里劈开一条清晰航道！',
          saga_08_node_3_icebound_cabin_charcoal_diary: '正如图雅所言，你在三层冰封木屋读到的被困第七日日记里，猎人与队员们正是听见头顶传来的低沉驼铃共振才放弃轻生念头撑到救援抵达！',
          saga_08_node_4_blizzard_yeti_shaft_rescue: '五峰重驼各驮二百斤救生炭火与伤员稳步返程，无一人滑坠冻伤。',
          saga_08_node_5_transcontinental_camel_post_pact: '沿途每五里雪线均已增设双峰驼避风石驿与一角兔补给木箱。'
        },
        choices: [
          {
            id: 'sound_low_bronze_mother_bell',
            skill: '求生',
            dc: 12,
            label: '按三短一长救援节拍撞响八斤低音青铜母铃，引领双峰驼队逆风进发',
            outcomeZh: '浑厚铜音穿透风雪直达地底，雪层深处隐约传来铁镐敲击岩壁的回应声！',
            unlocksFlags: ['lore_saga08_camel_snowstorm_code_read', 'saga_08_mother_bell_rung']
          }
        ],
        rewards: { xp: 65, standing: { wayfarer_guild: 6, border_wardens: 5 } }
      },
      {
        id: 'saga_08_node_3_icebound_cabin_charcoal_diary',
        locationTitle: '地下迷宫三层-北坡冰封猎人木屋与通风兔洞',
        domainType: 'subterranean',
        targetStratumFloor: 3,
        targetHouseArchetypeId: 'icebound_trapper_cabin',
        targetCityOrLandmarkId: 'dungeon_ironthorn_tollgate',
        poeticClueHint: '迷宫第三层北侧竖井雪沫飞旋，冰封松木屋圆桌上摊着炭笔求援手记，壁炉旁恰有一道连通五层公会中继哨站的一角兔报信暗道。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '冰封木屋与兔子雪洞',
        locationId: 'dungeon_ironthorn_tollgate',
        labyrinthFloor: 3,
        subterraneanHouseType: 'icebound_trapper_cabin',
        bookId: 'book_63_icebound_cabin_almiraj_rescue_diary',
        npcId: 'npc_trapper_lukas',
        npcName: '老猎人卢卡斯与受困测绘员',
        baseSceneZh: '顺着迷宫第三层侧翼裂隙钻入被雪崩封死的半沉猎人木屋，壁炉仅剩最后一点火星，墙角碗口大的通风雪洞边散落着金角刮擦的冰屑，桌上摊着《雪崩被困第七日炭笔遗书》。',
        dialogueZh: '裹着破羊皮袄的老猎人卢卡斯握着你的手激动发抖：“老天有眼！前五天大雪封死竖井、外头又有霜铠巨猿砸门，我们几个差点把遗书都写完了。第六天半夜，竟听见咔嚓咔嚓刨冰声——是‘雪团’那小家伙用它那根螺旋金角硬生生钻透两丈冻土，把藏在草窝里的干奶酪块推进来救了我们的命，转身又冒风雪下山搬救兵！”',
        firstDiscoveryNoteZh: '从迷宫三层内侧闯入冰封猎人木屋，发现被困人员靠一角兔钻冰送粮续命的感人日记！',
        intertextWhenAfter: {
          saga_08_node_1_caravan_golden_horn_rabbit: '你把窝在怀里暖烘烘的“雪团”抱出来放在桌上，卢卡斯和测绘员们抱着小兔子哭成了泪人！',
          saga_08_node_2_pass_camel_low_bell_relay: '卢卡斯指着日记最后一行字笑道：“半个时辰前听见头顶传来巴图驼帮那口八斤大母铃的闷响，我就跟小伙子们说——别写遗书啦，烧水等喝热酥油茶吧！”',
          saga_08_node_4_blizzard_yeti_shaft_rescue: '竖井外的霜铠巨猿既已肃清，阳光顺着刚挖通的雪道重新照进温暖的木屋。',
          saga_08_node_5_transcontinental_camel_post_pact: '这座三层冰封木屋已被改建为常备煤炭、干酪与急救毡毯的雪线地下避难站。'
        },
        choices: [
          {
            id: 'share_hot_butter_tea_rations',
            skill: '医药',
            dc: 11,
            label: '生旺炉火，以热酥油茶与羊毛暖毡救治轻度失温的受困队员',
            outcomeZh: '全员体温平稳回升，并向你指明了堵在竖井上方出口处霜铠巨猿的盲区弱点！',
            unlocksFlags: ['lore_saga08_almiraj_cabin_diary_read', 'saga_08_survivors_stabilized']
          }
        ],
        rewards: { xp: 80, companionApproval: { thorin_copperbeard: 7, kallen_oathbreaker: 7 } }
      },
      {
        id: 'saga_08_node_4_blizzard_yeti_shaft_rescue',
        locationTitle: '铁荆北坡冰裂竖井-受困测绘队避难雪窟',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'explorer_guild_relay_outpost',
        targetCityOrLandmarkId: 'dungeon_ironthorn_tollgate',
        poeticClueHint: '联动地下中继哨站基准砖暗道与地表双峰驼重装商队上下夹击，驱散堵门雪怪，将热汤与驼绒毯送抵冰裂竖井受困者手中。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '雪崩竖井霜铠巨猿清剿与全员升井救援',
        locationId: 'dungeon_ironthorn_tollgate',
        bountyId: 'bounty_38_blizzard_shaft_yeti_and_surveyor_rescue',
        monsterArchetype: 'avalanche_frosthide_yeti',
        relicId: 'trophy_almiraj_golden_horn_compass_charm',
        npcId: 'npc_survey_captain_niels',
        npcName: '测绘队长尼尔斯',
        baseSceneZh: '连接迷宫三层与北坡山脊的漏斗状雪崩竖井口，披覆厚冰甲的霜铠巨猿正咆哮着掀动巨石企图再次封死井道；上方风雪中双峰重驼的低音铜铃已近在咫尺！',
        dialogueZh: '尼尔斯队长在掩体后高呼：“切莫在井口放大嗓门高声咏唱以免诱发二次流雪！瞄准巨猿胸口未覆冰棱的旧伤黑毛，打通井口接应图雅的驼绳滑轮！”',
        firstDiscoveryNoteZh: '在北坡雪崩竖井击退堵门霜铠巨猿，成功营救被困七日的测绘队全员。',
        intertextWhenAfter: {
          saga_08_node_1_caravan_golden_horn_rabbit: '一角兔“雪团”灵巧跃上岩脊，用额前金角折射强光晃花巨猿双眼，助你一剑建功！',
          saga_08_node_2_pass_camel_low_bell_relay: '井口刚一肃清，图雅指挥的五峰双峰重驼便稳稳拉起绞盘麻绳，将六名受困队员依次平安吊出冰渊！',
          saga_08_node_3_icebound_cabin_charcoal_diary: '老猎人卢卡斯临出井前特意往兔子雪洞旁留了三整块上等烟熏奶酪犒劳山间一角兔族群。',
          saga_08_node_5_transcontinental_camel_post_pact: '北坡竖井加固了防雪木棚，成为连通地表雪原与迷宫三层的快捷升降井。'
        },
        choices: [
          {
            id: 'silent_precision_strike_and_hoist',
            skill: '运动',
            dc: 13,
            label: '屏息突袭巨猿胸腹弱点避免震落悬雪，架设双峰驼绞盘拉出全体受困者',
            outcomeZh: '零二次塌方、零人员伤亡！六名受困者全员获救，雪团亲昵地蹭着你的靴尖赠予金角褪壳护符！',
            unlocksFlags: ['bounty_bounty_38_blizzard_shaft_yeti_and_surveyor_rescue_completed', 'bounty_bounty_50_blackwake_abyssal_kraken_spawn_completed', 'saga_08_all_surveyors_rescued']
          }
        ],
        rewards: { xp: 105, gold: 150, standing: { wayfarer_guild: 10, border_wardens: 10 } }
      },
      {
        id: 'saga_08_node_5_transcontinental_camel_post_pact',
        locationTitle: '六盟联合驿站-跨大陆驼铃邮路盟坛',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'explorer_guild_relay_outpost',
        targetCityOrLandmarkId: 'neutral_enclave_concord_hub',
        poeticClueHint: '雪霁天晴驼铃悠扬，在六盟驿站见证金角一角兔轻骑信使与双峰驼商帮正式签署贯通地表雪隘与地下哨站的应急救援盟约。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '雪团授勋与雪线驼道',
        locationId: 'neutral_enclave_concord_hub',
        npcId: 'npc_caravan_master_batu',
        npcName: '敕勒老驼头巴图与一角兔雪团',
        baseSceneZh: '万邦中立商盟广场篝火熊熊，获救的测绘队员与六盟代表齐聚一堂。老驼头巴图亲手将一枚微缩纯金胡萝卜绶带挂在一角兔“雪团”脖子上，小家伙得意地挺起胸脯嚼着鲜嫩甜草。',
        dialogueZh: '巴图高举马奶酒碗朗声道：“这一战让大伙儿都瞧见了——论负重抗寒、穿透风雪，没什么比得上咱们荒原双峰重驼和八斤低音母铃；论钻缝救命、灵性认路，谁也比不过雪原一角兔！从今往后，敕勒驼帮与灰星公会共建‘金角驼铃雪线急递’，不管是北境暴雪还是迷宫深井，只要铜铃一响，绝不丢下一个旅人！”',
        firstDiscoveryNoteZh: '见证一角兔“雪团”获封荣誉一等信使，打通横跨北境雪山、中立六盟与地下迷宫的风雪救援邮路。',
        intertextWhenAfter: {
          saga_08_node_1_caravan_golden_horn_rabbit: '雪团左耳的小擦伤早已痊愈，换上了轻巧坚固的秘银保温传信筒。',
          saga_08_node_2_pass_camel_low_bell_relay: '图雅向你的队伍赠送了双峰驼商帮最高级别的青铜副铃通行牌，雇买重驼永享盟友礼遇。',
          saga_08_node_3_icebound_cabin_charcoal_diary: '《雪崩被困第七日：金角雪兔的敲门声》被编入四国驿站冬季行旅必读手册。',
          saga_08_node_4_blizzard_yeti_shaft_rescue: '尼尔斯测绘队绘制的北坡迷宫竖井详图正式交付万邦商盟，大幅缩短南北商路行程。'
        },
        choices: [
          {
            id: 'inaugurate_almiraj_camel_express',
            skill: '游说',
            dc: 10,
            label: '共同剪彩开通“金角驼铃雪线急递与地下避难驿网”',
            outcomeZh: '全大陆冬季商队遇险率骤降九成，双峰驼商帮与你的队伍结为铁杆盟友！',
            unlocksFlags: ['saga_08_almiraj_courier_camel_blizzard_rescue_completed', 'world_snowball_camel_post_active']
          }
        ],
        rewards: { xp: 140, gold: 175, standing: { wayfarer_guild: 14, border_wardens: 10 }, companionApproval: { thorin_copperbeard: 8, kallen_oathbreaker: 8 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 09: 《史莱姆净水渠工程：从下水道害兽到王都环保功臣》
  // -------------------------------------------------------------------------
  {
    id: 'saga_09_slime_aqueduct_purification_project',
    index: 9,
    title: '《王都暗渠净水工程》',
    subtitle: '盲目清剿史莱姆引发的渠水发臭危机、一层沉没染坊的四十组滤水缸与《翠玉史莱姆保护令》',
    toneTags: ['城市生态市政学', '弱小魔物正名', '接地气民生喜剧'],
    regionsSpanned: ['anchor_high_town', 'sunken_dyeworks_stonehouse'],
    linkedBookIds: ['book_64_slime_digestive_enzyme_aqueduct_report', 'book_76_royal_sewer_slime_bounty_controversy',
      'book_81_f2_watermill_detox_scorpion_broth_notes',
      'book_86_sunken_lockkeeper_mimic_hermit_cohabitation_diary'],
    linkedBountyIds: ['bounty_39_aqueduct_corrosive_sludge_amalgam'],
    linkedSubterraneanHouseTypes: ['sunken_dyeworks_stonehouse',
      'underground_stream_watermill_house',
      'sunken_canal_lockkeeper_cabin'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_01_golden_country_chef',
        resonanceNoteZh: '经纯净泉水饲育的翠玉史莱姆自然脱落的外层透明胶膜，经芙兰晒干切丝后成了王都酒楼供不应求的凉拌粉丝。'
      }
    ],
    nodes: [
      {
        id: 'saga_09_node_1_high_town_well_controversy',
        locationTitle: '鸦冠高城市政广场-古引水渠喷泉台',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_dyeworks_stonehouse',
        targetCityOrLandmarkId: 'anchor_high_town',
        poeticClueHint: '高城广场喷泉水质忽浊忽清，市政厅速记员正捧着厚厚辩论卷宗，为是否张榜剿灭地下暗渠史莱姆群落而四处征询实证。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '市政厅的井水发臭风波',
        locationId: 'anchor_high_town',
        bookId: 'book_76_royal_sewer_slime_bounty_controversy',
        npcId: 'npc_stenographer_penny',
        npcName: '市政厅速记员佩妮',
        baseSceneZh: '鸦冠边城喷泉广场旁，市政速记员佩妮正把刚抄好的辩论纪要贴上公告栏，几个提水桶的主妇围着干涸发臭的贵族街水井直捏鼻子。',
        dialogueZh: '佩妮忍俊不禁地低声道：“上礼拜上城贵妇嫌井口偶尔探出绿莹莹的果冻小史莱姆有伤风雅，逼着卫队长悬赏把上城暗渠的史莱姆杀了个精光！结果才过三天，上城渠水就堵满腐叶油垢臭不可闻，反倒是没钱剿史莱姆的下城贫民街井水照样清甜透亮！水务见习官莱纳斯当堂端着两罐水把卫队长呛得脸都绿啦！”',
        firstDiscoveryNoteZh: '听闻盲目清剿浅层史莱姆竟导致上城水源腐臭的反常民生奇闻，关注起水务官莱纳斯的调查。',
        intertextWhenAfter: {
          saga_09_node_2_aqueduct_water_tasting: '你提起莱纳斯正在下城井口演示翠玉史莱姆吞食油污的实验，佩妮连连点头：“快帮他找齐一层沉没染坊的书面实验报告，好堵住保守派的嘴！”',
          saga_09_node_3_sunken_dyeworks_forty_tanks: '你亮出迷宫一层染坊四十组水缸分解重金属铅毒的实测数据，佩妮欢呼一声，立刻誊抄十份呈送全体议员！',
          saga_09_node_4_corrosive_black_sludge_purge: '得知真正腐蚀铁栅的私设炼金坊黑泥怪已被你铲除，主妇们纷纷端着麦麸去暗渠口犒劳无辜背锅的翠玉小史莱姆。',
          saga_09_node_5_emerald_slime_protection_edict: '公告栏正中央已换上了加盖金印的《翠玉净水史莱姆市政保护令》。'
        },
        choices: [
          {
            id: 'read_debate_minutes',
            skill: '洞悉',
            dc: 10,
            label: '细读市政辩论纪要，区分温和净水凝胶与蚀铁黑泥证词',
            outcomeZh: '你一眼看出有人将非法排污催生的黑泥怪嫁祸给了替城市净水的翠玉史莱姆！',
            unlocksFlags: ['lore_saga09_municipal_debate_read', 'saga_09_debate_analyzed']
          }
        ],
        rewards: { xp: 45, standing: { wayfarer_guild: 5 } }
      },
      {
        id: 'saga_09_node_2_aqueduct_water_tasting',
        locationTitle: '高城下城石拱水桥-水务司验水亭',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_dyeworks_stonehouse',
        targetCityOrLandmarkId: 'anchor_high_town',
        poeticClueHint: '石拱水桥下清流潺潺，水务见习官莱纳斯逐杯品鉴各支渠水样，惊讶发现凡有翠玉史莱姆聚居的渠段皆清冽甘甜毫无苦碱。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '下城甜水井畔抱着玻璃缸的水务见习官',
        locationId: 'anchor_high_town',
        npcId: 'npc_water_officer_linus',
        npcName: '水务见习官莱纳斯',
        baseSceneZh: '下城石板街口，顶着黑眼圈的年轻水务官莱纳斯正怀抱一只透明玻璃水缸向围观市民演示——缸里两只拳头大小、像薄荷果冻般晶莹剔透的翠玉史莱姆正乖巧地把浑水里的菜叶渣与铁锈裹进体内，吐出细密清泡。',
        dialogueZh: '莱纳斯急切地向你求助：“诸位冒险者评评理！翠玉史莱姆连人手指头都咬不破，它们只吃暗渠腐殖质和病菌，每天替咱们免费过滤上万桶干净饮用水！真正咬穿西城铁栅栏的，是黑心炼金坊往一层沉没染坊偷排废酸养出来的‘黑泥聚合体’！我的四十组对照实验原始记录被那头黑泥怪堵在染坊石屋里了，十日限期一到，全城的净水小功臣都要遭殃啊！”',
        firstDiscoveryNoteZh: '在街头亲眼见证薄荷果冻般的翠玉史莱姆高效净化浑水，接下揪出炼金黑泥真凶的委托。',
        intertextWhenAfter: {
          saga_09_node_1_high_town_well_controversy: '你笑着转告莱纳斯他当堂喝两罐水呛晕卫队长的壮举已传遍全城，年轻人不好意思地挠了挠头，干劲更足了。',
          saga_09_node_3_sunken_dyeworks_forty_tanks: '当你直接从行囊里掏出完好无损的《胶质魔物消化酶实验录》递给他时，莱纳斯惊喜得差点把怀里的小史莱姆举过头顶！',
          saga_09_node_4_corrosive_black_sludge_purge: '排污口黑泥母体既除，玻璃缸里的小史莱姆欢快地吐出一串晶莹水珠向你致谢。',
          saga_09_node_5_emerald_slime_protection_edict: '晋升为首席水务司丞的莱纳斯正忙着设计每隔五十步一处的暗渠麦麸投喂石槽。'
        },
        choices: [
          {
            id: 'feed_bran_to_emerald_slime',
            skill: '自然',
            dc: 11,
            label: '试投一小撮烤麦麸观察翠玉史莱姆的趋食驻留习性',
            outcomeZh: '两只翠玉史莱姆开心地裹住麦麸原地打转，证明只需定点投喂麦麸即可令其乖巧驻守滤水池！',
            unlocksFlags: ['saga_09_linus_met']
          }
        ],
        rewards: { xp: 60, companionApproval: { serina_starash: 5, lyra_cindercandle: 6 } }
      },
      {
        id: 'saga_09_node_3_sunken_dyeworks_forty_tanks',
        locationTitle: '地下迷宫一层-半沉青石染坊四十口滤水缸',
        domainType: 'subterranean',
        targetStratumFloor: 1,
        targetHouseArchetypeId: 'sunken_dyeworks_stonehouse',
        targetCityOrLandmarkId: 'anchor_high_town',
        poeticClueHint: '迷宫第一层活水穿堂流过半沉青石染坊，老染匠的四十口对照陶缸与二层水车屋滤砂池共同证实了翠玉史莱姆分解毒碱的天赋。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '迷宫一层半沉染坊的四十口滤水对照缸',
        locationId: 'anchor_high_town',
        labyrinthFloor: 1,
        subterraneanHouseType: 'sunken_dyeworks_stonehouse',
        bookId: 'book_64_slime_digestive_enzyme_aqueduct_report',
        npcId: 'npc_dyer_old_ben',
        npcName: '老染匠本杰明',
        baseSceneZh: '迷宫第一层浅处半沉入地下的旧青石染坊内，四十口编号陶缸整齐排列：单号无史莱姆缸浑浊发黑，双号栖息着三只翠玉史莱姆的水缸则清澈见底，缸底仅沉着一层无害洁白细砂；石桌上摊着《胶质魔物消化酶实验录》。',
        dialogueZh: '常年来旧染坊取软水的老染匠本杰明指着西墙根一根私接铅管气愤道：“瞧见没？城西那家无照炼金铺半夜顺着这根暗管偷排强酸汞渣，把几只可怜的小史莱姆烫融成了一滩狂暴发臭的黑泥怪！莱纳斯那孩子为了抢救实验账本差点被酸雾灼伤！”',
        firstDiscoveryNoteZh: '在迷宫一层半沉染坊发现四十组严谨的净水对照水缸与私接排污暗管，掌握翠玉史莱姆分解重金属毒渣的铁证。',
        intertextWhenAfter: {
          saga_09_node_1_high_town_well_controversy: '这四十口对比鲜明的陶缸若是抬上鸦冠市政厅，保管那些嫌史莱姆有伤风雅的贵妇人再也说不出半句废话！',
          saga_09_node_2_aqueduct_water_tasting: '你替莱纳斯收妥全部四十组水质化验原稿，并用石楔封死了那根偷排强酸废液的罪恶铅管！',
          saga_09_node_4_corrosive_black_sludge_purge: '黑泥毒源既清，几十只翠玉史莱姆排着队游回染坊滤水池，把残留酸味彻底吃干抹净。',
          saga_09_node_5_emerald_slime_protection_edict: '这座一层半沉染坊已被正式挂牌为“王都第一暗渠生态净水枢纽站”。'
        },
        choices: [
          {
            id: 'seal_illegal_acid_pipe',
            skill: '调查',
            dc: 12,
            label: '封堵私接排污铅管取样追责，完整打包实验手稿与白砂结晶样本',
            outcomeZh: '人赃并获！连幕后违规炼金商的税号印记都留在铅管法兰盘上！',
            unlocksFlags: ['lore_saga09_slime_purification_report_read', 'saga_09_acid_pipe_sealed']
          }
        ],
        rewards: { xp: 75, gold: 70, standing: { wayfarer_guild: 7 } }
      },
      {
        id: 'saga_09_node_4_corrosive_black_sludge_purge',
        locationTitle: '地下迷宫一层-高城总暗渠黑泥淤塞阀室',
        domainType: 'subterranean',
        targetStratumFloor: 1,
        targetHouseArchetypeId: 'sunken_dyeworks_stonehouse',
        targetCityOrLandmarkId: 'anchor_high_town',
        poeticClueHint: '深入第一层总暗渠铁阀室，清剿真正污染地下水脉的强酸腐臭黑泥怪，替蒙冤受屈的翠玉净水史莱姆洗清黑锅。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '暗渠排污口的蚀铁黑泥母体精准剥离战',
        locationId: 'anchor_high_town',
        bountyId: 'bounty_39_aqueduct_corrosive_sludge_amalgam',
        monsterArchetype: 'corrosive_sludge_amalgam',
        relicId: 'trophy_purified_emerald_slime_filter_core',
        npcId: 'npc_sewer_warden_gregor',
        npcName: '渠务卫士格雷戈',
        baseSceneZh: '鸦冠下城总暗渠与一层染坊交汇闸口，冒着刺鼻黄烟的蚀铁酸渣黑泥聚合体正翻涌着吞噬铁栅，几只无辜的翠玉小史莱姆被困在角落石台上瑟瑟发抖。',
        dialogueZh: '格雷戈举着石灰包喊道：“别用大范围火球轰炸，免得误伤石台上的翠玉净水种群！用寒霜冻凝黑泥酸核，再撒生石灰中和强酸一网打尽！”',
        firstDiscoveryNoteZh: '在暗渠闸口精准铲除非法废液催生的蚀铁黑泥聚合体，救下受困的温和翠玉史莱姆母群。',
        intertextWhenAfter: {
          saga_09_node_1_high_town_well_controversy: '格雷戈曾是主张清剿史莱姆的卫兵之一，亲眼目睹黑泥与翠玉史莱姆的天壤之别后羞愧认错。',
          saga_09_node_2_aqueduct_water_tasting: '你撒出一把莱纳斯准备的烤麦麸，角落里的翠玉史莱姆立刻听话地滚进安全护栏后躲避战火！',
          saga_09_node_3_sunken_dyeworks_forty_tanks: '由于上游偷排铅管已被你在染坊截断，黑泥母体失去酸液补给，体积迅速萎缩！',
          saga_09_node_5_emerald_slime_protection_edict: '获救的翠玉史莱姆群落向你凝结出一枚澄澈如祖母绿的天然滤水晶核。'
        },
        choices: [
          {
            id: 'frost_lime_neutralization',
            skill: '奥秘',
            dc: 12,
            label: '以霜冻锁住黑泥酸核并倾倒生石灰精准中和，确保翠玉史莱姆零伤亡',
            outcomeZh: '酸渣黑泥化作无害石膏碎块，获救的几十只翠玉小史莱姆围着你的靴子欢快蹦跳！',
            unlocksFlags: ['bounty_bounty_39_aqueduct_corrosive_sludge_amalgam_completed', 'saga_09_black_sludge_purged']
          }
        ],
        rewards: { xp: 95, gold: 130, standing: { wayfarer_guild: 9, border_wardens: 6 } }
      },
      {
        id: 'saga_09_node_5_emerald_slime_protection_edict',
        locationTitle: '鸦冠高城市政议事堂-净水护渠法令金榜',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_dyeworks_stonehouse',
        targetCityOrLandmarkId: 'anchor_high_town',
        poeticClueHint: '向市政议会呈交四十缸净水酶对照实录，撤回剿杀悬赏并颁布护渠金榜，让温和的翠玉净水史莱姆正式成为王都环保功臣。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '《翠玉净水史莱姆市政保护令》与甘泉节',
        locationId: 'anchor_high_town',
        npcId: 'npc_chancellor_aldous',
        npcName: '市政议长奥尔德斯与莱纳斯司丞',
        baseSceneZh: '鸦冠市政喷泉广场重新涌出晶莹甘冽的清泉，孩子们趴在雕花井栏边，笑着看水底石槽里翠绿剔透的小史莱姆慢吞吞地吃着市民投喂的燕麦片。',
        dialogueZh: '奥尔德斯议长当众宣读法令：“查城西违规炼金商排污罪证确凿，罚没家产充作水务公帑！自今日起，冒险者公会永久撤销针对一层温和翠玉史莱姆的讨伐悬赏，改封其为‘市政一等净水卫士’，每五十步暗渠设麦麸石槽一座，故意伤害者罚扫马厩十日！”',
        firstDiscoveryNoteZh: '促成王都与边城市政厅彻底为温和净水史莱姆平反，开创城市与浅层迷宫生灵和谐共治典范。',
        intertextWhenAfter: {
          saga_09_node_1_high_town_well_controversy: '当初嫌史莱姆有伤风雅的上城贵妇们，如今流行在庭院鱼池里养一只薄荷绿小史莱姆当净水吉祥物！',
          saga_09_node_2_aqueduct_water_tasting: '破格晋升水务司丞的莱纳斯向你深深鞠躬，赠予终身免缴城门水税的荣誉银牌。',
          saga_09_node_3_sunken_dyeworks_forty_tanks: '一层半沉染坊的四十口陶缸经验被推广至灰港与铜砧山城，各地水疫绝迹。',
          saga_09_node_4_corrosive_black_sludge_purge: '纯化翠玉滤水核心让你的队伍在野外饮用任何暗河生水皆享清冽增益！'
        },
        choices: [
          {
            id: 'proclaim_emerald_aqueduct_charter',
            skill: '游说',
            dc: 10,
            label: '提议将净水史莱姆暗渠模式写入万邦城市卫生通则',
            outcomeZh: '全城欢腾共庆甘泉节，你的小队被誉为最懂迷宫生态的智者！',
            unlocksFlags: ['saga_09_slime_aqueduct_purification_project_completed', 'world_emerald_slime_protected']
          }
        ],
        rewards: { xp: 135, gold: 160, standing: { wayfarer_guild: 12, border_wardens: 10 }, companionApproval: { lyra_cindercandle: 9, serina_starash: 8 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 10: 《迷宫清道夫石砖不可移动定律：坍塌回廊的建筑师密码》
  // -------------------------------------------------------------------------
  {
    id: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    index: 10,
    title: '《活体回廊的石砖密码》',
    subtitle: '炸开后一夜长回原样的花岗岩墙、叠好放回壁龛的黄铜折尺与三次魔网沉降的活体迷宫总图',
    toneTags: ['活体迷宫建筑学', '清道夫生态机关', '地下民居沉降总纲'],
    regionsSpanned: ['anchor_mill_gorge', 'settlement_copperanvil_hold', 'buried_masons_guildhall', 'neutral_enclave_concord_hub'],
    linkedBookIds: [
      'book_65_living_dungeon_unmovable_ashlar_blueprint',
      'book_77_clockwork_surveyor_broken_ruler_memo',
      'book_80_encyclopedia_subterranean_sunken_houses',
      'book_88_guild_relay_outpost_cleaner_beetle_brick_cipher'
    ],
    linkedBountyIds: ['bounty_40_fifth_floor_rogue_cleaner_ashlar_golem'],
    linkedSubterraneanHouseTypes: ['buried_masons_guildhall',
      'explorer_guild_relay_outpost'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
        resonanceNoteZh: '初代营造司巴尔萨泽的自愈石砌网络与异界学者星野的地壳阻尼锚互为表里，才使三次沉降的地面民居完好保存在迷宫各层。'
      }
    ],
    nodes: [
      {
        id: 'saga_10_node_1_regrown_blasted_wall_rumor',
        locationTitle: '碎石水车峡谷驿-矮人爆破队工具木棚',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'explorer_guild_relay_outpost',
        targetCityOrLandmarkId: 'anchor_mill_gorge',
        poeticClueHint: '矮人爆破工头杜林攥着崩口的铁撬棍满脸见鬼神色：昨日刚用火药炸穿的迷宫捷径，一夜之间竟被某种甲虫严丝合缝砌回了原样。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '一夜自愈的五层石墙',
        locationId: 'anchor_mill_gorge',
        bookId: 'book_77_clockwork_surveyor_broken_ruler_memo',
        npcId: 'npc_miner_foreman_durin',
        npcName: '矮人爆破工头杜林',
        baseSceneZh: '碎石水车驿勘探图桌前，满脸黑灰的矮人爆破工头杜林正拿着一把被擦得干干净净、叠得方方正正的黄铜折尺发呆。',
        dialogueZh: '杜林灌了一大口烈酒，瞪圆眼睛道：“老子炸了三十年矿洞从没见过这种怪事！昨天下午我们拿三桶黑火药轰开了五层西回廊的封门墙，我亲自拿红漆画了断面线，不小心把这把黄铜折尺落在了碎石堆里。结果今早下去一看——整堵三尺厚的花岗岩墙严丝合缝长了回去，地面连半粒石渣都没有，而我这把折尺居然被人擦掉灰、整整齐齐叠好摆在旁边壁龛里！那迷宫里头住着有洁癖的石匠鬼魂不成？！”',
        firstDiscoveryNoteZh: '听闻迷宫石墙被炸毁后一夜自愈复原、甚至将探险者遗落工具叠好归还壁龛的奇妙建筑怪谈。',
        intertextWhenAfter: {
          saga_10_node_2_copperanvil_mason_elder: '你笑着转述铜砧老石匠拉格娜的解释——干活的不是鬼魂，而是初代营造司留下的“清道夫硅虫与营造魔像维护队”！',
          saga_10_node_3_buried_masons_guildhall_blueprint: '你翻开五层石匠行会厅的《活体迷宫自愈砌体总图》，指给杜林看那堵墙正是不可移动的一级承重剪力墙，强炸必触发连夜抢修机制！',
          saga_10_node_4_rogue_ashlar_golem_recalibration: '得知你用第七列燕尾榫拱心石密码让营造魔像主动敞开了侧翼通行拱门，杜林拍着脑门直呼内行！',
          saga_10_node_5_living_labyrinth_shortcut_network: '杜林如今已改行当了迷宫无损榫卯通行向导，再也不用黑火药蛮干了。'
        },
        choices: [
          {
            id: 'inspect_folded_brass_ruler',
            skill: '调查',
            dc: 11,
            label: '检查黄铜折尺表面极细微的硅质抛光划痕与无魔力榫卯压印',
            outcomeZh: '折尺关节留有微型石质螯足擦拭的痕迹——这是一群严格执行清洁规程的构装清道夫所为！',
            unlocksFlags: ['lore_saga10_surveyor_memo_read', 'saga_10_cleaner_trace_found']
          }
        ],
        rewards: { xp: 50, companionApproval: { thorin_copperbeard: 7 } }
      },
      {
        id: 'saga_10_node_2_copperanvil_mason_elder',
        locationTitle: '铜砧矮人山堡-宗师石匠燕尾榫工坊',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'explorer_guild_relay_outpost',
        targetCityOrLandmarkId: 'settlement_copperanvil_hold',
        poeticClueHint: '铜砧山堡铁锤叮当，石匠宗师拉格娜指点迷津：活体迷宫每七列青砖必嵌有一块双燕尾榫拱心母砖，只可依律轻叩，万不可强拆。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '老石匠的承重砖铁律',
        locationId: 'settlement_copperanvil_hold',
        npcId: 'npc_master_mason_ragna',
        npcName: '铜砧宗师石匠拉格娜',
        baseSceneZh: '铜砧山城巨型锻锤轰鸣的石雕回廊内，白发苍苍的女石匠宗师拉格娜正用小银锤轻敲一块刻着双燕尾暗榫的古代玄武岩样砖。',
        dialogueZh: '拉格娜傲然一笑：“外行人才把地下迷宫当成死石头墓穴！三百年前初代大营造司巴尔萨泽筑此地下城时，立下了‘承重石砖不可移动第一定律’，并培育了数以万计藏在砖缝里的清道夫硅虫与营造魔像。凡是暴力撬砖、炸墙者，都会被判定为结构坍塌事故，清道夫一夜之间就会分泌玄武岩胶泥将其复原；唯有懂规矩的匠人，敲击每段回廊第七列拱心石的燕尾暗榫，石墙才会像推拉门一样为你礼貌让路！”',
        firstDiscoveryNoteZh: '从铜砧宗师石匠处获知“活体迷宫自愈维护机制”与第七列燕尾榫拱心石通行密码线索。',
        intertextWhenAfter: {
          saga_10_node_1_regrown_blasted_wall_rumor: '听到杜林的黄铜折尺被叠好放进壁龛，拉格娜哈哈大笑：“巴尔萨泽祖师爷定下的规矩——清扫坍塌现场时拾获工匠遗物，须擦净归置失物招领龛！”',
          saga_10_node_3_buried_masons_guildhall_blueprint: '看到你带回五层半沉石匠行会厅的原版蓝图拓片，拉格娜激动地摘下护目镜，与索林彻夜探讨古代榫卯奇迹。',
          saga_10_node_4_rogue_ashlar_golem_recalibration: '拉格娜称赞你未砸毁那尊因地震错位而误判封门的营造魔像，而是以匠人密码令其重归正轨。',
          saga_10_node_5_living_labyrinth_shortcut_network: '铜砧石匠行会已派遣青年匠师定期下迷宫与清道夫系统协同养护升降捷径。'
        },
        choices: [
          {
            id: 'learn_seventh_keystone_rhythm',
            skill: '历史',
            dc: 12,
            label: '向拉格娜学习初代营造司“三轻两重”燕尾拱心石叩击口令',
            outcomeZh: '索林在一旁用战锤柄试敲节拍，清脆共鸣声令矮人血脉为之沸腾！',
            unlocksFlags: ['saga_10_keystone_rhythm_learned']
          }
        ],
        rewards: { xp: 65, standing: { wayfarer_guild: 6 }, companionApproval: { thorin_copperbeard: 9 } }
      },
      {
        id: 'saga_10_node_3_buried_masons_guildhall_blueprint',
        locationTitle: '地下迷宫五层-公会地下中继哨站与初代石匠厅',
        domainType: 'subterranean',
        targetStratumFloor: 5,
        targetHouseArchetypeId: 'explorer_guild_relay_outpost',
        targetCityOrLandmarkId: 'settlement_copperanvil_hold',
        poeticClueHint: '迷宫第五层中继哨站测绘桌上摊着清道夫甲虫翻转石砖密文破译稿，涂抹驼蹄脂岩盐并以铜锤三短一长叩击母砖即可旋开暗门。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '石匠总图与沉降考',
        locationId: 'settlement_copperanvil_hold',
        labyrinthFloor: 5,
        subterraneanHouseType: 'buried_masons_guildhall',
        bookId: 'book_65_living_dungeon_unmovable_ashlar_blueprint',
        npcId: 'npc_archivist_construct_unit7',
        npcName: '行会司档石偶七号',
        baseSceneZh: '迷宫第五层半沉的初代石匠行会大厅内，一尊胸口嵌着水平仪的温和小型石偶正用鹿皮掸子清扫玄武岩制图巨桌——桌上并排铺着《活体迷宫自愈砌体总图》与《长湾地壳沉降考》。',
        dialogueZh: '石偶七号发出温和的发条咔哒声，指向总图批注：“档案记录：长湾大地三百年间共发生三次魔网相位沉降。每当地表水车磨坊、玻璃工坊、温室花房、卫戍哨所或旅舍随地层下陷时，本迷宫清道夫系统均自动启动‘托举缓冲拱’接住整栋建筑，并引导暗河与地热为其维持原有微气候，故屋中桌椅手记历经百年而不朽。警告：西翼五号大型营造魔像因震波卡死榫头，正处于无限砌墙失控状态，请求持证营造师予以复位。”',
        firstDiscoveryNoteZh: '在五层石匠行会大厅一举揭开整座V18异界迷宫“为何各层完好保存着地表沉降民居与温润微生态”的宏大世界观总纲！',
        intertextWhenAfter: {
          saga_10_node_1_regrown_blasted_wall_rumor: '总图失物招领栏里果然登记着：“昨日西廊违规爆破清理完毕，拾获矮人制黄铜折尺一把，已擦净置入三号龛。”严谨得令人忍俊不禁！',
          saga_10_node_2_copperanvil_mason_elder: '你以拉格娜传授的“三轻两重”节拍轻叩制图桌角，石偶七号立刻立正行礼，授予你“临时副总营造师”铜尺权限！',
          saga_10_node_4_rogue_ashlar_golem_recalibration: '失控的五号营造魔像复位后，石偶七号在总图上为你点亮了全层绿色畅通标记。',
          saga_10_node_5_living_labyrinth_shortcut_network: '《长湾地壳沉降考》副本已成为万邦考古团探索各层地下民居的权威指南。'
        },
        choices: [
          {
            id: 'claim_deputy_architect_square',
            skill: '巧手',
            dc: 12,
            label: '研读自愈砌体总图与三次民居沉降编年，领取营造师校准铜矩尺',
            outcomeZh: '你彻底掌握了各层承重墙与活动暗门的几何规律，获授校准铜矩尺！',
            unlocksFlags: ['lore_saga10_unmovable_brick_blueprint_read', 'lore_v18_subterranean_houses_origin_read', 'saga_10_architect_square_obtained']
          }
        ],
        rewards: { xp: 85, companionApproval: { thorin_copperbeard: 10, serina_starash: 8 } }
      },
      {
        id: 'saga_10_node_4_rogue_ashlar_golem_recalibration',
        locationTitle: '地下迷宫五层-第七列燕尾榫母砖回廊枢纽',
        domainType: 'subterranean',
        targetStratumFloor: 5,
        targetHouseArchetypeId: 'buried_masons_guildhall',
        targetCityOrLandmarkId: 'settlement_copperanvil_hold',
        poeticClueHint: '洗净砖缝残留的火药硫磺味，按初代石匠校准口令安抚因爆破惊扰而失控的营造石魔像五号，重归第七列拱心母砖秩序。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '五层营造魔像校准战',
        locationId: 'settlement_copperanvil_hold',
        labyrinthFloor: 5,
        bountyId: 'bounty_40_fifth_floor_rogue_cleaner_ashlar_golem',
        monsterArchetype: 'rogue_cleaner_ashlar_golem',
        relicId: 'trophy_cleaner_golem_dovetail_keystone',
        npcId: 'npc_companion_thorin_echo',
        npcName: '锻魂矮人索林与营造魔像五号',
        baseSceneZh: '第五层西翼十字回廊中央，三丈高的清道夫巨石营造魔像正机械地挥舞巨型泥刀，把一块块一吨重的花岗岩条石往通道中间胡乱垒砌，胸口错位的第七块燕尾榫拱心石闪烁着刺眼红光。',
        dialogueZh: '索林横举战锤大喝：“别硬砸它的花岗岩外甲，那会触发双倍自愈胶泥反扑！掩护我贴近它左肋第七列基准线——把错位的燕尾拱心石按‘三轻两重’敲回水平槽！”',
        firstDiscoveryNoteZh: '在五层回廊通过建筑师榫卯密码制服并校准失控的清道夫巨石营造魔像。',
        intertextWhenAfter: {
          saga_10_node_1_regrown_blasted_wall_rumor: '魔像背篓里还装着昨天杜林爆破留下的红漆碎石块，正准备拿去回炉重铸呢！',
          saga_10_node_2_copperanvil_mason_elder: '拉格娜亲授的“三轻两重”叩击节拍精准解锁了魔像胸腔的防拆锁扣！',
          saga_10_node_3_buried_masons_guildhall_blueprint: '你举起行会厅颁发的营造师校准铜矩尺贴上基准槽，狂暴的红光瞬间转为柔和翠绿，巨石魔像温顺地单膝跪地，主动将堵路石墙拆开成一道雕花凯旋拱门！',
          saga_10_node_5_living_labyrinth_shortcut_network: '复位后的营造魔像五号每天尽职尽责地为过往商旅平整台阶、清扫落石。'
        },
        choices: [
          {
            id: 'recalibrate_dovetail_keystone',
            skill: '运动',
            dc: 13,
            label: '攀上魔像左肋，以校准节拍将错位燕尾榫拱心石敲回水平基准槽',
            outcomeZh: '咔哒一声清响，失控魔像重归秩序，并卸下一枚刻满建筑密码的备用燕尾拱心石赠予你！',
            unlocksFlags: ['bounty_bounty_40_fifth_floor_rogue_cleaner_ashlar_golem_completed', 'saga_10_golem_recalibrated']
          }
        ],
        rewards: { xp: 105, gold: 155, standing: { wayfarer_guild: 10 }, companionApproval: { thorin_copperbeard: 10 } }
      },
      {
        id: 'saga_10_node_5_living_labyrinth_shortcut_network',
        locationTitle: '六盟联合驿站-活体迷宫跨层捷径总沙盘',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'explorer_guild_relay_outpost',
        targetCityOrLandmarkId: 'neutral_enclave_concord_hub',
        poeticClueHint: '将一至五层基准母砖叩击坐标汇总至六盟考古沙盘，让清道夫硅甲虫日夜维护的活体旋门化作贯通地底的安全捷径网。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '六层升降捷径网贯通',
        locationId: 'neutral_enclave_concord_hub',
        bookId: 'book_80_encyclopedia_subterranean_sunken_houses',
        npcId: 'npc_hermann_bronzemirror',
        npcName: '发条考古团长赫尔曼与石匠宗师拉格娜',
        baseSceneZh: '随着第七列拱心石总密码输入中枢，迷宫一至六层外侧尘封百年的螺旋石砌升降回廊缓缓滑开，清道夫硅虫点亮沿途萤石壁灯，将各层半沉民居安全串联。',
        dialogueZh: '赫尔曼团长与拉格娜宗师并肩站在升降回廊入口，感慨万千：“三百年前巴尔萨泽大师建造活体自愈迷宫，本就是为了在魔网震荡年代替地表苍生兜住陷落的家园！如今诸位破译了不可移动石砖密码，冒险者再也不必靠炸药毁坏古迹，整座地下迷宫从险恶死地变成了可居可游的立体文明奇观！”',
        firstDiscoveryNoteZh: '全面破译活体迷宫建筑师密码，开启一至六层无陷阱安全捷径网，阐明地下半沉民居保存之谜。',
        intertextWhenAfter: {
          saga_10_node_1_regrown_blasted_wall_rumor: '爆破工头杜林正式宣誓封存黑火药桶，领到了石匠行会颁发的第一张无损向导证。',
          saga_10_node_2_copperanvil_mason_elder: '铜砧矮人石匠将你的事迹刻在山城营造圣殿门楣之上。',
          saga_10_node_3_buried_masons_guildhall_blueprint: '石偶七号在升降回廊每层入口都增设了暖心的“失物招领壁龛”与茶水歇脚石凳。',
          saga_10_node_4_rogue_ashlar_golem_recalibration: '营造魔像五号站在第五层黄金乡与礼拜堂岔路口，向你稳稳举起泥刀敬礼！'
        },
        choices: [
          {
            id: 'open_architect_shortcut_corridors',
            skill: '游说',
            dc: 10,
            label: '向万邦公会公开《无损拱心石通行准则》，全面启用一至六层安全升降回廊',
            outcomeZh: '迷宫探索效率与古迹保护双双圆满，全队永久免疫迷宫落石与坍塌机关伤害！',
            unlocksFlags: ['lore_v18_subterranean_houses_origin_read', 'saga_10_dungeon_cleaner_unmovable_brick_cipher_completed', 'world_labyrinth_shortcuts_unlocked']
          }
        ],
        rewards: { xp: 150, gold: 185, standing: { wayfarer_guild: 15, border_wardens: 8 }, companionApproval: { thorin_copperbeard: 12, serina_starash: 9 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 11: 《云端浮空岛坠落的龙语菜谱与狮鹫骑士》
  // -------------------------------------------------------------------------
  {
    id: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    index: 11,
    title: '《云端浮空岛坠落的龙语菜谱与狮鹫骑士》',
    subtitle: '被误当末日灾厄预言的焦黑陨石板、四十岁老狮鹫“白雪”的云端乡愁与万尺高空低沸点蜜炙大餐',
    toneTags: ['乌龙预言反转', '人宠暮年羁绊', '高空物理烹饪'],
    regionsSpanned: ['anchor_faction_keep', 'sunken_astrologer_pantry', 'settlement_starfall_observatory'],
    linkedBookIds: ['book_66_sky_island_draconic_culinary_tablet_translation', 'book_78_grounded_griffon_knight_stable_journal',
      'book_83_golden_village_sun_apple_grafting_royal_letter',
      'book_89_ruined_villa_headless_seventh_general_stele_rubbing'],
    linkedBountyIds: ['bounty_43_sky_island_thunderplume_wyvern_hunt'],
    linkedSubterraneanHouseTypes: ['sunken_astrologer_pantry',
      'buried_golden_village_farmhouse'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_01_golden_country_chef',
        resonanceNoteZh: '古银龙针对高空稀薄空气低沸点发明的“封泥锁汁蜜炙法”，被雷蒙与芙兰惊叹为天地至理并载入《百味魔物本草》卷首。'
      }
    ],
    nodes: [
      {
        id: 'saga_11_node_1_fallen_meteor_tablet_rumor',
        locationTitle: '北境守望堡-金麦穗酒馆壁炉悬石席',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_astrologer_pantry',
        targetCityOrLandmarkId: 'anchor_faction_keep',
        poeticClueHint: '金麦穗酒馆橡木梁下悬着半块自浮空云海坠落的古龙语楔形石板，术士当它是禁咒残碑，老板娘却嗅出石纹里沁着陈年蜜炙肉香。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '酒馆屋顶的焦香龙语碑',
        locationId: 'anchor_faction_keep',
        npcId: 'npc_tavern_keeper_marta',
        npcName: '金麦穗酒馆老板娘玛塔',
        baseSceneZh: '王畿金麦穗酒馆大堂中央拉着警戒红绳，屋顶破了个大洞，地上躺着半块从云端浮空岛掉下来的焦黑玄武岩石板——几个苦修神官正围着石板上的古龙语楔形文字念念有词地祈祷消灾。',
        dialogueZh: '玛塔老板娘叉着腰直翻白眼：“神官老爷们非说这是天罚火雨的末日预言碑，把客人都吓跑了一半！可我干了二十年厨娘鼻子还能闻错？这石头缝里渗出来的明明是极品松针熏烤肥肋排涂了野岩蜜的焦香味，馋得后院看门狗舔了一宿石头边儿！”',
        firstDiscoveryNoteZh: '在酒馆撞见从浮空岛坠落、被神官当成末日预言却散发诱人蜜烤肉香的古龙语石板乌龙事件。',
        intertextWhenAfter: {
          saga_11_node_2_royal_stable_old_griffon: '你取下一小撮石板边缘的松针蜜焦屑准备带去皇家马厩，果然与老骑士科林记忆里四十年前浮空岛古龙遗灶的香气一模一样！',
          saga_11_node_3_sunken_pantry_draconic_translation: '你当众拿出迷宫三层星象膳房寻获的古龙语烹饪词根对照表，把神官口中的“天火焚城三刻”逐字译为“猛火封皮三刻钟，翻面刷岩蜜两遍”，满堂酒客笑得前仰后合！',
          saga_11_node_4_sky_island_wyvern_oven_hunt: '你把按石板秘方在浮空岛现烤的雷击松针蜜炙肉分给玛塔品尝，老板娘当场拍板买下配方做镇店招牌菜！',
          saga_11_node_5_last_cloud_feast_flight: '那块“古龙菜谱碑”如今镶在金麦穗酒馆正门招牌旁，生意火爆了三倍。'
        },
        choices: [
          {
            id: 'rub_draconic_char_glaze',
            skill: '自然',
            dc: 11,
            label: '拓印石板上的古龙语楔形铭文，并刮取石缝残留的高山雷击松针焦蜜样本',
            outcomeZh: '你确认焦蜜中含万尺高空独有的云崖野蜂花粉，绝非灾厄硫磺！',
            unlocksFlags: ['saga_11_fallen_tablet_inspected']
          }
        ],
        rewards: { xp: 45, standing: { wayfarer_guild: 5 } }
      },
      {
        id: 'saga_11_node_2_royal_stable_old_griffon',
        locationTitle: '守望堡高塔羽厩-退役天空翼骑兵草料棚',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_astrologer_pantry',
        targetCityOrLandmarkId: 'anchor_faction_keep',
        poeticClueHint: '高塔羽厩内苍老狮鹫“白雪”敛翼拒食，退役翼骑兵科林摩挲着旧鞍具，只盼寻回失传的云端古龙低沸点蜜炙食谱唤醒老友。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '马厩望云的老狮鹫白雪',
        locationId: 'anchor_faction_keep',
        bookId: 'book_78_grounded_griffon_knight_stable_journal',
        npcId: 'npc_retired_knight_colin',
        npcName: '退役天空翼骑兵科林',
        baseSceneZh: '晨辉皇家马厩向阳草坪上，头发花白的退役翼骑兵科林正替一头羽毛渐趋银白、左翼留有霜龙旧伤疤的年迈狮鹫“白雪”梳理颈羽；老狮鹫仰头望着天边掠过的浮空古岛，喉间发出幼雏讨食般的温柔咕噜声。',
        dialogueZh: '科林温柔地拍着老搭档的鹰喙，眼角满是宠溺与伤感：“白雪今年四十岁，相当于咱们人类八十高龄啦，吃不动生硬血食，这几日连精肉糜都懒得动。年轻兽医说它大限将至，可我懂它的心思——四十年前我俩新兵巡航遇暴风迫降那座浮空岛，在古银龙留下的石砌闷炉里吃过一回松针岩蜜烤肉。它是在想念当年云端上的味道，想再跟我飞最后一次高空啊……”',
        firstDiscoveryNoteZh: '在皇家马厩结识退役老骑士科林与四十岁功勋老狮鹫“白雪”，被一人一骑跨越半生的云端乡愁深深触动。',
        intertextWhenAfter: {
          saga_11_node_1_fallen_meteor_tablet_rumor: '你刚把金麦穗酒馆石板上刮下的松针焦蜜递到白雪喙边，原本恹恹欲睡的老狮鹫猛地睁亮金瞳，欢快地抖动双翼蹭你的手心！科林惊喜万分：“就是这个味道！”',
          saga_11_node_3_sunken_pantry_draconic_translation: '你取出迷宫三层星象膳房译出的完整《云端古龙炙烤火候诀》，告诉科林关键在于高空低气压须用陶泥封炉加压才能把肉焖得酥烂脱骨——极适合老狮鹫的牙口！',
          saga_11_node_4_sky_island_wyvern_oven_hunt: '得知浮空岛古龙石炉周边的霸道双足飞龙已被你肃清且炉火重燃，科林立刻替白雪披上最轻便的防寒软鞍！',
          saga_11_node_5_last_cloud_feast_flight: '饱餐云端蜜炙肉归来的老狮鹫白雪胃口大开，每天精神抖擞地带着小狮鹫们在草坪晒太阳。'
        },
        choices: [
          {
            id: 'comfort_elder_griffon_snowwhite',
            skill: '驯兽',
            dc: 11,
            label: '轻抚老狮鹫“白雪”左翼的护主旧伤疤，承诺帮它找齐古龙蜜炙食谱重返云端',
            outcomeZh: '白雪将硕大的毛茸茸脑袋轻轻靠在你肩头，科林感激地握紧你的手。',
            unlocksFlags: ['lore_saga11_griffon_stable_journal_read', 'saga_11_snowwhite_befriended']
          }
        ],
        rewards: { xp: 60, standing: { border_wardens: 6 }, companionApproval: { kallen_oathbreaker: 7 } }
      },
      {
        id: 'saga_11_node_3_sunken_pantry_draconic_translation',
        locationTitle: '地下迷宫三层-半沉星象官膳房龙语译稿台',
        domainType: 'subterranean',
        targetStratumFloor: 3,
        targetHouseArchetypeId: 'sunken_astrologer_pantry',
        targetCityOrLandmarkId: 'settlement_starfall_observatory',
        poeticClueHint: '迷宫第三层青铜星盘旁摆满风干松针与蜜罐，古龙语膳食译稿正与五层黄金乡日耀苹果嫁接谱遥相印证着高空慢炙火候秘诀。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '星象膳房的高空炙烤稿',
        locationId: 'settlement_starfall_observatory',
        labyrinthFloor: 3,
        subterraneanHouseType: 'sunken_astrologer_pantry',
        bookId: 'book_66_sky_island_draconic_culinary_tablet_translation',
        npcId: 'npc_linguist_elowen_notes',
        npcName: '古龙语膳食考据手稿',
        baseSceneZh: '迷宫第三层半沉星象官膳房的樟木书架上，整整齐齐保存着初代观星官与古银龙交友时的食谱拓片及《风化龙语石板考》对译母本。',
        dialogueZh: '译稿详尽解开了千古误会：“世人常将浮空岛古银龙霜翼留下的厨房备忘石板误译为毁灭咒文——盖因古龙语中‘烈焰吐息三分’实指‘果木中火慢烘’，‘泥封封印’实指‘因万尺浮空岛空气稀薄、水未滚而先沸，肉筋难烂，故须裹湿陶泥加压焖烤半时辰，出炉敲泥刷雷击松针岩蜜’！依此法焖炙之肉入口即化，最宜年迈龙族与老狮鹫进补。”',
        firstDiscoveryNoteZh: '在迷宫三层星象膳房破译古龙语石板真义，原来高冷古银龙竟是一位深谙高空低气压物理学的美食家！',
        intertextWhenAfter: {
          saga_11_node_1_fallen_meteor_tablet_rumor: '你对照金麦穗酒馆那半块陨石拓片，正好拼成完整的《高空封泥蜜炙肋排方》——神官们念叨了三天的“末日浩劫”原来是“出锅记得撒海盐”！',
          saga_11_node_2_royal_stable_old_griffon: '看到“入口即化、最宜老狮鹫进补”八个字，你仿佛已经瞧见老搭档科林与白雪在云端大快朵颐的笑颜！',
          saga_11_node_4_sky_island_wyvern_oven_hunt: '既有完整火候图谱，你在浮空岛古龙遗灶生火封泥时分毫不差。',
          saga_11_node_5_last_cloud_feast_flight: '星象膳房的这份趣味译稿已被收入坠星台与御膳房联合教材。'
        },
        choices: [
          {
            id: 'transcribe_high_altitude_roast_method',
            skill: '奥秘',
            dc: 11,
            label: '完整抄录古龙语膳食词根表与高空低气压湿泥加压焖烤火候诀',
            outcomeZh: '你不仅能当场戳穿末日谣言，更掌握了云端古龙遗灶的开启火序！',
            unlocksFlags: ['lore_saga11_draconic_recipe_tablet_read', 'saga_11_recipe_translated']
          }
        ],
        rewards: { xp: 75, companionApproval: { serina_starash: 8, thorin_copperbeard: 6 } }
      },
      {
        id: 'saga_11_node_4_sky_island_wyvern_oven_hunt',
        locationTitle: '坠星观星台云海锚地-浮空碎岛热气球坪',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'buried_golden_village_farmhouse',
        targetCityOrLandmarkId: 'settlement_starfall_observatory',
        poeticClueHint: '搭乘坠星台热气球升入稀薄云海碎岛，猎取飞龙胸肉并采集云崖松针蜜，亲手验证高空低压沸水隔炙不柴的古龙烹饪智慧。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '浮空石炉与松针岩蜜',
        locationId: 'settlement_starfall_observatory',
        bountyId: 'bounty_43_sky_island_thunderplume_wyvern_hunt',
        monsterArchetype: 'skyisle_thunderplume_wyvern',
        relicId: 'trophy_skyisle_draconic_basting_stone',
        npcId: 'npc_sky_guide_zephyr',
        npcName: '坠星台热气球领航员泽菲尔',
        baseSceneZh: '借坠星台上升暖气流登临云海之上的浮空古神庙岛，岛心那座古银龙砌筑的穹顶石烤炉竟被一头凶悍的雷羽双足飞龙盘踞筑巢，崖边千年雷击松上挂满金灿灿的云崖野蜂岩蜜。',
        dialogueZh: '泽菲尔压低帽檐指向石炉：“把这头霸占炉灶的恶邻赶跑，它的嫩肋排加上崖边的雷击松针和野岩蜜，刚好够给老骑士和老狮鹫烤一炉正宗云端大餐！”',
        firstDiscoveryNoteZh: '登临浮空岛肃清霸占古龙石烤炉的雷羽双足飞龙，集齐万尺高空独有的雷击松针与云崖岩蜜。',
        intertextWhenAfter: {
          saga_11_node_1_fallen_meteor_tablet_rumor: '石烤炉边果然缺了一角碑石——正是被这头蠢飞龙打架撞落、掉进王都金麦穗酒馆的那半块菜谱碑！',
          saga_11_node_2_royal_stable_old_griffon: '你在炉台角落还找到了四十年前年轻的科林用剑尖刻下的“科林与白雪避风于此”小字，岁月回响令人心头一暖。',
          saga_11_node_3_sunken_pantry_draconic_translation: '严格按照三层星象膳房译出的湿陶泥封裹加压法入炉慢焖半时辰，高空稀薄空气也锁不住满岛馥郁肉香！',
          saga_11_node_5_last_cloud_feast_flight: '古龙石炉重归洁净，成为高空翼骑兵巡航途中的云端补给驿。'
        },
        choices: [
          {
            id: 'slay_wyvern_and_fire_dragon_kiln',
            skill: '求生',
            dc: 13,
            label: '讨平雷羽双足飞龙，采雷击松针与岩蜜，以湿泥封炉法在万尺云端开炉焖烤',
            outcomeZh: '敲开焦脆陶泥壳的瞬间，酥烂脱骨、金红油亮的蜜炙龙肋香飘十里云海！',
            unlocksFlags: ['bounty_bounty_43_sky_island_thunderplume_wyvern_hunt_completed', 'saga_11_cloud_roast_cooked']
          }
        ],
        rewards: { xp: 100, gold: 150, standing: { wayfarer_guild: 9, border_wardens: 8 } }
      },
      {
        id: 'saga_11_node_5_last_cloud_feast_flight',
        locationTitle: '坠星山巅迎风崖-苍穹狮鹫振翅高台',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'sunken_astrologer_pantry',
        targetCityOrLandmarkId: 'settlement_starfall_observatory',
        poeticClueHint: '刷满日耀苹果果泥与云崖蜜的炙肉浓香唤醒老狮鹫沉睡血脉，目送老骑士科林与“白雪”冲破云海、共赴最后一次苍穹巡航。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '云海圆梦与古龙蜜炙宴',
        locationId: 'settlement_starfall_observatory',
        npcId: 'npc_retired_knight_colin',
        npcName: '退役骑士科林与老狮鹫“白雪”',
        baseSceneZh: '晴空万里，暖金色的上升热气流托起四十岁老狮鹫“白雪”银白宽阔的双翼，毫不费力地滑翔降落在浮空岛古龙石炉旁。出炉的松针岩蜜炙肉酥软温热，连掉光臼齿的老兽也能大口朵颐。',
        dialogueZh: '白雪吃得眯起金色大眼睛，把沾满蜜汁的喙蹭在科林花白的胡子上，发出一声响亮清越、宛如少年战骑般穿云裂石的长鸣！老骑士科林搂着老搭档的脖子老泪纵横：“谢谢你们……大伙儿都以为老兵和老坐骑只配在马厩里等死，可今天白雪又飞上万尺云端啦！金麦穗酒馆的末日谣言也破了，回去我请全城喝麦酒！”',
        firstDiscoveryNoteZh: '陪伴退役老骑士与四十岁老狮鹫在万尺浮空岛圆梦共享古龙蜜炙大餐，化解王都末日石板恐慌。',
        intertextWhenAfter: {
          saga_11_node_1_fallen_meteor_tablet_rumor: '你带回完整译文替金麦穗酒馆澄清“末日石板实为古龙烤肉方”，玛塔老板娘笑逐颜开，挂牌推出“浮空蜜炙肋排”轰动王都！',
          saga_11_node_2_royal_stable_old_griffon: '皇家马厩兽医惊叹古龙封泥蜜炙肉温补奇效，白雪左翼旧伤寒气尽消，寿命至少延展十年！',
          saga_11_node_3_sunken_pantry_draconic_translation: '坠星台正式将高空低沸点封泥烹饪术列入浮空科考队标准食谱。',
          saga_11_node_4_sky_island_wyvern_oven_hunt: '科林将自己珍藏的皇家翼骑兵风向徽章赠予你的小队，狮鹫驿站随时为你优先备鞍！'
        },
        choices: [
          {
            id: 'toast_cloud_knights_sunset',
            skill: '表演',
            dc: 10,
            label: '在云海落日余晖中与老骑士、老狮鹫举杯共饮岩蜜热酒，定格传奇一刻',
            outcomeZh: '一人一狮鹫逆着晚霞展翼盘旋的剪影，成为四国传唱不衰的温柔传奇！',
            unlocksFlags: ['saga_11_sky_island_dragon_recipe_griffon_knight_completed', 'world_griffon_cloud_feast_legend']
          }
        ],
        rewards: { xp: 145, gold: 175, standing: { border_wardens: 14, wayfarer_guild: 10 }, companionApproval: { kallen_oathbreaker: 10, serina_starash: 9 } }
      }
    ]
  },

  // -------------------------------------------------------------------------
  // SAGA 12: 《四同伴篝火夜话：故土记忆与魔物火锅》
  // -------------------------------------------------------------------------
  {
    id: 'saga_12_four_companions_campfire_hotpot_memories',
    index: 12,
    title: '《四同伴篝火夜话：故土记忆与魔物火锅》',
    subtitle: '传家双格铸铁鸳鸯锅、四层半沉旅舍厨房的前辈遗坛与破除心魔幻音的同伴团圆夜',
    toneTags: ['四同伴群像羁绊', '异界鸳鸯火锅', '心魔破除与家的温度'],
    regionsSpanned: ['settlement_goldensheaf_hamlet', 'anchor_mill_gorge', 'subterranean_wayfarer_inn_kitchen'],
    linkedBookIds: ['book_67_subterranean_inn_last_reunion_hotpot_diary', 'book_79_homestead_iron_hotpot_heirloom_note',
      'book_82_senshi_cast_iron_heat_and_monster_fat_care'],
    linkedBountyIds: ['bounty_46_fourth_floor_nightmare_lute_fiend'],
    linkedSubterraneanHouseTypes: ['subterranean_wayfarer_inn_kitchen',
      'monster_gourmet_safe_camp_lodge'],
    crossSagaLinks: [
      {
        targetSagaId: 'saga_01_golden_country_chef',
        resonanceNoteZh: '清汤格采用芙兰与雷蒙传授的宝箱怪雪蟹腿配走路菇昆布汤底，红汤格则融汇铜砧山城牛油茱萸，一锅尽揽全大陆风土。'
      },
      {
        targetSagaId: 'saga_06_dullahan_seventh_general_oath',
        resonanceNoteZh: '卡伦在围炉夜话中首次敞开心扉谈起灰旗营与白百合团长的对照，彻底放下自我苛责。'
      }
    ],
    nodes: [
      {
        id: 'saga_12_node_1_homestead_mandarin_duck_pot',
        locationTitle: '风车麦浪金穗农庄-老铁匠灶屋碗柜前',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'monster_gourmet_safe_camp_lodge',
        targetCityOrLandmarkId: 'settlement_goldensheaf_hamlet',
        poeticClueHint: '金穗农庄炊烟温软，老铁匠遗孀格蕾塔取出同模铸造的太极双格生铁鸳鸯副锅，提起十年前晨星先遣队留在迷宫四层的传家母锅。',
        orderHint: 1,
        dimension: 'surface_tavern_rumor',
        title: '铁匠遗孀的双格铁锅帖',
        locationId: 'settlement_goldensheaf_hamlet',
        bookId: 'book_79_homestead_iron_hotpot_heirloom_note',
        npcId: 'npc_blacksmith_widow_greta',
        npcName: '老铁匠遗孀格蕾塔',
        baseSceneZh: '金穗农庄飘着炊烟的铁匠老屋前，慈祥的格蕾塔大娘正在擦拭一张保存完好的《赠锅帖》，墙上挂着双格S形隔板生铁锅的锻造纸样。',
        dialogueZh: '格蕾塔大娘笑眯眯地打量着你身后的四位同伴：“瞧你们这支队伍，有北境硬汉、有精灵学者、有铜砧矮人、还有沉钟修女，口味一准儿南辕北辙！十年前著名的‘晨星先遣队’路过我家时也总为吃辣还是喝清汤拌嘴，我家老头子连夜给他们打了口双格鸳鸯铸铁锅带下迷宫四层。听说他们封印深层裂隙前，把那口好锅和秘制底料留在了四层半沉旅舍的大厨房里，你们若路过，记得替大娘把锅火重新生起来！”',
        firstDiscoveryNoteZh: '在金穗农庄听闻前辈晨星先遣队带下迷宫四层半沉旅舍的“双格鸳鸯铸铁锅”温暖旧事。',
        intertextWhenAfter: {
          saga_12_node_2_gorge_spice_and_broth_gathering: '你笑着亮出刚在碎石驿凑齐的铜砧牛油茱萸与昆布冻豆腐食材包，格蕾塔大娘又往你篮里添了一把自家晒的甜粉丝！',
          saga_12_node_3_sunken_inn_kitchen_reunion_diary: '你告诉格蕾塔大娘，四层半沉旅舍厨房里那口双格铸铁锅保养得油亮如新，连先遣队米拉留下的《团圆火锅手记》都还在！大娘欣慰得直抹眼角。',
          saga_12_node_4_nightmare_lute_fiend_banishment: '大娘拍手笑道：“我就说嘛，吃饱了热乎火锅的孩子心气最正，什么噬梦夜魔也休想挑拨离间！”',
          saga_12_node_5_four_companions_hotpot_vigil: '每回你们小队回农庄休整，格蕾塔大娘都会备好现磨冻豆腐招待你们这群“同锅家人”。'
        },
        choices: [
          {
            id: 'accept_heirloom_pot_blessing',
            skill: '游说',
            dc: 10,
            label: '收下《双格鸳鸯铸铁锅帖》与农庄自制冻豆腐，答应重燃四层旅舍灶火',
            outcomeZh: '索林对双格一体浇铸铁艺赞不绝口，瑟琳娜与莱拉也对这口传奇铁锅充满好奇！',
            unlocksFlags: ['lore_saga12_heirloom_hotpot_note_read', 'saga_12_greta_tofu_received']
          }
        ],
        rewards: { xp: 45, standing: { wayfarer_guild: 5 }, companionApproval: { thorin_copperbeard: 5, lyra_cindercandle: 5 } }
      },
      {
        id: 'saga_12_node_2_gorge_spice_and_broth_gathering',
        locationTitle: '碎石水车峡谷驿-灰星冒险者公会补给台',
        domainType: 'surface',
        targetStratumFloor: 0,
        targetHouseArchetypeId: 'monster_gourmet_safe_camp_lodge',
        targetCityOrLandmarkId: 'anchor_mill_gorge',
        poeticClueHint: '灰星公会柜台前香料琳琅，看板娘艾莉西亚备妥矮人辣椒牛油与走路菇昆布高汤粉，叮嘱下四层时替四位口味迥异的同伴涮顿团圆锅。',
        orderHint: 2,
        dimension: 'highway_waystation_encounter',
        title: '筹备汤料与夜魔预警',
        locationId: 'anchor_mill_gorge',
        npcId: 'npc_guild_receptionist_alicia',
        npcName: '灰星公会看板娘艾莉西亚',
        baseSceneZh: '碎石水车驿公会补给柜台前，艾莉西亚正替刚下迷宫归来却神情恍惚、彼此争吵不休的一支佣兵小队登记伤情。',
        dialogueZh: '艾莉西亚忧心忡忡地压低声音：“最近迷宫第四层半沉旅舍外回廊盘踞了一头狡猾的‘噬梦夜魔琴师梅菲斯’！它专挑冒险团夜间饥寒疲惫时弹奏哀怨鲁特琴，把每个人心里最痛的旧伤疤放大十倍，逼得队友拔刀相向！唯有在旅舍厨房生起暖火、饱餐一顿凝聚全队心意的团圆热食，才能彻底免疫它的心魔幻音！”',
        firstDiscoveryNoteZh: '从公会看板娘处获知四层半沉旅舍外噬梦夜魔琴师挑拨同伴心魔的威胁，以及围炉团圆饭的克制之法。',
        intertextWhenAfter: {
          saga_12_node_1_homestead_mandarin_duck_pot: '你拍了拍行囊里的金穗农庄冻豆腐与《鸳鸯锅帖》，艾莉西亚眼睛一亮：“太巧了！我这儿刚到了一罐铜砧牛油辣酱和晒干的海带芽，正好凑齐红白双汤！”',
          saga_12_node_3_sunken_inn_kitchen_reunion_diary: '你拿出四层厨房米拉手记里抄录的防魇香料配比，艾莉西亚立刻将其印成传单发给所有准备下四层的新手队伍。',
          saga_12_node_4_nightmare_lute_fiend_banishment: '听闻拨弦魇魔梅菲斯被你们吃饱火锅后一鼓作气斩断魔弦，艾莉西亚开心地免除了你们全月公会登记费！',
          saga_12_node_5_four_companions_hotpot_vigil: '灰星公会二楼食堂如今也仿照你们的故事推出了“四同伴团圆鸳鸯锅”套餐。'
        },
        choices: [
          {
            id: 'assemble_red_and_white_broth_pack',
            skill: '洞悉',
            dc: 11,
            label: '按四位同伴各自的故土口味配齐铜砧红汤料与清润菌菇白汤料',
            outcomeZh: '索林爱的猛辣牛油、瑟琳娜喜的清鲜松茸、卡伦念的北境咸肉与莱拉惯喝的草泽药膳一应俱全！',
            unlocksFlags: ['saga_12_hotpot_spices_packed']
          }
        ],
        rewards: { xp: 60, standing: { wayfarer_guild: 6 }, companionApproval: { kallen_oathbreaker: 5, serina_starash: 5, thorin_copperbeard: 5, lyra_cindercandle: 5 } }
      },
      {
        id: 'saga_12_node_3_sunken_inn_kitchen_reunion_diary',
        locationTitle: '地下迷宫四层-魔物美食安全营屋与半沉旅舍大厨房',
        domainType: 'subterranean',
        targetStratumFloor: 4,
        targetHouseArchetypeId: 'monster_gourmet_safe_camp_lodge',
        targetCityOrLandmarkId: 'anchor_mill_gorge',
        poeticClueHint: '迷宫第四层胡桃木案台留着芙兰的铸铁锅油脂保养录，隔壁半沉旅舍石灶上那口乌亮润泽的双格鸳鸯铁锅正静待后来者添炭开火。',
        orderHint: 3,
        dimension: 'subterranean_house_journal',
        title: '半沉旅舍的双格铁锅',
        locationId: 'anchor_mill_gorge',
        labyrinthFloor: 4,
        subterraneanHouseType: 'subterranean_wayfarer_inn_kitchen',
        bookId: 'book_67_subterranean_inn_last_reunion_hotpot_diary',
        npcId: 'npc_scribe_mira_legacy',
        npcName: '晨星先遣队书记官米拉的留笔',
        baseSceneZh: '迷宫第四层岩壁间半嵌着一栋保存完好的双层木石旅舍，推开大厨房厚木门，宽大石灶正中稳稳架着那口S形隔板双格铸铁鸳鸯锅；铜汤勺旁摆着《最后一顿团圆火锅手记》与一只封泥完好的青瓷底料坛。',
        dialogueZh: '手记最后一页字迹温暖如初：“致后来推开这扇厨房门的同行者：迷宫越深，黑夜越冷，人心底的悔恨越容易被暗域魔音趁虚而入。拍开这只青瓷坛吧——里头封着我们用百草与醇酒熬制的陈香红汤膏。无论你们来自哪座城邦、背负何种过往，围坐在这口锅前烫一筷子走路菇和宝箱怪蟹肉吧。吃过同一口铁锅饭的人，便是一辈子的家人了。”',
        firstDiscoveryNoteZh: '在迷宫四层半沉旅舍厨房寻获传奇双格鸳鸯铸铁锅、青瓷底料坛与前辈冒险团的感人手记。',
        intertextWhenAfter: {
          saga_12_node_1_homestead_mandarin_duck_pot: '索林低头查看铁锅耳底的铁匠钢印，果然正是金穗农庄格蕾塔大娘亡夫十年前亲手锻打的传家之作！',
          saga_12_node_2_gorge_spice_and_broth_gathering: '刚拍开青瓷坛封泥，浓郁椒麻醇香便压过了门外回廊隐约飘来的哀怨鲁特魔音——艾莉西亚提到的噬梦夜魔果然就在外头窥伺！',
          saga_12_node_4_nightmare_lute_fiend_banishment: '门外夜魔既除，石灶果木炭火烧得通红，红白两格高汤咕嘟咕嘟翻滚出幸福的白雾。',
          saga_12_node_5_four_companions_hotpot_vigil: '你们在米拉的手记后页郑重续写下本队的名字，并添满新熬的底料留给再下一代冒险者。'
        },
        choices: [
          {
            id: 'light_fruitwood_hearth_and_unseal_jar',
            skill: '求生',
            dc: 10,
            label: '生起无烟果木炭火，拍开十年陈酿青瓷底料坛注入鸳鸯双格铁锅',
            outcomeZh: '红汤艳若朝霞、清汤白似凝脂，霸道暖香瞬间驱散了四层回廊的阴寒湿气！',
            unlocksFlags: ['lore_saga12_reunion_hotpot_diary_read', 'saga_12_hearth_fire_lit']
          }
        ],
        rewards: { xp: 80, companionApproval: { kallen_oathbreaker: 7, serina_starash: 7, thorin_copperbeard: 7, lyra_cindercandle: 7 } }
      },
      {
        id: 'saga_12_node_4_nightmare_lute_fiend_banishment',
        locationTitle: '地下迷宫四层-半沉行旅驿站回廊冷雾厅',
        domainType: 'subterranean',
        targetStratumFloor: 4,
        targetHouseArchetypeId: 'subterranean_wayfarer_inn_kitchen',
        targetCityOrLandmarkId: 'anchor_mill_gorge',
        poeticClueHint: '拨弦魇魔借幽暗冷雾勾起众人旧创心魔，向石灶投入火蜥蜴炭核催沸红白鸳鸯双汤，以滚烫辛香的人间烟火驱散一切魅惑阴霾。',
        orderHint: 4,
        dimension: 'monster_relic_appraisal',
        title: '露台破幻斩断夜魔弦',
        locationId: 'anchor_mill_gorge',
        labyrinthFloor: 4,
        subterraneanHouseType: 'subterranean_wayfarer_inn_kitchen',
        bountyId: 'bounty_46_fourth_floor_nightmare_lute_fiend',
        monsterArchetype: 'nightmare_lute_fiend',
        relicId: 'trophy_reunion_mandarin_duck_ladle',
        npcId: 'npc_nightmare_lute_fiend',
        npcName: '拨弦魇魔梅菲斯',
        baseSceneZh: '旅舍外悬空石露台上，披着惨白幻雾的拨弦魇魔梅菲斯拨动骨制鲁特琴，企图在卡伦耳畔幻化灰旗营袍泽的指责、在瑟琳娜眼前投射坠毁浮空城的火光、在索林与莱拉心头勾起旧日悔恨！',
        dialogueZh: '然而厨房门帘一掀，滚烫浓郁的牛油茱萸与鲜甜蟹菇香气迎风扑面而来！卡伦握紧剑柄沉声冷笑：“我刚替莱拉捞起最后一块冻豆腐，哪有空听你这破琴挑拨！”索林哈哈大笑抡锤砸向音障，瑟琳娜与莱拉双法齐发直指魔琴共鸣箱！',
        firstDiscoveryNoteZh: '在四层半沉旅舍露台凭借同伴信任与烟火暖意一举击溃专攻心魔弱点的拨弦魇魔梅菲斯。',
        intertextWhenAfter: {
          saga_12_node_1_homestead_mandarin_duck_pot: '格蕾塔大娘送的农庄冻豆腐立了大功——热汤下肚心窝暖透，魇魔的冰冷耳语连半点涟漪都没掀起来！',
          saga_12_node_2_gorge_spice_and_broth_gathering: '正如艾莉西亚所料，噬梦夜魔遇上吃饱喝足、彼此交心的铁杆小队顿时束手无策！',
          saga_12_node_3_sunken_inn_kitchen_reunion_diary: '前辈米拉留下的百草辟邪红汤底料化作金红气血护盾，将幻音悉数弹回魇魔自身！',
          saga_12_node_5_four_companions_hotpot_vigil: '肃清露台蚊蝇后，锅里的宝箱怪蟹腿和走路菇正好煮到最鲜嫩的火候！'
        },
        choices: [
          {
            id: 'shatter_fiend_resonator_together',
            skill: '感知',
            dc: 12,
            label: '全队心意相通无视心魔幻象，合击震碎拨弦魇魔的骨琴共鸣箱',
            outcomeZh: '铮然脆响中魔弦尽断，魇魔灰飞烟灭，露台重归宁静星辉（岩顶萤石闪烁如星）！',
            unlocksFlags: ['bounty_bounty_46_fourth_floor_nightmare_lute_fiend_completed', 'saga_12_nightmare_banished']
          }
        ],
        rewards: { xp: 105, gold: 150, standing: { wayfarer_guild: 10 } }
      },
      {
        id: 'saga_12_node_5_four_companions_hotpot_vigil',
        locationTitle: '地下迷宫四层-半沉旅舍双格鸳鸯锅围炉席',
        domainType: 'subterranean',
        targetStratumFloor: 4,
        targetHouseArchetypeId: 'subterranean_wayfarer_inn_kitchen',
        targetCityOrLandmarkId: 'anchor_mill_gorge',
        poeticClueHint: '红汤翻腾火蜥蜴辣油、清汤慢煨走路菇鲜笋，与卡伦、瑟琳娜、索林和莱拉围坐四层石灶碰碗夜话，立下同锅共命的温暖誓约。',
        orderHint: 5,
        dimension: 'kingdom_or_neutral_finale',
        title: '四同伴围炉夜话同心',
        locationId: 'anchor_mill_gorge',
        labyrinthFloor: 4,
        subterraneanHouseType: 'subterranean_wayfarer_inn_kitchen',
        npcId: 'npc_four_companions_circle',
        npcName: '卡伦、瑟琳娜、索林与莱拉',
        baseSceneZh: '迷宫第四层半沉旅舍温暖如春的大厨房里，果木炭火映红了五张年轻而坚毅的脸庞。双格铸铁鸳鸯锅蒸汽氤氲，卡伦、瑟琳娜、索林与莱拉卸下沉重肩甲围桌而坐。',
        dialogueZh: '索林往红汤格里捞起一大勺麻辣鲜香的走路菇片，吹着胡子感慨铜砧老家冬夜锻炉边的烤麦酒；一贯清冷的瑟琳娜被辣得耳尖微红，悄悄把筷子伸向乳白清汤格里的宝箱怪雪蟹腿，轻声说起童年浮空学园云海上的第一场雪；莱拉微笑着替每人盛满润肺昆布热汤，谈起沉钟雾泽雨后初晴的钟声；连最沉默寡言的卡伦也罕见地露出温和笑意，在索林筷子底下稳准狠地抢走了最后一块吸饱高汤的金穗冻豆腐：“灰旗营的老规矩——抢到最后一块豆腐的人，明天负责走最前头替大伙儿挡箭。”笑声在百年地下厨房里久久回荡。',
        firstDiscoveryNoteZh: '在迷宫深处完成最温暖动人的四同伴鸳鸯火锅围炉夜话，全队好感度与心灵默契升至巅峰！',
        intertextWhenAfter: {
          saga_12_node_1_homestead_mandarin_duck_pot: '饭后索林细心地用猪油保养好双格铸铁锅，托信使给金穗农庄格蕾塔大娘捎去一封长长的平安感谢信。',
          saga_12_node_2_gorge_spice_and_broth_gathering: '你们留出一小罐熬好的复合高汤捎回碎石驿送给看板娘艾莉西亚尝鲜。',
          saga_12_node_3_sunken_inn_kitchen_reunion_diary: '你们在《团圆火锅手记》空白页郑重签下五人姓名，并将新封满香料牛油的青瓷坛留给下一支推门而入的冒险队。',
          saga_12_node_4_nightmare_lute_fiend_banishment: '经此同锅共命之夜，任何精神魅惑与恐慌心魔再也无法动摇你们小队分毫！'
        },
        choices: [
          {
            id: 'pledge_hotpot_fellowship_oath',
            skill: '表演',
            dc: 10,
            label: '举起盛满热汤的陶碗碰杯，立下“无论迷宫几层、事毕必回此锅前重聚”之约',
            outcomeZh: '全员好感度大幅跃升！解锁永久团队羁绊赐福“同锅共命”（全队豁免检定与士气恒久增强）！',
            unlocksFlags: ['saga_12_four_companions_campfire_hotpot_memories_completed', 'world_companions_hotpot_bond_eternal']
          }
        ],
        rewards: {
          xp: 160,
          gold: 140,
          standing: { wayfarer_guild: 12, sunken_bell_abbey: 8, border_wardens: 8 },
          companionApproval: {
            kallen_oathbreaker: 15,
            serina_starash: 15,
            thorin_copperbeard: 15,
            lyra_cindercandle: 15
          }
        }
      }
    ]
  }
]);

export const INTERCONNECTED_SAGA_BY_ID = Object.freeze(
  Object.fromEntries(INTERCONNECTED_SAGA_THREADS.map((thread) => [thread.id, thread]))
);

/**
 * V18 跨大陆群像因果故事线与乱序互文回响引擎
 * 支持从任意空间维度（地表酒馆传闻 / 官道偶遇 / 地下民居手记 / 魔物遗物鉴识 / 王都中立终局）
 * 以任意先后顺序触发节点，并实时生成与前序已体验节点严丝合缝的互文对白与世界状态演进。
 */
export class InterconnectedWorldSagaEngine {
  constructor({
    director = null,
    worldFlags = null,
    threads = INTERCONNECTED_SAGA_THREADS
  } = {}) {
    this.director = director || null;
    this._ownFlags = worldFlags || {};
    this.threads = threads;
    this.stepCounter = 0;

    this.threadProgress = new Map();
    for (const thread of this.threads) {
      this.threadProgress.set(thread.id, {
        threadId: thread.id,
        title: thread.title,
        status: 'undiscovered',
        visitedNodeOrder: [],
        nodeStates: Object.fromEntries(
          thread.nodes.map((n) => [
            n.id,
            {
              nodeId: n.id,
              orderHint: n.orderHint,
              dimension: n.dimension,
              visited: false,
              visitStep: null,
              chosenChoiceId: null,
              experiencedIntertextFrom: [],
              synthesizedDialogueZh: null
            }
          ])
        ),
        isOutOfOrderDiscovery: false,
        completedAtStep: null
      });
    }
  }

  get worldFlags() {
    if (this.director && this.director.worldFlags) {
      return this.director.worldFlags;
    }
    return this._ownFlags;
  }

  resolveThread(threadIdOrAlias) {
    if (threadIdOrAlias === null || threadIdOrAlias === undefined) return null;
    if (typeof threadIdOrAlias === 'number') {
      return this.threads.find((t) => t.index === threadIdOrAlias) || null;
    }
    const raw = String(threadIdOrAlias).trim();
    if (INTERCONNECTED_SAGA_BY_ID[raw]) return INTERCONNECTED_SAGA_BY_ID[raw];
    const numMatch = raw.match(/^saga_?0?(\d+)$/i);
    if (numMatch) {
      const idx = Number(numMatch[1]);
      const byIdx = this.threads.find((t) => t.index === idx);
      if (byIdx) return byIdx;
    }
    return (
      this.threads.find(
        (t) => t.id.startsWith(raw) || t.title.includes(raw)
      ) || null
    );
  }

  resolveNode(thread, nodeIdOrAlias) {
    if (!thread || !Array.isArray(thread.nodes)) return null;
    if (typeof nodeIdOrAlias === 'number') {
      return (
        thread.nodes.find((n) => n.orderHint === nodeIdOrAlias) ||
        thread.nodes[nodeIdOrAlias] ||
        null
      );
    }
    const raw = String(nodeIdOrAlias || '').trim();
    const exact = thread.nodes.find((n) => n.id === raw);
    if (exact) return exact;
    const hintMatch = raw.match(/^node_?(\d+)$/i);
    if (hintMatch) {
      const ord = Number(hintMatch[1]);
      const byOrd = thread.nodes.find((n) => n.orderHint === ord);
      if (byOrd) return byOrd;
    }
    return (
      thread.nodes.find(
        (n) =>
          n.dimension === raw ||
          n.id.includes(raw) ||
          n.bookId === raw ||
          n.bountyId === raw ||
          n.subterraneanHouseType === raw
      ) || null
    );
  }

  /**
   * 推进指定群像故事线的任意节点（支持正序、逆序、跳序触发，动态生成互文台词与世界状态标记）
   */
  advanceSagaNode(threadId, nodeId, choiceContext = {}) {
    const thread = this.resolveThread(threadId);
    if (!thread) {
      return { ok: false, reason: `未找到群像因果故事线：${threadId}` };
    }
    const node = this.resolveNode(thread, nodeId);
    if (!node) {
      return { ok: false, reason: `未在故事线 ${thread.id} 中找到节点：${nodeId}` };
    }

    const prog = this.threadProgress.get(thread.id);
    const nodeState = prog.nodeStates[node.id];
    const priorVisitedIds = prog.visitedNodeOrder.filter((id) => id !== node.id);

    this.stepCounter += 1;
    const isFirstVisitToNode = !nodeState.visited;

    // 1. 收集来自本故事线任意已体验前序/后序节点的动态互文回响
    const intertextualEchoes = [];
    const intertextMap = node.intertextWhenAfter || {};
    for (const priorId of priorVisitedIds) {
      const echoText = intertextMap[priorId];
      const priorNodeDef = thread.nodes.find((n) => n.id === priorId);
      if (echoText && echoText.trim().length > 0) {
        intertextualEchoes.push({
          fromNodeId: priorId,
          fromNodeTitle: priorNodeDef ? priorNodeDef.title : priorId,
          fromDimension: priorNodeDef ? priorNodeDef.dimension : 'unknown',
          wasReverseOrder: Boolean(priorNodeDef && priorNodeDef.orderHint > node.orderHint),
          echoTextZh: echoText
        });
      }
    }

    // 2. 收集跨故事线（Cross-Saga）共鸣回响
    const crossSagaEchoes = [];
    for (const link of thread.crossSagaLinks || []) {
      const sisterProg = this.threadProgress.get(link.targetSagaId);
      if (sisterProg && sisterProg.visitedNodeOrder.length > 0) {
        crossSagaEchoes.push({
          targetSagaId: link.targetSagaId,
          targetSagaTitle: sisterProg.title,
          sisterVisitedCount: sisterProg.visitedNodeOrder.length,
          resonanceTextZh: link.resonanceNoteZh
        });
      }
    }

    // 3. 解析玩家抉择与可选 D&D 5e 技能检定
    const choices = Array.isArray(node.choices) ? node.choices : [];
    const chosenChoice =
      choices.find((c) => c.id === choiceContext.choiceId) ||
      choices[0] ||
      null;

    let skillCheckResult = null;
    if (chosenChoice && chosenChoice.skill && choiceContext.activeUnit) {
      const roller = this.director ? this.director.roller : new DiceRoller('v18-saga');
      skillCheckResult = rollSkillCheck(
        choiceContext.activeUnit,
        chosenChoice.skill,
        chosenChoice.dc || 10,
        { roller }
      );
    }

    // 4. 更新节点访问序列与乱序判定
    if (isFirstVisitToNode) {
      nodeState.visited = true;
      nodeState.visitStep = this.stepCounter;
      prog.visitedNodeOrder.push(node.id);

      // 检测是否为非线性/乱序探索（例如先在迷宫地下民居读到手记 node_3，后回地面酒馆 node_1）
      for (let i = 1; i < prog.visitedNodeOrder.length; i += 1) {
        const prevDef = thread.nodes.find((n) => n.id === prog.visitedNodeOrder[i - 1]);
        const currDef = thread.nodes.find((n) => n.id === prog.visitedNodeOrder[i]);
        if (prevDef && currDef && currDef.orderHint < prevDef.orderHint) {
          prog.isOutOfOrderDiscovery = true;
        }
      }
      if (prog.visitedNodeOrder.length === 1 && node.orderHint > 1) {
        prog.isOutOfOrderDiscovery = true;
      }
    }

    nodeState.chosenChoiceId = chosenChoice ? chosenChoice.id : null;
    nodeState.experiencedIntertextFrom = intertextualEchoes.map((e) => e.fromNodeId);

    // 5. 合成高文学度完整叙事文本（基础场景 + NPC对白 + 乱序互文顿悟 + 抉择结果）
    const segments = [node.baseSceneZh, node.dialogueZh];
    if (priorVisitedIds.length === 0 && node.firstDiscoveryNoteZh) {
      segments.push(`【初见伏笔】${node.firstDiscoveryNoteZh}`);
    }
    for (const echo of intertextualEchoes) {
      const tag = echo.wasReverseOrder ? '【逆序印证回响】' : '【前尘伏线呼应】';
      segments.push(`${tag}${echo.echoTextZh}`);
    }
    for (const cross of crossSagaEchoes) {
      segments.push(`【跨卷群像共鸣】${cross.resonanceTextZh}`);
    }
    if (chosenChoice && chosenChoice.outcomeZh) {
      segments.push(`【抉择回响】${chosenChoice.outcomeZh}`);
    }
    const synthesizedDialogueZh = segments.filter(Boolean).join('\n');
    nodeState.synthesizedDialogueZh = synthesizedDialogueZh;

    // 6. 写入世界状态标记（同步触发 BooksRumorsAndBounties 动态传闻演进！）
    const flagsObj = this.worldFlags;
    const unlockedFlagsNow = [];
    const setFlag = (fl) => {
      if (fl) {
        flagsObj[fl] = true;
        if (!unlockedFlagsNow.includes(fl)) unlockedFlagsNow.push(fl);
      }
    };

    setFlag(`${node.id}_visited`);
    setFlag(`${thread.id}_started`);
    if (node.bookId && LORE_BOOK_BY_ID[node.bookId]?.unlocksWorldFlag) {
      setFlag(LORE_BOOK_BY_ID[node.bookId].unlocksWorldFlag);
    }
    if (node.bountyId) {
      setFlag(`bounty_${node.bountyId}_completed`);
    }
    if (chosenChoice && Array.isArray(chosenChoice.unlocksFlags)) {
      for (const fl of chosenChoice.unlocksFlags) setFlag(fl);
    }

    // 7. 结算故事线阶段状态与奖励
    const allVisited = thread.nodes.every((n) => prog.nodeStates[n.id].visited);
    if (allVisited || node.dimension === 'kingdom_or_neutral_finale') {
      if (allVisited) {
        prog.status = 'completed';
        prog.completedAtStep = prog.completedAtStep || this.stepCounter;
        setFlag(`${thread.id}_completed`);
      } else {
        prog.status = 'finale_reached_partial_echoes';
        setFlag(`${thread.id}_finale_witnessed`);
      }
    } else {
      prog.status = 'in_progress';
    }

    if (isFirstVisitToNode && this.director) {
      const rw = node.rewards || {};
      if (rw.standing && typeof rw.standing === 'object') {
        for (const [fid, delta] of Object.entries(rw.standing)) {
          this.director.factionStanding[fid] =
            (this.director.factionStanding[fid] || 0) + Number(delta);
          if (this.director.factionSimulator?.adjustMacroStanding) {
            this.director.factionSimulator.adjustMacroStanding(
              fid,
              Number(delta),
              `群像因果推进：${thread.title} - ${node.title}`
            );
          }
        }
      }
      if (rw.companionApproval && typeof rw.companionApproval === 'object') {
        for (const [cid, delta] of Object.entries(rw.companionApproval)) {
          if (this.director.companionApproval[cid] !== undefined) {
            this.director.companionApproval[cid] = Math.max(
              0,
              Math.min(100, this.director.companionApproval[cid] + Number(delta))
            );
          }
        }
      }
      if (choiceContext.activeUnit && rw.xp) {
        choiceContext.activeUnit.xp = (choiceContext.activeUnit.xp || 0) + Number(rw.xp);
      }
      this.director.journalLogs.push({
        icon: ICON_KEYS.SCROLL,
        title: `群像回响：${thread.title}（${node.title}）`,
        text:
          intertextualEchoes.length > 0
            ? intertextualEchoes[intertextualEchoes.length - 1].echoTextZh
            : node.firstDiscoveryNoteZh || node.dialogueZh
      });
    }

    // 8. 生成指向本故事线尚未探索节点的自然牵引线索
    const unvisitedNodes = thread.nodes.filter((n) => !prog.nodeStates[n.id].visited);
    const forwardHooksZh = unvisitedNodes.map(
      (n) => `待印证线索（${n.dimension}）：前往 ${n.locationId} 寻访【${n.title}】（${n.npcName}）`
    );

    return {
      ok: true,
      threadId: thread.id,
      threadTitle: thread.title,
      nodeId: node.id,
      nodeTitle: node.title,
      dimension: node.dimension,
      discoveryOrderIndex: prog.visitedNodeOrder.indexOf(node.id) + 1,
      totalNodesInThread: thread.nodes.length,
      isOutOfOrderDiscovery: prog.isOutOfOrderDiscovery,
      threadStatus: prog.status,
      chosenChoiceId: nodeState.chosenChoiceId,
      skillCheckResult,
      intertextualEchoes,
      crossSagaEchoes,
      dynamicIntertextEchoZh:
        intertextualEchoes.map((e) => e.echoTextZh).join(' ') ||
        node.firstDiscoveryNoteZh ||
        '',
      synthesizedDialogueZh,
      unlockedFlags: unlockedFlagsNow,
      forwardHooksZh
    };
  }

  /**
   * 查询任意地点（城镇/地下半沉民居类型）、NPC、书籍 ID、悬赏 ID 或魔物原型的实时群像呼应上下文
   */
  getEchoingContextForLocationOrNpc(targetId, options = {}) {
    const query = String(targetId || '').trim();
    if (!query) {
      return {
        ok: false,
        targetId: query,
        reason: 'targetId 不能为空',
        matchedThreads: [],
        matchingNodes: [],
        activeEchoes: []
      };
    }

    const matchedThreadIds = new Set();
    const matchingNodes = [];
    const activeEchoes = [];
    const linkedBookIds = new Set();
    const linkedBountyIds = new Set();

    for (const thread of this.threads) {
      const prog = this.threadProgress.get(thread.id);
      const visitedIds = prog ? prog.visitedNodeOrder : [];

      const threadMatchesRegionOrAsset =
        thread.id === query ||
        thread.regionsSpanned.includes(query) ||
        thread.linkedBookIds.includes(query) ||
        thread.linkedBountyIds.includes(query) ||
        thread.linkedSubterraneanHouseTypes.includes(query);

      if (threadMatchesRegionOrAsset) {
        matchedThreadIds.add(thread.id);
      }

      for (const node of thread.nodes) {
        const nodeMatches =
          node.id === query ||
          node.locationId === query ||
          node.targetCityOrLandmarkId === query ||
          node.subterraneanHouseType === query ||
          node.targetHouseArchetypeId === query ||
          node.npcId === query ||
          (node.npcName && node.npcName.includes(query)) ||
          node.bookId === query ||
          node.bountyId === query ||
          node.monsterArchetype === query ||
          node.relicId === query;

        if (nodeMatches || (options.includeAllThreadNodes && threadMatchesRegionOrAsset)) {
          matchedThreadIds.add(thread.id);
          const nState = prog.nodeStates[node.id];
          if (node.bookId) linkedBookIds.add(node.bookId);
          if (node.bountyId) linkedBountyIds.add(node.bountyId);

          // 计算在此地点/NPC 处，基于玩家已访问过的其他节点可立即触发的互文台词
          const availableEchoesHere = [];
          for (const vId of visitedIds) {
            if (vId !== node.id && node.intertextWhenAfter && node.intertextWhenAfter[vId]) {
              availableEchoesHere.push({
                fromVisitedNodeId: vId,
                toTargetNodeId: node.id,
                threadId: thread.id,
                threadTitle: thread.title,
                npcName: node.npcName,
                echoTextZh: node.intertextWhenAfter[vId]
              });
            }
          }

          for (const ae of availableEchoesHere) {
            activeEchoes.push(ae);
          }

          matchingNodes.push({
            threadId: thread.id,
            threadTitle: thread.title,
            nodeId: node.id,
            nodeTitle: node.title,
            dimension: node.dimension,
            locationId: node.locationId,
            locationTitle: node.locationTitle,
            domainType: node.domainType,
            targetStratumFloor: node.targetStratumFloor,
            targetHouseArchetypeId: node.targetHouseArchetypeId,
            targetCityOrLandmarkId: node.targetCityOrLandmarkId,
            poeticClueHint: node.poeticClueHint,
            subterraneanHouseType: node.subterraneanHouseType || null,
            npcId: node.npcId,
            npcName: node.npcName,
            visited: Boolean(nState?.visited),
            visitStep: nState?.visitStep || null,
            readyIntertextCount: availableEchoesHere.length,
            previewDialogueZh:
              availableEchoesHere.length > 0
                ? availableEchoesHere[availableEchoesHere.length - 1].echoTextZh
                : node.dialogueZh
          });
        }
      }

      if (matchedThreadIds.has(thread.id)) {
        for (const bid of thread.linkedBookIds) linkedBookIds.add(bid);
        for (const btid of thread.linkedBountyIds) linkedBountyIds.add(btid);
      }
    }

    // 若 targetId 为酒馆传闻聚落，附带基于当前 worldFlags 动态演进后的酒馆传闻
    let evolvedRumors = [];
    if (TAVERN_RUMORS_BY_REGION[query]) {
      const tempLoreMgr = new LoreAndBountyManager({ worldFlags: this.worldFlags });
      evolvedRumors = tempLoreMgr.getRumorsForSettlement(query);
    }

    const subterraneanHouseMeta = SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES[query] || null;
    const linkedBooks = [...linkedBookIds]
      .map((id) => LORE_BOOK_BY_ID[id])
      .filter(Boolean)
      .map((b) => ({
        id: b.id,
        title: b.title,
        sagaThreadId: b.sagaThreadId || null,
        foundInSubterraneanHouseType: b.foundInSubterraneanHouseType || null
      }));
    const linkedBounties = [...linkedBountyIds]
      .map((id) => BOUNTY_CONTRACT_BY_ID[id])
      .filter(Boolean)
      .map((bt) => ({
        id: bt.id,
        title: bt.title,
        targetName: bt.targetName,
        targetArchetype: bt.targetArchetype
      }));

    const recommendedNextNode =
      matchingNodes.find((n) => !n.visited && n.readyIntertextCount > 0) ||
      matchingNodes.find((n) => !n.visited) ||
      matchingNodes[0] ||
      null;

    return {
      ok: matchedThreadIds.size > 0 || evolvedRumors.length > 0 || Boolean(subterraneanHouseMeta),
      targetId: query,
      subterraneanHouseMeta,
      matchedThreads: [...matchedThreadIds].map((tid) => {
        const prog = this.threadProgress.get(tid);
        const def = INTERCONNECTED_SAGA_BY_ID[tid];
        return {
          threadId: tid,
          title: def.title,
          subtitle: def.subtitle,
          status: prog.status,
          visitedCount: prog.visitedNodeOrder.length,
          totalNodes: def.nodes.length,
          isOutOfOrderDiscovery: prog.isOutOfOrderDiscovery
        };
      }),
      matchingNodes,
      activeEchoes,
      linkedBooks,
      linkedBounties,
      evolvedRumors,
      recommendedNextNode
    };
  }

  /**
   * 导出全量 12 条群像故事线因果图谱快照（含节点状态、发现顺序、互文有向边与跨卷共鸣边）
   */
  getSagaGraphSnapshot() {
    let discoveredNodeCount = 0;
    let completedThreadCount = 0;
    const outOfOrderThreadIds = [];
    const threadsSnapshot = [];
    const intertextualEdges = [];
    const crossSagaEdges = [];

    for (const thread of this.threads) {
      const prog = this.threadProgress.get(thread.id);
      discoveredNodeCount += prog.visitedNodeOrder.length;
      if (prog.status === 'completed') completedThreadCount += 1;
      if (prog.isOutOfOrderDiscovery) outOfOrderThreadIds.push(thread.id);

      for (let i = 1; i < prog.visitedNodeOrder.length; i += 1) {
        const fromId = prog.visitedNodeOrder[i - 1];
        const toId = prog.visitedNodeOrder[i];
        intertextualEdges.push({
          threadId: thread.id,
          fromNodeId: fromId,
          toNodeId: toId,
          edgeType: 'player_discovery_path'
        });
      }

      for (const link of thread.crossSagaLinks || []) {
        crossSagaEdges.push({
          fromSagaId: thread.id,
          toSagaId: link.targetSagaId,
          resonanceNoteZh: link.resonanceNoteZh
        });
      }

      threadsSnapshot.push({
        threadId: thread.id,
        index: thread.index,
        title: thread.title,
        subtitle: thread.subtitle,
        status: prog.status,
        isOutOfOrderDiscovery: prog.isOutOfOrderDiscovery,
        visitedNodeOrder: [...prog.visitedNodeOrder],
        visitedCount: prog.visitedNodeOrder.length,
        totalNodes: thread.nodes.length,
        linkedBookIds: [...thread.linkedBookIds],
        linkedBountyIds: [...thread.linkedBountyIds],
        linkedSubterraneanHouseTypes: [...thread.linkedSubterraneanHouseTypes],
        nodes: thread.nodes.map((n) => ({
          nodeId: n.id,
          orderHint: n.orderHint,
          dimension: n.dimension,
          title: n.title,
          locationId: n.locationId,
          locationTitle: n.locationTitle,
          domainType: n.domainType,
          targetStratumFloor: n.targetStratumFloor,
          targetHouseArchetypeId: n.targetHouseArchetypeId,
          targetCityOrLandmarkId: n.targetCityOrLandmarkId,
          poeticClueHint: n.poeticClueHint,
          subterraneanHouseType: n.subterraneanHouseType || null,
          npcId: n.npcId,
          npcName: n.npcName,
          visited: prog.nodeStates[n.id].visited,
          visitStep: prog.nodeStates[n.id].visitStep,
          chosenChoiceId: prog.nodeStates[n.id].chosenChoiceId,
          experiencedIntertextFrom: [...prog.nodeStates[n.id].experiencedIntertextFrom]
        }))
      });
    }

    return {
      totalThreads: this.threads.length,
      totalNodes: this.threads.reduce((acc, t) => acc + t.nodes.length, 0),
      completedThreadCount,
      discoveredNodeCount,
      outOfOrderThreadIds,
      stepCounter: this.stepCounter,
      threads: threadsSnapshot,
      intertextualEdges,
      crossSagaEdges
    };
  }

  hydrateSagaSnapshot(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object' || !Array.isArray(snapshot.threads)) {
      return this;
    }
    this.stepCounter = Number(snapshot.stepCounter) || this.stepCounter;
    for (const tSnap of snapshot.threads) {
      const prog = this.threadProgress.get(tSnap.threadId);
      if (!prog) continue;
      prog.status = tSnap.status || prog.status;
      prog.isOutOfOrderDiscovery = Boolean(tSnap.isOutOfOrderDiscovery);
      if (Array.isArray(tSnap.visitedNodeOrder)) {
        prog.visitedNodeOrder = [...tSnap.visitedNodeOrder];
      }
      for (const nSnap of tSnap.nodes || []) {
        const ns = prog.nodeStates[nSnap.nodeId];
        if (!ns) continue;
        ns.visited = Boolean(nSnap.visited);
        ns.visitStep = nSnap.visitStep ?? ns.visitStep;
        ns.chosenChoiceId = nSnap.chosenChoiceId ?? ns.chosenChoiceId;
        if (Array.isArray(nSnap.experiencedIntertextFrom)) {
          ns.experiencedIntertextFrom = [...nSnap.experiencedIntertextFrom];
        }
      }
    }
    return this;
  }

  /**
   * 判定指定节点在当前引擎状态与传入 worldFlags 下是否已解开/探访
   */
  _isSagaNodeResolved(thread, node, worldFlagsOverride = null) {
    const prog = this.threadProgress.get(thread.id);
    const usePureExternalOverride =
      worldFlagsOverride !== null &&
      worldFlagsOverride !== undefined &&
      typeof worldFlagsOverride === 'object' &&
      worldFlagsOverride.__strictOverride === true;

    if (!usePureExternalOverride && prog && prog.nodeStates[node.id]?.visited) {
      return true;
    }

    const mergedFlags = usePureExternalOverride
      ? worldFlagsOverride
      : {
          ...(this.worldFlags || {}),
          ...(worldFlagsOverride && typeof worldFlagsOverride === 'object' ? worldFlagsOverride : {})
        };

    if (mergedFlags[`${node.id}_visited`] || mergedFlags[`${thread.id}_completed`]) {
      return true;
    }
    if (node.bookId && LORE_BOOK_BY_ID[node.bookId]?.unlocksWorldFlag) {
      if (mergedFlags[LORE_BOOK_BY_ID[node.bookId].unlocksWorldFlag]) {
        return true;
      }
    }
    for (const journalId of SUBTERRANEAN_RESIDENT_JOURNAL_IDS) {
      const jBook = LORE_BOOK_BY_ID[journalId];
      if (jBook && jBook.sagaNodeId === node.id && jBook.unlocksWorldFlag && mergedFlags[jBook.unlocksWorldFlag]) {
        return true;
      }
    }
    for (const ch of node.choices || []) {
      if (Array.isArray(ch.unlocksFlags) && ch.unlocksFlags.some((fl) => Boolean(mergedFlags[fl]))) {
        return true;
      }
    }
    return false;
  }

  /**
   * 《未解草蛇灰线寻踪罗盘》单线寻踪：返回指定群像长歌当前下一处尚未解开的线索方位、层数、关联民居与诗意寻踪提示
   */
  getNextUnresolvedClueBreadcrumb(threadId, worldFlags = null) {
    const thread = this.resolveThread(threadId);
    if (!thread) {
      return {
        ok: false,
        threadId: String(threadId || ''),
        reason: `未找到群像因果长歌：${threadId}`
      };
    }

    const mergedFlags = {
      ...(this.worldFlags || {}),
      ...(worldFlags && typeof worldFlags === 'object' ? worldFlags : {})
    };

    const sortedNodes = [...thread.nodes].sort((a, b) => a.orderHint - b.orderHint);
    const resolvedNodes = [];
    const unresolvedNodes = [];

    for (const node of sortedNodes) {
      if (this._isSagaNodeResolved(thread, node, worldFlags)) {
        resolvedNodes.push(node);
      } else {
        unresolvedNodes.push(node);
      }
    }

    // 若玩家已乱序解锁部分节点，优先推荐与已解锁节点存在互文回响的未解节点，否则按叙事序推荐首个未解节点
    const resolvedIdSet = new Set(resolvedNodes.map((n) => n.id));
    let nextNode = null;
    if (unresolvedNodes.length > 0) {
      if (resolvedNodes.length > 0) {
        nextNode =
          unresolvedNodes.find((cand) =>
            Object.keys(cand.intertextWhenAfter || {}).some((k) => resolvedIdSet.has(k))
          ) || unresolvedNodes[0];
      } else {
        nextNode = unresolvedNodes[0];
      }
    }

    const fallbackAnchorNode = sortedNodes[sortedNodes.length - 1];
    const activeNode = nextNode || fallbackAnchorNode;
    const isCompleted = unresolvedNodes.length === 0;

    let status = 'undiscovered';
    if (isCompleted) {
      status = 'completed';
    } else if (resolvedNodes.length > 0) {
      const finaleResolved = resolvedNodes.some((n) => n.dimension === 'kingdom_or_neutral_finale');
      status = finaleResolved ? 'finale_reached_partial_echoes' : 'in_progress';
    }

    const linkedResidentJournals = SUBTERRANEAN_RESIDENT_JOURNAL_IDS.map((id) => LORE_BOOK_BY_ID[id]).filter(
      (b) =>
        b &&
        (b.sagaThreadId === thread.id ||
          (Array.isArray(b.secondarySagaThreadIds) && b.secondarySagaThreadIds.includes(thread.id)))
    );

    const unlockedResidentJournalIds = linkedResidentJournals
      .filter(
        (b) =>
          Boolean(mergedFlags[b.unlocksWorldFlag]) ||
          Boolean(mergedFlags[`book_ecology_insight_${b.id}_unlocked`])
      )
      .map((b) => b.id);

    const houseMeta = SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES[activeNode.targetHouseArchetypeId] || null;

    return {
      ok: true,
      threadId: thread.id,
      threadIndex: thread.index,
      threadTitle: thread.title,
      subtitle: thread.subtitle,
      status,
      isCompleted,
      resolvedCount: resolvedNodes.length,
      unresolvedCount: unresolvedNodes.length,
      totalNodes: sortedNodes.length,
      completionRatio: Number((resolvedNodes.length / Math.max(1, sortedNodes.length)).toFixed(2)),
      resolvedNodeIds: resolvedNodes.map((n) => n.id),
      unresolvedNodeIds: unresolvedNodes.map((n) => n.id),
      nextNodeId: nextNode ? nextNode.id : null,
      nextNodeTitle: nextNode ? nextNode.title : '全卷草蛇灰线已圆满合拢',
      nextNodeOrderHint: nextNode ? nextNode.orderHint : null,
      dimension: nextNode ? nextNode.dimension : 'completed',
      npcId: nextNode ? nextNode.npcId : fallbackAnchorNode.npcId,
      npcName: nextNode ? nextNode.npcName : fallbackAnchorNode.npcName,
      locationTitle: activeNode.locationTitle,
      domainType: activeNode.domainType,
      targetStratumFloor: activeNode.targetStratumFloor,
      targetHouseArchetypeId: activeNode.targetHouseArchetypeId,
      targetHouseNameZh: houseMeta ? houseMeta.nameZh : activeNode.targetHouseArchetypeId,
      targetCityOrLandmarkId: activeNode.targetCityOrLandmarkId,
      poeticClueHint: nextNode
        ? nextNode.poeticClueHint
        : `${thread.title}五处跨越地表与迷宫深层的伏线皆已印证合拢，昔年回响尽归圆满。`,
      mapJumpTarget: {
        domainType: activeNode.domainType,
        locationTitle: activeNode.locationTitle,
        targetCityOrLandmarkId: activeNode.targetCityOrLandmarkId,
        targetStratumFloor: activeNode.targetStratumFloor,
        targetHouseArchetypeId: activeNode.targetHouseArchetypeId
      },
      linkedResidentJournalIds: linkedResidentJournals.map((b) => b.id),
      unlockedResidentJournalIds
    };
  }

  /**
   * 《未解草蛇灰线寻踪罗盘》全卷织锦总览：汇总全部 12 条因果长歌（60 节点）与 10 卷地下民居手记的解谜进度及下一步寻踪坐标
   */
  getAllSagaTapestrySummary(worldFlags = null) {
    const mergedFlags = {
      ...(this.worldFlags || {}),
      ...(worldFlags && typeof worldFlags === 'object' ? worldFlags : {})
    };

    let resolvedNodesCount = 0;
    let totalNodes = 0;
    let completedThreadsCount = 0;
    let inProgressThreadsCount = 0;
    let undiscoveredThreadsCount = 0;

    const threadsSummary = [];
    const activeBreadcrumbs = [];

    for (const thread of this.threads) {
      const prog = this.threadProgress.get(thread.id);
      const breadcrumb = this.getNextUnresolvedClueBreadcrumb(thread.id, worldFlags);
      totalNodes += breadcrumb.totalNodes;
      resolvedNodesCount += breadcrumb.resolvedCount;

      if (breadcrumb.isCompleted) {
        completedThreadsCount += 1;
      } else if (breadcrumb.resolvedCount > 0) {
        inProgressThreadsCount += 1;
        activeBreadcrumbs.push(breadcrumb);
      } else {
        undiscoveredThreadsCount += 1;
        activeBreadcrumbs.push(breadcrumb);
      }

      threadsSummary.push({
        threadId: thread.id,
        index: thread.index,
        title: thread.title,
        subtitle: thread.subtitle,
        toneTags: [...thread.toneTags],
        status: breadcrumb.status,
        isCompleted: breadcrumb.isCompleted,
        isOutOfOrderDiscovery: Boolean(prog?.isOutOfOrderDiscovery),
        resolvedCount: breadcrumb.resolvedCount,
        unresolvedCount: breadcrumb.unresolvedCount,
        totalNodes: breadcrumb.totalNodes,
        completionRatio: breadcrumb.completionRatio,
        resolvedNodeIds: breadcrumb.resolvedNodeIds,
        unresolvedNodeIds: breadcrumb.unresolvedNodeIds,
        linkedBookIds: [...thread.linkedBookIds],
        linkedBountyIds: [...thread.linkedBountyIds],
        linkedSubterraneanHouseTypes: [...thread.linkedSubterraneanHouseTypes],
        linkedResidentJournalIds: breadcrumb.linkedResidentJournalIds,
        unlockedResidentJournalIds: breadcrumb.unlockedResidentJournalIds,
        nextBreadcrumb: breadcrumb,
        nodes: thread.nodes.map((n) => ({
          nodeId: n.id,
          orderHint: n.orderHint,
          title: n.title,
          dimension: n.dimension,
          resolved: breadcrumb.resolvedNodeIds.includes(n.id),
          npcId: n.npcId,
          npcName: n.npcName,
          locationTitle: n.locationTitle,
          domainType: n.domainType,
          targetStratumFloor: n.targetStratumFloor,
          targetHouseArchetypeId: n.targetHouseArchetypeId,
          targetCityOrLandmarkId: n.targetCityOrLandmarkId,
          poeticClueHint: n.poeticClueHint
        }))
      });
    }

    const subterraneanJournals = SUBTERRANEAN_RESIDENT_JOURNAL_IDS.map((id) => {
      const book = LORE_BOOK_BY_ID[id];
      const unlocked =
        Boolean(mergedFlags[book.unlocksWorldFlag]) ||
        Boolean(mergedFlags[`book_ecology_insight_${book.id}_unlocked`]);
      return {
        bookId: book.id,
        title: book.title,
        foundInSubterraneanHouseType: book.foundInSubterraneanHouseType,
        targetStratumFloor: book.targetStratumFloor,
        sagaThreadId: book.sagaThreadId,
        secondarySagaThreadIds: [...(book.secondarySagaThreadIds || [])],
        unlocked
      };
    });

    const unlockedResidentJournalCount = subterraneanJournals.filter((j) => j.unlocked).length;

    return {
      ok: true,
      compassTitleZh: '《未解草蛇灰线寻踪罗盘》',
      totalThreads: this.threads.length,
      totalNodes,
      resolvedNodesCount,
      unresolvedNodesCount: totalNodes - resolvedNodesCount,
      completedThreadsCount,
      inProgressThreadsCount,
      undiscoveredThreadsCount,
      overallCompletionRatio: Number((resolvedNodesCount / Math.max(1, totalNodes)).toFixed(3)),
      totalLoreBooksCount: LORE_BOOKS_AND_LETTERS.length,
      subterraneanResidentJournalCount: subterraneanJournals.length,
      unlockedResidentJournalCount,
      subterraneanJournals,
      activeBreadcrumbs,
      threads: threadsSummary
    };
  }
}

/**
 * 独立便捷寻踪函数：支持传入 worldFlags 字典或 InterconnectedWorldSagaEngine / NarrativeDirector 实例
 */
export function getNextUnresolvedClueBreadcrumb(threadId, worldFlagsOrEngine = {}) {
  if (
    worldFlagsOrEngine &&
    typeof worldFlagsOrEngine === 'object' &&
    typeof worldFlagsOrEngine.getNextUnresolvedClueBreadcrumb === 'function'
  ) {
    return worldFlagsOrEngine.getNextUnresolvedClueBreadcrumb(threadId);
  }
  const engine = new InterconnectedWorldSagaEngine({
    worldFlags: worldFlagsOrEngine && typeof worldFlagsOrEngine === 'object' ? worldFlagsOrEngine : {}
  });
  return engine.getNextUnresolvedClueBreadcrumb(threadId, worldFlagsOrEngine);
}

/**
 * 独立便捷织锦总览函数：支持传入 worldFlags 字典或 InterconnectedWorldSagaEngine / NarrativeDirector 实例
 */
export function getAllSagaTapestrySummary(worldFlagsOrEngine = {}) {
  if (
    worldFlagsOrEngine &&
    typeof worldFlagsOrEngine === 'object' &&
    typeof worldFlagsOrEngine.getAllSagaTapestrySummary === 'function'
  ) {
    return worldFlagsOrEngine.getAllSagaTapestrySummary();
  }
  const engine = new InterconnectedWorldSagaEngine({
    worldFlags: worldFlagsOrEngine && typeof worldFlagsOrEngine === 'object' ? worldFlagsOrEngine : {}
  });
  return engine.getAllSagaTapestrySummary(worldFlagsOrEngine);
}

/**
 * V19 R9-10: Qualitative Hidden-Affinity Demeanor Bands & Mortal-Trade / Underlands Emergent Commissions
 * Strictly evaluates internal affinity/rapport qualitatively without exposing any concrete score or percentage.
 */
export const V19_QUALITATIVE_BOND_BANDS = Object.freeze({
  passing_stranger: Object.freeze({
    id: 'passing_stranger',
    rank: 0,
    labelZh: '萍水初逢',
    demeanorCueZh: '礼貌颔首而留有分寸，言谈仅止于市井风物'
  }),
  nodding_neighbor: Object.freeze({
    id: 'nodding_neighbor',
    rank: 1,
    labelZh: '点头街坊',
    demeanorCueZh: '远远望见便笑着招呼，愿意托付寻常邻里杂务'
  }),
  trusted_confidant: Object.freeze({
    id: 'trusted_confidant',
    rank: 2,
    labelZh: '莫逆知交',
    demeanorCueZh: '推门即奉热茶陈酿，肯将压箱秘方与私密心事相托'
  }),
  sworn_kinship: Object.freeze({
    id: 'sworn_kinship',
    rank: 3,
    labelZh: '生死同袍',
    demeanorCueZh: '无需多言便可以后背相托，风雪夜亦为你留灯守门'
  })
});

export const V19_QUALITATIVE_BOND_ORDER = Object.freeze([
  'passing_stranger',
  'nodding_neighbor',
  'trusted_confidant',
  'sworn_kinship'
]);

export function evaluateQualitativeBondBand(internalScore = 50, scale = '0_to_100') {
  if (typeof internalScore === 'string' && V19_QUALITATIVE_BOND_BANDS[internalScore]) {
    return V19_QUALITATIVE_BOND_BANDS[internalScore];
  }
  const num = Number.isFinite(Number(internalScore)) ? Number(internalScore) : (scale === 'signed_standing' ? 0 : 50);
  const normalized = scale === 'signed_standing' ? Math.max(0, Math.min(100, Math.round((num + 40) * 0.85))) : num;
  if (normalized >= 80) return V19_QUALITATIVE_BOND_BANDS.sworn_kinship;
  if (normalized >= 62) return V19_QUALITATIVE_BOND_BANDS.trusted_confidant;
  if (normalized >= 42) return V19_QUALITATIVE_BOND_BANDS.nodding_neighbor;
  return V19_QUALITATIVE_BOND_BANDS.passing_stranger;
}

export const V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS = Object.freeze([
  Object.freeze({
    id: 'comm_v19_01_royal_couture_36_dyes',
    vocationKey: 'couture_dyemaster_grandmaster',
    title: '王廷春典锦绣染册',
    uiCardSummaryZh: '受织锦司暗托调配草木华服，以手纺新裁定鼎春典风尚。',
    giverNpcZh: '王都尚衣织造女官克拉拉',
    settlementId: 'kingdom_crowncrag_east',
    requiredBondBand: 'nodding_neighbor',
    bondDomain: 'artisan_couture',
    triggerConditionSummaryZh: '曾亲手纺纱裁衣或调配多色天然植物染缸，获街坊匠师青眼相看',
    hookSceneZh:
      '尚衣坊檐下晾满茜草与蓼蓝新绸。女官克拉拉见你衣襟针脚匀净、草木固色温润不褪，便屏退左右低声相请：春典在即，可否以诸邦形制合裁一袭冠绝王都的礼服？',
    rewardGold: 135,
    rewardItemIds: Object.freeze([
      'tailor_36_color_dye_kit',
      'silk_traveler_cloak_dyed',
      'hat_sunspire_velvet_cavalier'
    ]),
    setsWorldFlags: Object.freeze(['v19_couture_dyemaster_fulfilled', 'v19_royal_fashion_trendsetter']),
    approaches: Object.freeze([
      Object.freeze({
        id: 'blend_36_botanical_mordants',
        label: '以三十六色天然草木媒染叠织晨辉与翠林纹样',
        skill: '巧手',
        dc: 12,
        successOutcomeZh: '茜草绯、石榴红与银叶青在精纺绸缎上层层晕染，春典百官望见新装无不倾倒，王都衣冠风尚自此焕然一新。',
        failOutcomeZh: '阴雨潮气令头道媒染微有晕边，好在你及时补缀金穗滚边救回成衣，克拉拉仍欣然奉上全套固色染匣。'
      }),
      Object.freeze({
        id: 'weave_multicultural_silhouette',
        label: '融汇游牧披风、矮人铜扣与王廷立领剪裁新风',
        skill: '游说',
        dc: 13,
        successOutcomeZh: '你讲述诸邦行旅见闻赋予衣冠生气，原本拘泥旧制的礼官亦颔首称善，诸城绣坊纷纷摹仿你的裁衣谱系。',
        failOutcomeZh: '老礼官对异邦剪裁略存微词，但年轻骑士与吟游艺人争相订制，令你的锦衣名号在坊间不胫而走。'
      })
    ])
  }),
  Object.freeze({
    id: 'comm_v19_02_rainproof_hearth_vintage_feast',
    vocationKey: 'four_seas_gourmet_vintner_proprietor',
    title: '暖檐夜雨百味开坛宴',
    uiCardSummaryZh: '防雨酒楼夜宴老客与街坊，呈橡木陈酿与松露炙鹿暖透寒宵。',
    giverNpcZh: '河畔老酒客与受邀看店街坊',
    settlementId: 'anchor_mill_gorge',
    requiredBondBand: 'trusted_confidant',
    bondDomain: 'leased_hearth_patrons',
    triggerConditionSummaryZh: '租赁并修缮防雨店铺，亲手摆盘佳肴或窖藏橡木桶陈酿，与街坊结下深厚情谊',
    hookSceneZh:
      '秋雨敲打你新修好的严密青瓦屋檐，屋内滴水不漏、炭火正旺。蜷在壁炉边的爱宠轻轻摇尾，几位冒雨赶来的老熟客笑着叩响樟木吧台，盼你启开窖藏橡木桶，办一场岁晚百味暖宴。',
    rewardGold: 145,
    rewardItemIds: Object.freeze([
      'recipe_04_starfall_truffle_seared_venison',
      'tavern_oak_bartender_bar',
      'wild_forest_honey_jar'
    ]),
    setsWorldFlags: Object.freeze(['v19_gourmet_vintner_hall_fulfilled', 'v19_shop_leased', 'v19_courtyard_hearth_lit']),
    approaches: Object.freeze([
      Object.freeze({
        id: 'plate_multi_course_oak_vintage_banquet',
        label: '启封橡木桶陈年佳酿，配白瓷铜盘呈上四海热馔',
        skill: '洞悉',
        dc: 12,
        successOutcomeZh: '琥珀酒液映着暖橘灯火，松露鹿排与鲜汤热气氤氲，满堂宾客举杯欢谈直至雨歇，你的酒楼自此名扬四海。',
        failOutcomeZh: '一桶新酿醒酒略迟，你顺手以林间野蜂蜜温成热甜酒佐餐，宾客反赞别有风味，笑语盈盈散去。'
      }),
      Object.freeze({
        id: 'share_homestead_hearth_with_wayfarers',
        label: '请看店伙计添柴加座，免费向避雨行商奉上热汤',
        skill: '生存',
        dc: 11,
        successOutcomeZh: '湿冷商队喝下滚烫浓汤后千恩万谢，不出半月，整条南北商道都在传颂这间防雨暖楼与炉畔灵宠的温情。',
        failOutcomeZh: '夜雨客涌险些坐满过道，伙计们忙中添凳分羹，喧闹烟火气反倒令老街坊倍感亲切。'
      })
    ])
  }),
  Object.freeze({
    id: 'comm_v19_03_caravel_spruce_and_sunken_chart',
    vocationKey: 'pelagic_caravel_captain',
    title: '外海八岛海风云杉与沉船星图',
    uiCardSummaryZh: '掌卡拉维尔帆船赴外海孤礁，寻访海风云杉与古船遗珍。',
    giverNpcZh: '灰港老船匠霍克与领航员海伦',
    settlementId: 'kingdom_greyharbor_south',
    requiredBondBand: 'nodding_neighbor',
    bondDomain: 'pelagic_mariners',
    triggerConditionSummaryZh: '曾扬帆出海探访外海岛屿或与海港船匠熟稔往来',
    hookSceneZh:
      '防波堤外白浪拍岸，老船匠霍克将一卷盐渍羊皮海图摊在缆桩上。外海风暴刚退，孤岛崖顶的千年海风云杉与古商船沉没环礁重现天日，唯独缺一位敢迎长风掌舵卡拉维尔帆船的船长。',
    rewardGold: 165,
    rewardItemIds: Object.freeze([
      'vessel_charter_twin_mast_armed_caravel',
      'item_ancient_nautical_star_chart',
      'maritime_brine_gilded_spice_chest'
    ]),
    setsWorldFlags: Object.freeze(['v19_pelagic_caravel_eight_islands_fulfilled', 'v19_eight_islands_charted', 'whale_migration_lane_sailed']),
    approaches: Object.freeze([
      Object.freeze({
        id: 'ride_tradewind_across_eight_isles',
        label: '借六分仪校准季风洋流，顺巨鲸航道巡航八岛',
        skill: '生存',
        dc: 13,
        successOutcomeZh: '双桅横帆满鼓海风，你精准避开暗礁漩涡，载回纹理致密的海风云杉良材与沉船金纹香料匣，灰港群鸥齐鸣相迎。',
        failOutcomeZh: '横风骤起擦伤一段侧舷，你凭沉稳舵术稳住船身泊入背风湾，依旧平安带回了古海图与沉船遗珍。'
      }),
      Object.freeze({
        id: 'salvage_sunken_galleon_antiquities',
        label: '趁退潮潜入环礁浅湾，打捞古商船密封铜匣',
        skill: '运动',
        dc: 13,
        successOutcomeZh: '你在珊瑚丛中起出蜡封完好的古航海星图与香料木箱，更伐得耐腐海风云杉替座舰加固龙骨。',
        failOutcomeZh: '暗涌湍急不便久留，你果断先取主舱星图与首箱香料返航，老船匠连赞老成持重。'
      })
    ])
  }),
  Object.freeze({
    id: 'comm_v19_04_twelve_instruments_96_towns_ballad',
    vocationKey: 'celestial_wandering_bard_virtuoso',
    title: '十二乐器与九十六城风谣采风',
    uiCardSummaryZh: '携云杉琴笛巡演城邦渔港，将民间海歌谱成传世新曲。',
    giverNpcZh: '游吟歌姬罗蕾莱与制琴师安东',
    settlementId: 'neutral_enclave_concord_hub',
    requiredBondBand: 'nodding_neighbor',
    bondDomain: 'bardic_fellowship',
    triggerConditionSummaryZh: '曾抚琴吹笛演绎民谣海歌，在城邦酒馆或篝火畔赢得听众驻足',
    hookSceneZh:
      '乐器坊内云杉音板清香浮动，罗蕾莱正试弹一架新上弦的六弦鲁特琴。她听闻你的琴音走遍山海城郭，特邀你将散落渔港、矿镇与草原的三十六首古谣海歌合编为一卷百城共唱的风物谱。',
    rewardGold: 130,
    rewardItemIds: Object.freeze([
      'spruce_concert_lute',
      'song_01_millwheel_waltz',
      'sailor_button_accordion'
    ]),
    setsWorldFlags: Object.freeze(['v19_wandering_bard_36_ballads_fulfilled', 'v19_tavern_thirty_six_ballads_sung']),
    approaches: Object.freeze([
      Object.freeze({
        id: 'perform_twelve_timbres_medley',
        label: '轮换弦管簧鼓诸般音色，在广场晚风中联奏山海长歌',
        skill: '表演',
        dc: 12,
        successOutcomeZh: '当鲁特琴的清越与水手手风琴的豪迈交织响起，周遭酒肆与铁匠铺自发收声静听，掌声在夜空久久回荡。',
        failOutcomeZh: '夜风微凉令高音琴弦稍紧，你即兴转入浑厚渔港号子引得众人拍手应和，反倒添了几分真挚野趣。'
      }),
      Object.freeze({
        id: 'transcribe_folk_shanties_with_townsfolk',
        label: '邀老水手与牧马人同坐记谱，留住质朴词句',
        skill: '游说',
        dc: 12,
        successOutcomeZh: '三十六首民间歌谣悉数成卷，自王都大酒楼至寒村草庐，处处皆有人哼唱你整理的新谱。',
        failOutcomeZh: '几位老水手记词各异争执不下，你将两种唱词并录卷中，成了后世乐师津津乐道的双声佳话。'
      })
    ])
  }),
  Object.freeze({
    id: 'comm_v19_05_blast_furnace_myconid_envoy',
    vocationKey: 'hundred_forged_smith_underdark_envoy',
    title: '高炉百炼与蕈林暗河静默盟约',
    uiCardSummaryZh: '以高炉精锻良器换取蕈林孢露，缔结地底暗河无言邦交。',
    giverNpcZh: '铜砧炉主巴尔德与荧光蕈林长老',
    settlementId: 'settlement_myconid_grotto',
    requiredBondBand: 'trusted_confidant',
    bondDomain: 'subterranean_myconid_and_forge',
    triggerConditionSummaryZh: '曾于高炉冶矿锻兵且善待地下蕈林与暗河生灵，获无言信赖',
    hookSceneZh:
      '千丈岩层之下，荧光蕈伞舒展着温润青蓝微光，暗河集市的乌篷竹筏静泊岸畔。蕈林长老感知到你身上既有高炉百炼的纯正火候、又无半分滥杀戾气，愿以净水孢露与深井秘银同你结下地底和平之契。',
    rewardGold: 160,
    rewardItemIds: Object.freeze([
      'mithral_ingot',
      'firefly_dew_vial',
      'monster_core_e_spore_shroom_stone'
    ]),
    setsWorldFlags: Object.freeze([
      'v19_master_smith_underdark_envoy_fulfilled',
      'v19_myconid_spore_harmony',
      'dark_river_raft_befriended'
    ]),
    approaches: Object.freeze([
      Object.freeze({
        id: 'forge_non_corrosive_sluice_tools',
        label: '以高炉精炼秘银与熟铁，替暗河与蕈林锻造无毒净水闸具',
        skill: '自然',
        dc: 13,
        successOutcomeZh: '精密无锈的秘银滤栅嵌入暗河古渠，荧光孢子漫空起舞如星河垂落，地上锻坊与地底四族自此互通有无、永息干戈。',
        failOutcomeZh: '地底湿寒令淬火水温微偏，你重鼓风箱回火校准终成良器，蕈林长老轻触你的掌心致以深长谢意。'
      }),
      Object.freeze({
        id: 'commune_via_gentle_lantern_and_spores',
        label: '熄灭刺目明火改提微光风灯，循孢子律动缔结互不惊扰契约',
        skill: '洞悉',
        dc: 12,
        successOutcomeZh: '无声的共鸣在菌丝网络间温柔扩散，暗河筏客为你敞开隐秘航道，你的名字成了地底和平使节的象征。',
        failOutcomeZh: '初时呼吸略急惊动了浅滩盲鱼，你静坐片刻待涟漪平复，终获蕈林长老赠予秘银与萤露信物。'
      })
    ])
  }),
  Object.freeze({
    id: 'comm_v19_06_hearth_pet_winter_vigil',
    vocationKey: 'four_seas_gourmet_vintner_proprietor',
    title: '炉畔灵宠与青石小院冬夜守望',
    uiCardSummaryZh: '循爱宠轻吠寻回邻舍遗物，岁末青石院炉火愈发温煦。',
    giverNpcZh: '青石巷邻里老妪与随行爱宠',
    settlementId: 'anchor_mill_gorge',
    requiredBondBand: 'trusted_confidant',
    bondDomain: 'companion_pet_bond',
    triggerConditionSummaryZh: '悉心照料随行宠物且安顿小院居所，彼此默契深厚',
    hookSceneZh:
      '岁末初雪飘落青石小院，原本蜷在樟木箱旁打盹的爱宠忽然竖起耳朵，衔着你的衣角引往巷尾雪堆——那里遗落着邻家老妪装满过冬药资与家传吉鳞的布囊。',
    rewardGold: 95,
    rewardItemIds: Object.freeze([
      'shed_calico_whisker_charm',
      'auspicious_brocade_koi_scale',
      'pure_golden_beeswax'
    ]),
    setsWorldFlags: Object.freeze(['v19_courtyard_hearth_lit', 'homestead_pet_adopted']),
    approaches: Object.freeze([
      Object.freeze({
        id: 'follow_pet_tracks_in_fresh_snow',
        label: '顺爱宠嗅出的雪地浅印寻访失主，奉上热汤驱寒',
        skill: '察觉',
        dc: 11,
        successOutcomeZh: '老妪捧着失而复得的布囊热泪盈眶，亲手将祈福锦鲤吉鳞系上你家门楣，爱宠欢快地蹭着你的靴筒归院烤火。',
        failOutcomeZh: '风雪渐紧掩去半截脚印，你提灯挨户问询终将布囊完璧归赵，归家时壁炉煨汤正浓。'
      })
    ])
  }),
  Object.freeze({
    id: 'comm_v19_07_citadel_warden_bail_vindication',
    vocationKey: 'citadel_civic_vindication',
    title: '王城铁栅冤卷平反与特赦清白',
    uiCardSummaryZh: '赴王城治安牢狱核销误判传票或缉匪立功，重获清白令笺。',
    giverNpcZh: '铁面典狱官雷恩',
    settlementId: 'kingdom_crowncrag_east',
    requiredBondBand: 'passing_stranger',
    bondDomain: 'royal_citadel_justice',
    triggerConditionSummaryZh: '曾出入王城铁栅治安牢狱协查缉捕通缉犯，或需核销辖区治安传票',
    hookSceneZh:
      '王城铁栅牢狱的火把在石壁投下冷峻栅影。铁面典狱官雷恩翻开厚重案卷：近日城防夜巡多有误录传票，亦有狡猾惯匪潜逃官道；若能核清卷宗或协力整肃治安，枢密院自当颁授特赦清白令笺。',
    rewardGold: 125,
    rewardItemIds: Object.freeze(['ms_royal_pardon_writ', 'bounty_manacles_iron_set']),
    setsWorldFlags: Object.freeze(['v19_citadel_bail_vindicated']),
    approaches: Object.freeze([
      Object.freeze({
        id: 'audit_warden_docket_and_clear_record',
        label: '核对夜巡证词与矿道噬铁虫清剿实绩，依法勾销积案',
        skill: '调查',
        dc: 12,
        successOutcomeZh: '雷恩典狱官核实卷宗后重重盖下火漆清白印，不仅销除一切误录传票，更赠予枢密保释特赦令笺以备不时之需。',
        failOutcomeZh: '旧档字迹漫漶费去半日工夫，经巡城卫兵当堂作证后终得销案，雷恩亦颔首认可你的守法担当。'
      }),
      Object.freeze({
        id: 'assist_highway_outlaw_apprehension',
        label: '领受精铁手铐协防官道，生擒流窜恶徒押解归案',
        skill: '威吓',
        dc: 13,
        successOutcomeZh: '恶徒束手就擒押入重牢，王城商旅拍手称快，雷恩当堂兑付赏银并授你特赦令笺。',
        failOutcomeZh: '恶徒负隅顽抗被你击落兵刃押回大牢，虽衣袍微损，辖区治安声望却大为提振。'
      })
    ])
  }),
  Object.freeze({
    id: 'comm_v19_08_royal_auction_antiquity_appraisal',
    vocationKey: 'pelagic_caravel_captain',
    title: '王都八角拍卖行孤品鉴真',
    uiCardSummaryZh: '凭温润眼力替老藏家辨明沉船孤品，赢得拍场雅誉。',
    giverNpcZh: '八角拍卖行首席执槌官奥古斯都',
    settlementId: 'kingdom_crowncrag_east',
    requiredBondBand: 'nodding_neighbor',
    bondDomain: 'royal_auction_house',
    triggerConditionSummaryZh: '曾涉足王都拍卖行或自远洋地下携归珍奇古物',
    hookSceneZh:
      '八角穹顶拍卖厅内绒帘低垂，执槌官奥古斯都捧出一只覆满海蛎钙壳的旧铜匣。满座富商莫辨真伪，他知你见多识广，特请你在开槌前掌眼定夺。',
    rewardGold: 150,
    rewardItemIds: Object.freeze(['antique_estate_appraisal_scroll', 'auction_bidder_ivory_paddle']),
    setsWorldFlags: Object.freeze(['v19_royal_auction_appraised']),
    approaches: Object.freeze([
      Object.freeze({
        id: 'inspect_patina_and_astrolabe_gearwork',
        label: '细辨铜绿层次与古航仪齿纹，当众阐明孤品来历',
        skill: '历史',
        dc: 13,
        successOutcomeZh: '你一语道破初代远洋船团的铭文暗记，满场惊叹竞价迭起，拍卖行特奉鎏金号牌与官鉴证书相谢。',
        failOutcomeZh: '钙壳过厚一时难窥全貌，你谨慎标定年代区间避免误导买主，沉稳风度反获执槌官敬重。'
      })
    ])
  }),
  Object.freeze({
    id: 'comm_v19_09_dark_river_raft_lantern_barter',
    vocationKey: 'hundred_forged_smith_underdark_envoy',
    title: '幽蓝暗河竹筏夜集易物约',
    uiCardSummaryZh: '提青蓝风灯赴地下暗河渡口，与夜行筏客静默互通有无。',
    giverNpcZh: '暗河乌篷摆渡人影梭',
    settlementId: 'settlement_myconid_grotto',
    requiredBondBand: 'nodding_neighbor',
    bondDomain: 'subterranean_dark_river',
    triggerConditionSummaryZh: '曾深入稀疏地下旷野探访暗河渡口且未惊扰地底中立商旅',
    hookSceneZh:
      '玄武石柱环抱的地下暗河波平如镜，三盏青蓝防风提灯自雾中缓棹而来。摆渡人影梭认出你收敛锋芒的温和步履，轻叩竹篙邀你登筏交换地上罕见的珠贝与以太晶簇。',
    rewardGold: 140,
    rewardItemIds: Object.freeze(['maritime_rainbow_sea_pearl', 'aether_crystal']),
    setsWorldFlags: Object.freeze(['dark_river_raft_befriended', 'v19_underdark_bazaar_trusted']),
    approaches: Object.freeze([
      Object.freeze({
        id: 'observe_three_taps_lantern_etiquette',
        label: '依夜潮三叩石古礼奉上地上干粮与良铁工具公平易物',
        skill: '洞悉',
        dc: 12,
        successOutcomeZh: '影梭微微颔首，将暗河深渊孕育的虹彩母贝与澄澈魔晶双手奉上，并为你标出通往深层旧营的安全水路。',
        failOutcomeZh: '手势略生疏引得筏头夜枭轻啼，好在你诚意十足绝不强买，摆渡人仍欣然完成交换。'
      })
    ])
  }),
  Object.freeze({
    id: 'comm_v19_10_four_peers_same_deck_symphony',
    vocationKey: 'four_peers_coop_fellowship_chronicler',
    title: '四端同袍共舟合奏行纪',
    uiCardSummaryZh: '与同行挚友同舟升帆共席合奏，将四方足迹写入联机长卷。',
    giverNpcZh: '灰星公会行纪编修官温蒂',
    settlementId: 'anchor_high_town',
    requiredBondBand: 'sworn_kinship',
    bondDomain: 'coop_fellowship',
    triggerConditionSummaryZh: '与同伴或联机挚友并肩航海、同桌分餐或合奏曲谱，情同手足',
    hookSceneZh:
      '公会圆拱大厅的长桌旁，编修官温蒂正装订新一卷《四国同袍风物录》。听闻你们或同船掌舵迎风、或围坐木桌共享热汤、或持琴笛合奏夜曲，她微笑着请你们留下一段属于四方挚友的共同记忆。',
    rewardGold: 155,
    rewardItemIds: Object.freeze(['silver_reed_flute', 'recipe_03_greyhaven_cream_snow_crab_bisque']),
    setsWorldFlags: Object.freeze(['v19_four_peer_coop_chronicle_fulfilled']),
    approaches: Object.freeze([
      Object.freeze({
        id: 'recount_shared_deck_and_banquet_fellowship',
        label: '与挚友合奏一曲船歌，共述同舟破浪与同席分羹之乐',
        skill: '表演',
        dc: 12,
        successOutcomeZh: '银笛与琴声清亮合鸣，温蒂含笑落笔成篇，你们同舟共济的潇洒身影自此成为后辈结伴远游的佳话。',
        failOutcomeZh: '众人笑谈间争抢谁掌舵更稳而拍慢半拍，满堂欢声却比任何工整辞藻都更令人动容。'
      })
    ])
  })
]);

export const V19_EMERGENT_COMMISSIONS_BY_ID = Object.freeze(
  V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {})
);

export function evaluateV19EmergentCommissionsForContext(worldContext = {}) {
  const flags = worldContext.worldFlags || {};
  const companionApproval = worldContext.companionApproval || {};
  const factionStanding = worldContext.factionStanding || {};
  const completedIds = new Set(Array.isArray(worldContext.completedCommissionIds) ? worldContext.completedCommissionIds : []);

  const maxCompanionScore = Math.max(
    55,
    ...Object.values(companionApproval).map((v) => (Number.isFinite(Number(v)) ? Number(v) : 50))
  );
  const maxFactionScore = Math.max(
    10,
    ...Object.values(factionStanding).map((v) => (Number.isFinite(Number(v)) ? Number(v) : 0))
  );

  const domainScoreMap = {
    artisan_couture: Math.max(
      maxCompanionScore,
      Number(worldContext.tailoredGarmentsCount || 0) > 0 || Number(worldContext.dyesUnlockedCount || 0) >= 3 || flags.v19_couture_dyemaster_fulfilled ? 72 : 48
    ),
    leased_hearth_patrons: Math.max(
      maxCompanionScore,
      Number(worldContext.leasedPropertiesCount || 0) > 0 || Number(worldContext.platedDishesServedCount || 0) > 0 || flags.v19_shop_leased ? 76 : 52
    ),
    pelagic_mariners: Math.max(
      48,
      Number(worldContext.sailedIslandsVisitedCount || 0) > 0 || Number(worldContext.seafaringVoyagesCount || 0) > 0 || flags.v19_eight_islands_charted ? 74 : 46
    ),
    bardic_fellowship: Math.max(
      48,
      Number(worldContext.balladsPerformedCount || 0) > 0 || Number(worldContext.instrumentsMasteredCount || 0) > 0 ? 75 : 46
    ),
    subterranean_myconid_and_forge: Math.max(
      evaluateQualitativeBondBand(maxFactionScore, 'signed_standing').rank >= 2 ? 68 : 48,
      Boolean(worldContext.myconidKinship || flags.v19_myconid_spore_harmony || Number(worldContext.smeltedIngotsCount || 0) > 0) ? 78 : 50
    ),
    companion_pet_bond: Math.max(
      maxCompanionScore,
      Number(worldContext.adoptedPetsCount || 0) > 0 || flags.homestead_pet_adopted ? 78 : 52
    ),
    royal_citadel_justice: 55,
    royal_auction_house: Math.max(
      48,
      Number(worldContext.auctionLotsAppraisedCount || 0) > 0 || Number(worldContext.sailedIslandsVisitedCount || 0) > 0 ? 70 : 46
    ),
    subterranean_dark_river: Math.max(
      46,
      Boolean(worldContext.darkRiverConfidant || flags.dark_river_raft_befriended) ? 74 : 46
    ),
    coop_fellowship: Math.max(
      maxCompanionScore,
      Number(worldContext.coopPeersCount || 1) > 1 || Number(worldContext.recruitedCompanionIds?.length || 0) >= 3 ? 84 : 58
    )
  };

  return V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS.map((comm) => {
    const reqBand = V19_QUALITATIVE_BOND_BANDS[comm.requiredBondBand] || V19_QUALITATIVE_BOND_BANDS.nodding_neighbor;
    const curBand = evaluateQualitativeBondBand(domainScoreMap[comm.bondDomain] ?? 50, '0_to_100');
    const isCompleted = completedIds.has(comm.id) || Boolean(flags[`commission_${comm.id}_completed`]);
    const isUnlocked = isCompleted || curBand.rank >= reqBand.rank;
    return {
      id: comm.id,
      vocationKey: comm.vocationKey,
      title: comm.title,
      uiCardSummaryZh: comm.uiCardSummaryZh,
      giverNpcZh: comm.giverNpcZh,
      settlementId: comm.settlementId,
      status: isCompleted ? 'completed' : isUnlocked ? 'available' : 'locked',
      unlocked: isUnlocked,
      completed: isCompleted,
      qualitativeBondLabelZh: curBand.labelZh,
      qualitativeDemeanorZh: curBand.demeanorCueZh,
      requiredBondLabelZh: reqBand.labelZh,
      triggerConditionSummaryZh: comm.triggerConditionSummaryZh,
      hookSceneZh: comm.hookSceneZh,
      rewardGold: comm.rewardGold,
      rewardItemIds: [...comm.rewardItemIds],
      approaches: comm.approaches.map((a) => ({
        id: a.id,
        label: a.label,
        skill: a.skill,
        dc: a.dc
      }))
    };
  });
}

export class NarrativeDirector {
  constructor({
    seed = 'cinder-crown-2026',
    autoEmergeOnThirdClue = true,
    factionSimulator = GLOBAL_FACTION_WORLD_SIMULATOR
  } = {}) {
    this.seed = seed;
    this.roller = new DiceRoller(seed);
    this.conspiracyIndex = this._selectConspiracyIndex(seed);
    this.activeConspiracy = MACRO_CONSPIRACIES[this.conspiracyIndex];
    this.autoEmergeOnThirdClue = autoEmergeOnThirdClue;
    this.factionSimulator = factionSimulator || GLOBAL_FACTION_WORLD_SIMULATOR;

    this.activeMainQuest = null;

    this.initialErrand = {
      id: 'errand_wayfarer_iron_writ',
      title: '迟滞的生铁矿车',
      icon: ICON_KEYS.SCROLL,
      status: 'active',
      summary: '持灰铁行会凭单赴碎石峡谷核查三车逾期生冷铁矿。水车停转、货栈搬空，峡谷暗流涌动。'
    };

    this.worldFlags = {};
    this.recruitedCompanionIds = [];
    this.companionApproval = {
      kallen_oathbreaker: 50,
      serina_starash: 50,
      thorin_copperbeard: 50,
      lyra_cindercandle: 50
    };

    this.factionStanding = {
      wayfarer_guild: 10,
      sunken_bell_abbey: 0,
      border_wardens: 5,
      cinder_crown_cabal: -20
    };
    this.alliedFactions = [];
    this.signedDiplomaticTreaties = [];
    this.companionPersonalQuests = {
      kallen_oathbreaker: { chainId: 'chain_companion_kallen_ashbanner_oath', status: 'not_started', outcomeBranch: null },
      serina_starash: { chainId: 'chain_companion_serina_floating_astrolabe', status: 'not_started', outcomeBranch: null },
      thorin_copperbeard: { chainId: 'chain_companion_thorin_clockwork_titan_vein', status: 'not_started', outcomeBranch: null },
      lyra_cindercandle: { chainId: 'chain_companion_lyra_mistfen_bell_requiem', status: 'not_started', outcomeBranch: null }
    };

    this.questStates = new Map();
    for (const q of SIDE_QUESTS) {
      this.questStates.set(q.id, {
        ...q,
        status: 'available',
        chosenApproachId: null,
        resolutionLog: null
      });
    }

    this.deductionBoard = new DeductionBoard({
      conspiracyIndex: this.conspiracyIndex,
      onEmergence: (triadPayload) => this._materializeHiddenMainQuest(triadPayload)
    });

    this.journalLogs = [
      {
        icon: ICON_KEYS.BOOT,
        title: '抵达碎石水车峡谷驿',
        text: '秋雨打湿青石驿道。水车死寂，石拱桥飘来火油焦味——肩头尚无救世重担，先在驿站四周查探一番。'
      }
    ];

    this.emergentV19CommissionStates = new Map();
    for (const comm of V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS) {
      this.emergentV19CommissionStates.set(comm.id, {
        id: comm.id,
        status: 'available',
        chosenApproachId: null,
        resolutionOutcomeZh: null
      });
    }

    this.sagaEngine = new InterconnectedWorldSagaEngine({
      director: this
    });
  }

  _selectConspiracyIndex(seed) {
    if (typeof seed === 'number' && Number.isInteger(seed) && seed >= 0) {
      return seed % MACRO_CONSPIRACIES.length;
    }
    const str = String(seed);
    let hash = 0;
    for (let i = 0; i < str.length; i += 1) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return hash % MACRO_CONSPIRACIES.length;
  }

  getAvailableCompanions() {
    return Object.values(RECRUITABLE_COMPANIONS).map((c) => ({
      ...c,
      recruited: this.recruitedCompanionIds.includes(c.id),
      approval: this.companionApproval[c.id] ?? 50
    }));
  }

  interactWithCompanion(companionId, optionId, playerUnit) {
    const comp = RECRUITABLE_COMPANIONS[companionId];
    if (!comp) return { ok: false, reason: '未找到该同伴。' };
    const opt = comp.recruitmentOptions.find((o) => o.id === optionId) || comp.recruitmentOptions[0];

    let checkResult = null;
    let replyText = opt.reply || '';
    let shouldRecruit = Boolean(opt.recruitsOnSuccess);

    if (opt.skill) {
      checkResult = rollSkillCheck(playerUnit, opt.skill, opt.dc, { roller: this.roller });
      replyText = checkResult.success ? opt.successReply : opt.failReply;
      shouldRecruit = checkResult.success ? Boolean(opt.recruitsOnSuccess) : Boolean(opt.recruitsOnFail);
      if (checkResult.success) {
        this.companionApproval[companionId] = Math.min(100, (this.companionApproval[companionId] || 50) + 10);
      }
    }

    let spawnedUnit = null;
    if (shouldRecruit && !this.recruitedCompanionIds.includes(companionId)) {
      this.recruitedCompanionIds.push(companionId);
      spawnedUnit = comp.buildUnit();
      this.journalLogs.push({
        icon: comp.icon,
        title: `同行缔约：${comp.name}`,
        text: `${comp.name}（${comp.raceClass}）加入峡谷调查小队。`
      });
    }

    return {
      ok: true,
      companionId,
      companionName: comp.name,
      checkResult,
      replyText,
      recruited: this.recruitedCompanionIds.includes(companionId),
      companionUnit: spawnedUnit
    };
  }

  getSideQuest(questId) {
    return this.questStates.get(questId) || null;
  }

  getAllSideQuests() {
    return Array.from(this.questStates.values());
  }

  startSideQuest(questId) {
    const q = this.questStates.get(questId);
    if (!q) return { ok: false, reason: '未知的支线事件。' };
    if (q.status === 'available') {
      q.status = 'active';
      this.journalLogs.push({
        icon: q.icon,
        title: `展开调查：${q.title}`,
        text: q.hookScene
      });
    }
    return { ok: true, quest: q };
  }

  resolveSideQuestApproach(questId, approachId, activeUnit) {
    const q = this.questStates.get(questId);
    if (!q) return { ok: false, reason: '未知的支线事件。' };
    if (q.status === 'completed') {
      return { ok: false, reason: '该调查事件已结案。', quest: q };
    }

    const approach = q.approaches.find((a) => a.id === approachId) || q.approaches[0];
    const check = rollSkillCheck(activeUnit, approach.skill, approach.dc, { roller: this.roller });
    const narrativeOutcome = check.success ? approach.successOutcome : approach.failOutcome;

    if (!check.success && approach.failDamage && activeUnit) {
      activeUnit.hp = Math.max(1, (activeUnit.hp || 10) - approach.failDamage);
    }

    q.status = 'completed';
    q.chosenApproachId = approach.id;
    q.resolutionLog = narrativeOutcome;

    if (q.worldEffectFlag) {
      this.worldFlags[q.worldEffectFlag] = true;
    }

    if (activeUnit) {
      activeUnit.xp = (activeUnit.xp || 0) + 120;
    }

    const boardRes = this.deductionBoard.addExhibit(q.yieldsExhibitId);

    this.journalLogs.push({
      icon: q.icon,
      title: `调查进展：${q.title}`,
      text: `${narrativeOutcome}（获证物：《${boardRes.exhibit?.title || q.yieldsExhibitId}》）`
    });

    let emergenceEvent = null;
    if (this.autoEmergeOnThirdClue && !this.activeMainQuest && boardRes.readyToEmerge) {
      this.deductionBoard.triggerEmergence(boardRes.suggestedTriad);
      emergenceEvent = this.activeMainQuest;
    }

    return {
      ok: true,
      questId: q.id,
      questTitle: q.title,
      check,
      narrativeOutcome,
      triggersCombatEncounter: !check.success && Boolean(approach.startsCombatOnFail) ? q.triggersEncounter : null,
      exhibitDiscovered: boardRes.exhibit,
      mainQuestEmerged: Boolean(emergenceEvent),
      activeMainQuest: this.activeMainQuest
    };
  }

  linkExhibitsOnBoard(exhibitIdA, exhibitIdB) {
    const res = this.deductionBoard.linkClues(exhibitIdA, exhibitIdB);
    return {
      ...res,
      activeMainQuest: this.activeMainQuest
    };
  }

  deduceMainPlotFromTriad(triadIds) {
    const res = this.deductionBoard.triggerEmergence(triadIds);
    return {
      ...res,
      activeMainQuest: this.activeMainQuest
    };
  }

  _materializeHiddenMainQuest({ triadIds, triadTitles }) {
    if (this.activeMainQuest) return this.activeMainQuest;

    const c = this.activeConspiracy;
    this.initialErrand.status = 'superseded';

    this.activeMainQuest = {
      id: `mq_${c.id}`,
      conspiracyId: c.id,
      title: c.emergentQuestTitle,
      codeName: c.codeName,
      summary: c.summary,
      currentObjective: c.finalStages[0]?.objective || c.summary,
      icon: ICON_KEYS.SKULL,
      targetLandmarkId: 'split_crown_sanctum',
      targetLandmarkName: '裂冠深渊圣堂',
      antagonistName: c.antagonistName,
      antagonistTitle: c.antagonistTitle,
      corroboratingExhibits: [...triadIds],
      corroboratingTitles: [...triadTitles],
      revelationText: c.revelationMonologue,
      currentStageIndex: 0,
      stages: c.finalStages.map((s, idx) => ({
        ...s,
        status: idx === 0 ? 'active' : 'locked'
      })),
      unlockedAlliances: Object.keys(FACTIONS),
      status: 'active'
    };

    this.journalLogs.push({
      icon: ICON_KEYS.SKULL,
      title: `真相浮现：${c.emergentQuestTitle}`,
      text: `《${triadTitles.join('》、《')}》三证合拢：${c.revelationMonologue}`
    });

    return this.activeMainQuest;
  }

  negotiateFactionAlliance(factionId, spokespersonUnit) {
    if (!this.activeMainQuest) {
      return { ok: false, reason: '尚未揭晓核心阴谋，请先在推演盘串联三件铁证。' };
    }
    const fac = FACTIONS[factionId];
    if (!fac) return { ok: false, reason: '未知的势力派系。' };
    if (this.alliedFactions.includes(factionId)) {
      return { ok: true, alreadyAllied: true, factionName: fac.name };
    }

    const matchingClues = this.deductionBoard.cluesFound.filter((c) =>
      fac.corroboratingPillars.includes(c.pillar)
    );
    const hasHardProof = matchingClues.length >= 2;
    const check = rollSkillCheck(spokespersonUnit, '游说', fac.negotiationDC, {
      roller: this.roller,
      advantage: hasHardProof
    });

    if (check.success) {
      this.alliedFactions.push(factionId);
      this.factionStanding[factionId] = (this.factionStanding[factionId] || 0) + 35;
      if (this.factionSimulator && typeof this.factionSimulator.applyQuestDiplomaticConsequence === 'function') {
        this.factionSimulator.applyQuestDiplomaticConsequence({
          factionDeltas: { [factionId]: 25 },
          reason: `缔结讨伐同盟：${fac.name}`
        });
      }
      this.journalLogs.push({
        icon: fac.icon,
        title: `缔结同盟：${fac.name}`,
        text: `${fac.leaderName}核验铁证后允诺助战（${fac.allianceBenefit}）。`
      });

      if (this.activeMainQuest.currentStageIndex === 0) {
        this.advanceMainQuestStage();
      }

      return {
        ok: true,
        allied: true,
        factionName: fac.name,
        check,
        benefit: fac.allianceBenefit,
        reply: `${fac.leaderName}沉声拍案：“铁证如山，退让便是等死。${fac.name}听候调遣，裂冠深渊外环会合！”`
      };
    }

    return {
      ok: true,
      allied: false,
      factionName: fac.name,
      check,
      reply: `${fac.leaderName}摩挲证物，神色犹疑：“兹事体大，再寻一两件直指圣堂的铁证，我方能压服众议出兵。”`
    };
  }

  advanceMainQuestStage() {
    if (!this.activeMainQuest) return { ok: false, reason: '主线尚未浮现。' };
    const idx = this.activeMainQuest.currentStageIndex;
    if (idx < this.activeMainQuest.stages.length) {
      this.activeMainQuest.stages[idx].status = 'completed';
    }
    const next = idx + 1;
    if (next < this.activeMainQuest.stages.length) {
      this.activeMainQuest.currentStageIndex = next;
      this.activeMainQuest.stages[next].status = 'active';
      this.activeMainQuest.currentObjective = this.activeMainQuest.stages[next].objective;
      return { ok: true, stage: this.activeMainQuest.stages[next] };
    }
    this.activeMainQuest.status = 'completed';
    this.activeMainQuest.completed = true;
    return { ok: true, campaignCompleted: true };
  }

  generateEveningCampDialogue({ dayCount = 1 } = {}) {
    const activeComps = this.recruitedCompanionIds.length > 0
      ? this.recruitedCompanionIds
      : ['kallen_oathbreaker', 'serina_starash', 'thorin_copperbeard'];

    const lines = activeComps.map((cid) => {
      const c = RECRUITABLE_COMPANIONS[cid];
      if (!c) return null;
      const pq = this.companionPersonalQuests?.[cid];
      const quote =
        pq?.status === 'completed' && c.campReflections.afterPersonalQuest
          ? c.campReflections.afterPersonalQuest
          : (this.activeMainQuest ? c.campReflections.onEmergence : c.campReflections.early);
      return {
        companionId: cid,
        companionName: c.name,
        icon: c.icon,
        personalQuestStatus: pq?.status || 'not_started',
        personalQuestOutcome: pq?.outcomeBranch || null,
        line: quote
      };
    }).filter(Boolean);

    const campAtmosphere = this.activeMainQuest
      ? `第 ${dayCount} 夜营火毕剥，三曜铁证在火光下投出长影。南峡深渊隐传闷响，众人默拭兵刃、温习真言。`
      : `第 ${dayCount} 夜山雨渐歇，篝火驱散谷中湿寒。手头虽仅一纸催矿凭单，白日搜获的异象已令营地暗生警觉。`;

    return {
      dayCount,
      atmosphere: campAtmosphere,
      companionExchanges: lines,
      cluesCollectedCount: this.deductionBoard.cluesFound.length,
      mainQuestActive: Boolean(this.activeMainQuest)
    };
  }

  /**
   * Negotiates and ratifies one of the 3 Macro Diplomatic Treaties (`trade_reciprocity_pact`,
   * `border_joint_defense_pact`, `arcane_leyline_research_accord`) with any of the 4 Kingdoms or 6 Neutral Confederations.
   */
  negotiateMacroDiplomaticTreaty(powerId, treatyType, spokespersonUnit = null, { skill = null } = {}) {
    const resolvedId = resolveMacroPowerId(powerId);
    const power = resolvedId ? FIFTEEN_POWER_DIPLOMACY_MAP.get(resolvedId) : null;
    const treatyMeta = DIPLOMATIC_TREATY_CATALOG[treatyType];
    if (!power || !treatyMeta) {
      return { ok: false, reason: `未知的外交缔约对象或盟约章程：${powerId} / ${treatyType}` };
    }
    if (power.bloc === 'hostile_dark_domain') {
      return { ok: false, reason: `${power.name}系敌对暗域军团，无法通过外交使节签署互惠盟契。` };
    }

    const chosenSkill =
      skill ||
      (treatyType === DIPLOMATIC_TREATY_TYPES.ARCANE_LEYLINE_RESEARCH_ACCORD
        ? '奥术'
        : treatyType === DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT
          ? '洞悉'
          : '游说');

    const curStanding = this.factionSimulator ? this.factionSimulator.getMacroStanding(resolvedId) : 0;
    const researchBonus = this.factionSimulator ? this.factionSimulator.getArcaneResearchDcModifier(chosenSkill) : 0;
    const baseDc = treatyType === DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT ? 14 : 13;
    const effectiveDc = Math.max(8, baseDc + researchBonus - (curStanding >= 30 ? 2 : 0));

    const check = rollSkillCheck(spokespersonUnit, chosenSkill, effectiveDc, {
      roller: this.roller,
      advantage: curStanding >= 40 || this.deductionBoard.cluesFound.length >= 3
    });

    if (!check.success) {
      return {
        ok: true,
        signed: false,
        powerId: resolvedId,
        powerName: power.name,
        treatyType,
        treatyNameZh: treatyMeta.nameZh,
        check,
        reply: `${power.leaderName}审阅盟书后缓声摇头：“贵方诚意虽见，但边关局势未明，待诸位再立实绩后再议《${treatyMeta.nameZh}》不迟。”`
      };
    }

    if (this.factionSimulator) {
      this.factionSimulator.adjustMacroStanding(resolvedId, 14, `成功游说签署${treatyMeta.nameZh}`);
    }
    const treatyRes = this.factionSimulator
      ? this.factionSimulator.signDiplomaticTreaty(resolvedId, treatyType, {
          force: true,
          reason: `外交通使缔结《${treatyMeta.nameZh}》`
        })
      : { ok: true, powerId: resolvedId, treatyType, treatyNameZh: treatyMeta.nameZh };

    const flagKey = `treaty_${resolvedId}_${treatyType}`;
    this.worldFlags[flagKey] = true;
    if (!this.signedDiplomaticTreaties.some((t) => t.powerId === resolvedId && t.treatyType === treatyType)) {
      this.signedDiplomaticTreaties.push({
        powerId: resolvedId,
        powerName: power.name,
        treatyType,
        treatyNameZh: treatyMeta.nameZh
      });
    }
    if (!this.alliedFactions.includes(resolvedId)) {
      this.alliedFactions.push(resolvedId);
    }

    this.journalLogs.push({
      icon: ICON_KEYS.SCROLL,
      title: `盟契缔结：${power.name}《${treatyMeta.nameZh}》`,
      text: `${power.leaderName}加盖金印签署《${treatyMeta.nameZh}》——${treatyMeta.summaryZh}`
    });

    return {
      ok: true,
      signed: true,
      powerId: resolvedId,
      powerName: power.name,
      treatyType,
      treatyNameZh: treatyMeta.nameZh,
      check,
      treatyResult: treatyRes,
      reply: `${power.leaderName}郑重加盖盟邦金印：“自今日起，《${treatyMeta.nameZh}》正式生效！愿我等共抗暗域、互通有无！”`
    };
  }

  /**
   * Records companion personal quest progression & culmination branches from MultiStageQuestChainsA/B.
   */
  recordCompanionPersonalQuestMilestone(
    companionId,
    { status = 'active', outcomeBranch = null, approvalDelta = 0, setFlags = [] } = {}
  ) {
    if (!RECRUITABLE_COMPANIONS[companionId]) {
      return { ok: false, reason: `未知同伴：${companionId}` };
    }
    const cur = this.companionPersonalQuests[companionId] || {
      chainId: RECRUITABLE_COMPANIONS[companionId].personalQuestChainId,
      status: 'not_started',
      outcomeBranch: null
    };
    cur.status = status || cur.status;
    if (outcomeBranch) {
      cur.outcomeBranch = outcomeBranch;
      this.worldFlags[`companion_${companionId}_outcome_${outcomeBranch}`] = true;
    }
    if (status === 'completed') {
      this.worldFlags[`companion_${companionId}_quest_completed`] = true;
    }
    this.companionPersonalQuests[companionId] = cur;

    if (approvalDelta) {
      this.companionApproval[companionId] = Math.max(
        0,
        Math.min(100, (this.companionApproval[companionId] ?? 50) + Number(approvalDelta))
      );
    }
    for (const fl of setFlags) {
      if (fl) this.worldFlags[fl] = true;
    }

    return {
      ok: true,
      companionId,
      personalQuest: { ...cur },
      approval: this.companionApproval[companionId]
    };
  }

  getQualitativeCompanionAndFactionBonds() {
    const companions = {};
    for (const [cid, comp] of Object.entries(RECRUITABLE_COMPANIONS)) {
      const band = evaluateQualitativeBondBand(this.companionApproval[cid] ?? 50, '0_to_100');
      companions[cid] = {
        companionId: cid,
        nameZh: comp.name,
        recruited: this.recruitedCompanionIds.includes(cid),
        bondBandId: band.id,
        bondLabelZh: band.labelZh,
        demeanorCueZh: band.demeanorCueZh
      };
    }
    const factions = {};
    for (const [fid, fac] of Object.entries(FACTIONS)) {
      const band = evaluateQualitativeBondBand(this.factionStanding[fid] ?? 0, 'signed_standing');
      factions[fid] = {
        factionId: fid,
        nameZh: fac.name,
        allied: this.alliedFactions.includes(fid),
        bondBandId: band.id,
        bondLabelZh: band.labelZh,
        demeanorCueZh: band.demeanorCueZh
      };
    }
    return { companions, factions };
  }

  evaluateEmergentV19Commissions(worldContext = {}) {
    const completedIds = Array.from(this.emergentV19CommissionStates.values())
      .filter((st) => st.status === 'completed')
      .map((st) => st.id);
    return evaluateV19EmergentCommissionsForContext({
      worldFlags: this.worldFlags,
      companionApproval: this.companionApproval,
      factionStanding: this.factionStanding,
      recruitedCompanionIds: this.recruitedCompanionIds,
      completedCommissionIds: completedIds,
      ...worldContext
    });
  }

  resolveEmergentV19Commission(commissionId, approachId = null, activeUnit = null, worldContext = {}) {
    const spec = V19_EMERGENT_COMMISSIONS_BY_ID[commissionId];
    if (!spec) {
      return { ok: false, reason: `未知的百业与地底涌现委托：${commissionId}` };
    }
    const runtimeState = this.emergentV19CommissionStates.get(spec.id) || {
      id: spec.id,
      status: 'available',
      chosenApproachId: null,
      resolutionOutcomeZh: null
    };
    if (runtimeState.status === 'completed') {
      return {
        ok: true,
        alreadyCompleted: true,
        commissionId: spec.id,
        title: spec.title,
        uiCardSummaryZh: spec.uiCardSummaryZh,
        rewardItemIds: [...spec.rewardItemIds],
        rewardGold: 0,
        narrativeOutcomeZh: runtimeState.resolutionOutcomeZh
      };
    }

    const evaluated = this.evaluateEmergentV19Commissions(worldContext).find((c) => c.id === spec.id);
    const approach =
      spec.approaches.find((a) => a.id === approachId) ||
      spec.approaches[0];
    const check = rollSkillCheck(activeUnit, approach.skill, approach.dc, {
      roller: this.roller,
      advantage: evaluated?.qualitativeBondLabelZh === '生死同袍' || evaluated?.qualitativeBondLabelZh === '莫逆知交'
    });
    const outcomeZh = check.success ? approach.successOutcomeZh : approach.failOutcomeZh;

    runtimeState.status = 'completed';
    runtimeState.chosenApproachId = approach.id;
    runtimeState.resolutionOutcomeZh = outcomeZh;
    this.emergentV19CommissionStates.set(spec.id, runtimeState);

    this.worldFlags[`commission_${spec.id}_completed`] = true;
    for (const fl of spec.setsWorldFlags || []) {
      this.worldFlags[fl] = true;
    }

    if (activeUnit && typeof activeUnit === 'object') {
      activeUnit.xp = (activeUnit.xp || 0) + 135;
    }

    this.journalLogs.push({
      icon: ICON_KEYS.SCROLL,
      title: `百业奇缘：${spec.title}`,
      text: `${outcomeZh}（${spec.giverNpcZh}感念相助之谊，赠予信物与酬劳）`
    });

    return {
      ok: true,
      commissionId: spec.id,
      vocationKey: spec.vocationKey,
      title: spec.title,
      uiCardSummaryZh: spec.uiCardSummaryZh,
      giverNpcZh: spec.giverNpcZh,
      qualitativeBondLabelZh: evaluated?.qualitativeBondLabelZh || '点头街坊',
      check,
      narrativeOutcomeZh: outcomeZh,
      rewardGold: spec.rewardGold,
      rewardItemIds: [...spec.rewardItemIds],
      unlockedWorldFlags: [...(spec.setsWorldFlags || [])]
    };
  }

  getNarrativeSnapshot() {
    return {
      seed: this.seed,
      conspiracyIndex: this.conspiracyIndex,
      activeMainQuest: this.activeMainQuest,
      initialErrand: { ...this.initialErrand },
      worldFlags: { ...this.worldFlags },
      recruitedCompanionIds: [...this.recruitedCompanionIds],
      companionApproval: { ...this.companionApproval },
      companionPersonalQuests: JSON.parse(JSON.stringify(this.companionPersonalQuests)),
      alliedFactions: [...this.alliedFactions],
      signedDiplomaticTreaties: [...this.signedDiplomaticTreaties],
      factionStanding: { ...this.factionStanding },
      fifteenPowerDiplomacy: this.factionSimulator
        ? this.factionSimulator.getFifteenPowerDiplomacyMatrix()
        : null,
      sideQuests: this.getAllSideQuests(),
      deductionBoard: this.deductionBoard.getSnapshot(),
      interconnectedSagas: this.sagaEngine.getSagaGraphSnapshot(),
      qualitativeBondsSummary: this.getQualitativeCompanionAndFactionBonds(),
      v19EmergentCommissions: this.evaluateEmergentV19Commissions(),
      recentJournal: this.journalLogs.slice(-10)
    };
  }

  hydrateNarrativeSnapshot(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object') return this;
    if (snapshot.worldFlags && typeof snapshot.worldFlags === 'object') {
      this.worldFlags = { ...this.worldFlags, ...snapshot.worldFlags };
    }
    if (Array.isArray(snapshot.recruitedCompanionIds)) {
      this.recruitedCompanionIds = [...snapshot.recruitedCompanionIds];
    }
    if (snapshot.companionApproval && typeof snapshot.companionApproval === 'object') {
      this.companionApproval = { ...this.companionApproval, ...snapshot.companionApproval };
    }
    if (snapshot.companionPersonalQuests && typeof snapshot.companionPersonalQuests === 'object') {
      for (const [cid, meta] of Object.entries(snapshot.companionPersonalQuests)) {
        if (this.companionPersonalQuests[cid] && meta && typeof meta === 'object') {
          this.companionPersonalQuests[cid] = { ...this.companionPersonalQuests[cid], ...meta };
        }
      }
    }
    if (Array.isArray(snapshot.alliedFactions)) {
      this.alliedFactions = [...snapshot.alliedFactions];
    }
    if (Array.isArray(snapshot.signedDiplomaticTreaties)) {
      this.signedDiplomaticTreaties = [...snapshot.signedDiplomaticTreaties];
    }
    if (snapshot.factionStanding && typeof snapshot.factionStanding === 'object') {
      this.factionStanding = { ...this.factionStanding, ...snapshot.factionStanding };
    }
    if (snapshot.interconnectedSagas && typeof snapshot.interconnectedSagas === 'object') {
      this.sagaEngine.hydrateSagaSnapshot(snapshot.interconnectedSagas);
    }
    if (Array.isArray(snapshot.v19EmergentCommissions)) {
      for (const item of snapshot.v19EmergentCommissions) {
        if (item?.id && this.emergentV19CommissionStates.has(item.id) && item.completed) {
          this.emergentV19CommissionStates.set(item.id, {
            id: item.id,
            status: 'completed',
            chosenApproachId: item.chosenApproachId || null,
            resolutionOutcomeZh: item.resolutionOutcomeZh || null
          });
        }
      }
    }
    return this;
  }

  advanceSagaNode(threadId, nodeId, choiceContext = {}) {
    return this.sagaEngine.advanceSagaNode(threadId, nodeId, choiceContext);
  }

  getEchoingContextForLocationOrNpc(targetId, options = {}) {
    return this.sagaEngine.getEchoingContextForLocationOrNpc(targetId, options);
  }

  getSagaGraphSnapshot() {
    return this.sagaEngine.getSagaGraphSnapshot();
  }

  getNextUnresolvedClueBreadcrumb(threadId, worldFlags = null) {
    return this.sagaEngine.getNextUnresolvedClueBreadcrumb(threadId, worldFlags || this.worldFlags);
  }

  getAllSagaTapestrySummary(worldFlags = null) {
    return this.sagaEngine.getAllSagaTapestrySummary(worldFlags || this.worldFlags);
  }

  getContextualWorldLoreOrRumor(options = {}) {
    return getContextualWorldLoreOrRumor({
      seed: this.seed,
      worldFlags: this.worldFlags,
      ...options
    });
  }
}
