import { actor, beat, ending, port, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const harbor = 'kingdom_greyharbor_south';
const bough = 'concord_emerald_bough';
const guild = 'commonwealth_copperanvil';

const pearlJam = story({
  id: 'fe_pearl_boats_jammed',
  title: '礁口挤满了采珠船',
  tier: 'rare_chain',
  probability: 0.85,
  trigger: {
    afterHook: 'families_paid',
    regions: [port],
    timeOfDay: ['dawn', 'day'],
  },
  cast: [
    actor(
      'helen',
      '海伦',
      '外礁领航员',
      '继承了老布兰姆两短一长的吹哨习惯，嗓门能压过整座码头的海鸥。',
      'breakwater',
      'jammed'
    ),
  ],
  scenes: [
    scene(
      'cutter_berth',
      'breakwater',
      'c11_veh_lighthouse_patrol_cutter',
      'quay',
      'pack_c11_carriages_ships_and_airships',
      'prop'
    ),
    scene(
      'buoy_post',
      'breakwater',
      'c2_relic_c_greyharbor_black_pearl_astrolabe',
      'quay',
      'pack_c2_relics_artifacts_curios',
      'clue'
    ),
  ],
  beats: [
    beat(
      'jammed',
      'investigation',
      'cutter_berth',
      'helen',
      '去防波堤帮海伦疏通外礁口',
      '上次交出航图救回七条船后，老布兰姆的女儿海伦正式接任外礁领航员。可如今二十多条采珠小船一窝蜂涌进礁口，把她的领航艇死死卡在中间。',
      '两排采珠木船桨叶绞在一起，船头挂满湿漉漉的捕珠网兜。',
      '两短一长——听出我的哨声啦？真让塔利亚说中了！航图一公开，采珠船天没亮就往礁湾里硬挤，跟一锅煮沸的木桶似的，把我舵叶都夹住了！快在堤上搭把手，先让他们退开半个船身！',
      [
        [
          'persuade_crews',
          '我站上石堤搬出港务航规，喝令抢道小船先让出主航道！',
          'lane_choice',
          { type: 'skill', key: 'persuasion', value: 3 },
          'wrong_horn',
        ],
        ['check_buoy', '硬喊压不过海风，我们先去堤头查查旧响螺浮标的缆绳。', 'conch_trick'],
      ]
    ),
    beat(
      'wrong_horn',
      'dialogue',
      'cutter_berth',
      'helen',
      '放下喊话铜筒另想疏导办法',
      '顺手抄起堤边的黄铜传声筒吼了一嗓子，没承想那只铜筒自带鱼市开饭的颤音——远处又有四条采珠舢板端着饭碗兴冲冲划了过来。',
      '铜筒内壁刻着鱼汤铺记号，几只海鸥正落上船桅等着分食。',
      '哈哈，快放下那只破铜筒！那是码头鱼汤铺收摊吹的号，再吹下去连对面修船厂的铆工都要划澡盆来蹭汤喝了！别跟他们比嗓门，瞧见堤头那根旧麻绳没？去试试我父亲留下的响螺浮标！',
      [
        ['pull_rope', '这就去堤头拉响螺缆绳，给抢道的船头提个醒。', 'conch_trick'],
        ['call_captains', '趁船老大们都凑到岸边了，干脆当面排个进湾次序。', 'lane_choice'],
      ]
    ),
    beat(
      'conch_trick',
      'discovery',
      'buoy_post',
      'helen',
      '测试防波堤下的暗礁响螺浮标',
      '堤头栓着一串沉在水线下的空心大响螺。猛拽一下导缆，水底便传出闷雷般的低沉螺鸣，最前头两条抢道采珠船吓得赶紧收桨退回深水线。',
      '浸满海盐的麻绳一绷紧，水下立刻滚过三声浑厚的螺号。',
      '管用！这串水下响螺还是当年老布兰姆和塔利亚埋的警戒线，一拉绳就像礁底有巨鲸翻身，最莽的采珠船头听见也得乖乖缩桨。趁主航道刚腾出空当，我们得赶紧把往后的规矩立死！',
      [
        ['set_charter', '把船头们叫拢过来，定一套长久的进湾采珠章程。', 'lane_choice'],
        ['rig_alarm', '直接把响螺浮标连上航道界绳，谁越线就自动鸣号！', 'end_buoy'],
      ]
    ),
    beat(
      'lane_choice',
      'choice',
      'buoy_post',
      'helen',
      '与海伦敲定外礁湾的通行规矩',
      '抢道的采珠小船暂时退到了主航槽两侧。海伦扶着领航艇船舷望向防波堤，盘算着怎样既保住航道畅通，又不把礁湾彻底搅垮。',
      '海伦腰间挂着老布兰姆传下来的旧铜哨，哨口擦得锃亮。',
      '总算能转舵了！光靠我天天来堤头吹哨可撑不住。你说，是把水下响螺改成越界自动报警的航标线，还是请老布兰姆在堤头按早晚潮发号牌轮流进湾，或者干脆向采珠大船收一笔护航费？',
      [
        ['auto_conch', '把响螺浮标连成界线，越界就响，谁也别想抢主航道。', 'end_buoy'],
        ['tide_tags', '发早晚潮木牌分批进湾，顺便请老布兰姆坐镇堤头听风。', 'end_roster'],
        ['escort_fee', '按领航章程向采珠船队收护航费，专款养护外礁水道。', 'end_pilot_fee'],
      ]
    ),
  ],
  endings: [
    ending(
      'end_buoy',
      '听听这声螺响，比港务大钟还威风！谢啦，往后谁敢压线，整座自由港都听得见他丢人！',
      '外礁口拉起了响螺警戒浮标。采珠船乖乖贴边排队，海伦的领航艇进出如风，鲜贝到港价也稳了。',
      'rew_ttl_t1_harbor_seasoned_captain',
      harbor,
      5,
      -0.03
    ),
    ending(
      'end_roster',
      '好主意！我父亲正闲得手痒呢，让他坐堤头听桨声发号牌，保准一条偷溜的小船都逃不过！',
      '老布兰姆每天清晨在堤头凭耳力发牌放行。礁湾不再拥堵，早市珠贝供应充足，市价回落。',
      'rew_rel_t1_ferryman_oilskin_boots',
      harbor,
      6,
      -0.04
    ),
    ending(
      'end_pilot_fee',
      '早该治治那帮大船东了！账本归港务台，护航哨归我吹——看谁还敢拿舢板堵救生水道！',
      '采珠商船按章缴纳外礁护航费。大船东虽有怨言，礁口航标却修缮一新，珠贝行市微涨。',
      'rew_rel_t2_ridge_crab_carapace_buckler',
      harbor,
      -3,
      0.04
    ),
  ],
});

const shortWick = story({
  id: 'fe_short_wick_lantern',
  title: '半截灯芯够亮了',
  tier: 'rare_chain',
  probability: 0.85,
  trigger: {
    afterHook: 'half_watch',
    regions: [port],
    timeOfDay: ['dusk', 'night'],
  },
  cast: [
    actor(
      'maeve',
      '梅芙',
      '快艇见习领航员',
      '一紧张就爱憋笑打嗝，怀里总揣着替老导师布兰姆跑腿的油布包。',
      'breakwater',
      'parcel'
    ),
  ],
  scenes: [
    scene(
      'mist_jetty',
      'breakwater',
      'c2_relic_e_wayfarer_canvas_fold_pouch',
      'quay',
      'pack_c2_relics_artifacts_curios',
      'clue'
    ),
    scene(
      'lamp_nook',
      'nearby',
      'c8_art_enchanted_storm_lantern',
      'dry',
      'pack_c8_artisan_crafts_music_and_alchemy',
      'prop'
    ),
  ],
  beats: [
    beat(
      'parcel',
      'investigation',
      'mist_jetty',
      'maeve',
      '在防波堤与见习领航员梅芙碰头',
      '又到和塔利亚约好轮值掌灯的夜晚。刚上防波堤，布兰姆的小徒弟梅芙就抱着一只防水帆布裹住的漂流木匣迎上来，说夜航船员给无名掌灯人留了谢礼。',
      '帆布折角渗出淡青荧光，木匣里传来骨牌相碰的轻响。',
      '嘘……嗝！抱歉，一紧张又打嗝了。今晚该你去替塔利亚守半次退潮的灯吧？获救那七条船的水手不知你是谁，悄悄在外礁石上留了这只谢礼匣。糟了，港务巡查官正往这边查夜呢！',
      [
        ['peek_chart', '趁巡查官还在堤尾查缆绳，先去背风灯龛拆开木匣看看。', 'chart_glow'],
        [
          'slip_shadow',
          '我熄掉手提风灯，抱起木匣贴着石阶暗影直接摸进灯龛。',
          'wick_choice',
          { type: 'skill', key: 'stealth', value: 2 },
          'patrol_step',
        ],
      ]
    ),
    beat(
      'patrol_step',
      'stealth',
      'mist_jetty',
      'maeve',
      '配合梅芙糊弄过路的港务巡查官',
      '暗影里刚迈出两步，梅芙憋气太久漏出一声响嗝，引得巡查官提灯照了过来。幸亏梅芙急中生智拍惊了系缆桩上的胖海鸥，才算混了过去。',
      '系缆桩上飘落两根白鸥羽，巡查官的皮靴声渐渐远去。',
      '好险好险，差点把巡查官引来查包裹！他刚才还在打听是谁每逢后半夜在外礁点半截短芯灯呢。还好那只胖海鸥替我背了锅——快进背风灯龛，别在风口久留！',
      [
        ['open_nook', '进灯龛掀开帆布，瞧瞧匣子里发亮的到底是什么。', 'chart_glow'],
        ['settle_gift', '巡查官走远了，我们直接商量这匣谢礼该怎么处置。', 'wick_choice'],
      ]
    ),
    beat(
      'chart_glow',
      'discovery',
      'lamp_nook',
      'maeve',
      '查看漂流木匣里的信物与荧光海图',
      '背风灯龛里，漂流木匣装了七枚刻着船名的鲸骨扣，底下还压着一张磷墨草图：每当短灯芯燃尽熄灭，外礁海雾下竟有一群趋光银鱼顺着余温游出航道。',
      '磷墨草图在暗处浮出一条弯月状光带，恰好避开所有暗礁。',
      '天哪，你看水手画的这张磷墨图！你们每次把灯芯剪短，只点够半次退潮，灯灭之后海底那群星鳞鱼反而顺着水面余温聚成一条活光带！难怪后半夜归港的渔船说海底有星路送他们进门。',
      [
        ['plan_watch', '收好磷墨草图，盘算往后这盏短芯灯和谢礼怎么安排。', 'wick_choice'],
        ['stay_hidden', '鲸骨扣留给塔利亚换灯油，我们照旧当没人认识的掌灯客。', 'end_unseen'],
      ]
    ),
    beat(
      'wick_choice',
      'choice',
      'lamp_nook',
      'maeve',
      '决定船员谢礼与荧光航道草图的去向',
      '漂流木匣里躺着七条船凑出的谢礼信物与星鳞鱼荧光水道草图。港务公会仍在打听无名掌灯人的身份，而今晚退潮掌灯的时刻已经到了。',
      '防风灯里那截剪短的棉芯浸足了鱼油，只等擦亮火绒。',
      '潮水开始退了，塔利亚准在礁洞那边等着换班呢。这匣谢礼和星鳞鱼草图你打算怎么办？是原样留着修灯继续隐姓埋名，还是趁后半夜乘我的快艇去探那条荧光鱼道，或者把避礁草图匿名塞进港务值班簿？',
      [
        ['keep_secret', '信物留给塔利亚添灯油，只留枚铜扣方便起雾时联络。', 'end_unseen'],
        ['ride_shoal', '点完前半程灯，后半夜坐你的快艇去探那条星鳞鱼光带。', 'end_shoal'],
        ['drop_notice', '把避礁草图撕去落款塞进港务簿，提醒夜船别惊扰鱼群。', 'end_ledger'],
      ]
    ),
  ],
  endings: [
    ending(
      'end_unseen',
      '放心，连我导师问起我都只打嗝不说话！这枚传讯铜扣你收好，起大雾时敲两下我就开艇来接应。',
      '无名掌灯人的传说继续留在灰帆港夜雾里。每逢退潮后半夜，短灯熄灭处总有微光替晚归小船引路。',
      'rew_afx_t3_companion_ward_echo',
      harbor,
      5
    ),
    ending(
      'end_shoal',
      '抓稳船舷！灯刚灭——快看船底，整群星鳞鱼都浮上来了，连罗盘指针都在跟着光带转呢！',
      '我和梅芙顺着星鳞鱼群摸清了暗礁外侧的避风盲道，带回一只在幽暗处仍能辨风的旧航灯罗盘。',
      'rew_rel_t4_deepwell_lantern_compass',
      harbor,
      6
    ),
    ending(
      'end_ledger',
      '塞进值班簿夹页啦！巡查官明早翻开准得挠破头——既救了夜航渡船，谁也查不到我们头上！',
      '港务台采用匿名草图划出了夜间禁渔航道。夜船损耗减少，外礁鱼群与短芯孤灯都保住了清静。',
      'rew_afx_t4_saltwind_surface_shift',
      harbor,
      3,
      -0.02
    ),
  ],
});

const stolenBlanket = story({
  id: 'fe_fawn_stole_blanket',
  title: '小鹿把毛毯叼走了',
  tier: 'emergent_local',
  probability: 0.9,
  trigger: {
    afterHook: 'winter_tracks',
    regions: ['wilderness'],
    repeatable: false,
  },
  cast: [
    actor(
      'lin',
      '艾兰妮',
      '白桦巡林客',
      '学鸟叫比说话准，给山谷里每头鹿都起了外号。',
      'glade',
      'wool_trail',
      'c2_rc_race_wood_elf'
    ),
  ],
  scenes: [
    scene(
      'fawn_glade',
      'glade',
      'c10_amb_forest_sika_deer',
      'slope',
      'pack_c10_ambient_wildlife_and_critters',
      'encounter'
    ),
    scene(
      'frost_wheat',
      'glade',
      'c7_life_spring_gold_wheat_plot',
      'dry',
      'pack_c7_seasonal_crops_orchards_fish',
      'clue'
    ),
  ],
  beats: [
    beat(
      'wool_trail',
      'investigation',
      'fawn_glade',
      'lin',
      '顺着毛线头去林空找白耳小鹿',
      '初霜清晨醒来，营地里的羊毛毯不见了踪影。上次跟回营地的白耳小鹿把整条毯子拖进了白桦林空地，巡林客艾兰妮正蹲在树旁憋着笑冲我招手。',
      '羊毛毯四角被鹿蹄踩得严严实实，毯边探出几根金绿嫩麦芽。',
      '快来看看你家这位霸道房客！昨晚下了初霜，它天没亮就把你的暖毛毯叼来山坡，严严实实盖住了一小丛刚破土的耐旱老麦苗。这会儿谁伸手掀毯子它就拿脑门顶谁，你快去哄哄它！',
      [
        [
          'coax_fawn',
          '我蹲下来学母鹿轻哼，顺顺它的白耳朵再查看毯下麦苗。',
          'sprout_bed',
          { type: 'skill', key: 'nature', value: 2 },
          'tug_slip',
        ],
        ['gather_boughs', '不跟小家伙抢被窝，先捡些桦树枝替麦苗搭座挡风草棚。', 'shelter_choice'],
      ],
      ['privateWorld']
    ),
    beat(
      'tug_slip',
      'dialogue',
      'fawn_glade',
      'lin',
      '应付把毛毯裹成一团的白耳小鹿',
      '手刚碰到毯角，护宝心切的白耳小鹿就叼住毛毯往后一缩，骨碌一下把自己裹成了毛茸茸的羊毛卷，倒把底下那丛精神抖擞的麦芽露了出来。',
      '小鹿只露出两只白尖耳，还拿湿鼻头把一根干树枝拱到我靴边。',
      '噗哈哈，你看它把自己卷成春卷了！不过它没生气，正拿鼻子给你递干树枝呢——意思是嫌单盖一条毛毯不够挡北风，催你这位营地主人赶紧动手给麦苗搭屋顶！',
      [
        ['inspect_wheat', '趁麦苗露出来了，先低头瞧瞧这丛老株麦芽怎么这时候发芽。', 'sprout_bed'],
        ['start_roof', '听这位小监工的安排，我们商量怎么搭棚护苗吧。', 'shelter_choice'],
      ],
      ['privateWorld']
    ),
    beat(
      'sprout_bed',
      'discovery',
      'frost_wheat',
      'lin',
      '查看初霜下破土的耐旱老麦苗',
      '毛毯底下是一丛罕见的金穗耐旱老麦苗。上次把泉水留给鹿群后，湿润水汽渗过旧渠岸，唤醒了早年荒废麦田遗落的老麦根，而暖毛毯刚好替嫩芽挡住了昨夜严霜。',
      '霜白草地上唯有毯下泥土温润松软，麦叶尖上挂着晶亮露珠。',
      '认出来了！这是几十年前山谷大旱时失传的金穗耐旱麦，根系藏在旧水渠边睡了好些年，全靠上次分给鹿群的泉水才重新发芽。小鹿记着你的毯子暖和，特意叼来救这一窝新苗呢！',
      [
        ['discuss_cover', '难得保住这丛老株麦苗，快想想怎么帮它们熬过寒冬。', 'shelter_choice'],
        ['gift_blanket', '毛毯干脆留给小鹿护苗，我再用芦苇和桦皮围一圈风障。', 'end_shed'],
      ],
      ['privateWorld']
    ),
    beat(
      'shelter_choice',
      'choice',
      'frost_wheat',
      'lin',
      '和艾兰妮决定如何安置老麦苗与毛毯',
      '白耳小鹿趴在耐旱老麦苗旁寸步不离，湿漉漉的鼻尖蹭着羊毛毯边缘。山风渐凉，必须赶在今夜降霜前给这丛刚露头的麦芽定下过冬办法。',
      '小鹿歪头晃了晃白耳朵，前蹄轻轻拍了拍蓬松的羊毛毯。',
      '今晚霜气更重，光靠一条毛毯可扛不住。我们可以编座厚草棚替下你的毛毯，你带两株耐旱麦苗回营地培植；或者把毛毯留在棚里归小鹿，我送你件白桦绒披肩御寒；要么分一半麦苗送给山下农庄？',
      [
        ['take_shoots', '编座厚实的芦苇桦枝暖棚替回毛毯，我分两株耐旱麦苗带走。', 'end_seedling'],
        ['leave_blanket', '毛毯叠好留在暖棚里归小鹿，回营路上借你的桦绒披肩挡风。', 'end_shed'],
        ['share_valley', '搭好护苗棚后分一半耐旱麦苗送去山下农庄，弥补上次让水之情。', 'end_share_farm'],
      ],
      ['privateWorld']
    ),
  ],
  endings: [
    ending(
      'end_seedling',
      '草棚严实啦！喏，你的毛毯物归原主——上头沾的鹿毛可别嫌弃，那小家伙刚在里头打了三个滚！',
      '暖棚护住了林空麦丛。我取回沾满阳光与鹿毛的羊毛毯，也带回了两株不怕霜冻的耐旱老麦苗。',
      'rew_lif_t2_drought_heirloom_seedling',
      bough,
      5
    ),
    ending(
      'end_shed',
      '这件白桦草染披肩给你披上！瞧那小祖宗，窝在双层暖棚的毛毯里，眼睛都美得眯成缝了。',
      '白耳小鹿如愿保住了专属毛毯暖棚，每天守着麦苗晒太阳；我披着轻暖的白桦披肩继续踏上旅途。',
      'rew_app_t2_whitebirch_dyed_shawl',
      bough,
      6
    ),
    ending(
      'end_share_farm',
      '山下农庄主捧着耐旱麦苗乐得合不拢嘴，当场拍胸脯说往后冬天每天往林边送两捆干甜草！',
      '耐旱老麦苗在山下农庄重新扎根。农夫与鹿群彻底握手言和，来年麦收价格也跟着宽裕起来。',
      'rew_ttl_t1_spring_watcher',
      bough,
      7,
      -0.03
    ),
  ],
});

const offkeySluice = story({
  id: 'fe_sluice_sings_offkey',
  title: '新水闸唱跑调了',
  tier: 'rare_chain',
  probability: 0.85,
  trigger: {
    afterHook: 'open_workshop',
    regions: [port, 'capital_copperanvil_ironvein'],
  },
  cast: [
    actor(
      'torga',
      '托尔加',
      '水闸主石匠',
      '如愿当上了水闸营造师，听到半点杂音还是会紧张得直揪胡子。',
      'nearby',
      'trial_gate',
      'c2_rc_race_copperanvil_shield_dwarf'
    ),
    actor(
      'magda',
      '玛格达',
      '退休矿道听音师',
      '托尔加的母亲，坐第一排从不戴眼镜，耳朵却比水平仪还毒。',
      'nearby',
      'mom_ear',
      'c2_rc_race_copperanvil_shield_dwarf'
    ),
  ],
  scenes: [
    scene(
      'new_sluice',
      'nearby',
      'c10_rdw_field_diversion_sluice',
      'dry',
      'pack_c10_roads_bridges_and_waystations',
      'prop'
    ),
    scene(
      'hearth_bench',
      'nearby',
      'c2_relic_b_copperanvil_slag_fire_heartstone',
      'dry',
      'pack_c2_relics_artifacts_curios',
      'clue'
    ),
  ],
  beats: [
    beat(
      'trial_gate',
      'investigation',
      'new_sluice',
      'torga',
      '去新水闸旁帮托尔加排查跑调音孔',
      '署上十二名学徒真名后，托尔加果然受聘修好了会报水位的新石闸。谁知今日开闸试水，坐头排的母亲玛格达一耳朵听出第三道涨水音孔偏低了半个调。',
      '水花漫过第三道花岗岩音槽，传出的笛音末尾带着一丝闷响。',
      '救命啊老朋友！我按约定给我母亲留了第一排正座，结果闸门刚放水，老太太连眼镜都没戴就喊停，当众说第三道涨水音低了半度！快帮我看看石槽里是卡了淤泥，还是我凿偏了手？',
      [
        [
          'use_chisel',
          '我带了铁凿，先伸进第三道音槽探探是不是卡了杂物。',
          'chisel_tune',
          { type: 'item', key: 'chisel', value: 1 },
          'crab_pinch',
        ],
        ['ask_mother', '先别急着动凿子，去第一排请教令堂听出了什么门道。', 'mom_ear'],
      ]
    ),
    beat(
      'crab_pinch',
      'dialogue',
      'new_sluice',
      'torga',
      '帮托尔加摘下夹住胡子的铁壳溪蟹',
      '身上没带铁凿，只好徒手伸进湿石槽摸索——结果掏出一只横着躲荫凉的铁壳溪蟹，大鳌正好夹住托尔加凑过来的胡子尖，槽底还摸到一道没凿透的暗槽。',
      '肥溪蟹挥着大鳌不肯撒手，音槽内侧还藏着第十三道浅刻痕。',
      '嘶——轻点拽，我胡子要归它了！好你个横行霸道的逃票客，躲在第三道音槽里吹凉风！咦，你也摸到里头那道浅刻痕了？咳……先别声张，我们去听听我母亲怎么说！',
      [
        ['visit_mom', '把溪蟹放回渠水里，去头排石凳听听玛格达的看法。', 'mom_ear'],
        ['finish_groove', '螃蟹请走了，干脆把你藏在里头那道暗槽一块儿调准。', 'chisel_tune'],
      ]
    ),
    beat(
      'mom_ear',
      'dialogue',
      'hearth_bench',
      'magda',
      '在头排石凳听母亲玛格达点评水音',
      '坐在第一排石凳上的玛格达笑眯眯地拍着暖手炉石。她早年在铜砧深矿专职听岩层暗水，一眼就看穿了儿子藏在水闸里的那点小心思。',
      '石凳旁摆着十二名学徒敬的麦酒杯，老太太脚尖正跟着水声打拍。',
      '我还以为这傻小子只会搬砖呢，没想到真修出座会唱歌的水闸！第三道槽闷了半声，一来是钻进只躲懒的河蟹，二来嘛——他在末尾偷偷留了第十三道没开透的和声槽，专等老朋友来合音呢！',
      [
        ['go_carve', '老前辈好耳力！这就去水闸边跟托尔加把和声槽修完。', 'chisel_tune'],
        ['choose_pitch', '既然堵音的河蟹和暗槽都查清了，直接商量最后怎么定调吧。', 'sluice_choice'],
      ]
    ),
    beat(
      'chisel_tune',
      'craft',
      'new_sluice',
      'torga',
      '与托尔加清出河蟹并试敲第十三道音槽',
      '清走躲在第三道石槽里的肥溪蟹后，露出了托尔加特意预留的第十三道和声浅槽。拿工具轻修槽沿试放水流，原本单调的报水笛音顿时化作醇厚的双声部合唱。',
      '渠水掠过新修的石唇，低音沉稳如鼓，高音清亮似钟。',
      '听见没！河蟹一挪窝，第三道涨水音立马亮了；再把留给你的第十三道槽口打开半分，涨水时高低双声部一块儿报信，隔着两条街都能听清涨了几寸水！快请我母亲定夺用哪套调子吧？',
      [
        ['consult_all', '请玛格达再听一回，定下这座新水闸往后的标准音。', 'sluice_choice'],
        ['lock_chorus', '就按我们十三个人的双声部定音，正式开闸放水！', 'end_thirteen'],
      ]
    ),
    beat(
      'sluice_choice',
      'choice',
      'hearth_bench',
      'torga',
      '决定新水闸的最终定音与护槽办法',
      '第三道音槽里的溪蟹已经清出，末尾预留的第十三道和声槽也露了真容。围观居民与十二名学徒都望着头排的玛格达，等新水闸敲定最后的报水声部。',
      '十二枚学徒真名铭牌在闸顶闪光，末尾还空着半掌宽的光滑石面。',
      '我母亲点头啦！现在有三个改法：要么把留给你的第十三道和声正式凿通，让水闸每天唱双声部；要么按我母亲早年矿道听音的严苛标准微调，顺便聘她当顾问；或者给槽口加道防蟹石格栅？',
      [
        ['full_chorus', '凿通第十三道和声槽，让整座水闸唱响十三个人的合唱。', 'end_thirteen'],
        ['hire_magda', '按令堂的矿道听音标准校准，请她当学徒工坊的听音顾问。', 'end_strict'],
        ['crab_grate', '在进水口加装雕花防蟹石格栅，免得河蟹再来堵音乘凉。', 'end_crab'],
      ]
    ),
  ],
  endings: [
    ending(
      'end_thirteen',
      '开闸咯！母亲，听清楚没？末尾这道高音是我老朋友补上的——您儿子可不光会搬砖啦！',
      '新水闸正式奏响十三声部报水歌。玛格达在头排鼓掌良久，从此每逢涨潮，沿岸工匠都会停锤应和。',
      'rew_ttl_t1_stone_witness',
      guild,
      7
    ),
    ending(
      'end_strict',
      '得令，老太太发话谁敢不从！各位师兄弟拿稳凿子，往后每周五都得先过我母亲这双耳朵！',
      '玛格达受聘坐镇学徒石坊校音。新修的渠道水闸分毫不差，城中水运与磨坊损耗也随之下降。',
      'rew_skl_t1_river_channel_masonry',
      guild,
      5,
      -0.02
    ),
    ending(
      'end_crab',
      '格栅卡稳了！那只大溪蟹还在外头拿钳子敲石头抗议呢——别急，旁边给你单留了个乘凉小窝！',
      '水闸进水口装上了精巧的防蟹石栅。报水音从此清脆不跑调，石匠们还顺带送了我一面蟹甲圆盾。',
      'rew_rel_t2_ridge_crab_carapace_buckler',
      guild,
      4
    ),
  ],
});

export default {
  id: 'followup_echoes_pack11',
  version: 1,
  quests: [pearlJam, shortWick, stolenBlanket, offkeySluice],
};
