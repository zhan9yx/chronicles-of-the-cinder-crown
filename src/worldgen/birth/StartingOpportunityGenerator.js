/**
 * @file src/worldgen/birth/StartingOpportunityGenerator.js
 * Generates 2-3 grounded, everyday Lv.1 local starting opportunities and a local
 * acquaintance for the character's birthplace (zero apocalyptic "save the world"
 * forced main-quest hooks, zero emojis, zero spaced middle dots).
 */

const HOMELAND_ACQUAINTANCES = Object.freeze({
  homeland_morningstar_capital: Object.freeze({
    npcId: 'npc_birth_dawncrest_baker_marta',
    nameZh: '麦香坊玛塔婶',
    roleZh: '河街面包房掌柜',
    greetingZh: '早雾还没散呢，刚出炉的麦饼在篮里，先吃一口再去街口看看零活吧。',
  }),
  homeland_morningstar_hearth: Object.freeze({
    npcId: 'npc_birth_sunmeadow_miller_hob',
    nameZh: '磨坊主老霍布',
    roleZh: '晴野谷仓管事',
    greetingZh: '今年果园收成厚实，水渠边的果筐正缺人搭把手，干完管一顿热汤麦饭。',
  }),
  homeland_copperanvil_forge: Object.freeze({
    npcId: 'npc_birth_ironvein_foreman_bram',
    nameZh: '炉工长布拉姆',
    roleZh: '西山锻坊领班',
    greetingZh: '二号风箱刚点上炭火，你去街口食堂捎两张烤饼回来，顺便核对一下今日矿单。',
  }),
  homeland_emeraldbough_glade: Object.freeze({
    npcId: 'npc_birth_whitebirch_warden_lyra',
    nameZh: '巡林员莱拉',
    roleZh: '白桦林驿向导',
    greetingZh: '晨露刚落，湖岸渡船捎来了新采的染草，你若有空可帮茶坡或林驿跑一趟。',
  }),
  homeland_ironthorn_march: Object.freeze({
    npcId: 'npc_birth_frostgate_quartermaster_tor',
    nameZh: '军需官托尔',
    roleZh: '北关马厩管事',
    greetingZh: '山口风大，先把斗篷系紧。马厩和哨塔都缺人手，在这儿肯出力就不会饿肚子。',
  }),
  homeland_clifferry_coast: Object.freeze({
    npcId: 'npc_birth_clifferry_winchman_kale',
    nameZh: '绞盘匠凯尔',
    roleZh: '悬渡索桥司索',
    greetingZh: '早潮刚涨到礁湾，下面泊位的货篮正往崖上吊，去码头或绳坊都能挣到第一袋铜币。',
  }),
  homeland_saltlamp_vales: Object.freeze({
    npcId: 'npc_birth_saltlamp_keeper_soren',
    nameZh: '掌灯人索伦',
    roleZh: '七河渡口司灯',
    greetingZh: '昨晚河雾重，几盏盐晶路灯该添芯了。镇上书斋和药铺今天也在招帮手。',
  }),
  homeland_southbay_freeport: Object.freeze({
    npcId: 'npc_birth_southbay_broker_mina',
    nameZh: '货栈记账米娜',
    roleZh: '南码头商会管事',
    greetingZh: '三艘香料帆船刚靠稳栈桥，卸货、记账或是去鱼市收鲜货都随你挑。',
  }),
  homeland_galesteppe_camp: Object.freeze({
    npcId: 'npc_birth_galesteppe_herder_bayan',
    nameZh: '牧马人巴彦',
    roleZh: '苍风驼驿头领',
    greetingZh: '驮队天亮前刚饮完马，草甸西头走散了两匹小驹，帮着找回来就请你喝咸奶茶。',
  }),
  homeland_underlands_gate: Object.freeze({
    npcId: 'npc_birth_underlands_factor_veska',
    nameZh: '岩集司秤维丝卡',
    roleZh: '门户石镇易货商',
    greetingZh: '盐洞商队刚把一批荧光菌和青纹银矿砂运上岩阶，正缺清醒细心的人清点封箱。',
  }),
  homeland_mill_gorge_inn: Object.freeze({
    npcId: 'npc_birth_mill_gorge_innkeeper_hal',
    nameZh: '旅舍掌柜哈尔',
    roleZh: '橡木桶旅舍店主',
    greetingZh: '水车转得正好，屋里壁炉烧得旺，歇够了可以去溪边或东头驿路转转。',
  }),
});

const HOMELAND_LOCAL_OPPORTUNITIES = Object.freeze({
  homeland_morningstar_capital: Object.freeze([
    Object.freeze({
      idSuffix: 'bakery_delivery',
      category: 'livelihood',
      titleZh: '河街晨饼送货',
      summaryZh: '替河街面包房把两篮热麦饼送到码头税吏值房，熟悉王都外街动线并赚取零钱。',
      rewardHintZh: '铜币与热麦饼',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'quay_missing_boatman',
      category: 'local_inquiry',
      titleZh: '寻访迟归船工',
      summaryZh: '浅滩渡口的驳船学徒昨晚未归，沿河堤柳林打听他的去向。',
      rewardHintZh: '渡口人情与路费',
      recommendedLevel: 1,
    }),
  ]),
  homeland_morningstar_hearth: Object.freeze([
    Object.freeze({
      idSuffix: 'orchard_harvest_crates',
      category: 'livelihood',
      titleZh: '果园装筐帮工',
      summaryZh: '在晴野果园帮忙把熟透的红苹果分拣装车，换取农庄鲜果与铜币。',
      rewardHintZh: '鲜果口粮与铜币',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'mill_sluice_driftwood',
      category: 'local_errand',
      titleZh: '清理水渠浮木',
      summaryZh: '昨夜小雨冲来的枯枝卡住了磨坊引水闸，撬开浮木让水轮恢复运转。',
      rewardHintZh: '磨坊主谢礼',
      recommendedLevel: 1,
    }),
  ]),
  homeland_copperanvil_forge: Object.freeze([
    Object.freeze({
      idSuffix: 'furnace_ore_tally',
      category: 'livelihood',
      titleZh: '核对高炉矿单',
      summaryZh: '帮西山锻坊领班清点新到山麓的赤铜原矿筐数，并去食堂捎回早饭。',
      rewardHintZh: '学徒工钱与烤饼',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'shaft_timber_check',
      category: 'local_exploration',
      titleZh: '浅井坑木巡检',
      summaryZh: '跟随老矿工前往镇外浅层采石坑口，检查照明油灯与支护木桩是否牢靠。',
      rewardHintZh: '粗炼铜锭与火把',
      recommendedLevel: 1,
    }),
  ]),
  homeland_emeraldbough_glade: Object.freeze([
    Object.freeze({
      idSuffix: 'dye_herb_drying',
      category: 'livelihood',
      titleZh: '晾晒林间染草',
      summaryZh: '在白桦林驿的木廊下翻晒刚采回的菘蓝与茜草花叶，学习基础草木辨识。',
      rewardHintZh: '草药包与铜币',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'snare_trail_patrol',
      category: 'local_exploration',
      titleZh: '巡查林岸猎径',
      summaryZh: '沿镜湖外缘林道巡看三处警示木牌，清理野猪拱翻的路标石。',
      rewardHintZh: '巡林箭矢与干粮',
      recommendedLevel: 1,
    }),
  ]),
  homeland_ironthorn_march: Object.freeze([
    Object.freeze({
      idSuffix: 'stable_tack_mending',
      category: 'livelihood',
      titleZh: '修整边堡鞍具',
      summaryZh: '替北关马厩给巡逻驮马刷毛添草，并用蜂蜡修补冻硬的皮缰绳。',
      rewardHintZh: '御寒肉汤与铜币',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'snowpass_tracks_scout',
      category: 'local_exploration',
      titleZh: '查勘松林兽迹',
      summaryZh: '镇外雪坡昨夜出现灰狼脚印，在安全哨塔视野内确认狼群未靠近羊圈。',
      rewardHintZh: '边防赏钱与皮护腕',
      recommendedLevel: 1,
    }),
  ]),
  homeland_clifferry_coast: Object.freeze([
    Object.freeze({
      idSuffix: 'winch_rope_hauling',
      category: 'livelihood',
      titleZh: '悬渡码头盘缆',
      summaryZh: '在悬渡城下层泊位帮忙盘整浸涂松脂的麻绳缆索，把干鱼箱挂上升降吊篮。',
      rewardHintZh: '搬运工钱与咸鱼干',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'reef_beacon_oil',
      category: 'local_exploration',
      titleZh: '海岬风灯添油',
      summaryZh: '趁退潮沿石阶登上近岸海岬风灯台，替守灯老人补满鲸油壶。',
      rewardHintZh: '防风提灯与铜币',
      recommendedLevel: 1,
    }),
  ]),
  homeland_saltlamp_vales: Object.freeze([
    Object.freeze({
      idSuffix: 'saltlamp_wick_trim',
      category: 'livelihood',
      titleZh: '擦拭河桥盐灯',
      summaryZh: '沿七河石桥更换三盏盐晶灯罩的灯芯，顺路向沿岸商铺递送早报木牌。',
      rewardHintZh: '司灯津贴与热茶',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'reedbank_herb_basket',
      category: 'local_exploration',
      titleZh: '河湾采摘薄荷',
      summaryZh: '替镇上百草铺去上游清浅鹅卵石滩采一篮水薄荷与菖蒲根。',
      rewardHintZh: '止血药水与铜币',
      recommendedLevel: 1,
    }),
  ]),
  homeland_southbay_freeport: Object.freeze([
    Object.freeze({
      idSuffix: 'quay_cargo_manifest',
      category: 'livelihood',
      titleZh: '码头卸货清点',
      summaryZh: '在南湾栈桥核对靠岸商船卸下的陶罐海盐与香料麻袋，登记入库木牌。',
      rewardHintZh: '商会日结铜币',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'shoal_clam_gathering',
      category: 'local_exploration',
      titleZh: '退潮浅滩拾贝',
      summaryZh: '趁落潮去避风沙嘴拾取海胆与厚壳蛤蜊，卖给港边鱼汤摊或留作口粮。',
      rewardHintZh: '海鲜食材与零钱',
      recommendedLevel: 1,
    }),
  ]),
  homeland_galesteppe_camp: Object.freeze([
    Object.freeze({
      idSuffix: 'caravan_yak_fodder',
      category: 'livelihood',
      titleZh: '饲喂商队驮兽',
      summaryZh: '在拔营前替远行驼队铡好干草、检查鞍架绑带，向老商客打听高原路况。',
      rewardHintZh: '风干肉干与铜币',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'stray_foal_search',
      category: 'local_exploration',
      titleZh: '寻回走散马驹',
      summaryZh: '顺着缓坡草甸的蹄印找回贪吃青草的小马驹，带回牧圈木栏。',
      rewardHintZh: '牧民谢礼与皮水囊',
      recommendedLevel: 1,
    }),
  ]),
  homeland_underlands_gate: Object.freeze([
    Object.freeze({
      idSuffix: 'glowmoss_crate_sorting',
      category: 'livelihood',
      titleZh: '分拣荧光菌箱',
      summaryZh: '在门户石镇拱廊货坪将盐洞运来的夜光苔与白垩石块按成色分箱贴签。',
      rewardHintZh: '边贸铜币与夜光粉笔',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'portal_step_lanterns',
      category: 'local_exploration',
      titleZh: '巡检岩阶风灯',
      summaryZh: '沿通往下界门户的外层石阶检查五处壁龛防风灯，驱赶偷喝灯油的岩鼠。',
      rewardHintZh: '矿工护目巾与赏钱',
      recommendedLevel: 1,
    }),
  ]),
  homeland_mill_gorge_inn: Object.freeze([
    Object.freeze({
      idSuffix: 'inn_firewood_stack',
      category: 'livelihood',
      titleZh: '旅舍劈柴备火',
      summaryZh: '帮橡木桶旅舍把后院晾干的桦木劈成炉柴码齐，换取热汤与铜币。',
      rewardHintZh: '热汤与铜币',
      recommendedLevel: 1,
    }),
    Object.freeze({
      idSuffix: 'bridge_plank_check',
      category: 'local_exploration',
      titleZh: '检查溪桥木板',
      summaryZh: '去水车下游木桥钉牢两块松动的踏板，方便午后驴车通行。',
      rewardHintZh: '旅舍零钱',
      recommendedLevel: 1,
    }),
  ]),
});

const ORIGIN_BONUS_OPPORTUNITIES = Object.freeze({
  origin_border_hunter: Object.freeze({
    idSuffix: 'origin_hunter_pelt_trade',
    category: 'origin_craft',
    titleZh: '向皮货摊询价',
    summaryZh: '凭猎户经验去当地集市皮毛摊辨认当季毛皮成色，建立稳定的收购熟人。',
    rewardHintZh: '猎弓保养脂与行情线报',
    recommendedLevel: 1,
  }),
  origin_smith_apprentice: Object.freeze({
    idSuffix: 'origin_smith_bellows_shift',
    category: 'origin_craft',
    titleZh: '铁匠铺替班司锤',
    summaryZh: '去镇上铁匠炉台帮忙拉风箱并锻打一筐马蹄铁钉，借用砂轮修整随身兵刃。',
    rewardHintZh: '锻工日薪与磨刀石',
    recommendedLevel: 1,
  }),
  origin_south_sea_sailor: Object.freeze({
    idSuffix: 'origin_sailor_knot_rigging',
    category: 'origin_craft',
    titleZh: '修补渡船帆索',
    summaryZh: '用娴熟水手绳结替泊位船家编接磨损滑轮索，打听近期水路与海湾风向。',
    rewardHintZh: '船家酒钱与水路图记',
    recommendedLevel: 1,
  }),
  origin_fallen_scholar: Object.freeze({
    idSuffix: 'origin_scholar_letter_scribe',
    category: 'origin_craft',
    titleZh: '代写商契书信',
    summaryZh: '在集市茶棚替不识字的行商与农户誊写契据家书，体面赚取笔墨润资。',
    rewardHintZh: '润笔银铜与地方旧闻',
    recommendedLevel: 1,
  }),
  origin_wandering_herbalist: Object.freeze({
    idSuffix: 'origin_herbalist_salve_brew',
    category: 'origin_craft',
    titleZh: '熬制跌打草膏',
    summaryZh: '借当地药铺石臼捣碎车前草与蜂蜡，为搬运工配制几盒消肿止痛敷膏。',
    rewardHintZh: '空玻璃药瓶与诊金',
    recommendedLevel: 1,
  }),
  origin_street_urchin: Object.freeze({
    idSuffix: 'origin_urchin_alley_errand',
    category: 'origin_craft',
    titleZh: '街巷快腿传信',
    summaryZh: '凭着对市井巷道的敏锐眼力，替杂货铺掌柜把急件口信送到城门货栈。',
    rewardHintZh: '跑腿赏钱与暗巷捷径',
    recommendedLevel: 1,
  }),
  origin_woodland_scout: Object.freeze({
    idSuffix: 'origin_scout_road_markers',
    category: 'origin_craft',
    titleZh: '校勘城郊路标',
    summaryZh: '沿出镇驿道走一圈，替车马行记下泥泞积水路段与安全的露营背风坡。',
    rewardHintZh: '斥候津贴与行军干粮',
    recommendedLevel: 1,
  }),
  origin_caravan_clerk: Object.freeze({
    idSuffix: 'origin_clerk_ledger_audit',
    category: 'origin_craft',
    titleZh: '核算出入货账',
    summaryZh: '帮当地驿站货栈清查两本积压的骡车运费流水账，找出漏记的押金条目。',
    rewardHintZh: '账房分红与商队通行牌',
    recommendedLevel: 1,
  }),
});

/**
 * Produces a local acquaintance and 3 grounded Lv.1 starting opportunities
 * bound to the resolved homeland, settlement, and character origin.
 */
export function generateStartingOpportunities({
  homelandId,
  settlementId,
  settlementNameZh,
  originId,
  classId = 'fighter',
} = {}) {
  const acquaintanceTemplate =
    HOMELAND_ACQUAINTANCES[homelandId] || HOMELAND_ACQUAINTANCES.homeland_morningstar_capital;
  const baseList =
    HOMELAND_LOCAL_OPPORTUNITIES[homelandId] ||
    HOMELAND_LOCAL_OPPORTUNITIES.homeland_morningstar_capital;
  const originExtra =
    ORIGIN_BONUS_OPPORTUNITIES[originId] || ORIGIN_BONUS_OPPORTUNITIES.origin_border_hunter;

  const cleanSettlementId = String(settlementId || 'settlement_home').trim();
  const cleanSettlementZh = String(settlementNameZh || '当地聚落').trim();

  const acquaintance = {
    npcId: `${acquaintanceTemplate.npcId}_${cleanSettlementId}`,
    nameZh: acquaintanceTemplate.nameZh,
    roleZh: acquaintanceTemplate.roleZh,
    settlementId: cleanSettlementId,
    greetingZh: acquaintanceTemplate.greetingZh,
  };

  const rawItems = [...baseList.slice(0, 2), originExtra];
  const startingOpportunities = rawItems.map((item, idx) => ({
    opportunityId: `opp_${cleanSettlementId}_${item.idSuffix}_${idx + 1}`,
    category: item.category,
    titleZh: item.titleZh,
    summaryZh: `${cleanSettlementZh}：${item.summaryZh}`,
    rewardHintZh: item.rewardHintZh,
    recommendedLevel: 1,
    settlementId: cleanSettlementId,
    adaptedForClassId: String(classId || 'fighter'),
  }));

  return {
    acquaintance,
    startingOpportunities,
  };
}
