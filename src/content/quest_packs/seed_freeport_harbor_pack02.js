import { actor, beat, ending, port, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const harbor = 'kingdom_greyharbor_south';

const fogBell = story({
  id: 'fp_fog_bell_halfbeat',
  title: '雾钟慢半拍',
  tier: 'mythic_omen',
  probability: 0.45,
  trigger: {
    regions: [port],
    weather: ['fog'],
    timeOfDay: ['night', 'dawn'],
  },
  cast: [
    actor(
      'corbin',
      '科尔宾',
      '守钟铜匠',
      '耳朵比怀表还准，一听见走音就会拿小铜锤轻敲自己的靴跟。',
      'breakwater',
      'chime',
      'c2_rc_race_morningstar_human'
    ),
  ],
  scenes: [
    scene('belfry', 'breakwater', 'c2_relic_d_golden_belfry_sundial_compass', 'quay'),
    scene('pipe', 'tidal_cave', 'c5_rel_ancient_survey_brass_plumb_reliquary', 'quay'),
    scene('reef', 'tidal_cave', 'c10_amb_redclaw_fiddler_crab', 'quay', 'pack_c10_ambient_wildlife_and_critters', 'encounter'),
  ],
  beats: [
    beat(
      'chime',
      'investigation',
      'belfry',
      'corbin',
      '在外堤替科尔宾听雾钟回音',
      '大雾裹着灰帆港外堤，潮汐铜钟每响一声都要慢半拍。守钟铜匠科尔宾正贴着湿冷钟柱犯愁，怀疑钟架出了暗裂。',
      '铜柱表面凝着盐雾水珠，浪头退去半息后，脚下石缝才传出闷响。',
      '嘘，先别踩石板……听见没？当——啪。每回浪涌上来，尾音总要迟半拍！我修这口潮汐钟十二年，连铆钉松半扣都瞒不过我耳朵。冒险者，帮我贴着底座听听，是不是底下横梁裂了？',
      [
        ['tap', '把小铜锤借我，我轻敲底座测测回声。', 'vent'],
        ['listen', '不是横梁裂了，底下导音水孔里有铜片擦碰声。', 'cave', { type: 'skill', key: 'perception', value: 3 }, 'vent'],
      ]
    ),
    beat(
      'vent',
      'dialogue',
      'belfry',
      'corbin',
      '顺着防波堤查看钟管水口',
      '敲击底座的脆响传进水下空管，隔了半拍才弹回一声金属轻磕。水雾深处隐约泛起一点冷蓝微光，等退潮就能下去查看。',
      '钟座下方导音管直通海面，泡沫间不时闪过一抹幽蓝冷光。',
      '好耳朵，横梁没毛病！可刚才那一下“叮”你听真切了吧？是冲压黄铜撞在管壁上的动静，绝对不是碎石子。等潮水退开，底下礁洞和导音水孔都会露出来，陪我下去看个究竟？',
      [
        ['pipe_way', '趁海水往外退，我们直接钻潮洞查水孔。', 'cave'],
        ['reef_way', '水口礁洼那边在泛蓝光，我先贴着石阶探一眼。', 'crab'],
      ]
    ),
    beat(
      'cave',
      'discovery',
      'pipe',
      'corbin',
      '趁退潮检查潮洞里的导音水孔',
      '退潮后钻进外堤潮洞，钟管水孔里透出一团柔光。一只发光幼鳐与红螯岩蟹正挤在旧船铜铭牌旁取暖，海水每涌一次，铭牌就挡住半拍回声。',
      '旧铜铭牌卡在管口凹槽里，背面带着钟鸣震出的微温。',
      '把风灯压低些……好家伙，我还当是谁塞了破铁皮！瞧那只发光的小鳐鱼，拿旧船铜铭牌当挡风门呢。海浪一顶，铜牌刚好盖住半截音孔。冬夜海水刺骨，它是贪图钟管震出来的这点余温。',
      [
        ['coax', '别敲管壁，我拿湿海藻把幼鳐慢慢哄去背风深水洼。', 'decide', { type: 'skill', key: 'nature', value: 2 }, 'crab'],
        ['read', '先别惊动这位小房客，借灯光认认铜牌上的船名。', 'crab'],
      ],
      ['lowTide']
    ),
    beat(
      'crab',
      'investigation',
      'reef',
      'corbin',
      '辨认岩蟹护住的沉船旧铜牌',
      '水孔边的红螯岩蟹高举钳子护在发光幼鳐前头。借着微光能看清，卡住回声的是三十年前在外礁失事的一艘引航艇铭牌。',
      '铜牌边缘长满细小藤壶，冲压船名“灰鸥三号”依然清晰可辨。',
      '嘶——当心钳子！这小东西护短得很，差点夹住我袖口。瞧见铜牌上那排冲压字没？“灰鸥三号”，三十年前沉在外礁的老引航艇。难怪钟声一响它就跟着应和，这下倒让我舍不得硬撬了。',
      [
        ['discuss', '它们靠钟管余温过冬，我们商量个两全的法子。', 'decide'],
        ['collect', '先把旧铭牌取下送港务厅归档，再替它们另搭石窝。', 'archive'],
      ],
      ['lowTide']
    ),
    beat(
      'decide',
      'choice',
      'pipe',
      'corbin',
      '与科尔宾决定雾钟水孔的处置',
      '慢半拍的谜底水落石出。既可以改凿侧边副水孔兼顾准点与小生灵过冬，也能取回沉船铭牌登记，或者干脆留下这声独特的雾夜回音。',
      '海雾顺着洞口漫进来，幼鳐贴着微温铜牌轻轻扇动透明胸鳍。',
      '调音锤就在我手里，怎么改听你的。把侧边副水孔凿宽半寸，钟声能准回来，铜牌也能留给它们挡寒流；要是取走铭牌交回公会，能销掉一桩三十年的旧船悬案；或者……干脆不动它？',
      [
        ['tune', '凿宽侧边副水孔吧，钟声归准，旧铜牌留给它们挡寒。', 'tuned'],
        ['archive', '取下铭牌送回港务厅销案，我搬暖石替幼鳐重垒个窝。', 'archive'],
        ['keep', '什么都别改。给灰帆港的大雾夜留这慢半拍的暗号吧。', 'halfbeat'],
      ],
      ['lowTide']
    ),
  ],
  endings: [
    ending(
      'tuned',
      '就这么办！你帮我掌灯，我只凿三锤……听，尾音清亮多了，里头那两位连尾巴都没挪一下！',
      '科尔宾凿宽了副水孔，雾钟恢复准点。每逢寒潮退潮，潮洞水口仍能瞥见一抹幽蓝微光。',
      'rew_afx_t2_shallow_stride',
      harbor,
      4,
      0,
      'fog_bell_tuned'
    ),
    ending(
      'archive',
      '轻点抽出来——行，这些碎石够挡浪了。老引航艇的名字总算能回港务名录歇着咯。',
      '沉船铭牌送回港务厅归档，旧船悬案正式结清。科尔宾在礁洞背风处另砌了一座暖石小窝。',
      'rew_rel_t2_ridge_crab_carapace_buckler',
      harbor,
      5,
      -0.02
    ),
    ending(
      'halfbeat',
      '哈哈，要是有老船长怪我钟没调准，我就说外堤底下住着位挑剔的副钟匠！走，回岸上喝杯热果酒。',
      '灰帆港留住了大雾夜慢半拍的钟声。夜航水手渐渐养成默契，听见这声双响就知道离外堤暗礁近了。',
      'rew_ttl_t1_half_watch',
      harbor,
      2,
      0
    ),
  ],
});

const gullCoin = story({
  id: 'fp_gull_fake_coin',
  title: '海鸥不收假币',
  tier: 'emergent_local',
  trigger: {
    regions: [port],
    repeatable: true,
    cooldownHours: 48,
  },
  cast: [
    actor(
      'pepper',
      '佩珀',
      '海滨酒馆女侍',
      '记酒账全靠吧台刻痕，谁敢赖账就放独眼海鸥去啄谁的帽檐。',
      'nearby',
      'spit',
      'c2_rc_race_rivervale_lightfoot_halfling'
    ),
    actor(
      'vera',
      '薇拉',
      '跑船掮客',
      '靴筒里揣着好几处私港的筹码，被人拆穿时眼角总是先笑弯。',
      'roadside',
      'chip',
      'c2_rc_class_shadow_rogue'
    ),
  ],
  scenes: [
    scene('bar', 'nearby', 'c10_amb_reef_white_seagull', 'dry', 'pack_c10_ambient_wildlife_and_critters', 'encounter'),
    scene('alley', 'roadside', 'c9_exh_tavern_tankard_signrack', 'dry', 'pack_c9_hub_social_exhibits_and_life', 'clue'),
    scene('shrimp', 'nearby', 'c6_feast_garlic_roasted_shrimp_tails', 'dry', 'pack_c6_camp_feasts_and_tavern_dishes', 'prop'),
  ],
  beats: [
    beat(
      'spit',
      'investigation',
      'bar',
      'pepper',
      '在吧台检查被海鸥吐回的银币',
      '海滨酒馆女侍佩珀养熟的独眼白海鸥平时见银币就叼去换炸虾，今天却把散客留下的酒钱啪地吐回黑麦酒杯里。捞起一摸，分量轻得可疑。',
      '湿漉漉的钱币边缘磕出一道白印，镀银层底下露出暗灰锡芯。',
      '奇了怪了，我家“独眼船长”平时见着银币比见着亲爹还亲，今天居然往酒杯里吐口水！冒险者，快帮我捏捏这枚币——方才坐角落那位跑船客刚溜出门，她要是敢拿铅片糊弄我，今晚炸虾全算她头上！',
      [
        ['scrape', '指甲一刮就露锡芯了，是私铸筹码。我去门外拦她。', 'chip'],
        ['bait', '端盘刚出锅的蒜香炸虾放门口，让你的海鸥自己认人。', 'feast'],
      ]
    ),
    beat(
      'chip',
      'dialogue',
      'alley',
      'vera',
      '在酒牌架下盘问跑船掮客薇拉',
      '在门外酒牌架下堵住了跑船掮客薇拉。假币正面压着歪斜铁锚印，是东栈桥暗赌桌私铸的锡芯筹码，昨晚有人混进她的结账钱袋里了。',
      '薇拉翻开的皮钱袋里真假混杂，几枚歪锚锡筹泛着刺眼冷光。',
      '哎哟，轻点拽我披风！我还在等外带的蒜香炸虾呢，哪能为一顿麦酒逃单？嘶……歪锚锡芯？准是昨晚在暗舱结货款时，那帮滑头趁黑塞进我袋里的。行行好，别在酒馆大喊，我这张熟脸还要混码头呢。',
      [
        ['press', '说出哪家私桩混的假筹，我替你回吧台留个台阶。', 'settle', { type: 'skill', key: 'persuasion', value: 2 }, 'feast'],
        ['whistle', '嘴上说得轻巧？我吹哨请吧台那位独眼验币官出来验货。', 'feast'],
      ]
    ),
    beat(
      'feast',
      'discovery',
      'shrimp',
      'pepper',
      '收拾独眼海鸥啄翻的一地假筹',
      '独眼白海鸥闻见炸虾味扑出门外，一嘴啄翻跑船客的腰袋，七八枚歪锚锡芯筹码撒了一地，海鸥自己倒叼走两尾热炸虾扬长而去。',
      '木地板上滚落八枚同款歪锚锡筹，炸虾盘沿还留着一排得意爪印。',
      '噗哈哈，干得漂亮！不愧是我喂大的验币官，一嘴就把整窝假银币全抖落出来了！薇拉补了双倍真银币灰溜溜跑了，倒留下一小堆镀银锡筹。你说这批冒牌货怎么发落才解气？',
      [
        ['gather', '先把锡筹收拢回吧台，琢磨个划算的处置办法。', 'settle'],
        ['board', '全钉在门口酒牌架上示众，以后海鸥点头才算结账！', 'nail'],
      ]
    ),
    beat(
      'settle',
      'choice',
      'bar',
      'pepper',
      '与佩珀决定私铸锡筹的去向',
      '酒账已经拿真银币结清，吧台上摆着挑出来的镀银锡筹和供出的私桩线索。既能钉上酒牌震慑滑头、送交司库彻查，也能改敲酒馆印当炸虾餐券。',
      '独眼白海鸥蹲在橡木酒龙头上理羽毛，歪头盯着吧台上的锡片。',
      '真银币入柜，海鸥也吃饱了，剩这把锡芯筹码归你拿主意。钉在门口酒牌上能让整条街的滑头老实半个月；送去港务司库能顺藤摸瓜端掉私铸炉；要不刮掉镀银改敲我的虾盘印，拿来当熟客半价券？',
      [
        ['nail', '全钉上门口酒牌示众，立个“海鸥点头才收钱”的规矩。', 'nail'],
        ['guild', '连同暗舱线索一并送交港务司库，端掉私铸锡筹的源头。', 'guild'],
        ['tokens', '刮掉镀银改敲酒馆木印，留给老熟客换半价蒜香炸虾。', 'shrimp_chip'],
      ]
    ),
  ],
  endings: [
    ending(
      'nail',
      '钉高点，就钉在“赊账免谈”下头！来，这炉热面包配炸虾算我请客，独眼船长那份另算！',
      '门口酒牌钉上一排歪锚假币。此后跑船客进门结账，总要先把银币举给吧台上的独眼海鸥过目。',
      'rew_lif_t0_stone_hearth_sourdough',
      harbor,
      3,
      -0.03
    ),
    ending(
      'guild',
      '痛快！司库那帮人查了半个月没摸着门道，倒叫一只海鸥破了案。走前揣包干粮，算酒馆谢你的！',
      '港务司库顺着线索封了东栈桥的私铸炉，码头零钱成色回稳，摊贩们再没收到过轻飘飘的锡芯币。',
      'rew_ttl_t1_harbor_seasoned_captain',
      harbor,
      4,
      -0.05
    ),
    ending(
      'shrimp_chip',
      '这主意妙啊，假币变虾票！喏，头一枚敲好印的归你，顺便把这份腌肉干粮也带上路！',
      '洗去镀银的锡筹成了海滨酒馆专属虾票。傍晚收工的水手常凑在吧台拿筹码换炸虾，生意反倒更旺了。',
      'rew_skl_t2_dry_cure_caravan_provisions',
      harbor,
      2,
      0.02
    ),
  ],
});

const corkChart = story({
  id: 'fp_corked_tide_chart',
  title: '退潮前别拔塞',
  tier: 'rare_chain',
  probability: 0.74,
  trigger: {
    regions: [port],
    timeOfDay: ['day', 'dusk'],
  },
  cast: [
    actor(
      'nyla',
      '奈拉',
      '酿酒炼金师',
      '光闻麦芽就能猜出产地雨水，围裙口袋里永远塞满软木塞与试味木勺。',
      'breakwater',
      'haul',
      'c2_rc_race_diplomat_half_elf'
    ),
  ],
  scenes: [
    scene('jars', 'breakwater', 'c6_feast_mud_sealed_fruit_wine_jar', 'quay', 'pack_c6_camp_feasts_and_tavern_dishes', 'clue'),
    scene('hoist', 'breakwater', 'c9_exh_dockside_jib_hoist', 'quay', 'pack_c9_hub_social_exhibits_and_life', 'prop'),
    scene('keg', 'nearby', 'c6_feast_oak_malt_ale_keg', 'dry', 'pack_c6_camp_feasts_and_tavern_dishes', 'prop'),
  ],
  beats: [
    beat(
      'haul',
      'discovery',
      'jars',
      'nyla',
      '在外堤帮奈拉稳住刚捞起的陶坛',
      '半精灵酿酒炼金师奈拉从栈桥桩底捞起一排海藻蜡封口的旧陶坛。稍微一晃，坛肚里居然传出合着潮汐节拍的气泡声。',
      '墨绿海藻蜡封口微微鼓起，坛身随着外堤浪涌每隔三息轻颤一下。',
      '别松绳，先搁阴凉处！我本想在桩底捞几筐海牡蛎调盐曲，结果钩上来一整排老陶坛。你把耳朵贴过去听——咕嘟、咕嘟，跟外头涨潮拍子一模一样！里头装的八成是活酵母，千万别硬拔木塞！',
      [
        ['ear', '我贴着坛肚听气泡节奏，你先瞧瞧瓶颈上的刻痕。', 'valve'],
        ['uncork', '木塞都快顶出来了，我顺着潮水间隙慢慢拧半圈放气。', 'chill', { type: 'skill', key: 'nature', value: 3 }, 'foam'],
      ]
    ),
    beat(
      'valve',
      'investigation',
      'jars',
      'nyla',
      '辨认瓶颈水深刻度与藻蜡封口',
      '瓶颈刻着三道水深尺码。前代老船长利用海底冷水高压慢速催熟海盐麦酒母液，如今陶坛晒了日头，里头的气压正急剧往上顶。',
      '瓶颈刻着“三寻半·平潮开封”小字，藻蜡细缝已渗出带着麦香的白沫。',
      '三寻半……原来是老远航船长藏的海底酒窖！借水底低温和潮汐水压把海盐麦酒母液养得又纯又烈。糟了，岸上日头一晒，坛肚已经开始发烫，再不降压非炸上天不可！快搭把手！',
      [
        ['lower', '快挂上栈桥吊臂，先把整排陶坛沉回冷海水里稳压！', 'chill'],
        ['needle', '我盯准细泡间歇扎铜针慢泄气，直接把母液导进木桶。', 'brew', { type: 'skill', key: 'perception', value: 3 }, 'foam'],
      ]
    ),
    beat(
      'foam',
      'discovery',
      'hoist',
      'nyla',
      '在漫天麦酒泡沫里抢救剩余陶坛',
      '木塞砰地冲上吊臂横梁，雪白绵密的海盐麦酒泡沫喷了半段栈桥，连奈拉发梢都挂满酒沫。尝一口却毫无酸败味，满嘴烤麦香与清冽海盐回甘。',
      '栈桥木板铺了厚厚一层雪白麦沫，海风一吹满是焦香麦芽味。',
      '噗——咳咳，我头发里全是麦芽沫！我就说退潮前拔不得塞子吧！咦……你尝尝手背上那点泡沫？半点没酸，焦麦香底下还托着股干净的海盐甜味！趁另外四坛还没炸，快帮我保住母液！',
      [
        ['ice', '先把剩下四坛吊进冷海水桶镇住，等平潮再开封。', 'chill'],
        ['scoop', '趁这坛刚泄完压，直接舀出底下的浓母液回酒坊醒新酒！', 'brew'],
      ]
    ),
    beat(
      'chill',
      'craft',
      'hoist',
      'nyla',
      '借吊臂冷水稳压并虹吸麦酒母液',
      '保住的原封陶坛泡进冷海水后终于稳住了气压。对准平潮刻度插入细苇管虹吸，琥珀色的海盐麦酒母液顺顺当当地流进备好的橡木小桶。',
      '冰凉海水没过坛肩，苇管里流出的琥珀酒液泛着细碎银泡。',
      '呼，总算不顶塞子了。老船长真是鬼才，水深三寻半的温差刚好锁住杂味，只留海盐把麦芽甜头吊出来。这一小桶母液够发十桶好酒，剩下的原坛要是沉回桩底，还能接着养好几年呢。',
      [
        ['siphon', '端这桶母液回酒坊兑新麦汁，先试酿头一锅瞧瞧成色。', 'brew'],
        ['sink_back', '原坛全部重新封蜡沉回暗桩底，我们只留半壶自用。', 'keep_reef'],
      ]
    ),
    beat(
      'brew',
      'choice',
      'keg',
      'nyla',
      '与奈拉商定海底海盐麦酒的酿法去向',
      '奈拉把海盐麦酒母液兑进橡木桶的新麦汁里。没过多久桶口浮起细密白沫，闻着既有烤麦香又带一丝清冽海风，门外水手已经循香聚了过来。',
      '橡木桶塞边凝着一圈细白盐花，轻叩桶壁能听见柔和的潮涌闷响。',
      '闻见这股焦麦混着海风的劲儿没？我酿了八年酒，头一回碰见不用加香料就能自己“呼吸”的活麦酒！外头水手和酒馆老板鼻子尖得很，都在扒门缝了——这桩海底醒酒的手艺，你说怎么定规矩？',
      [
        ['open_tap', '开桶请码头水手尝鲜，把水压醒酒法公开写进公会酒谱。', 'shared'],
        ['tavern_batch', '只按每日退潮时辰限量开一桶，专供灰帆港老酒馆。', 'tidal_tap'],
        ['keep_reef', '母坛沉回栈桥暗桩续养，每次只取半桶给远航船当压舱酒。', 'keep_reef'],
      ]
    ),
  ],
  endings: [
    ending(
      'shared',
      '好，今天头一桶全港免单！谁想学沉坛封蜡的尽管拿笔记，但炸了一身泡沫可别赖我没提醒！',
      '海底水压醒酒法写进了灰帆港酿酒名录。栈桥桩下多了好几排编号陶坛，远航补给价也实惠了不少。',
      'rew_skl_t2_dry_cure_caravan_provisions',
      harbor,
      5,
      -0.03
    ),
    ending(
      'tidal_tap',
      '退潮敲钟才拔塞，过时不候——这规矩够派头！来，头一杯归你，配块刚出炉的脆皮面包压压惊。',
      '奈拉的“退潮海盐麦酒”成了自由港新招牌。每天落潮钟响前，酒坊门外总排着端木杯等开塞的酒客。',
      'rew_lif_t0_stone_hearth_sourdough',
      harbor,
      3,
      0.02
    ),
    ending(
      'keep_reef',
      '正合我意，好母液就该留在海里慢慢养。下回你要出海，提前半天敲我窗户，给你留最醇的那一壶！',
      '母坛悄然沉回栈桥深水暗桩。只有常跑外海的老船长知道，出航前找奈拉能领到一壶压风浪的海盐烈麦酒。',
      'rew_afx_t4_saltwind_surface_shift',
      harbor,
      2,
      0,
      'sea_malt_cellar'
    ),
  ],
});

const mooringLine = story({
  id: 'fp_seventh_mooring',
  title: '空泊位系着缆',
  tier: 'unique_scenario',
  probability: 0.16,
  exclusiveGroup: 'freeport_storm_quay',
  trigger: {
    regions: [port],
    minHiddenLuck: 0.58,
    luckWeightCurve: { base: 0.08, gain: 0.65, exponent: 2 },
    weather: ['storm', 'rain'],
    behavioralHooks: ['fished_during_storm'],
  },
  cast: [
    actor(
      'baldo',
      '巴尔多',
      '老潜水匠',
      '胡子总沾着防水松脂，嘴上嫌老搭档多事，手里的热汤罐却一直捂在怀里怕凉。',
      'breakwater',
      'taut',
      'c2_rc_race_copperanvil_shield_dwarf'
    ),
    actor(
      'gideon',
      '吉迪恩',
      '救援艇老舵手',
      '左肩裹着渗水绷带，哪怕缩在堤下换气，也把救人木牌揣在最干爽的内袋。',
      'tidal_cave',
      'bell',
      'c2_rc_race_morningstar_human'
    ),
  ],
  scenes: [
    scene('bollard', 'breakwater', 'c9_exh_quay_bronze_bollard', 'quay', 'pack_c9_hub_social_exhibits_and_life', 'clue'),
    scene('winch', 'breakwater', 'c11_veh_deepwater_salvage_winchship', 'quay', 'pack_c11_carriages_ships_and_airships', 'prop'),
    scene('cutter', 'tidal_cave', 'c11_veh_lighthouse_patrol_cutter', 'quay', 'pack_c11_carriages_ships_and_airships', 'prop'),
  ],
  beats: [
    beat(
      'taut',
      'investigation',
      'bollard',
      'baldo',
      '在七号空泊位查看绷紧的粗麻缆',
      '风雨里收鱼线时，铅坠磕上了七号空泊位的粗麻缆。水面明明空无一船，缆绳却往水下绷得笔直，矮人老潜水匠巴尔多正冒雨往滑轮上挂热汤罐。',
      '湿透的粗麻缆吃足了水下坠力，铜系船柱旁飘着一股滚烫鱼汤香。',
      '嘘，鱼竿收低点，别钩着我的送汤滑轮！这鬼天气不在酒馆烤火，跑空泊位甩什么竿？……算了，既然撞见了就搭把手。帮我按住这根麻缆，底下那头倔驴从昨晚到现在还没喝上一口热乎汤呢。',
      [
        ['hold', '水面空着怎么绷着重缆？我帮你扶稳滑轮，慢点往下放。', 'winch_talk'],
        ['cover', '雨幕那头有海关巡查灯扫过来，我借船影掩护你放汤罐。', 'sneak', { type: 'skill', key: 'stealth', value: 3 }, 'winch_talk'],
      ]
    ),
    beat(
      'winch_talk',
      'dialogue',
      'winch',
      'baldo',
      '在绞盘船后听巴尔多道出实情',
      '巴尔多拉我躲到打捞绞盘后头。原来水下压着一艘没挂牌照的破损救生小艇和老搭档吉迪恩——上次大风浪他违禁出港救人撞裂了龙骨，一浮上海关罚没线就会被当成危船拆毁。',
      '绞盘气压表指针微微颤动，一根输气软管顺着堤壁暗槽通往水下石拱。',
      '底下挂着我老搭档吉迪恩和他的旧救生艇！上场风暴他没等封港令解除就冲出去拖回两条遇险渔船，结果撞裂两根龙骨。海关按规矩见无证伤船浮线就得扣下拆解，可那条艇是他半辈子的念想，你去堤下暗拱劝劝他？',
      [
        ['go_arch', '你在绞盘这儿稳住风箱，我顺铁梯下暗拱去见他。', 'bell'],
        ['watch_lamp', '我先盯准海关巡查艇的灯影空当，再悄悄摸下去。', 'sneak'],
      ]
    ),
    beat(
      'sneak',
      'stealth',
      'winch',
      'baldo',
      '趁巡查灯移开潜入防波堤下暗拱',
      '借着暴雨和绞盘缆筒遮挡，我们避开了海关巡查艇的探照光束。巴尔多塞给我一团防水麻絮，指了指通向堤下换气暗拱的湿铁梯。',
      '防水麻絮浸过温松脂，梯口下方传来潜水钟铜罩低沉的换气水声。',
      '好身手，巡查哨那盏探灯刚拐过东栈桥！拿着这团松脂麻絮，顺防波堤背风铁梯往下爬三丈，潜水钟就卡在石拱气窝里。吉迪恩左肩还带着伤，别听他嘴硬说能撑三天，赶紧让他拿个准主意！',
      [
        ['descend', '趁灯影移开，我拎着麻絮钻进暗拱先瞧瞧他和船的伤势。', 'bell'],
        ['rivets', '我把你的备用铆钉袋也背下去，直接劝他定下出路。', 'patch'],
      ]
    ),
    beat(
      'bell',
      'escort',
      'cutter',
      'gideon',
      '在堤下暗拱帮吉迪恩稳住潜水钟与小艇',
      '防波堤下的半淹石拱里，吉迪恩正探出潜水钟气窝拧开热鱼汤罐。水下悬着的旧救生艇用铜箍勉强夹住裂肋，罗盘罩干袋里还别着三枚获救渔民送的平安木牌。',
      '小艇船舷卡在罚没水位线以下两尺，裂开的雪松龙骨渗着细密气泡。',
      '咳……巴尔多今天总算舍得放胡椒了。你是他请来的帮手？别替海关那套章程劝我，这半年确实有烂木船散架堵过航道，他们扣船不算冤。可我这条老伙计还能抢风救人，真被斧子劈成柴火，我不甘心。',
      [
        ['talk_plan', '汤趁热喝。一直吊在水下熬不过今晚大浪，我们合计条出路。', 'patch'],
        ['slip_now', '趁暴雨压住海面视线，我陪你压低吃水直接滑去南湾修船。', 'night_slip'],
      ]
    ),
    beat(
      'patch',
      'choice',
      'cutter',
      'gideon',
      '与吉迪恩商定水下救生艇的去留',
      '在堤下暗拱见到了守着破损救生艇的吉迪恩。旧艇龙骨裂了两道，浮上去怕被海关按无证危船拆解，一直悬在水底也撑不过下一轮风暴。',
      '潜水钟顶挂着一盏微弱油灯，麻缆随暗涌一下下轻拽着老救生艇。',
      '麻絮给我塞进第二道肋缝……谢了，手劲真稳。巴尔多在上面冻得直跺脚吧？浮上去认罚，船能不能保住得看港务官脸色；趁黑溜去外湾修好再回，往后只能当黑船；要不……我自己拔塞送她沉去外礁挡浪？',
      [
        ['declare', '我作证陪你浮上去认罚补船籍，把旧艇改成港口夜班救生船。', 'auxiliary'],
        ['slip', '趁暴雨松开七号麻缆潜出外堤，去南湾浅滩修好龙骨再回来。', 'night_slip'],
        ['reef_bed', '亲手送旧艇沉去外礁缺口当减浪桩，你上岸跟巴尔多搭伙。', 'anchor_bed'],
      ]
    ),
  ],
  endings: [
    ending(
      'auxiliary',
      '夜班救生船？呵，只要不拿斧子拆她龙骨，罚金我跟巴尔多凑！拉两下绳，叫那老矮人开绞盘起浮！',
      '巴尔多拿废铜抵了一半罚金，海关核验加固后给旧艇补发了夜航救生牌。七号泊位从此常亮一盏防风黄灯。',
      'rew_ttl_t1_harbor_seasoned_captain',
      harbor,
      5,
      -0.02
    ),
    ending(
      'night_slip',
      '抓稳船舷，我松压舱石了——替我告诉巴尔多，下场风暴起浪时，往外堤看一眼就知道我还在！',
      '七号泊位的麻缆悄然收回水面。此后每逢暴雨封港，外礁总有一艘不挂旗的快艇替迷航小船抛来引缆。',
      'rew_wpn_t3_saltflat_glassray_spear',
      harbor,
      -3,
      0.02,
      'seventh_berth_watch'
    ),
    ending(
      'anchor_bed',
      '总好过挨海关的拆船斧……搭把手拔底塞吧。老伙计，往后外礁的浪就交给你替大伙儿挡头一程了。',
      '旧救生艇安稳沉入外礁缺口替渔船消浪。吉迪恩搬上岸跟巴尔多搭伙看管潜水钟，雨天总为鱼汤咸淡拌嘴。',
      'rew_rel_t1_ferryman_oilskin_boots',
      harbor,
      3,
      0
    ),
  ],
});

export default {
  id: 'freeport_harbor_pack02',
  version: 1,
  quests: [fogBell, gullCoin, corkChart, mooringLine],
};
