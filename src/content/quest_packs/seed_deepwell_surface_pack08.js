import { actor, beat, ending, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const freeport = 'hub_grand_freeport';
const ironvein = 'capital_copperanvil_ironvein';
const greyharbor = 'kingdom_greyharbor_south';
const copperanvil = 'commonwealth_copperanvil';

const upwardWind = story({
  id: 'dw_wind_blows_upward',
  title: '井口风是朝上吹的',
  tier: 'mythic_omen',
  probability: 0.44,
  trigger: {
    regions: [freeport],
    timeOfDay: ['dusk', 'night'],
  },
  cast: [
    actor(
      'rena',
      '蕾娜',
      '深井绞车技师',
      '耳朵贴着钢索就能听出吊笼停在第几层，一紧张就拿扳手敲栏杆。',
      'nearby',
      'updraft',
      'c2_rc_class_bough_ranger'
    ),
    actor(
      'edgar',
      '埃德加',
      '井圈信号老兵',
      '守了半辈子升降钟台，闭着眼也能背出各支远征队的敲钟暗号。',
      'roadside',
      'cipher',
      'c2_rc_class_bastion_paladin'
    ),
  ],
  scenes: [
    scene('winch_head', 'nearby', 'c7_dw_camp_winch_cage_station', 'dry', 'pack_c7_deepwell_biomes_and_living_npcs', 'prop'),
    scene('hoist_cage', 'nearby', 'c11_veh_deepwell_vertical_hoistpod', 'dry', 'pack_c11_carriages_ships_and_airships', 'clue'),
    scene('stele_post', 'roadside', 'c9_exh_deepwell_record_stele', 'dry', 'pack_c9_hub_social_exhibits_and_life', 'clue'),
  ],
  beats: [
    beat(
      'updraft',
      'investigation',
      'winch_head',
      'rena',
      '去深井绞车台帮蕾娜稳住吊笼',
      '傍晚井圈广场突然涌起带盐香的上升暖风，一台本该停在三十七层的无人配重笼竟自己升回了地表，笼底还在轻轻叩响。',
      '钢索上凝着一层温热白盐霜，笼底隔两秒就传出清脆的黄铜撞击声。',
      '别靠栏杆太近！井口平时只往下灌冷风，今晚这股暖风居然把三十七层的空吊笼托上来了，我连齿轮都没挂！听见笼底那阵叮当声没？不像钢索磕石壁，倒像谁在底下扣了件响器。帮我贴近听听是从哪块底板传出来的？',
      [
        ['listen_plate', '我贴住笼底，仔细分辨那串敲击的节拍。', 'whistle', { type: 'skill', key: 'perception', value: 3 }, 'salt_gust'],
        ['pry_latch', '先帮你踩死棘轮，直接撬开底板夹层看看。', 'salt_gust'],
        ['fetch_edgar', '这节奏像信号码，我去碑亭喊老兵埃德加来认。', 'cipher'],
      ]
    ),
    beat(
      'salt_gust',
      'discovery',
      'hoist_cage',
      'rena',
      '查看被暖风顶开的吊笼底板',
      '一股白盐暖风从井下猛扑上来，掀飞了蕾娜的工装帽，也把吊笼底板的暗扣吹弹开半寸，露出一枚沾满荧光苔粉的黄铜哨牌。',
      '暗格边缘扑出蓝绿荧光苔粉，混着地下盐泉刚蒸腾出的暖香。',
      '噗——咳咳，我的帽子！得亏挂在横梁上了，不然又得掉回四十层喂岩蝠。你看底板缝里弹出来那块黄铜牌，满身都是三十七层才长的蓝绿荧光苔。风一吹它自己就在槽里打拍子，根本不是什么魔物抓挠。快捏住它，看背面刻了字没有？',
      [
        ['inspect_tag', '取出黄铜哨牌，迎着井口暖风试听它的节拍。', 'whistle'],
        ['take_to_stele', '拿着这枚哨牌去路边记录碑找埃德加核对。', 'cipher'],
      ]
    ),
    beat(
      'whistle',
      'investigation',
      'hoist_cage',
      'rena',
      '辨认黄铜回音哨牌上的刻痕',
      '笼底扣着一枚嵌有薄盐晶的黄铜回音哨牌，迎风反复敲出三短一长的平稳节拍。背面刻着半年前下井的第三测风队编号。',
      '哨舌夹着半透明白盐片，暖风一过便发出三短一长的清亮颤音。',
      '三短、一长、停两息……这不是遇险求救，求救得连敲急拍。背面刻着“第三测风队”，那帮疯子半年前钻进四十层盐穴找避瘴风道，港里早把他们列进失联名册了。路边碑亭的埃德加背得全港暗码，要不要拿去请他认认后半截拍子？',
      [
        ['verify_code', '去记录碑亭找埃德加，把整段节拍译出来。', 'cipher'],
        ['decide_now', '既然底下有人借风报信，先回绞车台商量对策。', 'vent_choice'],
      ]
    ),
    beat(
      'cipher',
      'dialogue',
      'stele_post',
      'edgar',
      '请信号老兵埃德加辨认敲击暗号',
      '信号老兵埃德加听出了三十七层传来的节拍：失联半年的第三测风队打通了避开毒瘴的上升净风道，正在盐穴中继站等井口回信。',
      '记录碑角落的第三测风队名录旁，还留着没擦掉的铅笔问号。',
      '慢点说，让我把耳朵凑过去……三短一长，尾音压两拍！哈，我就知道那帮小子命硬！这是他们下井前跟我约好的“净风贯通，勿封井盖”。他们没折在瘴气层，而是借季节暖流打通了竖井风口，正等上面放一盏灯或者一笼干粮下去对表呢！',
      [
        ['back_to_winch', '回绞车台找蕾娜，赶在卫队封井前处理风口。', 'vent_choice'],
        ['load_cage_now', '别耽误工夫，马上装满干粮和备绳把吊笼放回去。', 'supply_drop'],
      ]
    ),
    beat(
      'vent_choice',
      'choice',
      'winch_head',
      'rena',
      '和蕾娜决定如何处置上升风井与吊笼',
      '港务巡夜队听见动静正往井圈赶，按旧规程遇上反常气流得落锁封盖。我和蕾娜必须在封栅前决定怎样回应井下的信号。',
      '井圈铁栅被上升暖风吹得嗡嗡轻鸣，荧光苔粉在夜色里亮如细星。',
      '巡夜卫队的靴子声已经到台阶下了，他们一见反常风向准要落大锁。可这股暖风干净得很，连一丝瘴气腥味都没有。你拿个主意：是卡住半扇通风叶挂灯引路，还是塞一笼补给偷偷放回三十七层，或者干脆按规程锁栅交差？',
      [
        ['prop_lantern', '卡住通风叶并挂上风向灯，给井下留出换气与照明口。', 'vent_open'],
        ['send_supplies', '往吊笼捆满干粮、净水和备绳，松开棘轮送回三十七层。', 'supply_drop'],
        ['lock_and_log', '先按规程落锁防风，把哨牌送去港务档案室正式立案。', 'seal_grate'],
      ]
    ),
  ],
  endings: [
    ending(
      'vent_open',
      '扳手递我！咔——行了，这半扇风叶谁也别想轻易合上。瞧那盏灯芯，被地下吹上来的暖风托得笔直！',
      '井圈夜里多了一处常亮的风口。三天后，失联半年的测风队顺着上升暖流带回整卷四十层净风道新图，深井广场的晚风自此多了一缕盐香。',
      'rew_rel_t4_deepwell_lantern_compass',
      greyharbor,
      5,
      0,
      'deepwell_vent_opened'
    ),
    ending(
      'supply_drop',
      '绳结打紧了！松刹车——嘘，看钢索吃上劲了，这趟顺风快车准能赶在他们开晚饭前到站！',
      '满载干粮的吊笼稳稳沉入荧光雾气。次日清晨笼子再度升回地表，里头空了补给袋，却整整齐齐码着十二块标清四十层暗道方位的白盐晶板。',
      'rew_ttl_t4_deepwell_pathfinder',
      greyharbor,
      4,
      -0.02
    ),
    ending(
      'seal_grate',
      '也是，万一后半夜风向倒灌就麻烦了。锁链我扣上，这块黄铜哨牌你亲自送去备案，别让文书压了箱底。',
      '防风铁栅按规程落了锁。港务局核实哨牌刻痕后组建了正规接应队，一周后将测风队平安接回地表，只是那股罕见的暖风旋此后再未吹上广场。',
      'rew_afx_t3_companion_ward_echo',
      greyharbor,
      2,
      0
    ),
  ],
});

const floatingPlumb = story({
  id: 'dw_plumb_bob_wont_sink',
  title: '铅锤浮在半空',
  tier: 'rare_chain',
  probability: 0.75,
  trigger: {
    regions: [freeport, ironvein],
    timeOfDay: ['dawn', 'day'],
  },
  cast: [
    actor(
      'kaspar',
      '卡斯帕',
      '深层裂谷测绘员',
      '口袋里塞满折断的炭笔，撞见反常物理现象比捡到金块还来劲。',
      'roadside',
      'hover',
      'c2_rc_race_clockwork_rock_gnome'
    ),
  ],
  scenes: [
    scene('plumb_mat', 'roadside', 'c5_rel_ancient_survey_brass_plumb_reliquary', 'dry', 'pack_c2_relics_artifacts_curios', 'clue'),
    scene('pack_bench', 'nearby', 'c2_relic_b_otherworld_leather_rucksack', 'dry', 'pack_c2_relics_artifacts_curios', 'prop'),
  ],
  beats: [
    beat(
      'hover',
      'investigation',
      'plumb_mat',
      'kaspar',
      '去路边帮卡斯帕按住飘起的垂球',
      '测绘员卡斯帕刚在路边摊开从深层裂谷带回的黄铜垂球，垂球非但不往下坠，还把路过铁匠的铁水壶吸得悬在半空。',
      '麻线笔直朝天绷紧，黄铜垂球吸住铁水壶底，正慢悠悠打转。',
      '别松手，千万别松手……我是说我自己！嗨，路过的朋友，快帮我把那只铁水壶摘下来！我刚从浮石裂谷爬回地表，想晾晾这颗古旧黄铜垂球，谁知它一见太阳就往天上飘，顺道把隔壁铁匠的热水壶吸半空了——再滴两口水，我靴子就灌满啦！',
      [
        ['unhook_pot', '双手握住壶把往下拽，先把铁水壶解救下来。', 'chisel_seam'],
        ['sight_angle', '趁麻线绷得笔直，先拿炭笔量出它往哪边偏。', 'weigh_rig'],
      ]
    ),
    beat(
      'chisel_seam',
      'craft',
      'plumb_mat',
      'kaspar',
      '清理黄铜垂球螺帽缝里的矿渣',
      '摘下铁水壶后，卡斯帕发现垂球底部卡着一片遇热上浮的裂谷浮石核，螺帽缝里还粘了一圈吸铁矿渣，弄得准星乱晃。',
      '螺帽缝隙嵌着银灰色浮石薄片，稍微靠近铁器便嗡嗡发颤。',
      '呼，铁匠没回头，算我们走运！瞧见底盖缝里那片亮晶晶的薄石没？浮石裂谷底下的反重晶核，越暖和浮劲越冲，偏偏缝里还糊了一圈吸铁渣，专吸铁家伙。要是能拿把小铁凿把矿渣剔掉，或者换非铁砝码压一压，准能拿它测倒悬竖井！',
      [
        ['chip_slag', '我包里有铁凿，替你把螺帽缝里的吸铁渣剔干净。', 'weigh_rig', { type: 'item', key: 'chisel', value: 1 }, 'spoon_mishap'],
        ['silver_weight', '别拿铁器碰它了，改去石台用银币和皮袋试配重。', 'weigh_rig'],
      ]
    ),
    beat(
      'spoon_mishap',
      'discovery',
      'pack_bench',
      'kaspar',
      '帮被垂球拽得踮脚的卡斯帕解围',
      '没摸到铁凿，卡斯帕掏出铁汤勺硬撬，结果连勺子带胸前铜铁挂扣全粘在垂球上，勺柄却歪打正着指出了斜井仰角。',
      '铁汤勺横贴在黄铜球面上，勺柄稳稳指向斜上方三十度。',
      '哎哟喂——你没带凿子早说呀！我拿汤勺一别，好家伙，连勺带我工具带上的铁环全吸一块儿了，拽得我脚后跟都落不了地！等等……先别扯！你看汤勺把儿停的位置，斜上三十度，纹丝不动！这不正是我在裂谷里摔下来的那条倒悬风洞吗！',
      [
        ['sketch_spoon', '你先踮着脚别动，我顺着勺柄仰角把草图画下来！', 'map_choice'],
        ['unbuckle_belt', '先把你工具带解开，架到行囊石台上正经配重校准。', 'weigh_rig'],
      ]
    ),
    beat(
      'weigh_rig',
      'craft',
      'pack_bench',
      'kaspar',
      '在行囊石台上用银币配平垂球',
      '用几枚银币做配重环套住麻线后，浮在半空的垂球稳稳停在斜上三十度，刚好复原出裂谷深处能绕开四层塌方区的斜井捷径。',
      '三枚银币压住麻线结，黄铜垂球在半空悬停得像颗定星。',
      '一枚、两枚、三枚银币……稳住了，真稳住了！平时铅锤只能测垂直竖井，碰上浮石层那种斜着往天上拱的裂隙就抓瞎。按这个三十度仰角反推，从二十八层侧壁钻过去，能直接绕开底下整整四层碎石塌方区！快，帮我压住羊皮纸四角！',
      [
        ['talk_future', '草图画好了，商量下这张捷径图和怪垂球怎么处置。', 'map_choice'],
        ['pin_public', '趁墨迹刚干，直接抄一份贴去井口给今天下井的队伍。', 'public_chart'],
      ]
    ),
    beat(
      'map_choice',
      'choice',
      'pack_bench',
      'kaspar',
      '和卡斯帕决定反重垂球与新图的去向',
      '斜井捷径仰角图已经绘成。铜砧测绘行会闻讯想收购这颗反重垂球试制新仪器，井口的散人探险队也在盼着绕开塌方区的路线。',
      '羊皮纸上用红炭笔标出了三十度斜井线，边角还压着配重银币。',
      '鼻子灵的行会干事已经在那边探头探脑了，准是想买断这颗反重垂球去开新工坊。可井口那几支散人小队昨天还在愁二十八层塌方过不去呢。你帮我参谋参谋：是把图刻在井口公用，还是送去铜砧工坊量产水平仪，或者干脆留着自己探路？',
      [
        ['share_free', '把斜井仰角图公贴在井口碑旁，让所有下井小队都能抄录。', 'public_chart'],
        ['forge_gauge', '连图带球送去铜砧工坊试制反重仰角仪，按行会规矩署名。', 'guild_gauge'],
        ['keep_gear', '路线图卖给行会换经费，这颗怪垂球留给你改造成随身罗盘。', 'pocket_plumb'],
      ]
    ),
  ],
  endings: [
    ending(
      'public_chart',
      '痛快！测绘员画出来的路，本来就该让人踩热乎了才算数。走，陪我去碑前钉木板，谁也别想收过路费！',
      '斜井仰角图钉上了井口告示栏。当周下井的散人小队全数平安绕过塌方层，路过卡斯帕摊位时总会顺手放下一两块深层矿石当谢礼。',
      'rew_skl_t1_river_channel_masonry',
      copperanvil,
      5,
      -0.03
    ),
    ending(
      'guild_gauge',
      '量产仰角仪？哈哈，那得在铜壳上刻满我们的名字！走，去跟铜砧的老匠人谈，少一个铜扣的专利费都不签！',
      '铜砧工坊依着那颗浮石晶核试制出第一批仰角测绘仪。卡斯帕还清了欠铁匠的水壶钱，还替我领回一枚刻着工坊纹章的印戒。',
      'rew_rel_t3_ember_surface_signet',
      copperanvil,
      6,
      -0.02
    ),
    ending(
      'pocket_plumb',
      '正合我意！行会那帮文书哪懂得伺候它的脾气。等我给它加个活扣灯罩，下回进深层裂谷先借你提着开路！',
      '卡斯帕用行会买图的银币买空了半条街的黄铜零件，把反重垂球改成了贴身风向灯盘，自己则又背起新炭笔钻进了下一班升降笼。',
      'rew_rel_t4_deepwell_lantern_compass',
      copperanvil,
      2,
      0
    ),
  ],
});

const lockerBoots = story({
  id: 'dw_boots_for_floor_twenty',
  title: '寄存了三年的靴子',
  tier: 'unique_scenario',
  probability: 0.16,
  exclusiveGroup: 'deepwell_collar_relic',
  trigger: {
    regions: [freeport],
    minHiddenLuck: 0.54,
    luckWeightCurve: { base: 0.08, gain: 0.66, exponent: 2 },
  },
  cast: [
    actor(
      'julian',
      '尤里安',
      '远征补给库保管员',
      '记性比铁柜锁芯还牢，擦拭旧装备时总像在等主人推门回来。',
      'nearby',
      'locker_open',
      'c2_rc_race_copperanvil_shield_dwarf'
    ),
    actor(
      'mona',
      '莫娜',
      '新手探险队队长',
      '说话风风火火，宁可自己啃干面包也要先给队员凑齐护具。',
      'roadside',
      'rookie_bid',
      'c2_rc_race_morningstar_human'
    ),
  ],
  scenes: [
    scene('supply_steps', 'nearby', 'c7_dw_weathered_wellhead_steps', 'dry', 'pack_c7_deepwell_biomes_and_living_npcs', 'prop'),
    scene('lantern_locker', 'nearby', 'c8_art_enchanted_storm_lantern', 'dry', 'pack_c8_artisan_crafts_music_and_alchemy', 'clue'),
    scene('recruit_stand', 'roadside', 'c9_exh_party_recruit_board', 'dry', 'pack_c9_hub_social_exhibits_and_life', 'prop'),
  ],
  beats: [
    beat(
      'locker_open',
      'investigation',
      'supply_steps',
      'julian',
      '在补给库石阶前帮尤里安清点旧铁柜',
      '深井补给库门前，老保管员尤里安打开了满三年到期的十九号铁柜，里头摆着一双钉好防滑齿的旧探险靴、一盏风向灯盘和一张留字条。',
      '油革靴面擦得发亮，旁边那盏旧灯盘的灯芯一直朝上方弯着。',
      '十九号柜，满三年零一天，终归还是到日子了。帮我托一下木盘吧。靴子主人三年前单人探明了二十层暗河渡口，临行留字说若满期未归，就把靴子和笔记留给肯替新手画路标的人。招募板那边有个年轻队长正打听二手靴，我们先清点下夹层？',
      [
        ['inspect_sole', '先检查靴底防滑钉和灯盘底下压着的旧手札。', 'boot_nails'],
        ['visit_board', '去招募板那边问问那位年轻队长要带队下哪一层。', 'rookie_bid'],
      ]
    ),
    beat(
      'boot_nails',
      'discovery',
      'lantern_locker',
      'julian',
      '查看风向灯盘与手札里的渡口记录',
      '靴跟内侧刻着二十层暗河水位尺，手札末尾夹着五枚空白铜路标牌。尤里安既怕遗物落灰，又担心年轻小队拿到深层路线贸然涉险。',
      '手札封底夹着五枚没刻字的黄铜路标牌，边角磨得温润光滑。',
      '瞧见靴跟这道水尺刻痕没？过二十层暗河浅滩全靠它量深浅。这三年不少老油条出高价想买断手札独吞近道，我一个都没松口。招募板前那叫莫娜的年轻队长倒是热心肠，可带着帮新手就敢往十九层冲……我真怕这双靴子反倒害她们逞强。',
      [
        ['question_mona', '我去招募板旁探探莫娜的底，看她是不是瞎逞强。', 'rookie_bid'],
        ['settle_here', '既然字条写明了规矩，直接商量怎么挑选托付对象吧。', 'final_keeper'],
      ]
    ),
    beat(
      'rookie_bid',
      'dialogue',
      'recruit_stand',
      'mona',
      '在招募板前询问莫娜下井的打算',
      '新手队长莫娜正凑银币租防滑护具。她们并非去深层淘金，而是赶去十九层滑石坡接应崴脚滞留的前哨斥候，愿意沿途补画路标。',
      '招募板木框上挂着莫娜小队的登记牌，背面记满了前十层落石点。',
      '喂，你们是在看尤里安大叔那双防滑钉靴吧？先说好，我们不白拿，全队凑了十八枚银币当押金！前天有支斥候队在十九层滑石坡崴了脚，普通皮靴踩上去就打滑。你要是信不过我们，我可以立字据，每下一层都拿白漆把新路标补齐！',
      [
        ['persuade_pact', '救人更得守规矩，答应到十九层接完人就回撤，别硬闯暗河。', 'final_keeper', { type: 'skill', key: 'persuasion', value: 3 }, 'blunt_pledge'],
        ['check_sketches', '光拍胸脯可不够，把你们前几层画的路标草图亮出来瞧瞧。', 'blunt_pledge'],
      ]
    ),
    beat(
      'blunt_pledge',
      'investigation',
      'recruit_stand',
      'mona',
      '翻看莫娜随身携带的探路草图',
      '莫娜虽然嘴硬脸红，掏出的旧草图却一笔一画标清了前十五层的松动踏板与风口，连哪块岩石会滴冷水都给后来人注了粉笔记号。',
      '草图折缝里沾着白粉笔灰，每处断阶旁都画了醒目的小箭头。',
      '看就看，谁稀罕吹牛！喏，从三层碎石廊到十五层滴水洞，哪块石板踩左脚会塌，我全拿白粉笔在墙根标过一遍。尤里安大叔总拿我们当毛头小孩，可底下那位斥候上周还分过我们半壶热汤呢，总不能眼睁睁看他在滑石坡挨冻吧！',
      [
        ['bring_to_julian', '带上你这叠草图，跟我回补给库请尤里安拿主意。', 'final_keeper'],
        ['vouch_boots', '就冲这份细心劲，我去替你们作保，先把防滑靴领出来救急。', 'mona_march'],
      ]
    ),
    beat(
      'final_keeper',
      'choice',
      'lantern_locker',
      'julian',
      '和尤里安决定旧靴与风向灯盘的归属',
      '三年期满的遗物摆在铁柜前：防滑靴能帮莫娜小队平安走过滑石坡，风向灯盘与二十层手札则需要稳妥的人接手，或为原主人再留一盏灯。',
      '铁柜门半掩着，风向灯盘的火苗朝井口上方轻轻晃了一下。',
      '那年轻队长的嗓门隔着半个广场我都听见了，倒确实不是贪财冒进的主儿。我擦了三年靴油，今天也该松手啦。你既是见证人，替十九号柜拍个板吧：是把靴子交给莫娜、手札抄出来公用，还是你接过灯盘去二十层续路标，或者柜子再留一年？',
      [
        ['grant_mona', '免掉押金把防滑靴交给莫娜救人，手札抄成公用路标册挂在井口。', 'mona_march'],
        ['share_duty', '防滑靴借给莫娜去十九层接人，我接过风向灯盘去二十层补齐路标。', 'lantern_heir'],
        ['hold_cabinet', '十九号柜我出钱再续存一年，先照手札抄份安全图送给莫娜防身。', 'locker_kept'],
      ]
    ),
  ],
  endings: [
    ending(
      'mona_march',
      '拿去穿吧队长，鞋带系死点！押金自己留着买热汤，要是少画一个白漆箭头，上来我可要把靴子收回柜里！',
      '莫娜小队穿着那双防滑钉靴平安接回了受困斥候。此后十九层到二十层的岩壁上多了一串崭新的白漆箭头，井口补给库也添了册人人可翻的公用路标簿。',
      'rew_rel_t1_ferryman_oilskin_boots',
      greyharbor,
      5,
      -0.02
    ),
    ending(
      'lantern_heir',
      '一双靴子救眼前人，一盏旧灯探脚下路……好，那位老朋友要是知道你们分头接了他的活，准得在底下偷着乐。',
      '莫娜借靴接回同伴后按约归还了擦净泥渍的钉靴，我则提着那盏灯芯朝上弯的风向灯盘走下井阶，把二十层暗河渡口余下的五枚铜路标一一钉入岩壁。',
      'rew_rel_t4_deepwell_lantern_compass',
      greyharbor,
      6,
      0
    ),
    ending(
      'locker_kept',
      '再留一年？嘿，正合我这老骨头的心思。钥匙我继续挂腰上，抄好的路标图你递给莫娜，别让人家空手下井。',
      '十九号铁柜依然留着那双上好油的旧探险靴。莫娜凭着抄录的滑石坡路线顺利救回斥候，每次升井归来，总会往十九号柜门缝里塞一朵地底干苔花。',
      'rew_ttl_t4_deepwell_pathfinder',
      greyharbor,
      4,
      0
    ),
  ],
});

export default {
  id: 'deepwell_surface_pack08',
  version: 1,
  quests: [upwardWind, floatingPlumb, lockerBoots],
};
