/**
 * src/systems/InteractiveNpcDialogueDirector.js
 * Chronicles of the Cinder Crown (《烬冠之门》) — V19 R4-08
 * Deep Interactive Face-to-Face NPC Dialogue & Context-Aware Social Exchange Director.
 *
 * Core Capabilities:
 *   1. Face-to-Face Work-Pause, Smooth Yaw/Head Orientation & Non-Clipping 3D Over-the-Shoulder
 *      Camera Solver (`computeDialogueOverShoulderCameraPose` & `orientNpcAndPauseWorkForDialogue`).
 *   2. 5-Dimensional Real-Time Context-Aware Dynamic Opening Lines (<= 36 Chinese chars):
 *      - Player Fashion Outfit & Fresh Cloth Dye Color
 *      - Following Pet Companion (Pastoral Hound, Calico Cat, Fox, Falcon, Otter)
 *      - Lingering Musical Instrument Performance Resonance (Lute, Bamboo Flute, Lyre)
 *      - Real-Time Twelve-Shichen Clock, Rain/Snow Weather & Local Venue
 *      - Past Concrete Human-Memory Callbacks via `HiddenAffinityEngine` ( strictly 0 numeric scores! )
 *   3. Low-Density 6-Chip Voxel-Icon Topic Stream (`SIX_DIALOGUE_TOPIC_CHIPS`):
 *      - [家常寒暄] Multi-turn progressive small talk (livelihood -> family -> worries, <= 38 chars/turn)
 *      - [打听风闻] Crisp 1-sentence local pointers (florist, auction house, vacant shop, ore vein, tide)
 *      - [行当服务] Seamless counter handoff (forge, flower/dye shop, dock charter, lease desk, tavern)
 *      - [赠礼示好] Context-sensitive gift reactions (bouquet, wine, hot dish, poultice) updating hidden memories
 *      - [邀请帮工] Invite NPC to staff player's leased shop/tavern/workshop based on organic rapport
 *      - [切磋讨教] Hands-on craft & folk-ballad duet mentoring (metallurgy, floral dye, secret dish, seamanship, ballad score)
 *
 * Hygiene Invariants:
 *   - Strictly 0 Unicode Emojis anywhere in file.
 *   - Strictly 0 spaced middle-dots anywhere in file.
 *   - Strictly 0 numerical affinity, percentage, discount, or progress-bar fields in any UI payload.
 */

import { t, resolveTerm } from '../i18n/index.js';
import {
  HiddenAffinityEngine,
  NpcLifePersona,
  CONCRETE_INTERACTION_MEMORY_CATALOG,
  NPC_LIFE_OCCUPATION_CATALOG,
  resolveShichenFromHour,
  classifyRoutineWeatherHazard
} from '../systems/HiddenAffinityAndNpcLifeAI.js';

import {
  getOrganicNpcDemeanorDialogue,
  formatCompactRpgDialogueExchange
} from '../data/WorldLoreAndDialogue.js';

import {
  getVoxelIconDataUrl,
  renderVoxelIconImgHtml,
  resolveItemOrDishToVoxelIconId
} from '../ui/VoxelIsometricIconRenderer.js';

import {
  FASHION_DYES_36_CATALOG,
  FASHION_COLLECTIONS_8,
  resolveFashionDyeEntry
} from './WardrobeFashionAndDyeSystem3D.js';

// ============================================================================
// 1. Constants: 6 Voxel-Icon Topic Chips, Attire/Dye, Pets, Gifts & Mentoring
// ============================================================================

export const DIALOGUE_TOPIC_CHIP_IDS = Object.freeze({
  CASUAL_CHAT: 'casual_chat',
  LOCAL_RUMORS: 'local_rumors',
  TRADE_SERVICE: 'trade_service',
  GIFT_OFFERING: 'gift_offering',
  INVITE_HIRELING: 'invite_hireling',
  MENTOR_EXCHANGE: 'mentor_exchange'
});

export const SIX_DIALOGUE_TOPIC_CHIPS = Object.freeze([
  Object.freeze({
    chipId: DIALOGUE_TOPIC_CHIP_IDS.CASUAL_CHAT,
    labelZh: '家常寒暄',
    shortHintZh: '聊聊近日生计与家里近况',
    voxelIconId: 'hud_campfire_rest'
  }),
  Object.freeze({
    chipId: DIALOGUE_TOPIC_CHIP_IDS.LOCAL_RUMORS,
    labelZh: '打听风闻',
    shortHintZh: '问问城中特色铺面与周边动向',
    voxelIconId: 'tool_brass_compass'
  }),
  Object.freeze({
    chipId: DIALOGUE_TOPIC_CHIP_IDS.TRADE_SERVICE,
    labelZh: '行当服务',
    shortHintZh: '看看店里买卖或手艺活计',
    voxelIconId: 'furn_oak_shop_counter'
  }),
  Object.freeze({
    chipId: DIALOGUE_TOPIC_CHIP_IDS.GIFT_OFFERING,
    labelZh: '赠礼示好',
    shortHintZh: '送上鲜花、美酒、热菜或草药膏',
    voxelIconId: 'ing_ancient_sunflower_head'
  }),
  Object.freeze({
    chipId: DIALOGUE_TOPIC_CHIP_IDS.INVITE_HIRELING,
    labelZh: '邀请帮工',
    shortHintZh: '请对方去你租下的铺面帮忙坐镇',
    voxelIconId: 'item_ornate_brass_key'
  }),
  Object.freeze({
    chipId: DIALOGUE_TOPIC_CHIP_IDS.MENTOR_EXCHANGE,
    labelZh: '切磋讨教',
    shortHintZh: '讨教手艺火候或合奏一曲',
    voxelIconId: 'wpn_lute_instrument'
  })
]);

export const PLAYER_FASHION_ATTIRE_TAGS = Object.freeze({
  royal_velvet_attire: Object.freeze({
    id: 'royal_velvet_attire',
    labelZh: '丝绒金线礼服',
    styleCategory: 'noble_luxury'
  }),
  blacksmith_scorched_apron: Object.freeze({
    id: 'blacksmith_scorched_apron',
    labelZh: '焦痕铁匠皮围裙',
    styleCategory: 'artisan_forge'
  }),
  floral_embroidered_tunic: Object.freeze({
    id: 'floral_embroidered_tunic',
    labelZh: '花语刺绣轻衫',
    styleCategory: 'floral_grace'
  }),
  mariner_oilskin_coat: Object.freeze({
    id: 'mariner_oilskin_coat',
    labelZh: '海狼防风涂油短褂',
    styleCategory: 'seafaring_salt'
  }),
  minstrel_feathered_cape: Object.freeze({
    id: 'minstrel_feathered_cape',
    labelZh: '游吟羽饰短披肩',
    styleCategory: 'bardic_traveler'
  }),
  wayfarer_linen_cloak: Object.freeze({
    id: 'wayfarer_linen_cloak',
    labelZh: '行旅粗麻斗篷',
    styleCategory: 'humble_traveler'
  })
});

export const DIALOGUE_GIFT_CATALOG = Object.freeze({
  fresh_flower_bouquet: Object.freeze({
    id: 'fresh_flower_bouquet',
    aliases: Object.freeze(['sunbend_rose_bouquet', 'wildflower_bouquet', 'morning_dew_lily', 'flower_bouquet']),
    labelZh: '晨露鲜花束',
    giftKind: 'flowers',
    voxelIconId: 'ing_ancient_sunflower_head'
  }),
  mellow_barley_wine: Object.freeze({
    id: 'mellow_barley_wine',
    aliases: Object.freeze(['aged_barley_ale', 'spiced_berry_wine', 'dwarven_stout_jug', 'rum_flask', 'fine_wine']),
    labelZh: '陈酿麦芽美酒',
    giftKind: 'wine',
    voxelIconId: 'item_gold_coin_pouch'
  }),
  piping_hot_dish: Object.freeze({
    id: 'piping_hot_dish',
    aliases: Object.freeze(['hot_braised_beef_stew', 'grilled_fish_skewer', 'scorpion_mushroom_hotpot', 'warm_soup']),
    labelZh: '热腾腾私房菜',
    giftKind: 'hot_food',
    voxelIconId: 'food_grilled_fish_skewer'
  }),
  herbal_healing_salve: Object.freeze({
    id: 'herbal_healing_salve',
    aliases: Object.freeze(['hundred_herb_poultice', 'linen_hemostatic_bandage', 'bamboo_charcoal_antidote_powder']),
    labelZh: '自熬百草跌打膏',
    giftKind: 'herbal_salve',
    voxelIconId: 'ing_moonpetal_healing_herb'
  }),
  spring_water_and_flower_seeds: Object.freeze({
    id: 'spring_water_and_flower_seeds',
    aliases: Object.freeze(['pure_mountain_spring_water', 'camellia_flower_seed_pouch', 'humus_moss_bundle', 'spring_water']),
    labelZh: '清冽山泉与花种包',
    giftKind: 'spring_seeds',
    voxelIconId: 'ing_moonpetal_healing_herb'
  }),
  fresh_island_seabass: Object.freeze({
    id: 'fresh_island_seabass',
    aliases: Object.freeze(['fresh_caught_island_seabass', 'pelagic_bluefin_tuna', 'coral_grouper_fish', 'fresh_sea_fish']),
    labelZh: '现钓海岛肥海鲈',
    giftKind: 'fresh_fish',
    voxelIconId: 'food_grilled_fish_skewer'
  }),
  worldly_coin_pouch: Object.freeze({
    id: 'worldly_coin_pouch',
    aliases: Object.freeze(['gold_coin_pouch', 'silver_ingot_purse', 'coin_bribe']),
    labelZh: '沉甸甸的金银钱袋',
    giftKind: 'worldly_coins',
    voxelIconId: 'item_gold_coin_pouch'
  })
});

export const V19_FOURTEEN_SPECIALIST_ROLE_IDS = Object.freeze([
  'silk_boutique_master_tailor',
  'florist_landlady',
  'master_luthier_artisan',
  'grand_banquet_master_chef',
  'royal_octagonal_auctioneer',
  'royal_prison_warden',
  'regional_coaching_postmaster',
  'pet_emporium_tamer',
  'artisan_carpenter_master',
  'building_material_foreman',
  'harbor_dockmaster',
  'rustic_village_well_peddler',
  'deepwell_dwarf_smelter_master',
  'myconid_spore_elder'
]);

// ============================================================================
// 2. Rich Persona & Occupation Conversational Profiles
//    Every spoken string is strictly 12 ~ 36 Chinese chars, 0 mechanic words!
// ============================================================================

export const INTERACTIVE_OCCUPATION_DIALOGUE_PROFILES = Object.freeze({
  blacksmith: Object.freeze({
    roleId: 'blacksmith',
    defaultNameZh: '铁砧老杜',
    titleZh: '炉火铁匠铺掌锤匠师',
    pauseWorkActionZh: '擦了把额头热汗，将重铁锤稳稳架回铁砧旁',
    servicePanelType: 'blacksmith_forge_counter',
    serviceNameZh: '锻炉打铁与修械台',
    hireRoleTitleZh: '坐镇铁匠',
    petFondness: 'fond_of_hounds',
    belovedGiftKinds: Object.freeze(['wine', 'hot_food']),
    dislikedGiftKinds: Object.freeze(['flowers']),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '炉火不等人，打铁得趁红铁没凉透。',
        '这几日城防营催货紧，实在没空闲聊。',
        '风箱拉了一整早，胳膊酸得很。'
      ]),
      civil: Object.freeze([
        '干我们这行，听锤头敲在钢上的脆响最踏实。',
        '犬子刚学拉风箱，总把炭火鼓得忽高忽低。',
        '就盼着北坡新运来的冷铁矿成色能纯些。'
      ]),
      warm: Object.freeze([
        '今早那炉白炭烧得旺，打出的锄头刃口锃亮！',
        '我家小子昨儿总算独立锻出一把不卷刃的菜刀啦。',
        '就是老风箱皮囊有些漏风，正琢磨找皮匠补补。'
      ]),
      confidant: Object.freeze([
        '这口老铁砧陪了我三十年，见着你就像见着自家人。',
        '犬子常念叨你的威风，非要给你打副好护腕。',
        '往后只要我这把骨头还抡得动锤，你的兵器包在我身上！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '北坡断崖松林下露着条浅层富铁矿，带把铁镐就能采。',
      '城南溪桥边新开了家花店，染斗篷的天然花汁最正宗。',
      '河畔长街东头有间带后院的空铺面，刚挂出招租木牌。',
      '钟楼西街的拍卖行每逢申时开槌，常有老匠人遗物。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '修刀还是买镐头？现银点清，概不赊欠。',
      civil: '炉温正合适，挑件趁手家伙还是打磨旧刃？',
      warm: '来得正好，刚出炉的好钢先紧着你挑！',
      confidant: '柜底压箱的秘银好料全给你留着，尽管开口！'
    }),
    giftReactionsZh: Object.freeze({
      wine: '哈哈，好烈的陈年麦酒！正好收锤后解解乏！',
      hot_food: '刚出锅的热肉菜！拉了一天风箱正饿得前胸贴后背呢！',
      herbal_salve: '多谢啦，抡锤震得虎口发麻，擦这跌打膏最顶用。',
      flowers: '大老爷们打铁满屋火星子，这娇贵花束别给我烤焦喽。'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '铁匠离了自家老炉子可干不了活，您另请高明吧。',
      civil: '多谢抬举，只是铺里压着十几把农具没交差，实在走不开。',
      warm: '你的工坊开张我必捧场，单日我带徒弟过去替你掌锤！',
      confidant: '一句话的事！我把家伙事搬过去，替你把锻坊招牌立起来！'
    }),
    recommendedPremisesId: 'anvil_street_smithy',
    recommendedPremisesNameZh: '铁匠街炉火工坊',
    assignedStaffRoleId: 'master_blacksmith',
    mentoringLesson: Object.freeze({
      techniqueId: 'technique_quench_flame_reading',
      unlockedAssetId: 'tempered_steel_longsword',
      techniqueCategory: 'smithy_metallurgy',
      techniqueTitleZh: '《观火辨温淬钢诀》',
      guardedRefusalZh: '看火候是铁匠吃饭的看家本事，可不轻易外传。',
      stepLessonsZh: Object.freeze([
        '瞧准了，钢坯烧到亮橘泛白时落锤，韧劲最足！',
        '入油淬火要顺着刃脊直插到底，刀身才不会拧弯。',
        '这手观火辨温的窍门你已摸透，往后重锻定能出精品！'
      ])
    })
  }),

  florist_landlady: Object.freeze({
    roleId: 'florist_landlady',
    defaultNameZh: '花匠老板娘芸娘',
    titleZh: '溪桥花语染坊女掌柜',
    pauseWorkActionZh: '放下细嘴铜浇花壶，用围裙轻轻拭去指尖花露',
    servicePanelType: 'flower_and_dye_boutique',
    serviceNameZh: '鲜花花束与草木染柜台',
    hireRoleTitleZh: '花艺与染织掌柜',
    petFondness: 'loves_all_pets',
    belovedGiftKinds: Object.freeze(['flowers', 'hot_food', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze(['wine']),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '看花请轻些迈步，别碰折了门边刚扦插的月季苗。',
        '小店只卖鲜花与草木染汁，不收来路不明的野草。',
        '天色不早了，我还要给暖房花盆换水呢。'
      ]),
      civil: Object.freeze([
        '清早带露水剪下的矢车菊，熬出的蓝色染汁最清透。',
        '小女一早提篮去南坡采山茶了，这会儿也该回来了。',
        '就怕夜里骤起霜冻，把檐下那几盆兰草冻坏了。'
      ]),
      warm: Object.freeze([
        '你瞧这盆金盏花开得多旺，闻着就叫人心里敞亮！',
        '我家丫头昨儿还夸你懂行，挑的花束配色格外雅致。',
        '近来城里流行染暖橙披风，我正愁茜草根不够用呢。'
      ]),
      confidant: Object.freeze([
        '每回你推门进来，满屋花草都像跟着精神了几分！',
        '后院那株百年白山茶今年开了双蒂，专门留了一枝给你。',
        '有你在街坊照应着，我们娘俩守着这间花铺安心极了。'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '想给时装换新色？用山茶与蓝靛调染，雨天也不掉色。',
      '河湾酒馆隔壁那间带花窗的吉屋正招租，摆茶座极雅致。',
      '灰港码头今早靠了艘南洋香料船，捎来了稀罕花种。',
      '广场喷泉边常有游吟琴师弹曲，听一会儿浑身都舒坦。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '花束明码标价摆在竹架上，挑好莫乱掐花瓣。',
      civil: '想挑束带露鲜花送朋友，还是给衣裳调一缸新染汁？',
      warm: '刚剪下的晨露玫瑰还挂着水珠呢，快挑两束喜欢的！',
      confidant: '后院暖房最娇贵的几色花材和秘调染膏，随你取用！'
    }),
    giftReactionsZh: Object.freeze({
      flowers: '呀，这束山野花搭得真灵秀，我这就找只青瓷瓶养起来！',
      hot_food: '剪了一上午花枝还没顾上做饭，这热菜可真是雪中送炭！',
      herbal_salve: '修剪玫瑰刺常扎破手指，这盒草药膏太贴心了。',
      wine: '多谢好意，只是酒气重了容易熏蔫暖房里的娇花，我少沾酒。'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '暖房里几十盆娇花离不得人伺候，外头的活我接不了。',
      civil: '多谢东家看重，只是这几缸染布正到固色关头，走不开身。',
      warm: '好呀！午后花市散了，我就抱几盆鲜花去把你铺子装点妥当！',
      confidant: '包在我身上！我去你店里主理迎客花艺与账目，管叫满堂生香！'
    }),
    recommendedPremisesId: 'herb_lane_apothecary',
    recommendedPremisesNameZh: '百草巷炼金药庐',
    assignedStaffRoleId: 'apothecary_herbalist',
    mentoringLesson: Object.freeze({
      techniqueId: 'recipe_petal_mordant_dye_and_tea',
      unlockedAssetId: 'dye_madder_crimson',
      techniqueCategory: 'natural_garment_dye',
      techniqueTitleZh: '《花露明矾固色染方》',
      guardedRefusalZh: '草木固色是小店安身立命的秘方，恕难告知外人。',
      stepLessonsZh: Object.freeze([
        '花瓣捣汁时得加少许山泉明矾，染出的布料才鲜亮耐洗。',
        '阴干时避开正午烈日，丝绸与麻布吃色才会均匀柔和。',
        '这套草木花露固色法你已学会，随时能染出上品衣色啦！'
      ])
    })
  }),

  pelagic_mariner: Object.freeze({
    roleId: 'pelagic_mariner',
    defaultNameZh: '老水手独眼韩',
    titleZh: '灰港礁角灯塔老舵手',
    pauseWorkActionZh: '盘好手中粗麻缆绳，磕了磕海泡石烟斗迎风转向你',
    servicePanelType: 'seafaring_harbor_charter',
    serviceNameZh: '船坞泊位与远洋补给台',
    hireRoleTitleZh: '远洋领航大副',
    petFondness: 'fond_of_hounds_and_cats',
    belovedGiftKinds: Object.freeze(['wine', 'hot_food', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '海风带腥味，半个时辰内准有阵雨，没事早些回岸上。',
        '没摸过舵轮的旱鸭子，少在防波堤边探头探脑。',
        '潮水要退了，我还得去紧一紧舢板的锚链。'
      ]),
      civil: Object.freeze([
        '在海上漂了半辈子，听不见浪拍礁石声反倒睡不踏实。',
        '我那小侄子刚上双桅商船当水手，也不知晕不晕浪。',
        '外海珊瑚礁那边的浮标被大浪冲歪了，得空得去扶正。'
      ]),
      warm: Object.freeze([
        '今早顺着暖流钓上两条大海鲈，肉紧实得像蒜瓣！',
        '小侄子托海鸥信捎话回来，说他已经敢爬主桅瞭望台啦！',
        '这老风湿腿一到阴雨天就发酸，幸好还能掌得稳船舵。'
      ]),
      confidant: Object.freeze([
        '跟你在甲板上并肩吹海风，就像回到年轻时闯八海的岁月！',
        '当年老船长留下的那张古沉船海图，我只信得过交给你。',
        '只要你升起帆旗，老头子这双眼睛随时替你盯着暗礁！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '灰港三号栈桥停着造好的双桅帆船，备足淡水柠檬就能出海。',
      '正东偏南二十里外水色发深蓝处，常有金枪鱼群追饵跃出水面。',
      '海港杂货铺新到了黄铜六分仪与单筒望远镜，跑远洋少不了。',
      '城里临河那排空栈房刚挂牌出租，拿来囤海货最方便。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '租船出海先验淡水桶和沥青锤包，少一样不放行。',
      civil: '今日风向顺当，要查看泊位出航还是补充远洋干粮？',
      warm: '船底海蛎子刚替你刮干净，升起侧帆就能痛快出海！',
      confidant: '整支船队与头号深水泊位随时待命，船长下令起锚吧！'
    }),
    giftReactionsZh: Object.freeze({
      wine: '哈！一口烈酒下肚，三十年海风刮进骨头的寒气全散喽！',
      hot_food: '在塔上啃了三天咸鱼干，这口热菜香得老头子差点咬着舌头！',
      herbal_salve: '正愁阴雨天老寒腿犯酸呢，这盒活血百草膏太顶事了！',
      flowers: '孤礁上常年只有海草味，摆束鲜花在窗台倒也添几分生气。'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '老骨头守惯了海边灯塔，不替摸不清底细的外乡人跑腿。',
      civil: '多谢相邀，只是今夜外海雾重，灯塔没人添鲸油可要出大事。',
      warm: '等徒弟接了夜班，我就去你临港铺子帮忙验看远洋海货！',
      confidant: '替班已交接妥当！往后你船队掌舵与港栈调度全交给我老韩！'
    }),
    recommendedPremisesId: 'harbor_pier_fish_warehouse',
    recommendedPremisesNameZh: '南洋海港船坞栈房',
    assignedStaffRoleId: 'harbor_quartermaster',
    mentoringLesson: Object.freeze({
      techniqueId: 'technique_quartering_wind_seamanship',
      unlockedAssetId: 'song_11_haul_the_staysail',
      techniqueCategory: 'seafaring_navigation',
      techniqueTitleZh: '《斜风抢潮识礁诀》',
      guardedRefusalZh: '外海行船的保命口诀，只教真正敬畏大海的水手。',
      stepLessonsZh: Object.freeze([
        '遇上顶头逆风别硬闯，斜切四十五度走之字形最能借风力！',
        '海面无风却泛起一圈白沫，底下十有八九藏着浅水暗礁。',
        '斜风操帆与听浪辨礁你都学成啦，八海风浪尽可去闯！'
      ])
    })
  }),

  wandering_lute_minstrel: Object.freeze({
    roleId: 'wandering_lute_minstrel',
    defaultNameZh: '游吟诗人鲁特',
    titleZh: '走唱四方的鲁特琴歌者',
    pauseWorkActionZh: '五指轻按琴弦收住尾音，怀抱鲁特琴朝你潇洒颔首',
    servicePanelType: 'lute_and_sheet_music_desk',
    serviceNameZh: '乐器调音与民谣曲谱摊',
    hireRoleTitleZh: '酒肆驻唱琴师',
    petFondness: 'loves_all_pets',
    belovedGiftKinds: Object.freeze(['wine', 'flowers', 'hot_food']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '听曲随喜投枚铜板，不听也请莫挡着过路客的脚步。',
        '琴弦刚被潮气泡松了，我正忙着重新拧轴调音呢。',
        '江湖卖唱只求糊口，贵人若有烦心事不妨去酒馆买醉。'
      ]),
      civil: Object.freeze([
        '走过十几个镇子，还是这儿傍晚的炊烟味最让人安心。',
        '我那师妹随商队去南境采风了，约好秋后在河湾汇合。',
        '旧羊皮琴弦快磨断了，得攒几个钱去杂货铺换副新蚕丝弦。'
      ]),
      warm: Object.freeze([
        '昨晚在篝火边唱起你们闯山谷的段子，满堂酒客都在叫好！',
        '师妹来信说谱了首海港船歌，等她回来咱们一起合奏！',
        '要是镇上能有间常驻遮雨的热闹酒肆，弹琴就不怕淋湿琴箱啦。'
      ]),
      confidant: Object.freeze([
        '世上英雄豪杰我唱过许多，唯独你活得既有肝胆又有烟火气！',
        '这把老鲁特琴的每根弦都记着咱俩同饮共歌的痛快夜晚。',
        '你走到哪儿，我的新歌就写到哪儿，定叫四海都传唱这段佳话！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '在街心或酒馆弹一曲欢快鲁特琴，周围街坊干活都会轻快不少。',
      '城南花店老板娘最懂配色，穿新染斗篷去准能聊得投机。',
      '河畔有间宽敞空铺正招租，若改成小酒馆摆上琴台准保红火！',
      '灰港码头最近能雇双桅船出海，听说外海孤岛藏着古歌碑。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '抄曲谱或挑竹笛按价付银，试音请轻拨琴弦。',
      civil: '想挑把顺手的鲁特琴竹笛，还是抄几页四方民谣曲谱？',
      warm: '刚校好音的苦竹横笛留给你了，吹起来清亮得很！',
      confidant: '我攒了半生的孤本古曲谱全在琴匣里，喜欢哪首尽管拿去！'
    }),
    giftReactionsZh: Object.freeze({
      wine: '美酒润嗓，琴音更亮！来，干了这杯我即兴为你弹一曲！',
      flowers: '鲜花配琴歌，风雅至极！我这就把它别在琴头木雕上！',
      hot_food: '唱了半宿肚子正咕咕叫呢，这口热菜比金子还让人欢喜！',
      herbal_salve: '常年按弦指腹全是血泡老茧，这盒药膏真是帮了大忙。'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '风里的鸟儿关不进陌生的笼子，我不去生人的店里卖唱。',
      civil: '多谢盛情，只是这几日已答应在广场茶棚连唱三晚，不便失约。',
      warm: '妙极了！每逢傍晚掌灯时分，我就抱琴去你酒馆替你聚拢人气！',
      confidant: '知音相邀岂有不从！我这就驻唱你的河畔酒肆，叫它夜夜客满！'
    }),
    recommendedPremisesId: 'riverside_hearth_tavern',
    recommendedPremisesNameZh: '临河木廊小酒馆',
    assignedStaffRoleId: 'resident_tavern_bard',
    mentoringLesson: Object.freeze({
      techniqueId: 'score_ballad_of_the_gorge_mill',
      unlockedAssetId: 'song_01_millwheel_waltz',
      techniqueCategory: 'bardic_song_score',
      techniqueTitleZh: '《水车峡谷晚风谣》合奏曲谱',
      guardedRefusalZh: '合奏讲究心意相通，咱俩眼下还不熟，改日再聊琴艺吧。',
      stepLessonsZh: Object.freeze([
        '右手拨弦莫太急，像晚风吹过水车木轮那样一拍一顿。',
        '对啦，到副歌转调时指尖轻揉半音，乡愁味一下就出来了！',
        '合奏得天衣无缝！这首《水车峡谷晚风谣》曲谱归你啦！'
      ])
    })
  }),

  tavern_landlady: Object.freeze({
    roleId: 'tavern_landlady',
    defaultNameZh: '麦酒娘玛尔塔',
    titleZh: '橡木桶酒肆当家老板娘',
    pauseWorkActionZh: '停下擦拭锡酒杯的抹布，笑着把炉边空凳往外拉了拉',
    servicePanelType: 'tavern_hearth_counter',
    serviceNameZh: '酒肆热食与客房吧台',
    hireRoleTitleZh: '大厨兼当家掌勺',
    petFondness: 'loves_all_pets',
    belovedGiftKinds: Object.freeze(['flowers', 'wine', 'hot_food']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '小店规矩先钱后酒，谁也不许在屋里亮刀子闹事。',
        '跑堂伙计今儿请假，我一个人正忙得脚不沾地呢。',
        '喝完热汤早些歇息，夜里风寒少在街上瞎转悠。'
      ]),
      civil: Object.freeze([
        '每天天不亮就得起来揉面吊高汤，闻见肉香才算踏实。',
        '表妹阿秀新学了几道河鲜菜，手艺越来越像样了。',
        '就盼着今年麦子丰收，秋后酿新酒的本钱能轻省些。'
      ]),
      warm: Object.freeze([
        '今儿炖的牛腩加了向阳农庄的香料，满条街都能闻着香！',
        '街坊们下工都爱聚我这儿吹牛，听着笑声浑身都不累了。',
        '靠壁炉那张老橡木桌我总留着，就怕你们回来没暖和地儿坐。'
      ]),
      confidant: Object.freeze([
        '你们几个平平安安坐在桌边大口吃饭，比赚多少银子都开心！',
        '酒窖最里头那两坛十年陈酿，除了你谁来我都不舍得拍泥封。',
        '往后不管外头世道怎么变，这扇门后永远有你们一口热汤饭！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '桥头那间临河空铺面带现成大灶台，租下来开分号最划算。',
      '城南花店芸娘调的草木染汁一绝，不少姑娘专门去染披风。',
      '灰港刚靠岸的渔船带回了肥石斑，去晚了可就被抢光啦。',
      '铁匠老杜嘴硬心软，捎壶烈麦酒过去找他准能聊痛快。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '热汤黑面包还是麦酒？铜板放木盘里就行。',
      civil: '烤羊排刚出炉滋滋冒油，配扎冰麦酒歇歇脚吧！',
      warm: '老位置早替你擦干净啦，今儿炖了最烂乎的牛腩锅！',
      confidant: '自家人进门甭掏钱袋，后厨私房好菜这就给你端上来！'
    }),
    giftReactionsZh: Object.freeze({
      flowers: '哟，多少年没收过这么水灵的鲜花了，摆吧台上真亮堂！',
      wine: '行家呀，一闻这酒香就知是地道老窖，今晚咱们小酌两盅！',
      hot_food: '天天给别人做饭，难得尝口你送的热菜，手艺真不赖！',
      herbal_salve: '整天端大铁锅手腕正酸痛呢，你可真是姐的贴心人！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '我自己这一摊子酒客还顾不过来，哪有工夫替生人掌勺。',
      civil: '多谢看重，只是老店熟客天天来喝早汤，眼下实在脱不开身。',
      warm: '行呀！我派表妹阿秀过去替你掌勺，我傍晚也去帮你盯灶台！',
      confidant: '咱俩不分彼此！我亲自去你新酒肆把头锅招牌菜烧旺起来！'
    }),
    recommendedPremisesId: 'riverside_hearth_tavern',
    recommendedPremisesNameZh: '临河木廊小酒馆',
    assignedStaffRoleId: 'tavern_hearth_cook',
    mentoringLesson: Object.freeze({
      techniqueId: 'recipe_riverside_spiced_fish_pot',
      unlockedAssetId: 'eight_treasure_roast_goose_platter',
      techniqueCategory: 'culinary_secret_recipe',
      techniqueTitleZh: '《河畔酒香焖鲜鱼谱》',
      guardedRefusalZh: '祖传汤底的香料配比可不随便外传，熟了以后再说吧。',
      stepLessonsZh: Object.freeze([
        '煎鱼前锅底先拿生姜擦一遍，鱼皮入油就完整不破相。',
        '淋入半碗黑麦酒焖三息再撒紫苏叶，腥气全化成鲜甜！',
        '这道《河畔酒香焖鲜鱼谱》全教会你啦，野炊也能烧大菜！'
      ])
    })
  }),

  general_townsfolk: Object.freeze({
    roleId: 'general_townsfolk',
    defaultNameZh: '热心街坊老周',
    titleZh: '坊市本分街坊掌柜',
    pauseWorkActionZh: '放下手头忙活的麻绳货篓，拍了拍衣襟转身面向你',
    servicePanelType: 'general_trade_counter',
    serviceNameZh: '坊市日用百货与便民柜台',
    hireRoleTitleZh: '店铺坐堂掌柜',
    petFondness: 'fond_of_hounds_and_cats',
    belovedGiftKinds: Object.freeze(['hot_food', 'herbal_salve', 'wine', 'flowers']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '街面上人多眼杂，买完东西各自忙活去吧。',
        '小本营生挣几个辛苦铜板，经不起折腾。',
        '天快变了，我还得赶紧把门前货篓收进屋里。'
      ]),
      civil: Object.freeze([
        '在这条青石街住了二十年，日子虽平淡倒也安稳。',
        '家里老人这两天胃口好多了，多亏巷口药铺的草药茶。',
        '听说海港那边船路通了，往后南北杂货就更齐全喽。'
      ]),
      warm: Object.freeze([
        '见着你在街上走动，大伙心里都觉得踏实不少！',
        '昨儿隔壁大婶还念叨，说你待街坊和气又没架子。',
        '你要是打算在城里长住，租个带院的铺面最舒心。'
      ]),
      confidant: Object.freeze([
        '咱们这条街谁不把你当自家亲人，有事尽管言语一声！',
        '家里新腌了一坛脆萝卜，回头装一罐给你带路上配粥。',
        '不管你在外头闯多大风浪，回这条街永远有人替你热着茶！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '找沈房牙管事就能签租契，租下空铺摆上柜台就能开门迎客。',
      '城南溪桥花店不光卖花束，还能给斗篷礼服染各种鲜亮颜色。',
      '带着风干牛肉干在城郊林边转转，常能遇上亲人的田园猎犬。',
      '去海港栈桥找港务官，随时能掌舵小帆船出海钓鱼探岛。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '货架上明码实价，挑准了当面点清铜板。',
      civil: '客官随便挑，绳索、火镰、鱼篓今日刚补齐货。',
      warm: '给你留了最结实的樟木匣和竹篓，零头我替你抹啦！',
      confidant: '自家兄弟用啥尽管拿，后院压箱的好货全向你敞开！'
    }),
    giftReactionsZh: Object.freeze({
      flowers: '这花束真喜庆，插在柜台瓷瓶里整间屋子都亮堂了！',
      wine: '好酒啊！留着今晚收摊跟老伴温一壶解解乏！',
      hot_food: '哎呀太客气了，这热乎饭菜闻着就叫人食指大动！',
      herbal_salve: '搬货常闪着腰背，这盒百草跌打膏真是送到心坎上了！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '素不相识的，我哪敢随便接管人家的铺面账本。',
      civil: '多谢抬举，只是家里老小还要照应，眼下实在抽不开身。',
      warm: '行啊！下午我让徒弟盯摊子，我过去帮你把新铺货架理顺！',
      confidant: '咱俩谁跟谁！你那新铺子缺人管账，我明早卯时就去开门！'
    }),
    recommendedPremisesId: 'valley_corner_shop',
    recommendedPremisesNameZh: '碎石驿街角百货小铺',
    assignedStaffRoleId: 'general_shopkeeper',
    mentoringLesson: Object.freeze({
      techniqueId: 'technique_street_abacus_ledger',
      unlockedAssetId: 'joiner_oak_shop_counter',
      techniqueCategory: 'merchant_ledger_craft',
      techniqueTitleZh: '《坊市十三档珠算盘货诀》',
      guardedRefusalZh: '生意场上的盘货门道，等咱们熟络些再慢慢聊不迟。',
      stepLessonsZh: Object.freeze([
        '开铺迎客先看门前幌子正不正，货架前排摆日用快销品最聚客。',
        '阴雨天多备防潮樟木匣与油布，晴好天把鲜货摆上檐下敞亮处。',
        '这套看店盘货的生意经你已烂熟于心，当大掌柜准保红火！'
      ])
    })
  }),

  silk_boutique_master_tailor: Object.freeze({
    roleId: 'silk_boutique_master_tailor',
    defaultNameZh: '首席裁缝薇薇安',
    titleZh: '锦绣绸缎成衣庄量裁染师',
    pauseWorkActionZh: '将银顶针轻套指尖，放下量衣软尺优雅转身打量你',
    servicePanelType: 'tailor_silk_and_dye_boutique',
    serviceNameZh: '锦绣成衣量裁与双色染缸',
    hireRoleTitleZh: '首席锦衣裁缝师',
    recommendedPremisesId: 'valley_corner_shop',
    recommendedPremisesNameZh: '碎石驿街角百货小铺',
    assignedStaffRoleId: 'tailor_couturier',
    petFondness: 'fond_of_cats',
    belovedGiftKinds: Object.freeze(['flowers', 'spring_seeds', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze(['fresh_fish']),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '泥靴请勿踩上波斯绒毯，云锦沾了灰可难清理。',
        '宫廷晚宴的十几套天鹅绒礼服正赶工，恕难久陪。',
        '不懂草木矿物媒染的人，往往把好绸缎染花了色。'
      ]),
      civil: Object.freeze([
        '好的剪裁不靠堆金砌玉，肩线贴合走起路来才有神采。',
        '小徒弟今早熬青金石染浆总算没起浮沫，长进不少。',
        '南洋来的生丝韧性极佳，正琢磨配山茶粉做春装披肩。'
      ]),
      warm: Object.freeze([
        '看你穿戴越来越讲究，咱们成衣庄的街面都跟着亮堂！',
        '昨儿几位贵妇还打听，说你身上那抹撞色滚边是哪儿染的。',
        '用蜂蜡先封住黄铜搭扣再下染缸，金属件就能锃亮如初。'
      ]),
      confidant: Object.freeze([
        '裁衣半生阅人无数，唯独你穿出了锦绣底下真正的豪侠气！',
        '内室那匹压箱底的月华天鹅绒，我一直留着等你凯旋开剪。',
        '往后你的行头与商号衣橱全包在我身上，绝不输王都排面！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '双通道染色可分别调主布与滚边，铜扣皮底半点不会串色。',
      '溪桥花铺芸娘萃的花露染膏最鲜嫩，拿来染轻衫一绝。',
      '八角拍卖行偶有前朝先王金线披风上拍，收藏穿戴两相宜。',
      '庄园织布机配自家种的亚麻羊毛，亲手裁衣最有烟火味。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '成衣与三十六色染匣按牌论价，试衣前请先净手。',
      civil: '客官想量身挑件天鹅绒礼装，还是给披风调个双色新染？',
      warm: '刚出缸的青金石蓝与茜草红正透亮，快来试衣镜前比比！',
      confidant: '内库孤品礼装与三十六色秘染全向你敞开，随心搭配！'
    }),
    giftReactionsZh: Object.freeze({
      flowers: '这束带露鲜花配色太灵了，正好给我下一季春装做色卡！',
      spring_seeds: '上好的天然花种与清泉！拿来调头道花露染汁再妙不过！',
      herbal_salve: '日夜捏银针指尖常酸痛，这盒护手草药膏真是送到心坎里了。',
      wine: '浅酌一口果酒倒也助兴，只是裁衣时手要稳，不敢多贪杯。',
      hot_food: '多谢款待，我先搁在侧间小几上，免得油烟熏着了云锦。',
      fresh_fish: '哎呀快拿远些，海鱼腥气若是沾上天鹅绒可就洗不掉啦！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '我这双手只裁王都上等织锦，寻常街边小铺可请不动我。',
      civil: '多谢东家青眼，只是宫廷舞会的礼服订单压着，眼下走不开。',
      warm: '你的铺子格调雅致！每逢休市日我就抱染匣过去帮你坐镇量裁！',
      confidant: '一句话！我把锦绣分号直接设进你店里，亲自替你主理华服柜台！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'dye_lapis_royal_blue',
      unlockedAssetId: 'dye_lapis_royal_blue',
      techniqueCategory: 'natural_garment_dye',
      techniqueTitleZh: '《青金蜂蜡双通道防染诀》',
      guardedRefusalZh: '双色防染不串色是本庄看家绝活，外人可学不来。',
      stepLessonsZh: Object.freeze([
        '下缸前先拿温蜂蜡涂满铜扣与滚边，主布吃足青金石色也不串染。',
        '刮去蜂蜡再浸茜草或蜜蜡副缸，冷泉过三遍便能锁住双色明暗！',
        '这套双通道天然防染诀你已融会贯通，这匣青金皇家蓝秘染归你啦！'
      ])
    })
  }),

  master_luthier_artisan: Object.freeze({
    roleId: 'master_luthier_artisan',
    defaultNameZh: '老制琴师奥托',
    titleZh: '天籁珍奇乐器坊首席斫琴师',
    pauseWorkActionZh: '摘下校音放大铜镜，轻抚云杉琴箱止住余振转向你',
    servicePanelType: 'luthier_instrument_conservatory_counter',
    serviceNameZh: '十二珍奇乐器与古曲谱柜台',
    hireRoleTitleZh: '驻店制琴调律大师',
    recommendedPremisesId: 'riverside_hearth_tavern',
    recommendedPremisesNameZh: '临河木廊小酒馆',
    assignedStaffRoleId: 'resident_bard_luthier',
    petFondness: 'fond_of_cats',
    belovedGiftKinds: Object.freeze(['wine', 'flowers', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze(['fresh_fish']),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '嘘，轻些说话，我正在听这面十年云杉音板的泛音。',
        '手上有汗渍油污切莫乱拨竖琴弦，羊肠弦娇贵得很。',
        '好琴三年才得一具，急躁客人请去街摊买粗竹哨吧。'
      ]),
      civil: Object.freeze([
        '北岭背阴处的老云杉纹理最匀，做鲁特琴面板声音像泉水。',
        '小徒弟总算学会给银键长笛垫软木了，吹高音不再漏气。',
        '草原商队捎来的马头琴松香味道醇厚，拉长弓极有苍茫感。'
      ]),
      warm: Object.freeze([
        '每回听你在街心弹奏，我这老耳朵都觉得舒坦极了！',
        '跨三个八度转调最考指力，你如今换把位已经丝毫不乱啦。',
        '我正用梨木给你打磨一副备用琴码，装上后高音能更透亮三分！'
      ]),
      confidant: Object.freeze([
        '斫琴五十载得遇你这位知音，老夫那些孤本名琴总算有了归宿！',
        '内室那块千年雷击云杉芯材，我已按你的手型开好琴颈弧度。',
        '只要有你弹唱的地方，老夫随时背着调律匣替你护琴校音！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '弹奏时切换低中高三八度音域，酒馆宾客与随行伙伴都会驻足喝彩。',
      '巧匠家具行鲁老头攒的音箱木榫不靠一根铁钉，共鸣绝佳。',
      '三层迎宾大酒楼二楼设有听曲雅座，带把好琴去弹唱最聚人气。',
      '翠枝林地传出的月下竖琴古谱共有三十六首名曲散落四国。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '十二类乐器皆已校准音律，试音请轻拨，按牌付银。',
      civil: '知音请进，想挑把云杉鲁特琴、银键长笛还是抄录古曲谱？',
      warm: '刚上好琥珀虫胶漆的梨木琴音色正醇，快坐下试弹一曲！',
      confidant: '全坊十二珍奇名琴与三十六卷秘藏曲谱随你品鉴取用！'
    }),
    giftReactionsZh: Object.freeze({
      wine: '妙哉！温一盅醇酒听雨校琴，手指都轻快了几分！',
      flowers: '清雅花香配木头松香，搁在谱架边看着就让人文思泉涌！',
      herbal_salve: '刨木拧弦磨了一手老茧，擦上这百草膏活血舒筋真管用。',
      hot_food: '多谢记挂！刚校完三把竖琴正腹中空空，这热菜太香了。',
      fresh_fish: '活鱼水汽腥气太重，快拎去大酒楼吧，别熏潮了我的老琴木。'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '制琴得守着恒温木窖里的老木料，外头酒馆嘈杂，老夫不去。',
      civil: '承蒙盛情，只是坊里还有三把宫廷十二弦鲁特琴急着交差呢。',
      warm: '难得你那临河酒馆设了琴台，每逢傍晚掌灯我就过去调律驻奏！',
      confidant: '知音开席岂能无琴！我这就常驻你的临河酒馆，叫四方歌者皆来汇集！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'song_19_emerald_bough_moon_harp',
      unlockedAssetId: 'song_19_emerald_bough_moon_harp',
      techniqueCategory: 'bardic_song_score',
      techniqueTitleZh: '《翠枝月下竖琴泛音调律谱》',
      guardedRefusalZh: '高阶三八度泛音指法须静心苦练，浮躁之人恕难轻授。',
      stepLessonsZh: Object.freeze([
        '左手虚触十二品弦节，右手拨弦即离，清越泛音便如月露滴落。',
        '低八度拇指稳托和弦根音，高八度无名指轻勾旋律，层次立现！',
        '妙极！这卷《翠枝月下竖琴泛音调律谱》与调律秘法全传授给你啦！'
      ])
    })
  }),

  grand_banquet_master_chef: Object.freeze({
    roleId: 'grand_banquet_master_chef',
    defaultNameZh: '陆大掌柜',
    titleZh: '三层飞檐迎宾大酒楼掌勺东家',
    pauseWorkActionZh: '将亮铜炒勺稳搁灶沿，搭着雪白肩巾满面春风迎向你',
    servicePanelType: 'grand_banquet_restaurant_counter',
    serviceNameZh: '三层迎宾御宴与窖藏美酒席',
    hireRoleTitleZh: '迎宾头灶总厨',
    recommendedPremisesId: 'riverside_hearth_tavern',
    recommendedPremisesNameZh: '临河木廊小酒馆',
    assignedStaffRoleId: 'head_banquet_chef',
    petFondness: 'fond_of_hounds_and_cats',
    belovedGiftKinds: Object.freeze(['fresh_fish', 'wine', 'hot_food']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '迎宾楼午晚两市百桌席面，点菜看牌，后厨重地闲人莫入。',
        '烧大席最忌火候断档，没事别站在传菜口挡着跑堂伙计。',
        '不新鲜的隔夜死鱼本店一概不收，砸不起百年老招牌。'
      ]),
      civil: Object.freeze([
        '吊高汤得用老母鸡配金华火腿文火煨足四个时辰，汤色才清亮如金。',
        '好菜还得配好器皿，八珍烧鹅上青花大圆盘，热汤入紫砂暖盅。',
        '最近外海暖流到了，要是能收着现钓的肥海鲈，清蒸香煎都是一绝！'
      ]),
      warm: Object.freeze([
        '一闻见你进门我就叫学徒把头灶旺火提起来了，今天给你露一手！',
        '你上次捎来的海岛香料配烤山雉简直神了，满楼食客都在问方子！',
        '后厨刚置办了一套描金白瓷高足盘，专门留着给你摆大菜招待同伴。'
      ]),
      confidant: Object.freeze([
        '掌勺半辈子烧过无数官宴，最痛快还是给你们这群真英雄热菜温酒！',
        '地窖最深处那三坛三十年琥珀陈酿，除了你谁来我都不肯拍泥封。',
        '不管你们远征走多远，只要推开迎宾楼大门，头锅热汤永远冒着香！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '出海钓回鲜活海鲈或石斑拎来找我，给你烧最地道的黄油柠檬煎鱼排！',
      '讲究的席面菜配器皿有门道，烈酒用锡壶银爵，炖菜用双耳砂锅最锁香。',
      '临河木廊那处可租酒馆自带水岸露台，摆上橡木长桌开分号准红火！',
      '地下菌林出产的金边松露与白玉蕈无毒鲜甜，熬鸡汤能鲜掉眉毛。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '一楼点散菜，二楼设雅席，酒菜明码实价请先入座。',
      civil: '贵客里面请！八珍脆皮烧鹅刚出炉，配壶十年琥珀老酒尝尝？',
      warm: '望江雅座早替你留好啦，今儿有刚上岸的肥海鲈与松露烤山雉！',
      confidant: '自家人上席甭看账单，满楼山珍海味与陈年御酒今日管够！'
    }),
    giftReactionsZh: Object.freeze({
      fresh_fish: '好家伙！这尾现钓海岛肥海鲈鱼鳃鲜红肉如蒜瓣，老陆给你烧绝活！',
      wine: '一闻酒香就知是陈年老窖好货，配今晚的岩盐烧鹅简直绝配！',
      hot_food: '行啊！这道菜火候收汁极见功力，连我这老厨子都要竖大拇指！',
      flowers: '摆在三楼迎宾花几上清雅喜庆，食客看着胃口都能多开两分！',
      herbal_salve: '天天颠大铁勺手腕常酸胀，这盒活血药膏可真是及时雨！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '迎宾楼一日百桌宴席全靠我掌头灶，哪有工夫去小酒馆帮厨。',
      civil: '东家抬爱了，只是月底王都商会大宴已收了定金，眼下实在脱不开身。',
      warm: '你的临河酒馆风味地道！午市忙完我带二厨过去替你掌头灶烧招牌菜！',
      confidant: '没二话！我把迎宾楼托给大徒弟，亲自去你酒馆掌大勺立天下第一味！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'v19_sea_01_butter_lemon_seared_seabass',
      unlockedAssetId: 'v19_sea_01_butter_lemon_seared_seabass',
      techniqueCategory: 'culinary_secret_recipe',
      techniqueTitleZh: '《黄油柠檬香煎海岛海鲈秘谱》',
      guardedRefusalZh: '迎宾楼头灶火候与秘制酱汁概不外传，等熟络了再聊厨艺吧。',
      stepLessonsZh: Object.freeze([
        '海鲈改十字花刀抹海盐静置片刻，热锅融黄油先煎鱼皮至金黄酥脆！',
        '翻面投入迷迭香与蒜瓣轻淋热油，出锅前挤入鲜柠檬汁锁住汁水。',
        '色泽金亮外酥里嫩！这道《黄油柠檬香煎海岛海鲈秘谱》归你啦！'
      ])
    })
  }),

  royal_octagonal_auctioneer: Object.freeze({
    roleId: 'royal_octagonal_auctioneer',
    defaultNameZh: '首席拍卖师格温妮丝',
    titleZh: '八角穹顶大拍卖行执槌鉴宝官',
    pauseWorkActionZh: '轻搁乌木镶银拍卖槌，扶正金丝单片镜含笑转向你',
    servicePanelType: 'royal_octagonal_auction_counter',
    serviceNameZh: '八角穹顶竞拍席与官鉴寄售台',
    hireRoleTitleZh: '奇珍鉴宝大掌柜',
    recommendedPremisesId: 'valley_corner_shop',
    recommendedPremisesNameZh: '碎石驿街角百货小铺',
    assignedStaffRoleId: 'antique_appraiser_manager',
    petFondness: 'fond_of_falcons_and_cats',
    belovedGiftKinds: Object.freeze(['flowers', 'wine', 'spring_seeds']),
    dislikedGiftKinds: Object.freeze(['fresh_fish']),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '穹顶大厅讲究肃穆礼序，入席举牌前请先办妥鎏金号牌。',
        '来历不明的赃物本店绝不上拍，官鉴师一验铭文便知真伪。',
        '距离下场开槌还有半柱香，我正忙着复核底价封条。'
      ]),
      civil: Object.freeze([
        '一件古物值不值高价，不只看金玉成色，更看它承载的岁月故事。',
        '前日有位北境游侠寄拍的古矮人星盘，引得三位学者争相举牌呢。',
        '站在八角高台执槌久了，听宾客呼吸快慢便知谁真想志在必得。'
      ]),
      warm: Object.freeze([
        '你带回来的奇珍每回都品相极佳，连王都老藏家都夸你眼力毒辣！',
        '今早刚入库几件前朝庄园遗物，我特意压在后排等你先来过目。',
        '喊了一下午拍嗓子有些干，幸好有你这位懂行的朋友聊聊天解乏。'
      ]),
      confidant: Object.freeze([
        '满堂竞拍客多是逐利之辈，唯有你真正懂得珍视器物背后的魂魄！',
        '八角金库所有未公开的传世孤品清册，你随时可以进来先行挑拣。',
        '你的商号若想经营四国奇珍，我格温妮丝第一个替你站台背书！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '各大城邦专属的宫廷礼服、名琴与庄园世袭地契常在本行压轴上拍。',
      '从地下迷宫寻获的古遗物先经官鉴开具火漆证书，身价便能名正言顺。',
      '成衣庄薇薇安裁的织金天鹅绒礼服，穿来前排雅座举牌最受瞩目。',
      '街角空铺若租下来改成精品古玩行，往来富商豪客准保络绎不绝。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '领鎏金号牌还是委托官鉴？请按章程出示凭证。',
      civil: '贵客请入雅座，本期专场既有先王礼装也有珍稀庄园地契。',
      warm: '前排贵宾席早替你留妥啦，那件压轴古珍马上就为你开槌！',
      confidant: '内库皇室专场与孤品名录尽数为你敞开，老友看中哪件只管开口！'
    }),
    giftReactionsZh: Object.freeze({
      flowers: '多么典雅的晨露花束！摆在拍卖主台旁连槌音都添了几分温柔。',
      wine: '好醇厚的陈酿！散场后正可对月细品，多谢你的风雅心意。',
      spring_seeds: '奇花异种与甘泉最显品味，我这就养在鉴宝室阳光窗台边！',
      herbal_salve: '执槌久站肩颈常发紧，这盒清香药膏真是体贴入微。',
      hot_food: '多谢记挂，核完这册拍品名录我便去偏厅趁热品尝。',
      fresh_fish: '心意领了，只是生鱼水腥怕污了古籍字画，快送去迎宾楼烹制吧！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '皇家拍卖行执槌官受枢密院委任，岂会私自去街边小铺坐柜。',
      civil: '承蒙东家盛情，只是四国春拍清册千头万绪，眼下实在分身乏术。',
      warm: '你的精品铺子眼光独到！每逢休拍日我就过去替你掌眼鉴宝定估价！',
      confidant: '一言为定！我亲自兼任你商号的奇珍鉴宝大掌柜，打通四国贵胄客源！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'antique_estate_appraisal_scroll',
      unlockedAssetId: 'antique_estate_appraisal_scroll',
      techniqueCategory: 'appraisal_and_trade_art',
      techniqueTitleZh: '《八角穹顶观纹听音鉴宝诀》',
      guardedRefusalZh: '官鉴辨伪关乎拍卖行百年声誉，秘诀恕不向生客轻泄。',
      stepLessonsZh: Object.freeze([
        '辨古铜先看凹槽包浆是否自然层叠，新做旧的酸蚀浮绿一擦便露底。',
        '验名瓷古玉用银簪轻叩边缘，真品余音清越绵长，裂胎赝品闷浊短促！',
        '好眼力！这卷《八角穹顶观纹听音鉴宝诀》与官鉴印法全交给你啦！'
      ])
    })
  }),

  royal_prison_warden: Object.freeze({
    roleId: 'royal_prison_warden',
    defaultNameZh: '铁面典狱官雷恩',
    titleZh: '王城铁栅治安牢狱执印典狱长',
    pauseWorkActionZh: '合上铁皮重犯花名册，手按剑柄挺直腰板肃然面向你',
    servicePanelType: 'royal_prison_warden_desk',
    serviceNameZh: '缉盗悬赏核销与保释探监铁案',
    hireRoleTitleZh: '护院治安教头',
    recommendedPremisesId: 'highway_caravan_inn',
    recommendedPremisesNameZh: '官道车马客栈',
    assignedStaffRoleId: 'veteran_security_captain',
    petFondness: 'fond_of_hounds_and_falcons',
    belovedGiftKinds: Object.freeze(['herbal_salve', 'hot_food']),
    dislikedGiftKinds: Object.freeze(['worldly_coins', 'wine']),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '铁牢重地法度森严，无公干者莫在铁栅门前久留。',
        '王法面前不论出身贵贱，敢在城里持械伤人者一律收押。',
        '本官正在核对北岭流寇画像，闲话少叙。'
      ]),
      civil: Object.freeze([
        '守这铁栅石牢十五年，最欣慰的不是关满人，而是街面无贼可抓。',
        '巡夜弟兄们最怕冬雨夜，铁甲湿冷刺骨还得紧盯城墙暗角。',
        '只要是凭真本事擒贼护民的义士，本官案头的赏银从不拖欠分毫。'
      ]),
      warm: Object.freeze([
        '有你在外头惩奸除恶，咱们治安署这月的积案消了一大半！',
        '家中小女常听街坊夸你侠肝义胆，非让我见着你时道声谢。',
        '地牢深处关着几个嘴硬的黑市惯犯，你若查案需要审讯随时言语。'
      ]),
      confidant: Object.freeze([
        '雷某平生不佩服王公贵胄，唯独敬重你这样光明磊落的铁血知己！',
        '这枚玄铁协防印你收好，城里城外遇上棘手恶徒尽管先斩后奏！',
        '只要我雷恩还在位一天，谁也别想用冤假罪名栽赃你的商号与同伴！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '城门悬赏榜上的流窜山贼若用精铁手铐活捉押回，赏格比死契更丰厚。',
      '若有轻罪街坊一时糊涂入狱，持王冠保释令笺便可按律具保领人。',
      '探监重犯有时能问出地下暗河与荒野贼巢的藏宝密道。',
      '官道车马客栈往来三教九流最多，雇一位退伍老兵镇场子便无人敢闹事。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '交割通缉犯、办保释还是申领探监木牌？按律登记！',
      civil: '义士请讲，案上是最新缉盗红榜，精铁手铐与通行牌俱全。',
      warm: '来得正好！刚批下几份重赏海捕文书与特赦令笺，先由你查阅！',
      confidant: '治安署全部悬赏密卷与最高具保特权向你敞开，老弟尽管调用！'
    }),
    giftReactionsZh: Object.freeze({
      herbal_salve: '巡夜弟兄们擒贼常有跌打擦伤，这盒百草膏太实用了，雷某代收谢过！',
      hot_food: '在冰冷石牢值了一宿夜班，这口热乎饭菜真是暖透肺腑，多谢！',
      flowers: '铁牢阴森少见花草，搁在值房窗台倒也添了一抹清正生气。',
      wine: '当值期间滴酒不沾乃军中铁律，阁下好意心领，酒请收回吧。',
      worldly_coins: '放肆！雷某执掌王法两袖清风，快把私钱收回去，莫坏了交情！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '放肆！本官身负王城铁牢重责，岂能去私人店铺看家护院！',
      civil: '公务在身不敢擅离职守，你的客栈若缺护卫可留意退伍军士。',
      warm: '本官职责在身不能离牢，但特荐麾下退伍老狱卒去你客栈当护院教头！',
      confidant: '我虽守王命坐镇铁牢，已派最精锐的退伍治安队长常驻你客栈护航！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'bounty_manacles_iron_set',
      unlockedAssetId: 'bounty_manacles_iron_set',
      techniqueCategory: 'warden_bounty_craft',
      techniqueTitleZh: '《王畿灰印缉盗辨踪手札》',
      guardedRefusalZh: '治安署缉捕追踪与锁拿手法属公务机密，不可轻授外人。',
      stepLessonsZh: Object.freeze([
        '看泥地鞋印深浅可知负重：脚跟深陷前掌外撇者，多半怀揣重赃急逃。',
        '近身擒拿先扣反关节锁肩胛，精铁手铐反扣手背便叫悍匪使不出蛮力！',
        '干净利落！这册《王畿灰印缉盗辨踪手札》与锁拿绝活全传给你啦！'
      ])
    })
  }),

  regional_coaching_postmaster: Object.freeze({
    roleId: 'regional_coaching_postmaster',
    defaultNameZh: '老驿丞霍顿',
    titleZh: '四方官道车马大驿站总管驿丞',
    pauseWorkActionZh: '将黄铜发车哨挂回胸前，拍净手中燕麦草屑笑迎上前',
    servicePanelType: 'regional_coaching_post_counter',
    serviceNameZh: '跨城四轮驿车与良驹寄养柜台',
    hireRoleTitleZh: '车马驿务总管',
    recommendedPremisesId: 'highway_caravan_inn',
    recommendedPremisesNameZh: '官道车马客栈',
    assignedStaffRoleId: 'caravan_stable_master',
    petFondness: 'fond_of_hounds',
    belovedGiftKinds: Object.freeze(['hot_food', 'wine', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '班车按点鸣哨发车，误了时辰概不退票，莫在马厩边喧哗。',
        '刚跑完百里急递的辕马正在歇汗，闲人离马槽远些。',
        '官道托运行李先过秤，夹带违禁火药的一律扣留送官。'
      ]),
      civil: Object.freeze([
        '老汉管了三十年车马驿站，听车轮压过石板声便知轴心缺不缺牛油。',
        '四轮弹簧驿车看着轻巧，爬北坡山道还得靠两匹耐力足的栗色挽马。',
        '给马喂草料讲究三分苜蓿七分蜜燕麦，跑长途蹄子才扎实有劲！'
      ]),
      warm: Object.freeze([
        '一瞧见你风尘仆仆进站，我就叫小厮先把洗脸热水给你端来啦！',
        '各路车夫现在见着你的旗号都爱顺路捎信，你在官道上口碑响当当！',
        '马厩头号干爽宽槽我一直替你的坐骑留着，随时来都能歇好脚力。'
      ]),
      confidant: Object.freeze([
        '跑遍四国大驿道，能交上你这位肝胆相照的挚友，老霍顿值啦！',
        '凡挂着咱们飞马铜铃的快车，见你招手随叫随停，分文不收！',
        '你的官道客栈如今就是咱们车夫商旅最暖和的落脚老家！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '买一张跨城四轮驿马车客票，片刻就能稳稳当当直达邻邦大城或海港。',
      '远行前备两袋蜜燕麦精制马料，坐骑脚力充沛跑山路绝不掉链子。',
      '官道三岔口那座车马客栈正招租，盘下来接待过往商队日进斗金。',
      '铁匠铺老杜打的防滑冰爪马掌最结实，冬日走雪岭官道少不了它。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '买跨城班车票还是寄养马匹？看准里程木牌付银。',
      civil: '客官今天去哪座城？四轮驿车刚抹好轴油，随时能鸣哨出发！',
      warm: '头排靠窗软垫座早给你留着啦，蜜燕麦马料也给你备得足足的！',
      confidant: '四国头等四骏专车随时听你调遣，想去哪儿老哥亲自替你发车！'
    }),
    giftReactionsZh: Object.freeze({
      hot_food: '哎呀太香了！天不亮起来刷马喂料，正馋这一口热腾腾的硬菜！',
      wine: '好烈的陈酿！留着今晚关了驿门烤火喝，浑身筋骨都舒坦！',
      herbal_salve: '常年搬货套车老腰总发酸，这盒跌打药膏真是救了老哥的急！',
      flowers: '插在候车厅木柜上清香扑鼻，赶路的旅客闻着也少几分疲乏。'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '官道大驿站每日急递公文不断，我离了岗谁来调度换马？',
      civil: '多谢东家看重，只是南来北往的班车时刻紧，眼下实在抽不开身。',
      warm: '你盘下官道客栈太对路了！下值后我就过去帮你打理马厩和车队！',
      confidant: '一句话！我把你的客栈并入四方联驿，亲自坐镇替你统筹四国车马！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'sweet_clover_oats_fodder_bag',
      unlockedAssetId: 'sweet_clover_oats_fodder_bag',
      techniqueCategory: 'horsemanship_and_wayfaring',
      techniqueTitleZh: '《四方驿道蜜燕麦护蹄饲马诀》',
      guardedRefusalZh: '官驿养马护蹄的草料秘方概不外传，熟了以后再聊马经吧。',
      stepLessonsZh: Object.freeze([
        '急驰归厩切忌立刻饮冷水，先牵溜半刻钟擦干热汗才不伤马肺。',
        '熟燕麦拌入野苜蓿与少许岩盐蜂蜜，连跑三百里山道马蹄依旧生风！',
        '地道老骑手！这套《四方驿道蜜燕麦护蹄饲马诀》全传授给你啦！'
      ])
    })
  }),

  pet_emporium_tamer: Object.freeze({
    roleId: 'pet_emporium_tamer',
    defaultNameZh: '驯养师林羽',
    titleZh: '百兽萌宠与宠粮铺首席灵兽师',
    pauseWorkActionZh: '轻轻安抚肩头打盹的三花小猫，拍净掌心肉干碎屑微笑看向你',
    servicePanelType: 'pet_emporium_counter',
    serviceNameZh: '百兽萌宠结缘与暖窝宠粮台',
    hireRoleTitleZh: '庭院灵宠照料师',
    recommendedPremisesId: 'cobble_courtyard_cottage',
    recommendedPremisesNameZh: '青石小院温馨民居',
    assignedStaffRoleId: 'courtyard_pet_caretaker',
    petFondness: 'loves_all_pets',
    belovedGiftKinds: Object.freeze(['fresh_fish', 'hot_food', 'herbal_salve', 'spring_seeds']),
    dislikedGiftKinds: Object.freeze(['wine']),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '小家伙们耳朵尖怕巨响，进铺请轻声说话，莫拿兵器吓着它们。',
        '领养宠物是一辈子的缘分，三分钟热度的客人本店概不托付。',
        '这只小赤狐刚包扎好伤爪，请勿伸手去摸笼门。'
      ]),
      civil: Object.freeze([
        '猫爱鲜鲑鱼，猎犬喜烘鹿肉，河獭最馋带壳小河虾，脾性各不相同。',
        '家里小院若摆上一只暖绒藤编窝，灵宠累了就会自己乖乖蜷进去睡。',
        '前日有人从地下带回一株会走路的荧光小蘑菇，喂点泉水就开心得转圈！'
      ]),
      warm: Object.freeze([
        '铺里这群小家伙老远听见你的脚步声就竖起耳朵摇尾巴啦！',
        '瞧你把随行伙伴养得毛色油亮眼神有光，一看就是真心疼它们的主人。',
        '我新调了一批蜂蜡薄荷护爪膏，跑完碎石山路给小家伙擦擦最解乏！'
      ]),
      confidant: Object.freeze([
        '百兽通灵最识人心善恶，它们愿意生死相随，只因你待万物皆有赤诚！',
        '这枚百兽安神骨哨你贴身收好，不管走多远伙伴都能循声找到你。',
        '你的青石小院简直是灵宠天堂，往后所有小家伙的吃住健康全包在我身上！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '在野外偶遇流浪猎犬、三花猫或河獭时蹲下投喂肉干鲜鱼，便有机会结伴同行。',
      '给租赁小院或酒馆添置暖绒藤编睡窝，留守的萌宠会在院里欢快巡逻迎客。',
      '猎隼目光敏锐善于预警高处动静，田园猎犬则最擅长嗅探草丛遗落宝物。',
      '地下幽光菌林偶有温顺的小行路菇跟人走，千万别拿火把吓着它。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '买鹿肉鲑鱼宠粮还是挑睡窝？请轻拿轻放莫惊扰幼崽。',
      civil: '欢迎光临百兽铺！想结缘一位乖巧萌宠，还是给伙伴添置软垫睡窝？',
      warm: '刚出烘炉的鲜嫩鹿肉条和鲑鱼干香得很，快拿去犒劳你家小宝贝！',
      confidant: '全铺珍稀灵宠用品与四季秘制营养粮随你取用，替我好好疼小家伙们！'
    }),
    giftReactionsZh: Object.freeze({
      fresh_fish: '哇，这么新鲜的海岛大鱼！铺里的三花猫和小河獭今晚有口福啦！',
      hot_food: '多谢你记挂着我，喂完这一圈小家伙我正好趁热美美吃一顿！',
      herbal_salve: '太及时了！救助林间受伤小兽最缺这种温和不刺激的百草药膏！',
      spring_seeds: '清甜山泉配香草籽，种在宠舍窗边既能净味又能养活荧光小蘑菇！',
      flowers: '淡淡花香真好闻，我挂在高处竹篮里，免得调皮小猫跳上去拨弄。',
      wine: '多谢好意，只是猫狗鼻子灵最怕烈酒刺鼻气味，我平日滴酒不沾。'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '铺里这一屋子幼宠认生得很，离了我谁喂都不吃，恕难从命。',
      civil: '多谢抬举，只是刚救回的两只幼狐还没断奶，眼下实在走不开身。',
      warm: '好呀！你的青石小院宽敞向阳，每天午后我都过去帮你梳毛喂宠！',
      confidant: '没说的！我在你小院安设百兽分苑，亲自替你把所有灵宠养得白白胖胖！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'woven_wicker_pet_sleeping_bed',
      unlockedAssetId: 'dried_venison_pet_strips',
      techniqueCategory: 'companion_beast_care',
      techniqueTitleZh: '《百兽耳语安抚与护爪膏方》',
      guardedRefusalZh: '亲近百兽靠的是日久见人心，急功近利的驯兽术本店不教。',
      stepLessonsZh: Object.freeze([
        '初遇警觉小兽先侧身半蹲收起视线，手背朝上让它主动嗅闻你的气息。',
        '顺着耳后颈毛轻挠三下，再抹上蜂蜡甘菊护爪膏，再野的性子也会温顺依偎！',
        '万物知心！这套《百兽耳语安抚与护爪膏方》你已全然领悟啦！'
      ])
    })
  }),

  artisan_carpenter_master: Object.freeze({
    roleId: 'artisan_carpenter_master',
    defaultNameZh: '鲁老木匠',
    titleZh: '巧匠木器家具行掌墨大匠',
    pauseWorkActionZh: '搁下平推木刨，吹散鲁班尺上的松木刨花含笑转向你',
    servicePanelType: 'artisan_furniture_carpentry_counter',
    serviceNameZh: '四十二式榫卯家具与陈设定制台',
    hireRoleTitleZh: '驻院巧匠木工师',
    recommendedPremisesId: 'cobble_courtyard_cottage',
    recommendedPremisesNameZh: '青石小院温馨民居',
    assignedStaffRoleId: 'master_joiner_carpenter',
    petFondness: 'fond_of_hounds_and_cats',
    belovedGiftKinds: Object.freeze(['wine', 'hot_food', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '木器坊满地干刨花最忌火星子，看家具用眼莫乱晃榫头。',
        '好白橡得阴干三载才不开裂，催命急活老汉一概不接。',
        '我正弹墨线开燕尾盲榫呢，手抖一分整块面板就废了。'
      ]),
      civil: Object.freeze([
        '老辈木匠传下的规矩，整张迎客长柜不用一根铁钉也稳如泰山。',
        '租下空铺子先摆迎客柜台与亮堂灯架，屋里立马就有精气神。',
        '小徒弟刨松木板总算顺着木纹走了，不再起逆茬毛刺啦。'
      ]),
      warm: Object.freeze([
        '听说你把新租的小院布置得极有章法，老汉听着都手痒想看看！',
        '给你的樟木衣箱我多擦了两遍熟蜂蜡，梅雨天也不招半只虫。',
        '老胳膊推了一天大刨子，闻见你来唠两句比喝蜜茶还舒坦！'
      ]),
      confidant: Object.freeze([
        '刨了一辈子木头，最高兴就是替你这样懂生活的人打造热乎家园！',
        '你名下每间铺子的梁柱开间我都熟记在心，随时能添置暗格博古架。',
        '只要老汉还推得动刨子，你所有宅院商铺的传世家具全包在我身上！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '租下空屋后可在网格模式自由旋转摆放柜台、博古架、卧榻与暖炉。',
      '隔壁木石建材行老石卖的风干橡木板最扎实，打重型酒柜全靠它。',
      '天籁乐器坊奥托老头挑剩下的云杉边角料，做首饰匣音韵清香得很。',
      '摆齐一套舒适床榻、书桌与花几，邀请来帮工的街坊干活都更起劲。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '四十二式实木家具明码实价，看准屋子尺寸再买。',
      civil: '东家新置了铺面还是小院？来挑张榫卯橡木柜台或雕花大床吧！',
      warm: '刚擦亮蜂蜡的五层博古架与帷幔床留给你了，摆进屋准气派！',
      confidant: '全坊镇店紫檀与白橡传世家具任你搬去装点新家，甭提银钱！'
    }),
    giftReactionsZh: Object.freeze({
      wine: '好酒！收了墨斗喝两盅，明儿开榫眼手劲更稳当！',
      hot_food: '锯了一上午老白橡正饿得慌，这碗热乎菜真是香到骨子里了！',
      herbal_salve: '常年握凿子指关节总发僵，擦上这百草跌打膏顿时活络多了！',
      flowers: '插在木窗格边配着松木香，整间木作坊都雅致了不少！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '老汉这一屋子台刨墨斗重得很，可不给人上门打零工。',
      civil: '多谢东家抬爱，只是城里几家新铺定的柜台还没刨完，暂难脱身。',
      warm: '你那青石小院格局敞亮！得空我就背上工具箱过去帮你定制家具！',
      confidant: '没二话！我常驻你的庭院与商铺当掌墨大匠，替你把家业修得漂漂亮亮！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'joiner_oak_shop_counter',
      unlockedAssetId: 'joiner_oak_shop_counter',
      techniqueCategory: 'joinery_and_furnishing',
      techniqueTitleZh: '《白橡燕尾盲榫防水木工诀》',
      guardedRefusalZh: '燕尾盲榫的分寸口诀乃鲁门立身之本，岂能轻传外人。',
      stepLessonsZh: Object.freeze([
        '锯榫留一线墨迹莫吃线过深，公母榫头轻敲咬合才能严丝合缝。',
        '接缝内刷一层鱼鳔胶，外罩三道温热熟蜂蜡，泡水十年也不松散！',
        '好悟性！这套《白橡燕尾盲榫防水木工诀》全传给你，随时能攒好柜台！'
      ])
    })
  }),

  building_material_foreman: Object.freeze({
    roleId: 'building_material_foreman',
    defaultNameZh: '石工头老石',
    titleZh: '木石砖瓦建材行掌垛大工头',
    pauseWorkActionZh: '将铁撬棍笃地立稳，摘下粗麻手套拍净石粉爽朗看向你',
    servicePanelType: 'building_material_yard_counter',
    serviceNameZh: '木石砖瓦梁材与造船沥青料场',
    hireRoleTitleZh: '营造修缮大工头',
    recommendedPremisesId: 'anvil_street_smithy',
    recommendedPremisesNameZh: '铁匠街炉火工坊',
    assignedStaffRoleId: 'masonry_renovation_foreman',
    petFondness: 'fond_of_hounds',
    belovedGiftKinds: Object.freeze(['hot_food', 'wine', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '料场吊石滑轮正转着呢，站安全线外头说话，砸着脚可不轻。',
        '橡木板和花岗条石都按整托盘走货，不零卖半块砖头。',
        '阴天前得把二十袋生石灰盖严实油布，没空多唠。'
      ]),
      civil: Object.freeze([
        '盖房子也好造海船也罢，底子全看木料干不干、条石正不正。',
        '北山刚开出一层细密白灰岩，砌出来的门脸冬暖夏凉还不返潮。',
        '伙计们搬了一早青灰屋瓦，正盼着午饭多炖两斤五花肉补补力气。'
      ]),
      warm: Object.freeze([
        '老弟一露面准有大工程！头等阴干白橡板早给你单独码在干爽处啦！',
        '街坊们都夸你热心肠，前儿帮寡妇家换屋瓦那手活计真叫利索！',
        '你要是盘下铁匠街那座工坊，我先挑两块最耐烧的青石替你垫炉基！'
      ]),
      confidant: Object.freeze([
        '老石交朋友只认实诚肝胆，整座建材行的好木好石就是你的后仓！',
        '不管是修三桅远洋大船还是扩建连排商号，只要你开口连夜发车！',
        '咱们兄弟联手立起的石墙横梁，过一百年风吹雨打也纹丝不动！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '翻修破旧租赁铺面或帮街坊补漏屋顶，备一箱窑烧青灰屋瓦最顶事。',
      '出海远航前记得来买大麻缆绳与防水沥青桶，遇上暗礁擦碰能随时抢修。',
      '巧匠家具行打大件衣柜书架的上等橡木板，全是从我这料场挑走的芯材。',
      '铁匠街炉火工坊空间宽敞烟道高，租下来搞冶金锻造再合适不过。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '买橡木板、花岗石还是防水沥青？点清捆数银货两讫。',
      civil: '干实事的东家请看，风干橡木板、切角条石与青灰窑瓦应有尽有！',
      warm: '头茬不开裂的好橡木与精琢白灰岩全给你留齐了，随时装车！',
      confidant: '满场百年巨木与上等条石随你调拨兴建家业，尽管放手大干！'
    }),
    giftReactionsZh: Object.freeze({
      hot_food: '痛快！扛了一上午百斤条石，这碗喷香热肉菜吃下去浑身是劲！',
      wine: '够味的好烈酒！今晚收工跟料场弟兄们分着喝，暖透心窝子！',
      herbal_salve: '撬石头常磨破掌心扭着腰，这盒跌打药膏真是太管用了！',
      flowers: '哈哈，大粗人料场摆束鲜花，连石头堆看着都顺眼喜庆起来啦！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '料场几百车石料木梁等着发运，哪有工夫替生人上门砌墙。',
      civil: '多谢东家信任，只是城防石墙修补工期紧，眼下实在抽不开身。',
      warm: '你工坊的修缮加固包在老石身上！下工后我带泥瓦匠过去帮你干！',
      confidant: '一句话！我亲自坐镇你的炉火工坊当营造大工头，保你基业坚如磐石！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'kiln_slate_roof_tile_crate',
      unlockedAssetId: 'seasoned_oak_plank_bundle',
      techniqueCategory: 'masonry_and_renovation',
      techniqueTitleZh: '《青瓦桐油防漏与条石筑基诀》',
      guardedRefusalZh: '压瓦砌基的配灰分寸是泥瓦行饭碗，不熟可不外传。',
      stepLessonsZh: Object.freeze([
        '铺青瓦讲究压七露三顺水搭扣，脊缝抹熟桐油拌石灰便滴水不漏。',
        '砌条石地基先垫碎石滤水层，糯米灰浆灌缝干透后比整块山岩还硬！',
        '行家出手！这套《青瓦桐油防漏与条石筑基诀》全教会你啦！'
      ])
    })
  }),

  harbor_dockmaster: Object.freeze({
    roleId: 'harbor_dockmaster',
    defaultNameZh: '船坞港务官老霍克',
    titleZh: '深水石栈船坞与领航署总管',
    pauseWorkActionZh: '合上黄铜潮汐怀表，迎着咸润海风按了按船长帽檐转向你',
    servicePanelType: 'seafaring_harbor_charter',
    serviceNameZh: '深水船坞泊位与远洋起航台',
    hireRoleTitleZh: '船坞栈房港务总管',
    recommendedPremisesId: 'harbor_pier_fish_warehouse',
    recommendedPremisesNameZh: '南洋海港船坞栈房',
    assignedStaffRoleId: 'harbor_cargo_factor',
    petFondness: 'fond_of_falcons_and_otters',
    belovedGiftKinds: Object.freeze(['wine', 'fresh_fish', 'hot_food', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '进出船坞先报吃水吨位与船名，没备齐淡水沥青不准解缆。',
        '栈桥吊臂正在卸南洋香料桶，闲人莫在缆桩边逗留。',
        '外海暗礁可不认生手，不懂看风向旗的趁早歇在岸上。'
      ]),
      civil: Object.freeze([
        '今日东南顺风三成力，双桅帆船出了防波堤拉满横帆跑得最欢。',
        '老水手出海必带一桶腌柠檬和苦艾酒，跑十天远洋也不犯坏血病。',
        '最近珊瑚群岛附近鱼群大旺，好几艘归港渔船舱底都压满了肥海鲈！'
      ]),
      warm: Object.freeze([
        '老远看帆影压浪那股稳当劲儿，我就知道是你掌舵归港啦！',
        '一号深水背风泊位一直给你留着，连船底藤壶我都叫船工刮干净了。',
        '码头边那间海港船坞栈房正空着，你要是租下来囤海货简直绝配！'
      ]),
      confidant: Object.freeze([
        `${resolveTerm('region.longbay_coast')}千帆过尽，论胆魄与航术老霍克只服你这一位真船长！`,
        '我把老署长传下的外海八岛秘绘暗礁海图全抄进你的航海日志了。',
        '无论你驶向哪片风暴深海，灰港灯塔与头号泊位永远为你亮灯守候！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '在船坞泊位登船后用舵轮顺风借力、逆风斜切，还能随时抛锚海钓登岛。',
      '外海钓上的新鲜肥海鲈送去三层迎宾大酒楼，陆掌柜见了准乐得眉开眼笑。',
      '木石建材行老石那儿常备大麻缆绳与防水沥青桶，出海前多囤两套最稳妥。',
      '租下南洋海港船坞栈房当水陆转运仓，异国香料海产进出省心百倍。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '查验船况还是申请起航放行？按港章出示航海备品。',
      civil: '平潮顺风好天色！船长是要登船扬帆出海，还是检修龙骨帆索？',
      warm: '主帆索具全替你紧妥当啦，淡水柠檬也已满舱，随时解缆起锚！',
      confidant: '全港深水泊位与三桅远洋主力舰随时待命，请船长下令启航！'
    }),
    giftReactionsZh: Object.freeze({
      wine: '哈！地道的陈酿好酒，吹了一整天咸海风喝上一口浑身通透！',
      fresh_fish: '好肥的外海大鱼！一看这银亮鱼鳞就是深水急流里搏出来的猛货！',
      hot_food: '在栈桥啃了半天干硬船饼，这口热乎菜真是救了老鼻子的馋虫！',
      herbal_salve: '拉湿缆绳磨得满手血口子，擦上这百草药膏就不怕海水蛰疼了！',
      flowers: '挂在港务值房航海钟底下，满屋咸鱼味儿都变清爽多啦！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '港务署每日百船进出，我若离了栈桥出了撞船大事谁担得起？',
      civil: '承蒙船长看重，只是秋汛商船入港正忙，眼下实在抽不开身。',
      warm: '好说！换防下值后我就去你的海港栈房坐镇，替你验看远洋大货！',
      confidant: '交接文书已办妥！往后你船队调度与海港船坞栈房全交给我老霍克！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'song_11_haul_the_staysail',
      unlockedAssetId: 'technique_quartering_wind_seamanship',
      techniqueCategory: 'seafaring_navigation_and_chantey',
      techniqueTitleZh: '《侧风横切抢潮与起帆船歌谱》',
      guardedRefusalZh: '外海抢潮号子与识礁真传，只教真正搏过风浪的水手。',
      stepLessonsZh: Object.freeze([
        '顶风切莫死绷正帆，偏舵斜切借横风推力，船速反倒比顺流还快！',
        '全船拉缭绳时领唱这首《起帆号子》，众人合力一鼓作气便能吃满海风！',
        '痛快！这套《侧风横切抢潮与起帆船歌谱》归你啦，八海任你纵横！'
      ])
    })
  }),

  rustic_village_well_peddler: Object.freeze({
    roleId: 'rustic_village_well_peddler',
    defaultNameZh: '老货郎葛伯',
    titleZh: '村口破木棚古井杂货摊主',
    pauseWorkActionZh: '放下古井辘轳麻绳，在粗布补丁衣襟上搓了搓手憨厚望向你',
    servicePanelType: 'rustic_village_well_barter_stall',
    serviceNameZh: '村口破木棚粗盐黑麦饼小摊',
    hireRoleTitleZh: '乡货采买老掌柜',
    recommendedPremisesId: 'valley_corner_shop',
    recommendedPremisesNameZh: '碎石驿街角百货小铺',
    assignedStaffRoleId: 'rustic_produce_buyer',
    petFondness: 'fond_of_hounds',
    belovedGiftKinds: Object.freeze(['hot_food', 'herbal_salve', 'spring_seeds']),
    dislikedGiftKinds: Object.freeze([]),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '乡下破木棚没啥稀罕货，只有粗盐黑面包和草鞋，嫌粗鄙请去大城。',
        '今年山道不太平，货郎担子挑回村不易，概不赊欠。',
        '日头偏西我还得挑两桶古井水回家喂鸡呢。'
      ]),
      civil: Object.freeze([
        '咱这口古石井冬暖夏凉甘甜得很，过路脚夫都爱歇脚喝上一瓢。',
        '乡下人实在，酸种黑麦饼虽黑硬些，揣怀里半个月不坏还最顶饿。',
        '老伴在屋里编麻筋草鞋，我守井边摆小摊，凑合着也能糊口度日。'
      ]),
      warm: Object.freeze([
        '你这大人物半点没架子，每回进村都肯陪老汉在井台唠家常！',
        '自家芦花鸡今早刚下的热乎草鸡蛋，我拿稻壳埋在筐底专留给你啦。',
        '上回你顺手帮我加固了破木棚柱子，昨夜刮大风半片茅草都没掀动！'
      ]),
      confidant: Object.freeze([
        '全村老小都念你的大恩，在咱们村口你永远是自家的顶梁亲人！',
        '哪怕你在王都穿金戴银风光无限，回村喝瓢井水咱爷俩照样说知心话。',
        '老汉这把骨头虽旧还挑得动担子，十里八乡的好土产全替你归拢来！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '穷乡小村买不到王都丝绒金器，但粗粒海盐、黑麦饼与草鞋最实惠耐用。',
      '顺着村外大官道去四方大驿站搭四轮马车，进王都大城逛成衣庄快得很。',
      '林子边有只常来古井喝水的老实黄狗，你喂它两块肉干准能跟你走。',
      '碎石驿街角那间小铺租金不贵，拿来卖南北日用杂货最接地气。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '小摊只有粗盐、黑麦饼、草鸡蛋和草鞋，看中拿铜板换。',
      civil: '客官喝口井水歇歇脚！要捎两块顶饿黑麦饼还是结实麻绳？',
      warm: '刚出灶的热乎黑麦面包和双黄草鸡蛋全给你包好啦，零头甭给！',
      confidant: '自家乡亲还掏啥铜板，摊上干粮麻绳鸡蛋尽管装进背囊带路上用！'
    }),
    giftReactionsZh: Object.freeze({
      hot_food: '哎哟这么金贵的油水热菜！老汉带回去跟老伴分着吃，太享福啦！',
      herbal_salve: '挑担子磨得肩膀老寒腿生疼，恩人送的这盒药膏真是救苦救难啊！',
      spring_seeds: '饱满的好菜种花籽！撒在井台后头菜畦里，开春准能长出一大片！',
      wine: '多谢贵客赏酒！留着逢年过节抿一小盅，暖和身子骨！',
      flowers: '乡下野草多，难得见着城里这么俊的鲜花，老伴见了准欢喜！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '老汉大字不识一箩筐，哪敢进镇给人家看管体面铺子。',
      civil: '多谢东家不嫌弃，只是村里老伴腿脚不便还得我挑水照应。',
      warm: '你不嫌老汉粗笨，每逢集日我就挑两担地道农家山货去你铺子帮工！',
      confidant: '老伴身子大好啦！我这就进镇去你街角百货铺坐堂，守好实在乡货招牌！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'rustic_black_rye_bread',
      unlockedAssetId: 'rustic_black_rye_bread',
      techniqueCategory: 'rustic_homestead_staple',
      techniqueTitleZh: '《乡野酸种黑麦饼耐储烘焙方》',
      guardedRefusalZh: '乡下粗粮烙饼的笨法子，怕污了外乡贵客的耳朵。',
      stepLessonsZh: Object.freeze([
        '黑麦粗粉留一团隔夜老酵头温水揉透，发足酸香烤出来才不硌牙。',
        '灶底灰火慢烘收干表皮水汽，撒一把粗海盐封壳，行军半月照样麦香扑鼻！',
        '老道的庄稼把式！这套《乡野酸种黑麦饼耐储烘焙方》你全学会啦！'
      ])
    })
  }),

  deepwell_dwarf_smelter_master: Object.freeze({
    roleId: 'deepwell_dwarf_smelter_master',
    defaultNameZh: '巴林灰须',
    titleZh: `${resolveTerm('landmark.deepwell')}地热石屋${resolveTerm('material.veinsilver')}炉长`,
    pauseWorkActionZh: '将长柄坩埚钳插入玄武岩槽，捋了捋焦黄灰胡须洪声转向你',
    servicePanelType: 'deepwell_dwarf_smelter_counter',
    serviceNameZh: '深井地热高炉冶金与秘银锻台',
    hireRoleTitleZh: '地热秘银首席炉长',
    recommendedPremisesId: 'anvil_street_smithy',
    recommendedPremisesNameZh: '铁匠街炉火工坊',
    assignedStaffRoleId: 'dwarven_smelter_master',
    petFondness: 'fond_of_hounds',
    belovedGiftKinds: Object.freeze(['wine', 'hot_food', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze(['flowers']),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '地表人离岩浆暗渠远半步！掉进坩埚里连骨头渣都不剩。',
        '不懂石灰石助熔配比的门外汉，别拿劣质杂矿污了我的地热高炉。',
        '锤音不准心气浮躁，买完冷铁矿镐赶紧顺石阶回地表去。'
      ]),
      civil: Object.freeze([
        '地面木炭炉哪比得上深井天然地脉岩浆火，化开秘银原矿跟化黄油似的！',
        '炼好钢先得洗矿除渣，加一把白灰岩助熔石才能撇净浮面硫磺黑泡。',
        '和隔壁幽光菌林那群安静蘑菇人做邻居挺省心，它们净水，俺们打铁！'
      ]),
      warm: Object.freeze([
        '听见通道里沉稳靴音就知道老弟下井来啦！先干一爵矮人黑麦烈啤！',
        '你采矿认脉的眼力越来越毒，连深层伴生的山铜秘银芯都能一镐刨准！',
        '我刚用玄武石模具浇出两锭无瑕精钢，留着给你打趁手重家伙！'
      ]),
      confidant: Object.freeze([
        '以灰须先祖石砧起誓，你是我巴林这辈子最过命的地表磐石兄弟！',
        '深井最核心的白炽母岩内炉随时为你敞开，想炼什么神兵合金尽管开火！',
        '不管你在地表还是迷宫深渊开战，矮人的重锤与秘银甲永远替你挡头阵！'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '深井岩壁裸露着锡铜铁银金与秘银矿脉，备把好铁镐按矿层硬度开采。',
      '原矿进高炉得配焦炭与石灰助熔剂控准炉温，浇铸脱模再上铁砧锻打成型。',
      '再往幽暗湿润处走便是荧光蕈人聚落，记住千万别对它们亮火把与金币。',
      '地面铁匠街那间炉火工坊烟道够粗，若引上矮人耐火砖也能炼上等合金！'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '借地热高炉还是换秘银锭？足色矿料按规矩交割。',
      civil: '行家下井来啦！岩浆炉温正旺，要熔炼深层富矿还是精锻重甲？',
      warm: '白炽炉膛早替你鼓足风力啦，刚出模的秘银钢锭先紧着你挑！',
      confidant: '灰须氏族最高地热内炉与百年秘藏山铜全归你调遣，痛快开锤吧！'
    }),
    giftReactionsZh: Object.freeze({
      wine: '痛快淋漓！一口烈麦酒下肚，抡八十斤方锤敲一整宿都不带喘气的！',
      hot_food: '地道硬核的热肉大菜！地底啃干肉脯嘴都淡出鸟了，老弟够意思！',
      herbal_salve: '滚烫矿渣常溅伤手背，这清凉跌打膏抹上立竿见影，好东西！',
      flowers: '哎哟喂，地热炉边热浪滚滚，这娇嫩花儿一息工夫就烤成干草喽！'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '叫灰须矮人离开地热母岩去地面敲破铜烂铁？想都别想！',
      civil: '地表日头晃眼风又燥，老矮人还是守着深井岩浆炉最自在。',
      warm: '既然是老弟开口，每逢休炉日我就背着矮人方锤去你铁匠街工坊镇场！',
      confidant: '没二话！我在你铁匠街工坊砌座矮人耐火分炉，地面地底两边替你掌总锤！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'ingot_deepwell_mithril_alloy',
      unlockedAssetId: 'ingot_deepwell_mithril_alloy',
      techniqueCategory: 'geothermal_metallurgy',
      techniqueTitleZh: '《地热岩炉秘银折叠合炼诀》',
      guardedRefusalZh: '灰须氏族不外传的秘银控温熔炼法，岂能随口教给地表过客。',
      stepLessonsZh: Object.freeze([
        '秘银原矿熔点极高，须投双份白灰助熔石待焰色由橘转青白时撇净暗渣！',
        '浇入预热石模半凝脱出，趁余红折叠锻打九九八十一锤，刚柔并济不断刃！',
        '好臂力好眼力！这门《地热岩炉秘银折叠合炼诀》你已得灰须真传啦！'
      ])
    })
  }),

  myconid_spore_elder: Object.freeze({
    roleId: 'myconid_spore_elder',
    defaultNameZh: '青伞静语者',
    titleZh: '幽光菌林孢子共鸣长老',
    pauseWorkActionZh: '缓缓舒展泛着幽蓝微光的菌伞，一缕温和清凉的心灵孢子轻拂而来',
    servicePanelType: 'myconid_spore_barter_sanctuary',
    serviceNameZh: '幽光菌林清泉易物与灵蕈共鸣坛',
    hireRoleTitleZh: '暗河地窖净水蕈灵使',
    recommendedPremisesId: 'underdark_river_supply_post',
    recommendedPremisesNameZh: '地下二层暗河拾荒补给小铺',
    assignedStaffRoleId: 'symbiotic_myconid_purifier',
    petFondness: 'loves_all_pets',
    belovedGiftKinds: Object.freeze(['spring_seeds', 'flowers', 'herbal_salve']),
    dislikedGiftKinds: Object.freeze(['worldly_coins', 'wine']),
    casualChatBeatsZh: Object.freeze({
      guarded: Object.freeze([
        '铁锈与燥火的气息令幼菌瑟缩……外来的行者，请收起你的锋刃。',
        '我们不认得世俗铸造的金银圆片……冷硬金属只会压伤柔软菌丝。',
        '若无恶念，请放轻脚步，莫惊扰正在吐纳微光的孢子环。'
      ]),
      civil: Object.freeze([
        '你的呼吸渐渐如暗河流水般平和……菌林欢迎不带杀意的旅人。',
        '蕈人无需金银铜币，一捧清冽山泉或几粒地表花种便是珍贵馈赠。',
        '听，岩顶滴落的水珠正在腐殖苔毯上奏响安静的生长之歌。'
      ]),
      warm: Object.freeze([
        '温暖而熟悉的心跳声……整片幽光菌伞都在为你亮起喜悦的翠蓝微光。',
        '前日你留下的山泉滋养了新一批白玉灵蕈，香气清甜又安神。',
        '若在深层迷宫感到神魂疲惫，随时坐进孢子微雾里歇息片刻吧。'
      ]),
      confidant: Object.freeze([
        '你的心念与万年地脉菌网已如一体……地上阳光的温度我们亦能感知。',
        '凡幽光苔藓蔓延的地下曲径，毒瘴皆会为你悄然退散让路。',
        '无论你行至多么幽深的岩层，千百盏荧光蕈灯永远在黑暗中护佑你。'
      ])
    }),
    localRumorTipsZh: Object.freeze([
      '菌林不收世俗金银钱币，带清冽山泉、腐殖苔或花种来即可换取珍稀灵蕈。',
      '幽光白玉蕈与冷泉慢酿而成的灵蕈药酒，既能抚平伤痛又能清明神智。',
      '隔壁深井石屋的灰须矮人虽锤声震耳，却从不践踏菌毯，是守信的老邻居。',
      '地下暗河埠头那座拾荒补给小铺阴凉湿润，最适合培育共生净水荧光蕈。'
    ]),
    serviceCounterWelcomeZh: Object.freeze({
      guarded: '收起明火与金银钱币……留下一捧净水，可换止血夜光苔。',
      civil: '宁静的旅人……菌林不收金银，愿以清泉或花种交换灵蕈药材吗？',
      warm: '菌环为你敞开柔光软苔……新采的金边松露与净毒灵蕈请随心取用。',
      confidant: '地脉母菌的一切灵药与晨露菌髓皆与挚友共享，无需任何俗物交换。'
    }),
    giftReactionsZh: Object.freeze({
      spring_seeds: '多么甘冽纯净的山泉与生机花种……整片菌环都在欢欣摇曳致谢！',
      flowers: '凝聚着地表晨露与微风的花瓣……它的芬芳令古老菌丝也温柔陶醉。',
      herbal_salve: '温和草木熬就的治愈清香……我们会将它化作滋养幼菌的甘露。',
      hot_food: '心意温暖可感，只是滚烫烟火气于菌褶太燥热，你自己趁热享用吧。',
      wine: '浓烈酒精会灼伤脆弱孢子……请收回烈酒，一瓢清泉便已足够。',
      worldly_coins: '冰冷的世俗金银在菌林毫无用处……请收起钱袋，我们只以清泉花种结缘。'
    }),
    hireRepliesZh: Object.freeze({
      guarded: '地表烈日会灼伤菌褶……蕈人绝不踏入喧嚣陌生的尘世店铺。',
      civil: '我们无法在阳光下驻留，若你在地下暗河有阴凉铺面，倒可送一株幼菌。',
      warm: '我愿派两株共生荧光蕈灵住进你的暗河补给铺与地窖，日夜净水防毒瘴！',
      confidant: '母菌分脉已连通你的暗河小铺与青石院井畔，为你永世涵养清泉与幽光！'
    }),
    mentoringLesson: Object.freeze({
      techniqueId: 'v19_spirit_09_labyrinth_myconid_tonic_liquor',
      unlockedAssetId: 'v19_spirit_09_labyrinth_myconid_tonic_liquor',
      techniqueCategory: 'myconid_spore_brewing',
      techniqueTitleZh: '《幽光菌林冷泉灵蕈药酒酿方》',
      guardedRefusalZh: '心绪尚带兵戈躁气，无法感知灵蕈冷酿的静谧共鸣……请改日再来。',
      stepLessonsZh: Object.freeze([
        '采晨间吐露蓝光的白玉灵蕈浸入暗河冷泉，切忌铁器触碰以免惊散灵韵。',
        '封入陶瓮置于湿苔阴凉处静酵七日，孢子自会化作琥珀色甘醇药露！',
        '心神澄明共鸣已成……这道《幽光菌林冷泉灵蕈药酒酿方》已印入你心间。'
      ])
    })
  })
});

// ============================================================================
// 3. Internal Helpers: Strict Line Trimming, Occupation Resolution & Zero-Leak Guard
// ============================================================================

const _FORBIDDEN_UI_MECHANIC_KEY_RE = /affinity|rapport|trustScore|warmthScore|grudgeScore|favorScore|relationshipScore|discountPct|bonusPct|progressPct|affinityLevel|tierNumber/i;
const _FORBIDDEN_UI_MECHANIC_TEXT_RE = /好感度|亲密度|信任值|信任度|折扣|%|好感\+|亲密\+|信任\+|数值|进度条|系统解锁/i;

function _clampNum(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function _enforceMaxSpokenChars(lineZh, maxChars = 36) {
  const clean = String(lineZh || '')
    .replace(/\s+/g, ' ')
    .replace(/\s\u00b7\s/g, '、')
    .trim();
  if (!clean) return '来啦，屋里坐下歇口气吧。';
  if (clean.length <= maxChars) return clean;
  return formatCompactRpgDialogueExchange(clean, maxChars);
}

function _resolveProfileKeyFromNpcSpec(npcSpec = {}) {
  const exactKey = String(npcSpec.profileId || npcSpec.roleId || npcSpec.occupationId || npcSpec.npcId || '').trim();
  if (exactKey && INTERACTIVE_OCCUPATION_DIALOGUE_PROFILES[exactKey]) {
    return exactKey;
  }
  const rawId = [
    npcSpec.profileId || '',
    npcSpec.occupationId || '',
    npcSpec.npcId || '',
    npcSpec.roleId || '',
    npcSpec.buildingId || ''
  ].join(' ').toLowerCase();
  const rawName = [npcSpec.nameZh || '', npcSpec.titleZh || ''].join(' ').toLowerCase();

  if (
    rawId.includes('myconid') ||
    rawId.includes('spore_elder') ||
    rawId.includes('spore_myconid') ||
    rawName.includes('蕈人') ||
    rawName.includes('孢子') ||
    rawName.includes('青伞')
  ) {
    return 'myconid_spore_elder';
  }
  if (
    rawId.includes('deepwell_dwarf') ||
    rawId.includes('greybeard_dwarf') ||
    rawId.includes('dwarf_smelter') ||
    rawId.includes('dwarf_smith') ||
    rawId.includes('geothermal_smith') ||
    rawName.includes('矮人') ||
    rawName.includes('熔炉长') ||
    rawName.includes('灰须')
  ) {
    return 'deepwell_dwarf_smelter_master';
  }
  if (
    rawId.includes('tailor') ||
    rawId.includes('silk_brocade') ||
    rawId.includes('silk_boutique') ||
    rawId.includes('couture') ||
    rawName.includes('裁缝') ||
    rawName.includes('成衣') ||
    rawName.includes('薇薇安')
  ) {
    return 'silk_boutique_master_tailor';
  }
  if (
    rawId.includes('luthier') ||
    rawId.includes('instrument_conservatory') ||
    rawName.includes('制琴') ||
    rawName.includes('斫琴') ||
    rawName.includes('乐器坊') ||
    rawName.includes('奥托')
  ) {
    return 'master_luthier_artisan';
  }
  if (
    rawId.includes('banquet') ||
    rawId.includes('three_story') ||
    rawId.includes('master_chef') ||
    rawName.includes('大酒楼') ||
    rawName.includes('迎宾') ||
    rawName.includes('陆大掌柜') ||
    rawName.includes('总厨')
  ) {
    return 'grand_banquet_master_chef';
  }
  if (
    rawId.includes('auction') ||
    rawId.includes('domed_auction') ||
    rawName.includes('拍卖') ||
    rawName.includes('执槌') ||
    rawName.includes('格温妮丝')
  ) {
    return 'royal_octagonal_auctioneer';
  }
  if (
    rawId.includes('warden') ||
    rawId.includes('prison') ||
    rawId.includes('gaol') ||
    rawName.includes('典狱') ||
    rawName.includes('牢狱') ||
    rawName.includes('雷恩')
  ) {
    return 'royal_prison_warden';
  }
  if (
    rawId.includes('postmaster') ||
    rawId.includes('coaching_post') ||
    rawId.includes('stagecoach') ||
    rawName.includes('驿丞') ||
    rawName.includes('驿站') ||
    rawName.includes('霍顿')
  ) {
    return 'regional_coaching_postmaster';
  }
  if (
    rawId.includes('pet_emporium') ||
    rawId.includes('pet_tamer') ||
    rawId.includes('companion_pet') ||
    rawName.includes('萌宠') ||
    rawName.includes('驯养') ||
    rawName.includes('灵兽师') ||
    rawName.includes('林羽')
  ) {
    return 'pet_emporium_tamer';
  }
  if (
    rawId.includes('carpenter') ||
    rawId.includes('furniture_carpentry') ||
    rawId.includes('joiner') ||
    rawName.includes('木匠') ||
    rawName.includes('家具行') ||
    rawName.includes('掌墨')
  ) {
    return 'artisan_carpenter_master';
  }
  if (
    rawId.includes('building_material') ||
    rawId.includes('material_foreman') ||
    rawId.includes('timber_stone') ||
    rawName.includes('建材') ||
    rawName.includes('石工头') ||
    rawName.includes('老石')
  ) {
    return 'building_material_foreman';
  }
  if (
    rawId.includes('rustic_village') ||
    rawId.includes('well_peddler') ||
    rawId.includes('barter_stall') ||
    rawName.includes('古井') ||
    rawName.includes('老货郎') ||
    rawName.includes('破木棚') ||
    rawName.includes('葛伯')
  ) {
    return 'rustic_village_well_peddler';
  }
  if (
    rawId.includes('dockmaster') ||
    rawId.includes('harbormaster') ||
    rawId.includes('dockyard') ||
    rawName.includes('港务官') ||
    rawName.includes('港长') ||
    rawName.includes('霍克')
  ) {
    return 'harbor_dockmaster';
  }
  if (rawId.includes('florist') || rawId.includes('flower') || rawId.includes('weaver') || rawName.includes('花') || rawName.includes('染')) {
    return 'florist_landlady';
  }
  if (rawId.includes('smith') || rawId.includes('forge') || rawName.includes('铁匠') || rawName.includes('炉')) {
    return 'blacksmith';
  }
  if (
    rawId.includes('mariner') ||
    rawId.includes('sailor') ||
    rawId.includes('fisher') ||
    rawId.includes('net_mender') ||
    rawId.includes('harbor') ||
    rawId.includes('boatman') ||
    rawName.includes('水手') ||
    rawName.includes('船') ||
    rawName.includes('港')
  ) {
    return 'pelagic_mariner';
  }
  if (rawId.includes('minstrel') || rawId.includes('bard') || rawId.includes('lute') || rawName.includes('诗人') || rawName.includes('琴')) {
    return 'wandering_lute_minstrel';
  }
  if (rawId.includes('tavern') || rawId.includes('inn') || rawId.includes('baker') || rawId.includes('cook') || rawName.includes('酒') || rawName.includes('厨')) {
    return 'tavern_landlady';
  }
  return 'general_townsfolk';
}

function _mapHiddenStanceToFourBand(stanceKey = 'polite_stranger') {
  const s = String(stanceKey || '');
  if (s === 'hostile_guarded' || s === 'cool_wary' || s === 'guarded_aloof') return 'guarded';
  if (s === 'close_kin_confidant' || s === 'sworn_confidant') return 'confidant';
  if (s === 'warm_familiar' || s === 'warm_neighbor') return 'warm';
  return 'civil';
}

function _resolveCanonicalOccupationForEngine(profileKey, rawOccupationId) {
  if (rawOccupationId && NPC_LIFE_OCCUPATION_CATALOG[rawOccupationId]) {
    return rawOccupationId;
  }
  const map = {
    blacksmith: 'blacksmith',
    deepwell_dwarf_smelter_master: 'blacksmith',
    silk_boutique_master_tailor: 'weaver_seamstress',
    florist_landlady: 'weaver_seamstress',
    master_luthier_artisan: 'wandering_lute_minstrel',
    wandering_lute_minstrel: 'wandering_lute_minstrel',
    grand_banquet_master_chef: 'tavern_landlady',
    tavern_landlady: 'tavern_landlady',
    royal_octagonal_auctioneer: 'apothecary_alchemist_clerk',
    royal_prison_warden: 'city_patrol_guard',
    regional_coaching_postmaster: 'stable_groom',
    pet_emporium_tamer: 'herbalist_granny',
    artisan_carpenter_master: 'carpenter_cooper',
    building_material_foreman: 'carpenter_cooper',
    harbor_dockmaster: 'harbor_stevedore',
    pelagic_mariner: 'old_net_mender',
    rustic_village_well_peddler: 'wandering_peddler',
    myconid_spore_elder: 'subterranean_mushroom_farmer'
  };
  return map[profileKey] || 'wandering_peddler';
}

function _resolveGiftEntry(giftInput) {
  const raw = typeof giftInput === 'string'
    ? giftInput.trim().toLowerCase()
    : String(giftInput?.id || giftInput?.itemId || giftInput?.giftKind || '').trim().toLowerCase();
  if (!raw) return DIALOGUE_GIFT_CATALOG.fresh_flower_bouquet;

  for (const entry of Object.values(DIALOGUE_GIFT_CATALOG)) {
    if (entry.id === raw || entry.giftKind === raw || entry.aliases.some((a) => a.toLowerCase() === raw)) {
      return entry;
    }
  }
  if (raw.includes('flower') || raw.includes('rose') || raw.includes('bouquet') || raw.includes('花')) {
    return DIALOGUE_GIFT_CATALOG.fresh_flower_bouquet;
  }
  if (raw.includes('wine') || raw.includes('ale') || raw.includes('rum') || raw.includes('beer') || raw.includes('酒')) {
    return DIALOGUE_GIFT_CATALOG.mellow_barley_wine;
  }
  if (raw.includes('spring') || raw.includes('seed') || raw.includes('water') || raw.includes('泉') || raw.includes('花种')) {
    return DIALOGUE_GIFT_CATALOG.spring_water_and_flower_seeds;
  }
  if (raw.includes('seabass') || raw.includes('tuna') || raw.includes('grouper') || raw.includes('海鲈') || raw.includes('鲜鱼')) {
    return DIALOGUE_GIFT_CATALOG.fresh_island_seabass;
  }
  if (raw.includes('coin') || raw.includes('gold_pouch') || raw.includes('金银') || raw.includes('钱袋')) {
    return DIALOGUE_GIFT_CATALOG.worldly_coin_pouch;
  }
  if (raw.includes('salve') || raw.includes('poultice') || raw.includes('herb') || raw.includes('bandage') || raw.includes('药') || raw.includes('膏')) {
    return DIALOGUE_GIFT_CATALOG.herbal_healing_salve;
  }
  return DIALOGUE_GIFT_CATALOG.piping_hot_dish;
}

/**
 * Recursively verifies that a UI-facing dialogue payload contains ZERO numerical affinity/percentage
 * fields or leaked system-mechanic strings.
 */
export function verifyUiPayloadZeroAffinityLeak(payload, path = 'root') {
  if (payload === null || payload === undefined) return true;
  if (typeof payload === 'string') {
    // Allow URL percent-encoded offline atlas SVG/PNG data URIs in dedicated icon fields (WP-04-05)
    if (
      /^data:image\//i.test(payload) ||
      (/(?:^|\.)icon(?:DataUrl|ImgHtml)$/.test(path) && /data:image\/|<img\b|<svg\b/i.test(payload))
    ) {
      return true;
    }
    if (_FORBIDDEN_UI_MECHANIC_TEXT_RE.test(payload)) {
      throw new Error(`Forbidden affinity/mechanic text leaked at ${path}: ${payload}`);
    }
    return true;
  }
  if (typeof payload === 'number') {
    throw new Error(`Numeric field forbidden inside pure UI dialogue card at ${path}: ${payload}`);
  }
  if (Array.isArray(payload)) {
    for (let i = 0; i < payload.length; i++) {
      verifyUiPayloadZeroAffinityLeak(payload[i], `${path}[${i}]`);
    }
    return true;
  }
  if (typeof payload === 'object') {
    for (const [k, v] of Object.entries(payload)) {
      if (_FORBIDDEN_UI_MECHANIC_KEY_RE.test(k)) {
        throw new Error(`Forbidden affinity/mechanic key leaked at ${path}.${k}`);
      }
      verifyUiPayloadZeroAffinityLeak(v, `${path}.${k}`);
    }
  }
  return true;
}

// ============================================================================
// 4. Face-to-Face Orientation & Non-Clipping 3D Over-the-Shoulder Camera Solver
// ============================================================================

function _normalizeAabbBox(rawBox) {
  if (!rawBox || typeof rawBox !== 'object') return null;
  if (rawBox.isTrigger === true) return null;
  const b = rawBox.bounds && typeof rawBox.bounds === 'object' ? rawBox.bounds : rawBox;
  const minX = Number(b.minX ?? b.min?.x);
  const maxX = Number(b.maxX ?? b.max?.x);
  const minY = Number(b.minY ?? b.min?.y ?? -10);
  const maxY = Number(b.maxY ?? b.max?.y ?? 20);
  const minZ = Number(b.minZ ?? b.min?.z);
  const maxZ = Number(b.maxZ ?? b.max?.z);
  if (!Number.isFinite(minX) || !Number.isFinite(maxX) || !Number.isFinite(minZ) || !Number.isFinite(maxZ)) {
    return null;
  }
  return {
    minX: Math.min(minX, maxX),
    maxX: Math.max(minX, maxX),
    minY: Math.min(minY, maxY),
    maxY: Math.max(minY, maxY),
    minZ: Math.min(minZ, maxZ),
    maxZ: Math.max(minZ, maxZ)
  };
}

function _pointInsideExpandedAabb(px, py, pz, normBox, pad = 0) {
  if (!normBox) return false;
  return (
    px >= normBox.minX - pad &&
    px <= normBox.maxX + pad &&
    py >= normBox.minY - pad &&
    py <= normBox.maxY + pad &&
    pz >= normBox.minZ - pad &&
    pz <= normBox.maxZ + pad
  );
}

function _pointToAabbDistance(px, py, pz, normBox) {
  if (!normBox) return Infinity;
  const dx = Math.max(normBox.minX - px, 0, px - normBox.maxX);
  const dy = Math.max(normBox.minY - py, 0, py - normBox.maxY);
  const dz = Math.max(normBox.minZ - pz, 0, pz - normBox.maxZ);
  return Math.hypot(dx, dy, dz);
}

function _segmentHitsAabbXZ(ox, oy, oz, tx, ty, tz, box, pad = 0.22) {
  const norm = _normalizeAabbBox(box);
  if (!norm) return null;
  const minX = norm.minX - pad;
  const maxX = norm.maxX + pad;
  const minY = norm.minY - pad;
  const maxY = norm.maxY + pad;
  const minZ = norm.minZ - pad;
  const maxZ = norm.maxZ + pad;

  let tMin = 0.0;
  let tMax = 1.0;
  const dx = tx - ox;
  const dy = ty - oy;
  const dz = tz - oz;

  const axes = [
    [ox, dx, minX, maxX],
    [oy, dy, minY, maxY],
    [oz, dz, minZ, maxZ]
  ];

  for (const [orig, dir, bMin, bMax] of axes) {
    if (Math.abs(dir) < 1e-6) {
      if (orig < bMin || orig > bMax) return null;
    } else {
      let t1 = (bMin - orig) / dir;
      let t2 = (bMax - orig) / dir;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return null;
    }
  }
  return tMin >= 0 && tMin <= 1 ? tMin : null;
}

function _segmentBlockedByActorCylinder(ox, oy, oz, tx, ty, tz, actorX, actorFeetY, actorZ, radius, height) {
  const dx = tx - ox;
  const dz = tz - oz;
  const segLenSq = dx * dx + dz * dz;
  if (segLenSq < 1e-6) return false;
  const fx = actorX - ox;
  const fz = actorZ - oz;
  const t = _clampNum((fx * dx + fz * dz) / segLenSq, 0.08, 0.92);
  const closestX = ox + dx * t;
  const closestY = oy + (ty - oy) * t;
  const closestZ = oz + dz * t;
  if (closestY < actorFeetY || closestY > actorFeetY + height) return false;
  return Math.hypot(closestX - actorX, closestZ - actorZ) < radius;
}

function _buildNearPlaneCorners(cam, lookAt, fovDeg, aspect, nearPlane) {
  let fx = lookAt.x - cam.x;
  let fy = lookAt.y - cam.y;
  let fz = lookAt.z - cam.z;
  const fLen = Math.hypot(fx, fy, fz) || 1;
  fx /= fLen;
  fy /= fLen;
  fz /= fLen;

  // Cross(forward, worldUp(0,1,0)) = (fz, 0, -fx) in right-handed space; normalize
  let rx = -fz;
  let ry = 0;
  let rz = fx;
  const rLen = Math.hypot(rx, rz);
  if (rLen > 1e-5) {
    rx /= rLen;
    rz /= rLen;
  } else {
    rx = 1;
    rz = 0;
  }
  // up = Cross(right, forward)
  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;

  const fovRad = (fovDeg * Math.PI) / 180;
  const halfH = nearPlane * Math.tan(fovRad * 0.5);
  const halfW = halfH * aspect;
  const cameraRadius = Math.hypot(halfW, halfH) + 0.03;

  const center = {
    x: cam.x + fx * nearPlane,
    y: cam.y + fy * nearPlane,
    z: cam.z + fz * nearPlane
  };

  const corners = [center];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      corners.push({
        x: center.x + rx * halfW * sx + ux * halfH * sy,
        y: center.y + ry * halfW * sx + uy * halfH * sy,
        z: center.z + rz * halfW * sx + uz * halfH * sy
      });
    }
  }
  return { corners, halfW, halfH, cameraRadius, right: { x: rx, y: ry, z: rz }, up: { x: ux, y: uy, z: uz } };
}

/**
 * Solves a smooth, non-clipping 3D Over-the-Shoulder dialogue camera pose that frames
 * the NPC's micro-voxel expression, attire, and living workshop/street background without
 * obstructing the 3D scene behind a giant modal box.
 *
 * Evaluates >= 4 candidate camera archetypes (right_shoulder, left_shoulder, front_lateral,
 * elevated_overlook) using the V19 weighted visibility and clearance formula:
 *   score = npcFaceVisibility * 0.45
 *         + playerFaceVisibility * 0.15
 *         + compositionQuality * 0.20
 *         + cameraClearance * 0.15
 *         + continuity * 0.05
 * Penetrating or occluded rigs are strictly eliminated, and continuous dialogue preserves
 * camera side continuity unless occlusion degrades.
 */
export function computeDialogueOverShoulderCameraPose(playerPos = {}, npcPos = {}, options = {}) {
  const px = Number.isFinite(Number(playerPos?.x)) ? Number(playerPos.x) : 0;
  const py = Number.isFinite(Number(playerPos?.y)) ? Number(playerPos.y) : 0;
  const pz = Number.isFinite(Number(playerPos?.z)) ? Number(playerPos.z) : 2.2;

  const nx = Number.isFinite(Number(npcPos?.x)) ? Number(npcPos.x) : 0;
  const ny = Number.isFinite(Number(npcPos?.y)) ? Number(npcPos.y) : 0;
  const nz = Number.isFinite(Number(npcPos?.z)) ? Number(npcPos.z) : 0;

  let vx = px - nx;
  let vz = pz - nz;
  let horizDist = Math.hypot(vx, vz);
  if (horizDist < 1e-4) {
    vx = 0;
    vz = 1;
    horizDist = 1;
  }
  // Unit vector pointing from NPC -> Player
  const dirToPlayerX = vx / horizDist;
  const dirToPlayerZ = vz / horizDist;
  // Right-hand lateral vector perpendicular to NPC->Player axis
  const rightX = dirToPlayerZ;
  const rightZ = -dirToPlayerX;

  const npcEyeHeight = Number.isFinite(Number(options.npcEyeHeightM)) ? Number(options.npcEyeHeightM) : 1.52;
  const playerEyeHeight = Number.isFinite(Number(options.playerEyeHeightM)) ? Number(options.playerEyeHeightM) : 1.54;
  const playerBodyRadius = Number.isFinite(Number(options.playerBodyRadiusM)) ? Number(options.playerBodyRadiusM) : 0.26;
  const npcBodyRadius = Number.isFinite(Number(options.npcBodyRadiusM)) ? Number(options.npcBodyRadiusM) : 0.26;
  const fovDeg = Number.isFinite(Number(options.fovDeg)) ? Number(options.fovDeg) : 38;
  const aspect = Number.isFinite(Number(options.aspect)) && Number(options.aspect) > 0.2 ? Number(options.aspect) : 16 / 9;
  const nearPlane = Number.isFinite(Number(options.nearPlaneM)) && Number(options.nearPlaneM) > 0.01 ? Number(options.nearPlaneM) : 0.12;
  const idealStandDist = _clampNum(horizDist, 1.45, 2.65);

  const spatialWorld = options.spatialWorld && typeof options.spatialWorld === 'object' ? options.spatialWorld : null;
  const explicitRaycastFn = typeof options.raycastDistanceFn === 'function' ? options.raycastDistanceFn : null;
  const explicitTerrainFn = typeof options.sampleTerrainHeightFn === 'function' ? options.sampleTerrainHeightFn : null;
  const explicitLosFn =
    typeof options.hasLineOfSight === 'function'
      ? options.hasLineOfSight
      : typeof options.hasLineOfSightFn === 'function'
        ? options.hasLineOfSightFn
        : null;

  // Collect AABB wall colliders from options.wallColliders AND spatialWorld.queryCollidersInAabb if available
  const rawBoxes = Array.isArray(options.wallColliders) ? [...options.wallColliders] : [];
  if (spatialWorld && typeof spatialWorld.queryCollidersInAabb === 'function') {
    const midX = (px + nx) * 0.5;
    const midY = (py + ny) * 0.5 + 1.0;
    const midZ = (pz + nz) * 0.5;
    const queried = spatialWorld.queryCollidersInAabb({
      min: { x: midX - 5.0, y: midY - 3.0, z: midZ - 5.0 },
      max: { x: midX + 5.0, y: midY + 4.0, z: midZ + 5.0 }
    });
    if (Array.isArray(queried)) {
      for (const col of queried) {
        if (col && !col.isTrigger && col.ownerId !== options.playerActorId && col.ownerId !== options.npcActorId) {
          rawBoxes.push(col);
        }
      }
    }
  }
  const wallBoxes = rawBoxes.map(_normalizeAabbBox).filter(Boolean);

  const sampleTerrainHeight = (x, z) => {
    if (explicitTerrainFn) {
      const h = Number(explicitTerrainFn(x, z));
      if (Number.isFinite(h)) return h;
    }
    if (spatialWorld && typeof spatialWorld.querySupport === 'function') {
      const hit = spatialWorld.querySupport({
        x,
        z,
        feetY: Math.min(py, ny),
        radius: 0.2,
        height: 1.6,
        currentFloorId: Number.isInteger(options.floorId) ? options.floorId : 0,
        domainId: 0,
        maxStepUp: 2.0,
        maxSnapDown: 4.0,
        locomotion: 'walk'
      });
      if (hit && Number.isFinite(hit.surfaceY)) return Number(hit.surfaceY);
    }
    return null;
  };

  const querySegmentHitDistance = (origin, target) => {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const dz = target.z - origin.z;
    const segLen = Math.hypot(dx, dy, dz);
    if (segLen < 1e-4) return null;
    const dir = { x: dx / segLen, y: dy / segLen, z: dz / segLen };

    let minHitDist = null;
    for (const box of wallBoxes) {
      const hitT = _segmentHitsAabbXZ(origin.x, origin.y, origin.z, target.x, target.y, target.z, box, 0.04);
      if (hitT !== null) {
        const d = hitT * segLen;
        minHitDist = minHitDist === null ? d : Math.min(minHitDist, d);
      }
    }

    if (explicitRaycastFn) {
      const rawHit = explicitRaycastFn(origin, dir, segLen);
      const hitDist = typeof rawHit === 'object' && rawHit !== null ? Number(rawHit.distance) : Number(rawHit);
      if (Number.isFinite(hitDist) && hitDist >= 0 && hitDist < segLen - 0.02) {
        minHitDist = minHitDist === null ? hitDist : Math.min(minHitDist, hitDist);
      }
    }

    if (spatialWorld && typeof spatialWorld.raycast === 'function') {
      const hit = spatialWorld.raycast(origin, dir, segLen);
      if (hit && Number.isFinite(Number(hit.distance)) && Number(hit.distance) < segLen - 0.02) {
        const d = Number(hit.distance);
        minHitDist = minHitDist === null ? d : Math.min(minHitDist, d);
      }
    }

    return minHitDist;
  };

  const checkLineOfSight = (fromPt, toPt) => {
    const hitDist = querySegmentHitDistance(fromPt, toPt);
    if (hitDist !== null) return false;
    if (explicitLosFn && !explicitLosFn(fromPt, toPt)) return false;
    if (spatialWorld && typeof spatialWorld.hasLineOfSight === 'function') {
      if (!spatialWorld.hasLineOfSight(fromPt, toPt)) return false;
    }
    return true;
  };

  const npcFacePoint = { x: nx, y: ny + npcEyeHeight, z: nz };
  const playerFacePoint = { x: px, y: py + playerEyeHeight - 0.04, z: pz };
  const previousPreset = typeof options.previousFramingPreset === 'string' ? options.previousFramingPreset : '';
  const prevSideSign = previousPreset.includes('left') ? -1 : previousPreset ? 1 : 0;

  // At least 4 distinct candidate archetypes: right_shoulder, left_shoulder, front_lateral, elevated_overlook
  const candidateSpecs = [
    {
      sideTag: 'right_shoulder',
      archetype: 'right_shoulder',
      sideSign: 1,
      backDist: _clampNum(idealStandDist + 0.78, 1.85, 3.45),
      sideOffset: 0.62,
      liftY: 0.16,
      focusLeadLateral: -0.16,
      baseComposition: 1.0
    },
    {
      sideTag: 'left_shoulder',
      archetype: 'left_shoulder',
      sideSign: -1,
      backDist: _clampNum(idealStandDist + 0.78, 1.85, 3.45),
      sideOffset: -0.62,
      liftY: 0.16,
      focusLeadLateral: 0.16,
      baseComposition: 0.98
    },
    {
      sideTag: 'front_lateral_right',
      archetype: 'front_lateral',
      sideSign: 1,
      backDist: _clampNum(idealStandDist * 0.56, 0.95, 1.85),
      sideOffset: 1.24,
      liftY: 0.14,
      focusLeadLateral: -0.08,
      baseComposition: 0.91
    },
    {
      sideTag: 'front_lateral_left',
      archetype: 'front_lateral',
      sideSign: -1,
      backDist: _clampNum(idealStandDist * 0.56, 0.95, 1.85),
      sideOffset: -1.24,
      liftY: 0.14,
      focusLeadLateral: 0.08,
      baseComposition: 0.9
    },
    {
      sideTag: 'elevated_overlook',
      archetype: 'elevated_overlook',
      sideSign: 1,
      backDist: _clampNum(idealStandDist + 0.4, 1.55, 3.1),
      sideOffset: 0.46,
      liftY: 0.72,
      focusLeadLateral: -0.1,
      baseComposition: 0.85
    },
    {
      sideTag: 'elevated_overlook_left',
      archetype: 'elevated_overlook',
      sideSign: -1,
      backDist: _clampNum(idealStandDist + 0.4, 1.55, 3.1),
      sideOffset: -0.46,
      liftY: 0.72,
      focusLeadLateral: 0.1,
      baseComposition: 0.84
    }
  ];

  const evaluatedCandidates = [];

  for (const cand of candidateSpecs) {
    const cx = nx + dirToPlayerX * cand.backDist + rightX * cand.sideOffset;
    let cy = Math.max(ny + npcEyeHeight, py + playerEyeHeight) + cand.liftY;
    const cz = nz + dirToPlayerZ * cand.backDist + rightZ * cand.sideOffset;

    const lookAt = {
      x: nx + rightX * cand.focusLeadLateral,
      y: ny + npcEyeHeight - 0.08,
      z: nz + rightZ * cand.focusLeadLateral
    };

    const gY = sampleTerrainHeight(cx, cz);
    if (gY !== null && cy < gY + 0.55) {
      // Only lift gently if not an overhead terrain bury; severe terrain bury is caught below
      if (gY - cy <= 0.45) {
        cy = gY + 0.58;
      }
    }

    const camPos = { x: cx, y: cy, z: cz };
    const nearInfo = _buildNearPlaneCorners(camPos, lookAt, fovDeg, aspect, nearPlane);
    const camRadius = nearInfo.cameraRadius;

    let eliminated = false;
    let eliminationReason = '';

    // 1. Direct entity / wall volume penetration & near-plane 5-point guard
    if (gY !== null && cy < gY + camRadius + 0.15) {
      eliminated = true;
      eliminationReason = 'TERRAIN_PENETRATION';
    }

    if (!eliminated) {
      for (const box of wallBoxes) {
        if (_pointInsideExpandedAabb(cx, cy, cz, box, camRadius + 0.02)) {
          eliminated = true;
          eliminationReason = 'WALL_VOLUME_PENETRATION';
          break;
        }
        for (const corner of nearInfo.corners) {
          if (_pointInsideExpandedAabb(corner.x, corner.y, corner.z, box, 0.03)) {
            eliminated = true;
            eliminationReason = 'NEAR_PLANE_CORNER_PENETRATION';
            break;
          }
        }
        if (eliminated) break;
      }
    }

    if (!eliminated && gY !== null) {
      for (const corner of nearInfo.corners) {
        const cornerGround = sampleTerrainHeight(corner.x, corner.z);
        if (cornerGround !== null && corner.y < cornerGround + 0.06) {
          eliminated = true;
          eliminationReason = 'NEAR_PLANE_TERRAIN_CLIP';
          break;
        }
      }
    }

    // Check actor torso penetration
    if (!eliminated) {
      const distToPlayer2D = Math.hypot(cx - px, cz - pz);
      const distToNpc2D = Math.hypot(cx - nx, cz - nz);
      if (distToPlayer2D < playerBodyRadius + camRadius && cy >= py && cy <= py + playerEyeHeight + 0.22) {
        eliminated = true;
        eliminationReason = 'PLAYER_BODY_CLIP';
      } else if (distToNpc2D < npcBodyRadius + camRadius && cy >= ny && cy <= ny + npcEyeHeight + 0.22) {
        eliminated = true;
        eliminationReason = 'NPC_BODY_CLIP';
      }
    }

    // Check volumetric sweep if spatialWorld provides sweepSphere
    if (!eliminated && spatialWorld && typeof spatialWorld.sweepSphere === 'function') {
      const sweepHit = spatialWorld.sweepSphere(npcFacePoint, camPos, camRadius);
      const totalDist = Math.hypot(cx - npcFacePoint.x, cy - npcFacePoint.y, cz - npcFacePoint.z);
      if (sweepHit && Number.isFinite(Number(sweepHit.distance)) && Number(sweepHit.distance) < totalDist - 0.04) {
        eliminated = true;
        eliminationReason = 'SPHERE_SWEEP_BLOCKED';
      }
    }

    // 2. Multi-sample NPC Face Visibility (center + left/right/top offsets around camera)
    const sampleOrigins = [
      camPos,
      {
        x: camPos.x + nearInfo.right.x * 0.14,
        y: camPos.y + nearInfo.right.y * 0.14,
        z: camPos.z + nearInfo.right.z * 0.14
      },
      {
        x: camPos.x - nearInfo.right.x * 0.14,
        y: camPos.y - nearInfo.right.y * 0.14,
        z: camPos.z - nearInfo.right.z * 0.14
      },
      {
        x: camPos.x + nearInfo.up.x * 0.12,
        y: camPos.y + nearInfo.up.y * 0.12,
        z: camPos.z + nearInfo.up.z * 0.12
      }
    ];

    let npcVisibleSamples = 0;
    for (const sOrig of sampleOrigins) {
      const worldClear = checkLineOfSight(sOrig, npcFacePoint);
      const blockedByPlayerBack = _segmentBlockedByActorCylinder(
        sOrig.x,
        sOrig.y,
        sOrig.z,
        npcFacePoint.x,
        npcFacePoint.y,
        npcFacePoint.z,
        px,
        py,
        pz,
        playerBodyRadius,
        playerEyeHeight + 0.16
      );
      if (worldClear && !blockedByPlayerBack) {
        npcVisibleSamples += 1;
      }
    }
    const npcFaceVisibility = npcVisibleSamples / sampleOrigins.length;

    if (!eliminated && npcFaceVisibility <= 0.01) {
      eliminated = true;
      eliminationReason = 'NPC_FACE_OCCLUDED';
    }

    // 3. Player Face / Profile Visibility
    const playerLosClear = checkLineOfSight(camPos, playerFacePoint) &&
      !_segmentBlockedByActorCylinder(
        camPos.x,
        camPos.y,
        camPos.z,
        playerFacePoint.x,
        playerFacePoint.y,
        playerFacePoint.z,
        nx,
        ny,
        nz,
        npcBodyRadius,
        npcEyeHeight + 0.16
      );
    const lateralAngleScore =
      cand.archetype === 'front_lateral' ? 1.0 : cand.archetype === 'elevated_overlook' ? 0.88 : 0.92;
    const playerFaceVisibility = playerLosClear ? lateralAngleScore : 0.0;

    // 4. Composition Quality (optimal 1.4m - 3.8m OTS distance band & rule-of-thirds framing)
    const camToNpcDist = Math.hypot(cx - npcFacePoint.x, cy - npcFacePoint.y, cz - npcFacePoint.z);
    let distBandFactor = 1.0;
    if (camToNpcDist < 1.4) {
      distBandFactor = _clampNum(camToNpcDist / 1.4, 0.35, 1.0);
    } else if (camToNpcDist > 3.8) {
      distBandFactor = _clampNum(1.0 - (camToNpcDist - 3.8) / 2.5, 0.35, 1.0);
    }
    const compositionQuality = Number((cand.baseComposition * distBandFactor).toFixed(4));

    // 5. Camera Clearance (distance to nearest wall AABB, back-probe ray, and terrain floor)
    let minWallClearance = 1.2;
    for (const box of wallBoxes) {
      const d = _pointToAabbDistance(cx, cy, cz, box) - camRadius;
      if (d < minWallClearance) minWallClearance = d;
    }
    // Short probe rays outward behind and sideways from camera to penalize tight wall grazing
    const probeDirs = [
      { x: dirToPlayerX, y: 0, z: dirToPlayerZ },
      { x: rightX * cand.sideSign, y: 0, z: rightZ * cand.sideSign }
    ];
    for (const pDir of probeDirs) {
      const probeEnd = { x: cx + pDir.x * 0.75, y: cy, z: cz + pDir.z * 0.75 };
      const probeHit = querySegmentHitDistance(camPos, probeEnd);
      if (probeHit !== null) {
        minWallClearance = Math.min(minWallClearance, Math.max(0, probeHit - camRadius));
      }
    }
    const terrainClearance = gY !== null ? Math.max(0, cy - gY - camRadius) : 1.0;
    const cameraClearance = _clampNum(Math.min(minWallClearance / 0.65, terrainClearance / 0.55, 1.0), 0, 1);

    // 6. Continuity (prevents 180-degree axis jumping during multi-turn conversations)
    let continuity = 0.9;
    if (previousPreset) {
      if (cand.sideTag === previousPreset) {
        continuity = 1.0;
      } else if (prevSideSign !== 0 && cand.sideSign === prevSideSign) {
        continuity = 0.65;
      } else {
        continuity = 0.0;
      }
    } else if (cand.sideTag === 'right_shoulder') {
      continuity = 1.0;
    }

    const score = eliminated
      ? -1
      : Number(
          (
            npcFaceVisibility * 0.45 +
            playerFaceVisibility * 0.15 +
            compositionQuality * 0.2 +
            cameraClearance * 0.15 +
            continuity * 0.05
          ).toFixed(4)
        );

    evaluatedCandidates.push({
      sideTag: cand.sideTag,
      archetype: cand.archetype,
      sideSign: cand.sideSign,
      cameraPosition: camPos,
      lookAtTarget: lookAt,
      cameraRadius: Number(camRadius.toFixed(4)),
      eliminated,
      eliminationReason,
      npcFaceVisibility: Number(npcFaceVisibility.toFixed(4)),
      playerFaceVisibility: Number(playerFaceVisibility.toFixed(4)),
      compositionQuality,
      cameraClearance: Number(cameraClearance.toFixed(4)),
      continuity: Number(continuity.toFixed(4)),
      score
    });
  }

  const viable = evaluatedCandidates
    .filter((c) => !c.eliminated)
    .sort((a, b) => b.score - a.score);

  let selected = viable[0] || null;
  const hysteresis = Number.isFinite(Number(options.continuityHysteresis))
    ? Math.max(0, Number(options.continuityHysteresis))
    : 0.06;

  // Anti-axis-jump hysteresis: keep active framing preset when it remains clear and unoccluded
  if (selected && previousPreset && selected.sideTag !== previousPreset) {
    const prevViable = viable.find((c) => c.sideTag === previousPreset);
    if (
      prevViable &&
      prevViable.npcFaceVisibility >= 0.85 &&
      prevViable.cameraClearance >= 0.45 &&
      selected.score - prevViable.score <= hysteresis
    ) {
      selected = prevViable;
    }
  }

  let chosenCam;
  let chosenLookAt;
  let chosenTag;
  let wallAdjusted = false;
  let selectedScore = 0;

  if (selected) {
    chosenCam = selected.cameraPosition;
    chosenLookAt = selected.lookAtTarget;
    chosenTag = selected.sideTag;
    selectedScore = selected.score;
    wallAdjusted =
      chosenTag !== 'right_shoulder' &&
      evaluatedCandidates.some((c) => c.sideTag === 'right_shoulder' && (c.eliminated || c.npcFaceVisibility < 0.75));
  } else {
    // Emergency spring-arm pull-in fallback along clearest short ray when fully enclosed in ultra-tight space
    const fallbackLook = {
      x: nx + rightX * -0.1,
      y: ny + npcEyeHeight - 0.06,
      z: nz + rightZ * -0.1
    };
    const desiredEmergency = {
      x: nx + dirToPlayerX * 1.4 + rightX * 0.28,
      y: ny + npcEyeHeight + 0.3,
      z: nz + dirToPlayerZ * 1.4 + rightZ * 0.28
    };
    const hitDist = querySegmentHitDistance(fallbackLook, desiredEmergency);
    const fullDist = Math.hypot(
      desiredEmergency.x - fallbackLook.x,
      desiredEmergency.y - fallbackLook.y,
      desiredEmergency.z - fallbackLook.z
    );
    const safeRatio =
      hitDist !== null && fullDist > 1e-4 ? _clampNum((hitDist - 0.16) / fullDist, 0.25, 1.0) : 1.0;
    chosenCam = {
      x: fallbackLook.x + (desiredEmergency.x - fallbackLook.x) * safeRatio,
      y: fallbackLook.y + (desiredEmergency.y - fallbackLook.y) * safeRatio,
      z: fallbackLook.z + (desiredEmergency.z - fallbackLook.z) * safeRatio
    };
    chosenLookAt = fallbackLook;
    chosenTag = 'tight_alley_safe_closeup';
    wallAdjusted = true;
    selectedScore = 0;
  }

  const npcFacingYawRad = Math.atan2(px - nx, pz - nz);
  const playerFacingYawRad = Math.atan2(nx - px, nz - pz);
  const eyeDeltaY = (py + playerEyeHeight) - (ny + npcEyeHeight);
  const npcHeadPitchRad = _clampNum(Math.atan2(eyeDeltaY, Math.max(0.8, horizDist)), -0.32, 0.32);

  const candidateSummaries = Object.freeze(
    evaluatedCandidates.map((c) =>
      Object.freeze({
        sideTag: c.sideTag,
        archetype: c.archetype,
        eliminated: c.eliminated,
        eliminationReason: c.eliminationReason,
        npcFaceVisibility: c.npcFaceVisibility,
        playerFaceVisibility: c.playerFaceVisibility,
        compositionQuality: c.compositionQuality,
        cameraClearance: c.cameraClearance,
        continuity: c.continuity,
        score: c.score
      })
    )
  );

  return Object.freeze({
    framingPreset: chosenTag,
    occludedWallAdjusted: wallAdjusted,
    selectedScore,
    eliminatedCount: evaluatedCandidates.filter((c) => c.eliminated).length,
    candidateScores: candidateSummaries,
    fovDeg,
    blendDurationSec: 0.42,
    bottomHudMaxViewportRatio: 0.22,
    cameraPosition: Object.freeze({
      x: Number(chosenCam.x.toFixed(4)),
      y: Number(chosenCam.y.toFixed(4)),
      z: Number(chosenCam.z.toFixed(4))
    }),
    lookAtTarget: Object.freeze({
      x: Number(chosenLookAt.x.toFixed(4)),
      y: Number(chosenLookAt.y.toFixed(4)),
      z: Number(chosenLookAt.z.toFixed(4))
    }),
    npcFacingYawRad: Number(npcFacingYawRad.toFixed(4)),
    npcHeadPitchRad: Number(npcHeadPitchRad.toFixed(4)),
    playerFacingYawRad: Number(playerFacingYawRad.toFixed(4))
  });
}

/**
 * Pauses an NPC's active work routine, turns them smoothly toward the player,
 * and triggers an organic stance-appropriate greeting gesture on optional 3D rigs.
 */
export function orientNpcAndPauseWorkForDialogue(npcActorOrState, playerPos, bandKey = 'civil', pauseWorkActionZh = '') {
  const npcPos = npcActorOrState?.position || { x: 0, y: 0, z: 0 };
  const poseCam = computeDialogueOverShoulderCameraPose(playerPos, npcPos);

  const gestureByBand = {
    guarded: 'guarded_crossed_arms_step_back',
    civil: 'polite_pause_work_nod',
    warm: 'warm_wipe_hands_wave',
    confidant: 'confidant_step_forward_clasp'
  };
  const gestureId = gestureByBand[bandKey] || gestureByBand.civil;

  if (npcActorOrState && typeof npcActorOrState === 'object' && !Object.isFrozen(npcActorOrState)) {
    if (npcActorOrState.rotation && typeof npcActorOrState.rotation === 'object') {
      npcActorOrState.rotation.y = poseCam.npcFacingYawRad;
    }
    if ('facingYawRad' in npcActorOrState) {
      npcActorOrState.facingYawRad = poseCam.npcFacingYawRad;
    }
    if ('moveSpeedMps' in npcActorOrState) {
      npcActorOrState.moveSpeedMps = 0;
    }
    const ud = npcActorOrState.userData;
    if (ud && typeof ud === 'object') {
      ud.dialogueWorkPaused = true;
      ud.dialogueGestureId = gestureId;
      if (ud._scheduleRigJoints?.head?.rotation) {
        ud._scheduleRigJoints.head.rotation.x = -poseCam.npcHeadPitchRad;
      }
    }
  }

  return Object.freeze({
    workPaused: true,
    pauseActionDescZh: pauseWorkActionZh || '停下手头活计，转身面向你',
    greetingGestureId: gestureId,
    targetFacingYawRad: poseCam.npcFacingYawRad,
    targetHeadPitchRad: poseCam.npcHeadPitchRad
  });
}

// ============================================================================
// 4B. Wardrobe & 36-Dye Dual-Channel Social Impression Resolver
// ============================================================================

export function describeEquippedFashionSocialImpression(outfitOrWardrobe, actorId = 'player') {
  if (!outfitOrWardrobe) {
    return Object.freeze({
      hasOutfitData: false,
      dominantCollectionId: 'commoner_artisan_wayfarer',
      socialStyleTag: 'humble_commoner',
      garmentLabelZh: '行旅便装',
      primaryDyeId: '',
      primaryDyeNameZh: '',
      accentDyeId: '',
      accentDyeNameZh: '',
      dyePairingLabelZh: '',
      isCustomHandDyed: false,
      isDualChannelContrastDyed: false,
      impressionSummaryZh: '朴素整洁的旅途行装'
    });
  }

  let summarySlots = null;
  let directOutfit = null;
  if (typeof outfitOrWardrobe.getActorOutfitSummary === 'function') {
    const res = outfitOrWardrobe.getActorOutfitSummary(actorId);
    summarySlots = res?.slots || null;
  } else if (outfitOrWardrobe.slots && typeof outfitOrWardrobe.slots === 'object') {
    summarySlots = outfitOrWardrobe.slots;
  } else if (typeof outfitOrWardrobe === 'object') {
    directOutfit = outfitOrWardrobe;
  }

  let dominantCollectionId = '';
  let garmentLabelZh = '';
  let primaryDyeId = '';
  let accentDyeId = '';
  let isCustomHandDyed = false;
  let rawStyleHint = '';

  if (summarySlots) {
    const mainPiece =
      summarySlots.upper_outfit ||
      summarySlots.cloak_backpiece ||
      summarySlots.headwear_hat ||
      summarySlots.lower_outfit ||
      null;
    if (mainPiece) {
      dominantCollectionId = String(mainPiece.collectionId || mainPiece.blueprint?.collectionId || '');
      garmentLabelZh = String(mainPiece.nameZh || mainPiece.blueprint?.nameZh || '随身衣衫');
      primaryDyeId = String(mainPiece.primaryDyeId || '');
      accentDyeId = String(mainPiece.accentDyeId || '');
      rawStyleHint = [mainPiece.garmentId || '', mainPiece.blueprint?.socialTier || ''].join(' ').toLowerCase();
    }
    for (const slotItem of Object.values(summarySlots)) {
      if (!slotItem || typeof slotItem !== 'object') continue;
      const bp = slotItem.blueprint;
      if (bp) {
        if (
          (slotItem.primaryDyeId && bp.defaultPrimaryDye && slotItem.primaryDyeId !== bp.defaultPrimaryDye) ||
          (slotItem.accentDyeId && bp.defaultAccentDye && slotItem.accentDyeId !== bp.defaultAccentDye)
        ) {
          isCustomHandDyed = true;
          if (!primaryDyeId) primaryDyeId = String(slotItem.primaryDyeId || '');
          if (!accentDyeId) accentDyeId = String(slotItem.accentDyeId || '');
        }
      }
      if (slotItem.customHandDyed || slotItem.freshlyDyed) {
        isCustomHandDyed = true;
      }
    }
  } else if (directOutfit) {
    dominantCollectionId = String(directOutfit.collectionId || '');
    garmentLabelZh = String(directOutfit.nameZh || directOutfit.labelZh || directOutfit.outfitId || '随身衣衫');
    primaryDyeId = String(directOutfit.primaryDyeId || directOutfit.dyeId || '');
    accentDyeId = String(directOutfit.accentDyeId || '');
    rawStyleHint = [
      directOutfit.outfitId || '',
      directOutfit.id || '',
      directOutfit.styleCategory || '',
      directOutfit.collectionId || ''
    ].join(' ').toLowerCase();
    isCustomHandDyed = Boolean(
      directOutfit.freshlyDyed ||
      directOutfit.customHandDyed ||
      directOutfit.dyeColorNameZh ||
      (primaryDyeId && primaryDyeId !== 'dye_raw_flax_oat')
    );
  }

  const pEntry = primaryDyeId && FASHION_DYES_36_CATALOG?.[primaryDyeId]
    ? resolveFashionDyeEntry(primaryDyeId)
    : null;
  const aEntry = accentDyeId && FASHION_DYES_36_CATALOG?.[accentDyeId]
    ? resolveFashionDyeEntry(accentDyeId)
    : null;

  const primaryDyeNameZh = String(
    directOutfit?.primaryDyeNameZh || directOutfit?.dyeColorNameZh || pEntry?.nameZh || ''
  ).trim();
  const accentDyeNameZh = String(
    directOutfit?.accentDyeNameZh || aEntry?.nameZh || ''
  ).trim();

  const isDualChannelContrastDyed = Boolean(
    isCustomHandDyed &&
    primaryDyeNameZh &&
    accentDyeNameZh &&
    primaryDyeNameZh !== accentDyeNameZh
  );

  const dyePairingLabelZh = isDualChannelContrastDyed
    ? primaryDyeNameZh + '衬' + accentDyeNameZh
    : primaryDyeNameZh;

  const combinedTag = (dominantCollectionId + ' ' + rawStyleHint).toLowerCase();
  let socialStyleTag = 'humble_commoner';
  if (
    combinedTag.includes('sunspire_royal_court') ||
    combinedTag.includes('royal_velvet') ||
    combinedTag.includes('noble_luxury') ||
    combinedTag.includes('court_doublet')
  ) {
    socialStyleTag = 'noble_luxury';
  } else if (
    combinedTag.includes('whitegull_maritime') ||
    combinedTag.includes('mariner') ||
    combinedTag.includes('oilskin') ||
    combinedTag.includes('seafaring')
  ) {
    socialStyleTag = 'seafaring_salt';
  } else if (
    combinedTag.includes('copperanvil_dwarven') ||
    combinedTag.includes('blacksmith') ||
    combinedTag.includes('apron') ||
    combinedTag.includes('artisan_forge')
  ) {
    socialStyleTag = 'artisan_forge';
  } else if (
    combinedTag.includes('emerald_bough_elven') ||
    combinedTag.includes('floral') ||
    combinedTag.includes('elven')
  ) {
    socialStyleTag = 'floral_elven_grace';
  } else if (
    combinedTag.includes('troubadour_troupe') ||
    combinedTag.includes('minstrel') ||
    combinedTag.includes('bard')
  ) {
    socialStyleTag = 'bardic_traveler';
  } else if (combinedTag.includes('chile_steppe_nomad') || combinedTag.includes('nomad')) {
    socialStyleTag = 'steppe_nomad';
  } else if (combinedTag.includes('starfall_academy') || combinedTag.includes('academy')) {
    socialStyleTag = 'academy_scholar';
  }

  const colTitle = FASHION_COLLECTIONS_8?.[dominantCollectionId]?.nameZh || garmentLabelZh || '旅途衣衫';
  const rawSummary = isDualChannelContrastDyed
    ? '自染' + dyePairingLabelZh + '的' + garmentLabelZh
    : isCustomHandDyed && primaryDyeNameZh
      ? '新染' + primaryDyeNameZh + '的' + garmentLabelZh
      : colTitle;
  const impressionSummaryZh = _enforceMaxSpokenChars(rawSummary, 32);

  return Object.freeze({
    hasOutfitData: true,
    dominantCollectionId: dominantCollectionId || 'commoner_artisan_wayfarer',
    socialStyleTag,
    garmentLabelZh: garmentLabelZh || '随身衣衫',
    primaryDyeId,
    primaryDyeNameZh,
    accentDyeId,
    accentDyeNameZh,
    dyePairingLabelZh,
    isCustomHandDyed,
    isDualChannelContrastDyed,
    impressionSummaryZh
  });
}

// ============================================================================
// 5. Five-Dimensional Context-Aware Dynamic Opening Composer (Strictly <= 36 chars)
// ============================================================================

export function composeContextAwareOpeningPerceptions(npcProfile, demeanourEval, playerContext = {}) {
  const bandKey = _mapHiddenStanceToFourBand(demeanourEval?.stanceKey);
  const roleId = npcProfile.roleId;
  const candidates = [];
  const activePerceptionTags = [];

  // (0) Specialist In-World Deed & Role-Signature Context Triggers (Fish catch, Escorted outlaw, Myconid coinless ethos, Deepwell ore)
  const hasFreshSeaCatch = Boolean(
    playerContext.freshSeaCatch ||
    playerContext.hasIslandSeaBass ||
    playerContext.recentFishingCatch ||
    /seabass|grouper|tuna|sea_urchin|海鲈|石斑|金枪鱼/i.test(String(playerContext.carriedHighlightItem || ''))
  );
  if (hasFreshSeaCatch && (roleId === 'grand_banquet_master_chef' || roleId === 'harbor_dockmaster')) {
    activePerceptionTags.push('deed_fresh_sea_catch');
    candidates.push({
      dimension: 'deed_fresh_sea_catch',
      priority: 98,
      lineZh:
        roleId === 'grand_banquet_master_chef'
          ? '哟！刚出海钓回的肥海鲈鳃还鲜红呢，快拎进后厨煎着吃！'
          : '好肥的外海大海鲈！一看这银亮鱼鳞就是顺暖流钓上的猛货！'
    });
  }

  const escortedOutlaw = Boolean(
    playerContext.escortedWantedPrisoner ||
    playerContext.bountyTurnedIn ||
    playerContext.completedWantedBounty ||
    /wanted|outlaw|bounty|quest_v19_15/i.test(String(playerContext.recentQuestDeed || ''))
  );
  if (escortedOutlaw && roleId === 'royal_prison_warden') {
    activePerceptionTags.push('deed_bounty_justice');
    candidates.push({
      dimension: 'deed_bounty_justice',
      priority: 99,
      lineZh: '铁枷押回通缉悍匪，替王畿百姓除了一害，雷某佩服！'
    });
  }

  if (roleId === 'myconid_spore_elder') {
    if (playerContext.offeringCoins || playerContext.brandishingGold) {
      activePerceptionTags.push('myconid_coinless_ethos');
      candidates.push({
        dimension: 'myconid_coinless_ethos',
        priority: 99,
        lineZh: '请收起冰冷的世俗金银……菌林只愿以清冽山泉与花种结缘。'
      });
    } else if (playerContext.carryingSpringWaterOrSeeds) {
      activePerceptionTags.push('myconid_spring_resonance');
      candidates.push({
        dimension: 'myconid_spring_resonance',
        priority: 97,
        lineZh: '甘冽山泉与花种的气息……菌丝正欢喜地向你舒展微光。'
      });
    }
  }

  if (playerContext.carryingDeepOre && roleId === 'deepwell_dwarf_smelter_master') {
    activePerceptionTags.push('deed_deepwell_ore');
    candidates.push({
      dimension: 'deed_deepwell_ore',
      priority: 96,
      lineZh: '闻见你背囊里深井富矿与焦炭味了，是个懂锤音的行家！'
    });
  }

  // (1) Past Concrete Memory Callback (Highest emotional specificity when grudge or gratitude exists)
  const memEcho = demeanourEval?.recalledMemoryEchoZh || '';
  if (memEcho) {
    activePerceptionTags.push('past_memory');
    if (bandKey === 'guarded') {
      candidates.push({
        dimension: 'past_memory',
        priority: 96,
        lineZh:
          roleId === 'myconid_spore_elder'
            ? '上次灼热火把惊扰幼菌的震颤……菌丝至今仍记得。'
            : '上次夜里擅闯屋子的事，我可还记着呢。'
      });
    } else if (memEcho.includes('屋顶') || memEcho.includes('漏瓦')) {
      const rainy = /rain|storm|雨/i.test(String(playerContext.weatherId || playerContext.weather || ''));
      candidates.push({
        dimension: 'past_memory',
        priority: rainy ? 94 : 82,
        lineZh: rainy ? '多亏前儿你帮补屋瓦，这阵急雨半点没漏！' : '上回你搭手帮补屋瓦的情分，我一直记着呢！'
      });
    } else if (memEcho.includes('渔网')) {
      candidates.push({
        dimension: 'past_memory',
        priority: 83,
        lineZh: '前儿涨潮亏得你帮拖大渔网，快进来喝口热茶！'
      });
    } else if (memEcho.includes('热汤') || memEcho.includes('炖肉') || memEcho.includes('蔬果')) {
      candidates.push({
        dimension: 'past_memory',
        priority: 81,
        lineZh: '上回你送来的吃食真地道，今儿有好事想着你！'
      });
    } else if (memEcho.includes('常来') || memEcho.includes('公道') || memEcho.includes('包圆')) {
      candidates.push({
        dimension: 'past_memory',
        priority: 76,
        lineZh: '你常来铺里照顾买卖，今儿的新鲜货先紧着你！'
      });
    }
  }

  // (2) Recent Musical Instrument Performance Resonance (12 Instruments)
  const music = playerContext.recentMusicPerformance || null;
  if (music && (music.secondsAgo === undefined || Number(music.secondsAgo) <= 120)) {
    activePerceptionTags.push('music_resonance');
    const inst = String(music.instrumentId || music.instrumentNameZh || '鲁特琴').toLowerCase();
    const isFlute = inst.includes('flute') || inst.includes('笛');
    const isHarp = inst.includes('harp') || inst.includes('lyre') || inst.includes('竖琴');
    const isMorin = inst.includes('morin') || inst.includes('马头琴');
    let line = '';
    if (roleId === 'master_luthier_artisan') {
      line = isHarp
        ? '方才那串七弦竖琴泛音清透如泉，指尖揉弦极见功底！'
        : isMorin
          ? '方才那曲马头琴苍茫浑厚，松香弓法拉出了草原长风味！'
          : '方才那段琴笛余音准得很，面板共鸣一听就是上好云杉！';
    } else if (roleId === 'wandering_lute_minstrel') {
      line = isFlute
        ? '方才那支竹笛吹得清亮，听得我都想合奏一曲！'
        : '方才那曲鲁特琴揉弦真地道，莫非也是同道知音？';
    } else if (roleId === 'myconid_spore_elder') {
      line = '空灵柔和的乐音顺着岩壁流淌……整片菌伞都在随节拍轻摇。';
    } else {
      line = isFlute
        ? '刚才是你在吹长笛吧？调子清亮，勾得人想家了。'
        : '方才那曲琴声弹得真好听，听得人心里暖洋洋的。';
    }
    candidates.push({
      dimension: 'music_resonance',
      priority: roleId === 'master_luthier_artisan' || roleId === 'wandering_lute_minstrel' ? 95 : 86,
      lineZh: line
    });
  }

  // (3) Player Fashion Outfit & 36-Color Dual-Channel Dye Perception
  const rawOutfitInput = playerContext.wardrobeSystem || playerContext.playerOutfit || playerContext.attire || null;
  if (rawOutfitInput) {
    const impression = describeEquippedFashionSocialImpression(rawOutfitInput, playerContext.actorId || 'player');
    if (impression.hasOutfitData) {
      if (impression.isCustomHandDyed && (roleId === 'silk_boutique_master_tailor' || roleId === 'florist_landlady' || bandKey !== 'guarded')) {
        activePerceptionTags.push('fashion_dye');
        const pWord = _enforceMaxSpokenChars(impression.primaryDyeNameZh || '新色', 5).replace(/…$/, '');
        const aWord = _enforceMaxSpokenChars(impression.accentDyeNameZh || '', 5).replace(/…$/, '');
        let dyeLine = '';
        if (roleId === 'silk_boutique_master_tailor') {
          dyeLine = impression.isDualChannelContrastDyed
            ? '这身' + pWord + '衬' + aWord + '真地道，是你亲手调天然染缸染的吧！'
            : '哟，这抹' + pWord + '固色匀净透亮，一看就是天然花矿好染汁！';
        } else if (roleId === 'florist_landlady') {
          dyeLine = '这身新染的' + pWord + '衣衫配色真雅致，像带露的花！';
        } else if (roleId === 'myconid_spore_elder') {
          dyeLine = '你衣衫上萦绕着草木花露的自然染香……没有半分刺鼻铁腥。';
        } else {
          dyeLine = '哟，新染了身' + pWord + '衣裳？走起路来精神多了！';
        }
        candidates.push({
          dimension: 'fashion_dye',
          priority: roleId === 'silk_boutique_master_tailor' ? 97 : roleId === 'florist_landlady' ? 95 : 84,
          lineZh: dyeLine
        });
      }

      if (impression.socialStyleTag === 'noble_luxury') {
        activePerceptionTags.push('fashion_attire');
        let luxuryLine = '这身丝绒金线礼服裁剪真考究，气派非凡呐！';
        let luxuryPriority = 88;
        if (roleId === 'rustic_village_well_peddler') {
          luxuryLine = '贵客穿得这般金贵，小破摊只有粗盐黑面包，莫见怪啊！';
          luxuryPriority = 98;
        } else if (roleId === 'silk_boutique_master_tailor') {
          luxuryLine = '这身织金天鹅绒肩线服帖考究，走起路来针脚都在生辉！';
          luxuryPriority = 93;
        } else if (roleId === 'royal_octagonal_auctioneer') {
          luxuryLine = '一身晨辉宫廷天鹅绒盛装入席，今日前排贵宾座非您莫属！';
          luxuryPriority = 93;
        } else if (roleId === 'blacksmith' || roleId === 'deepwell_dwarf_smelter_master') {
          luxuryLine = '穿这么体面的丝绒礼服，当心炉膛火星子溅着金线！';
          luxuryPriority = 90;
        } else if (String(playerContext.settlementZoneType || '').includes('village')) {
          luxuryLine = '穿得这么体面讲究，莫非是王都来的贵客吧？';
        }
        candidates.push({
          dimension: 'fashion_attire',
          priority: luxuryPriority,
          lineZh: luxuryLine
        });
      } else if (impression.socialStyleTag === 'artisan_forge') {
        activePerceptionTags.push('fashion_attire');
        const isForgePeer =
          roleId === 'blacksmith' ||
          roleId === 'deepwell_dwarf_smelter_master' ||
          roleId === 'building_material_foreman' ||
          roleId === 'artisan_carpenter_master';
        candidates.push({
          dimension: 'fashion_attire',
          priority: isForgePeer ? 92 : 79,
          lineZh: isForgePeer
            ? '看你这身焦痕工匠皮围裙，也是常跟炉火木石打交道的实干同行！'
            : '穿着百工皮围裙就出门啦？一看就是凭手艺吃饭的实在人！'
        });
      } else if (impression.socialStyleTag === 'seafaring_salt') {
        activePerceptionTags.push('fashion_attire');
        const isSeaPeer = roleId === 'harbor_dockmaster' || roleId === 'pelagic_mariner';
        candidates.push({
          dimension: 'fashion_attire',
          priority: isSeaPeer ? 93 : 78,
          lineZh: isSeaPeer
            ? '这身涂油防风短褂地道，一看就是掌惯外海大舵的老船长！'
            : '一身海风咸味与涂油短褂，刚从深水船坞下船归来吧？'
        });
      }
    }
  }

  // (4) Following Pet Companion Perception (Hound, Cat, Falcon, Fox, Otter, Mini Walking Shroom)
  const pet = playerContext.activePet || playerContext.petCompanion || null;
  if (pet && (typeof pet === 'string' || typeof pet === 'object') && bandKey !== 'guarded') {
    activePerceptionTags.push('pet_companion');
    const petKey = String(typeof pet === 'string' ? pet : pet.speciesId || pet.id || pet.nameZh || '').toLowerCase();
    const isShroom = petKey.includes('shroom') || petKey.includes('myconid') || petKey.includes('菇') || petKey.includes('蕈');
    const isCat = petKey.includes('cat') || petKey.includes('猫');
    const isFalcon = petKey.includes('falcon') || petKey.includes('hawk') || petKey.includes('隼');
    const isOtter = petKey.includes('otter') || petKey.includes('獭');
    const isFox = petKey.includes('fox') || petKey.includes('狐');

    let petLine = '';
    if (roleId === 'myconid_spore_elder' && isShroom) {
      petLine = '你身边的小行路菇菌伞亮晶晶的……它很喜欢你的温柔气息。';
    } else if (roleId === 'pet_emporium_tamer') {
      petLine = isShroom
        ? '哇，地下荧光小行路菇竟肯跟着你走，定是用清泉悉心喂养的！'
        : isOtter
          ? '这只小河獭胡须精神爪垫粉嫩，喂了不少鲜鲑鱼干吧！'
          : isFox
            ? '瞧这小赤狐耳尖灵动一点不认生，被你照顾得太舒心啦！'
            : isFalcon
              ? '肩头猎隼羽翼油亮眼神如电，这份默契千金难换！'
              : isCat
                ? '这只三花猫呼噜声打得真响，毛色顺滑得像缎子一样！'
                : '你这田园猎犬眼神透亮尾巴欢实，一看就跟你走南闯北立过功！';
    } else {
      petLine = isShroom
        ? '哟，脚边这株圆滚滚的发光小蘑菇还会迈步跟着你呢，真稀奇！'
        : isCat
          ? '你这只小猫毛色油亮真招人疼，吃得挺好嘛！'
          : isFalcon
            ? '肩头这只猎隼眼神真骏，训得可真有灵性！'
            : isOtter
              ? '脚边这只小河獭圆头圆脑真机灵，见人还会抱爪子呢！'
              : '你这田园猎犬毛色真亮，摇着尾巴可真讨喜！';
    }
    candidates.push({
      dimension: 'pet_companion',
      priority:
        (roleId === 'myconid_spore_elder' && isShroom) || roleId === 'pet_emporium_tamer'
          ? 94
          : npcProfile.petFondness === 'loves_all_pets'
            ? 89
            : 85,
      lineZh: petLine
    });
  }

  // (5) Real-Time Shichen, Rain/Snow & Venue Perception (Always available grounded anchor)
  activePerceptionTags.push('time_weather_venue');
  const weatherHazard = classifyRoutineWeatherHazard(playerContext.weatherId || playerContext.weather || 'clear');
  const shichen = resolveShichenFromHour(playerContext.worldClock ?? playerContext.hourOfDay ?? 11);
  const venue = String(playerContext.venueType || '').toLowerCase();

  let envLine = '';
  if (roleId === 'myconid_spore_elder') {
    envLine =
      bandKey === 'guarded'
        ? '铁刃与燥火气息太重……菌林不收世俗金银，请轻步慢行。'
        : '心念宁静的旅人……菌林不收世俗金银，愿以清泉花种结缘。';
  } else if (weatherHazard.isSnow) {
    envLine =
      bandKey === 'guarded'
        ? '雪天路滑寒风紧，有事快说，我正要封门挡风。'
        : '肩头都落满雪花啦，快凑近炉火暖暖冻僵的手！';
  } else if (weatherHazard.triggersCivilianShelter) {
    envLine =
      bandKey === 'guarded'
        ? '外头雨急，借半边屋檐避雨可以，别弄湿货篓。'
        : '外头雨大，快进屋檐抖抖水，喝口热茶去去寒气！';
  } else if (venue.includes('harbor') || roleId === 'pelagic_mariner' || roleId === 'harbor_dockmaster') {
    envLine =
      shichen.macroBandId === 'night_curfew'
        ? '夜潮拍岸风正紧，远海灯塔的火光倒格外清楚。'
        : '海湾刚起顺风潮，栈桥边满是归港的新鲜海货味！';
  } else if (
    venue.includes('tavern') ||
    ((roleId === 'tavern_landlady' || roleId === 'grand_banquet_master_chef') && (shichen.id === 'wu' || shichen.id === 'you'))
  ) {
    envLine = '正赶上饭点热汤烧鹅出锅，快找张亮堂桌子坐下尝鲜！';
  } else {
    const fallbackOrganic = getOrganicNpcDemeanorDialogue(roleId, {
      demeanorTier:
        bandKey === 'guarded'
          ? 'guarded_aloof'
          : bandKey === 'confidant'
            ? 'sworn_confidant'
            : bandKey === 'warm'
              ? 'warm_neighbor'
              : 'civil_stranger',
      hourOfDay: playerContext.worldClock ?? 11,
      weather: playerContext.weatherId || 'clear'
    });
    envLine = fallbackOrganic.lineZh;
  }

  candidates.push({
    dimension: 'time_weather_venue',
    priority: roleId === 'myconid_spore_elder' ? 87 : weatherHazard.triggersCivilianShelter ? 90 : 72,
    lineZh: envLine
  });

  candidates.sort((a, b) => b.priority - a.priority);
  const chosenPrimary = _enforceMaxSpokenChars(candidates[0].lineZh, 36);
  const chosenSecondary = candidates.length > 1 ? _enforceMaxSpokenChars(candidates[1].lineZh, 36) : null;

  return Object.freeze({
    primaryDimension: candidates[0].dimension,
    activePerceptionTags: Object.freeze([...new Set(activePerceptionTags)]),
    openingLineZh: chosenPrimary,
    followUpPerceptionLineZh: chosenSecondary,
    allCandidateReactions: Object.freeze(
      candidates.map((c) =>
        Object.freeze({
          dimension: c.dimension,
          lineZh: _enforceMaxSpokenChars(c.lineZh, 36)
        })
      )
    )
  });
}

function _matchBestLeasedPremisesForProfile(prof, premisesList = [], explicitTarget = null) {
  if (explicitTarget && typeof explicitTarget === 'object') {
    return {
      id: String(explicitTarget.id || explicitTarget.premisesId || prof.recommendedPremisesId || 'riverside_hearth_tavern'),
      nameZh: String(explicitTarget.nameZh || prof.recommendedPremisesNameZh || '临河木廊小酒馆')
    };
  }
  const preferredId = prof.recommendedPremisesId || 'riverside_hearth_tavern';
  const preferredName = prof.recommendedPremisesNameZh || '临河木廊小酒馆';

  if (Array.isArray(premisesList) && premisesList.length > 0) {
    const exactMatch = premisesList.find((p) => {
      const pid = String(typeof p === 'string' ? p : p?.id || p?.premisesId || p?.archetypeId || '');
      return pid === preferredId || pid.includes(preferredId);
    });
    if (exactMatch) {
      return {
        id: String(typeof exactMatch === 'string' ? exactMatch : exactMatch.id || exactMatch.premisesId || preferredId),
        nameZh: String(typeof exactMatch === 'object' && exactMatch.nameZh ? exactMatch.nameZh : preferredName)
      };
    }
    const first = premisesList[0];
    return {
      id: String(typeof first === 'string' ? first : first?.id || first?.premisesId || preferredId),
      nameZh: String(typeof first === 'object' && first?.nameZh ? first.nameZh : preferredName)
    };
  }

  return { id: preferredId, nameZh: preferredName };
}

// ============================================================================
// 6. InteractiveNpcDialogueDirector — Stateful Multi-Turn Session Controller
// ============================================================================

export class InteractiveNpcDialogueDirector {
  constructor(options = {}) {
    this.affinityEngine =
      options.affinityEngine instanceof HiddenAffinityEngine
        ? options.affinityEngine
        : new HiddenAffinityEngine({ seed: options.seed || 'CINDER-V19-DIALOGUE-DIRECTOR' });

    this._npcRegistry = new Map();
    this._activeSessions = new Map();
    this._chipRenderCache = null;
    this._playerMasteredTechniques = new Map();
    this._spatialQueryConfig = {
      spatialWorld: options.spatialWorld || null,
      raycastDistanceFn: typeof options.raycastDistanceFn === 'function' ? options.raycastDistanceFn : null,
      sampleTerrainHeightFn: typeof options.sampleTerrainHeightFn === 'function' ? options.sampleTerrainHeightFn : null,
      hasLineOfSight:
        typeof options.hasLineOfSight === 'function'
          ? options.hasLineOfSight
          : typeof options.hasLineOfSightFn === 'function'
            ? options.hasLineOfSightFn
            : null,
      wallColliders: Array.isArray(options.wallColliders) ? [...options.wallColliders] : null
    };

    if (Array.isArray(options.initialNpcs)) {
      for (const npc of options.initialNpcs) {
        this.registerNpc(npc);
      }
    }
  }

  /**
   * Injects or updates spatial collision providers used by the over-the-shoulder dialogue camera solver.
   */
  setSpatialQueryProvider(provider = {}) {
    if (!provider || typeof provider !== 'object') return this._spatialQueryConfig;
    if ('spatialWorld' in provider) this._spatialQueryConfig.spatialWorld = provider.spatialWorld || null;
    if ('raycastDistanceFn' in provider) {
      this._spatialQueryConfig.raycastDistanceFn =
        typeof provider.raycastDistanceFn === 'function' ? provider.raycastDistanceFn : null;
    }
    if ('sampleTerrainHeightFn' in provider) {
      this._spatialQueryConfig.sampleTerrainHeightFn =
        typeof provider.sampleTerrainHeightFn === 'function' ? provider.sampleTerrainHeightFn : null;
    }
    if ('hasLineOfSight' in provider || 'hasLineOfSightFn' in provider) {
      const fn = provider.hasLineOfSight || provider.hasLineOfSightFn;
      this._spatialQueryConfig.hasLineOfSight = typeof fn === 'function' ? fn : null;
    }
    if ('wallColliders' in provider) {
      this._spatialQueryConfig.wallColliders = Array.isArray(provider.wallColliders)
        ? [...provider.wallColliders]
        : null;
    }
    return this._spatialQueryConfig;
  }

  _buildMergedCameraOptions(playerContext = {}, previousFramingPreset = '') {
    return {
      spatialWorld: playerContext.spatialWorld || this._spatialQueryConfig.spatialWorld || null,
      wallColliders: playerContext.wallColliders || this._spatialQueryConfig.wallColliders || [],
      raycastDistanceFn: playerContext.raycastDistanceFn || this._spatialQueryConfig.raycastDistanceFn || null,
      sampleTerrainHeightFn:
        playerContext.sampleTerrainHeightFn || this._spatialQueryConfig.sampleTerrainHeightFn || null,
      hasLineOfSight:
        playerContext.hasLineOfSight ||
        playerContext.hasLineOfSightFn ||
        this._spatialQueryConfig.hasLineOfSight ||
        null,
      previousFramingPreset: playerContext.previousFramingPreset || previousFramingPreset || '',
      continuityHysteresis: playerContext.continuityHysteresis
    };
  }

  /**
   * Re-evaluates the over-the-shoulder camera pose during an active conversation while
   * maintaining continuity to prevent axis jumping unless occlusion worsens.
   */
  resolveSessionCameraPose(npcIdOrSpec, playerContext = {}) {
    const rec = this._ensureNpcRecord(npcIdOrSpec);
    const existing = this._activeSessions.get(rec.npcId);
    const mergedCtx = existing ? { ...existing.lastPlayerContext, ...playerContext } : playerContext;
    const npcPos = mergedCtx.npcPosition || rec.actor3D?.position || rec.position || { x: 0, y: 0, z: 0 };
    const playerPos = mergedCtx.playerPosition || { x: npcPos.x, y: npcPos.y, z: npcPos.z + 1.85 };
    const prevPreset = existing?.activeCameraPose?.framingPreset || '';
    const pose = computeDialogueOverShoulderCameraPose(
      playerPos,
      npcPos,
      this._buildMergedCameraOptions(mergedCtx, prevPreset)
    );
    if (existing) {
      existing.activeCameraPose = pose;
      existing.lastPlayerContext = mergedCtx;
    }
    return pose;
  }

  registerNpc(npcSpec = {}) {
    const profileKey = _resolveProfileKeyFromNpcSpec(npcSpec);
    const prof = INTERACTIVE_OCCUPATION_DIALOGUE_PROFILES[profileKey];
    const npcId = String(npcSpec.npcId || npcSpec.id || `npc_${profileKey}`);
    const engineOccId = _resolveCanonicalOccupationForEngine(profileKey, npcSpec.occupationId);

    const persona =
      npcSpec instanceof NpcLifePersona
        ? npcSpec
        : new NpcLifePersona({
            npcId,
            nameZh: npcSpec.nameZh || prof.defaultNameZh,
            occupationId: engineOccId,
            settlementId: npcSpec.settlementId || 'sunbend_haven',
            originPos: npcSpec.position || { x: 0, y: 0, z: 0 }
          });

    if (!npcSpec.transient) this.affinityEngine.registerNpcPersonaReference(persona);

    const record = {
      npcId,
      nameZh: String(npcSpec.nameZh || persona.nameZh || prof.defaultNameZh),
      titleZh: String(npcSpec.titleZh || prof.titleZh),
      profileKey,
      profile: prof,
      persona,
      actor3D: npcSpec.actor3D || null,
      position: npcSpec.position || { x: persona.workPos.x, y: persona.workPos.y, z: persona.workPos.z }
    };
    this._npcRegistry.set(npcId, record);
    return record;
  }

  unregisterNpc(npcId) {
    if (!this._npcRegistry.has(npcId)) return false;
    this.endDialogueSession(npcId);
    return this._npcRegistry.delete(npcId);
  }

  _ensureNpcRecord(npcIdOrSpec) {
    if (typeof npcIdOrSpec === 'object' && npcIdOrSpec !== null) {
      const id = String(npcIdOrSpec.npcId || npcIdOrSpec.id || '');
      if (id && this._npcRegistry.has(id)) return this._npcRegistry.get(id);
      return this.registerNpc(npcIdOrSpec);
    }
    const key = String(npcIdOrSpec || 'npc_blacksmith');
    if (this._npcRegistry.has(key)) return this._npcRegistry.get(key);
    return this.registerNpc({ npcId: key });
  }

  /**
   * Builds the 6 compact Voxel-Icon Topic Chips for the low-density bottom dialogue strip.
   * Zero numerical fields exposed in returned UI chip objects.
   */
  buildTopicChipsUiList(npcRecord, playerContext = {}) {
    if (!this._chipRenderCache) {
      this._chipRenderCache = SIX_DIALOGUE_TOPIC_CHIPS.map((ch) => ({
        chipId: ch.chipId,
        labelZh: ch.labelZh,
        shortHintZh: ch.shortHintZh,
        voxelIconId: resolveItemOrDishToVoxelIconId(ch.voxelIconId),
        iconDataUrl: getVoxelIconDataUrl(ch.voxelIconId, 32),
        iconImgHtml: renderVoxelIconImgHtml(ch.voxelIconId, 24, 'dialogue-topic-chip-icon')
      }));
    }

    const hasLeasedPremises =
      Array.isArray(playerContext.leasedPremises)
        ? playerContext.leasedPremises.length > 0
        : Boolean(playerContext.hasLeasedPremises ?? true);

    return Object.freeze(
      this._chipRenderCache.map((baseChip) => {
        const contextualSubtitle =
          baseChip.chipId === DIALOGUE_TOPIC_CHIP_IDS.TRADE_SERVICE
            ? npcRecord.profile.serviceNameZh
            : baseChip.chipId === DIALOGUE_TOPIC_CHIP_IDS.INVITE_HIRELING
              ? hasLeasedPremises
                ? `邀任${npcRecord.profile.hireRoleTitleZh}`
                : '需先租下商铺或酒馆'
              : baseChip.shortHintZh;

        return Object.freeze({
          chipId: baseChip.chipId,
          labelZh: baseChip.labelZh,
          subtitleZh: contextualSubtitle,
          voxelIconId: baseChip.voxelIconId,
          iconDataUrl: baseChip.iconDataUrl,
          iconImgHtml: baseChip.iconImgHtml,
          enabled: baseChip.chipId === DIALOGUE_TOPIC_CHIP_IDS.INVITE_HIRELING ? hasLeasedPremises : true
        });
      })
    );
  }

  /**
   * Initiates a face-to-face `[F] 交谈` session:
   *  - Pauses NPC work & smoothly orients NPC toward player
   *  - Solves non-clipping 3D over-the-shoulder camera pose
   *  - Composes <= 36-char 5D context-aware opening line
   *  - Emits strictly zero-affinity-number low-density `uiCard` with the 6 voxel-icon topic chips
   */
  startDialogueSession(npcIdOrSpec, playerContext = {}) {
    const rec = this._ensureNpcRecord(npcIdOrSpec);
    const npcPos = playerContext.npcPosition || rec.actor3D?.position || rec.position || { x: 0, y: 0, z: 0 };
    const playerPos = playerContext.playerPosition || { x: npcPos.x, y: npcPos.y, z: npcPos.z + 1.85 };

    const demeanorEval = this.affinityEngine.evaluateOrganicNpcDemeanor(rec.npcId, {
      persona: rec.persona,
      worldClock: playerContext.worldClock ?? playerContext.hourOfDay ?? 10.5,
      weatherId: playerContext.weatherId || playerContext.weather || 'clear',
      dayIndex: playerContext.dayIndex ?? 1,
      playerRecruitingShopStaff: Boolean(
        (Array.isArray(playerContext.leasedPremises) && playerContext.leasedPremises.length > 0) ||
        playerContext.hasLeasedPremises
      )
    });

    const bandKey = _mapHiddenStanceToFourBand(demeanorEval.stanceKey);
    const actorPoseState = orientNpcAndPauseWorkForDialogue(
      rec.actor3D || { position: npcPos, facingYawRad: 0 },
      playerPos,
      bandKey,
      rec.profile.pauseWorkActionZh
    );

    const priorSession = this._activeSessions.get(rec.npcId);
    const cameraPose = computeDialogueOverShoulderCameraPose(
      playerPos,
      npcPos,
      this._buildMergedCameraOptions(playerContext, priorSession?.activeCameraPose?.framingPreset || '')
    );

    const perceptionBundle = composeContextAwareOpeningPerceptions(rec.profile, demeanorEval, playerContext);
    const chips = this.buildTopicChipsUiList(rec, playerContext);

    const sessionState = {
      sessionId: `dlg_${rec.npcId}`,
      npcId: rec.npcId,
      casualTurnCursor: 0,
      rumorTurnCursor: 0,
      mentorStepCursor: 0,
      hiredPremisesId: null,
      activeCameraPose: cameraPose,
      lastPlayerContext: { ...playerContext }
    };
    this._activeSessions.set(rec.npcId, sessionState);

    const uiCard = Object.freeze({
      speakerNpcId: rec.npcId,
      speakerNameZh: rec.nameZh,
      speakerTitleZh: rec.titleZh,
      workPauseCueZh: actorPoseState.pauseActionDescZh,
      greetingGestureId: actorPoseState.greetingGestureId,
      primaryPerceptionTag: perceptionBundle.primaryDimension,
      activePerceptionTags: perceptionBundle.activePerceptionTags,
      spokenLineZh: perceptionBundle.openingLineZh,
      topicChips: chips
    });

    verifyUiPayloadZeroAffinityLeak(uiCard);

    return Object.freeze({
      ok: true,
      npcId: rec.npcId,
      cameraPose,
      actorPoseState,
      perceptionCandidates: perceptionBundle.allCandidateReactions,
      uiCard
    });
  }

  /**
   * Executes one of the 6 low-density topic chips (`casual_chat`, `local_rumors`,
   * `trade_service`, `gift_offering`, `invite_hireling`, `mentor_exchange`) within an active session.
   * Every single spoken line returned is strictly <= 38 chars and 100% free of numerical affinity leaks!
   */
  selectTopicChip(npcIdOrSpec, chipId, actionPayload = {}) {
    const rec = this._ensureNpcRecord(npcIdOrSpec);
    let session = this._activeSessions.get(rec.npcId);
    if (!session) {
      this.startDialogueSession(rec.npcId, actionPayload);
      session = this._activeSessions.get(rec.npcId);
    }

    const mergedCtx = { ...session.lastPlayerContext, ...actionPayload };
    session.lastPlayerContext = mergedCtx;

    const evalNow = () =>
      this.affinityEngine.evaluateOrganicNpcDemeanor(rec.npcId, {
        persona: rec.persona,
        worldClock: mergedCtx.worldClock ?? mergedCtx.hourOfDay ?? 11,
        weatherId: mergedCtx.weatherId || mergedCtx.weather || 'clear',
        dayIndex: mergedCtx.dayIndex ?? 1,
        playerRecruitingShopStaff: true
      });

    let demeanor = evalNow();
    let bandKey = _mapHiddenStanceToFourBand(demeanor.stanceKey);
    const prof = rec.profile;

    let spokenLineZh = '';
    let gestureCueZh = '';
    let outcomeMeta = {};

    switch (chipId) {
      case DIALOGUE_TOPIC_CHIP_IDS.CASUAL_CHAT: {
        const beats = prof.casualChatBeatsZh[bandKey] || prof.casualChatBeatsZh.civil;
        const idx = session.casualTurnCursor % beats.length;
        spokenLineZh = _enforceMaxSpokenChars(beats[idx], 38);
        session.casualTurnCursor += 1;

        // Quietly deepen bond through patient multi-turn listening without any UI notification
        const deedTag = idx >= 2 ? 'listened_patiently_to_troubles' : 'polite_daily_chat';
        const deedRes = this.affinityEngine.recordPlayerInteractionDeed(rec.npcId, deedTag, {
          persona: rec.persona,
          dayIndex: mergedCtx.dayIndex ?? 1,
          subtle: idx < 2
        });
        gestureCueZh =
          idx === 0
            ? '顺手拍了拍衣袖，跟你聊起手头营生'
            : idx === 1
              ? '神色放松下来，提起家中小辈的近况'
              : '轻叹一声，把平日少对外人提的心事说了出来';
        outcomeMeta = {
          conversationStageTag: idx === 0 ? 'daily_livelihood' : idx === 1 ? 'family_news' : 'personal_worry',
          gestureId: deedRes.bodyLanguageGestureId,
          hasMoreBeats: idx < beats.length - 1
        };
        break;
      }

      case DIALOGUE_TOPIC_CHIP_IDS.LOCAL_RUMORS: {
        const tips = prof.localRumorTipsZh;
        const idx = session.rumorTurnCursor % tips.length;
        spokenLineZh = _enforceMaxSpokenChars(tips[idx], 38);
        session.rumorTurnCursor += 1;
        gestureCueZh = '朝街巷方向抬手比划了一下方位';
        outcomeMeta = {
          rumorTopicTag:
            spokenLineZh.includes('花店') || spokenLineZh.includes('染')
              ? 'florist_and_dye_shop'
              : spokenLineZh.includes('招租') || spokenLineZh.includes('空铺') || spokenLineZh.includes('租契')
                ? 'vacant_leasable_shop'
                : spokenLineZh.includes('拍卖')
                  ? 'city_auction_hall'
                  : spokenLineZh.includes('矿')
                    ? 'nearby_ore_vein'
                    : 'harbor_sailing_tide'
        };
        break;
      }

      case DIALOGUE_TOPIC_CHIP_IDS.TRADE_SERVICE: {
        spokenLineZh = _enforceMaxSpokenChars(
          prof.serviceCounterWelcomeZh[bandKey] || prof.serviceCounterWelcomeZh.civil,
          38
        );
        gestureCueZh = demeanor.tradeDisposition.refusesTrade
          ? '冷着脸把柜台油布一掩'
          : demeanor.tradeDisposition.revealsUnderCounterRareStock
            ? '笑眯眯弯腰打开了柜台底下的熟客暗格'
            : '转身引你到柜台前挑拣';
        outcomeMeta = {
          opensServicePanel: !demeanor.tradeDisposition.refusesTrade,
          servicePanelType: prof.servicePanelType,
          serviceNameZh: prof.serviceNameZh,
          revealsUnderCounterStock: demeanor.tradeDisposition.revealsUnderCounterRareStock,
          underCounterItemId: demeanor.tradeDisposition.underCounterRareItemId || '',
          allowsTabShortfall: demeanor.tradeDisposition.allowsShortfallTabCredit
        };
        break;
      }

      case DIALOGUE_TOPIC_CHIP_IDS.GIFT_OFFERING: {
        const giftEntry = _resolveGiftEntry(actionPayload.giftItem || actionPayload.giftId || 'fresh_flower_bouquet');
        const isDisliked = prof.dislikedGiftKinds.includes(giftEntry.giftKind);
        const isBeloved = prof.belovedGiftKinds.includes(giftEntry.giftKind);
        const rainyNow = classifyRoutineWeatherHazard(mergedCtx.weatherId || mergedCtx.weather || 'clear').triggersCivilianShelter;

        if (bandKey === 'guarded' && demeanor.stanceKey === 'hostile_guarded') {
          spokenLineZh = _enforceMaxSpokenChars('无功不受禄，咱们没那份交情，东西你拿回去吧。', 38);
          gestureCueZh = '抬手挡回你的礼物，眼神依旧戒备';
          outcomeMeta = {
            giftAccepted: false,
            giftReactionTone: 'guarded_refusal',
            giftedItemLabelZh: giftEntry.labelZh
          };
        } else if (isDisliked) {
          spokenLineZh = _enforceMaxSpokenChars(
            prof.giftReactionsZh[giftEntry.giftKind] || '心意我领了，只是这物件我平日实在用不上。',
            38
          );
          gestureCueZh = '客气地摆了摆手，婉言推辞';
          outcomeMeta = {
            giftAccepted: false,
            giftReactionTone: 'polite_decline',
            giftedItemLabelZh: giftEntry.labelZh
          };
        } else {
          const baseLine =
            prof.giftReactionsZh[giftEntry.giftKind] || '哎呀，让你破费带这么合心意的礼物，太有心啦！';
          spokenLineZh = _enforceMaxSpokenChars(baseLine, 38);

          const deedToRecord =
            giftEntry.giftKind === 'hot_food' && rainyNow
              ? 'gifted_warm_soup_in_rain'
              : isBeloved
                ? 'returned_lost_heirloom'
                : 'gifted_homegrown_produce';

          this.affinityEngine.recordPlayerInteractionDeed(rec.npcId, deedToRecord, {
            persona: rec.persona,
            dayIndex: mergedCtx.dayIndex ?? 1,
            targetLabelZh: giftEntry.labelZh,
            subtle: !isBeloved
          });

          gestureCueZh = isBeloved
            ? '眼睛一亮，欢喜地双手接过礼物仔细收好'
            : '温和一笑，珍重地接过你递来的心意';
          outcomeMeta = {
            giftAccepted: true,
            giftReactionTone: isBeloved ? 'delighted_favorite' : 'warmly_appreciated',
            giftedItemLabelZh: giftEntry.labelZh,
            giftVoxelIconDataUrl: getVoxelIconDataUrl(giftEntry.voxelIconId, 32)
          };
        }
        break;
      }

      case DIALOGUE_TOPIC_CHIP_IDS.INVITE_HIRELING: {
        demeanor = evalNow();
        bandKey = _mapHiddenStanceToFourBand(demeanor.stanceKey);

        const premisesList = Array.isArray(mergedCtx.leasedPremises) ? mergedCtx.leasedPremises : [];
        const explicitTarget =
          actionPayload.targetPremises ||
          (mergedCtx.targetPremisesNameZh
            ? { id: prof.recommendedPremisesId || 'riverside_hearth_tavern', nameZh: mergedCtx.targetPremisesNameZh }
            : null);

        if (!explicitTarget && premisesList.length === 0 && mergedCtx.hasLeasedPremises === false) {
          spokenLineZh = _enforceMaxSpokenChars('你在城里还没租下铺面呢，等定下店址咱们再商量！', 38);
          gestureCueZh = '笑着摊了摊手提醒你';
          outcomeMeta = {
            hireAccepted: false,
            hireDispositionTag: 'missing_leased_premises',
            assignedRoleZh: '',
            assignedStaffRoleId: '',
            recommendedPremisesId: prof.recommendedPremisesId || 'valley_corner_shop',
            recommendedPremisesNameZh: prof.recommendedPremisesNameZh || '碎石驿街角百货小铺'
          };
        } else if (bandKey === 'warm' || bandKey === 'confidant') {
          const matchedPremises = _matchBestLeasedPremisesForProfile(prof, premisesList, explicitTarget);
          spokenLineZh = _enforceMaxSpokenChars(prof.hireRepliesZh[bandKey], 38);
          session.hiredPremisesId = matchedPremises.id;
          this.affinityEngine.recordPlayerInteractionDeed(rec.npcId, 'worked_fairly_with_hirelings', {
            persona: rec.persona,
            dayIndex: mergedCtx.dayIndex ?? 1
          });
          gestureCueZh =
            prof.roleId === 'myconid_spore_elder'
              ? '轻舒荧光菌伞，唤出两株温顺发光小蕈灵随水脉同行'
              : prof.roleId === 'royal_prison_warden'
                ? '郑重盖下协防举荐印信，调派精干退伍老兵前往护院'
                : bandKey === 'confidant'
                  ? '爽快拍胸脯应下，当场与你击掌定约'
                  : '笑着点头应允，记下了你铺子的开门时辰';
          outcomeMeta = {
            hireAccepted: true,
            hireDispositionTag:
              prof.roleId === 'royal_prison_warden'
                ? 'warden_dispatches_veteran_guard'
                : prof.roleId === 'myconid_spore_elder'
                  ? 'myconid_sends_symbiotic_spores'
                  : bandKey === 'confidant'
                    ? 'sworn_partner_volunteers_freely'
                    : 'neighbor_gladly_accepts',
            assignedRoleZh: prof.hireRoleTitleZh,
            assignedStaffRoleId: prof.assignedStaffRoleId || 'general_shopkeeper',
            recommendedPremisesId: prof.recommendedPremisesId || matchedPremises.id,
            recommendedPremisesNameZh: prof.recommendedPremisesNameZh || matchedPremises.nameZh,
            targetPremisesId: matchedPremises.id,
            targetPremisesNameZh: matchedPremises.nameZh
          };
        } else {
          spokenLineZh = _enforceMaxSpokenChars(prof.hireRepliesZh[bandKey] || prof.hireRepliesZh.civil, 38);
          gestureCueZh =
            bandKey === 'guarded'
              ? '摇了摇头，干脆利落地回绝了邀约'
              : '面露难色地拱手致歉，眼下家业缠身不便离岗';
          outcomeMeta = {
            hireAccepted: false,
            hireDispositionTag: bandKey === 'guarded' ? 'aloof_refusal' : 'polite_busy_decline',
            assignedRoleZh: '',
            assignedStaffRoleId: '',
            recommendedPremisesId: prof.recommendedPremisesId || 'valley_corner_shop',
            recommendedPremisesNameZh: prof.recommendedPremisesNameZh || '碎石驿街角百货小铺'
          };
        }
        break;
      }

      case DIALOGUE_TOPIC_CHIP_IDS.MENTOR_EXCHANGE:
      default: {
        demeanor = evalNow();
        bandKey = _mapHiddenStanceToFourBand(demeanor.stanceKey);
        const lesson = prof.mentoringLesson;

        if (bandKey === 'guarded') {
          spokenLineZh = _enforceMaxSpokenChars(lesson.guardedRefusalZh, 38);
          gestureCueZh =
            prof.roleId === 'myconid_spore_elder'
              ? '缓缓收拢荧光菌伞，以静默孢子示意机缘未至'
              : '收起手中家伙，不愿深谈独门诀窍';
          outcomeMeta = {
            lessonGranted: false,
            masteredComplete: false,
            learnedTechniqueId: '',
            learnedAssetId: '',
            learnedCategory: lesson.techniqueCategory || '',
            learnedTitleZh: ''
          };
        } else {
          const stepIdx = Math.min(session.mentorStepCursor, lesson.stepLessonsZh.length - 1);
          spokenLineZh = _enforceMaxSpokenChars(lesson.stepLessonsZh[stepIdx], 38);
          session.mentorStepCursor += 1;
          const mastered = stepIdx >= lesson.stepLessonsZh.length - 1 || bandKey === 'confidant';
          this.affinityEngine.recordPlayerInteractionDeed(rec.npcId, 'polite_daily_chat', {
            persona: rec.persona,
            dayIndex: mergedCtx.dayIndex ?? 1,
            subtle: true
          });
          if (mastered) {
            this._playerMasteredTechniques.set(lesson.techniqueId, {
              techniqueId: lesson.techniqueId,
              unlockedAssetId: lesson.unlockedAssetId || lesson.techniqueId,
              techniqueCategory: lesson.techniqueCategory || 'artisan_craft',
              techniqueTitleZh: lesson.techniqueTitleZh,
              mentorNpcId: rec.npcId,
              mentorRoleId: prof.roleId
            });
          }
          gestureCueZh =
            prof.roleId === 'wandering_lute_minstrel' || prof.roleId === 'master_luthier_artisan'
              ? '拨响琴弦与你应和，手把手示范揉弦泛音节拍'
              : prof.roleId === 'myconid_spore_elder'
                ? '吐纳一圈澄澈幽蓝孢子，将冷泉酿方直接印入你心神'
                : '拿起身旁器具，耐心替你点拨独门手艺关窍';
          outcomeMeta = {
            lessonGranted: true,
            masteredComplete: mastered,
            learnedTechniqueId: mastered ? lesson.techniqueId : '',
            learnedAssetId: mastered ? (lesson.unlockedAssetId || lesson.techniqueId) : '',
            learnedCategory: lesson.techniqueCategory || 'artisan_craft',
            learnedTitleZh: mastered ? lesson.techniqueTitleZh : ''
          };
        }
        break;
      }
    }

    const updatedChips = this.buildTopicChipsUiList(rec, mergedCtx);
    const uiResponse = Object.freeze({
      speakerNpcId: rec.npcId,
      speakerNameZh: rec.nameZh,
      speakerTitleZh: rec.titleZh,
      selectedChipId: chipId,
      gestureCueZh,
      spokenLineZh,
      outcome: Object.freeze(outcomeMeta),
      topicChips: updatedChips
    });

    verifyUiPayloadZeroAffinityLeak(uiResponse);
    return uiResponse;
  }

  /**
   * Ends the active face-to-face dialogue session and restores the NPC's autonomous routine flag.
   */
  endDialogueSession(npcIdOrSpec) {
    const rec = this._ensureNpcRecord(npcIdOrSpec);
    this._activeSessions.delete(rec.npcId);
    if (rec.actor3D?.userData && !Object.isFrozen(rec.actor3D)) {
      rec.actor3D.userData.dialogueWorkPaused = false;
      rec.actor3D.userData.dialogueGestureId = null;
    }
    const demeanor = this.affinityEngine.evaluateOrganicNpcDemeanor(rec.npcId, {
      persona: rec.persona
    });
    const bandKey = _mapHiddenStanceToFourBand(demeanor.stanceKey);
    const organicCard = getOrganicNpcDemeanorDialogue(rec.profile.roleId, {
      demeanorTier:
        bandKey === 'guarded'
          ? 'guarded_aloof'
          : bandKey === 'confidant'
            ? 'sworn_confidant'
            : bandKey === 'warm'
              ? 'warm_neighbor'
              : 'civil_stranger',
      interactionMode: 'farewell'
    });
    const farewellLine = _enforceMaxSpokenChars(
      organicCard?.farewellZh || '路上留神，有空常来坐坐。',
      38
    );
    const uiFarewell = Object.freeze({
      speakerNpcId: rec.npcId,
      speakerNameZh: rec.nameZh,
      resumedRoutineCueZh:
        rec.profile.roleId === 'myconid_spore_elder'
          ? '菌伞微光轻敛，随地下暗河潮汐继续静谧吐纳'
          : '朝你道别后转回工位，继续手头的日常活计',
      spokenLineZh: farewellLine
    });
    verifyUiPayloadZeroAffinityLeak(uiFarewell);
    return uiFarewell;
  }

  getMasteredTechniquesSummary() {
    return Object.freeze(Array.from(this._playerMasteredTechniques.values()).map((entry) => Object.freeze({ ...entry })));
  }
}

export default InteractiveNpcDialogueDirector;
