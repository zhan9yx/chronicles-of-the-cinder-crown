import { actor, beat, ending, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const bough = 'concord_emerald_bough';

const antlerMush = story({
  id: 'wb_moss_antler_crown',
  title: '鹿角上长蘑菇了',
  tier: 'unique_scenario',
  probability: 0.14,
  exclusiveGroup: 'whitebirch_stag_secret',
  trigger: {
    regions: ['wilderness'],
    biomes: ['forest', 'rolling_hills'],
    minHiddenLuck: 0.62,
    luckWeightCurve: { base: 0.06, gain: 0.72, exponent: 2.1 },
    behavioralHooks: ['tended_stag'],
  },
  cast: [
    actor(
      'seran',
      '瑟兰',
      '草药巡林客',
      '采药时总往靴筒塞两片薄荷叶，嘴上嫌野生动物麻烦，背篓里却常备伤药。',
      'private_trail',
      'trail',
      'c2_rc_race_wood_elf'
    ),
    actor(
      'rowan',
      '罗温',
      '孢光守林者',
      '说话总慢半拍，高兴时菌帽边缘会像呼吸一样闪出淡蓝微光。',
      'glade',
      'ring',
      'c2_rc_race_sporelight_myconid_kin'
    ),
  ],
  scenes: [
    scene(
      'birch_path',
      'private_trail',
      'c6_mnt_antlered_stag_mount',
      'slope',
      'pack_c6_wow_mounts_caravans_companions',
      'encounter'
    ),
    scene(
      'moss_glade',
      'glade',
      'c2_relic_a_emeraldbough_moonwell_dew_vial',
      'dry',
      'pack_c2_relics_artifacts_curios',
      'clue'
    ),
  ],
  beats: [
    beat(
      'trail',
      'discovery',
      'birch_path',
      'seran',
      '跟着长蘑菇的老雄鹿进林子',
      '先前照料过的老雄鹿拦在林径前，分叉鹿角上竟顶着一簇发光蓝伞菌。草药巡林客瑟兰僵在灌木后头，连药铲都忘了收。',
      '鹿角分叉处裹着湿苔藓，伞盖一晃就抖落细碎荧光粉。',
      '先别拔刀，它认得你身上的草药味！我采了四十年草药，头一回见雄鹿把荧光伞菌顶在脑袋上当吊灯。瞧它一直朝北边林空点头——八成想领我们去蹭露水，你敢跟上去瞧瞧吗？',
      [
        [
          'touch',
          '我伸手帮它拂掉快滑到眼皮上的湿苔藓。',
          'ring',
          { type: 'skill', key: 'nature', value: 3 },
          'sneeze_cap',
        ],
        ['tracks', '别碰那些菌伞，我们先顺着它的蹄印查探一番。', 'brush'],
      ],
      ['privateWorld']
    ),
    beat(
      'sneeze_cap',
      'dialogue',
      'birch_path',
      'seran',
      '拍掉鼻尖荧光粉追上老雄鹿',
      '指尖刚碰上鹿角，伞盖就噗地喷出一团凉丝丝的荧光粉。老雄鹿得意地晃晃脑袋，转身钻进了白桦密林深处。',
      '袖口沾满淡蓝磷粉，在树荫底下亮得像两盏小夜灯。',
      '阿嚏！好家伙，我现在眉毛亮得半夜翻药谱都不用点油灯了！别揉眼睛，这粉没毒，倒有股雨后松茸香。快跟上，那老家伙正回头笑话我们呢，前头准藏着片老菌窝！',
      [
        ['chase', '趁身上的微光还没散，快步跟进林间空地。', 'ring'],
        ['check_mud', '先低头看看它踩过的泥坑里留下了什么。', 'brush'],
      ],
      ['privateWorld']
    ),
    beat(
      'brush',
      'investigation',
      'birch_path',
      'seran',
      '查看林径蹄印里的荧光菌丝',
      '沿路鹿蹄印里积着晨露，水洼边缘已经冒出一圈米粒大的蓝菌芽。瑟兰蹲在路边直咋舌，怀疑林空里有人专门照看它们。',
      '蹄印深处浮着一层滑润露水，凑近能听见细微气泡声。',
      '低头看脚下，别踩着这圈蓝芽。野生夜光蕈哪会长得这么齐整？这老鹿根本是个四条腿的园丁，一路走一路帮人播孢光呢。拨开前头那丛白桦枝，我想看看是谁雇得起这位大爷。',
      [
        ['enter', '我来拨开桦树枝，我们轻手轻脚走进去打招呼。', 'ring'],
        ['offer_dew', '直接把水囊递过去，看看里面那位缺不缺清水。', 'dew_choice'],
      ],
      ['privateWorld']
    ),
    beat(
      'ring',
      'dialogue',
      'moss_glade',
      'rowan',
      '和空地里的蕈人罗温交谈',
      '林间空地中央亮着一圈蓝绿菌环，罕见的孢光蕈人守林者罗温正踮脚给老雄鹿摘伞菌。看见我们现身，他菌帽边缘闪了三下微光。',
      '菌环中央摆着只月井露水瓶，瓶口凝着清凉水珠。',
      '唔……鹿先生带熟人来了。别怕，它角上长的是晨露伞，不伤骨头，只喝它夜里穿过雾气挂上的露水。作为交换，孢光帮它吓走偷袭的林狼。瑟兰巡林客，你背篓里的薄荷叶……能换两滴水吗？',
      [
        ['ask_dew', '原来是互帮互助。这圈菌环是不是快缺水了？', 'dew_choice'],
        ['keep_quiet', '薄荷叶送你，这处空地我们替你保密，绝不外传。', 'end_secret'],
      ],
      ['privateWorld']
    ),
    beat(
      'dew_choice',
      'choice',
      'moss_glade',
      'rowan',
      '决定如何安置荧光菌环',
      '空地里的孢光蕈人罗温正在照料荧光菌环。老雄鹿借鹿角晨露帮他育菌，但今秋林风偏干，菌丝单靠露水很难撑到入冬。',
      '老雄鹿拿湿漉漉的鼻尖蹭了蹭手背，角上蓝光一明一暗。',
      '秋风太燥，光靠一头雄鹿驮露水，菌环入冬前就会睡死过去。要是引月井支流过来，草药铺能采到夜光蕈，可外人也许会顺水找来；或者……把母菌托付给鹿群带进深谷？你帮我拿个主意吧。',
      [
        ['deep_glen', '把母菌托付给鹿群带进深谷，别让外人打扰这里。', 'end_secret'],
        ['share_herb', '让瑟兰定期送月井水来，只取外圈伞盖配伤药。', 'end_partner'],
        ['transplant', '分一株耐旱菌苗给我带走，帮你在别处林地分窝。', 'end_seedling'],
      ],
      ['privateWorld']
    ),
  ],
  endings: [
    ending(
      'end_secret',
      '鹿先生点头了！来，这头白耳小鹿总爱追着蓝光跑，让它送你们出林子吧。',
      '我们帮罗温抹去了进空地的脚印。老雄鹿领着菌群迁往深谷，一头白耳幼鹿却一路跟回了我营地。',
      'rew_lif_t3_white_eared_reedhorn_fawn',
      bough,
      7,
      0,
      'whitebirch_spore_secret'
    ),
    ending(
      'end_partner',
      '薄荷味的水，菌丝很喜欢……瑟兰，下回别光顾着记笔记，记得带两只空瓶装药粉。',
      '瑟兰成了空地唯一的访客。白桦药铺多了一味夜间发亮的止血散，林盟草药价也随之回落。',
      'rew_ttl_t1_spring_watcher',
      bough,
      5,
      -0.02
    ),
    ending(
      'end_seedling',
      '捧稳了，它怕晒，夜里记得搁在营火影子底下喂半口清水……走到哪儿亮到哪儿。',
      '我带走了一株耐旱孢光苗。雨夜穿过荒野时，偶尔能看见鹿群顶着微光在远处山脊驻足。',
      'rew_lif_t2_drought_heirloom_seedling',
      bough,
      4,
      0
    ),
  ],
});

const owlFork = story({
  id: 'wb_owl_stole_tuning_fork',
  title: '猫头鹰借走了音叉',
  tier: 'emergent_local',
  trigger: {
    regions: ['capital_emeraldbough_whitebirch'],
    repeatable: true,
    cooldownHours: 54,
    timeOfDay: ['dusk', 'night'],
  },
  cast: [
    actor(
      'liana',
      '莉亚娜',
      '琴台调音师',
      '耳朵尖得能听出半根琴弦受潮，唯独对长羽毛的小贼狠不下心。',
      'nearby',
      'bench',
      'c2_rc_class_luthier_bard'
    ),
  ],
  scenes: [
    scene(
      'lute_stand',
      'nearby',
      'c8_art_botanical_herbarium_tome',
      'dry',
      'pack_c8_artisan_crafts_music_and_alchemy',
      'prop'
    ),
    scene(
      'hollow_birch',
      'roadside',
      'c6_mnt_ash_feather_wood_owl',
      'dry',
      'pack_c6_wow_mounts_caravans_companions',
      'encounter'
    ),
  ],
  beats: [
    beat(
      'bench',
      'investigation',
      'lute_stand',
      'liana',
      '帮调音师莉亚娜寻找银音叉',
      '白桦王都晚间排练快开场了，调音师莉亚娜却捏着空绒布袋发愁——同一只灰羽林鸮连续三天黄昏准时俯冲下来，叼走了她的标准银音叉。',
      '谱架木栏上留着三道浅爪痕，还粘着半根灰白软羽。',
      '嘘，先别拍谱架！瞧见刚才掠过路灯那团灰影没？那是我的头号债主。连续三个黄昏，只要我刚把银音叉敲响，它就准时俯冲下来叼走！排练马上开场，快帮我听听它飞去哪棵桦树了？',
      [
        [
          'sneak_follow',
          '我借着暮色贴树影摸过去，看它叼去哪儿用。',
          'listen_tree',
          { type: 'skill', key: 'stealth', value: 2 },
          'clumsy_twig',
        ],
        ['walk_road', '顺着灰羽飘落的方向，直接去路边老桦树下找它。', 'owl_feast'],
      ]
    ),
    beat(
      'listen_tree',
      'discovery',
      'hollow_birch',
      'liana',
      '在空心桦树旁观察林鸮捕虫',
      '顺着羽毛摸到路边一棵老空心桦树旁。灰羽林鸮并没把银音叉藏进窝里，而是叼着叉柄往树结上磕响，借颤音把树皮缝里的甲虫震出来吃。',
      '银音叉贴在树皮裂缝边，每颤一下就有甲虫簌簌掉下来。',
      '天哪，快看它的动作——先叼着音叉往硬木结上磕一下，再按到空心树干上！标准音高的震动刚好把越冬甲虫从深缝里晃晕震出来。啄木鸟费半天劲凿树皮，这位倒好，直接改用声学开饭了！',
      [
        ['discuss_plan', '趁它吃得专心，我们商量怎么把银音叉换回来。', 'owl_feast'],
        ['invite_perch', '这么懂音准的林鸮可不多见，干脆请它回琴台打拍子。', 'end_duet'],
      ]
    ),
    beat(
      'clumsy_twig',
      'dialogue',
      'hollow_birch',
      'liana',
      '查看掉进树洞的银音叉',
      '摸近老桦树时不小心踩断了一根干枝，灰羽林鸮吓得爪子一滑，银音叉当啷砸进空心树洞，反倒震出一串乱蹦的树皮甲虫。',
      '空心树干嗡嗡回响，好几只肥甲虫正晕头转向往外爬。',
      '轻点踩呀！不过……咦？音叉掉进树洞那一下，怎么震出来这么多藏在树皮里的甲虫？你看那小家伙，连我们也顾不上怕，正低头大口开饭呢！合着它抢我的纯银音叉，是拿来当开饭铃使？',
      [
        ['wait_meal', '等它吃完这顿晚饭，我们再决定怎么取回音叉。', 'owl_feast'],
        ['quick_swap', '趁它顾着啄甲虫，拿你包里的旧铜叉把银叉换出来。', 'end_swap'],
      ]
    ),
    beat(
      'owl_feast',
      'choice',
      'hollow_birch',
      'liana',
      '决定怎样从林鸮爪下取回音叉',
      '路边空心桦树上，灰羽林鸮正借着银音叉的震动捕食树皮甲虫。莉亚娜急着赶回琴台排练，但硬抢恐怕会让这只夜猎手明晚继续光顾。',
      '林鸮歪过脑袋盯住我们，一只爪子还牢牢按在银叉柄上。',
      '原来它是借音叉震甲虫当晚饭！可它爪子还扣着叉柄不撒手呢。我包里倒有支音高偏半度的黄铜旧叉能留给它；也可以请巡林队在虫害桦树上挂木音簧，或者……干脆带它回琴台蹭饭？',
      [
        ['swap_brass', '把黄铜旧叉卡在树洞口给它专用，换回你的银音叉。', 'end_swap'],
        ['bring_stage', '用肉条哄它回琴台梁上落脚，排练前请它敲第一声定音。', 'end_duet'],
        ['hang_reeds', '找巡林队给虫害桦树挂上共振木簧，替林鸮备好餐具。', 'end_guard'],
      ]
    ),
  ],
  endings: [
    ending(
      'end_swap',
      '它试着磕了一下黄铜叉——哈，震出来的甲虫一样肥！银叉到手，总算赶得上开场了！',
      '老桦树洞口多了一支黄铜音叉。每到黄昏树林里就传出清脆叮咚声，琴台再没丢过家伙。',
      'rew_app_t2_whitebirch_dyed_shawl',
      bough,
      3
    ),
    ending(
      'end_duet',
      '慢点飞，谱架给你留了横杆！各位乐手别愣着，今晚第一声标准音归这位灰羽首席敲！',
      '灰羽林鸮成了白桦琴台的常驻报时员。每晚排练开场前，它都会准时敲响银音叉讨肉条。',
      'rew_afx_t2_shallow_stride',
      bough,
      4
    ),
    ending(
      'end_guard',
      '归还银叉，成交！巡林队要是知道林鸮能替他们清树皮虫，保准恨不得多挂二十副木簧。',
      '林道两侧挂起了风吹即响的捕虫木簧。越冬甲虫大减，莉亚娜也保住了全套调音器。',
      'rew_wpn_t2_marsh_reed_glaive',
      bough,
      4
    ),
  ],
});

const vineBridge = story({
  id: 'wb_bridge_wont_uncurl',
  title: '藤桥今天闹脾气',
  tier: 'rare_chain',
  probability: 0.75,
  trigger: {
    regions: ['capital_emeraldbough_whitebirch'],
    timeOfDay: ['dawn', 'day'],
  },
  cast: [
    actor(
      'kaelan',
      '凯兰',
      '藤桥养护员',
      '每天清晨跟活木桥唠嗑，坚称每根老藤都有起床气。',
      'roadside',
      'curled',
      'c2_rc_race_wood_elf'
    ),
  ],
  scenes: [
    scene(
      'bridge_head',
      'roadside',
      'c10_rdw_birch_carved_zigzag_bridge',
      'dry',
      'pack_c10_roads_bridges_and_waystations',
      'prop'
    ),
    scene(
      'mead_jug',
      'nearby',
      'c2_dish_flagon_emeraldbough_elderflower_mead',
      'dry',
      'pack_c2_culinary_tableware_feasts',
      'clue'
    ),
  ],
  beats: [
    beat(
      'curled',
      'investigation',
      'bridge_head',
      'kaelan',
      '去桥头找凯兰查看卷起的活藤桥',
      '白桦王都清晨的活木藤桥忽然像握紧的拳头一样卷成一团，送果蔬的推车全堵在岸边。养护员凯兰趴在桥桩旁拍打主藤，急得满头露水。',
      '粗藤盘得密不透风，桥根湿泥里飘出一股浓重的烟熏苦麦味。',
      '别催别催，它越听吵闹卷得越紧！我养了这座活藤桥十二年，顶多冬天赖会儿床，哪像今天缩成个刺猬球？怪了，桥根底下怎么一股烟熏火燎的苦味……冒险者，帮我查查泥里洒了什么？',
      [
        ['dig_mud', '我蹲下去翻开桥根湿泥，看看昨晚到底洒了什么。', 'sniff_roots'],
        [
          'guess_ale',
          '这股烟熏苦味像矮人泥煤麦酒，快取甜花蜜来冲淡！',
          'mix_nectar',
          { type: 'skill', key: 'nature', value: 3 },
          'pry_fail',
        ],
      ]
    ),
    beat(
      'pry_fail',
      'dialogue',
      'bridge_head',
      'kaelan',
      '帮凯兰解开缠住靴子的藤梢',
      '没认准主根位置，刚碰了碰侧须，闹脾气的活藤就卷住凯兰的靴子轻轻一扯，倒把埋在泥里的半块矮人酒桶塞翻了出来。',
      '木塞上烙着铜砧麦酒戳记，苦酒味呛得藤尖直往后缩。',
      '哎哟喂，松嘴松嘴，我可没往你根上倒苦酒！瞧这枚木塞——准是昨晚赶夜路的矮人酒商颠漏了泥煤麦酒。活藤最喜甜厌苦，喝了一肚子苦麦汁，正跟醉汉赌气呢！',
      [
        ['check_roots', '先把木塞捡走，看看主根吃进去了多少苦酒。', 'sniff_roots'],
        ['fetch_sweet', '既然它嫌苦，我们快去找接骨木花蜜给它漱漱口。', 'mix_nectar'],
      ]
    ),
    beat(
      'sniff_roots',
      'discovery',
      'bridge_head',
      'kaelan',
      '查清活藤桥缩成一团的缘由',
      '桥根泥坑里嵌着半截矮人酒桶木塞和一滩黑麦酒渍。喜甜厌苦的活藤吸了满口泥煤苦麦酒，整条主脉都在抽筋似地往回缩。',
      '湿泥里的须根皱成小团，一碰甜露水珠却立刻舒展开半寸。',
      '破案了！矮人酒商昨晚洒了半桶泥煤麦酒，这老藤平时喝惯了晨露，猛灌一口苦酒，直接给我们摆脸色罢工了。光浇清水冲得太慢，岸边商贩的鲜果怕要晒蔫——得配点猛药哄它！',
      [
        ['brew_wash', '去旁边棚子调一壶花蜜露，试试能不能一次哄开它。', 'mix_nectar'],
        ['direct_plan', '先拿现有的接骨木花蜜救场，再商量往后怎么防苦酒。', 'bridge_choice'],
      ]
    ),
    beat(
      'mix_nectar',
      'craft',
      'mead_jug',
      'kaelan',
      '与凯兰调配舒展活藤的新养护露',
      '我们在岸边借来半壶接骨木花蜜酒底，兑进果园常用的双果嫁接露。刚往桥根浇了半勺，原本死死攥紧的桥面竟咔哒一声弹开了三尺。',
      '花蜜混着果露泛起金泡，藤皮一沾就发出舒坦的轻响。',
      '神了！接骨木花蜜一撞上双果嫁接露，老藤伸懒腰比平时快了十倍不止，连去年冻僵的老节眼都舒展开了！这新方子要是传开，全王都的活木桥冬天都不怕缩头。接下来怎么安排好？',
      [
        ['weigh_options', '桥先放平通车，新方子和过桥规矩我们细聊。', 'bridge_choice'],
        ['publish_now', '赶紧把新养护方抄给各处桥头，让早市商车先跑起来。', 'end_formula'],
      ]
    ),
    beat(
      'bridge_choice',
      'choice',
      'mead_jug',
      'kaelan',
      '决定活藤桥养护新方的用法',
      '接骨木花蜜兑果露让闹脾气的活藤桥一秒舒展。岸边商车正排着队等放行，凯兰盘算着怎么避免往后再有苦酒把桥惹毛。',
      '主藤彻底铺平在河面上，藤梢还意犹未尽地朝蜜酒壶勾了勾。',
      '听听这动静，铺得比木匠刨出来的还平！现在商车能过了，不过往后运麦酒的车队还多着呢：是把这套秒开新方公开给林盟各桥，还是立个酒商留甜饮的过桥规矩，或者干脆给桥根嫁接甜果枝？',
      [
        ['open_recipe', '把花蜜果露新方公开给所有养护员，早市从此不堵车。', 'end_formula'],
        ['sweet_toll', '立块木牌，凡是运烈酒过桥的车队都得留半杯甜果汁。', 'end_toll_mead'],
        ['graft_shoot', '直接把双果甜枝嫁接在主根旁，让活藤自己解苦味。', 'end_graft'],
      ]
    ),
  ],
  endings: [
    ending(
      'end_formula',
      '通车咯！推果车的老兄先走，运麦酒的垫后！这套花蜜快醒方，我这就抄给全城桥头！',
      '秒醒养护方传遍白桦王都。活藤桥清晨再没赖过床，早市鲜果损耗大减，市价也跟着稳了。',
      'rew_skl_t3_orchard_dual_grafting',
      bough,
      6,
      -0.03
    ),
    ending(
      'end_toll_mead',
      '就这么办！木牌写大点——惹藤桥生气者，罚请它喝接骨木花蜜一杯！',
      '桥头多了一只专用喂甜木碗。过路酒商总会顺手倒半杯果蜜，运费微涨，藤桥却天天精神抖擞。',
      'rew_app_t2_whitebirch_dyed_shawl',
      bough,
      3,
      0.02
    ),
    ending(
      'end_graft',
      '手真巧！甜果枝一接活，往后就算矮人把整桶苦麦酒扣上来，它也能自己拿甜汁压下去！',
      '桥根长出了结蜜果的伴生枝。商队过河畅通无阻，连雨天走上活藤桥面都不再打滑。',
      'rew_afx_t2_shallow_stride',
      bough,
      5,
      -0.04
    ),
  ],
});

const silentRidge = story({
  id: 'wb_silent_cicada_ring',
  title: '林子突然不响了',
  tier: 'rare_chain',
  probability: 0.65,
  trigger: {
    regions: ['wilderness'],
    biomes: ['forest', 'rolling_hills'],
    worldStatePredicates: [{ key: 'migration', op: 'gte', value: 1 }],
  },
  cast: [
    actor(
      'silvie',
      '希尔薇',
      '博物巡林客',
      '随身带着炭笔和标本夹，越是反常的林间怪事越能让她眼睛发亮。',
      'roadside',
      'hush_step',
      'c2_rc_class_bough_ranger'
    ),
  ],
  scenes: [
    scene(
      'quiet_verge',
      'roadside',
      'c6_mhe_prism_beetle',
      'dry',
      'pack_c6_mh_monster_ecology_parts',
      'encounter'
    ),
    scene(
      'molt_root',
      'nearby',
      'c6_mhe_part_prism_beetle',
      'dry',
      'pack_c6_mh_monster_ecology_parts',
      'clue'
    ),
  ],
  beats: [
    beat(
      'hush_step',
      'investigation',
      'quiet_verge',
      'silvie',
      '在寂静林道旁听希尔薇说明情况',
      '踏入这片白桦坡地时，方圆百步忽然听不见半点虫鸣鸟叫。博物巡林客希尔薇在路边拦住我，指了指头顶——林鸟明明还在张嘴，却没声响传出来。',
      '脚踩枯叶明明折断了，耳边却像隔着一层厚绒布。',
      '停步，屏息听两秒……发觉没有？方圆百步没半声蝉鸣，可头顶灰雀明明还在抖嗓子啄果子！要是有凶兽，鸟早吓飞了。前面老树根底下有东西在吞回声，敢跟我摸过去瞧个究竟吗？',
      [
        ['circle_side', '鸟儿没逃就不是猛兽。我们绕到树根侧面趴下细看。', 'shell_echo'],
        ['tap_bark', '我拿刀柄轻轻叩两下树干，试探声音往哪个洞里钻了。', 'hum_startle'],
      ]
    ),
    beat(
      'shell_echo',
      'discovery',
      'molt_root',
      'silvie',
      '观察树根下正在蜕壳的棱晶甲虫',
      '老树根下并无凶兽，只有一只迁徙途中的棱晶甲虫刚褪下旧壳。新凝结的半透明空壳布满蜂窝棱腔，像一面吸音镜把整片林子的动静全兜了进去。',
      '半透明甲壳内壁微微颤动，隐约锁着细碎的鸟鸣与风声。',
      '快看，是迁徙季的棱晶甲虫在蜕壳！它刚凝硬的半透明旧壳里全是六角空腔，正好把周遭声波全吸进肚子里，省得蜕皮软弱时被天敌听见动静。这手活命绝活够我写三页笔记了！',
      [
        ['wait_molt', '等它爬进树荫晾干新甲，我们再商量怎么处置空壳。', 'molt_choice'],
        [
          'chisel_trim',
          '我带了铁凿，能不伤树根把整具吸音旧壳完整起出来。',
          'end_case',
          { type: 'item', key: 'chisel', value: 1 },
          'hum_startle',
        ],
      ]
    ),
    beat(
      'hum_startle',
      'dialogue',
      'molt_root',
      'silvie',
      '听棱晶空壳吐出积攒的林间回声',
      '树根刚受了一记轻震，底下那具半透明甲虫蜕壳忽然嗡地一颤，把方才攒了半天的蝉鸣、鸟叫和脚步声一股脑儿全倒了出来。',
      '空壳裂开一道细缝，清脆鸟啼像开闸似的从棱腔里涌出。',
      '噗——听见刚才那串动静没？蝉鸣、鸟叫，连我刚嘘你的那声都一块儿从壳里蹦出来了！那是迁徙棱晶甲虫褪下的吸音旧壳。正主已经钻进草丛溜远了，倒把这件宝贝空壳留给了我们。',
      [
        ['inspect_shell', '难怪刚才一点声音都没有，看看这具空壳怎么处理吧。', 'molt_choice'],
        ['leave_den', '既然它自带消音本事，不如留在树根下给夜行小兽挡风。', 'end_hollow'],
      ]
    ),
    beat(
      'molt_choice',
      'choice',
      'molt_root',
      'silvie',
      '决定如何处置棱晶甲虫的吸音旧壳',
      '蜕完壳的棱晶甲虫已经钻进落叶层继续迁徙，只留下树根下那具半透明吸音旧壳。四周蝉鸣正一点点重新响起来。',
      '风掠过半透明棱壳边缘，周遭杂音便立刻矮下去半截。',
      '甲虫大爷换完新衣裳走远了，这具吸音旧壳可难得一见。带回营地装进标本匣，能让巡林队少闹几次凶兽虚惊；留在树洞能给怕吵的幼兽当静窝；或者拆两片挂路口当消音风铃？',
      [
        ['pack_specimen', '完整收进你的博物标本匣，免得巡林队误当成凶兽出没。', 'end_case'],
        ['keep_shelter', '垫稳在树根洞口，留给迁徙季受惊的小兽当安静歇脚窝。', 'end_hollow'],
        ['road_marker', '分两片挂在林道路标上，提醒过路商队此处有甲虫迁徙。', 'end_chime'],
      ]
    ),
  ],
  endings: [
    ending(
      'end_case',
      '漂亮，连腹甲那排吸音细孔都完好无损！下回新兵再喊林子闹鬼，我就拿这匣子扣他耳朵上。',
      '希尔薇补全了棱晶甲虫迁徙图鉴。巡林队学会了辨认静音带，不再胡乱封锁山道。',
      'rew_wpn_t2_marsh_reed_glaive',
      bough,
      6
    ),
    ending(
      'end_hollow',
      '摆这个角度刚好挡风。嘘——瞧草丛里那两只竖耳朵的松鼠，已经准备拎包入住了。',
      '吸音空壳留在了老树根下。迁徙季过路的林间小兽常躲在壳后歇脚，周边鸟鸣愈发清亮。',
      'rew_afx_t2_shallow_stride',
      bough,
      5
    ),
    ending(
      'end_chime',
      '不响的风铃才叫稀奇！商队远远听见风声变轻，就知道该放慢车轮给甲虫让道了。',
      '林道路口多了两片半透明棱晶挂牌。过往车马一进静音圈便自觉收声慢行，少有惊扰。',
      'rew_app_t2_whitebirch_dyed_shawl',
      bough,
      4
    ),
  ],
});

export default {
  id: 'whitebirch_grove_pack04',
  version: 1,
  quests: [antlerMush, owlFork, vineBridge, silentRidge],
};
