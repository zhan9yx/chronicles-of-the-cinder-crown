import { actor, beat, ending, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const morningstar = 'kingdom_morningstar';
const greyharbor = 'kingdom_greyharbor_south';
const emeraldbough = 'concord_emerald_bough';
const copperanvil = 'commonwealth_copperanvil';

const yakReceipt = story({
  id: 'cv_yak_signed_receipt',
  title: '驮牛先摁了手印',
  tier: 'emergent_local',
  trigger: {
    regions: ['wilderness', 'capital_morningstar_dawncrest'],
    repeatable: true,
    cooldownHours: 48,
    worldStatePredicates: [{ key: 'routeDisruption', op: 'gte', value: 1 }],
  },
  cast: [
    actor(
      'benjamin',
      '本杰明',
      '香料篷车行商',
      '算账比雨点还密，唯独对自家那头馋嘴驮牛一点脾气都没有。',
      'roadside',
      'shelter',
      'c2_rc_race_morningstar_human'
    ),
    actor(
      'marcus',
      '马库斯',
      '高地货运押车人',
      '嗓门能盖过闷雷，只要闻见黑胡椒粉末就会连打三个喷嚏。',
      'nearby',
      'dispute',
      'c2_rc_race_copperanvil_shield_dwarf'
    ),
  ],
  scenes: [
    scene('pavilion', 'roadside', 'c10_rdw_highway_relay_pavilion', 'dry', 'pack_c10_roads_bridges_and_waystations', 'prop'),
    scene('yak', 'roadside', 'c6_mnt_highland_pack_yak', 'dry', 'pack_c6_wow_mounts_caravans_companions', 'encounter'),
    scene('crates', 'nearby', 'c6_mnt_merchant_four_wheel_wagon', 'dry', 'pack_c6_wow_mounts_caravans_companions', 'prop'),
  ],
  beats: [
    beat(
      'shelter',
      'investigation',
      'pavilion',
      'benjamin',
      '查看驿亭里被踩花的羊皮货单',
      '大雨冲坏了驿道，两支香料商队挤进同一座路边驿亭避雨。行商本杰明举着半张带蹄印的羊皮货单，拉我评理那桶黑胡椒该归谁。',
      '未干的红火漆被牛蹄踩成了一朵厚实的圆花，边缘还粘着嚼碎的羊皮纸毛边。',
      '先别抖斗篷上的雨水，冒险者，快过来帮我作个证！驿道塌了半边，两辆篷车挤进这小亭子，结果领头那头高地驮牛一口嚼了半张货单，还在红火漆上结结实实踩了个蹄印！对面马库斯非说这桶上等黑胡椒归他，你给评评理！',
      [
        ['mouth', '我先去撬开牛嘴瞧瞧，看残纸上的墨迹还在不在。', 'chew', { type: 'skill', key: 'perception', value: 2 }, 'lick'],
        ['wagon', '单子没法看了，我去旁边货车那儿听马库斯怎么说。', 'dispute'],
      ]
    ),
    beat(
      'chew',
      'discovery',
      'yak',
      'benjamin',
      '检查高地驮牛嘴边的残纸碎角',
      '我在驮牛齿缝里找着了带双星记号的纸角，牛蹄缝还沾着对面篷车的粗岩盐。原来这桶黑胡椒本是两家过泥坡前拼装合运的干货。',
      '牛胡须上挂着湿漉漉的羊皮纸角，隐约能辨出并排两枚墨印和“合装避潮”四个小字。',
      '好眼力！慢点掏，别让它把你皮手套也顺嘴嚼了……咦，“合装避潮”？我想起来了，昨夜过烂泥坡前，两家各匀了半袋黑胡椒塞进这只橡木桶防潮！啧，马库斯那粗人八成也把拼桶这茬忘光了，走，找他对账去。',
      [
        ['confront', '拿着残纸角去找马库斯，当面把拼桶账算清楚。', 'dispute'],
        ['broker', '既然本就是一人一半，由我作保当场拆桶平分赶早市。', 'split_even'],
      ]
    ),
    beat(
      'lick',
      'dialogue',
      'yak',
      'benjamin',
      '跟上打完胡椒喷嚏的高地驮牛',
      '没等我看清残纸，驮牛一个胡椒喷嚏把纸角彻底咽进了肚，还顺舌舔湿了我的衣袖，晃着犄角往马库斯的货车旁蹭了过去。',
      '驮牛鼻孔喷出一小团辛辣的黑胡椒细末，得意地吧唧两下嘴，把最后一点证据咽了下去。',
      '阿嚏——哎哟，它把最后半截字也咽下肚了！擦擦袖子吧朋友，这头牛平时除了盐砖什么都不舔，准是你斗篷上沾了雨水咸味。咦，等等，它怎么往马库斯的车辕底下钻？难道这大家伙自己认得木桶是谁绑的？',
      [
        ['follow_yak', '跟过去看看驮牛到底在马库斯车底下拱什么。', 'dispute'],
        ['accept_seal', '既然货单进了牛肚，劝本杰明干脆按牛蹄印认账平分。', 'split_even'],
      ]
    ),
    beat(
      'dispute',
      'choice',
      'crates',
      'marcus',
      '在篷车旁替两支商队裁定黑胡椒归属',
      '押车人马库斯被胡椒味呛得直揉鼻子。货单已经毁在驮牛嘴里，晨冠城的旅店厨房正等香料下锅，得尽快帮两家定个章程。',
      '木桶铁箍上同时拴着晨星红绳与铜砧麻绳，两种绳结死死咬在同一道铁扣里。',
      '阿嚏！别提那头馋牛了，我靴子后跟现在还粘着它的口水！这桶黑胡椒封口拴着我的麻绳，本杰明偏说桶底烙着他的商号。大雨把路堵成这样，城里炖肉馆子正等香料救急呢——冒险者，你说这桶抢手货怎么分？',
      [
        ['halve', '桶箍上拴着两家的绳，当场拆封一人一半，谁也别耽误赶路。', 'split_even'],
        ['persuade_joint', '保留牛蹄印当联名火漆印，进城合摆一摊卖避雨胡椒，省得互相压价。', 'hoof_brand', { type: 'skill', key: 'persuasion', value: 2 }, 'bidding_war'],
        ['repair_road', '谁肯先掏银币垫石修通亭外那段烂泥坡，整桶胡椒就归谁先拉走。', 'bidding_war'],
      ]
    ),
  ],
  endings: [
    ending(
      'split_even',
      '行吧，我的麻绳他的桶，算扯平了！本杰明，拿小秤来，谁多舀一勺谁今晚喂牛！',
      '两支商队在驿亭里平分了黑胡椒，趁雨歇赶进晨冠城。旅店热汤恢复供应，城内香料价码很快平复下来。',
      'rew_skl_t2_dry_cure_caravan_provisions',
      morningstar,
      4,
      -0.08
    ),
    ending(
      'hoof_brand',
      '牛蹄火漆印？哈哈，阿嚏——亏你想得出！走，进城先把那头驮牛牵去摊子前当活招牌！',
      '盖着红火漆牛蹄印的小罐黑胡椒成了晨冠城的新奇俏货，两家商队合租货摊，顺带稳住了沿线干货行情。',
      'rew_ttl_t2_mill_accord_mediator',
      morningstar,
      6,
      -0.05,
      'yak_hoof_brand'
    ),
    ending(
      'bidding_war',
      '修路就修路，我车上正好备着垫道碎石！本杰明你瞧好吧，头一锅胡椒炖肉的银币我赚定了！',
      '马库斯垫石修通泥坡抢先拉走了整桶黑胡椒。驿道虽通了半边，头批香料还是在城门口卖出了紧俏高价。',
      'rew_lif_t0_stone_hearth_sourdough',
      morningstar,
      2,
      0.07
    ),
  ],
});

const pepperWood = story({
  id: 'cv_pepper_or_firewood',
  title: '买柴火送胡椒',
  tier: 'emergent_local',
  trigger: {
    regions: ['hub_grand_freeport', 'capital_morningstar_dawncrest'],
    repeatable: true,
    cooldownHours: 60,
    worldStatePredicates: [{ key: 'tradeShortage', op: 'gte', value: 1 }],
  },
  cast: [
    actor(
      'lottie',
      '洛蒂',
      '半身人行商',
      '站在空木箱上还没货堆高，偏能把集市条例背得比稽查员还熟。',
      'roadside',
      'bundle',
      'c2_rc_race_rivervale_lightfoot_halfling'
    ),
    actor(
      'conrad',
      '康拉德',
      '市集稽查员',
      '板着脸查账时连海鸥都绕道飞，一闻见浓汤香味脚步就挪不动了。',
      'nearby',
      'burn',
      'c2_rc_race_morningstar_human'
    ),
  ],
  scenes: [
    scene('stall', 'roadside', 'c10_rdw_peddler_awning_pack_stall', 'dry', 'pack_c10_roads_bridges_and_waystations', 'prop'),
    scene('stack', 'nearby', 'c10_urb_roped_cargo_crate_pile', 'dry', 'pack_c10_urban_streets_lanterns_and_clutter', 'prop'),
  ],
  beats: [
    beat(
      'bundle',
      'investigation',
      'stall',
      'lottie',
      '查看洛蒂摊位上的雪松劈柴与赠品袋',
      '集市货物紧缺限价，半身人行商洛蒂靠“两枚银币买雪松劈柴白送小袋胡椒”绕开限价牌。冷面稽查员康拉德正往这边走，她急忙拉我帮腔。',
      '每捆雪松劈柴都截得长短齐整，麻绳活结底下晃荡着一只塞得鼓鼓囊囊的粗布胡椒袋。',
      '走过路过瞧一瞧，普通雪松劈柴两枚银币一捆，买柴白送小布袋胡椒咯！嘘——冒险者先别走，帮我挡半步！行会把胡椒限价压得连草料钱都不够，可没规定卖劈柴不准搭赠品呀。糟了，康拉德拎着火折子过来了！',
      [
        ['hide_big', '趁康拉德还没走近，我悄悄把最显眼的大号胡椒袋塞进柴堆底。', 'tuck', { type: 'skill', key: 'stealth', value: 2 }, 'spill'],
        ['face_him', '大大方方迎上去，陪康拉德到货堆边验看劈柴成色。', 'burn'],
      ]
    ),
    beat(
      'tuck',
      'dialogue',
      'stall',
      'lottie',
      '听洛蒂说明康拉德腰间锡杯的来历',
      '我顺手把大号胡椒袋藏进了松脂柴堆底。洛蒂小声提醒我，稽查员康拉德腰上挂着空锡杯，巡完早集八成还没喝上热汤。',
      '雪松木断面渗出清香的松脂味，恰好盖住了底下几袋整粒胡椒的辛辣气息。',
      '手脚真麻利！剩下的都是正经耐烧的雪松木，配的也是两勺炖汤量的小香袋。瞧见康拉德腰里那只磕瘪的锡杯没？他巡完早集准要去喝鱼汤，偏偏今天汤铺缺胡椒没开锅——待会儿他要点柴试火，咱们就顺水推舟！',
      [
        ['go_test', '去货堆边陪康拉德试火，顺便提议架锅熬汤。', 'burn'],
        ['pack_kitchen', '趁还没开罚单，劝她直接按燃料加调料平价直供集市汤铺。', 'soup_deal'],
      ]
    ),
    beat(
      'spill',
      'dialogue',
      'stall',
      'lottie',
      '捡起滚到稽查员脚边的胡椒布袋',
      '我手滑拽开了麻绳活结，胡椒布袋一路滚到康拉德靴尖前。这位冷面稽查员还没来得及念条文，先被呛得结结实实打了个大喷嚏。',
      '粗布袋口散出几粒饱满乌黑的胡椒籽，在石板路上骨碌碌转了两圈才停住。',
      '哎呀，那根麻绳是我系了活结方便客人拎的！完了完了，袋子正好停在康拉德靴子尖上……噗，你看他憋喷嚏憋得胡须都翘起来了！别慌，他还没掏罚单，快随我去货堆那边搭句话，就说这是驱潮熏香柴！',
      [
        ['join_check', '陪洛蒂去货堆边接受验火，看看康拉德打算怎么判。', 'burn'],
        ['split_tags', '劝洛蒂干脆把劈柴和胡椒拆开明码标价，别跟稽查硬顶。', 'strict_cap'],
      ]
    ),
    beat(
      'burn',
      'choice',
      'stack',
      'conrad',
      '作为见证人回应康拉德的当场试火',
      '康拉德在货堆旁打着火折子，非要当场点一根雪松柴验明正身。要是算违规搭售就得扣货补税，得帮两边找个说得通的解法。',
      '雪松木条一碰火苗就噼啪作响，飘出一股既适合烤面包又适合煨浓汤的清冽松香。',
      '咳……刚才那是海风吹的，不是被胡椒呛的。冒险者，你来当见证人：按市集条例，两枚银币一捆的劈柴必须真能生火取暖，否则就按哄抬香料罚没。火折子在这儿，点一根瞧瞧——它烧起来算劈柴，还是算香料？',
      [
        ['cook_soup', '光烧空柴哪验得出火力？借旁边汤锅煨一锅胡椒热汤，耐不耐烧一尝便知。', 'soup_deal', { type: 'skill', key: 'persuasion', value: 2 }, 'strict_cap'],
        ['by_statute', '柴是好柴，搭售确实擦边。让洛蒂拆开按限价牌零售，免掉罚金就算两清。', 'strict_cap'],
        ['roast_wood', '这雪松木火力旺还带果木香，本就是烤肉熏柴，配半袋胡椒当烤料正合适！', 'luxury_bundle'],
      ]
    ),
  ],
  endings: [
    ending(
      'soup_deal',
      '咳……我只是依规验火，再盛半杯也不是不行。洛蒂，去把这套炖汤柴火包登记成熟食铺专供！',
      '康拉德喝干了整杯胡椒热汤，准许洛蒂按炖汤燃料包平价直供街边食肆。热汤摊重新开锅，市集香料紧缺随之缓解。',
      'rew_skl_t2_dry_cure_caravan_provisions',
      greyharbor,
      5,
      -0.1
    ),
    ending(
      'strict_cap',
      '总算有个懂规矩的。洛蒂，把麻绳全解开，劈柴归柴市，胡椒挂限价牌——少一勺我明早还来称！',
      '洛蒂不情不愿地拆散货捆按限价出清了存货。街坊抢到了便宜胡椒，外地行商听说查得紧，暂时放慢了进城卸货。',
      'rew_lif_t0_stone_hearth_sourdough',
      greyharbor,
      3,
      0.06
    ),
    ending(
      'luxury_bundle',
      '熏肉专用柴？翻遍税册还真没禁止这一条……行，补缴两枚摊位印花，下不为例！',
      '洛蒂顺势挂出大厨熏烤雪松礼捆招牌，引来不少酒馆争相采购。这招很快被同行学去，市面上的散装香料反倒更紧俏了。',
      'rew_ttl_t2_mill_accord_mediator',
      greyharbor,
      -2,
      0.12
    ),
  ],
});

const ferryPlank = story({
  id: 'cv_ferry_plank_auction',
  title: '最后一块渡板',
  tier: 'rare_chain',
  probability: 0.76,
  trigger: {
    regions: ['wilderness'],
    worldStatePredicates: [{ key: 'routeDisruption', op: 'gte', value: 1 }],
  },
  cast: [
    actor(
      'hanna',
      '汉娜',
      '溪谷渡口管桥人',
      '随身带着量水深的木刻尺，跟溪里小动物说话比跟赶车人还客气。',
      'roadside',
      'flood',
      'c2_rc_race_diplomat_half_elf'
    ),
  ],
  scenes: [
    scene('stepping', 'roadside', 'c10_rdw_ford_stepping_stone_bridge', 'dry', 'pack_c10_roads_bridges_and_waystations', 'prop'),
    scene('beavers', 'nearby', 'c10_amb_brook_little_beaver', 'dry', 'pack_c10_ambient_wildlife_and_critters', 'encounter'),
  ],
  beats: [
    beat(
      'flood',
      'discovery',
      'stepping',
      'hanna',
      '在溪谷渡口听汉娜讲述渡板去向',
      '山洪退去后，盖着路政钢印的厚橡木渡板没被冲走，反倒被上游一窝溪流小河狸拖去筑成了弧形水坝，把湍急深流拦成了平整浅滩。',
      '浅滩卵石露出了水面，岸边湿泥里除了宽平的木板拖痕，还留着一串带蹼的小脚印。',
      '真不知该哭还是该笑，冒险者！昨晚山洪暴发，我还庆幸公家那块厚橡木渡板没被冲跑，结果天一亮，上游那窝小河狸居然齐心协力把它拖去筑了座弧形坝！更绝的是，这一拦反倒把急流变成了车轮能稳稳碾过去的平整浅滩！',
      [
        ['inspect_weir', '走，去上游河狸坝跟前瞧瞧那块渡板卡得牢不牢。', 'dam'],
        ['settle_fast', '岸边篷车都等着过溪，直接去坝旁商量拆坝还是留滩。', 'decide'],
      ]
    ),
    beat(
      'dam',
      'investigation',
      'beavers',
      'hanna',
      '到上游查看小河狸筑起的拦水坝',
      '厚橡木渡板斜卡在弧形木坝正中央，带钢印的那头还被糊上了河泥。几只圆滚滚的溪流小河狸正叼着柳枝加固分水口。',
      '路政钢印露出半截纹章，周围塞满了削尖的桦木枝与鹅卵石，溪水顺着木纹均匀漫过。',
      '嘘，瞧见领头那只胖家伙没？它把钢印渡板斜卡在坝心当分水梁，比巡路工匠拿水准仪测的还稳！可月底路政稽查要来核验钢印木料，少一块就得扣我半年薪水……你要不要凑近摸摸坝底结构，看动了木板会不会塌？',
      [
        ['coax_beaver', '我递两根鲜嫩柳条安抚领头河狸，顺手探清坝底承重。', 'decide', { type: 'skill', key: 'nature', value: 2 }, 'splash'],
        ['pry_plank', '趁河狸还没糊满新泥，直接把钢印渡板抽出来扛回旧桥。', 'pull_plank'],
      ]
    ),
    beat(
      'splash',
      'dialogue',
      'beavers',
      'hanna',
      '擦干水花并捡起河狸丢来的溪鱼',
      '我递柳条的手势大概像抢地盘，领头小河狸一记扁尾巴拍起大片水花，浇湿了汉娜的巡桥簿，还往岸上甩了一条肥溪鱼当买路钱。',
      '巡桥簿封皮湿透了，草丛边躺着一条刚捞上来的活溪鱼，鱼尾还在啪啪拍打鹅卵石。',
      '噗哈哈——快擦擦脸吧！这小祖宗平时脾气挺温和，只有嫌别人递的柳枝不够嫩才拍尾巴泼水！哟，你瞧脚底下，它居然叼了条肥溪鱼丢上岸，这是打算拿鲜鱼抵那块橡木渡板的租金呢。怎么说，收不收人家的买路鱼？',
      [
        ['accept_fish', '连租金都交上门了，咱们认真商量个护坝通车的法子。', 'decide'],
        ['still_pull', '鱼归它自己留着，钢印渡板还是得拆回去按规矩铺桥。', 'pull_plank'],
      ]
    ),
    beat(
      'decide',
      'choice',
      'beavers',
      'hanna',
      '替汉娜决定橡木渡板与河狸坝的去留',
      '河狸坝把深流稳稳压成了宽阔卵石浅滩，几支运货商队已经停在岸边张望。是拆坝取板修窄桥，还是留鱼护坝改走新浅滩，得拿个主意了。',
      '下游卵石滩水深刚没过靴背，四轮重车并排碾过去也不会陷轴，比原先独木窄桥宽敞得多。',
      '岸上那两支拉干货的商队已经在催了。要是硬拆渡板修旧桥，重车还得卸半车货分批推过去；要是留着河狸坝改走新浅滩，四轮重车不用卸货就能稳稳碾过溪，就是月底查钢印时我得想词儿应付稽查。冒险者，你帮我拍个板？',
      [
        ['keep_dam', '给河狸留几条鱼护坝，立块新路标，引导重车直接走平整浅滩。', 'beaver_ford'],
        ['swap_log', '砍两根粗松木慢慢替出钢印渡板，旧印备查、新浅滩照走。', 'timber_swap'],
        ['dismantle', '公家木料不能少，拆坝取回渡板装回旧桥，按老规矩放行。', 'pull_plank'],
      ]
    ),
  ],
  endings: [
    ending(
      'beaver_ford',
      '就这么办！路政稽查月底敢挑刺，我就请他脱靴子自己量量水深，顺便请小坝主拍他一脸水！',
      '新浅滩让四轮重车无需卸货便能顺畅过溪，沿线运费便宜了一成。过路车夫路过时总会往水湾里抛两根嫩柳条当过桥礼。',
      'rew_afx_t2_shallow_stride',
      emeraldbough,
      6,
      -0.14,
      'beaver_shallow_ford'
    ),
    ending(
      'timber_swap',
      '松木塞进去了……嘘，领头那只闻了闻松脂，居然拿泥巴帮咱们抹平了缝！这手艺真神了！',
      '我们用粗松木换回钢印渡板挂在亭里备查，河狸坝也保住了平缓浅滩。渡口车马畅通无阻，溪谷两岸的补给价码稳步回落。',
      'rew_rel_t1_ferryman_oilskin_boots',
      emeraldbough,
      4,
      -0.07
    ),
    ending(
      'pull_plank',
      '慢点拽——哗啦！唉，水头又急起来了。对不住啊小家伙们，今晚我多撒两把嫩树皮赔罪。',
      '钢印渡板装回了旧石墩，溪水恢复湍急，重车只得排队拆箱过窄桥。耽搁的货期让下游营地的干货价码又贵了几枚银币。',
      'rew_skl_t1_river_channel_masonry',
      emeraldbough,
      -3,
      0.09
    ),
  ],
});

const heavyJars = story({
  id: 'cv_empty_jars_weigh_more',
  title: '空坛子压弯了车轴',
  tier: 'rare_chain',
  probability: 0.72,
  trigger: {
    regions: ['wilderness', 'capital_copperanvil_ironvein'],
    worldStatePredicates: [{ key: 'tradeShortage', op: 'gte', value: 1 }],
  },
  cast: [
    actor(
      'toby',
      '托比',
      '年轻陶匠押车人',
      '指甲缝里常年嵌着三色陶土，聊起窑火来连车轮歪了都顾不上扶。',
      'roadside',
      'axle',
      'c2_rc_race_morningstar_human'
    ),
  ],
  scenes: [
    scene('wagon', 'roadside', 'c11_veh_arched_merchant_wagon', 'dry', 'pack_c11_carriages_ships_and_airships', 'prop'),
    scene('jars', 'nearby', 'c10_urb_clayjar_pickle_counter', 'dry', 'pack_c10_urban_streets_lanterns_and_clutter', 'clue'),
  ],
  beats: [
    beat(
      'axle',
      'investigation',
      'wagon',
      'toby',
      '在坡道边帮托比挪开车尾的陶坛',
      '年轻陶匠托比的篷车停在坡道边修车轴，货单写着“退回窑厂的空酱菜坛”，我搭手一抬却重得像实心铁砣，连橡木后轴都被压弯了。',
      '陶坛外壁故意抹着酸菜卤渍，抱在怀里却沉甸甸坠手，晃一晃听不见半点水响。',
      '搭把手，冒险者，帮我把车尾那只空菜坛挪下来垫木楔……哎哟慢点，小心闪了腰！咳，好吧，哪家空酱菜坛也不会重得像四十磅铁砧。你轻点放平，千万别让它顺坡滚下去——这要是碎在路上，铜砧城的大窑主非乐坏不可！',
      [
        ['pry_seal', '把这只怪坛子搬到路旁，敲开泥封瞧瞧里头藏了什么。', 'glaze'],
        ['chisel_wedge', '我包里有铁凿，先替你撬正车轴木楔，再剔开泥封验货。', 'scrape', { type: 'item', key: 'chisel', value: 1 }, 'glaze'],
      ]
    ),
    beat(
      'glaze',
      'discovery',
      'jars',
      'toby',
      '查看空酱菜坛内壁挂着的重晶生釉',
      '敲开泥封一看，坛里没藏私货铁砂，倒是内壁厚厚挂了三层河谷重晶生釉。托比想借商路颠簸自然摇匀气泡，结果挂得太厚压弯了车轴。',
      '灰白色的生釉像浓稠蜂蜜般紧贴坛腹，断口处能看见细密气孔正顺着颠簸纹路慢慢闭合。',
      '小声点！这是我新试出的耐火保温釉泥，掺了河谷重晶粉。以前在工坊手工摇浆总留气泡，一进窑就炸；我才想出伪装成退货空菜坛，借跑商路的颠簸自然摇匀，顺便防同行沿途截买原料！谁承想贪心挂了三层，车轴先吃不消了。',
      [
        ['trim_chisel', '我带了铁凿，伸进坛腹替你匀匀地刮掉最里头那层多余重釉。', 'scrape', { type: 'item', key: 'chisel', value: 1 }, 'roll_shake'],
        ['keep_sealed', '别再多拆封口免得生釉干裂，直接盘算怎么分货过坡。', 'decide'],
      ]
    ),
    beat(
      'scrape',
      'craft',
      'jars',
      'toby',
      '用铁凿替托比刮薄坛腹内壁的重晶生釉',
      '我用铁凿背贴着坛腹内壁旋刮一圈，卸下了整整一木桶多余的河谷重晶生釉，坛肚里留下的螺旋浅槽反而让受热面变得更匀称了。',
      '铁凿背滑过半干的重晶生釉，沙沙卷起一圈均匀灰泥带，内壁露出一道规整的螺旋暗纹。',
      '嘶——你这手腕真稳！铁凿背这么旋着走一圈，三层厚重晶生釉刚好刮掉多余的一层半，车轴起码能轻三百磅！咦，等等，你看凿背留下的这道螺旋浅槽……要是进窑烧结实了，炖汤热气在坛子里打转，保温岂不是比平壁更久？',
      [
        ['pack_slurry', '把刮下来的生釉封进木桶备烧，再商量进城怎么卖这批坛子。', 'decide'],
        ['sell_stewpots', '趁旋纹保温坯刚成型，进城直接平价铺给矿工食堂和旅店！', 'hearth_pots'],
      ]
    ),
    beat(
      'roll_shake',
      'craft',
      'jars',
      'toby',
      '在湿帆布上帮托比滚坛控出多余生釉',
      '翻包没摸着铁凿，我干脆和托比铺开湿帆布，把陶坛放倒来回推滚。借着旋转劲儿控出了大半桶多余釉浆，连残余小气泡也压平了。',
      '沉重的陶坛在湿帆布上咕噜噜滚过，坛口慢吞吞淌出一缕丝滑无泡的灰白重晶浆。',
      '没带铁凿也别拿扁石片硬刮呀，刮花内壁进窑准裂！来，帮我拽紧这张湿帆布，咱们把坛子放倒像滚麦桶那样来回推！嘿，你听——里头闷响变清亮了！多余的釉浆自己顺着坛口淌出来，连最难排的针眼小泡都压平啦！',
      [
        ['save_bucket', '把控出来的重晶浆收好装车，商量这车新坯进城怎么出货。', 'decide'],
        ['coop_kilns', '这招滚布排泡法不挑昂贵工具，干脆进城联合小窑坊一起烧！', 'open_kiln'],
      ]
    ),
    beat(
      'decide',
      'choice',
      'jars',
      'toby',
      '帮托比决定耐火保温陶坛的销路',
      '压弯的车轴总算垫稳复位，这批借商路颠簸摇匀的重晶保温坛坯也保住了。眼下铜砧城炊具紧缺，托比拿不准该怎么把新货推向市集。',
      '重新封好的三十只陶坛码得整整齐齐，拍一拍坛肩，传出扎实又匀净的闷响。',
      '车轴总算不咯吱乱叫了！眼下铜砧城铁锅铜壶都在涨价，矿工下井带饭全靠厚陶罐保温。大窑主一直想买断我的重晶釉方子挂高价牌，小窑坊的师兄弟却盼着合伙烧平价炖罐。冒险者，这第一车货你说往哪边送？',
      [
        ['miners_first', '先拉去铁脉街平价卖给矿工食堂和旅店，靠口碑打响自家招牌。', 'hearth_pots'],
        ['share_craft', '找几家靠谱小窑坊合伙分烧，他们出柴火窑位，你出重晶釉浆。', 'open_kiln'],
        ['patent_sale', '把头一窑精品高价卖给商会大窑主回本，攒够银币再建自家新窑。', 'guild_patent'],
      ]
    ),
  ],
  endings: [
    ending(
      'hearth_pots',
      '说得对，好炖罐得让端饭碗的人先试出来！上车吧，进城头一锅热汤我请你喝个够！',
      '重晶保温炖罐一进铁脉街便被矿工食堂抢购一空，热汤带下矿井半天仍滚烫。平价耐用的新陶罐很快把城里虚高的炊具行情压了下去。',
      'rew_lif_t0_stone_hearth_sourdough',
      copperanvil,
      5,
      -0.09
    ),
    ending(
      'open_kiln',
      '合伙烧！哈哈，往后运生釉的篷车在山路上晃一路，进城就能直接进窑，大窑主眼红也没辙！',
      '几家小窑坊按托比的路子合烧耐火陶具，商路上多了不少拉着重坛练釉的车夫。铜砧城日用器皿供应大增，市集物价明显回落。',
      'rew_skl_t1_river_channel_masonry',
      copperanvil,
      6,
      -0.15,
      'rolling_glaze_kilns'
    ),
    ending(
      'guild_patent',
      '先把买窑钱赚到手再说！就是得防着大窑主偷看配料单——这桶底料我还是锁床底下稳妥。',
      '商会大窑主高价包下了头批耐火重晶坛，挂出限量铭牌供应富商宴席。托比攒够了建窑本钱，市面上的普通炊具却一时更加紧俏。',
      'rew_ttl_t2_mill_accord_mediator',
      copperanvil,
      -2,
      0.11
    ),
  ],
});

export default {
  id: 'caravan_routes_pack09',
  version: 1,
  quests: [yakReceipt, pepperWood, ferryPlank, heavyJars],
};
