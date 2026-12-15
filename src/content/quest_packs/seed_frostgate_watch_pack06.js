import { actor, beat, ending, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const frostgate = 'capital_ironthorn_frostgate';
const crown = 'kingdom_morningstar';
const anvil = 'commonwealth_copperanvil';

const soupLadle = story({
  id: 'fg_soup_froze_on_ladle',
  title: '汤勺粘在胡子上',
  tier: 'emergent_local',
  trigger: {
    regions: [frostgate],
    repeatable: true,
    cooldownHours: 48,
    weather: ['snow', 'clear'],
  },
  cast: [
    actor(
      'gorm',
      '戈姆',
      '半兽人炊事长',
      '坚信余烬辣椒粉能治好一切冻疮，尝汤咸淡时总把铁勺敲得像行军鼓。',
      'nearby',
      'pot',
      'c2_rc_race_ironthorn_half_orc'
    ),
    actor(
      'thomas',
      '托马斯',
      '值班军需官',
      '领料账本夹在腋下从不离身，哪怕下巴挂着冰铁勺也要先核对配额。',
      'roadside',
      'beard',
      'c2_rc_race_morningstar_human'
    ),
  ],
  scenes: [
    scene('cauldron', 'nearby', 'c6_feast_cast_iron_camp_cauldron', 'dry', 'pack_c6_camp_feasts_and_tavern_dishes', 'prop'),
    scene('sled', 'roadside', 'c6_mnt_snowfield_cargo_sled', 'dry', 'pack_c6_wow_mounts_caravans_companions', 'prop'),
    scene('mug', 'nearby', 'c6_feast_spiced_mulled_wine_pewter_cup', 'dry', 'pack_c6_camp_feasts_and_tavern_dishes', 'clue'),
  ],
  beats: [
    beat(
      'pot',
      'investigation',
      'cauldron',
      'gorm',
      '去炊事锅旁问清戈姆出了什么乱子',
      '炊事棚外雪橇犬直打带火星的喷嚏。炊事长戈姆往胡椒热汤里猛撒了三倍余烬辣椒粉，结果军需官托马斯试汤时把胡子冻粘在了铁勺上。',
      '大铁锅咕嘟冒着红泡，锅沿结了一圈呛鼻的暗红辣油霜。',
      '喂，冒险者，别站下风口！瞧见雪橇犬打喷嚏崩出的火星没？我不过往胡椒热汤里多抖了三勺余烬辣粉，免得巡逻队半路冻住勺子。谁想到托马斯拿冷铁勺偷尝，现下胡子粘在勺背上，正捂着嘴冲我瞪眼呢！',
      [
        ['spoon', '我端杯苹果热酒去雪橇旁，先替托马斯保住胡子。', 'beard'],
        ['hound', '雪橇犬快把货篷喷着了，我先拿肉骨头哄住头犬。', 'settle', { type: 'skill', key: 'nature', value: 2 }, 'sneeze'],
      ]
    ),
    beat(
      'beard',
      'craft',
      'sled',
      'thomas',
      '在路边雪橇旁帮托马斯化开铁勺',
      '我用温热的苹果热酒浇化冰霜，总算保住了托马斯的胡子。他捂着发红的下巴直抽冷气，扬言要扣掉炊事棚下个月的辣椒配额。',
      '卸下的铁勺背面还粘着两根卷曲棕胡须，闻着一股辛辣酒香。',
      '嘶——轻点揭！总算下来了……戈姆这疯子管这叫防冻浓汤？我刚张嘴吸了口冷气，铁勺就把胡子焊死了！要不是怕拉扯掉皮，我当场就拿账本封了他的辣粉罐。你说，这锅红油汤还能发给巡逻队吗？',
      [
        ['persuade', '风口夜巡真得靠辣劲暖胃，不如把辣粉单装小袋配发。', 'ration', { type: 'skill', key: 'persuasion', value: 2 }, 'sneeze'],
        ['table', '胡子保住了，回炊事棚和戈姆当面定个章程吧。', 'settle'],
      ]
    ),
    beat(
      'sneeze',
      'discovery',
      'sled',
      'thomas',
      '查看雪橇旁被喷嚏惊动的狗群',
      '领头雪橇犬冲着货板打了个带火星的大喷嚏，反倒把冻硬的熏鱼干烘出了肉香。托马斯抹掉下巴上的黑灰，发现狗群精神得直刨雪。',
      '雪橇帆布上落着几点焦印，几条雪橇犬正围着辣油味直摇尾巴。',
      '阿嚏！好家伙，头犬这一嗓子差点把我账本点着……等等，你看那几条懒狗，平时见着暴雪就缩脖子，闻见这股辣油熏鱼味居然争着往挽具里钻？莫非戈姆这勺重手，歪打正着合了雪橇队的胃口？',
      [
        ['dog_meal', '干脆把顶层辣油撇出来拌干肉，给雪橇队当跑山加餐。', 'sled_run'],
        ['reboil', '回锅边兑上黄油重熬一锅，别让哨兵跟雪橇犬抢食。', 'settle'],
      ]
    ),
    beat(
      'settle',
      'choice',
      'mug',
      'gorm',
      '回炊事棚帮戈姆敲定热汤分法',
      '炊事棚外的乱子总算平息下来。戈姆拎着大汤勺守在炉边，托马斯捂着下巴站在不远处，两边都等着敲定今晚这锅热汤怎么发。',
      '锡杯里温着苹果热酒，旁边摆着刚切开的黄油块与小皮袋。',
      '行啦，托马斯那把宝贝胡子没秃就行！可外头风雪正紧，夜巡小队马上就要换防，总不能真端一锅冻成冰砖的清汤上城头吧？冒险者，你给评评理，我这锅下足了料的胡椒热汤到底该怎么分？',
      [
        ['pouch', '锅里化开黄油熬温和浓汤，余烬辣粉装小袋随身带。', 'ration'],
        ['double', '原汤照发给重甲夜巡队，再配一桶苹果热酒解辣暖身。', 'feast'],
        ['feed_dogs', '撇出红辣油拌进雪橇犬肉干，底汤留给哨站众人暖胃。', 'sled_run'],
      ]
    ),
  ],
  endings: [
    ending(
      'ration',
      '辣粉单装小皮袋？算你机灵！爱喝清汤的喝黄油浓汤，夜巡挨冻的自己往碗里抖，账本也不用记冻伤膏了！',
      '霜门炊事棚改发黄油浓汤配随身辣粉袋。巡逻哨兵再没被铁勺粘住胡子，冬粮损耗也跟着降了一截。',
      'rew_skl_t2_dry_cure_caravan_provisions',
      anvil,
      3,
      -0.04
    ),
    ending(
      'feast',
      '哈哈，还是你懂北境的规矩！来，头一碗归你，喝完这口苹果热酒，寒风吹在脸上都像挠痒痒！',
      '重甲夜巡队喝上了滚烫辣汤配苹果热酒，整晚城头呼喝声不断。次日酒商闻讯往霜门多运了两车果酒。',
      'rew_ttl_t3_hundred_feast_chef',
      crown,
      4,
      0.03
    ),
    ending(
      'sled_run',
      '瞧那几条雪橇犬馋得直拽缰绳！行，辣油拌肉干归车队，清汤留给哨兵，今晚谁都别饿着肚子吹风！',
      '拌了微辣肉脂的干粮让雪橇犬队脚程大涨，提前半天拉回了山口补给，要塞市集的杂货价也松快了不少。',
      'rew_lif_t0_stone_hearth_sourdough',
      crown,
      2,
      -0.05
    ),
  ],
});

const emptySaddle = story({
  id: 'fg_empty_saddle_returns',
  title: '空鞍自己回来了',
  tier: 'rare_chain',
  probability: 0.74,
  trigger: {
    regions: [frostgate],
    timeOfDay: ['dusk', 'night'],
  },
  cast: [
    actor(
      'astrid',
      '阿斯特丽德',
      '霜门马厩女官',
      '闭着眼也听得出要塞每匹战马的蹄铁声，嘴上总嫌老斥候逞强，手头却早备好了干毛毯。',
      'nearby',
      'saddle',
      'c2_rc_class_bastion_paladin'
    ),
    actor(
      'harken',
      '哈肯',
      '待退老斥候',
      '右膝一逢风雪就发僵，临退役前巡最后一班山口，撞见夹伤的野狼崽也狠不下心丢在雪里。',
      'roadside',
      'hearth',
      'c2_rc_race_morningstar_human'
    ),
  ],
  scenes: [
    scene('horse', 'nearby', 'c6_mnt_barded_warhorse', 'dry', 'pack_c6_wow_mounts_caravans_companions', 'clue'),
    scene('platter', 'nearby', 'c4_it_dish_smoked_arctic_char_slate_platter', 'dry', 'pack_c4_culture_ironthorn_frostpass_garrison', 'prop'),
    scene('shelter', 'roadside', 'c10_rdw_mountain_windbreak_hearth', 'slope', 'pack_c10_roads_bridges_and_waystations', 'prop'),
    scene('cub', 'roadside', 'c6_mnt_northland_frost_wolf', 'slope', 'pack_c6_wow_mounts_caravans_companions', 'encounter'),
  ],
  beats: [
    beat(
      'saddle',
      'investigation',
      'horse',
      'astrid',
      '在暖石马厩查看归来的空鞍战马',
      '老战马灰蹄驮着空鞍独自走回霜门马厩。马厩女官阿斯特丽德在鞍袋里摸出一张炭条：待退老斥候哈肯在山口避风炉棚救了只夹伤的幼年霜狼，让老马回来驮毛毯和熏肉。',
      '皮鞍袋里塞着半截木炭写成的纸条，鞍扣上没见半点血迹。',
      '先别敲警钟！呼……吓得我手心全是汗。这是哈肯骑了十二年的灰蹄，刚自己顶开马厩门回来。我摸了鞍袋，没血，只有这张炭条——那倔老头在山口避风炉棚捡了只夹伤爪子的霜狼崽，怕狼崽路上冻死，竟让老马自己回来驮毛毯！',
      [
        ['pack', '我帮你把干毛毯和熏鱼装上马鞍，这就牵灰蹄去山口。', 'pack_up'],
        ['rush', '天色越来越暗，我先揣上伤药轻装赶去避风炉棚。', 'hearth'],
      ]
    ),
    beat(
      'pack_up',
      'escort',
      'platter',
      'astrid',
      '帮阿斯特丽德往鞍袋装好毛毯与熏肉',
      '阿斯特丽德把熏红点鲑和厚毛毯塞进鞍袋，还悄悄添了一盒冻伤膏。她说哈肯的退役文书昨天刚批下来，若是私养野狼被记过，恐怕要扣退役贴补。',
      '石板上的熏鱼切得厚实，油纸包外还多缠了一层御寒粗呢。',
      '把这包熏鱼塞左边袋子，灰蹄背熟了分量才走得稳。跟你说句实在话，哈肯的退役令昨儿就批下来了，本来今晚喝完热果酒就能卸甲。要是让督军知道他拿哨所炉棚窝藏野狼，退役金准得挨扣……算了，这盒药膏你也带上。',
      [
        ['lead_horse', '我牵稳灰蹄，顺着老马踩熟的雪道去炉棚找他。', 'hearth'],
        ['quiet_step', '快到炉棚时我先放轻脚步，省得惊着受伤的狼崽。', 'splint', { type: 'skill', key: 'stealth', value: 2 }, 'hearth'],
      ]
    ),
    beat(
      'hearth',
      'dialogue',
      'shelter',
      'harken',
      '去路边避风炉棚查看哈肯与狼崽',
      '避风炉棚里炉火正温，哈肯把自己的厚披风垫在角落，护着一只前爪受创的幼年霜狼。老斥候嘴上嫌阿斯特丽德大惊小怪，手却一直替狼崽挡着穿堂风。',
      '生锈捕兽夹已被掰断丢在墙角，狼崽缩在旧披风里轻轻发抖。',
      '灰蹄真找着帮手了？我还当阿斯特丽德得先派人来骂我一顿。咳，别拿那种眼神瞅我，我可不是临老发善心——偷猎贼在巡逻道旁下锈铁夹，我要是不管，血腥味引来成年狼群更麻烦。毛毯带了没？垫它肚皮底下就行。',
      [
        ['check_paw', '我带了药膏和熏鱼，先替它看看前爪伤到骨头没有。', 'splint', { type: 'skill', key: 'nature', value: 2 }, 'parting'],
        ['ask_plan', '退役令昨天就批下来了，这只狼崽你打算怎么安置？', 'parting'],
      ]
    ),
    beat(
      'splint',
      'discovery',
      'cub',
      'harken',
      '借炉火检查幼年霜狼的爪伤与颈绳',
      '借着炉火仔细查看，狼崽只伤了皮肉，颈毛底下还系着半截褪色皮绳。哈肯一眼认出它是常年远远跟着巡逻队、赶在雪崩前吠叫示警那头独耳母狼的崽子。',
      '灰白颈毛下藏着一小截编织旧皮绳，打结手法正是老斥候的路数。',
      '骨头没裂？那就好……等等，把火拨亮些。这截破皮绳是我三年前系在一头独耳小母狼脖子上的！那家伙从不啃军粮，每次山脊要塌雪前都会在坡顶冲我们叫两声。怪不得这小东西见着我的手套就不咬了，原来是故人家的崽。',
      [
        ['take_home', '既是老交情留下的崽，干脆带回你退役住的山脚木屋。', 'cabin'],
        ['weigh_risk', '独耳母狼多半还在山脊找它，先商量天亮前送去哪儿。', 'parting'],
      ]
    ),
    beat(
      'parting',
      'choice',
      'shelter',
      'harken',
      '和哈肯商议天亮前如何安置霜狼幼崽',
      '炉棚外的风雪渐渐小了。把狼崽送回山脊松林能让母狼接走，带去哈肯退役住的山脚木屋最为稳妥却可能被扣贴补，也可以请阿斯特丽德按巡山犬先记入马厩。',
      '狼崽舔光了掌心肉屑，把湿凉鼻尖轻轻搭在哈肯的旧护腕上。',
      '吃饱了倒知道往人怀里拱了。天亮前换防哨兵就会路过炉棚，老这么耗着不是办法。送回山脊松林，它娘兴许还在找它；带回我山脚那间退役木屋吧，又怕连累阿斯特丽德挨罚。冒险者，你走南闯北见得多，给拿个主意？',
      [
        ['ridge', '趁风雪歇了，我们把它抱上山脊松林交还给母狼。', 'wild_return'],
        ['cabin_stay', '带回你山脚木屋养伤吧，军需处问起由我作证担着。', 'cabin'],
        ['stable_reg', '请阿斯特丽德按巡山幼犬登记入厩，伤好后任它去留。', 'stable_watch'],
      ]
    ),
  ],
  endings: [
    ending(
      'cabin',
      '行，扣两枚银币就扣吧！老骨头一个人住山脚正嫌炉火太静，多张嘴抢熏鱼倒也热闹。',
      '哈肯带着狼崽搬进了山脚木屋。阿斯特丽德悄悄替他补齐了退役贴补，入冬后常有人看见一老一狼在山口替商队指路。',
      'rew_app_t4_double_lined_travel_cloak',
      crown,
      3,
      0
    ),
    ending(
      'wild_return',
      '瞧见坡顶那双亮眼睛没？真是那头独耳母狼……走吧小家伙，往后听见雪崩还记得冲哨塔叫一声。',
      '母狼在松林边缘叼走了幼崽。此后每逢暴雪封山前夕，霜门外哨总能提前听见山脊上传来两声悠长狼嚎。',
      'rew_afx_t3_companion_ward_echo',
      crown,
      5,
      -0.02
    ),
    ending(
      'stable_watch',
      '按巡山犬入册？亏你想得出！只要阿斯特丽德肯点头，我每天下山来马厩替她刷两遍马槽都成。',
      '狼崽在暖石马厩养好了爪伤，却谁的项圈也不戴，只在傍晚准时蹲在马厩门口等哈肯提着熏鱼上来闲聊。',
      'rew_skl_t2_dry_cure_caravan_provisions',
      crown,
      4,
      -0.03
    ),
  ],
});

const snowPrints = story({
  id: 'fg_pick_bootprints_in_snow',
  title: '去雪地认靴印',
  tier: 'rare_chain',
  probability: 0.68,
  trigger: {
    regions: [frostgate],
    weather: ['snow', 'fog'],
  },
  cast: [
    actor(
      'ingrid',
      '英格丽',
      '夜哨猎手',
      '能在风雪里光凭踩雪声分出轻重甲，撞见稀罕山兽比捡着银币还来劲。',
      'nearby',
      'prints',
      'c2_rc_class_frost_barbarian'
    ),
  ],
  scenes: [
    scene('stove', 'nearby', 'c4_it_furn_castiron_potbelly_coal_stove', 'dry', 'pack_c4_culture_ironthorn_frostpass_garrison', 'clue'),
    scene('hearth_ledge', 'roadside', 'c10_rdw_mountain_windbreak_hearth', 'slope', 'pack_c10_roads_bridges_and_waystations', 'prop'),
    scene('ape_den', 'roadside', 'c6_mhe_whitefur_snow_ape', 'slope', 'pack_c6_mh_monster_ecology_parts', 'encounter'),
  ],
  beats: [
    beat(
      'prints',
      'investigation',
      'stove',
      'ingrid',
      '去军械库外墙查看雪地里的大脚印',
      '军械库暖炉灰桶外留下一串大得离谱的双足印坑。夜哨猎手英格丽清点过门锁，一件兵器也没少，偏偏丢了半桶烧剩的温炉炭。',
      '印坑比寻常重甲长靴宽出一圈，坑底边缘还挂着几根粗硬白兽毛。',
      '嘘，别踩坏这排印子！新兵蛋子刚嚷嚷有巨人细作摸进军械库，吓得差点去拉铁闸。我查过锁头了，长戟和弩匣原封未动，就外头倒灰桶里少了半桶刚熄火的温炭块。哪家细作冒着大雪翻墙进来捡废炭？走，跟上去瞧瞧！',
      [
        ['stalk', '我收暗风灯贴着背风坡潜过去，看这位捡炭客藏在哪儿。', 'nest', { type: 'skill', key: 'stealth', value: 2 }, 'snowball'],
        ['ridge_look', '不忙惊动它，我们绕上路边石梁，远远看它往哪儿搬炭。', 'winter_rule'],
      ]
    ),
    beat(
      'snowball',
      'stealth',
      'hearth_ledge',
      'ingrid',
      '抖掉帽兜上的浮雪并观察石坡动静',
      '脚下踩断了一截冻松枝，路边岩缝后立刻飞来一团松软雪球，正砸在英格丽帽兜上。雪雾里探出半颗白毛脑袋，护着石窝只吓唬人却没扔石头。',
      '散开的雪团里没夹半块碎石，只粘着几片干松针与温炭灰。',
      '噗——好准的手劲！别拔刀，它要有恶意，刚才砸过来的就是冻石块而不是松雪团了。瞧见岩窝里那团白毛大块头没？是一头白毛雪猿，怀里还揣着只刚满月的小崽子呢！难怪专挑没明火的温炭块捡。',
      [
        ['hum', '我收起兵器学两声雪猿安心的低哼，试着慢慢凑近些。', 'nest', { type: 'skill', key: 'nature', value: 2 }, 'winter_rule'],
        ['step_back', '我们退开几步放低风灯，别让带崽的母猿一直紧绷着。', 'winter_rule'],
      ]
    ),
    beat(
      'nest',
      'discovery',
      'ape_den',
      'ingrid',
      '凑近石窝查看白毛雪猿铺炭的办法',
      '凑近背风石窝才看清，母白毛雪猿正把废炉炭垫在干苔底下给幼崽暖脚，旁边的树桩上还整整齐齐码着三捆枯树枝，活像在学哨兵以物易物。',
      '干苔下铺着一层温热废炭，树桩上摆着折断捆齐的风干松枝。',
      '老天，你看它铺窝的手法比新兵还讲究——先垫一层扁石片隔湿气，再拿温炭烘热干苔，小家伙爪子一点都不会烫着！再瞧旁边树桩上那三捆干柴，它八成偷看过伙夫在灰棚换柴火，还知道拿干柴抵哨站的废炭呢！',
      [
        ['swap_trough', '回哨站给它在墙外砌个余炭石槽，就当和它换干柴。', 'coal_swap'],
        ['talk_shift', '先退回背风坡，商量怎么跟下一班值夜哨兵交代。', 'winter_rule'],
      ]
    ),
    beat(
      'winter_rule',
      'choice',
      'ape_den',
      'ingrid',
      '和英格丽商定如何处置这位借炭邻里',
      '原来军械库外的大脚印是一头带崽白毛雪猿留下的，它只趁风雪夜捡熄火温炭垫窝御寒。天快换防了，英格丽正琢磨怎么安排军械库外墙的夜巡规矩。',
      '幼猿把冻红的脚掌缩进母猿腹毛里，石窝里透出一丝暖融炭气。',
      '谜底揭开咯，不是劫掠者也不是攻城怪，就是位带娃熬寒冬的老邻居。不过军械库重地总不能任它半夜摸到墙根底下，万一撞上哪个手快的新兵放冷箭就糟了。冒险者，按你的意思，这桩怪事我们怎么收场？',
      [
        ['trough', '在路边背风处砌个废炭石槽，让它不必再靠近军械库。', 'coal_swap'],
        ['guide_cave', '趁炉炭还温，一路摆炭块把母子俩引去山腰暖石洞。', 'warm_cave'],
        ['bell_line', '在军械库外拉起挂铜铃的警戒绳，外坡留给它们过冬。', 'bell_rope'],
      ]
    ),
  ],
  endings: [
    ending(
      'coal_swap',
      '拿废炭换干柴？这买卖划算，明天戈姆见着现成的引火松枝准得乐出声！',
      '哨站在外坡砌了只废炭石槽。此后每逢大雪翌晨，槽里的冷炭总会被掏空，旁边则多出两捆干爽好烧的枯枝。',
      'rew_lif_t0_stone_hearth_sourdough',
      crown,
      4,
      -0.02
    ),
    ending(
      'warm_cave',
      '走咯，搬家咯！看那小家伙抱着块温炭不撒手的样儿，到了山腰暖洞够它们睡个安稳冬觉了。',
      '白毛雪猿母子顺着温炭搬进了山腰避风洞。开春化雪时，巡山猎手常在洞口石台上捡到几颗甜脆的山核桃。',
      'rew_app_t4_double_lined_travel_cloak',
      crown,
      5,
      0
    ),
    ending(
      'bell_rope',
      '铜铃一响它就绕道，哨兵也不用大惊小怪。走，回去我请你喝杯热果酒暖暖手！',
      '军械库外拉起了铜铃警戒线，夜哨与雪猿井水不犯河水。要塞新兵换防时都学会了先认靴印再摸弩机。',
      'rew_wpn_t0_militia_billhook',
      crown,
      3,
      -0.01
    ),
  ],
});

const blueBeacon = story({
  id: 'fg_third_beacon_blue',
  title: '第三座烽火偏蓝',
  tier: 'mythic_omen',
  probability: 0.38,
  trigger: {
    regions: [frostgate],
    timeOfDay: ['night'],
    weather: ['snow', 'fog'],
  },
  cast: [
    actor(
      'brand',
      '布兰德',
      '霜脊守塔老兵',
      '在风口石塔守了二十个冬天，随身旧铁盒里总留着半撮早年远征雪脊用的铜盐。',
      'nearby',
      'watch_glow',
      'c2_rc_race_frostspine_goliath'
    ),
  ],
  scenes: [
    scene('wardrum', 'nearby', 'c4_it_inst_rawskin_march_wardrum', 'dry', 'pack_c4_culture_ironthorn_frostpass_garrison', 'prop'),
    scene('old_brazier', 'roadside', 'c10_rdw_mountain_windbreak_hearth', 'slope', 'pack_c10_roads_bridges_and_waystations', 'clue'),
  ],
  beats: [
    beat(
      'watch_glow',
      'dialogue',
      'wardrum',
      'brand',
      '在城头战鼓旁听布兰德辨认远火',
      '雪雾弥漫的深夜，外围早已停用的第三座旧烽火盆忽然亮起一簇淡蓝火光。霜脊守塔老兵布兰德按住行军战鼓，不让值夜新兵乱敲敌袭警报。',
      '牛皮战鼓蒙着一层薄霜，北面雾气深处浮着一点安静的淡蓝微光。',
      '慢着，鼓槌放下！敌袭烽火烧的是黑松油，火苗窜三丈高还带浓烟；你看北脊第三座旧火盆，火苗才巴掌高，泛着青蓝色，在雾里纹丝不乱。要塞停发铜盐火绒整整二十年了……冒险者，敢不敢陪老头子出关看一眼？',
      [
        ['walk_ridge', '别惊动城里守军，我提灯陪你去第三座旧火盆看看。', 'ash_rim'],
        ['listen_fog', '我先贴着城垛听听风向与步声，看山道上有没有大队人马。', 'notch', { type: 'skill', key: 'perception', value: 2 }, 'ash_rim'],
      ]
    ),
    beat(
      'ash_rim',
      'investigation',
      'old_brazier',
      'brand',
      '去路边第三座旧火盆查看淡蓝火苗',
      '爬上北脊路边的第三座旧火盆，只见干石圈里燃着一团掺了铜盐的松脂，火光朝向霜门塔楼，背风面却挡得严严实实。点灯人没往关门走，脚印已半掩在新雪里。',
      '松脂混着青蓝铜盐静静燃烧，没有焦臭，只有一丝微涩的金属味。',
      '果真是老式铜盐火信。你看这圈挡风石摆得多老道——只让霜门守塔人瞧见亮光，绝不往北面冰原漏半点火星。雪地上只有一双裹皮雪靴的浅印，点完火转身就回北山口了，连口热汤都没打算进关讨。',
      [
        ['scrape_lip', '火盆背风的石沿好像有新刮痕，我拂掉积雪瞧瞧。', 'notch'],
        ['ask_meaning', '点灯人既然不进关，我们要不要给山那边回个信？', 'answer_fire'],
      ]
    ),
    beat(
      'notch',
      'discovery',
      'old_brazier',
      'brand',
      '辨认火盆石沿上的第二十道刻痕',
      '拂开石沿积雪，十九道灰白旧刻痕旁新添了第二十道深痕，边上还刻着早年雪脊远征队报平安的路标。布兰德摩挲着刻痕，认出那是当年留守冰裂北侧老战友的记号。',
      '第十九道刻痕早已风化发暗，第二十道新痕边缘还沾着亮银铁屑。',
      '十九道旧痕，今晚刚用冰爪尖添上第二十道……旁边这折线是当年我们远征队约好的暗记，意思是北脊旧道还通着。二十年前冰裂封山，三个斥候留在北面替掉队的人引路，临别说只要路没塌，逢冬雾就点一次蓝火。',
      [
        ['sprinkle_salt', '把你铁盒里那半撮老铜盐撒进去，回他们一声关里还在。', 'blue_echo'],
        ['weigh_watch', '哨所那边还等着回话，这簇蓝火你打算怎么处置？', 'answer_fire'],
      ]
    ),
    beat(
      'answer_fire',
      'choice',
      'old_brazier',
      'brand',
      '在旧火盆前决定如何回应这簇蓝火',
      '淡蓝火苗在雪雾里渐渐烧到尾声。布兰德摸出随身铁盒里珍藏二十年的半撮铜盐，望向北面深不见底的雾山口，等我一起拿定主意。',
      '旧铁盒盖内侧刻着四个模糊名字，盒底只剩薄薄一层青绿盐粒。',
      '松脂快见底了。我铁盒里这点铜盐揣了二十年，原本以为这辈子都没机会撒出去。添上去，蓝火能再亮半宿；要是怕引来督军盘问，也可以只在石龛留包补给，或者刮点蓝灰带回哨所立档。你说怎么选？',
      [
        ['burn_blue', '撒上你那撮铜盐让蓝火再亮半宿，告诉山北故人有人记得。', 'blue_echo'],
        ['cache_food', '不添新火免得招来巡查，往石龛塞包肉干和火绒留给来人。', 'stone_cache'],
        ['file_ash', '刮下一点蓝盐灰带回哨所备案，请守备队重修北脊旧路标。', 'watch_log'],
      ]
    ),
  ],
  endings: [
    ending(
      'blue_echo',
      '手挺稳啊……看，火苗又蹿起来了。二十年没见这颜色，风雪再大，山北那头也该瞧见了。',
      '淡蓝盐火在风雪里静静亮了半宿。天亮前火盆只剩净灰，北面险坡旁却多了一根新削好的指路木桩。',
      'rew_skl_t4_frostgate_breaker_stance',
      crown,
      5,
      0,
      'frostgate_blue_salt'
    ),
    ending(
      'stone_cache',
      '也好，那老家伙既然没敲关门，就是不想惊动要塞。油布裹严实些，别让雪水潮了火绒。',
      '我们在火盆底座的石龛藏好干粮与火绒。几日后布兰德再去巡山，石龛里换回了一枚磨得发亮的旧冰爪扣。',
      'rew_afx_t3_companion_ward_echo',
      crown,
      3,
      0
    ),
    ending(
      'watch_log',
      '记进巡防簿？行，就写北脊旧道未塌。至于谁点的火……留两行空着吧，总有一天对得上名字。',
      '霜门守备队依着蓝灰线索加固了北脊路标。往后每逢大雾雪夜，守塔哨兵总会多朝第三座火盆望上一眼。',
      'rew_app_t4_double_lined_travel_cloak',
      crown,
      4,
      -0.02
    ),
  ],
});

export default {
  id: 'frostgate_watch_pack06',
  version: 1,
  quests: [soupLadle, emptySaddle, snowPrints, blueBeacon],
};
